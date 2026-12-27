// The bench: the home page, a page for each job (clean, shape, polish, show off), "Everything it can do",
// the sample rocks notice, a rock spot's greeting from the sign (#at-some-place), and the name helper.
window.bench=(()=>{
let A=null,samples=0;const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const keep=(k,v)=>{try{v==null?localStorage.removeItem(k+'-c'):localStorage.setItem(k+'-c',JSON.stringify(v))}catch{}},read=k=>{try{return JSON.parse(localStorage.getItem(k+'-c'))}catch{return null}};
const real=()=>A.rocks.filter(r=>!r.demo);

// ---------- a sign at a rock spot can open the app with #at-copper-creek ----------
let spot=null;
const CAPS=new Set('nc sc ga tn va wv ky llc usa nm az ny tx'.split(' ')),SMALL=new Set('of the and at in on by for'.split(' ')),DAY=24*36e5;
function placeName(s){ // "copper-creek-gem-mine-nm" to "Copper Creek Gem Mine NM", cut at a whole word
  let w=s.toLowerCase().split('-').filter(Boolean).map(x=>x.slice(0,24)),last=w.length-1;
  w=w.map((x,i)=>CAPS.has(x)?x.toUpperCase():i&&i<last&&SMALL.has(x)?x:/^mc[a-z]{3,}/.test(x)?'Mc'+x[2].toUpperCase()+x.slice(3):x[0].toUpperCase()+x.slice(1));
  while(w.length>1&&w.join(' ').length>40)w.pop();while(w.length>1&&SMALL.has(w[w.length-1]))w.pop();return w.join(' ');
}
function readSpot(){
  const m=/^#at-([a-z0-9-]{1,120})$/i.exec(location.hash);if(!m)return false;
  const n=placeName(m[1]);
  try{history.replaceState(null,'',location.pathname+location.search+'#home')}catch{try{location.hash='home'}catch{}}
  if(!n)return true;spot={n,at:Date.now()};keep('spot',spot);return true;
}
readSpot();if(!spot){spot=read('spot');if(spot&&(typeof spot.n!=='string'||Date.now()-spot.at>DAY))spot=null} // the greeting lasts a day. After that new rocks stop saying they came from here
const places=()=>{const l=read('places');return Array.isArray(l)?l.filter(x=>typeof x==='string'):[]};
function useSpot(){ // new rocks say they came from here, until someone changes it
  if(!spot){const was=read('spotWhere');if(was){if(A.P.where===was)A.setPref('where','');keep('spotWhere',null)}return}
  keep('places',[spot.n,...places().filter(x=>x!==spot.n)].slice(0,12));if(read('spotUsed')===spot.n+spot.at)return;const was=read('spotWhere');
  if(!A.P.where||A.P.where===was){A.setPref('where',spot.n);keep('spotWhere',spot.n)}keep('spotUsed',spot.n+spot.at);
}
addEventListener('hashchange',()=>{if(readSpot()&&A){useSpot();A.go('home');draw()}});

// ---------- home: what would you like to do? ----------
const DO={
 name:{t:'Find out what it is',s:'Name it',a:'loupe',go:()=>A.go('identify'),d:'Answer a few questions about the rock in your hand'},
 clean:{t:'Clean a rock safely',s:'Clean it',a:'brush',go:()=>A.go('clean'),d:'Which ones can get wet, and which never should'},
 shape:{t:'Shape a rock',s:'Shape it',a:'dmd',go:()=>A.go('shape'),d:'By hand, with a rotary tool or in a tumbler'},
 polish:{t:'Make a rock shine',s:'Polish it',a:'tumbler',go:()=>A.go('polish'),d:'Tumbler steps, and rocks that should stay out'},
 show:{t:'Show off what you have',s:'Show it off',a:'box',go:()=>A.go('showoff'),d:'A full-screen gallery and a good photo'},
 find:{t:'Find more rocks',s:'Find more',a:'hammer',go:()=>A.go('wishlist'),d:'A wishlist of what you’d love to find'},
 keep:{t:'Log a whole pile',s:'Log a pile',a:'bucket',go:()=>{A.go('add');A.openMore();A.click('batchBtn')},d:'One photo each, saved in one go'}};
function drawDo(){
  const g=$('doGrid'),why=read('why'),top=DO[why]?why:'name';g.innerHTML='';
  [top,...Object.keys(DO).filter(k=>k!==top)].forEach((k,i)=>{const d=DO[k],b=btn('','dotile'+(i?'':' wide'),d.go);b.dataset.do=k;b.innerHTML=`<i>${window.bitArt(d.a)}</i>`;const t=el('span');t.append(el('b',null,i?d.s:d.t));if(!i)t.append(el('small',null,d.d));b.append(t);g.append(b)});
}
const due=r=>r.tumble?.on&&A.isDue(r.tumble);
function lineup(){ // whose turn is it: anything wrong or due first, then the ones already started, then the newest
  const P=window.rockPath,score=r=>{const o=P.of(r);return o.stop?4:due(r)?3:o.on?0:(r.path||r.stage!=='Raw')&&o.next!=='show'?2:o.next==='show'?.5:1};
  return A.rocks.filter(r=>P.of(r).next).map(r=>[score(r),+r.updated||+r.created||0,r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]).map(x=>x[2]);
}
const pic=r=>{const p=(r.photos||[])[0];if(p){const i=el('img');i.src=window.pic(p);i.alt='';return i}const s=el('span','np');s.innerHTML=window.rockPath.blank;return s};
function row(r,why){const b=btn('','jrow',()=>A.open(r));b.append(pic(r));const t=el('span');t.append(el('b',null,A.callIt(r)));if(r.demo)t.append(el('em','smp','Sample'));t.append(el('small',null,why||window.rockPath.line(r)));b.append(t);return b}
function drawNext(){
  const n=$('nextBox');n.innerHTML='';const l=lineup();
  if(!A.rocks.length){const t=el('div','tray empty0');t.append(el('span','tape','Empty tray'));const p=window.rockPath;const s=el('div','ghost');s.setAttribute('aria-hidden','true');p.STOPS.forEach(([k,x])=>{const d=el('span');d.innerHTML=p.stone(k);d.append(el('small',null,x));s.append(d)});
    t.append(el('h2',null,'Your first rock goes here'),el('p',null,'Every rock you add gets a path like this one. The app works out the next step, and says which steps to skip so you don’t ruin it.'),s);
    const a=el('div','acts');a.append(btn('Use samples','',loadSamples),btn('Add a rock','pri',()=>A.go('add')));t.append(a,btn('Had this before? Bring your rocks back','lk',()=>A.bringBack()));n.append(t);return}
  if(!l.length){const t=el('div','tray');t.append(el('span','tape','All caught up'),el('h2',null,'Every rock has reached the shelf'),el('p',null,'Time to go find another one.'));n.append(t);return}
  const r=l[0],t=el('div','tray now'),h=btn('','nowrow',()=>A.open(r)),x=el('span');x.append(el('b',null,A.callIt(r)));if(r.demo)x.append(el('em','smp','Sample'));x.append(el('small',null,'Next: '+window.rockPath.line(r)[0].toLowerCase()+window.rockPath.line(r).slice(1)));h.append(pic(r),x);
  t.append(el('span','tape','Pick up where you left off'),h,window.rockPath.track(r));t.append(btn('Show me how','pri',()=>A.open(r)));n.append(t);
  if(l.length>1){const u=el('div','tray'),hd=el('div','rhead');hd.append(el('h2',null,'Also waiting'));const a=el('a',null,'See them all');a.href='#collection';hd.append(a);u.append(hd);l.slice(1,4).forEach(y=>u.append(row(y)));n.append(u)}
}
function drawNotices(){
  const n=$('notices');n.innerHTML='';
  if(spot){const d=el('div','spot');d.append(el('span','tape','You’re at '+spot.n));const p=el('p');if(A.rocks.length&&A.P.where===spot.n){n.append(d);return}p.append(A.P.where===spot.n?'Rocks you add today will say they came from here. ':'',btn(A.P.where===spot.n?'Change that':'Hide this','lk',()=>{if(A.P.where===spot.n){A.go('setup');A.openSet('Adding rocks')}else{keep('spot',null);spot=null;draw()}}));d.append(p);n.append(d)}
}
function drawCards(){
  const n=$('nudges');n.innerHTML='';const w=window.welcome?.state()||{};
  if(!w.done&&!w.hide){const d=el('div','tray tour');d.append(el('span','tape','Welcome tour'),el('h2',null,w.step?'Pick up where you stopped':'New here? Start with the tour'),el('p',null,w.step?`You’re on step ${w.step+1} of ${window.welcome.count}. It takes about two minutes.`:'It takes about two minutes. You’ll add a rock and pick a couple of tools.'));
    const a=el('div','acts');a.append(btn('No thanks','',()=>{window.welcome.hide();draw()}),btn(w.step?'Keep going':'Start the tour','pri',()=>window.welcome.open()));d.append(a);n.append(d)}
  const k=real().length,days=A.lastBackup?(Date.now()-A.lastBackup)/864e5:1e9,off=read('bkoff')||0;
  if(k>=5&&A.P.bk&&days>A.P.bk&&Date.now()-off>7*864e5){const d=el('div','tray');d.append(el('span','tape',`${k} rocks and counting`),el('h2',null,'Worth making a backup'),el('p',null,'Your rocks are kept in this browser, on this device. Some phones clear a site that isn’t opened for a week or more. A backup is one file you can keep anywhere.'));const a=el('div','acts');a.append(btn('Not this week','',()=>{keep('bkoff',Date.now());draw()}),btn('Back up now','pri',()=>A.toUtil('backupBox')));d.append(a);n.append(d)}
}
async function loadSamples(){A.toast('Setting out some sample rocks…');try{await window.demoRocks.load();A.toast('8 sample rocks are on your bench.',3000)}catch{A.toast('The samples didn’t load. Try again.',4000)}}
async function clearSamples(){try{await window.demoRocks.clear();A.toast('Samples cleared. Your own rocks weren’t touched.',4000)}catch{A.toast('Those didn’t clear. Try again.',4000)}}
function drawSamples(){
  samples=A.rocks.filter(r=>r.demo).length;document.querySelectorAll('.samplebar').forEach(b=>{b.innerHTML='';b.classList.toggle('hidden',!samples);if(samples)b.append(el('span',null,samples===A.rocks.length?'Made-up sample rocks':`${samples} are made-up samples`),btn('Clear them','',clearSamples))});
}

// ---------- drawings for upkeep, the four tumbler steps and the wishlist's empty tray ----------
const S='stroke-linecap="round" stroke-linejoin="round" fill="none"',ICON={
 save:`<rect x="9" y="19" width="30" height="21" rx="4" fill="#4b90c8"/><rect x="9" y="19" width="30" height="7" rx="3" fill="#336f9f"/><rect x="20" y="29" width="8" height="5" rx="1.500" fill="#e8f0ec"/><path d="M24 4v12M18.500 11l5.500 6 5.500-6" stroke="#eaa206" stroke-width="4" ${S}/>`,
 undo:`<path d="M12 19h17a10 10 0 010 20H17" stroke="#4b90c8" stroke-width="5" ${S}/><path d="M20 9L10 19l10 10" stroke="#4b90c8" stroke-width="5" ${S}/><circle cx="16" cy="39" r="3.500" fill="#eaa206"/>`,
 twin:`<path d="M6 31c-2-8 3-15 10-16 8-1 13 4 14 11 0 7-5 11-12 11S8 36 6 31z" fill="#9aa79f"/><path d="M19 27c-2-8 3-15 10-16 8-1 13 4 14 11 0 7-5 11-12 11s-10-1-12-6z" fill="#4b90c8"/><path d="M29 11c7-1 12 3 14 9l-9 3-9-5z" fill="#7bb3df"/>`,
 gap:`<rect x="9" y="7" width="30" height="35" rx="4" fill="#c89a62"/><rect x="13" y="12" width="22" height="26" rx="2" fill="#f3f7f4"/><path d="M17 19h14" stroke="#4b6271" stroke-width="3" ${S}/><path d="M17 26h14M17 32h9" stroke="#e07a66" stroke-width="3" stroke-dasharray="1 5" ${S}/><rect x="18" y="4" width="12" height="7" rx="2.500" fill="#4b6271"/>`,
 later:`<path d="M8 32C4 21 11 15 19 12c10-5 19-1 22 8 4 10-1 18-9 20-9 3-21 2-24-8z" fill="#9aa79f"/><path d="M19 12c10-5 19-1 22 8l-12 3-14-3z" fill="#b8c3bc"/><path d="M20 24c0-6 10-6 10-.500 0 4-5 4-5 7.500M25 36v.200" stroke="#12241c" stroke-width="3.500" ${S}/>`};
const icon=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[k]}</svg>`,draws=k=>ICON[k]?icon(k):window.bitArt(k);
// the same stone after each step in the barrel: jagged, rounder, smooth, shiny
const ROLL=[['Coarse','Rounds it','M9 30L7 20l7-3 3-7 9 2 6-3 5 8 4 4-2 8-5 3-3 6-9-2-8 2-3-5z','#8f6a5b','#a98375'],['Medium','Smooths it','M8 28c-1-6 1-9 6-12 4-5 9-6 15-4 6 1 11 6 11 12 0 7-4 11-11 13-8 2-19 1-21-9z','#a65a45','#c17a64'],['Pre-polish','Takes the haze off','M7 26c0-9 7-15 17-15s17 6 17 14-7 14-17 14S7 34 7 26z','#b64c31','#cf6b4d'],['Polish','Makes it shine','M7 26c0-9 7-15 17-15s17 6 17 14-7 14-17 14S7 34 7 26z','#c8452b','#ea7452']];
function roll(){const o=el('ol','roll');ROLL.forEach(([t,s,d,a,b],i)=>{const l=el('li');l.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="${a}"/><path d="${d}" fill="${b}" transform="translate(5 3) scale(.72)"/>${i>1?`<path d="M13 22c2-4 6-6 11-6.500" fill="none" stroke="#fff" stroke-opacity="${i>2?1:.45}" stroke-width="3" stroke-linecap="round"/>`:''}${i>2?'<path d="M41 5v7M37.500 8.500h7" stroke="#e9b500" stroke-width="2.200" stroke-linecap="round"/>':''}</svg>`;l.append(el('b',null,t),el('small',null,s));o.append(l)});return o}
const IDEAS=[['Geode','M7 26c0-9 7-15 17-15s17 6 17 14-7 14-17 14S7 34 7 26z M14 26c0-5 4-8 10-8s10 3 10 7-4 8-10 8-10-3-10-7z'],['Garnet','M24 7l13 8v17l-13 9-13-9V15z M24 7v12l13-4M24 19l-13-4M24 19v22'],['Shark tooth','M9 13c9-5 21-5 30 0-2 8-9 12-15 28-6-16-13-20-15-28z M9 13c4 6 9 5 15 5s11 1 15-5'],['Amethyst','M10 41V24l5-7 5 7v17M20 41V14l6-8 6 8v27M32 41V27l4-6 4 6v14M7 41h36'],['Agate','M7 26c0-9 7-15 17-15s17 6 17 14-7 14-17 14S7 34 7 26z M13 26c0-5 4-9 11-9s11 4 11 8-5 8-11 8-11-3-11-7z M19 25c0-2 2-3 5-3s5 1 5 3-2 3-5 3-5-1-5-3z'],['Arrowhead','M24 5l11 25-6 1 1 11h-12l1-11-6-1z M24 5v26']];
function wishTray(pick){ // an empty specimen tray with outlines of things people hope to find. Tap one to start with it
  const t=el('div','tray wishtray');t.append(el('span','tape','Nothing on the list yet'),el('p',null,'Tap one to start with it, or type your own above.'));const g=el('div','slots');IDEAS.forEach(([n,d])=>{const b=btn('','slot',()=>pick(n));b.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;b.append(el('span',null,n));g.append(b)});t.append(g);return t}

