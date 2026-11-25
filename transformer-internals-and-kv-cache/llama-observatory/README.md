# Inside Llama

Browse the Llama 3.2 1B decoder, CUDA operation profiles, and offline experiments on its FP16 key and value cache. Serve the repository with Python 3 as described in the [root README](../README.md).

## Measurements and cache

- `data/operation-profiles.json` contains measurements for prefill and single-token decode at nine context lengths from 64 to 16,384 tokens. Each setting has three trials on llama.cpp CUDA with Flash Attention, Q4_K_M weights and an FP16 KV cache. `data/operation-trace.tsv` has the raw synchronized scheduler timings.
- The diagram shows medians of the profiled operations. Repeated rows sum microbatches and show the average across 16 layers. KV writes are summed across all layers. Argmax runs separately on CPU. Per-operation timing includes synchronization overhead. The separate `data/benchmark.json` records normal llama.cpp throughput for a subset of configurations.
- `data/kv/session.ggsq` is the llama.cpp state for the synthetic 64-token prompt in `run_measurements.sh`. The `data/kv/corrected/` files contain its K/V vectors converted to little-endian float32 in token/head/component order.
- `forward_pass.py` is an independent PyTorch reference implementation. It loads the GGUF checkpoint and writes its own cache for comparison. `data/reference.json` records the earlier CPU prefill reference run.

## Quantization charts

The reference line comes from the exported cache. FP4 and FP8 apply per-vector scaling. FP4+Q and Lloyd–Max+Q apply a fixed orthogonal rotation and reverse it after dequantization. Charts align each reconstruction with the original coordinates. The horizontal axis shows mean original magnitude, ordered largest first.

On the top 1% of vectors by maximum value or maximum absolute value, the restricted error distribution uses the 7 or 9 highest-magnitude original coordinates of each vector. It offers a sum of absolute errors, trapezoidal area under the absolute error against original magnitude, and relative L2 error on the selected coordinates. All results come from one captured prompt. The quantization comparison operates offline, without QJL or generation-quality measurements.

Regenerate `data/analysis.json` using Python with NumPy installed:

```sh
cd llama-observatory
python3 analyze_cache.py
```

## Reproduce the GPU profiles

The included measurements used a GTX 1650 SUPER with a CUDA build of llama.cpp. Provide a compatible llama.cpp source checkout and shared CUDA build, a C++17 compiler, and the [Llama 3.2 1B Instruct Q4_K_M GGUF](https://huggingface.co/unsloth/Llama-3.2-1B-Instruct-GGUF) separately. Set the CUDA library search path for your installation as needed.

```sh
cd llama-observatory
export LLAMA_CPP_DIR=/path/to/llama.cpp
export LLAMA_BIN_DIR="$LLAMA_CPP_DIR/build/bin"
export LLAMA_MODEL=/path/to/Llama-3.2-1B-Instruct-Q4_K_M.gguf

bash run_profiles.sh 3 64 128 256 512 1024 2048 4096 8192 16384 > data/operation-trace.tsv
python3 summarize_profiles.py data/operation-trace.tsv 3
```

`bash run_measurements.sh` regenerates the separate throughput benchmark and FP16 cache. The state parser is format specific. `fix_cache.py` restores the observed K-then-V order for this dump. For the CPU reference check, use Python with NumPy and PyTorch installed, plus either `gguf` installed or `LLAMA_CPP_DIR` set to the llama.cpp checkout. Run `python3 forward_pass.py` followed by `python3 validate_cache.py` from this directory.
