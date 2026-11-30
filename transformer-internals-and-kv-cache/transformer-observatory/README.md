# Inside the Transformer

A local, dependency-free interactive frontend showing a standard self-attention decoder from top to bottom: persistent KV cache → embeddings → 32 attention/MoE layers → output projection → next token. Each diagram row has aligned Python pseudocode with four-space function indentation and eight-space loop indentation. Attention and MoE steps are always visible alongside the cost table.

Run locally:

```sh
bash start-local.sh
```

Open http://localhost:4173. All application state remains in the browser. Google Fonts is optional; local font fallbacks are included.

The illustrative model repeats `[attention + MoE] × 32`. Each layer looks up `W_Q, W_K, W_V, W_O` from `attn_weights[n]`, explicitly multiplies with `@`, then calls its own MoE function. Attention is standard multi-head self-attention with a standard KV cache (a key and a value per token per layer), and every MoE runs two routed experts plus one fixed shared expert.

`dist/cost-model.js` contains the explicit analytic model. The table distinguishes active model weights from persistent KV-cache values: at BF16, the cache stores `32 × context length × 2 × 2048` values and is allocated in outer scope before embeddings. MOPS use batch size one, multiply-add = 2, and ideal causal triangular work. The full vocabulary projection runs on the final position only. Time is a toy roofline estimate: `max(MOPS / 80e12, bytes / 1.5e12) * 1000 + 0.005` ms per operation. Weight traffic uses 2-byte weights; KV cache and activation traffic are approximations, not measurements or checkpoint claims.

Run numeric checks with `node test-cost-model.cjs`. No installation or build step is required. Work remains local; do not publish subsequent changes unless explicitly requested.

Reference background: https://arxiv.org/abs/1706.03762
