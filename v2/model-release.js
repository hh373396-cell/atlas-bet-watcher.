(function(root){
 function rng(seed){let x=(seed>>>0)||2463534242;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
 function poissonSample(l,r){const t=Math.exp(-l);let k=0,p=1;do{k++;p*=r()}while(p>t&&k<24);return k-1}
 function poissonPmf(l,max=14){const a=[Math.exp(-l)];for(let i=1;i<=max;i++)a[i]=a[i-1]*l/i;const tail=Math.max(0,1-a.reduce((s,x)=>s+x,0));a[max]+=tail;return a}
 function wilson(k,n){const z=1.96,p=k/n,z2=z*z,d=1+z2/n,m=(p+z2/(2*n))/d,h=z*Math.sqrt((p*(1-p)+z2/(4*n))/n)/d;return[Math.max(0,m-h),Math.min(1,m+h)]}
 function done(f){return ['FT','AET','PEN'].includes(f.fixture?.status?.short)&&Number.isFinite(Number(f.goals?.home))&&Number.isFinite(Number(f.goals?.away))}
 function rates(fixtures,homeId,awayId,before){
  const hist=fixtures.filter(f=>done(f)&&String(f.fixture?.date||'')<before).sort((a,b)=>String(a.fixture.date).localeCompare(String(b.fixture.date)));
  if(hist.length<30)throw Error('Menos de 30 partidos históricos previos en esta competición.');
  let leagueH=0,leagueA=0,teams=new Map;
  const get=id=>{let k=String(id);if(!teams.has(k))teams.set(k,{hp:0,hf:0,ha:0,ap:0,af:0,aa:0});return teams.get(k)};
  for(const f of hist){const h=get(f.teams.home.id),a=get(f.teams.away.id),gh=Number(f.goals.home),ga=Number(f.goals.away);leagueH+=gh;leagueA+=ga;h.hp++;h.hf+=gh;h.ha+=ga;a.ap++;a.af+=ga;a.aa+=gh}
  const avgH=leagueH/hist.length,avgA=leagueA/hist.length,H=teams.get(String(homeId)),A=teams.get(String(awayId));
  if(!H||!A||H.hp<4||A.ap<4)throw Error('Muestra local/visitante insuficiente para uno de los equipos.');
  const k=4,homeFor=(H.hf+k*avgH)/(H.hp+k),homeAgainst=(H.ha+k*avgA)/(H.hp+k),awayFor=(A.af+k*avgA)/(A.ap+k),awayAgainst=(A.aa+k*avgH)/(A.ap+k);
  const lh=Math.max(.12,Math.min(5,homeFor*awayAgainst/avgH)),la=Math.max(.12,Math.min(5,awayFor*homeAgainst/avgA));
  return{lambdaHome:lh,lambdaAway:la,historyMatches:hist.length,leagueAvgHome:avgH,leagueAvgAway:avgA,homeSample:H.hp,awaySample:A.ap};
 }
 function analytic(lh,la){const h=poissonPmf(lh),a=poissonPmf(la);let p={home:0,draw:0,away:0,btts:0,over25:0};for(let i=0;i<h.length;i++)for(let j=0;j<a.length;j++){let v=h[i]*a[j];if(i>j)p.home+=v;else if(i===j)p.draw+=v;else p.away+=v;if(i>0&&j>0)p.btts+=v;if(i+j>=3)p.over25+=v}return p}
 function calibration(items){
  if(!items.length)return{ece:null,bins:[]};
  const bins=Array.from({length:10},(_,i)=>({bin:i,n:0,p:0,y:0}));
  for(const item of items){const index=Math.min(9,Math.floor(Math.max(0,Math.min(.999999,item.p))*10)),b=bins[index];b.n++;b.p+=item.p;b.y+=item.y}
  let ece=0;
  for(const b of bins)if(b.n){b.meanProbability=b.p/b.n;b.observedRate=b.y/b.n;ece+=(b.n/items.length)*Math.abs(b.meanProbability-b.observedRate)}else{b.meanProbability=null;b.observedRate=null}
  return{ece,bins:bins.filter(b=>b.n).map(({bin,n,meanProbability,observedRate})=>({bin,n,meanProbability,observedRate}))};
 }
 function backtest(fixtures,before){
  const fs=fixtures.filter(f=>done(f)&&(!before||String(f.fixture.date||'')<before)).sort((a,b)=>String(a.fixture.date).localeCompare(String(b.fixture.date)));let scores=[],baseScores=[],calibrationItems=[],baselineItems=[];
  for(let i=30;i<fs.length;i++){const f=fs[i];let r;try{r=rates(fs.slice(0,i),f.teams.home.id,f.teams.away.id,String(f.fixture.date||''))}catch{continue}
   const p=analytic(r.lambdaHome,r.lambdaAway),actual=Number(f.goals.home)>Number(f.goals.away)?'home':Number(f.goals.home)===Number(f.goals.away)?'draw':'away',prior=fs.slice(0,i).filter(x=>String(x.fixture.date)<String(f.fixture.date)),freq={home:1,draw:1,away:1};for(const x of prior){const h=Number(x.goals.home),a=Number(x.goals.away);freq[h>a?'home':h===a?'draw':'away']++}const total=freq.home+freq.draw+freq.away,base={home:freq.home/total,draw:freq.draw/total,away:freq.away/total};scores.push({brier:['home','draw','away'].reduce((s,k)=>s+(p[k]-(k===actual?1:0))**2,0),logloss:-Math.log(Math.max(1e-8,p[actual]))});baseScores.push({brier:['home','draw','away'].reduce((s,k)=>s+(base[k]-(k===actual?1:0))**2,0),logloss:-Math.log(Math.max(1e-8,base[actual]))});for(const k of ['home','draw','away']){const y=k===actual?1:0;calibrationItems.push({p:p[k],y});baselineItems.push({p:base[k],y})}
  }
  const mean=(a,k)=>a.length?a.reduce((s,x)=>s+x[k],0)/a.length:null,cal=calibration(calibrationItems),baseCal=calibration(baselineItems);
  return{samples:scores.length,brier:mean(scores,'brier'),logLoss:mean(scores,'logloss'),baselineBrier:mean(baseScores,'brier'),baselineLogLoss:mean(baseScores,'logloss'),ece:cal.ece,baselineEce:baseCal.ece,calibrationBins:cal.bins,baselineCalibrationBins:baseCal.bins,status:scores.length>=100?'TIME_ORDERED_BACKTEST_100_PLUS':'INSUFFICIENT_BACKTEST_SAMPLE'};
 }
 function validationStatus(bt){return bt?.status==='TIME_ORDERED_BACKTEST_100_PLUS'&&bt.brier<bt.baselineBrier&&bt.logLoss<bt.baselineLogLoss?'PROMISING_NOT_CALIBRATED':'NOT_VALIDATED'}
 function quantile(values,q){const a=[...values].sort((x,y)=>x-y);if(!a.length)return null;const p=(a.length-1)*q,lo=Math.floor(p),hi=Math.ceil(p);return a[lo]+(a[hi]-a[lo])*(p-lo)}
 function bootstrapIntervals(fixtures,homeId,awayId,before,seed,replicates=1000){
  const prior=fixtures.filter(f=>done(f)&&String(f.fixture?.date||'')<before);
  if(prior.length<30)return{intervals:null,validSamples:0,requestedSamples:replicates};
  const random=rng((Number(seed)||20261222)^0x9e3779b9),values={home:[],draw:[],away:[],btts:[],over25:[]};
  for(let b=0;b<replicates;b++){
   const sample=Array.from({length:prior.length},()=>prior[Math.floor(random()*prior.length)]);
   try{const r=rates(sample,homeId,awayId,before),p=analytic(r.lambdaHome,r.lambdaAway);for(const k of Object.keys(values))values[k].push(p[k])}catch{}
  }
  const validSamples=values.home.length,intervals={};
  if(validSamples>=Math.ceil(replicates*.8))for(const k of Object.keys(values))intervals[k]=[quantile(values[k],.025),quantile(values[k],.975)];
  else return{intervals:null,validSamples,requestedSamples:replicates};
  return{intervals,validSamples,requestedSamples:replicates};
 }
 function forecast(fixtures,homeId,awayId,before,seed,scenarios=10000,bootstrapReplicates=1000){
  const r=rates(fixtures,homeId,awayId,before),n=Math.max(1000,Math.min(100000,Math.floor(scenarios))),random=rng(Number(seed)||20261222),c={home:0,draw:0,away:0,btts:0,over25:0};
  for(let i=0;i<n;i++){const h=poissonSample(r.lambdaHome,random),a=poissonSample(r.lambdaAway,random);if(h>a)c.home++;else if(h===a)c.draw++;else c.away++;if(h>0&&a>0)c.btts++;if(h+a>=3)c.over25++}
  const probabilities={},intervals={};for(const k in c){probabilities[k]=c[k]/n;intervals[k]=wilson(c[k],n)}
  const bt=backtest(fixtures,before),parameterUncertainty=bootstrapIntervals(fixtures,homeId,awayId,before,seed,bootstrapReplicates);
  return{...r,scenarios:n,seed:Number(seed)||20261222,probabilities,intervals,parameterUncertainty,backtest:bt,model:'ATLAS-FOOTBALL-POISSON-0.2',validation:validationStatus(bt),limitations:'Poisson experimental con ajuste de fuerza local/visitante y suavizado. Los intervalos Wilson del 95% reflejan únicamente el error de muestreo Monte Carlo. El intervalo bootstrap del 95% estima variabilidad de parámetros mediante remuestreo independiente de partidos históricos y asume que esos partidos son intercambiables; no cubre dependencias temporales, errores estructurales del modelo, sesgos de fuente ni factores ausentes. El backtest temporal es una comprobación inicial, no una calibración completa ni garantía. Solo usa la temporada histórica anterior; no incorpora la forma de la temporada actual. Sin lesiones, alineaciones, árbitros ni ajuste de jugadores. No usar para recomendar apuestas.'};
 }
 root.AtlasModel={forecast,validationStatus};
})(globalThis);
