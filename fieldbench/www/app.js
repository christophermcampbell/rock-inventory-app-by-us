// Field and Bench. Field: snap a rock, name it, keep it. Bench: pick a job, pick a rock, get the steps.
// data.js keeps the rocks, care.js decides what's safe. Every pop-up is drawn by an action in A, so Back and a reload can draw it again.
{
const $=i=>document.getElementById(i),I=(d,c='i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC={field:'M2 19l7-12 4.500 7.500L16 11l6 8zM9 7V3l4 1.500L9 6',bench:'M3 8h18v4H3zM5 12v8M19 12v8M5 16h14M8 8V5h5v3',cam:'M4 7h3l2-3h6l2 3h3v13H4zM12 9.500a3.800 3.800 0 1 0 .01 0',ask:'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500l5 5M8 10.500l2.500-3 2.500 3-2.500 3z',rocks:'M3 6h18v12H3zM3 12h18M12 6v12',kit:'M4 9h16v10H4zM9 9V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M4 13.500h16M12 12v3',go:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',x:'M6 6l12 12M18 6L6 18',pin:'M12 21c-5-6-7-8.500-7-12a7 7 0 0 1 14 0c0 3.500-2 6-7 12zM12 6.500a2.500 2.500 0 1 0 .01 0',pics:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 8.500h.01'};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),many=(n,a='rock')=>n===1?'1 '+a:`${n} ${a}s`;
const tool=k=>window.toolArt[k]?`<svg viewBox="0 0 48 48" aria-hidden="true">${toolArt[k][3]}</svg>`:bitArt(k);
const get=k=>{try{return JSON.parse(localStorage.getItem('fb-'+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem('fb-'+k,JSON.stringify(v))}catch{}};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const day=s=>{const d=typeof s==='number'?new Date(s):new Date(s+'T12:00');return isNaN(d)?'':d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})};
let U={side:'field',tab:'snap',by:'all',kit:'own',where:'',into:'',...get('ui')},from='',find=''; // what this phone is looking at. Rocks are never in here
const keepUI=()=>put('ui',U);

// ---------- rocks and spots ----------
const rocks=()=>store.list('rock').filter(r=>!r.gone).sort((a,b)=>(b.created||0)-(a.created||0)),rock=id=>{const r=store.get('rock',id);return r?{...r,id}:null};
const spots=()=>store.list('spot').filter(s=>!s.gone).sort((a,b)=>(a.created||0)-(b.created||0)),spot=id=>{const s=id&&store.get('spot',id);return s&&!s.gone?{...s,id}:null};
const barrel=()=>store.get('doc','barrel')||{};
const nm=r=>r.name?esc(r.name):'No name yet',inTum=r=>r.stage==='tumbling',inBatch=r=>r.stage==='batch',kept=r=>inTum(r)?'In the tumbler':spot(r.stored)?esc(spot(r.stored).name):'Not put away yet',loose=r=>!inTum(r)&&!spot(r.stored);
const STAGE={tumbling:'In the tumbler',batch:'Next tumbler batch',shaped:'Shaped',polished:'Polished'};
const pic=(r,c='th')=>r.photos?.length?`<img class="${c}" src="${store.src(r.photos[0],1)}" alt="" loading="lazy">`:`<span class="${c} nopic">${I(IC.rocks)}</span>`;
const TAG={y:['yes','Yes'],c:['care','Careful'],n:['no','No'],u:['no','Not sure']},tag=v=>`<span class="tag ${TAG[v][0]}">${TAG[v][1]}</span>`;
const B=(t,a,v='',c='sec')=>`<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const F=(t,what,c='sec',cam=false)=>`<label class="btn ${c}">${t}<input type="file" accept="image/*" data-f="${what}"${cam?' capture="environment"':''}></label>`;
const line=(r,sub,a='open',v=r.id,t='')=>`<button class="row" data-a="${a}" data-v="${v}">${pic(r)}<span class="x"><b>${nm(r)}</b><span class="mute">${sub}</span></span>${t||I(IC.go)}</button>`;
const danger=r=>{const h=r.name?safe.of(r):null;return h?.danger?`<div class="v no"><b>Careful with this one</b>${esc(h.say)}</div>`:''};
const JOBS={clean:{t:'Clean',v:'cleaned',done:'It’s clean',art:'brush',s:'Get the dirt off safely'},shape:{t:'Shape',v:'shaped',done:'It’s shaped',art:'burrs',s:'Trim or carve'},polish:{t:'Polish',v:'polished',done:'It’s polished',art:'felt',s:'Bring out the shine'},tumble:{t:'Tumble',v:'tumbled',done:'Add it to the next batch',art:'tumbler',s:'Smooth and shine'},store:{t:'Store',art:'box',s:'Find it a safe spot'},name:{t:'Name',art:'loupe',s:'Find out what it is'}};
const WORK=['clean','shape','polish','tumble'],GRIT=['Coarse grit','Medium grit','Fine grit','Polish'];

// ---------- the pages ----------
const job=k=>`<button class="card do" data-a="job" data-v="${k}">${tool(JOBS[k].art)}<b>${JOBS[k].t}</b><span class="mute">${JOBS[k].s}</span></button>`;
const strip=l=>l.length?`<span class="strip">${l.slice(0,12).map(r=>pic(r)).join('')}</span>`:'';
const nextCheck=b=>{const d=new Date((b.at||0)+(b.days||7)*864e5);return`${d<new Date()?'Time to check it':'Check it '+day(+d)}`};
const PAGE={
 snap(){const w=rocks().filter(r=>loose(r));return`<div class="lines"><button class="row" data-a="where">${I(IC.pin)}<span class="x"><span class="mute">Found at</span><b>${U.where?esc(U.where):'Tap to set a place'}</b></span></button><button class="row" data-a="into">${I(IC.rocks)}<span class="x"><span class="mute">Going into</span><b>${spot(U.into)?esc(spot(U.into).name):'I’ll put it away later'}</b></span></button></div>
 <label class="snap pri">${I(IC.cam)}<span class="big">Snap a rock</span><span>Then name it and keep it</span><input type="file" accept="image/*" capture="environment" data-f="shot"></label>
 <div class="two">${F(I(IC.pics)+'From photos','shot')}${B('No photo','blank')}</div>
 ${rocks().length?`<section class="card"><div class="row"><span class="x"><b>${w.length?many(w.length)+' not put away':'Everything’s put away'}</b><span class="mute">${many(rocks().length)} in all</span></span>${w.length?B('To the bench','side','bench','sec sm'):''}</div>${w.length?`<div class="strip">${w.slice(0,12).map(r=>`<button data-a="open" data-v="${r.id}" aria-label="${nm(r)}">${pic(r)}</button>`).join('')}</div>`:''}</section>`:'<p class="mute" style="text-align:center">Nothing here yet. The first rock is the one by the back door.</p>'}`},
 identify(){return`<h2>What is this?</h2><p class="mute">Nothing is saved unless you say so.</p>
 <label class="card row pri" style="position:relative">${I(IC.cam)}<span class="x"><b>Ask with a photo</b>${asksLeft()}</span><input type="file" accept="image/*" capture="environment" data-f="ask"></label>
 ${F(I(IC.pics)+'Pick from your photos','ask')}
 <button class="card row" data-a="quiz">${I(IC.ask)}<span class="x"><b>Answer a few questions</b><span class="mute">Free, and works with no signal</span></span></button>
 <section class="card"><b class="big" style="font-size:19px">For a better guess</b><ul><li>Shade beats bright sun. Plain paper beats carpet.</li><li>Fill the picture with the rock.</li><li>Wet it, if it’s solid. Skip that for crumbly, metallic or salty ones.</li><li>Add a second photo from another side.</li></ul></section>`},
 rocks(){const l=rocks(),home=U.by==='spot';return`<h2>My rocks</h2><div class="seg" role="group" aria-label="My rocks view"><button data-a="by" data-v="all" aria-pressed="${!home}">All ${l.length}</button><button data-a="by" data-v="spot" aria-pressed="${home}">Where they’re kept</button></div>
 ${home?spotList():`${l.length>7?`<input id="find" type="search" placeholder="Search your rocks" aria-label="Search your rocks" value="${esc(find)}">`:''}<div id="hits">${hits()}</div>`}`},
 todo(){const b=barrel(),t=rocks().filter(inTum),w=rocks().filter(r=>loose(r)&&!inBatch(r));return`<h2>What do you want to do?</h2><p class="mute">Pick a job, pick a rock, get the steps.</p>
 <h3>Start here</h3><div class="two">${job('name')}${job('clean')}</div>
 <h3>Then finish it one of two ways</h3><div class="ways"><section class="card way"><b>By hand</b><span class="mute">One rock, your shape</span>${job('shape')}<span class="mute then">then</span>${job('polish')}</section><section class="card way"><b>In the tumbler</b><span class="mute">A batch, rounded for you</span>${job('tumble')}<p class="mute">It smooths and polishes, so there’s no hand polishing after. Want a certain shape, like a heart? Shape it first.</p></section></div>
 <p class="mute">Or leave it natural. Fossils and crystal clusters should skip both.</p>
 <h3>When it’s done</h3><button class="card row" data-a="job" data-v="store">${tool('box')}<span class="x"><b>Store</b><span class="mute">${JOBS.store.s}</span></span>${I(IC.go)}</button>
 <button class="card" data-a="tumbler"><span class="row">${tool('tumbler')}<span class="x"><b>The tumbler</b><span class="mute">${t.length?`${many(t.length)}, ${GRIT[b.step||0].toLowerCase()}. ${nextCheck(b)}`:'Empty'}</span></span>${I(IC.go)}</span>${t.length?`<span class="prog" role="img" aria-label="Step ${(b.step||0)+1} of 4">${GRIT.map((_,i)=>`<i${i<=(b.step||0)?' class="on"':''}></i>`).join('')}</span>`:''}</button>
 <button class="card row" data-a="tohome">${tool('box')}<span class="x"><b>Where things are kept</b><span class="mute">${spots().length?many(spots().length,'spot')+'. See what’s in each':'Set up your shelves, boxes and bowls'}</span></span>${I(IC.go)}</button>
 ${w.length?`<h2>${many(w.length)} to put away</h2><div class="list">${w.slice(0,20).map(r=>`<div class="card row">${pic(r)}<span class="x"><b>${nm(r)}</b><span class="mute">${esc(r.where)}</span></span>${B(r.name?'Put away':'Name it',r.name?'store':'name',r.id,'pri sm')}</div>`).join('')}</div>`:''}`},
 tools(){const own=store.get('doc','tools')||{},SEC={field:'For the field',test:'For testing',power:'Power tools',bits:'Bits and wheels for stone',care:'Cleaning and safety'},USE={yes:['yes','On stone'],care:['care','With care'],no:['no','Not stone'],unk:['care','Check first'],'':['yes','Holder']};
  return`<h2>Tools</h2><div class="seg" role="group" aria-label="Tools view"><button data-a="kit" data-v="own" aria-pressed="${U.kit==='own'}">My tools</button><button data-a="kit" data-v="bits" aria-pressed="${U.kit!=='own'}">Bit guide</button></div>
  ${U.kit==='own'?`<p class="mute">Tap what you own. The steps will tell you what you’re missing.</p>`+Object.entries(SEC).map(([k,t])=>`<h3>${t}</h3><div class="lines">${TOOLS.filter(x=>x.sec===k).map(x=>`<button class="row" data-a="own" data-v="${x.id}" aria-pressed="${!!own[x.id]}">${tool(x.art)}<span class="x"><b>${x.name}</b><span class="mute">${x.what}${x.tip?' '+x.tip:''}</span></span><span class="tag ${own[x.id]?'yes':''}">${own[x.id]?'Got it':'Add'}</span></button>`).join('')}</div>`).join('')
  :`<div class="lines">${BITS.map((b,i)=>`<button class="row" data-a="bit" data-v="${i}">${tool(b.art)}<span class="x"><b>${b.n}</b><span class="mute">${b.good[0]}</span></span><span class="tag ${USE[b.use][0]}">${USE[b.use][1]}</span></button>`).join('')}</div>`}`}
};
const hits=()=>{const q=find.trim().toLowerCase(),l=rocks().filter(r=>!q||[r.name,r.where,r.color,r.notes,spot(r.stored)?.name].join(' ').toLowerCase().includes(q));return l.length?`<div class="lines">${l.map(r=>line(r,U.side==='field'?[esc(r.where),r.date&&day(r.date)].filter(Boolean).join(', ')||'No place yet':[STAGE[r.stage]&&!inTum(r)?STAGE[r.stage]:'',kept(r)].filter(Boolean).join(', '))).join('')}</div>`:`<p>${q?'Nothing matches that.':'No rocks yet. Tap Field, then Snap a rock.'}</p>`};
function spotList(){const l=rocks(),lo=l.filter(loose),tum=l.filter(inTum);
 return`<p class="mute">Your spots, and what’s in each one. Tap one to open or rename it.</p>${lo.length?`<button class="card v care" data-a="job" data-v="store"><span class="row"><span class="x"><b>${many(lo.length)} not put away</b>Tap to find ${lo.length>1?'them homes':'it a home'}</span>${I(IC.go)}</span></button>`:''}
 <div class="list">${spots().map(s=>{const x=inSpot(s.id);return`<button class="card" data-a="spot" data-v="${s.id}"><span class="row"><span class="x"><b>${esc(s.name)}</b><span class="mute">${x.length?many(x.length):'Empty'}</span></span>${I(IC.go)}</span>${strip(x)}</button>`}).join('')||'<p>No spots yet. Add the places you really use, like “garage shelf” or “blue bowl.”</p>'}
 ${tum.length?`<button class="card" data-a="tumbler"><span class="row"><span class="x"><b>In the tumbler</b><span class="mute">${many(tum.length)}</span></span>${I(IC.go)}</span>${strip(tum)}</button>`:''}</div>${B('Add a spot','newspot','','pri')}`}
const inSpot=id=>rocks().filter(r=>!inTum(r)&&r.stored===id);
const TABS={field:[['snap','Snap','cam'],['identify','Identify','ask'],['rocks','My rocks','rocks']],bench:[['todo','Bench','bench'],['tools','Tools','kit'],['rocks','My rocks','rocks']]};
function draw(top){
  if(!TABS[U.side]?.some(t=>t[0]===U.tab)){U.side='field';U.tab='snap'}
  document.body.dataset.side=U.side;for(const b of document.querySelectorAll('.switch button')){b.setAttribute('aria-pressed',b.dataset.v===U.side);b.innerHTML=I(IC[b.dataset.v])+(b.dataset.v==='field'?'Field':'Bench')}
  $('nav').innerHTML=TABS[U.side].map(([k,t,i])=>`<button data-a="tab" data-v="${k}"${k===U.tab?' aria-current="page"':''}>${I(IC[i])}${t}</button>`).join('');
  $('main').innerHTML=PAGE[U.tab]()+(from?`<div class="foot">${B(I(IC.back)+'Back to Bench','leave')}</div>`:'');if(top)$('main').scrollTop=0;keepUI();keepPlace();
}
function bar(){const s=store.state,b=$('bar');let t='';
  if(s.temporary)t='<span>This browser can’t keep rocks on the phone, so stay on the page until they’re sent.</span>';
  if(s.door)t='<span>Signed out. Your changes are safe on this phone.</span><a href="/">Sign in</a>';
  else if(s.stuck)t=`<span>${many(s.stuck,'change')} couldn’t be sent. Still on this phone.</span><button data-a="backup">Back up</button>`;
  else if(s.waiting&&s.offline)t=`<span>No signal. ${many(s.waiting,'change')} saved on this phone, and will send later.</span>`;
  else if(s.waiting>1)t=`<span>Sending ${many(s.waiting,'change')}…</span>`;
  b.innerHTML=t;b.classList.toggle('on',!!t)}
const asksLeft=()=>{const s=store.state;return!s.loaded?'Needs a signal':!s.limit?'Not switched on yet':s.used+s.first>s.limit?'The photo budget is used up':`About ${Math.floor((s.limit-s.used)/s.first).toLocaleString()} photo checks left`};

// ---------- pop-ups ----------
const D=$('dlg');let hist=[],swap=false,cur=null; // the pop-ups behind this one. swap: the next one takes this one's place, so Back skips it. cur: the action drawing it
function show(title,body,after){if(swap)hist.pop();swap=false;hist.push({title,body,act:cur});paint();after?.()}
function paint(){const{title,body}=hist.at(-1);D.innerHTML=`<div class="hd"><h2 id="dt" tabindex="-1">${title}</h2><button class="close" data-a="close" aria-label="Close">${I(IC.x)}</button></div>${body}<div class="foot">${B(I(IC.back)+'Back','back')}</div>`;if(!D.open)D.showModal();D.scrollTop=0;$('dt').focus({preventScroll:true});keepPlace()}
const shut=()=>{hist=[];if(D.open)D.close();keepPlace()};D.addEventListener('close',()=>{hist=[];keepPlace()});
const redo=()=>{const h=hist.at(-1);if(!h)return shut();if(h.act){const y=D.scrollTop;hist.pop();A[h.act[0]](h.act[1]);return y}paint()};
let opened=false;const keepPlace=()=>{if(opened)put('place',{hist:hist.filter(h=>h.act).map(h=>h.act),from})};
let undo=null,tt;function toast(t){clearTimeout(tt);$('toast').innerHTML=`<span>${t}</span>`;$('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,5000)}
const at=n=>`<div class="at"><i class="on"></i><i${n>1?' class="on"':''}></i><i${n>2?' class="on"':''}></i><span>Step ${n} of 3</span></div>`;
const set=async(id,s)=>{const was=await store.save('rock',id,s);draw();return async()=>{await store.save('rock',id,was);draw()}};
const nextFor=(r,skip)=>{const l=[...WORK.filter(j=>j!==skip&&'yc'.includes(care.job(r,j).v)&&!(j==='clean'&&r.clean)),...(loose(r)?['store']:[])];return l.length?`<h3>What’s next for it?</h3><div class="lines">${l.map(j=>`<button class="row" data-a="${j==='store'?'store':'how'}" data-v="${j==='store'?r.id+'.1':r.id+'.'+j+'.1'}">${tool(JOBS[j].art)}<span class="x"><b>${JOBS[j].t} it</b><span class="mute">${j==='store'?JOBS.store.s:esc(care.job(r,j).why)}</span></span>${I(IC.go)}</button>`).join('')}</div>`:''};
const finish=(title,r,sub,buttons,after='')=>show(title,`<div class="v yes"><span class="row">${pic(r)}<span class="x"><b>${nm(r)}</b>${sub}</span></span></div>${buttons}${after}`);
const ask1=(t,l,ph,val,v,a,go,list)=>show(t,`<form data-go="${a}" data-v="${v}"><label class="l" for="one">${l}</label><input id="one" maxlength="80" autocomplete="off" placeholder="${ph}" value="${esc(val)}"${list?' list="was"':''}>${list?`<datalist id="was">${list.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}<p id="oneMsg" role="alert"></p><button class="btn pri">${go}</button></form>`,()=>$('one').focus());
const typed=()=>$('one').value.trim().replace(/\s+/g,' ');
const places=()=>[...new Set(rocks().map(r=>r.where).filter(Boolean))].slice(0,8);

// ---------- photos and naming ----------
function shrink(file,max,q){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('photo')),'image/jpeg',q)};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('photo'))};im.src=u})} // redrawing also drops the location phones hide in photos
// Chrome and some others can't open iPhone photos (HEIC) by themselves. Then heic.js, a free reader, is loaded to turn it into a JPEG. Nothing leaves the phone
const isHeic=async f=>/^ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1)/.test(new TextDecoder('latin1').decode(await f.slice(4,12).arrayBuffer()));
async function readable(file){try{await shrink(file,64,.5);return file}catch(e){if(!await isHeic(file))throw e;toast('That’s an iPhone photo. Converting it, give it a few seconds…');const{heicTo}=await import('/heic.js');return heicTo({blob:file,type:'image/jpeg',quality:.92})}}
async function two(file){file=await readable(file);let f=await shrink(file,1600,.82);if(f.size>1_800_000)f=await shrink(file,1200,.75);return[f,await shrink(file,260,.72)]}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const WHY={off:'Photo naming isn’t switched on yet.',limit:'The photo budget is used up. Questions still work, and they’re free.',busy:'Claude is busy. Wait a minute and try again.',offline:'No signal right now. Keep it, and name it later.',door:'You’re signed out. Close the app and open it again.'};
async function askClaude(blobs,closer){
  const photos=await Promise.all(blobs.slice(0,4).map(async b=>b64(await shrink(b,1280,.82))));let r,j;
  try{r=await fetch('/api/name',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({photos,closer}),signal:AbortSignal.timeout(90000)});j=await r.json()}catch{throw new Error(WHY.offline)}
  if(!r.ok)throw new Error(WHY[j.code]||'No answer this time. Try again.');
  store.state.used=j.used;const s=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',a=j.answer||{},T=['Rock','Mineral / crystal','Fossil'];
  const g=(Array.isArray(a.guesses)?a.guesses:[]).filter(x=>s(x?.name,80)).map(x=>({name:s(x.name,80),type:T.includes(x.type)?x.type:'Rock',sure:Math.max(0,Math.min(100,Math.round(+x.sure)||0)),why:s(x.why,300)})).sort((x,y)=>y.sure-x.sure).slice(0,3);
  let keep=['keep','toss'].includes(a.keep)?a.keep:'check';if(keep==='toss'&&(!g.length||g[0].sure<60||g.some(x=>x.type==='Fossil'&&x.sure>=10)))keep='check';
  return{guesses:g,test:s(a.test,400),color:s(a.color,80),count:Math.max(1,Math.min(99,Math.round(+a.count)||1)),keep,reason:s(a.reason,300),care:s(a.care,300),note:s(a.note,300),closer:!!closer};
}
// the answer, with a guess to tap. The app's own warnings come first, for anything it could really be
function answer(a,pickd,act){
  if(!a.guesses.length)return`<div class="v care"><b>Couldn’t tell</b>${esc(a.note||'Try a closer photo in good light.')}</div>`;
  const warn=[...new Set([...a.guesses.filter(g=>g.sure>=10).map(g=>[g,safe.of(g)]).filter(([,h])=>h?.danger).map(([g,h])=>`If it’s ${g.name}: ${h.say}`),a.care].filter(Boolean))];
  return`${warn.length?`<div class="v no"><b>Careful</b>${warn.map(w=>`<p>${esc(w)}</p>`).join('')}</div>`:''}<div class="lines" role="group" aria-label="Which one is it?">${a.guesses.map((g,i)=>`<button class="pick" data-a="${act}" data-v="${i}" aria-pressed="${pickd===i}"><span class="o"></span><span class="x"><b>${esc(g.name)}</b><span class="mute">${g.sure}% sure. ${esc(g.why)}</span></span></button>`).join('')}<button class="pick" data-a="${act}" data-v="-1" aria-pressed="${pickd<0}"><span class="o"></span><b>Not sure yet</b></button></div>${a.test?`<p><b>To be sure:</b> ${esc(a.test)}</p>`:''}`;
}
const first=a=>a.guesses[0]?.sure>=60?0:-1; // only a confident guess is filled in for them
let shot=null; // the find being looked at: {photos:[{full,small}],ans,pick,busy,err}. Kept on the phone until it's saved, in case the page reloads
const url=new Map(),blobUrl=b=>{if(!url.has(b))url.set(b,URL.createObjectURL(b));return url.get(b)};
const keepShot=async()=>store.kv.set('shot',shot&&{...shot,busy:false,photos:await Promise.all(shot.photos.map(async p=>({full:await p.full.arrayBuffer(),small:await p.small.arrayBuffer()})))});
async function gotFile(what,file){
  let p;try{p=await two(file)}catch(e){console.error(e);const k=(file.name.match(/\.(\w{1,5})$/)||[])[1];toast(`That ${k?esc(k.toUpperCase())+' file':'photo'} couldn’t be read. Try a JPG, PNG or iPhone photo.`);return}
  $('toast').hidden=true;
  if(what==='shot'||what==='ask'){shot={photos:[{full:p[0],small:p[1]}],pick:-1};await keepShot();hist=[];A.shot();if(what==='ask')A.asknow();return}
  if(what==='shotmore'&&shot){shot.photos.push({full:p[0],small:p[1]});await keepShot();redo();return}
  if(what.startsWith('rock.')){const id=what.slice(5),r=rock(id);if(!r)return;const n=await store.photo(...p);await set(id,{photos:[...(rock(id).photos||[]),n]});redo()}
}
async function saveShot(extra={}){
  const s=shot;if(!s||s.saving)return null;s.saving=true;const id=store.newId(),g=s.pick>=0?s.ans?.guesses[s.pick]:null,ids=[];
  for(const p of s.photos)ids.push(await store.photo(p.full,p.small));
  await store.save('rock',id,{created:Date.now(),date:today(),where:U.where,stored:spot(U.into)?U.into:'',photos:ids,name:g?.name||'',type:g?.type||'',color:s.ans?.color||'',count:s.ans?.count||1,guesses:s.ans?.guesses||[],...extra});
  shot=null;await store.kv.set('shot',null);return id;
}
let look={}; // naming a saved rock: {id: {ans,pick,busy,err}}
const quizDone=async(v,id)=>{const name=v.id==null?'':v.name;
  if(id==='shot'&&shot){shot.ans={guesses:name?[{name,type:v.type,sure:70,why:'From your answers.'}]:[],test:'',color:'',count:1,keep:'check',reason:'',care:v.care||'',note:'The questions couldn’t settle it.'};shot.pick=name?0:-1;keepShot();hist.pop();redo();return}
  if(id&&rock(id)&&name){undo=await set(id,{name,type:v.type||''});hist.pop();swap=!!hist.length;A.named(id);return}
  show(name?'Likely: '+esc(name):'Still a mystery',`<p>${esc(v.why)}</p>${danger({name})}${B('Done','close','','pri')}`)};

