/* BTS service worker — the whole app is one HTML file, cached on first open so it runs offline. */
const CACHE='sba-logbook-4.7.5-08437ee031';
const CORE=['./','./index.html','./manifest.webmanifest','./install.html','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.clients.matchAll().then(cl=>{if(!cl.length)return self.skipWaiting()})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sba-logbook-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 /* install page: newest copy when online (nobody should follow old steps), saved copy after 4 s or offline */
 if(r.mode==='navigate'&&u.pathname.endsWith('install.html')){const old=()=>caches.match('./install.html');e.respondWith(Promise.race([fetch(r).then(x=>x.ok?x:old().then(h=>h||x)),new Promise(y=>setTimeout(()=>old().then(h=>h&&y(h)),4000))]).catch(()=>old().then(h=>h||caches.match('./index.html'))));return}
 if(r.mode==='navigate'){e.respondWith(caches.match('./index.html').then(hit=>hit||fetch(r)).catch(()=>caches.match('./index.html')));return}
 /* V4 AI files live in their own cache (sba-ai-2; sba-ai-1 = the older 150 MB model, removed once the small one is in), filled by the explicit download; never copy them into the app cache */
 if(u.pathname.includes('/ai/')){e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r)));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
