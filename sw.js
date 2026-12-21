const prefix='island-canteen:'+self.registration.scope+':'
const version=prefix+'7ca76bfda9695a5c'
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
  // A new service worker installs a complete version before replacing this one.
  let cached
  try{cached=await (await caches.open(version)).match(key)}catch{}
  if(cached&&cached.ok&&cached.status!==204)return cached
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),9000)
  try{
   const response=await fetch(event.request,{signal:controller.signal,cache:'no-cache'})
   if(!response.ok||response.status===204)throw Error()
   const copy=response.clone()
   try{await (await caches.open(version)).put(key,copy)}catch{}
   return response
  }catch{
   if(event.request.mode!=='navigate')return Response.error()
   return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0d1931;color:#ffe8b4;text-align:center;padding:22vh 6vw"><h2>小岛食堂</h2><p>本机缺少离线资源，请联网后再试。</p><a style="color:white" href="">重新加载</a>　<a style="color:white" href="./index.html#install">返回首页</a>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})
  }finally{clearTimeout(timeout)}
 })())
})
