// My tools: what is in the tool drawer, how many, and whether each one is safe on stone.
// The starting list lives here. Anything changed in the app is saved to the "tools" collection and wins over it.
window.toolbox=(()=>{
const PIC='toolbox.jpg',COLS=8,ROWS=4;
const SECS=[['power','Power tools'],['bits','Bits with their own shank'],['loose','Loose wheels, discs and sleeves'],['holders','Holders and small tools'],['check','Not sure what these are'],['mine','Added by you']];
const USES={yes:['Good on stone','Yes'],care:['With care','Careful'],no:['Not for stone','No'],unk:['Check first','Careful'],'':['','']};
// id, section, name, count (null = not counted), 1 if the count is an estimate, stone use, picture number, how to spot it, what it's for, extra
const L=[
['p4300','power','Dremel 4300 with flex shaft',1,0,'yes',0,'Corded, with the bendy shaft and its handpiece.','Shaping, smoothing and polishing. The flex shaft keeps the motor away from the water.','Plug it into a GFCI outlet when you work wet.'],
['p8150','power','Dremel 8150',1,0,'yes',0,'Cordless.','Quick jobs and light polishing.','Keep water off the tool. Dip the stone or use a spray bottle.'],
['pblue','power','Dremel Blueprint multitool',1,0,'no',0,'Rechargeable. The tip swings side to side instead of spinning.','Sanding and cutting wood and other soft materials.','It doesn’t take the rotary bits.'],
['dsm','bits','Diamond points, small',42,1,'yes',1,'Sparkly silver-gold grit on a thin shank. Heads up to 5.5 mm.','Carving, engraving and fine lines in stone, glass and tile.','Always use these wet.'],
['dmd','bits','Diamond points, medium',14,1,'yes',1,'The same grit on a head 6 to 10 mm wide.','Shaping and hollowing stone.','Always use these wet.'],
['dwd','bits','Wide diamond wheels',5,1,'yes',2,'The same grit on a wide disc, cup or barrel, 14 to 21 mm.','Flat areas, edges, and taking off stone faster.','Always use these wet.'],
['bgs','bits','Blue-green stones',4,1,'care',4,'Small gray-green cones.','Grinding stone, glass, ceramic and soft metals.','Diamond lasts longer on stone.'],
['pst','bits','Pink, orange and brown stones',11,1,'no',3,'Smooth, chalky colored heads.','Grinding and sharpening metal, and cleaning up rust.',''],
['cut','bits','Cutters',8,1,'no',5,'Bare metal with tiny teeth or flutes.','Carving wood, plastic and soft metal.','One is a packaged Dremel 9903HP, which is tungsten carbide.'],
['drl','bits','Drill bits, loose',4,1,'no',6,'Spiral grooves.','Holes in wood, plastic and soft metal.','Drilling stone needs a diamond bit and water.'],
['sdr','bits','Sanding drums',3,1,'no',7,'A rubber drum wearing a sandpaper sleeve.','Shaping wood and fiberglass, and removing rust.','These are coarse. Stone needs much finer grits.'],
['flp','bits','Flap wheels',2,1,'no',8,'Sandpaper flaps, like a paddle wheel.','Smoothing curved metal or wood.',''],
['bru','bits','Brushes',7,1,'no',9,'Dark or silver bristles. Some are pencil shaped.','Wire ones clean rust and dirt off metal. Soft bristle is gentle enough for jewelry.','Run them at 15,000 RPM or less.'],
['cof','loose','Cutoff wheels',null,0,'no',10,'Thin and dark or gray, with a mesh pattern. 33 and 38 mm.','Cutting metal like bolts, nails and rod.','Cut straight. They can shatter if twisted. One stack expires 01/2029. EZ Lock ones go on the EZ Lock mandrel, and small round holes go on the screw-top one.'],
['sdi','loose','Sanding discs',null,0,'no',11,'Cream back marked P60, P120 or P240.','Sanding flat areas. P60 is rough and P240 is fine.','Go on the EZ Lock mandrel. Smoothing stone needs finer grits after these.'],
['ddi','loose','Diamond disc',null,0,'yes',12,'Thin and sparkly, with a ring of holes.','Slicing small stones, glass and tile.','Use it wet. Goes on the screw-top mandrel.'],
['saw','loose','Toothed blades',null,0,'no',13,'Thin steel with saw teeth.','Thin wood and plastic only.','They can grab and kick, so don’t use them freehand. Go on the screw-top mandrel.'],
['rub','loose','Gray rubbery wheels',null,0,'yes',14,'Speckled dark gray and slightly flexible.','Smoothing and polishing stone, steel, glass and ceramic.','Go on the screw-top mandrel.'],
['flt','loose','Felt wheels',null,0,'yes',15,'White and fuzzy, in large and small.','The final polish, with a polishing compound.','Low speed and light pressure. Go on the wood-screw-tip mandrel.'],
['buf','loose','Abrasive buffs',null,0,'no',16,'Black, tan or brown, like a kitchen scrub pad.','Removing tarnish and fine scratches, and giving metal a satin finish.','Go on the EZ Lock or screw-top mandrel.'],
['wbd','loose','White bristle disc',null,0,'no',17,'Curved white rubbery fingers.','Cleaning and light sanding in tight detail.','Goes on the EZ Lock or screw-top mandrel.'],
['slv','loose','Sanding sleeves',null,0,'no',18,'Brown sandpaper tubes, 6, 8.7 and 12 mm inside.','Replacements for the sanding drums.','Match the sleeve to a drum of the same size.'],
['man','holders','Mandrels, all three kinds',9,1,'',20,'Thin shanks that hold the loose wheels.','Wood-screw tip twists into felt wheels. Screw-top clamps discs with a small round hole. EZ Lock has a spring collar you pull back and twist.',''],
['col','holders','Collets and nuts',null,0,'',22,'Small split metal sleeves.','They grip the shank, so match the size to the bit.','The 4485 pack has a nut and four sizes.'],
['wre','holders','Collet wrench',null,0,'',23,'Small flat wrench.','Loosens and tightens the collet nut.',''],
['hex','holders','Hex keys',null,0,'',24,'Ordinary L-shaped wrenches.','They probably belong to another tool.',''],
['dcs','holders','Drill bit case',null,0,'no',25,'Seven sizes, from 1/32 to 1/8 inch.','Holes in wood, plastic and soft metal.','Shanks thinner than 1/8 inch need a smaller collet.'],
['tub','holders','Black Dremel tub',null,0,'no',26,'Looks like polishing compound.','Rub a felt wheel in it to shine metal or plastic.','Quartz, agate and jasper need cerium oxide instead.'],
['qa','check','White barrel on a long shank',1,0,'unk',27,'Touch it. Fuzzy means felt, and hard and gritty means a grinding stone.','Felt is for polishing. A grinding stone is for metal.',''],
['qb','check','Small drums with blue centers',3,0,'unk',28,'They look like small sanding drums seen from the end.','Probably shaping wood.',''],
['qc','check','Gold gritty drum, black shank',1,0,'unk',29,'It could be diamond or carbide grit.','Keep it off stone until the package or listing says which.',''],
['qd','check','Smooth black disc on a mandrel',1,0,'unk',30,'It could be a thin cutoff wheel or a rubber polishing wheel.','Treat it as a cutoff wheel for now.',''],
['qe','check','Thin point with a purple tip',1,0,'unk',31,'It looks like a diamond needle. The purple may be a coating or a cap.','Probably fine lines in stone, once you’re sure.','']
];
// Where each tool goes, using the names on the rack strips
const RACK={dsm:'Small rack: DIAMOND',
  dmd:'Small rack: MED DIAMOND',
  dwd:'Big rack: BIG DIAMOND',
  bgs:'Small rack: MANDRELS',
  pst:'Big rack: STONES',
  cut:'Small rack: CUT + DRILL',
  drl:'Small rack: CUT + DRILL',
  sdr:'Big rack: SAND',
  flp:'Big rack: WHEELS',
  bru:'Big rack: BRUSHES',
  cof:'Spares rack: CUT 38 or CUT 33',
  sdi:'Spares rack: SAND',
  ddi:'Spares rack: SAW',
  saw:'Spares rack: SAW',
  rub:'Spares rack: RUBBER',
  flt:'Spares rack: FELT',
  buf:'Spares rack: BUFF',
  wbd:'Spares rack: RUBBER or BUFF',
  slv:'Spares rack: SLEEVE 6, 8.7 or 12',
  man:'Small rack: MANDRELS',
  col:'Spares rack: COLLETS',
  wre:'Spares rack: TOOLS',
  hex:'Spares rack: TOOLS',
  dcs:'Spares rack: DRILL KIT',
  tub:'Spares rack: DRILL KIT'};
// Taken out of the racks because they aren't safe on stone (Dec 25, 2026). They start off the list, and "Put back" in the app brings them back.
const OFF=['pst','cut','drl','sdr','flp','bru','cof','sdi','saw','buf','wbd','slv','dcs','tub'];
const SEED=L.map(([id,sec,name,n,est,use,pic,spot,what,tip])=>({id,sec,name,n,est:!!est,use,pic,spot,what,tip,where:RACK[id]||'',notes:'',gone:OFF.includes(id)}));
// which drawings in a rock's "Tools and materials" list these cover
const COVERS={rotary:['p4300','p8150'],burrs:['dsm','dmd','dwd'],cutoff:['ddi'],rubber:['rub'],felt:['flt']};
const css=`#tbx .tbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 6px}#tbx .tbar button{flex:1 1 150px}#tbx .chips{padding:8px 3px}#tbx h3.sec{font-size:19px;font-weight:800;margin:22px 0 8px}
#tbx .tool{border:1px solid var(--line);border-radius:16px;background:var(--card);margin-bottom:10px;overflow:hidden}#tbx .trow{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px}
#tbx .tpic{width:64px;height:64px;border-radius:12px;background-color:var(--rock);background-size:${COLS*100}% ${ROWS*100}%;display:grid;place-items:center;font-size:26px}
#tbx .tname{display:block;width:100%;min-height:44px;padding:0;border:0;background:none;text-align:left;border-radius:8px}#tbx .tname b{display:block;font-size:17px;line-height:1.25;font-weight:700;overflow-wrap:anywhere}#tbx .tname span{font-size:14px;color:var(--mute);font-weight:400}
#tbx .verdict{margin:4px 0 0}#tbx .tcnt{display:grid;grid-template-columns:44px 44px;gap:4px;justify-items:center;align-items:center}#tbx .tcnt b{grid-column:1/-1;font-size:20px;line-height:1.1;font-weight:800;text-align:center}#tbx .tcnt b small{display:block;font-size:12px;font-weight:500;color:var(--mute)}#tbx .tcnt button{width:44px;padding:0;font-size:20px;border-radius:10px}
#tbx .tmore{padding:2px 14px 14px;border-top:1px solid var(--line)}#tbx .tmore p{margin:8px 0 0;font-size:16px;overflow-wrap:anywhere}#tbx .tform{display:grid;gap:12px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--card);margin:10px 0}#tbx .tool .tform{border:0;margin:0;border-top:1px solid var(--line);border-radius:0}
#tbx .f input,#tbx .f select,#tbx .f textarea{background:var(--bg)}#tbx .f label{font-size:14px}#tbx .acts{margin-top:4px}#tbx .tmore>button{width:100%;margin-top:12px}#tbx .cred{font-size:13px;color:var(--mute);margin-top:24px}#tbx .cred a{color:inherit}`;
let box=null,db=null,uid=()=>Date.now().toString(36),saved={},show='all',open='',editing=null,ask='',msg='';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(t,c,f,label)=>{const b=el('button',c,t);b.type='button';if(label)b.setAttribute('aria-label',label);b.addEventListener('click',f);return b};
const txt=(x,n)=>String(x??'').trim().slice(0,n),count=x=>x===''||x==null||!Number.isFinite(+x)?null:Math.max(0,Math.min(9999,Math.round(+x)));
function clean(d){const o={};for(const[k,n]of[['name',120],['where',120],['notes',600],['spot',300],['what',300],['tip',400]])if(typeof d[k]==='string')o[k]=txt(d[k],n);if('n'in d)o.n=count(d.n);if(typeof d.est==='boolean')o.est=d.est;if(typeof d.use==='string'&&Object.hasOwn(USES,d.use))o.use=d.use;if(typeof d.gone==='boolean')o.gone=d.gone;return o}
function items(){
  const s=SEED.map(x=>({...x,...(saved[x.id]?clean(saved[x.id]):{})})),ids=new Set(SEED.map(x=>x.id));
  const own=Object.keys(saved).filter(id=>!ids.has(id)).map(id=>({sec:'mine',name:'Unnamed',n:null,est:false,use:'',pic:0,spot:'',what:'',tip:'',where:'',notes:'',...clean(saved[id]),id})).sort((a,b)=>a.name.localeCompare(b.name));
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
  const m=el('p','msg');m.setAttribute('role','status');const ok=el('button','pri','Save'),no=btn('Cancel','',()=>{editing=null;draw()}),a=el('div','acts');a.append(no,ok);f.append(m,a);
  f.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const nm=txt(name.value,120);if(!nm){m.textContent='Give it a name first.';name.focus();return}
    if(!db){m.textContent='Still connecting. Try again in a moment.';return}
    ok.disabled=no.disabled=true;m.textContent='Saving…';const q=count(n.value),d={name:nm,n:q,use:use.value,where:txt(where.value,120),notes:txt(notes.value,600)};
    d.est=!!x&&x.est&&q===x.n;const id=x?.id||uid();
    if(await save(id,d)){editing=null;open=id;if(!x)show='all';draw();box.querySelector(`[data-t="${CSS.escape(id)}"]`)?.scrollIntoView({block:'nearest'})}else{ok.disabled=no.disabled=false;m.textContent=msg}});
  return f;
}
function row(x){
  const d=el('div','tool');d.dataset.t=x.id;const r=el('div','trow'),p=el('span','tpic',x.pic?'':x.sec==='power'?'🔌':'🧰');p.setAttribute('aria-hidden','true');
  if(x.pic){const i=x.pic-1;p.style.backgroundImage=`url("${PIC}")`;p.style.backgroundPosition=`${i%COLS*100/(COLS-1)}% ${Math.floor(i/COLS)*100/(ROWS-1)}%`}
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
function draw(){
  if(!box)return;const all=items(),kinds=[['all','All',()=>true],['stone','For stone',x=>x.use==='yes'||x.use==='care'],['no','Not for stone',x=>x.use==='no'],['unk','Check these',x=>x.use==='unk'],['out','None left',x=>x.n===0]].filter(k=>k[0]==='all'||k[0]===show||all.some(k[2]));
  const y=scrollY,cx=box.querySelector('.chips')?.scrollLeft||0;box.innerHTML='';
  const bits=all.filter(x=>x.sec==='bits'||x.sec==='check'),n=bits.reduce((a,x)=>a+(x.n||0),0),gone=SEED.filter(x=>saved[x.id]?.gone??x.gone);
  box.append(el('p','lead',`${bits.some(x=>x.est)?'About ':''}${n} rotary bits so far. Counts marked “about” came from photos, so fix any that are off.`));
  const bar=el('div','tbar');bar.append(btn('Add a tool','pri',()=>{editing='new';draw();box.querySelector('.tform input')?.focus()}));
  if(gone.length)bar.append(btn(`Put back ${gone.length} removed`,'',async()=>{const w=gone.map(x=>save(x.id,{gone:false}));draw();await Promise.all(w)}));box.append(bar);
  if(editing==='new')box.append(form(null));
  const ch=el('div','chips');ch.setAttribute('role','group');ch.setAttribute('aria-label','Show');kinds.forEach(([k,t,f])=>{const b=btn(`${t} ${all.filter(f).length}`,'',()=>{show=k;draw()});b.setAttribute('aria-pressed',show===k);ch.append(b)});box.append(ch);ch.scrollLeft=cx;
  const st=el('p','msg',msg);st.setAttribute('role','status');box.append(st);
  const l=all.filter(kinds.find(k=>k[0]===show)[2]);SECS.forEach(([k,t])=>{const s=l.filter(x=>x.sec===k);if(!s.length)return;box.append(el('h3','sec',t));s.forEach(x=>box.append(row(x)))});
  if(!l.length)box.append(el('p','empty','Nothing here right now.'));
  const c=el('p','cred','Diamond, cutter and hex key pictures show the same type, not your exact pieces, and are cropped: '),lk=(t,u)=>{const a=el('a',null,t);a.href=u;a.target='_blank';a.rel='noopener';return a},w='https://commons.wikimedia.org/wiki/File:',cc='https://creativecommons.org/licenses/by-sa/';
  c.append(lk('Diamond burs',w+'Diamond_burs.jpg'),' by Albert (',lk('CC BY-SA 3.0',cc+'3.0/'),'), ',lk('Carbide burr cutters',w+'BurrCarbideCutters.jpg'),' (',lk('CC BY-SA 2.0',cc+'2.0/'),'), ',lk('Hex key',w+'Hex_key444.jpg'),' by Benjamint444 (',lk('CC BY-SA 3.0',cc+'3.0/'),').');box.append(c);
  if(Math.abs(scrollY-y)>1)scrollTo(0,y);
}
// added as soon as this file loads, so the app's text size setting reaches it too
{const s=el('style');s.textContent=css;document.head.append(s)}
return{
  init(o){ // o: box, uid
    box=o.box;if(o.uid)uid=o.uid;draw();
  },
  connect(d){db=d;d.collection('tools').onSnapshot(s=>{const n={};s.docs.forEach(x=>{n[x.id]=x.data()});saved=n;msg='';if(!editing)draw()},()=>{msg='Could not load your tool changes. Reopen the page to try again.';if(!editing)draw()})},
  get:id=>items().find(x=>x.id===id), // for the bit guide
  use:id=>{const d=saved[id]&&clean(saved[id]);return d?.use??SEED.find(x=>x.id===id)?.use}, // also answers for removed tools, so the bit guide keeps its warnings
  open(id){open=id;show='all';editing=null;draw();location.hash='tools';setTimeout(()=>box.querySelector(`[data-t="${CSS.escape(id)}"]`)?.scrollIntoView({block:'center'}),120)},
  owns:k=>!!COVERS[k]&&items().some(x=>COVERS[k].includes(x.id)&&has(x)),
  prompt(){const l=items().filter(x=>(x.use==='yes'||x.use==='care')&&x.sec!=='power'&&has(x)).map(x=>x.name).join('; ');return l?` Rotary pieces she already owns that suit stone: ${l}. Prefer these when they fit, and say plainly when the job needs something she doesn't have (she has no sandpaper finer than P240 listed).`:''}
};
})();
