(function(root){
 'use strict';
 const mk=(name,ok,detail,blocker=false)=>({name,status:ok?'OK':'BLOCKED',detail,blocker});
 const finite=(v)=>typeof v==='number'&&Number.isFinite(v);
 function review(input={}){
  const f=input.forecast||{},b=f.backtest||{},q=input.quotes||{},p=f.probabilities||{},iv=f.intervals||{};
  const agents=[];
  const dataOk=input.eventLinked===true&&Number(input.historyMatches)>=30&&Number(input.seasonGap)>=0&&Number(input.seasonGap)<=1;
  agents.push(mk('Agente de integridad y procedencia',dataOk,
   dataOk?'Evento del feed y equipos históricos vinculados; fuente '+(input.historySource||'deportiva conectada')+'; '+input.historyMatches+' partidos previos; antigüedad '+input.seasonGap+' temporada(s).':'Vínculo del evento, historial mínimo o vigencia de temporada no superados.',true));
  const keys=['home','draw','away'],sum=keys.reduce((s,k)=>s+Number(p[k]||0),0);
  const simOk=Number(f.scenarios)>=1000&&keys.every(k=>finite(p[k])&&p[k]>=0&&p[k]<=1)&&Math.abs(sum-1)<=0.005;
  agents.push(mk('Agente estadístico',simOk,
   simOk?'Simulación reproducible de '+f.scenarios+' escenarios; probabilidades 1X2 válidas y suma '+sum.toFixed(4)+'.':'Simulación inferior a 1.000, probabilidades fuera de rango o suma 1X2 inconsistente.',true));
  const calibrationOk=b.status==='TIME_ORDERED_BACKTEST_100_PLUS'&&Number(b.samples)>=100&&finite(b.brier)&&finite(b.baselineBrier)&&finite(b.logLoss)&&finite(b.baselineLogLoss)&&b.brier<b.baselineBrier&&b.logLoss<b.baselineLogLoss;
  agents.push(mk('Agente de validación y calibración',calibrationOk,
   calibrationOk?'Backtest cronológico de '+b.samples+' casos: Brier y log-loss mejoran la referencia.':'El modelo no demuestra mejora simultánea en Brier y log-loss con al menos 100 casos cronológicos.',true));
  const calibrationQualityOk=Number(b.samples)>=100&&finite(b.ece)&&finite(b.baselineEce)&&b.ece<=0.20&&b.ece<=b.baselineEce+0.03;
  agents.push(mk('Agente de calibración probabilística',calibrationQualityOk,
   calibrationQualityOk?'Error de calibración ECE '+b.ece.toFixed(3)+' dentro del límite y sin empeorar materialmente la referencia ('+b.baselineEce.toFixed(3)+').':'Calibración ECE ausente, muestra insuficiente o error superior al límite/referencia.',true));
  const pu=f.parameterUncertainty||{},pi=pu.intervals||{},intervalsOk=keys.every(k=>Array.isArray(iv[k])&&iv[k].length===2&&finite(iv[k][0])&&finite(iv[k][1])&&iv[k][0]>=0&&iv[k][1]<=1&&iv[k][0]<=iv[k][1]&&Array.isArray(pi[k])&&pi[k].length===2&&finite(pi[k][0])&&finite(pi[k][1])&&pi[k][0]>=0&&pi[k][1]<=1&&pi[k][0]<=pi[k][1])&&Number(pu.validSamples)>=800;
  const redOk=simOk&&intervalsOk&&finite(f.lambdaHome)&&finite(f.lambdaAway)&&f.lambdaHome>0&&f.lambdaAway>0&&f.lambdaHome<=8&&f.lambdaAway<=8&&finite(b.brier)&&finite(b.logLoss);
  agents.push(mk('Agente auditor adversarial',redOk,
   redOk?'Intento de refutación superado: rangos, intervalos, tasas y métricas tienen consistencia básica.':'El auditor ha encontrado probabilidades, intervalos Monte Carlo/bootstrap, tasas o métricas incoherentes; exige revisar el pronóstico.',true));
  const marketOk=Number(q.active)>=3&&Number(q.mapped)>=3&&Number(q.comparableGroups)>=1;
  agents.push(mk('Agente de integridad del mercado',marketOk,
   marketOk?q.active+' cuotas activas; '+q.mapped+' con metadatos; '+q.comparableGroups+' grupos comparables con al menos tres precios.':'No hay al menos un grupo de mercado comparable con tres precios activos, con hora válida y correctamente mapeados. No se confirma ninguna falla.',true));
  agents.push(mk('Agente de riesgo y cumplimiento',true,
   'Sin colocación automática de apuestas; sin garantías; los bloqueos y la revisión humana prevalecen.'));
  const dataBlocked=agents.some(x=>x.blocker&&x.status==='BLOCKED'&&['Agente de integridad y procedencia','Agente estadístico','Agente auditor adversarial','Agente de integridad del mercado'].includes(x.name));
  const modelBlocked=agents.some(x=>x.blocker&&x.status==='BLOCKED'&&['Agente de validación y calibración','Agente de calibración probabilística'].includes(x.name));
  const verdict=dataBlocked?'INSUFFICIENT_DATA':modelBlocked?'PASS':'WATCH';
  return{verdict,agents,summary:verdict==='WATCH'?'Todos los controles han pasado. Mantener en vigilancia; no es una recomendación de apuesta.':verdict==='PASS'?'Descartar: el modelo no ha demostrado suficiente rendimiento predictivo.':'Análisis bloqueado: falta evidencia verificable o un control de integridad ha fallado.',generatedAt:new Date().toISOString()};
 }
 root.AtlasAgents={review};
})(globalThis);
