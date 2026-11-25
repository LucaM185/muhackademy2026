# Each layer is a function, with its own learned weights.
# The model supplies a list of 32 MLA matrix packs and 32 MoE functions:
# mla_weights = [(W_DQ, W_UQ, W_DKV, W_UKV, W_O), ..., (W_DQ, W_UQ, W_DKV, W_UKV, W_O)]
# moe_layers = [moe_0, moe_1, moe_2, ..., moe_31]
# Every layer has its own MLA matrices and MoE function.
# This is outer-scope state: it persists between decode calls.
kv_cache = PersistentKVCache(layers=32, latent_rank=512, dtype="bf16")

def forward(tokens):
    x = embedding(tokens)

    for n in range(32):
        W_DQ, W_UQ, W_DKV, W_UKV, W_O = mla_weights[n]
        ffn = moe_layers[n]

        residual = x
        z = attn_norms[n](x)
        q_latent = z @ W_DQ
        q = q_latent @ W_UQ
        kv_latent = z @ W_DKV
        kv_cache[n].append(kv_latent)
        kv = kv_cache[n].values @ W_UKV
        k, v = split(kv, 2)
        scores = (q @ k.T) / sqrt(128)
        weights = softmax(scores + causal_mask)
        update = (weights @ v) @ W_O
        x = residual + update
        x = x + ffn(ffn_norms[n](x))

    logits = output_projection(final_norm(x)[:, -1])
    return sample(softmax(logits))


def moe(z, router, experts, fixed_expert):
    ids, gates = router(z, top_k=2)  # choose 2 of the 7 routable experts
    routed = sum(gate * experts[expert_id](z)
                 for expert_id, gate in zip(ids, gates))
    return fixed_expert(z) + routed  # the fixed expert always contributes

# Prefill: empty per-layer caches and the full prompt.
# Decode: only the new token; keep all per-layer caches.
# MLA caches compact key/value latents, then expands them for attention.
# A gate is the learned mixing weight for a selected routed expert.
# "x + ..." preserves the input while adding the layer's update.
