// What the app knows about a rock from its name, built on top of hazards.js.
//   safe.name(n)  tidied spelling, for looking a name up in any list
//   safe.of(rock) the warning for a rock, same shape as hazard(), with a few names hazards.js doesn't have
//   safe.known(n) false when the name means nothing to the app, so it shouldn't give advice as if it did
//   safe.type(n)  'Rock', 'Mineral / crystal' or 'Fossil', or '' when the name doesn't say
// Where hazards.js and the question helper disagree, the more careful one is used here.
window.safe=(()=>{
const name=n=>hazard.plainName(n).replace(/projectile/g,'arrowhead').replace(/tigers? eye|tiger’s eye/g,"tiger's eye");
const soft={danger:false,wet:'care',scratch:'',tumble:'no',shape:'care',shapeSay:'By hand and wet, with goggles and a mask. The dust can scar your lungs.'};
const OWN=[
 [/sul(f|ph)ur/,{id:'sulfur',danger:true,say:'Keep it away from heat and flames. The fumes are harmful. Wash your hands after touching it.',clean:'Use a soft, dry brush. No water. Even a warm hand can crack it.',wet:'no',scratch:'no',shape:'no',shapeSay:'Never. It’s brittle, and the dust can catch fire.',tumble:'no',tumbleSay:'Never. It would fall apart.'}],
 [/monazite|thorite|thorianite/,{id:'radioactive',danger:true,say:'This one is radioactive. Don’t scratch, wash, grind or carry it in a pocket. Wash your hands after touching it, and keep it out of bedrooms and away from children.',clean:'Leave it as it is, in a closed, labeled box in a room with fresh air.',wet:'no',scratch:'no',shape:'no',shapeSay:'Never. The dust is radioactive.',tumble:'no',tumbleSay:'Never. The mud would be radioactive.'}],
 [/hornblende|amphibolite|\bchlorite|dunite|pyrophyllite|chromite|vermiculite|sillimanite|fibrolite|^(?!.*(prehnite|granite|unakite)).*epidote/,{id:'fibers',danger:true,say:'Some of this has asbestos or other sharp fibers in it, and they can hurt your lungs. Don’t sand, cut, drill, break or tumble it. If you see loose threads or fuzz, put it in a sealed bag.',clean:'Wipe a solid piece with a damp cloth. Never dry brush it.',wet:'',scratch:'no',shape:'no',shapeSay:'Never. The dust can have asbestos in it.',tumble:'no',tumbleSay:'Never. Tumbling can let fibers loose.'}],
 [/manganese (di)?(oxide|ore)|pyrolusite|psilomelane/,{id:'manganese',danger:true,say:'The dust has manganese in it, which is harmful to breathe. Don’t sand, grind or tumble it. Wash your hands after touching it.',clean:'Leave it dry. If it leaves black on your fingers, don’t brush it.',wet:'no',scratch:'no',shape:'no',shapeSay:'Never. The dust is harmful to breathe.',tumble:'no',tumbleSay:'Never. It makes harmful black mud.'}],
 [/howlite|magnesite|turquenite/,{...soft,id:'dyed',say:'It’s soft, and a lot of it is dyed. Water and rubbing alcohol can lift the dye.',clean:'Wipe it with a soft, dry cloth. No soaking, alcohol or cleaners.',tumbleSay:'Too soft for a normal load. Harder stones would grind it away.'}],
 [/\bmica\b|muscovite|biotite|lepidolite|\bshale|mudstone|siltstone|sandstone|\bcoal\b|\bjet\b|graphite|limonite|goethite|\bslate|\bclay\b/,{...soft,id:'crumbly',say:'It’s soft or flaky, so bits can come off.',clean:'Use a soft, dry brush. No soaking and no scrubbing.',tumbleSay:'It would flake, crumble or turn to mud.'}]
];
// other names for things hazards.js already covers
const ALSO=[[/alabaster/,'gypsum'],[/lodestone/,'magnetite'],[/meteorite|bismuth|^(raw |rough )?(copper|silver|gold)( nugget| ore| flakes?)?$|\bgold (nugget|flake|ore)/,'native copper'],[/\bchalk\b|travertine|\btufa\b|coquina|septarian/,'limestone'],[/opalite|moldavite|tektite|fulgurite/,'glass']];
const SEA=/brachiopod|clam|bivalve|snail|gastropod|crab|urchin|orthoceras|sponge|bryozoa|belemnite|stromatolite|\bfern\b|dinosaur/;
const WOOD=/petrified|fossil wood|agatized/;
function of(r){
  const n=name(r?.name),t=r?.type;if(!n||/^(not sure|unnamed|mystery rock)$/.test(n))return t==='Fossil'?hazard('fossil',t):null;
  const own=OWN.find(x=>x[0].test(n)),also=ALSO.find(x=>x[0].test(n));
  const h=own?{...own[1]}:hazard(also?also[1]:n,t)||(SEA.test(n)&&!WOOD.test(n)?hazard('fossil',t):null);if(!h)return null;
  if(h.id==='porous')h.clean='Wipe it with a soft, damp cloth, then dry it. No soap, soaking or cleaners.';
  if(/azurite/.test(n)){h.clean='Use a soft, dry brush. No water, vinegar or cleaners.';h.wet='no'}
  return h;
}
const KNOWN=/quartz|amethyst|citrine|herkimer|prasiolite|ametrine|aventurine|agate|jasper|chalcedony|carnelian|sard\b|onyx|bloodstone|heliotrope|chrysoprase|flint|chert|geode|thunder ?egg|garnet|beryl|emerald|aquamarine|morganite|tourmaline|schorl|topaz|peridot|olivine|spinel|zircon|staurolite|epidote|hornblende|rhodonite|prehnite|apatite|zeolite|stilbite|apophyllite|larimar|charoite|sugilite|tanzanite|zoisite|iolite|cordierite|kunzite|spodumene|hiddenite|andalusite|unakite|granite|gneiss|schist|gabbro|basalt|lava|scoria|pumice|rhyolite|andesite|diorite|dacite|porphyry|\btuff\b|pegmatite|anorthosite|larvikite|dunite|conglomerate|breccia|puddingstone|quartzite|dendrite|petrified|agatized|silicon carbide|carborundum|resin|brick|concrete|concretion|ironstone|mookaite|fuchsite|rutile|ilmenite|siderite|thulite|molybdenite|cassiterite|phyllite|pebble|gryphaea|exogyra|blastoid|druz|druse|fossil|artifact/;
const known=n=>{n=name(n);return!!n&&(KNOWN.test(n)||!!of({name:n}))};
const ROCKS=/jasper|chert|flint|lapis|soapstone|steatite|serpentin|jade|nephrite|obsidian|slag|glass|goldstone|opalite|limestone|marble|chalk|travertine|tufa|coquina|septarian|shale|mudstone|siltstone|sandstone|coal|slate|granite|gneiss|schist|gabbro|basalt|lava|scoria|pumice|rhyolite|andesite|diorite|dacite|porphyry|tuff|pegmatite|anorthosite|larvikite|dunite|conglomerate|breccia|pudding|quartzite|unakite|thunder|phyllite|amphibolite|pebble|concretion|ironstone|mookaite|arrowhead|artifact|brick|concrete|resin|meteorite|tektite|moldavite|onyx marble|mexican onyx/;
function type(n){
  n=name(n);if(!known(n))return'';const h=of({name:n});
  if(h?.id==='fossil'||h?.id==='amber'||WOOD.test(n)||/fossil|\bshells?\b/.test(n))return'Fossil';
  if(h?.id==='artifact')return'Rock';
  if(/gryphaea|exogyra|blastoid/.test(n))return'Fossil';
  return ROCKS.test(n)?'Rock':'Mineral / crystal';
}
// true for a rock that has a name the app can't place
const puzzled=r=>{const n=name(r?.name);return!!n&&!/^(not sure|unnamed|mystery rock)$/.test(n)&&!known(n)&&r.type!=='Fossil'};
return{name,of,known,type,puzzled,unknown:'The app doesn’t know this name. Check the spelling before you wash or tumble it.'};
})();