function rockPage(r){const f=U.side==='field',k=care.info(r);
  const pics=r.photos?.length?`<div class="pics">${r.photos.map(p=>`<img class="pic" src="${store.src(p)}" alt="Photo of ${nm(r)}">`).join('')}</div>`:'';
  const rows=[['Found at',r.where],['Found on',r.date&&day(r.date)],['How many',r.count>1?r.count:''],['Color',r.color],['Notes',r.notes]].filter(x=>x[1]).map(([a,b])=>`<div class="row"><span class="x"><span class="mute">${a}</span><b>${esc(b)}</b></span></div>`).join('');
  const home=`<button class="card row" data-a="${inTum(r)?'tumbler':'store'}" data-v="${r.id}">${tool('box')}<span class="x"><span class="mute">Kept in</span><b>${kept(r)}</b></span>${inTum(r)?I(IC.go):`<span class="tag">${spot(r.stored)?'Move it':'Pick a spot'}</span>`}</button>`;
  const work=r.name?`<div class="lines">${WORK.map(j=>{const c=care.job(r,j);return`<button class="row" data-a="how" data-v="${r.id}.${j}">${tool(JOBS[j].art)}<span class="x"><b>${JOBS[j].t}</b><span class="mute">${esc(c.why)}</span></span>${tag(c.v)}</button>`}).join('')}</div>${k.g?.care?`<h3>Looking after it</h3><ul>${k.g.care.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`:`<div class="v care"><b>Name it first</b>Care depends on what it is. The wrong bath or barrel can ruin a rock.</div>`;
  const facts=k.f?`<details><summary>About ${esc(k.f.ready||r.name)}</summary>${[k.f.made,k.f.forms,k.f.found,k.f.age,k.f.critter].filter(x=>x?.t).map(x=>`<p>${esc(x.t)}</p>`).join('')}${k.f.idu?`<p><b>Mix-ups:</b> ${esc(k.f.idu)}</p>`:''}</details>`:'';
  show(nm(r),pics+(r.name?'':B('What is it?','name',r.id,'pri'))+danger(r)+(f?(rows?`<div class="lines">${rows}</div>`:'')+home+facts:home+work+facts)+`<div class="two">${B('Edit','edit',r.id)}${F(I(IC.cam)+'Add a photo','rock.'+r.id)}</div>`+B(f?I(IC.bench)+'See it on the bench':I(IC.field)+'See where you found it','flip',r.id));
}
const gone=()=>show('That one’s gone','<p>It was removed, maybe on the other phone. Check Recently removed in the menu.</p>');
const need=(id,f)=>{const r=rock(id);r&&!r.gone?f(r):gone()};

const A={
 side(v){if(v===U.side)return;from='';U.side=v;if(U.tab!=='rocks')U.tab=TABS[v][0][0];draw(1)},tab(v){from='';U.tab=v;draw(1)},leave(){A.tab('todo')},kit(v){U.kit=v;draw(1)},by(v){U.by=v;draw(1)},tohome(){from='todo';U.tab='rocks';U.by='spot';draw(1)},
 close:shut,back(){hist.pop();redo()},again(v){hist=[];A.job(v)},async undone(){if(undo)await undo();undo=null;hist.pop();redo()},
 async own(v){await store.save('doc','tools',{[v]:store.get('doc','tools')?.[v]?null:1});const y=$('main').scrollTop;draw();$('main').scrollTop=y},
 where(){show('Where did you find them?',`<form data-go="whereset"><label class="l" for="one">This goes on every rock you save next</label><input id="one" maxlength="80" autocomplete="off" value="${esc(U.where)}"><button class="btn pri">Use this place</button></form>${places().length?`<h3>Used before</h3><div class="list">${places().map(p=>B(esc(p),'whereset',p)).join('')}</div>`:''}${U.where?B('No place','whereset',' '):''}`)},
 whereset(v){U.where=(v??typed()).trim();shut();draw()},
 into(){show('Where are they going?',`<p class="mute">Sorting a whole shelf? Pick it once, and every rock you save goes there.</p><div class="list">${B('I’ll put them away later','intoset','',spot(U.into)?'sec':'pri')}${spots().map(s=>B(esc(s.name),'intoset',s.id,U.into===s.id?'pri':'sec')).join('')}</div>${B('Add a new spot','newspot','into')}`)},
 intoset(v){U.into=v;shut();draw()},
 // a new find
 shot(){if(!shot){show('No photo here','<p>That find was already saved or tossed.</p>');return}const s=shot,a=s.ans;
  show(a?'Here’s the guess':'Got the photo',`<div class="pics">${s.photos.map(p=>`<img class="pic" src="${blobUrl(p.full)}" alt="Your find">`).join('')}</div>
  ${s.busy?'<p class="busy">Claude is looking at it…</p>':''}${s.err?`<div class="v care">${esc(s.err)}</div>`:''}${a&&!s.busy?answer(a,s.pick,'pickshot'):''}${a&&!s.busy&&a.reason&&a.keep!=='check'?`<p><b>${a.keep==='toss'?'Looks ordinary.':'Worth keeping.'}</b> ${esc(a.reason)}</p>`:''}
  ${s.busy?'':`${a?(a.closer?'':B('Take a closer look','asknow','closer')):B(I(IC.ask)+'What is it?','asknow')}${s.photos.length<4?F(I(IC.cam)+'Add another side','shotmore','sec',true):''}${B('Answer questions instead','quiz','shot')}`}
  <div class="two">${B('Toss It','toss')}${B('Keep It','keep','','pri')}</div>`)},
 async asknow(v){const s=shot;if(!s||s.busy)return;s.busy=true;s.err='';if(hist.at(-1)?.act?.[0]==='shot')redo();
  try{s.ans=await askClaude(s.photos.map(p=>p.full),v==='closer');s.pick=first(s.ans)}catch(e){s.err=e.message}s.busy=false;
  if(shot===s){await keepShot();if(hist.at(-1)?.act?.[0]==='shot')redo()}},
 async pickshot(v){shot.pick=+v;const y=D.scrollTop;redo();D.scrollTop=y;keepShot()},
 async keep(){const id=await saveShot();if(!id)return;draw();hist=[];A.saved(id)},
 async toss(){shot=null;await store.kv.set('shot',null);shut();toast('Tossed. Nothing was saved.')},
 saved(id){need(id,r=>finish('Saved',r,`${kept(r)}${r.where?'<br>'+esc(r.where):''}`,`${F(I(IC.cam)+'Snap the next one','shot','pri',true)}${F(I(IC.pics)+'Next one from photos','shot')}${r.name?'':B('Name it now','name',id)}${loose(r)?B('Put it away','store',id):''}${B('Open it','open',id)}${B('Undo','remove',id)}`,danger(r)))},
 async blank(){const id=store.newId();ask1('Add a rock','What is it?','Leave it empty if you don’t know','',id,'blankset','Add it')},
 async blankset(id){const name=typed();await store.save('rock',id,{created:Date.now(),date:today(),where:U.where,stored:spot(U.into)?U.into:'',photos:[],name,type:safe.type(name),count:1});draw();hist=[];A.saved(id)},
 open(v){need(v,rockPage)},flip(v){U.side=U.side==='field'?'bench':'field';U.tab='rocks';draw(1);swap=true;A.open(v)},
 // naming a saved rock
 name(v){const[id,j]=v.split('.');need(id,r=>{const l=look[id]||{},c=j&&j!=='name';
  show('What is it?',`${j?at(2):''}${pic(r,'pic')}${l.busy?'<p class="busy">Claude is looking at it…</p>':''}${l.err?`<div class="v care">${esc(l.err)}</div>`:''}
  ${l.ans&&!l.busy?answer(l.ans,l.pick,'pickname.'+v)+(l.pick>=0?B(c?`Yes. Now ${JOBS[j].t.toLowerCase()} it`:'Use that name','useguess',v,'pri'):''):''}
  ${l.busy?'':`${r.photos?.length?(l.ans?(l.ans.closer?'':B('Take a closer look','lookat',v+'.closer')):B(I(IC.ask)+'Ask with its photo','lookat',v,'pri')):F(I(IC.cam)+'Take its photo','rock.'+id,'pri',true)}${B('Answer a few questions','quiz',id)}`}
  <form data-go="typename" data-v="${v}"><label class="l" for="one">Or type it in</label><input id="one" maxlength="80" autocomplete="off" value="${esc(r.name)}" list="known"><datalist id="known">${KNOWN()}</datalist><p id="oneMsg" role="alert"></p><button class="btn sec">Use this name</button></form>`)})},
 async lookat(v){const[id,j,c]=[v.split('.')[0],v.replace(/\.closer$/,'').split('.')[1]||'',v.endsWith('.closer')],r=rock(id),l=look[id]||={};if(!r||l.busy)return;l.busy=true;l.err='';const here=()=>hist.at(-1)?.act?.[0]==='name'&&hist.at(-1).act[1].split('.')[0]===id;if(here())redo();
  try{const b=await Promise.all(r.photos.slice(0,4).map(async p=>{const x=await fetch(store.src(p));if(!x.ok)throw new Error('The photo isn’t loading. Check your signal and try again.');return x.blob()})).catch(e=>{throw new Error(e.message.startsWith('The photo')?e.message:WHY.offline)});l.ans=await askClaude(b,c);l.pick=first(l.ans);await store.save('rock',id,{guesses:l.ans.guesses,...(r.color?{}:{color:l.ans.color})})}catch(e){l.err=e.message}
  l.busy=false;if(here())redo()},
 async useguess(v){const[id,j]=v.split('.'),g=look[id]?.ans?.guesses[look[id].pick];if(g)await A.gotname(id,j,g.name,g.type)},
 async typename(v){const[id,j]=v.split('.'),n=typed();if(!n){$('oneMsg').textContent='Type a name first.';return}await A.gotname(id,j,n,safe.type(n)||rock(id)?.type||'')},
 async gotname(id,j,name,type){undo=await set(id,{name,type});delete look[id];swap=true;if(j&&j!=='name'){j==='store'?A.store(id+'.1'):A.how(id+'.'+j+'.1');return}A.named(id)},
 named(id){need(id,r=>finish('Named',r,'You can change it any time.',B('Name another rock','again','name','pri')+(undo?B('Undo','undone'):''),danger(r)+(safe.puzzled(r)?`<div class="v care">${esc(safe.unknown)}</div>`:'')+nextFor(r)))},
 quiz(v){show('A few questions','<div id="det"></div>',()=>{if(!window.detective?.mount){$('det').textContent='The questions didn’t load. Close the app and open it again.';return}detective.mount($('det'),{onPick:x=>quizDone(x,v)})})},
 // putting away
 store(v){const[id,w]=v.split('.');need(id,r=>{show(spot(r.stored)?'Move it where?':'Where does it go?',`${w?at(3):''}<div class="row">${pic(r)}<span class="x"><b>${nm(r)}</b><span class="mute">${r.name?esc(care.info(r).g?.care?.[0]||'Keep it dry, and away from harder stones.'):'No name yet, so keep it by itself for now.'}</span></span></div>${danger(r)}
  ${spots().length?`<div class="lines">${spots().map(s=>{const l=inSpot(s.id),here=r.stored===s.id,bad=!here&&!care.clash(l)&&care.clash([...l,r]);return`<button class="row" data-a="stored" data-v="${id}.${s.id}"><span class="x"><b>${esc(s.name)}</b><span class="mute">${bad?'Hard and soft together. One could scratch the other':l.length?many(l.length)+' in it':'Empty'}</span></span>${here?'<span class="tag yes">It’s here</span>':bad?'<span class="tag care">Careful</span>':I(IC.go)}</button>`}).join('')}</div>`:'<p>You haven’t set up any spots yet. What do you call the first one?</p>'}${B('Add a new spot','newspot',id,spots().length?'sec':'pri')}`)})},
 async stored(v){const[id,s]=v.split('.');undo=await set(id,{stored:s});A.away(id)},
 away(id){need(id,r=>finish('Put away',r,'Now in: '+kept(r),B('Store another rock','again','store','pri')+(spot(r.stored)?B('See what’s in '+kept(r),'spot',r.stored):'')+(undo?B('Undo','undone'):'')))},
 spot(v){const s=spot(v);if(!s)return gone();const l=inSpot(v);show(esc(s.name),`${care.clash(l)?'<div class="v care"><b>Hard and soft together</b>The hard ones can scratch the soft ones. Move one, or wrap them.</div>':''}${l.length?`<div class="lines">${l.map(r=>line(r,STAGE[r.stage]||esc(r.color)||'')).join('')}</div>`:'<p>Nothing in here yet.</p>'}<div class="two">${B('Rename','rename',v)}${B('Remove spot','unspot',v)}</div>`)},
 newspot(v){ask1('Add a spot','What do you call it?','Garage shelf, blue bowl, old tackle box…','',v||'','addspot','Add it')},rename(v){ask1('Rename this spot','New name','',spot(v)?.name||'',v,'renamed','Save')},
 spotname(skip){const n=typed(),dup=spots().some(s=>s.id!==skip&&s.name.toLowerCase()===n.toLowerCase());$('oneMsg').textContent=n?dup?'You already have a spot with that name.':'':'Type a name first.';return n&&!dup?n:''},
 async addspot(v){const n=A.spotname();if(!n)return;const id=store.newId();await store.save('spot',id,{name:n,created:Date.now()});if(v==='into'){A.intoset(id);return}if(v){swap=true;await A.stored(v+'.'+id);return}draw();shut();toast(`Added: ${esc(n)}.`)},
 async renamed(v){const n=A.spotname(v);if(!n)return;await store.save('spot',v,{name:n});draw();hist.pop();redo()},
 async unspot(v){const n=inSpot(v).length;await store.save('spot',v,{gone:Date.now()});draw();shut();toast(n?`Spot removed. ${many(n)} now not put away.`:'Spot removed.')},
 // the jobs
 job(v){const j=JOBS[v],all=rocks(),box=l=>`<div class="lines">${l.join('')}</div>`,un=all.filter(r=>!r.name).map(r=>line(r,v==='name'?esc(r.where)||'Added '+day(r.created):'Name it first, then carry on','name',r.id+'.'+v));let h;
  if(!all.length)h='<p>No rocks yet. Snap one on the Field side first.</p>';
  else if(v==='name')h=un.length?box(un):'<div class="v yes"><b>Every rock has a name</b>To change one, open it and tap Edit.</div>';
  else if(v==='store')h=box([...all.filter(r=>r.name&&loose(r)).map(r=>line(r,'Not put away yet','store',r.id+'.1')),...un.filter((_,i)=>loose(all.filter(r=>!r.name)[i])),...all.filter(r=>!loose(r)&&!inTum(r)).map(r=>line(r,'Now in: '+kept(r),'store',r.id+'.1'))]);
  else{const of=c=>all.filter(r=>r.name&&care.job(r,v).v===c).map(r=>v==='tumble'&&(inBatch(r)||inTum(r))?line(r,inTum(r)?'In the barrel now':'Already in the next batch','how',r.id+'.'+v+'.1','<span class="tag yes">Added</span>'):line(r,esc(care.job(r,v).why),'how',r.id+'.'+v+'.1',tag(c))),ok=[...of('y'),...of('c')],no=of('n'),u=of('u');h=(ok.length?box(ok):'<p>Nothing you have is a good fit for this yet.</p>')+(un.length?`<h3>No name yet</h3>${box(un)}`:'')+(u.length?`<h3>No guide for these yet</h3>${box(u)}`:'')+(no.length?`<h3>Leave these alone</h3>${box(no)}`:'')}
  show(j.t+' which one?',at(2)+h)},
 how(v){const[id,j,w]=v.split('.');need(id,r=>{if(j==='tumble'&&(inTum(r)||inBatch(r))){A.tumbler();return}const c=care.job(r,j),J=JOBS[j],own=store.get('doc','tools')||{},HAVE={goggles:['goggles'],mask:['mask'],burrs:['dsm','dmd','dwd'],paper:['paper'],felt:['flt'],tumbler:['tumbler','vibe'],grit:['grit']},any=Object.values(own).some(Boolean);
  const other=WORK.filter(x=>x!==j&&'yc'.includes(care.job(r,x).v)),ok='yc'.includes(c.v);
  show(`${J.t}: ${nm(r)}`,`${w?at(3):''}<div class="v ${TAG[c.v][0]}"><b>${{y:'Go ahead',c:'Go carefully',n:'Don’t',u:'Hold off'}[c.v]}</b>${esc(c.why.replace(/[.!]?$/,'.'))}</div>${danger(r)}
  ${ok?`${j==='shape'||j==='polish'?'<div class="v no">Never cut, grind or sand it dry. The dust can scar your lungs for good. Keep it wet, and wear a P100 mask and goggles.</div>':''}${c.need.length?`<h3>Get these out</h3><div class="lines">${c.need.map(t=>{const h=(HAVE[t]||[]).some(x=>own[x]);return`<div class="row">${tool(t)}<b class="x">${toolArt[t][0]}</b>${any&&HAVE[t]?`<span class="tag ${h?'yes':'care'}">${h?'Got it':'Need it'}</span>`:''}</div>`}).join('')}</div>`:''}<h3>Do this</h3><ol>${c.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${c.extra?`<p><b>Want a certain shape?</b> ${esc(c.extra)}</p>`:''}${c.note?`<p>${esc(c.note)}</p>`:''}${c.mix?.length?`<p><b>Good with:</b> ${esc(c.mix.join(', '))}</p>`:''}${c.keepOut?.length?`<p><b>Keep out:</b> ${esc(c.keepOut.join(', '))}</p>`:''}`
  :`${other.length?`<h3>What you can do</h3><div class="lines">${other.map(x=>`<button class="row" data-a="how" data-v="${id}.${x}${w?'.1':''}">${tool(JOBS[x].art)}<span class="x"><b>${JOBS[x].t} it</b><span class="mute">${esc(care.job(r,x).why)}</span></span>${tag(care.job(r,x).v)}</button>`).join('')}</div>`:''}${c.v==='u'?B('Check the name','name',id):''}`}
  ${c.avoid.length?`<h3>Watch out</h3><ul>${c.avoid.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}${ok?B(J.done,'did',id+'.'+j,'pri'):''}`)})},
 async did(v){const[id,j]=v.split('.'),r=rock(id);undo=await set(id,j==='clean'?{clean:Date.now()}:j==='tumble'?{was:r.stage||null,stage:'batch'}:{stage:JOBS[j].v});A.didit(v)},
 didit(v){const[id,j]=v.split('.');need(id,r=>j==='tumble'?finish('In the next batch',r,'Goes in when you start the barrel.',B('Add another rock to the batch','again','tumble','pri')+B('See the tumbler','tumbler')+(undo?B('Undo','undone'):'')):finish('Nice work',r,`Marked ${JOBS[j].v}.`,B(`${JOBS[j].t} another rock`,'again',j,'pri')+(undo?B('Undo','undone'):''),nextFor(r,j)))},
 // the tumbler
 tumbler(){const b=barrel(),t=rocks().filter(inTum),x=rocks().filter(inBatch),mix=care.clash(x)?'<div class="v care"><b>Hard and soft together</b>The hard ones will grind down the soft ones. Take some out.</div>':'';
  show('The tumbler',`${t.length?`<div class="lines">${GRIT.map((g,i)=>`<div class="row"><span class="x"><b>${g}</b><span class="mute">${i<b.step?'Done':i===b.step?`Started ${day(b.at)}. ${nextCheck(b)}`:'Later'}</span></span>${i<b.step?'<span class="tag yes">Done</span>':''}</div>`).join('')}</div><div class="lines">${t.map(r=>line(r,'In the barrel')).join('')}</div><div class="v care"><b>Before you open it</b>Goggles on, and open it slowly. Never pour the used grit down a drain. It sets like cement.</div>${B(b.step<3?`Move on to ${GRIT[b.step+1].toLowerCase()}`:'They’re done. Take them out','grit','','pri')}${b.step<3?B('Run this step again','rerun'):''}${B('Stop, and take them out','stop')}`:'<p>The barrel is empty.</p>'}
  <h3>Next batch</h3>${x.length?`${mix}<div class="lines">${x.map(r=>`<div class="row">${pic(r)}<span class="x"><b>${nm(r)}</b></span>${B('Take out','takeout',r.id,'sec sm')}</div>`).join('')}</div>${t.length?'':B('Start the barrel','start','','pri')}`:'<p class="mute">Nothing lined up yet.</p>'}${B('Add a rock to the next batch','job','tumble')}`)},
 async takeout(v){await set(v,{stage:rock(v)?.was||null,was:null});redo()},
 async start(){for(const r of rocks().filter(inBatch))await store.save('rock',r.id,{stage:'tumbling'});await store.save('doc','barrel',{step:0,at:Date.now(),days:7});draw();redo()},
 async grit(){const b=barrel();if(b.step<3)await store.save('doc','barrel',{step:b.step+1,at:Date.now()});else for(const r of rocks().filter(inTum))await store.save('rock',r.id,{stage:'polished',was:null});draw();redo()},
 async rerun(){await store.save('doc','barrel',{at:Date.now()});draw();redo()},async stop(){for(const r of rocks().filter(inTum))await store.save('rock',r.id,{stage:r.was||null,was:null});draw();redo()},
 // edit and remove
 edit(v){need(v,r=>show('Edit',`<form data-go="edited" data-v="${v}"><label class="l" for="eName">Name</label><input id="eName" maxlength="80" autocomplete="off" value="${esc(r.name)}" list="known"><datalist id="known">${KNOWN()}</datalist>
  <label class="l" for="eType">What kind</label><select id="eType">${['','Rock','Mineral / crystal','Fossil'].map(t=>`<option value="${t}"${(r.type||'')===t?' selected':''}>${t||'Not sure'}</option>`).join('')}</select>
  <label class="l" for="eWhere">Found at</label><input id="eWhere" maxlength="80" autocomplete="off" value="${esc(r.where)}" list="wh"><datalist id="wh">${places().map(p=>`<option value="${esc(p)}">`).join('')}</datalist><label class="l" for="eDate">Found on</label><input id="eDate" type="date" value="${esc(r.date)}">
  <label class="l" for="eCount">How many</label><input id="eCount" type="number" inputmode="numeric" min="1" max="999" value="${+r.count||1}"><label class="l" for="eColor">Color</label><input id="eColor" maxlength="80" autocomplete="off" value="${esc(r.color)}">
  <label class="l" for="eNotes">Notes</label><textarea id="eNotes" maxlength="4000">${esc(r.notes)}</textarea><button class="btn pri">Save</button></form>${B('Remove this rock','remove',v)}`))},
 async edited(v){const r=rock(v),g=i=>$(i).value.trim(),n={name:g('eName'),type:$('eType').value,where:g('eWhere'),date:$('eDate').value,count:Math.max(1,Math.min(999,Math.round(+$('eCount').value)||1)),color:g('eColor'),notes:g('eNotes')},ch=Object.fromEntries(Object.entries(n).filter(([k,x])=>x!==(r[k]??(k==='count'?1:''))));if(ch.name&&!('type'in ch)&&safe.type(ch.name))ch.type=safe.type(ch.name);if(Object.keys(ch).length)await set(v,ch);hist.pop();redo()},
 async remove(v){await set(v,{gone:Date.now()});hist=[];A.removed(v)},
 removed(v){const r=rock(v);show('Removed',`<p>${nm(r)} is out of the collection. It’s not erased, and you can bring it back from the menu any time.</p>${B('Put it back','restore',v,'pri')}`)},
 async restore(v){await set(v,{gone:null});hist=[];A.open(v)},
 bin(){const l=store.list('rock').filter(r=>r.gone).sort((a,b)=>b.gone-a.gone);show('Recently removed',l.length?`<div class="lines">${l.map(r=>line(r,'Removed '+day(r.gone),'restore',r.id,'<span class="tag">Put back</span>')).join('')}</div>`:'<p>Nothing has been removed.</p>')},
 bit(v){const b=BITS[v],N=b.use==='no';show(b.n,`${N?'<div class="v no"><b>Not for stone</b>Keep this one away from your rocks.</div>':b.use==='yes'?'<div class="v no">On stone: goggles and a P100 mask, and keep it wet. The dust can scar your lungs.</div>':''}<div class="row">${tool(b.art)}<p class="x">${b.what}</p></div><h3>Good for</h3><ul>${b.good.map(x=>`<li>${x}</li>`).join('')}</ul><h3>How to use it</h3><ol>${b.how.map(x=>`<li>${x}</li>`).join('')}</ol><p><b>Speed:</b> ${b.speed}</p><p><b>Water:</b> ${b.water}</p><p><b>Keep away from:</b> ${b.keep}</p><p><b>Worn out when:</b> ${b.worn}</p><p><b>Goes on:</b> ${b.on}</p>`)},
 // the menu
 more(){const s=store.state,r=rocks();show('Everything else',`<div class="lines">${[['backup','Back it up','One file with every rock and photo'],['bin','Recently removed','Bring back a rock you took out'],['icon','Put it on your Home Screen','So it opens like an app'],['cost','Photo checks',asksLeft()]].map(([a,t,x])=>`<button class="row" data-a="${a}"><span class="x"><b>${t}</b><span class="mute">${x}</span></span>${I(IC.go)}</button>`).join('')}</div><p class="mute">${many(r.length)}, ${many(r.reduce((n,x)=>n+(x.photos?.length||0),0),'photo')}. ${s.waiting?many(s.waiting,'change')+' still to send.':s.offline?'No signal right now.':'Everything is saved online.'}</p>`)},
 icon(){show('Put it on your Home Screen','<ol><li>Open this site in Safari.</li><li>Tap the Share button. On newer iPhones it can be behind the three dots.</li><li>Scroll down and tap Add to Home Screen, then Add.</li><li>Open it from the new icon and type the passcode one more time. The icon keeps its own sign-in, so after that it remembers you.</li></ol>')},
 cost(){const s=store.state,c=x=>(x/100).toFixed(x<100?2:1);show('Photo checks',`<p>${asksLeft()}.</p><p>A normal look costs about ${c(s.first)} cents a photo. A closer look costs about ${c(s.closer)} cents. So far: about $${(s.used/10000).toFixed(2)} of the $${(s.limit/10000).toFixed(2)} limit. It stops there by itself.</p><p>Photos are sent to Claude, made by a company called Anthropic. Where you found a rock and your notes are never sent.</p>`)},
 async backup(){show('Backing up','<p class="busy" id="bk">Gathering your rocks…</p>');try{const z=await zipAll((n,t)=>{if($('bk'))$('bk').textContent=`Photo ${n} of ${t}`});const f=new File([z.blob],`our-rocks-${today()}.zip`,{type:'application/zip'}),u=URL.createObjectURL(f);swap=true;show('Backup ready',`<p>${many(z.rocks)} and ${many(z.photos,'photo')}.${z.missed?` ${many(z.missed,'photo')} couldn’t be reached, so try again with a better signal.`:''}</p><a class="btn pri" style="text-decoration:none" href="${u}" download="${f.name}">Save the file</a>${navigator.canShare?.({files:[f]})?B('Share or save to Files','sharefile'):''}`);A.file=f}catch{swap=true;show('That didn’t work','<p>The backup couldn’t be made. Try again with a better signal.</p>')}},
 async sharefile(){try{await navigator.share({files:[A.file]})}catch{}}
};
let known='';const KNOWN=()=>known; // names the app has a guide for
fetch('/guides.json').then(r=>r.json()).then(l=>{known=l.map(e=>`<option value="${esc(e.name)}">`).join('')}).catch(()=>{});

