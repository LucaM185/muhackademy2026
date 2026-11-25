#!/usr/bin/env python3
"""Aggregate real scheduler wall times into the educational diagram's rows."""
from collections import defaultdict
import json
from pathlib import Path
from statistics import median
import sys

ROOT = Path(__file__).parent
CONTEXTS = (64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384)
LAYER_ROWS = (
    'attn_norm', 'q_proj', 'k_proj', 'v_proj', 'rope', 'attention_op',
    'attn_out', 'ffn_norm', 'gate', 'up', 'silu', 'down',
)
WEIGHT_ROWS = {
    'attn_q': 'q_proj', 'attn_k': 'k_proj', 'attn_v': 'v_proj',
    'attn_output': 'attn_out', 'ffn_gate': 'gate', 'ffn_up': 'up', 'ffn_down': 'down',
}
REQUIRED = (*LAYER_ROWS, 'embedding', 'final_norm', 'head', 'kv_cache', 'sample')


def classify(name, operation, source):
    if operation == 'MUL_MAT':
        if name == 'result_output':
            return 'head'
        fields = source.rsplit('.', 2)
        return WEIGHT_ROWS.get(fields[1]) if len(fields) == 3 else None
    if name == 'embd' and operation == 'GET_ROWS':
        return 'embedding'
    if operation == 'RMS_NORM':
        if name == 'norm':
            return 'final_norm'
        return 'ffn_norm' if source.startswith('ffn_inp-') else 'attn_norm'
    if operation == 'MUL':
        if name == 'result_norm':
            return 'final_norm'
        if name.startswith(('attn_norm-', 'ffn_norm-')):
            return name.rsplit('-', 1)[0]
    if operation == 'ROPE':
        return 'rope'
    if operation == 'SET_ROWS' and name.startswith(('cache_k_l', 'cache_v_l')):
        return 'kv_cache'
    if operation == 'FLASH_ATTN_EXT':
        return 'attention_op'
    if operation == 'GLU' and name.startswith('ffn_swiglu-'):
        return 'silu'
    if operation == 'ADD':
        if name.startswith('ffn_inp-'):
            return 'attn_out'
        if name.startswith(('l_out-', 'ffn_out-')):
            return 'down'


def load_runs(trace):
    by_setting = defaultdict(list)
    trial = None
    for line in trace:
        fields = line.rstrip('\n').split('\t')
        if fields[0] == 'run':
            _, phase, context, number, total, sample, token = fields
            trial = {
                'number': int(number), 'forward_ms': float(total), 'top_token': int(token),
                'cuda': False,
                'timings_ms': defaultdict(float, sample=float(sample)),
                'calls': defaultdict(int, sample=1),
            }
            by_setting[(phase, int(context))].append(trial)
        else:
            _, name, operation, source, ms, calls = fields
            trial['cuda'] |= 'CUDA0#' in name or 'CUDA0#' in source
            stage = classify(name, operation, source)
            if stage:
                trial['timings_ms'][stage] += float(ms)
                trial['calls'][stage] += int(calls)
    return by_setting


def summarize(runs, expected_repetitions):
    settings = {}
    for phase in ('prefill', 'decode'):
        for context in CONTEXTS:
            trials = runs[(phase, context)]
            if [trial['number'] for trial in trials] != list(range(expected_repetitions)):
                raise ValueError(f'Missing trials for {phase} {context}')
            for trial in trials:
                if not trial['cuda']:
                    raise ValueError(f'{phase} {context}: CUDA tensors missing from trace')
                missing = set(REQUIRED) - trial['timings_ms'].keys()
                if missing:
                    raise ValueError(f'{phase} {context} trial {trial["number"]}: {missing}')
                microbatches = (context + 255) // 256 if phase == 'prefill' else 1
                if trial['calls']['attention_op'] != 16 * microbatches:
                    raise ValueError(f'{phase} {context}: unexpected Flash Attention call count')
            settings[f'{phase}:{context}'] = {
                'timings_ms': {
                    name: median(trial['timings_ms'][name] for trial in trials)
                          / (16 if name in LAYER_ROWS else 1)
                    for name in REQUIRED
                },
                'instrumented_forward_ms': [trial['forward_ms'] for trial in trials],
                'top_token': [trial['top_token'] for trial in trials],
            }
    return {
        'backend': 'llama.cpp CUDA · GTX 1650 SUPER',
        'repetitions': expected_repetitions,
        'microbatch': 256,
        'cache_type': 'FP16',
        'method': 'Median of synchronized scheduler wall times. Repeated stages sum all microbatches and average across 16 layers. Cache writes, embedding, final norm, LM head and CPU argmax are whole-pass times.',
        'settings': settings,
    }


if __name__ == '__main__':
    source = Path(sys.argv[1])
    with source.open() as trace:
        output = summarize(load_runs(trace), int(sys.argv[2]))
    (ROOT / 'data/operation-profiles.json').write_text(json.dumps(output, indent=2) + '\n')
