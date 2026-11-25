#!/usr/bin/env python3
"""Offline reconstruction study on exported FP16 K/V. No model inference with compressed cache."""
from pathlib import Path
import json, numpy as np
P=Path(__file__).parent
root=P/'data/kv/corrected'
manifest=json.loads((root/'manifest.json').read_text())
token_count=len(manifest['tokens'])
rng=np.random.default_rng(20261119)
# One orthogonal random matrix shared for all head vectors; per-head 64 coordinates.
Q,_=np.linalg.qr(rng.normal(size=(64,64)))
# Gaussian Lloyd-Max codebook trained on synthetic normalized Gaussian samples, not the evaluated cache.
z=rng.normal(size=1000000); centers=np.linspace(-2.8,2.8,16)
for _ in range(80):
 idx=np.searchsorted((centers[:-1]+centers[1:])/2,z); counts=np.bincount(idx,minlength=16); sums=np.bincount(idx,weights=z,minlength=16); centers=np.where(counts>0,sums/np.maximum(counts,1),centers)
def nearest(x,levels):
 idx=np.searchsorted((levels[:-1]+levels[1:])/2,x); return levels[idx]
def fp(x,positive,maxlevel):
 scale=np.maximum(np.max(np.abs(x),axis=-1,keepdims=True)/maxlevel,1e-30)
 levels=np.r_[-np.array(positive[:0:-1]),positive]
 return nearest(x/scale,levels)*scale
fp4=[0,.5,1,1.5,2,3,4,6]
# E4M3 finite positive values: subnormals, normal exponents, max 448.
fp8=[0]+[m*2**-9 for m in range(1,8)]+[(1+m/8)*2**(e-7) for e in range(1,15) for m in range(8)]+[(1+m/8)*2**8 for m in range(7)]
def quant(x,method):
 if method=='FP4':return fp(x,fp4,6)
 if method=='FP8':return fp(x,fp8,448)
 y=x@Q
 if method=='FP4+Q': y=fp(y,fp4,6)
 else:
  scale=np.maximum(np.linalg.norm(y,axis=-1,keepdims=True)/8,1e-30)
  y=nearest(y/scale,centers)*scale
 return y@Q.T
