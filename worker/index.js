import { runAgentPipeline } from './agents/pipeline.js';

const cors={
 'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS',
 'Access-Control-Allow-Headers':'X-Atlas-Access, Accept','Access-Control-Max-Age':'86400','Vary':'Origin'
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})}
function sameSecret(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))}
export default {async fetch(request,env){
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(!['GET','POST'].includes(request.method))return json({error:'Método no permitido.'},405);
 if(!env.ATLAS_ACCESS_TOKEN)return json({error:'Falta el secreto ATLAS_ACCESS_TOKEN.'},503);
 if(!sameSecret(request.headers.get('X-Atlas-Access')||'',env.ATLAS_ACCESS_TOKEN))return json({error:'No autorizado.'},401);
 const incoming=new URL(request.url);
 if(incoming.pathname==='/api/agents'&&request.method==='GET'){
  return json({service:'ATLAS Betting Intelligence',mode:'orchestrated-agent-pipeline',execution:'on-demand',agents:[
   {id:'SCOUT',role:'Inventario y deduplicación de eventos',status:'ready'},
   {id:'DATA_AUDITOR',role:'Vigencia, identidad y contrato de mercado',status:'ready'},
   {id:'ODDS_INTELLIGENCE',role:'Comparación de cuotas y probabilidades implícitas',status:'ready'},
   {id:'SPORT_ANALYST',role:'Contexto estadístico específico por deporte',status:'data-dependent'},
   {id:'FORECAST_LAB',role:'Pronósticos solo con modelos validados',status:'blocked-until-validated-model'},
   {id:'ANOMALY_DETECTOR',role:'Detección de precios atípicos',status:'ready'},
   {id:'RED_TEAM',role:'Contraanálisis y vetos',status:'ready'},
   {id:'RISK_MANAGER',role:'Filtros conservadores de riesgo',status:'ready'},
   {id:'ATLAS_CENTRAL',role:'Coordinación y elaboración de informes',status:'ready'}
  ],limits:{automaticBetPlacement:false,backgroundExecution:false,paidServices:false},message:'Los agentes se ejecutan al solicitar una evaluación. No se simula actividad en segundo plano.'});
 }
 if(incoming.pathname==='/api/agents/evaluate'&&request.method==='POST'){
  const length=Number(request.headers.get('content-length')||0);
  if(length>262144)return json({error:'Solicitud demasiado grande (máximo 256 KB).'},413);
  let input;try{const raw=await request.text();if(raw.length>262144)return json({error:'Solicitud demasiado grande (máximo 256 KB).'},413);input=JSON.parse(raw)}catch{return json({error:'JSON no válido.'},400)}
  if(!input||typeof input!=='object'||Array.isArray(input))return json({error:'El cuerpo debe ser un objeto JSON.'},400);
  for(const field of ['events','quotes','forecasts'])if(input[field]!=null&&(!Array.isArray(input[field])||input[field].length>1000))return json({error:field+' debe ser una lista de hasta 1.000 elementos.'},400);
  try{return json(runAgentPipeline(input))}catch{return json({error:'No se pudo completar la evaluación.'},422)}
 }
 if(request.method==='POST')return json({error:'Ruta POST no disponible.'},404);
 const p=new URLSearchParams();let url='',provider='odds',cacheKey=null,cacheTtl=21600;
 if(incoming.pathname.startsWith('/api/football/')){
  provider='football';if(!env.APISPORTS_KEY)return json({error:'Falta configurar APISPORTS_KEY en Cloudflare.'},503);
  const route=incoming.pathname.slice('/api/football/'.length),num=k=>{const v=incoming.searchParams.get(k)||'';return /^\d+$/.test(v)?v:null};
  if(route==='status')url='status';
  else if(route==='fixtures'){const date=incoming.searchParams.get('date')||'';if(!validDate(date))return json({error:'Fecha no válida (YYYY-MM-DD).'},400);url='fixtures';p.set('date',date);p.set('timezone','Europe/Madrid');cacheKey=new Request('https://atlas-bet-cache.internal/football-fixtures-'+date);cacheTtl=3600}
  else if(['predictions','injuries','lineups','statistics'].includes(route)){const fixture=num('fixture');if(!fixture)return json({error:'Identificador de partido no válido.'},400);url=route==='statistics'?'fixtures/statistics':route;p.set('fixture',fixture);cacheKey=new Request('https://atlas-bet-cache.internal/football-'+route+'-'+fixture);cacheTtl=route==='injuries'?14400:route==='lineups'?900:3600}
  else if(route==='teams-statistics'){const league=num('league'),team=num('team'),season=incoming.searchParams.get('season')||'';if(!league||!team||!/^\d{4}$/.test(season))return json({error:'Se requieren league, season (YYYY) y team.'},400);url='teams/statistics';p.set('league',league);p.set('team',team);p.set('season',season);cacheKey=new Request('https://atlas-bet-cache.internal/football-teamstats-'+league+'-'+season+'-'+team);cacheTtl=43200;const date=incoming.searchParams.get('date')||'';if(date){if(!validDate(date))return json({error:'Fecha no válida.'},400);p.set('date',date)}}
  else return json({error:'Ruta de fútbol no disponible.'},404);
 }else{
  if(!env.ODDSPAPI_KEY)return json({error:'Falta configurar ODDSPAPI_KEY en Cloudflare.'},503);
  if(incoming.pathname==='/api/account')url='/v4/account';
  else if(incoming.pathname==='/api/sports'){url='/v4/sports';p.set('language','es');cacheTtl=86400;cacheKey=new Request('https://atlas-bet-cache.internal/sports-es-v2')}
  else if(incoming.pathname==='/api/markets'){url='/v4/markets';p.set('language','es');cacheKey=new Request('https://atlas-bet-cache.internal/markets-es-v2')}
  else if(incoming.pathname==='/api/fixtures'){const sport=incoming.searchParams.get('sportId')||'',from=incoming.searchParams.get('from')||'',to=incoming.searchParams.get('to')||'';if(!/^\d+$/.test(sport)||!/^\d{4}-\d{2}-\d{2}T00:00:00Z$/.test(from)||!/^\d{4}-\d{2}-\d{2}T23:59:59Z$/.test(to))return json({error:'Parámetros de eventos no válidos.'},400);const a=Date.parse(from),b=Date.parse(to);if(!Number.isFinite(a)||!Number.isFinite(b)||b<a||b-a>=48*3600000)return json({error:'El intervalo debe ser válido y no superar 7 días.'},400);url='/v4/fixtures';p.set('sportId',sport);p.set('from',from);p.set('to',to);p.set('statusId','0');p.set('hasOdds','true');p.set('language','es')}
  else if(incoming.pathname==='/api/odds'){const id=incoming.searchParams.get('fixtureId')||'';if(!/^[A-Za-z0-9_-]{4,100}$/.test(id))return json({error:'Identificador de evento no válido.'},400);url='/v4/odds';p.set('fixtureId',id);p.set('language','es');p.set('verbosity','3')}
  else return json({error:'Ruta no disponible.'},404);
 }
 if(cacheKey&&globalThis.caches?.default){const cached=await caches.default.match(cacheKey);if(cached)return new Response(cached.body,{status:cached.status,headers:{...Object.fromEntries(cached.headers),...cors}})}
 if(provider==='odds')p.set('apiKey',env.ODDSPAPI_KEY);
 const base=provider==='football'?'https://v3.football.api-sports.io/':'https://api.oddspapi.io';
 const target=provider==='football'?base+url+(p.toString()?'?'+p.toString():''):base+url+'?'+p.toString();
 let upstream;try{upstream=await fetch(target,{headers:provider==='football'?{Accept:'application/json','x-apisports-key':env.APISPORTS_KEY}:{Accept:'application/json'},signal:AbortSignal.timeout(15000)})}catch{return json({error:'El proveedor no respondió a tiempo.'},502)}
 let body=await upstream.text();
 if(provider==='odds'&&url==='/v4/account'&&upstream.ok){try{const a=JSON.parse(body);if(a&&typeof a==='object')delete a.api_key;body=JSON.stringify(a)}catch{return json({error:'Respuesta de cuenta no válida.'},502)}}
 for(const secret of [env.ODDSPAPI_KEY,env.APISPORTS_KEY])if(secret)body=body.split(secret).join('[REDACTED]');
 const headers={...cors,'Content-Type':upstream.headers.get('Content-Type')||'application/json','Cache-Control':'no-store'};
 if(cacheKey&&upstream.ok&&globalThis.caches?.default){const res=new Response(body,{status:upstream.status,headers:{...headers,'Cache-Control':`public, max-age=${cacheTtl}`}});await caches.default.put(cacheKey,res.clone());return res}
 return new Response(body,{status:upstream.status,headers});
}};
