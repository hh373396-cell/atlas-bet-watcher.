(function(root){
 'use strict';
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 function side(name){
  const n=norm(name);
  if(['1','home','local'].includes(n))return'home';
  if(['x','draw','empate'].includes(n))return'draw';
  if(['2','away','visitor','visitante'].includes(n))return'away';
  return null;
 }
 function analyze(probabilities,rows=[],maxSkewMs=30000){
  const keys=['home','draw','away'],sum=keys.reduce((s,k)=>s+Number(probabilities?.[k]||0),0);
  if(!keys.every(k=>Number.isFinite(probabilities?.[k])&&probabilities[k]>=0&&probabilities[k]<=1)||Math.abs(sum-1)>.005)
   return{status:'INVALID_MODEL_PROBABILITIES',groups:[],eligibleQuotes:0};
  const eligible=rows.filter(q=>q&&q.active===true&&q.fresh===true&&q.mapped===true&&q.marketType==='1x2'&&norm(q.period)==='fulltime'&&Number(q.handicap||0)===0&&q.playerProp===false&&!String(q.player||'').trim()&&side(q.outcomeName)&&String(q.book||'').trim()&&Number.isFinite(Number(q.price))&&Number(q.price)>1&&Number.isFinite(Date.parse(q.changedAt||'')));
  const grouped=new Map();
  for(const q of eligible){
   const key=norm(q.book)+'|'+String(q.market);
   if(!grouped.has(key))grouped.set(key,{book:String(q.book).trim(),market:String(q.market),quotes:new Map(),conflict:false});
   const g=grouped.get(key),k=side(q.outcomeName),old=g.quotes.get(k),time=Date.parse(q.changedAt);
   if(!old||time>Date.parse(old.changedAt))g.quotes.set(k,q);
   else if(time===Date.parse(old.changedAt)&&Number(q.price)!==Number(old.price))g.conflict=true;
  }
  const groups=[];
  for(const g of grouped.values()){
   if(g.conflict||g.quotes.size!==3)continue;
   const quotes=keys.map(k=>g.quotes.get(k)),times=quotes.map(q=>Date.parse(q.changedAt)),skew=Math.max(...times)-Math.min(...times);
   if(skew>maxSkewMs)continue;
   const selections={};
   for(const k of keys){const q=g.quotes.get(k),p=probabilities[k],price=Number(q.price);selections[k]={price,changedAt:q.changedAt,modelProbability:p,fairOdds:p>0?1/p:null,impliedProbability:1/price,expectedValuePct:(p*price-1)*100}}
   const overround=keys.reduce((s,k)=>s+1/selections[k].price,0)-1;
   groups.push({book:g.book,market:g.market,skewMs:skew,overroundPct:overround*100,selections});
  }
  return{status:groups.length?'COMPARABLE_1X2_QUOTES':'NO_COMPLETE_COMPARABLE_1X2_QUOTES',groups,eligibleQuotes:eligible.length,requiredOutcomes:3,maxTimestampSkewMs:maxSkewMs,disclaimer:'Indicador teórico, no recomendación. Depende de la validez y calibración del modelo, de las reglas de liquidación y de que las cuotas sigan disponibles.'};
 }
 root.AtlasValueAudit={analyze};
})(globalThis);
