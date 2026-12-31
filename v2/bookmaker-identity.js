(function(root){
 'use strict';
 function normalize(value){return String(value??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim().toLowerCase()}
 function buildMap(rows=[]){
  const bySlug=new Map(),byName=new Map(),map=new Map();
  for(const row of rows){if(row?.slug)bySlug.set(normalize(row.slug),row);if(row?.bookmakerName)byName.set(normalize(row.bookmakerName),row)}
  function canonical(row){
   let current=row;const seen=new Set();
   while(current&&current.cloneOf){
    const currentKey=normalize(current.slug||current.bookmakerName),parentKey=normalize(current.cloneOf);
    if(!currentKey||seen.has(currentKey))return null;
    seen.add(currentKey);
    const parent=bySlug.get(parentKey)||byName.get(parentKey);
    if(!parent)return null;
    current=parent;
   }
   const key=normalize(current?.slug||current?.bookmakerName);
   return key||null;
  }
  for(const row of rows){
   const enriched={...row,canonicalBook:canonical(row)};
   if(row?.slug)map.set(normalize(row.slug),enriched);
   if(row?.bookmakerName)map.set(normalize(row.bookmakerName),enriched);
  }
  return map;
 }
 root.AtlasBookmakerIdentity={normalize,buildMap};
})(globalThis);
