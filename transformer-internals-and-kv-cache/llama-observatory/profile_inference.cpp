// Profile a warm llama.cpp graph with the scheduler's synchronized evaluation callback.
#include "llama.h"
#include "ggml.h"

#include <algorithm>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <map>
#include <string>
#include <tuple>
#include <vector>

using Clock = std::chrono::steady_clock;
using Node = std::tuple<std::string, std::string, std::string>;
struct Measurement {
    double ms = 0;
    unsigned calls = 0;
};
struct Profiler {
    bool recording = false;
    Clock::time_point start;
    std::map<Node, Measurement> nodes;
};

static bool on_node(ggml_tensor *tensor, bool ask, void *state) {
    auto &profile = *static_cast<Profiler *>(state);
    if (!profile.recording) return false;
    if (ask) {
        profile.start = Clock::now();
        return true;
    }
    const auto ms = std::chrono::duration<double, std::milli>(Clock::now() - profile.start).count();
    auto &entry = profile.nodes[{tensor->name, ggml_op_name(tensor->op),
                                tensor->src[0] ? tensor->src[0]->name : ""}];
    entry.ms += ms;
    ++entry.calls;
    return true;
}

static void log_errors(ggml_log_level level, const char *message, void *) {
    if (level >= GGML_LOG_LEVEL_WARN) std::fputs(message, stderr);
}

static void run(llama_context *ctx, llama_token *tokens, int count) {
    const int status = llama_decode(ctx, llama_batch_get_one(tokens, count));
    if (status != 0) {
        std::fprintf(stderr, "llama_decode failed: %d (batch %d)\n", status, count);
        std::exit(1);
    }
    llama_synchronize(ctx);
}

static void measure(llama_context *ctx, Profiler &profile, const char *phase, int context,
                    llama_token *tokens, int count, int vocab, int repetitions) {
    for (int trial = 0; trial < repetitions; ++trial) {
        profile.nodes.clear();
        profile.recording = true;
        const auto start = Clock::now();
        run(ctx, tokens, count);
        profile.recording = false;
        const double forward_ms = std::chrono::duration<double, std::milli>(Clock::now() - start).count();
        const float *logits = llama_get_logits_ith(ctx, -1);
        if (!logits) std::exit(1);
        const auto selection_start = Clock::now();
        const auto token = std::max_element(logits, logits + vocab) - logits;
        const double selection_ms = std::chrono::duration<double, std::milli>(
            Clock::now() - selection_start).count();
        std::printf("run\t%s\t%d\t%d\t%.9f\t%.9f\t%td\n",
                    phase, context, trial, forward_ms, selection_ms, token);
        for (const auto &[key, value] : profile.nodes) {
            const auto &[name, op, source] = key;
            std::printf("node\t%s\t%s\t%s\t%.9f\t%u\n",
                        name.c_str(), op.c_str(), source.c_str(), value.ms, value.calls);
        }
        std::fflush(stdout);

        const auto memory = llama_get_memory(ctx);
        if (count == 1) {
            if (!llama_memory_seq_rm(memory, 0, context - 1, context)) std::exit(1);
        } else {
            llama_memory_clear(memory, false);
        }
    }
}

int main(int argc, char **argv) {
    if (argc < 4) {
        std::fprintf(stderr, "Usage: %s MODEL REPETITIONS CONTEXT [CONTEXT ...]\n", argv[0]);
        return 2;
    }
    const int repetitions = std::stoi(argv[2]);
    std::vector<int> contexts;
    for (int i = 3; i < argc; ++i) contexts.push_back(std::stoi(argv[i]));
    const int max_context = *std::max_element(contexts.begin(), contexts.end());
    llama_log_set(log_errors, nullptr);
    llama_backend_init();
    auto model_params = llama_model_default_params();
    model_params.n_gpu_layers = 99;
    auto *model = llama_model_load_from_file(argv[1], model_params);
    if (!model) return 1;
    const int vocab = llama_vocab_n_tokens(llama_model_get_vocab(model));
    Profiler profile;
    auto ctx_params = llama_context_default_params();
    ctx_params.n_ctx = max_context;
    ctx_params.n_batch = max_context;
    ctx_params.n_ubatch = 256;
    ctx_params.n_threads = 4;
    ctx_params.n_threads_batch = 4;
    ctx_params.flash_attn_type = LLAMA_FLASH_ATTN_TYPE_ENABLED;
    ctx_params.cb_eval = on_node;
    ctx_params.cb_eval_user_data = &profile;
    auto *ctx = llama_init_from_model(model, ctx_params);
    if (!ctx) return 1;

    std::vector<llama_token> tokens(max_context);
    uint32_t rng = 0x1a112026;
    for (auto &token : tokens) {
        rng = rng * 1664525 + 1013904223;
        token = rng % 10000;
    }
    const auto memory = llama_get_memory(ctx);
    run(ctx, tokens.data(), std::min(256, max_context));
    llama_memory_clear(memory, false);
    for (const int context : contexts) {
        std::fprintf(stderr, "profiling %d tokens\n", context);
        measure(ctx, profile, "prefill", context, tokens.data(), context, vocab, repetitions);
        run(ctx, tokens.data(), context - 1);
        run(ctx, tokens.data() + context - 1, 1);
        if (!llama_memory_seq_rm(memory, 0, context - 1, context)) return 1;
        measure(ctx, profile, "decode", context, tokens.data() + context - 1, 1, vocab, repetitions);
        llama_memory_clear(memory, false);
    }
    llama_free(ctx);
    llama_model_free(model);
    llama_backend_free();
}
