// The collection. Every change is kept on this phone first, then sent to the server, so a bad signal never loses anything.
//   store.list(kind)  store.get(kind,id)  store.save(kind,id,{only what changed})  store.photo(blob,small)  store.src(photoId,small)
// Only changed fields are sent, so two phones can work on the same rock without wiping each other's changes.
window.store=(()=>{
const NAME='field-and-bench';let idb=null,mem=false,busy=false,again=0,since=0;
const items=new Map(),out=[],urls=new Map(); // items: "rock/abc" -> data. out: changes still to send, oldest first. urls: photos not sent yet
const st={waiting:0,offline:false,door:false,stuck:0,used:0,limit:0,first:15,closer:230,loaded:false,temporary:false};
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open(NAME,1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('items');d.createObjectStore('out',{autoIncrement:true});d.createObjectStore('kv')};r.onsuccess=()=>{idb=r.result;idb.onclose=()=>{idb=null};idb.onversionchange=()=>{idb.close();idb=null};ok(idb)};r.onerror=()=>no(r.error)});
// phones can drop the connection while the app is in the background, so it's opened again when that happens
async function tx(name,mode,f){if(mem)return;for(let i=0;;i++)try{if(!idb)await open();const t=idb.transaction(name,mode),done=new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error||new Error('storage'))}),r=await f(t.objectStore(name));if(mode==='readwrite')await done;return r}catch(e){idb=null;if(i)throw e}}
const tell=()=>{st.waiting=out.filter(o=>!o.bad).length;st.stuck=out.filter(o=>o.bad).length;document.dispatchEvent(new CustomEvent('store'))};
const merge=(d,set)=>{const x={...d};for(const[k,v]of Object.entries(set))if(v===null)delete x[k];else x[k]=v;return x};
const key=(k,id)=>k+'/'+id,put=(k,id,d)=>{items.set(key(k,id),d);return tx('items','readwrite',s=>void s.put(d,key(k,id)))};
const newId=()=>Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(6))].map(b=>(b%36).toString(36)).join('');
async function queue(o){o.n=mem?Math.random():await tx('out','readwrite',s=>wait(s.add(o)));out.push(o);tell();flush()}
async function save(kind,id,set){const was=items.get(key(kind,id))||{};await put(kind,id,merge(was,set));await queue({kind,id,set});return Object.fromEntries(Object.keys(set).map(k=>[k,was[k]??null]))} // gives back what undoes it
async function photo(full,small){const id=newId();urls.set(id,URL.createObjectURL(full));const buf=await Promise.all([full.arrayBuffer(),small.arrayBuffer()]);await queue({photo:id,full:buf[0],small:buf[1]});return id} // bytes, because some iPhones lose blobs
const src=(id,small)=>urls.get(id)||`/photo/${id}${small?'?s':''}`;
async function send(o){
  let r;if(o.photo){const f=new FormData();f.append('full',new Blob([o.full],{type:'image/jpeg'}),'f.jpg');f.append('small',new Blob([o.small],{type:'image/jpeg'}),'s.jpg');r=await fetch('/photo/'+o.photo,{method:'PUT',body:f,signal:AbortSignal.timeout(90000)})}
  else r=await fetch('/api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:o.kind,id:o.id,set:o.set}),signal:AbortSignal.timeout(20000)});
  if(r.status===401){st.door=true;throw new Error('door')}st.door=false;
  if(r.status===400||r.status===413)return false;if(!r.ok)throw new Error('server');return true;
}
async function flush(){
  if(busy)return;busy=true;clearTimeout(again);let slow=false;
  try{for(let o;o=out.find(x=>!x.bad);){
    if(await send(o)){await tx('out','readwrite',s=>void s.delete(o.n));out.splice(out.indexOf(o),1)}
    else{o.bad=true;await tx('out','readwrite',s=>void s.put(o,o.n))} // the server won't take this one. It stays on the phone, and the rest carry on
    st.offline=false;tell();
  }}catch(e){st.offline=e.message!=='door';slow=true;tell()}
  busy=false;if(slow&&!st.door)again=setTimeout(flush,8000);
}
async function pull(){
  let j;try{const r=await fetch('/api/all?since='+Math.max(0,since-10000),{signal:AbortSignal.timeout(20000)});if(r.status===401){st.door=true;tell();return}if(!r.ok)throw 0;j=await r.json();st.door=false}catch{st.offline=true;tell();return}
  st.offline=false;Object.assign(st,{used:j.used,limit:j.limit,first:j.first,closer:j.closer});let changed=!st.loaded;st.loaded=true;
  for(const x of j.items){let d=x.data;for(const o of out)if(o.kind===x.kind&&o.id===x.id)d=merge(d,o.set);const k=key(x.kind,x.id);if(JSON.stringify(items.get(k))!==JSON.stringify(d)){await put(x.kind,x.id,d);changed=true}}
  since=j.now;await tx('kv','readwrite',s=>void s.put(since,'since'));if(changed)document.dispatchEvent(new CustomEvent('store-new'));tell();
}
async function start(){
  try{await open();for(const[s,into]of[['items',(k,v)=>items.set(k,v)],['out',(k,v)=>out.push({...v,n:k})]]){const[ks,vs]=await tx(s,'readonly',o=>Promise.all([wait(o.getAllKeys()),wait(o.getAll())]));ks.forEach((k,i)=>into(k,vs[i]))}since=await tx('kv','readonly',s=>wait(s.get('since')))||0}catch{mem=true;st.temporary=true}
  for(const o of out)if(o.photo)urls.set(o.photo,URL.createObjectURL(new Blob([o.full],{type:'image/jpeg'})));
  navigator.storage?.persist?.().catch(()=>{});tell();pull().then(flush);
  addEventListener('online',()=>{flush();pull()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){flush();pull()}});setInterval(()=>{if(!document.hidden)pull()},30000);
}
return{start,save,photo,src,newId,state:st,flush,pull,
  get:(k,id)=>items.get(key(k,id)),list:k=>[...items].filter(([x,d])=>x.startsWith(k+'/')).map(([x,d])=>({...d,id:x.slice(k.length+1)})),
  kv:{get:k=>tx('kv','readonly',s=>wait(s.get(k))).catch(()=>null),set:(k,v)=>tx('kv','readwrite',s=>void s.put(v,k)).catch(()=>{})}};
})();
