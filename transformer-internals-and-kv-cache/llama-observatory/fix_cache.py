"""Correct legacy parser's tensor sequence: this Llama state stores 16 K then 16 V."""
from pathlib import Path
import shutil,json
root=Path('data/kv'); old=root/'parsed'; target=root/'corrected'; target.mkdir(exist_ok=True)
m=json.loads((old/'manifest.json').read_text())
if len(m['layers'])!=16 or m['n_tokens']!=64: raise ValueError('Unexpected state; mapping must be revalidated')
records=[]
for l in range(16):
 entry={'layer':l,'shape':[m['n_tokens'],8,64]}
 for k in ('K','V'):
  p=l+(0 if k=='K' else 16); suffix=('K','V')[p%2]
  src=old/f'mod0_layer_{p//2:02d}_{suffix}.f32.bin'; dest=target/f'layer_{l:02d}_{k}.f32.bin'
  shutil.copyfile(src,dest); entry[k]=str(dest)
 records.append(entry)
(target/'manifest.json').write_text(json.dumps({'format':'float32 little-endian, token/head/dimension','source':'llama.cpp FP16 state; legacy parser output reordered','tokens':m['tokens'],'layers':records},indent=2))
