(function(root){
 'use strict';
 function analyze(rows=[],thresholdPct=8){
  const groups=new Map(),eligible=rows.filter(x=>x&&x.active===true&&x.fresh===true&&x.mapped===true&&Number.isFinite(Number(x.price))&&Number(x.price)>1&&Number.isFinite(Date.parse(x.changedAt||'')));
  for(const q of eligible){
   const key=[q.market,q.period,q.handicap,q.outcome,q.player].join('|');
   if(!groups.has(key))groups.set(key,new Map());
   const books=groups.get(key),old=books.get(String(q.book));
   if(!old||Date.parse(q.changedAt)>Date.parse(old.changedAt))books.set(String(q.book),q);
  }
  const comparable=[],anomalies=[];
  for(const [key,bookMap] of groups){
   const quotes=[...bookMap.values()].sort((a,b)=>Date.parse(a.changedAt)-Date.parse(b.changedAt));
   if(quotes.length<3)continue;
   const skew=Date.parse(quotes.at(-1).changedAt)-Date.parse(quotes[0].changedAt);
   if(skew>30000)continue;
   comparable.push({key,books:quotes.length,skewMs:skew});
   const prices=quotes.map(x=>Number(x.price)).sort((a,b)=>a-b),mid=Math.floor(prices.length/2);
   const median=prices.length%2?prices[mid]:(prices[mid-1]+prices[mid])/2;
   for(const q of quotes){const deviation=(Number(q.price)/median-1)*100;if(Math.abs(deviation)>=thresholdPct)anomalies.push({q,median,deviation,skewMs:skew,books:quotes.length})}
  }
  anomalies.sort((a,b)=>Math.abs(b.deviation)-Math.abs(a.deviation));
  return{eligibleQuotes:eligible.length,comparableGroups:comparable.length,anomalies,thresholdPct,requiredBooks:3,maxTimestampSkewMs:30000};
 }
 root.AtlasMarket={analyze};
})(globalThis);