// a plain zip file: backup.json, plus every photo
async function zipAll(tell){
  const T=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^c>>>8;return~c>>>0};
  const files=[],add=(name,b)=>files.push([new TextEncoder().encode(name),b,crc(b)]),all=store.list('rock'),ids=[...new Set(all.flatMap(r=>r.photos||[]))];let missed=0,n=0;
  for(const id of ids){tell(++n,ids.length);try{const r=await fetch(store.src(id));if(!r.ok)throw 0;add(`photos/${id}.jpg`,new Uint8Array(await r.arrayBuffer()))}catch{missed++}}
  add('backup.json',new TextEncoder().encode(JSON.stringify({made:new Date().toISOString(),rocks:all,spots:store.list('spot'),docs:store.list('doc')},null,1)));
  const out=[],dir=[];let at=0;const h=(sig,...x)=>{const b=new DataView(new ArrayBuffer(4+x.reduce((a,[s])=>a+s,0)));b.setUint32(0,sig,true);let o=4;for(const[s,v]of x){s===2?b.setUint16(o,v,true):b.setUint32(o,v,true);o+=s}return new Uint8Array(b.buffer)};
  for(const[name,b,c]of files){const m=[[2,20],[2,2048],[2,0],[2,0],[2,0x5B21],[4,c],[4,b.length],[4,b.length],[2,name.length],[2,0]];dir.push(h(0x02014b50,[2,20],...m,[2,0],[2,0],[2,0],[4,0],[4,at]),name);const l=h(0x04034b50,...m);out.push(l,name,b);at+=l.length+name.length+b.length}
  const size=dir.reduce((a,b)=>a+b.length,0);return{blob:new Blob([...out,...dir,h(0x06054b50,[2,0],[2,0],[2,files.length],[2,files.length],[4,size],[4,at],[2,0])]),rocks:all.filter(r=>!r.gone).length,photos:ids.length-missed,missed};
}

