import{G as e,K as t,L as n,M as r,N as i,O as a,P as o,Q as s,T as c,V as l,X as u,Z as d,f,g as p,h as m,j as h,k as g,n as _,p as v,r as y,x as b}from"./render-performance-CrZQPUxh.js";import{a as x,i as S,n as ee,r as te,t as C}from"./gpu-timing-BHilBst7.js";var ne=.68,re=.51,ie=.62,w=[{row:2,col:3},{row:2,col:4},{row:2,col:5},{row:2,col:6},{row:2,col:7},{row:3,col:0},{row:3,col:1},{row:3,col:2}],T=1.34,ae={width:28,depth:11.62},oe=5.7700000000000005,se=2.55+.42,E={center:[0,.56,0],width:oe,depth:1.5},ce=E.depth/2+.12+se/2,le=.26,ue=.28,de={width:6.61,depth:ce*2+se+le*2},fe={width:de.width+ue*2,depth:de.depth+ue*2},pe=.08,me=E.depth-pe*2,he=E.width-pe*2,ge=me/4,_e={width:he,depth:me,cellsX:Math.round(he/ge),cellsZ:4},ve={center:[-1.85,.96,0],size:T},ye={center:[1.85,.96,0],size:T},D=[0,1.62,0],be=1.48,O=fe.width/2+.52+1.76/2,xe=[{id:`W0`,x:-O,z:-2.85,role:`idle`,height:.68},{id:`W1`,x:-O,z:0,role:`A`,height:.76},{id:`W2`,x:-O,z:2.85,role:`idle`,height:.7},{id:`E0`,x:O,z:-2.85,role:`idle`,height:.7},{id:`E1`,x:O,z:0,role:`B`,height:.76},{id:`E2`,x:O,z:2.85,role:`C`,height:.72}];function Se(e){let t=xe.find(t=>t.role===e);if(!t)throw Error(`missing HBM ${e}`);return t}function Ce(e){return[e.x,.3+e.height+.09,e.z]}function we(){return be}function Te(e,t){let n=e<4?0:1,r=e-n*4,i=3*ne,a=(n===0?-1:1)*ce;return[-4.760000000000001/2+t*ne,ie,a-i/2+r*ne]}function Ee(e,t=8){return[1-(e+1)/t,1-e/t]}function De(e,t=8){return[e/t,(e+1)/t]}function Oe(e,t,n,r,i){return[e[0]+(r-.5)*t,e[1],e[2]+(.5-i)*n]}var ke=T/8;function Ae(e,t,n){let r=7/2;return[n[0]+(t-r)*ke,n[1],n[2]+(e-r)*ke]}var k={n:256,elementBytes:4,tileM:32,tileN:32,tileK:32,smCount:64};function je(e=k.n){return e*e*k.elementBytes}var Me=41943040;function Ne(e){return`${Math.round(e/1024)} KB`}function Pe(e){let t=e/Me*100,n=t>=10?0:2;return`${Ne(e)} · ${t.toFixed(n)}% of L2`}function Fe(){return k.tileM*k.n*k.elementBytes}function Ie(){return k.n*k.tileN*k.elementBytes}function Le(){return k.tileM*k.tileN*k.elementBytes}function Re(){return je()*2}function ze(){let{n:e,tileM:t,tileN:n,tileK:r,elementBytes:i,smCount:a}=k,o=e/t,s=e/n;if(!Number.isInteger(o)||!Number.isInteger(s))throw Error(`tileM and tileN must divide N`);if(o*s!==a)throw Error(`this demo maps one output tile onto each visible SM`);let c=je(e),l=[];for(let r=0;r<o;r++)for(let i=0;i<s;i++){let a=r*s+i;l.push({id:a,row:r,col:i,smId:a,cRegion:{row:r*t,col:i*n,rows:t,cols:n},aRegion:{row:r*t,col:0,rows:t,cols:e},bRegion:{row:0,col:i*n,rows:e,cols:n},progress:0,state:`idle`})}let u=t=>({id:t,n:e,bytes:c});return{n:e,tileM:t,tileN:n,tileK:r,gridM:o,gridN:s,elementBytes:i,matrices:{A:u(`A`),B:u(`B`),C:u(`C`)},blocks:l}}var Be=ze();function Ve(){return Be}function A(e,t){let n=Be.blocks.find(n=>n.row===e&&n.col===t);if(!n)throw Error(`no block at ${e},${t}`);return n}var He=2,j=x(2*je()),Ue=He+te(j),We=Ue+.2,M=We+2.2,N=1.5,P=M+w.length*N,Ge=k.n/k.tileK,F=(k.tileM+k.tileN)*k.tileK*k.elementBytes/C.smBytesPerCycle,I=k.tileM*k.tileN*k.n/C.fp32Lanes,Ke=I/Ge,qe=Le()/C.smBytesPerCycle,Je=14*C.launchStagger+C.l2Latency+F+I+qe,L=P+.2,Ye={t:L,cycle:j,cycles:Je},R=L+te(Je)+.3,z=R+1.35,B=x(je()),Xe={t:z,cycle:j+Je,cycles:B,prelude:{from:R,share:.35}},V=z+te(B),Ze=V+4,H=ee([{t:He,cycle:0,cycles:j},Ye,Xe]),Qe={hbmIn:j,sm:Je,out:B,total:H.total,inBytes:2*je(),outBytes:je(),flops:2*k.n**3,activeSms:k.smCount,math:[[j+C.l2Latency+F,j+C.l2Latency+F+I]]},U=e=>Math.round(e).toLocaleString(`en-US`),$e=[{t:0,id:`establish`,short:`Architecture`,title:`HBM around the die`,body:`Six HBM sites ring the package. A and B are 256×256 FP32 squares, 256 KB each. One GPU clock drives this scene and the decode scene: 300 cycles per second of playback.`},{t:He,id:`fill`,short:`To L2`,title:`The squares leave HBM`,body:`A and B leave together and share HBM's ~${Math.round(C.hbmBytesPerCycle).toLocaleString(`en-US`)} B/cycle. ~${C.hbmLatency} cycles of latency, then 512 KB of streaming: ~${U(j)} cycles in all.`},{t:We,id:`cached`,short:`In cache`,title:`A fraction of L2`,body:`Both 256×256 squares sit in L2. Together they are 512 KB, 1.25% of the 40 MB cache. The rest of the slab stays empty.`},{t:M,id:`sms`,short:`One SM`,title:`One SM at a time`,body:`Clock stopped. Each SM reads a 32×256 panel of A and a 256×32 panel of B. That is 64 KB from L2, and it writes a 32×32 tile.`},{t:L,id:`complete`,short:`Compute`,title:`Compute-bound: math dominates`,body:`Clock running. All 64 SMs start together. After ~${C.l2Latency} cycles of L2 latency, each streams 8 K-steps of 8 KB while its ${C.fp32Lanes} FP32 lanes do 262,144 FMAs: ${U(I)} cycles of math, with loads hidden underneath.`},{t:R,id:`writeback`,short:`Write back`,title:`Eight by eight becomes one matrix`,body:`Clock stopped while the 64 green tiles lock into one 256×256 matrix; on the GPU they are just stores to adjacent addresses. Then 256 KB returns to HBM: ~${U(B)} cycles.`},{t:V+.4,id:`bound`,short:`Compute-bound`,title:`${U(H.total)} cycles, mostly math`,body:`HBM in ${U(j)} · SMs ${U(Je)} (${U(I)} of FMAs) · HBM out ${U(B)}. 33.6 MFLOP over 768 KB is ≈ 43 FLOP/byte. Decode, on the same clock, does 1/256 of the math in about half the time.`}];function W(){return[0,0,0,0,0,0,0,0]}function G(e){return Math.min(1,Math.max(0,e))}function K(e,t,n){return G((e-t)/(n-t))}function q(e){let t=G(e);return t*t*(3-2*t)}function J(e,t,n){return q((e-t)/(n-t))}function Y(e,t,n){return e+(t-e)*n}function et(e,t,n){return[Y(e[0],t[0],n),Y(e[1],t[1],n),Y(e[2],t[2],n)]}function tt(e,t,n){let r=(e-(t-n/2))/n;return r<=0||r>=1?0:Math.sin(r*Math.PI)**2}function nt(e){return{scan:-1,region:null,regionStrength:0,panelEdges:.14,lanes:W(),laneAxis:1,...e}}function rt(e){let t=$e[0];for(let n of $e)e>=n.t&&(t=n);return t}function it(e){let t=Ce(Se(`C`)),n=[{t:0,position:[0,25.5,14.5],target:[0,.25,0]},{t:He,position:[0,22,10.5],target:[0,.65,0]},{t:4.1,position:[0,15.8,5.7],target:[0,.82,0]},{t:We+.2,position:[.08,15.5,4.4],target:[0,.68,0]},{t:M,position:[.04,15.2,4.6],target:[0,.58,0]},{t:P,position:[.02,15.4,4.8],target:[0,.55,0]},{t:R,position:[.15,12.2,8],target:[0,1.35,0]},{t:R+1.15,position:[.35,10.4,6.6],target:[0,1.5,0]},{t:R+2.15,position:[5.4,11.2,7.2],target:[t[0],.82,t[2]]},{t:Ze,position:[7.4,10.4,7],target:[t[0],.65,t[2]]}];if(e<=n[0].t)return{position:n[0].position,target:n[0].target};let r=n[n.length-1];if(e>=r.t)return{position:r.position,target:r.target};let i=0;for(;i<n.length-2&&e>n[i+1].t;)i+=1;let a=n[i],o=n[i+1],s=q((e-a.t)/(o.t-a.t));return{position:et(a.position,o.position,s),target:et(a.target,o.target,s)}}function at(e){return q(e/.12)*(1-q((e-.82)/.14))}function ot(e){if(e<M||e>=P)return null;let t=e-M,n=Math.min(w.length-1,Math.floor(t/N)),r=(t-n*N)/N,i=w[n],a=J(e,M,M+.28)*(1-J(e,P-.18,P));return{index:n,row:i.row,col:i.col,amount:at(r),tour:a,local:r}}function X(e){let{row:t,col:n}=w[e],r=e>0?w[e-1]:null,i=Ve(),a=`${i.tileM}×${i.n}`,o=`${i.n}×${i.tileN}`,s=`${i.tileM}×${i.tileN}`,c=`A ${a} · ${Ne(Fe())} and B ${o} · ${Ne(Ie())}`,l=`Read ${Pe(Fe()+Ie())}. A+B resident: ${Pe(Re())}. C tile ${s} · ${Ne(Le())}.`,u=`SM (${t}, ${n})`,d;return d=r?r.row===t?`Same A panel, ${a}. B steps to the next ${o} column.`:`The row wraps. New ${a} panel of A, and B jumps to column ${n}.`:`${c} stream into this SM.`,{title:u,body:`${d} ${l}`}}function st(e,t,n,r){let i=w.findIndex(e=>e.row===t&&e.col===n),a=0,o=0;if(i>=0){let t=M+i*N;a=J(e,t+.12,t+.5)*(1-J(e,P-.2,L))}if(e>=L){let r=j+(t+n)*C.launchStagger+C.l2Latency,i=r+F,s=i+I;a=Math.max(a,K(e,H.timeOf(Ye,r),H.timeOf(Ye,s-Ke))),o=K(e,H.timeOf(Ye,i),H.timeOf(Ye,s))}let s=r!==null&&r.row===t&&r.col===n&&r.amount>.18,c=i>=0&&o>.15&&!s,l=`idle`;e>=L&&o<=0&&(l=`assigned`),a>.02&&o<.97&&(l=o<=0?`loading`:`computing`),o>=.97&&(l=`complete`);let u=1;return r&&r.tour>0&&(u=s?1:c?Y(1,.55,r.tour):Y(1,.16,r.tour)),{row:t,col:n,state:l,progress:o,load:a,dim:u,hot:+!!s}}function ct(e){let t=Math.min(Ze,Math.max(0,e)),n=Ve(),r=ot(t),i=K(t,He,Ue),a=i,o=K(t,z,V),s=W(),c=W();r&&(s[r.row]=r.tour,c[r.col]=r.tour);let l=i>=.992,u=a>=.992,d=n.blocks.map(e=>st(t,e.row,e.col,r)),f=d.reduce((e,t)=>e+t.progress,0)/d.length,p=J(t,1.95,2.3)*(1-J(t,Ue-.15,Ue+.35)),m=p,h=J(t,z,z+.35)*(1-J(t,V-.2,V+.25)),g={...rt(t)};if(r){let e=X(r.index);g.title=e.title,g.body=e.body}let _=`waiting`,v=0;return t<M?(_=`waiting`,v=0):r?(_=`32×32 · SM ${r.row},${r.col}`,v=(r.index+r.local)/w.length*.4):f<.98?(_=`64 × 32×32`,v=.4+f*.6):t<z-.2?(_=`8×8 → one matrix`,v=1):t<z?(_=`256×256 · 256 KB`,v=1):t<V?(_=`256×256 · SMs → HBM`,v=1):(_=`256×256 · in HBM`,v=1),{t,phase:g,camera:it(t),hbmA:nt({opacity:Y(1,.2,Math.min(1,i/.08)),fill:1,panelEdges:.35}),hbmB:nt({opacity:Y(1,.2,Math.min(1,a/.08)),fill:1,panelEdges:.35}),hbmC:nt({opacity:0,fill:1,panelEdges:.4}),l2A:nt(l?{opacity:1,fill:1,panelEdges:.72,lanes:s,laneAxis:1}:{opacity:1,fill:1,scan:i>.02&&i<.98?1-i:-1,panelEdges:.5}),l2B:nt(u?{opacity:1,fill:1,panelEdges:.72,lanes:c,laneAxis:2}:{opacity:1,fill:1,scan:a>.02&&a<.98?1-a:-1,panelEdges:.5,laneAxis:2}),l2C:nt({opacity:1,fill:1,panelEdges:.7}),l2Pulse:tt(t,Ue+.1,.9),channelA:{opacity:p,active:p},channelB:{opacity:m,active:m},returnFlow:{opacity:h,active:h},travelA:i,travelB:a,travelC:o,cMover:0,windowContent:1-J(t,R+.05,R+.9),gpu:lt(t),focus:r?{row:r.row,col:r.col,amount:r.amount,tour:r.tour}:{row:-1,col:-1,amount:0,tour:0},assemble:J(t,R,R+1.15),tileOpacity:J(t,M+.25,M+.7),blocks:d,callouts:{workingSet:J(t,We+.1,We+.6)*(1-J(t,M-.35,M+.15)),stored:J(t,V-.3,V+.2)},meters:{a:t<He?`256×256 · HBM`:i>=1?`256×256 · 256 KB in L2`:`256×256 · HBM → L2`,b:t<He?`256×256 · HBM`:a>=1?`256×256 · 256 KB in L2`:`256×256 · HBM → L2`,c:_,aBar:i,bBar:a,cBar:v}}}function lt(e){let t=H.cycleAt(e),n=H.running(e),r=S(t);return t<=0?r=`kernel not started`:t>=H.total?r+=` · done`:n||(r+=` · paused to explain`),{cycles:t,running:n,label:r}}function ut(e){let t=ct(H.timeAtCycle(e)),n=e>=H.total;return{...t,gpu:{cycles:e,running:e>0&&!n,label:S(e)}}}function Z(){let e=Ve().n;return`${e}×${e} · FP32 · ${Ne(je())} each · cache ${Pe(Re())}`}var dt={idle:`#3a414d`,assigned:`#3e4b46`,loading:`#3c4654`,computing:`#3d4c5e`,complete:`#2f5644`},ft=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,pt=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFill;
  uniform float uScan;
  uniform vec4 uRegion;
  uniform float uRegionStrength;
  uniform float uPanelEdges;
  uniform float uCells;
  uniform float uLanes[8];
  uniform float uLaneAxis;

  float gridFactor(vec2 uv, float cells) {
    vec2 q = uv * cells;
    vec2 fw = fwidth(q);
    float coverage = max(fw.x, fw.y);
    if (coverage > 0.48) return 0.0;
    vec2 dist = abs(fract(q - 0.5) - 0.5);
    vec2 aa = smoothstep(fw * 1.45, fw * 0.15, dist);
    float line = max(aa.x, aa.y);
    float fade = 1.0 - smoothstep(0.22, 0.48, coverage);
    return line * fade;
  }

  float inRegion(vec2 uv, vec4 r) {
    vec2 d = fwidth(uv) * 2.0;
    float x = smoothstep(r.x - d.x, r.x + d.x, uv.x) * (1.0 - smoothstep(r.z - d.x, r.z + d.x, uv.x));
    float y = smoothstep(r.y - d.y, r.y + d.y, uv.y) * (1.0 - smoothstep(r.w - d.y, r.w + d.y, uv.y));
    return x * y;
  }

  float laneAt(int i) {
    if (i == 0) return uLanes[0];
    if (i == 1) return uLanes[1];
    if (i == 2) return uLanes[2];
    if (i == 3) return uLanes[3];
    if (i == 4) return uLanes[4];
    if (i == 5) return uLanes[5];
    if (i == 6) return uLanes[6];
    return uLanes[7];
  }

  float lanePeak() {
    return max(
      max(max(uLanes[0], uLanes[1]), max(uLanes[2], uLanes[3])),
      max(max(uLanes[4], uLanes[5]), max(uLanes[6], uLanes[7]))
    );
  }

  void main() {
    float filled = smoothstep(1.0 - uFill - 0.02, 1.0 - uFill, vUv.y);
    float presence = mix(0.08, 1.0, filled);
    vec3 col = uColor * (0.16 + 0.62 * presence);

    float panels = gridFactor(vUv, 8.0);
    float cells = gridFactor(vUv, uCells);
    col += uColor * panels * (0.08 + 1.05 * uPanelEdges);
    col += vec3(0.9) * cells * 0.55;

    float reg = inRegion(vUv, uRegion);
    float shade = mix(1.0, mix(0.2, 1.0, reg), uRegionStrength);
    col *= shade;
    col += (uColor + vec3(0.25)) * reg * uRegionStrength;

    float q = uLaneAxis < 1.5 ? (1.0 - vUv.y) : vUv.x;
    int lane = int(min(floor(q * 8.0), 7.0));
    float amp = laneAt(lane);
    float peak = lanePeak();
    float along = abs(fract(q * 8.0) - 0.5);
    float band = smoothstep(0.48, 0.22, along);
    float lit = band * amp;
    float laneDim = mix(1.0, mix(0.3, 1.0, smoothstep(0.02, 0.2, lit)), smoothstep(0.05, 0.22, peak));
    col *= laneDim;
    col += (uColor + vec3(0.2)) * lit;
    float core = smoothstep(0.2, 0.02, along) * amp;
    col += vec3(0.95) * core * 0.22;

    if (uScan >= 0.0) {
      float band = smoothstep(0.055, 0.0, abs(vUv.y - uScan));
      col += vec3(0.9) * band;
    }

    float edge = min(min(vUv.x, vUv.y), min(1.0 - vUv.x, 1.0 - vUv.y));
    float border = 1.0 - smoothstep(0.0, fwidth(edge) * 2.2, edge);
    col += uColor * border * 0.95;

    float alpha = uOpacity * (0.22 + 0.78 * presence);
    alpha = max(alpha, uOpacity * max(panels * (0.4 + 0.55 * uPanelEdges), cells * 0.65));
    if (alpha < 0.012) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;function mt(t){return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:1},uFill:{value:1},uScan:{value:-1},uRegion:{value:new s},uRegionStrength:{value:0},uPanelEdges:{value:.14},uCells:{value:32},uLanes:{value:[0,0,0,0,0,0,0,0]},uLaneAxis:{value:1}},vertexShader:ft,fragmentShader:pt,transparent:!0,depthWrite:!1,side:2,toneMapped:!0})}function ht(e,t,n=1){e.uniforms.uOpacity.value=t.opacity*n,e.uniforms.uFill.value=t.fill,e.uniforms.uScan.value=t.scan,e.uniforms.uRegionStrength.value=t.regionStrength,e.uniforms.uPanelEdges.value=t.panelEdges,e.uniforms.uLaneAxis.value=t.laneAxis;let r=e.uniforms.uLanes.value;for(let e=0;e<8;e++)r[e]=t.lanes[e];let i=e.uniforms.uRegion.value,a=t.region??[0,0,0,0];i.set(a[0],a[1],a[2],a[3])}var gt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,_t=`
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uCells;

  void main() {
    vec2 q = vUv * uCells;
    vec2 fw = max(fwidth(q), vec2(0.02));
    vec2 dist = min(fract(q), 1.0 - fract(q));
    vec2 line = 1.0 - smoothstep(fw * 0.35, fw * 1.35, dist);
    float grid = max(line.x, line.y);
    vec2 cell = floor(q);
    float checker = mod(cell.x + cell.y, 2.0);
    vec3 base = mix(vec3(0.11, 0.14, 0.18), vec3(0.15, 0.18, 0.23), checker);
    vec3 col = base + vec3(0.55, 0.68, 0.82) * grid * 0.55;
    gl_FragColor = vec4(col, 0.92);
  }
`;function vt(t,n){return new e({uniforms:{uCells:{value:new u(t,n)}},vertexShader:gt,fragmentShader:_t,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}var yt=`
  attribute float aProgress;
  attribute float aLoad;
  attribute float aDim;
  attribute float aHot;
  varying vec2 vUv;
  varying float vProgress;
  varying float vLoad;
  varying float vDim;
  varying float vHot;
  void main() {
    vUv = uv;
    vProgress = aProgress;
    vLoad = aLoad;
    vDim = aDim;
    vHot = aHot;
    vec4 local = instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * local;
  }
`,bt=`
  precision highp float;
  varying vec2 vUv;
  varying float vProgress;
  varying float vLoad;
  varying float vDim;
  varying float vHot;
  uniform float uTime;
  uniform float uContent;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  void main() {
    vec2 uv = vUv;
    vec3 col = vec3(0.015, 0.017, 0.022);
    float edge = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
    float rim = smoothstep(0.72, 0.96, edge);
    col += vec3(0.55, 0.64, 0.76) * rim * 0.7;

    float load = clamp(vLoad, 0.0, 1.0) * uContent;
    float done = smoothstep(0.48, 0.92, clamp(vProgress, 0.0, 1.0));
    float inputs = load * (1.0 - done);
    // A is 32×256 and B is 256×32. The green result is the 32×32 crossing.
    float aBand = step(0.06, uv.x) * step(uv.x, 0.94) * step(0.44, uv.y) * step(uv.y, 0.56);
    float bBand = step(0.44, uv.x) * step(uv.x, 0.56) * step(0.06, uv.y) * step(uv.y, 0.94);
    float cTile = step(0.44, uv.x) * step(uv.x, 0.56) * step(0.44, uv.y) * step(uv.y, 0.56);
    col += uColorA * aBand * inputs;
    col += uColorB * bBand * inputs;
    col += uColorC * cTile * done * uContent;

    float pulse = 0.5 + 0.5 * sin(uTime * 5.2);
    col += vec3(0.45, 0.68, 0.95) * pulse * vHot * (0.12 + rim * 0.22);

    float dim = mix(0.42, 1.0, clamp(vDim, 0.0, 1.0));
    gl_FragColor = vec4(col * dim, 1.0);
  }
`;function xt(t){let n=new a(new Float32Array(t),1),r=new a(new Float32Array(t),1),i=new a(new Float32Array(t),1),o=new a(new Float32Array(t),1);return i.array.fill(1),{material:new e({uniforms:{uTime:{value:0},uContent:{value:1},uColorA:{value:new p(`#4c8dff`)},uColorB:{value:new p(`#f2a24a`)},uColorC:{value:new p(`#3ddc97`)}},vertexShader:yt,fragmentShader:bt,side:2,toneMapped:!1}),progress:n,load:r,dim:i,hot:o}}var St=`
  attribute float aFill;
  attribute float aOpacity;
  attribute float aDim;
  varying vec2 vUv;
  varying float vFill;
  varying float vOpacity;
  varying float vDim;
  void main() {
    vUv = uv;
    vFill = aFill;
    vOpacity = aOpacity;
    vDim = aDim;
    vec4 local = instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * local;
  }
`,Ct=`
  precision highp float;
  varying vec2 vUv;
  varying float vFill;
  varying float vOpacity;
  varying float vDim;
  uniform vec3 uColor;

  // Same cell pitch as A and B: 4 cells on a 32×32 tile is 32 across the 256 square.
  float gridFactor(vec2 uv, float cells) {
    vec2 q = uv * cells;
    vec2 fw = fwidth(q);
    float coverage = max(fw.x, fw.y);
    if (coverage > 0.48) return 0.0;
    vec2 dist = abs(fract(q - 0.5) - 0.5);
    vec2 aa = smoothstep(fw * 1.45, fw * 0.15, dist);
    float line = max(aa.x, aa.y);
    float fade = 1.0 - smoothstep(0.22, 0.48, coverage);
    return line * fade;
  }

  void main() {
    vec3 col = uColor * 0.78;
    float cells = gridFactor(vUv, 4.0);
    col += vec3(0.9) * cells * 0.55;
    float alpha = vFill * vOpacity * mix(0.55, 1.0, vDim);
    alpha = max(alpha, vOpacity * cells * 0.65 * mix(0.55, 1.0, vDim));
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;function wt(t){let n=new a(new Float32Array(t),1),r=new a(new Float32Array(t),1),i=new a(new Float32Array(t),1);return i.array.fill(1),{material:new e({uniforms:{uColor:{value:new p(`#3ddc97`)}},vertexShader:St,fragmentShader:Ct,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),fill:n,opacity:r,dim:i}}var Tt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Et=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec2 uCells;

  void main() {
    vec2 q = vUv * uCells;
    vec2 fw = max(fwidth(q), vec2(0.02));
    vec2 dist = min(fract(q), 1.0 - fract(q));
    vec2 line = 1.0 - smoothstep(fw * 0.2, fw * 1.1, dist);
    float grid = max(line.x, line.y);
    vec2 edge = min(vUv, 1.0 - vUv);
    float rim = 1.0 - smoothstep(0.0, fwidth(edge.x + edge.y) * 1.6, min(edge.x, edge.y));
    vec3 col = uColor * (0.55 + 0.45 * grid) + vec3(0.95) * rim;
    float alpha = uOpacity * (0.72 + 0.28 * max(grid, rim));
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`,Dt=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    vec2 q = vUv * 8.0;
    vec2 fw = max(fwidth(q), vec2(0.03));
    vec2 dist = min(fract(q), 1.0 - fract(q));
    float grid = max(
      1.0 - smoothstep(fw.x * 0.25, fw.x * 1.2, dist.x),
      1.0 - smoothstep(fw.y * 0.25, fw.y * 1.2, dist.y)
    );
    vec2 edge = min(vUv, 1.0 - vUv);
    float rim = 1.0 - smoothstep(0.0, 0.018, min(edge.x, edge.y));
    float mark = max(rim, grid * 0.55);
    if (mark < 0.04) discard;
    gl_FragColor = vec4(uColor, mark * uOpacity);
  }
`;function Ot(t){return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:0}},vertexShader:Tt,fragmentShader:Dt,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}function kt(t,n,r){return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:0},uCells:{value:new u(n,r)}},vertexShader:Tt,fragmentShader:Et,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}function At(e,t,n=36){let r=new m(e,!1,`catmullrom`,.35),i=[],a=[],o=[],s=new d(0,1,0),c=new d,l=new d,u=new d,f=new d;for(let e=0;e<=n;e++){let o=e/n,d=r.getPoint(o);r.getTangent(o,c),l.crossVectors(s,c),l.lengthSq()<1e-8&&l.set(1,0,0),l.normalize(),u.copy(d).addScaledVector(l,t*.5),f.copy(d).addScaledVector(l,-t*.5),i.push(u.x,u.y,u.z,f.x,f.y,f.z),a.push(o,0,o,1)}for(let e=0;e<n;e++){let t=e*2;o.push(t,t+1,t+2,t+1,t+3,t+2)}let p=new v;return p.setAttribute(`position`,new b(i,3)),p.setAttribute(`uv`,new b(a,2)),p.setIndex(o),p}var jt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Mt=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uActive;
  uniform float uTime;

  void main() {
    float across = abs(vUv.y - 0.5) * 2.0;
    float core = smoothstep(1.0, 0.08, across);
    float hot = smoothstep(0.48, 0.0, across);
    float edgeFade = smoothstep(0.0, 0.055, vUv.x) * (1.0 - smoothstep(0.94, 1.0, vUv.x));
    float stream = fract(vUv.x * 2.0 - uTime * 0.42);
    float packet = smoothstep(0.18, 0.0, abs(stream - 0.1));
    float streamB = fract(vUv.x * 2.0 - uTime * 0.42 + 0.5);
    float packetB = smoothstep(0.14, 0.0, abs(streamB - 0.1));
    float packets = (packet + packetB * 0.7) * uActive;
    float intensity = core * (0.08 + hot * 0.06 + packets * 0.68) * uOpacity * edgeFade;
    gl_FragColor = vec4(uColor * intensity * 1.25, 1.0);
  }
