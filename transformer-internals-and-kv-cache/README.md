# Transformer Internals and KV Cache

Two browser-based projects for exploring the mechanics of transformer inference.

- [Inside the Transformer](transformer-observatory/) — animated standard self-attention and Mixture-of-Experts decoder with aligned Python pseudocode and analytical costs.
- [Inside Llama](llama-observatory/) — Llama 3.2 1B Instruct with per-operation CUDA profiles across prefill and decode, plus [interactive KV-cache quantization charts](llama-observatory/kv-analysis.html).

Serve this directory with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open [Inside the Transformer](http://127.0.0.1:8000/transformer-observatory/dist/) or [Inside Llama](http://127.0.0.1:8000/llama-observatory/).

Both viewers ship with their data and run without a model download. The original explorer uses an illustrative cost model. Inside Llama displays measurements on an NVIDIA GTX 1650 SUPER and offline quantization analysis of a real FP16 cache from a synthetic prompt. The [Llama project notes](llama-observatory/README.md) describe the datasets and how to reproduce them.
