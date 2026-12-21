(function(root){
 'use strict';
 const status=(name,ok,detail,blocker=false)=>({name,status:ok?'OK':'BLOCKED',detail,blocker});
 function review(input={}){
  const f=input.forecast||{},b=f.backtest||{},q=input.quotes||{};
  const agents=[];
  agents.push(status('Agente de integridad de datos',!!input.eventLinked&&Number(input.historyMatches)>=30&&Number(input.seasonGap)<=1,
   input.eventLinked?'Evento vinculado; historial '+(input.historyMatches||0)+' partidos; antigüedad '+(input.seasonGap??'—')+' temporada(s).':'No existe una vinculación de evento verificada o falta historial.'));
  agents.push(status('Agente estadístico',Number(f.scenarios)>=1000&&Number.isFinite(f.probabilities?.home)&&Number.isFinite(f.probabilities?.draw)&&Number.isFinite(f.probabilities?.away),
   Number(f.scenarios)>=1000?'Simulación reproducible de '+f.scenarios+' escenarios y probabilidades completas.':'Simulación insuficiente o probabilidades incompletas.'));
  const calibrated=b.status==='TIME_ORDERED_BACKTEST_100_PLUS'&&Number.isFinite(b.brier)&&Number.isFinite(b.baselineBrier)&&b.brier<b.baselineBrier;
  agents.push(status('Agente de validación del modelo',calibrated,
   calibrated?'Backtest temporal supera la referencia simple ('+b.samples+' casos).':'El modelo no ha demostrado superar la referencia en un backtest suficiente; no se considera validado.',true));
  const marketOk=Number(q.active)>=1&&Number(q.mapped)>=1;
  agents.push(status('Agente de mercado y cuotas',marketOk,
   marketOk?(q.active+' cuotas activas/recientes; '+q.mapped+' con metadatos comparables; anomalías observadas: '+(q.anomalies||0)+'.'):'Cobertura de cuotas/metadatos insuficiente; no se confirma ninguna anomalía.'));
  agents.push(status('Agente de riesgo y cumplimiento',true,
   'No coloca apuestas. Bloquea recomendaciones automáticas; exige datos trazables, límites prudentes y revisión humana.'));
  const blockers=agents.filter(x=>x.blocker&&x.status==='BLOCKED');
  const dataBlocked=agents.some(x=>x.name==='Agente de integridad de datos'&&x.status==='BLOCKED')||agents.some(x=>x.name==='Agente estadístico'&&x.status==='BLOCKED');
  const verdict=dataBlocked?'INSUFFICIENT_DATA':blockers.length?'PASS':'WATCH';
  return{verdict,agents,summary:verdict==='WATCH'?'Datos suficientes para mantener vigilancia; esto no es una recomendación de apuesta.':verdict==='PASS'?'Descartar: el modelo no ha superado los controles de validación.':'Análisis incompleto: faltan datos o simulaciones verificables.',generatedAt:new Date().toISOString()};
 }
 root.AtlasAgents={review};
})(globalThis);
