import test from 'node:test';import assert from 'node:assert/strict';import '../../v2/agents.js';
const review=globalThis.AtlasAgents.review;
const good={eventLinked:true,historyMatches:180,seasonGap:1,forecast:{scenarios:10000,probabilities:{home:.4,draw:.3,away:.3},backtest:{status:'TIME_ORDERED_BACKTEST_100_PLUS',samples:120,brier:.5,baselineBrier:.6}},quotes:{active:8,mapped:6,anomalies:1}};
test('supervisor only returns WATCH after every gate passes',()=>{const r=review(good);assert.equal(r.verdict,'WATCH');assert.equal(r.agents.length,5);assert.ok(r.agents.every(x=>x.status==='OK'))});
test('stale or unlinked event is insufficient data',()=>{assert.equal(review({...good,eventLinked:false}).verdict,'INSUFFICIENT_DATA');assert.equal(review({...good,seasonGap:2}).verdict,'INSUFFICIENT_DATA')});
test('model agent blocks when backtest does not beat baseline',()=>{const x=structuredClone(good);x.forecast.backtest.brier=.7;assert.equal(review(x).verdict,'PASS')});
test('simulation below 1000 blocks statistical gate',()=>{const x=structuredClone(good);x.forecast.scenarios=999;assert.equal(review(x).verdict,'INSUFFICIENT_DATA')});
test('missing comparable market data is not treated as an anomaly',()=>{const x=structuredClone(good);x.quotes={active:0,mapped:0,anomalies:0};assert.equal(review(x).verdict,'WATCH')});
