#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
source tools/llama-env.sh

profile_binary=$(mktemp "${TMPDIR:-/tmp}/llama-observatory-profile.XXXXXX")
trap 'unlink "$profile_binary"' EXIT
"${CXX:-c++}" -O2 -std=c++17 -I"$LLAMA_CPP_DIR/include" -I"$LLAMA_CPP_DIR/ggml/include" \
    profile_inference.cpp -L"$llama_bin_dir" -lllama -lggml-base -o "$profile_binary"
"$profile_binary" "$model_path" "$@"
