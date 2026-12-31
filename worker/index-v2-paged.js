function corsFor(req,env){
 const allowed=String(env.ATLAS_ALLOWED_ORIGINS||'https://hh373396-cell.github.io').split(',').map(x=>x.trim()).filter(x=>/^https:\/\/[a-z0-9.-]+(?::\d+)?$/.test(x));
 const origin=req.headers.get('Origin')||'';
 const headers={'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'X-Atlas-Access, Accept','Access-Control-Max-Age':'86400','Vary':'Origin'};
 if(!origin||allowed.includes(origin))if(origin)headers['Access-Control-Allow-Origin']=origin;
 return headers;
}
function json(data,status=200,extra={},cors={}){return new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra}})}
function same(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
function validUtcInstant(s){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s))return false;const d=new Date(s);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,19)+'Z'===s}
export default{async fetch(req,env){
 const corsHeaders=corsFor(req,env),out=(data,status=200,extra={})=>json(data,status,extra,corsHeaders);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:corsHeaders});
 if(req.method!=='GET')return out({error:'Método no permitido.'},405);
 if(!env.ATLAS_ACCESS_TOKEN)return out({error:'Falta ATLAS_ACCESS_TOKEN.'},503);
 if(!same(req.headers.get('X-Atlas-Access')||'',env.ATLAS_ACCESS_TOKEN))return out({error:'No autorizado.'},401);
 const u=new URL(req.url),p=new URLSearchParams();let path='',provider='odds',cacheKey=null,ttl=21600;
 if(u.pathname.startsWith('/api/football/')){
  provider='football';if(!env.APISPORTS_KEY)return out({error:'Falta APISPORTS_KEY en Cloudflare.'},503);
  const route=u.pathname.slice('/api/football/'.length),num=k=>{const v=u.searchParams.get(k)||'';return /^\d+$/.test(v)?v:null};
  if(route==='status')path='status';
  else if(route==='fixtures'){
   const date=u.searchParams.get('date')||'';if(!validDate(date))return out({error:'Fecha no válida (YYYY-MM-DD).'},400);
   path='fixtures';p.set('date',date);p.set('timezone','Europe/Madrid');cacheKey=new Request('https://atlas-cache/football-fixtures-'+date);ttl=3600;
  }else if(route==='league-seasons'){
   const league=num('league');if(!league)return out({error:'Liga no válida.'},400);
   path='leagues';p.set('id',league);cacheKey=new Request('https://atlas-cache/football-league-seasons-'+league);ttl=86400;
  }else if(route==='league-fixtures'){
   const league=num('league'),season=u.searchParams.get('season')||'',page=num('page')||'1';
   if(!league||!/^\d{4}$/.test(season)||!page||Number(page)<1||Number(page)>25)return out({error:'Se requieren league, season y página válida (1–25).'},400);
   path='fixtures';p.set('league',league);p.set('season',season);p.set('page',page);
   cacheKey=new Request('https://atlas-cache/football-league-'+league+'-'+season+'-page-'+page);ttl=43200;
  }else if(['predictions','injuries','lineups','statistics'].includes(route)){
   const id=num('fixture');if(!id)return out({error:'Fixture no válido.'},400);
   path=route==='statistics'?'fixtures/statistics':route;p.set('fixture',id);
   cacheKey=new Request('https://atlas-cache/football-'+route+'-'+id);ttl=route==='injuries'?14400:route==='lineups'?900:3600;
  }else return out({error:'Ruta de fútbol no disponible.'},404);
 }else if(u.pathname==='/api/openfootball/history'){
  provider='openfootball';const files={es1:'es.1.json',en1:'en.1.json',de1:'de.1.json',it1:'it.1.json',fr1:'fr.1.json'},code=u.searchParams.get('league')||'';path=files[code];if(!path)return out({error:'Competición histórica abierta no disponible.'},400);cacheKey=new Request('https://atlas-cache/openfootball-2025-26-'+code);ttl=86400;
 }else{
  if(!env.ODDSPAPI_KEY)return out({error:'Falta ODDSPAPI_KEY en Cloudflare.'},503);
  if(u.pathname==='/api/account')path='/v4/account';
  else if(u.pathname==='/api/sports'){path='/v4/sports';p.set('language','es');ttl=86400;cacheKey=new Request('https://atlas-cache/sports-es-v2')}
  else if(u.pathname==='/api/markets'){path='/v4/markets';p.set('language','es');cacheKey=new Request('https://atlas-cache/markets-es-v2')}
  else if(u.pathname==='/api/bookmakers'){path='/v4/bookmakers';cacheKey=new Request('https://atlas-cache/bookmakers-v2');ttl=86400}
  else if(u.pathname==='/api/fixtures'){
   const sport=u.searchParams.get('sportId')||'',from=u.searchParams.get('from')||'',to=u.searchParams.get('to')||'';
   if(!/^\d+$/.test(sport)||!validUtcInstant(from)||!validUtcInstant(to))return out({error:'Parámetros de eventos no válidos (ISO UTC).'},400);
   const a=Date.parse(from),b=Date.parse(to);if(!Number.isFinite(a)||!Number.isFinite(b)||b<a||b-a>=48*3600000)return out({error:'El intervalo debe ser inferior a 48 horas.'},400);
   path='/v4/fixtures';p.set('sportId',sport);p.set('from',from);p.set('to',to);p.set('statusId','0');p.set('hasOdds','true');p.set('language','es');
  }else if(u.pathname==='/api/odds'){
   const id=u.searchParams.get('fixtureId')||'';if(!/^[A-Za-z0-9_-]{4,100}$/.test(id))return out({error:'Fixture ID no válido.'},400);
   path='/v4/odds';p.set('fixtureId',id);p.set('language','es');p.set('verbosity','3');
  }else return out({error:'Ruta no disponible.'},404);
 }
 if(cacheKey&&globalThis.caches?.default){const cached=await caches.default.match(cacheKey);if(cached)return new Response(cached.body,{status:cached.status,headers:{...Object.fromEntries(cached.headers),...corsHeaders}})}
 if(provider==='odds')p.set('apiKey',env.ODDSPAPI_KEY);
 const base=provider==='football'?'https://v3.football.api-sports.io/':provider==='openfootball'?'https://raw.githubusercontent.com/openfootball/football.json/f27dcbef681db2c3195f9def62316ce497278781/2025-26/':'https://api.oddspapi.io';
 const target=provider==='football'?base+path+(p.toString()?'?'+p:''):provider==='openfootball'?base+path:base+path+'?'+p;
 let upstream;try{upstream=await fetch(target,{headers:provider==='football'?{Accept:'application/json','x-apisports-key':env.APISPORTS_KEY}:{Accept:'application/json'},signal:AbortSignal.timeout(15000)})}catch{return out({error:'El proveedor no respondió a tiempo.'},502)}
 let body=await upstream.text();
 if(provider==='odds'&&path==='/v4/account'&&upstream.ok){try{const account=JSON.parse(body);if(account&&typeof account==='object')delete account.api_key;body=JSON.stringify(account)}catch{return out({error:'Respuesta de cuenta no válida.'},502)}}
 for(const secret of[env.ODDSPAPI_KEY,env.APISPORTS_KEY,env.ATLAS_ACCESS_TOKEN])if(secret)body=body.split(secret).join('[REDACTED]');
 const headers={...corsHeaders,'Content-Type':upstream.headers.get('Content-Type')||'application/json','Cache-Control':'no-store'};
 if(cacheKey&&upstream.ok&&globalThis.caches?.default){const response=new Response(body,{status:upstream.status,headers:{...headers,'Cache-Control':'public, max-age='+ttl}});await caches.default.put(cacheKey,response.clone());return response}
 return new Response(body,{status:upstream.status,headers});
}};
