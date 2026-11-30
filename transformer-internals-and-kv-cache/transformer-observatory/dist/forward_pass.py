# Each layer is a function, with its own learned weights.
# The model supplies 32 attention weight packs and 32 MoE functions:
# attn_weights = [(W_Q, W_K, W_V, W_O), ..., (W_Q, W_K, W_V, W_O)]
# moe_layers = [moe_0, moe_1, moe_2, ..., moe_31]
# This is outer-scope state: it persists between decode calls.
kv_cache = KVCache(layers=32, dtype="bf16")

def forward(tokens):
    x = embedding(tokens)

    for n in range(32):
        W_Q, W_K, W_V, W_O = attn_weights[n]
        ffn = moe_layers[n]

        z = attn_norms[n](x)
        q, k, v = z @ W_Q, z @ W_K, z @ W_V
        kv_cache[n].append(k, v)        # remember K and V of the new tokens
        k, v = kv_cache[n].keys, kv_cache[n].values   # old + new
        scores = (q @ k.T) / sqrt(128)
        weights = softmax(scores + causal_mask)
        x += (weights @ v) @ W_O
        x += ffn(ffn_norms[n](x))

    logits = output_projection(final_norm(x)[:, -1])
    return sample(softmax(logits))


def moe(z, router, experts, fixed_expert):
    ids, gates = router(z, top_k=2)  # choose 2 of the 7 routable experts
    routed = sum(gate * experts[expert_id](z)
                 for expert_id, gate in zip(ids, gates))
    return fixed_expert(z) + routed  # the fixed expert always contributes

# Prefill: empty per-layer caches and the full prompt.
# Decode: only the new token; keep all per-layer caches.
# Standard attention: each layer caches the K and V of every past token.
# A gate is the learned mixing weight for a selected routed expert.
# "x + ..." preserves the input while adding the layer's update.
