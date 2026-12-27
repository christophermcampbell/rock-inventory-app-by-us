// The passport: stamps, field missions, places, the welcome, the sign for rock spots, and the page of everything.
// Stamps are never stored as "won". Each one is worked out from what is really in the collection every time it changes,
// so they are right after a restore, an undo or a delete. Sample rocks are left out before any of it is worked out.
// The only things kept are the holder's name and badge, how far the welcome got, the place from the sign, and the day each stamp first showed up.
window.passport=(()=>{
const KEY='passport-'+(window.APP_ID||'d');
let st={},had=false;try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object'){st=x;had=true}}catch{}
st.game=st.game!==false;st.step=Math.max(0,Math.min(4,+st.step||0));
let A=null,booted=false,settled=false,peek=false,view='',savedDoc=null;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}if(A&&A.ready())A.setDoc('settings/passport',{...st})};
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const html=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=x;return e}; // only for text written here or passed through esc()
const btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const many=(n,a,b=a+'s')=>`${n} ${n===1?a:b}`;
const inkDate=t=>{const d=typeof t==='string'?new Date(t+'T12:00'):new Date(t||Date.now());return isNaN(d)?'':`${String(d.getDate()).padStart(2,'0')} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()]} ${d.getFullYear()}`};
const longDate=t=>{const d=typeof t==='string'?new Date(t+'T12:00'):new Date(t);return isNaN(d)?'':d.toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- paper: fine agate-band lines, like the printing in a real passport, and a worn-ink mask for the stamps ----------
function agate(seed,cx,cy,w=600,h=600){
  let p='';for(let i=1;i<44;i++){const R=i*13;let d='';for(let a=0;a<72;a++){const t=a/72*Math.PI*2,q=R*(1+.1*Math.sin(t*3+seed+i*.03)+.055*Math.sin(t*5+seed*2.1-i*.05)+.03*Math.sin(t*9+i*.11));d+=(a?'L':'M')+(cx+Math.cos(t)*q).toFixed(1)+' '+(cy+Math.sin(t)*q).toFixed(1)}p+=`<path d="${d}Z" stroke-width="${i%6===0?1.8:.8}"/>`} // one quarter, mirrored both ways, so the tile has no seams
  return`url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*2}" height="${h*2}" viewBox="0 0 ${w*2} ${h*2}"><defs><clipPath id="c"><path d="M0 0H${w}V${h}H0z"/></clipPath><linearGradient id="g" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e0578a"/><stop offset=".5" stop-color="#5b86e8"/><stop offset="1" stop-color="#26a6a4"/></linearGradient></defs><g id="q" clip-path="url(#c)"><g fill="none" stroke="url(#g)">${p}</g></g><use href="#q" transform="matrix(-1 0 0 1 ${w*2} 0)"/><use href="#q" transform="matrix(1 0 0 -1 0 ${h*2})"/><use href="#q" transform="matrix(-1 0 0 -1 ${w*2} ${h*2})"/></svg>`)}")`;
}
{const r=document.documentElement.style;r.setProperty('--agate1',agate(.7,120,150));r.setProperty('--agate2',agate(2.3,470,190));r.setProperty('--agate3',agate(4.1,300,520));
 try{const c=document.createElement('canvas'),S=c.width=c.height=240,x=c.getContext('2d');let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='destination-out';
  for(let i=0;i<9;i++){const a=rnd()*S,b=rnd()*S,R=24+rnd()*46,g=x.createRadialGradient(a,b,0,a,b,R);g.addColorStop(0,`rgba(0,0,0,${.1+rnd()*.2})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S)}
  for(let i=0;i<620;i++){x.fillStyle=`rgba(0,0,0,${.25+rnd()*.6})`;x.beginPath();x.arc(rnd()*S,rnd()*S,rnd()*rnd()*1.7,0,7);x.fill()}
  r.setProperty('--inkmask',`url(${c.toDataURL('image/png')})`)}catch{}
}

// ---------- the stamps ----------
const named=r=>!!r.name&&!/^(not sure|unnamed)$/i.test(r.name.trim())&&!r.later;
const tests=r=>A.tests.filter(k=>r.testResults?.[k]);
const wasTum=r=>(r.tumble?.on&&r.tumble.steps?.length)||(r.tumbled||[]).length;
const all=f=>c=>c.mine.filter(f);
const newest=f=>[...A.mine()].filter(f||(()=>true)).sort((a,b)=>(+b.created||0)-(+a.created||0))[0];
const openOn=(r,sec,edit)=>{if(!r){A.go('add');A.toast('Add a rock first, then come back for this one.',5000);return}A.openSheet(r,edit);setTimeout(()=>{A.openSec(sec);document.querySelector(`.sech[data-sec=${sec}]`)?.scrollIntoView({block:'start'})},30)};
const testOn=r=>{A.openSheet(r,true);setTimeout(A.startTests,30)};
// asks which rock, newest first. tell(r) is the line under its name
function whichRock(title,tell,pick,from,first){ // from: only these rocks. first: a button above the list
  const l=[...(from||(A.mine().length?A.mine():A.rocks()))].sort((a,b)=>(+b.created||0)-(+a.created||0));if(!l.length){openOn(null);return}
  sheet(title,s=>{
    const box=el('div','which'),q=el('input'),draw=()=>{const w=norm(q.value),hit=l.filter(r=>!w||norm([r.name,r.color,r.where].join(' ')).includes(w));box.innerHTML='';
      if(!hit.length)box.append(el('p','msg','Nothing matches that.'));
      for(const r of hit){const b=btn('','same',()=>{close();pick(A.rocks().find(x=>x.id===r.id)||r)}),ph=(r.photos||[])[0],t=el('div');if(ph){const i=el('img','thumb');i.src=A.pic(ph);i.alt='';i.loading='lazy';b.append(i)}else b.append(el('span','thumb norock'));t.append(el('b',null,named(r)?r.name:'No name yet'),el('span',null,[r.color,tell(r)].filter(Boolean).join(' · ')));b.append(t);box.append(b)}};
    q.type='search';q.placeholder='Search your rocks';q.setAttribute('aria-label','Search your rocks');q.addEventListener('input',draw);if(first){const b=btn(first[0],'pri wide',()=>{close();first[1]()});b.style.margin='0 0 12px';s.append(b)}if(l.length>6)s.append(q);s.append(box);draw();
  });
}
const field=(r,id)=>{if(!r){openOn(null);return}A.openSheet(r,true);setTimeout(()=>{A.openSec('details');const i=$(id);i.scrollIntoView({block:'center'});i.focus({preventScroll:true})},30)};
// k, page, title, how to earn it, why it's worth doing, button, where it goes, how much is there. "of" is how many it takes.
const S=[
 {k:'first',p:0,t:'Add your first find',how:'Any rock counts. The one by the back door is fine.',why:'Most collections start with a rock nobody can name. Yours is allowed to as well.',b:'Add a find',go:()=>A.go('add'),q:all(()=>true)},
 {k:'photo',p:0,t:'Get a good look',how:'Give a rock a photo. Shade beats sun, and plain paper beats a carpet.',why:'Bright sun makes glare that hides the color. Shade shows what’s really there.',b:'Add a photo',go(){const r=newest(r=>!(r.photos||[]).length);r?openOn(r,'photos',true):A.go('add')},q:all(r=>(r.photos||[]).length)},
 {k:'name',p:0,t:'Name that rock',how:'Give one a name. If you don’t know it, answer a few questions and pick the closest.',why:'You can change a name later. Museums do it all the time.',b:'Help me name one',go:()=>nameIt(newest(r=>!named(r))?.id),q:all(named)},
 {k:'place',p:0,t:'Put it on the map',how:'Save a rock with where it came from, and when.',why:'You’ll forget sooner than you think. A label with a place on it is what turns a rock into a record.',b:'Fill in where',go(){const r=newest(r=>!r.where||!r.date);r?field(r,!r.where?'fWhere':'fDate'):A.go('add')},q:all(r=>r.where&&r.date)},
 {k:'tools',p:0,t:'Roll out your tools',how:'Tell the app three things you own. A magnet and a penny count.',why:'Care guides will then say when you already have the right tool, and which ones to keep away from stone.',b:'Pick my tools',go:()=>A.go('tools'),of:3,q:()=>toolList()},
 {k:'test',p:0,t:'Run a home test',how:'Pick a rock and look at how it shines. That’s test one, done.',why:'The magnet test and the shine test leave no mark. The scratch tests do, so use a hidden spot, and skip them on fossils, arrowheads and polished pieces.',b:'Start the tests',go(){const r=newest(r=>!tests(r).length)||newest();r?testOn(r):openOn(null)},q:all(r=>tests(r).length)},

 {k:'crystal',p:1,t:'Find a crystal',how:'Save something from the “Mineral / crystal” group. Quartz is the usual first one.',why:'Quartz grows six-sided points. Count the sides on yours.',b:'Add a find',go:()=>A.go('add'),q:all(r=>r.type==='Mineral / crystal'&&named(r))},
 {k:'fossil',p:1,t:'Find a fossil',how:'Save a fossil. Shells, teeth, leaves and wood all count.',why:'Gray limestone in a creek bed or a building wall is often full of tiny sea shells. Keep fossils out of the tumbler. It grinds them away.',b:'Add a find',go:()=>A.go('add'),q:all(r=>r.type==='Fossil'&&named(r))},
 {k:'each',p:1,t:'One of each',how:'Have a rock, a crystal and a fossil, all at once.',why:'A mineral is one thing all the way through. A rock is a mix of them. A fossil used to be somebody.',b:'See my finds',go:()=>A.go('collection'),of:3,q:c=>['Rock','Mineral / crystal','Fossil'].map(t=>c.mine.find(r=>(r.type||'Rock')===t&&named(r))).filter(Boolean)},
 {k:'five',p:1,t:'Fill a pocket',how:'Save five finds.',why:'Five is also about when your pockets start to sag. Bring a bag.',b:'Add a find',go:()=>A.go('add'),of:5,q:all(()=>true)},
 {k:'colors',p:1,t:'Collect five colors',how:'Fill in the color on your finds until you have five different ones.',why:'Tiny bits of metal do most of the coloring. Iron alone makes red, brown, yellow, green and purple.',b:'Fill in a color',go:()=>field(newest(r=>!r.color)||newest(),'fColor'),of:5,n:c=>A.colors(c.mine),q:all(r=>r.color)},
 {k:'places',p:1,t:'Three different places',how:'Save rocks that came from three different places. Shops count.',why:'Always ask first. Many parks don’t allow collecting, and some let you take a handful.',b:'See my places',go(){A.go('stamps');setTimeout(()=>$('visa3')?.scrollIntoView({block:'start'}),30)},of:3,q:()=>places().filter(p=>p.real.length).map(p=>p.real[0])},
 {k:'stored',p:1,t:'A place for each',how:'Write down where you keep three of your finds. “Blue bowl” is a real answer.',why:'Hard stones scratch soft ones, so quartz and fluorite shouldn’t share a pocket or a jar.',b:'Fill one in',go:()=>field(newest(r=>!r.stored)||newest(),'fStored'),of:3,q:all(r=>r.stored)},
 {k:'shelf',p:1,t:'Twenty-five and counting',how:'Save twenty-five finds.',why:'At this point it’s a collection. You may tell people.',b:'Add a find',go:()=>A.go('add'),of:25,q:all(()=>true)},

 {k:'notes',p:2,t:'Write a field note',how:'Add a note to a find: who you were with, what the weather did, what you thought it was.',why:'In ten years the note is the part you’ll be glad you kept.',b:'Write a note',go:()=>field(newest(r=>!r.notes)||newest(),'fNotes'),q:all(r=>String(r.notes||'').replace(/^Named with the question helper[^.]*\./,'').trim().length>9)},
 {k:'measure',p:2,t:'Measure up',how:'Pick a size for one of your finds, or weigh it.',why:'Size and weight tell the tumbler page how full a barrel is.',b:'Add a size',go:()=>field(newest(r=>!(+r.psize>0||+r.pwt>0))||newest(),'fSize'),q:all(r=>+r.psize>0||+r.pwt>0)},
 {k:'detective',p:2,t:'All four tests',how:'Do all four home tests on one rock: shine, magnet, streak and hardness.',why:'Streak is the color of a rock’s powder. It can be a surprise: silvery hematite leaves a red line. Streak and hardness leave a mark, so skip them on fossils, polished pieces and nice crystal faces.',b:'Start the tests',go:()=>S.find(s=>s.k==='test').go(),of:4,n:c=>Math.max(0,...c.mine.map(r=>tests(r).length)),q:all(r=>tests(r).length===4)},
 {k:'wish',p:2,t:'Make a wish',how:'Put something on your wishlist that you’d love to find.',why:'It’s easier to spot a thing once you know its name.',b:'Open my wishlist',go:()=>A.go('wishlist'),q:c=>c.wishes},
 {k:'granted',p:2,t:'Wish granted',how:'Find something from your wishlist and mark it found.',why:'No hurry on this one.',b:'Open my wishlist',go:()=>A.go('wishlist'),q:c=>c.wishes.filter(w=>w.found)},
 {k:'tumbler',p:2,t:'Run a first load',how:'Put rocks in a tumbler and track them here. It tells you when to check each step.',why:'Only tumble hard, solid stones of about the same hardness. Never fossils, soft stones or anything metallic. Goggles on when you open it, and open it slowly. And never pour the used grit down a drain. It sets like cement.',b:'Open the tumbler',go:()=>A.showTumbler(),q:all(wasTum)},
 {k:'polished',p:2,t:'Get one shiny',how:'Have one find marked “Polished”.',why:'If you cut, grind or sand, keep the stone wet and wear a dust mask and goggles. Stone dust can scar your lungs.',b:'Open the bit guide',go:()=>A.go('bits'),q:all(r=>r.stage==='Polished')},
 {k:'backup',p:2,t:'Make a safe copy',how:'Back up your collection to a file.',why:'Your rocks are kept in this app, on this device, and deleting the app deletes them too. If the phone goes in the creek, the file is what’s left.',b:'Back it up',go:()=>A.toUtil('backupBox'),q:()=>A.lastBackup()?[{created:A.lastBackup()}]:[]}
];
const PAGES=['First steps','Out collecting','Field craft'];
function toolList(){const d=window.toolbox?.dump()||{};return(window.toolbox?.items()||[]).filter(x=>x.n===null||x.n>0).map(x=>({created:+d[x.id]?.updated||Date.now()})).sort((a,b)=>a.created-b.created)}
function places(){ // every place in the collection, real finds and samples kept apart
  const m=new Map();for(const r of A.rocks()){const w=String(r.where||'').trim();if(!w)continue;const k=norm(w);if(!m.has(k))m.set(k,{k,name:w,real:[],demo:[]});m.get(k)[r.demo?'demo':'real'].push(r)}
  const day=r=>r.date||'9999';for(const p of m.values())p.real.sort((a,b)=>day(a)<day(b)?-1:day(a)>day(b)?1:(+a.created||0)-(+b.created||0));
  return[...m.values()].sort((a,b)=>b.real.length-a.real.length||b.demo.length-a.demo.length||a.name.localeCompare(b.name));
}
function work(){ // the state of every stamp, right now
  const c={mine:[...A.mine()].sort((a,b)=>(+a.created||0)-(+b.created||0)),wishes:[...A.wishes()].filter(w=>w.kind!=='tool').sort((a,b)=>(+a.created||0)-(+b.created||0))},o={};
  for(const s of S){const l=s.q(c),of=s.of||1,n=Math.min(of,s.n?s.n(c):l.length),got=n>=of,by=got?l[Math.min(l.length,s.n?1:of)-1]:null;o[s.k]={...s,of,n,got,by,at:got?(st.seen?.[s.k]||by?.created||Date.now()):0}}
  return o;
}
const count=w=>S.filter(s=>w[s.k].got).length;
const placesGot=()=>places().filter(p=>p.real.length).length;
const nextUp=w=>S.filter(s=>!w[s.k].got);

// see what's new since last time, and press it into the page
function check(quiet){
  if(!settled)return;const w=work(),now={},fresh=[];
  for(const s of S)if(w[s.k].got){now[s.k]=st.seen?.[s.k]||(st.seen?Date.now():w[s.k].at);if(st.seen&&!st.seen[s.k])fresh.push({t:s.t,k:s.k})}
  for(const p of places())if(p.real.length){const k='p:'+p.k;now[k]=st.seen?.[k]||Date.now();if(st.seen&&!st.seen[k])fresh.push({t:p.name,p:p.name})}
  const same=st.seen&&JSON.stringify(Object.keys(now).sort())===JSON.stringify(Object.keys(st.seen).sort());st.seen=now;if(!same)keep();
  if(fresh.length&&!quiet&&st.game&&A.page()!=='welcome')land(fresh);
}
let popT=0,landT=0,queue=[];
function land(more){ // a restore or a first photo can earn several at once, so wait a beat and show them together
  queue.push(...more);clearTimeout(landT);landT=setTimeout(()=>{const w=work(),l=queue.filter(x=>!x.k||w[x.k].got);queue=[];if(l.length&&st.game&&A.page()!=='welcome')press(l)},450);
}
function press(l){
  const b=$('stampPop');b.innerHTML='';const s=l[0],w=work();
  b.append(html('span','pressed',s.k?stampArt.mission(s.k,{date:inkDate(w[s.k].at)}):placeStamp(s.p)));
  const t=el('div');t.append(el('b',null,l.length>1?`${l.length} new stamps`:'New stamp'),el('span',null,l.length>1?l.slice(0,3).map(x=>x.t).join(', ')+(l.length>3?' and more':''):s.t));
  b.append(t,btn(l.length>1?'See them':'See it','',()=>{hidePop();if(l.length>1)A.go('stamps');else if(s.k)showStamp(s.k);else openPlace(s.p)}));
  b.classList.remove('hidden');A.dodge(b,true);clearTimeout(popT);popT=setTimeout(hidePop,7000);
}
const hidePop=()=>$('stampPop').classList.add('hidden');
const placeOf=n=>places().find(p=>p.k===norm(n))||{k:norm(n),name:n,real:[],demo:[]};
function placeStamp(name,o={}){const p=placeOf(name),got=p.real.length>0;return stampArt.place(p.name,{date:o.date||(got?inkDate(p.real[0].date||p.real[0].created):''),ghost:!got&&!o.show,sub:o.sub??(got?many(p.real.length,'FIND').toUpperCase():''),label:o.label})}

// ---------- one pop-up for everything here ----------
let back=null;
function sheet(title,fill,bare){ // bare: what's inside has its own title and close button
  const o=$('passOv'),s=$('passSheet');back=document.activeElement;s.innerHTML='';const h=el('div','phead'),t=el('h2',null,title);t.id='passTitle';h.append(t,html('button','close','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'));
  h.lastChild.type='button';h.lastChild.setAttribute('aria-label','Close');h.lastChild.addEventListener('click',close);s.append(h);if(bare){h.className='hush';h.lastChild.remove();t.tabIndex=-1}fill(s);o.classList.remove('hidden');document.body.style.overflow='hidden';s.scrollTop=0;h.lastChild.focus({preventScroll:true});
}
function close(){$('passOv').classList.add('hidden');$('passSheet').innerHTML='';if($('ov').classList.contains('hidden'))document.body.style.overflow='';if(back?.isConnected)back.focus({preventScroll:true})}

function showStamp(k){
  const x=work()[k];sheet(x.t,s=>{
    const big=html('div','bigstamp',stampArt.mission(k,{date:peek&&!x.got?'EXAMPLE':inkDate(x.at),ghost:!x.got&&!peek}));if(x.got)big.classList.add('pressed');s.append(big);
    if(x.got){const p=el('p','earned');p.append(el('b',null,'Stamped '+longDate(x.at)));if(x.by?.name&&x.by.id){p.append(' with ');p.append(btn(x.by.name,'inline',()=>{const r=A.mine().find(y=>y.id===x.by.id);close();if(r)A.openSheet(r);else A.go('wishlist')}))}s.append(p)}
    else s.append(el('p','how',x.how));
    if(!x.got&&x.of>1)s.append(bar(x));
    const w=el('div','why');w.append(el('b',null,'Worth knowing'),el('p',null,x.why));s.append(w);
    s.append(btn(x.got?(k==='shelf'||k==='five'||k==='first'?'Add another':x.b):x.b,x.got?'wide':'pri wide',()=>{close();x.go()}));
  });
}
function bar(x){const d=el('div','prog');d.setAttribute('role','img');d.setAttribute('aria-label',`${x.n} of ${x.of}`);const t=el('i');if(x.of<=8)for(let i=0;i<x.of;i++)t.append(el('u',i<x.n?'on':''));else{t.className='solid';const u=el('u','on');u.style.width=x.n/x.of*100+'%';t.append(u)}d.append(t,el('span',null,`${x.n} of ${x.of}`));return d}

// ---------- the name helper (detective.js) ----------
function detective(host,pick){
  if(!window.detective?.mount){host.append(el('p','how','The question helper didn’t load. You can still type a name, or run the home tests on any saved rock.'),btn('Close','wide',close));return}
  const b=el('div','det');host.append(b);window.detective.mount(b,{onPick:v=>pick({...v,name:v.id==null?'Not sure':v.name,notes:v.id==null?v.why:'Named with the question helper'+(v.confidence?` (${v.confidence.toLowerCase()})`:'')+'.'}),onClose:close});
}
function nameIt(id){ // id: a saved rock that needs a name, and the answer goes straight onto it. Without one, the answer opens a new entry
  const r=id&&A.rocks().find(x=>x.id===id);
  sheet('Name that rock',s=>{
    if(r){const h=el('div','whorock'),ph=(r.photos||[])[0];if(ph){const i=el('img');i.src=A.pic(ph);i.alt='';h.append(i)}else h.append(el('span','norock'));const t=el('div');t.append(el('b',null,named(r)?r.name:'No name yet'),el('span',null,'Your answer goes on this one.'));h.append(t,html('button','close','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'));h.lastChild.type='button';h.lastChild.setAttribute('aria-label','Close');h.lastChild.addEventListener('click',close);s.append(h)}
    detective(s,async v=>{close();
      if(r){try{const n=await A.nameRock(r.id,v,true);setTimeout(()=>A.openSheet(A.rocks().find(x=>x.id===r.id)||n),60)}catch{A.toast('That didn’t save. Try again.',5000)}return}
      A.openSheet(null);A.fillName(v);setTimeout(()=>{A.openSec('details');$('fName').scrollIntoView({block:'center'});$('saveMsg').textContent=(v.name==='Not sure'?'A mystery rock is worth keeping. ':'')+'This isn’t saved yet. Tap Save to keep it.'},40)});
  },true);
}
const quickSaved=(line,id)=>{const row=el('div','acts qname');row.append(btn('Help me name it','',()=>nameIt(id)),btn('Open it','',()=>{const r=A.rocks().find(x=>x.id===id);if(r)A.openSheet(r)}),btn('Remove it','danger',e=>{const r=A.rocks().find(x=>x.id===id);if(r)A.askDelete(r,e.currentTarget)}));line.parentNode.after(row);row.firstChild.dataset.main=1};

// ---------- the sign they scanned ----------
// "at-copper-creek" -> "Copper Creek". Letters, digits and hyphens only, and always shown as text. Anything else gets the plain greeting.
// "bob--s" means Bob's, and a word with a capital inside, like McKinley, is kept as written.
const CAPS=/^(nc|sc|ga|tn|va|wv|ky|ny|nj|tx|az|nm|nv|llc|usa|ii|iii|iv)$/i,SMALL=/^(of|the|and|at|in|on)$/i;
function spotName(hash){
  let raw=String(hash||'').replace(/^#?at-/i,'');try{raw=decodeURIComponent(raw)}catch{return''}
  raw=raw.trim().replace(/[\s_+]+/g,'-');if(/[^a-z0-9-]/i.test(raw)||!/[a-z]/i.test(raw))return'';
  const mixed=/[a-z]/.test(raw),w=raw.replace(/([a-z0-9])--s(?=-|$)/gi,'$1’s').split('-').filter(Boolean);if(w.some(x=>x.length>22))return'';
  const l=w.map((x,i)=>CAPS.test(x)?x.toUpperCase():i&&SMALL.test(x)?x.toLowerCase():mixed&&/[A-Z]/.test(x.slice(1))?x:/^mc[a-z]{3,}$/i.test(x)?'Mc'+x[2].toUpperCase()+x.slice(3).toLowerCase():x[0].toUpperCase()+x.slice(1).toLowerCase());
  while(l.length>1&&(l.join(' ').length>40||SMALL.test(l.at(-1))))l.pop();
  return l.join(' ');
}
const slug=n=>{ // the other way round: what goes in the code for a spot's name
  const w=String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/(\w)['’]s\b/gi,'$1--s').replace(/['’.]/g,'').replace(/[^a-z0-9-]+/gi,'-').replace(/^-+|-+$/g,''),shout=!/[a-z]/.test(w);
  let o=w.split(/(?<!-)-(?!-)/).map(x=>!shout&&/[A-Z]/.test(x.slice(1))?x:x.toLowerCase()).join('-');while(o.length>60&&/-/.test(o))o=o.replace(/-+[^-]*$/,'');return o||'your-spot';
};
const STAY=20*36e5; // a sign fills in its place for the rest of the day. After that the app asks instead of guessing
function arrive(hash){
  const name=spotName(hash);try{history.replaceState(null,'','#home')}catch{}
  if(!name)return;st.spot={name,on:true,at:Date.now()};if(st.draft&&!st.draft.where)st.draft.where=name;keep();if(booted){A.whereChanged();draw();A.go(!st.done&&!st.skip&&!A.mine().length?'welcome':'home')}
}
const where=()=>st.spot?.on&&Date.now()-(+st.spot.at||0)<STAY?st.spot.name:'';
const lastSpot=()=>st.spot?.name||'';
function leave(){if(!st.spot)return;st.spot.on=false;keep();A.whereChanged();draw()}
const savedAt=w=>{if(st.spot?.on&&w!=null&&norm(w)!==norm(st.spot.name)){st.spot.on=false;keep();setTimeout(A.whereChanged,0)}};

// the same true words about storage, wherever they're needed
const KEPT=()=>window.appStore?.temporary?.()?window.appStore.inApp()?'The app couldn’t open its storage, so nothing can be saved right now. Close the app, open it again, and don’t delete it.':'This browser isn’t keeping what you add, so it will all be gone when you close it. Open the app in a normal window instead.':'Your rocks are kept in this app, on this device. Deleting the app deletes them too, so save a backup copy now and then.';
const ASKS=()=>A?.ai()?' If you ask for a name from a photo, that photo is sent to Claude. The app asks you first.':'';
function bring(){if(!st.done)st.skip=true;keep();A.toUtil('backupBox');A.toast('Pick the zip file named rock-collection-backup.',6000);$('rsFile').click()}

// ---------- home ----------
const BADGES=[['fossil','Ammonite'],['crystal','Crystal'],['trilo','Trilobite'],['gem','Gem'],['hammers','Hammers'],['peak','Mountain'],['compass','Compass'],['shore','Shore']];
const INK=['garnet','violet','graphite','cobalt','teal','magenta','garnet','cobalt'];
const badge=(k=st.badge)=>{const i=Math.max(0,BADGES.findIndex(b=>b[0]===k));return`<span class="badge ink-${INK[i]}">${stampArt.art(BADGES[i][0],100)}</span>`};
function mrz(w){
  const N=(st.name||'ROCKHOUND').normalize('NFD').toUpperCase().replace(/[^A-Z0-9 ]+/g,'').trim().replace(/ +/g,'<').slice(0,20)||'ROCKHOUND',d=new Date(st.issued||Date.now()),p2=x=>String(x).padStart(2,'0'),n=A.mine().length;
  return('P<ROK'+N+'<'.repeat(40)).slice(0,36)+'\n'+(`${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}<FINDS${String(n).padStart(3,'0')}<STAMPS${p2(count(w)+placesGot())}`+'<'.repeat(40)).slice(0,36);
}
function drawHome(){
  const w=work(),n=count(w),mine=A.mine(),demo=A.rocks().length-mine.length;
  $('idBadge').innerHTML=badge();$('idName').textContent=st.name||'No name yet';$('idSince').textContent=st.issued?'Issued '+longDate(st.issued):'Tap the badge to fill this in';
  $('sStamps').textContent=n+placesGot();$('mrz').textContent=mrz(w);$('mrz').classList.toggle('hidden',!st.name&&!st.badge);
  // the welcome, if it isn't finished
  const g=$('hGuide');g.innerHTML='';
  if(!st.done&&!st.hideGuide){const names=['the cover','your first rock','your name and badge','your tools','the look around'],c=el('div','card soft guidec');
    c.append(html('span','tick',stampArt.art('hammers',54)),html('div','',`<b>${st.step>0?'Pick up the welcome tour':'New here? Take the tour'}</b><span>${st.step>0?`You left off at ${names[st.step]}. ${many(5-st.step,'step')} to go.`:'Two minutes. Add a rock, pick your tools, see what’s where.'}</span>`));
    const a=el('div','acts');a.append(btn('Not now','',()=>{st.hideGuide=true;keep();draw();A.toast('It’s under Kit and Settings whenever you want it.',4500)}),btn(st.step>0?'Carry on':'Show me','pri',()=>A.go('welcome')));c.append(a);g.append(c)}
  // where they are
  const p=$('hSpot');p.innerHTML='';
  if(where()){const x=placeOf(where()),c=el('div','card spotc');c.append(html('span','sm gm'+(x.real.length?' inked':''),placeStamp(x.name)));
    const t=el('div');t.append(el('b',null,'You’re at '+x.name),el('span',null,x.real.length?`${many(x.real.length,'find')} from here so far. New ones get this place filled in.`:'New finds get this place filled in for the rest of today.'));c.append(t);
    const a=el('div','acts');a.append(btn('I’ve left','',()=>{leave();A.toast('OK. New finds won’t get that place filled in.',4000)}),btn('See this spot','',()=>openPlace(x.name)));c.append(a);p.append(c)}
  // next mission
  const m=$('hMission');m.innerHTML='';
  if(st.game){const up=nextUp(w),x=up[0]&&w[up[0].k];
    if(x){m.append(html('div','rhead',`<h2>Next stamp</h2><a href="#stamps">All ${S.length}</a>`));const c=el('div','card mission');c.append(html('button','mstamp',stampArt.mission(x.k,{ghost:true})));c.firstChild.type='button';c.firstChild.setAttribute('aria-label','About this stamp');c.firstChild.addEventListener('click',()=>showStamp(x.k));
      const t=el('div');t.append(el('b',null,x.t),el('span',null,x.how));if(x.of>1)t.append(bar(x));c.append(t,btn(x.b,'pri wide',x.go));m.append(c);
      if(up[1]){const o=el('div','also');o.append(el('span',null,'Or try'));up.slice(1,4).forEach(y=>o.append(btn(y.t,'chip',()=>showStamp(y.k))));m.append(o)}}
    else m.append(html('div','card soft','<b>Every stamp in the book.</b><span>That’s all of them. New places still get their own, so keep digging.</span>'))}
  // newest stamps
  const h=$('hStamps');h.innerHTML='';const got=[...S.filter(s=>w[s.k].got).map(s=>({k:s.k,at:w[s.k].at,t:s.t})),...places().filter(x=>x.real.length).map(x=>({p:x.name,at:st.seen?.['p:'+x.k]||x.real[0].created||0,t:x.name}))].sort((a,b)=>b.at-a.at).slice(0,8);
  if(st.game&&got.length){h.append(html('div','rhead','<h2>Newest stamps</h2><a href="#stamps">Open passport</a>'));const r=el('div','srow2 visa v2');got.forEach(x=>{const b=html('button','slot inked',x.k?stampArt.mission(x.k,{date:inkDate(x.at)}):placeStamp(x.p));b.type='button';b.setAttribute('aria-label',x.t);b.style.setProperty('--tilt',(x.k?stampArt.tilt(x.k):stampArt.placeTilt(x.p))+'deg');b.addEventListener('click',()=>x.k?showStamp(x.k):openPlace(x.p));r.append(b)});h.append(r)}
  // a safe copy, once there's something to lose
  const u=$('hNudge');u.innerHTML='';
  if(mine.length>=(where()?3:5)&&!A.lastBackup()&&!(st.later>Date.now())){const c=el('div','card soft');c.append(html('b','',`You have ${mine.length} finds. Time for a safe copy?`),el('span',null,KEPT()+' It’s one file you can keep anywhere.'));const a=el('div','acts');a.append(btn('In a week','',()=>{st.later=Date.now()+7*864e5;keep();draw()}),btn('Back it up','pri',()=>A.toUtil('backupBox')));c.append(a);u.append(c)}
  // an empty drawer still has something to do
  const box=$('homeEmpty');box.innerHTML='';if(!mine.length&&!demo){box.append(html('p','','Want to see it full first?'),btn('Look around with sample rocks','',samples),btn('Had this before? Bring your rocks back','inline',bring))}
  $('homeFoot').classList.toggle('hidden',false);
}

// ---------- the stamp pages ----------
const slot=(svg,tilt,label,got,f,cap)=>{const b=html('button','slot'+(got?' inked':''),svg);b.type='button';b.setAttribute('aria-label',label);b.style.setProperty('--tilt',tilt+'deg');b.append(el('span','cap',cap));b.addEventListener('click',f);return b};
function drawStamps(){
  const x=$('stampBox'),w=work(),n=count(w),pl=places();x.innerHTML='';
  const h=el('div','shead');h.append(html('div','',`<h2>${st.name?esc(st.name)+(/s$/i.test(st.name)?'’':'’s')+' passport':'Your passport'}</h2><p class="lead">${n?`${many(n+placesGot(),'stamp')}: ${n} of the ${S.length} jobs${placesGot()?`, and ${many(placesGot(),'place')}`:''}.`:'No stamps yet. The first one takes about a minute.'}${st.game?' Tap a stamp to see what it’s for.':''}</p>`));x.append(h);
  if(!st.game){const c=el('div','card soft');c.append(html('b','','Stamps are turned off'),html('span','','Nothing was lost. They’re worked out from your finds, so they come right back.'),btn('Turn stamps on','pri wide',()=>{setGame(true);drawStamps()}));x.append(c);return}
  if(peek)x.append(peekBar());
  const book=el('div','book');
  PAGES.forEach((t,i)=>{const l=S.filter(s=>s.p===i),v=el('section','visa v'+(i+1));v.id='visa'+i;v.append(html('div','vhead',`<h3>${t}</h3><span>${l.filter(s=>w[s.k].got).length} of ${l.length}</span>`));const g=el('div','slots');
    l.forEach(s=>{const y=w[s.k],show=y.got||peek;g.append(slot(stampArt.mission(s.k,{date:y.got?inkDate(y.at):'EXAMPLE',ghost:!show}),stampArt.tilt(s.k),`${s.t}. ${y.got?'Stamped '+longDate(y.at):'Not yet'}`,show,()=>showStamp(s.k),s.t+(!y.got&&y.of>1&&y.n?` (${y.n} of ${y.of})`:'')))});v.append(g,el('small','pno',String(i*2+4).padStart(2,'0')));book.append(v)});
  const v=el('section','visa v2 vplaces');v.id='visa3';v.append(html('div','vhead',`<h3>Places you’ve been</h3><span>${pl.filter(p=>p.real.length).length}</span>`),el('p','vnote','Every place you get a rock from has its own stamp. It’s made from the place’s name, so no two spots look quite the same.'));
  const g=el('div','slots'),list=[...pl];if(where()&&!pl.some(p=>p.k===norm(where())))list.unshift(placeOf(where()));
  list.slice(0,60).forEach(p=>{const got=p.real.length>0,b=slot(placeStamp(p.name,peek&&!got?{show:true,date:'EXAMPLE'}:{}),stampArt.placeTilt(p.name),`${p.name}. ${got?many(p.real.length,'find'):p.demo.length?'Samples only':'No finds yet'}`,got||peek,()=>openPlace(p.name),got?p.name:p.demo.length?p.name+' (samples)':p.name+' (add a find)');g.append(b)});
  if(!list.length){if(peek)g.append(slot(stampArt.place('Copper Creek Gem Mine',{date:'EXAMPLE',sub:'3 FINDS'}),-4,'Example place stamp',true,()=>openPlace('Copper Creek Gem Mine'),'Copper Creek Gem Mine (example)'));else g.append(slot(stampArt.place('Your next place',{ghost:true}),4,'No places yet. Add a find',false,()=>A.go('add'),'Add a find with a place'))}
  v.append(g,el('small','pno','10'));book.append(v);x.append(book);
  const a=el('div','acts');if(!peek)a.append(btn('Peek at a full passport','',()=>{peek=true;drawStamps();scrollTo(0,0)}));a.append(btn('Change my name or badge','',editWho));x.append(a);
  x.append(html('p','msg','Stamps come from what’s in your collection. Take a rock out and its stamp goes with it. Put it back and the stamp returns.'));
}
const peekBar=()=>{const c=el('div','card soft peekc');c.append(html('b','','This is an example, not your passport'),html('span','','Stamps marked EXAMPLE haven’t been earned.'),btn('Back to mine','pri wide',()=>{peek=false;drawStamps();scrollTo(0,0)}));return c};

// ---------- one place ----------
function openPlace(n){view=n;st.view=n;keep();if(A.page()==='spot'){drawPlace();scrollTo(0,0)}else A.go('spot')}
const HUNT=['Something with a stripe all the way around it','A rock that’s heavier than it looks','Anything that sparkles when you tilt it','A rock with a hole in it','Something smooth that nobody polished','Two different colors in one rock','A flat face that looks cut but isn’t','The ugliest one here. Wash it, then decide','Something you can see light through','A rock the color of your shirt'];
function drawPlace(){
  const x=$('spotBox'),name=view||st.view||where()||'Copper Creek Gem Mine',p=placeOf(name),got=p.real.length,here=norm(where())===p.k;x.innerHTML='';
  const c=el('section','visa v3 place1');c.append(html('div','bigstamp gm'+(got?' pressed':''),placeStamp(p.name,peek&&!got?{show:true,date:'EXAMPLE'}:{})));
  c.append(el('h2',null,p.name),el('p','lead',got?`${many(got,'find')} from here. The first was ${p.real[0].name&&named(p.real[0])?p.real[0].name:'a rock with no name yet'}${p.real[0].date?', on '+longDate(p.real[0].date):''}.`:p.demo.length?'These finds are samples, so the stamp stays empty.':'No finds from here yet. The first one gets you this stamp.'));
  c.append(btn('Add a find from here','pri wide',()=>{if(!here){st.spot={name:p.name,on:true,at:Date.now()};keep();A.whereChanged()}A.go('add')}));x.append(c);
  const l=[...p.real,...p.demo].sort((a,b)=>(+b.created||0)-(+a.created||0));
  if(l.length){const h=html('div','rhead','<h2>From here</h2>'),s=el('a',null,'Search and filter');s.href='#collection';s.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();A.where(p.real[0]?.where||p.demo[0].where)});h.append(s);x.append(h);const g=el('div','recent');l.forEach(r=>g.append(A.mini(r)));x.append(g)}
  const d=Math.floor(Date.now()/864e5),t=el('div','tbox hunt');t.append(html('h3','','While you’re looking'));const u=el('ul');for(let i=0;i<3;i++)u.append(el('li',null,HUNT[(d+i*3)%HUNT.length]));t.append(u,el('p','msg','No stamp for these. Just good things to look for. Three new ones tomorrow.'));x.append(t);
  x.append(html('div','tbox','<h3>Before you dig</h3><ul><li>Ask what you’re allowed to keep. Every place has its own rule.</li><li>Goggles on before anyone hits a rock, and that includes the people watching.</li><li>Stay behind the ropes, out of any tunnel, and away from the bottom of steep banks.</li><li>On public land, leave arrowheads and bones where they are. It’s often the law.</li><li>Rinse dirt off in the bucket, not in a sink. Grit clogs drains.</li></ul>'));
  const a=el('div','acts');if(here)a.append(btn('I’ve left this place','',()=>{leave();drawPlace()}));a.append(btn('All my places','',()=>{A.go('stamps');setTimeout(()=>$('visa3')?.scrollIntoView({block:'start'}),30)}));x.append(a);
}

// ---------- the sign for people who run a rock spot ----------
const QR='<div class="qr" role="img" aria-label="Placeholder. The real QR code goes here"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 18V4H18M42 4H56V18M56 42V56H42M18 56H4V42"/></svg><b>QR code goes here</b><small>Placeholder. It won’t scan</small></div>';
// what each kind of spot would say. Nobody wants "from your bucket" on a park wall
const SPOTS={
 mine:{t:'Gem mine',q:'What did<br>you find?',add:'from your bucket',tag:'What’s in<br>your bucket?'},
 shop:{t:'Rock shop',q:'What’s<br>that rock?',add:'you picked out',tag:'What’s in<br>your bag?'},
 park:{t:'Park',q:'What rock<br>is that?',add:'with just a photo',photo:true},
 club:{t:'Club',q:'What’s<br>that rock?',add:'from your shelf',tag:'What’s<br>that rock?'}
};
function sign(kind,name,at='mine'){
  const n=esc(name),X=SPOTS[at]||SPOTS.mine,stamp=stampArt.place(name,{date:'YOUR DATE HERE',show:true});
  const steps=`<ol><li><span>${stampArt.art('photo',60)}</span><b>Scan it</b> with your phone’s camera</li><li><span>${stampArt.art('first',60)}</span><b>Add a rock</b> ${X.add}</li><li><span>${stampArt.art('name',60)}</span><b>Find out</b> what it might be</li></ol>`;
  const rays=`<svg class="rays" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${Array.from({length:15},(_,i)=>{const a=Math.PI*(i+.15)/15,b=Math.PI*(i+.6)/15;return`<path d="M200 210L${200-Math.cos(a)*420} ${210-Math.sin(a)*420}L${200-Math.cos(b)*420} ${210-Math.sin(b)*420}Z"/>`}).join('')}</svg>`;
  const hill='<svg class="hill" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70V44L46 20L78 36L132 4L176 34L214 16L262 46L310 12L352 38L400 22V70Z"/></svg>';
  if(kind==='tag')return`<div class="paper tag"><i class="hole"></i><p class="sname">${n}</p><h3>${X.tag||SPOTS.club.tag}</h3>${QR}<p class="sfoot">Scan it. Get some likely names, and this stamp.</p><div class="sst">${stamp}</div></div>`;
  if(kind==='card')return`<div class="paper cardp"><div class="left">${rays}<h3>Don’t lose track of a good rock.</h3><div class="sst">${stamp}</div></div><div class="right"><p class="sname">${n}</p>${QR}<p class="sfoot"><b>Scan to start a rock passport.</b> ${X.photo?'Photos only. Leave the rocks here.':'Keep a list of your rocks, get some likely names, and earn the stamp for this spot.'}</p></div></div>`;
  return`<div class="paper wallsign"><div class="top">${rays}<div class="emb">${stampArt.art('emblem',100)}</div><h3>${X.q}</h3>${hill}</div><div class="mid">${QR}<div class="sst">${stamp}</div></div>${steps}<p class="sfoot">${n}<span>${X.photo?'Photos only. Leave the rocks here.':'No sign-up. Saved in your phone’s browser.'}</span></p></div>`;
}
function drawSign(){
  const x=$('signBox'),s=st.sign||{};let kind=s.kind||'wall',at=SPOTS[s.at]?s.at:'mine',name=s.name||lastSpot()||'Copper Creek Gem Mine';x.innerHTML='';
  x.append(html('div','',`<h2>A sign for your rock spot</h2><p class="lead">For people who run a gem mine, rock shop, park or club. This is a preview, so you can see how one might look on your wall.</p>`));
  const f=el('div','f'),lb=el('label',null,'Name of the spot'),i=el('input');i.id='signName';lb.htmlFor=i.id;i.maxLength=40;i.autocomplete='off';i.value=name;f.append(lb,i);
  const group=(t,c)=>{const g=el('div','chips '+c);g.setAttribute('role','group');g.setAttribute('aria-label',t);return g},wh=group('What kind of spot','spots'),ch=group('Kind of sign','kinds'),stage=el('div','stage'),link=el('div','greet');
  const paint=()=>{if(SPOTS[at].photo&&kind==='tag')kind='wall';stage.innerHTML=sign(kind,name,at);for(const[g,v]of[[wh,at],[ch,kind]])[...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===v));ch.lastChild.classList.toggle('hidden',!!SPOTS[at].photo);
    const says=spotName('at-'+slug(name));link.innerHTML='';const p=el('p');p.append('The phone will say ',el('b',null,says?`“You’re at ${says}.”`:'a plain hello, because that name can’t go in a code.'));link.append(p);if(says&&norm(says)!==norm(name))link.append(el('p','msg','A code can only hold letters, numbers and hyphens, so long names get shortened and symbols drop out.'));
    st.sign={kind,at,name};keep()};
  for(const[k,o]of Object.entries(SPOTS)){const b=btn(o.t,'',()=>{at=k;paint()});b.dataset.k=k;wh.append(b)}
  for(const[k,t]of[['wall','Wall sign'],['card','Counter card'],['tag','Bag or bucket tag']]){const b=btn(t,'',()=>{kind=k;paint()});b.dataset.k=k;ch.append(b)}
  i.addEventListener('input',()=>{name=i.value.trim().slice(0,40)||'Your rock spot';paint()});
  x.append(f,wh,ch,stage,link,btn('See what a visitor sees after scanning','pri wide',()=>visitor(name)));
  x.append(html('div','tbox yes','<h3>What you’d be saying yes to</h3><ul><li>Scanning opens a page in the visitor’s browser. It says which spot they’re at and offers them a passport. It also says the app isn’t run by you.</li><li>Rocks they save that day get your spot filled in under “where it came from”, and the first one earns the stamp drawn from your name. They can change the place.</li><li>Their list and photos are kept in their own phone’s browser. You don’t see them, and neither do we. If someone opens the app inside Claude and has it name a photo, that photo goes to Claude.</li><li>It warns people before they wash, sand or tumble a rock known to be harmful or easy to ruin. It doesn’t know every rock, and any name it gives is a best guess.</li><li>No sign-up, and nothing to install.</li><li>It needs a phone signal or Wi-Fi to open, so check yours where the sign would hang.</li><li>Taking the sign down doesn’t affect anyone’s passport. The page itself is run by a couple, not a company, and works as long as they keep it online.</li></ul>'),html('div','tbox','<h3>Still to do before you print</h3><p class="msg">The code on this page is a placeholder. The real one gets made once the app has its final web address. Test a printed copy with two different phones before you put it up.</p>'));
  paint();
}
function visitor(name){sheet('After they scan',s=>{ // the real cover, just not tappable here
  s.append(el('p','msg','This is the page they land on. The buttons don’t work in this preview.'));const v=el('div','phone'),c=el('div','wel w0');c.inert=true;c.append(...cover(spotName('at-'+slug(name))||'',()=>{}));v.append(c);
  s.append(v,html('div','visa v2 vprev',`<div class="slots"><span class="slot inked" style="--tilt:-6deg">${stampArt.mission('first',{date:'EXAMPLE'})}</span><span class="slot inked" style="--tilt:5deg">${stampArt.place(name,{date:'EXAMPLE',sub:'1 FIND'})}</span></div><p>Their first rock earns a few stamps. One of them is yours.</p>`),btn('Close','wide',close));})}

// ---------- everything it can do ----------
function drawKit(){
  const x=$('kitBox');x.innerHTML='';
  x.append(html('div','',`<h2>Everything in the kit</h2><p class="lead">All of it, in plain words. Tap anything to go there.</p>`));
  const G=[
   ['New here?','garnet',[['hammers','Welcome tour',st.done?'Take it again. It won’t change what you’ve saved':'Add a rock, pick your tools, see what’s where',()=>{if(st.done)st.step=0;A.go('welcome')}],['stored',A.rocks().some(r=>r.demo)?'Clear the sample rocks':'Look around with sample rocks',A.rocks().some(r=>r.demo)?'Takes out the samples. Your own finds stay':'Fills the app with eight made-up finds. One tap clears them',()=>A.rocks().some(r=>r.demo)?clearSamples():samples()]]],
   ['Get rocks in','cobalt',[['photo','Snap one rock','One photo and it’s saved. Name it when you like',()=>{A.go('add');$('quickFile').click()}],['notes','Type one in','No photo needed',()=>{A.go('add');$('addBtn').click()}],['five','Add a pile at once','One photo for each rock',()=>more('batchBtn','batchBox')],['shelf','Many rocks in one photo','Lay them on white paper. The app cuts the picture up',()=>more('splitBtn','splitBox')]]],
   ['Work out what it is','teal',[['name','Name that rock','A few questions, then a short list of likely names',()=>{const l=A.mine().filter(r=>!named(r));l.length?whichRock('Name which rock?',r=>r.date?'Found '+A.niceDate(r.date):'Tap to name it',r=>nameIt(r.id),l,['One I haven’t saved yet',()=>nameIt()]):nameIt()}],...(A.ai()?[['detective','Identify from a photo','Claude gives three guesses and how sure it is',()=>A.go('identify')],['hammers','Keep It or Toss It','Out digging? One photo, and Claude says if it’s worth hauling home',()=>{A.go('identify');$('toss').scrollIntoView({block:'start'})}],['first','Most accurate ID','Four photos and some home tests, for the ones that matter',()=>{A.go('add');A.openBest()}]]:[]),['test','Home tests','Shine, magnet, streak and hardness, one step at a time',()=>whichRock('Test which rock?',r=>{const n=tests(r).length;return n?`${n} of ${A.tests.length} tests done`:'No tests yet'},testOn)],['fossil','Fact cards','Where to read about each rock',()=>whichRock('Read about which rock?',r=>ready.facts(r)?'Fact card':named(r)?'Links to read':'Needs a name first',r=>openOn(r,'facts'))]]],
   ['Look after it and shape it','magenta',[['polished','Clean, shape and polish','A care guide for each rock, and what would ruin it',()=>whichRock('Care for which rock?',r=>ready.guide(r)?'Full guide':'General advice',r=>openOn(r,'care'))],['tumbler','Tumbler tracker','What’s in the barrel, which step, when to check, and what not to mix',()=>A.showTumbler()],['tools','My tools','What you own, what it’s for, and which ones are safe on stone',()=>A.go('tools')],['measure','Bit guide','Rotary tool bits, by picture. What each one does, and how to use it safely',()=>A.go('bits')]]],
   ['Enjoy it','violet',[['colors','Search and filter','By name, color, place or stage. Small typos are fine',()=>A.search()],['gem','Photo gallery','Full screen, with a slideshow. Good on a TV',()=>A.openShow()],...(st.game?[['compass','Stamps and missions',`${count(work())} of ${S.length} so far`,()=>A.go('stamps')]]:[]),['places','Places you’ve been','Your finds, gathered by where they came from',()=>{A.go(st.game?'stamps':'spot');if(st.game)setTimeout(()=>$('visa3')?.scrollIntoView({block:'start'}),30)}],['wish','Wishlist','What you hope to find, and tools you want to buy',()=>A.go('wishlist')]]],
   ['Keep it safe and tidy','graphite',[...(A.ai()?[['photo','Sending photos to Claude',naming.said()==='yes'?'On. '+(naming.leftSay()?naming.leftSay()+' ':'')+'Tap to change':naming.said()==='no'?'Off. Your photos stay on your phone. Tap to change':'The app will ask before the first one',()=>naming.permit()]]:[]),['backup','Back it up','One file with every find and photo',()=>A.toUtil('backupBox')],['stored','Bring your rocks back','Had this app before, or got a new phone? Open your backup file',bring],['notes','Spreadsheet','Your list, for Excel, Numbers or Google Sheets',()=>A.toUtil('backupBox')],['granted','Undo','Takes back your last four changes, one at a time',()=>A.toUtil('undoBox')],['each','Duplicates','Finds two entries for the same kind of rock and joins them',()=>A.toUtil('dupBox')],['map','Missing info','Walks you through what’s blank',()=>A.toUtil('gapTbox')],['name','Finish later','Quick adds that still need a name',()=>{if(A.rocks().some(r=>r.later))A.toUtil('laterTbox');else A.toast('Nothing is waiting. Quick adds without a name show up here.',4500)}],['trilo','Settings','Colors, text size, what’s on the front page, stamps on or off',()=>A.go('setup')]]]
  ];
  for(const[t,ink,l]of G){const d=el('section','kgroup ink-'+ink);d.append(el('h3',null,t));const g=el('div','klist');l.forEach(([a,n,s,f])=>{const b=html('button','krow',`<span class="kic">${stampArt.art(a,44)}</span>`),z=el('span','ktx');b.type='button';z.append(el('b',null,n),el('small',null,s));b.append(z);b.addEventListener('click',f);g.append(b)});d.append(g);x.append(d)}
  const k=el('p','msg');k.append(el('b',null,'Where your rocks are kept: '),KEPT()+ASKS());x.append(k);
}
function more(b,box){A.go('add');$('moreAdd').open=true;if($(box).classList.contains('hidden'))$(b).click();setTimeout(()=>$(box).scrollIntoView({block:'center'}),60)}
async function samples(){await demoRocks.load();A.toast('Eight sample rocks are in. Look around.',4500);if(A.page()!=='home')A.go('home');scrollTo(0,0)}
async function clearSamples(){await demoRocks.clear();A.toast('Samples cleared. Your own finds weren’t touched.',4000);draw()}

// ---------- the wishlist and the workshop, dressed like the rest ----------
function wishEmpty(){
  const d=el('div','wishempty');d.append(html('div','gm',stampArt.mission('granted',{ghost:true})),el('b',null,'Nothing on it yet'),el('p',null,'Not sure what to wish for? Tap one to start.'));
  const c=el('div','also');for(const n of['Herkimer diamond','Geode','Shark tooth','Petrified wood','Tiger’s eye'])c.append(btn(n,'chip',()=>{$('wName').value=n;$('wName').focus();$('wForm').scrollIntoView({block:'center'})}));d.append(c);return d;
}
function dress(){
  const f=$('wForm'),v=el('section','visa v2 wishpage');f.before(v);v.append(html('span','wstamp gm',stampArt.mission('wish',{date:'ONE DAY'})),f);
  const stack=(title,l)=>{const s=el('div','kstack');for(const[n,a,ink]of l){const e=n[0]==='#'?document.querySelector(`[data-page=tidy] a.card[href="${n}"]`):$(n);if(!e)continue;if(!s.isConnected)e.before(s);s.append(e);e.classList.add('dressed','ink-'+ink);(e.querySelector('.uh')||e).prepend(html('span','kic',stampArt.art(a,44)))}};
  stack('',[['tumBox','tumbler','magenta'],['#tools','tools','magenta'],['#bits','measure','magenta']]);
  stack('',[['laterTbox','name','teal'],['backupBox','backup','cobalt'],['undoBox','granted','violet'],['dupBox','each','teal'],['gapTbox','map','garnet'],['#setup','trilo','graphite']]);
}

// ---------- the welcome ----------
let W={saved:'',ask:null,busy:'',line:null}; // the rock being added is kept in st.draft, so a reload can't lose it
function step(n){st.step=n;keep();drawWelcome();scrollTo(0,0);$('welBox').querySelector('h2,h1')?.focus({preventScroll:true})}
function finish(skip){if(skip)st.skip=true;else{st.done=true;st.step=0}if(!st.issued)st.issued=Date.now();keep();A.go('home');if(skip&&!st.hideGuide)A.toast('No problem. The tour is on your front page when you want it.',4500);draw()}
function drawWelcome(){
  const x=$('welBox'),n=st.step;x.innerHTML='';x.className='wel w'+n;
  if(n===0){x.append(...cover(where(),k=>{ // the closed passport
      if(k==='go'){const go=()=>step(1);if(calm())go();else{x.classList.add('opening');setTimeout(go,420)}}else if(k==='samples'){st.skip=true;keep();samples()}else if(k==='bring')bring();else finish(true)}));
    $('welBox').querySelector('h1').tabIndex=-1;return}
  const top=el('div','wtop'),pr=el('div','wprog');pr.setAttribute('role','img');pr.setAttribute('aria-label',`Step ${n} of 4`);for(let i=1;i<5;i++)pr.append(el('i',i<n?'did':i===n?'now':''));top.append(pr,btn('Skip the tour','plainb',()=>finish(true)));x.append(top);
  const p=el('div','visa wpage v'+(n%3+1)),head=(t,s)=>{const h=el('h2',null,t);h.tabIndex=-1;p.append(h);if(s)p.append(el('p','lead',s))},foot=(next,f,skip)=>{const a=el('div','wfoot');a.append(btn('Back','',()=>step(n-1)));if(skip)a.append(btn('Skip','',()=>step(n+1)));if(next)a.append(btn(next,'pri',f));x.append(a)};x.append(p);
  if(n===2){
    head('Who’s this passport for?','A first name or nickname is plenty. It stays on this device.');whoForm(p);
    const g=el('fieldset','gamef');g.append(html('legend','','How do you want to use it?'));
    for(const[v,t,s]of[[true,'With stamps and missions','Small jobs that show you around. Good for kids, and for grown-ups who like a list.'],[false,'Just the collection','No stamps, no missions. You can switch any time in Settings.']]){const l=html('label','',`<input type="radio" name="wgame"><span><b>${t}</b><small>${s}</small></span>`),i=l.firstChild;i.checked=st.game===v;i.addEventListener('change',()=>setGame(v));g.append(l)}
    p.append(g);foot('Next',()=>step(3),false);
  }else if(n===1){
    if(W.saved&&A.mine().some(r=>r.id===W.saved))stamped(p,foot);else rockForm(p,head,foot);
  }else if(n===3){
    head('What’s in your toolbox?','Tap what you own. Care guides will tell you when you already have the right thing. None of it is needed to start.');
    p.append(toolbox.picker(true));const m=el('div','toolm');p.append(m);const say=()=>{const k=toolList().length;m.innerHTML='';m.setAttribute('role','status');if(st.game&&k>=3){m.append(html('span','slot inked pressed',stampArt.mission('tools',{date:inkDate(st.seen?.tools||Date.now())})),el('p',null,`${many(k,'tool')}. That’s the Tool roll stamp.`))}else m.append(el('p',null,k?`${many(k,'tool')} so far.${st.game?` ${3-k} more for a stamp.`:''}`:'Your eyes and a penny are a fine start.'))};
    say();W.say=say;foot('Next',()=>step(4),false);
  }else{
    head('What’s where','Five buttons along the '+(innerWidth>=800?'top':'bottom')+'. That’s the whole app.');const l=el('div','where');
    for(const[a,ink,t,s,f]of[['fossil','garnet',st.game?'Passport':'Home',st.game?'The front page. Your next stamp and your newest finds':'The front page, with your newest finds','home'],['stored','violet','My finds','Every rock you’ve saved. Search, sort, open one to edit it','collection'],['photo','cobalt','Add','A photo or just a name. Ten seconds either way','add'],['name','teal','Identify','For when you’re holding something and have no idea','identify'],['tools','magenta','Kit','Everything else: tools, tumbler, care, wishlist, backup','kit']]){const b=html('button','krow ink-'+ink,`<span class="kic">${stampArt.art(a,44)}</span><span class="ktx"><b>${t}</b><small>${s}</small></span>`);b.type='button';b.addEventListener('click',()=>{st.done=true;keep();A.go(f)});l.append(b)}
    p.append(l,html('p','note',`<b>Where your rocks are kept.</b> ${esc(KEPT()+ASKS())}`));
    foot(st.game?'Open my passport':'Start',()=>finish(),false);
  }
}
function cover(at,on){
  const gone=window.appStore?.temporary?.(),c=el('div','coverbig');c.append(html('div','emb',stampArt.art('emblem',200)),html('h1','','Pocket of Rocks'),el('p','sub','Rockhound passport'));
  const t=el('div','wtext');t.append(el('p','hello',at?`You’re at ${at}.`:'Keep every rock you find, and work out what it might be.'),el('p',null,(at?'Keep the rocks you get here, and work out what they might be. ':'')+(gone?'No sign-up.':'No sign-up. Your rocks are kept in this app, on this device.')));
  if(gone)t.append(el('p','notkept','This browser isn’t keeping what you add, so it will be gone when you close it. Private windows do that. Open the app in a normal window to keep your rocks.'));
  const a=el('div','wacts');a.append(btn('Get my passport','pri wide',()=>on('go')),btn('Look around with sample rocks','ghostb wide',()=>on('samples')));
  const l=el('div','wlinks');l.append(btn('Skip this','plainb',()=>on('skip')),btn('Bring my rocks back','plainb',()=>on('bring')));a.append(l);if(at)a.append(el('p','notus',`Pocket of Rocks isn’t run by ${at}.`));
  return[c,t,a];
}
function whoForm(p){
  const f=el('div','f'),l=el('label',null,'Name'),i=el('input');i.id='whoName';l.htmlFor=i.id;i.maxLength=30;i.autocomplete='off';i.placeholder='Leave it blank if you like';i.value=st.name||'';i.addEventListener('input',()=>{st.name=i.value.trim().slice(0,30);keep();draw()});f.append(l,i);
  const b=el('fieldset','badges');b.append(html('legend','','Pick a badge'));BADGES.forEach(([k,t],n)=>{const y=html('button','ink-'+INK[n],stampArt.art(k,60));y.type='button';y.setAttribute('aria-label',t);y.title=t;y.setAttribute('aria-pressed',(st.badge||'fossil')===k);y.addEventListener('click',()=>{st.badge=k;keep();b.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z===y));draw()});b.append(y)});p.append(f,b);
}
function editWho(){sheet('Your name and badge',s=>{if(!st.issued){st.issued=Date.now();keep()}whoForm(s);s.append(btn('Done','pri wide',()=>{close();draw();page(A.page())}))})}
const fresh=()=>({id:'',name:'',type:'',where:where(),before:{...(st.seen||{})}});
// Whatever is in the first-rock form becomes a real, finished entry, so leaving this step any way at all loses nothing
let putting=null;
function commit(){return putting||=(async()=>{try{
  const d=st.draft,name=(d?.name||'').trim();if(!d||(!d.id&&!name&&!d.keep))return'';
  const o={name,type:d.type||(name?safe.type(name)||'Rock':''),where:(d.where||'').trim(),notes:name||d.keep?d.notes||'':'',care:name?d.care||'':''},line=W.line||el('p','msg');W.line=line;
  let id=d.id&&A.rocks().some(r=>r.id===d.id)?d.id:'';if(id)await A.nameRock(id,o);else id=await A.addFirst({...o,files:[]},line);
  if(o.where)savedAt(o.where);W.before=d.before||{};delete st.draft;keep();check(true);return id;
}finally{putting=null}})()}
const settle=async()=>{for(let i=0;i<60&&!A.ready();i++)await new Promise(z=>setTimeout(z,150));if(!A.ready())throw new Error('slow')};
async function snapped(files,apart){ // a photo is saved the moment it arrives, before anything is typed
  const d=st.draft;W.ask=null;W.err='';W.busy=files.length>1?'Saving your photos…':'Saving your photo…';drawWelcome();
  try{await settle();W.line=el('p','msg');const w=d.where.trim();
    if(d.id&&!apart)await A.morePhotos(d.id,files);
    else{d.id=await A.addFirst({files:apart?files.slice(0,1):files,name:'',where:w},W.line);keep();
      if(apart)for(const f of files.slice(1)){await A.addFirst({files:[f],name:'',where:w});d.more=(d.more||0)+1;keep()}}
  }catch{W.err=d.id?'Some of those photos didn’t save. Try them again.':'That photo couldn’t be saved. Try another one, or type a name instead.'}
  W.busy='';if(A.page()==='welcome'&&st.step===1){drawWelcome();$('welName')?.closest('.f').scrollIntoView({block:'center'})}
}
function rockForm(p,head,foot){
  const d=st.draft||=fresh(),ready=A.ready();if(d.id&&ready&&!A.rocks().some(r=>r.id===d.id)&&!W.busy)d.id='';
  const r=d.id&&A.rocks().find(x=>x.id===d.id),have=A.mine().filter(x=>x.id!==d.id).length;
  if(d.id)head('Got it. What is it?',d.more?`All ${d.more+1} are saved. This is the first, and the others will wait for names under “Finish later”.`:'Your photo is saved. Everything below can wait.');
  else head(have?'Add another rock':'Start with one rock',have?`You have ${many(have,'find')} already, so this step is done. Add another if you like.`:'Any rock. The driveway counts.');
  const ph=(r?.photos||[]).at(-1),url=ph?A.pic(ph):'';
  if(W.ask){const q=el('div','howmany');q.append(...A.howMany(W.ask.length,one=>snapped(W.ask,!one)));p.append(q)}
  const box=html('label','snapbox'+(url?' has':''),W.busy?`<b>${W.busy}</b>`:url?`<img src="${url}" alt="Your rock"><b>Add another photo of it</b>`:`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 16h9l3-6h14l3 6h9v24H5z"/><circle cx="24" cy="27" r="8"/></svg><b>Take or choose a photo</b><small>It saves right away</small>`),i=el('input');i.type='file';i.accept='image/*';i.multiple=true;i.id='welPhoto';i.disabled=!!W.busy;
  i.addEventListener('change',()=>{const f=[...i.files];if(!f.length)return;if(f.length>1&&!d.id){W.ask=f;drawWelcome();$('welBox').querySelector('.howmany').scrollIntoView({block:'center'})}else snapped(f)});box.append(i);p.append(box);
  if(A.ai()&&!d.id)p.append(el('p','msg','Claude looks at the photo and suggests a name, so the photo is sent to Claude.'));if(W.err)p.append(el('p','msg bad',W.err));
  const sug=el('div','sug');p.append(sug);W.sug=()=>{const x=A.mine().find(y=>y.id===d.id),g=x?.ids?.guesses?.[0];sug.innerHTML='';if(!d.id||!A.ai())return;if(g&&!d.name){sug.append(el('p',null,`Claude thinks it might be ${g.name}, ${g.sure}% sure.`),btn(`Yes, call it ${g.name}`,'small',()=>{d.name=g.name;d.type=g.type;keep();drawWelcome()}))}else if(W.line&&!g)sug.append(W.line)};
  let skipB=null;const tidy=()=>skipB?.classList.toggle('hidden',!!(d.id||d.keep||d.name.trim()||W.busy)),chips=()=>{const v=d.type||safe.type(d.name)||'Rock';ch.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z.dataset.v===v))};
  const fld=(id,t,v,ph2,set)=>{const f=el('div','f'),l=el('label',null,t),n=el('input');n.id=id;l.htmlFor=id;n.maxLength=120;n.autocomplete='off';n.value=v;n.placeholder=ph2;n.addEventListener('input',()=>set(n.value));f.append(l,n);p.append(f);return f};
  const nf=fld('welName',d.id?'Its name':'Or just type a name',d.name,'Leave it blank if you don’t know',v=>{d.name=v;keep();tidy();chips();W.sug()});
  nf.append(btn('Help me name it','small',()=>sheet('Name that rock',s=>detective(s,v=>{d.name=v.name==='Not sure'?'':v.name;if(v.id!=null)d.type=v.type||'';d.keep=v.id==null;d.notes=v.notes;d.care=v.care;keep();close();drawWelcome();$('welName')?.scrollIntoView({block:'center'})}),true)));
  const tf=el('div','f');tf.append(el('span','lab','What kind of thing is it?'));const ch=el('div','chips');ch.setAttribute('role','group');ch.setAttribute('aria-label','Kind');for(const[v,t]of[['Rock','Rock, or not sure'],['Mineral / crystal','Crystal'],['Fossil','Fossil']]){const b=btn(t,'',()=>{d.type=v;keep();chips()});b.dataset.v=v;ch.append(b)}tf.append(ch);p.append(tf);chips();
  fld('welWhere','Where did it come from?',d.where,'A mine, beach, shop or driveway',v=>{d.where=v;keep()});
  const m=el('p','msg',d.keep&&!d.name?'A mystery rock is worth keeping. Tap the blue button to save it.':'');m.setAttribute('role','status');p.append(m);
  const save=async()=>{
    if(W.busy||putting)return;if(!d.name.trim()&&!d.id&&!d.keep){m.textContent='Add a photo or a name first. A made-up name like “Lumpy” is fine.';$('welName').focus();return}
    m.textContent='Saving…';try{await settle();W.saved=await commit();drawWelcome();scrollTo(0,0)}catch{m.textContent='That didn’t save. Your words are still here, so try again.'}
  };
  foot(d.id?'Next':have?'Save this one too':'Save it',save,true);skipB=[...$('welBox').querySelectorAll('.wfoot button')].find(b=>b.textContent==='Skip');tidy();W.sug();
}
function stamped(p,foot){ // the moment the ink hits the page
  const r=A.mine().find(x=>x.id===W.saved),w=work(),l=['first','photo','name','place','crystal','fossil'].filter(k=>w[k].got&&!(W.before||{})[k]),g0=!named(r)&&r.ids?.guesses?.[0],hz=named(r)&&safe.of(r);
  const h=el('h2',null,st.game&&l.length?'Stamped.':'Saved.');h.tabIndex=-1;p.append(h,el('p','lead',`${named(r)?r.name:'Your rock'} is in your collection${r.where?`. It came from ${r.where}`:''}.${named(r)||g0?'':' No name yet, and that’s fine. It’s waiting under “Finish later”.'}`));
  if(g0){const s=el('div','sug');s.append(el('p',null,`Claude thinks it might be ${g0.name}, ${g0.sure}% sure.`),btn(`Yes, call it ${g0.name}`,'small',async()=>{await A.nameRock(r.id,{name:g0.name,type:g0.type}).catch(()=>{});drawWelcome()}));p.append(s)}
  if(hz?.danger){const b=el('div','warnbox red');b.append(el('b',null,'Careful with this one'),hz.say);p.append(b)}else if(safe.puzzled(r)){const b=el('div','warnbox');b.append(el('b',null,'Is that spelled right?'),safe.unknown);p.append(b)}
  if(st.game){const g=el('div','slots land');const add=(svg,t,i)=>{const s=html('span','slot inked pressed',svg);s.style.setProperty('--tilt',t+'deg');s.style.animationDelay=i*.22+'s';g.append(s)};l.forEach((k,i)=>add(stampArt.mission(k,{date:inkDate(w[k].at)}),stampArt.tilt(k),i));if(r.where&&!(W.before||{})['p:'+norm(r.where)])add(placeStamp(r.where),stampArt.placeTilt(r.where),l.length);p.append(g);p.append(el('p','msg',g.children.length>1?`One rock, ${g.children.length} stamps. They won’t all be that easy.`:''))}
  const a=el('div','acts');a.append(btn('Add another','',()=>{W.saved='';W.line=null;drawWelcome();scrollTo(0,0)}),btn('Open it','',()=>{A.openSheet(A.mine().find(x=>x.id===r.id)||r)}));p.append(a);foot('Next',()=>step(2),false);
}

// ---------- settings ----------
function setGame(v){st.game=v;keep();document.body.classList.toggle('nogame',!v);if(!v)hidePop();draw()}
function drawPass(){
  const b=$('setPass');b.innerHTML='';const d=el('div','tbox setpass');d.append(html('h3','','Passport and tour'));
  const l=html('label','srow',`<span><b>Stamps and missions</b><small>Turn this off for a plain collection. Nothing is lost</small></span><input type="checkbox">`),c=l.querySelector('input');c.checked=st.game;c.addEventListener('change',()=>setGame(c.checked));d.append(l);
  const a=el('div','acts');a.append(btn(st.done?'Take the tour again':'Welcome tour','pri',()=>{if(st.done)st.step=0;A.go('welcome')}),btn('Name and badge','',editWho),btn('Everything it can do','',()=>A.go('kit')));d.append(a);b.append(d);
}

// ---------- wiring ----------
let lastW='',was='';
function draw(){
  if(!booted)return;if(lastW!==where()){lastW=where();A.whereChanged()}const demo=A.rocks().some(r=>r.demo);$('demoBar').classList.toggle('hidden',!demo||A.page()==='welcome');
  check();const p=A.page();if(p==='home')drawHome();else if(p==='stamps')drawStamps();else if(p==='spot')drawPlace();else if(p==='kit')drawKit();else if(p==='welcome'&&st.step===1){if(st.draft?.id&&!W.busy&&!$('welBox').querySelector('.snapbox.has')&&A.rocks().some(r=>r.id===st.draft.id))drawWelcome();else if(W.saved){const r=A.mine().find(x=>x.id===W.saved);if(r&&!named(r)&&r.ids&&!$('welBox').querySelector('.sug'))drawWelcome()}else W.sug?.()}
  const w=$('preWhere'),old=!where()&&st.spot&&!st.spot.asked&&Date.now()-st.spot.at>STAY;w.classList.toggle('hidden',!where()&&!old);w.innerHTML='';const s=el('span');
  if(where()){s.append('Came from: ',el('b',null,where()));w.append(s,btn('Change','',()=>{leave();A.toast('OK. The place is blank now, so fill it in as you go.',4500)}))}
  else if(old){s.append('Back at ',el('b',null,st.spot.name),' today?');w.append(s,btn('No','',()=>{st.spot.asked=true;keep();draw()}),btn('Yes','',()=>{st.spot={name:st.spot.name,on:true,at:Date.now()};keep();draw()}))}
}
function page(p){
  if(!booted)return;document.body.classList.toggle('inwel',p==='welcome');if(was==='welcome'&&p!=='welcome'&&st.draft&&!W.busy)commit().then(id=>{if(id){const x=A.rocks().find(r=>r.id===id);A.toast(`${x&&named(x)?x.name:'Your rock'} is saved.`,4500);draw()}}).catch(()=>A.toast('That rock didn’t save. Open the welcome tour to try again.',7000));if(was!==p){const t=$('toast');if(!t.querySelector('button')&&Date.now()-t.dataset.at>600)t.classList.add('hidden')}was=p;if(p==='tools')toolbox.show();hidePop();if(p!=='stamps'&&p!=='spot')peek=false;
  if(p==='welcome'){drawWelcome()}else if(p==='sign')drawSign();else if(p==='setup')drawPass();draw();
}
function init(api){
  A=api;booted=true;document.body.classList.toggle('nogame',!st.game);
  document.body.append(html('div','stamppop hidden',''));document.body.lastChild.id='stampPop';document.body.lastChild.setAttribute('role','status');
  const o=html('div','ov hidden','<div class="sheet passheet" id="passSheet"></div>');o.id='passOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','passTitle');document.body.append(o);
  o.addEventListener('click',e=>{if(e.target===o)close()});o.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if(e.key==='Tab'){const f=[...o.querySelectorAll('button,input,a[href],select,textarea')].filter(b=>b.getClientRects().length);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
  const e=el('div','homeempty');e.id='homeEmpty';$('hgrid').after(e);const f=el('p','homefoot');f.id='homeFoot';f.append(btn('Welcome tour','inline',()=>{if(st.done)st.step=0;A.go('welcome')}),btn('Settings','inline',()=>A.go('setup')));e.after(f);
  $('demoClear').addEventListener('click',clearSamples);$('idBadge').addEventListener('click',editWho);
  $('detBtn').addEventListener('click',()=>nameIt());
  $('nameHelp').addEventListener('click',()=>sheet('Name that rock',s=>detective(s,v=>{close();A.fillName(v)}),true));
  document.addEventListener('click',e=>{const a=e.target.closest('[data-samples]');if(a){e.preventDefault();e.stopPropagation();samples()}},true);
  document.addEventListener('tools-changed',()=>{if(A.page()==='welcome'&&st.step===3)W.say?.();draw()});for(const n of['naming-said','naming-left'])document.addEventListener(n,()=>{if($('kitBox').offsetParent)drawKit()});document.addEventListener('ai-known',()=>{if(A.page()==='welcome'&&st.step===1&&!W.saved)drawWelcome();draw()});
  document.addEventListener('click',e=>{if(e.target.closest('[data-bring]'))bring()});
  dress();
  // first visit: straight to the passport cover, unless a link asked for a page
  if(!st.done&&!st.skip&&/^$|^home$/.test(location.hash.slice(1)))A.go('welcome');else page(A.page());
  setTimeout(()=>{settled=true;if(!A.ready())return setTimeout(()=>{check(true)},1500);check()},900);
}
// if the browser dropped its small settings but kept the rocks, the copy beside the rocks brings the passport back
function saved(d){
  if(savedDoc)return;savedDoc=d||{};if(had||!d)return;const spot=st.spot;st={...d,...(spot?{spot}:{})};st.game=d.game!==false;had=true;try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}
  document.body.classList.toggle('nogame',!st.game);if((st.done||st.skip)&&A.page()==='welcome')A.go('home');else draw();
}
return{init,arrive,where,lastSpot,wishEmpty,savedAt,page,draw,redraw(){if(booted&&A.page()==='welcome')drawWelcome()},saved,quickSaved,detective:()=>nameIt(),
  dump:()=>({name:st.name||'',badge:st.badge||'',issued:st.issued||0}),
  async restore(d){if(!d||typeof d!=='object')return;if(!st.name&&typeof d.name==='string')st.name=d.name.trim().slice(0,30);if(!st.badge&&BADGES.some(b=>b[0]===d.badge))st.badge=d.badge;if(+d.issued>0&&(!st.issued||+d.issued<st.issued))st.issued=+d.issued;keep();draw()}};
})();
