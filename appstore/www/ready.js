// Ready-made care guides and fact cards, by the kind of rock. They come with the app, so they work offline and cost nothing.
//   ready.guide(rock)  the rock's own guide if it has one, or else the ready-made one, or null
//   ready.facts(rock)  the same for its fact card
// Nothing here is saved onto a rock, so a better guide in a later update shows up by itself.
// guides.json is made by appstore/guides/build.mjs. Don't edit it by hand.
window.ready=(()=>{
let byName=null;
const key=n=>safe.name(n).replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
// words that don't change what a rock is. Anything else left over means it could be a different thing, so there's no match
// "point" and "cluster" aren’t here on purpose: a point can be an arrowhead (unless it’s a polished one), and a cluster should never be tumbled
const EXTRA=new Set('a an the and with in of my big small tiny large little nice pretty light dark pale deep bright green lavender purple violet blue teal red pink orange peach yellow gold golden white cream black gray grey brown tan clear cloudy raw rough natural polished tumbled worn loose single piece pieces chunk specimen partial broken smoky tower sphere'.split(' '));
function match(r){
  const n=key(r?.name);if(!byName||!n||n==='not sure')return null;
  const fits=e=>e&&!((r.type==='Fossil')!==(e.type==='Fossil')&&r.type)?e:null;
  if(byName.has(n))return fits(byName.get(n));
  const w=n.split(' ');
  for(let len=w.length-1;len>0;len--)for(let i=0;i+len<=w.length;i++){
    const e=fits(byName.get(w.slice(i,i+len).join(' ')));
    if(e&&[...w.slice(0,i),...w.slice(i+len)].every(x=>EXTRA.has(x)||x==='point'&&w.includes('polished')))return e;
  }
  return null;
}
const load=fetch('guides.json').then(r=>r.ok?r.json():[]).then(l=>{byName=new Map();for(const e of l)for(const n of[e.name,...e.also])if(!byName.has(key(n)))byName.set(key(n),e)}).catch(()=>{});
return{
  load,match,
  guide(r){if(r?.guide)return r.guide;const e=match(r);return e?.guide?{...e.guide,hardness:e.hardness,ready:e.name}:null},
  facts(r){if(r?.facts)return r.facts;const e=match(r);return e?.facts?{...e.facts,ready:e.name}:null}
};
})();
