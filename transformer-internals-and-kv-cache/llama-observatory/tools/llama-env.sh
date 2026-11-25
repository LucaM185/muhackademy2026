# Source from the llama-observatory root.
: "${LLAMA_CPP_DIR:?Set LLAMA_CPP_DIR to the llama.cpp source checkout}"
llama_bin_dir="${LLAMA_BIN_DIR:-$LLAMA_CPP_DIR/build/bin}"
model_path="${LLAMA_MODEL:-../models/Llama-3.2-1B-Instruct-Q4_K_M.gguf}"
export LD_LIBRARY_PATH="$llama_bin_dir${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
