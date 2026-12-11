const prefix='childlike-typing:'+self.registration.scope+':';
const cacheName=prefix+'fe6d96cae6024ee3';
const files=["art/boss.svg","art/cosmos.svg","art/dash.svg","art/garden.svg","art/hero.svg","art/icon-192.png","art/icon-512.png","art/icon.svg","art/mystery.svg","art/rhythm.svg","index.html","manifest.webmanifest","src/app.js","src/content.js","src/core/audio.js","src/core/input.js","src/core/pack.js","src/core/save.js","src/core/typing.js","src/game.js","src/labs.js","src/studio.js","src/ui.js","style.css"];
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);url.hash='';
  const index=new URL('index.html',self.registration.scope).href;
  const key=url.href===self.registration.scope?index:url.href;
  if(urls.has(key))e.respondWith(caches.open(cacheName).then(async c=>await c.match(key)||fetch(e.request)));
});
