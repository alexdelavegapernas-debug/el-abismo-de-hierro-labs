const name='lab-a860c4d51309fb298886';
const digest=async r=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
self.oninstall=e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  const manifest=await fetch('./files.json',{cache:'no-store'});
  if(!manifest.ok||await digest(manifest.clone())!=='ccd92cc1c187c6fe5168bae09e5c51cfdcaa96e433c4b1e2baee090706c3a681')throw Error('Inventario inválido');
  for(const [path,hash] of Object.entries(await manifest.clone().json())){
    const r=await fetch('./'+path,{cache:'no-store'});
    if(!r.ok||r.redirected||await digest(r.clone())!==hash)throw Error(path);
    await cache.put('./'+path,r);
  }
  await cache.put('./files.json',manifest);
})());
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return e.respondWith(Response.error());
  e.respondWith((async()=>{
    const cache=await caches.open(name);
    return await cache.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})||Response.error();
  })());
};
