// ATLAS Betting Intelligence — conservative multi-agent decision pipeline.
// Pure functions only: no network access, no fabricated data, no bookmaker actions.

const nowMs = value => {
  const n = value instanceof Date ? value.getTime() : Number(value);
  return Number.isFinite(n) ? n : Date.now();
};
const finite = n => Number.isFinite(Number(n));
const key = v => String(v ?? '').trim().toLowerCase();
const sameContract = (a,b) => {
  if (!a || !b) return false;
  const required = ['eventId','market','selection','period','settlement'];
  if (required.some(k => !key(a[k]) || !key(b[k]))) return false;
  return required.every(k => key(a[k]) === key(b[k])) &&
    key(a.line ?? '') === key(b.line ?? '');
};

function eventKey(e) {
  return [e.sport,e.competition,e.home,e.away,e.startTime].map(key).join('|');
}
function audit(agent, status, message, evidence = {}) {
  return { agent, status, message, evidence };
}
function validPrice(q, now, maxAgeMs) {
  const age = now - Date.parse(q.updatedAt || '');
  return q.active === true && finite(q.decimalOdds) &&
    Number(q.decimalOdds) > 1 && Number.isFinite(age) &&
    age >= -30000 && age <= maxAgeMs;
}
function median(values) {
  const a = [...values].sort((x,y)=>x-y), m = Math.floor(a.length/2);
  return a.length % 2 ? a[m] : (a[m-1]+a[m])/2;
}