// ---------- taps, typing and starting up ----------
for(const k of['where','into','shot','saved','open','name','named','quiz','store','away','spot','newspot','rename','job','how','didit','tumbler','edit','removed','bin','bit','more','icon','cost']){const f=A[k];A[k]=v=>{const was=cur;cur=[k,v];try{f(v)}finally{cur=was}}}
const oops=e=>{console.error(e);toast('That didn’t work. Try again.')};
let going=false;const run=async(a,v)=>{if(going&&a!=='close'&&a!=='back')return;going=true;try{const p=A[a](v);going=a==='asknow'||a==='lookat'||a==='backup'?false:going;await p}catch(e){oops(e)}going=false}; // one tap at a time, so a double tap can't save twice
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;run(f.dataset.go,f.dataset.v)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(e.target===D){shut();return}if(!b)return;$('toast').hidden=true;let{a,v}=b.dataset;if(a.startsWith('pickname.')){const id=a.slice(9).split('.')[0];look[id].pick=+v;const y=D.scrollTop;redo();D.scrollTop=y;return}run(a,v)});
document.addEventListener('change',e=>{const f=e.target;if(!f.dataset?.f||!f.files?.[0])return;const x=f.files[0];const w=f.dataset.f;gotFile(w,x).catch(oops).finally(()=>{f.value=''})});
document.addEventListener('input',e=>{if(e.target.id==='find'){find=e.target.value;$('hits').innerHTML=hits()}});
document.addEventListener('store',bar);
document.addEventListener('store-new',()=>{const y=$('main').scrollTop,t=document.activeElement?.id==='find';if(!t){draw();$('main').scrollTop=y}if(D.open&&!D.querySelector('form,#det')&&hist.at(-1)?.act&&!shot?.busy){const z=D.scrollTop;redo();D.scrollTop=z}}); // the other phone changed something
(async()=>{
  await store.start();await Promise.race([ready.load,new Promise(r=>setTimeout(r,1500))]);
  const s=await store.kv.get('shot');if(s?.photos?.length)shot={...s,busy:false,saving:false,photos:s.photos.map(p=>({full:new Blob([p.full],{type:'image/jpeg'}),small:new Blob([p.small],{type:'image/jpeg'})}))};
  const pl=get('place')||{};from=pl.from||'';draw();bar();
  try{if(pl.hist?.length){hist=pl.hist.map(act=>({act}));redo()}else if(shot)A.shot()}catch{shut()} // pick up where they left off
  opened=true;ready.load.then(()=>draw());if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
})();
}
