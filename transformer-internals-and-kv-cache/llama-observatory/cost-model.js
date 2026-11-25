/* Analytical matrix-multiplication counts and measured llama.cpp timings. */
(function(root){
 'use strict';
 const config={
  layers:16,d:2048,heads:32,headDim:64,kvHeads:8,vocab:128256,intermediate:8192,
  contexts:[64,128,256,512,1024,2048,4096,8192,16384]
 };
 const {layers,d,heads,headDim,kvHeads,vocab,intermediate}=config;
 const kvWidth=kvHeads*headDim;
 const attention=['attn_norm','q_proj','k_proj','v_proj','rope','attention_op','attn_out'];
 const feedforward=['ffn_norm','gate','up','silu','down'];
 function measure(phase,context,timings={}){
  const tokens=phase==='prefill'?context:1;
  // Count valid causal Q/K pairs, independent of the kernel's padding and tiling.
  const attentionPairs=phase==='prefill'?context*(context+1)/2:context;
  const scoreMatmulFlops=2*heads*headDim*attentionPairs;
  const valueMatmulFlops=2*heads*headDim*attentionPairs;
  const counts={
   embedding:[d,0],attn_norm:[d,0],
   q_proj:[d*d,2*tokens*d*d],
   k_proj:[d*kvWidth,2*tokens*d*kvWidth],
   v_proj:[d*kvWidth,2*tokens*d*kvWidth],
   rope:[0,0],attention_op:[0,scoreMatmulFlops+valueMatmulFlops],
   attn_out:[d*d,2*tokens*d*d],ffn_norm:[d,0],
   gate:[d*intermediate,2*tokens*d*intermediate],
   up:[d*intermediate,2*tokens*d*intermediate],silu:[0,0],
   down:[d*intermediate,2*tokens*d*intermediate],
   final_norm:[d,0],head:[d*vocab,2*d*vocab],sample:[0,0]
  };
  const result={};
  for(const [id,[params,flops]] of Object.entries(counts)){
   result[id]={params,flops,time:timings[id]??null,bytes:0};
  }
  result.attention_op.scoreMatmulFlops=scoreMatmulFlops;
  result.attention_op.valueMatmulFlops=valueMatmulFlops;
  const cacheValues=2*layers*context*kvWidth;
  result.kv_cache={params:cacheValues,flops:0,bytes:2*cacheValues,time:timings.kv_cache??null};
  return result;
 }

 function sum(rows){
  return rows.reduce((total,row)=>({
   params:total.params+row.params,
   flops:total.flops+row.flops,
   time:total.time===null||row.time===null?null:total.time+row.time,
   bytes:total.bytes+row.bytes
  }),{params:0,flops:0,time:0,bytes:0});
 }
 function wholeModel(rows){
  function repeat(ids){
   const row=sum(ids.map(id=>rows[id]));
   return {
    params:row.params*layers,flops:row.flops*layers,bytes:row.bytes*layers,
    time:row.time===null?null:row.time*layers
   };
  }
  const categories={
   mla:repeat(attention),
   moe:repeat(feedforward),
   other:sum(['embedding','final_norm','head','sample', 'kv_cache'].map(id=>({...rows[id],params:id==='kv_cache'?0:rows[id].params})))
  };
  const total=sum(Object.values(categories));
  // The LM head already accounts for the shared embedding table.
  return {...total,params:total.params-rows.embedding.params,categories};
 }
 root.MLACost={config,measure,wholeModel,sum};
})(globalThis);
