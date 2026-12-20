const name='lab-5b69159b1438f3000555';
const digest=async r=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
self.oninstall=e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  const manifest=await fetch('./files.json',{cache:'no-store'});
  if(!manifest.ok||await digest(manifest.clone())!=='ecb76b92912ca316e665b237c57a150a0edd58a3baf8d3e79c40fc50c62ac7db')throw Error('Inventario inválido');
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
