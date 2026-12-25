// The welcome tour: what this is, what brought you here, a first rock, its path, a few tools, and where things are.
// Every step can be skipped. Progress is kept on this device, so closing it halfway loses nothing.
window.welcome=(()=>{
let A=null,S={step:0,done:false,hide:false,rock:''},box=null,from=null,draft={name:'',type:'',where:undefined,why:'',care:'',photos:[],many:''}; // photos are saved the moment they're picked, so a reload can't lose them
const KEY='welcome-c',count=6,blank=()=>({name:'',type:'',where:undefined,why:'',care:'',photos:[],many:''});try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
if(S.draft&&typeof S.draft==='object')draft={...blank(),...S.draft,photos:(Array.isArray(S.draft.photos)?S.draft.photos:[]).filter(x=>typeof x==='string')};
S.step=Math.min(count-1,Math.max(0,+S.step||0));
const hasDraft=()=>!!(draft.name.trim()||draft.photos.length);
const save=()=>{S.draft=hasDraft()||draft.where!==undefined?draft:null;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const go=n=>{S.step=n;save();draw()},rock=()=>A.rocks.find(r=>r.id===S.rock);
// whatever they typed or photographed becomes a rock, however they leave this step. Undo can take it back
async function store(){
  const d=draft,pics=d.photos.filter(p=>window.pic(p)),info={type:d.type,where:(d.where??A.P.where??'').trim(),notes:d.why,care:d.care};let id='';
  if(d.many==='several'){for(const p of pics)id=await A.addRock({...info,...(p===pics[0]?{name:d.name.trim()}:{type:'',notes:'',care:''}),photos:[p]})}else id=await A.addRock({...info,name:d.name.trim(),photos:pics});
  S.rock=id;draft=blank();save();return id;
}
async function tidy(){if(!hasDraft())return true;try{const n=draft.name.trim();await store();A.toast(n?`Saved ${n} in My rocks.`:'Saved your rock in My rocks.',4000);return true}catch{return false}} // if saving fails the draft stays
async function finish(){await tidy();S.done=true;S.step=0;S.open=false;save();shut();A.go('home')}
async function later(){const b=await tidy();S.open=false;save();shut();if(!b)A.toast('That rock isn’t saved yet. It’s still in the tour, so open the tour to finish it.',6000)}
function shut(){box.classList.add('hidden');box.innerHTML='';document.body.style.overflow='';document.body.classList.remove('touring');window.bench.draw();{const f=from;setTimeout(()=>{if(f?.isConnected)f.focus()})}}
const WHY=[['name','loupe','I found a rock. What is it?'],['clean','brush','I want to clean one without wrecking it'],['polish','tumbler','I want to make one shiny'],['keep','bucket','I’ve got a pile to keep track of'],['show','box','I just want to look around']];
const SAID={name:'Start with a photo. You don’t have to know its name yet.',clean:'Good. The first thing to know is whether it can get wet.',polish:'Good. Some rocks love a tumbler, and some fall apart in one. It starts with knowing which you have.',keep:'Start with one, so you see how it works. After that you can add the whole pile at once.',show:'Add one if you have it handy, or skip this and look at samples.'};
const STEPS=[
 b=>{ // 0: what is this
  b.classList.add('cover');const s=window.bench.spot();if(s)b.append(el('span','tape','You’re at '+s.n));
  b.append(head('You found a rock. Now what?'),el('p','wlead','Rock Inventory keeps track of your rocks and shows you the next safe step for each one.'));
  const p=el('ol','wpath');window.rockPath.STOPS.forEach(([k,t])=>{const l=el('li');l.innerHTML=window.rockPath.stone(k);l.append(el('span',null,t));p.append(l)});b.append(p);
  if(s)b.append(el('p',null,`Rocks you add today will say they came from ${s.n}. You can change that any time.`));
  if(A.temporary)b.append(el('p','wtemp','Heads up: this browser won’t keep what you add. Private windows do that. Open this page in a normal window to keep your rocks.'));
  acts(b,[['Show me how','pri',()=>go(1)],['Look around with sample rocks','',async()=>{await window.bench.loadSamples();later();A.go('home')}],['Had this before? Bring your rocks back','lk',async()=>{await later();A.bringBack()}],['Skip the tour','lk',later]])},
 b=>{ // 1: what brought you
  b.append(head('What brought you here?'),el('p',null,'This decides what’s at the top of your bench. Everything else is still there.'));
  const w=el('div','wopts');WHY.forEach(([k,a,t])=>{const x=btn('','wopt',()=>{window.bench.why(k);S.why=k;go(2)});x.innerHTML=`<i>${window.bitArt(a)}</i>`;x.append(el('span',null,t));x.setAttribute('aria-pressed',S.why===k);w.append(x)});b.append(w)},
 b=>{ // 2: a first rock
  if(rock()){b.append(head('You’ve added your first rock'));const c=el('div','wdone');c.append(pic(rock()),el('b',null,A.callIt(rock())));b.append(c,el('p',null,'You can add more from the yellow button at the bottom of the screen.'));acts(b,[['See its path','pri',()=>go(3)]]);return}
  b.append(head('Put your first rock on the bench'),el('p',null,SAID[S.why]||'A photo, a name, or neither. You can fill in the rest later.'));
  const f=el('form','wform2'),ph=el('label','wphoto'),fi=el('input'),strip=el('div','wpics'),ask=el('div','wmany'),y=el('button','pri','Save my first rock');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.id='wFile';
  const m=el('p','msg');m.setAttribute('role','status');
  const show=()=>{
    const k=draft.photos.length;ph.querySelector('.in')?.remove();const n=el('span','in'+(k?' slim':''));if(k)n.append(el('b',null,'Add another photo'));else{n.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>';n.append(el('b',null,'Add a photo'),el('small',null,'Take one, or use one you have'))}ph.append(n);
    strip.innerHTML='';draft.photos.forEach((p,i)=>{const d=el('span'),im=el('img'),x=btn('×','',()=>{draft.photos=draft.photos.filter(q=>q!==p);save();show()});im.src=window.pic(p);im.alt=`Your photo ${i+1}`;x.setAttribute('aria-label',`Remove photo ${i+1}`);d.append(im,x);strip.append(d)});
    ask.innerHTML='';if(k<2)draft.many='';else{const g=el('div','wtwo');g.setAttribute('role','group');g.setAttribute('aria-label','One rock or several?');for(const[v,t]of[['one','One rock'],['several',`${k} rocks`]]){const x=btn(t,'',()=>{draft.many=v;save();show();m.textContent=''});x.setAttribute('aria-pressed',draft.many===v);g.append(x)}ask.append(el('b',null,`Are these ${k} photos of one rock, or ${k} different rocks?`),g);if(draft.many==='several'&&draft.name.trim())ask.append(el('p','msg','The name goes on the first one. You can name the rest after.'))}
    y.textContent=draft.many==='several'?`Save my first ${k} rocks`:'Save my first rock'};
  fi.addEventListener('change',async()=>{const l=[...fi.files].slice(0,12);fi.value='';if(!l.length)return;m.textContent='Getting your photo ready…';let bad=0;for(const x of l)try{const id=await A.keepPhoto(await A.shrink(x,1600,.85));draft.photos=[...draft.photos,id];save()}catch{bad++}m.textContent=bad?'One photo couldn’t be read. Try another one.':'';if(ph.isConnected)show()});ph.append(fi);show();
  const d=el('div','f'),l=el('label',null,'What is it?'),i=el('input');i.id='wRock';l.htmlFor='wRock';i.maxLength=120;i.autocomplete='off';i.placeholder='Leave it blank if you don’t know';i.value=draft.name;i.addEventListener('input',()=>{draft.name=i.value;draft.type=draft.care='';save()});
  d.append(l,i);const h=btn('Not sure? Answer a few questions','wide',()=>window.bench.detective(x=>{Object.assign(draft,{name:x.name,type:x.type,why:x.why||'',care:x.care||''});save();i.value=x.name;m.textContent=`Filled in ${x.name}. Change it if that’s wrong.${x.care?' '+x.care:''}`;i.focus()}));
  const w=el('div','f'),wl=el('label',null,'Where did it come from?'),wi=el('input');wi.id='wPlace';wl.htmlFor='wPlace';wi.maxLength=200;wi.autocomplete='off';wi.placeholder='A creek, a mine, a shop, the driveway';wi.value=draft.where??(A.P.where||'');wi.addEventListener('input',()=>{draft.where=wi.value;save()});w.append(wl,wi);
  f.append(ph,strip,ask,d,h,w,m);const a=el('div','wacts');a.append(y);f.append(a);
  f.addEventListener('submit',async e=>{e.preventDefault();if(!hasDraft()){m.textContent='Add a photo or type a name first. A guess is fine.';i.focus();return}
    if(draft.photos.length>1&&!draft.many){m.textContent='';ask.classList.add('nudge');ask.scrollIntoView({block:'center'});ask.querySelector('button').focus();return}
    y.disabled=true;m.textContent='Saving…';try{await store();go(3)}catch{m.textContent='That didn’t save. Try again.';y.disabled=false}});
  b.append(f);acts(b,[['Skip this step','lk',async()=>{if(await tidy())go(3);else m.textContent='That didn’t save. Try again.'}]])},
 b=>{ // 3: its path, worked out for real
  const mine=rock(),r=mine||{id:'example',name:'Rose quartz',type:'Mineral / crystal',stage:'Raw',photos:['x'],count:1,example:true},o=window.rockPath.of(r);
  b.append(head(mine?`Here’s the path for ${/^not sure$/i.test(r.name)?'your rock':r.name}`:'Every rock gets a path'));
  if(!mine)b.append(el('p',null,'This is what you’d see for a piece of rose quartz.'));
  const c=el('div','wtray');c.append(window.rockPath.track(r,()=>{}));c.querySelectorAll('button').forEach(x=>{x.replaceWith(Object.assign(el('span',x.className),{innerHTML:x.innerHTML}))});
  const d=window.rockPath.detail(r,o.next||'show');c.append(el('span','tape','Next step'),el('h3',null,d.h),el('p',null,d.teach));if(d.ways[0]){const l=el('ol');d.ways[0].s.slice(0,3).forEach(x=>l.append(el('li',null,x)));c.append(l)}d.warn.slice(0,1).forEach(x=>c.append(el('p','wstop',x)));const big=window.rockPath.warnings(r);if(big.length)b.append(...big);b.append(c);
  const no=['shape','polish'].filter(k=>o.S[k]==='skip')[0];
  if(no&&o.kind!=='danger')b.append((()=>{const p=el('p','wnote');p.append(el('b',null,`Why ${no==='shape'?'shaping':'polishing'} is crossed out: `),window.rockPath.detail(r,no).why);return p})());else if(o.kind!=='danger')b.append(el('p','wnote',o.kind==='unknown'?'It won’t send an unknown rock to water or a grinder. Some soft and metallic ones would be ruined.':'Some rocks skip steps. A fossil never gets ground down, and a soft or metallic stone stays out of the wash and the tumbler. The app checks for you.'));
  acts(b,[['Got it','pri',()=>go(4)]])},
 b=>{ // 4: tools
  b.append(head('What’s in your toolbox?'),el('p',null,'Tap anything you own. The steps change to fit what you have. An old soft toothbrush counts as a brush.'),window.toolbox.picker(true));
  const n=el('p','wnote');n.setAttribute('role','status');const say=()=>{const q=x=>window.toolbox.owned(x),k=window.toolbox.items().length;n.textContent=!k?'Nothing yet? That’s fine. Cleaning and naming need almost nothing.':q('p4300')&&!(q('mask')&&q('goggles'))?'You have a power tool. Get goggles and a dust mask before you grind anything.':q('tumbler')?'A tumbler. Good. The app will tell you which rocks can go in.':q('mask')&&q('goggles')?'Goggles and a mask. That’s the right place to start.':`${k} on your list. Add more any time in My tools.`};say();S.say=undefined;document.addEventListener('tools-changed',()=>{if(n.isConnected)say()});b.append(n);
  acts(b,[['Next','pri',()=>go(5)]])},
 b=>{ // 5: where things are
  b.append(head('Where everything is'));const l=el('ul','wmap'),I=k=>document.querySelector(`#menu [data-v=${k}] svg`)?.outerHTML||'';
  for(const[k,t,x]of[['home','Bench','Pick a job, or carry on with the last rock.'],['collection','My rocks','Every rock, with its next step.'],['add','Add','Something new, with or without a photo.'],['identify','Identify','Work out what you’re holding.'],['all','More','Everything the app can do, and this tour.']]){const i=el('li',k==='add'?'y':'');i.innerHTML=I(k);const s=el('span');s.append(el('b',null,t),el('small',null,x));i.append(s);l.append(i)}
  b.append(l,el('p','wnote',A.temporary?'This browser isn’t keeping what you add. Private windows do that. Open the app in a normal window to keep your rocks.':'Your rocks are kept in this browser, on this device. There’s no account. Some phones clear a site that isn’t opened for a week or more, so save a copy before you go home (More, then Back up and restore) or add the app to your Home Screen.'+(A.ai?' A photo you ask Claude about is sent to Claude.':'')));
  acts(b,[['Go to my bench','pri',finish],...(A.rocks.length?[]:[['Set out some sample rocks first','',async()=>{await window.bench.loadSamples();finish()}]])])}];
const head=t=>{const h=el('h2',null,t);h.id='wTitle';h.tabIndex=-1;return h},pic=r=>{const p=(r.photos||[])[0];if(p){const i=el('img');i.src=window.pic(p);i.alt='';return i}const s=el('span','np');s.innerHTML=window.rockPath.blank;return s};
function acts(b,l){const a=el('div','wacts');l.forEach(([t,c,f])=>a.append(btn(t,c,f)));b.append(a)}
function draw(){
  box.innerHTML='';const n=S.step,w=el('div','winner'),t=el('div','wtop');
  t.append(n?btn('Back','lk',()=>go(n-1)):el('span'));const p=el('div','wrule');p.setAttribute('role','img');p.setAttribute('aria-label',`Step ${n+1} of ${count}`);for(let i=0;i<count;i++)p.append(el('i',i<n?'did':i===n?'on':''));t.append(p);
  const x=btn(n?'Finish later':'Close','lk',later);t.append(x);const b=el('div','wbody');w.append(t,b);box.append(w);STEPS[n](b);if(n===1||n===4)acts(b,[['Skip this step','lk',()=>go(n+1)]]);box.scrollTop=0;b.querySelector('#wTitle').focus({preventScroll:true});
}
function open(again){from=document.activeElement;if(again){S.step=0;S.rock=''}S.hide=false;S.open=true;save();box.classList.remove('hidden');document.body.style.overflow='hidden';document.body.classList.add('touring');draw()}
return{count,state:()=>S,open,back(){if(S.step>0)go(S.step-1);else later()},hide(){S.hide=true;save()},
  init(a){A=a;box=document.getElementById('welcome');
    box.addEventListener('keydown',e=>{if(e.target.closest('#detOv'))return;if(e.key==='Escape')later();if(e.key==='Tab'){const f=[...box.querySelectorAll('button,input,a')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}})},
  // first visit opens it; so does coming back after a reload in the middle. Closing it by hand leaves a card on the bench instead
  first(){if(S.done||S.hide)return;let seen=true;try{seen=!!localStorage.getItem(KEY)}catch{}if(!seen&&A.rocks.length)return;if(!seen||S.open)open()}};
})();
