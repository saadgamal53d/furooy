// Demo page. Never handles the original app or off-site traffic.
const base=new URL(self.registration.scope);
const shell=new URL('index.html',base).href;
const prefix='jolat-v51-demo-shell:'+base.pathname+':';
const cacheName=prefix+'v60-demo-01';
const shellDB='jolat-v51-demo-offline-shell';
const slot=base.pathname;
async function idb(mode,work){
 const db=await new Promise((ok,no)=>{
   const r=indexedDB.open(shellDB,1);
   r.onupgradeneeded=()=>r.result.createObjectStore('shells');
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
 });
 try{return await new Promise((ok,no)=>{
   const tx=db.transaction('shells',mode),r=work(tx.objectStore('shells'));
   tx.oncomplete=()=>ok(r.result);tx.onabort=tx.onerror=()=>no(tx.error||r.error);
 })}finally{db.close()}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(new Request(shell+'?jawlat=v60-demo-01',{cache:'reload'}));
 if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Invalid app shell');
 if(!(await response.clone().text()).includes('v60-demo-01'))throw Error('Production build not yet available');
 await (await caches.open(cacheName)).put(shell,response.clone());
 // A sibling worker may clear the origin's CacheStorage. Keep an independent offline fallback.
 const record={body:await response.blob(),headers:[...response.headers].filter(([n])=>['content-type','content-security-policy','content-language'].includes(n))};
 await idb('readwrite',store=>store.put(record,slot));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if((k.startsWith(prefix)||k.startsWith('jolat-v50-shell:'+base.pathname+':'))&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||event.request.mode!=='navigate'||url.origin!==base.origin||
    (url.pathname!==base.pathname&&url.pathname!==base.pathname+'index.html'))return;
 event.respondWith((async()=>{
   try{const cached=await (await caches.open(cacheName)).match(shell);if(cached)return cached}catch{}
   try{const stored=await idb('readonly',store=>store.get(slot));if(stored)return new Response(stored.body,{headers:stored.headers})}catch{}
   return fetch(event.request);
 })());
});

self.addEventListener('message',event=>{
 if(event.data?.type==='jawlat:version')event.source?.postMessage({type:'jawlat:version',version:'v60-demo-01'});
});
