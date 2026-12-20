const prefix='island-canteen:'+self.registration.scope+':'
const version=prefix+'a71b8a9105992779'
const files=['index.html','game.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']
const absolute=name=>new URL(name,self.registration.scope).href
const known=new Set(files.map(absolute))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(f=>new Request(absolute(f),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const u=new URL(event.request.url);u.hash='';u.search=''
 const key=u.href===self.registration.scope?absolute('index.html'):u.href
 if(!known.has(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  if(event.request.mode==='navigate'){
   try{
    const response=await fetch(event.request,{cache:'no-cache'})
    if(response.ok){await cache.put(key,response.clone()).catch(()=>{});return response}
    return await cache.match(key)||response
   }catch{return await cache.match(key)||Response.error()}
  }
  return await cache.match(key)||fetch(event.request)
 })())
})
