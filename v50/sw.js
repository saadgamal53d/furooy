// Retire only the formerly public demo. No redirects or references to its replacement.
const oldPath='/furooy/v50/';
const scope=new URL(self.registration.scope);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 if(scope.pathname!==oldPath)return;
 const prefix='jolat-v50-shell:'+oldPath+':';
 try{await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)).map(k=>caches.delete(k)))}catch{}
 try{
  await new Promise(resolve=>{
   const request=indexedDB.open('jolat-v50-offline-shell',1);
   request.onupgradeneeded=()=>request.transaction.abort();
   request.onerror=request.onblocked=()=>resolve();
   request.onsuccess=()=>{const db=request.result;
    if(!db.objectStoreNames.contains('shells')){db.close();resolve();return;}
    const tx=db.transaction('shells','readwrite');tx.objectStore('shells').delete(oldPath);
    tx.oncomplete=tx.onerror=tx.onabort=()=>{db.close();resolve()};
   };
  });
 }catch{}
 await self.clients.claim();
 // No fetch handler: after activation, old page requests go to the real 404.
})()));
