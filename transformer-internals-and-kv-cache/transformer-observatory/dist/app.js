'use strict';
const $=id=>document.getElementById(id);
const cost=TransformerCost;
let phase='prefill',sequence=2048;
let measures={},modelTotals={},attentionIds=[],moeIds=[];
const definitions={
 kv_cache:{name:'Persistent KV cache',short:'KV cache',subtitle:'Outer scope · survives decode calls',icon:'▣',code:'kv_cache = KVCache(layers=32, dtype="bf16")',description:'Every layer keeps the key vector and the value vector of every token seen so far, so they never have to be recomputed. This is persistent runtime state, not learned model weight.',formula:'32 layers × context length × 2 (K and V) × 2,048 BF16 values',insight:'At 2K context this teaching model keeps 268M values, or 512 MiB at BF16. The cache grows linearly with the context slider.'},
 embedding:{name:'Token embeddings',short:'EMB',subtitle:'Token IDs → vectors',icon:'▤',code:'x = embedding(tokens)',description:'Look up one hidden-size vector for each input token. This is the entry point at the top of your sketch.',formula:'one token → 2,048 numbers',insight:'A lookup does no matrix multiplication. Active parameters here count one embedding row per token; the full table stores 65.5M weights.'},
 attn_norm:{name:'Normalize before attention',short:'RMSNorm',subtitle:'Prepare the residual stream',icon:'≋',code:'z = attn_norms[n](x)',description:'Normalize a copy of the hidden state for attention; x itself is kept for the skip connection.',formula:'RMSNorm(x) = g · x / RMS(x)',insight:'This operation has a learned scale, but little arithmetic compared with the dense projections.',small:true},
 qkv_proj:{name:'Q, K, V projections',short:'Q, K, V = z·W',subtitle:'Query · key · value for each token',icon:'Q',code:'q, k, v = z @ W_Q, z @ W_K, z @ W_V',description:'Multiply the normalized hidden state by W_Q, W_K and W_V (three matmuls that share the same input z). Q, K and V are each split into 16 heads of 128 numbers.',formula:'Q, K, V = z × [W_Q, W_K, W_V]',insight:'Queries are only needed for the tokens being processed now, so they are never cached. Keys and values are cached in the next step.'},
 kv_write:{name:'KV cache write',short:'KV cache write',subtitle:'Append new K and V to this layer’s cache',icon:'▣',code:'kv_cache[n].append(k, v)',description:'Write the new key and value vectors into this layer’s cache. Attention then reads all cached keys and values, old and new.',formula:'cache ← cache ∥ [K, V]',insight:'No arithmetic, only memory traffic: the cache gets 2 × 2,048 numbers per new token per layer. In decode that is one token; in prefill the whole prompt.',small:true},
 scores:{name:'Similarity matmul',short:'Similarity matmul',subtitle:'Which context matches this query?',icon:'⌘',code:'k, v = kv_cache[n].keys, kv_cache[n].values\nscores = (q @ k.T) / sqrt(128)',description:'Explicitly multiply each query with the transposed cached keys (per head), then scale by the square root of the head size.',formula:'scores = QKᵀ / √128',insight:'This operation has zero learned parameters, yet its prefill MOPS grow quadratically with sequence length.'},
 softmax:{name:'Causal mask & softmax',short:'Mask + softmax',subtitle:'Turn scores into weights',icon:'≈',code:'weights = softmax(scores + causal_mask)',description:'Hide future positions, then normalize the remaining scores into attention weights. In decode, the query can see all cached/current positions.',formula:'weights = softmax(scores + causal_mask)',insight:'The triangular mask explains why the estimate counts S(S+1)/2 query–key pairs during prefill.',small:true},
 values:{name:'Value matmul',short:'Value matmul',subtitle:'Gather the relevant information',icon:'⊗',code:'mixed = weights @ v',description:'Explicitly multiply attention weights by values. Tokens with larger weights contribute more to the new representation.',formula:'mixed = weights × V',insight:'Like similarity, this is a parameter-free matmul. It has the same leading arithmetic cost as QKᵀ.'},
 attn_out:{name:'Attention output projection',short:'Attention projection',subtitle:'Merge heads into the hidden state',icon:'↘',code:'return mixed @ W_O',description:'Explicitly multiply the merged head output by this layer’s W_O projection matrix; the layer then adds it back to x.',formula:'attention(x) = mixed × W_O',insight:'This projection belongs to the attention block. The vocabulary projection at the bottom is a separate operation.'},
 ffn_norm:{name:'Normalize before MoE',short:'RMSNorm',subtitle:'Prepare the feed-forward input',icon:'≋',code:'z = ffn_norms[n](x)',description:'Normalize the input to this layer’s feed-forward expert network.',formula:'z = RMSNorm(x)',insight:'Every layer has its own normalization and MoE functions, selected with the same n.',small:true},
 router:{name:'Expert routing',short:'Router',subtitle:'Pick 2 of the 7 routed experts',icon:'⑂',code:'ids, gates = ffn.route(z, top_k=2)',description:'The learned router scores the seven routable experts and chooses two for each token. It is a single small d × 7 matrix, so it holds very few parameters. The fixed (shared) expert is not routed: it always runs.',formula:'ids, gates = top_k(router(z), k=2)',insight:'A gate is a learned mixing weight: after a softmax over the selected router scores, it says how much each routed expert contributes.'},
 shared_expert:{name:'Fixed (shared) expert',short:'Fixed expert',subtitle:'1 SwiGLU expert, runs for every token',icon:'◆',code:'fixed = ffn.fixed_expert(z)',description:'One SwiGLU feed-forward network that every token goes through, regardless of the router. It is exactly the same size as one routed expert.',formula:'fixed = W_down · (silu(z W_gate) ⊙ z W_up)',insight:'Active = stored: one expert of 3 × 2,048 × 1,536 = 9.4M weights. It looks small next to the routed row only because that row has two active experts and seven stored.'},
 experts:{name:'Routed experts',short:'Routed experts',subtitle:'2 of 7 gated experts per token',icon:'⋈',code:'return fixed + ffn.experts(z, ids, gates)',description:'Run the two router-selected SwiGLU experts, mix them with their gates, and add the fixed expert computed above.',formula:'fixed + sum(gate[e] × expert[e](z) for e in ids)',insight:'Each token activates two routed experts (2 × 9.4M = 18.9M weights), but all seven stay stored in the layer (66.1M). In prefill, different tokens pick different experts, so all seven are read from memory.'},
 final_norm:{name:'Final normalization',short:'Final RMSNorm',subtitle:'After all 32 layers',icon:'≋',code:'x = final_norm(x)',description:'Normalize the output once after the whole layer loop. This is outside the repeated block.',formula:'final hidden state = RMSNorm(x)',insight:'These weights and operations are counted once per pass, not once per layer.',small:true},
 head:{name:'Vocabulary projection',short:'PROJ / LM head',subtitle:'Hidden state → vocabulary scores',icon:'↘',code:'logits = output_projection(x[:, -1])',description:'Take the last token’s hidden state and project it into 32,000 vocabulary scores. This is the projection box at the bottom of the flipped sketch.',formula:'[2,048] × [2,048, 32,000] → [32,000]',insight:'Only the final position is scored here for next-token inference, so these MOPS do not grow with prompt length.'},
 sample:{name:'Choose the next token',short:'Softmax + sample',subtitle:'Scores → next token',icon:'↓',code:'next_token = sample(softmax(logits))',description:'Convert logits into probabilities and select the next token. The displayed example token is illustrative; this frontend does not execute a trained model.',formula:'next_token ~ softmax(logits)',insight:'One forward pass predicts the next token. Decoding repeats the process with the new token and retained caches.',small:true}
};
Object.assign(definitions,{
 attention:{name:'Self-attention',short:'Self-attention',subtitle:'Q, K, V + KV cache',icon:'⌘',code:'x += attention(x)',description:'Normalize x, look up this layer’s attention matrices, apply each matrix multiplication explicitly, then add the update back to x.'},
 moe:{name:'Feed-forward experts',short:'FC / MoE',subtitle:'2 routed + 1 fixed expert per token',icon:'⋈',code:'x += ffn(x)',description:'Normalize x, run two router-selected experts and one fixed shared expert, then add their combined update back to x. Includes normalization, routing, experts and the residual addition.'},
 output:{name:'Output projection',short:'PROJ / LM head',subtitle:'Turn the last hidden state into scores',icon:'↘',code:'logits = output_projection(final_norm(x)[:, -1])',description:'After all 32 layers, normalize the hidden state and score the vocabulary for the last token.'}
});
definitions.embedding.short='Embeddings';
definitions.sample.short='Next token';
definitions.sample.subtitle='Choose from the vocabulary scores';
definitions.sample.code='return sample(softmax(logits))';
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function highlight(value){return escapeHtml(value).replace(/\b(for|in|if|else|return|def)\b/g,'<span class="kw">$1</span>').replace(/\b(32|2)\b/g,'<span class="num">$1</span>');}
function compact(value){if(value===0)return '0';for(const [unit,div] of [['T',1e12],['B',1e9],['M',1e6],['K',1e3]])if(value>=div)return `${(value/div).toFixed(value/div>=100?0:value/div>=10?1:2)}${unit}`;return String(Math.round(value));}
function timeText(ms){return ms<1?`${(ms*1000).toFixed(1)} μs`:`${ms.toFixed(2)} ms`;}
function storedParameterCount(id,m){
 if(id==='embedding')return cost.config.d*cost.config.vocab;
 if(id==='experts')return (cost.config.experts-cost.config.sharedExperts)*3*cost.config.d*cost.config.intermediate;
 return m.params;
}
function percentageBasis(id){
 const mode=$('cost-basis').value;
 if(mode==='parent-active'||mode==='parent-total'){
  if(attentionIds.includes(id))return {total:measures.attention,storedTotal:measures.attention.stored,multiplier:1,description:'of parent attention block'};
  if(moeIds.includes(id))return {total:measures.moe,storedTotal:measures.moe.stored,multiplier:1,description:'of parent MoE block'};
  if(['attention','moe'].includes(id))return {total:measures.layer,storedTotal:measures.layer.stored,multiplier:1,description:'of this transformer layer (attention + MoE)'};
  return {total:modelTotals,storedTotal:modelTotals.params,multiplier:1,description:'of parent model (full forward pass)'};
 }
 let multiplier=1;
 if(mode==='type'){
  if(id==='attention'||attentionIds.includes(id))multiplier=cost.config.layers;
  if(id==='moe'||moeIds.includes(id))multiplier=cost.config.layers;
 }
 return {total:modelTotals,storedTotal:modelTotals.params,multiplier,description:`of model total, summed over ${multiplier} occurrence${multiplier===1?'':'s'}; absolute value is per occurrence`};
}
function costCell(label,value,total,formatted,basis,storedParams=null){
 const useStoredParameters=label.startsWith('Params')&&$('cost-basis').value==='parent-total';
 const share=useStoredParameters&&basis.storedTotal>0?100*storedParams/basis.storedTotal:total>0?100*value*basis.multiplier/total:0;
 const percentage=share===0?'0%':share<.01?'&lt;0.01%':`${share.toFixed(2)}%`;
 const conditional=storedParams!==null&&storedParams>value;
 const stored=conditional?`<span class="cost-stored">${compact(storedParams)} <small>(total)</small></span>`:'';
 return `<td title="${label}: ${basis.description}${conditional?useStoredParameters?'; percentage and bar use all stored weights':'; percentage and bar use active weights per token, not all stored weights':''}">${stored}<span class="cost-cell"><span class="cost-absolute"><span class="sr-only">${label}: </span>${formatted}${conditional?' <small class="active-label">(active)</small>':''}</span><span class="cost-percent">${percentage}<span class="sr-only"> ${basis.description}</span></span></span><span class="cost-meter" aria-hidden="true"><span style="width:${Math.min(100,Math.max(0,share))}%"></span></span></td>`;
}
function row(id,detail=false){
 const d=definitions[id],m=measures[id],basis=percentageBasis(id);
 const storedParams=id==='moe'?measures.moe.stored:storedParameterCount(id,m);
 const outer=['embedding','output','sample'].includes(id);
 const code=d.code.split('\n').map(line=>' '.repeat(outer?4:8)+line).join('\n');
 return `<div class="flow-row operation-row ${detail?'detail-row':''}" data-stage="${id}"><div class="node-wrap"><button class="diagram-node" data-select="${id}" title="${escapeHtml(d.description)}" aria-label="Inspect ${escapeHtml(d.name)}" aria-pressed="false"><span class="node-icon">${d.icon}</span><span><strong>${d.short}</strong><small>${d.subtitle}</small></span><span class="node-marker"></span></button></div><div class="row-code ${outer?'':'loop-code'}"><button class="code-button" data-select="${id}" aria-label="Explain Python for ${escapeHtml(d.name)}"><code>${highlight(code)}</code></button><span class="cost-heat" style="--cost:${Math.max(2,m.time/Math.max(...Object.values(measures).map(x=>x.time))*100)}%"></span></div><div class="row-costs"><table aria-label="${escapeHtml(d.name)} costs"><tbody><tr>${costCell('Params / cache',m.params,basis.total.params,compact(m.params),basis,storedParams)}${costCell('MOPS',m.flops,basis.total.flops,compact(m.flops),basis)}${costCell('Estimated time',m.time,basis.total.time,timeText(m.time),basis)}</tr></tbody></table></div></div>`;
}
function renderCacheDeclaration(){
 const m=measures.kv_cache,basis={total:modelTotals,storedTotal:modelTotals.params,multiplier:1,description:'of all model weights plus persistent KV cache at this context length'};
 const memory=`${compact(m.params)} <small class="active-label">(${compact(m.bytes)}B)</small>`;
 $('cache-declaration-costs').innerHTML=`<table aria-label="Persistent KV cache allocation"><tbody><tr>${costCell('Params / cache',m.params,basis.total.params,memory,basis,m.params)}${costCell('MOPS',0,basis.total.flops,'0',basis)}${costCell('Estimated time',0,basis.total.time,'persistent',basis)}</tr></tbody></table>`;
}
function build(){
 measures=cost.measure(phase,sequence);modelTotals=cost.wholeModel(phase,sequence);
 const coreIds=['qkv_proj','kv_write','scores','softmax','values','attn_out'];
 attentionIds=['attn_norm',...coreIds];
 moeIds=['ffn_norm','router','shared_expert','experts'];
 const aggregate=ids=>ids.reduce((sum,id)=>{for(const key of ['params','flops','time','bytes'])sum[key]+=measures[id][key];sum.stored+=storedParameterCount(id,measures[id]);return sum;},{params:0,flops:0,time:0,bytes:0,stored:0});
 measures.attention=aggregate(attentionIds);measures.moe=aggregate(moeIds);measures.output=aggregate(['final_norm','head']);
 measures.layer=aggregate([...attentionIds,...moeIds]);
 const fill=(id,ids,detail=false)=>$(id).innerHTML=ids.map(key=>row(key,detail)).join('');
 fill('embedding-row',['embedding']);fill('attention-summary',['attention']);fill('moe-summary',['moe']);renderCacheDeclaration();
 fill('attention-rows',attentionIds,true);fill('moe-rows',moeIds,true);
 $('layer-kind').textContent='Attention + MoE · every layer';
 $('input-code').textContent=phase==='prefill'?'Persistent KV cache → next token':'KV cache + one new token';
 $('context-value').textContent=`${sequence/1024}K`;
 $('menu-summary').textContent=`${phase==='prefill'?'Prefill':'Decode'} · ${sequence/1024}K`;
 $('cost-basis').title=$('cost-basis').value==='parent-active'?'Each row as a share of its parent using active parameters.':$('cost-basis').value==='parent-total'?'Parameters as a share of their parent using all stored weights; MOPS and time keep their normal parent totals.':$('cost-basis').value==='type'?'Percentages sum all 32 attention or all 32 MoE occurrences. Absolute values remain per occurrence.':'One occurrence / the entire 32-layer model forward pass.';
}
$('context').addEventListener('input',e=>{sequence=1024*2**Number(e.target.value);build();});
$('cost-basis').addEventListener('change',()=>build());
for(const p of ['prefill','decode'])$(p).onclick=()=>{phase=p;for(const q of ['prefill','decode'])$(q).setAttribute('aria-pressed',String(q===p));build();};
document.querySelector('.workspace').classList.add('show-costs');document.body.classList.add('metrics-visible');
build();
