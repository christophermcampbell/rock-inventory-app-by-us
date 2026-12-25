// Bit guide: tap a picture of a bit to see what it is, what it's for and how to use it.
// Counts and the "safe on stone" labels come from My tools (toolbox.js), so the two pages always agree.
window.bitguide=(()=>{
const PIC='bits.jpg',COLS=8,ROWS=6;
const TILES='ddi cof coblk saw dsm dmd dwd bgs pink orange brown cone cut carb drl sdr rub sdi flp buf wbd flt qa tub wire soft man col wre qb qc qd qe slv s_ball s_needle s_flame s_cyl s_round s_cone s_wheel s_cup s_tear'.split(' ');
const GROUPS=[['cut','Cut'],['shape','Shape and carve'],['smooth','Smooth'],['polish','Polish'],['clean','Clean'],['hole','Make holes'],['hold','Holders'],['check','Mystery bits']];
const USES={yes:['Good on stone','Yes'],care:['With care','Careful'],no:['Not for stone','No'],unk:['Check first','Careful']};
// t: matching entry in My tools, use: label if My tools has none, stone: gets the stone safety note
const B=[
{id:'ddi',t:'ddi',g:'cut',n:'Diamond disc',what:'A thin steel disc coated with diamond grit. It grinds a narrow slot instead of slicing like a saw. The holes help keep it cool.',
 good:['Trimming small, thin pieces of stone','Glass and tile'],
 how:['Clamp the stone, or hold it in something soft that won’t slip.','Wet the stone and keep it wet.','Draw your line, then trace it lightly to make a shallow groove.','Go over it again and again, a little deeper each time.','Keep the disc straight in the slot. Never twist it.'],
 speed:'Start around 10,000 to 15,000 RPM.',water:'Always wet.',keep:'Thick stone. If the piece is deeper than the disc can reach, it needs a trim saw.',worn:'It slides instead of cutting, or the sparkle on the edge is gone.',on:'The screw-top mandrel.'},
{id:'cof',t:'cof',g:'cut',n:'Cutoff wheels, gray EZ Lock',what:'Thin grinding wheels. The red stripe says METAL.',
 good:['Bolts, nails, rod and thin sheet metal'],
 how:['Clamp the metal down.','Let the wheel reach full speed before it touches.','Cut straight in with light pressure, using only the edge.','Stand out of line with the wheel in case it breaks.'],
 speed:'Up to the number on the package.',water:'Dry.',keep:'Stone, and any sideways push. A twisted wheel can shatter.',worn:'It’s chipped, cracked or too small to reach. Throw out a chipped one right away.',on:'The EZ Lock mandrel. Pull the collar, twist, let go.'},
{id:'coblk',t:'cof',g:'cut',n:'Cutoff wheels, black',what:'The same idea as the gray ones, with a fiberglass mesh inside so they’re harder to break.',
 good:['Metal','Thin wood and plastic'],
 how:['Clamp the piece down.','Let the wheel reach full speed first.','Cut straight, with only the edge and light pressure.'],
 speed:'Up to the number on the package.',water:'Dry.',keep:'Stone, and any sideways push. One stack is marked EXP 01/2029, so don’t use those after that.',worn:'It’s chipped, cracked, past its date or too small to reach.',on:'The screw-top mandrel.'},
{id:'saw',t:'saw',g:'cut',n:'Toothed saw blades',what:'Thin steel with real saw teeth.',good:['Thin wood','Thin plastic'],
 how:['Clamp the piece down and hold the tool with both hands.','Go slowly and keep the blade straight.','Stop if it starts to grab.'],
 speed:'Up to the number on the package.',water:'Dry.',keep:'Stone and metal. These can grab and jump, so they’re the riskiest thing in the drawer.',worn:'Teeth are bent, missing or burned.',on:'The screw-top mandrel.'},
{id:'dsm',t:'dsm',g:'shape',n:'Small diamond bits',what:'Steel bits coated with diamond grit. Diamond is harder than any stone you have, so these are your main rock tools.',
 good:['Carving lines, letters and small details','Getting into tight spots','Glass and tile too'],
 how:['Set the stone in a shallow dish with a little water, or drip water on it.','Touch down gently, with the bit already spinning.','Keep it moving. Staying in one spot makes heat and pits.','Let the diamond do the work. Pushing harder strips the grit off.','Rinse often so you can see what you’re doing.'],
 speed:'Start around 10,000 to 15,000 RPM. Tiny ones can go faster if they still feel smooth.',water:'Always wet.',keep:'Steel, which ruins the grit. Don’t push straight down to drill a hole either. These cut on their sides.',worn:'It feels smooth, or bare steel shows through.',on:'The tool itself. If it slips, use a smaller collet.',shapes:1},
{id:'dmd',t:'dmd',g:'shape',n:'Medium diamond bits',what:'The same diamond grit on a bigger head, so it takes off more stone.',good:['Rounding edges and corners','Hollowing out a dip','Rough shaping before the small bits'],
 how:['Wet the stone and keep it wet.','Use the side of the bit, not the tip.','Make long, light strokes.','Leave the shape a little big. Smoothing takes off more.'],
 speed:'Start around 10,000 RPM.',water:'Always wet.',keep:'Steel, and hard pushing.',worn:'It feels smooth, or bare steel shows through.',on:'The tool itself.',shapes:1},
{id:'dwd',t:'dwd',g:'shape',n:'Wide diamond wheels',what:'The biggest diamond heads you have. Their edge moves much faster than a small bit’s at the same speed.',good:['Flattening a side','Taking off a lot of stone','Straight edges and grooves'],
 how:['Turn the speed down before you start.','Hold on tight. Wide heads pull more.','Use the flat face for flat spots and the rim for grooves.','Keep the stone wet, and stop to rinse.'],
 speed:'Slower than the small bits. Start around 5,000 to 10,000 RPM.',water:'Always wet.',keep:'High speed. A bent shaft will wobble, so stop if you feel shaking.',worn:'The rim is smooth or shiny.',on:'The tool itself.',shapes:1},
{id:'bgs',t:'bgs',g:'shape',n:'Blue-green stones',what:'Silicon carbide. On Dremel’s hard grinding stones, blue-green means it’s made for hard things like stone and glass.',good:['Light shaping on stone','Glass, ceramic and tile','Soft metals like brass'],
 how:['Wet the stone first, and drip water as you go.','Use light pressure and keep moving.','Switch to diamond if it’s going nowhere. Quartz and agate wear these down fast.'],
 speed:'Start around 10,000 to 15,000 RPM.',water:'Wet on stone, to hold down the dust.',keep:'Heavy pressure, which wears it out of shape.',worn:'It’s lopsided, chipped or shiny.',on:'The tool itself.'},
{id:'pink',t:'pst',g:'shape',n:'Pink stones',what:'Hard pink grinding stones are usually aluminum oxide, which is made for metal. There’s no label on yours, so treat that as a good guess.',good:['Sharpening tools and blades','Smoothing rough metal edges','Cleaning off rust'],
 how:['Clamp the metal down.','Keep the stone moving, with light pressure.','Dip the metal in water if it gets hot.'],
 speed:'Start around 15,000 RPM.',water:'Dry.',keep:'Your rocks. On quartz it wears down and glazes over instead of cutting.',worn:'It’s lopsided, chipped, or shiny and clogged with metal.',on:'The tool itself.'},
{id:'orange',t:'pst',g:'shape',n:'Bright orange stone',what:'Orange is Dremel’s color for aluminum oxide, their metal grinding stone. An easy way to remember it: rust is orange, and rust means metal.',good:['Sharpening mower blades, knives and chisels','Smoothing rough metal','Rust'],
 how:['Clamp the metal down.','Keep it moving, with light pressure.','Dip the metal in water if it gets hot.'],
 speed:'Start around 15,000 RPM.',water:'Dry.',keep:'Your rocks.',worn:'It’s lopsided, chipped or clogged with metal.',on:'The tool itself.'},
{id:'brown',t:'pst',g:'shape',n:'Orange-brown stones',what:'The same family as the bright orange one, with coarser-looking grit.',good:['Faster grinding on metal','Sharpening','Rust'],
 how:['Clamp the metal down.','Keep it moving, with light pressure.','Finish with a finer stone if you want it smooth.'],
 speed:'Start around 15,000 RPM. Go slower with the wide one.',water:'Dry.',keep:'Your rocks.',worn:'It’s lopsided, chipped or clogged with metal.',on:'The tool itself.'},
{id:'cut',t:'cut',g:'shape',n:'Steel cutters',what:'Bare metal with little teeth. They cut chips instead of grinding.',good:['Carving wood and plastic','Soft metal like aluminum and brass'],
 how:['Hold the tool like a pencil, or with both hands for deep cuts.','Take shallow passes.','Move against the spin so it doesn’t run away from you.'],
 speed:'Medium for wood. Slower for plastic, so it doesn’t melt.',water:'Dry.',keep:'Stone, glass and hard steel. They dull right away.',worn:'It burns wood, or skips instead of cutting.',on:'The tool itself.'},
{id:'carb',t:'cut',g:'shape',n:'Carbide cutter (9903HP)',what:'Tungsten carbide, much tougher than the plain steel cutters. The tip is a 1/8 inch ball nose.',good:['Hard metal','Fired ceramic','Wood and plastic'],
 how:['Clamp the piece down.','Take light, shallow passes.','Wear goggles. The chips are sharp little needles.'],
 speed:'Up to the number on the package.',water:'Dry.',keep:'Your rocks. Carbide can chip on them, and you have diamond for that.',worn:'It’s chipped, or it stops biting.',on:'The tool itself.'},
{id:'sdr',t:'sdr',g:'shape',n:'Sanding drums',what:'A rubber drum with a sandpaper sleeve on it.',good:['Shaping and rounding wood','Fiberglass','Rust'],
 how:['Slide the sleeve on, then tighten the screw so the rubber swells and grips it.','Keep it moving so it doesn’t dig in.','Swap the sleeve when it’s smooth.'],
 speed:'Start around 10,000 RPM.',water:'Dry.',keep:'Your rocks. The paper is coarse and wears out fast on stone.',worn:'The sleeve is smooth, torn or slipping.',on:'The tool itself. The loose sleeves are refills.'},
{id:'rub',t:'rub',g:'smooth',n:'Gray rubbery wheels',what:'Rubber with grit mixed all the way through. They look like Dremel’s 425 polishing wheel. It works without any polish on it.',good:['Taking out fine scratches after diamond','The step just before felt','Metal, glass and ceramic too'],
 how:['Get the deep scratches out first. This can’t.','Damp stone, low speed, light pressure.','Use small overlapping circles.','Rinse and dry it to check your work. Water hides scratches.'],
 speed:'15,000 RPM or less.',water:'Damp, to keep it cool and hold down the dust.',keep:'Pushing hard. The rubber heats up, smears and flings bits.',worn:'It’s small, grooved or lopsided.',on:'The screw-top mandrel.'},
{id:'sdi',t:'sdi',g:'smooth',n:'Sanding discs',what:'Little sandpaper circles with the grit printed on the back. A bigger number is finer: P60 is rough, P120 is medium and P240 is fine.',good:['Flat spots on wood and metal'],
 how:['Work from the small number to the big one.','Keep the disc nearly flat. The edge digs in.','Don’t skip a grit, or old scratches stay.'],
 speed:'Start around 10,000 RPM.',water:'Dry. The paper back falls apart when it’s wet.',keep:'Stone. You’d want wet work and much finer grits, about 400 up to 3000.',worn:'It’s smooth, torn or loaded with dust.',on:'The EZ Lock mandrel.'},
{id:'flp',t:'flp',g:'smooth',n:'Flap wheels',what:'Lots of sandpaper flaps that bend around curves.',good:['Curved metal and wood','Rust and old paint'],
 how:['Let the tips of the flaps do the work.','Keep it moving with a light touch.'],
 speed:'Start around 10,000 RPM.',water:'Dry.',keep:'Stone, and sharp corners that catch the flaps.',worn:'The flaps are short or torn.',on:'The tool itself.'},
{id:'buf',t:'buf',g:'smooth',n:'Scrubby buffs',what:'Like a kitchen scrub pad on a wheel. The colors are different grits, but nobody has matched yours to a number yet. Try one on scrap first.',good:['Tarnish and fine scratches on metal','A soft satin finish','Light cleanup on wood and plastic'],
 how:['Start with the gentlest one that works.','Use light pressure and overlap your strokes.'],
 speed:'15,000 RPM or less.',water:'Dry.',keep:'Any stone you want shiny. The grit is about 180 to 320, so it leaves a dull, scratched finish. A clean, new one is fine for a matte look on a solid stone. Keep it damp and wear your mask. Never use one that’s touched metal.',worn:'It’s thin, or coming apart.',on:'The EZ Lock or screw-top mandrel.'},
{id:'wbd',t:'wbd',g:'smooth',n:'White bristle disc',what:'Rubbery fingers with grit inside. White is 120 grit in Dremel’s set. Brown is 36, which is rougher.',good:['Paint and grime in tight detail','Light sanding on metal, wood and plastic'],
 how:['Let the tips brush the surface.','Use light pressure. Pushing bends the fingers and stops them working.'],
 speed:'15,000 RPM or less.',water:'Dry.',keep:'Polished stone, which it can dull.',worn:'The fingers are short or missing.',on:'The EZ Lock or screw-top mandrel.'},
{id:'flt',t:'flt',g:'polish',n:'Felt wheels',what:'Soft wool felt. It has no grit of its own. The polish you put on it does the work.',good:['The final shine on stone','Metal, jewelry and plastic'],
 how:['Make sure every scratch is gone first. Felt makes scratches shiny, not smaller.','For quartz, agate or jasper, mix cerium oxide and water into a thin paste.','Dab it on the felt, then spread it on the stone before you turn the tool on.','Go slowly, with light pressure. Add a drop of water when it dries.','Rinse, dry and look at it under a bright light.'],
 speed:'Slow, and never over 15,000 RPM. Too fast just slings polish on your shirt.',water:'Damp.',keep:'Mixing polishes. Use a separate wheel for each one, and label them.',worn:'It’s hard, burned or coming off the screw.',on:'The mandrel with the wood-screw tip. Twist it into the center.'},
{id:'tub',t:'tub',g:'polish',n:'Dremel polishing tub',use:'no',what:'It looks like Dremel’s polishing compound, a waxy polish for metal and plastic. Open it to be sure.',good:['Shining metal and some plastics'],
 how:['Spin a felt wheel slowly and touch it to the compound for a second.','Polish with light pressure.','Wipe off what’s left with a soft cloth.'],
 speed:'Slow, and never over 15,000 RPM.',water:'Dry.',keep:'Your stones. Use cerium oxide on quartz, agate and jasper. The colored wax can also stain cracks.',worn:'You run out.',on:'A felt wheel.'},
{id:'soft',t:'bru',g:'clean',n:'Dark soft brushes',what:'Dark, bendy bristles that aren’t wire.',good:['Dirt and old polish in tight spots','Jewelry and silver'],
 how:['Let the tips do the work.','Go slowly and lightly.'],
 speed:'15,000 RPM or less.',water:'Dry, or a little damp.',keep:'Fossils and crumbly stones. Clean those by hand with a soft brush.',worn:'The bristles are splayed or falling out.',on:'The tool itself.'},
{id:'wire',t:'bru',g:'clean',n:'Wire brushes',what:'Silver metal bristles in a wheel or pencil shape.',good:['Rust and crud on metal tools'],
 how:['Wear goggles every time. Loose wires fly off.','Run it for a minute pointed away from you first, to throw any loose wires.','Let the tips do the work. Pushing just bends them.'],
 speed:'15,000 RPM or less.',water:'Dry.',keep:'Stone. It leaves gray metal marks and can scratch soft ones.',worn:'It’s shedding wires. Throw it out.',on:'The tool itself.'},
{id:'drl',t:'drl',g:'hole',n:'Drill bits',what:'Ordinary twist drills. The case runs from 1/32 to 1/8 inch.',good:['Wood, plastic and soft metal'],
 how:['Clamp the piece and dent the spot first so the bit doesn’t wander.','Go slowly and straight. Lift out often to clear chips.'],
 speed:'Slow.',water:'Dry.',keep:'Stone. It’ll kill the bit in seconds. Holes in stone need a diamond drill bit and water.',worn:'It squeaks, smokes or won’t bite.',on:'A collet that matches the bit.'},
{id:'man',t:'man',g:'hold',n:'Mandrels',what:'Shafts that hold the loose wheels. You have three kinds.',good:['Screw-top: discs with a small round hole','EZ Lock: discs with a bow-tie shaped metal center','Wood-screw tip: felt wheels'],
 how:['Push the mandrel most of the way in, then back it out a hair and tighten.','Tug on it before you turn the tool on.','Spin it for a few seconds pointed away from you, and stop if it wobbles.'],worn:'The shaft is bent or the screw is stripped.',on:'The tool itself.'},
{id:'col',t:'col',g:'hold',n:'Collets and wrench',what:'Little split sleeves that grip the bit. Each size fits one shaft thickness.',good:['1/8 inch fits most of your bits','Smaller ones fit thin drill bits and some diamond bits'],
 how:['Unplug the tool, or take the battery out.','Hold the shaft lock and loosen the nut.','Swap the collet, slide the bit in, and tighten it snugly.','Never tighten the nut with no bit in it. That can ruin the collet.'],worn:'Bits slip even when it’s tight.',on:'The nose of the tool.'},
{id:'qa',t:'qa',g:'check',n:'White barrel',what:'Probably felt, but it could be a white grinding stone.',how:['Touch it. Fuzzy and soft means felt, so use it like the felt wheels.','Hard and gritty means a grinding stone, so keep it for metal.']},
{id:'qb',t:'qb',g:'check',n:'Blue-center drums',what:'The photo only shows them from the end.',how:['Look at the side. Sandpaper means small sanding drums.','Take a photo from the side and ask Claude.']},
{id:'qc',t:'qc',g:'check',n:'Gold gritty drum',what:'The gold grit could be diamond or carbide.',how:['Check the package or the listing you bought it from.','Until then, keep it off your good stones.']},
{id:'qd',t:'qd',g:'check',n:'Smooth black disc',what:'It could be a thin cutoff wheel or a rubber polishing wheel.',how:['With the tool unplugged, press the edge gently. If it bends like an eraser, it’s for polishing.','If it’s stiff, treat it as a cutoff wheel: metal only, and never twist it.']},
{id:'qe',t:'qe',g:'check',n:'Purple-tip point',what:'It looks like a diamond needle. The purple could be a coating or just a cap.',how:['With the tool unplugged, see if the purple part pulls off.','If there’s sparkly grit under it, use it like the small diamond bits, wet.']}
];
const SHAPES=[['s_ball','Ball','Dips, dots and curved grooves'],['s_needle','Needle','Fine lines, letters and tight corners'],['s_flame','Flame','Curves, and blending one shape into another'],['s_cyl','Barrel','Flat sides and square edges'],['s_round','Round nose','Smooth channels with no hard corners'],['s_cone','Upside-down cone','Undercuts and flat-bottomed grooves'],['s_wheel','Wheel','Straight lines, notches and scoring'],['s_cup','Wide cup','Flattening a side'],['s_tear','Teardrop','Hollowing out and soft curves']];
// need: something the job takes that isn't in the drawer
const JOBS=[
['Cut a piece off',['ddi'],'Best for small, thin pieces. For anything thick, a rock club with a trim saw will save you hours.'],
['Shape or carve a stone',['dwd','dmd','dsm'],'Go big to small: rough it out with the wide ones, then finish with the small ones.'],
['Take out scratches',['dsm','rub'],'Make light passes with your finest diamond bit, then use the gray rubbery wheels.','Fine diamond sanding discs or wet sandpaper, about 400 up to 3000 grit. It’s a big jump from diamond to rubber without them.'],
['Make it shine',['rub','flt'],'Only start once the scratches are gone. Dry the stone and check it under a bright light first.','Cerium oxide, for quartz, agate and jasper. The Dremel tub is for metal.'],
['Drill a hole in a stone',[],'Nothing in the drawer is made for this. Your diamond bits cut on their sides, and regular drill bits are for wood and metal.','A small diamond drill bit, often sold as a diamond core drill. Drill with the stone in a dish of water, and lift out often.'],
['Clean dirt off a stone',['soft'],'Try water and an old toothbrush first. Use a soft brush at low speed only on hard, solid stones. Never use wire.'],
['Work on metal',['orange','brown','pink','cof','wire','buf'],'This is where all those pink and orange ones belong: sharpening, rust and rough edges.']
];
const css=`#bgx .bgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#bgx .bt{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;min-width:0;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden;text-align:left;color:inherit}
#bgx .bp{display:block;width:100%;aspect-ratio:1;background-color:var(--rock);background-size:${COLS*100}% ${ROWS*100}%;flex:none}#bgx .bt b{display:block;padding:7px 8px 2px;font-size:14px;line-height:1.2;font-weight:700;overflow-wrap:anywhere}#bgx .bt small{display:block;padding:0 8px 8px;font-size:13px;line-height:1.25;color:var(--mute);font-weight:500}#bgx .bt small.y{color:light-dark(#1f7a3f,#7fd69a)}#bgx .bt small.n{color:light-dark(#b3261e,#ff9d94)}#bgx .bt small.c{color:light-dark(#7a5b00,#f0cf6a)}
#bgx h3{font-size:19px;font-weight:800;margin:24px 0 8px}#bgx .jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}#bgx .jobs button{min-height:48px;padding:8px 12px;text-align:left;line-height:1.2}#bgx .jobs [aria-pressed=true]{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
#bgx .jbox{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:14px;margin-top:10px}#bgx .jbox .bt{background:var(--bg)}#bgx .jbox p{margin:0 0 10px}#bgx .jbox p:last-child{margin:10px 0 0}
#bgx .safe{border-left:5px solid var(--acc);background:var(--card);border-radius:12px;padding:12px 14px;margin:14px 0}#bgx .safe p{margin:4px 0 0}#bgx details{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:4px 14px;margin:12px 0}#bgx summary{cursor:pointer;min-height:48px;display:flex;align-items:center;font-weight:700}#bgx summary::before{content:'▸';margin-right:8px}#bgx [open]>summary::before{content:'▾'}#bgx .col{padding:10px 0;border-top:1px solid var(--line)}#bgx .col p{margin:2px 0 0}
#bgx .bhead{display:grid;grid-template-columns:minmax(110px,38%) minmax(0,1fr);gap:14px;align-items:center;margin-top:14px}#bgx .bhead .bp{border-radius:16px;max-width:260px}#bgx .bhead h2{font-size:24px;line-height:1.15;margin:0 0 8px;overflow-wrap:anywhere}#bgx .bhead p{margin:8px 0 0;font-size:15px;color:var(--mute)}
#bgx ul,#bgx ol{margin:6px 0 0;padding-left:22px}#bgx li{margin:5px 0}#bgx dl{margin:18px 0 0;display:grid;gap:12px}#bgx dt{font-weight:800}#bgx dd{margin:2px 0 0}#bgx .foot{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}#bgx .foot button{flex:1 1 150px}@media(min-width:800px){#bgx .bgrid{grid-template-columns:repeat(6,minmax(0,1fr))}#bgx .jbox .bgrid{grid-template-columns:repeat(6,minmax(0,1fr))}}`;
let box=null,cur='',job=-1,keep=false,y0=0;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(t,c,f)=>{const b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b};
const pic=k=>{const i=TILES.indexOf(k),p=el('span','bp');p.setAttribute('aria-hidden','true');p.style.backgroundImage=`url("${PIC}")`;p.style.backgroundPosition=`${i%COLS*100/(COLS-1)}% ${Math.floor(i/COLS)*100/(ROWS-1)}%`;return p};
const mine=b=>window.toolbox?.get?.(b.t),useOf=b=>{const u=window.toolbox?.use?.(b.t)??mine(b)?.use;return USES[u]?u:b.use||''};
const list=(tag,a)=>{const u=el(tag);a.forEach(x=>u.append(el('li',null,x)));return u};
function go(id){if(!cur)y0=scrollY;cur=id;draw();scrollTo(0,0);box.querySelector('h2')?.focus({preventScroll:true})}
function tile(b){const t=btn('','bt',()=>go(b.id)),u=useOf(b);t.append(pic(b.id),el('b',null,b.n));if(u)t.append(el('small',{yes:'y',no:'n'}[u]||'c',USES[u][0]));return t}
const grid=l=>{const g=el('div','bgrid');l.forEach(b=>g.append(tile(b)));return g};
function safety(){const s=el('div','safe');s.append(el('b',null,'Any time you grind stone'),el('p',null,'Goggles, a fitted N95 or P100 mask, and water on the stone. Dry dust from quartz, agate and jasper can scar your lungs.'),el('p',null,'Keep water off the tool itself. Use the flex shaft, and plug into a GFCI outlet.'));return s}
function home(){
  box.append(el('h2',null,'Bit guide'),el('p','lead','Tap a picture to see what it is and how to use it.'));
  box.append(el('h3',null,'What are you trying to do?'));const j=el('div','jobs');JOBS.forEach(([t],i)=>{const b=btn(t,'',()=>{job=job===i?-1:i;const y=scrollY;draw();scrollTo(0,y);box.querySelectorAll('.jobs button')[i].focus({preventScroll:true})});b.setAttribute('aria-pressed',job===i);j.append(b)});box.append(j);
  if(JOBS[job]){const[t,ids,how,need]=JOBS[job],d=el('div','jbox');d.setAttribute('role','region');d.setAttribute('aria-label',t);d.append(el('p',null,how));if(ids.length)d.append(grid(ids.map(id=>B.find(b=>b.id===id))));if(need){const p=el('p');p.append(el('b',null,'What you’re missing: '),need);d.append(p)}box.append(d)}
  const c=el('details');c.append(el('summary',null,'What do the colors mean?'),el('p',null,'Feel it first. The same color means different things on a hard bit and a rubbery one, and brands don’t agree with each other.'));
  for(const[t,x]of[['Silver-gold and sparkly','Diamond grit. This is the one for rocks.'],['Hard and blue-green','Silicon carbide. Good on stone and glass, but slower than diamond.'],['Hard and orange, brown or pink','Usually aluminum oxide. It’s for metal, not rocks.'],['Soft and rubbery','The color is how fine it is. One brand’s pink is its finest, but there’s no shared chart, so go by the package.']]){const d=el('div','col');d.append(el('b',null,t),el('p',null,x));c.append(d)}
  box.append(c,safety());
  GROUPS.forEach(([k,t])=>{const l=B.filter(b=>b.g===k);if(l.length)box.append(el('h3',null,t),grid(l))});
  box.append(el('p','msg','Pictures are your own bits. Speeds are safe places to start. Never go over the speed printed on the package.'));
}
function page(b){
  const m=mine(b),u=useOf(b);box.append(btn('← All bits','',()=>{cur='';draw();scrollTo(0,y0)}));
  const h=el('div','bhead'),r=el('div'),n=el('h2',null,b.n);n.tabIndex=-1;r.append(n);if(u)r.append(el('span','verdict v-'+USES[u][1],USES[u][0]));if(m&&m.n!=null)r.append(el('p',null,`${m.name}: ${m.est?'about ':''}${m.n} in My tools`));h.append(pic(b.id),r);box.append(h,el('p',null,b.what));
  if(b.good)box.append(el('h3',null,b.g==='hold'?'Which one goes with what':'Good for'),list('ul',b.good));
  if(b.shapes){box.append(el('h3',null,'What each shape is for'));const g=el('div','bgrid');SHAPES.forEach(([k,t,x])=>{const d=el('div','bt');d.append(pic(k),el('b',null,t),el('small',null,x));g.append(d)});box.append(g)}
  if(b.how)box.append(el('h3',null,b.g==='check'?'How to find out':'How to use it'),list('ol',b.how));
  const dl=el('dl');for(const[k,t]of[['speed','Speed'],['water','Wet or dry'],['keep','Keep it away from'],['worn','It’s worn out when'],['on','Goes on']])if(b[k]){const d=el('div');d.append(el('dt',null,t),el('dd',null,b[k]));dl.append(d)}if(dl.children.length)box.append(dl);
  if(u==='yes'||u==='care')box.append(safety());else if(b.g!=='hold'&&b.g!=='check'){const s=el('div','safe');s.append(el('b',null,'Goggles on'),el('p',null,'Bits, chips and wires fly. Add a dust mask when you grind or sand.'));box.append(s)}
  const f=el('div','foot');if(m&&window.toolbox?.open)f.append(btn('See it in My tools','',()=>window.toolbox.open(b.t)));f.append(btn('Back to all bits','pri',()=>{cur='';draw();scrollTo(0,y0)}));box.append(f);
}
function draw(){if(!box)return;box.innerHTML='';const b=B.find(x=>x.id===cur);b?page(b):home()}
{const s=el('style');s.textContent=css;document.head.append(s)}
return{
  init(b){box=b;draw()},
  show(){if(!keep){cur='';y0=0}keep=false;draw()}, // every time the page opens
  has:t=>B.some(b=>b.t===t),
  open(t){const b=B.find(x=>x.t===t);if(!b)return;cur=b.id;y0=0;keep=true;location.hash='bits'}
};
})();
