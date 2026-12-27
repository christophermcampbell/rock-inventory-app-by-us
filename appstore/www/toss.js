// Keep It or Toss It: one photo out in the field, a likely name, and whether it's worth carrying home.
// Nothing is saved unless they choose to. Each photo uses one photo check. Where they're digging is never sent.
window.toss=(()=>{
const SAY={keep:'Keep it',toss:'Toss it',check:'Hang on to it'};
let A,$,el,now=null; // now: {blob,url,busy,res,why}
const norm=s=>String(s||'').trim().toLowerCase(),str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
// Claude's answer, made safe. A toss has to be confident, with no real chance that it's something good, and never for a fossil
function clean(o,ids){
  o=o&&typeof o==='object'?o:{};const v=ids(o),good=new Set((Array.isArray(o.guesses)?o.guesses:[]).filter(g=>g&&g.keeper!==false).map(g=>norm(str(g.name,120))));
  let k=Object.hasOwn(SAY,o.verdict)?o.verdict:'check',held=false;
  if(!v.guesses.length)k='check';
  else if(k==='toss'&&(v.guesses[0].sure<60||v.guesses.some(g=>g.sure>=10&&(good.has(norm(g.name))||g.type==='Fossil')))){k='check';held=true}
  return{v,k,held,reason:str(o.reason,400),look:str(o.look,300),care:str(o.care,300)};
}
async function take(e){
  const f=e.target.files[0];e.target.value='';if(!f||now?.busy)return;$('tossMsg').textContent='';let blob;
  try{blob=await A.shrink(f,1600,.85)}catch{$('tossMsg').textContent='That photo could not be read. Try a JPEG or PNG.';return}
  drop();now={blob,url:URL.createObjectURL(blob)};ask();
}
function drop(){if(now)URL.revokeObjectURL(now.url);now=null}
async function ask(){
  const me=now;if(!me||me.busy)return;me.busy=true;me.why='';draw();
  try{me.res=clean(await naming.ask({toss:true,images:[await A.shrink(me.blob,1280,.85)]}),A.cleanIds)}
  catch(e){me.why=naming.why(e,'No answer this time. Your photo is still here, so try again.')}
  me.busy=false;if(now===me){draw();$('tossOut').scrollIntoView({block:'nearest'})}
}
const btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const next=()=>{drop();$('tossMsg').textContent='';draw();$('toss').scrollIntoView({block:'start'})};
const later=async e=>{ // saved with no name, so it waits under Finish later
  const me=now,b=e.target;b.disabled=true;
  try{await A.addFirst({files:[me.blob],where:A.whereNow()});if(now===me)next();$('tossMsg').textContent='Saved. It’s waiting under Finish later.'}catch{b.disabled=false;A.toast('That didn’t save. Try again.',5000)}
};
function draw(){
  const box=$('tossOut'),c=now,acts=el('div','acts');box.innerHTML='';box.classList.toggle('hidden',!c);$('tossSnap').inert=!!c?.busy;if(!c)return;
  const im=el('img','kpic');im.src=c.url;im.alt='Your find';box.append(im);
  if(c.busy){box.append(el('p','msg','Claude is looking at it…'));return}
  if(!c.res){
    box.append(el('p','msg',c.why));if(naming.said()!=='no')acts.append(btn('Try again','pri',ask));
    acts.append(btn('Answer questions instead',naming.said()==='no'?'pri':'',A.detective),btn('Save it for later','',later),btn('Next rock','',next));box.append(acts);return;
  }
  const{v,k,held,reason,look,care}=c.res,d=el('div','kv '+k);
  d.append(el('b',null,SAY[k]),el('span',null,held?'It looks ordinary, but the photo can’t rule out something better. Check it before you toss it.':reason||(k==='check'?'The photo can’t settle this one.':'')));box.append(d);
  // the app's own warnings come first, for anything it could really be
  const warn=[...new Set([...v.guesses.filter(g=>g.sure>=10).map(g=>safe.of(g)).filter(h=>h?.danger).map(h=>h.say),care].filter(Boolean))];
  if(warn.length){const w=el('div','warnbox red');w.append(el('b',null,'Careful'));for(const t of warn)w.append(el('p',null,t));box.append(w)}
  if(v.guesses.length){box.append(el('p','bh','Probably'));v.guesses.forEach((g,i)=>{const p=el('p','msg');p.append(el(i?'span':'b',null,`${g.name}, ${g.sure}% sure`));if(!i&&g.why)p.append('. '+g.why);box.append(p)})}
  if(look)box.append(el('p','bh','Quick check'),el('p','msg',look));
  box.append(el('p','msg','This is a best guess from one photo. If you like it, keep it.'));
  if(v.guesses.length){const p=el('p','msg');p.append(el('b',null,'Planning to keep it? Add it now.'),' The photo and guesses are saved with it. If you come back for a name later, that uses another photo check.');box.append(p)}
  acts.append(v.guesses.length?btn('Add it to my finds',k==='toss'?'':'pri',()=>A.addFind(c.blob,v)):btn('Save it for later','',later),btn('Next rock','',next));box.append(acts);
}
const done=()=>{drop();$('tossMsg').textContent='Added to My finds. Ready for the next one.';draw()}; // it's saved, so the same photo can't be added twice
return{clean,done,init(api){A=api;({$,el}=A);for(const i of['tossShot','tossPick'])$(i).addEventListener('change',take)}};
})();
