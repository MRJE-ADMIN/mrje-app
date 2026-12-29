// MRJE – fonctionnement hors connexion
const V='mrje-v11';
const CORE=['./','index.html','logo.png','manifest.webmanifest','mrje-icon-192.png','mrje-icon-512.png','mrje-icon-maskable-512.png','img/EXH01.jpg','img/ETU01.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.headers.has('range'))return;               // lecture audio en continu : réseau direct
  if(r.mode==='navigate'||r.url.endsWith('index.html')){   // page : réseau d'abord (contenus à jour), sinon copie
    e.respondWith(fetch(r).then(x=>{caches.open(V).then(c=>c.put('index.html',x.clone()));return x}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok&&!r.url.includes('/audio/')){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x})));
});

// Notifications push
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'MRJE',{body:d.body||'',icon:'mrje-icon-192.png',badge:'mrje-icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if(c.url.startsWith(self.registration.scope)&&'focus' in c){c.navigate(u).catch(()=>{});return c.focus()}}
    return clients.openWindow(u);
  }));
});
