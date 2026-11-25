// Build: see CMakeLists.txt (links against llama.cpp build-cuda).
// Saves sequence-0 KV state (ggsq) after prefill; pair with parse_kv_session.py.
#include "llama.h"

#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>

static void usage(const char * argv0) {
    fprintf(stderr,
        "Usage: %s -m model.gguf -o out.ggsq [-p prompt] [-c ctx] [-ngl N]\n"
        "       [-ctk TYPE] [-ctv TYPE]\n",
        argv0);
}

int main(int argc, char ** argv) {
    std::string model_path;
    std::string out_path;
    std::string prompt = "The quick brown fox jumps over the lazy dog.";
    int n_ctx = 2048;
    int ngl = 35;
    ggml_type ctk = GGML_TYPE_F16;
    ggml_type ctv = GGML_TYPE_F16;

    auto type_from_str = [](const char * s) -> ggml_type {
        if (!strcmp(s, "f16")) return GGML_TYPE_F16;
        if (!strcmp(s, "q8_0")) return GGML_TYPE_Q8_0;
        if (!strcmp(s, "q4_0")) return GGML_TYPE_Q4_0;
        if (!strcmp(s, "q4_1")) return GGML_TYPE_Q4_1;
        return GGML_TYPE_COUNT;
    };

    for (int i = 1; i < argc; ++i) {
        if (!strcmp(argv[i], "-m") && i + 1 < argc) {
            model_path = argv[++i];
        } else if (!strcmp(argv[i], "-o") && i + 1 < argc) {
            out_path = argv[++i];
        } else if (!strcmp(argv[i], "-p") && i + 1 < argc) {
            prompt = argv[++i];
        } else if (!strcmp(argv[i], "-c") && i + 1 < argc) {
            n_ctx = atoi(argv[++i]);
        } else if (!strcmp(argv[i], "-ngl") && i + 1 < argc) {
            ngl = atoi(argv[++i]);
        } else if (!strcmp(argv[i], "-ctk") && i + 1 < argc) {
            ctk = type_from_str(argv[++i]);
        } else if (!strcmp(argv[i], "-ctv") && i + 1 < argc) {
            ctv = type_from_str(argv[++i]);
        } else if (!strcmp(argv[i], "-h")) {
            usage(argv[0]);
            return 0;
        } else {
            fprintf(stderr, "Unknown arg: %s\n", argv[i]);
            usage(argv[0]);
            return 1;
        }
    }
    if (model_path.empty() || out_path.empty()) {
        usage(argv[0]);
        return 1;
    }

    llama_backend_init();

    llama_model_params mparams = llama_model_default_params();
    mparams.n_gpu_layers = ngl;
    llama_model * model = llama_model_load_from_file(model_path.c_str(), mparams);
    if (!model) {
        fprintf(stderr, "Failed to load model\n");
        return 1;
    }

    llama_context_params cparams = llama_context_default_params();
    cparams.n_ctx = n_ctx;
    cparams.n_seq_max = 1;
    cparams.type_k = ctk;
    cparams.type_v = ctv;

    llama_context * ctx = llama_init_from_model(model, cparams);
    if (!ctx) {
        fprintf(stderr, "Failed to create context\n");
        return 1;
    }

    const llama_vocab * vocab = llama_model_get_vocab(model);
    std::vector<llama_token> tokens(prompt.size() + 8);
    int n = llama_tokenize(vocab, prompt.c_str(), (int) prompt.size(),
                           tokens.data(), (int) tokens.size(), true, true);
    if (n < 0) {
        tokens.resize(-n);
        n = llama_tokenize(vocab, prompt.c_str(), (int) prompt.size(),
                           tokens.data(), (int) tokens.size(), true, true);
    }
    if (n < 0) {
        fprintf(stderr, "tokenize failed\n");
        return 1;
    }
    tokens.resize(n);

    llama_batch batch = llama_batch_get_one(tokens.data(), n);
    if (llama_decode(ctx, batch) != 0) {
        fprintf(stderr, "llama_decode failed\n");
        return 1;
    }

    const size_t nbytes = llama_state_seq_save_file(ctx, out_path.c_str(), 0, tokens.data(), tokens.size());
    if (!nbytes) {
        fprintf(stderr, "state_seq_save_file failed\n");
        return 1;
    }

    llama_memory_t mem = llama_get_memory(ctx);
    llama_pos pmin = llama_memory_seq_pos_min(mem, 0);
    llama_pos pmax = llama_memory_seq_pos_max(mem, 0);

    fprintf(stdout,
        "saved=%s bytes=%zu tokens=%d pos_min=%d pos_max=%d ctk=%d ctv=%d\n",
        out_path.c_str(), nbytes, n, (int) pmin, (int) pmax, (int) ctk, (int) ctv);

    llama_free(ctx);
    llama_model_free(model);
    llama_backend_free();
    return 0;
}