// ---------- one page for each job ----------
const JOBS={
 clean:{h:'Clean a rock',a:'brush',p:'The first question is always the same: can this one get wet?',
  table:[['Rinse it','Solid, hard stones like quartz, agate and jasper. Lukewarm water, a drop of dish soap and a soft brush.','ok'],['Dry brush only','Anything soft, crumbly or metallic, like calcite, selenite and pyrite. Water can cloud, dissolve or rust them.','no'],['Dry brush first','Fossils. They can be weaker than the rock around them.','care'],['Not sure what it is?','Then it stays dry until you know.','no']],
  links:[['Find out what a rock is',()=>A.go('identify')]]},
 shape:{h:'Shape a rock',a:'dmd',p:'Shaping takes stone off, a little at a time. Grit is the sandy stuff that does the cutting, and its number tells you how fine it is. Low number, big grains.',
  grit:1,table:[['Every time','Goggles, a fitted N95 or P100 mask, and water on the stone. Dry dust from quartz, agate and jasper can scar your lungs.','no'],['Never these','Serpentine, soapstone, galena, cinnabar, and anything you can’t name. Their dust can carry asbestos, lead or mercury.','no'],['Power tools','Keep water off the tool itself, and plug it into a GFCI outlet, the kind with a test and a reset button. It cuts the power if water gets in.','care']],
  links:[['Bit guide: what each bit does',()=>A.go('bits')],['My tools',()=>A.go('tools')]]},
 polish:{h:'Polish a rock',a:'tumbler',p:'A polish is just scratches too small to see. A tumbler gets there by rolling stones in finer and finer grit, for about a week a step.',
  table:[['Good in a tumbler','Hard, solid stones: quartz, agate, jasper, petrified wood. Only mix stones that are about as hard as each other.','ok'],['Keep out','Soft stones, metallic stones, fossils, clusters with points, and anything you can’t name.','no'],['Never down the drain','Used grit sets like cement.','care']],
  links:[['Put rocks in the tumbler',()=>A.pickTumble()]]},
 showoff:{h:'Show it off',a:'box',p:'You did the work. Turn the rock slowly under a lamp until it catches the light. That’s its best side, and the one to photograph.',
  table:[['Light','Daylight in the shade, with no flash.','plain'],['Background','Plain white or gray paper.','plain'],['Distance','Close enough that the rock fills the picture.','plain']],
  links:[['Open the gallery',()=>A.openShow()],['See every rock',()=>A.go('collection')]]}};
