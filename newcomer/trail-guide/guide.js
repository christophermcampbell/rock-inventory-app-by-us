// Trail guide: the welcome, the walk round the menu, the getting-started trail, one-time tips, the map of everything, the
// sample-rock banner, the backup nudge and the greeting for a rock spot's QR code (page.html#at-copper-creek).
// It never edits a rock itself. It asks index.html through window.rockApp, and listens for these events on document:
//   rocks-changed, page-shown, sheet-shown, section-opened, ai-known, tools-changed
window.guide=(()=>{
const app=window.rockApp,$=id=>document.getElementById(id),KEY='guide-'+window.APP_ID;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const count=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

// ---------- what this device remembers ----------
const FRESH={welcome:'new',step:0,tips:{},tipsOn:true,trail:true,noTools:false,named:false,care:false,spot:'',spotAt:0,spots:[],detSeen:false,draft:{},snooze:0};
let st={...FRESH};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object')st={...FRESH,...x,tips:{...x.tips},draft:{...x.draft},spots:Array.isArray(x.spots)?x.spots:[]}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const real=()=>app.rocks().filter(r=>!r.demo),samples=()=>app.rocks().filter(r=>r.demo),newest=l=>[...l].sort((a,b)=>(+b.created||0)-(+a.created||0))[0];

// ---------- drawings ----------
const IC={
 map:'<path d="m4 6 5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 cam:'<path d="M4 8h4l1.500-2.500h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>',pen:'<path d="m5 19 1-4L16 5l3 3L9 18zM13.500 7.500l3 3"/>',stack:'<rect x="7" y="4" width="13" height="11" rx="1.500"/><path d="M4 8v10.500A1.500 1.500 0 0 0 5.500 20H17"/><path d="m8 14 3.500-4 3 3 2-2 3 3"/>',
 cut:'<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3.200 3.200"/><path d="m8 11 2-3 3 1v3l-3 1zM13 16l1.500-2.500 3 .5v2.500l-2.500.500z"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 ask:'<path d="M5 5h14v11h-7l-4 3.500V16H5z"/><path d="M10.200 9a1.900 1.900 0 1 1 2.600 1.800c-.6.200-.8.500-.8 1"/><path d="M12 13.700v.01"/>',magnet:'<path d="M6 5v7a6 6 0 0 0 12 0V5h-4v7a2 2 0 0 1-4 0V5zM6 9h4M14 9h4"/>',
 barrel:'<circle cx="12" cy="12" r="8"/><path d="m8.500 13 1.500-3 3 .5.500 3-2.500 1.500zM14.500 8l2 1"/>',later:'<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',show:'<path d="M4 5h16v11H4zM9 20h6M12 16v4"/><path d="m10 8.500 4 2-4 2z"/>',
 tools:'<path d="M4 10h10V6l6 3v2H4z"/><path d="M9 11v9"/>',wrench:'<path d="M14 7a4.500 4.500 0 0 1 5.500-2.500L16.800 7.200l.4 2 2 .4 2-2A4.500 4.500 0 0 1 15 12.300L8 19.500A2.300 2.300 0 0 1 4.600 16z"/>',bit:'<path d="M12 21v-9M10.500 15h3"/><path d="M8 7.500a4 4 0 1 1 8 0c0 2.500-2 4.500-4 4.500s-4-2-4-4.500zM10 5.500l4 4M14 5.500l-4 4"/>',
 keep:'<path d="M5 8h14l-1 12H6zM8 8V6a4 4 0 0 1 8 0v2"/><path d="m9 14 2 2 4-4"/>',star:'<path d="m12 4 2.400 5 5.600.8-4 3.900.9 5.500L12 16.600l-4.900 2.600.9-5.500-4-3.900 5.600-.8z"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
 find:'<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>',card:'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8.500 8.500h7M8.500 12h7M8.500 15.500h4"/>',heart:'<path d="M12 20c-5-3.500-8-6.500-8-10a4 4 0 0 1 8-1.500A4 4 0 0 1 20 10c0 3.500-3 6.500-8 10z"/>',ear:'<path d="M5 10v4h3l4 3.500v-11L8 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
 box:'<path d="M4 9h16v11H4zM4 9l2-4h12l2 4M10 13h4"/>',undo:'<path d="M9 6 5 10l4 4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>',twins:'<path d="m4 14 3-6 5 1 1 5-4 3zM12 17l3-5 5 1v4l-4 2.500z"/>',gap:'<circle cx="12" cy="12" r="8" stroke-dasharray="4 3.500"/><path d="M12 9v6M9 12h6"/>',sheet:'<rect x="4" y="5" width="16" height="14" rx="1.500"/><path d="M4 10h16M4 14.500h16M10 5v14"/>',sign:'<path d="M12 3v18M12 5h6l2.500 2L18 9h-6M12 11H6l-2.500 2L6 15h6"/>'};
const svg=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||IC.map}</svg>`;
const ico=(n,k)=>{const s=el('span','ico');s.setAttribute('aria-hidden','true');s.innerHTML=svg(k);n.prepend(s);return n};
const CONTOUR='<svg class="contour" viewBox="0 0 600 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800"><path d="M196 86c4-18 30-22 46-14 15 8 40 2 44 18s-20 22-42 20-53-4-48-24z"/><path d="M176 86c2-32 44-38 68-28 20 8 58 0 64 28 5 24-24 42-62 38s-73-6-70-38z"/><path d="M152 86c-2-46 58-58 92-44 26 10 78-4 88 40 8 34-28 62-84 56s-94-8-96-52z"/><path d="M124 88C116 26 196 8 244 26c34 12 98-6 114 48 12 46-34 84-108 78S132 146 124 88z"/><path d="M94 90C82 8 180-16 244 8c42 14 120-10 142 60 16 58-42 108-134 100S104 170 94 90z"/><path d="M430 66c6-14 26-16 38-8s30 8 28 22-22 16-38 14-34-12-28-28z"/><path d="M408 64c8-26 40-32 62-20s50 12 48 36-34 32-62 28-58-18-48-44z"/><path d="M384 60c10-40 58-50 88-34s70 18 70 54-48 50-88 44-84-24-70-64z"/><path d="M358 54c14-54 78-70 116-50s92 24 94 74-64 70-116 62-112-30-94-86z"/><path d="M0 40c40-30 62-20 70 30s-30 70-70 60M0 66c22-16 36-6 38 14s-14 30-38 24M600 20c-34 10-24 60 0 70M600 130c-60-10-90 20-100 40"/></svg>';
const RIDGE=document.querySelector('header .ridge')?.outerHTML||'';
document.querySelectorAll('[data-ic]').forEach(n=>ico(n,n.dataset.ic));

// ---------- the map and settings buttons on every page ----------
for(const s of document.querySelectorAll('[data-page]')){
  const p=s.dataset.page,up={tools:['tidy','Workshop'],bits:['tidy','Workshop'],keep:['collection','Collection']}[p],b=el('div','topbar'+(up?' sub':'')),w=el('div','wrap');
  if(up){const a=el('a','crumb');a.href='#'+up[0];a.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>';a.append(up[1]);w.append(a)}
  for(const[h,k,t]of[['map','map','Everything it can do'],['setup','gear','Settings']]){if(h===p)continue;const a=el('a');a.href='#'+h;a.title=t;a.setAttribute('aria-label',t);a.innerHTML=svg(k);if(h==='map')a.dataset.map=1;w.append(a)}
  b.append(w);s.prepend(b);
}

// ---------- name that rock (detective.js), in its own pop-up ----------
const dOv=el('div','ov hidden'),dBox=el('div','sheet'),dIn=el('div');dOv.id='detOv';dOv.setAttribute('role','dialog');dOv.setAttribute('aria-modal','true');dOv.setAttribute('aria-label','Name that rock');dBox.append(dIn);dOv.append(dBox);document.body.append(dOv);app.layers.unshift(['detOv',()=>closeDetect()]);window.watchLayer?.(dOv);
let dBack=null,dHeld=[];dBox.tabIndex=-1;dBox.style.outline='0';
const canDetect=()=>!!window.detective?.mount;
const notesOf=r=>['Named with a few questions.',Array.isArray(r.tests)?r.tests.join('. ')+(r.tests.length?'.':''):''].filter(Boolean).join(' ');
const asForm=r=>({name:r.name,type:r.type,where:app.P().where,notes:notesOf(r),care:r.care||''});
let dDone=null,dUsed=false;dIn.addEventListener('click',()=>{dUsed=true});
function closeDetect(done){ // closed halfway, the answers stay put for next time
  dHeld.forEach(n=>n.inert=false);dHeld=[];dOv.classList.add('hidden');if(done||!dUsed)dIn.innerHTML='';if(!app.sheetOpen()&&!wel)document.body.style.overflow='';dBack?.isConnected&&dBack.focus();dBack=null}
function detect(done){
  if(!canDetect())return;dBack=document.activeElement;dDone=done;const fresh=()=>{dIn.innerHTML='';dUsed=false;window.detective.mount(dIn,{onPick(r){closeDetect(true);dUsed=false;st.named=true;save();dDone(r);drawTrail()},onClose:()=>closeDetect(),...(st.detSeen?{start:true}:{})});st.detSeen=true;save()};dBox.querySelector('.carry')?.remove();dOv.classList.remove('hidden');document.body.style.overflow='hidden';dBox.scrollTop=0;
  dHeld=[...document.body.children].filter(n=>n!==dOv&&n.id!=='toast'&&!n.inert);dHeld.forEach(n=>n.inert=true);
  dBox.focus({preventScroll:true});
  if(dUsed&&dIn.childNodes.length){const c=el('div','carry');c.append(el('p',null,'Picking up where you left off.'),btn('Start again','linkish',()=>{c.remove();fresh()}));dBox.prepend(c)}else fresh();
}
dOv.addEventListener('click',e=>{if(e.target===dOv)closeDetect()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dOv.classList.contains('hidden')){e.stopPropagation();e.preventDefault();closeDetect()}},true);
if(!canDetect())document.querySelectorAll('[data-detect]').forEach(n=>n.classList.add('hidden'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-detect]');if(!b)return;
  if(b.dataset.detect==='form')detect(r=>app.setForm({name:r.name,type:r.type,notes:notesOf(r),care:r.care||''}));
  else detect(r=>app.typeIn(asForm(r)))});

// ---------- things to do with one rock ----------
function withRock(sec){ // opens the newest real rock, or a sample, at one part of its page
  const r=newest(real())||newest(samples());
  if(!r){app.go('add');note({care:'Care guides live on each rock’s page. Add one, and its guide is there waiting.',facts:'Fact cards live on each rock’s page. Add one first.',tests:'Home tests live on each rock’s page. Add the one you’re wondering about, then open it.',}[sec]);return}
  app.openSheet(r);if(sec==='care'){st.care=true;save();drawTrail()}
  if(sec==='tests'){app.tests();return}
  app.openSec(sec);document.querySelector(`.sech[data-sec=${sec}]`)?.scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-do=tests]'))withRock('tests')});

// ---------- one-time tips ----------
const TIPS={
 collection:'Tap a rock for its care guide, facts and home tests. The three dots are for quick jobs.',
 add:'Don’t know what it is? Save it anyway. “Mystery rock” is a perfectly good name until you know better.',
 identify:'A guess is just a guess. A scratch test, a magnet, and the color of its powder on a tile settle more than a photo does.',
 wishlist:'When you do find one, tap “I found one!” and it moves over to your rocks.',
 tidy:'A tumbler is a small barrel that rolls rocks around with grit, a sandy powder, for a few weeks until they’re smooth. If you have one, this keeps track of the days for you.',
 tools:'Lots of rotary tool bits are made for metal and will burn out on stone. The label on each tool says which is which.',
 bits:'Start with “What are you trying to do?” It picks the right bit for you.',
 keep:'Made a mistake? Undo takes back your last four changes, even a deleted rock.',
 sheet:'Everything about this rock is folded up below. Tap a heading to open it, or tap Edit to change anything.'};
let shown=null,busy=()=>!!wel||!!tour;
function tipBox(t){const d=el('div','tip');d.setAttribute('role','note');d.innerHTML=svg('sign');d.append(el('p',null,t),btn('Got it','',()=>{d.remove();shown=null}));return d}
function tip(k,at,where){
  shown?.remove();shown=null;if(!st.tipsOn||st.tips[k]||busy()||!TIPS[k]||!at)return;
  st.tips[k]=1;save();shown=tipBox(TIPS[k]);at[where||'after'](shown);
}
function note(t){shown?.remove();shown=tipBox(t);const s=document.querySelector(`[data-page=${app.page()}] .wrap.page`);(s.querySelector('.lead')||s.querySelector('h2')).after(shown);scrollTo(0,0)}
function pageTip(p){
  const s=document.querySelector(`[data-page="${p}"] .wrap.page`);if(!s||p==='home'||(p==='collection'&&!app.rocks().length)){shown?.remove();shown=null;return}
  if(p==='bits'){tip(p,s,'prepend');return} // this page redraws itself, so the tip goes when it does
  tip(p,p==='collection'?s.querySelector('.seg'):s.querySelector('.lead')||s.querySelector('h2'));
}
document.addEventListener('page-shown',e=>{if(e.detail==='map')drawMap();if(e.detail==='setup')drawHelp();pageTip(e.detail);drawHome()});
document.addEventListener('sheet-shown',e=>{if(e.detail)tip('sheet',$('about'))});
document.addEventListener('section-opened',e=>{if(e.detail==='care'&&!st.care){st.care=true;save();drawTrail()}});

// ---------- getting started: ticks itself off from what's really there ----------
const STEPS=[
 {k:'rock',t:'Add your first rock',d:'One photo, or just a name. The rest can wait.',b:'Add a rock',done:()=>real().length>0,go:()=>app.go('add')},
 {k:'tools',t:'Say which tools you have',d:'A magnet counts. Care guides will point out what you already own.',b:'Pick tools',done:()=>st.noTools||(window.toolbox?.items()||[]).some(x=>x.n===null||x.n>0),go:()=>app.go('tools')},
 {k:'name',t:'Work out what a rock is',d:'Use a photo, a few questions, or the home tests.',b:'Try it',done:()=>st.named||real().some(r=>r.ids?.guesses?.length||Object.keys(r.testResults||{}).length),go:()=>app.go('identify')},
 {k:'care',t:'Read one care guide',d:'How to clean it, and what would ruin it. Some rocks hate water.',b:'Show me one',done:()=>st.care,go:()=>withRock('care')},
 {k:'wish',t:'Put a dream find on your wishlist',d:'A geode, a shark tooth, a sapphire. Aim high.',b:'Open the wishlist',done:()=>app.wishes().some(w=>w.kind!=='tool'),go:()=>app.go('wishlist')}];
function drawTrail(){
  const box=$('trailBox');if(!box)return;box.innerHTML='';if(!st.trail||!app.loaded())return;
  const did=STEPS.map(s=>!!s.done()),n=did.filter(Boolean).length,now=did.indexOf(false),d=el('div','trail'),h=el('div','thd');
  h.append(el('h2',null,now<0?'You know your way around':'Getting started'),el('span',null,`${n} of ${STEPS.length} done`));d.append(h);
  const ol=el('ol');STEPS.forEach((s,i)=>{const li=el('li',did[i]?'did':i===now?'now':''),m=el('span','mk'),x=el('div','st'),b=el('b'),bend=i%2?'M22 0C-2 30-2 70 22 100':'M22 0C46 30 46 70 22 100';m.setAttribute('aria-hidden','true');
    li.innerHTML=`<svg class="way" viewBox="0 0 44 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${bend}"/></svg>`;
    if(did[i]){b.textContent=s.t;const v=el('span',null,', done');v.style.cssText='position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden';b.append(v)}else if(i===now)b.textContent=s.t;else b.append(btn(s.t,'',s.go));
    x.append(b);if(i===now)x.append(el('p',null,s.d),btn(s.b,'go'+(i?' pri':''),s.go));li.append(m,x);ol.append(li)});
  if(now<0)d.append(el('p','wrapup','That’s all five. “Everything it can do” has the rest whenever you want it.'));else d.append(ol);
  const f=el('div','more');
  if(now<0)f.append(btn('Put this away','linkish',()=>{st.trail=false;save();drawHome()}));
  else{if(st.welcome!=='done')f.append(btn(st.step?photosOf().length||st.draft.name?'Finish adding the rock you started':'Pick the welcome guide back up':'Open the welcome guide','linkish',()=>openWelcome()));
    if(!app.rocks().length)f.append(btn('Look around with sample rocks','linkish',loadSamples));
    if(n)f.append(btn('Hide this list','linkish',()=>{st.trail=false;save();drawHome();app.toast('Hidden. Settings can bring it back.',5000)}))}
  d.append(f);box.append(d);
}

// ---------- sample rocks ----------
let loading=false;
async function loadSamples(){
  if(loading)return;loading=true;app.toast('Setting out the samples…');
  try{await demoRocks.load();app.toast('Eight sample rocks are out. Poke at anything.',5000)}catch{app.toast('The samples didn’t load. Try again in a moment.',5000)}
  loading=false;
}
async function clearSamples(){if(loading)return;loading=true;try{await demoRocks.clear();app.toast(real().length?'Samples cleared. Your own rocks are still here.':'Samples cleared.',5000)}catch{app.toast('That didn’t work. Try again in a moment.',5000)}loading=false;drawHelp()}
function drawDemo(){const n=samples().length;document.querySelectorAll('[data-demobar]').forEach(b=>{b.classList.toggle('hidden',!n);if(+b.dataset.n===n)return;b.dataset.n=n;b.innerHTML='';b.append(el('p',null,n===1?'One of these is a sample.':`${n} of these are samples, not yours.`),btn('Clear samples','',clearSamples))})}

// ---------- home ----------
const hello=el('div','hello hidden'),nudge=el('div','nudge hidden'),foots=el('div','foots');
$('hgrid').before(hello,nudge);$('hgrid').after(foots);
for(const[h,t]of[['welcome','Welcome guide'],['setup','Settings']])foots.append(h==='welcome'?btn(t,'linkish',()=>openWelcome(0)):Object.assign(el('a','linkish',t),{href:'#'+h}));
function drawHome(){
  const mine=real(),any=app.rocks().length;$('stats').classList.toggle('none',!mine.length);$('newBox').classList.toggle('hidden',!any);$('showBtn').classList.toggle('hidden',!app.rocks().some(r=>r.photos?.length));
  const here=freshSpot();hello.classList.toggle('hidden',!here);
  if(here&&hello.dataset.s!==st.spot){hello.dataset.s=st.spot;hello.innerHTML='';hello.append(el('b',null,`You’re at ${st.spot}`),'New rocks will say they came from here. You can change that on any of them.')}
  // backups: only once there's something to lose
  const P=app.P(),old=(Date.now()-app.lastBackup())/864e5,due=mine.length>=5&&P.bk&&mine.length>=(st.snooze||0)&&(!app.lastBackup()||old>P.bk);
  nudge.classList.toggle('hidden',!due);
  if(due&&+nudge.dataset.n!==mine.length){nudge.dataset.n=mine.length;nudge.innerHTML='';const a=el('div','acts');
    a.append(btn('Back up now','pri',()=>app.toUtil('backupBox')),btn('Later','',()=>{st.snooze=mine.length+5;save();drawHome()}));nudge.append(el('b',null,`${count(mine.length,'rock')}, one copy`),el('p',null,'They only live in this browser, on this device, and some phones clear a site that isn’t opened for a week or more. A backup saves them all, photos too, in one file.'),a)}
  foots.firstChild.classList.toggle('hidden',st.trail&&st.welcome!=='done'); // the list above already offers it
  drawDemo();drawTrail();
}
// an empty collection says what to do next
function drawEmpty(){
  const e=$('empty');if(!app.loaded()||app.rocks().length){document.querySelector('.tools').classList.remove('hidden');document.querySelector('main .bar').classList.remove('hidden');return}
  document.querySelector('.tools').classList.add('hidden');document.querySelector('main .bar').classList.add('hidden');
  e.innerHTML='';const d=el('div','nil'),a=el('div','acts');d.innerHTML=CONTOUR;a.append(btn('Add your first rock','pri',()=>app.go('add')),btn('Look around with samples','',loadSamples));
  d.append(el('h3',null,'Nothing here yet'),el('p',null,'Every rock you save lands on this page, with search and filters once there’s enough to search.'),a,btn('Had this before? Bring your rocks back','linkish',()=>app.toUtil('backupBox')));e.append(d);
}
const ideas=el('div','ideas');ideas.setAttribute('role','group');ideas.setAttribute('aria-label','Ideas');['Geode','Shark tooth','Opal','Trilobite'].forEach(t=>ideas.append(btn(t,'',()=>{$('wName').value=t;$('wAdd').focus()})));$('wForm').querySelector('.f').append(ideas);ideas.style.marginTop='8px';
const drawIdeas=()=>ideas.classList.toggle('hidden',app.wishes().some(w=>w.kind!=='tool'));

// ---------- the map: everything it can do ----------
const MAP=[
 ['Add rocks',[['cam','Quick add','One photo and it’s saved. Details can wait.',()=>app.go('add')],['stack','A photo for each rock','Take or pick a bunch, and each one becomes its own rock.',()=>{app.go('add');openIf('batch')}],['cut','Many rocks in one photo','Lay them on white paper. The app cuts out a photo of each.',()=>{app.go('add');openIf('split')}],['pen','Type one in','Name, size, place, shelf, notes. No photo needed.',()=>app.typeIn()]]],
 ['Find out what it is',[['find','Identify from a photo','Three guesses, and how to tell them apart.',()=>app.go('identify'),'ai'],['ask','Name that rock','A few questions about how it looks and feels.',()=>detect(r=>app.typeIn(asForm(r))),'det'],['magnet','Home tests','Shine, magnet, streak and scratch tests, step by step.',()=>withRock('tests')],['target','Most accurate ID','Four photos and the home tests, for the hard ones.',()=>{if(!app.ai()){app.go('identify');note('That one needs Claude. Name that rock works without it.');return}app.go('add');app.openBest()},'ai']]],
 ['Learn about it',[['card','Fact card','What it’s made of, how it formed, where it turns up.',()=>withRock('facts')],['heart','Care guide','How to clean and store it, and what would ruin it.',()=>withRock('care')]]],
 ['Shape and polish',[['barrel','Tumbler tracker','Which rocks can share a barrel, what step they’re on, when to check.',()=>app.toUtil('tumBox')],['tools','My tools','What you own and what’s safe on stone.',()=>app.go('tools')],['bit','Bit guide','Pictures of rotary tool tips and how to use each one.',()=>app.go('bits')]]],
 ['Show and hunt',[['grid','My collection','Search, filter and sort everything you’ve saved.',()=>app.go('collection')],['show','Photo gallery','Full screen, with a slideshow. Good on a TV.',()=>app.openShow()],['star','Wishlist','What you hope to find next.',()=>app.go('wishlist')]]],
 ['Keep it in order',[['box','Backup and restore','One file with every rock and photo.',()=>app.toUtil('backupBox')],['sheet','Spreadsheet','Your list for Excel, Numbers or Google Sheets.',()=>app.toUtil('backupBox')],['later','Finish later','Photo rocks waiting for a name and a few answers.',()=>app.rocks().some(r=>r.later)?app.toUtil('laterTbox'):(app.go('keep'),note('Nothing is waiting right now. Photo rocks you haven’t finished show up here.'))],['gap','Missing info','Fills the blanks, one rock at a time.',()=>app.toUtil('gapTbox')],['twins','Duplicates','Spots the same rock saved twice and joins them.',()=>app.toUtil('dupBox')],['undo','Undo','Takes back your last four changes.',()=>app.toUtil('undoBox')]]],
 ['Make it yours',[['gear','Settings','Colors, text size, dark mode and what’s on Home.',()=>app.go('setup')],['sign','Welcome guide','The walk around, again.',()=>openWelcome(0)]]]];
const openIf=k=>{if($(k+'Box').classList.contains('hidden'))$(k+'Btn').click();$(k+'Btn').scrollIntoView({block:'start'})};
function drawMap(){
  const b=$('mapBody');b.innerHTML=CONTOUR;const w=el('div','mapcols');
  MAP.forEach(([t,l])=>{const g=el('div','mapgrp');g.append(el('h3',null,t));l.forEach(([i,n,d,f,need])=>{if(need==='det'&&!canDetect())return;const c=btn('','card line',f);c.append(el('b',null,n),el('span',null,d+(need==='ai'&&!app.ai()?' Needs the Claude app.':'')));g.append(ico(c,i))});w.append(g)});b.append(w);
}

// ---------- settings: help at the top ----------
function drawHelp(){
  const b=$('setHelp');b.innerHTML='';const row=(i,t,d,f)=>{const c=btn('','card line',f);c.append(el('b',null,t),el('span',null,d));b.append(ico(c,i))};
  b.append(el('p','lead','Help, backups and how it all looks.'));
  row('sign','Welcome guide',st.welcome!=='done'&&st.step?'Pick up where you left off':'Add a rock, pick tools, take the short walk around',()=>openWelcome(st.welcome!=='done'?st.step:0));
  row('map','Everything it can do','The whole app on one page',()=>app.go('map'));
  if(samples().length)row('stack','Clear the sample rocks','Your own rocks stay put',clearSamples);else row('stack','Put out the sample rocks','Eight made-up ones to practice on',async()=>{await loadSamples();app.go('home')});
  row('box','Back up my rocks','They’re kept in this browser, on this device. Some phones clear a site that isn’t opened for a week or more',()=>app.toUtil('backupBox'));
  if(!st.trail)row('gap','Bring back the getting-started list','It goes back on Home',()=>{st.trail=true;save();app.go('home')});
  const s=el('label','srow'),c=el('input'),x=el('div');c.type='checkbox';c.checked=st.tipsOn;x.append(el('b',null,'Show tips'),el('small',null,'A short note the first time you open something'));s.style.borderTop=0;s.append(x,c);c.addEventListener('change',()=>{st.tipsOn=c.checked;save()});b.append(s);
  if(Object.keys(st.tips).length){const r=btn('Show every tip again','linkish',()=>{st.tips={};st.tipsOn=true;save();drawHelp();app.toast('Tips are back. Each one shows once more.',5000)});b.append(r)}
}

// ---------- the welcome ----------
let wel=null,did=null,as=null;const gone=()=>window.appStore.temporary(),photosOf=()=>(st.draft.photos||[]).filter(id=>window.pic(id)),store=async()=>as||=await window.appStore.use('assets');
const inertAll=on=>{for(const n of document.body.children)if(n!==wel&&n!==dOv&&n.id!=='toast'&&!/^(SCRIPT|STYLE|LINK)$/.test(n.tagName))n.inert=on;document.documentElement.classList.toggle('still',on)};
function scene(i){ // the trail crosses the ridges, and the marker moves along it
  const P=[[44,128],[150,102],[262,120],[352,84]];
  return`${RIDGE}<svg viewBox="0 0 390 150" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path class="path" d="M-20 140C10 138 24 134 44 128S112 98 150 102s74 30 112 18 60-34 90-36 60-10 90-24"/>${P.map(([x,y],k)=>`<rect class="dm ${k===i?'on':k<i?'did':''}" x="${x-(k===i?9:6)}" y="${y-(k===i?9:6)}" width="${k===i?18:12}" height="${k===i?18:12}" rx="3" transform="rotate(45 ${x} ${y})"/>`).join('')}</svg>`;
}
function openWelcome(i=st.step){
  if(tour)endTour(true);if(!wel){wel=el('div');wel.id='wel';wel.setAttribute('role','dialog');wel.setAttribute('aria-modal','true');wel.setAttribute('aria-labelledby','welT');document.body.append(wel);
    wel.addEventListener('keydown',e=>{if(e.key==='Escape'){skip();return}if(e.key!=='Tab')return;const f=[...wel.querySelectorAll('button,input,a')].filter(n=>n.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===$('welT'))){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}})}
  inertAll(true);if(st.welcome!=='done')st.welcome='open';step(i);
}
function shut(){did=null;wel?.remove();wel=null;inertAll(false)}
function skip(){st.welcome=st.welcome==='done'?'done':'skipped';save();shut();app.go('home');drawHome();app.toast(photosOf().length||st.draft.name?'What you started is kept. The welcome guide on Home picks it back up.':'The welcome guide will wait on Home.',4500)}
function step(i){
  st.step=Math.max(0,Math.min(3,i));save();if(st.step===3){shut();startTour();return}
  const s=st.step;wel.className='s'+s;wel.innerHTML='';wel.scrollTop=0;
  const sc=el('div','scene');sc.innerHTML=scene(s);const h=el('h2');h.id='welT';h.tabIndex=-1;const body=el('div','in'),bar=el('div','bar2');body.append(h);
  if(s)sc.append(el('p','stepno',`Step ${s} of 3`));sc.append(btn(s?'Skip the rest':'Skip','skip',skip));wel.append(sc,body,bar);
  const p=(t,c)=>body.appendChild(el('p',c,t));
  if(!s){
    const back=real().length>0;h.textContent=back?'The short walk around':freshSpot()?`You’re at ${st.spot}`:'Got a rock? Good.';
    p(back?'Add another rock, pick your tools, and see where everything is.':'Rock Inventory keeps track of the rocks, crystals and fossils you find: what they are, where they came from, and how to look after them.');
    if(gone()){const w=p('This browser won’t keep what you add. Private windows do this, and your rocks would be gone when you close it. Open the app in a normal window to keep them. You can still look around here.','warnbox');w.setAttribute('role','note')}
    else p('Two minutes, no account. Your rocks are kept in this browser, on this device. Some phones clear a site that isn’t opened for a week or more, so save a copy before you go home, or add the app to your Home Screen.','soft');
    body.append(el('p','soft ai-only','A photo you ask Claude about is sent to Claude.'));
    bar.append(btn(back?'Let’s go':'Start with one rock','pri',()=>step(1)));if(!app.rocks().length)bar.append(btn('Look around with sample rocks first','linkish',async()=>{st.welcome='skipped';save();shut();app.go('home');await loadSamples();app.go('home');drawHome()}));if(!back)bar.append(btn('Had this before? Bring your rocks back','linkish',()=>{st.welcome=st.welcome==='done'?'done':'skipped';save();shut();app.toUtil('backupBox')}));
  }else if(s===1)stepRock(h,body,bar,p);else stepTools(h,body,bar,p);
  h.focus({preventScroll:true});
}
function stepRock(h,body,bar,p){
  bar.classList.add('two');
  if(did){
    h.textContent=did.many||real().length>1?'Saved.':'That’s your first one.';const b=el('div','saved'),x=el('div');if(did.url){const i=el('img');i.src=did.url;i.alt='';b.append(i)}else b.append(el('i'));
    x.append(el('b',null,did.many?`${did.many} rocks`:did.name||'Mystery rock'),did.line);b.append(x);body.append(b);p(did.many?'They’re all on your Collection page. When you have a minute, a few short questions will help you name them.':did.name?'It has its own page now, with a care guide. You can add size, color and notes there any time.':'When you have a minute, a few short questions will help you name it.');
    bar.append(btn('Add another','',()=>{did=null;step(1)}),btn('Next: your tools','pri',()=>{did=null;step(2)}));return}
  h.textContent=real().length?'Add another rock':'Add your first rock';p('Whatever’s in your pocket is fine.');
  // photos are stored the moment they're picked, so Skip, Back or a reload can't lose them. They join a rock when it's saved
  const l=el('label','shoot camic'),f=el('input'),t=el('span'),ask=el('div','oneor');f.type='file';f.accept='image/*';f.multiple=true;l.append(t,f);body.append(l,ask);
  const several=()=>st.draft.many===true&&photosOf().length>1;
  const show=()=>{const ph=photosOf();l.querySelectorAll('img').forEach(x=>x.remove());l.classList.toggle('has',!!ph.length);l.classList.toggle('lots',ph.length>1);t.textContent=ph.length>1?`${ph.length} photos. Tap to change them`:ph.length?'Looks good. Tap to swap it':'Add a photo';
    ph.slice(0,4).reverse().forEach(id=>{const i=el('img');i.src=window.pic(id);i.alt='Your rock';l.prepend(i)});
    ask.innerHTML='';if(ph.length>1){const g=el('div','acts');ask.append(el('b',null,'Is that one rock, or several?'),g);for(const[v,x]of[[false,'One rock'],[true,`${ph.length} different rocks`]]){const b=btn(x,'',()=>{st.draft.many=v;save();m.textContent='';show()});b.setAttribute('aria-pressed',st.draft.many===v);g.append(b)}}
    n?.parentNode.classList.toggle('hidden',several());if(go)go.textContent=several()?`Save ${ph.length} rocks`:'Save my rock'};
  let n=null,go=null;const m=el('p','err');m.setAttribute('role','alert');
  f.addEventListener('change',async()=>{const l=[...f.files].slice(0,12);f.value='';if(!l.length)return;t.textContent='Getting it ready…';const ids=[];let bad=0;const a=await store();
    for(const x of l)try{ids.push((await a.upload(await app.shrink(x,1600,.85))).id)}catch{bad++}
    if(ids.length){const old=st.draft.photos||[];st.draft.photos=ids;delete st.draft.many;save();for(const id of old)a.delete(id).catch(()=>{})}
    m.textContent=!bad?'':ids.length?`${bad} of those couldn’t be read. The rest are here.`:'That photo couldn’t be read. Try another one.';show()});
  const fld=(lab,id,ph,v,k)=>{const d=el('div','f'),a=el('label',null,lab),i=el('input');i.id=id;a.htmlFor=id;i.maxLength=120;i.autocomplete='off';i.placeholder=ph;i.value=v||'';i.addEventListener('input',()=>{st.draft[k]=i.value;save()});d.append(a,i);body.append(d);return i};
  n=fld('What is it?','welName',app.ai()?'Leave blank and Claude will guess':'Leave blank if you don’t know',st.draft.name,'name');
  if(canDetect())n.parentNode.append(btn('Not sure? Answer a few questions','linkish',()=>detect(r=>{n.value=st.draft.name=r.name;st.draft.type=r.type;st.draft.care=r.care||'';st.draft.notes=notesOf(r);st.draft.named=r.name;save();m.textContent=''})));
  const w=fld('Where did it come from?','welWhere','A creek, a gem mine, the driveway',st.draft.where??app.P().where,'where');body.append(m);
  go=btn('Save my rock','pri',async()=>{const name=several()?'':n.value.trim(),ph=photosOf(),same=name&&name===st.draft.named;
    if(!ph.length&&!name){m.textContent='Add a photo or a name. Either one is enough.';m.scrollIntoView({block:'nearest'});return}
    if(ph.length>1&&st.draft.many==null){m.textContent='Is that one rock, or several? Tap one above the name.';ask.scrollIntoView({block:'center'});return}
    go.disabled=no.disabled=true;go.textContent='Saving…';const line=el('span',null,(gone()?'Here until you close this window.':'Saved on this device.')+(name?'':several()?' Name them later.':' Name it later.')),url=ph[0]?window.pic(ph[0]):'',sets=several()?ph.map(x=>[x]):[ph],many=sets.length>1?sets.length:0;
    try{for(const ids of sets){const small=[];if(!name&&app.ai())for(const id of ids.slice(0,4))small.push(await app.shrink(window.appStore.blob(id),1024,.8));
        await app.first({ids,small,name,type:name?st.draft.type:'',notes:same?st.draft.notes:'',care:same?st.draft.care:'',where:w.value.trim()},many?el('span'):line);if(many){st.draft.photos=st.draft.photos.filter(x=>!ids.includes(x));save()}}
      did={name,many,line,url};st.draft={};save();if(wel)step(1)}
    catch{m.textContent='That didn’t save. Try again in a moment.';go.disabled=no.disabled=false;show()}}),no=btn(real().length?'Next':'No rock handy','',()=>step(2));bar.append(no,go);show();
}
function stepTools(h,body,bar,p){
  h.textContent='What do you have?';p('Tap anything you own. Care guides will then tell you when you already have the right tool.');
  p('Goggles and a dust mask matter most. Chips fly, and stone dust can scar your lungs.','soft');const t=window.toolbox.picker(true);body.append(t);
  bar.classList.add('two');bar.append(btn('Back','',()=>step(1)),btn('Next: look around','pri',()=>{if(!t.querySelector('[aria-pressed=true]')){st.noTools=true;save()}step(3)}));
}

// ---------- the walk round the menu ----------
let tour=null;
const STOPS=[['#menu [data-v=add]','Add','Every rock starts here. One photo is enough, and you can add a whole pile at once.'],['#menu [data-v=collection]','Collection','Everything you save lands here. Tap a rock for its care guide and home tests. Your wishlist is here too.'],
 ['#menu [data-v=identify]','Identify','Holding a mystery? One tap from anywhere and you’re working out what it is.'],['#menu [data-v=tidy]','Workshop','For later, if you catch the polishing bug. It tracks a rock tumbler and says which tools are safe on stone.'],['[data-page=home] [data-map]','Everything it can do','The whole app on one page. If you forget all of this, remember this button.']];
function startTour(){
  st.step=3;save();app.go('home');scrollTo(0,0);const ring=el('div'),box=el('div');ring.id='ring';box.id='tour';box.setAttribute('role','dialog');box.setAttribute('aria-labelledby','tourT');document.body.append(ring,box);tour={ring,box,i:0};
  for(const n of document.body.children)if(n!==box&&n!==ring&&!/^(SCRIPT|STYLE|LINK)$/.test(n.tagName))n.inert=true;
  box.addEventListener('keydown',e=>{if(e.key==='Escape')endTour()});addEventListener('resize',place);stop();
}
function stop(){const[,t,d]=STOPS[tour.i],b=tour.box,last=tour.i===STOPS.length-1;b.innerHTML='';const h=el('h2',null,t);h.id='tourT';h.tabIndex=-1;const a=el('div','acts');a.append(last?el('span','n',`${tour.i+1} of ${STOPS.length}`):btn('Stop here','linkish',()=>endTour()),btn(last?'Got it':'Next','pri',()=>{if(last)endTour();else{tour.i++;stop()}}));b.append(h,el('p',null,d),a);place();h.focus({preventScroll:true})}
function place(){
  if(!tour)return;const n=document.querySelector(STOPS[tour.i][0]),r=n.getBoundingClientRect(),up=r.top>innerHeight/2,{box:b,ring:g}=tour;g.style.cssText=`left:${r.left+3}px;top:${r.top+3}px;width:${r.width-6}px;height:${r.height-6}px`;
  b.classList.toggle('below',!up);b.style.top=up?'auto':r.bottom+18+'px';b.style.bottom=up?innerHeight-r.top+18+'px':'auto';const w=Math.min(400,innerWidth-32),l=Math.max(16,Math.min(innerWidth-16-w,r.left+r.width/2-w/2));b.style.left=l+'px';b.style.right='auto';b.style.width=w+'px';b.style.setProperty('--ax',Math.max(26,Math.min(w-26,r.left+r.width/2-l))+'px');
}
function endTour(quiet){
  removeEventListener('resize',place);tour?.ring.remove();tour?.box.remove();tour=null;for(const n of document.body.children)n.inert=false;
  st.welcome='done';st.step=0;save();drawHome();$('hTitle').scrollIntoView({block:'nearest'});if(!quiet)app.toast(real().length?'That’s it. You’re set.':'That’s it. Add a rock whenever you find one.',5000);
}

// ---------- a rock spot's own greeting: page.html#at-copper-creek ----------
// letters, digits and hyphens only, 40 at most, and it's always shown as text
function spotFrom(h){
  const m=/^#at-([a-z0-9-]{1,200})/i.exec(h||'');if(!m)return'';let out='';
  for(const w of m[1].split('-').filter(Boolean)){const n=/^(nc|sc|ga|tn|va|wv|ky|al|fl|llc|usa)$/i.test(w)?w.toUpperCase():out&&/^(of|the|and|at|in|on|de|la)$/i.test(w)?w.toLowerCase():w[0].toUpperCase()+w.slice(1).toLowerCase();
    if((out+' '+n).trim().length>40)return out.replace(/( (of|the|and|at|in|on|de|la))+$/i,'')||n.slice(0,40);out=(out+' '+n).trim()}
  return out}
const freshSpot=()=>!!st.spot&&Date.now()-st.spotAt<864e5; // a day later they've gone home
function arrive(){
  const s=spotFrom(location.hash);if(!s)return false;const was=app.P().where;
  st.spots=[...st.spots.filter(x=>x!==s),s].slice(-8);const mine=!was||was===st.spot;st.spot=s;st.spotAt=Date.now();if(st.draft.where!=null&&st.draft.where===was)delete st.draft.where;save();
  if(mine)app.setPref('where',s);
  try{history.replaceState(null,'','#home')}catch{}app.showPage('home');drawSpot();return true;
}
function leaveSpot(){if(st.spot&&!freshSpot()){const s=st.spot;st.spot='';save();if(app.P().where===s)app.setPref('where','');if(st.draft.where===s)delete st.draft.where}}
function drawSpot(){
  leaveSpot();const l=$('spotLine'),w=app.P().where,on=freshSpot()&&w===st.spot;l.classList.toggle('hidden',!on);if(!on)return;
  l.innerHTML='';l.append(el('span',null,`New rocks will say they came from ${w}.`),btn('Somewhere else','linkish',()=>{app.setPref('where','');st.spot='';save();drawSpot();drawHome()}));
}
addEventListener('hashchange',()=>{if(arrive()&&!wel)drawHome()});

// ---------- start ----------
let begun=false;
function begin(){
  if(begun||!app.loaded())return;begun=true;
  // someone who already has rocks doesn't need a welcome. They can still open it
  if(st.welcome==='new'&&real().length){st.welcome='skipped';save()}
  if(st.welcome==='new'||st.welcome==='open')openWelcome();else pageTip(app.page());
}
arrive();drawSpot();
document.addEventListener('rocks-changed',()=>{drawHome();drawEmpty();drawIdeas();begin()});
document.addEventListener('tools-changed',()=>drawTrail());
document.addEventListener('ai-known',()=>{if(app.page()==='map')drawMap();const n=$('welName');if(n&&app.ai())n.placeholder='Leave blank and Claude will guess'});
document.addEventListener('page-shown',drawSpot);
if(app.page()==='map')drawMap();if(app.page()==='setup')drawHelp();
drawHome();drawEmpty();drawIdeas();begin();
return{open:openWelcome,detect,canDetect,notesOf,state:()=>({...st})};
})();
