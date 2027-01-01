const prefix='horizon-'+self.registration.scope+'-'
const onlinePrefix=prefix+'online-'
const cacheName=onlinePrefix+'6fd358a1e59d62a5'
const urls=["index.html", "horizon.html", "manifest.webmanifest", "boot.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "apercu.webp"].map(path=>new URL(path,self.registration.scope).href)
const documents=new Set(['index.html','horizon.html'].map(path=>new URL(path,self.registration.scope).href))
const sdkCache='horizon-firebase-11.10.0'

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
 })())
})

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys()
  const previous=names.filter(name=>name.startsWith(prefix)&&name!==cacheName)
  const replacesLegacyCache=previous.some(name=>!name.startsWith(onlinePrefix))
  const windows=replacesLegacyCache?await self.clients.matchAll({type:'window',includeUncontrolled:true}):[]
  await Promise.all(previous.map(name=>caches.delete(name)))
  await self.clients.claim()
  for(const client of windows){
   const url=new URL(client.url)
   url.search='';url.hash=''
   if(url.href===self.registration.scope||documents.has(url.href)){
    // La navigation attend que l’activation soit terminée.
    client.navigate(client.url).catch(()=>{})
   }
  }
 })())
})

async function freshDocument(req,cache,url){
 const cached=await cache.match(url)
 if(!cached)return fetch(req)
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),900)
 try{
  const fresh=await fetch(req,{cache:'reload',signal:controller.signal})
  if(fresh.ok){
   // Le tableau est autonome. La dernière page chargée peut servir hors ligne.
   await cache.put(url,fresh.clone()).catch(()=>{})
   if(!controller.signal.aborted)return fresh
  }
 }catch{}finally{clearTimeout(timeout)}
 return cached
}

self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(url.origin==='https://www.gstatic.com'&&/^\/firebasejs\/11\.10\.0\/firebase-(app|auth|database)\.js$/.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(sdkCache)
   const saved=await cache.match(req)
   if(saved)return saved
   const response=await fetch(req)
   if(response.ok)await cache.put(req,response.clone()).catch(()=>{})
   return response
  })())
  return
 }
 url.search=''
 if(url.href===self.registration.scope)url.pathname+='index.html'
 if(!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  if(req.mode==='navigate'&&documents.has(url.href))return freshDocument(req,cache,url.href)
  return await cache.match(url.href)||fetch(req)
 })())
})

