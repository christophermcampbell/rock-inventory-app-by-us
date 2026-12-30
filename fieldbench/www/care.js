// What can be done to a rock, from its name. Two sources: the ready-made guides (ready.js) and the warnings (safe.js).
// When they disagree, the more careful one wins. With no guide, the app says so instead of guessing.
//   care.job(rock,'clean'|'shape'|'polish'|'tumble') -> {v:'y'|'c'|'n'|'u', why, steps, avoid, need}
window.care=(()=>{
const worst=(...v)=>['n','u','c','y'].find(x=>v.includes(x));
const GEN={
 shape:['Goggles and a P100 mask on.','Use a cordless tool, or plug a corded one into a GFCI outlet. Never dip the tool in water.','Set the stone in a shallow dish of water, or drip water on it.','Draw the shape on the stone. For a heart, cut the notch first, then ease the sides toward the point.','Low speed, light touch, and keep the diamond bit moving.','Wipe up the gray mud while it’s wet. Never rinse it down the sink.'],
 polish:['Goggles and a P100 mask on. Keep everything dripping wet.','Sand by hand at 220 grit, then 400, 600, 1000 and 2000.','Rinse the stone between each grit.','Finish with polish on damp felt.'],
 tumble:['Pick solid stones of about the same hardness.','Fill the barrel half to two-thirds full. Add ceramic padding, then water to just below the top of the stones.','Run about a week each in coarse, medium and fine grit, then polish. If you already shaped it, start at medium.','Goggles on, and open the barrel slowly. Wash everything between steps.','Never pour the used grit down a drain. It sets like cement.']
};
const NEED={clean:[],shape:['goggles','mask','burrs','gfci'],polish:['goggles','mask','paper','felt'],tumble:['tumbler','grit','goggles']};
const named=r=>!!r?.name;
function info(r){const e=named(r)?ready.match(r):null;return{g:named(r)?ready.guide(r):null,h:named(r)?safe.of(r):null,f:named(r)?ready.facts(r):null,hard:e?.hardness||''}}
function job(r,j){
  const{g,h}=info(r),avoid=g?.avoid||[],need=NEED[j],none={v:'u',why:named(r)?'No guide for this name yet, so don’t risk it':'Name it first',steps:[],avoid,need};
  if(!g&&!h)return none;
  if(j==='clean'){
    if(h?.danger&&h.wet==='no'||/^leave it/i.test(h?.clean||''))return{v:'n',why:h.clean||h.say,steps:[],avoid,need};
    const v=worst(h&&(h.wet||h.clean)?'c':'y',avoid.some(a=>/water|soak|rinse/i.test(a)&&!/hot|sudden|steam|dust|grind|sand/i.test(a))?'c':'y');
    return{v,why:h?.clean||(v==='c'?'Follow the steps, and stop if anything flakes':'Safe to wash'),steps:g?.cleaning||[h.clean||'Use a soft, dry brush.'],avoid,need};
  }
  if(CRYSTALS.test(r.name)&&!/polished/i.test(r.name))return{v:'n',why:'It would break the natural points, and they’re the best part',steps:[],avoid,need};
  if(j==='tumble'){
    const t=g?.tumbleVerdict||'',a=/^yes/i.test(t)?'y':/^no/i.test(t)?'n':t?'c':h?.tumble==='care'?'c':'u',v=worst(a,h?.tumble==='no'?'n':h?.tumble==='care'?'c':'y');
    const m=g?.methods?.find(m=>/tumbl/i.test(m.n));
    return{v,why:v==='n'&&h?.tumble==='no'&&a!=='n'?h.tumbleSay:t||h?.tumbleSay||none.why,steps:v==='n'||v==='u'?[]:m?.steps||GEN.tumble,note:[g?.tumbleNote,h?.tumble==='care'?h.tumbleSay:''].filter(Boolean).join(' '),avoid,need,mix:g?.tumbleWith||[],keepOut:g?.dontTumbleWith||[]};
  }
  const no=h?.shape==='no';
  if(j==='shape'){
    const t=g?.rotary?.verdict,v=no||t==='No'?'n':t?'c':'u';
    return{v,why:v==='n'?(no?h.shapeSay:g.rotary.steps[0]):v==='c'?(h?.shapeSay||'Always wet, with a light touch'):none.why,steps:v==='c'?g.rotary.steps:[],extra:v==='c'?GEN.shape[3]:'',avoid,need};
  }
  const m=g?.methods?.find(m=>/sanding|wet sand|sand and|polish/i.test(m.n)&&!/instead|tumbl/i.test(m.n)),v=no?'n':m||g?.rotary?.verdict==='Careful'?'c':g?'n':'u';
  return{v,why:v==='n'?(no?h.shapeSay:'Best left as it is'):v==='c'?(h?.shapeSay||'Always wet, and take your time'):none.why,steps:v==='c'?m?.steps||GEN.polish:[],avoid,need};
}
const CRYSTALS=/cluster|geode|druz|druse|\bpoints?\b/i;
const range=r=>{const n=(info(r).hard.match(/[\d.]+/g)||[]).map(Number);return n.length?[Math.min(...n),Math.max(...n)]:null};
// could one of these scratch the other in the same box?
function clash(list){const l=list.map(range).filter(Boolean);return l.some(a=>l.some(b=>a[0]<=5&&b[0]-a[0]>=2))}
return{job,info,clash,range};
})();
