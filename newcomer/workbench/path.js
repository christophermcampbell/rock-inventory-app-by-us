// The path: works out where each rock is (find, name, clean, shape, polish, show off) and one safe next step.
// Everything here comes from the rock's own data: its name, type, hardness, home tests, stage, tumbler record, care guide and the tools you own.
// It never sends a soft, metallic, crumbly or unknown stone to water, a grinder or a tumbler, and a fossil always skips shaping.
window.rockPath=(()=>{
let A=null; // helpers from index.html, handed over by init()
const STOPS=[['find','Find'],['name','Name'],['clean','Clean'],['shape','Shape'],['polish','Polish'],['show','Show off']];
const low=s=>window.hazard.plainName(s),hz=r=>window.hazard(r.name,r.type); // both from hazards.js and safety.js

// ---------- drawings: the same stone at each stop ----------
const LUMP='M8 31C4 20 11 14 19 11c10-5 19-1 22 8 4 10-1 18-9 20-9 3-21 2-24-8z',EGG='M7 25C7 15 15 10 25 10s17 6 17 15-8 14-18 14S7 34 7 25z';
const ring=(d,k,f)=>`<path d="${d}" fill="${f}" transform="translate(${24.5*(1-k)} ${25*(1-k)}) scale(${k})"/>`;
const bands=(d,c)=>c.map((f,i)=>ring(d,.86-i*.2,f)).join('');
const ART={
 find:`<path d="${LUMP}" fill="#8b7d6b"/><path d="M19 11c10-5 19-1 22 8l-12 3-14-3z" fill="#a49682"/><path d="M8 31c-1-3-1-6 0-9l9 3 6 14c-7 1-13-1-15-8z" fill="#6d6152"/><g fill="#57493a"><circle cx="30" cy="29" r="2.200"/><circle cx="35" cy="25" r="1.400"/><circle cx="22" cy="17" r="1.500"/><circle cx="14" cy="21" r="1.300"/></g>`,
 name:`<path d="${LUMP}" fill="#8b7d6b"/><path d="M19 11c10-5 19-1 22 8l-12 3-14-3z" fill="#a49682"/><path d="M8 31c-1-3-1-6 0-9l9 3 6 14c-7 1-13-1-15-8z" fill="#6d6152"/><path d="M28 22q-3 5-8 6" fill="none" stroke="#fff" stroke-width="1.600"/><g transform="rotate(-9 30 32)"><path d="M21 27h19v11H21l-3-5.500z" fill="#ffd84d"/><path d="M25 31h11M25 34.500h7" stroke="#4b3f08" stroke-width="1.700" stroke-linecap="round"/></g>`,
 clean:`<path d="${LUMP}" fill="#c8b8a3"/><path d="M19 11c10-5 19-1 22 8l-12 3-14-3z" fill="#e2d6c5"/><g transform="translate(5 5.500) scale(.8)">${bands(LUMP,['#d9654b','#f3a98b','#fbe6d6','#d9654b'])}</g><path d="M39 5v7M35.500 8.500h7M9 8v5M6.500 10.500h5" stroke="#4f9bd1" stroke-width="2" stroke-linecap="round"/>`,
 shape:`<path d="${EGG}" fill="#c9866f"/>${bands(EGG,['#dba08c','#eec7b6','#c9866f','#eec7b6'])}<path d="M6 43h37" stroke="#9fb0a7" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="1 4.500"/>`,
 polish:`<path d="${EGG}" fill="#c8452b"/>${bands(EGG,['#ea7452','#ffc4a6','#d9512f','#fff0e4'])}<path d="M13 20c2-4 6-6 11-6.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M40 4v7M36.500 7.500h7" stroke="#e9b500" stroke-width="2.200" stroke-linecap="round"/>`,
 show:`<g transform="translate(5.500 -3) scale(.76)"><path d="${EGG}" fill="#c8452b"/>${bands(EGG,['#ea7452','#ffc4a6','#d9512f','#fff0e4'])}<path d="M13 20c2-4 6-6 11-6.500" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g><path d="M14 27q10 6 20 0l2 7H12z" fill="#b98a52"/><rect x="5" y="34" width="38" height="6" rx="2" fill="#8d6536"/>`};
const stone=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ART[k]||ART.find}</svg>`;
const blank='<svg class="nopic" viewBox="0 0 48 48" aria-hidden="true"><path d="'+LUMP+'" fill="#9aa79f"/><path d="M19 11c10-5 19-1 22 8l-12 3-14-3z" fill="#b5c0b9"/><path d="M8 31c-1-3-1-6 0-9l9 3 6 14c-7 1-13-1-15-8z" fill="#82908a"/></svg>';

// ---------- what sort of rock is it, as far as tools and water are concerned ----------
const UNSURE=/not sure|unidentified|unknown|mystery|\bpossibl[ey]\b|\?/;
// anything hazards.js has a warning for is sorted by that warning. These lists are for the names it leaves out
const GRAVE=new Set(['mercury','arsenic','antimony','lead','galena','uranium','chalcanthite','asbestos','soapstone','sulfur']); // nobody shapes, scratches or tumbles these
const BYID={artifact:'artifact',fossil:'fossil',pyrite:'metal',metallic:'metal',amber:'soft',dissolves:'soft',opal:'soft',porous:'soft',copper:'soft',soft:'soft'};
const METAL=/meteorite|goethite|limonite|graphite|molybdenite|bismuth|chromite|ilmenite|cassiterite|lodestone|\bores?\b|native (gold|silver|copper)|\b(gold|silver) (in|on|with)\b/,METAL2=/\bgold\b|\bsilver\b|\bcopper\b/;
const KEEPDRY=/pearl|\bjet\b|catlinite|pipestone|seraphinite|shungite|\btufa\b|marlstone/;
const CRUMBLY=/\bmica|muscovite|biotite|lepidolite|schist|fuchsite|matrix|shale|\bslate|phyllite|pumice|scoria|crumbl|sandstone|siltstone|mudstone|claystone|\bclay\b|\bcoal\b|conglomerate|breccia|dendrit|concretion|\bbrick\b|concrete|silicon carbide|carborundum/,POINTS=/cluster|geode|druz|druse|\bpoints?\b|herkimer|double.?terminated/;
const SEA=/\bfern\b|sponge|fossil/,GLASSY=/quartz|agate|jasper|chalcedony|tiger|aventurine|obsidian/;
const TESTHARD=[[/^fingernail/i,2.5],[/^penny/i,3],[/^knife scratches/i,4.5],[/^close call/i,5.5],[/^knife can/i,7]];
const testHard=r=>{const t=r.testResults?.hardness;return t?TESTHARD.find(x=>x[0].test(t))?.[1]||0:0};
// when the care guide, the name and a scratch test disagree, the softest answer wins, because that's the safe mistake
function hardness(r){const n=A.nameHard(r),l=[A.hardOf(r),n,testHard(r)].filter(Boolean);return l.length?Math.min(...l):0}
function kind(r){
  const n=low(r.name),z=hz(r),t=r.testResults||{},wood=/petrified|fossil wood/.test(n),h=hardness(r);
  if(z&&GRAVE.has(z.id))return'danger';
  if(z?.id==='soft'&&r.type==='Fossil')return'fossil';
  if(z&&BYID[z.id])return BYID[z.id];
  if(wood)return h>=6?'hard':'fossil';
  if(r.type==='Fossil'||(SEA.test(n)&&!GLASSY.test(n)))return'fossil';
  if(z?.id!=='hematite'&&(METAL.test(n)||(METAL2.test(n)&&!GLASSY.test(n))||/^metallic/i.test(t.luster||'')||/^strong/i.test(t.magnet||'')))return'metal';
  if(!n||UNSURE.test(n)||r.later)return'unknown';
  if(KEEPDRY.test(n)||(h&&h<=4.5))return'soft';
  if(CRUMBLY.test(n))return'crumbly';
  if(POINTS.test(n))return'points';
  if(!h)return'untested';
  if(!known(r)&&r.path?.nameOk!==n)return'stranger';
  return h<6?'mid':'hard';
}
// does the app know this name, or is a scratch test all it has to go on?
const known=r=>!!(hz(r)||A.nameHard(r)||r.guide?.tumbleVerdict||A.idHard?.(r));
const STRANGE='The app doesn’t know this name. Check the spelling before you wash or tumble it.';
// only a stone known to be hard and solid gets a wash. Points count once their hardness is known
const wetOk=r=>{const k=kind(r),z=hz(r);if(z?.wet)return false;return k==='hard'||k==='mid'||(k==='points'&&hardness(r)>=6)};
const parts=t=>String(t||'').match(/[^.]+\.?/g)?.map(x=>x.trim()).filter(Boolean)||[]; // one step for each sentence
// how to clean it, and what to call that. A hazard's own cleaning advice replaces everything else
function cleaning(r){
  const k=kind(r),z=hz(r),g=r.guide?.cleaning,P=A.PLANS;
  if(z?.clean&&!(/^Wash/.test(z.clean)&&['unknown','untested','stranger'].includes(k))){const c=z.clean;return{h:/^Leave (it )?(as|dry)|^Leave it/.test(c)?'Leave this one alone':/^Wash/.test(c)?'Give it a wash':/^Wipe/.test(c)?'Wipe it down':/^Dust/.test(c)?'Dust it off':/^Use a soft brush\. A quick rinse/.test(c)?'Brush it, then a quick rinse':'Clean it with a dry brush',s:parts(c),leave:/^Leave/.test(c)}}
  if(wetOk(r))return{h:'Give it a wash',s:g?.length?g:P.cluster.w[0].s};
  if(k==='metal')return{h:'Clean it with a dry brush',s:['Brush it lightly with a soft, dry brush.','Use an air blower for the cracks.','Skip water, vinegar and polish.']};
  if(k==='fossil')return{h:'Clean it with a dry brush',s:['Start with a soft, dry brush.','If it’s solid and still dirty, use a barely damp one and let it dry fully.']};
  if(k==='soft')return{h:'Clean it with a dry brush',s:['Use a soft brush first, dry.','A quick wipe with a damp cloth is fine if it’s solid.','Don’t soak it.']};
  return{h:'Clean it with a dry brush',s:['Use a soft, dry brush.','Tease dirt out with a bamboo skewer, not metal.','Stop if anything moves or comes loose.']};
}
const about=r=>{const h=hardness(r);return h?`It’s about ${Math.round(h*10)/10} out of 10 for hardness. `:''};
const WHY={ // why a stop is skipped, said once and plainly
 fossil:['Grinding takes off the detail that makes it a fossil, and there’s no putting it back.','No tumbler and no polish for this one. The surface is the fossil, and it would wear away.'],
 artifact:['The worked edges are what make it worth keeping, and they’re how experts tell what it is.','No tumbler and no polish. They would grind away the worked edges.'],
 metal:['Water and grit can make a metallic stone rust, tarnish or crumble.','No tumbler and no wet polish. Water, vinegar and polish can dull it or start it crumbling.'],
 soft:['This one is too soft for a grinder, so it chips and wears away fast.','No tumbler for this one. The grit would grind it down.'],
 crumbly:['This one can flake or come apart.','No tumbler for this one. Loose bits break off and scratch everything else in the barrel.'],
 points:['The natural points are the best part, and grinding would take them off.','No tumbler for this one. The points can snap off, and the broken bits scratch the other stones.']};
function refuse(r,k){ // why this rock must not be shaped or polished, or ''
  const K=kind(r),z=hz(r),w=WHY[K];
  if(k==='shape'&&z?.shape==='no')return z.shapeSay;if(k==='polish'&&z?.tumble==='no')return z.tumbleSay;
  if(w)return w[k==='polish'?1:0];
  const g=r.guide||{};
  if(g.rotary?.verdict==='No'&&A.noTum(g.tumbleVerdict))return'Its care guide says no to grinding and no to tumbling.';
  return'';
}
const tumbleNo=r=>{const k=kind(r);if(k==='unknown')return'It doesn’t have a name yet, so the app can’t say it’s safe. Find out what it is first.';if(k==='untested'||k==='stranger')return STRANGE;return refuse(r,'polish')||(A.noTum(r.guide?.tumbleVerdict)?'Its care guide says not to tumble this one.':'')};
const canTumble=r=>['hard','mid'].includes(kind(r))&&!tumbleNo(r)&&!A.soloFlags(r).some(f=>f.lv===2);

// ---------- where it is ----------
function of(r){
  const p=r.path||{},st=r.stage||'Raw',on=!!r.tumble?.on&&!!r.tumble.steps?.length,step=on?A.stepOf(r.tumble).s:-1,loose=st==='In tumbler'&&!on,k=kind(r),past=(r.tumbled||[]).length>0;
  const c=cleaning(r),named=low(r.name)&&!UNSURE.test(low(r.name))&&!r.later,S={find:'done',name:named?'done':'now',clean:'later',shape:'later',polish:'later',show:'later'};
  const stop=(on||loose)&&!!refuse(r,'polish'); // it's in the barrel and shouldn't be
  if(p.clean==='skip'||c.leave)S.clean='skip';else if(p.clean||past||st==='Sanded / shaped'||st==='Polished')S.clean='done'; // being in the barrel doesn't tick it
  if(st==='Sanded / shaped'||st==='Polished'||past||(p.shape&&p.shape!=='skip')||(on&&step>=2))S.shape='done';else if(refuse(r,'shape')||p.shape==='skip')S.shape='skip';
  if(st==='Polished'||(p.polish&&p.polish!=='skip'))S.polish='done';else if(refuse(r,'polish')||p.polish==='skip')S.polish='skip';
  if(p.show)S.show='done';
  if(stop)S.shape='now';
  const next=stop?'shape':S.name==='now'?'name':on||loose?(step>=2?'polish':'shape'):STOPS.map(s=>s[0]).find(s=>S[s]==='later'||S[s]==='now')||'';
  if(next)S[next]='now';
  return{S,next,kind:k,on,loose,step,stop,hard:hardness(r),z:hz(r),c};
}
const rot=r=>window.toolbox?.owned('p4300')||window.toolbox?.owned('p8150')||window.toolbox?.owned('flex'),has=k=>!!window.toolbox?.owns(k);
const small=r=>A.sizeOf(r)<=1.5; // the tumbler tracker's own limit for a 3 lb barrel
function bestWay(r){ // which way to shape it, going by what you own
  if(hz(r)?.id==='veryhard')return'rotary'; // sandpaper and home grit barely mark it
  if(canTumble(r)&&has('tumbler')&&small(r))return'tumble';
  if(rot(r)&&has('burrs')&&r.guide?.rotary?.verdict!=='No')return'rotary';
  return'hand';
}
function line(r){ // a few words for lists
  const o=of(r);
  if(o.stop)return'Take it out of the tumbler';
  if(!o.next)return'All done';
  if(o.next==='name')return r.later&&low(r.name)&&!UNSURE.test(low(r.name))?`Check the name: is it ${r.name}?`:'Find out what it is';
  if(o.next==='clean')return o.c.h;
  if(o.on)return A.isDue(r.tumble)?'Check it in the tumbler':`Tumbling: ${A.TSTEPS[o.step][0].toLowerCase()}`;
  if(o.loose)return'Start tracking it in the tumbler';
  if(o.next==='shape'||o.next==='polish'){if(o.kind==='untested')return window.hazard.suggest(r.name)?'Check the spelling':'Test how hard it is';if(o.kind==='stranger')return'Check the name first'}
  if(o.next==='shape')return o.z?.id==='veryhard'?'Leave it natural, or go slowly':bestWay(r)==='tumble'?'Start it in the tumbler':'Smooth its edges';
  if(o.next==='polish')return'Bring out the shine';
  return o.kind==='danger'?'Store it safely':'Show it off';
}

// ---------- what to do at each stop ----------
const TEACH={
 find:'Write down where it came from while you still remember. A rock with a place is worth more to you, and to anyone who studies them, than one without.',
 name:'A name tells you how hard a rock is. Hardness decides the rest: whether it can get wet, be ground down or go in a tumbler.',
 clean:'Dirt hides cracks. You want to find those before you shape or tumble it.',
 shape:'Shaping takes stone off, a little at a time. Grit is the sandy stuff that does the cutting. A small number means big, rough grains, so you start low and work up. Each step takes out the scratches from the last one.',
 polish:'A polish is just scratches too small to see. If you can still spot one, go back a step. Polishing longer won’t fix it.',
 show:'Turn it slowly under a lamp until it catches the light. That’s its best side.'};
const GENTLE='Go slowly. A little dirt is better than a broken piece.';
const DUST='Wear goggles and a fitted N95 or P100 mask, and keep the stone wet. Dry dust from quartz, agate and jasper can scar your lungs.',POWER='Keep water off the tool itself, and plug it into a GFCI outlet. That’s the kind with a test and a reset button, and it cuts the power if water gets in.';
const dust=z=>/P100/.test(z?.shapeSay||'')?'Wear goggles, and keep the stone wet the whole time. An N95 is not enough for this dust.':DUST;
function detail(r,k){
  const o=of(r),s=o.S[k],d={k,s,teach:TEACH[k],ways:[],warn:[],tools:[],gear:[],why:''},P=A.PLANS,K=o.kind,g=r.guide||{};
  if(k==='find'){d.h=r.where?`Found: ${r.where}`:'Where did you find it?';if(r.where)d.teach=r.date?`On ${A.niceDate(r.date)}. A rock with a place and a date is worth more to you, and to anyone who studies them, than one without.`:TEACH.find;return d}
  if(k==='name'){
    const guess=r.later&&low(r.name)&&!UNSURE.test(low(r.name));d.h=s==='done'?r.name:guess?`Is it ${r.name}?`:'Find out what it is';d.guess=guess;
    if(s!=='done')d.warn.push('Until it has a name, keep it dry and away from tools. Soft and metallic stones look like any other rock.');
    const t=testHard(r),n=A.nameHard(r);if(t&&n&&Math.abs(t-n)>=2)d.warn.push(`Your scratch test doesn’t match. ${r.name} is usually about ${n} on the hardness scale. Check the name, or try the test again.`);
    return d}
  if(k==='clean'){
    d.h=s==='done'?'Clean':o.c.h;d.teach=refuse(r,'shape')?(o.c.leave?'':GENTLE):TEACH.clean;
    if(o.c.leave&&s==='skip'){d.why=o.z.clean;d.teach='';return d}
    d.ways.push({n:'How to clean it',s:o.c.s});d.tools=o.z?.clean&&/cloth|soapy|dish soap/.test(o.z.clean)&&!/brush/.test(o.z.clean)?[]:K==='fossil'?['brush','loupe']:K==='metal'?['brush','blower']:wetOk(r)||K==='crumbly'?['brush','sticks']:['brush'];
    if(o.z&&!o.z.danger&&(o.z.wet||o.z.id==='artifact'))d.warn.push(o.z.say);
    if(K==='mid'&&wetOk(r))d.warn.push('Not sure it’s solid? Start with a dry brush, and test water on a hidden spot.');
    const w=!o.z?.clean&&!wetOk(r)&&{metal:'Keep it dry. Water can rust or tarnish some metallic stones.',crumbly:'No water. It can work into the layers and push them apart.',points:'Keep it dry until you know how hard it is.',unknown:'Dry brush only until it has a name.',untested:STRANGE,stranger:STRANGE}[K];if(w)d.warn.push(w);
    return d}
  if(k==='shape'||k==='polish'){
    const no=refuse(r,k);
    if(o.stop){d.h='Take it out of the tumbler';d.why=refuse(r,'polish');d.warn.push(K==='danger'?'Stop the barrel and leave the lid on. Don’t rinse it in a sink. Keep it outside, away from children, and ask your local hazardous waste office what to do with it.':'Stop the barrel and rinse the grit off gently. Then dry it well.');d.act='out';return d}
    if(s==='skip'){d.h=k==='shape'?'Skip shaping':'Skip polishing';d.why=no||'You chose to keep this one natural.';d.mine=!no;d.teach='';if(K==='soft'&&k==='shape'&&o.z?.shape!=='no'&&known(r))d.note='The care guide below has a slow by-hand way for a solid piece, with what to wear, if you ever want to try.';return d}
    if(K==='unknown'){d.h=k==='shape'?'Shape it, once it has a name':'Polish it, once it has a name';d.why='The app won’t send an unknown rock to water or a tool. Name it first.';d.act='';return d}
    if(K==='untested'){d.guess=window.hazard.suggest(r.name);d.h=d.guess?`Did you mean ${d.guess}?`:'Test how hard it is first';d.why=STRANGE;d.teach=d.guess?'If the spelling is right, a scratch test takes two minutes and tells you how hard it is.':'If it’s right, a scratch test takes two minutes. How hard it is decides what it can take.';d.act='test';return d}
    if(K==='stranger'){d.guess=window.hazard.suggest(r.name);d.h=d.guess?`Did you mean ${d.guess}?`:'Check the name first';d.why='It’s hard enough, but the app doesn’t know this name. Check the spelling before you wash or tumble it.';d.teach='Some soft, metallic and poisonous stones have names that are easy to get a letter wrong in.';d.act='name';return d}
    if(o.on){d.h=`In the tumbler: ${A.TSTEPS[o.step][0].toLowerCase()}`;d.why=(o.next===k?`${A.TSTEPS[o.step][2]} ${A.whenLine(r.tumble)}`:'This comes later in the tumbler.');d.act='tracker';if(o.z?.tumble==='care')d.warn.push(o.z.tumbleSay);return d}
    if(o.loose){d.h='Start tracking it';d.why='It’s marked as in the tumbler, but the app isn’t counting the days yet.';d.act='tumble';return d}
    if(s==='done'){d.h=k==='shape'?'Shaped':'Polished';return d}
    const z=o.z,way=bestWay(r),hand=k==='shape'?{n:'By hand with wet sandpaper',s:P.hard.w[0].s.slice(0,3)}:{n:'By hand, on leather',s:P.hard.w[0].s.slice(3,4)};
    const spin=k==='shape'?{n:'With a rotary tool and diamond bits',s:g.rotary?.steps?.length&&g.rotary.verdict!=='No'?g.rotary.steps:['Use diamond bits, about 80 to 150 grit, to shape. A diamond cutting disc trims.','Smooth with finer diamond bits, about 400 grit.','Keep the stone wet, with a light touch and low to medium speed. Pressing hard burns out diamond bits.']}:{n:'With a rotary tool',s:['Go over it with rubber polishing bits, coarse to fine.','Finish with a felt wheel and cerium oxide, at low speed with light pressure.','Keep the stone damp.']};
    const roll={n:'In a rock tumbler',s:k==='shape'?[z?.id==='veryhard'?'Expect months, not weeks. Home tumbler grit is hardly harder than the stone.':'It does the work while you do something else. The four steps take about a week each for hard stone.','Only mix stones that are about the same hardness.','Fill the barrel about two-thirds to three-quarters full.','Never pour the used grit down a drain. It sets like cement.']:['Run it in pre-polish, then polish.','Rinse everything well between grits. Leftover grit scratches the next step.']};
    const all={tumble:roll,rotary:spin,hand},ok=['tumble','rotary','hand'].filter(x=>x!=='hand'||z?.id!=='veryhard').filter(x=>x!=='tumble'||canTumble(r)).filter(x=>x!=='rotary'||g.rotary?.verdict!=='No');
    d.way=ok.includes(way)?way:ok[ok.length-1];d.h=k==='shape'?(d.way==='tumble'?'Start it in the tumbler':'Smooth its edges'):'Bring out the shine';
    d.ways.push(all[d.way]);d.other=ok.filter(x=>x!==d.way).map(x=>all[x]);
    d.tools={tumble:['tumbler','grit'],rotary:k==='shape'?['rotary','burrs']:['rotary','rubber','felt','cerium'],hand:k==='shape'?['paper']:['leather','cerium']}[d.way];
    if(z?.id==='veryhard'&&k==='shape')d.h='Think twice before shaping it';
    if(z?.shape==='care'&&(k==='shape'||d.way!=='tumble'))d.warn.push(z.shapeSay);if(z?.tumble==='care'&&canTumble(r)&&(d.way==='tumble'||z.id!=='veryhard'&&k==='shape'))d.warn.push((d.way==='tumble'?'':'In a tumbler: ')+z.tumbleSay);
    if(d.way!=='tumble'){d.gear=['goggles','mask'];d.warn.push(dust(z)+(d.way==='rotary'?' '+POWER:''))}
    else if(o.hard<6)d.warn.push('It’s softer than quartz, so a full week of coarse grit can grind it away. Many people start stones like this at medium.');
    if(K==='mid'&&d.way!=='tumble')d.warn.push('Go easy. It’s softer than quartz, so it wears faster than you’d expect.');
    if(rot(r)&&!has('burrs')&&k==='shape')d.note='You have a rotary tool, but no diamond bits on your list. Most of the bits that come with one are for wood and metal, not stone.';
    if(!small(r)&&canTumble(r)&&has('tumbler'))d.note=`It’s about ${A.sizeOf(r)} inches, which is big for a home tumbler, so it’s one to do by hand.`;
    if(/petrified|fossil wood/.test(low(r.name)))d.note='It’s a fossil, but the wood has turned to hard quartz, so this one can take it. Skip it if it’s crumbly.';
    if(!known(r))d.warn.unshift(STRANGE);
    return d}
  // show off
  if(K==='danger'){d.h='Store it safely';d.teach='';d.ways=[{n:'Where to keep it',s:window.rockCare.of(r).keep}];return d}
  d.h=(r.photos||[]).length?'Show it off':'Take its picture';d.ways=[{n:'A good photo',s:['Daylight in the shade, with no flash.','Plain white or gray paper underneath.','Get close enough that the rock fills the picture.']}];const keep=window.rockCare.of(r).keep;if(keep.length)d.ways.push({n:'Where to keep it',s:keep.slice(0,3)});
  return d;
}

// ---------- drawing it ----------
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const SAY={done:'done',now:'do this next',later:'later',skip:'skip this one'};
function track(r,pick,sel){ // the six stones in a row. Without pick it's a picture only
  const o=of(r),l=el(pick?'div':'span','ptrack'+(pick?'':' tiny'));if(pick){l.setAttribute('role','group');l.setAttribute('aria-label','Path for '+A.callIt(r))}else l.setAttribute('aria-hidden','true');
  STOPS.forEach(([k,t])=>{const s=o.S[k],b=pick?btn('','pstop',()=>pick(k)):el('span','pstop');b.classList.add('p-'+s);b.dataset.k=k;
    if(pick){b.innerHTML=`<i>${stone(k)}</i>`;b.append(el('span',null,t));b.setAttribute('aria-pressed',sel===k);b.setAttribute('aria-label',`${t}: ${SAY[s]}`)}l.append(b)});return l;
}
function ruler(r){ // 1 to 10, with zones: dry brush only, go easy, hard enough for a tumbler
  const h=hardness(r),d=el('div','hrule');if(!h||kind(r)==='danger')return null;const z=h<=4.5?'Soft':h<6?'In between':'Hard';
  d.append(el('b',null,`Hardness: about ${Math.round(h*10)/10} of 10. ${z}.`));const s=el('div','hbar');s.setAttribute('aria-hidden','true');for(let i=1;i<=10;i++)s.append(el('i',i<=4?'z1':i<6?'z2':'z3',String(i)));
  const m=el('u');m.style.left=`${(h-.5)*10}%`;s.append(m);d.append(s);
  d.append(el('p',null,{Soft:'A steel nail scratches it, so keep it away from harder stones.','In between':'About as hard as window glass. Go easy with it.',Hard:refuse(r,'polish')?'It scratches glass, but hardness isn’t everything. This one still stays out of the tumbler.':'It scratches glass. Hard enough to hold a polish, if it’s solid.'}[z]));return d;
}
const OCT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2.500h8L21.500 8v8L16 21.500H8L2.500 16V8z"/><path d="M12 7v6M12 16.500v.1"/></svg>';
function stopbox(t,big,head){const x=el('div','stopbox'+(big?' loud':''));x.innerHTML=OCT;const p=el('p');if(head)p.append(el('b',null,head));p.append(t);x.append(p);return x}
function warnings(r){ // what could hurt a person comes first, then whatever the name helper said about this rock
  const z=hz(r),o=[];if(z?.danger){const x=stopbox(z.say,true,kind(r)==='danger'?'Handle with care':'Know this first');x.setAttribute('role','note');o.push(x)}
  if(r.care?.t&&low(r.care.for)===low(r.name)&&!z?.danger){const p=el('p','pnote2');p.append(el('b',null,'Good to know: '),r.care.t);o.push(p)}return o}
let sel='',selFor='';
function mount(box,r){
  if(selFor!==r.id){selFor=r.id;sel=''}const o=of(r),k=sel||o.next||'show',d=detail(r,k),go=x=>{sel=x;mount(box,cur(r));box.querySelector(`.pstop[data-k="${x}"]`)?.focus({preventScroll:true})};
  box.innerHTML='';box.className='pathbox viewonly';warnings(r).forEach(x=>box.append(x));box.append(track(r,go,k));
  const c=el('div','stepcard s-'+d.s);c.setAttribute('role','region');c.setAttribute('aria-label',d.h);
  c.append(el('span','tape'+(d.s==='now'?'':' dull'),d.s==='now'?(o.stop?'Stop':'Next step'):d.s==='done'?'Done':d.s==='skip'?'Skip this one':'Later'),el('h3',null,!o.next&&k==='show'&&d.s==='done'?'All done. Nice one.':d.h));
  if(d.why)c.append(el('p','pwhy',d.why));if(d.teach)c.append(el('p',null,d.teach));
  const doing=d.s==='now'||d.s==='later';
  if(doing||k==='show'){d.warn.forEach(w=>{c.append(stopbox(w))});
    d.ways.forEach((w,i)=>{c.append(el('h4',null,w.n));const l=el('ol');w.s.forEach(x=>l.append(el('li',null,x)));c.append(l)})}
  if(d.note)c.append(el('p','pnote',d.note));
  const need=[...new Set([...d.gear,...d.tools])];
  if(doing&&need.length){const w=el('div','kit');w.append(el('h4',null,'What you’ll need'));const ID={goggles:'goggles',mask:'mask',brush:'brush',loupe:'loupe',picks:'picks',tumbler:'tumbler',grit:'grit',rotary:'p4300',burrs:'dsm',paper:'paper',cerium:'cerium',rubber:'rub',felt:'flt'};
    need.forEach(t=>{const own=has(t),x=el('div','gitem'+(own?' own':''));const nm=t==='sticks'?'Bamboo skewer':A.TOOLS[t]?.[0]||t;x.innerHTML=window.bitArt(t);x.append(el('span',null,nm));if(own)x.append(el('em',null,'You have it'));else if(ID[t]){const b=btn('I have one','',()=>window.toolbox.set(ID[t],true));b.setAttribute('aria-label',`I have one: ${nm}`);x.append(b)}w.append(x)});c.append(w)}
  if(d.other?.length&&doing){const x=el('details');x.append(el('summary',null,d.other.length>1?'Other ways to do it':'Another way to do it'));d.other.forEach(w=>{x.append(el('h4',null,w.n));const l=el('ol');w.s.forEach(y=>l.append(el('li',null,y)));x.append(l)});c.append(x)}
  const a=el('div','acts'),m=(t,p,f)=>{const b=btn(t,p?'pri':'',async()=>{b.disabled=true;try{await f()}catch{A.toast('That didn’t save. Try again.',4000)}if(b.isConnected)b.disabled=false});a.append(b)},mark=(k,v,more,say)=>async()=>{sel='';await A.mark(cur(r),k,v,more,say)};
  const today=A.today();
  if(k==='find'){m(r.where?'Change it':'Add the place',!r.where,()=>A.edit(r,'fWhere'))}
  else if(k==='name'){
    if(d.s==='done')m('Change the name',false,()=>A.edit(r,'fName'));
    else{if(d.guess)m(`Yes, it’s ${r.name}`,true,()=>A.confirmName(cur(r)));
      if(A.ai&&(r.photos||[]).length&&!d.guess)m('Name it from the photo',true,()=>A.identify(r));
      const tw=d.guess&&A.twin(r);if(tw)m(`Same as my ${tw.name}`,false,()=>A.joinTwin());
      m('Answer a few questions',!d.guess&&!(A.ai&&(r.photos||[]).length),()=>window.bench.detective(x=>A.rename(cur(r),x)));
      m('Do the home tests',false,()=>A.tests(r));m('I’ll type the name',false,()=>A.edit(r,'fName'))}}
  else if(k==='clean'&&doing){m('It’s clean',true,mark('clean',today,{},`Cleaned ${r.name}`));m('Skip it',false,mark('clean','skip',{},`Skipped cleaning ${r.name}`))}
  else if(k==='clean'&&(r.path?.clean))m('Not clean yet',false,mark('clean',null,{},`Put ${r.name} back to cleaning`));
  else if(k==='shape'||k==='polish'){
    if(d.act==='out')m('Take it out',true,()=>A.takeOut(cur(r)));else if(d.act==='test'||d.act==='name'){if(d.guess)m(`Yes, it’s ${d.guess}`,true,()=>A.rename(cur(r),{name:d.guess}));if(d.act==='test')m('Start the scratch test',!d.guess,()=>A.tests(r,3));else m('The name is right',!d.guess,mark('nameOk',low(r.name),{},`Kept the name ${r.name}`));m('Change the name',false,()=>A.edit(r,'fName'))}else if(d.act==='tracker')m('Open the tumbler tracker',true,()=>A.showTumbler(r.id));else if(d.act==='tumble')m('Start tracking',true,()=>A.startTumble(cur(r)));
    else if(d.s==='skip'&&d.mine)m('Change my mind',false,mark(k,null,{},`Put ${k==='shape'?'shaping':'polishing'} back for ${r.name}`));
    else if(doing&&o.kind!=='unknown'){const vh=o.z?.id==='veryhard'&&k==='shape';if(vh)m('Keep it natural',true,async()=>{sel='';await A.mark(cur(r),['shape','polish'],'skip',{},`Kept ${r.name} natural`)});
      if(d.way==='tumble'&&!vh)m(k==='shape'?'Set up the tumbler':'Put it in the tumbler',true,()=>A.startTumble(cur(r),k==='polish'?2:0));
      m(k==='shape'?'I’ve shaped it':'It’s polished',d.way!=='tumble'&&!vh,mark(k,today,{stage:k==='shape'?'Sanded / shaped':'Polished'},`${k==='shape'?'Shaped':'Polished'} ${r.name}`));
      if(!vh)m(k==='shape'?'Keep it natural':'Leave it as it is',false,async()=>{sel='';await A.mark(cur(r),k==='shape'?['shape','polish']:'polish','skip',{},`Kept ${r.name} natural`)});
      if(d.way==='rotary'||d.other?.some(w=>/rotary/.test(w.n)))m('How to use the bits',false,()=>{A.close();A.go('bits')})}}
  else if(k==='show'){
    if(o.kind==='danger'){if(d.s!=='done')m('It’s put away safely',true,mark('show',today,{},`Put ${r.name} away safely`));m((r.photos||[]).length?'Open the gallery':'Add a photo',false,()=>{if((r.photos||[]).length){A.close();A.openShow()}else A.edit(r,'photos')})}
    else if(!(r.photos||[]).length)m('Add a photo',true,()=>A.edit(r,'photos'));else m('Open the gallery',d.s==='done',()=>{A.close();A.openShow()});
    if(o.kind==='danger'){if(d.s==='done')m('Not put away yet',false,mark('show',null,{},`${r.name} isn’t put away yet`))}else if(d.s==='done')m('It’s not on show',false,mark('show',null,{},`Took ${r.name} off show`));else m('It’s on the shelf',!!(r.photos||[]).length,mark('show',today,{},`${r.name} is on show`))}
  if(a.children.length)c.append(a);if(doing||d.s==='done'&&k!=='show')c.append(el('p','msg',k==='clean'||k==='shape'||k==='polish'?'More in the care guide, further down this page.':''));if(c.lastChild.textContent==='')c.lastChild.remove();
  box.append(c);const h=ruler(r);if(h)box.append(h);
}
const cur=r=>A.rocks.find(x=>x.id===r.id)||r;
return{warnings,stopbox,cleaning,known,STRANGE,hz,GRAVE,init(a){A=a},ready:()=>!!A,STOPS,TEACH,stone,blank,of,line,detail,track,mount,ruler,kind,wetOk,hardness,testHard,tumbleNo,refuse,canTumble,reset(){sel=''}};
})();
