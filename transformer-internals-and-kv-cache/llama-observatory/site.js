'use strict';
(async()=>{
 const response=await fetch('data/analysis.json',{cache:'no-cache'});
 if(!response.ok)throw Error('analysis.json: '+response.status);
 const data=await response.json();
 const $=selector=>document.querySelector(selector);
 const fmt=(value,precision=2)=>Number(value).toFixed(precision);
 const colors=['#3d704f','#c89a50','#d46f55','#677ca5'];
 let kind='V';
 function plot(id,series,options={}){
  const canvas=$(id);
  const ctx=canvas.getContext('2d');
  const {left:canvasLeft,width,height}=canvas.getBoundingClientRect();
  const ratio=devicePixelRatio||1;
  canvas.width=width*ratio;
  canvas.height=height*ratio;
  ctx.scale(ratio,ratio);
  const left=56, right=18, top=15, bottom=30;
  const plotWidth=width-left-right;
  const plotHeight=height-top-bottom;
  const max=options.max || Math.max(...series.flatMap(s=>s.values))*1.12 || 1;
  const lastIndex=series[0].values.length-1;
  const magnitudes=options.magnitudes;
  const high=magnitudes?.[0];
  const low=magnitudes?.[lastIndex];
  const xAt=index=>{
   const fraction=magnitudes?(high-magnitudes[index])/((high-low)||1):index/lastIndex;
   return left+plotWidth*fraction;
  };
  const yAt=value=>top+plotHeight*(1-value/max);
  ctx.font='11px DM Sans, sans-serif';
  ctx.lineWidth=1;
  if(options.prefix){
   const boundary=(xAt(options.prefix-1)+xAt(options.prefix))/2;
   ctx.fillStyle='#e8efe1';
   ctx.fillRect(left,top,boundary-left,plotHeight);
  }
  for(let i=0;i<=4;i++){
   const value=max*(1-i/4);
   const y=yAt(value);
   ctx.strokeStyle='#e8ede2';
   ctx.beginPath();
   ctx.moveTo(left,y);
   ctx.lineTo(width-right,y);
   ctx.stroke();
   ctx.fillStyle='#72806a';
   ctx.textAlign='right';
   const label=options.yLabel ? options.yLabel(value) : fmt(value,value>=1?2:4);
   ctx.fillText(label,left-8,y+4);
  }
  const ticks=magnitudes
   ?Array.from({length:5},(_,i)=>{
     const fraction=i/4;
     return [left+plotWidth*fraction,(high-(high-low)*fraction).toPrecision(3)];
    })
   :[[left,options.x0||'0'],[left+plotWidth,options.x1||String(lastIndex)]];
  for(const [i,[x,label]] of ticks.entries()){
   ctx.textAlign=i===0?'left':i===ticks.length-1?'right':'center';
   ctx.fillText(label,x,height-5);
  }
  if(options.rank!==undefined){
   ctx.strokeStyle='#bac7b5';
   ctx.beginPath();
   ctx.moveTo(xAt(options.rank),top);
   ctx.lineTo(xAt(options.rank),top+plotHeight);
   ctx.stroke();
  }
  const drawOrder=[...series.filter(s=>!s.original),...series.filter(s=>s.original)];
  for(const s of drawOrder){
   ctx.beginPath();
   ctx.strokeStyle=s.color;
   ctx.lineWidth=2;
   ctx.setLineDash(s.original?[5,4]:[]);
   s.values.forEach((value,index)=>{
    if(index===0)ctx.moveTo(xAt(index),yAt(value));
    else ctx.lineTo(xAt(index),yAt(value));
   });
   ctx.stroke();
  }
  const legend=$(id.replace('Chart','Legend'));
  if(legend)legend.innerHTML=series.map(s=>{
   const marker=s.original?'<i class="original"></i>':`<i style="background:${s.color}"></i>`;
   return `<span>${marker}${s.name}</span>`;
  }).join('');
  return clientX=>{
   const x=clientX-canvasLeft;
   let nearest=0;
   for(let i=1;i<=lastIndex;i++){
    if(Math.abs(xAt(i)-x)<Math.abs(xAt(nearest)-x))nearest=i;
   }
   return nearest;
  };
 }
 const distScope=$('#distributionScope');
 for(let i=0;i<16;i++)distScope.add(new Option('Solo L'+i,String(i)));
 function renderDistribution(){
  const d=data.kinds[kind].distributions[distScope.value], levels=['1','10','50','90','99'];
  plot('#quantileChart',data.methods.map((name,i)=>({name,color:colors[i],values:d.error_cdf_quantiles[name].map(x=>x*100)})),{x0:'0° percentile',x1:'100° percentile',yLabel:value=>`${fmt(value,1)}%`});
  let table=`<h3>Percentili dell’errore L2 relativo · ${kind}</h3><p class="caption">${d.count.toLocaleString('it-IT')} vettori · valori in percentuale · più basso è meglio</p><table><thead><tr><th>METODO</th>${levels.map(p=>`<th>P${p}</th>`).join('')}</tr></thead><tbody>${data.methods.map((m,i)=>`<tr><td><span style="color:${colors[i]}">●</span> &nbsp; ${m}</td>${levels.map(p=>`<td>${fmt(100*d.error_percentiles[m][p])}%</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  table+=`<h3 style="margin-top:28px">Effetto appaiato rispetto a FP4</h3><p class="caption">Per lo stesso vettore: (errore FP4 − errore metodo) / errore FP4. Positivo = migliora; negativo = peggiora. I percentili sono calcolati sui miglioramenti, non sulle differenze fra percentili della tabella sopra.</p><table><thead><tr><th>METODO</th><th>VETTORI MIGLIORATI</th>${levels.map(p=>`<th>P${p}</th>`).join('')}</tr></thead><tbody>${['FP4+Q','LM+Q'].map(m=>`<tr><td>${m}</td><td>${fmt(100*d.paired_improvement[m].fraction_better)}%</td>${levels.map(p=>`<td>${fmt(100*d.paired_improvement[m].percentiles[p])}%</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('#percentileTables').innerHTML=table;
 }
 distScope.onchange=renderDistribution;
 function rankSeries(curves,showOriginal){
  const series=data.methods.map((name,index)=>({name,color:colors[index],values:curves[name]}));
  if(showOriginal)series.unshift({name:'FP16 originale',color:'#263f32',values:curves.original,original:true});
  return series;
 }

 function renderMagnitudeChart(canvasId,sliderId,outputId,series,magnitudes,render,prefix){
  const slider=$(sliderId);
  const rank=Number(slider.value);
  const indexAt=plot(canvasId,series,{rank,magnitudes,prefix});
  const magnitude=`Modulo FP16 ${fmt(magnitudes[rank],5)}`;
  slider.setAttribute('aria-valuetext',magnitude);
  const values=series.filter(s=>!s.original).map(s=>`${s.name} ${fmt(s.values[rank],5)}`).join(' · ');
  $(outputId).textContent=`${magnitude} · ${values}`;
  $(canvasId).onpointermove=event=>{
   const hovered=indexAt(event.clientX);
   if(hovered===rank)return;
   slider.value=String(hovered);
   render();
  };
 }

 const meanMetric=$('#mean-metric');
 function renderMean(){
  const stats=data.kinds[kind];
  const magnitude=meanMetric.value==='magnitude';
  const curves=magnitude?stats.mean_magnitudes_by_rank:stats.paired_abs_error;
  const measure=magnitude?'Modulo medio originale e ricostruito':'Errore assoluto medio';
  $('#mean-description').textContent=`${measure} su 1.536 vettori ${kind} dei layer 0–2.`;
  renderMagnitudeChart('#errorChart','#mean-point','#mean-values',rankSeries(curves,magnitude),stats.mean_magnitudes_by_rank.original,renderMean);
 }
 meanMetric.onchange=renderMean;
 $('#mean-point').oninput=renderMean;

 const rankStat=$('#rank-stat');
 const topMetric=$('#top-metric');
 const componentCount=$('#component-count');
 const componentMetric=$('#component-metric');
 let topCohort='max';
 function cohortLabel(mode){
  return mode==='absmax'?'max(|x|)':'max(x)';
 }
 function renderTop(){
  const stats=data.kinds[kind];
  const mode=rankStat.value;
  const isPercentile=mode==='p99';
  const magnitude=!isPercentile&&topMetric.value==='magnitude';
  $('#top-metric-control').hidden=isPercentile;
  const criterion=cohortLabel(mode);
  $('#rank-stat-title').textContent=isPercentile?'P99 dell’errore':`top 1% per ${criterion}`;
  let curves=stats.paired_abs_error_p99;
  let originals=stats.mean_magnitudes_by_rank.original;
  if(isPercentile){
   $('#rank-stat-description').textContent=`99° percentile degli errori assoluti su tutti i 1.536 vettori ${kind} dei layer 0–2.`;
  }else{
   const selection=stats.top_vectors_by_max[mode];
   curves=magnitude?selection.magnitudes:selection.curves;
   originals=selection.magnitudes.original;
   const measure=magnitude?'Modulo medio originale e ricostruito':'Errore assoluto medio';
   $('#rank-stat-description').textContent=`${measure} su ${selection.count} vettori ${kind} dei layer 0–2. Soglia ${criterion} prima della quantizzazione: ${fmt(selection.threshold,4)}. La fascia verde indica le componenti usate nel grafico seguente.`;
  }
  const prefix=isPercentile?null:Number(componentCount.value);
  renderMagnitudeChart('#p99Chart','#top-point','#top-values',rankSeries(curves,magnitude),originals,renderTop,prefix);
 }
 function renderComponentDistribution(){
  const selection=data.kinds[kind].top_vectors_by_max[topCohort];
  const count=componentCount.value;
  const metric=componentMetric.value;
  const relative=metric==='relative_l2';
  const distribution=selection.component_error_distributions[count][metric];
  const series=data.methods.map((name,index)=>({
   name,color:colors[index],values:distribution[name].map(value=>relative?value*100:value)
  }));
  const options={x0:'0° percentile',x1:'100° percentile'};
  if(relative)options.yLabel=value=>`${fmt(value,1)}%`;
  plot('#componentChart',series,options);
  $('#component-description').textContent=`Per ciascuno dei ${selection.count} vettori ${kind} del top 1% per ${cohortLabel(topCohort)}, contano solo le ${count} componenti con modulo FP16 più alto.`;
  const metricLabels={
   l1:'somma di |ricostruito − originale| per vettore sulle componenti selezionate.',
   area:'area sotto l’errore assoluto del singolo vettore, integrata sul modulo originale con il metodo dei trapezi.',
   relative_l2:'norma L2 dell’errore divisa per la norma L2 dell’originale sulle stesse componenti (%).'
  };
  $('#component-axis').textContent=`Asse X: percentile dei vettori. Asse Y: ${metricLabels[metric]}`;
 }
 rankStat.onchange=()=>{
  if(rankStat.value!=='p99')topCohort=rankStat.value;
  renderTop();
  renderComponentDistribution();
 };
 topMetric.onchange=renderTop;
 $('#top-point').oninput=renderTop;
 componentCount.onchange=()=>{renderTop();renderComponentDistribution();};
 componentMetric.onchange=renderComponentDistribution;
 const kindButtons=[...document.querySelectorAll('[data-kv-kind]')];
 function renderAll(){
  for(const button of kindButtons){
   const active=button.dataset.kvKind===kind;
   button.classList.toggle('active',active);
   button.setAttribute('aria-pressed',String(active));
  }
  renderMean();
  renderDistribution();
  renderTop();
  renderComponentDistribution();
 }
 for(const button of kindButtons)button.onclick=()=>{kind=button.dataset.kvKind;renderAll();};
 window.addEventListener('resize',renderAll);
 renderAll();
})().catch(e=>{document.body.insertAdjacentHTML('afterbegin',`<div style="padding:20px;background:#f8d9cf">Impossibile caricare i dati: ${e.message}. Avvia il server dalla cartella del progetto.</div>`);console.error(e)});
