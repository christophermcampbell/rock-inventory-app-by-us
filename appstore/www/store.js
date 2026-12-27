// Keeps the collection on this phone or computer, so every visitor gets their own and nobody shares one.
// It answers the same calls the original app made to Claude's shared storage: appUse('db'), appUse('assets'), appUse('downloads').
// Anything else, like asking Claude to name a rock, goes to Claude when the page is open inside Claude, and is null when it isn't.
window.appStore=(()=>{
const DB='rock-newcomer-'+(window.APP_ID||'base'); // each version keeps its own list
let idb=null,mem=null; // mem is used only when the browser won't keep anything
const urls=new Map(),subs=new Set(),cache=new Map(); // cache: "rocks/abc" -> data
const plain=x=>JSON.parse(JSON.stringify(x));
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const done=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error||new Error('storage'))});
// phones can drop the connection while the page is in the background, so writes reopen it and try once more
const watch=d=>{d.onversionchange=()=>d.close();d.onclose=()=>{}};
async function write(store,f){
  for(let go=0;;go++)try{const t=idb.transaction(store,'readwrite');f(t.objectStore(store));return await done(t)}
  catch(e){if(go||e?.name!=='InvalidStateError')throw e;const q=indexedDB.open(DB,1);idb=await wait(q);watch(idb)}
}
const ready=(async()=>{
  try{
    const q=indexedDB.open(DB,1);
    q.onupgradeneeded=()=>{q.result.createObjectStore('docs');q.result.createObjectStore('photos')};
    idb=await Promise.race([wait(q),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),6000))]);
    watch(idb);
    const t=idb.transaction(['docs','photos']),[dk,dv,pk,pv]=await Promise.all([wait(t.objectStore('docs').getAllKeys()),wait(t.objectStore('docs').getAll()),wait(t.objectStore('photos').getAllKeys()),wait(t.objectStore('photos').getAll())]);
    dk.forEach((k,i)=>cache.set(k,dv[i]));pk.forEach((k,i)=>urls.set(k,{blob:toBlob(pv[i])}));
  }catch{idb=null;mem=true}
})();
// photos are stored as bytes, because some iPhones lose stored Blobs
const toBlob=v=>v instanceof Blob?v:new Blob([v.data],{type:v.type});
const url=id=>{const p=urls.get(id);if(!p)return'';return p.url||=URL.createObjectURL(p.blob)};
const snap=(k,v)=>({id:k.split('/').pop(),exists:v!==undefined,data:()=>v===undefined?undefined:plain(v),metadata:{fromCache:false}});
const inCol=c=>[...cache.keys()].filter(k=>k.startsWith(c+'/')&&k.split('/').length===c.split('/').length+1).map(k=>snap(k,cache.get(k)));
const tell=k=>{const c=k.split('/').slice(0,-1).join('/');subs.forEach(s=>{if(s.p===c)s.f({docs:inCol(c),size:inCol(c).length,metadata:{fromCache:false}});else if(s.p===k)s.f(snap(k,cache.get(k)))})};
async function put(k,v){
  if(idb)await write('docs',o=>v===undefined?o.delete(k):o.put(v,k));
  v===undefined?cache.delete(k):cache.set(k,v);tell(k);chan?.postMessage({k,v});
}
// two tabs open at once stay in step
let chan=null;try{chan=new BroadcastChannel(DB);chan.onmessage=e=>{const{k,v,p,b}=e.data||{};if(p){b?urls.set(p,{blob:b}):urls.delete(p);return}if(!k)return;v===undefined?cache.delete(k):cache.set(k,v);tell(k)}}catch{}
const listen=(p,f)=>{const s={p,f};subs.add(s);Promise.resolve().then(()=>{if(subs.has(s))p.split('/').length%2?f({docs:inCol(p),size:inCol(p).length,metadata:{fromCache:false}}):f(snap(p,cache.get(p)))});return()=>subs.delete(s)};
const db={
  doc:p=>({id:p.split('/').pop(),get:async()=>snap(p,cache.get(p)),set:async d=>put(p,plain(d)),
    update:async d=>{if(!cache.has(p))throw Object.assign(new Error('Nothing saved there'),{code:'not_found'});await put(p,{...cache.get(p),...plain(d)})},
    delete:async()=>put(p,undefined),onSnapshot:f=>listen(p,f)}),
  collection:p=>({get:async()=>({docs:inCol(p),metadata:{fromCache:false}}),onSnapshot:f=>listen(p,f)})
};
const assets={
  async upload(blob){
    const id=(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,'');
    if(idb){const data=await blob.arrayBuffer();await write('photos',o=>o.put({data,type:blob.type||'image/jpeg'},id))}
    urls.set(id,{blob});chan?.postMessage({p:id,b:blob});navigator.storage?.persist?.().catch(()=>{});
    return{id,url:url(id),sizeBytes:blob.size,contentType:blob.type};
  },
  list:async()=>({assets:[...urls].map(([id,p])=>({id,sizeBytes:p.blob.size}))}),
  async delete(id){if(idb)await write('photos',o=>o.delete(id));const p=urls.get(id);if(p?.url)URL.revokeObjectURL(p.url);urls.delete(id);chan?.postMessage({p:id})}
};
const claude=n=>{const u=window.claude?.use;return u?Promise.race([u(n).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),20000))]):Promise.resolve(null)};
// inside Claude, saving a file goes through Claude. Anywhere else the browser does it
const drop=(data,filename)=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const downloads={save:async({filename,data})=>{
  const b=data instanceof Blob?data:new Blob([data]);
  if(navigator.standalone!==true)return drop(b,filename);
  // an iPhone Home Screen app can't download, so it opens the Share sheet, where Save to Files is
  const f=new File([b],filename,{type:/zip$/.test(filename)?'application/zip':/csv$/.test(filename)?'text/csv':b.type});
  if(!navigator.canShare?.({files:[f]}))return drop(b,filename);
  const share=()=>navigator.share({files:[f]}).catch(e=>{throw e?.name==='AbortError'?Object.assign(new Error('declined'),{code:'declined'}):e});
  try{return await share()}catch(e){if(e.name!=='NotAllowedError')throw e}
  // making a big file can outlast the tap that asked for it, so this asks for one more
  await new Promise((ok,no)=>{
    const d=document.createElement('dialog');d.style.cssText='border:0;border-radius:18px;padding:20px;max-width:340px;font:17px/1.4 system-ui';
    d.innerHTML='<p style="margin:0 0 14px">Your file is ready. On the next screen, tap Save to Files.</p><button type="button" style="min-height:48px;width:100%;font:inherit;font-weight:700">Save it</button>';
    const end=(g,e)=>{d.remove();g(e)};d.addEventListener('cancel',()=>end(no,Object.assign(new Error('declined'),{code:'declined'})));
    d.querySelector('button').addEventListener('click',()=>share().then(()=>end(ok),e=>end(no,e)));
    document.body.append(d);d.showModal()})}};
return{
  ready,url,
  blob:id=>urls.get(id)?.blob||null,
  temporary:()=>!!mem, // true when this browser won't keep anything after it closes
  inClaude:()=>!!window.claude?.use,
  async use(n){
    if(n==='db'){await ready;return db}
    if(n==='assets'){await ready;return assets}
    if(n==='downloads')return window.claude?.use?claude(n):downloads;
    return claude(n);
  }
};
})();
window.pic=id=>window.appStore.url(id);
