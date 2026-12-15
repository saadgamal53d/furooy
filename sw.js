const C='b-7fcf714f';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.request.method==='GET'&&e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}))));