function drawJob(k){
  const j=JOBS[k],box=$('job-'+k),P=window.rockPath,stop=k==='showoff'?'show':k;box.innerHTML='';
  const h=el('div','jobhead');h.innerHTML=`<i>${window.bitArt(j.a)}</i>`;h.append(el('h2',null,j.h));box.append(h,el('p','lead',j.p));
  if(j.grit){const g=el('div','gritbar');g.setAttribute('role','img');g.setAttribute('aria-label','Grit from rough to fine: 80 shapes, 220 smooths, 600 smooths more, 2000 is ready to polish');[[80,'Shapes'],[220,'Smooths'],[600,'Smoother'],[2000,'Polish next']].forEach(([n,t],i)=>{const d=el('span');d.innerHTML=`<svg viewBox="0 0 60 30" aria-hidden="true">${Array.from({length:[9,24,60,130][i]},(_,q)=>{const r=[4,2.2,1.2,.6][i],x=(q*37.7+i*5)%54+3,y=(q*23.3+q*q*1.7)%24+3;return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`}).join('')}</svg>`;d.append(el('b',null,String(n)),el('small',null,t));g.append(d)});box.append(g)}
  const t=el('div','rules');j.table.forEach(([a,b,c])=>{const d=el('div','r-'+c);d.append(el('b',null,a),el('p',null,b));t.append(d)});
  const now=lineup().filter(r=>P.of(r).next===stop),no=stop==='show'?[]:A.rocks.filter(r=>P.of(r).S[stop]==='skip');
  const ready=el('div','tray');ready.append(el('h3',null,now.length?`Ready for this: ${now.length}`:'Nothing at this step right now'));
  if(now.length)now.slice(0,12).forEach(r=>ready.append(row(r)));else{ready.append(el('p',null,A.rocks.length?'Rocks show up here when it’s their turn. Open any rock to see where it is on its path.':'Add a rock, or bring out some samples to see how this works.'));const a=el('div','acts');if(!A.rocks.length)a.append(btn('Use sample rocks','',loadSamples));a.append(btn('Add a rock','pri',()=>A.go('add')));ready.append(a)}
  const lk=el('div','linkrow');j.links.forEach(([a,f],i)=>lk.append(btn(a,k==='showoff'&&!i?'pri':'',f)));
  if(k==='polish'){const on=A.tumbling.filter(r=>r.tumble?.on);if(on.length){const d=el('div','tray');d.append(el('h3',null,`In the tumbler now: ${on.length}`));on.forEach(r=>d.append(row(r)));d.append(btn('Open the tumbler tracker','wide',()=>A.showTumbler()));box.append(d);if(!now.length)ready.classList.add('hidden')}}
  box.append(ready,lk,el('h3','sech3',k==='showoff'?'A good photo':'Know before you start'),t);
  if(no.length){const n=el('div','tray');n.append(el('h3',null,`Not these: ${no.length}`));no.forEach(r=>n.append(row(r,P.detail(r,stop).why||'You chose to skip this.')));box.append(n)}
}

// ---------- everything it can do ----------
const ALL=[
 ['Find and add',[['Add one rock','A photo or just a name. It takes ten seconds.','bucket',()=>A.go('add')],['Add a pile, one photo each','Take them one after another, then save them together.','box',()=>{A.go('add');A.openMore();A.click('batchBtn')}],['Many rocks in one photo','Lay them on white paper. The app cuts the picture up for you.','paper',()=>{A.go('add');A.openMore();A.click('splitBtn')}],['Fill in every detail','Size, color, weight, where you keep it, notes.','scale',()=>{A.go('add');A.click('addBtn')}],['Wishlist','What you’d love to find, plus tools to buy.','hammer',()=>A.go('wishlist')]]],
 ['Name it',[['Name that rock','Answer a few questions about what you see and feel.','loupe',()=>detective()],['Identify from a photo','Claude, an AI helper, gives its top three guesses. Needs a Claude account.','uv',()=>A.go('identify'),'ai'],['Most accurate ID','Four photos, a few questions and home tests.','streak',()=>{A.go('add');A.openMore();A.click('bestBtn')},'ai'],['Home tests','Shine, magnet, streak and scratch. Opens your newest rock at its tests.','nail',()=>A.openAt('tests')]]],
 ['Work on it',[['Clean a rock safely','Which ones can get wet, and which never should.','brush',()=>A.go('clean')],['Shape a rock','By hand, with a rotary tool or in a tumbler.','dmd',()=>A.go('shape')],['Polish a rock','What goes in a tumbler and what stays out.','rub',()=>A.go('polish')],['Tumbler tracker','Counts the days, warns about bad mixes, keeps before and after photos.','tumbler',()=>A.showTumbler()],['My tools','Tick off what you own. The steps change to fit.','rotary',()=>A.go('tools')],['Bit guide','Tap a picture of a bit to see what it’s for.','dsm',()=>A.go('bits')],['Care guide','Clean it, keep it, never, in a tumbler? On every rock’s page.','brush',()=>A.openAt('care')],['Fact card','What it’s made of and how it formed. On every rock’s page.','loupe',()=>A.openAt('facts')]]],
 ['Show it off',[['Photo gallery and slideshow','Full screen, in any order you like.','box',()=>A.openShow()],['Search and filter','By name, color, place, category or next step.','loupe',()=>{A.go('collection');$('q').focus()}]]],
 ['Keep it tidy',[['Back up and restore','One file with every rock and photo.','save',()=>A.toUtil('backupBox')],['Spreadsheet','Your list, ready for Excel or Google Sheets.','paper',()=>A.toUtil('backupBox')],['Undo','Take back your last 4 changes.','undo',()=>A.toUtil('undoBox')],['Finish later','Rocks you added without a name.','later',()=>A.finishLater()],['Fill in what’s missing','Goes through the gaps one rock at a time.','gap',()=>A.toUtil('gapTbox')],['Find duplicates','Join two entries for the same rock.','twin',()=>A.toUtil('dupBox')],['Settings','Colors, text size, and what’s on your bench.','cab',()=>A.go('setup')]]]];
function drawAll(){
  const box=$('allBox');box.innerHTML='';const top=el('div','tray');top.append(el('h3',null,'New here, or showing someone?'));const a=el('div','acts');a.append(samples?btn('Clear the samples','',clearSamples):btn('Use sample rocks','',loadSamples),btn('Take the tour','pri',()=>window.welcome.open(true)));top.append(el('p',null,'The tour takes about two minutes. Sample rocks let you try things without using your own.'),a);box.append(top);
  ALL.forEach(([h,l])=>{const s=el('div','allsec');s.append(el('h3',null,h));const g=el('div','allgrid');l.forEach(([t,d,k,f,ai])=>{const b=btn('','alltile',ai&&!A.ai?()=>A.go('identify'):f);b.innerHTML=`<i>${draws(k)}</i>`;const x=el('span');x.append(el('b',null,t),el('small',null,d));if(ai&&!A.ai)x.append(el('em','smp','Needs Claude'));b.append(x);g.append(b)});s.append(g);box.append(s)});
  box.append(el('p','msg',A.temporary?'This browser isn’t keeping what you add. Private windows do that. Open the app in a normal window to keep your rocks.':'Your rocks and photos are kept in this browser, on this device. They don’t follow you to another phone unless you make a backup and restore it there. Some phones clear a site that isn’t opened for a week or more, so save a copy before you go home, or add the app to your Home Screen.'+(A.ai?' A photo you ask Claude about is sent to Claude.':'')));
}

// ---------- the name helper ----------
let det=null,detFrom=null,held=null,cb=null,closeNow=null; // held: closed halfway, so its answers are still there
function detective(onPick){
  const ov=$('detOv');detFrom=document.activeElement;const same=held&&Date.now()-held.at<36e5&&$('detBody').children.length;cb=onPick||(y=>A.addNamed(y));if(!same)$('detBody').innerHTML='';ov.classList.remove('hidden');document.body.style.overflow='hidden';
  const close=done=>{ov.classList.add('hidden');held=done===true?null:{at:Date.now()};if(!held)$('detBody').innerHTML='';det=null;if(!document.querySelector('.ov:not(.hidden),#welcome:not(.hidden)'))document.body.style.overflow='';const f=detFrom;setTimeout(()=>{if(f?.isConnected)f.focus()})};det=close;
  if(same){let b=$('detBody').querySelector('.again');if(!b){b=btn('Start the questions over','lk again',()=>{held=null;close(true);detective(cb)});$('detBody').prepend(b)}closeNow=close;ov.tabIndex=-1;ov.focus();return}
  closeNow=close;
  if(!window.detective){$('detBody').append(el('p',null,'The name helper didn’t load. Try the home tests on the rock’s own page.'),btn('Close','pri',close));return}
  window.detective.mount($('detBody'),{onPick:x=>{closeNow(true);cb(x)},onClose:()=>closeNow()});$('detOv').tabIndex=-1;$('detOv').focus();
}
function draw(){if(!A)return;drawSamples();drawNotices();drawDo();drawNext();drawCards();const p=A.page;if(JOBS[p])drawJob(p);if(p==='all')drawAll()}
return{
  init(a){A=a;useSpot();$('detOv').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();det?.()}});$('nameBtn').addEventListener('click',()=>detective());draw();
    for(const e of['tools-changed','ai-known'])document.addEventListener(e,draw)},
  draw,detective,places,icon,roll,wishTray,closeDet:()=>det?.(),loadSamples,clearSamples,spot:()=>spot,why:k=>{keep('why',k);draw()},getWhy:()=>read('why'),isJob:p=>!!JOBS[p],DO};
})();
