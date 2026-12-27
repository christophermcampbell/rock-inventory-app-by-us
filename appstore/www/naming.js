// Names a rock from its photos, by way of our own small server (../server). With no server address here, the app uses its question helper instead.
// Nothing is sent until the person says yes. Only the photos, home test results, and on a second look the rock's name and earlier guesses are sent.
// Where a rock was found, notes and everything else stay on the phone. Photos are redrawn smaller first, which also drops the location phones hide in them.
window.naming=(()=>{
const SERVER=window.NAMING_SERVER||'',YES='naming-ok',ID='naming-phone';
const get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let said=get(YES),open=null,left=null,asked=null; // left: {left, per}, once the server has said
const err=code=>Object.assign(new Error(code),{code});
const phone=()=>{let x=get(ID);if(!/^[a-f0-9]{32}$/.test(x)){x=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');put(ID,x)}return x}; // random, only for counting checks
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(blob)});
function permit(){return open||=new Promise(ok=>{
  const d=document.createElement('dialog');d.id='askSend';d.setAttribute('aria-labelledby','askSendT');
  d.style.cssText='border:0;border-radius:18px;padding:22px;max-width:360px;background:var(--card);color:var(--ink);font:17px/1.45 Barlow,system-ui,sans-serif';
  d.innerHTML='<h2 id="askSendT" style="margin:0 0 10px;font-size:22px">Send photos to get a name?</h2><p style="margin:0 0 10px">To name a rock, or say if it’s worth keeping, this app sends your rock photos to our server, which passes them to Claude, an AI made by a company called Anthropic.</p><p style="margin:0 0 10px">If you’ve done home tests, those results go too. If you ask for an updated guess, so do the rock’s name and the earlier guesses.</p><p style="margin:0 0 16px">Where you found it and your notes are never sent. You can change this any time in Kit.</p><div style="display:grid;gap:10px"><button type="button" class="pri" data-a="yes">Yes, send my photos</button><button type="button" data-a="no">No, keep them on my phone</button></div>';
  const end=a=>{said=a;put(YES,a);d.remove();open=null;ok(a);check();document.dispatchEvent(new CustomEvent('naming-said'))};
  d.addEventListener('cancel',e=>{e.preventDefault();end('no')});d.addEventListener('click',e=>{const a=e.target.dataset?.a;if(a)end(a)});
  document.body.append(d);d.showModal();
})}
const post=(path,body,ms)=>fetch(SERVER+path,{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(ms)});
const heard=j=>{if(j?.left>=0&&j.per>=0){left={left:j.left,per:j.per};document.dispatchEvent(new CustomEvent('naming-left'))}};
// looks up how many are left. Only after they've said yes, so nothing at all is sent before that
function check(){if(SERVER&&said==='yes')asked||=post('/left',JSON.stringify({device:phone()}),15000).then(r=>r.json()).then(heard).catch(()=>{}).finally(()=>{asked=null})}
const leftSay=()=>said!=='yes'||!left?'':left.left?`${left.left} of ${left.per} photo checks left this month.`:'No photo checks left this month. The question helper always works.';
async function ask({images=[],...q}){
  if(!SERVER)throw err('off');
  if(said!=='yes'&&await permit()!=='yes')throw err('not_granted');
  const body=JSON.stringify({...q,device:phone(),photos:await Promise.all(images.map(b64))});let r,j;
  try{r=await post('/name',body,90000);j=await r.json()}catch(e){throw err(e?.name==='TimeoutError'?'slow':'offline')}
  if(r.ok)heard(j);else check();
  if(!r.ok||!j?.answer)throw err(j?.code||'failed');
  return j.answer;
}
const WHY={not_granted:'Your photos stayed on your phone. The question helper can still suggest a name.',offline:'This needs a signal, and there isn’t one right now. Try again later, or use the question helper.',slow:'That took too long. Try again in a minute.',rate_limited:'Claude is busy right now. Wait a minute and try again.',limit_phone:'You’ve used this month’s photo checks. They start over next month. The question helper always works.',limit_all:'Photo naming is all used up for this month. It starts over next month. The question helper always works.'};
for(const n of['naming-left','naming-said'])document.addEventListener(n,()=>document.querySelectorAll('[data-left]').forEach(e=>{e.textContent=leftSay()}));
check();
return{on:!!SERVER,ask,permit,check,leftSay,said:()=>said,why:(e,other)=>WHY[e?.code]||other};
})();
