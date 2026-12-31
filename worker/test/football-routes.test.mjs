import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../index.js';

const token='atlas-test-token', sportsKey='sports-test-secret';
function req(path,access=token){return new Request('https://atlas.test'+path,{headers:access?{'X-Atlas-Access':access}:{}})}
const env={ATLAS_ACCESS_TOKEN:token,APISPORTS_KEY:sportsKey,ODDSPAPI_KEY:'odds-test-secret'};

test('denies requests without the Atlas access token',async()=>{const r=await worker.fetch(req('/api/football/status','wrong'),env);assert.equal(r.status,401)});
test('requires APISPORTS_KEY only for football routes',async()=>{const r=await worker.fetch(req('/api/football/status'),{ATLAS_ACCESS_TOKEN:token});assert.equal(r.status,503)});
test('validates football fixture date',async()=>{const r=await worker.fetch(req('/api/football/fixtures?date=tomorrow'),env);assert.equal(r.status,400)});
test('rejects unknown football routes without upstream fetch',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('must not fetch')};try{const r=await worker.fetch(req('/api/football/anything'),env);assert.equal(r.status,404)}finally{globalThis.fetch=original}});
test('proxies predictions with API-Sports key in header, not query string',async()=>{const original=globalThis.fetch;let called;globalThis.fetch=async(url,options)=>{called={url:String(url),options};return new Response(JSON.stringify({response:[{predictions:{percent:{home:'45%',draw:'30%',away:'25%'}}}]}),{status:200,headers:{'Content-Type':'application/json'}})};try{const r=await worker.fetch(req('/api/football/predictions?fixture=12345'),env);assert.equal(r.status,200);assert.match(called.url,/predictions\?fixture=12345/);assert.equal(new URL(called.url).searchParams.has('key'),false);assert.equal(called.options.headers['x-apisports-key'],sportsKey);assert.equal((await r.json()).response.length,1)}finally{globalThis.fetch=original}});
test('redacts provider key if an upstream error echoes it',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>new Response('error '+sportsKey,{status:500});try{const r=await worker.fetch(req('/api/football/status'),env);assert.equal((await r.text()).includes(sportsKey),false)}finally{globalThis.fetch=original}});
test('validates team statistics parameters',async()=>{const r=await worker.fetch(req('/api/football/teams-statistics?league=39&season=2026'),env);assert.equal(r.status,400)});

test('rejects fixture discovery windows of 48 hours or more',async()=>{
 const r=await worker.fetch(req('/api/fixtures?sportId=10&from=2026-12-31T00:00:00Z&to=2027-01-02T00:00:00Z'),env);
 assert.equal(r.status,400);
});
test('serves the live sports catalogue from OddsPapi',async()=>{
 const original=globalThis.fetch;let called;
 globalThis.fetch=async(url)=>{called=String(url);return new Response(JSON.stringify([{sportId:15,sportName:'Ice Hockey',slug:'ice-hockey'}]),{status:200,headers:{'Content-Type':'application/json'}})};
 try{const r=await worker.fetch(req('/api/sports'),env),d=await r.json();assert.equal(r.status,200);assert.equal(d[0].sportId,15);assert.match(called,/\/v4\/sports\?/)}finally{globalThis.fetch=original}
});
