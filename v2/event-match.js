(function(root){
 'use strict';
 function normalize(name){
  let s=String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(fc|cf|sc|club|football|de|ud)\b/g,'').replace(/^(rcd|rc|ud|cd|ca)/,'').replace(/^deportivo/,'').replace(/[^a-z0-9]/g,'');if(s==='rayovallecanomadrid')s='rayovallecano';if(s==='espanyolbarcelona')s='espanyol';if(s==='realbetisbalompie')s='realbetis';if(s==='realsociedadfutbol')s='realsociedad';return s;
 }
 function find(selected,fixtures=[],maxDeltaMs=21600000){
  const home=normalize(selected?.participant1Name),away=normalize(selected?.participant2Name),start=Date.parse(selected?.startTime||'');
  if(!home||!away||!Number.isFinite(start))return null;
  return fixtures.find(x=>{
   const h=normalize(x.teams?.home?.name),a=normalize(x.teams?.away?.name),time=Date.parse(x.fixture?.date||'');
   return Number.isFinite(time)&&Math.abs(start-time)<=maxDeltaMs&&((h===home&&a===away)||(h===away&&a===home));
  })||null;
 }
 root.AtlasEventMatch={normalize,find};
})(globalThis);
