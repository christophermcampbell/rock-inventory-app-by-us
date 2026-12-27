// Keeps a copy of the app's files so it opens with no signal. It always tries the web first, so updates still arrive.
// Saved rocks and photos aren't touched here. They live in the browser's own storage (store.js).
const NAME='rock-'+'workbench';
const FILES=["./", "manifest.webmanifest", "icon-192.png", "icon-180.png", "app.js", "art.js", "bench.js", "bitguide.js", "care.js", "demo.js", "detective.js", "hazards.js", "path.js", "safety.js", "store.js", "toolbox.js", "welcome.js"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||!font&&!e.request.url.startsWith(self.registration.scope))return;
  const work=(async()=>{
    const c=await caches.open(NAME),key=font?e.request:u.origin+u.pathname,old=await c.match(key);
    if(font&&old)return old;
    const net=(font?fetch(e.request):fetch(e.request.url,{cache:'no-cache'})).then(async r=>{
      if(r.redirected&&!font)return Response.redirect(r.url); // the site moved, so go there rather than keeping a copy
      if(r.ok||r.type==='opaque')await c.put(key,r.clone());return r});
    if(!old)return net;
    net.catch(()=>{});
    // weak signal at a dig site shouldn't mean a blank page
    return Promise.race([net.then(r=>r.ok||r.status===302?r:old).catch(()=>old),new Promise(ok=>setTimeout(ok,2500,old))]);
  })();
  e.respondWith(work);
});
