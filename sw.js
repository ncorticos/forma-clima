// Rede primeiro; a cópia guardada só serve quando a rede ou o serviço falham.
const CACHE='forma-clima-1',DADOS=/(^|\.)open-meteo\.com$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),api=DADOS.test(url.hostname);
 if(req.method!=='GET'||req.headers.has('range')||!(api||url.origin===self.location.origin))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  let res,erro;
  try{res=await fetch(req);}catch(e){erro=e;}
  if(res?.status===200){
   const copia=res.clone();
   event.waitUntil((async()=>{
    // uma só versão guardada de cada ficheiro próprio
    if(!api)for(const k of await cache.keys())if(new URL(k.url).pathname===url.pathname&&k.url!==req.url)await cache.delete(k);
    await cache.put(req,copia);
   })().catch(()=>{}));
   return res;
  }
  if(!res||res.status>=500||res.status===429){
   const guardada=await cache.match(req)||(req.mode==='navigate'?await cache.match(req,{ignoreSearch:true}):undefined);
   if(guardada){
    if(api){const c=await self.clients.get(event.clientId);c?.postMessage({tipo:'dados-guardados',data:guardada.headers.get('date')});}
    return guardada;
   }
  }
  if(res)return res;
  throw erro;
 })());
});
