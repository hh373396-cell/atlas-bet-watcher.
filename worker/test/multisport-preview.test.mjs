import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root=new URL('../../',import.meta.url);
test('multisport preview loads all dependencies before release 5 app',()=>{
 const html=readFileSync(new URL('../../v2/ATLAS_BET_WATCHER_2_RELEASE_5.html',import.meta.url),'utf8');
 const expected=['model-release.js','agents.js','discovery-agents.js','market-audit.js','value-audit.js','event-match.js','connection-security.js','bookmaker-identity.js','openfootball-adapter.js','app-release5.js'];
 let last=-1;for(const name of expected){const i=html.indexOf('<script src="'+name+'" defer></script>');assert.ok(i>last,'missing or out-of-order script '+name);last=i}
 assert.ok(html.includes('id="discover-markets"'));assert.ok(html.includes('id="discovery-results"'));
});
test('multi-sport scanner obeys account sport entitlements and rotates with a daily cap',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/S\.allowedSportIds\.includes\(Number\(x\.sportId\)\)/);
 assert.match(app,/atlas_discovery_day/);assert.match(app,/atlas_discovery_cursor/);
 assert.match(app,/Math\.min\(2,Math\.floor\(remaining\/2\)\)/);
 assert.match(app,/api\('\/api\/account'\)/);
});
test('multi-sport scanner requires comparable prices and never authorizes betting',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/AtlasMarket\.analyze\(rows\)/);assert.match(app,/AtlasDiscovery\.review/);
 const agents=readFileSync(new URL('../../v2/discovery-agents.js',import.meta.url),'utf8');
 assert.match(agents,/status:'NO_BET'/);assert.match(agents,/WATCHLIST/);
});
test('manual radar date range stays below OddsPapi 48-hour contract',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/Date\.parse\(endUtc\)-Date\.parse\(startUtc\)>=48\*3600000/);
});

test('discovery watchlist renders agent evidence using textContent',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/document\.createElement\('details'\)/);
 assert.match(app,/line\.textContent=a\.name\+' · '\+a\.status/);
});

test('manual radar and event analysis check quota before billable requests',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.equal((app.match(/quotaLeft</g)||[]).length,2);
 assert.match(app,/quotaLeft<1\)throw Error\('Cuota OddsPapi agotada/);
 assert.match(app,/quotaLeft<3\)throw Error\('Quedan '\+quotaLeft/);
});

test('discovery performs one account quota read and reserves catalogue cost conservatively',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 const start=app.indexOf('async function discoverMarkets'),end=app.indexOf("$('open').onclick",start),scan=app.slice(start,end);
 assert.equal((scan.match(/api\('\/api\/account'\)/g)||[]).length,1);
 assert.match(scan,/expectedCatalogCost=\(S\.sports\.length\?0:1\)\+\(S\.bookmakerMap\?0:1\)\+1/);
});

test('quote extraction does not mistake an old unchanged price for a stale price',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/validChangedAt=value=>\{const t=Date\.parse\(value\|\|''\);return Number\.isFinite\(t\)&&t<=Date\.now\(\)\+300000\}/);
 assert.doesNotMatch(app,/120000/);
});

test('preview labels active quotes without claiming last-change recency',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/Activa · hora válida/);
 assert.match(app,/grupo recibido en una misma respuesta de OddsPapi/);
 assert.doesNotMatch(app,/x\.skewMs/);
});

test('quote extraction rejects implausibly future timestamps but accepts unchanged old prices',()=>{
 const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');
 assert.match(app,/t<=Date\.now\(\)\+300000/);
 assert.doesNotMatch(app,/120000/);
});

test('release 5 HTML applies the same restrictive CSP and loads only local scripts',()=>{
 const html=readFileSync(new URL('../../v2/ATLAS_BET_WATCHER_2_RELEASE_5.html',import.meta.url),'utf8');
 assert.match(html,/<meta http-equiv="Content-Security-Policy" content="[^\"]*script-src 'self'/);
 assert.match(html,/connect-src 'self' https:\/\/\*\.workers\.dev/);
 assert.equal((html.match(/<script(?![^>]*\bsrc=)[^>]*>/gi)||[]).length,0);
 assert.equal((html.match(/\son[a-z]+=/gi)||[]).length,0);
});

test('bookmaker catalogue is loaded and clone metadata is passed into quote audit',()=>{const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');assert.match(app,/api\('\/api\/bookmakers'\)/);assert.match(app,/cloneOf:bookMeta\?\.cloneOf\|\|null/);assert.match(app,/loadBookmakers\(\)/)});

test('Atlas Mini shows only the latest verified result and states its background limitation',()=>{const html=readFileSync(new URL('../../v2/ATLAS_BET_WATCHER_2_RELEASE_5.html',import.meta.url),'utf8');const app=readFileSync(new URL('../../v2/app-release5.js',import.meta.url),'utf8');assert.ok(html.includes('id="live-mini-summary"'));assert.match(html,/No supervisa otras apps ni ejecuta análisis en segundo plano/);assert.match(app,/miniSummary\('Último análisis/);assert.match(app,/miniSummary\('Radar · /)});
test('release 5 loads bookmaker identity resolver before app and exposes verified-source label',()=>{const html=readFileSync(new URL('../../v2/ATLAS_BET_WATCHER_2_RELEASE_5.html',import.meta.url),'utf8');assert.ok(html.indexOf('bookmaker-identity.js')<html.indexOf('app-release5.js'));assert.ok(html.includes('Fuentes verificadas'))});

test('simple-first mobile UI makes automated discovery primary and manual controls advanced',()=>{const html=readFileSync(new URL('../../v2/ATLAS_BET_WATCHER_2_RELEASE_5.html',import.meta.url),'utf8');assert.match(html,/<h1>Encontrar oportunidades\.<\/h1>/);assert.match(html,/<h2>Oportunidades detectadas<\/h2>/);assert.match(html,/<details class="advanced-tools">[\s\S]*id="load"/);assert.match(html,/id="discover-markets"/);assert.match(html,/id="discovery-results"/);assert.match(html,/<details><summary>Revisión técnica de ATLAS<\/summary>/)});
