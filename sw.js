const id='schooltime-class-2.12.0';
const shell=['./','./index.html','./style.css','./feedback.css','./feedback.js','./app.js','./sharing.js','./calendar.js','./directory.js','./core.js','./widget.js','./logo.svg','./owl.svg','./400Regular.woff','./700Bold.woff','./manifest.webmanifest','./i180.png','./i192.png','./i512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(shell.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('schooltime-')&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!shell.some(f=>new URL(f,self.registration.scope).href===u.href))return;
 e.respondWith(caches.open(id).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
