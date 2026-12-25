// Builds on hazards.js: more names, names with two things in them ("obsidian arrowhead"), and help with spelling.
// hazard(name,type) still answers the same way, and the more careful answer always wins.
{
const base=window.hazard,tidy0=base.plainName,LV={'':0,care:1,no:2};
// spellings and look-alike words hazards.js doesn't catch. "Thunder egg" is not an egg, and "amber calcite" is not amber
const TIDY=[[/thunder ?eggs?/g,'thunderegg'],[/tortoise ?shell/g,'tortoiseshell'],[/shell pink/g,'pink'],[/\bamber (?=calcite|quartz|fluorite|agate|onyx)/g,''],[/apache tears?/g,'apache tear obsidian'],[/fools gold/g,'pyrite'],[/cin{1,2}[aie]b+[aeio]r+s?/g,'cinnabar'],[/gal[ei]nas?|gallena/g,'galena'],[/bumblebee/g,'bumblebee']];
const plainName=n=>{let s=tidy0(n);for(const[a,b]of TIDY)s=s.replace(a,b);return s};
const LIKE=[ // the same warning as a rock hazards.js already knows
 [/\bmercury\b|calomel/,'cinnabar'],
 [/\barsenic\b|erythrite|annabergite|\badamite|olivenite|conichalcite|proustite|enargite|tennantite|cobaltite|skutterudite|lollingite|lorandite|hutchinsonite/,'realgar'],
 [/\blead\b|linarite|leadhillite|descloizite|\bminium\b|litharge/,'cerussite'],
 [/radioactive|monazite|thorite|thorianite|samarskite|euxenite|fergusonite|vaseline glass|trinitite|gummite|tyuyamunite/,'uraninite'],
 [/riebeckite|erionite|grunerite|cummingtonite|hexagonite|byssolite|vermiculite|bowenite|williamsite|antigorite|lizardite|picrolite|new jade|infinite stone|verd ?antique|ophicalcite|connemara|atlantisite|verdite/,'asbestos'],
 [/shattuckite|plancheite|dioptase|brochantite|atacamite|eilat|aurichalcite|rosasite|tenorite/,'malachite'],
 [/moldavite|tektite|opalite|fulgurite/,'obsidian'],
 [/tiger iron|tiger ?stone/,'tiger eye'],
 [/pyriti[sz]ed|covellite|chalcocite|tetrahedrite/,'pyrite'],
 [/artifact|artefact|axe ?heads?|hand ?axe|\bpottery\b|sherd|bannerstone|clovis|folsom|tomahawk|\bmetate\b|knapped/,'arrowhead'],
 [/bivalve|\bclams?\b|\bsnails?\b|gastropod|orthoceras|belemnite|urchin|sand dollar|stromatolite|blastoid|\btusks?\b|\bivory\b|mammoth|mastodon|\bskull|\bjaw\b|nautil|mosasaur|bryozoa|leaf fossil/,'ammonite'],
 [/travertine|alabaster|\bchalk\b|howlite|magnesite|larimar|smithsonite|stilbite|apophyllite/,'calcite'],
 [/kunzite|hiddenite|spodumene|tanzanite|^(?!.*ruby).*zoisite|euclase|sillimanite/,'topaz'],
 [/^(?!.*herkimer).*\bdiamonds?\b/,'ruby'],
 [/oolite|oolitic|apophyllite/,'calcite']];
const OWN=[
 [/tourmaline|\bgarnets?\b|\bberyl\b|emerald|aquamarine|morganite|heliodor|peridot|iolite|spinel/,{id:'gem',danger:false,say:'A good crystal is worth more left just as it is.',clean:'',wet:'',scratch:'care',shape:'care',shapeSay:'Only a rough or broken piece. Good crystals lose their value once they’re ground.',tumble:'care',tumbleSay:'Only solid, rough pieces. Crystals with cracks come apart in the barrel.'}],
 [/\bsul(f|ph)ur\b/,{id:'sulfur',danger:true,say:'Keep it away from heat and flames. The fumes are harmful. Wash your hands after touching it.',clean:'Use a soft, dry brush. Water, or even a warm hand, can crack it.',wet:'no',scratch:'no',shape:'no',shapeSay:'Never. Heat from rubbing can set the dust alight.',tumble:'no',tumbleSay:'Never. It’s soft, and it leaves acid behind.'}],
 [/\bdyed\b/,{id:'dyed',danger:false,say:'The dye can wash out or rub off on other things.',clean:'Wipe it with a barely damp cloth. No soaking, soap or rubbing alcohol.',wet:'care',scratch:'',shape:'care',shapeSay:'The color may only be skin deep, so grinding can take it off.',tumble:'care',tumbleSay:'The dye can come off and color everything in the barrel.'}]];
const worse=(a,b)=>{ // two warnings on one rock: keep the stricter answer for each thing
  const o={...a},lvl=x=>LV[x.shape]+LV[x.tumble];if(lvl(b)>lvl(a))o.id=b.id;
  if(b.danger&&!a.danger){o.say=b.say}o.danger=a.danger||b.danger;
  for(const[k,t]of[['wet','clean'],['shape','shapeSay'],['tumble','tumbleSay']])if(LV[b[k]]>LV[a[k]]||(!a[t]&&b[t])){o[k]=b[k];o[t]=b[t]}
  if(LV[b.scratch]>LV[a.scratch])o.scratch=b.scratch;return o};
const memo=new Map();
function look(name,type){
  const n=plainName(name);if(!n)return null;const wood=/petrified|fossil wood|wood/.test(n),hits=[],add=h=>{if(h&&!(wood&&h.id==='fossil')&&!hits.some(x=>x.id===h.id))hits.push(h)};
  const words=n.split(/[^a-z0-9']+/).filter(Boolean);
  for(const[re,like]of LIKE)if(like&&re.test(n))add(base(like));for(const[re,h]of OWN)if(re.test(n))add({...h});
  if(!/black onyx|sardonyx/.test(n)){add(base(n,type));words.forEach((w,i)=>{add(base(w));if(i)add(base(words[i-1]+' '+w))})}
  const made=hits.find(h=>h.id==='artifact');
  if(made)return/obsidian|glass|flint|chert/.test(n)?{...made,danger:true,say:'The edges can be razor sharp. '+made.say}:made;
  return hits.length?hits.reduce(worse):null;
}
window.hazard=(name,type)=>{const k=name+'\n'+type;if(!memo.has(k)){if(memo.size>3000)memo.clear();memo.set(k,look(name,type))}const h=memo.get(k);return h?{...h}:null};
window.hazard.plainName=plainName;

// ---------- "did you mean?" for a name the app doesn't know ----------
const NAMES='Agate,Alabaster,Amazonite,Amber,Amethyst,Ammonite,Apatite,Aquamarine,Aragonite,Arrowhead,Aventurine,Azurite,Barite,Basalt,Beryl,Biotite,Bloodstone,Bornite,Calcite,Carnelian,Celestite,Chalcedony,Chalcopyrite,Charoite,Chert,Chrysocolla,Chrysoprase,Chrysotile,Cinnabar,Citrine,Coprolite,Coral,Crinoid,Diorite,Dolomite,Emerald,Epidote,Feldspar,Flint,Fluorite,Gabbro,Galena,Garnet,Geode,Gneiss,Granite,Graphite,Gypsum,Halite,Hematite,Howlite,Iolite,Jade,Jasper,Kunzite,Kyanite,Labradorite,Lapis lazuli,Larimar,Lepidolite,Limestone,Limonite,Magnetite,Malachite,Marble,Marcasite,Megalodon tooth,Meteorite,Moldavite,Moonstone,Muscovite,Obsidian,Onyx,Opal,Orpiment,Peridot,Petrified wood,Pumice,Pyrite,Quartz,Quartzite,Realgar,Rhodochrosite,Rhodonite,Rhyolite,Ruby,Sandstone,Sapphire,Schist,Scoria,Selenite,Serpentine,Septarian,Shale,Slate,Soapstone,Sodalite,Sphalerite,Spinel,Staurolite,Stibnite,Sulfur,Sunstone,Tanzanite,Topaz,Tourmaline,Travertine,Tremolite,Trilobite,Turquoise,Unakite,Vanadinite,Wulfenite,Zircon,Zoisite'.split(',');
const PLAIN=new Set('rock stone black white brown green blue purple yellow orange pretty small large shiny river creek beach smooth rough crystal mineral fossil piece from with found'.split(' '));
function off(a,b,max){if(Math.abs(a.length-b.length)>max)return 99;let p=[...Array(b.length+1).keys()],q=null;for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(q&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],q[j-2]+1)}q=p;p=c}return p[b.length]}
window.hazard.suggest=name=>{ // the nearest name the app does know, or ''
  const n0=plainName(name),n=n0.replace(/s$/,'');if(NAMES.some(x=>[n,n0].includes(x.toLowerCase())))return'';const best=w=>{const max=w.length<6?1:w.length<11?2:3;let b='',d=max+1;for(const x of NAMES){const y=off(w,x.toLowerCase(),max);if(y&&y<d){d=y;b=x}}return b};
  const all=best(n);if(all)return all;const ws=n.split(' ');if(ws.length<2)return'';
  for(let i=0;i<ws.length;i++)if(ws[i].length>4&&!PLAIN.has(ws[i])){const b=best(ws[i]);if(b){const o=[...ws];o[i]=b.toLowerCase();const s=o.join(' ');return s[0].toUpperCase()+s.slice(1)}}
  return'';
};
}
