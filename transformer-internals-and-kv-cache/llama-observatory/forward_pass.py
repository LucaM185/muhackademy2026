#!/usr/bin/env python3
"""Reference dense Llama forward. GGUF Q4 weights are expanded to FP32 one tensor at a time.
Timings cover eager PyTorch CPU ops only, not loading/dequantization; not llama.cpp timings.
"""
import sys,json,time,os
from pathlib import Path
if os.environ.get('LLAMA_CPP_DIR'):
 sys.path.insert(0, str(Path(os.environ['LLAMA_CPP_DIR'])/'gguf-py'))
import numpy as np, torch
from gguf import GGUFReader, dequantize
P=Path(__file__).parent
model=os.environ.get('LLAMA_MODEL',str(P.parent/'models/Llama-3.2-1B-Instruct-Q4_K_M.gguf'))
r=GGUFReader(model); ts={t.name:t for t in r.tensors}; torch.set_num_threads(4)
tokens=json.loads((P/'data/kv/corrected/manifest.json').read_text())['tokens']
# prefill every recorded token
n=len(tokens); timings={}; by_layer=[]
def get(name, rows=None):
 t=ts[name]; raw=t.data if rows is None else t.data[rows]
 return torch.from_numpy(np.array(dequantize(raw,t.tensor_type),dtype=np.float32,copy=True))
def timed(label, fn):
 start=time.perf_counter(); value=fn(); timings[label]=timings.get(label,0)+time.perf_counter()-start; return value
def norm(x,w): return x*torch.rsqrt(x.square().mean(dim=-1,keepdim=True)+1e-5)*w
def linear(x,name,label):
 w=get(name); out=timed(label,lambda: x@w.T); del w; return out
def rope(a):
 # GGUF Llama weights use interleaved rotary coordinates and optional per-frequency divisor.
 pos=torch.arange(n,dtype=torch.float32).unsqueeze(1)
 freq=1/(500000**(torch.arange(0,64,2,dtype=torch.float32)/64))
 freq=freq/get('rope_freqs.weight')
 angle=pos*freq; cs=angle.cos()[:,None,:]; sn=angle.sin()[:,None,:]
 x=a[...,0::2]; y=a[...,1::2]
 return torch.stack((x*cs-y*sn,x*sn+y*cs),dim=-1).flatten(-2)
with torch.inference_mode():
 x=timed('embedding',lambda:get('token_embd.weight',np.array(tokens)))
 cache=[]; mask=torch.triu(torch.full((n,n),float('-inf')),diagonal=1)
 for i in range(16):
  before=timings.copy(); prefix=f'blk.{i}.'
  z=timed('rms_attention',lambda:norm(x,get(prefix+'attn_norm.weight')))
  q=linear(z,prefix+'attn_q.weight','q_projection').reshape(n,32,64)
  k=linear(z,prefix+'attn_k.weight','k_projection').reshape(n,8,64)
  v=linear(z,prefix+'attn_v.weight','v_projection').reshape(n,8,64)
  q,k=timed('rope',lambda:(rope(q),rope(k)))
  cache.append((k.numpy().copy(),v.numpy().copy()))
  def attention():
   Q=q.permute(1,0,2); K=k.repeat_interleave(4,dim=1).permute(1,0,2); V=v.repeat_interleave(4,dim=1).permute(1,0,2)
   return ((Q@K.transpose(-1,-2)/8+mask).softmax(-1)@V).permute(1,0,2).reshape(n,2048)
  a=timed('attention',attention); x=x+linear(a,prefix+'attn_output.weight','output_projection')
  z=timed('rms_ffn',lambda:norm(x,get(prefix+'ffn_norm.weight')))
  gate=linear(z,prefix+'ffn_gate.weight','ffn_gate'); up=linear(z,prefix+'ffn_up.weight','ffn_up')
  hidden=timed('silu_product',lambda:torch.nn.functional.silu(gate)*up)
  x=x+linear(hidden,prefix+'ffn_down.weight','ffn_down')
  by_layer.append({k:(timings[k]-before.get(k,0))*1000 for k in timings})
  print('layer',i,flush=True)
 x=timed('final_norm',lambda:norm(x[-1:],get('output_norm.weight')))
 # tied output embeddings, streamed in chunks; do not allocate a 1 GB FP32 matrix
 logits=[]; t=ts.get('output.weight',ts['token_embd.weight'])
 for start in range(0,t.data.shape[0],2048):
  w=torch.from_numpy(np.array(dequantize(t.data[start:start+2048],t.tensor_type),dtype=np.float32,copy=True))
  logits.append(timed('lm_head',lambda:x@w.T)); del w
 out=torch.cat(logits,dim=-1)
 np.savez_compressed(P/'data/reference_cache.npz',keys=np.stack([x[0] for x in cache]),values=np.stack([x[1] for x in cache]))
 result={'backend':'PyTorch eager CPU, FP32 after Q4_K_M dequantization; 4 threads','tokens':n,'timings_ms':{k:v*1000 for k,v in timings.items()},'layers':by_layer,'top_token':int(out.argmax()),'top_logit':float(out.max()),'limitations':'Individual operation timings exclude loading/dequantization, some residual adds, and Python overhead. They do not sum to end-to-end latency. One prefill run, not statistical benchmark.'}
 (P/'data/reference.json').write_text(json.dumps(result,indent=2))
 print('done',result['top_token'],flush=True)
