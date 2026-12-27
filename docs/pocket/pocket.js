// Pocket: the welcome, the short questions after a photo, the front page that grows, and the "everything" page.
// The app itself lives in index.html and hands over what's needed as window.app.
{
const $=id=>document.getElementById(id),A=window.app,{el,go,today}=A,art=window.pocketArt;
const KEY='pocket-'+APP_ID;
// step: hello, ask, tools, tour, done. seen: news already read. where: the last place used, and on which day.
// draft: something typed but not saved yet, so closing the page can't lose it. many: a new rock with several photos, still to be asked about
const st={step:'hello',off:false,rock:'',seen:[],all:false,fast:false,place:'',placeDay:'',where:'',whereDay:'',draft:null,many:''};
let fresh1=true; // true until this device has been here before
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'){fresh1=false;for(const k in st)if(typeof s[k]===typeof st[k]&&Array.isArray(s[k])===Array.isArray(st[k]))st[k]=s[k]}}catch{}
const keep=o=>{Object.assign(st,o);try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const GADGET=innerWidth>=800?'computer':'phone';
const btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const html=(tag,cls,h)=>{const e=el(tag,cls);e.innerHTML=h;return e}; // only ever given drawings from pocket-art.js
const real=()=>A.rocks.filter(r=>!r.demo),samples=()=>A.rocks.filter(r=>r.demo),get=id=>A.rocks.find(r=>r.id===id);
const nameOf=r=>!r||!r.name||r.name==='Not sure'?'Mystery rock':r.name;
const newest=l=>[...l].sort((a,b)=>(+b.created||0)-(+a.created||0))[0];
// a button that opens the camera or the photo picker
function photoBtn(cls,text,cam,on,ic){const l=el('label',cls);if(ic)l.append(...html('i','',art.icon(ic)).childNodes);l.append(el('b',null,text));const i=el('input');i.type='file';i.accept='image/*';if(cam)i.setAttribute('capture','environment');else i.multiple=true;i.addEventListener('change',()=>{const f=[...i.files];i.value='';if(f.length)on(f)});l.append(i);return l}

const tape=p=>p&&p.length<=22?p:'keep this one'; // longer names don't fit on the ribbon
// ---------- the sign with a QR code: #at-copper-creek becomes "Copper Creek" ----------
const CAPS=new Set('nc sc ga tn va wv ky al fl tx nm az ca ut ny pa usa uk llc rv'.split(' ')),SMALL=new Set('a and at by for in of on the'.split(' '));
function placeFrom(h){
  const m=/^#at-([A-Za-z0-9-]{1,120})$/.exec(h||'');if(!m)return'';
  const l=m[1].toLowerCase().split('-').filter(Boolean).map((w,i)=>CAPS.has(w)?w.toUpperCase():i&&SMALL.has(w)?w:w[0].toUpperCase()+w.slice(1));let t='';
  for(const w of l){if(t&&(t+' '+w).length>48)break;t+=(t?' ':'')+w}
  return t.slice(0,48).replace(/( (a|and|at|by|for|in|of|on|the))+$/,''); // long names stop at a whole word
}
function arrive(){
  const p=placeFrom(location.hash);if(!p)return false;
  keep({place:p,placeDay:today(),where:p,whereDay:today()});syncWhere();
  try{history.replaceState(null,'','#home')}catch{}return true;
}
const hereToday=()=>st.placeDay===today()?st.place:''; // tomorrow it stops saying they're there. The place stays in the list
const knownWhere=()=>st.whereDay===today()?st.where:''; // what they said today, so it isn't asked again
const usualWhere=()=>knownWhere()||A.P.where||'';
const said=v=>PLACES1.includes(v)?v[0].toLowerCase()+v.slice(1):v; // "from a creek"
function setWhere(v){keep({where:v,whereDay:v?today():'',...(v!==st.place?{placeDay:''}:{})});syncWhere()}
function syncWhere(){A.place=st.place;A.drawPlaces();if(!$('bTray').children.length)$('bWhere').value=usualWhere()}
// "these come from here", with a way to say you've left
function hereBar(text,at){
  const d=el('div','here'),t=el('span');d.append(...html('i','',art.icon('pin')).childNodes);t.append(text+' ',el('b',null,at));d.append(t,btn('Change','plain',changeWhere));return d;
}
function changeWhere(){
  Q=null;const s=screen('Where are your rocks from now?',{rock:false,tip:'New rocks get this place. The ones you’ve saved stay as they are.'}),now=knownWhere(),set=v=>{setWhere(v);shutPk();if(A.page()==='home')drawHome1();drawFrom();if(!v)A.toast('New rocks won’t get a place until you pick one.',3500)};
  const l=[...new Set([st.place,...real().map(r=>r.where)].filter(x=>x&&x!==now))].slice(0,4);if(l.length)s.body.append(list(l.map(x=>[x,x]),set));
  s.body.append(list(PLACES1.map(x=>[x,x]),set,'chips1'));
  const i=field('input','','Type the place',()=>go2());i.placeholder='Or type the place';i.maxLength=200;const go2=()=>{const v=i.value.trim();v?set(v):s.say('Type a place first.')},row=el('div','inrow');row.append(i,btn('Save','ink',go2));s.body.append(row);
  s.foot.append(btn('Leave it','btn2',shutPk),btn('No place','btn2',()=>set('')));
}
function drawFrom(){const b=$('fromBar'),w=knownWhere();b.innerHTML='';if(w)b.append(hereBar('New ones come from',said(w)))}

// ---------- short questions, one to a screen. Every answer is saved as it is tapped ----------
const COMMON=['Amethyst','Rose quartz','Clear quartz','Citrine','Tiger’s eye','Agate','Jasper','Garnet','Sodalite','Fluorite','Pyrite','Shark tooth'];
const FOSSIL=/fossil|ammonite|trilobite|tooth|teeth|shell|crinoid|coral|petrified|\bbone|brachiopod|orthoceras|\bamber\b|vertebra|imprint/i,STONE=/granite|basalt|lava|pumice|obsidian|sandstone|limestone|shale|slate|gneiss|schist|marble|quartzite|jasper|flint|chert|unakite|rhyolite|conglomerate/i,MINERAL=/quartz|amethyst|citrine|tiger|agate|garnet|sodalite|fluorite|pyrite|calcite|ruby|sapphire|emerald|beryl|aquamarine|topaz|tourmaline|feldspar|moonstone|labradorite|malachite|azurite|turquoise|selenite|gypsum|hematite|magnetite|galena|mica|opal|carnelian|chalcedony|aventurine|peridot|celestite|barite|halite|copper|gold|silver|onyx|jade|lapis|kyanite|crystal/i;
const typeOf=x=>{const n=A.tidy(x);return FOSSIL.test(n)?'Fossil':STONE.test(n)?'Rock':MINERAL.test(n)?'Mineral / crystal':''};
const SIZES=[[.5,'Pea',12],[.75,'Marble',20],[1,'Quarter',28],[1.5,'Walnut',40],[2,'Egg',54],[3,'Bigger',74]];
const MORE=['count','psize','color','date','stored','stage','type','pwt','notes'];
const PLACES1=['A gem mine','A creek','A beach','A trail','My yard','A rock shop'];
const LABEL={name:'Named',where:'Changed where you found',count:'Changed the count of',psize:'Changed the size of',color:'Changed the color of',date:'Changed the date of',stored:'Changed where you keep',stage:'Changed the stage of',type:'Changed the type of',pwt:'Changed the weight of',notes:'Changed the notes on'};
let Q=null; // {id,keys,at,fresh,welcome,back}
const pk=$('pk');
let cameFrom=null;
function openPk(){if(pk.classList.contains('hidden')){cameFrom=document.activeElement;pk.classList.remove('hidden');document.body.style.overflow='hidden'}}
function shutPk(){pk.classList.add('hidden');pk.innerHTML='';document.body.style.overflow='';Q=null;if(cameFrom?.isConnected)cameFrom.focus?.()}
pk.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.stopPropagation();guard(leave)}
  if(e.key!=='Tab')return;const l=[...pk.querySelectorAll('button,input,select,textarea,a[href],summary')].filter(x=>!x.disabled&&x.getClientRects().length);if(!l.length)return;
  if(e.shiftKey&&(document.activeElement===l[0]||document.activeElement===pk.querySelector('h2'))){e.preventDefault();l[l.length-1].focus()}else if(!e.shiftKey&&document.activeElement===l[l.length-1]){e.preventDefault();l[0].focus()}
});
// one screen: a small bar on top, the question, then buttons held at the bottom where a thumb reaches
function screen(title,{tip='',rock=true,step=''}={}){
  openPk();pk.innerHTML='';typed=null;const r=Q?.id&&get(Q.id),top=el('div','pktop'),body=el('div','pkbody'),foot=el('div','pkfoot');
  const who=el('div','who');if(rock&&r){const ph=(r.photos||[])[0];if(ph){const i=el('img');i.src=pic(ph);i.alt='Your photo';who.append(i)}else who.append(html('span','',art.rock(r.type)));who.append(el('span',null,step||'Saved'))}
  const x=btn(Q?.welcome&&Q.id?'Later':'Close','plain',()=>guard(leave));top.append(who,x);
  const h=el('h2',null,title);h.id='pkQ';h.tabIndex=-1;body.append(h);if(tip)body.append(el('p','tip',tip));
  const m=el('p','pksay');m.setAttribute('role','status');
  const inner=el('div','pkin');inner.append(top,body,m,foot);pk.append(inner);pk.scrollTop=0;h.focus({preventScroll:true});
  return{body,foot,say:t=>{m.textContent=t}};
}
// something typed and not saved? Ask, and keep it if they say so
let typed=null,closing=false;
function guard(f){
  if(Q?.lose){const q=Q;A.askLeave(true,()=>{q.lose=false;f()});return}
  const t=typed;if(!t?.dirty()){f();return}
  A.askLeave(true,()=>{keep({draft:null});typed=null;f()},()=>{closing=f===leave;t.save()});
}
function leave(){
  closing=false;
  const q=Q;if(q?.det){q.det=false;q.at--;return next()}
  shutPk();if(!q||!q.id)return;
  if(q.welcome){keep({step:'tools',rock:''});go('start');drawStart();return}
  if(q.back){const r=get(q.id);if(r)A.openSheet(r);return}
  if(q.fresh)go('home');
}
async function put(f,s){ // save one answer; a brand new rock is one step to undo, whatever gets answered after
  const id=Q.id,r=get(id);if(!r)return false;const k=Object.keys(f)[0];s?.say('');
  try{const w=()=>A.db.doc('rocks/'+id).update({...f,updated:Date.now()});
    if(Q.fresh)await w();else{await A.change(`${LABEL[k]} ${f.name||nameOf(r)}`,[A.wasUpd('rocks/'+id,[...Object.keys(f),...(f.name?['guide','facts']:[])])],w,{silent:true});Q.changed=true}
    if(st.draft?.id===id)keep({draft:null});typed=null;return true}catch{closing=false;s?.say('That didn’t save. Try it once more.');return false}
}
function next(){
  if(!Q)return;if(closing)return leave();Q.at++;const k=Q.keys[Q.at];
  if(k){ASK[k]();return}
  if(Q.back){const r=get(Q.id),ch=Q.changed;shutPk();if(r)A.openSheet(r);if(ch)A.toast('Saved.',2500);return}
  doneScreen();
}
const count=()=>Q.total?`Rock ${Q.total-(Q.rest?.length||0)} of ${Q.total}`:Q.keys.length>1?`Question ${Q.at+1} of ${Q.keys.length}`:'';
const skipBtn=(t='Skip')=>btn(t,'btn2',()=>guard(next));
const list=(l,on,cls='picks1')=>{const d=el('div',cls);l.forEach(([v,t,sub,ic])=>{const b=btn('','',()=>on(v,t));if(ic)b.append(ic);const w=el('span');w.append(el('b',null,t));if(sub)w.append(el('small',null,sub));b.append(w);b.dataset.v=v;d.append(b)});return d};
const field=(tag,v,label,on)=>{const i=el(tag,'big1');i.value=v??'';i.setAttribute('aria-label',label);if(tag==='input'){i.autocomplete='off';i.enterKeyHint='next';i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();on()}})}
  if(Q&&!Q.keys.includes('count')||Q&&Q.keys[Q.at]!=='count'){const id=Q.id||'new',k=Q.keys[Q.at]||'name',was=i.value;if(st.draft&&st.draft.id===id&&st.draft.k===k)i.value=st.draft.v; // what was typed before the page closed
    typed={save:on,dirty:()=>i.isConnected&&!!i.value.trim()&&i.value!==was};i.addEventListener('input',()=>keep({draft:i.value.trim()&&i.value!==was?{id,k,v:i.value.slice(0,2000)}:null}))}
  return i};
