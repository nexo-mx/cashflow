const V='cashflow-20261228230207';
const SHELL=['./','./index.html','./app.js','./fonts.css','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png',
 './fonts/dm-sans-latin-300-normal.woff2','./fonts/dm-sans-latin-400-normal.woff2','./fonts/dm-sans-latin-500-normal.woff2','./fonts/dm-sans-latin-600-normal.woff2',
 './fonts/instrument-serif-latin-400-normal.woff2','./fonts/instrument-serif-latin-400-italic.woff2'];
self.addEventListener('install',e=>{
  // Todo se guarda al instalar: la app no depende de ningún servidor externo para abrir
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(u.origin!==location.origin) return;           // Firebase / Google: los maneja su SDK (caché local de Firestore)
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(r,{ignoreSearch:true}) || (r.mode==='navigate' ? await c.match('./index.html') : null);
    // revalida en segundo plano (si hay red) para que la siguiente apertura ya tenga la versión nueva
    const net=fetch(r).then(res=>{ if(res&&res.ok) c.put(r,res.clone()); return res; }).catch(()=>null);
    if(hit){ e.waitUntil(net); return hit; }
    return (await net) || new Response('Sin conexión',{status:503});
  })());
});