out={'description':'Offline reconstruction on FP16 cache exported from llama.cpp. No compressed-cache model run. Each vector is one 64-dimensional KV head. Means cover all 64 prompt positions and heads for layers 0–2. Q is one seeded orthogonal 64x64 matrix; LM is a 16-level Gaussian Lloyd–Max codebook trained on synthetic samples. Per-vector scales and Q metadata are not included in ideal bit counts. Percentiles are computed over individual layer-token-head vectors for one 64-token prompt; vector samples are correlated, not independent benchmark runs.','tokens':token_count,'heads':8,'head_dim':64,'layers':16,'methods':['FP4','FP8','FP4+Q','LM+Q'],'kinds':{}}
for kind in ['K','V']:
 samples=[]; all_samples=[]; layer_stats=[]
 for l in range(16):
  path=root/f'layer_{l:02d}_{kind}.f32.bin'
  a=np.fromfile(path,dtype='<f4').reshape(-1,8,64)[:token_count].astype('float64')
  layer_stats.append({'layer':l,'mean':float(a.mean()),'std':float(a.std()),'rms':float(np.sqrt(np.mean(a*a))),'max_abs':float(np.max(np.abs(a)))})
  all_samples.append(a.reshape(-1,64))
  if l<3:samples.append(a.reshape(-1,64))
 x=np.concatenate(samples); order=np.argsort(-np.abs(x),axis=1); xnorm=np.linalg.norm(x,axis=1); rot=x@Q
 original_by_rank=np.take_along_axis(np.abs(x),order,axis=1)
 magnitudes={'original':original_by_rank.mean(axis=0).tolist()}
 curves={}; p99_curves={}; metrics={}
 top_count=int(np.ceil(len(x)*0.01))
 component_counts=(int(np.ceil(x.shape[1]*0.10)),9)
 percentile_grid=np.arange(101)
 selection={}
 for key, scores in {'max':x.max(axis=1),'absmax':np.abs(x).max(axis=1)}.items():
  indices=np.argsort(-scores,kind='stable')[:top_count]
  selection[key]=(indices,{'count':top_count,'threshold':float(scores[indices[-1]]),'curves':{},
                           'magnitudes':{'original':original_by_rank[indices].mean(axis=0).tolist()},
                           'component_error_distributions':{str(n):{'l1':{},'area':{},'relative_l2':{}} for n in component_counts}})
 for method in out['methods']:
  restored=quant(x,method); err=restored-x
  errors_by_rank=np.take_along_axis(np.abs(err),order,axis=1)
  restored_by_rank=np.take_along_axis(np.abs(restored),order,axis=1)
  magnitudes[method]=restored_by_rank.mean(axis=0).tolist()
  curves[method]=np.mean(errors_by_rank,axis=0).tolist()
  p99_curves[method]=np.percentile(errors_by_rank,99,axis=0).tolist()
  for indices, summary in selection.values():
   summary['curves'][method]=errors_by_rank[indices].mean(axis=0).tolist()
   summary['magnitudes'][method]=restored_by_rank[indices].mean(axis=0).tolist()
   for n in component_counts:
    prefix_errors=errors_by_rank[indices,:n]
    prefix_original=original_by_rank[indices,:n]
    absolute_sum=prefix_errors.sum(axis=1)
    widths=prefix_original[:,:-1]-prefix_original[:,1:]
    area=(widths*(prefix_errors[:,:-1]+prefix_errors[:,1:])/2).sum(axis=1)
    relative_l2=np.linalg.norm(prefix_errors,axis=1)/np.maximum(np.linalg.norm(prefix_original,axis=1),1e-30)
    distribution=summary['component_error_distributions'][str(n)]
    distribution['l1'][method]=np.percentile(absolute_sum,percentile_grid).tolist()
    distribution['area'][method]=np.percentile(area,percentile_grid).tolist()
    distribution['relative_l2'][method]=np.percentile(relative_l2,percentile_grid).tolist()
  metrics[method]={'mse':float(np.mean(err**2)),'rmse':float(np.sqrt(np.mean(err**2))),'relative_l2':float(np.mean(np.linalg.norm(err,axis=1)/np.maximum(xnorm,1e-30)))}
 ranks=original_by_rank.mean(axis=0)
 rot_ranks=np.mean(np.sort(np.abs(rot),axis=1)[:,::-1],axis=0)
 # Summarize distributions across individual (layer, token, head) vectors, before any averaging.
 # Retain pairing across methods; lower error is better. The vector norm is not an overhead-free bit budget.
 allx=np.stack(all_samples); stacked=allx.reshape(-1,64)
 norms=np.linalg.norm(stacked,axis=1)
 errors={}
 for method in out['methods']:
  delta=quant(stacked,method)-stacked
  errors[method]=(np.linalg.norm(delta,axis=1)/np.maximum(norms,1e-30)).reshape(16,-1)
 def describe(layer_indices):
  ids=np.array(list(layer_indices)); selected={m:errors[m][ids].ravel() for m in out['methods']}
  qgrid=np.arange(101)
  percentiles=[1,10,50,90,99]
  d={'count':int(selected['FP4'].size),'error_cdf_quantiles':{},'error_percentiles':{},'paired_improvement':{}}
  for method,e in selected.items():
   d['error_cdf_quantiles'][method]=np.percentile(e,qgrid).tolist()
   d['error_percentiles'][method]={str(p):float(np.percentile(e,p)) for p in percentiles}
  baseline=selected['FP4']
  for method in ['FP4+Q','LM+Q']:
   improved=(baseline-selected[method])/np.maximum(baseline,1e-30)
   d['paired_improvement'][method]={'fraction_better':float(np.mean(improved>0)),'percentiles':{str(p):float(np.percentile(improved,p)) for p in percentiles}}
  return d
 distributions={'all':describe(range(16)),'first3':describe(range(3))}
 for l in range(16):distributions[str(l)]=describe([l])
 out['kinds'][kind]={'layer_stats':layer_stats,'rank_abs':ranks.tolist(),'rank_abs_rotated':rot_ranks.tolist(),'mean_magnitudes_by_rank':magnitudes,'paired_abs_error':curves,'paired_abs_error_p99':p99_curves,'top_vectors_by_max':{key:summary for key,(_,summary) in selection.items()},'metrics':metrics,'distributions':distributions}

(P/'data/analysis.json').write_text(json.dumps(out,indent=2))
print(json.dumps({k:v['metrics'] for k,v in out['kinds'].items()},indent=2))