const settled=new Set(); // photos Claude has finished looking at
const ASK={
  many(){ // several photos picked at once: they are saved as one rock already, so nothing is lost if this is never answered
    const r=get(Q.id),l=(r?.photos||[]);if(l.length<2){keep({many:''});next();return}
    const s=screen(`One rock, or ${l.length} rocks?`,{rock:false,tip:'Your photos are saved either way.'}),g=el('div','many');l.slice(0,8).forEach(x=>{const i=el('img');i.src=pic(x);i.alt='';g.append(i)});s.body.append(g);
    s.body.append(list([['1','One rock',`${l.length} photos of the same one`],['n',`${l.length} different rocks`,'One entry for each photo']],async v=>{
      if(v==='1'){keep({many:''});A.nameSaved(Q.id);next();return}
      try{
        const kids=l.slice(1).map(p=>({id:A.uid(),p})),base=JSON.parse(JSON.stringify(r)),first='rocks/'+r.id;
        await A.change(`Made ${l.length} rocks from your photos`,[A.wasUpd(first,['photos']),...kids.map(k=>A.wasAdd('rocks/'+k.id))],async()=>{let n=0;for(const k of kids)await A.db.doc('rocks/'+k.id).set({...base,id:k.id,photos:[k.p],created:base.created+(++n)});await A.db.doc(first).update({photos:[l[0]],updated:Date.now()})},{silent:true});
        keep({many:''});const ids=[r.id,...kids.map(k=>k.id)];Object.assign(Q,{rest:ids.slice(1),also:ids.slice(1),total:ids.length});if(Q.keys.includes('where'))Q.keys=['many','where','name'];(async()=>{for(const id of ids)await A.nameSaved(id)})();next();
      }catch{s.say('That didn’t save. Your photos are safe, so try it once more.')}}));
  },
  name(){
    const s=screen('What is it?',{step:count()}),r=get(Q.id),wait=A.ai&&(r?.photos||[]).length&&!r?.ids&&Q.naming&&!settled.has(Q.id),g=(r?.ids?.guesses||[]);
    const say=async(n,t)=>{const f={name:n.trim().slice(0,120),later:false};if(!f.name)return;f.type=t||typeOf(n)||r?.type||'Rock';const ask=!t&&!typeOf(n);
      if(await put(f,s)){const x=get(Q.id);A.queueFacts(x);A.queueGuide(x);if(ask&&!Q.keys.includes('type'))Q.keys.splice(Q.at+1,0,'type');const m=A.alike(f.name,Q.id)[0];if(m&&!Q.welcome)return sameScreen(m);next()}};
    if(wait){const w=el('p','looking','Claude is looking at your photo. You can wait, or just tap a name.');w.setAttribute('role','status');s.body.append(w)}
    if(g.length){s.body.append(el('p','tip','Claude’s best guesses from the photo. They can be wrong.'),list(g.slice(0,3).map((x,i)=>[i,x.name,`${x.sure}% sure. ${x.why||''}`]),i=>say(g[i].name,g[i].type)))}
    const i=field('input',r&&!r.later&&r.name!=='Not sure'?r.name:'','Type a name',()=>say(i.value));i.placeholder='Type a name';i.maxLength=120;const row=el('div','inrow');row.append(i,btn('Save','ink',()=>{if(i.value.trim())say(i.value);else{s.say('Type something first, or tap “I don’t know yet”.');i.focus()}}));s.body.append(row);
    const help=btn('','wayb helpme',()=>detScreen());help.append(...html('i','',art.icon('ask')).childNodes);{const w=el('span');w.append(el('b',null,'Help me name it'),el('small',null,'Look at the rock and tap what you see'));help.append(w)}if(window.detective)s.body.append(help);
    if(!g.length)s.body.append(el('p','tip gap','Common ones from a mine bucket'),list(COMMON.map(n=>[n,n]),n=>say(n),'chips1'));
    s.foot.append(btn(Q.back?'Leave it as it is':'I don’t know yet','btn2',()=>guard(next)));
  },
  type(){const s=screen('Which kind is it?',{step:count(),tip:'A best guess is fine.'});s.body.append(list([['Rock','Rock','Speckled, layered or plain stone',html('i','kind',art.rock('Rock'))],['Mineral / crystal','Mineral or crystal','Glassy, shiny, or with flat faces',html('i','kind',art.rock('crystal'))],['Fossil','Fossil','It used to be alive, or part of something that was',html('i','kind',art.rock('Fossil'))]],async v=>{if(await put({type:v},s))next()}));s.foot.append(skipBtn())},
  where(){
    const s=screen('Where did you find it?',{step:count()}),r=get(Q.id),c={};real().forEach(x=>{if(x.where)c[x.where]=(c[x.where]||0)+1});
    const used=[...new Set([usualWhere(),st.place,...Object.keys(c).sort((a,b)=>c[b]-c[a])].filter(Boolean))].slice(0,5),say=async v=>{v=v.trim().slice(0,200);if(!v){next();return}if(await put({where:v},s)){try{for(const id of Q.also||[])await A.db.doc('rocks/'+id).update({where:v})}catch{}if(Q.fresh)setWhere(v);next()}};
    if(used.length)s.body.append(list(used.map(x=>[x,x]),say));
    if(used.length<3)s.body.append(list(PLACES1.map(x=>[x,x]),say,'chips1'));
    const i=field('input',r?.where&&!used.includes(r.where)?r.where:'','Type the place',()=>say(i.value));i.placeholder=used.length?'Or somewhere else':'Or type the place';i.maxLength=200;const row=el('div','inrow');row.append(i,btn('Save','ink',()=>{if(i.value.trim())say(i.value);else{s.say('Type a place first, or tap Skip.');i.focus()}}));s.body.append(row);
    if(Q.fresh)s.body.append(el('p','tip','The rest of today’s rocks will use this too. You can change any of them.'));s.foot.append(skipBtn());
  },
  count(){
    const s=screen('How many of these do you have?',{step:count()}),r=get(Q.id);let n=Math.max(1,+r?.count||1);const d=el('div','bigstep'),i=field('input',n,'How many',()=>ok());i.type='number';i.min=1;i.inputMode='numeric';const set=x=>{n=Math.max(1,Math.min(9999,x));i.value=n};i.addEventListener('input',()=>{n=Math.max(1,parseInt(i.value)||1)});
    const a=btn('−','',()=>set(n-1)),b=btn('+','',()=>set(n+1));a.setAttribute('aria-label','One fewer');b.setAttribute('aria-label','One more');d.append(a,i,b);s.body.append(d);const ok=async()=>{if(await put({count:n},s))next()};s.foot.append(skipBtn(),btn('Save','ink',ok));
  },
  psize(){const s=screen('How big is it?',{step:count(),tip:'The longest side. If you have a few, pick the usual one.'});s.body.append(list(SIZES.map(([v,t,w])=>[v,t,v>=3?'3 inches or more':`About ${v===.5?'½':v===.75?'¾':v===1.5?'1½':v} inch${v>1?'es':''}`,html('i','ball',`<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${w/2}" fill="currentColor"/></svg>`)]),async v=>{if(await put({psize:v},s))next()},'sizes'));s.foot.append(skipBtn())},
  color(){
    const s=screen('What color is it?',{step:count()}),r=get(Q.id),HEX={Black:'#1a1a1a',Blue:'#3f7fd0',Brown:'#8a5a34',Clear:'linear-gradient(135deg,#fff,#cfe0ea)','Gold or yellow':'#e0b52c',Gray:'#8b949c',Green:'#4d9a55',Orange:'#e68032',Pink:'#f0a0b4',Purple:'#8d5fc0',Red:'#b8362e','White or cream':'#f5f0e2'};
    s.body.append(list(A.COLORS.map(([n])=>{const i=el('i','sw');i.style.background=HEX[n]||'#999';return[n.split(' or ')[0],n,'',i]}),async v=>{if(await put({color:v},s))next()},'swatches'));
    const i=field('input',r?.color||'','Or say it your way',()=>ok()),ok=async()=>{if(i.value.trim()&&await put({color:i.value.trim().slice(0,200)},s))next()};i.placeholder='Pink with white bands';const row=el('div','inrow');row.append(i,btn('Save','ink',ok));s.body.append(row);s.foot.append(skipBtn());
  },
  date(){
    const s=screen('When did you find it?',{step:count(),tip:'A rough date is fine.'}),r=get(Q.id),say=async v=>{if(v&&await put({date:v},s))next()},y=new Date(Date.now()-864e5),ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    s.body.append(list([[today(),'Today'],[ymd(y),'Yesterday']],say));const i=field('input',r?.date||'','Another day',()=>say(i.value));i.type='date';i.max=today();const row=el('div','inrow');row.append(i,btn('Save','ink',()=>say(i.value)));s.body.append(row);s.foot.append(skipBtn());
  },
  stored(){
    const s=screen('Where will you keep it?',{step:count()}),c=[...new Set(real().map(x=>x.stored).filter(Boolean))].slice(0,5),say=async v=>{if(v.trim()&&await put({stored:v.trim().slice(0,200)},s))next()};if(c.length)s.body.append(list(c.map(x=>[x,x]),say));
    const i=field('input',get(Q.id)?.stored||'','Where will you keep it?',()=>say(i.value));i.placeholder='A box, a drawer, the windowsill';const row=el('div','inrow');row.append(i,btn('Save','ink',()=>say(i.value)));s.body.append(row);s.foot.append(skipBtn());
  },
  stage(){const s=screen('What shape is it in?',{step:count()});s.body.append(list([['Raw','Just as I found it','Raw'],['In tumbler','In a tumbler right now','A tumbler is a slowly turning barrel that smooths rocks'],['Sanded / shaped','Sanded or shaped','Smoothed, but not shiny yet'],['Polished','Polished','Smooth and shiny']],async v=>{if(await put({stage:v},s))next()}));s.foot.append(skipBtn())},
  pwt(){const s=screen('What does it weigh?',{step:count(),tip:'In ounces. Skip it if you don’t have a scale. It helps when you fill a tumbler.'}),i=field('input',+get(Q.id)?.pwt||'','Weight in ounces',()=>ok()),ok=async()=>{const v=Math.max(0,+i.value||0);if(await put({pwt:v},s))next()};i.type='number';i.min=0;i.step='any';i.inputMode='decimal';const row=el('div','inrow');row.append(i,btn('Save','ink',ok));s.body.append(row);s.foot.append(skipBtn())},
  notes(){const s=screen('Anything else worth remembering?',{step:count()}),i=field('textarea',get(Q.id)?.notes||'','Notes',()=>ok()),ok=async()=>{if(await put({notes:i.value.trim()},s))next()};i.placeholder='Who found it, what it was next to, why you kept it';s.body.append(i);s.foot.append(skipBtn(),btn('Save','ink',ok))}
};
function sameScreen(m){ // same kind already saved: always asked, never automatic
  const s=screen('You already have one of these',{tip:`Add this to your ${nameOf(m)}, or keep it on its own?`}),r=get(Q.id);s.body.append(A.sameCard(m));
  s.foot.append(btn('Keep it separate','btn2',next),btn('Add it to that one','ink',async e=>{e.target.disabled=true;try{const t=await A.combine(r,m.id);Q.id=t.id;Q.joined=true;Q.fresh=false;Q.keys=[];Q.at=0;doneScreen()}catch{e.target.disabled=false;s.say('That didn’t save. Try it once more.')}}));
}
function detScreen(){
  Q.det=true;const s=screen('Help me name it',{step:' '});const d=el('div','detin');s.body.append(d);s.foot.remove();
  window.detective.mount(d,{onPick:async x=>{const n=String(x?.name||'').slice(0,120);if(!n)return;Q.det=false;if(isMystery(n)){next();return}const f={name:n,type:A.TYPES.includes(x.type)?x.type:'Rock',later:false};if(x.care)f.helper={name:n,care:String(x.care).slice(0,400)};if(!get(Q.id)?.notes)f.notes=whyNote(x);if(await put(f,s)){const r=get(Q.id);A.queueFacts(r);A.queueGuide(r);const m=A.alike(n,Q.id)[0];m&&!Q.welcome?sameScreen(m):next()}},onClose:()=>{Q.det=false;Q.at--;next()}});
}
// what to know before they rinse it: a danger, a name the app can't place, or what the questions said about it
function warn(r){
  const h=A.hz(r);if(A.unsure(r))return null;if(h?.danger||!A.known(r))return A.hazBox(r);
  if(!r.helper?.care||r.helper.name!==r.name)return null;const d=el('div','warnbox');d.append(el('b',null,'Good to know'),r.helper.care);return d;
}
function doneScreen(){
  if(Q.rest?.length){Q={...Q,id:Q.rest[0],rest:Q.rest.slice(1),keys:['name'],at:-1,fresh:true,joined:false};next();return}
  const r=get(Q.id);if(!r){shutPk();go('home');return}
  const w=Q.welcome,s=screen(Q.total?`That’s all ${Q.total}.`:w?'That’s your first one.':Q.joined?`Added. You now have ${r.count}.`:'Got it.',{rock:false}),left=MORE.filter(k=>k==='count'?(+r.count||1)===1:k==='stage'?(r.stage||'Raw')==='Raw':k==='type'?false:k==='date'?false:!r[k]);
  const c=el('div','tagged'),ph=(r.photos||[])[0];if(ph){const i=el('img');i.src=pic(ph);i.alt='';c.append(i)}else c.append(html('div','np',art.rock(r.type)));
  const t=el('div','tagtext');t.append(el('b',null,nameOf(r)));c.append(t);s.body.append(c);
  s.body.append(el('p','tip mid',[r.where&&`Came from ${said(r.where)}`,r.name==='Not sure'?'No name yet. It will wait for one.':r.later?'The name is only a guess for now.':''].filter(Boolean).join('. ')));{const b=warn(r);if(b){c.before(b);c.classList.add('less')}}
  if(w){s.foot.append(btn('Next','ink',leave));return}
  const o=el('div','two');if(r.name!=='Not sure'&&!r.later)o.append(btn('How to look after it','btn2',()=>{const id=Q.id;shutPk();openCare(get(id))}));if(left.length)o.append(btn('Add more about it','btn2',()=>{Q={id:Q.id,keys:left,at:-1,fresh:Q.fresh};next()}));s.body.append(o);
  const another=photoBtn('shoot small','Add another',true,quick,'camera');s.foot.classList.add('stack');s.foot.append(another,btn('Done for now','btn2',()=>{shutPk();go('home')}));
}
const BLANK=()=>({where:knownWhere()}); // a place is only filled in when they've said it today
async function quick(files,o={}){ // photo in, saved, then the questions
  Q={id:'',keys:[],at:-1,fresh:true,welcome:!!o.welcome,naming:A.ai};
  const s=screen('Saving your rock…',{rock:false});
  try{
    for(let n=0;n<40&&!(A.db&&A.assets);n++)await new Promise(r=>setTimeout(r,150));
    Q.id=await A.quickSave(files,{...BLANK(),...(o.more||{})},files.length>1);
  }catch(e){const why=e?.message==='photo'?'That photo could not be read. Try taking it again.':e?.name==='QuotaExceededError'?'This phone is out of room, so nothing was saved. Free up some space and try again.':'That didn’t save. Try it once more.';s.body.querySelector('h2').textContent='Not saved';s.body.append(el('p','tip',why));s.foot.classList.add('stack');s.foot.append(photoBtn('shoot small','Try again',true,f=>quick(f,o),'camera'),btn('Close','btn2',()=>{const w=Q?.welcome;shutPk();if(!w)go('home')}));return}
  if(!Q)return;if(o.welcome)keep({step:'ask',rock:Q.id});
  keep({draft:null});const many=files.length>1&&!o.more?.name;if(many){keep({many:Q.id});for(let n=0;n<20&&!get(Q.id);n++)await new Promise(r=>setTimeout(r,50))}
  Q.keys=[...(many?['many']:[]),...(o.more?.name&&!o.ask?[]:['name']),...(knownWhere()?[]:['where'])];next();
}
document.addEventListener('quick-named',e=>{settled.add(e.detail);if(!Q||Q.id!==e.detail)return;if(Q.det||Q.keys[Q.at]!=='name')return;const i=pk.querySelector('.inrow input');if(i&&i.value.trim()){pk.querySelector('.looking')?.remove();return}ASK.name();if(!(get(Q.id)?.ids?.guesses||[]).length){const t=el('p','looking','Claude couldn’t tell from that photo. Pick a name below, or leave it for later.');pk.querySelector('.pkbody h2').after(t)}});
// no photo: the name comes first, then it's saved
function noPhoto(o={}){
  Q={id:'',keys:[],at:-1,fresh:true,welcome:!!o.welcome};
  const s=screen('What is it?',{rock:false,tip:'You can add a photo any time.'}),say=(n,t)=>{n=n.trim().slice(0,120);if(!n)return;const same=!o.welcome&&A.alike(n)[0],ty=t||typeOf(n);
    quick([],{welcome:o.welcome,more:{name:n,type:ty||'Rock',later:false}}).then(()=>{if(!Q)return;const r=get(Q.id);if(r){A.queueFacts(r);A.queueGuide(r)}if(!ty){Q.keys.splice(0,0,'type');Q.at=-1;next()}if(same){const at=Q.at;sameScreen(same);Q.at=at-1}})};
  const i=field('input','','Type a name',()=>say(i.value));i.placeholder='Type a name';i.maxLength=120;const row=el('div','inrow');row.append(i,btn('Save','ink',()=>{if(i.value.trim())say(i.value);else{s.say('Type something first, or tap one below.');i.focus()}}));s.body.append(row,el('p','tip gap','Common ones from a mine bucket'),list(COMMON.map(n=>[n,n]),n=>say(n),'chips1'));
  s.foot.append(btn('Save it as a mystery rock','btn2',()=>quick([],{welcome:o.welcome,more:{name:'Not sure',type:'Rock',later:true}})));
}
const isMystery=n=>/^(mystery rock|not sure)$/i.test(n),whyNote=x=>String(x.why||'').replace(/ ?It fits on .*$/s,'').trim().slice(0,300);
// a name worked out on the Identify page: ask before saving
function keepPick(x){
  const n=String(x.name||'').slice(0,120),more={name:n,type:A.TYPES.includes(x.type)?x.type:'Rock',later:false,notes:whyNote(x)};if(isMystery(n)){more.name='Not sure';more.later=true}else if(x.care)more.helper={name:n,care:String(x.care).slice(0,400)};if(tests)more.testResults=tests;tests=null;
  Q={id:'',keys:[],at:-1,fresh:false};const s=screen(n,{rock:false,tip:x.why||''});s.body.prepend(html('div','np one',art.rock(x.type)));{const w=warn({name:more.name,type:more.type,helper:more.helper});if(w)s.body.append(w)}s.foot.classList.add('stack');
  const go2=f=>quick(f,{more}).then(()=>{const r=Q&&get(Q.id);if(r){A.queueFacts(r);A.queueGuide(r)}});
  s.foot.append(photoBtn('shoot small','Save it with a photo',true,go2,'camera'),btn('Save it without a photo','btn2',()=>go2([])),btn('Don’t save it','plain wide',shutPk));
}
function ask(id,keys,o={}){Q={id,keys,at:-1,...o};next()}
// home tests done with no rock saved yet: keep the answers with one, or let the questions use them
let tests=null;
function saveTests(t){
  Q={id:'',keys:[],at:-1,fresh:false,lose:true};const s=screen('Save it with your answers',{rock:false,tip:'It doesn’t need a name yet. The test answers stay with it.'}),more={name:'Not sure',type:'Rock',later:true,testResults:t};s.foot.classList.add('stack');
  s.foot.append(photoBtn('shoot small','Save it with a photo',true,f=>quick(f,{more,ask:true}),'camera'),btn('Save it without a photo','btn2',()=>quick([],{more,ask:true})));
}
function nameTests(t){
  const k={},has=(v,re)=>re.test(v||''),pick=(id,v,l)=>{const f=l.find(([re])=>has(v,re));if(f)k[id]=f[1]};
  pick('shine',t.luster,[[/^Metal/,'metal'],[/^Glassy/,'glass'],[/^(Waxy|Greasy)/,'wax'],[/^(Pearly|Silky)/,'silk'],[/^Dull/,'dull']]);pick('magnet',t.magnet,[[/^Strong/,'strong'],[/^Weak/,'weak'],[/^No/,'none']]);
  pick('streak',t.streak,[[/^(White|No streak)/,'white'],[/^Black/,'black'],[/^Red/,'red'],[/^Yellow/,'brown'],[/^Green/,'green'],[/^Blue/,'blue']]);
  Object.assign(k,has(t.hardness,/^Finger/)?{nail:'yes'}:has(t.hardness,/^Penny/)?{nail:'no',penny:'yes'}:has(t.hardness,/^Knife scratches/)?{nail:'no',penny:'no',steel:'yes'}:has(t.hardness,/^Close/)?{nail:'no',penny:'no'}:has(t.hardness,/^Knife can/)?{nail:'no',penny:'no',steel:'no',glass:'yes'}:{});
  go('identify');openDet(k);tests=t;
}
window.pocket={ask,quick,noPhoto,saveTests,nameTests,where:usualWhere};

