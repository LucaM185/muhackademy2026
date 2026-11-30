/* Analytic standard multi-head attention + MoE teaching model. All quantities are for batch size 1. */
(function (root) {
  'use strict';
  const config=Object.freeze({layers:32,d:2048,heads:16,headDim:128,vocab:32000,experts:8,sharedExperts:1,topK:2,intermediate:1536,bytesPerWeight:2,tflops:80,bandwidthTB:1.5,launchMs:.005});
  const kindFor=()=> 'attention';
  function measure(phase,sequence) {
    const c=config,d=c.d,tokens=phase==='prefill'?sequence:1,pairs=phase==='prefill'?sequence*(sequence+1)/2:sequence,result={};
    function add(id,params,flops,activationElements,weightParams=params) {const bytes=c.bytesPerWeight*(weightParams+activationElements),computeMs=flops/(c.tflops*1e12)*1000,memoryMs=bytes/(c.bandwidthTB*1e12)*1000;result[id]={params,flops,bytes,time:Math.max(computeMs,memoryMs)+c.launchMs,bound:computeMs>memoryMs?'Compute':'Memory / overhead'};}
    /* Standard KV cache: one key vector and one value vector (d each) per cached position in every layer. It persists between decode calls. */
    result.kv_cache={params:c.layers*sequence*2*d,flops:0,bytes:c.layers*sequence*2*d*c.bytesPerWeight,time:0,bound:'Persistent BF16 state'};
    add('embedding',d,0,2*tokens*d,tokens*d);add('attn_norm',d,6*tokens*d,2*tokens*d);
    add('qkv_proj',3*d*d,6*tokens*d*d,tokens*4*d);add('kv_write',0,0,2*tokens*d);
    add('scores',0,2*d*pairs,tokens*d+sequence*d);add('softmax',0,5*c.heads*pairs,2*tokens*c.heads);add('values',0,2*d*pairs,sequence*d+tokens*d);add('attn_out',d*d,2*tokens*d*d,2*tokens*d);
    add('ffn_norm',d,6*tokens*d,2*tokens*d);const routedExperts=c.experts-c.sharedExperts;add('router',d*routedExperts,2*tokens*d*routedExperts+5*tokens*routedExperts,tokens*(d+routedExperts));
    /* One SwiGLU expert = 3 matrices d×intermediate. The fixed (shared) expert runs for every token; the routed ones only when picked. */
    const expertParams=3*d*c.intermediate,expertFlops=n=>2*tokens*n*expertParams+tokens*n*(5*c.intermediate+2*d);
    add('shared_expert',c.sharedExperts*expertParams,expertFlops(c.sharedExperts),tokens*2*(d+c.sharedExperts*c.intermediate));
    add('experts',c.topK*expertParams,expertFlops(c.topK),tokens*(3*d+2*c.topK*c.intermediate),expertParams*Math.min(routedExperts,c.topK*tokens));
    add('final_norm',d,6*tokens*d,2*tokens*d);add('head',d*c.vocab,2*d*c.vocab,d+c.vocab);add('sample',0,5*c.vocab,2*c.vocab);return result;
  }
  const totalsOf=rows=>rows.reduce((sum,row)=>({params:sum.params+row.params,flops:sum.flops+row.flops,time:sum.time+row.time}),{params:0,flops:0,time:0});
  function wholeModel(phase,sequence) {const rows=measure(phase,sequence),category={attn:{params:0,flops:0,time:0},moe:{params:0,flops:0,time:0},other:{params:0,flops:0,time:0}},add=(key,row)=>{for(const unit of ['params','flops','time'])category[key][unit]+=row[unit];},attn=['qkv_proj','kv_write','scores','softmax','values','attn_out'];for(let n=0;n<config.layers;n++){attn.forEach(id=>add('attn',rows[id]));['router','shared_expert','experts'].forEach(id=>add('moe',rows[id]));['attn_norm','ffn_norm'].forEach(id=>add('other',rows[id]));}['kv_cache','embedding','final_norm','head','sample'].forEach(id=>add('other',rows[id]));return {categories:category,...totalsOf(Object.values(category))};}
  const api={config,kindFor,measure,wholeModel,totalsOf};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TransformerCost=api;
})(typeof globalThis!=='undefined'?globalThis:this);