`;function Nt(t,n,r){let i=new e({uniforms:{uColor:{value:n},uOpacity:{value:0},uActive:{value:0},uTime:{value:0}},vertexShader:jt,fragmentShader:Mt,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),a=new h(At(t,r),i);return a.frustumCulled=!1,a.renderOrder=5,{mesh:a,material:i}}function Pt(e){return new d(e[0],e[1],e[2])}function Ft(e,t){e.rotation.x=-Math.PI/2,e.position.set(t[0],t[1],t[2])}function Q(e,t,n=``){let r=document.createElement(`div`);r.className=`tag ${n}`.trim(),r.innerHTML=e;let i=new y(r);return i.position.set(t[0],t[1],t[2]),i}function It(e){return e?`<b>L2</b>`:`<b>L2</b><span class="kicker">40 MB</span><span>A+B ${Pe(Re())}</span>`}function $(e,t=.58){return new i({color:e,roughness:t,metalness:.42,envMapIntensity:.28})}function Lt(e){let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)}function Rt(e,t,n,r,i){let a=Math.min(1,Math.max(0,n)),o=Math.sin(Math.PI*a);return[e[0]+(t[0]-e[0])*a,e[1]+(t[1]-e[1])*a+o*r,e[2]+(t[2]-e[2])*a+o*i]}function zt(e,t,n,r){let i=[];for(let a=0;a<=12;a++)i.push(Pt(Rt(e,t,a/12,n,r)));return i}function Bt(e,t){let[n,r]=Ee(e),i=(t+.5)/8,a=Te(e,t),o=a[2]<ve.center[2]?1.05:-.05,s=Oe(ve.center,T,T,i,(n+r)/2),c=Oe(ve.center,T,T,i,o);return[Pt([s[0],s[1]+.1,s[2]]),Pt([c[0],c[1]+.18,c[2]]),Pt([c[0]*.35+a[0]*.65,1.18,c[2]*.35+a[2]*.65]),Pt([a[0],a[1]+.32,a[2]])]}function Vt(e,t){let[n,r]=De(t),i=(n+r)/2,a=Te(e,t),o=a[2]<ye.center[2]?1.05:-.05,s=Oe(ye.center,T,T,i,1-(e+.5)/8),c=Oe(ye.center,T,T,i,o);return[Pt([s[0],s[1]+.1,s[2]]),Pt([c[0],c[1]+.18,c[2]]),Pt([c[0]*.35+a[0]*.65,1.22,c[2]*.35+a[2]*.65]),Pt([a[0],a[1]+.32,a[2]])]}var Ht=[6976384,5134694,8226708,4081748,6055794,9082017,5595244,4542042,7239812];function Ut(e,a=!1,s=!0){let u=new c;u.name=`gpu`,e.add(u);let d=new c;d.name=`board`;let m=new c;m.name=`hbmGroup`;let v=new c;v.name=`gpuPackage`;let y=new c;y.name=`overlays`,u.add(d,m,v,y);let b=1.45,x=ae.depth+b,S=b/2,ee=new h(new _(ae.width,.16,x,3,.08),$(2371626,.72));ee.position.set(0,.08,S),d.add(ee);let te=new h(new _(ae.width-.8,.03,ae.depth-.9,2,.04),$(3228216,.58));te.position.set(0,.17,0),d.add(te);let C=new h(new _(.22,.34,x+.72,2,.04),$(11055031,.3));C.position.set(-ae.width/2-.08,.2,S);let ne=new h(new _(1.18,.56,1.72,2,.08),$(1053722,.8));ne.position.set(ae.width/2-.82,.43,-2.6),d.add(C,ne);let ie=new i({color:14727258,metalness:.55,roughness:.38,envMapIntensity:.4}),le=.82,ue=S+x/2-.16+le/2,pe=8.56,me=-3.54,he=new h(new f(pe,.04,le),$(790032,.5));he.position.set(me,.1,ue),d.add(he);let ge=pe/84,be=new f(ge*.55,.055,.67),O=new g(be,ie,80),k=new o,Me=0;for(let e=0;e<82;e++)e!==17&&e!==18&&(k.position.set(me-pe/2+(e+1.2)*ge,.14500000000000002,ue),k.updateMatrix(),O.setMatrixAt(Me++,k.matrix));O.instanceMatrix.needsUpdate=!0,d.add(O);let ze=new h(new _(fe.width,.2,fe.depth,3,.08),$(9345187,.38));ze.position.set(0,.28,0);let Be=new h(new _(de.width,.06,de.depth,2,.03),$(1514272,.7));Be.position.set(0,.4,0),v.add(ze,Be);for(let e of[-ce,ce]){let t=new h(new _(oe,.05,se,2,.03),$(2238512,.55));t.position.set(0,.46,e),v.add(t)}let A=we(),He=0;for(let e of xe){let t=new h(new _(A+.28,.08,A+.28,2,.04),$(1712166,.6));t.position.set(e.x,.22,e.z);let n=new h(new _(A,e.height,A,3,.06),$(2896700,.46));n.position.set(e.x,.3+e.height/2,e.z);let r=e.role===`A`?5017087:e.role===`B`?15901258:e.role===`C`?4054167:Ht[He++%Ht.length],i=new h(new f(A*.62,.05,A*.62),$(r,.34));i.position.set(e.x,.3+e.height+.03,e.z);let a=-e.x,o=-e.z,s=Math.hypot(a,o)||1,c=a/s,l=o/s,u=.62,d=new h(new f(.14,.035,u),$(3818832,.48));d.position.set(e.x+c*(A*.5+u*.42),.25,e.z+l*(A*.5+u*.42)),d.rotation.y=Math.atan2(c,l),m.add(t,n,i,d)}let j=new p(`#4c8dff`),Ue=new p(`#f2a24a`),We=new p(`#3ddc97`);function M(e){let t=new c,r=new p(e),a=new i({color:r.clone().multiplyScalar(.28),roughness:.42,metalness:.34,emissive:r,emissiveIntensity:.22,transparent:!0,opacity:1,depthWrite:!1}),o=new h(new f(T,.08,T),a);o.position.y=-.05,o.renderOrder=3;let s=new h(new n(T*.96,T*.96),mt(e));return s.rotation.x=-Math.PI/2,s.position.y=.002,s.renderOrder=4,t.add(o,s),{object:t,material:s.material,plate:a}}let N=Ce(Se(`A`)),P=Ce(Se(`B`)),Ge=Ce(Se(`C`)),F=M(`#4c8dff`),I=M(`#f2a24a`),Ke=M(`#4c8dff`),qe=M(`#f2a24a`),Je=M(`#3ddc97`);F.object.position.set(N[0],N[1],N[2]),I.object.position.set(P[0],P[1],P[2]),m.add(F.object,I.object),y.add(Ke.object,qe.object,Je.object);let L=new c;L.name=`l2`,v.add(L);let Ye=new i({color:6058116,emissive:9350348,emissiveIntensity:.18,roughness:.4,metalness:.45,envMapIntensity:.35}),R=new h(new _(E.width,.12,E.depth,3,.04),Ye);R.position.set(E.center[0],E.center[1],E.center[2]),L.add(R);let z=new h(new n(_e.width,_e.depth),vt(_e.cellsX,_e.cellsZ));Ft(z,[0,E.center[1]+.08,0]),z.renderOrder=1,L.add(z);let B=new c;B.name=`interconnect`,v.add(B);let Xe=Nt(zt(N,ve.center,2.9,-1.35),j,.28),V=Nt(zt(P,ye.center,2.9,1.35),Ue,.28),Ze=Nt(zt(D,Ge,1.6,.35),We,.28);B.add(Xe.mesh,V.mesh,Ze.mesh);let H=Array.from({length:8},()=>[]),Qe=Array.from({length:8},()=>[]);for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=Nt(Bt(e,t),j,.16),r=Nt(Vt(e,t),Ue,.16);H[e].push(n),Qe[t].push(r),B.add(n.mesh,r.mesh)}let U=new c;U.name=`smArray`,v.add(U);let $e=new _(re,.26,re,2,.05),W=new g($e,new i({color:16777215,roughness:.62,metalness:.32,envMapIntensity:.22,emissive:592656,emissiveIntensity:.8}),64);W.frustumCulled=!1;let G=xt(64),K=new n(.46,.46);K.setAttribute(`aProgress`,G.progress),K.setAttribute(`aLoad`,G.load),K.setAttribute(`aDim`,G.dim),K.setAttribute(`aHot`,G.hot);let q=new g(K,G.material,64);q.frustumCulled=!1;let J=wt(64),Y=new n(ke,ke);Y.setAttribute(`aFill`,J.fill),Y.setAttribute(`aOpacity`,J.opacity),Y.setAttribute(`aDim`,J.dim);let et=new g(Y,J.material,64);et.frustumCulled=!1,et.renderOrder=6,U.add(W,q,et);let tt=kt(`#4c8dff`,8,1),nt=kt(`#f2a24a`,1,8),rt=new h(new n(T,ke),tt),it=new h(new n(ke,T),nt);Ft(rt,[0,0,0]),Ft(it,[0,0,0]),rt.renderOrder=5,it.renderOrder=5,rt.visible=!1,it.visible=!1,U.add(rt,it);let at=Ot(`#3ddc97`),ot=new h(new n(T,T),at);Ft(ot,D),ot.renderOrder=5,y.add(ot);let X=new o,st=[];for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=e*8+t,r=Te(e,t);st.push(r),X.position.set(r[0],r[1],r[2]),X.rotation.set(0,0,0),X.scale.set(1,1,1),X.updateMatrix(),W.setMatrixAt(n,X.matrix),X.position.set(r[0],r[1]+.15,r[2]),X.rotation.x=-Math.PI/2,X.updateMatrix(),q.setMatrixAt(n,X.matrix),W.setColorAt(n,new p(dt.idle))}W.instanceMatrix.needsUpdate=!0,q.instanceMatrix.needsUpdate=!0,W.instanceColor&&(W.instanceColor.needsUpdate=!0);let ct=Ve(),lt=Ne(je()),ut=`${ct.n}×${ct.n}`,Z={hbm:Q(`<b>HBM</b><span class="kicker">6 low stacks</span>`,[Se(`A`).x-1.65,1.75,0],`hw`),hbmRight:Q(`<b>HBM</b><span class="kicker">beside die</span>`,[Se(`B`).x+1.65,1.75,0],`hw`),a:Q(`<b>A · ${ut}</b><span>${lt} · FP32</span>`,[N[0],N[1]+.7,N[2]],`a`),b:Q(`<b>B · ${ut}</b><span>${lt} · FP32</span>`,[P[0],P[1]+.7,P[2]],`b`),l2:Q(It(!1),[0,1.05,E.depth/2+.55],`hw`),gpu:Q(`<b>GPU package</b>`,[-(fe.width/2)-1.15,.9,fe.depth/2-.55],`hw`),smTop:Q(`<b>SMs</b>`,[0,1.2,-(ce+se*.28)],`hw`),smBottom:Q(`<b>SMs</b>`,[0,1.2,ce+se*.28],`hw`),working:Q(`<b>A + B in L2</b><span>${ut} · ${lt} each</span><span>${Pe(Re())}</span>`,[-(oe/2)-.95,1.75,.18]),panelA:Q(`<b>A panel</b><span>into this SM</span>`,[0,2,0],`a`),panelB:Q(`<b>B panel</b><span>into this SM</span>`,[0,2,0],`b`),tileC:Q(`<b>C · 32×32</b><span>${Ne(Le())}</span>`,[0,2,0],`c`),formed:Q(`<b>C · ${ut}</b><span>8×8 tiles · one matrix</span><span>${lt}</span>`,[D[0],D[1]+.85,D[2]],`c`),stored:Q(`<b>C · ${ut}</b><span>${lt} · back in HBM</span>`,[Ge[0],Ge[1]+.55,Ge[2]],`c`)};if(Z.l2.center.set(.5,0),s&&y.add(...Object.values(Z)),a){let e=[[0,0,5017087],[0,7,15901258],[7,0,4054167],[w[0].row,w[0].col,16777215]];for(let[n,i,a]of e){let e=new h(new t(.12,12,12),new r({color:a})),o=Te(n,i);e.position.set(o[0],o[1]+.8,o[2]),U.add(e)}}let ft=new l,pt=new p,gt=new p(`#d7deea`);function _t(e,t,n,r){e.material.uniforms.uOpacity.value=t,e.material.uniforms.uActive.value=n,e.material.uniforms.uTime.value=r}function yt(e,t,n,r,i=0){e.object.position.set(t[0],t[1],t[2]),e.object.visible=n>.02,e.plate.opacity=n;let a=Math.sin(Math.PI*Math.min(1,Math.max(0,r))),o=1+a*.045;e.object.scale.setScalar(o),e.object.rotation.y=Math.sin(r*Math.PI*2+i)*a*.055,e.object.rotation.z=Math.sin(r*Math.PI+i)*a*.035}function bt(e,t){ht(F.material,e.hbmA),ht(I.material,e.hbmB),F.plate.opacity=e.hbmA.opacity,I.plate.opacity=e.hbmB.opacity,F.object.visible=e.hbmA.opacity>.02,I.object.visible=e.hbmB.opacity>.02;let n=Rt(N,ve.center,e.travelA,2.9,-1.35),r=Rt(P,ye.center,e.travelB,2.9,1.35),i=Rt(D,Ge,e.travelC,1.6,.35);yt(Ke,n,+(e.travelA>.015),e.travelA,0),yt(qe,r,+(e.travelB>.015),e.travelB,1.2),yt(Je,i,e.cMover,e.travelC,2.1),ht(Ke.material,e.l2A),ht(qe.material,e.l2B),ht(Je.material,e.l2C,e.cMover),Ye.emissiveIntensity=.16+e.l2Pulse*.9;let a=1+e.l2Pulse*.012;R.scale.set(a,1,a),_t(Xe,e.channelA.opacity,e.channelA.active,e.t),_t(V,e.channelB.opacity,e.channelB.active,e.t),_t(Ze,e.returnFlow.opacity,e.returnFlow.active,e.t),H.forEach((t,n)=>{t.forEach((t,r)=>{let i=n===e.focus.row&&r===e.focus.col?e.focus.amount:0;_t(t,i,i,e.t)})}),Qe.forEach((t,n)=>{t.forEach((t,r)=>{let i=r===e.focus.row&&n===e.focus.col?e.focus.amount:0;_t(t,i,i,e.t+.35)})}),G.material.uniforms.uTime.value=e.t,G.material.uniforms.uContent.value=e.windowContent;let o=G.progress.array,s=G.load.array,c=G.dim.array,l=G.hot.array,u=J.fill.array,d=J.opacity.array,f=J.dim.array;for(let n=0;n<64;n++){let r=e.blocks[n],a=Math.floor(n/8),p=n%8,m=t!==null&&t.row===a&&t.col===p;o[n]=r.progress,s[n]=r.load,c[n]=r.dim,l[n]=m?Math.max(r.hot,.65):r.hot;let h=Lt((r.progress-.5)/.42);u[n]=1,d[n]=h*e.tileOpacity,f[n]=r.dim,pt.set(dt[r.state]),m&&pt.lerp(gt,.42),pt.multiplyScalar(.62+.38*r.dim),W.setColorAt(n,pt);let g=e.focus.tour>0&&a===e.focus.row&&p===e.focus.col,_=1;e.focus.tour>0&&(_=g?1+.09*e.focus.amount:1-.025*e.focus.tour),m&&(_=Math.max(_,1.08));let v=g?e.focus.amount*.095:0,y=st[n];X.position.set(y[0],y[1]+v,y[2]),X.rotation.set(0,0,0),X.scale.set(_,_,_),X.updateMatrix(),W.setMatrixAt(n,X.matrix),X.position.set(y[0],y[1]+.15+v,y[2]),X.rotation.set(-Math.PI/2,0,0),X.scale.set(_,_,_),X.updateMatrix(),q.setMatrixAt(n,X.matrix);let b=[y[0],y[1]+.66,y[2]],x=Ae(a,p,i),S=e.assemble,ee=Math.sin(Math.PI*S)*.9;X.position.set(b[0]+(x[0]-b[0])*S,b[1]+(x[1]-b[1])*S+ee,b[2]+(x[2]-b[2])*S),X.rotation.set(-Math.PI/2,0,0),X.scale.set(1,1,1),X.updateMatrix(),et.setMatrixAt(n,X.matrix)}G.progress.needsUpdate=!0,G.load.needsUpdate=!0,G.dim.needsUpdate=!0,G.hot.needsUpdate=!0,J.fill.needsUpdate=!0,J.opacity.needsUpdate=!0,J.dim.needsUpdate=!0,W.instanceMatrix.needsUpdate=!0,q.instanceMatrix.needsUpdate=!0,et.instanceMatrix.needsUpdate=!0,W.instanceColor&&(W.instanceColor.needsUpdate=!0);let p=e.callouts,m=(1-e.focus.tour).toFixed(3);for(let e of[`hbm`,`hbmRight`,`gpu`,`smTop`,`smBottom`])Z[e].element.style.opacity=m;let h=e.travelA>.015&&e.travelA<.992||e.travelB>.015&&e.travelB<.992,g=e.blocks.some(e=>e.load>.04||e.progress>.04),_=e.travelC>.015||e.assemble>.02,v=It(h||e.focus.tour>0||g||_);Z.l2.element.innerHTML!==v&&(Z.l2.element.innerHTML=v),Z.a.position.set(n[0],n[1]+.55,n[2]-T*.78),Z.b.position.set(r[0],r[1]+.55,r[2]-T*.78),Z.working.element.style.opacity=p.workingSet.toFixed(3),Z.stored.element.style.opacity=p.stored.toFixed(3);let y=i;Z.formed.position.set(y[0],y[1]+.72,y[2]-T*.15),Z.formed.element.style.opacity=(e.assemble*(1-e.travelC)).toFixed(3),ot.position.set(D[0],D[1],D[2]),at.uniforms.uOpacity.value=e.assemble*(1-e.travelC)*(1-Lt((e.assemble-.72)/.28));let b=e.focus.amount;Z.panelA.element.style.opacity=b.toFixed(3),Z.panelB.element.style.opacity=b.toFixed(3);let x=e.focus.row>=0?e.focus.row*8+e.focus.col:-1,S=x>=0?e.blocks[x]:null,ee=S?S.load*(1-Lt((S.progress-.58)/.32)):0,te=S?S.load*e.focus.tour*(1-Math.min(1,ee))*.42:0,C=Math.max(ee,te),ne=e.focus.tour>0&&C>.02&&S!==null;if(rt.visible=ne,it.visible=ne,ne&&S){let t=Te(e.focus.row,e.focus.col),n=t[1]+.62;rt.position.set(t[0],n,t[2]),it.position.set(t[0],n+.01,t[2]),rt.scale.set(Math.max(S.load,.04),1,1),it.scale.set(1,Math.max(S.load,.04),1),tt.uniforms.uOpacity.value=C,nt.uniforms.uOpacity.value=C}let re=S?Lt((S.progress-.5)/.42):0;if(Z.tileC.center.set(0,.5),Z.tileC.element.style.opacity=(re*e.focus.tour*e.tileOpacity).toFixed(3),S&&e.focus.row>=0){let t=Te(e.focus.row,e.focus.col);Z.tileC.position.set(t[0]+T*.5+.18,t[1]+.7,t[2]),Z.tileC.element.innerHTML=`<b>C · 32×32</b><span>${Ne(Le())}</span>`}if(e.focus.row>=0){let{n:t,tileM:n,tileN:r}=ct,i=e.focus.row*n,a=e.focus.col*r,[o,s]=Ee(e.focus.row),c=Oe(ve.center,T,T,.5,(o+s)/2);Z.panelA.position.set(ve.center[0]-T*1.55,c[1]+.4,c[2]),Z.panelA.element.innerHTML=`<b>A[${i}:${i+n}, :] · ${n}×${t}</b><span>${Pe(Fe())}</span>`;let[l,u]=De(e.focus.col),d=Oe(ye.center,T,T,(l+u)/2,0);Z.panelB.position.set(d[0],d[1]+.4,d[2]+.95),Z.panelB.element.innerHTML=`<b>B[:, ${a}:${a+r}] · ${t}×${r}</b><span>${Pe(Ie())}</span>`}}function St(e,t){ft.setFromCamera(e,t);let n=ft.intersectObject(W,!1)[0];return!n||n.instanceId===void 0?null:{row:Math.floor(n.instanceId/8),col:n.instanceId%8}}return{update:bt,pick:St}}export{ut as a,Fe as c,Le as d,Pe as f,Te as h,$e as i,Ie as l,Re as m,Qe as n,ct as o,Ve as p,Ze as r,Z as s,Ut as t,A as u};