// ---------- welcome ----------
const START=$('pkStart');
function drawStart(){
  START.className='wrap';START.innerHTML='';scrollTo(0,0);const s=st.step==='done'||st.step==='ask'?'hello':st.step,here=hereToday();
  const top=el('div','stop');top.append(el('span',null,{hello:'Step 1 of 3',tools:'Step 2 of 3',tour:'Step 3 of 3'}[s]),btn('Skip all this','plain',()=>{keep({off:true,step:s});go('home')}));START.append(top);
  const set=x=>{keep({step:x});drawStart();scrollTo(0,0);START.querySelector('h1')?.focus({preventScroll:true})},h=t=>{const e=el('h1',null,t);e.tabIndex=-1;return e};
  if(s==='hello'){
    START.append(html('div','hero1',art.hero(tape(here))),h(here?`You’re at ${here}`:'Found a good rock?'),el('p','say1',`${here?'Found a good rock? ':''}Rock Inventory keeps ${appStore.temporary()?'track of ':''}its photo, its name and where it came from.`));{const e=START.querySelector('h1');if(here.length>9)e.className=here.length>26?'h-s':'h-m'}START.classList.add('first');
    const w=el('div','thumb1');w.append(photoBtn('shoot','Take its photo',true,f=>quick(f,{welcome:true}),'camera'));
    const t=el('div','two');t.append(photoBtn('btn2','Use a photo I have',false,f=>quick(f,{welcome:true})),btn('I don’t have a rock','btn2',()=>noRock()));w.append(t);
    const fine=el('p','fine'+(appStore.temporary()?' bad':''),appStore.temporary()?'This browser won’t keep what you add. Private windows do that. Open this in a normal window to keep your rocks.':`No sign-up. Your rocks are kept on this ${GADGET}, in this browser.`);if(!appStore.temporary())fine.append(el('span','aionly',' Claude sees the photo, to suggest a name.'));if(appStore.temporary())w.prepend(fine);else w.append(fine);w.append(bringBack('back1'));if(real().length||st.rock)w.append(btn('I’ve added one. Next','plain wide',()=>set('tools')));START.append(w);
  }else if(s==='tools'){
    START.append(h('Own any of these?'),el('p','say1','Tap what you have. The app will say what each one is good for, and what to be careful with.'));
    const p=window.toolbox?.picker(true);if(p)START.append(p);const n=()=>window.toolbox?.items().length||0,b=btn(n()?'Done':'None of these','ink wide',()=>set('tour'));
    const f=el('div','stick');f.append(b);START.append(f);drawStart.tools=()=>{if(b.isConnected)b.textContent=n()?`Done, ${n()} picked`:'None of these'};drawStart.tools();
  }else{
    START.append(h('Three buttons run it'));const d=el('div','tour');
    for(const[k,t,x]of[['rock','My rocks','Everything you’ve saved. Tap one to change it or see how to look after it.'],['camera','Add a rock','Take a photo and it’s saved. Do that as fast as you like, and answer questions later.'],['look','Identify','For “what on earth is this?” Nothing gets saved unless you want it.']]){const r=el('div','trow'+(k==='camera'?' hot':''));r.append(html('i','',art.icon(k)));const w=el('div');w.append(el('b',null,t),el('p',null,x));r.append(w);d.append(r)}
    START.append(d,el('p','say1','There’s plenty more, like a tumbler tracker and a wishlist. Each one turns up on your front page when it’s useful.'),el('p','fine',appStore.temporary()?'This browser won’t keep anything after you close it, so open the app in a normal window before you add much.':`Your rocks stay in this browser, on this ${GADGET}. Some phones clear a site that isn’t opened for a week or more, so save a copy before you go home.`));
    const f=el('div','stick');f.append(btn('Go to my rocks','ink wide',()=>{keep({step:'done',off:false});go('home')}),btn('Show me everything now','btn2 wide',()=>{keep({step:'done',off:false});go('all')}));START.append(f);
  }
}
function noRock(){
  Q=null;const s=screen('No rock on you?',{rock:false,tip:'Any rock counts. The parking lot is full of them.'});
  s.body.append(list([['s','Look around with sample rocks','Eight made-up ones. One tap clears them',html('i','kind',art.rock('crystal'))],['n','Type in one from home','Just a name is enough to start',html('i','kind',art.rock('Rock'))]],v=>v==='s'?loadSamples():noPhoto({welcome:true})));
  s.foot.append(btn('Back','btn2',shutPk));
}
async function loadSamples(){
  const s=screen('Getting the samples out…',{rock:false});try{await demoRocks.load();shutPk();keep({off:true});go('home');A.toast('Sample rocks are in. Tap anything.',3500)}catch{s.body.querySelector('h2').textContent='The samples didn’t load';s.foot.append(btn('Close','btn2',shutPk))}
}
// a copy they saved before, on this device or another one
function bringBack(cls){
  const l=el('label',cls),i=el('input');i.type='file';i.accept='.zip,application/zip';l.append(el('span',null,'Had this before? '),el('b',null,'Bring your rocks back'),i);
  i.addEventListener('change',()=>{const f=i.files[0];i.value='';if(!f)return;Q=null;const s=screen('Bring your rocks back',{rock:false}),b=el('div','rsbox');s.body.append(b);
    A.restoreFrom(f,b,()=>{keep({step:'done',off:false});s.foot.innerHTML='';s.foot.append(btn('See my rocks','ink',()=>{shutPk();go('home');drawHome1()}))})});return l;
}
$('sampleClear').addEventListener('click',async e=>{const b=e.target;b.disabled=true;b.textContent='Clearing…';try{await demoRocks.clear();A.toast('Samples cleared.'+(real().length?' Your own rocks are still here.':''),4000);go('home')}catch{A.toast('That didn’t work. Try again.',4000)}b.disabled=false;b.textContent='Clear them'});

