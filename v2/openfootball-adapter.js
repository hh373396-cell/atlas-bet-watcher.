(function(root){
 'use strict';
 const normalize=n=>root.AtlasEventMatch.normalize(n);
 function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
 function prepare(payload,homeName,awayName){
  const matches=Array.isArray(payload?.matches)?payload.matches:[],homeId=normalize(homeName),awayId=normalize(awayName);
  if(!homeId||!awayId||homeId===awayId)throw Error('Nombres de equipos no válidos para la fuente histórica.');
  const teams=new Set(),fixtures=[];
  for(const m of matches){
   const h=normalize(m?.team1),a=normalize(m?.team2);if(!h||!a)continue;teams.add(h);teams.add(a);
   const ft=Array.isArray(m.score)?m.score:m.score?.ft,date=validDate(m.date)?m.date:null,scored=Array.isArray(ft)&&ft.length===2&&ft.every(v=>Number.isInteger(Number(v))&&Number(v)>=0);
   fixtures.push({fixture:{date:date?date+'T12:00:00Z':'',status:{short:date&&scored?'FT':'NS'}},teams:{home:{id:h,name:m.team1},away:{id:a,name:m.team2}},goals:{home:scored?Number(ft[0]):null,away:scored?Number(ft[1]):null}});
  }
  if(!teams.has(homeId)||!teams.has(awayId))throw Error('La fuente histórica no contiene a ambos equipos con nombres inequívocos.');
  return{fixtures,homeId,awayId,season:payload.name||'OpenFootball 2025/26',completed:fixtures.filter(x=>x.fixture.status.short==='FT').length,source:'openfootball/football.json',license:'CC0-1.0'};
 }
 function leagueCode(tournament,country){const t=normalize(tournament||''),c=normalize(country||'');if(t.includes('laliga')||(t.includes('primeradivision')&&c==='spain')||t.includes('spainprimeradivision')||t.includes('espanaprimeradivision'))return'es1';if((t.includes('premierleague')&&c==='england')||t.includes('englishpremier')||t.includes('englandpremier')||t.includes('premierleagueengland')||t.includes('englandpremierleague'))return'en1';if((t.includes('bundesliga')&&c==='germany')||t.includes('germanbundesliga')||t.includes('deutschebundesliga')||t.includes('bundesligagermany')||t.includes('germanybundesliga'))return'de1';if((t.includes('seriea')&&c==='italy')||t.includes('italianseriea')||t.includes('italyseriea')||t.includes('serieaitaly'))return'it1';if((t.includes('ligue1')&&c==='france')||t.includes('frenchligue1')||t.includes('franceligue1')||t.includes('ligue1france'))return'fr1';return null}\n function seasonGap(startTime,historyStartYear=2025){const d=new Date(startTime);if(!Number.isFinite(d.getTime()))return null;const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,start=m>=7?y:y-1;return start-historyStartYear}
 root.AtlasOpenFootball={prepare,seasonGap,leagueCode};
})(globalThis);
