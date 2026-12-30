const V='malta-36',CORE=['./','index.html','style.css','leaflet.css','leaflet.js','dane.js','rozklad.js','app.js','manifest.json','icon.svg','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(x=>new Request(x,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='obrazy'&&x!=='glos').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin&&u.pathname.includes('/glos-'))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.status===200){const c=r.clone();e.waitUntil(caches.open('glos').then(x=>x.put(e.request,c)))}return r})));
 else if(u.origin===location.origin)e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
 else if(/wikimedia\.org|openstreetmap\.org|gstatic\.com|googleapis\.com/.test(u.host))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open('obrazy').then(x=>x.put(e.request,c))}return r})))});
