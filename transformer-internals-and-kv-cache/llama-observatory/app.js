'use strict';
const $=id=>document.getElementById(id);
const cost=MLACost;
let phase='prefill',sequence=cost.config.contexts[0],selected='attention',playing=false,speed=1,progress=0,lastFrame=0;
let measures={},modelTotals={},order=[],attentionIds=[],moeIds=[];
let profiles=null;
const definitions={
 kv_cache:{name:'KV cache FP16',short:'KV cache',subtitle:'16 layer · 8 KV head',icon:'▣',code:'kv_cache = PersistentKVCache(dtype="fp16")',description:'Real FP16 key and value tensors exported after the 64-token prompt.',formula:'16 layers × 64 tokens × 8 heads × 64 dims × 2 (K,V)',insight:'The cache was exported from llama.cpp and checked against an independent forward pass.'},
 embedding:{name:'Token embeddings',short:'Embeddings',subtitle:'Token IDs → 2,048 dimensions',icon:'▤',code:'x = embedding(tokens)',description:'Lookup from the actual tied token embedding matrix.',formula:'64 × 2048',insight:'The full embedding table is shared with the output head.'},
 attn_norm:{name:'Attention RMSNorm',short:'RMSNorm',subtitle:'Prepare the residual stream',icon:'≋',code:'residual = x\nz = rms_norm(x, attn_norm[n])',description:'RMS normalization before attention.',small:true},
 q_proj:{name:'Query projection',short:'Project Q',subtitle:'32 query heads × 64',icon:'Q',code:'q = z @ W_Q[n].T',description:'Dense query projection.'},
 k_proj:{name:'Key projection',short:'Project K',subtitle:'8 key heads × 64',icon:'K',code:'k_new = z @ W_K[n].T',description:'Project keys for the incoming tokens.'},
 v_proj:{name:'Value projection',short:'Project V',subtitle:'8 value heads × 64',icon:'V',code:'v_new = z @ W_V[n].T',description:'Project values for the incoming tokens.'},
 rope:{name:'Rotary positions and cache append',short:'RoPE + KV append',subtitle:'Rotate Q and K · append new K/V',icon:'◌',code:'q, k_new = rope(q, k_new, positions)\nkv_cache[n].append(k_new, v_new)',description:'This row times RoPE. The cache row reports the K/V writes.'},
 attention_op:{name:'Causal grouped-query attention',short:'Causal GQA',icon:'⌘',description:'The shorthand applies per query head, with four query heads sharing one K/V head. The CUDA profile measures both products together in Flash Attention.'},
 attn_out:{name:'Attention output',short:'Attention projection',subtitle:'Merge heads and add residual',icon:'↘',code:'x = residual + mixed @ W_O[n].T',description:'The profile includes the output projection and the residual addition.'},
 ffn_norm:{name:'Feed-forward RMSNorm',short:'RMSNorm',subtitle:'Prepare feed-forward input',icon:'≋',code:'residual = x\nz = rms_norm(x, ffn_norm[n])',description:'RMS normalization before the dense feed-forward network.',small:true},
 gate:{name:'Gate projection',short:'Gate projection',subtitle:'Dense · 2,048 → 8,192',icon:'◇',code:'gate = z @ W_gate[n].T',description:'SwiGLU gate projection.'},
 up:{name:'Up projection',short:'Up projection',subtitle:'Dense · 2,048 → 8,192',icon:'↗',code:'up = z @ W_up[n].T',description:'SwiGLU up projection.'},
 silu:{name:'SwiGLU activation',short:'SiLU × up',subtitle:'Elementwise gating',icon:'×',code:'h = silu(gate) * up',description:'SiLU activation and elementwise multiplication.'},
 down:{name:'Down projection',short:'Down projection',subtitle:'8,192 → 2,048 · residual',icon:'↘',code:'x = residual + h @ W_down[n].T',description:'The profile includes the down projection and the residual addition.'},
 final_norm:{name:'Final RMSNorm',short:'Final RMSNorm',subtitle:'Last token after 16 layers',icon:'≋',code:'x = rms_norm(x[-1], output_norm)',description:'Final RMS normalization.',small:true},
 head:{name:'Vocabulary projection',short:'LM head',subtitle:'2,048 → 128,256 logits',icon:'▤',code:'logits = x @ embedding.T',description:'Vocabulary projection uses the tied embedding weights.'},
 attention:{name:'Grouped-query attention',short:'GQA attention',subtitle:'32 query heads · 8 KV heads',icon:'⌘',code:'x = attention_block(x, kv_cache[n])',description:'A normal dense causal attention block with grouped query attention.'},
 moe:{name:'Dense feed-forward',short:'Dense feed-forward',subtitle:'SwiGLU · no experts',icon:'⑂',code:'x = dense_swiglu_block(x)',description:'Dense feed-forward network. This model has no MoE routing.'},
 output:{name:'Output projection',short:'Output projection',subtitle:'Final RMSNorm · tied LM head',icon:'▤',code:'logits = lm_head(final_norm(x[-1]))',description:'Final normalization and vocabulary projection.'},
 sample:{name:'Choose the next token',short:'Next token',subtitle:'Greedy selection from vocabulary scores',icon:'↓',code:'return logits.argmax()',description:'CPU argmax timing after the logits are ready.',small:true}
};
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function highlight(value){return escapeHtml(value).replace(/\b(for|in|if|else|return|def)\b/g,'<span class="kw">$1</span>').replace(/\b(32|2)\b/g,'<span class="num">$1</span>');}
function compact(value){if(value===0)return '0';for(const [unit,div] of [['T',1e12],['B',1e9],['M',1e6],['K',1e3]])if(value>=div)return `${(value/div).toFixed(value/div>=100?0:value/div>=10?1:2)}${unit}`;return String(Math.round(value));}
function timeText(ms){return ms<1?`${(ms*1000).toFixed(1)} μs`:`${ms.toFixed(2)} ms`;}
function attentionCode(){
 const scores=phase==='decode'?'scores':'scores + causal_mask';
 return [
  'k_all, v_all = kv_cache[n].values',
  'scores = q @ k_all.T / sqrt(64)',
  `mixed = softmax(${scores}) @ v_all`
 ].join('\n');
}
function storedParameterCount(id,m){
 if(id==='embedding')return cost.config.d*cost.config.vocab;
  return m.params;
}
function percentageBasis(id){
 const mode=$('cost-basis').value;
 if(mode==='parent-active'||mode==='parent-total'){
  if(attentionIds.includes(id))return {total:measures.attention,storedTotal:measures.attention.stored,multiplier:1,description:'of parent attention block'};
  if(moeIds.includes(id))return {total:measures.moe,storedTotal:measures.moe.stored,multiplier:1,description:'of parent dense feed-forward block'};
  if(['final_norm','head'].includes(id))return {total:measures.output,storedTotal:measures.output.stored,multiplier:1,description:'of parent output block'};
  if(['attention','moe'].includes(id))return {total:measures.layer,storedTotal:measures.layer.stored,multiplier:1,description:'of this transformer layer (attention + dense FFN)'};
  return {total:modelTotals,storedTotal:modelTotals.params,multiplier:1,description:'of parent model (full forward pass)'};
 }
 let multiplier=1;
 if(mode==='type'){
  if(id==='attention'||attentionIds.includes(id))multiplier=cost.config.layers;
  if(id==='moe'||moeIds.includes(id))multiplier=cost.config.layers;
 }
 return {total:modelTotals,storedTotal:modelTotals.params,multiplier,description:`of model total, summed over ${multiplier} occurrence${multiplier===1?'':'s'}; absolute value is per occurrence`};
}
function costCell(label,value,total,formatted,basis,storedParams=null,storedLabel=''){
 const useStoredParameters=label.startsWith('Params')&&$('cost-basis').value==='parent-total';
 const share=useStoredParameters&&basis.storedTotal>0?100*storedParams/basis.storedTotal:total>0?100*value*basis.multiplier/total:0;
 const percentage=value===null?'—':share===0?'0%':share<.01?'&lt;0.01%':`${share.toFixed(2)}%`;
 const conditional=storedParams!==null&&storedParams>value;
 const stored=conditional?`<span class="cost-stored">${compact(storedParams)} <small>(total)</small></span>`:storedLabel;
 return `<td title="${label}: ${basis.description}${conditional?useStoredParameters?'; percentage and bar use all stored weights':'; percentage and bar use active weights per token, not all stored weights':''}">${stored}<span class="cost-cell"><span class="cost-absolute"><span class="sr-only">${label}: </span>${formatted}${conditional?' <small class="active-label">(active)</small>':''}</span><span class="cost-percent">${percentage}<span class="sr-only"> ${basis.description}</span></span></span><span class="cost-meter" aria-hidden="true"><span style="width:${Math.min(100,Math.max(0,share))}%"></span></span></td>`;
}
function row(id,detail=false){
 const d=definitions[id],m=measures[id],basis=percentageBasis(id);
 const storedParams=id==='moe'?measures.moe.stored:storedParameterCount(id,m);
 const outer=['embedding','output','final_norm','head','sample'].includes(id);
 const isAttention=id==='attention_op';
 const snippet=isAttention?attentionCode():d.code;
 const subtitle=isAttention
  ?`QKᵀ ${compact(m.scoreMatmulFlops)} + AV ${compact(m.valueMatmulFlops)}`
  :d.subtitle;
 const code=snippet.split('\n').map(line=>' '.repeat(outer?4:8)+line).join('\n');
 const time=m.time===null?'not timed':timeText(m.time);
 const cells=[
  costCell('Params / cache',m.params,basis.total.params,compact(m.params),basis,storedParams),
  costCell('FLOPs',m.flops,basis.total.flops,compact(m.flops),basis),
  costCell('Profiled time',m.time,basis.total.time,time,basis)
 ];
 return `<div class="flow-row operation-row ${detail?'detail-row':''}" data-stage="${id}">
  <div class="node-wrap"><button class="diagram-node" data-select="${id}" title="${escapeHtml(d.description)}" aria-label="Inspect ${escapeHtml(d.name)}" aria-pressed="false"><span class="node-icon">${d.icon}</span><span><strong>${d.short}</strong><small>${subtitle}</small></span><span class="node-marker"></span></button></div>
  <div class="row-code ${outer?'':'loop-code'}"><button class="code-button" data-select="${id}" aria-label="Explain Python for ${escapeHtml(d.name)}"><code>${highlight(code)}</code></button></div>
  <div class="row-costs"><table aria-label="${escapeHtml(d.name)} costs"><tbody><tr>${cells.join('')}</tr></tbody></table></div>
 </div>`;
}
function renderCacheDeclaration(){
 const cache=measures.kv_cache;
 const basis={storedTotal:cache.params,multiplier:1,description:'of the persistent FP16 KV cache'};
 const storedLabel=`<span class="cost-stored">${compact(cache.params)} <small>FP16 values</small></span>`;
 const memory=`${cache.bytes/1024**2} MiB`;
 const cells=[
  costCell('Params / cache',cache.params,cache.params,memory,basis,cache.params,storedLabel),
  costCell('FLOPs',0,0,'0',basis),
  costCell('KV write time',cache.time,modelTotals.time,cache.time===null?'not timed':timeText(cache.time),{
   ...basis,description:'of profiled time · KV writes summed across all 16 layers'
  })
 ];
 $('cache-declaration-costs').innerHTML=`<table aria-label="Persistent KV cache allocation"><thead><tr><th scope="col">Params / cache</th><th scope="col" title="Matrix-multiplication FLOPs">FLOPs</th><th scope="col">Profiled time</th></tr></thead><tbody><tr>${cells.join('')}</tr></tbody></table>`;
}
function build(){
 const profile=profiles?.settings[`${phase}:${sequence}`];
 measures=cost.measure(phase,sequence,profile?.timings_ms);
 modelTotals=cost.wholeModel(measures);
 attentionIds=['attn_norm','q_proj','k_proj','v_proj','rope','attention_op','attn_out'];
 moeIds=['ffn_norm','gate','up','silu','down'];
 const aggregate=ids=>({
  ...cost.sum(ids.map(id=>measures[id])),
  stored:ids.reduce((total,id)=>total+storedParameterCount(id,measures[id]),0)
 });
 measures.attention=aggregate(attentionIds);measures.moe=aggregate(moeIds);measures.output=aggregate(['final_norm','head']);
 measures.layer=aggregate([...attentionIds,...moeIds]);
 order=['embedding','attention',...attentionIds,'moe',...moeIds,'output','final_norm','head','sample'];
 if(!order.includes(selected))selected='attention';
 const fill=(id,ids,detail=false)=>$(id).innerHTML=ids.map(key=>row(key,detail)).join('');
 fill('embedding-row',['embedding']);fill('attention-summary',['attention']);fill('moe-summary',['moe']);fill('output-summary',['output']);fill('output-details',['final_norm','head'],true);fill('output-rows',['sample']);renderCacheDeclaration();
 fill('attention-rows',attentionIds,true);fill('moe-rows',moeIds,true);
 document.querySelectorAll('[data-select]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.select)));
 $('layer-kind').textContent='GQA + dense SwiGLU · every layer';
 $('input-code').textContent=phase==='prefill'?'Persistent state → next token':'Persistent cache + new token';
 $('context-value').textContent=sequence.toLocaleString('en-US');
 $('context').setAttribute('aria-valuetext',`${sequence} tokens`);
 const scenario=phase==='decode'?'Decode · 1 new token':'Prefill';
 const source=profile?`CUDA profile · ${profiles.repetitions} trials`:'Profile unavailable';
 $('cost-status').textContent=`${scenario} · ${sequence.toLocaleString('en-US')} tokens in context · ${source}`;
 $('cost-basis').title=$('cost-basis').value==='parent-active'?'Each row as a share of its parent using active parameters.':$('cost-basis').value==='parent-total'?'Parameters as a share of their parent using all stored weights; FLOPs and time keep their normal parent totals.':$('cost-basis').value==='type'?'Percentages sum all 16 attention or all 16 feed-forward occurrences. Absolute values remain per occurrence.':'One occurrence / the entire 16-layer model forward pass.';
 renderTotals();renderSelection();
}
function renderSelection(){
 document.querySelectorAll('.operation-row').forEach(r=>r.classList.toggle('active',r.dataset.stage===selected));
 document.querySelectorAll('.diagram-node').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.select===selected)));
}
function renderTotals(){
 const full=modelTotals;
 const measured=full.time!==null;
 const metric=measured?'time':'flops';
 $('total-time').textContent=measured?timeText(full.time):'—';
 $('total-params').textContent=compact(full.params);
 $('total-flops').textContent=compact(full.flops);
 $('timing-label').textContent=measured?'MEASURED · SYNCHRONIZED':'ANALYTICAL · MATMUL FLOPs';
 $('breakdown-title').textContent=measured?'Where the profiled time goes.':'Where the FLOPs go.';
 $('breakdown-kicker').textContent=measured?'SUM OF PROFILED OPERATIONS · 16 LAYERS':'MATRIX MULTIPLICATIONS · 16 LAYERS';
 $('totals-note').textContent=measured?'Sum of operation medians. Includes profiler synchronization overhead.':'Times are available when the measurement data is loaded.';
 const categories=[['mla','GQA','#79a874'],['moe','Dense FFN','#c69653'],['other','Cache + input/output','#8ca58a']];
 $('latency-bar').innerHTML=categories.map(([id,name,color])=>{
  const value=full.categories[id][metric];
  const label=measured?timeText(value):`${compact(value)} FLOPs`;
  return `<div style="flex:${value};background:${color}" title="${name}: ${label}"></div>`;
 }).join('');
 $('breakdown-legend').innerHTML=categories.map(([id,name,color])=>`<span><i style="background:${color}"></i>${name} <b>${(full.categories[id][metric]/full[metric]*100).toFixed(0)}%</b></span>`).join('');
 $('latency-note').textContent=measured
  ?'llama.cpp CUDA with Flash Attention. The cache row sums K/V writes across all layers. Next-token selection is timed separately on CPU.'
  :phase==='decode'?'One new token attends to the selected context, including itself.':'Prefill counts the valid causal attention pairs.';
}
function setPlaying(value){playing=value;$('play').textContent=value?'Ⅱ':'▶';$('play').setAttribute('aria-label',value?'Pause animation':'Play animation');document.querySelector('.diagram-pane').classList.toggle('is-playing',value);}
function choose(id){setPlaying(false);selected=id;progress=(order.indexOf(id)+.2)/order.length;renderSelection();}
function tick(now){const dt=Math.min(now-lastFrame,100);lastFrame=now;if(playing){progress=(progress+dt*speed/(order.length*1500))%1;const id=order[Math.min(order.length-1,Math.floor(progress*order.length))];if(id!==selected){selected=id;renderSelection();}}requestAnimationFrame(tick);}
$('context').addEventListener('input',e=>{sequence=cost.config.contexts[Number(e.target.value)];build();});
$('cost-basis').addEventListener('change',()=>build());
for(const p of ['prefill','decode'])$(p).onclick=()=>{phase=p;for(const q of ['prefill','decode'])$(q).setAttribute('aria-pressed',String(q===p));build();};
$('play').onclick=()=>setPlaying(!playing);$('reset').onclick=()=>choose('embedding');$('speed').onchange=e=>speed=Number(e.target.value);
document.querySelector('.workspace').classList.add('show-costs');document.body.classList.add('metrics-visible');
build();choose('attention');
fetch('data/operation-profiles.json',{cache:'no-cache'}).then(response=>{
 if(!response.ok)throw new Error(`Profile HTTP ${response.status}`);
 return response.json();
}).then(data=>{
 profiles=data;
 build();
}).catch(error=>console.error('Could not load operation profiles',error));
// Stable initial diagram; the user starts the slow-motion walkthrough.
requestAnimationFrame(tick);
