const prefix='horizon-'+self.registration.scope+'-'
const cacheName=prefix+'eb5392066f11d0e3'
const urls=["index.html", "horizon.html", "manifest.webmanifest", "boot.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "apercu.webp"].map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(url.origin==='https://www.gstatic.com'&&/^\/firebasejs\/11\.10\.0\/firebase-(app|auth|database)\.js$/.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   const saved=await cache.match(req)
   if(saved)return saved
   const response=await fetch(req)
   if(response.ok)await cache.put(req,response.clone())
   return response
  })())
  return
 }
 url.search=''
 if(url.href===self.registration.scope)url.pathname+='index.html'
 if(!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const cached=await cache.match(url.href)
  if(cached)return cached
  return fetch(req)
 })())
})
