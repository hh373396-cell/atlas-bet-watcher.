(function(root){
 'use strict';
 function normalizeWorkerUrl(raw){
  let u;try{u=new URL(String(raw||'').trim())}catch{throw new Error('URL de Worker no válida.')}
  if(u.protocol!=='https:'||!/^atlas-bet-watcher-api\.[a-z0-9-]+\.workers\.dev$/.test(u.hostname)||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw new Error('Por seguridad, usa únicamente el Worker oficial de Atlas: https://atlas-bet-watcher-api.<cuenta>.workers.dev.');
  return u.origin;
 }
 root.AtlasConnectionSecurity={normalizeWorkerUrl};
})(globalThis);
