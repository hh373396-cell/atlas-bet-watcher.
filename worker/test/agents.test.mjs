import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/agents.js';
const review=globalThis.AtlasAgents.review;
const good={eventLinked:true,historyMatches:180,seasonGap:1,forecast:{scenarios:10000,lambdaHome:1.4,lambdaAway:1.1,probabilities:{home:.4,draw:.3,away:.3},intervals:{home:[.38,.42],draw:[.28,.32],away:[.28,.32]},parameterUncertainty:{validSamples:1000,requestedSamples:1000,intervals:{home:[.3,.5],draw:[.2,.4],away:[.2,.4]}},backtest:{status:'TIME_ORDERED_BACKTEST_100_PLUS',samples:120,brier:.5,baselineBrier:.6,logLoss:.9,baselineLogLoss:1.1,ece:.08,baselineEce:.09}},quotes:{active:8,mapped:6,comparableGroups:2,anomalies:1}};
test('supervisor returns WATCH only when every agent passes',()=>{const r=review(good);assert.equal(r.verdict,'WATCH');assert.equal(r.agents.length,7);assert.ok(r.agents.every(x=>x.status==='OK'))});
test('unlinked or stale event is insufficient data',()=>{assert.equal(review({...good,eventLinked:false}).verdict,'INSUFFICIENT_DATA');assert.equal(review({...good,seasonGap:2}).verdict,'INSUFFICIENT_DATA')});
test('model must beat baseline on Brier and log-loss',()=>{const x=structuredClone(good);x.forecast.backtest.brier=.7;assert.equal(review(x).verdict,'PASS');const y=structuredClone(good);y.forecast.backtest.logLoss=1.2;assert.equal(review(y).verdict,'PASS')});
test('simulation below 1000 or invalid probability sum blocks',()=>{const x=structuredClone(good);x.forecast.scenarios=999;assert.equal(review(x).verdict,'INSUFFICIENT_DATA');const y=structuredClone(good);y.forecast.probabilities.home=.8;assert.equal(review(y).verdict,'INSUFFICIENT_DATA')});
test('red-team auditor blocks invalid confidence intervals',()=>{const x=structuredClone(good);x.forecast.intervals.home=[.8,.2];assert.equal(review(x).verdict,'INSUFFICIENT_DATA')});
test('market requires comparable group with three fresh mapped prices',()=>{const x=structuredClone(good);x.quotes.comparableGroups=0;assert.equal(review(x).verdict,'INSUFFICIENT_DATA')});
test('risk agent never authorizes automated wagering',()=>{const r=review(good);const risk=r.agents.find(x=>x.name==='Agente de riesgo y cumplimiento');assert.equal(risk.status,'OK');assert.match(risk.detail,/Sin colocación automática/)});

test('calibration reviewer blocks high expected calibration error',()=>{const x=structuredClone(good);x.forecast.backtest.ece=.25;assert.equal(review(x).verdict,'PASS')});

test('red-team auditor blocks missing bootstrap parameter intervals',()=>{const x=structuredClone(good);x.forecast.parameterUncertainty.intervals.home=null;assert.equal(review(x).verdict,'INSUFFICIENT_DATA')});
test('red-team auditor blocks fewer than 800 valid bootstrap resamples',()=>{const x=structuredClone(good);x.forecast.parameterUncertainty.validSamples=799;assert.equal(review(x).verdict,'INSUFFICIENT_DATA')});
