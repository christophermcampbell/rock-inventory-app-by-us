// Cheat cards: a two-sided 3 x 5 index card for one rock or fossil, drawn as a picture so it can be saved and printed.
// Front: how to spot it. Back: how to look after it. Everything comes from the entry's own facts and care guide, plus the two lists below.
// Where it was found, notes and storage spots are left off on purpose, so a card is safe to share.
window.cheatcard=(()=>{
// how to recognize it by eye; the first match wins, so the more exact names come first
const SPOT=[
[/megalodon/,['A big, thick triangle with fine, even saw teeth on both edges','May show a dark V-shaped band between the root and the blade','Shiny blade, dull and rougher root']],
[/shark/,['Smooth, shiny blade on a dull, rougher root','Its color comes from what it was buried in, not from its age','Some kinds have saw teeth along the edges, others are smooth']],
[/trilobite/,['Three lobes running side by side from head to tail','A body made of many ribs, between a head shield and a tail','Fakes are common: look for air bubbles or one even, plastic-like color']],
[/crinoid|sea lily/,['Small round or star-shaped discs, loose or stacked like beads','Usually a hole in the middle','Fine lines often fan out from the hole']],
[/brachiopod|lamp shell/,['Fold it left to right in your mind: the two sides match','Its top and bottom shells are different sizes','Clams are the other way around: the two shells match, but each one is lopsided']],
[/\bclam|bivalve|oyster|scallop/,['Two shells that mostly match each other, each one lopsided','Growth lines curve around the pointed end','Oysters break this rule and can be any lumpy shape']],
[/ammonite|goniatite/,['A flat coil, like a rope on a deck','Wavy or zigzag lines where the inner walls meet the shell','Inside, it is split into little rooms']],
[/gastropod|snail|turritella/,['One shell that winds around to a point or a dome','No walls inside, unlike an ammonite','Often only the stone filling is left, not the shell']],
[/coral/,['A repeating pattern of pits, tubes or honeycomb cells','Tiny walls may fan out like a star inside each cell','The pattern goes into the stone, not just across the top']],
[/\bcrab/,['A bumpy or pitted piece of shell, often a claw or the back','Often sits inside a rounded lump of harder rock','Both sides of a whole back shell match']],
[/vertebra|\bbone|dinosaur/,['Spongy, honeycomb-like texture where it is broken','A backbone piece looks like a spool with flat or dished ends','Usually heavier than fresh bone of the same size']],
[/petrified|fossil wood/,['Wood grain, rings or bark, but cold and heavy like stone','Hard enough to scratch glass in most pieces','It won’t dent or splinter like wood']],
[/projectile|arrowhead|spear ?point/,['Rows of shallow scoops where flakes were knocked off both faces','Edges thinned on purpose, often with notches or a stem','A natural break doesn’t repeat the same pattern on both sides']],
[/dumortierite|blue quartz/,['Denim to violet blue, often patchy or streaky','Glassy, and hard enough to scratch glass','Sodalite looks close, but it’s softer and often has white veins']],
[/fuchsite|aventurine|green mica/,['Green sparkles are tiny flakes of mica','The quartz around them is hard and glassy','Mica flakes are soft enough to lift with a fingernail']],
[/tiger.?s? ?eye/,['A silky band of light slides across as you tilt it','Golden to brown stripes made of fine, straight fibers','Hard enough to scratch glass']],
[/amethyst/,['Pale lavender to deep purple, often darker near the tips','Six-sided points, glassy, with curved breaks','Purple fluorite looks close, but it’s softer and makes cubes']],
[/citrine/,['Pale yellow to honey, clear to cloudy, and glassy','Burnt-orange tips on a white base usually mean heated amethyst','Hard enough to scratch glass']],
[/rose quartz/,['Soft pink and cloudy, mostly in lumps without crystal faces','Glassy, with curved or uneven breaks','Pink calcite looks close, but it’s much softer and splits flat']],
[/smoky quartz/,['Gray-brown to nearly black, and see-through at thin edges','Six-sided points, glassy, with curved breaks','Black tourmaline is not see-through and has long grooves']],
[/carnelian|sard\b/,['Orange to red-brown, and the thin edges glow in the light','Waxy, smooth, curved breaks','Red jasper looks close, but no light gets through']],
[/agate|onyx/,['Bands or patterns, with thin edges that let light through','Waxy, smooth, curved breaks','Hard enough to scratch glass. If it isn’t, it may be banded calcite']],
[/orbicular|leopard/,['Round spots or rings all through the stone','No light gets through, even at thin edges','Smooth, and hard enough to scratch glass']],
[/jasper/,['No light gets through, even at thin edges','Smooth breaks, with patterns like landscapes, spots or stripes','Hard enough to scratch glass']],
[/flint|chert/,['Dull to waxy, in gray, brown, tan or black','Breaks in smooth curves like the inside of a shell','Broken edges can be razor sharp']],
[/geode/,['A round, bumpy, plain-looking outside','Often lighter than it looks, because it’s hollow','Crystals or bands line the inside']],
[/garnet.*(schist|mica|gneiss)/,['Dark red, many-sided bumps set in shiny, flaky rock','The rock around them splits in layers and glitters with mica','The garnets are much harder than the rock holding them']],
[/garnet/,['Rounded, many-sided crystals with diamond-shaped faces','Most are dark red to red-brown','Glassy, with no flat splitting']],
[/quartz(?!ite)|herkimer/,['Glassy, with curved breaks and no flat splitting','Six-sided points when it had room to grow','Hard enough to scratch glass. Calcite looks close, but it’s much softer']],
[/quartzite/,['Sugary sparkle on a fresh break','Breaks straight through the grains, not around them','Hard enough to scratch glass']],
[/chrysocolla|malachite.*stain/,['Blue to blue-green crusts or patches, usually on other rock','Green areas with light and dark bands are likely malachite','Often soft and a bit chalky or waxy']],
[/malachite/,['Bright green with light and dark bands or rings','Pale green streak','Fairly soft and heavier than it looks']],
[/azurite/,['Deep blue, often right next to green malachite','Light blue streak','Fairly soft']],
[/turquoise/,['Sky blue to green, waxy, often with dark veins','No crystals you can see','Dyed howlite is a common fake: look for dye pooled in the cracks']],
[/lapis/,['Deep blue with gold flecks of pyrite and white patches','Light blue streak','Sodalite looks close, but rarely has gold flecks']],
[/sodalite/,['Royal blue with white veins or patches','White or very pale streak','Rarely has gold flecks, unlike lapis']],
[/serpentin/,['Waxy or greasy look, and it can feel slick','Mottled green, like snakeskin','A knife scratches most pieces']],
[/peacock|chalcopyrite|bornite/,['Purple, blue and gold shimmer, mostly on the surface','Brassy or coppery metal color where it’s freshly broken','A knife scratches it. Pyrite is harder']],
[/(^|[^o])pyrite/,['Pale brassy gold, often in cubes with fine lines on the faces','Greenish-black to brown-black streak','Harder than a knife. Real gold is soft and streaks yellow']],
[/hematite/,['Red to red-brown streak, whatever color the piece is','Steel gray and shiny, or dull and red','Heavy for its size']],
[/magnetite|lodestone/,['A magnet sticks to it','Black, with a black streak','Heavy for its size']],
[/galena/,['Shiny silver-gray cubes','Very heavy for its size','Breaks into smaller cubes']],
[/tourmaline|schorl/,['Long grooves running down the crystal','The end looks like a rounded triangle','No flat splitting. Hornblende looks close, but it splits flat']],
[/fluorite/,['Cubes or eight-sided shapes, often green or purple','Splits along flat, slanted faces','A knife scratches it, but not a fingernail']],
[/prehnite/,['Pale green, glassy to waxy, with a soft glow in the light','Often in rounded, grape-like lumps','Hard enough to scratch glass']],
[/selenite|gypsum|satin spar/,['A fingernail scratches it','Clear to white, with a pearly or silky shine','Bends or splits into sheets or fibers']],
[/calcite/,['Splits into slanted boxes with flat, shiny sides','Clear pieces make lines look double','A knife scratches it easily. It won’t scratch glass']],
[/obsidian/,['Shiny black or brown natural glass','Breaks in smooth curves with very sharp edges','Thin edges let some light through']],
[/labradorite/,['Gray until you tilt it, then blue, green or gold flashes','Flat splitting with thin, straight lines','About as hard as glass']],
[/moonstone/,['A soft, floating glow that moves as you tilt it','Milky to clear, in white, peach or gray','Splits along flat faces']],
[/amazonite/,['Blue-green with white streaks or a grid pattern','Splits along flat faces, nearly at right angles','About as hard as glass']],
[/feldspar|sunstone/,['Blocky, with two flat splits nearly at right angles','White, pink, gray or tan, and not very see-through','About as hard as glass. Quartz doesn’t split flat']],
[/mica|muscovite|biotite/,['Peels into thin, bendy, shiny sheets','A fingernail can lift the layers','Silvery, brown or black']],
[/\bruby|sapphire|corundum/,['Six-sided, often barrel-shaped crystals','Extremely hard. It scratches quartz','Heavy for its size']],
[/emerald|aquamarine|beryl/,['Long six-sided crystals with flat ends','Green is emerald, blue to blue-green is aquamarine','Harder than quartz']],
[/topaz/,['Long crystals with fine lines running lengthwise','One perfectly flat split straight across','Harder than quartz, and heavier']],
[/\bopal/,['Waxy to glassy, with no crystal shape','Precious opal flashes colors. Common opal doesn’t','Softer and lighter than quartz']],
[/kyanite/,['Long, flat blue blades, often streaky','A knife scratches it lengthwise, but not across','Splits easily into splinters']],
[/unakite/,['A mix of pink and pistachio green','The pink is feldspar and the green is epidote','Grainy, like granite']],
[/epidote/,['Pistachio to dark green','Long crystals with grooves running lengthwise','Glassy, and about as hard as glass']],
[/granite/,['Speckled: glassy quartz, pink or white feldspar, dark specks','Grains big enough to see, locked together','No layers']],
[/basalt/,['Dark gray to black, with grains too small to see','May have little round gas holes','Heavy and dull']],
[/sandstone/,['Feels like sandpaper, and grains may rub off','Often has layers','Tan, red or brown']],
[/limestone/,['Gray to tan and dull, often with bits of shell','A knife scratches it easily','Won’t scratch glass']]
];
// hazards worth a line on every card; all that match are shown, first
const QZ=/quartz|amethyst|citrine|herkimer|tiger.?s? ?eye|aventurine|agate|jasper|chalcedony|carnelian|onyx|flint|chert|petrified|fossil wood|sandstone|granite|geode/;
const HAZ=[
[/serpentin/,'Some pieces hold asbestos fibers. If you see hairlike or fibrous veins, don’t cut, sand or scrape it.'],
[/galena/,'Contains lead. Wash your hands after handling, and never sand or grind it.'],
[/cinnabar|realgar|orpiment/,'Contains toxic mercury or arsenic. Don’t heat, sand or grind it, and wash your hands.'],
[/uran|autunite|torbernite|carnotite/,'Radioactive. Never sand or grind it, wash your hands, and store it away from living areas.'],
[/malachite|azurite|chrysocolla|turquoise/,'Copper dust is harmful. Never sand or grind it dry, and wear a mask.'],
[/peacock|chalcopyrite|bornite|(^|[^o])pyrite/,'Don’t grind it: the dust is harmful. Keep it dry, because damp slowly eats it away.'],
[/fluorite/,'Don’t breathe the dust, and keep it away from acids and strong cleaners.'],
[/obsidian|flint|chert|projectile|arrowhead/,'Broken edges can cut you.'],
[QZ,'Grinding dust harms your lungs. Always keep it wet and wear a mask.']
];
const W=900,H=1500,L=46,M=48,FONT='Outfit,system-ui,sans-serif',INK='#1c1820',RED='#c2412d',RULE='#cfdced',HEAD='#8a3f0c',PAPER='#fffdf6';
const low=s=>String(s||'').toLowerCase().replace(/’/g,"'"),tidy=s=>String(s||'').replace(/\s+/g,' ').trim(),dot=s=>/[.!?]$/.test(s)?s:s+'.';
const spotFor=n=>SPOT.find(x=>x[0].test(low(n)))?.[1]||null,hazFor=n=>HAZ.filter(x=>x[0].test(low(n))).map(x=>x[1]);
const cx=document.createElement('canvas').getContext('2d');
function wrap(t,font,w){
  cx.font=font;const out=[];let s='';
  for(let word of tidy(t).split(' ')){
    while(cx.measureText(word).width>w){let n=word.length;while(n>1&&cx.measureText(word.slice(0,n)).width>w)n--;if(s){out.push(s);s=''}out.push(word.slice(0,n));word=word.slice(n)}
    const x=s?s+' '+word:word;if(s&&cx.measureText(x).width>w){out.push(s);s=word}else s=x}
  if(s)out.push(s);return out;
}
const BODY=`400 33px ${FONT}`,item=t=>wrap(t,BODY,W-2*M-30);
// d: {hard: [lowest, highest], say, noTumble}. Each section is a heading and a list; "must" says how many of its items always make the card.
function words(r,d){
  const f=r.facts&&(!r.facts.forName||low(r.facts.forName).trim()===low(r.name).trim())?r.facts:{},g=r.guide||{},no=d.noTumble(g.tumbleVerdict);
  const seen=(r.ids?.tests||[]).flatMap(t=>t?.results||[]).filter(x=>low(x?.name).trim()===low(r.name).trim()).map(x=>tidy(x.expect)).filter(Boolean);
  const[lo,hi=lo]=d.hard||[],hard=lo?`${lo===hi?lo:lo+' to '+hi} out of 10. ${hi<=2.5?'A fingernail scratches it.':hi<5.5?'A steel knife scratches it.':lo>=6.5?'It scratches glass.':lo>=5.5&&hi<=6.5?'About as hard as glass.':lo>=6?'It usually scratches glass.':'It varies, so treat it as soft.'}`:'';
  const fact=k=>f[k]?.t?[dot(tidy(f[k].t))+(f[k].u&&k!=='found'?' (Not certain for this one.)':'')]:[];
  const v=g.rotary?.verdict;
  const front=[{h:'How to spot it',i:spotFor(r.name)||seen.slice(0,2),must:3},{h:'Hardness',i:hard?[hard]:[],must:1},{h:'What it’s made of',i:fact('made'),must:1},{h:'What it was in life',i:fact('critter')},{h:'How it forms',i:fact('forms')},{h:'Where it’s usually found',i:fact('found')},{h:'How old it is',i:fact('age')}];
  const back=[{h:'Watch out',i:hazFor(r.name),must:9,red:true},{h:'Avoid',i:(g.avoid||[]).map(tidy),must:1},{h:'Tumbling',i:g.tumbleVerdict?[dot(tidy(g.tumbleVerdict)),...(!no&&g.tumbleWith?.length?['Good with: '+g.tumbleWith.slice(0,5).join(', ')+'.']:[]),...(!no&&g.dontTumbleWith?.length?['Keep away from: '+g.dontTumbleWith.slice(0,5).join(', ')+'.']:[])]:[],must:3},{h:'Rotary tool',i:v?[{Yes:'Good to go. Keep it wet.',No:'No. Leave it alone.'}[v]||'Careful. Read the steps on its page first.']:[],must:1},{h:'Cleaning',i:(g.cleaning||[]).map(tidy),must:1},{h:'Storing it',i:(g.care||[]).map(tidy),must:1}];
  return{front,back,guess:!!f.idu,missing:[!f.made&&'fact card',!r.guide&&'care guide'].filter(Boolean)};
}
function fit(secs,room){ // whole items only: a tip is never cut off in the middle
  secs=secs.filter(s=>s.i.length).map(s=>({...s,all:s.i.map(item),n:0}));let used=0;
  const take=(s)=>{const c=s.all[s.n].length+(s.n?0:1);if(used+c>room)return false;used+=c;s.n++;return true};
  for(let k=0;k<9;k++)for(const s of secs)if(k<(s.must||0)&&s.n===k&&s.n<s.all.length)take(s);
  for(const s of secs)while(s.n<s.all.length&&take(s));
  return secs.map(s=>({...s,cut:s.n<s.all.length}));
}
function paper(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=PAPER;x.fillRect(0,0,W,H);x.textBaseline='alphabetic';return[c,x];
}
function ruled(x,top){x.fillStyle=RED;x.fillRect(0,top,W,4);x.fillStyle=RULE;for(let y=top+L+12;y<H-30;y+=L)x.fillRect(0,y,W,2)}
function put(x,top,secs){
  let y=top+L;
  for(const s of secs)if(s.n){
    x.font=`800 32px ${FONT}`;x.fillStyle=s.red?RED:HEAD;x.fillText(s.h,M,y);
    if(s.cut){const w=x.measureText(s.h).width;x.font=`400 27px ${FONT}`;x.fillStyle='#6b6472';x.fillText('more on its page',M+w+16,y)}
    y+=L;x.font=BODY;x.fillStyle=INK;
    for(const ls of s.all.slice(0,s.n)){x.fillText('•',M,y);for(const l of ls){x.fillText(l,M+30,y);y+=L}}
  }
}
function draw(r,d,img){
  const w=words(r,d),P=img?230:0;
  const[f,x]=paper(),tw=W-2*M-(P?P+28:0);let size=62,name=[];
  for(;size>=36;size-=4){name=wrap(r.name||'Unnamed',`800 ${size}px ${FONT}`,tw);if(name.length<=(size>46?2:3))break}
  let y=M+size*.86;x.font=`800 ${size}px ${FONT}`;x.fillStyle=INK;name.forEach(l=>{x.fillText(l,M,y);y+=size*1.08});y-=size*1.08;
  if(d.say){x.fillStyle='#6b6472';for(const l of wrap(d.say,`500 31px ${FONT}`,tw).slice(0,2)){y+=42;x.font=`500 31px ${FONT}`;x.fillText(l,M,y)}}
  y+=44;x.font=`700 29px ${FONT}`;x.fillStyle=HEAD;x.fillText((r.type||'Rock')+(w.guess?' · best guess so far':''),M,y);
  if(P){x.save();x.beginPath();x.roundRect?x.roundRect(W-M-P,M,P,P,20):x.rect(W-M-P,M,P,P);x.clip();const iw=img.naturalWidth,ih=img.naturalHeight,s=Math.min(iw,ih);x.drawImage(img,(iw-s)/2,(ih-s)/2,s,s,W-M-P,M,P,P);x.restore()}
  const t1=Math.round(Math.max(y+24,P?M+P+22:0)),front=fit(w.front,Math.floor((H-30-t1-12)/L)),missed=!front.length;
  ruled(x,t1);put(x,t1,front);
  if(missed){x.font=BODY;x.fillStyle=INK;x.fillText('Nothing saved to put here yet.',M,t1+L)}
  const[b,z]=paper();let bs=44,bn;for(;bs>28;bs-=2){bn=wrap(r.name||'Unnamed',`800 ${bs}px ${FONT}`,W-2*M);if(bn.length===1)break}
  let v=M+bs*.8;z.font=`800 ${bs}px ${FONT}`;z.fillStyle=INK;bn.slice(0,2).forEach(l=>{z.fillText(l,M,v);v+=bs*1.1});v-=bs*1.1;
  z.font=`700 29px ${FONT}`;z.fillStyle=HEAD;v+=42;z.fillText('Looking after it',M,v);
  const t2=Math.round(v+22),back=fit(w.back,Math.floor((H-30-t2-12)/L));ruled(z,t2);put(z,t2,back);
  const text=(n,l)=>`${n}. `+l.filter(s=>s.n).map(s=>`${s.h}: ${s.i.slice(0,s.n).map(dot).join(' ')}`).join(' ');
  f.setAttribute('role','img');b.setAttribute('role','img');f.setAttribute('aria-label',text(`Front of the card for ${r.name}${w.guess?', best guess so far':''}`,front));b.setAttribute('aria-label',text('Back of the card',back));
  return{front:f,back:b,missing:w.missing,fitted:{front,back}};
}
async function photo(url){ // the card still works without it
  if(!url)return null;
  try{const q=await fetch(url);if(!q.ok)return null;const u=URL.createObjectURL(await q.blob()),i=new Image();try{i.src=u;await i.decode();return i}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}}catch{return null}
}
// both sides next to each other, 6 x 5 inches at 300 dots an inch, with a line to fold or cut on
function sheet(c){
  const o=document.createElement('canvas');o.width=W*2;o.height=H;const x=o.getContext('2d');x.drawImage(c.front,0,0);x.drawImage(c.back,W,0);
  x.strokeStyle='#8a8490';x.lineWidth=2;x.setLineDash([14,12]);x.beginPath();x.moveTo(W,0);x.lineTo(W,H);x.stroke();x.setLineDash([]);x.strokeRect(1,1,W*2-2,H-2);
  return new Promise((ok,no)=>o.toBlob(b=>b?ok(b):no(new Error('picture')),'image/png'));
}
let box=null,from=null,turn=0;
function close(){if(!box||box.classList.contains('hidden'))return;turn++;box.classList.add('hidden');if(from?.isConnected)from.focus()}
// r: the saved entry. d: {hard: [lowest, highest], say, photo, noTumble, downloads}. b: the button that opened it.
async function open(r,d,b){
  const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},btn=(t,c,f)=>{const e=el('button',c,t);e.type='button';e.addEventListener('click',f);return e};
  if(!box){
    document.head.append(el('style',null,`#ccOv .sheet{max-width:920px}.ccs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;margin:12px 0}.ccs canvas{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 0 0 1px var(--line),0 6px 18px rgba(0,0,0,.18)}#ccOv .acts{position:sticky;bottom:calc(-20px - env(safe-area-inset-bottom));margin:0 -16px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:var(--bg)}`));
    box=el('div','ov hidden');box.id='ccOv';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','ccTitle');document.body.append(box);
    box.addEventListener('click',e=>{if(e.target===box)close()});
    document.addEventListener('keydown',e=>{if(box.classList.contains('hidden'))return;e.stopPropagation(); // caught first, because the page underneath has its own keys
      if(e.key==='Escape'){e.preventDefault();close()}
      if(e.key==='Tab'){const f=[...box.querySelectorAll('button:not(:disabled)')],i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0]?.focus()}}},true);
  }
  const me=++turn;from=b;box.innerHTML='';const s=el('div','sheet'),t=el('h2',null,'Cheat card'),m=el('p','msg','Making the card…'),pics=el('div','ccs'),a=el('div','acts'),x=btn('Close',null,close);
  t.id='ccTitle';m.setAttribute('role','status');a.append(x);s.append(t,m,pics,a);box.append(s);box.classList.remove('hidden');x.focus();
  const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]);
  const[img]=await Promise.all([wait(photo(d.photo),6000),wait(Promise.all([400,500,700,800].map(w=>document.fonts.load(`${w} 33px Outfit`))).catch(()=>null),3000)]);
  if(me!==turn)return;
  let c;try{c=draw(r,d,img)}catch{m.textContent='Couldn’t make the card. Close this and try again.';return}
  pics.append(c.front,c.back);
  m.textContent=c.missing.length?`This one has no ${c.missing.join(' or ')} yet, so the card is short. Look it up on its page, then open the card again.`:'Front and back of a 3 by 5 index card. Saving puts both sides in one picture. Print it 6 inches wide, then fold it on the dashed line.';
  if(d.downloads){const g=btn('Save as a picture','pri',async()=>{
    g.disabled=true;m.textContent='Saving…';
    try{await d.downloads.save({filename:`${low(r.name).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'rock'}-cheat-card.png`,data:await sheet(c)});if(me===turn)m.textContent='Saved. Print it 6 inches wide, then fold it on the dashed line.'}
    catch(err){if(me===turn)m.textContent=err?.code==='declined'?'Not saved.':'Couldn’t save it. Try again, or take a screenshot of the card.'}
    g.disabled=false});a.append(g)}
}
return{open,close,draw,spotFor,hazFor};
})();
