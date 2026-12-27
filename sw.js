// Весёлые старты — офлайн-кэш. При изменении файлов приложения увеличьте номер версии V.
const V='ves-v160';
const SHELL=["./", "./index.html", "./manifest.webmanifest", "./lib/jszip.min.js", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png", "./icons/favicon.png", "./data/index.json", "./data/pervenstvo_pmr_2026.xlsx", "./data/mercishor_2026.xlsx", "./data/mercichor_2025.xlsx", "./data/zolotaia_osen_2025.xlsx", "./data/super_sprint_2025.xlsx", "./data/shvets_kovalenko_2026.xlsx", "./data/super_sprint_2026.xlsx", "./data/polozhenie_zolotaia_osen_2026_1.jpg", "./data/polozhenie_zolotaia_osen_2026_2.jpg", "./data/polozhenie_super_sprint_2026_1.jpg", "./data/polozhenie_super_sprint_2026_2.jpg", "./data/polozhenie_pervenstvo_pmr_2026_1.jpg", "./data/polozhenie_pervenstvo_pmr_2026_2.jpg", "./data/zolotaia_osen_2026.xlsx", "./data/veselyi_delfin_2026.xlsx", "./data/veselyi_delfin_leto_2026.xlsx", "./data/novogodnie_starty_2026.xlsx", "./data/coaches.json", "./data/athletes.json"];
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);
  await c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));
  await Promise.all(CDN.map(u=>fetch(u,{mode:'cors'}).then(r=>{if(!r.ok)throw 0;return c.put(u,r)}).catch(()=>{})));
  self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V)await caches.delete(k);
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(V),u=new URL(r.url);
    if(r.mode==='navigate'){                        // страница: сначала сеть, без сети — из кэша
      try{const n=await fetch(r.url,{cache:'no-cache'});if(n.ok&&/\/(index\.html)?$/.test(u.pathname))c.put('./index.html',n.clone());return n}      // только главная страница (тестовые страницы не затирают кэш)
      catch(_){return (await c.match('./index.html'))||Response.error()}
    }
    if(u.origin===location.origin&&u.pathname.includes('/data/')){   // данные: сначала сеть, без сети — из кэша
      try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}
      catch(_){return (await c.match(r))||Response.error()}
    }
    const hit=await c.match(r);if(hit)return hit;   // остальное: сначала кэш
    try{const n=await fetch(CDN.includes(r.url)?new Request(r.url,{mode:'cors'}):r);if(n.ok)c.put(r,n.clone());return n}
    catch(_){return Response.error()}
  })());
});
