import test from 'node:test';
import assert from 'node:assert/strict';
import { runAgentPipeline } from '../agents/pipeline.js';

const now = Date.parse('2026-12-31T12:00:00Z');
const event = {eventId:'e1',sport:'football',competition:'League',home:'A',away:'B',startTime:'2027-01-01T18:00:00Z'};
const forecast = {eventId:'e1',market:'1X2',selection:'home',period:'full',line:'',settlement:'90min',independent:true,validationStatus:'VALIDATED',modelVersion:'m1',scenarios:10000,sampleSize:500,probability:.62,uncertaintyLower:.58,uncertaintyUpper:.66};
const quote = (operator,decimalOdds) => ({eventId:'e1',market:'1X2',selection:'home',period:'full',line:'',settlement:'90min',operator,decimalOdds,active:true,updatedAt:'2026-12-31T11:59:30Z'});

test('no events produces INSUFFICIENT_DATA',()=>{
 const r=runAgentPipeline({now,events:[]});
 assert.equal(r.status,'INSUFFICIENT_DATA');
});
test('does not turn a price anomaly into a forecast without a validated model',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[quote('A',2.1),quote('B',1.8),quote('C',1.7),quote('D',2.6)]});
 assert.equal(r.findings.some(x=>x.status==='INSUFFICIENT_DATA'),true);
 assert.equal(r.findings.some(x=>x.status==='WATCH'&&x.modelVersion),false);
});
test('rejects stale odds',()=>{
 const stale={...quote('A',2.2),updatedAt:'2026-12-31T11:50:00Z'};
 const r=runAgentPipeline({now,events:[event],quotes:[stale],forecasts:[forecast]});
 assert.equal(r.findings[0].status,'INSUFFICIENT_DATA');
});
test('validated forecast with weak conservative edge is PASS',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[quote('A',1.7),quote('B',1.71)],forecasts:[forecast]});
 assert.equal(r.findings[0].status,'PASS');
});
test('never emits a stake or places a bet',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[quote('A',2.2),quote('B',2.21)],forecasts:[{...forecast,probability:.7,uncertaintyLower:.68,uncertaintyUpper:.72}]});
 assert.equal('stake' in r.findings[0],false);
 assert.equal(r.trace.at(-1).message.includes('No se ha realizado ninguna apuesta.'),true);
});
test('requires exact market contract match',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[{...quote('A',2.2),period:'including-overtime'},{...quote('B',2.21),period:'including-overtime'}],forecasts:[forecast]});
 assert.equal(r.findings[0].status,'INSUFFICIENT_DATA');
});

test('unconfirmed price anomalies are review-only, never WATCH recommendations',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[quote('A',2.1),quote('B',1.8),quote('C',1.7),quote('D',2.6)]});
 assert.equal(r.findings.some(x=>x.status==='ANOMALY_REVIEW'&&x.actionable===false),true);
 assert.equal(r.findings.some(x=>x.status==='WATCH'),false);
 assert.equal(r.status,'INSUFFICIENT_DATA');
});

test('ignores malformed null quote and forecast records',()=>{
 const r=runAgentPipeline({now,events:[event],quotes:[null,quote('A',2.2),quote('B',2.21)],forecasts:[null,forecast]});
 assert.equal(r.findings.some(x=>x.modelVersion==='m1'),true);
});
test('rejects market comparisons when required contract fields are missing',()=>{
 const incomplete={...quote('A',2.2),period:''};
 const r=runAgentPipeline({now,events:[event],quotes:[incomplete,quote('B',2.21)],forecasts:[forecast]});
 assert.equal(r.findings[0].status,'INSUFFICIENT_DATA');
});
