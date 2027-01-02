const V='vx-v81';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  // réseau d'abord ; si le réseau est absent, en erreur ou trop lent (3 s), la copie gardée s'ouvre tout de suite
  const net=fetch(r).then(async res=>{if(res.status===200){const c=res.clone();const x=await caches.open(V);await x.put(r,c);}return res;});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(r)||(r.mode==='navigate'&&/\/(index\.html)?$/.test(new URL(r.url).pathname)?await caches.match('./index.html'):undefined);
    if(!old) return net;
    const late=new Promise(ok=>setTimeout(()=>ok(old),3000));
    return Promise.race([net.then(res=>res.ok?res:old).catch(()=>old),late]);
  })());
});
