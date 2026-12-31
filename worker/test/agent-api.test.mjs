import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../index.js';

const token='atlas-test-token';
const env={ATLAS_ACCESS_TOKEN:token};
const req=(path,method='GET',body)=>new Request('https://atlas.test'+path,{method,headers:{'X-Atlas-Access':token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});

test('agent registry is authenticated and describes real execution limits',async()=>{
 const denied=await worker.fetch(new Request('https://atlas.test/api/agents'),env);
 assert.equal(denied.status,401);
 const r=await worker.fetch(req('/api/agents'),env),d=await r.json();
 assert.equal(r.status,200);assert.equal(d.agents.length,9);assert.equal(d.limits.backgroundExecution,false);
});
test('evaluation endpoint returns insufficient data instead of inventing a pick',async()=>{
 const r=await worker.fetch(req('/api/agents/evaluate','POST',{events:[],quotes:[],forecasts:[]}),env),d=await r.json();
 assert.equal(r.status,200);assert.equal(d.status,'INSUFFICIENT_DATA');
});
test('evaluation endpoint rejects invalid JSON',async()=>{
 const r=await worker.fetch(new Request('https://atlas.test/api/agents/evaluate',{method:'POST',headers:{'X-Atlas-Access':token},body:'{bad'}),env);
 assert.equal(r.status,400);
});
test('evaluation endpoint enforces list bounds',async()=>{
 const r=await worker.fetch(req('/api/agents/evaluate','POST',{events:Array(1001).fill({})}),env);
 assert.equal(r.status,400);
});
test('unknown POST routes are rejected',async()=>{
 const r=await worker.fetch(req('/api/not-a-route','POST',{}),env);
 assert.equal(r.status,404);
});
