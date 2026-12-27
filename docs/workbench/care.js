// The care guide's first page on every rock: clean it, keep it, never, in a tumbler? Four short answers, with or without Claude.
// They come from the same place as the path (path.js, hazards.js, safety.js), so the two can't disagree. Claude's own guide goes under them,
// minus anything the app's safety answers say no to. The more careful answer always wins.
window.rockCare=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const POISON=['In a closed box with a label that says what it is.','Up high, out of reach of children and pets.','Away from sun and heat.'];
const KEEP={mercury:POISON,arsenic:POISON,antimony:POISON,lead:POISON,galena:POISON,
 uranium:['In a closed, labeled box, in a room with fresh air.','Not in a bedroom, and never in a pocket.','Out of reach of children and pets.'],
 chalcanthite:['In a sealed, labeled jar or box, away from damp.','Out of reach of children and pets.'],
 asbestos:['A solid piece can sit on a shelf where nobody handles it much.','If it has loose threads or fuzz, keep it in a sealed bag with a label.','Out of reach of children and pets.'],
 soapstone:['On a shelf is fine. It scratches easily, so give it its own spot.'],
 sulfur:['Somewhere cool, away from sun, heat and flames.','In a closed box, away from silver and other metal. It tarnishes them.'],
 pyrite:['In a dry, closed box with a pack of silica gel, the little bags that come with new shoes.','Check it now and then for white powder or a sour smell. That means it’s starting to break down.'],
 metallic:['Somewhere dry, in a closed box if you can.'],
 artifact:['Leave it as you found it.','Write down exactly where it was found. That’s most of its story.'],
 amber:['Out of the sun and away from heat.','On its own in a soft pouch. Harder stones scratch it.'],
 opal:['Away from heat, sun and very dry air.','On its own, so harder stones don’t scratch it.'],
 dissolves:['In a dry room, not a bathroom or a damp basement.','In a closed box with a pack of silica gel, if you have one.'],
 fossil:['On something soft, away from heaters and strong sun.','Keep a note with it saying where it was found.']};
const FADE=/amethyst|rose quartz|smoky|fluorite|celestite|celestine|kunzite|topaz|citrine|morganite|aquamarine/;
const NEVER={pyrite:'Get it wet, or use vinegar or cleaners on it.',metallic:'Soak it, or use vinegar or cleaners on it.',artifact:'Sand, polish, scratch or oil it.',amber:'Use alcohol, acetone, perfume or glue near it.',
 opal:'Soak it, heat it or let it dry out in the sun.',dissolves:'Get it wet.',fossil:'Scrape the fossil itself, or use vinegar or cleaners on it.',copper:'Sand it dry, soak it, or use vinegar on it.',fibrous:'Cut or sand it dry.',gas:'Hit it without goggles.',
 porous:'Soak it, oil it or use cleaners on it.',soft:'Use vinegar or cleaners, or keep it loose with harder stones.',hematite:'Leave it wet, or tumble it with other stones.',veryhard:'Grind down a good crystal.',splits:'Drop it, knock it, or go from hot water to cold.',gem:'Grind down a good crystal, or go from hot water to cold.',dyed:'Soak it or use rubbing alcohol.'};
const TOOLSHAPE=new Set('rotary,burrs,cutoff,discs,rubber,felt,cerium,alumina,paper,leather,vise,gfci,tumbler,grit'.split(','));