// ---------- the front page: features turn up when they become useful ----------
const owns=(...l)=>l.some(x=>window.toolbox?.owned(x)),named=()=>real().filter(r=>r.name!=='Not sure'&&!r.later),fossils=()=>real().filter(r=>r.type==='Fossil'&&A.hz(r)?.id==='fossil'),snaps=()=>real().filter(r=>(r.photos||[]).length);
const lateBackup=()=>{const n=real().length,d=A.lastBackup?(Date.now()-A.lastBackup)/864e5:1e9;return n>=5&&(!A.lastBackup||(A.P.bk&&d>A.P.bk))};
function openCare(r,sec='care'){A.openSheet(r);A.openSec(sec);setTimeout(()=>document.querySelector(`#form .sech[data-sec=${sec}]`)?.scrollIntoView({block:'start'}),60)}
// key, icon, name on the front page, when it's ready, what to say the first time, where it goes
const GROW=[
 ['backup','save','Save a copy',()=>real().length>=5,()=>lateBackup()&&[`${real().length} rocks, one ${GADGET}`,`Your rocks are only kept here, in this browser. Lose the ${GADGET}, or leave the app closed for a week or more on some phones, and they could be gone. Save a copy.`,'Save a copy'],()=>A.toUtil('backupBox')],
 ['fossil','fossil','',()=>0,()=>fossils().length&&[`${nameOf(newest(fossils()))} is a fossil`,'Different rules. Brush it dry first, keep it out of the tumbler, and don’t scrub.','How to look after it'],()=>openCare(newest(fossils()))],
 ['tumbler','tumbler','Tumbler',()=>owns('tumbler','vibe')||A.inTum().length,()=>owns('tumbler','vibe')&&['You have a tumbler','The tracker counts the days, warns you about rocks that shouldn’t share a barrel, and keeps a before and after photo.','See the tracker'],()=>A.toUtil('tumBox')],
 ['bits','bit','Bit guide',()=>owns('p4300','p8150','flex','dsm','dmd','dwd','ddi'),()=>owns('p4300','p8150','flex')&&['You have a rotary tool','Most bits in the box are not for stone. This shows which ones are. Goggles and a mask first, every time.','See the bits'],()=>go('bits')],
 ['care','care','Look after them',()=>named().length,()=>{const r=newest(named()),h=r&&A.hz(r);return r&&(h?.danger?[`Careful with your ${nameOf(r)}`,h.say,'How to look after it']:[`Look after your ${nameOf(r)}`,'Some rocks hate water. Some fade in the sun. Find out before you scrub it.','Show me'])},()=>openCare(newest(named()))],
 ['tools','tools','My tools',()=>window.toolbox?.items().length,()=>window.toolbox?.items().length&&['Your tools have a page','What each one is for, how many you have, and which are safe on stone.','See my tools'],()=>go('tools')],
 ['show','show','Show them off',()=>snaps().length>=2,()=>snaps().length>=2&&['That’s a collection','Two rocks counts. See the photos full screen, or play them as a slideshow for whoever is in the back seat.','Show them off'],()=>A.openShow()],
 ['pile','pile','Add a whole pile',()=>real().length>=3,()=>real().length>=3&&['Got a bucketful?','Photograph them one after another and save the lot together. Or lay them all on white paper and take one picture.','Add a pile'],()=>{go('add');$('pkWays').open=true;if($('batchBox').classList.contains('hidden'))$('batchBtn').click()}],
 ['fast','camera','',()=>0,()=>real().length>=4&&!st.fast&&['Want to skip a tap?','“Add a rock” can open the camera straight away.','Yes, do that'],()=>{keep({fast:true});A.toast('Done. You can turn it off under Everything.',4000);drawHome1()}],
 ['wish','star','Wishlist',()=>real().length>=4,()=>real().length>=5&&['What do you want to find next?','Keep a list of the ones you’re still hoping for.','Start a wishlist'],()=>go('wishlist')],
 ['find','list','Search and sort',()=>real().length>=6,()=>real().length>=6&&['Getting hard to find one?','Search by name, or narrow it down by color, place or kind.','Search my rocks'],()=>{go('collection');$('q').focus()}],
 ['dup','dup','Duplicates',()=>A.dupGroups().length,()=>A.dupGroups().length&&['Two of the same?','A couple of your rocks look like the same kind. You can put them together, or leave them.','Take a look'],()=>A.toUtil('dupBox')],
 ['gaps','gap','Fill in the blanks',()=>real().length>=6&&A.gapsOf&&real().filter(r=>A.gapsOf(r).length).length,()=>0,()=>A.toUtil('gapTbox')]
];
let quiet=-1; // after one piece of news, wait for the next rock before showing more
const seenKey=k=>k==='backup'?'backup'+(real().length<15?'':real().length<40?'2':'3')+(A.lastBackup?'x':''):k;
function drawHome1(){
  const n=A.rocks.length,mine=real().length,box=$('pkHello'),news=$('pkNew'),handy=$('pkHandy'),here=hereToday(),ready=A.loaded;
  document.body.classList.toggle('norocks',ready&&!n);$('sampleBar').classList.toggle('hidden',!samples().length);
  box.innerHTML='';news.innerHTML='';handy.innerHTML='';if(!ready)return;
  if(here&&n)box.append(hereBar('You’re at',here));
  if(!n){
    box.append(html('div','hero1',art.hero(tape(here))),el('p','say1',here?`You’re at ${here}. Nothing saved yet. Pick one up and take its photo.`:'Nothing here yet. Pick up a rock and take its photo.'));
    box.append(photoBtn('shoot','Take a photo',true,f=>quick(f),'camera'));const t=el('div','two');t.append(btn('No photo, just a name','btn2',()=>noPhoto()),btn('Try some samples','btn2',loadSamples));box.append(t,bringBack('back1'));
    if(st.step!=='done')box.append(btn('New here? Show me around','ink wide tour1',()=>{keep({off:false});go('start');drawStart()}));
  }
  const card=(ic,t,x,cta,on,no,noText='Not now')=>{const c=el('section','news');c.append(html('i','',art.icon(ic)),el('h2',null,t),el('p',null,x));const a=el('div','nrow');a.append(btn(noText,'nno',no),btn(cta,'nyes',on));c.append(a);news.append(c)};
  const urgent=lateBackup()&&!st.seen.includes(seenKey('backup')); // the one thing worth interrupting for
  if(n&&!urgent&&st.step!=='done'&&!st.seen.includes('start')){const at={hello:0,ask:0,tools:1,tour:2}[st.step]||0;card('guide',at?'Finish the quick start':'New here?',at?`${at} of 3 steps done. About a minute left.`:'Three short steps: save a rock, tick off your tools, see what’s where.',at?'Carry on':'Show me around',()=>{keep({off:false});if(st.step==='ask')keep({step:'hello'});go('start');drawStart()},()=>{keep({seen:[...st.seen,'start']});drawHome1();$('pkNew').querySelector('button')?.focus()})}
  else if(n&&!samples().length&&quiet!==mine){
    for(const[k,ic,,,first,to]of GROW){if(st.seen.includes(seenKey(k)))continue;const w=first();if(!w)continue;const done=()=>{keep({seen:[...st.seen,seenKey(k)]});quiet=real().length};card(ic,w[0],w[1],w[2],()=>{done();to();if(A.page()==='home')drawHome1()},()=>{done();drawHome1()});break}
  }
  const open=GROW.filter(g=>g[2]&&(st.all||samples().length||g[3]()));
  if(open.length){const h=el('div','rhead');h.append(el('h2',null,'Handy'));handy.append(h);const g=el('div','handy');open.forEach(([k,ic,t,,,to])=>{const b=btn('','',()=>k==='care'?needRock(r=>openCare(r)):k==='show'?needRock(()=>A.openShow()):to());b.append(...html('i','',art.icon(ic)).childNodes);b.append(el('b',null,t));g.append(b)});handy.append(g)}
  const f=el('div','foot2');f.append(link('Everything it can do','all'),btn('Show me around again','',()=>{keep({step:'hello',off:false});go('start');drawStart()}));handy.append(f);
}
const link=(t,p)=>btn(t,'',()=>go(p));