export function runAgentPipeline(input = {}) {
  const now = nowMs(input.now);
  const maxAgeMs = Number.isFinite(input.maxOddsAgeMs) ? input.maxOddsAgeMs : 120000;
  const events = Array.isArray(input.events) ? input.events : [];
  const quotes = Array.isArray(input.quotes) ? input.quotes : [];
  const forecasts = Array.isArray(input.forecasts) ? input.forecasts : [];
  const trace = [];
  const unique = new Map();
  for (const e of events) {
    if (!e || !e.eventId || !e.sport || !e.startTime) continue;
    unique.set(String(e.eventId), e);
  }
  const candidates = [...unique.values()];
  trace.push(audit('SCOUT','COMPLETED',`${candidates.length} eventos únicos recibidos de las fuentes conectadas.`,{received:events.length,unique:candidates.length}));
  if (!candidates.length) {
    return { status:'INSUFFICIENT_DATA', candidates:[], findings:[], trace:[...trace,audit('ATLAS_CENTRAL','STOP','No hay eventos verificables.')], generatedAt:new Date(now).toISOString() };
  }

  const findings = [];
  for (const event of candidates) {
    const eventQuotes = quotes.filter(q => q && typeof q === 'object' && key(q.eventId) === key(event.eventId));
    const fresh = eventQuotes.filter(q => validPrice(q,now,maxAgeMs));
    const stale = eventQuotes.length - fresh.length;
    trace.push(audit('DATA_AUDITOR',fresh.length?'COMPLETED':'BLOCKED',
      fresh.length ? 'Se han encontrado cuotas activas y recientes.' : 'No hay cuotas activas y recientes.',
      {eventId:event.eventId,total:eventQuotes.length,fresh:fresh.length,staleOrInvalid:stale,maxAgeMs}));

    const groups = [];
    for (const q of fresh) {
      let g = groups.find(x => sameContract(x[0],q));
      if (!g) groups.push(g=[q]); else g.push(q);
    }
    const anomalies = [];
    for (const group of groups) {
      const operators = new Set(group.map(q=>key(q.operator)));
      if (operators.size < 3) continue;
      const base = median(group.map(q=>Number(q.decimalOdds)));
      for (const q of group) {
        const deviation = (Number(q.decimalOdds)/base)-1;
        if (Math.abs(deviation) >= 0.08) anomalies.push({
          eventId:event.eventId,operator:q.operator,market:q.market,selection:q.selection,
          price:Number(q.decimalOdds),median:base,deviationPct:Number((deviation*100).toFixed(2)),
          updatedAt:q.updatedAt,classification:'POSSIBLE_OUTLIER_NOT_CONFIRMED'
        });
      }
    }
    if (anomalies.length) {
      findings.push(...anomalies.map(a=>({...a,status:'ANOMALY_REVIEW',actionable:false})));
      trace.push(audit('ANOMALY_DETECTOR','WATCH','Posibles precios atípicos; requieren confirmación independiente.',{eventId:event.eventId,count:anomalies.length}));
    } else {
      trace.push(audit('ANOMALY_DETECTOR','COMPLETED','No se detectó una discrepancia que supere los filtros.',{eventId:event.eventId}));
    }

    const eventForecasts = forecasts.filter(f=>f && typeof f === 'object' && key(f.eventId)===key(event.eventId));
    const validated = eventForecasts.filter(f =>
      f.independent === true && f.validationStatus === 'VALIDATED' &&
      f.modelVersion && Number(f.scenarios) >= 1000 &&
      finite(f.probability) && Number(f.probability)>0 && Number(f.probability)<1 &&
      finite(f.uncertaintyUpper) && finite(f.uncertaintyLower) &&
      Number(f.uncertaintyLower)>=0 && Number(f.uncertaintyUpper)<=1 &&
      Number(f.uncertaintyLower)<=Number(f.probability) && Number(f.probability)<=Number(f.uncertaintyUpper)
    );
    if (!validated.length) {
      trace.push(audit('FORECAST_LAB','BLOCKED','No existe un pronóstico independiente validado para este evento.',{eventId:event.eventId,receivedForecasts:eventForecasts.length}));
      trace.push(audit('RED_TEAM','COMPLETED','No se permite convertir una anomalía de cuotas en ventaja predictiva.'));
      findings.push({eventId:event.eventId,status:'INSUFFICIENT_DATA',reason:'No hay pronóstico independiente validado; las anomalías de precio no bastan.'});
      continue;
    }

    for (const f of validated) {
      const matching = fresh.filter(q=>sameContract(q,f));
      if (!matching.length) {
        findings.push({eventId:event.eventId,status:'INSUFFICIENT_DATA',reason:'No hay una cuota fresca con contrato exactamente coincidente.',market:f.market,selection:f.selection});
        continue;
      }
      const best = matching.reduce((a,b)=>Number(a.decimalOdds)>Number(b.decimalOdds)?a:b);
      const p = Number(f.probability), lower = Number(f.uncertaintyLower);
      const implied = 1/Number(best.decimalOdds);
      const rawEdge = p-implied;
      const conservativeEdge = lower-implied;
      const minEdge = finite(input.minimumConservativeEdge) ? Number(input.minimumConservativeEdge) : 0.03;
      const reasons = [];
      if (new Set(matching.map(q=>key(q.operator))).size < 2) reasons.push('Solo hay un operador comparable.');
      if (conservativeEdge < minEdge) reasons.push('La ventaja no supera el margen conservador configurado.');
      if (f.sampleSize != null && Number(f.sampleSize)<100) reasons.push('Muestra de validación insuficiente.');
      const status = reasons.length ? 'PASS' : 'WATCH';
      findings.push({
        eventId:event.eventId,status,market:f.market,selection:f.selection,operator:best.operator,
        decimalOdds:Number(best.decimalOdds),modelProbability:p,uncertainty:[Number(f.uncertaintyLower),Number(f.uncertaintyUpper)],
        impliedProbability:implied,rawEdge,conservativeEdge,modelVersion:f.modelVersion,
        scenarios:Number(f.scenarios),reasons
      });
      trace.push(audit('ODDS_INTELLIGENCE','COMPLETED','Comparación de precio y probabilidad completada.',{eventId:event.eventId,rawEdge,conservativeEdge}));
      trace.push(audit('RED_TEAM',reasons.length?'VETO':'CLEARED',reasons.length?reasons.join(' '):'No se activó un veto automático con los datos recibidos.',{eventId:event.eventId}));
      trace.push(audit('RISK_MANAGER',status,reasons.length?'La señal no supera los filtros de riesgo.':'La señal pasa a vigilancia; no es una orden de apuesta.',{eventId:event.eventId,minEdge}));
    }
  }
  const status = findings.some(f=>f.status==='WATCH')?'WATCH':
    findings.some(f=>f.status==='PASS')?'PASS':'INSUFFICIENT_DATA';
  trace.push(audit('ATLAS_CENTRAL','COMPLETED','Pipeline finalizado. No se ha realizado ninguna apuesta.',{status,findings:findings.length}));
  return {status,candidates:candidates.map(e=>({eventId:e.eventId,sport:e.sport,competition:e.competition,home:e.home,away:e.away,startTime:e.startTime})),findings,trace,generatedAt:new Date(now).toISOString()};
}
