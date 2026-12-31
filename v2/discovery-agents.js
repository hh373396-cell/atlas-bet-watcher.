(function(root){
 'use strict';
 function review(input={}){
  const f=input.fixture||{},a=input.marketAudit||{},rows=Array.isArray(input.rows)?input.rows:[];
  const identity=!!f.fixtureId&&!!f.sportId&&!!f.participant1Name&&!!f.participant2Name&&Number.isFinite(Date.parse(f.startTime||''))&&f.hasOdds===true;
  const comparable=Number(a.comparableGroups)||0,rawEligible=Number(a.eligibleQuotes)||0,eligible=Number(a.independentEligibleQuotes??rawEligible)||0,anomalies=Array.isArray(a.anomalies)?a.anomalies.length:0;
  const agents=[
   {name:'SCOUT',status:identity?'OK':'BLOCKED',detail:identity?'Evento real con cuotas anunciado por el proveedor.':'Evento incompleto o sin cuotas verificadas.'},
   {name:'DATA AUDITOR',status:identity&&rows.length?'OK':'BLOCKED',detail:identity&&rows.length?rows.length+' precios recibidos para revisión.':'No hay evidencia suficiente de precios.'},
   {name:'ODDS HUNTER',status:comparable>0?'OK':'BLOCKED',detail:comparable>0?comparable+' grupos comparables, '+eligible+' precios tras agrupar clones ('+rawEligible+' entradas recibidas).':'No hay grupos comparables con metadatos exactos y tres operadores.'},
   {name:'ANOMALY DETECTOR',status:anomalies?'REVIEW':'CLEAR',detail:anomalies?anomalies+' posibles precios atípicos; ninguno se considera error confirmado.':'No se detectaron precios atípicos con los filtros actuales.'},
   {name:'SPORT ANALYST',status:String(f.sportId)==='10'?'FOOTBALL_EXPERIMENTAL_ONLY':'MODEL_NOT_VALIDATED',detail:String(f.sportId)==='10'?'Solo hay un modelo experimental de fútbol; no es una predicción validada y debe superar los revisores individuales.':'No hay un modelo predictivo validado para este deporte.'},
   {name:'RISK MANAGER',status:'NO_BET',detail:'Esta exploración solo crea una lista de vigilancia. No autoriza apuestas.'}
  ];
  const score=identity?Math.min(100,comparable*20+Math.min(eligible,40)):0;
  const verdict=identity&&rows.length>0&&comparable>0?'WATCHLIST':'INSUFFICIENT_DATA';
  return {eventId:f.fixtureId||null,sportId:f.sportId??null,sportName:f.sportName||'Deporte',eventName:[f.participant1Name,f.participant2Name].filter(Boolean).join(' – '),competition:f.tournamentName||'',startTime:f.startTime||null,verdict,score,eligibleQuotes:eligible,rawEligibleQuotes:rawEligible,comparableGroups:comparable,possibleAnomalies:anomalies,agents,reason:verdict==='WATCHLIST'?'Cobertura de mercado suficiente para vigilar; no es una apuesta ni prueba de valor.':'Faltan datos comparables; no se recomienda ninguna acción.'};
 }
 function rank(results=[]){
  return results.filter(Boolean).sort((a,b)=>b.score-a.score||b.comparableGroups-a.comparableGroups||b.eligibleQuotes-a.eligibleQuotes);
 }
 root.AtlasDiscovery={review,rank};
})(globalThis);
