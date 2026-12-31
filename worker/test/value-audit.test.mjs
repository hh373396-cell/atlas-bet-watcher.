import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/value-audit.js';
const analyze=globalThis.AtlasValueAudit.analyze;
const p={home:.5,draw:.25,away:.25};
function q(book,outcomeName,price,extra={}){return{book,market:'101',marketType:'1x2',period:'fulltime',handicap:0,playerProp:false,player:'',outcomeName,price,changedAt:'2026-12-22T12:00:00Z',active:true,fresh:true,mapped:true,...extra}}
const trio=(book='A')=>[q(book,'1',2.2),q(book,'X',4.5),q(book,'2',4.2)];
test('compares only a complete same-book fulltime 1X2 market',()=>{const r=analyze(p,trio());assert.equal(r.groups.length,1);assert.equal(r.groups[0].selections.home.expectedValuePct,10.000000000000009);assert.equal(r.groups[0].selections.draw.fairOdds,4);assert.equal(r.status,'COMPARABLE_1X2_QUOTES')});
test('does not combine outcomes across different bookmakers',()=>assert.equal(analyze(p,[q('A','1',2.2),q('B','X',4.5),q('C','2',4.2)]).groups.length,0));
test('rejects missing outcome, stale, inactive or unmapped prices',()=>{const r=analyze(p,[q('A','1',2.2),q('A','X',4.5,{fresh:false}),q('A','2',4.2)]);assert.equal(r.groups.length,0)});
test('rejects non-regulation or player-prop markets',()=>{assert.equal(analyze(p,trio().map(x=>({...x,period:'result'}))).groups.length,0);assert.equal(analyze(p,trio().map(x=>({...x,playerProp:true}))).groups.length,0)});
test('accepts quiet active prices with different last-change times but rejects conflicting duplicates',()=>{const late=q('A','2',4.2,{changedAt:'2026-12-22T15:00:00Z'});assert.equal(analyze(p,[...trio().slice(0,2),late]).groups.length,1);assert.equal(analyze(p,[...trio(),q('A','1',2.4)]).groups.length,0)});
test('rejects invalid model probability vectors',()=>assert.equal(analyze({...p,home:.8},trio()).status,'INVALID_MODEL_PROBABILITIES'));

test('represents zero model probability without infinite fair odds',()=>{const r=analyze({home:1,draw:0,away:0},trio());assert.equal(r.groups[0].selections.draw.fairOdds,null);assert.equal(r.groups[0].selections.draw.expectedValuePct,-100)});

test('rejects value-comparison quotes with timestamps more than five minutes in the future',()=>{const future=new Date(Date.now()+3600000).toISOString();const rows=trio().map(x=>({...x,changedAt:future}));assert.equal(analyze(p,rows).groups.length,0)});
