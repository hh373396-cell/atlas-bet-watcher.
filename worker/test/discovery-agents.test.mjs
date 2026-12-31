import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/discovery-agents.js';
const review=globalThis.AtlasDiscovery.review;
const fixture={fixtureId:'id-12345',sportId:15,sportName:'Hockey sobre hielo',participant1Name:'A',participant2Name:'B',tournamentName:'League',startTime:'2027-01-01T18:00:00Z',hasOdds:true};
test('discovery scout requires real fixture identity and odds flag',()=>{assert.equal(review({fixture:{...fixture,hasOdds:false},rows:[{}],marketAudit:{comparableGroups:1}}).verdict,'INSUFFICIENT_DATA')});
test('odds hunter requires comparable groups before watchlist',()=>{assert.equal(review({fixture,rows:[{},{}],marketAudit:{eligibleQuotes:20,comparableGroups:0}}).verdict,'INSUFFICIENT_DATA')});
test('possible anomalies are warnings, not confirmed errors or bets',()=>{const r=review({fixture,rows:[{},{}],marketAudit:{eligibleQuotes:12,comparableGroups:2,anomalies:[{},{}]}});assert.equal(r.verdict,'WATCHLIST');assert.equal(r.possibleAnomalies,2);assert.equal(r.agents.find(x=>x.name==='ANOMALY DETECTOR').status,'REVIEW');assert.equal(r.agents.find(x=>x.name==='RISK MANAGER').status,'NO_BET')});
test('ranking prefers evidence coverage, not anomaly count',()=>{const a=review({fixture,rows:[{}],marketAudit:{eligibleQuotes:15,comparableGroups:2,anomalies:[{},{},{}]}});const b=review({fixture:{...fixture,fixtureId:'id-67890'},rows:[{}],marketAudit:{eligibleQuotes:20,comparableGroups:3,anomalies:[]}});assert.equal(globalThis.AtlasDiscovery.rank([a,b])[0].eventId,'id-67890')});
test('non-football sports are not assigned an unvalidated forecast',()=>{const r=review({fixture,rows:[{}],marketAudit:{eligibleQuotes:12,comparableGroups:1}});assert.equal(r.agents.find(x=>x.name==='SPORT ANALYST').status,'MODEL_NOT_VALIDATED')});

test('football discovery labels the model experimental rather than validated',()=>{const r=review({fixture:{...fixture,sportId:10},rows:[{}],marketAudit:{eligibleQuotes:10,comparableGroups:1}});assert.equal(r.agents.find(x=>x.name==='SPORT ANALYST').status,'FOOTBALL_EXPERIMENTAL_ONLY')});
test('watchlist requires actual quote rows as well as comparable groups',()=>{const r=review({fixture,rows:[],marketAudit:{eligibleQuotes:12,comparableGroups:1}});assert.equal(r.verdict,'INSUFFICIENT_DATA')});

test('discovery score uses canonical source quotes rather than clone-inflated raw entries',()=>{const result=globalThis.AtlasDiscovery.review({fixture:{fixtureId:'f1',sportId:15,participant1Name:'A',participant2Name:'B',startTime:'2026-12-31T16:00:00Z',hasOdds:true},rows:[{},{}],marketAudit:{eligibleQuotes:100,independentEligibleQuotes:3,comparableGroups:1,anomalies:[]}});assert.equal(result.eligibleQuotes,3);assert.equal(result.rawEligibleQuotes,100);assert.equal(result.score,23)});
