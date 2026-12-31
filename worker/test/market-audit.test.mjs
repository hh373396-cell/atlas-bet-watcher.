import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/market-audit.js';
const analyze=globalThis.AtlasMarket.analyze;
function q(book,price,changedAt='2026-12-22T12:00:00Z',extra={}){return{book,canonicalBook:book,bookmakerMapped:true,price,changedAt,market:'1x2',period:'FT',handicap:'',outcome:'home',player:'',active:true,fresh:true,mapped:true,...extra}}
test('compares only three distinct bookmakers with matching metadata',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});
test('rejects duplicate prices from the same bookmaker',()=>{const r=analyze([q('A',2),q('A',2.5),q('B',2.1)]);assert.equal(r.comparableGroups,0)});
test('accepts active prices whose last-change timestamps differ by hours',()=>{const r=analyze([q('A',2,'2026-12-22T08:00:00Z'),q('B',2.1,'2026-12-22T10:00:00Z'),q('C',2.2,'2026-12-22T12:00:00Z')]);assert.equal(r.comparableGroups,1);assert.equal(r.snapshotComparable,true)});
test('rejects stale, inactive or unmapped prices',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:00Z',{fresh:false})]);assert.equal(r.comparableGroups,0)});
test('separates different periods and outcomes',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:00Z',{period:'1H'})]);assert.equal(r.comparableGroups,0)});
test('flags large price outlier as possible anomaly, not confirmed error',()=>{const r=analyze([q('A',2),q('B',2.05),q('C',2.8)]);assert.equal(r.comparableGroups,1);assert.ok(r.anomalies.some(x=>x.q.book==='C'&&x.deviation>8))});
test('uses median average for even group size',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2),q('D',2.3)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});

test('rejects rows without a stable bookmaker, market, period or outcome identity',()=>{const r=analyze([q('',2),q('B',2.1),q('C',2.2),q('D',2.3,'2026-12-22T12:00:00Z',{market:''})]);assert.equal(r.comparableGroups,0);assert.equal(r.eligibleQuotes,2)});
test('normalizes bookmaker case and whitespace before counting independent sources',()=>{const r=analyze([q('Book A',2),q(' book a ',2),q('Book B',2.05),q('Book C',2.1)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});
test('excludes a bookmaker with conflicting prices at the same timestamp',()=>{const r=analyze([q('A',2),q('a',2.4),q('B',2.1),q('C',2.2)]);assert.equal(r.comparableGroups,0);assert.equal(r.conflictingBookQuotes,1)});
test('uses the newest quote from a bookmaker when timestamps differ',()=>{const r=analyze([q('A',2,'2026-12-22T12:00:00Z'),q('a',2.1,'2026-12-22T12:00:10Z'),q('B',2.05,'2026-12-22T12:00:10Z'),q('C',2.1,'2026-12-22T12:00:10Z')]);assert.equal(r.comparableGroups,1);assert.equal(r.conflictingBookQuotes,0)});
test('normalizes metadata whitespace and case before grouping',()=>{const r=analyze([q('A',2,'2026-12-22T12:00:00Z',{market:' 1X2 ',period:'ft',outcome:' HOME '}),q('B',2.1),q('C',2.2)]);assert.equal(r.comparableGroups,1)});

test('normalizes accented bookmaker labels before counting independent sources',()=>{const r=analyze([q('Café',2),q('Cafe',2.4),q('Book B',2.1),q('Book C',2.2)]);assert.equal(r.comparableGroups,0);assert.equal(r.conflictingBookQuotes,1)});

test('rejects quote timestamps more than five minutes in the future',()=>{const future=new Date(Date.now()+3600000).toISOString();const r=analyze([q('A',2,future),q('B',2.1),q('C',2.2)]);assert.equal(r.comparableGroups,0);assert.equal(r.eligibleQuotes,2)});

test('does not count a bookmaker clone as an independent source',()=>{const r=analyze([q('Book A',2),q('Book A ES',2.05,'2026-12-22T12:00:01Z',{cloneOf:'Book A',canonicalBook:'Book A'}),q('Book B',2.1),q('Book C',2.2)]);assert.equal(r.comparableGroups,1);assert.equal(r.anomalies.length,0)});
test('conflicting prices from a bookmaker and its clone are excluded together',()=>{const r=analyze([q('Book A',2),q('Book A ES',2.4,'2026-12-22T12:00:00Z',{cloneOf:'Book A',canonicalBook:'Book A'}),q('Book B',2.1),q('Book C',2.2)]);assert.equal(r.comparableGroups,0);assert.equal(r.conflictingBookQuotes,1)});

test('resolves transitive bookmaker clone chains to one independent source',()=>{const r=analyze([q('Root Book',2),q('Clone One',2.05,'2026-12-22T12:00:01Z',{canonicalBook:'Root Book'}),q('Clone Two',2.1,'2026-12-22T12:00:02Z',{canonicalBook:'Root Book'}),q('Book B',2.2)]);assert.equal(r.comparableGroups,0)});

test('reports canonical eligible quote count separately from raw clone entries',()=>{const r=analyze([q('Book A',2),q('Book A ES',2.05,'2026-12-22T12:00:01Z',{canonicalBook:'Book A'}),q('Book B',2.1),q('Book C',2.2)]);assert.equal(r.eligibleQuotes,4);assert.equal(r.independentEligibleQuotes,3);assert.equal(r.comparableGroups,1)});

test('excludes bookmaker quotes absent from the verified catalogue',()=>{const r=analyze([q('A',2),q('B',2.1),q('Unknown',2.2,'2026-12-22T12:00:00Z',{bookmakerMapped:false,canonicalBook:null})]);assert.equal(r.eligibleQuotes,2);assert.equal(r.independentEligibleQuotes,2);assert.equal(r.comparableGroups,0)});
test('requires a canonical bookmaker identity even if a raw label is present',()=>{const r=analyze([q('A',2),q('B',2.1),q('C',2.2,'2026-12-22T12:00:00Z',{canonicalBook:null,bookmakerMapped:false})]);assert.equal(r.comparableGroups,0)});