// ---------- everything it can do ----------
function needRock(f){const r=newest(real())||newest(A.rocks);if(r){f(r);return}
  Q=null;const s=screen('That needs a rock first',{rock:false,tip:'Add one of yours, or borrow a sample to see how it works.'});s.foot.classList.add('stack');
  s.foot.append(photoBtn('shoot small','Take a photo',true,x=>quick(x),'camera'),btn('Show me with a sample','btn2',async e=>{e.target.disabled=true;try{await demoRocks.load(['amethyst']);shutPk();f(newest(A.rocks))}catch{s.say('The sample didn’t load.');e.target.disabled=false}}));
}
const addWay=(b,box)=>()=>{go('add');$('pkWays').open=true;if($(box).classList.contains('hidden'))$(b).click();setTimeout(()=>$(b).scrollIntoView({block:'start'}),60)};
const FULL=()=>[
 ['Save a rock',[['camera','Take a photo','Saved straight away, questions after',()=>go('add')],['pile','Add a whole pile','One photo for each rock, all saved together',addWay('batchBtn','batchBox')],['split','Cut up one big photo','Lay them on white paper, and get a photo of each',addWay('splitBtn','splitBox')],['form','Fill in the whole form','Every detail on one page',()=>{go('add');$('addBtn').click()}]]],
 ['Find out what it is',[['ask','Help me name it','Tap what you see and it narrows down the names',()=>{go('identify');openDet()}],['look','Name it from a photo',A.ai?'Claude gives its three best guesses':'Needs Claude, which isn’t connected here',()=>go('identify')],['test','Home tests','Shine, magnet, streak and scratch, one step at a time',()=>{go('identify');$('idTests').click()}],['target','Most accurate ID',A.ai?'Four or five photos plus the home tests':'Needs Claude, which isn’t connected here',()=>{if(A.ai){go('add');A.openBest()}else{go('add');$('pkWays').open=true;$('bestWay').querySelector('details').open=true;$('bestWay').scrollIntoView({block:'start'})}}]]],
 ['Keep track',[['list','Search, filter and sort','By name, color, place, kind or stage',()=>go('collection')],['show','Show them off','Full-screen photos and a slideshow',()=>needRock(()=>A.openShow())],['later','Finish later','Rocks still waiting for a name or an answer',()=>A.rocks.some(r=>r.later)?A.toUtil('laterTbox'):A.toast('Nothing is waiting. Rocks you save without a name turn up here.',4000)],['gap','Fill in the blanks','Goes through what’s missing, one rock at a time',()=>A.toUtil('gapTbox')],['dup','Duplicates','Finds rocks you may have saved twice',()=>A.toUtil('dupBox')],['star','Wishlist','Rocks you still want to find, and tools to buy',()=>go('wishlist')]]],
 ['Look after them and polish them',[['care','Care guide','Cleaning, storing and shaping, and what to never do',()=>needRock(r=>openCare(r))],['fact','Fact card','What it’s made of, how it forms and how old it is',()=>needRock(r=>openCare(r,'facts'))],['tumbler','Tumbler tracker','Which rocks can share a barrel, and when to check them',()=>A.toUtil('tumBox')],['tools','My tools','What you own, what it’s for, and what’s safe on stone',()=>go('tools')],['bit','Bit guide','Pictures of rotary tool bits, and which ones suit stone',()=>go('bits')]]],
 ['Keep it safe',[['save','Save a copy','One file with every rock and photo',()=>A.toUtil('backupBox')],['load','Put a copy back','From a file you saved before',()=>{A.toUtil('backupBox');$('rsLabel').scrollIntoView({block:'center'})}],['sheet','Make a spreadsheet','For Excel, Numbers or Google Sheets',()=>{A.toUtil('backupBox');$('csvBtn').scrollIntoView({block:'center'});$('csvBtn').focus()}],['undo','Undo','Takes back your last four changes',()=>A.toUtil('undoBox')]]],
 ['Make it yours',[['set','Settings','Colors, text size, and what’s on your front page',()=>go('setup')],['guide','Show me around again','The three-step welcome',()=>{keep({step:'hello',off:false});go('start');drawStart()}],['sample',samples().length?'Clear the sample rocks':'Look around with sample rocks',samples().length?'Your own rocks stay put':'Eight made-up ones, one tap to clear',()=>samples().length?$('sampleClear').click():loadSamples()]]]
];
function drawAll(){
  $('pkAll').checked=st.all;const box=$('pkList');box.innerHTML='';
  FULL().forEach(([t,l])=>{const s=el('section','grp1');s.append(el('h3',null,t));l.forEach(([ic,n,x,f])=>{const b=btn('','allrow',f);b.append(html('i','',art.icon(ic)));const w=el('span');w.append(el('b',null,n),el('small',null,x));b.append(w);s.append(b)});box.append(s)});
  const l=el('label','bigswitch'),c=el('input'),w=el('span');c.type='checkbox';c.checked=st.fast;c.addEventListener('change',()=>keep({fast:c.checked}));w.append(el('b',null,'“Add a rock” opens the camera'),el('small',null,'One less tap'));l.append(c,w);box.lastChild.append(l);
}
$('pkAll').addEventListener('change',e=>{keep({all:e.target.checked});A.toast(st.all?'Done. It’s all on My rocks now.':'Back to only what’s useful.',3000)});

