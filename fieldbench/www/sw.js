// Lets the app open with no signal. Saved photos are kept too, once they've been seen.
const APP='app-1',PHOTOS='photos-1',FILES=['/','/app.css','/data.js','/care.js','/app.js','/art.js','/toollist.js','/hazards.js','/safe.js','/ready.js','/detective.js','/guides.json','/app.webmanifest','/icon-180.png'];
// only keep real app files. The passcode page has no x-app mark, so it's never saved in the app's place
const good=r=>r.ok&&(r.headers.get('x-app')||/icon|manifest/.test(r.url));
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(good(r))await c.put(f,r)}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==APP&&x!==PHOTOS).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const late=ms=>new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname==='/enter')return;
  if(u.pathname.startsWith('/photo/')){e.respondWith(caches.open(PHOTOS).then(async c=>{const k=await c.match(e.request);if(k)return k;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone()).catch(()=>{});return r}));return}
  e.respondWith(caches.open(APP).then(async c=>{const key=e.request.mode==='navigate'?'/':u.pathname;const net=fetch(e.request).then(r=>{if(good(r))c.put(key,r.clone()).catch(()=>{});return r});
    const have=await c.match(key);if(!have)return net;net.catch(()=>{});try{return await Promise.race([net,late(4000)])}catch{return have}}));
});
