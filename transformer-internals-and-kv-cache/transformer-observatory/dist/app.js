'use strict';
const $=id=>document.getElementById(id);
const cost=MLACost;
let phase='prefill',sequence=2048,selected='attention',playing=false,speed=1,progress=0,lastFrame=0;
let measures={},modelTotals={},order=[],attentionIds=[],moeIds=[];
const definitions={
 kv_cache:{name:'Persistent KV cache',short:'KV cache',subtitle:'Outer scope · survives decode calls',icon:'▣',code:'kv_cache = PersistentKVCache(dtype="bf16")',description:'One compact 512-wide KV latent is retained for every context position in each of the 32 MLA layers. This is persistent runtime state, not learned model weight.',formula:'32 layers × context length × 512 BF16 values',insight:'At 2K context this teaching model keeps 33.6M values, or 64 MiB at BF16. The context slider changes this allocation.'},
 embedding:{name:'Token embeddings',short:'EMB',subtitle:'Token IDs → vectors',icon:'▤',code:'x = embedding(tokens)',description:'Look up one hidden-size vector for each input token. This is the entry point at the top of your sketch.',formula:'one token → 2,048 numbers',insight:'A lookup does no matrix multiplication. Active parameters here count one embedding row per token; the full table stores 65.5M weights.'},
 attn_norm:{name:'Normalize before attention',short:'RMSNorm',subtitle:'Prepare the residual stream',icon:'≋',code:'residual = x\nz = attn_norms[n](x)',description:'Save the original hidden state for the skip connection, then normalize the copy passed to attention.',formula:'RMSNorm(x) = g · x / RMS(x)',insight:'This operation has a learned scale, but little arithmetic compared with the dense projections.',small:true},
 q_latent:{name:'Query latent',short:'Q latent',subtitle:'Compress the query path',icon:'Q',code:'q_latent = z @ W_DQ',description:'Look up W_DQ for this layer, then explicitly multiply the normalized hidden state into its smaller query latent.',formula:'q_latent = z × W_DQ',insight:'The query latent has rank 1,536 in this teaching configuration, reducing the size of the query projection compared with a single full-rank path.'},
 q_expand:{name:'Expand queries',short:'Expand Q',subtitle:'Latent → query heads',icon:'Q',code:'q = q_latent @ W_UQ',description:'Expand the query latent with the W_UQ matrix from this layer.',formula:'Q = q_latent × W_UQ',insight:'The lower-rank query is useful for parameters and computation; attention still receives full head-shaped queries.'},
 kv_latent:{name:'KV latent cache',short:'KV latent',subtitle:'Compress keys + values for cache',icon:'K',code:'kv_latent = z @ W_DKV\nkv_cache[n].append(kv_latent)',description:'Multiply the normalized state by W_DKV and append the resulting compact latent to the persistent cache for this layer.',formula:'c_KV = z × W_DKV',insight:'Caching a 512-wide latent per token is the main MLA memory saving at decode time.'},
 kv_expand:{name:'Recover keys & values',short:'Expand KV',subtitle:'Latent → keys + values',icon:'V',code:'kv = kv_cache[n].values @ W_UKV\nk, v = split(kv, 2)',description:'Read the compact cache, explicitly multiply it by W_UKV, then split the result into keys and values.',formula:'[K, V] = c_KV × W_UKV',insight:'The compact cache is expanded only when attention needs the keys and values.'},
 scores:{name:'Similarity matmul',short:'Similarity matmul',subtitle:'Which context matches this query?',icon:'⌘',code:'scores = (q @ k.T) / sqrt(128)',description:'Explicitly multiply each query with the transposed cached keys, then scale by the square root of the head size.',formula:'scores = QKᵀ / √128',insight:'This operation has zero learned parameters, yet its prefill FLOPs grow quadratically with sequence length.'},
 softmax:{name:'Causal mask & softmax',short:'Mask + softmax',subtitle:'Turn scores into weights',icon:'≈',code:'weights = softmax(scores + causal_mask)',description:'Hide future positions, then normalize the remaining scores into attention weights. In decode, the query can see all cached/current positions.',formula:'weights = softmax(scores + causal_mask)',insight:'The triangular mask explains why the estimate counts S(S+1)/2 query–key pairs during prefill.',small:true},
 values:{name:'Value matmul',short:'Value matmul',subtitle:'Gather the relevant information',icon:'⊗',code:'mixed = weights @ v',description:'Explicitly multiply attention weights by values. Tokens with larger weights contribute more to the new representation.',formula:'mixed = weights × V',insight:'Like similarity, this is a parameter-free matmul. It has the same leading arithmetic cost as QKᵀ.'},
 attn_out:{name:'Attention output projection',short:'Attention projection',subtitle:'Merge heads into the hidden state',icon:'↘',code:'update = mixed @ W_O',description:'Explicitly multiply the merged head output by this layer’s W_O projection matrix.',formula:'update = mixed × W_O',insight:'This projection belongs to the attention block. The vocabulary projection at the bottom is a separate operation.'},
 attn_residual:{name:'Attention residual addition',short:'Add residual',subtitle:'Carry the input forward',icon:'⊕',code:'x = residual + update',description:'Add the MLA attention update to the original hidden state, keeping the skip connection around the attention computation.',formula:'x ← x + attention_update',insight:'An elementwise addition has zero learned parameters and a small FLOP count.',small:true},
 ffn_norm:{name:'Normalize before MoE',short:'RMSNorm',subtitle:'Prepare the feed-forward input',icon:'≋',code:'residual = x\nz = ffn_norms[n](x)',description:'Save the residual stream again and normalize the input to this layer’s feed-forward expert network.',formula:'z = RMSNorm(x)',insight:'Every layer has its own normalization and MoE functions, selected with the same n.',small:true},
 router:{name:'Expert routing',short:'Router + fixed expert',subtitle:'Route to 2 experts; add 1 fixed expert',icon:'⑂',code:'ids, gates = ffn.route(z, top_k=2)\nfixed = ffn.fixed_expert(z)',description:'The learned router scores the seven routable experts and chooses two for each token. A separate fixed (shared) expert always runs; it is not selected by the router.',formula:'ids, gates = top_k(router(z), k=2)\nfixed = expert_shared(z)',insight:'A gate is a learned mixing weight: after a softmax over the selected router scores, it says how much each routed expert contributes. The fixed expert is added to that gated mixture for every token.'},
 experts:{name:'Routed + fixed experts',short:'FC / MoE experts',subtitle:'2 gated experts + 1 fixed expert',icon:'⋈',code:'update = fixed + ffn.experts(z, ids, gates)',description:'Run the two router-selected SwiGLU experts and mix them using their gates. Then add the output of the fixed shared expert, which runs for every token.',formula:'expert_shared(z) + sum(gate[e] × expert[e](z) for e in ids)',insight:'Gates are weights, usually normalized across the two selected routes. This teaching model activates three experts per token: two routed plus one fixed; all eight remain stored in the layer.'},
 ffn_residual:{name:'Feed-forward residual addition',short:'Add residual',subtitle:'Pass x to the next layer',icon:'⊕',code:'x = residual + update',description:'Add the expert update to the residual stream. The loop then advances to the next MLA/MoE layer.',formula:'x ← x + expert_update',insight:'Every repeated layer runs the same MLA attention and MoE feed-forward pair.',small:true},
 final_norm:{name:'Final normalization',short:'Final RMSNorm',subtitle:'After all 32 layers',icon:'≋',code:'x = final_norm(x)',description:'Normalize the output once after the whole layer loop. This is outside the repeated block.',formula:'final hidden state = RMSNorm(x)',insight:'These weights and operations are counted once per pass, not once per layer.',small:true},
 head:{name:'Vocabulary projection',short:'PROJ / LM head',subtitle:'Hidden state → vocabulary scores',icon:'↘',code:'logits = output_projection(x[:, -1])',description:'Take the last token’s hidden state and project it into 32,000 vocabulary scores. This is the projection box at the bottom of the flipped sketch.',formula:'[2,048] × [2,048, 32,000] → [32,000]',insight:'Only the final position is scored here for next-token inference, so these FLOPs do not grow with prompt length.'},
 sample:{name:'Choose the next token',short:'Softmax + sample',subtitle:'Scores → next token',icon:'↓',code:'next_token = sample(softmax(logits))',description:'Convert logits into probabilities and select the next token. The displayed example token is illustrative; this frontend does not execute a trained model.',formula:'next_token ~ softmax(logits)',insight:'One forward pass predicts the next token. Decoding repeats the process with the new token and retained caches.',small:true}
};
Object.assign(definitions,{
 attention:{name:'MLA attention',short:'MLA attention',subtitle:'Latent KV cache + attention',icon:'⌘',code:'x = residual + update  # explicit matmuls below',description:'Normalize x, look up this layer’s MLA matrices, apply each matrix multiplication explicitly, then add the update back to x.'},
 moe:{name:'Feed-forward experts',short:'FC / MoE',subtitle:'2 routed + 1 fixed expert per token',icon:'⋈',code:'x = x + ffn(ffn_norms[n](x))',description:'Normalize x, run two router-selected experts and one fixed shared expert, then add their combined update back to x. Includes normalization, routing, experts and the residual addition.'},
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
 if(id==='experts')return cost.config.experts*3*cost.config.d*cost.config.intermediate;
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
 return `<div class="flow-row operation-row ${detail?'detail-row':''}" data-stage="${id}"><div class="node-wrap"><button class="diagram-node" data-select="${id}" title="${escapeHtml(d.description)}" aria-label="Inspect ${escapeHtml(d.name)}" aria-pressed="false"><span class="node-icon">${d.icon}</span><span><strong>${d.short}</strong><small>${d.subtitle}</small></span><span class="node-marker"></span></button></div><div class="row-code ${outer?'':'loop-code'}"><button class="code-button" data-select="${id}" aria-label="Explain Python for ${escapeHtml(d.name)}"><code>${highlight(code)}</code></button><span class="cost-heat" style="--cost:${Math.max(2,m.time/Math.max(...Object.values(measures).map(x=>x.time))*100)}%"></span></div><div class="row-costs"><table aria-label="${escapeHtml(d.name)} costs"><tbody><tr>${costCell('Params / cache',m.params,basis.total.params,compact(m.params),basis,storedParams)}${costCell('FLOPs',m.flops,basis.total.flops,compact(m.flops),basis)}${costCell('Estimated time',m.time,basis.total.time,timeText(m.time),basis)}</tr></tbody></table></div></div>`;
}
function renderCacheDeclaration(){
 const m=measures.kv_cache,basis={total:modelTotals,storedTotal:modelTotals.params,multiplier:1,description:'of all model weights plus persistent KV cache at this context length'};
 const memory=`${compact(m.params)} <small class="active-label">(persistent · BF16 · ${compact(m.bytes)}B)</small>`;
 $('cache-declaration-costs').innerHTML=`<table aria-label="Persistent KV cache allocation"><thead><tr><th>Params / cache</th><th>FLOPs</th><th>Est. time</th></tr></thead><tbody><tr>${costCell('Params / cache',m.params,basis.total.params,memory,basis,m.params)}${costCell('FLOPs',0,basis.total.flops,'0',basis)}${costCell('Estimated time',0,basis.total.time,'persistent',basis)}</tr></tbody></table>`;
}
function build(){
 measures=cost.measure(phase,sequence);modelTotals=cost.wholeModel(phase,sequence);
 const coreIds=['q_latent','q_expand','kv_latent','kv_expand','scores','softmax','values','attn_out'];
 attentionIds=['attn_norm',...coreIds,'attn_residual'];
 moeIds=['ffn_norm','router','experts','ffn_residual'];
 const aggregate=ids=>ids.reduce((sum,id)=>{for(const key of ['params','flops','time','bytes'])sum[key]+=measures[id][key];sum.stored+=storedParameterCount(id,measures[id]);return sum;},{params:0,flops:0,time:0,bytes:0,stored:0});
 measures.attention=aggregate(attentionIds);measures.moe=aggregate(moeIds);measures.output=aggregate(['final_norm','head']);
 measures.layer=aggregate([...attentionIds,...moeIds]);
 order=['embedding','attention',...attentionIds,'moe',...moeIds,'output','sample'];
 if(!order.includes(selected))selected='attention';
 const fill=(id,ids,detail=false)=>$(id).innerHTML=ids.map(key=>row(key,detail)).join('');
 fill('embedding-row',['embedding']);fill('attention-summary',['attention']);fill('moe-summary',['moe']);fill('output-rows',['output','sample']);renderCacheDeclaration();
 fill('attention-rows',attentionIds,true);fill('moe-rows',moeIds,true);
 document.querySelectorAll('[data-select]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.select)));
 $('layer-kind').textContent='MLA + MoE · every layer';
 $('input-code').textContent=phase==='prefill'?'Persistent state → next token':'Persistent cache + new token';
 $('context-value').textContent=`${sequence/1024}K`;
 $('cost-basis').title=$('cost-basis').value==='parent-active'?'Each row as a share of its parent using active parameters.':$('cost-basis').value==='parent-total'?'Parameters as a share of their parent using all stored weights; FLOPs and time keep their normal parent totals.':$('cost-basis').value==='type'?'Percentages sum all 32 MLA or all 32 MoE occurrences. Absolute values remain per occurrence.':'One occurrence / the entire 32-layer model forward pass.';
 renderTotals();renderSelection();
}
function renderSelection(){
 document.querySelectorAll('.operation-row').forEach(r=>r.classList.toggle('active',r.dataset.stage===selected));
 document.querySelectorAll('.diagram-node').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.select===selected)));
}
function renderTotals(){
 const full=modelTotals;
 $('total-time').textContent=timeText(full.time);$('total-params').textContent=compact(full.params);$('total-flops').textContent=compact(full.flops);
 const categories=[['mla','MLA','#79a874'],['moe','MoE','#c69653'],['other','Other + head','#8ca58a']];
 $('latency-bar').innerHTML=categories.map(([id,name,color])=>`<div style="flex:${full.categories[id].time};background:${color}" title="${name}: ${timeText(full.categories[id].time)}"></div>`).join('');
 $('breakdown-legend').innerHTML=categories.map(([id,name,color])=>`<span><i style="background:${color}"></i>${name} <b>${(full.categories[id].time/full.time*100).toFixed(0)}%</b></span>`).join('');
 $('latency-note').textContent=phase==='prefill'?'Prefill processes every prompt token. MLA compresses the KV cache, while its similarity and value matmuls still grow quadratically with context length.':'Decode processes one new token. MLA reads compact KV latents from the cache, then expands them for attention.';
}
function setPlaying(value){playing=value;$('play').textContent=value?'Ⅱ':'▶';$('play').setAttribute('aria-label',value?'Pause animation':'Play animation');document.querySelector('.diagram-pane').classList.toggle('is-playing',value);}
function choose(id){setPlaying(false);selected=id;progress=(order.indexOf(id)+.2)/order.length;renderSelection();}
function tick(now){const dt=Math.min(now-lastFrame,100);lastFrame=now;if(playing){progress=(progress+dt*speed/(order.length*1500))%1;const id=order[Math.min(order.length-1,Math.floor(progress*order.length))];if(id!==selected){selected=id;renderSelection();}}requestAnimationFrame(tick);}
$('context').addEventListener('input',e=>{sequence=1024*2**Number(e.target.value);build();});
$('cost-basis').addEventListener('change',()=>build());
for(const p of ['prefill','decode'])$(p).onclick=()=>{phase=p;for(const q of ['prefill','decode'])$(q).setAttribute('aria-pressed',String(q===p));build();};
$('play').onclick=()=>setPlaying(!playing);$('reset').onclick=()=>choose('embedding');$('speed').onchange=e=>speed=Number(e.target.value);
document.querySelector('.workspace').classList.add('show-costs');document.body.classList.add('metrics-visible');
build();choose('attention');
// Stable initial diagram; the user starts the slow-motion walkthrough.
requestAnimationFrame(tick);
