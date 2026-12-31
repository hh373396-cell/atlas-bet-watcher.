(function(root){
 'use strict';
 function keyPart(value){return String(value===null||value===undefined?'':value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()}
 function analyze(rows=[],thresholdPct=8){
  const hasValue=value=>value!==null&&value!==undefined&&String(value).trim()!=='';const validTime=value=>{const t=Date.parse(value||'');return Number.isFinite(t)&&t<=Date.now()+300000};
  const eligible=rows.filter(x=>x&&x.active===true&&x.fresh===true&&x.mapped===true&&hasValue(x.book)&&hasValue(x.market)&&hasValue(x.period)&&hasValue(x.outcome)&&Number.isFinite(Number(x.price))&&Number(x.price)>1&&validTime(x.changedAt));
  const groups=new Map();let conflictingBookQuotes=0;
  for(const q of eligible){
   const key=[q.market,q.period,q.handicap,q.outcome,q.player].map(keyPart).join('|');
   if(!groups.has(key))groups.set(key,new Map());
   const books=groups.get(key),bookKey=keyPart(hasValue(q.canonicalBook)?q.canonicalBook:(hasValue(q.cloneOf)?q.cloneOf:q.book)),old=books.get(bookKey),time=Date.parse(q.changedAt);
   if(!old)books.set(bookKey,{quote:q,conflict:false});
   else if(time>Date.parse(old.quote.changedAt))books.set(bookKey,{quote:q,conflict:false});
   else if(time===Date.parse(old.quote.changedAt)&&Number(q.price)!==Number(old.quote.price))old.conflict=true;
  }
  const comparable=[],anomalies=[];let independentEligibleQuotes=0;
  for(const [key,bookMap] of groups){
   const entries=[...bookMap.values()];conflictingBookQuotes+=entries.filter(x=>x.conflict).length;
   const quotes=entries.filter(x=>!x.conflict).map(x=>x.quote);independentEligibleQuotes+=quotes.length;
   if(quotes.length<3)continue;
   comparable.push({key,books:quotes.length,snapshot:'single_odds_response'});
   const prices=quotes.map(x=>Number(x.price)).sort((a,b)=>a-b),mid=Math.floor(prices.length/2);
   const median=prices.length%2?prices[mid]:(prices[mid-1]+prices[mid])/2;
   for(const q of quotes){const deviation=(Number(q.price)/median-1)*100;if(Math.abs(deviation)>=thresholdPct)anomalies.push({q,median,deviation,books:quotes.length,snapshot:'single_odds_response'})}
  }
  anomalies.sort((a,b)=>Math.abs(b.deviation)-Math.abs(a.deviation));
  return{eligibleQuotes:eligible.length,independentEligibleQuotes,comparableGroups:comparable.length,anomalies,thresholdPct,requiredBooks:3,snapshotComparable:true,conflictingBookQuotes};
 }
 root.AtlasMarket={analyze};
})(globalThis);
