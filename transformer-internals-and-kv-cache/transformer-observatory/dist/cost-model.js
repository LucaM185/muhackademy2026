/* Analytic MLA + MoE teaching model. All quantities are for batch size 1. */
(function (root) {
  'use strict';
  const config=Object.freeze({layers:32,d:2048,heads:16,headDim:128,qRank:1536,kvRank:512,vocab:32000,experts:8,sharedExperts:1,topK:2,intermediate:1536,bytesPerWeight:2,tflops:80,bandwidthTB:1.5,launchMs:.005});
  const kindFor=()=> 'mla';
  function measure(phase,sequence) {
    const c=config,d=c.d,tokens=phase==='prefill'?sequence:1,pairs=phase==='prefill'?sequence*(sequence+1)/2:sequence,result={};
    function add(id,params,flops,activationElements,weightParams=params) {const bytes=c.bytesPerWeight*(weightParams+activationElements),computeMs=flops/(c.tflops*1e12)*1000,memoryMs=bytes/(c.bandwidthTB*1e12)*1000;result[id]={params,flops,bytes,time:Math.max(computeMs,memoryMs)+c.launchMs,bound:computeMs>memoryMs?'Compute':'Memory / overhead'};}
    /* One compact KV latent for every cached position in every MLA layer. It persists between decode calls. */
    result.kv_cache={params:c.layers*sequence*c.kvRank,flops:0,bytes:c.layers*sequence*c.kvRank*c.bytesPerWeight,time:0,bound:'Persistent BF16 state'};
    add('embedding',d,0,2*tokens*d,tokens*d);add('attn_norm',d,6*tokens*d,2*tokens*d);
    add('q_latent',d*c.qRank,2*tokens*d*c.qRank,tokens*(d+c.qRank));add('q_expand',c.qRank*d,2*tokens*c.qRank*d,tokens*(c.qRank+d));
    add('kv_latent',d*c.kvRank,2*tokens*d*c.kvRank,tokens*(d+c.kvRank));add('kv_expand',c.kvRank*2*d,4*tokens*c.kvRank*d,tokens*(c.kvRank+2*d));
    add('scores',0,2*d*pairs,tokens*d+sequence*c.kvRank);add('softmax',0,5*c.heads*pairs,2*tokens*c.heads);add('values',0,2*d*pairs,sequence*c.kvRank+tokens*d);add('attn_out',d*d,2*tokens*d*d,2*tokens*d);add('attn_residual',0,tokens*d,3*tokens*d);
    add('ffn_norm',d,6*tokens*d,2*tokens*d);const routedExperts=c.experts-c.sharedExperts;add('router',d*routedExperts,2*tokens*d*routedExperts+5*tokens*routedExperts,tokens*(d+routedExperts));
    const expertParams=3*d*c.intermediate,activeExperts=c.topK+c.sharedExperts,expertWeightParams=expertParams*(c.sharedExperts+Math.min(routedExperts,c.topK*tokens));add('experts',activeExperts*expertParams,2*tokens*activeExperts*expertParams+tokens*activeExperts*(5*c.intermediate+2*d),tokens*(3*d+2*activeExperts*c.intermediate),expertWeightParams);add('ffn_residual',0,tokens*d,3*tokens*d);
    add('final_norm',d,6*tokens*d,2*tokens*d);add('head',d*c.vocab,2*d*c.vocab,d+c.vocab);add('sample',0,5*c.vocab,2*c.vocab);return result;
  }
  const totalsOf=rows=>rows.reduce((sum,row)=>({params:sum.params+row.params,flops:sum.flops+row.flops,time:sum.time+row.time}),{params:0,flops:0,time:0});
  function wholeModel(phase,sequence) {const rows=measure(phase,sequence),category={mla:{params:0,flops:0,time:0},moe:{params:0,flops:0,time:0},other:{params:0,flops:0,time:0}},add=(key,row)=>{for(const unit of ['params','flops','time'])category[key][unit]+=row[unit];},mla=['q_latent','q_expand','kv_latent','kv_expand','scores','softmax','values','attn_out'];for(let n=0;n<config.layers;n++){mla.forEach(id=>add('mla',rows[id]));['router','experts'].forEach(id=>add('moe',rows[id]));['attn_norm','attn_residual','ffn_norm','ffn_residual'].forEach(id=>add('other',rows[id]));}['kv_cache','embedding','final_norm','head','sample'].forEach(id=>add('other',rows[id]));return {categories:category,...totalsOf(Object.values(category))};}
  const api={config,kindFor,measure,wholeModel,totalsOf};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MLACost=api;
})(typeof globalThis!=='undefined'?globalThis:this);
