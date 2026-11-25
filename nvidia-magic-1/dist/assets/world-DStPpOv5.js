import{G as e,K as t,L as n,M as r,N as i,O as a,P as o,Q as s,T as c,V as l,X as u,Z as d,f,g as p,h as m,j as h,k as g,n as _,p as v,r as y,x as b}from"./render-performance-CrZQPUxh.js";import{a as ee,i as x,n as te,r as ne,t as S}from"./gpu-timing-BHilBst7.js";import{r as re,s as ie}from"./timeline-DWXhnMUK.js";var ae=.68,oe=.51,se=.62,ce=[{row:3,col:0},{row:3,col:1},{row:3,col:2},{row:3,col:3},{row:3,col:4},{row:3,col:5},{row:3,col:6},{row:3,col:7}],C=1.34,le=C/32,ue={width:28,depth:11.62},de=5.7700000000000005,fe=2.55+.42,w={center:[0,.56,0],width:de,depth:1.5},pe=w.depth/2+.12+fe/2,me=.26,he=.28,ge={width:6.61,depth:pe*2+fe+me*2},_e={width:ge.width+he*2,depth:ge.depth+he*2},ve=.08,ye=w.depth-ve*2,be=w.width-ve*2,xe=ye/4,Se={width:be,depth:ye,cellsX:Math.round(be/xe),cellsZ:4},T={center:[-1.85,.96,0],width:C,depth:le},Ce={center:[1.85,.96,0],width:C,depth:C},E=[0,1.62,0],we=1.48,Te=_e.width/2+.52+1.76/2,Ee=[{id:`W0`,x:-Te,z:-2.85,role:`idle`,height:.68},{id:`W1`,x:-Te,z:0,role:`A`,height:.76},{id:`W2`,x:-Te,z:2.85,role:`idle`,height:.7},{id:`E0`,x:Te,z:-2.85,role:`idle`,height:.7},{id:`E1`,x:Te,z:0,role:`B`,height:.76},{id:`E2`,x:Te,z:2.85,role:`C`,height:.72}];function De(e){let t=Ee.find(t=>t.role===e);if(!t)throw Error(`missing HBM ${e}`);return t}function Oe(e){return[e.x,.3+e.height+.09,e.z]}function ke(){return we}function Ae(e,t){let n=e<4?0:1,r=e-n*4,i=3*ae,a=(n===0?-1:1)*pe;return[-4.760000000000001/2+t*ae,se,a-i/2+r*ae]}function je(e,t=8){return[1-(e+1)/t,1-e/t]}function Me(e,t=8){return[e/t,(e+1)/t]}function Ne(e,t,n,r,i){return[e[0]+(r-.5)*t,e[1],e[2]+(.5-i)*n]}var Pe=C/8;function Fe(e,t,n){return[n[0]+(t-7/2)*Pe,n[1],n[2]]}var D={m:1,k:256,n:256,elementBytes:4,tileN:32,smCount:64,activeSmCount:8,activeRow:3},Ie=41943040;function O(e){return e<1024?`${e} B`:`${Math.round(e/1024)} KB`}function k(e){let t=e/Ie*100,n=t>=10?0:2;return`${O(e)} · ${t.toFixed(n)}% of L2`}function A(){return D.m*D.k*D.elementBytes}function Le(){return D.k*D.n*D.elementBytes}function Re(){return D.m*D.n*D.elementBytes}function ze(){return D.k*D.tileN*D.elementBytes}function Be(){return D.m*D.tileN*D.elementBytes}function Ve(){return A()+Le()}function He(){return A()+ze()+Be()}function Ue(){return 2*D.m*D.k*D.n}function We(){return Ue()/(A()+Le()+Re())}function Ge(){let{m:e,k:t,n,tileN:r,elementBytes:i,activeRow:a}=D,o=n/r;if(!Number.isInteger(o)||o!==D.activeSmCount)throw Error(`tileN must split the output row across the active SMs`);let s=[];for(let n=0;n<8;n++)for(let i=0;i<8;i++){let o=n*8+i;s.push({id:o,row:n,col:i,smId:o,active:n===a,yRegion:{row:0,col:i*r,rows:e,cols:r},xRegion:{row:0,col:0,rows:e,cols:t},wRegion:{row:0,col:i*r,rows:t,cols:r}})}let c=(e,t,n)=>({id:e,rows:t,cols:n,bytes:t*n*i});return{m:e,k:t,n,tileN:r,gridN:o,elementBytes:i,matrices:{x:c(`x`,e,t),W:c(`W`,t,n),y:c(`y`,e,n)},blocks:s}}var Ke=Ge();function qe(){return Ke}function Je(e,t){let n=Ke.blocks.find(n=>n.row===e&&n.col===t);if(!n)throw Error(`no block at ${e},${t}`);return n}var j=2,M=ee(A()),N=ee(A()+Le()),Ye=j+ne(M),P=j+ne(N),Xe=P+.2,F=Xe+2,Ze=.9,I=F+ce.length*Ze,Qe=S.l2Latency,$e=Qe+1024/S.smBytesPerCycle,et=4096/S.smBytesPerCycle,tt=e=>$e+(e+1)*et,nt=tt(7)+re,rt=ie/S.fp32Lanes,it=(D.activeSmCount-1)*S.launchStagger+nt,L=I+.2,at={t:L,cycle:N,cycles:it},R=L+ne(it)+.5,ot=6.3,z=R+ot,B=z+.4,V=B+1.25,H=ee(Re()),U={t:V,cycle:N+it,cycles:H,prelude:{from:R-.2,share:.4}},W=V+ne(H),st=W+4.5,G=te([{t:j,cycle:0,cycles:N},at,U]),ct={hbmIn:N,sm:it,out:H,total:G.total,inBytes:A()+Le(),outBytes:Re(),flops:Ue(),activeSms:D.activeSmCount,math:Array.from({length:8},(e,t)=>{let n=N+tt(t);return[n,n+rt/8]})},K=e=>Math.round(e).toLocaleString(`en-US`),q=[{t:0,id:`establish`,short:`Decode`,title:`One row meets a weight matrix`,body:`x is only 1×256 (1 KB), while W is 256×256 (256 KB). One GPU clock drives this scene and the prefill scene: 300 cycles per second of playback.`},{t:j,id:`fill`,short:`To L2`,title:`The weights dominate the transfer`,body:`x is only latency: it lands after ~${K(M)} cycles. W adds 256 KB of streaming on top: ~${K(N)} cycles. Almost every byte belongs to W.`},{t:Xe,id:`cached`,short:`In cache`,title:`257 KB moved for one row`,body:`The input activation x and weight matrix W occupy 257 KB together. The multiply performs only 131k FLOPs: about 0.5 FLOP per byte.`},{t:F,id:`sms`,short:`Eight SMs`,title:`Only one strip of SMs has work`,body:`Clock stopped. Eight SMs split the 256-wide output. Each receives the same 1 KB row and a different 32 KB weight panel; the other 56 SMs stay idle.`},{t:L,id:`compute`,short:`Waiting on memory`,title:`Memory movement outweighs math`,body:`Clock running. Each SM waits ~${S.l2Latency} cycles for L2, then streams 33 KB at 64 B/cycle. Its ${S.fp32Lanes} FP32 lanes need only ${K(rt)} cycles of FMAs; the SM is done after ~${K(nt)} cycles, almost all of it waiting.`},{t:R,id:`concatenate`,short:`Concatenate`,title:`Place eight output slices side by side`,body:`Clock stopped. Each SM owns a different 1×32 range of y. The ranges join into one 1×256 row without any cross-SM addition; on the GPU they are just stores to adjacent addresses.`},{t:B,id:`writeback`,short:`Output`,title:`The concatenated row returns to HBM`,body:`The eight slices form y, a 1×256 row of only 1 KB. Returning it is almost pure latency: ~${K(H)} cycles.`},{t:W+.4,id:`bound`,short:`Memory-bound`,title:`${K(G.total)} cycles, almost no math`,body:`HBM in ${K(N)} · SMs ${K(it)} (${K(rt)} of FMAs) · HBM out ${K(H)}. ≈0.5 FLOP/byte: memory latency and bandwidth set the time, not peak compute. Prefill does 256× the math in about twice the time.`}];function lt(){return[0,0,0,0,0,0,0,0]}function ut(e){return Math.min(1,Math.max(0,e))}function J(e,t,n){return ut((e-t)/(n-t))}function dt(e){let t=ut(e);return t*t*(3-2*t)}function Y(e,t,n){return dt((e-t)/(n-t))}function X(e,t,n){return e+(t-e)*n}function ft(e,t,n){return[X(e[0],t[0],n),X(e[1],t[1],n),X(e[2],t[2],n)]}function pt(e,t,n){let r=(e-(t-n/2))/n;return r<=0||r>=1?0:Math.sin(r*Math.PI)**2}function mt(e){return{scan:-1,region:null,regionStrength:0,panelEdges:.14,lanes:lt(),laneAxis:1,...e}}function ht(e){let t=q[0];for(let n of q)e>=n.t&&(t=n);return t}function gt(e){let t=Oe(De(`C`)),n=[{t:0,position:[0,25.5,14.5],target:[0,.25,0]},{t:j,position:[0,22,10.5],target:[0,.65,0]},{t:3.8,position:[0,15.8,5.7],target:[0,.82,0]},{t:Xe+.2,position:[.08,15.5,4.4],target:[0,.68,0]},{t:F,position:[.04,14.8,5.2],target:[0,.58,-.45]},{t:I,position:[.02,14.5,5.5],target:[0,.55,-.45]},{t:B,position:[.15,12.2,8],target:[0,1.35,0]},{t:B+1.1,position:[.35,10.4,6.6],target:[0,1.5,0]},{t:B+2.2,position:[5.4,11.2,7.2],target:[t[0],.82,t[2]]},{t:st,position:[7.4,10.4,7],target:[t[0],.65,t[2]]}];if(e<=n[0].t)return{position:n[0].position,target:n[0].target};let r=n[n.length-1];if(e>=r.t)return{position:r.position,target:r.target};let i=0;for(;i<n.length-2&&e>n[i+1].t;)i+=1;let a=n[i],o=n[i+1],s=dt((e-a.t)/(o.t-a.t));return{position:ft(a.position,o.position,s),target:ft(a.target,o.target,s)}}function _t(e){return dt(e/.12)*(1-dt((e-.82)/.14))}function vt(e){if(e<F||e>=I)return null;let t=e-F,n=Math.min(ce.length-1,Math.floor(t/Ze)),r=(t-n*Ze)/Ze,i=ce[n],a=Y(e,F,F+.28)*(1-Y(e,I-.18,I));return{index:n,row:i.row,col:i.col,amount:_t(r),tour:a,local:r}}function yt(e){let{row:t,col:n}=ce[e],r=n*D.tileN;return{title:`SM (${t}, ${n}) · output ${r}:${r+D.tileN}`,body:`The same x row (${O(A())}) meets W[:, ${r}:${r+D.tileN}] (${O(ze())}). ${O(He())} of traffic enables only 16,384 FLOPs.`}}function bt(e,t,n,r){if(t!==D.activeRow)return{row:t,col:n,state:`idle`,progress:0,load:0,dim:r?.12:.42,hot:0};let i=F+n*Ze,a=Y(e,i+.1,i+.42)*(1-Y(e,I-.2,L)),o=0;if(e>=L){let t=N+n*S.launchStagger,r=e=>G.timeOf(at,t+e);a=Math.max(a,J(e,r(Qe),r(tt(7)))),o=J(e,r(tt(0)),r(nt))}let s=r!==null&&r.col===n&&r.amount>.18,c=`idle`;e>=F&&(c=`assigned`),a>.02&&o<.97&&(c=o<=0?`loading`:`computing`),o>=.97&&(c=`complete`);let l=1;return r?.tour&&(l=s?1:.36),{row:t,col:n,state:c,progress:o,load:a,dim:l,hot:+!!s}}function xt(e){let t=ut((e-R)/ot),n=Y(e,R-.18,R+.12)*(1-Y(e,z,z+.22)),r=Y(e,z-.08,z+.18),i=Math.min(8,Math.floor(t*8+.001));return{active:n,complete:r,progress:t,status:t>=1?`8 slices · one contiguous output row`:`${i}/8 slices placed · no addition`}}function St(e){let t=Math.min(st,Math.max(0,e)),n=qe(),r=vt(t),i=J(t,j,Ye),a=J(t,j,P),o=J(t,V,W),s=Y(t,B+.65,B+.95),c=lt();r&&(c[r.col]=r.tour);let l=i>=.992,u=a>=.992,d=n.blocks.map(e=>bt(t,e.row,e.col,r)),f=d.filter(e=>e.row===D.activeRow),p=f.reduce((e,t)=>e+t.progress,0)/f.length,m=Y(t,1.95,2.3)*(1-Y(t,Ye-.15,Ye+.35)),h=Y(t,1.95,2.3)*(1-Y(t,P-.15,P+.35)),g=Y(t,V,V+.35)*(1-Y(t,W-.2,W+.25)),_={...ht(t)};r&&Object.assign(_,yt(r.index));let v=xt(t),y=`waiting`,b=0;return r?(y=`1×32 · SM ${r.row},${r.col}`,b=(r.index+r.local)/ce.length*.45):t>=L&&p<.98?(y=`8 × 1×32`,b=.45+p*.55):p>=.98&&t<R?(y=`8 output slices · ready to concatenate`,b=.7):t>=R&&t<z+.2?(y=v.status,b=.7+ut((t-R)/ot)*.25):t>=z&&t<V?(y=`1 concatenated output row`,b=1):t>=V&&t<W?(y=`1×256 · SMs → HBM`,b=1):t>=W&&(y=`1×256 · 1 KB in HBM`,b=1),{t,phase:_,camera:gt(t),gpu:Ct(t),hbmA:mt({opacity:X(1,.2,Math.min(1,i/.08)),fill:1,panelEdges:.35}),hbmB:mt({opacity:X(1,.2,Math.min(1,a/.08)),fill:1,panelEdges:.35}),hbmC:mt({opacity:0,fill:1,panelEdges:.4}),l2A:mt(l?{opacity:1,fill:1,panelEdges:.72,region:r?[0,0,1,1]:null,regionStrength:r?.tour??0}:{opacity:1,fill:1,scan:i>.02&&i<.98?1-i:-1,panelEdges:.5}),l2B:mt(u?{opacity:1,fill:1,panelEdges:.72,lanes:c,laneAxis:2}:{opacity:1,fill:1,scan:a>.02&&a<.98?1-a:-1,panelEdges:.5,laneAxis:2}),l2C:mt({opacity:1,fill:1,panelEdges:.7}),l2Pulse:Math.max(pt(t,Ye+.1,.75),pt(t,P+.1,.9)),channelA:{opacity:m,active:m},channelB:{opacity:h,active:h},returnFlow:{opacity:g,active:g},travelA:i,travelB:a,travelC:o,cMover:s,windowContent:1-Y(t,B+.05,B+.85),focus:r?{row:r.row,col:r.col,amount:r.amount,tour:r.tour}:{row:-1,col:-1,amount:0,tour:0},assemble:Y(t,B,B+.85),tileOpacity:Y(t,L,L+.4),concatenate:v,blocks:d,callouts:{workingSet:Y(t,Xe+.1,Xe+.55)*(1-Y(t,F-.3,F+.1)),stored:Y(t,W-.25,W+.2)},meters:{a:t<j?`x · 1×256 · 1 KB in HBM`:i>=1?`x · 1×256 · 1 KB in L2`:`x · 1×256 · HBM → L2`,b:t<j?`W · 256×256 · 256 KB in HBM`:a>=1?`W · 256×256 · 256 KB in L2`:`W · 256×256 · HBM → L2`,c:y,aBar:i,bBar:a,cBar:b}}}function Ct(e){let t=G.cycleAt(e),n=G.running(e),r=x(t);return t<=0?r=`kernel not started`:t>=G.total?r+=` · done`:n||(r+=` · paused to explain`),{cycles:t,running:n,label:r}}function wt(e){let t=St(G.timeAtCycle(e)),n=e>=G.total;return{...t,gpu:{cycles:e,running:e>0&&!n,label:x(e)}}}function Tt(){return`DECODE · 1×256 · FP32 · ${O(Le())} weights · ${O(Re())} output · ${Ue().toLocaleString(`en-US`)} FLOPs · ${We().toFixed(2)} FLOP/B`}var Et={idle:`#3a414d`,assigned:`#3e4b46`,loading:`#3c4654`,computing:`#3d4c5e`,complete:`#2f5644`},Dt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Ot=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFill;
  uniform float uScan;
  uniform vec4 uRegion;
  uniform float uRegionStrength;
  uniform float uPanelEdges;
  uniform vec2 uCells;
  uniform vec2 uPanels;
  uniform float uLanes[8];
  uniform float uLaneAxis;

  float gridFactor(vec2 uv, vec2 cells) {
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

    float panels = gridFactor(vUv, uPanels);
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
`;function kt(t,n=32,r=n,i=8,a=i){return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:1},uFill:{value:1},uScan:{value:-1},uRegion:{value:new s},uRegionStrength:{value:0},uPanelEdges:{value:.14},uCells:{value:new u(n,r)},uPanels:{value:new u(i,a)},uLanes:{value:[0,0,0,0,0,0,0,0]},uLaneAxis:{value:1}},vertexShader:Dt,fragmentShader:Ot,transparent:!0,depthWrite:!1,side:2,toneMapped:!0})}function At(e,t,n=1){e.uniforms.uOpacity.value=t.opacity*n,e.uniforms.uFill.value=t.fill,e.uniforms.uScan.value=t.scan,e.uniforms.uRegionStrength.value=t.regionStrength,e.uniforms.uPanelEdges.value=t.panelEdges,e.uniforms.uLaneAxis.value=t.laneAxis;let r=e.uniforms.uLanes.value;for(let e=0;e<8;e++)r[e]=t.lanes[e];let i=e.uniforms.uRegion.value,a=t.region??[0,0,0,0];i.set(a[0],a[1],a[2],a[3])}var jt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Mt=`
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
`;function Nt(t,n){return new e({uniforms:{uCells:{value:new u(t,n)}},vertexShader:jt,fragmentShader:Mt,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}var Pt=`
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
`,Ft=`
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
    // Decode: x is one row and W is one 256×32 panel. Their result is 1×32.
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
`;function It(t){let n=new a(new Float32Array(t),1),r=new a(new Float32Array(t),1),i=new a(new Float32Array(t),1),o=new a(new Float32Array(t),1);return i.array.fill(1),{material:new e({uniforms:{uTime:{value:0},uContent:{value:1},uColorA:{value:new p(`#4c8dff`)},uColorB:{value:new p(`#f2a24a`)},uColorC:{value:new p(`#3ddc97`)}},vertexShader:Pt,fragmentShader:Ft,side:2,toneMapped:!1}),progress:n,load:r,dim:i,hot:o}}var Lt=`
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
`,Rt=`
  precision highp float;
  varying vec2 vUv;
  varying float vFill;
  varying float vOpacity;
  varying float vDim;
  uniform vec3 uColor;

  // One 1×32 result segment: four visible groups across, exactly one row high.
  float gridFactor(vec2 uv, vec2 cells) {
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
    float cells = gridFactor(vUv, vec2(4.0, 1.0));
    col += vec3(0.9) * cells * 0.55;
    float alpha = vFill * vOpacity * mix(0.55, 1.0, vDim);
    alpha = max(alpha, vOpacity * cells * 0.65 * mix(0.55, 1.0, vDim));
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;function zt(t){let n=new a(new Float32Array(t),1),r=new a(new Float32Array(t),1),i=new a(new Float32Array(t),1);return i.array.fill(1),{material:new e({uniforms:{uColor:{value:new p(`#3ddc97`)}},vertexShader:Lt,fragmentShader:Rt,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),fill:n,opacity:r,dim:i}}var Bt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Vt=`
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
`,Ht=`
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
`;function Ut(t,n=8,r=n){let i=Ht.replace(`vUv * 8.0`,`vUv * vec2(${n.toFixed(1)}, ${r.toFixed(1)})`);return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:0}},vertexShader:Bt,fragmentShader:i,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}function Wt(t,n,r){return new e({uniforms:{uColor:{value:new p(t)},uOpacity:{value:0},uCells:{value:new u(n,r)}},vertexShader:Bt,fragmentShader:Vt,transparent:!0,depthWrite:!1,side:2,toneMapped:!1})}function Gt(e,t,n=36){let r=new m(e,!1,`catmullrom`,.35),i=[],a=[],o=[],s=new d(0,1,0),c=new d,l=new d,u=new d,f=new d;for(let e=0;e<=n;e++){let o=e/n,d=r.getPoint(o);r.getTangent(o,c),l.crossVectors(s,c),l.lengthSq()<1e-8&&l.set(1,0,0),l.normalize(),u.copy(d).addScaledVector(l,t*.5),f.copy(d).addScaledVector(l,-t*.5),i.push(u.x,u.y,u.z,f.x,f.y,f.z),a.push(o,0,o,1)}for(let e=0;e<n;e++){let t=e*2;o.push(t,t+1,t+2,t+1,t+3,t+2)}let p=new v;return p.setAttribute(`position`,new b(i,3)),p.setAttribute(`uv`,new b(a,2)),p.setIndex(o),p}var Kt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,qt=`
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
`;function Jt(t,n,r){let i=new e({uniforms:{uColor:{value:n},uOpacity:{value:0},uActive:{value:0},uTime:{value:0}},vertexShader:Kt,fragmentShader:qt,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),a=new h(Gt(t,r),i);return a.frustumCulled=!1,a.renderOrder=5,{mesh:a,material:i}}function Z(e){return new d(e[0],e[1],e[2])}function Yt(e,t){e.rotation.x=-Math.PI/2,e.position.set(t[0],t[1],t[2])}function Q(e,t,n=``){let r=document.createElement(`div`);r.className=`tag ${n}`.trim(),r.innerHTML=e;let i=new y(r);return i.position.set(t[0],t[1],t[2]),i}function Xt(e){return e?`<b>L2</b>`:`<b>L2</b><span class="kicker">40 MB</span><span>input x + weights W · ${k(Ve())}</span>`}function $(e,t=.58){return new i({color:e,roughness:t,metalness:.42,envMapIntensity:.28})}function Zt(e){let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)}function Qt(e,t,n,r,i){let a=Math.min(1,Math.max(0,n)),o=Math.sin(Math.PI*a);return[e[0]+(t[0]-e[0])*a,e[1]+(t[1]-e[1])*a+o*r,e[2]+(t[2]-e[2])*a+o*i]}function $t(e,t,n,r){let i=[];for(let a=0;a<=12;a++)i.push(Z(Qt(e,t,a/12,n,r)));return i}function en(e,t){let[n,r]=je(e),i=(t+.5)/8,a=Ae(e,t),o=a[2]<T.center[2]?1.05:-.05,s=Ne(T.center,T.width,T.depth,i,(n+r)/2),c=Ne(T.center,T.width,T.depth,i,o);return[Z([s[0],s[1]+.1,s[2]]),Z([c[0],c[1]+.18,c[2]]),Z([c[0]*.35+a[0]*.65,1.18,c[2]*.35+a[2]*.65]),Z([a[0],a[1]+.32,a[2]])]}function tn(e,t){let[n,r]=Me(t),i=(n+r)/2,a=Ae(e,t),o=a[2]<Ce.center[2]?1.05:-.05,s=Ne(Ce.center,C,C,i,1-(e+.5)/8),c=Ne(Ce.center,C,C,i,o);return[Z([s[0],s[1]+.1,s[2]]),Z([c[0],c[1]+.18,c[2]]),Z([c[0]*.35+a[0]*.65,1.22,c[2]*.35+a[2]*.65]),Z([a[0],a[1]+.32,a[2]])]}var nn=[6976384,5134694,8226708,4081748,6055794,9082017,5595244,4542042,7239812];function rn(e,a=!1,s=!0){let u=new c;u.name=`gpu`,e.add(u);let d=new c;d.name=`board`;let m=new c;m.name=`hbmGroup`;let v=new c;v.name=`gpuPackage`;let y=new c;y.name=`overlays`,u.add(d,m,v,y);let b=1.45,ee=ue.depth+b,x=b/2,te=new h(new _(ue.width,.16,ee,3,.08),$(2371626,.72));te.position.set(0,.08,x),d.add(te);let ne=new h(new _(ue.width-.8,.03,ue.depth-.9,2,.04),$(3228216,.58));ne.position.set(0,.17,0),d.add(ne);let S=new h(new _(.22,.34,ee+.72,2,.04),$(11055031,.3));S.position.set(-ue.width/2-.08,.2,x);let re=new h(new _(1.18,.56,1.72,2,.08),$(1053722,.8));re.position.set(ue.width/2-.82,.43,-2.6),d.add(S,re);let ie=new i({color:14727258,metalness:.55,roughness:.38,envMapIntensity:.4}),ae=.82,se=x+ee/2-.16+ae/2,me=8.56,he=-3.54,ve=new h(new f(me,.04,ae),$(790032,.5));ve.position.set(he,.1,se),d.add(ve);let ye=me/84,be=new f(ye*.55,.055,.67),xe=new g(be,ie,80),we=new o,Te=0;for(let e=0;e<82;e++)e!==17&&e!==18&&(we.position.set(he-me/2+(e+1.2)*ye,.14500000000000002,se),we.updateMatrix(),xe.setMatrixAt(Te++,we.matrix));xe.instanceMatrix.needsUpdate=!0,d.add(xe);let je=new h(new _(_e.width,.2,_e.depth,3,.08),$(9345187,.38));je.position.set(0,.28,0);let Ie=new h(new _(ge.width,.06,ge.depth,2,.03),$(1514272,.7));Ie.position.set(0,.4,0),v.add(je,Ie);for(let e of[-pe,pe]){let t=new h(new _(de,.05,fe,2,.03),$(2238512,.55));t.position.set(0,.46,e),v.add(t)}let k=ke(),Ve=0;for(let e of Ee){let t=new h(new _(k+.28,.08,k+.28,2,.04),$(1712166,.6));t.position.set(e.x,.22,e.z);let n=new h(new _(k,e.height,k,3,.06),$(2896700,.46));n.position.set(e.x,.3+e.height/2,e.z);let r=e.role===`A`?5017087:e.role===`B`?15901258:e.role===`C`?4054167:nn[Ve++%nn.length],i=new h(new f(k*.62,.05,k*.62),$(r,.34));i.position.set(e.x,.3+e.height+.03,e.z);let a=-e.x,o=-e.z,s=Math.hypot(a,o)||1,c=a/s,l=o/s,u=.62,d=new h(new f(.14,.035,u),$(3818832,.48));d.position.set(e.x+c*(k*.5+u*.42),.25,e.z+l*(k*.5+u*.42)),d.rotation.y=Math.atan2(c,l),m.add(t,n,i,d)}let He=new p(`#4c8dff`),Ge=new p(`#f2a24a`),Ke=new p(`#3ddc97`);function Je(e,t=C,r=t,a=32,o=a,s=8,l=s){let u=new c,d=new p(e),m=new i({color:d.clone().multiplyScalar(.28),roughness:.42,metalness:.34,emissive:d,emissiveIntensity:.22,transparent:!0,opacity:1,depthWrite:!1}),g=new h(new f(t,.08,r),m);g.position.y=-.05,g.renderOrder=3;let _=new h(new n(t*.96,r*.96),kt(e,a,o,s,l));return _.rotation.x=-Math.PI/2,_.position.y=.002,_.renderOrder=4,u.add(g,_),{object:u,material:_.material,plate:m}}let j=Oe(De(`A`)),M=Oe(De(`B`)),N=Oe(De(`C`)),Ye=Je(`#4c8dff`,C,le,32,1,8,1),P=Je(`#f2a24a`),Xe=Je(`#4c8dff`,C,le,32,1,8,1),F=Je(`#f2a24a`),Ze=Je(`#3ddc97`,C,le,32,1,8,1);Ye.object.position.set(j[0],j[1],j[2]),P.object.position.set(M[0],M[1],M[2]),m.add(Ye.object,P.object),y.add(Xe.object,F.object,Ze.object);let I=new c;I.name=`l2`,v.add(I);let Qe=new i({color:6058116,emissive:9350348,emissiveIntensity:.18,roughness:.4,metalness:.45,envMapIntensity:.35}),$e=new h(new _(w.width,.12,w.depth,3,.04),Qe);$e.position.set(w.center[0],w.center[1],w.center[2]),I.add($e);let et=new h(new n(Se.width,Se.depth),Nt(Se.cellsX,Se.cellsZ));Yt(et,[0,w.center[1]+.08,0]),et.renderOrder=1,I.add(et);let tt=new c;tt.name=`interconnect`,v.add(tt);let nt=Jt($t(j,T.center,2.9,-1.35),He,.12),rt=Jt($t(M,Ce.center,2.9,1.35),Ge,.28),it=Jt($t(E,N,1.6,.35),Ke,.28);tt.add(nt.mesh,rt.mesh,it.mesh);let L=Array.from({length:8},()=>[]),at=Array.from({length:8},()=>[]);for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=Jt(en(e,t),He,.16),r=Jt(tn(e,t),Ge,.16);L[e].push(n),at[t].push(r),tt.add(n.mesh,r.mesh)}let R=new c;R.name=`smArray`,v.add(R);let ot=new _(oe,.26,oe,2,.05),z=new g(ot,new i({color:16777215,roughness:.62,metalness:.32,envMapIntensity:.22,emissive:592656,emissiveIntensity:.8}),64);z.frustumCulled=!1;let B=It(64),V=new n(.46,.46);V.setAttribute(`aProgress`,B.progress),V.setAttribute(`aLoad`,B.load),V.setAttribute(`aDim`,B.dim),V.setAttribute(`aHot`,B.hot);let H=new g(V,B.material,64);H.frustumCulled=!1;let U=zt(64),W=new n(Pe,le);W.setAttribute(`aFill`,U.fill),W.setAttribute(`aOpacity`,U.opacity),W.setAttribute(`aDim`,U.dim);let st=new g(W,U.material,64);st.frustumCulled=!1,st.renderOrder=6,R.add(z,H,st);let G=Wt(`#4c8dff`,8,1),ct=Wt(`#f2a24a`,1,8),K=new h(new n(C,le),G),q=new h(new n(Pe,C),ct);Yt(K,[0,0,0]),Yt(q,[0,0,0]),K.renderOrder=5,q.renderOrder=5,K.visible=!1,q.visible=!1,R.add(K,q);let lt=Ut(`#3ddc97`,8,1),ut=new h(new n(C,le),lt);Yt(ut,E),ut.renderOrder=5,y.add(ut);let J=new o,dt=[];for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=e*8+t,r=Ae(e,t);dt.push(r),J.position.set(r[0],r[1],r[2]),J.rotation.set(0,0,0),J.scale.set(1,1,1),J.updateMatrix(),z.setMatrixAt(n,J.matrix),J.position.set(r[0],r[1]+.15,r[2]),J.rotation.x=-Math.PI/2,J.updateMatrix(),H.setMatrixAt(n,J.matrix),z.setColorAt(n,new p(Et.idle))}z.instanceMatrix.needsUpdate=!0,H.instanceMatrix.needsUpdate=!0,z.instanceColor&&(z.instanceColor.needsUpdate=!0);let Y=qe(),X={hbm:Q(`<b>HBM</b><span class="kicker">6 low stacks</span>`,[De(`A`).x-1.65,1.75,0],`hw`),hbmRight:Q(`<b>HBM</b><span class="kicker">beside die</span>`,[De(`B`).x+1.65,1.75,0],`hw`),a:Q(`<b>x · 1×${Y.k}</b><span>${O(A())} · FP32</span>`,[j[0],j[1]+.7,j[2]],`a`),b:Q(`<b>W · ${Y.k}×${Y.n}</b><span>${O(Le())} · FP32</span>`,[M[0],M[1]+.7,M[2]],`b`),l2:Q(Xt(!1),[0,1.05,w.depth/2+.55],`hw`),gpu:Q(`<b>GPU package</b>`,[-(_e.width/2)-1.15,.9,_e.depth/2-.55],`hw`),smTop:Q(`<b>SMs</b>`,[0,1.2,-(pe+fe*.28)],`hw`),smBottom:Q(`<b>SMs</b>`,[0,1.2,pe+fe*.28],`hw`),working:Q(`<b>257 KB read</b><span>W is 256× larger than x</span><span>${Ue().toLocaleString(`en-US`)} FLOPs · ${We().toFixed(2)} FLOP/B</span>`,[-(de/2)-.95,1.75,.18]),panelA:Q(`<b>x row</b><span>reused by every active SM</span>`,[0,2,0],`a`),panelB:Q(`<b>W panel</b><span>32 KB into this SM</span>`,[0,2,0],`b`),tileC:Q(`<b>y · 1×32</b><span>${O(Be())}</span>`,[0,2,0],`c`),formed:Q(`<b>y · 1×${Y.n}</b><span>8 segments · one row</span><span>${O(Re())}</span>`,[E[0],E[1]+.85,E[2]],`c`),stored:Q(`<b>y · 1×${Y.n}</b><span>${O(Re())} · back in HBM</span>`,[N[0],N[1]+.55,N[2]],`c`)};X.l2.center.set(.5,0),s&&y.add(...Object.values(X));let ft=Array.from({length:8},(e,t)=>{let n=Ae(D.activeRow,t),r=t*D.tileN,i=Q(`<b>${r}:${r+D.tileN}</b>`,[n[0],n[1]+1.02,n[2]],`c output-segment`);return i.center.set(.5,.5),s&&y.add(i),i});function pt(e){let t=dt[D.activeRow*8+e];return[t[0],t[1]+.66,t[2]]}function mt(e,t){let n=pt(t),r=Fe(D.activeRow,t,E),i=t*.035,a=Zt((e.concatenate.progress-i)/(1-7*.035)),o=t*D.tileN;return{position:[n[0]+(r[0]-n[0])*a,n[1]+(r[1]-n[1])*a+Math.sin(Math.PI*a)*.56,n[2]+(r[2]-n[2])*a],opacity:1-e.assemble,scale:1,label:`${o}:${o+D.tileN}`}}if(a){let e=[[0,0,5017087],[0,7,15901258],[7,0,4054167],[ce[0].row,ce[0].col,16777215]];for(let[n,i,a]of e){let e=new h(new t(.12,12,12),new r({color:a})),o=Ae(n,i);e.position.set(o[0],o[1]+.8,o[2]),R.add(e)}}let ht=new l,gt=new p,_t=new p(`#d7deea`);function vt(e,t,n,r){e.material.uniforms.uOpacity.value=t,e.material.uniforms.uActive.value=n,e.material.uniforms.uTime.value=r}function yt(e,t,n,r,i=0){e.object.position.set(t[0],t[1],t[2]),e.object.visible=n>.02,e.plate.opacity=n;let a=Math.sin(Math.PI*Math.min(1,Math.max(0,r))),o=1+a*.045;e.object.scale.setScalar(o),e.object.rotation.y=Math.sin(r*Math.PI*2+i)*a*.055,e.object.rotation.z=Math.sin(r*Math.PI+i)*a*.035}function bt(e,t){At(Ye.material,e.hbmA),At(P.material,e.hbmB),Ye.plate.opacity=e.hbmA.opacity,P.plate.opacity=e.hbmB.opacity,Ye.object.visible=e.hbmA.opacity>.02,P.object.visible=e.hbmB.opacity>.02;let n=Qt(j,T.center,e.travelA,2.9,-1.35),r=Qt(M,Ce.center,e.travelB,2.9,1.35),i=Qt(E,N,e.travelC,1.6,.35);yt(Xe,n,+(e.travelA>.015),e.travelA,0),yt(F,r,+(e.travelB>.015),e.travelB,1.2),yt(Ze,i,e.cMover,e.travelC,2.1),At(Xe.material,e.l2A),At(F.material,e.l2B),At(Ze.material,e.l2C,e.cMover),Qe.emissiveIntensity=.16+e.l2Pulse*.9;let a=1+e.l2Pulse*.012;$e.scale.set(a,1,a),vt(nt,e.channelA.opacity,e.channelA.active,e.t),vt(rt,e.channelB.opacity,e.channelB.active,e.t),vt(it,e.returnFlow.opacity,e.returnFlow.active,e.t),L.forEach((t,n)=>{t.forEach((t,r)=>{let i=n===e.focus.row&&r===e.focus.col?e.focus.amount:0;vt(t,i,i,e.t)})}),at.forEach((t,n)=>{t.forEach((t,r)=>{let i=r===e.focus.row&&n===e.focus.col?e.focus.amount:0;vt(t,i,i,e.t+.35)})}),B.material.uniforms.uTime.value=e.t,B.material.uniforms.uContent.value=e.windowContent;let o=B.progress.array,s=B.load.array,c=B.dim.array,l=B.hot.array,u=U.fill.array,d=U.opacity.array,f=U.dim.array;for(let n=0;n<64;n++){let r=e.blocks[n],i=Math.floor(n/8),a=n%8,p=t!==null&&t.row===i&&t.col===a;o[n]=r.progress,s[n]=r.load,c[n]=r.dim,l[n]=p?Math.max(r.hot,.65):r.hot;let m=Zt((r.progress-.5)/.42);u[n]=1,d[n]=m*e.tileOpacity,f[n]=r.dim,gt.set(Et[r.state]),p&&gt.lerp(_t,.42),gt.multiplyScalar(.62+.38*r.dim),z.setColorAt(n,gt);let h=e.focus.tour>0&&i===e.focus.row&&a===e.focus.col,g=1;e.focus.tour>0&&(g=h?1+.09*e.focus.amount:1-.025*e.focus.tour),p&&(g=Math.max(g,1.08));let _=h?e.focus.amount*.095:0,v=dt[n];J.position.set(v[0],v[1]+_,v[2]),J.rotation.set(0,0,0),J.scale.set(g,g,g),J.updateMatrix(),z.setMatrixAt(n,J.matrix),J.position.set(v[0],v[1]+.15+_,v[2]),J.rotation.set(-Math.PI/2,0,0),J.scale.set(g,g,g),J.updateMatrix(),H.setMatrixAt(n,J.matrix);let y={position:[v[0],v[1]+.66,v[2]],opacity:1,scale:1,label:``};if(i===D.activeRow&&(e.phase.id===`concatenate`||e.concatenate.complete>.5)&&(y=mt(e,a)),d[n]*=y.opacity,J.position.set(y.position[0],y.position[1],y.position[2]),J.rotation.set(-Math.PI/2,0,0),J.scale.set(y.scale,1,1),J.updateMatrix(),st.setMatrixAt(n,J.matrix),i===D.activeRow){let t=ft[a];t.position.set(y.position[0],y.position[1]+.34,y.position[2]),t.element.innerHTML=`<b>${y.label}</b>`;let n=e.concatenate.active*y.opacity*+!!y.label;t.element.style.opacity=n.toFixed(3)}}B.progress.needsUpdate=!0,B.load.needsUpdate=!0,B.dim.needsUpdate=!0,B.hot.needsUpdate=!0,U.fill.needsUpdate=!0,U.opacity.needsUpdate=!0,U.dim.needsUpdate=!0,z.instanceMatrix.needsUpdate=!0,H.instanceMatrix.needsUpdate=!0,st.instanceMatrix.needsUpdate=!0,z.instanceColor&&(z.instanceColor.needsUpdate=!0);let p=e.callouts,m=(1-e.focus.tour).toFixed(3);for(let e of[`hbm`,`hbmRight`,`gpu`,`smTop`,`smBottom`])X[e].element.style.opacity=m;let h=e.travelA>.015&&e.travelA<.992||e.travelB>.015&&e.travelB<.992,g=e.blocks.some(e=>e.load>.04||e.progress>.04),_=e.travelC>.015||e.assemble>.02,v=Xt(h||e.focus.tour>0||g||_);X.l2.element.innerHTML!==v&&(X.l2.element.innerHTML=v),X.a.position.set(n[0],n[1]+.55,n[2]-.48),X.b.position.set(r[0],r[1]+.55,r[2]-C*.78),X.working.element.style.opacity=p.workingSet.toFixed(3),X.stored.element.style.opacity=p.stored.toFixed(3);let y=i;X.formed.position.set(y[0],y[1]+.72,y[2]-C*.15),X.formed.element.style.opacity=(e.assemble*(1-e.travelC)).toFixed(3),ut.position.set(E[0],E[1],E[2]),lt.uniforms.uOpacity.value=e.assemble*(1-e.travelC)*(1-Zt((e.assemble-.72)/.28));let b=e.focus.amount;X.panelA.element.style.opacity=b.toFixed(3),X.panelB.element.style.opacity=b.toFixed(3);let ee=e.focus.row>=0?e.focus.row*8+e.focus.col:-1,x=ee>=0?e.blocks[ee]:null,te=x?x.load*(1-Zt((x.progress-.58)/.32)):0,ne=x?x.load*e.focus.tour*(1-Math.min(1,te))*.42:0,S=Math.max(te,ne),re=e.focus.tour>0&&S>.02&&x!==null;if(K.visible=re,q.visible=re,re&&x){let t=Ae(e.focus.row,e.focus.col),n=t[1]+.62;K.position.set(t[0],n,t[2]),q.position.set(t[0],n+.01,t[2]),K.scale.set(1,1,1),q.scale.set(1,Math.max(x.load,.04),1),G.uniforms.uOpacity.value=S,ct.uniforms.uOpacity.value=S}let ie=x?Zt((x.progress-.5)/.42):0;if(X.tileC.center.set(0,.5),X.tileC.element.style.opacity=(ie*e.focus.tour*e.tileOpacity).toFixed(3),x&&e.focus.row>=0){let t=Ae(e.focus.row,e.focus.col);X.tileC.position.set(t[0]+C*.5+.18,t[1]+.7,t[2]),X.tileC.element.innerHTML=`<b>y · 1×${Y.tileN}</b><span>${O(Be())}</span>`}if(e.focus.row>=0){let{k:t,tileN:n}=Y,r=e.focus.col*n,i=Ne(T.center,T.width,T.depth,.5,.5);X.panelA.position.set(T.center[0]-C*1.55,i[1]+.4,i[2]),X.panelA.element.innerHTML=`<b>x[0, :] · 1×${t}</b><span>${O(A())} · reused</span>`;let[a,o]=Me(e.focus.col),s=Ne(Ce.center,C,C,(a+o)/2,0);X.panelB.position.set(s[0],s[1]+.4,s[2]+.95),X.panelB.element.innerHTML=`<b>W[:, ${r}:${r+n}] · ${t}×${n}</b><span>${O(ze())} · dominates</span>`}}function xt(e,t){ht.setFromCamera(e,t);let n=ht.intersectObject(z,!1)[0];return!n||n.instanceId===void 0?null:{row:Math.floor(n.instanceId/8),col:n.instanceId%8}}return{update:bt,pick:xt}}export{wt as a,Je as c,A as d,O as f,Ae as g,ze as h,q as i,He as l,Be as m,ct as n,St as o,qe as p,st as r,Tt as s,rn as t,k as u};