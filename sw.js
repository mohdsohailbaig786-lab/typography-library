const key='typography-library-v3';
const shell=['./','./index.html','./catalog.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(Promise.all(['typography-library-v1','typography-library-v2'].map(k=>caches.delete(k))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin) return;
  const refresh=request.mode==='navigate'||url.pathname.endsWith('/catalog.js')||url.pathname.endsWith('/stats.json');
  event.respondWith(caches.open(key).then(async cache=>{
    const cached=()=>cache.match(request);
    if(!refresh){const hit=await cached();if(hit)return hit;}
    try{const response=await fetch(request,refresh?{cache:'no-cache'}:undefined);if(response.ok){await cache.put(request,response.clone());return response;}return (await cached())||response;}
    catch{return (await cached())||(request.mode==='navigate'&&await cache.match(new URL('./',self.registration.scope)))||Response.error();}
  }));
});
