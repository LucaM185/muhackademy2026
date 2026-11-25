import numpy as np
A=np.load('data/reference_cache.npz')
for l in [0,1,15]:
 for kind in ['K','V']:
  x=np.fromfile(f'data/kv/corrected/layer_{l:02d}_{kind}.f32.bin',dtype='<f4').reshape(-1,8,64)
  y=A['keys' if kind=='K' else 'values'][l]
  print(l,kind,'rel',np.linalg.norm(x-y)/np.linalg.norm(x),'corr',np.corrcoef(x.ravel(),y.ravel())[0,1])
