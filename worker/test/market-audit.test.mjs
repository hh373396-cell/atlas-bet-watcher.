import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/market-audit.js';
const analyze=globalThis.AtlasMarket.analyze;
function q(book,price,changedAt='2026-12-22T12:00:00Z',extra={}){return{book,price,changedAt,market:'1x2',period:'FT',handicap:'',outcome:'home',player:'',active:true,fresh:true,mapped:true,...extra}}
test('compares only three distinct bookmakers with matching metadata',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});
test('rejects duplicate prices from the same bookmaker',()=>{const r=analyze([q('A',2),q('A',2.5),q('B',2.1)]);assert.equal(r.comparableGroups,0)});
test('rejects timestamp skew over thirty seconds',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:31Z')]);assert.equal(r.comparableGroups,0)});
test('rejects stale, inactive or unmapped prices',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:00Z',{fresh:false})]);assert.equal(r.comparableGroups,0)});
test('separates different periods and outcomes',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:00Z',{period:'1H'})]);assert.equal(r.comparableGroups,0)});
test('flags large price outlier as possible anomaly, not confirmed error',()=>{const r=analyze([q('A',2),q('B',2.05),q('C',2.8)]);assert.equal(r.comparableGroups,1);assert.ok(r.anomalies.some(x=>x.q.book==='C'&&x.deviation>8))});
test('uses median average for even group size',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2),q('D',2.3)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});