function of(r){ // every answer the guide needs, worked out once
  const P=window.rockPath,k=P.kind(r),z=P.hz(r),c=P.cleaning(r),n=window.hazard.plainName(r.name),bad=k==='danger',o={kind:k,z,clean:c.s,cleanHead:c.h,never:[],keep:[],bad};
  const unsure=k==='unknown'||k==='untested'||k==='stranger';
  o.keep=[...(KEEP[z?.id]||(k==='fossil'?KEEP.fossil:k==='metal'?KEEP.metallic:k==='soft'?['On its own, in a box or a soft pouch. Harder stones scratch it.']:k==='crumbly'?['In a box with something soft under it, where it won’t get bumped.']:k==='points'?['Where nothing can knock the points. A blob of museum putty holds it still.']:unsure?['On its own until you know what it is, somewhere dry.']:['Anywhere dry. It’s tough, but it will scratch softer stones, so keep those apart.']))];
  if(FADE.test(n)&&!bad)o.keep.push('Out of strong sun, which can fade the color.');
  if(!bad){if(NEVER[z?.id])o.never.push(NEVER[z.id]);else o.never.push(k==='metal'?NEVER.metallic:k==='fossil'?NEVER.fossil:k==='soft'?NEVER.soft:k==='crumbly'?'Soak it, scrub it or knock it.':k==='points'?'Scrub hard at the points, or use metal picks.':unsure?'Wash it, grind it or tumble it before you know what it is.':'Use bleach or strong cleaners, or go from hot water to cold.')}
  const no=P.tumbleNo(r);
  o.tumble=no&&!unsure?['No',no.replace(/^(No tumbler and no (polishing|polish|wet polish)( for this one)?|No tumbler for this one)\.\s*/,'')]:unsure?['Not yet',no]:!P.canTumble(r)?['No','Its care guide or its type says to keep it out.']:z?.tumble==='care'?['Careful',z.tumbleSay]:k==='mid'?['Careful','It’s softer than quartz, so give it its own load and check it early.']:['Yes','If it’s solid, with no cracks. Put it with stones about as hard.'];
  // the slow by-hand way is for hard stones, and for soft ones nothing warns against
  o.shape=P.known(r)&&!unsure&&(k==='hard'||k==='mid'?!P.refuse(r,'shape'):k==='soft'&&z?.shape!=='no'&&r.type!=='Fossil');
  o.shapeWhy=o.shape?'':unsure?(k==='unknown'?'The app won’t suggest sanding or grinding until this one has a name.':P.STRANGE):P.refuse(r,'shape')||'';
  return o;
}
function steps(r,plan){ // sanding steps that fit this stone
  const o=of(r),z=o.z;if(!o.shape)return[];
  if(z?.id==='amber')return[{n:'By hand with very fine wet sandpaper',s:['Start at 800 or finer. Go 800, 1200, then 2000.','Keep it wet and cool, with almost no pressure.','Finish by rubbing it on a soft, dry cloth.']}];
  if(z?.id==='veryhard')return[];
  return plan.w.filter(w=>o.tumble[0]!=='No'||!/tumbler/i.test(w.n));
}
// h: helpers from index.html {plans, needList, list, linkList}
function draw(box,r,h){
  const o=of(r),P=window.rockPath,g=r.guide,row=(t,b)=>{const d=el('div','c4');d.append(el('b',null,t));d.append(b);box.append(d)},many=a=>{if(a.length===1)return el('p',null,a[0]);const u=el('ul');a.forEach(x=>u.append(el('li',null,x)));return u};
  if(o.z?.danger)box.append(P.stopbox(o.z.say,false));
  else if(o.z&&!g)box.append(el('p','c4say',o.z.say));
  if(r.care?.t&&window.hazard.plainName(r.care.for)===window.hazard.plainName(r.name)&&!o.z)box.append(el('p','c4say',r.care.t));
  row('Clean it',many(o.clean));row('Keep it',many(o.keep));if(o.never.length)row('Never',many(o.never));
  {const w=el('div');w.append(el('span','verdict v-'+{Yes:'Yes',Careful:'Careful','Not yet':'Careful',No:'No'}[o.tumble[0]],o.tumble[0]),el('p',null,o.tumble[1]));row('In a tumbler?',w)}
  const kind=/petrified|wood/.test(window.hazard.plainName(r.name))||o.kind==='hard'||o.kind==='mid'?'hard':'soft',ways=steps(r,h.plans[kind]);
  const more=(t,f)=>{const d=el('details','c4more');d.append(el('summary',null,t));f(d);box.append(d)};
  let tools=['brush'];
  if(o.shape){
    more('Going further: sanding and polishing',d=>{
      d.append(P.stopbox(o.z?.shape==='care'?o.z.shapeSay+(/P100/.test(o.z.shapeSay)?'':' Wear goggles and a fitted N95 or P100 mask.'):'Wear goggles and a fitted N95 or P100 mask, and keep the stone wet. Stone dust can scar your lungs.'));
      ways.forEach(w=>d.append(el('p','way',w.n),h.list(w.s)));
      if(g?.rotary&&g.rotary.verdict!=='No'&&kind==='hard'){d.append(el('p','way','With a rotary tool'),h.list(g.rotary.steps));if(g.rotary.bits?.length)d.append(el('p','way','Best bits'),h.list(g.rotary.bits))}
      (g?.methods||[]).filter(m=>o.tumble[0]!=='No'||!/tumbl/i.test(m.n+' '+m.steps.join(' '))).forEach(m=>{if(kind==='hard')d.append(el('p','way',m.n),h.list(m.steps))});
      if(!ways.length&&!g)d.append(el('p',null,'Sandpaper won’t touch this one. It takes diamond tools and a lot of patience, so most people leave it as it is.'))});
    tools=o.z?.id==='veryhard'?['brush','box']:kind==='hard'?(g?.toolkit?.length?g.toolkit.map(x=>x.k):['brush','goggles','mask','paper','leather','cerium','rotary','burrs','gfci',...(o.tumble[0]==='No'?[]:['tumbler','grit'])]):['brush','goggles','mask','paper','leather','box'];
  }else{
    if(o.shapeWhy)row('Sanding and polishing?',(()=>{const w=el('div'),wait=['unknown','untested','stranger'].includes(o.kind);w.append(el('span','verdict v-'+(wait?'Careful':'No'),wait?'Not yet':'No'),el('p',null,o.shapeWhy));return w})());
    if(o.kind==='fossil'){tools=['brush','blower','loupe','box'];more('Going further: stuck rock and crumbling fossils',d=>{
      d.append(P.stopbox('Easy to get wrong, and it can’t be undone. Practice on a broken piece first. If the fossil might be rare, ask a museum or a fossil club instead.'));
      d.append(el('p','way','Rock stuck to it'),h.list(['Wear goggles and a mask. Work under a magnifier.','Pick at the rock beside the fossil, never at the fossil, and push away from it. A dental pick works, or a needle in a pin vise, which is a small handle that grips a needle.','Take off a little at a time and brush as you go. Stop if the color changes.']));
      d.append(el('p','way','If it’s crumbling'),h.list(['Museums use a thin glue called Paraloid B-72, mixed in acetone.','Acetone catches fire easily and the fumes are strong. Work outside, away from flames, with gloves on.','Test a spot that won’t show first.']))})}
    else tools=o.bad?['gloves','box']:o.kind==='metal'?['brush','blower','silica','box']:o.z?.id==='dissolves'?['brush','blower','silica','box']:o.kind==='points'||o.kind==='crumbly'?['brush','sticks','putty','box']:['brush','box'];
  }
  return{tools:tools.filter((k,i,a)=>a.indexOf(k)===i&&(o.shape||!TOOLSHAPE.has(k))&&(o.tumble[0]!=='No'||!/tumbler|grit/.test(k))),o};
}
return{of,draw,steps};
})();
