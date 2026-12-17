// يشتغل من غير نت: ملفات التطبيق محفوظة على الجهاز
const C='b-a9d2f86a', L='libs';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','apple-touch-icon.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==L&&x!=='ref'&&x!=='pics').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url), own=u.origin===location.origin;
  if(r.method!=='GET'||u.pathname.endsWith('.bin')||!(own||/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)))return;
  const box=own?C:L;
  const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(box).then(c=>c.put(r,copy)))}return res});
  const saved=()=>caches.match(r,{ignoreSearch:own}).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined));
  e.waitUntil(net.catch(()=>{}));
  // ملفات التطبيق: النت الأول، ولو اتأخر ٤ ثواني أو فصل ناخد المحفوظ. الخطوط والمكتبات: المحفوظ الأول
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(saved).then(m=>m||net);
  e.respondWith(own?Promise.race([net,slow]).catch(()=>saved().then(m=>m||Response.error())):saved().then(m=>m||net));
});
