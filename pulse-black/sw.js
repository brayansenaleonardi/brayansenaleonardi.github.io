const id='pulse-black-web-3.1.0';
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(['./','./index.html','./social.html','./mobile.js','./icon192.png','./icon512.png','./manifest.webmanifest'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('pulse-black-web-')&&k!==id)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith((async()=>{const c=await caches.open(id);return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)})())});