// ---------- add and identify pages ----------
$('pkShot').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)quick(f)});
$('quickFile').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)quick(f)});
$('pkNoPhoto').addEventListener('click',()=>noPhoto());
document.querySelector('.addtab').addEventListener('click',()=>{if(st.fast)$('pkShot').click()});
const idWith=f=>{$('identBtn').click();A.addPhotos(f,'').then(()=>A.identify())};
for(const k of['idShot','idPick'])$(k).addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)idWith(f)});
$('idTests').addEventListener('click',()=>{$('identBtn').click();A.startTests()});
$('idBest').addEventListener('click',()=>{go('add');A.openBest()});
let det=null;
function openDet(start){
  if(!window.detective){$('idTests').click();return}
  document.body.classList.add('deton');const d=$('detBox');d.classList.remove('hidden');d.innerHTML='';det?.destroy?.();det=window.detective.mount(d,{onPick:x=>{if(x?.name)keepPick(x)},onClose:()=>{const t=tests;shutDet();tests=null;if(t)saveTests(t)},...(start&&!start.type&&Object.keys(start).length?{start}:{})});d.scrollIntoView({block:'start'});
}
function shutDet(){document.body.classList.remove('deton');$('detBox').classList.add('hidden');$('detBox').innerHTML='';scrollTo(0,0)}
for(const k of['idAsk','idAsk2'])$(k).addEventListener('click',()=>{tests=null;openDet()});
$('bestAsk').addEventListener('click',()=>{go('identify');tests=null;openDet()});
// the Workshop gets its pictures
$('wsTools').innerHTML=window.bitArt('rotary');$('wsBits').innerHTML=window.bitArt('burrs');$('wsSet').innerHTML=art.icon('set');
for(const[id,k]of[['tumBox','tumbler'],['laterTbox','later'],['backupBox','save'],['undoBox','undo'],['dupBox','dup'],['gapTbox','gap']]){const u=document.querySelector(`#${id} .uh`);if(u){u.classList.add('withic');u.insertAdjacentHTML('afterbegin',art.icon(k))}}
// settings has its own way back to the welcome
{const b=btn('Show me around again','btn2 wide',()=>{keep({step:'hello',off:false});go('start');drawStart()});b.style.marginTop='18px';$('setBody').after(b)}

