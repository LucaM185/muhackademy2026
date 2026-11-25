#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
source tools/llama-env.sh

mkdir -p data/kv
export_binary=$(mktemp "${TMPDIR:-/tmp}/llama-observatory-export.XXXXXX")
trap 'unlink "$export_binary"' EXIT
"${CXX:-c++}" -O2 -std=c++17 -I"$LLAMA_CPP_DIR/include" -I"$LLAMA_CPP_DIR/ggml/include" \
    tools/kv_export.cpp -L"$llama_bin_dir" -lllama -lggml-base -o "$export_binary"

"$llama_bin_dir/llama-bench" -m "$model_path" -ngl 99 -p 128,512 -n 32 -r 3 -o json \
    > data/benchmark.json 2> data/benchmark.log
"$export_binary" -m "$model_path" -o data/kv/session.ggsq \
    -p 'The history of computing shows how ideas travel from mathematics to working machines. A transformer reads a sequence of tokens and turns each token into a vector. Attention lets the model combine information from earlier tokens, while the key and value cache stores reusable representations. Each layer refines its representation before the model predicts the next word.' \
    -ngl 99 -c 1024 -ctk f16 -ctv f16 > data/kv/export.log 2>&1
python3 tools/parse_kv_session.py data/kv/session.ggsq -o data/kv/parsed
python3 fix_cache.py
