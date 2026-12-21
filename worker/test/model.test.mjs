import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/model.js';
const model=globalThis.AtlasModel;
test('Atlas model produces reproducible 10,000 scenario forecast',()=>{const input={homeForHome:1.8,homeAgainstHome:0.9,awayForAway:1.2,awayAgainstAway:1.5,scenarios:10000,seed:12345};const a=model.run(input),b=model.run(input);assert.equal(a.scenarios,10000);assert.deepEqual(a.probabilities,b.probabilities);assert.equal(a.seed,12345);});
test('Atlas 1X2 probabilities sum to approximately one',()=>{const r=model.run({homeForHome:1.7,homeAgainstHome:1.1,awayForAway:1.3,awayAgainstAway:1.4,scenarios:10000,seed:77});const s=r.probabilities.home+r.probabilities.draw+r.probabilities.away;assert.ok(Math.abs(s-1)<1e-12);});
test('Atlas model refuses missing or implausible statistics',()=>{assert.throws(()=>model.run({homeForHome:1.2,homeAgainstHome:0,awayForAway:1.1,awayAgainstAway:1.4}),/Estadísticas insuficientes/);});
test('Atlas model never runs fewer than 1,000 scenarios',()=>{const r=model.run({homeForHome:1.7,homeAgainstHome:1.1,awayForAway:1.3,awayAgainstAway:1.4,scenarios:10,seed:9});assert.equal(r.scenarios,1000);});