// ---------- staying in step ----------
document.addEventListener('page-shown',e=>{const p=e.detail;if(!pk.classList.contains('hidden')&&p!=='start'){shutPk()}if(p!=='identify')shutDet();if(p==='home')drawHome1();if(p==='all')drawAll();if(p==='add')drawFrom();if(p==='start'&&!START.children.length)drawStart()});
document.addEventListener('rocks-drawn',()=>{if(A.page()==='home')drawHome1();$('sampleBar').classList.toggle('hidden',!samples().length)});
document.addEventListener('ai-known',()=>{if(A.page()==='all')drawAll()});
document.addEventListener('tools-changed',()=>{drawStart.tools?.();if(A.page()==='home')drawHome1()});
addEventListener('hashchange',()=>{if(arrive()){go('home');drawHome1();if(!A.rocks.length&&st.step!=='done'&&!st.off){go('start');drawStart()}}});

// ---------- first screen ----------
syncWhere();const scanned=arrive(),wanted=location.hash.slice(1);
if(st.step!=='done'&&!st.off&&(fresh1||scanned||!wanted||wanted==='home'||wanted==='start')){
  if(st.step==='ask'){const id=st.rock;go('start');const t=setInterval(()=>{if(!A.loaded)return;clearInterval(t);const r=get(id);if(r)ask(id,[...(st.many===id?['many']:[]),...(r.later||r.name==='Not sure'?['name']:[]),...(r.where||knownWhere()?[]:['where'])],{fresh:true,welcome:true});else{keep({step:'hello',rock:''});drawStart()}},60)}
  else{go('start');drawStart();if(st.step==='hello'&&st.draft?.id==='new')noPhoto({welcome:true})}
  keep({});
  // the browser needs a moment to say whether it will keep anything
  appStore.ready?.then(()=>{if(appStore.temporary()&&A.page()==='start'){if(pk.classList.contains('hidden'))drawStart()}});
}else drawHome1();
if(A.page()==='start')drawStart();
}
