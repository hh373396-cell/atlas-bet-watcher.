(function(root){
 'use strict';
 function normalizeWorkerUrl(raw){
  let u;try{u=new URL(String(raw||'').trim())}catch{throw new Error('URL de Worker no válida.')}
  if(u.protocol!=='https:'||!u.hostname.endsWith('.workers.dev')||u.hostname==='workers.dev'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw new Error('Por seguridad, usa únicamente la URL HTTPS raíz de tu Cloudflare Worker (*.workers.dev).');
  return u.origin;
 }
 root.AtlasConnectionSecurity={normalizeWorkerUrl};
})(globalThis);
