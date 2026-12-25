// My tools: a catalog of common tools. A new visitor starts with none, and picks what they own.
// What they pick or change is saved to the "tools" collection on their device and wins over the catalog.
window.toolbox=(()=>{
const SECS=[['field','For the field'],['test','For testing and measuring'],['power','Power tools'],['bits','Bits and wheels that suit stone'],['care','Cleaning, safety and storage'],['no','Bits that aren’t for stone'],['mine','Added by you']];
const USES={yes:['Good on stone','Yes'],care:['With care','Careful'],no:['Not for stone','No'],unk:['Check first','Careful'],'':['','']};
// id, section, name, stone use, drawing in art.js, how to spot it, what it's for, good to know, 1 if it's a good first pick
const L=[
['hammer','field','Rock hammer','','hammer','A flat face on one side and a point or chisel edge on the other.','Breaking rock and digging out finds.','Wear goggles. Never hit it with another hammer, because steel chips fly.',1],
['chisel','field','Cold chisel','','chisel','A thick steel bar with a flat, sharp end.','Splitting layers and freeing crystals.','Wear goggles. Start farther from the crystal than you think you need to.'],
['bucket','field','Bucket and sifter','','bucket','','Washing and sorting gravel or mine dirt.','',1],
['gloves','field','Gloves','','gloves','','Sharp edges in the field, glue and cleaners at home.',''],
['loupe','test','Magnifier or loupe','','loupe','10x is the usual strength.','Seeing crystals, grain and tiny fossils.','Hold it right up to your eye, then bring the rock closer.',1],
['magnet','test','Strong magnet','','magnet','','A quick home test for iron minerals like magnetite.','',1],
['streak','test','Streak plate or unglazed tile','','streak','The rough, unglazed back of a bathroom tile works.','Rubbing a mineral to see its true powder color.','It leaves a scratch, so use a spot that won’t show.'],
['nail','test','Copper penny, steel nail and glass','','nail','','Home hardness tests.','Test a hidden spot. Scratches don’t come out.',1],
['uv','test','UV flashlight','','uv','','Finding minerals that glow, like some fluorite and calcite.','Don’t shine it in anyone’s eyes, or in a mirror.'],
['scale','test','Small scale','','scale','','Weighing rocks for the tumbler.',''],
['calipers','test','Calipers','','calipers','','Measuring size. Lay digital ones in the photo and Claude can read them.',''],
['p4300','power','Rotary tool, corded','yes','rotary','Often called a Dremel.','Shaping, smoothing and polishing small stones.','Keep water off the tool, and plug it into a GFCI outlet.',1],
['p8150','power','Rotary tool, cordless','yes','drill8150','','Quick jobs and light polishing.','Keep water off the tool. Dip the stone or use a spray bottle.'],
['flex','power','Flex shaft','yes','flex','A bendy cable with a handpiece on the end.','Fine control, with the motor kept away from water.',''],
['tumbler','power','Rock tumbler, rotary','yes','tumbler','A barrel that rolls on its side.','Rounding and polishing a batch of hard stones over a few weeks.','Never pour the used grit down a drain. It sets like cement.',1],
['vibe','power','Rock tumbler, vibratory','yes','vibe','A bowl that shakes instead of rolling.','Fast smoothing and polishing that keeps the stone’s shape.',''],
['trimsaw','power','Trim saw','yes','trimsaw','','Cutting slices and trimming bigger rocks.','Read its manual first. Many need oil or water running on the blade.'],
['cab','power','Cabbing machine','yes','cab','A row of wet diamond wheels, coarse to fine.','Shaping and polishing smooth domes.','Many rock clubs have one members can use.'],
['dsm','bits','Diamond bits, small','yes','dsm','Sparkly silver-gold grit on a thin shank.','Carving, engraving and fine lines in stone.','Always use these wet.',1],
['dmd','bits','Diamond bits, medium','yes','dmd','The same grit on a head about 6 to 10 mm wide.','Shaping and hollowing stone.','Always use these wet.'],
['dwd','bits','Diamond wheels, wide','yes','dwd','The same grit on a wide disc, cup or barrel.','Flat areas, edges, and taking off stone faster.','Always use these wet, and at a lower speed.'],
['ddi','bits','Diamond cutting disc','yes','ddi','Thin and sparkly, often with a ring of holes.','Slicing small stones, glass and tile.','Use it wet, and never twist it.'],
['bgs','bits','Blue-green grinding stones','care','bgs','Hard, chalky gray-green heads.','Light grinding on stone, glass and ceramic.','Diamond lasts longer on stone.'],
['rub','bits','Rubber polishing wheels','yes','rub','Slightly bendy, with grit mixed in.','Smoothing stone before the final polish.','Low speed. Keep the stone damp.'],
['flt','bits','Felt wheels','yes','flt','White and fuzzy.','The final polish, with a polishing compound.','Low speed and light pressure.'],
['man','bits','Mandrels','','man','Thin shanks that hold loose wheels and discs.','Holding cutting discs, rubber wheels and felt.',''],
['col','bits','Collets and wrench','','col','Small split metal sleeves.','They grip the shank, so match the size to the bit.',''],
['paper','care','Wet/dry sandpaper','yes','paper','Black or gray paper that can get wet.','Smoothing stone by hand.','Always sand wet.'],
['cerium','care','Cerium oxide polish','yes','cerium','','A glassy shine on quartz, agate and jasper.',''],
['grit','care','Tumbler grit and polish','yes','grit','','Each step of tumbling, coarse to polish.','Rinse everything between steps.'],
['goggles','care','Safety goggles','','goggles','','Any time you hit, cut or grind rock.','',1],
['mask','care','Dust mask, N95 or P100','','mask','','Any time you cut, grind or sand. Stone dust can scar your lungs.','It should fit snug. Water keeps the dust down too.',1],
['brush','care','Soft brushes','','brush','','Loosening dirt without scratching.','',1],
['picks','care','Dental picks','','picks','','Lifting dirt and soft rock away from hard, solid finds.','Metal scratches soft minerals and fossils. Try a bamboo skewer first.'],
['box','care','Display boxes','','box','','Keeping off dust and bumps.',''],
['pst','no','Pink, orange or brown grinding stones','no','pink','Smooth, chalky colored heads.','Grinding and sharpening metal.','They wear away on quartz instead of cutting.'],
['cut','no','Steel cutters','no','cut','Bare metal with tiny teeth.','Carving wood, plastic and soft metal.',''],
['drl','no','Ordinary drill bits','no','drl','Spiral grooves.','Holes in wood, plastic and soft metal.','Drilling stone needs a diamond bit and water.'],
['sdr','no','Sanding drums','no','sdr','A rubber drum wearing a sandpaper sleeve.','Shaping wood.','Too coarse for stone, and wears out fast on it.'],
['bru','no','Wire brushes','no','wire','Metal bristles.','Cleaning rust and dirt off metal.','It leaves gray marks on stone and can scratch soft ones.'],
['cof','no','Cutoff wheels','no','cof','Thin, dark discs, often with a mesh pattern.','Cutting metal.','They can shatter if twisted.'],
['saw','no','Toothed saw blades','no','saw','Thin steel with saw teeth.','Thin wood and plastic only.','They can grab and kick.'],
['sdi','no','Sanding discs','no','sdi','Sandpaper circles with the grit number on the back.','Sanding wood and metal.',''],
['flp','no','Flap wheels','no','flp','Sandpaper flaps, like a paddle wheel.','Smoothing metal or wood.',''],
['buf','no','Scrubby buffs','no','buf','Like a kitchen scrub pad on a wheel.','Taking tarnish off metal.','They leave polished stone dull.'],
['wbd','no','Bristle discs','no','wbd','Curved rubbery fingers.','Cleaning paint and grime off metal and wood.','They can dull polished stone.'],
['tub','no','Metal polishing compound','no','tub','A small tub or stick of waxy polish.','Shining metal and plastic.','Quartz, agate and jasper need cerium oxide instead.']
];
const SEED=L.map(([id,sec,name,use,art,spot,what,tip,first])=>({id,sec,name,n:1,est:false,use,art,spot,what,tip,first:!!first,where:'',notes:'',gone:true}));
// which things in a rock's "Tools and materials" list these cover
const COVERS={rotary:['p4300','p8150'],burrs:['dsm','dmd','dwd'],cutoff:['ddi'],rubber:['rub'],felt:['flt'],goggles:['goggles'],mask:['mask'],tumbler:['tumbler','vibe'],grit:['grit'],paper:['paper'],cerium:['cerium'],brush:['brush'],picks:['picks'],loupe:['loupe'],gloves:['gloves'],box:['box']};
const css=`#tbx .tbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 6px}#tbx .tbar button{flex:1 1 150px}#tbx .chips{padding:8px 3px}#tbx h3.sec{font-size:19px;font-weight:800;margin:22px 0 8px}
#tbx .tool{border:1px solid var(--line);border-radius:16px;background:var(--card);margin-bottom:10px;overflow:hidden}#tbx .trow{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px}
#tbx .tpic{width:64px;height:64px;border-radius:12px;background-color:var(--rock);display:grid;place-items:center;font-size:26px}
#tbx .tpic svg,#tbx .tpick svg,#tbx-pick .tpick svg{width:48px;height:48px}#tbx .picks,#tbx-pick .picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0 0 6px}#tbx .tpick,#tbx-pick .tpick{display:grid;grid-template-columns:48px minmax(0,1fr);gap:8px;align-items:center;text-align:left;padding:8px;min-height:64px;line-height:1.2;font-size:15px}#tbx .tpick[aria-pressed=true],#tbx-pick .tpick[aria-pressed=true]{outline:3px solid var(--acc);outline-offset:-2px;font-weight:700}#tbx .tname{display:block;width:100%;min-height:44px;padding:0;border:0;background:none;text-align:left;border-radius:8px}#tbx .tname b{display:block;font-size:17px;line-height:1.25;font-weight:700;overflow-wrap:anywhere}#tbx .tname span{font-size:14px;color:var(--mute);font-weight:400}
#tbx .verdict{margin:4px 0 0}#tbx .tcnt{display:grid;grid-template-columns:44px 44px;gap:4px;justify-items:center;align-items:center}#tbx .tcnt b{grid-column:1/-1;font-size:20px;line-height:1.1;font-weight:800;text-align:center}#tbx .tcnt b small{display:block;font-size:12px;font-weight:500;color:var(--mute)}#tbx .tcnt button{width:44px;padding:0;font-size:20px;border-radius:10px}
#tbx .tmore{padding:2px 14px 14px;border-top:1px solid var(--line)}#tbx .tmore p{margin:8px 0 0;font-size:16px;overflow-wrap:anywhere}#tbx .tform{display:grid;gap:12px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--card);margin:10px 0}#tbx .tool .tform{border:0;margin:0;border-top:1px solid var(--line);border-radius:0}
#tbx .f input,#tbx .f select,#tbx .f textarea{background:var(--bg)}#tbx .f label{font-size:14px}#tbx .acts{margin-top:4px}#tbx .tmore>button{width:100%;margin-top:12px}#tbx .cred{font-size:13px;color:var(--mute);margin-top:24px}#tbx .cred a{color:inherit}`;
let box=null,db=null,uid=()=>Date.now().toString(36),saved={},show='all',open='',editing=null,ask='',msg='',picking=false,starter=false,heard=false; // starter: the short first list, shown while nothing is picked yet
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(t,c,f,label)=>{const b=el('button',c,t);b.type='button';if(label)b.setAttribute('aria-label',label);b.addEventListener('click',f);return b};
const txt=(x,n)=>String(x??'').trim().slice(0,n),count=x=>x===''||x==null||!Number.isFinite(+x)?null:Math.max(0,Math.min(9999,Math.round(+x)));
function clean(d){const o={};for(const[k,n]of[['name',120],['where',120],['notes',600],['spot',300],['what',300],['tip',400]])if(typeof d[k]==='string')o[k]=txt(d[k],n);if('n'in d)o.n=count(d.n);if(typeof d.est==='boolean')o.est=d.est;if(typeof d.use==='string'&&Object.hasOwn(USES,d.use))o.use=d.use;if(typeof d.gone==='boolean')o.gone=d.gone;return o}
function items(){
  const s=SEED.map(x=>({...x,...(saved[x.id]?clean(saved[x.id]):{})})),ids=new Set(SEED.map(x=>x.id));
  const own=Object.keys(saved).filter(id=>!ids.has(id)).map(id=>({sec:'mine',name:'Unnamed',n:null,est:false,use:'',art:'',spot:'',what:'',tip:'',where:'',notes:'',...clean(saved[id]),id})).sort((a,b)=>a.name.localeCompare(b.name));
  return[...s,...own].filter(x=>!x.gone);
}
const has=x=>x.n===null||x.n>0;
// only the changed fields are kept, so a fix to the starting list still reaches everything else
async function save(id,f){
  if(!db){msg='Still connecting, so that wasn’t saved. Try again in a moment.';draw();return false}
  const was=saved[id],next={...(was||{}),...f,updated:Date.now()};saved={...saved,[id]:next};msg='';
  try{await db.doc('tools/'+id).set(next);return true}
  catch{if(saved[id]===next){saved={...saved};if(was)saved[id]=was;else delete saved[id]}msg='That didn’t save. Check your connection and try again.';draw();return false}
}
function form(x){
  const f=el('form','tform'),fld=(t,tag,v,set)=>{const d=el('div','f'),l=el('label',null,t),i=el(tag);i.id='tb-'+t.replace(/\W+/g,'')+(x?.id||'new');l.htmlFor=i.id;set?.(i);i.value=v??'';d.append(l,i);f.append(d);return i};
  const name=fld('Name','input',x?.name,i=>{i.maxLength=120;i.autocomplete='off'}),n=fld('How many (leave blank if you haven’t counted)','input',x?.n??'',i=>{i.type='number';i.min=0;i.inputMode='numeric'});
  const use=fld('Safe to use on stone?','select',x?.use||'',i=>{for(const[v,t]of[['','Doesn’t apply'],['yes','Good on stone'],['care','With care'],['no','Not for stone'],['unk','Not sure yet']]){const o=el('option',null,t);o.value=v;i.append(o)}});
  const where=fld('Where you keep it','input',x?.where,i=>{i.maxLength=120;i.autocomplete='off'}),notes=fld('Notes','textarea',x?.notes,i=>{i.maxLength=600});
  const m=el('p','msg');m.setAttribute('role','status');const ok=el('button','pri','Save'),no=btn('Cancel','',()=>{if(f.dataset.typed&&!f.dataset.sure){f.dataset.sure=1;m.textContent='Throw away what you typed? Tap Cancel again, or Save to keep it.';return}editing=null;draw()}),a=el('div','acts');a.append(no,ok);f.append(m,a);
  f.addEventListener('input',()=>{f.dataset.typed=1;delete f.dataset.sure});
  f.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const nm=txt(name.value,120);if(!nm){m.textContent='Give it a name first.';name.focus();return}
    if(!db){m.textContent='Still connecting. Try again in a moment.';return}
    ok.disabled=no.disabled=true;m.textContent='Saving…';const q=count(n.value),d={name:nm,n:q,use:use.value,where:txt(where.value,120),notes:txt(notes.value,600)};
    d.est=!!x&&x.est&&q===x.n;const id=x?.id||uid();
    if(await save(id,d)){editing=null;open=id;if(!x)show='all';draw();box.querySelector(`[data-t="${CSS.escape(id)}"]`)?.scrollIntoView({block:'nearest'})}else{ok.disabled=no.disabled=false;m.textContent=msg}});
  return f;
}
function row(x){
  const d=el('div','tool');d.dataset.t=x.id;const r=el('div','trow'),p=el('span','tpic');p.setAttribute('aria-hidden','true');p.innerHTML=window.bitArt(x.art||'rotary');
  const on=open===x.id,t=btn('','tname',()=>{open=on?'':x.id;ask='';draw();box.querySelector(`[data-t="${CSS.escape(x.id)}"] .tname`)?.focus()});t.setAttribute('aria-expanded',on);t.append(el('b',null,x.name));if(x.where)t.append(el('span',null,x.where));
  const mid=el('div');mid.append(t);if(USES[x.use][0])mid.append(el('span','verdict v-'+USES[x.use][1],USES[x.use][0]));
  const c=el('div','tcnt'),b=el('b',null,x.n===null?'?':String(x.n)),s=x.n===null?'not counted':x.n===0?'none left':x.est?'about':'';if(s)x.est&&x.n?b.prepend(el('small',null,s)):b.append(el('small',null,s));
  const step=k=>btn(k<0?'−':'＋','',async()=>{const n=Math.max(0,(items().find(y=>y.id===x.id)?.n??0)+k),w=save(x.id,{n,est:false});draw();box.querySelector(`[data-t="${CSS.escape(x.id)}"] [data-k="${k}"]`)?.focus();await w},(k<0?'One fewer: ':'One more: ')+x.name);
  const lo=step(-1),hi=step(1);lo.dataset.k=-1;hi.dataset.k=1;lo.disabled=!x.n;c.append(b,lo,hi);r.append(p,mid,c);d.append(r);
  if(editing===x.id){d.append(form(x));return d}
  if(on){const m=el('div','tmore'),line=(h,v)=>{if(!v)return;const q=el('p');q.append(el('b',null,h+' '),v);m.append(q)};
    line('How to spot it:',x.spot);line('What it’s for:',x.what);line('Good to know:',x.tip);line('Your notes:',x.notes);
    const a=el('div','acts');if(ask===x.id){m.append(el('p',null,`Take ${x.name} off the list?`));a.append(btn('Keep it','',()=>{ask='';draw()}),btn('Yes, remove','danger',async()=>{ask='';open='';const w=save(x.id,{gone:true});draw();await w}))}
    else{if(window.bitguide?.has(x.id))m.append(btn('How to use it','',()=>window.bitguide.open(x.id)));a.append(btn('Remove','',()=>{ask=x.id;draw()}),btn('Edit','pri',()=>{editing=x.id;draw();box.querySelector('.tform input')?.focus()}))}
    m.append(a);d.append(m)}
  return d;
}
// tap to say you own it, tap again to take it off. onlyFirst shows a short list for beginners
function picker(onlyFirst){
  const w=el('div');SECS.forEach(([k,t])=>{const l=SEED.filter(x=>x.sec===k&&(!onlyFirst||x.first));if(!l.length)return;
    if(!onlyFirst)w.append(el('h3','sec',t));const g=onlyFirst?(w.querySelector('.picks')||w.appendChild(el('div','picks'))):el('div','picks');
    l.forEach(x=>{const b=btn('','tpick',async()=>{const on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',!on);await save(x.id,on?{gone:true}:{gone:false,n:1})});b.innerHTML=window.bitArt(x.art);b.append(el('span',null,x.name));b.setAttribute('aria-pressed',owned(x.id));g.append(b)});if(!onlyFirst)w.append(g)});
  return w;
}
const owned=id=>items().some(x=>x.id===id&&has(x));
function draw(){
  if(!box)return;const all=items(),kinds=[['all','All',()=>true],['stone','For stone',x=>x.use==='yes'||x.use==='care'],['no','Not for stone',x=>x.use==='no'],['unk','Check these',x=>x.use==='unk'],['out','None left',x=>x.n===0]].filter(k=>k[0]==='all'||k[0]===show||all.some(k[2]));
  if(!all.length&&!picking&&editing!=='new')starter=true;
  if(starter){
    box.innerHTML='';box.append(el('p','lead','Tap the ones you have. Care guides will then point out when you already own the right tool. None yet? That’s fine too.'),picker(true));
    const m=el('p','msg',msg);m.setAttribute('role','status');const a=el('div','tbar');a.append(btn('Show my list','pri',()=>{if(!items().length){m.textContent='Nothing picked yet. Tap a tool above first.';return}starter=false;draw()}),btn('See all the common tools','',()=>{starter=false;picking=true;draw(true)}));box.append(m,a);return}
  const y=scrollY,cx=box.querySelector('.chips')?.scrollLeft||0;box.innerHTML='';
  box.append(el('p','lead',all.length?'Tap one to see what it’s for and whether it’s safe on stone.':'Tell the app what you own. Care guides will then say when you already have the right tool.'));
  const bar=el('div','tbar');bar.append(btn(picking?'Done picking':all.length?'Pick more tools':'Pick from common tools','pri',()=>{picking=!picking;draw()}),btn('Add one that isn’t listed','',()=>{editing='new';draw();box.querySelector('.tform input')?.focus()}));box.append(bar);
  if(picking){box.append(picker());return}
  if(editing==='new')box.append(form(null));
  const ch=el('div','chips');ch.setAttribute('role','group');ch.setAttribute('aria-label','Show');kinds.forEach(([k,t,f])=>{const b=btn(`${t} ${all.filter(f).length}`,'',()=>{show=k;draw()});b.setAttribute('aria-pressed',show===k);ch.append(b)});if(all.length)box.append(ch);ch.scrollLeft=cx;
  const st=el('p','msg',msg);st.setAttribute('role','status');box.append(st);
  const l=all.filter(kinds.find(k=>k[0]===show)[2]);SECS.forEach(([k,t])=>{const s=l.filter(x=>x.sec===k);if(!s.length)return;box.append(el('h3','sec',t));s.forEach(x=>box.append(row(x)))});
  if(!l.length&&all.length)box.append(el('p','empty','Nothing here right now.'));
  if(Math.abs(scrollY-y)>1)scrollTo(0,y);
}
// added as soon as this file loads, so the app's text size setting reaches it too
{const s=el('style');s.textContent=css;document.head.append(s)}
return{
  init(o){ // o: box, uid
    box=o.box;if(o.uid)uid=o.uid;draw();
  },
  connect(d){db=d;d.collection('tools').onSnapshot(s=>{const n={};s.docs.forEach(x=>{n[x.id]=x.data()});saved=n;msg='';const first=!heard;heard=true;if(starter&&items().length&&(first||!box?.offsetParent))starter=false;if(first&&picking&&!editing)draw();if(!editing&&!picking&&!starter)draw();document.dispatchEvent(new Event('tools-changed'))},()=>{msg='Could not load your tool changes. Reopen the page to try again.';if(!editing)draw()})},
  get:id=>items().find(x=>x.id===id), // for the bit guide
  use:id=>{const d=saved[id]&&clean(saved[id]);return d?.use??SEED.find(x=>x.id===id)?.use}, // also answers for removed tools, so the bit guide keeps its warnings
  open(id){open=id;show='all';editing=null;draw();location.hash='tools';setTimeout(()=>box.querySelector(`[data-t="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center'}),120)},
  owns:k=>!!COVERS[k]&&items().some(x=>COVERS[k].includes(x.id)&&has(x)),
  prompt(){const l=items().filter(has).map(x=>x.name).join('; ');return l?` Tools they own: ${l}. Prefer these when they suit this piece, and say plainly when the job needs something they don't have.`:''},
  // for a welcome guide: owned tools, one-tap add or remove, and the beginner picker as a ready-made element
  items:()=>items(),catalog:()=>SEED.map(x=>({...x})),owned,
  set:(id,on)=>save(id,on?{gone:false,n:1}:{gone:true}),
  picker:first=>{const d=el('div');d.id='tbx-pick';d.append(picker(first));return d},
  dump:()=>JSON.parse(JSON.stringify(saved)),
  async restore(t){if(!db||!t||typeof t!=='object')return;for(const[id,d]of Object.entries(t))if(!saved[id]&&/^[\w-]{1,60}$/.test(id)&&d&&typeof d==='object')await db.doc('tools/'+id).set(clean(d))}
};
})();
