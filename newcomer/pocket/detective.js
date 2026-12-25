/* detective.js  "Name that rock"
   A small, offline helper: simple questions in, three honest guesses out. No dependencies, no network, no Claude.

   HOW TO USE
     const d = detective.mount(element, {
       onPick(result){},   // the visitor tapped "This is my rock"
       onClose(){},        // the visitor tapped the X. No onClose, no X.
       start               // optional. true: skip the opening page. {colour:'green'}: skip it and start with these answers known.
     });
     d.destroy();  d.restart();
   result = {name, type, why, tests, id, manmade, confidence, care}
     name   'Pyrite', ready to use as a rock's name ('Mystery rock' if they save one we couldn't name)
     type   'Rock', 'Mineral / crystal' or 'Fossil'
     why    one or two plain sentences
     tests  list of strings, 'Magnet: sticks hard'. result.tests.join('. ') makes a note.
   STYLE: only these CSS variables, read from wherever you mount it. It draws in a shadow root, so page CSS can't leak in or out.
     --det-bg --det-card --det-ink --det-mute --det-line --det-acc --det-acc-ink --det-radius
     and, if those are missing, the app's own --bg --card --ink --mute --line --acc --acc-ink.

   SOURCES
     Checked December 2026. Hardness, streak, luster, cleavage and density:
       Handbook of Mineralogy (Mineralogical Society of America), handbookofmineralogy.org: azurite, baryte, beryl, bismuth, bornite,
         celestine, epidote, goethite, gold, graphite, kyanite, lazurite, malachite, rhodochrosite, rhodonite, sodalite, staurolite, sulphur, topaz
       University of Massachusetts Lowell, Mineral Identification Table (Prof. N. Eby), faculty.uml.edu/nelson_eby
       SUNY Potsdam, Mineral Identification Tables, geo.libretexts.org
       USGS, Natural Gemstones, pubs.usgs.gov/gip/gemstones/mineral.html: beryl, corundum, feldspar, garnet, jade, lapis, opal, peridot, quartz, topaz, tourmaline, turquoise
       Geology.com: Mohs scale and common objects, streak test, epidote, labradorite, magnesite, unakite, goldstone
       Minerals.net: turquoise, howlite, opal, gypsum (and desert rose, gypsum or barite)
       Wikipedia, Moissanite (silicon carbide)
     Rocks, and what fizzes:
       Nevada Bureau of Mines and Geology, The Rock Key, nbmg.unr.edu   (limestone and marble fizz in white vinegar)
       University of Arkansas, Rock Descriptions, cmase.uark.edu
       Geology.com, The Acid Test   (vinegar on calcite is weak and may need a magnifier, so "no bubbles" is weak evidence here)
     Lookalikes, fossils and safety:
       Washington University in St. Louis, and Arizona State University: slag and other "meteorwrongs"
       Kentucky Geological Survey: recognizing fossil bone
       International Gem Society: amber, salt water and the hot needle
       National Park Service Conserve O Gram 11/2: pyrite decay
       Virginia Energy, Geology and Mineral Resources: asbestos in serpentine and soapstone
       Rock & Gem, Dangerous Dust: malachite, tiger's eye, soapstone, serpentine
     How common each answer is ("~" and "?" in the table), the order of fossil marks and the look of shop stones are judgement, not measurement.
*/
(function(){
  'use strict';
  // ---------------------------------------------------------------------------------------------
  // The table. One line of text per property: a plain word is typical, "~" happens fairly often,
  // "?" happens now and then. h is the range of hardness you'd actually meet when scratching it.
  // Anything left out uses DEFAULTS. Colour words are the main colour of the piece.
  // ---------------------------------------------------------------------------------------------
  const DEFAULTS={kind:'rock crystal~ polished~',rub:'none',magnet:'none',heft:'normal',flash:'none',made:'none',fizz:'no'};
  const M='Mineral / crystal',R='Rock',F='Fossil';
  const E=[
  // ---- quartz family
  ['clear-quartz','Clear quartz',M,1.3,[7,7],{veins:'none',kind:'crystal polished~ rock?',shine:'glass',colour:'clear white?',through:'clear edges?',streak:'white',break:'curved',pattern:'plain patch?',shape:'six none~'},'The most common clear crystal there is. Hard, with six-sided points when it had room to grow.'],
  ['milky-quartz','Milky quartz',M,1.4,[7,7],{grain:'tiny sugar?',veins:'none colour?',kind:'rock crystal polished~',shine:'glass wax~',colour:'white grey? orange?',through:'edges none~',streak:'white',break:'curved grainy?',pattern:'plain patch?',shape:'none six~'},'White quartz, clouded by tiny bubbles of fluid. Creeks and road cuts are full of it.'],
  ['amethyst','Amethyst',M,1.3,[7,7],{veins:'none white~',kind:'crystal polished~',shine:'glass',colour:'purple pink?',through:'edges clear~',streak:'white',break:'curved',pattern:'plain bands? patch?',shape:'six none~'},'Purple quartz. Color is often patchy, strongest at the tips.','Long strong sun can fade it.'],
  ['citrine','Citrine, or amethyst heated to orange',M,.9,[7,7],{veins:'none white~',kind:'crystal polished~',shine:'glass',colour:'yellow orange brown?',through:'edges clear~',streak:'white',break:'curved',pattern:'plain patch?',shape:'six none~'},'Yellow to orange quartz. Most of what shops sell started out as amethyst and was heated.',null,'Citrine'],
  ['rose-quartz','Rose quartz',M,1.2,[7,7],{veins:'none white~',kind:'crystal rock~ polished',shine:'glass wax?',colour:'pink white?',through:'edges none?',streak:'white',break:'curved',pattern:'plain patch~',shape:'none'},'Cloudy pink quartz. Nearly always a lump, hardly ever a crystal with points.'],
  ['smoky-quartz','Smoky quartz',M,.9,[7,7],{veins:'none',kind:'crystal polished~',shine:'glass',colour:'brown grey black~',through:'clear edges~',streak:'white',break:'curved',pattern:'plain patch?',shape:'six none~'},'Brown to nearly black quartz. Hold it to a light and you can usually see through it.'],
  ['agate','Agate',M,1.4,[6.5,7],{grain:'tiny',veins:'white none~ colour~',kind:'rock polished crystal?',shine:'wax glass~ dull?',colour:'grey white~ brown~ orange~ red~ many~ blue? black?',through:'edges',streak:'white',break:'curved',pattern:'bands patch~ plain?',shape:'none lumps~'},'Very fine quartz laid down in curved bands. The rough outside can look like nothing much.'],
  ['dyed-agate','Dyed agate',M,.8,[6.5,7],{grain:'tiny',veins:'white none~ dark?',kind:'polished rock? crystal?',shine:'glass wax~',colour:'blue pink purple green~ red? black?',through:'edges none?',streak:'white',break:'curved',pattern:'bands plain? patch?',shape:'none',made:'dye'},'Real agate with the color added by people. Hot pink and electric blue are the giveaway.',null,null,1],
  ['carnelian','Carnelian',M,.8,[6.5,7],{grain:'tiny',veins:'none white?',kind:'rock polished',shine:'wax glass~',colour:'orange red brown?',through:'edges',streak:'white',break:'curved',pattern:'plain bands? patch~',shape:'none lumps?'},'Orange to red see-through quartz, with no obvious crystals. Glows when you hold it to a light.'],
  ['jasper','Jasper',R,1.4,[6.5,7],{grain:'tiny',veins:'none dark~ colour~ white?',kind:'rock polished',shine:'dull wax glass?',colour:'red brown yellow~ green~ many~ orange?',through:'none',streak:'white red?',break:'curved',pattern:'plain patch bands~',shape:'none'},'Hard, solid-colored, very fine quartz. No light gets through, even at the edges.'],
  ['flint','Chert or flint',R,1.3,[6.5,7],{grain:'tiny',veins:'none white~',kind:'rock polished?',shine:'wax dull glass?',colour:'grey brown black~ white~',through:'none edges~',streak:'white',break:'curved',pattern:'plain bands? patch~',shape:'none'},'A hard, smooth rock that breaks with razor edges. People made arrowheads from it.','Broken edges are as sharp as glass.','Chert'],
  ['tigers-eye','Tiger’s eye',M,1,[6.5,7],{veins:'none dark~',kind:'polished rock?',shine:'silk glass~',colour:'brown gold yellow~ blue? red?',through:'none',streak:'white brown?',break:'splinter curved?',pattern:'fibres bands~',shape:'none',flash:'band'},'Gold and brown fibers turned to quartz. A band of light slides across it as you tilt it.','Fine to handle. Never cut, grind or sand it without water and proper dust protection.'],
  ['aventurine','Green aventurine',M,.9,[6.5,7],{grain:'tiny sugar~',veins:'none',kind:'polished rock~',shine:'glass wax~',colour:'green blue? orange?',through:'edges none~',streak:'white',break:'grainy curved~',pattern:'plain patch~ speckle?',shape:'none',flash:'sparkle none~'},'Green quartz with tiny flakes of mica that wink when you turn it.'],
  ['opal','Opal',M,.6,[5,6.5],{grain:'tiny',veins:'none dark?',kind:'rock polished crystal?',shine:'wax glass',colour:'white blue~ many~ orange? pink? clear?',through:'edges none? clear?',streak:'white',break:'curved',pattern:'plain patch~',shape:'none lumps?',heft:'normal light~',flash:'inner none'},'Soft-looking and milky. Only some opal has the famous rainbow flashes.','Heat, drying out and long soaks can crack it.'],
  // ---- soft and medium minerals
  ['calcite','Calcite',M,1.3,[3,3],{veins:'none',kind:'crystal rock? polished?',shine:'glass silk?',colour:'white clear orange~ yellow~ green? pink? blue? brown?',through:'edges clear~',streak:'white',break:'lean',pattern:'plain bands? patch?',shape:'box six? none~',fizz:'yes no~'},'Common, soft and glassy. Breaks into leaning blocks, like a box someone sat on.'],
  ['fluorite','Fluorite',M,1.2,[4,4],{veins:'none colour~ white?',kind:'crystal polished',shine:'glass',colour:'purple green blue~ clear? yellow~ many~ pink?',through:'clear edges',streak:'white',break:'lean',pattern:'plain bands~',shape:'cube octa none?',heft:'normal heavy~'},'Glassy and colorful, but much softer than quartz. Grows as cubes and splits into eight-sided pieces.','Keep it out of tumblers with hard stones, and away from strong sun.'],
  ['gypsum','Gypsum (selenite or satin spar)',M,1.2,[1.8,2.2],{veins:'none',kind:'crystal rock~ polished?',shine:'silk glass~ dull?',colour:'white clear~ orange? brown? grey?',through:'edges clear~',streak:'white',break:'sheets splinter~',pattern:'fibres plain layers?',shape:'needle plates box~ none?',rub:'none dust~',flash:'none band~',heft:'normal light?'},'So soft a fingernail marks it. Selenite is clear and glassy. Satin spar is the silky white sort.','Water damages it. Wipe it with a dry cloth.','Selenite (gypsum)'],
  ['desert-rose','Desert rose',M,.6,[2,3.3],{grain:'sugar',veins:'none',kind:'crystal rock~',shine:'dull silk~',colour:'brown orange~ white~ pink? red?',through:'none edges?',streak:'white',break:'sheets grainy',pattern:'sand plain~',shape:'petals',rub:'sand none~',heft:'normal heavy~'},'Flat crystals grown in sand like the petals of a rose. Usually gypsum. The heavy ones are barite.','Water damages the gypsum kind. Dust it with a dry brush.'],
  ['halite','Halite (rock salt)',M,.5,[2.2,2.6],{kind:'crystal',shine:'glass wax~',colour:'clear white pink orange~ blue? grey?',through:'clear edges',streak:'white',break:'steps',pattern:'plain',shape:'cube none~',rub:'none soap~',heft:'normal light~'},'The same stuff as table salt, in cubes. Pink “Himalayan” salt is this.','Water dissolves it. Keep it dry.','Halite'],
  ['barite','Barite',M,.6,[3,3.5],{kind:'crystal rock~',shine:'glass silk',colour:'white brown~ blue? yellow~ clear~ grey?',through:'edges none~ clear?',streak:'white',break:'sheets steps',pattern:'plain layers?',shape:'plates box~ petals?',heft:'heavy'},'Pale and glassy, and oddly heavy. Weight is the clue.'],
  ['celestite','Celestite',M,.6,[3,3.5],{kind:'crystal',shine:'glass silk?',colour:'blue white~ clear? grey?',through:'clear edges',streak:'white',break:'sheets steps',pattern:'plain',shape:'box plates~',heft:'heavy normal~'},'Pale sky-blue crystals, usually lining a hollow rock. Fragile and heavier than it looks.','Soft and brittle. Keep it out of strong sun.'],
  ['sulfur','Sulfur',M,.5,[1.5,2.5],{kind:'crystal rock~',shine:'wax glass dull~',colour:'yellow',through:'edges none~ clear?',streak:'yellow white',break:'curved grainy~',pattern:'plain',shape:'octa none lumps?',rub:'none dust~',heft:'normal light~'},'Bright lemon yellow, brittle and soft, with a faint smell of struck matches.','Keep it away from heat and flames. The fumes are harmful. Wash your hands after handling it.'],
  // ---- shiny as metal
  ['pyrite','Pyrite (fool’s gold)',M,1.3,[6,6.5],{veins:'none',kind:'crystal rock~ polished?',shine:'metal',colour:'gold brown? silver?',through:'none',streak:'black',break:'grainy curved~',pattern:'plain',shape:'cube lumps? none~ octa?',heft:'heavy'},'Brassy, hard and often in perfect cubes. It fools people, but gold is soft and pyrite is not.','Keep it dry. Damp pyrite can crumble and leave acid behind. Wash your hands after handling it.','Pyrite'],
  ['peacock','Peacock ore (chalcopyrite or bornite)',M,.8,[3,4],{veins:'none colour~',kind:'rock crystal',shine:'metal',colour:'gold many brown? purple~ blue?',through:'none',streak:'black green~',break:'grainy',pattern:'plain patch~',shape:'none lumps?',heft:'heavy normal?'},'Copper ore. Brassy or coppery where it’s freshly broken, and rainbow on top. Shop pieces are often treated with acid to bring the colors out.','Wash your hands after handling it. Keep it dry.','Peacock ore'],
  ['galena','Galena',M,.8,[2.5,2.8],{veins:'none',kind:'crystal rock~',shine:'metal',colour:'silver grey',through:'none',streak:'black',break:'steps',pattern:'plain',shape:'cube octa? none~',heft:'heavy'},'Silver cubes that feel far too heavy. It’s the main ore of lead.','Contains lead. Don’t scratch, grind or lick it, keep it away from children, and wash your hands.'],
  ['magnetite','Magnetite',M,.8,[5.5,6.5],{grain:'tiny sugar~',veins:'none',kind:'rock crystal~',shine:'metal dull~',colour:'black grey~',through:'none',streak:'black',break:'grainy curved?',pattern:'plain',shape:'octa none',heft:'heavy',magnet:'strong'},'Black, heavy and strongly magnetic. Black sand in a gold pan is mostly this.'],
  ['hematite','Hematite',M,1.1,[5,6],{grain:'tiny sugar?',veins:'none',kind:'rock crystal? polished',shine:'metal dull~',colour:'silver grey red~ black~ brown~',through:'none',streak:'red',break:'grainy curved?',pattern:'plain layers? glitter?',shape:'none lumps plates~',heft:'heavy',rub:'none dust~',magnet:'none weak~'},'Iron ore. It may be silver, black or rusty, but its powder is always red-brown.','The red powder stains skin and cloth.'],
  ['limonite','Limonite or goethite (rusty iron)',M,.8,[2,5.5],{grain:'tiny',kind:'rock',shine:'dull metal? silk?',colour:'brown yellow~ orange~ black~',through:'none',streak:'brown',break:'grainy splinter?',pattern:'plain layers? holes~ fibres?',shape:'none lumps~ cube?',heft:'normal heavy~',rub:'dust none~'},'Natural rust. Brown to yellow, with a mustard-brown streak.',null,'Limonite'],
  ['gold','Gold',M,.35,[2.5,3],{kind:'rock crystal?',shine:'metal',colour:'gold',through:'none',streak:'yellow',break:'grainy',pattern:'plain',shape:'none lumps~',heft:'heavy'},'Buttery yellow from every angle, very heavy, and it bends instead of shattering.'],
  ['copper','Native copper',M,.5,[2.5,3],{kind:'rock crystal~ polished?',shine:'metal',colour:'orange brown red~ green~',through:'none',streak:'yellow red?',break:'grainy splinter?',pattern:'plain',shape:'none needle?',heft:'heavy'},'Real copper metal, in twisted lumps and sheets. Brown or green outside, bright penny color where scratched.','Wash your hands after handling it.'],
  ['graphite','Graphite',M,.4,[1,2],{kind:'rock',shine:'metal dull~',colour:'grey black silver~',through:'none',streak:'black',break:'sheets',pattern:'plain layers?',shape:'none plates~',rub:'soap dust~',heft:'normal light~'},'What pencil “lead” is made of. Slippery, very soft, and it writes on paper.'],
  ['bismuth','Bismuth crystal (grown by people)',M,.6,[2,2.5],{kind:'crystal',shine:'metal',colour:'many silver?',through:'none',streak:'white black?',break:'steps',pattern:'plain layers?',shape:'stairs cube?',heft:'heavy',made:'none'},'Rainbow metal staircases. The element is natural, but crystals like these are grown from melted metal.','Soft and brittle. Handle it gently.','Bismuth',1],
  ['carborundum','Silicon carbide, sold as “carborundum”',M,.25,[9,9.5],{kind:'crystal',shine:'metal glass',colour:'many black~ blue?',through:'none',streak:'white',break:'curved grainy',pattern:'glitter plain holes?',shape:'plates needle?',flash:'none sparkle~',heft:'normal'},'Glittering black and rainbow shards, made in a furnace. Shops sometimes sell it as if it were natural.','Edges are very sharp.','Silicon carbide',1],
  // ---- micas and other flat ones
  ['muscovite','Muscovite mica',M,1,[2,3],{kind:'crystal rock~',shine:'silk glass~ metal?',colour:'silver clear white~ brown~ yellow? gold? green?',through:'clear edges',streak:'white',break:'sheets',pattern:'layers glitter plain?',shape:'plates',rub:'flake'},'Silvery sheets you can peel like pages. Thin ones are clear and springy.'],
  ['biotite','Black mica (biotite)',M,.8,[2.5,3],{kind:'crystal rock~',shine:'silk glass metal?',colour:'black brown gold?',through:'edges none',streak:'white',break:'sheets',pattern:'layers glitter plain?',shape:'plates',rub:'flake'},'Dark mica that peels into thin, bendy sheets.',null,'Biotite'],
  // ---- feldspars
  ['k-feldspar','Pink or white feldspar',M,1.1,[6,6.5],{veins:'none white~',kind:'crystal rock',shine:'glass silk~ dull~',colour:'pink white orange~ grey? brown?',through:'none edges~',streak:'white',break:'steps',pattern:'plain patch~',shape:'box none~'},'The most common mineral in the ground. Flat shiny faces meeting at nearly square corners.',null,'Feldspar'],
  ['amazonite','Amazonite',M,.7,[6,6.5],{veins:'white none~',kind:'crystal polished',shine:'glass silk~',colour:'green blue',through:'none edges~',streak:'white',break:'steps',pattern:'patch plain~',shape:'box none~'},'Blue-green feldspar, often with fine white streaks through it.'],
  ['labradorite','Labradorite',M,.9,[6,6.5],{veins:'none dark~',kind:'polished rock~ crystal?',shine:'glass silk?',colour:'grey blue~ green~ black~',through:'none edges~',streak:'white',break:'steps',pattern:'plain patch~',shape:'none box?',flash:'inner'},'Plain gray until you tilt it. Then sheets of blue and gold light up inside.'],
  ['moonstone','Moonstone',M,.7,[6,6.5],{veins:'none',kind:'polished crystal~',shine:'glass silk',colour:'white clear~ orange~ grey~',through:'edges clear?',streak:'white',break:'steps',pattern:'plain',shape:'none box~',flash:'inner band~'},'Pale feldspar with a soft glow that floats under the surface.'],
  // ---- hard and gemmy
  ['garnet','Garnet',M,1.1,[6.5,7.5],{veins:'none',kind:'crystal polished~ rock?',shine:'glass wax?',colour:'red black~ brown~ orange? green? purple?',through:'edges none~',streak:'white',break:'curved grainy~',pattern:'plain',shape:'ball none~',heft:'heavy normal~'},'Dark red and hard, often a rounded ball with lots of flat faces.'],
  ['black-tourmaline','Black tourmaline',M,1,[7,7.5],{kind:'crystal polished~ rock?',shine:'glass',colour:'black brown?',through:'none',streak:'white',break:'curved grainy splinter?',pattern:'plain',shape:'groove needle?'},'Black sticks with grooves running lengthwise. Cut across, they look like rounded triangles.'],
  ['tourmaline','Pink or green tourmaline',M,.6,[7,7.5],{veins:'none',kind:'crystal polished~',shine:'glass',colour:'green pink many~ blue? red?',through:'clear edges',streak:'white',break:'curved grainy',pattern:'plain bands?',shape:'groove needle~'},'Colored sticks with grooves running lengthwise. “Watermelon” pieces are pink inside and green outside.',null,'Tourmaline'],
  ['beryl','Beryl (emerald, aquamarine)',M,.8,[7.5,8],{veins:'none white?',kind:'crystal polished~',shine:'glass wax?',colour:'green blue yellow~ white~ pink? clear?',through:'edges clear~ none?',streak:'white',break:'curved grainy',pattern:'plain patch?',shape:'sixflat none?'},'Six-sided columns with a flat top. Gem-mine “emeralds” are often cloudy green beryl.',null,'Beryl'],
  ['corundum','Ruby or sapphire (corundum)',M,.9,[9,9],{veins:'none dark~',kind:'crystal polished~ rock~',shine:'glass dull~ silk?',colour:'red pink blue~ grey~ purple~ brown?',through:'edges none~',streak:'white',break:'lean grainy',pattern:'plain',shape:'sixflat none~ plates?',heft:'heavy'},'Harder than anything else you’ll find. Rough ones look like dull six-sided barrels.',null,'Corundum'],
  ['topaz','Topaz',M,.6,[8,8],{veins:'none',kind:'crystal polished~',shine:'glass',colour:'clear yellow~ blue~ orange~ brown? white~ pink?',through:'clear edges?',streak:'white',break:'sheets curved~',pattern:'plain',shape:'box groove? none~',heft:'heavy normal'},'Hard and glassy. Splits flat across, where quartz breaks in curves. Bright blue ones are nearly always treated.','It can split along a flat plane if dropped.'],
  ['peridot','Peridot or olivine',M,.7,[6.5,7],{grain:'sugar big~',veins:'none',kind:'crystal rock~ polished?',shine:'glass',colour:'green yellow?',through:'clear edges',streak:'white',break:'curved grainy',pattern:'plain sand',shape:'none box?',heft:'normal heavy~'},'Olive green and glassy, usually in a mass of small grains, often inside black lava.',null,'Peridot'],
  ['epidote','Epidote',M,.6,[6,7],{kind:'crystal rock',shine:'glass silk?',colour:'green brown? black?',through:'edges none~ clear?',streak:'white',break:'sheets splinter~ grainy~',pattern:'plain patch~ fibres?',shape:'groove needle none~',heft:'normal heavy~'},'Pistachio-green crystals or crusts, common along cracks in old rock.'],
  ['kyanite','Kyanite',M,.7,[4.5,7],{veins:'none white~',kind:'crystal',shine:'glass silk',colour:'blue white? grey~ green~ black?',through:'edges none? clear~',streak:'white',break:'sheets splinter',pattern:'fibres plain~ patch~',shape:'needle',heft:'normal heavy~'},'Blue blades, like flat straws. A steel nail scratches it along the blade but not across.'],
  ['staurolite','Staurolite (fairy stone)',M,.6,[7,7.5],{kind:'crystal rock~',shine:'dull glass~ wax?',colour:'brown black~ red?',through:'none',streak:'white',break:'grainy curved?',pattern:'plain',shape:'cross box',heft:'normal heavy~'},'Brown six-sided crystals that sometimes grow through each other in a cross.',null,'Staurolite'],
  ['hornblende','Hornblende',M,.7,[5,6],{kind:'crystal rock',shine:'glass silk~ dull?',colour:'black green~',through:'none edges?',streak:'white green? brown?',break:'splinter lean~',pattern:'plain fibres?',shape:'box needle none~',heft:'normal heavy~'},'Black to dark green, with shiny splintery faces. The dark bits in many speckled rocks.'],
  // ---- strong colours
  ['cinnabar','Cinnabar',M,.3,[2,2.5],{veins:'white none',kind:'crystal rock~',shine:'glass dull~ metal~',colour:'red',through:'none edges~',streak:'red',break:'steps grainy~',pattern:'patch plain~',shape:'none box~',heft:'heavy',rub:'none dust~'},'Bright red and very heavy for its size. It’s the main ore of mercury.','Contains mercury. Don’t scratch, heat, grind or wash it. Keep it in a closed box away from children, and wash your hands.'],
  ['malachite','Malachite',M,.9,[3.5,4],{grain:'tiny',veins:'dark none~',kind:'rock polished crystal?',shine:'silk dull~ glass',colour:'green',through:'none',streak:'green',break:'splinter grainy curved?',pattern:'bands fibres? plain~',shape:'lumps none needle?',heft:'heavy normal~',rub:'none dust?',fizz:'yes no~'},'Rich green with darker rings. A copper mineral.','The dust is harmful. Never sand or cut it dry. Wash your hands after handling it. No acids or long soaks.'],
  ['azurite','Azurite',M,.6,[3.5,4],{veins:'colour none',kind:'crystal rock polished?',shine:'glass dull~',colour:'blue',through:'none edges?',streak:'blue',break:'grainy curved',pattern:'plain patch~',shape:'plates box~ lumps~ none~',heft:'heavy normal~',rub:'none dust~',fizz:'yes no~'},'Deep ink blue, often with green malachite beside it.','The dust is harmful. Wash your hands after handling it. Keep it out of heat, strong light and water.'],
  ['turquoise','Turquoise',M,.8,[5,6],{grain:'tiny',veins:'dark none~',kind:'polished rock',shine:'wax dull~ glass?',colour:'blue green',through:'none',streak:'white green?',break:'curved grainy',pattern:'patch plain',shape:'none lumps~',rub:'none dust?'},'Sky blue to green and waxy, often with a dark web of lines.','Keep oils, soap and heat off it. Much of what’s sold is another stone, dyed.'],
  ['howlite','Howlite or magnesite, white or dyed',M,.9,[3.5,4.5],{grain:'tiny',veins:'dark none?',kind:'polished rock?',shine:'wax dull glass~',colour:'white blue green? red? purple?',through:'none',streak:'white blue?',break:'grainy curved?',pattern:'patch plain?',shape:'none lumps?',made:'none dye~'},'A soft white stone with thin gray veins. Often dyed blue and sold as turquoise.','Water and rubbing alcohol can lift the dye.','Howlite'],
  ['lapis','Lapis lazuli',R,.8,[5,5.5],{grain:'tiny sugar~',veins:'gold white~',kind:'polished rock',shine:'wax dull~ glass~',colour:'blue',through:'none',streak:'blue white~',break:'grainy',pattern:'patch speckle glitter?',shape:'none'},'Deep blue, with gold flecks of pyrite and patches of white calcite.','Keep acids, soap and long soaks away from it.'],
  ['sodalite','Sodalite',M,.8,[5.5,6],{grain:'tiny big?',veins:'white none?',kind:'polished rock',shine:'glass wax~ dull?',colour:'blue',through:'none edges~',streak:'white',break:'grainy curved~',pattern:'patch plain~',shape:'none'},'Royal blue with white veins. Looks like lapis without the gold flecks.'],
  ['rhodonite','Rhodonite',M,.7,[5.5,6.5],{grain:'tiny sugar~',veins:'dark none?',kind:'polished rock',shine:'glass silk~ dull~',colour:'pink red~',through:'none edges?',streak:'white',break:'steps grainy',pattern:'patch plain?',shape:'none box?',heft:'heavy normal'},'Rose pink with black veins and patches.'],
  ['rhodochrosite','Rhodochrosite',M,.5,[3.5,4],{veins:'white none~',kind:'polished crystal rock~',shine:'glass silk~',colour:'pink red~ orange?',through:'edges none~',streak:'white',break:'lean grainy?',pattern:'bands plain~',shape:'box lumps~ none~',heft:'heavy normal',fizz:'no'},'Pink with wavy white bands, like raspberry ripple.','Soft. Keep acids off it, and wash your hands after handling rough pieces.'],
  ['soapstone','Soapstone or talc',R,.8,[1,2.4],{grain:'tiny sugar?',veins:'none dark?',kind:'rock polished?',shine:'silk wax dull~',colour:'grey green white~ brown? black?',through:'none edges~',streak:'white',break:'sheets grainy',pattern:'plain patch~',shape:'none',rub:'soap'},'Feels like a dry bar of soap, and a fingernail marks it.','Never grind, sand or carve it dry. Some deposits contain asbestos.','Soapstone'],
  ['serpentine','Serpentine',R,.8,[2.5,5],{grain:'tiny',veins:'dark colour~ white? none~',kind:'rock polished',shine:'wax silk~ dull~',colour:'green black~ yellow~ brown?',through:'none edges~',streak:'white',break:'grainy splinter~ curved~',pattern:'patch plain~ fibres? layers?',shape:'none',rub:'soap none',magnet:'none weak~'},'Mottled snake-green, smooth and waxy.','Some serpentine holds asbestos. If you see silky fibers, don’t break, scratch, brush or cut it.'],
  ['jade','Jade',R,.5,[6,7],{grain:'tiny',veins:'none dark?',kind:'polished rock',shine:'wax glass~ dull~',colour:'green white~ black~ grey? brown? purple?',through:'edges none~',streak:'white',break:'splinter grainy',pattern:'plain patch~',shape:'none',heft:'normal heavy~'},'Tough, smooth and waxy. Much of what’s sold as jade is serpentine or another green stone.'],
  ['unakite','Unakite',R,.7,[6,7],{grain:'big sugar~',veins:'colour',kind:'rock polished',shine:'dull glass',colour:'many green~ pink~',through:'none',streak:'white',break:'grainy',pattern:'speckle patch',shape:'none'},'Granite turned pink and pistachio green. Easy to spot once you’ve seen one.'],
  // ---- rocks born from fire
  ['granite','Granite',R,1.4,[6,7],{grain:'big',veins:'none',kind:'rock polished~',shine:'dull glass',colour:'grey pink white~ many~ orange?',through:'none',streak:'white',break:'grainy',pattern:'speckle',shape:'none'},'Speckled all over with interlocking crystals, big enough to see: gray glass, pink or white blocks, black flecks.'],
  ['gabbro','Gabbro or diorite',R,.8,[5.3,6.5],{grain:'big sugar~',kind:'rock polished?',shine:'dull glass',colour:'black grey',through:'none',streak:'white',break:'grainy',pattern:'speckle plain?',shape:'none',heft:'normal heavy',magnet:'none weak~'},'Dark, or black and white, speckled rock. Like granite without the pink or the glassy gray bits.',null,'Gabbro'],
  ['basalt','Basalt',R,1.3,[5,6.5],{grain:'tiny',veins:'none white?',kind:'rock',shine:'dull',colour:'black grey brown?',through:'none',streak:'white',break:'grainy curved?',pattern:'plain holes~ spots~',shape:'none',heft:'normal heavy~',magnet:'none weak'},'Dark, heavy, fine-grained lava. Sometimes dotted with gas holes.'],
  ['scoria','Scoria (lava rock)',R,.9,[5,6.5],{grain:'tiny',kind:'rock',shine:'dull glass?',colour:'black red brown',through:'none',streak:'white red~',break:'grainy',pattern:'holes',shape:'none',heft:'light normal',magnet:'none weak~'},'Dark lava full of holes. The red kind is used in gardens and barbecues.',null,'Scoria'],
  ['pumice','Pumice',R,.8,[5,6],{grain:'tiny',kind:'rock',shine:'dull silk?',colour:'white grey brown? pink?',through:'none',streak:'white',break:'grainy',pattern:'holes fibres?',shape:'none',heft:'light',rub:'sand none dust~'},'Frothy pale volcanic glass, so light that it usually floats.'],
  ['obsidian','Obsidian',R,1.2,[5,5.5],{grain:'tiny',veins:'none white~',kind:'rock polished crystal?',shine:'glass',colour:'black brown~ grey? many?',through:'edges none',streak:'white',break:'curved',pattern:'plain bands? spots~',shape:'none',flash:'none inner?'},'Natural volcanic glass. Breaks in smooth curved scoops, and thin edges let light through.','Broken edges are sharper than a knife.'],
  ['rhyolite','Rhyolite',R,.7,[6,7],{grain:'tiny sugar~',veins:'none colour~',kind:'rock polished~',shine:'dull wax?',colour:'pink grey brown~ orange~ red~ many?',through:'none',streak:'white',break:'grainy curved~',pattern:'bands spots plain~ patch~ holes?',shape:'none'},'Pale, fine-grained lava, often with flowing stripes or little crystals dotted through it.'],
  // ---- rocks made of bits
  ['limestone','Limestone',R,1.4,[3,3.5],{grain:'tiny sugar?',veins:'none white~',kind:'rock life~',shine:'dull',colour:'grey white brown~ black?',through:'none',streak:'white',break:'grainy curved?',pattern:'plain layers~ holes? pebbles?',shape:'none',rub:'none dust~',fizz:'yes no~'},'Plain, pale and quite soft. Often full of bits of old shell if you look closely.'],
  ['chalk','Chalk',R,.6,[1,3],{grain:'tiny',kind:'rock',shine:'dull',colour:'white grey?',through:'none',streak:'white',break:'grainy',pattern:'plain',shape:'none',rub:'dust',heft:'normal light~',fizz:'yes'},'Soft white limestone that comes off on your hands.'],
  ['travertine','Travertine or banded calcite (“onyx”)',R,.8,[3,3.5],{grain:'tiny sugar~',veins:'white dark? none~ colour~',kind:'rock polished crystal?',shine:'dull glass silk~ wax~',colour:'brown white orange~ green~ yellow~ many?',through:'none edges',streak:'white',break:'grainy lean~',pattern:'bands holes~',shape:'none lumps~',fizz:'yes no~'},'Layered stone from springs and caves. Sold carved, as “Mexican onyx”.','Never collect it in a cave. Keep acids and vinegar off polished pieces.','Travertine'],
  ['sandstone','Sandstone',R,1.4,[2,6.5],{grain:'sugar big?',kind:'rock',shine:'dull',colour:'brown red~ yellow~ white~ grey~ orange~ pink~',through:'none',streak:'white red? brown~',break:'grainy',pattern:'sand layers~ bands?',shape:'none',rub:'sand none~'},'Sand glued into rock. Feels like sandpaper, and grains often rub off.'],
  ['shale','Shale or mudstone',R,1.2,[2,3.3],{grain:'tiny',kind:'rock',shine:'dull',colour:'grey black brown red~ green?',through:'none',streak:'white brown~ black?',break:'sheets',pattern:'layers plain~',shape:'none',rub:'dust none flake~'},'Hardened mud. Splits into thin, dull, crumbly layers.',null,'Shale'],
  ['conglomerate','Conglomerate or breccia',R,.9,[3,7],{grain:'big',kind:'rock polished?',shine:'dull',colour:'many brown grey red?',through:'none',streak:'white',break:'grainy',pattern:'pebbles',shape:'none',rub:'none sand~'},'Pebbles or sharp chunks cemented together, like natural concrete.',null,'Conglomerate'],
  ['coal','Coal',R,.8,[1,2.5],{grain:'tiny',kind:'rock',shine:'glass dull wax~ metal?',colour:'black',through:'none',streak:'black',break:'steps grainy curved~',pattern:'plain layers bands?',shape:'none',rub:'dust none~',heft:'light'},'Black, light, and it leaves your fingers dirty. Squashed ancient swamp plants.','Wash your hands after handling it.'],
  // ---- rocks changed by heat and squeezing
  ['slate','Slate',R,1.1,[3,5],{grain:'tiny',veins:'none white?',kind:'rock',shine:'dull silk~',colour:'grey black green~ red~ purple~',through:'none',streak:'white',break:'sheets',pattern:'layers plain~',shape:'none',rub:'none'},'Splits into flat, strong sheets and clinks when tapped. Roofs and blackboards were made of it.'],
  ['schist','Mica schist',R,1.1,[2.5,6],{grain:'sugar big~ tiny?',kind:'rock',shine:'silk metal~ glass?',colour:'silver grey brown~ gold? black~ green~',through:'none',streak:'white',break:'sheets',pattern:'glitter layers spots~',shape:'none',rub:'flake none~',flash:'none sparkle~'},'Glittery, wavy and flaky, all shining mica. Sometimes with garnets stuck in it.',null,'Schist'],
  ['gneiss','Gneiss',R,1.1,[6,7],{grain:'big sugar~',veins:'white none dark',kind:'rock polished?',shine:'dull glass',colour:'grey many~ pink~ white~ black~',through:'none',streak:'white',break:'grainy',pattern:'bands layers~ speckle~',shape:'none'},'Speckled like granite, but pulled into light and dark stripes. You say it “nice”.'],
  ['marble','Marble',R,1,[3,3.5],{grain:'sugar big~ tiny?',veins:'dark none~ colour?',kind:'rock polished crystal?',shine:'glass dull~ silk~',colour:'white grey~ pink~ green?',through:'none edges~',streak:'white',break:'grainy lean?',pattern:'patch plain sand?',shape:'none',rub:'none sand?',fizz:'yes no~'},'Limestone cooked into a sugary mass of sparkling grains. Much softer than it looks.','Vinegar and lemon juice eat into the polish.'],
  ['quartzite','Quartzite',R,1.1,[6.5,7],{grain:'sugar tiny~',veins:'none colour?',kind:'rock polished~',shine:'glass dull~ wax?',colour:'white grey pink~ brown~ red~ yellow?',through:'none edges~',streak:'white',break:'grainy curved',pattern:'sand plain layers? bands?',shape:'none',rub:'none'},'Sandstone cooked until the grains fused. Sugary and sparkly, but nothing rubs off.'],
  // ---- fossils
  ['petrified-wood','Petrified wood',F,1.1,[6.5,7],{grain:'tiny',veins:'dark~ colour~ none~ white~',marks:'grain rings~',kind:'life rock polished~',shine:'dull wax glass~',colour:'brown many~ grey~ red~ yellow~ black? orange?',through:'none edges?',streak:'white',break:'splinter curved',pattern:'bands fibres layers~',shape:'none',life:'wood'},'Wood turned to stone, grain, rings and all. Heavy, cold and hard.'],
  ['shell-fossil','Fossil shell (clam or brachiopod)',F,1.2,[3,5],{marks:'fan rings~ smooth?',kind:'life rock?',shine:'dull silk?',colour:'grey brown white~ black?',through:'none',streak:'white',break:'grainy',pattern:'layers? plain',shape:'none',life:'shell',fizz:'yes no~'},'A ribbed shell or its print. Clams and brachiopods look alike, and both are common.',null,'Fossil shell'],
  ['ammonite','Ammonite',F,.9,[3.5,6],{veins:'none',marks:'rooms rings',kind:'life polished?',shine:'dull glass~ silk~ metal?',colour:'brown grey many? black~ gold? white?',through:'none edges?',streak:'white',break:'grainy',pattern:'plain patch bands?',shape:'none',life:'coil',flash:'none inner?'},'A flat coil with ribs or wiggly lines, and walled rooms inside. A distant cousin of squid.'],
  ['snail-fossil','Fossil snail',F,.6,[3,6],{marks:'smooth rings~',kind:'life',shine:'dull',colour:'grey brown white',through:'none',streak:'white',break:'grainy',pattern:'plain',shape:'none',life:'spire'},'A shell that winds up to a point, like an ice cream cone.',null,'Fossil snail'],
  ['orthoceras','Orthoceras',F,.6,[3,3.5],{veins:'white',marks:'rooms smooth?',kind:'life polished',shine:'glass dull~',colour:'black grey',through:'none',streak:'white',break:'grainy',pattern:'spots patch',shape:'none',life:'cone',fizz:'yes no~'},'A straight, tapering white shell in black limestone, divided into rooms. Usually polished, from Morocco.'],
  ['crinoid','Crinoid stem (sea lily)',F,1,[3,3.5],{marks:'rings pores?',kind:'life rock?',shine:'dull glass?',colour:'grey white brown',through:'none edges?',streak:'white',break:'grainy lean~',pattern:'plain',shape:'none',life:'disc',fizz:'yes no~'},'Little discs like stacked coins or beads with a hole. Pieces of a sea animal’s stalk.',null,'Crinoid'],
  ['coral','Fossil coral',F,1,[3,7],{marks:'pores fan~',kind:'life rock~ polished~',shine:'dull glass~ wax?',colour:'grey white brown~ pink? red? black?',through:'none edges?',streak:'white',break:'grainy',pattern:'holes patch?',shape:'none lumps?',life:'honeycomb cone?'},'A pattern of small cups, stars or honeycomb. Petoskey stone is one kind.','Leave living reefs and beach coral where they are. Taking coral is often illegal.'],
  ['trilobite','Trilobite',F,.7,[3,4.5],{marks:'lobes rings~',kind:'life',shine:'dull glass?',colour:'black brown grey',through:'none',streak:'white',break:'grainy sheets~',pattern:'plain',shape:'none',life:'bug'},'A ribbed sea bug with a head, a body in three lobes and a tail. Fakes are common in shops.'],
  ['shark-tooth','Fossil shark tooth',F,1,[4,5.5],{marks:'edge smooth~',kind:'life',shine:'glass dull~ wax~',colour:'black grey brown~ white~ blue?',through:'none',streak:'white',break:'curved grainy',pattern:'plain',shape:'none',life:'tooth'},'A glossy blade with a rougher root. Black and gray ones are old, and plain white ones may be recent.',null,'Shark tooth'],
  ['bone','Fossil bone',F,.8,[4,7],{marks:'pores grain~ smooth?',kind:'life rock~ polished?',shine:'dull wax? glass?',colour:'brown black~ grey~ white~ many? red?',through:'none',streak:'white brown?',break:'splinter grainy',pattern:'holes fibres~',shape:'none',life:'bone',heft:'normal heavy~'},'Look for tiny sponge-like holes on a broken end. Fossil bone is heavier than fresh bone.','On public land, leave bones where they are and tell a ranger or museum. If it might be human, don’t touch it, and call the police.'],
  ['leaf-fossil','Leaf or fern fossil',F,.8,[2,4],{marks:'veins',kind:'life rock?',shine:'dull silk?',colour:'grey black brown red?',through:'none',streak:'white',break:'sheets',pattern:'layers plain',shape:'none',life:'leaf',rub:'none dust~ flake~'},'A flat print of a plant between layers of shale. You can see veins.',null,'Leaf fossil'],
  ['dendrites','Dendrites (looks like a plant, isn’t)',M,.5,[2.5,7],{grain:'tiny',veins:'dark',marks:'veins',kind:'rock life polished~',shine:'dull glass?',colour:'white brown grey~ yellow~',through:'none edges?',streak:'white',break:'sheets grainy',pattern:'ferny',shape:'none',life:'branch leaf?'},'Black, ferny manganese or iron stains that grew along a crack. Never alive, but often mistaken for moss.',null,'Dendrites'],
  ['stromatolite','Stromatolite',F,.4,[3,7],{marks:'smooth grain~ rings~',kind:'life rock polished~',shine:'dull glass~',colour:'brown grey red~ green~ many~',through:'none',streak:'white red?',break:'grainy',pattern:'bands layers~',shape:'none',life:'wavy'},'Wavy, stacked domes built by mats of microbes. Among the oldest signs of life.'],
  ['amber','Amber',F,.7,[2,2.5],{grain:'tiny',kind:'rock polished crystal? life?',shine:'wax glass',colour:'orange yellow brown~',through:'clear edges',streak:'white',break:'curved',pattern:'plain patch?',shape:'none lumps~',rub:'warm',heft:'light',made:'none bubbles?'},'Fossil tree sap. Warm to the touch and so light it floats in very salty water.','Keep it away from heat, alcohol and perfume. Skip the hot-needle test. It ruins amber.'],
  // ---- made by people
  ['slag-glass','Slag glass or sea glass',R,1,[5.2,6],{grain:'tiny',veins:'none white~ colour?',kind:'rock polished crystal',shine:'glass dull~',colour:'green blue brown~ black~ white~ clear~ many~ purple? red?',through:'clear edges none~',streak:'white',break:'curved',pattern:'plain holes~ patch~',shape:'none',made:'bubbles seam? none~'},'Man-made glass, from bottles or old furnaces. Big “crystals” of bright glassy green or blue are usually this.','Fresh breaks are as sharp as any glass.','Slag glass',1],
  ['iron-slag','Iron slag (furnace waste)',R,.7,[5,7],{grain:'tiny',kind:'rock',shine:'dull metal~ glass~',colour:'black grey brown~ many?',through:'none',streak:'white black~ brown~',break:'grainy curved~',pattern:'holes patch~',shape:'none lumps?',magnet:'strong weak none~',heft:'heavy normal',made:'none bubbles~'},'Bubbly, rusty leftovers from smelting. The thing most often mistaken for a meteorite.','Edges can be sharp.','Iron slag',1],
  ['goldstone','Goldstone',R,.8,[5.5,6],{veins:'none',kind:'polished rock?',shine:'glass',colour:'brown orange blue~ gold? green? purple?',through:'none edges?',streak:'white',break:'curved',pattern:'glitter',shape:'none',flash:'sparkle',made:'none bubbles~'},'Glass full of tiny copper crystals. The glitter is too perfect to be natural, and it isn’t.',null,null,1],
  ['opalite','Opalite glass',R,.6,[5.3,6],{veins:'none',kind:'polished',shine:'glass',colour:'blue white clear~',through:'clear edges',streak:'white',break:'curved',pattern:'plain',shape:'none',flash:'glow inner~ none~',made:'bubbles none~'},'Milky man-made glass, blue in the hand and orange against a light. Often sold as opal or moonstone.',null,'Opalite',1],
  ['resin','Resin or plastic',R,.7,[2,3],{grain:'tiny',veins:'none colour?',kind:'polished crystal? rock? life~',shine:'glass wax~',colour:'orange many yellow blue? green? pink? red? black? white? clear~',through:'clear none~ edges~',streak:'white',break:'curved',pattern:'plain patch~ glitter~',shape:'none',rub:'warm',heft:'light',made:'seam bubbles none?',life:'bug? tooth?'},'Molded plastic. Used for fake amber, fake turquoise and “insects in amber”.',null,'Resin',1],
  ['brick','Brick or pottery',R,.6,[3,6.5],{grain:'tiny sugar~',kind:'rock',shine:'dull glass?',colour:'red orange brown~ white~ yellow?',through:'none',streak:'red brown~ white~',break:'grainy',pattern:'sand plain holes? pebbles?',shape:'none',rub:'dust none',made:'seam none'},'Baked clay, rounded by water. Very common in creeks and on beaches near towns.',null,'Brick',1],
  ['concrete','Concrete',R,.6,[3,6.5],{grain:'big sugar~',kind:'rock',shine:'dull',colour:'grey white~ brown~ many?',through:'none',streak:'white',break:'grainy',pattern:'pebbles holes~ sand~',shape:'none',rub:'sand none dust~',fizz:'yes no~',made:'seam none'},'Pebbles and sand in gray paste, sometimes with one flat, molded side.',null,'Concrete',1]
  ];

  // ---------------------------------------------------------------------------------------------
  // Drawings. 48 x 48, drawn with the text color, filled with the accent (class f) or a soft tint (class s).
  // ---------------------------------------------------------------------------------------------
  const ROCK='M7 30 12 16 25 8 38 13 42 28 34 40 15 40Z';
  const rock=(inner='',cls='s')=>`<path class="${cls}" d="${ROCK}"/>${inner}`;
  const dots=(list,r=1.4,c='k')=>list.map(([x,y,q])=>`<circle class="${c}" cx="${x}" cy="${y}" r="${q||r}"/>`).join('');
  const bar=(tool)=>`<path class="s" d="M4 33 9 24 21 20 33 23 38 32 32 42 10 42Z"/>${tool}`;
  const CROSS='<g class="t"><path d="M34 34 44 44M44 34 34 44"/></g>';
  const GROOVE='<path class="w" d="M13 32 25 27"/>';
  const ART={
    k_rock:rock('<path d="M12 16 21 21 38 13M21 21 18 32 7 30M18 32 34 40"/>'+dots([[27,24],[31,29],[26,31],[34,22]])),
    k_crystal:'<path class="s" d="M17 42V17L24 6 31 17V42Z"/><path class="f" d="M24 6 31 17V42H24Z"/><path d="M17 17H31M24 6V42"/><path class="s" d="M8 42V29L12 23 17 29V42ZM31 42V25L36 18 41 25V42Z"/><path d="M4 42H44"/>',
    k_life:'<path class="s" d="M24 41C10 36 5 26 8 17 13 8 35 8 40 17 43 26 38 36 24 41Z"/><path d="M24 41V10M24 41 15 12M24 41 33 12M24 41 8 19M24 41 40 19"/><path class="f" d="M19 38H29L27 43H21Z"/>',
    k_polished:'<path class="s" d="M8 27C8 15 19 10 29 12 39 14 43 22 41 30 38 38 28 40 20 39 12 38 8 34 8 27Z"/><path class="w" d="M15 23C17 18 22 16 27 17"/><path d="M36 5V11M33 8H39"/>',
    s_metal:'<path class="f" d="M12 18 27 12 38 18V34L23 41 12 34Z"/><path d="M12 18 23 24 38 18M23 24V41"/><path class="w" d="M16 25V32M19 26V34"/><path d="M39 5V13M35 9H43"/>',
    s_glass:'<path class="s" d="M10 40 14 14 27 7 37 17 34 40Z"/><path d="M14 14 22 20 37 17M22 20 20 40"/><path class="w" d="M26 24 24 36M30 23 29 30"/>',
    s_wax:'<path class="s" d="M14 42V18C14 14 34 14 34 18V42Z"/><path class="f" d="M14 18C14 14 34 14 34 18 34 24 30 21 29 27 28 31 25 30 25 26 24 21 14 25 14 18Z"/><path d="M24 15V10M24 10C21 7 24 4 24 2 26 5 27 7 24 10Z"/>',
    s_silk:'<ellipse class="s" cx="24" cy="24" rx="17" ry="15"/><path class="w" d="M13 28C19 18 29 16 36 20"/><path d="M14 33C21 24 30 22 38 26M20 37C25 30 32 28 37 31"/>',
    s_dull:rock('<g class="d"><path d="M14 22H20M24 18H31M17 29H24M28 26H35M21 35H29"/></g>'),
    t_clear:'<path d="M6 12H42M6 20H42M6 28H42M6 36H42"/><path class="g" d="M12 26C12 13 36 13 36 26 36 38 12 38 12 26Z"/><path d="M12 20H36M12 28H36"/>',
    t_edges:'<g class="t"><path d="M24 2V6M44 24H47M1 24H4M39 8 42 5M9 8 6 5"/></g><path class="f" d="'+ROCK+'"/><path class="k" d="M14 29 17 20 25 15 33 18 35 27 30 33 18 33Z"/>',
    t_none:'<g class="t"><path d="M24 2V5M44 24H47M1 24H4M39 8 42 5M9 8 6 5"/></g><path class="k" d="'+ROCK+'"/>',
    n_yes:bar('<path class="f" d="M25 27C25 16 32 8 40 5L45 10C42 18 36 26 25 27Z"/>'+GROOVE),
    n_no:bar('<path class="f" d="M25 24C25 14 30 6 38 3L43 8C41 15 36 22 25 24Z"/>'+CROSS),
    p_yes:bar('<circle class="f" cx="33" cy="15" r="10"/><path d="M30.500 12 33.500 10V20M30.500 20H36.500"/>'+GROOVE),
    p_no:bar('<circle class="f" cx="33" cy="12" r="10"/><path d="M30.500 9 33.500 7V17M30.500 17H36.500"/>'+CROSS),
    i_yes:bar('<path class="f" d="M25 27 28 20 40 6 43 9 31 23Z"/><path d="M37 3 46 12"/>'+GROOVE),
    i_no:bar('<path class="f" d="M25 23 28 16 38 5 41 8 31 19Z"/><path d="M35 2 44 11"/>'+CROSS),
    g_yes:'<path class="s" d="M13 16V43H35V16"/><ellipse cx="24" cy="16" rx="11" ry="3"/><path class="t" d="M18 34 29 26M20 38 31 30"/><path class="f" d="M27 24 33 16 43 15 46 24 38 30Z"/>',
    g_no:'<path class="s" d="M10 16V43H32V16"/><ellipse cx="21" cy="16" rx="11" ry="3"/><path class="f" d="M24 22 30 14 40 13 43 22 35 28Z"/>'+CROSS,
    m_strong:rock('','k')+'<path class="f" d="M13 3H20V14C20 19 28 19 28 14V3H35V14C35 28 13 28 13 14Z"/><path d="M13 8H20M28 8H35"/>',
    m_weak:'<path class="s" d="M10 36 14 29 25 26 36 30 38 38 30 44 16 44Z"/><path class="f" d="M14 2H20V11C20 15 28 15 28 11V2H34V11C34 23 14 23 14 11Z"/><g class="d"><path d="M19 23V27M24 22V26M29 23V27"/></g>',
    m_none:'<path class="s" d="M4 36 8 29 18 26 28 30 30 38 22 44 9 44Z"/><path class="f" d="M12 2H18V11C18 15 26 15 26 11V2H32V11C32 23 12 23 12 11Z"/>'+CROSS,
    b_sheets:'<path class="s" d="M5 34 22 27 43 32 26 40Z"/><path class="s" d="M5 27 22 20 43 25 26 33Z"/><path class="f" d="M5 18 22 9 43 15 26 24Z"/>',
    b_steps:'<path class="s" d="M6 42V24H18V14H30V6H42V42Z"/><path class="f" d="M6 24 10 20H22L18 24ZM18 14 22 10H34L30 14Z"/><path d="M18 24V42M30 14V42M18 30H42"/>',
    b_lean:'<path class="s" d="M4 37 14 17H36L27 37Z"/><path class="f" d="M14 17 22 9H44L36 17Z"/><path class="s" d="M36 17 44 9 36 29 27 37Z"/>',
    b_curved:rock('<path class="w" d="M34 40C20 38 16 26 25 8"/><path d="M38 37C25 34 22 25 29 10M41 32C31 29 28 22 33 11"/>'),
    b_splinter:'<path class="s" d="M8 42 11 12 16 22 19 6 25 20 29 8 33 23 38 14 40 42Z"/><path d="M16 22V42M25 20V42M33 23V42M21 26V42M29 26V42"/>',
    b_grainy:'<path class="s" d="M6 32 9 24 12 21 14 15 20 14 24 9 30 12 35 12 38 19 42 23 40 30 42 34 34 40 27 39 22 42 14 39 11 35Z"/>'+dots([[17,22],[24,18],[31,21],[21,29],[29,29],[35,28],[18,34],[27,35]],1.7),
    a_plain:rock(),
    a_layers:'<path class="s" d="M6 14 42 10V38L6 42Z"/><path class="f" d="M6 20 42 16V21L6 25Z"/><path d="M6 30 42 26M6 35 42 31"/>',
    a_bands:'<ellipse class="s" cx="24" cy="25" rx="19" ry="16"/><path class="f" d="M24 14C34 14 38 20 37 26 35 34 27 37 20 35 11 32 10 25 13 20 15 16 19 14 24 14Z"/><path class="s" d="M24 19C30 19 33 22 32 26 31 31 26 32 22 31 17 29 16 25 18 22 19 20 21 19 24 19Z"/><circle class="k" cx="25" cy="25.500" r="2"/>',
    a_patch:rock('<path class="f" d="M12 16 25 8 27 16 20 22 11 21ZM26 28 40 21 42 28 34 40 29 37Z"/><path d="M8 33 19 30 23 22 34 17"/>'),
    a_speckle:rock('<path class="f" d="M14 18 20 16 21 21 16 23ZM28 13 34 14 32 19 27 18ZM23 24 29 23 30 29 24 30ZM12 29 17 27 18 33 13 34ZM30 32 36 31 33 37Z"/><path class="k" d="M22 11 25 13 23 16ZM19 24 22 26 19 28ZM33 22 37 21 37 26ZM21 34 26 33 25 38ZM9 24 12 24 11 27Z"/>'),
    a_spots:rock('<rect class="w2" x="14" y="17" width="8" height="5" rx="1"/><rect class="w2" x="27" y="14" width="5" height="8" rx="1"/><rect class="w2" x="24" y="28" width="9" height="5" rx="1"/><rect class="w2" x="14" y="29" width="5" height="6" rx="1"/>','m'),
    a_holes:rock(dots([[16,20,2.600],[25,15,2],[32,20,3],[22,26,3.200],[14,30,2],[31,30,2.400],[24,35,2],[36,25,1.500],[19,14,1.300]])),
    a_sand:rock(dots([[13,22],[17,18],[21,15],[26,12],[31,15],[36,17],[18,24],[23,21],[28,19],[33,22],[38,24],[12,28],[17,30],[23,28],[28,26],[33,29],[38,30],[16,36],[22,34],[27,33],[32,36]],1.200)),
    a_pebbles:rock('<ellipse class="f" cx="17" cy="22" rx="5" ry="4"/><ellipse class="w2" cx="29" cy="17" rx="6" ry="4"/><ellipse class="f" cx="32" cy="29" rx="6" ry="5"/><ellipse class="w2" cx="20" cy="32" rx="5" ry="4"/>'),
    a_glitter:rock('<path d="M17 18V24M14 21H20M29 14V20M26 17H32M25 27V33M22 30H28M35 25V29M33 27H37"/>'+dots([[22,16],[13,28],[32,34],[23,23],[18,35]],1)),
    a_fibres:'<path class="s" d="M8 12 40 8V38L8 42Z"/><path d="M12 12V41M16 11V41M20 11V40M24 10V40M28 10V39M32 9V39M36 9V38"/>',
    a_ferny:'<path class="s" d="M6 10H42V40H6Z"/><g class="b"><path d="M24 40V16M24 34 14 26M24 34 34 27M24 27 16 19M24 27 32 20M24 21 20 15M24 21 28 15M18 29 13 30M30 30 36 32M19 22 14 20"/></g>',
    h_light:'<path d="M24 14V40M12 42H36M7 12 41 20"/><path class="s" d="M2 24H14L11 28H5Z"/><path d="M7 12 2 24M7 12 14 24"/><path class="s" d="M35 32H47L44 36H38Z"/><path d="M41 20 35 32M41 20 47 32"/><path class="f" d="M4 23 5 18 9 17 12 23Z"/><rect class="k" x="38" y="27" width="6" height="5"/>',
    h_normal:'<path d="M24 12V40M12 42H36M7 16H41"/><path class="s" d="M2 28H14L11 32H5ZM35 28H47L44 32H38Z"/><path d="M7 16 2 28M7 16 14 28M41 16 35 28M41 16 47 28"/><path class="f" d="M4 27 5 22 9 21 12 27Z"/><rect class="k" x="38" y="23" width="6" height="5"/>',
    h_heavy:'<path d="M24 14V40M12 42H36M7 20 41 12"/><path class="s" d="M2 32H14L11 36H5ZM35 24H47L44 28H38Z"/><path d="M7 20 2 32M7 20 14 32M41 12 35 24M41 12 47 24"/><path class="f" d="M4 31 5 26 9 25 12 31Z"/><rect class="k" x="38" y="19" width="6" height="5"/>',
    f_cube:'<path class="s" d="M8 17 26 21V43L8 37Z"/><path class="f" d="M26 21 41 15V35L26 43Z"/><path class="s" d="M8 17 23 11 41 15 26 21Z"/>',
    f_six:'<path class="s" d="M14 42V20L24 4 34 20V42Z"/><path class="f" d="M24 4 34 20V42H28V20Z"/><path d="M14 20H34M20 20V42M28 20V42M24 4 20 20M24 4 28 20"/>',
    f_sixflat:'<path class="s" d="M12 12V38L19 43H29L36 38V12Z"/><path class="f" d="M12 12 18 7H30L36 12 29 17H19Z"/><path d="M19 17V43M29 17V43"/>',
    f_groove:'<path class="s" d="M14 10 34 8V41L14 43Z"/><path class="f" d="M14 10 24 4 34 8Z"/><path d="M17 11V42M20 11V42M23 10V42M26 10V41M29 10V41"/>',
    f_needle:'<path class="s" d="M24 43 9 11 13 9ZM24 43 20 6H25ZM24 43 32 7 36 9ZM24 43 40 17 43 20Z"/><path class="f" d="M24 43 5 24 8 21Z"/>',
    f_octa:'<path class="s" d="M24 4 7 25 24 45 41 25Z"/><path class="f" d="M24 4 41 25 28 29Z"/><path d="M7 25 28 29 41 25M24 4 28 29 24 45"/>',
    f_ball:'<path class="s" d="M24 5 38 12 43 26 34 40H15L5 26 11 12Z"/><path class="f" d="M24 14 34 22 30 34H18L14 22Z"/><path d="M24 14V5M34 22 43 26M34 22 38 12M30 34 34 40M18 34 15 40M14 22 5 26M14 22 11 12"/>',
    f_box:'<path class="s" d="M10 15 26 19V44L10 38Z"/><path class="f" d="M26 19 38 11V35L26 44Z"/><path class="s" d="M10 15 22 6 38 11 26 19Z"/>',
    f_plates:'<path class="s" d="M8 35 14 28H34L40 35 34 41H14Z"/><path class="s" d="M8 27 14 20H34L40 27 34 33H14Z"/><path class="f" d="M8 17 14 9H34L40 17 34 25H14Z"/>',
    f_petals:'<path class="s" d="M24 26C12 22 7 14 12 8 20 8 25 15 24 26ZM24 26C26 12 34 6 40 10 41 18 35 25 24 26ZM24 26C38 26 44 33 40 39 32 41 25 36 24 26ZM24 26C21 38 13 43 7 39 6 31 13 26 24 26Z"/><path class="f" d="M24 26C17 19 19 12 24 9 29 12 31 19 24 26ZM24 26C31 32 30 40 25 44 19 40 18 33 24 26Z"/>',
    f_lumps:'<path class="s" d="M5 38C3 28 11 24 15 27 13 16 25 11 30 19 38 15 46 23 42 31 45 36 41 41 37 41H9C7 41 5 40 5 38Z"/><path d="M15 27C20 27 22 31 21 35M30 19C33 23 32 28 28 30M42 31C38 29 34 31 33 35"/><path class="w" d="M20 19C21 17 23 16 25 16M9 31C10 29 11 29 12 29"/>',
    f_cross:'<path class="s" d="M18 5 24 2 30 5V17H43V29H30V43L24 46 18 43V29H5V17H18Z"/><path class="f" d="M18 17H30V29H18Z"/><path d="M24 2V17M24 29V46"/>',
    f_stairs:'<path class="s" d="M5 9H43V41H5Z"/><path class="f" d="M11 14H37V36H11Z"/><path class="s" d="M17 19H31V31H17Z"/><path class="k" d="M22 23H27V27H22Z"/><path d="M5 9 22 23M43 9 27 23M5 41 22 27M43 41 27 27"/>',
    f_none:'<path class="s" d="M6 33 11 22 9 15 21 10 27 13 37 9 42 22 38 27 41 35 29 41 23 38 13 41Z"/>',
    l_coil:'<circle class="s" cx="24" cy="24" r="19"/><path d="M43 24C43 12 32 8 24 10 13 12 11 25 17 31 24 37 34 32 33 24 32 17 23 16 21 22 20 27 26 29 28 25"/><path d="M24 5V10M35 9 31 13M41 17 36 19M10 11 15 15M5 24H12M10 36 16 31M24 43V34M37 37 31 31"/>',
    l_spire:'<path class="s" d="M30 4C36 12 42 24 41 32 40 41 27 45 19 40 13 36 14 30 19 26Z"/><path d="M28 9 32 12M25 15 36 19M21 21 39 26"/><path class="f" d="M19 40C15 34 22 28 30 31 33 34 28 42 19 40Z"/>',
    l_shell:'<path class="s" d="M24 41C10 36 5 26 8 17 13 8 35 8 40 17 43 26 38 36 24 41Z"/><path d="M24 41V10M24 41 15 12M24 41 33 12M24 41 8 19M24 41 40 19"/><path class="f" d="M19 38H29L27 43H21Z"/>',
    l_cone:'<path class="s" d="M4 36 40 8 45 17 7 40Z"/><path d="M11 31 15 36M17 26 22 32M24 21 29 28M31 15 37 23"/><path class="f" d="M40 8 45 17 37 21 32 14Z"/>',
    l_disc:'<path class="s" d="M8 14V38C8 44 26 44 26 38V14"/><ellipse class="f" cx="17" cy="14" rx="9" ry="4.500"/><circle class="k" cx="17" cy="14" r="1.600"/><path d="M8 20C8 25 26 25 26 20M8 26C8 31 26 31 26 26M8 32C8 37 26 37 26 32"/><circle class="s" cx="37" cy="33" r="8"/><circle class="k" cx="37" cy="33" r="2"/><path d="M37 25V29M37 37V41M29 33H33M41 33H45"/>',
    l_bug:'<path class="s" d="M10 19C10 8 17 4 24 4 31 4 38 8 38 19L34 38C31 45 17 45 14 38Z"/><path class="f" d="M10 19C10 8 17 4 24 4 31 4 38 8 38 19 32 16 16 16 10 19Z"/><path d="M20 17 21 43M28 17 27 43M11 24H37M12 29H36M13 34H35M14 38H34"/><circle class="k" cx="17" cy="12" r="1.500"/><circle class="k" cx="31" cy="12" r="1.500"/>',
    l_tooth:'<path class="f" d="M13 17C18 21 30 21 35 17 32 27 28 36 24 45 20 36 16 27 13 17Z"/><path class="s" d="M8 7C13 3 20 9 24 9 28 9 35 3 40 7 42 12 39 17 35 17 30 21 18 21 13 17 9 17 6 12 8 7Z"/>',
    l_leaf:'<path class="s" d="M10 42C6 22 18 8 40 6 42 28 30 42 10 42Z"/><path d="M10 42 34 13M17 34 15 22M17 34 29 34M24 26 22 15M24 26 36 25"/>',
    l_branch:'<g class="b"><path d="M24 44V12M24 36 12 27M24 36 36 28M24 28 14 19M24 28 34 20M24 20 19 12M24 20 29 12M17 31 11 33M31 32 38 34M18 23 12 22M30 23 37 22"/></g>',
    l_wood:'<path class="s" d="M12 10H36C44 14 44 34 36 38H12"/><ellipse class="f" cx="12" cy="24" rx="8" ry="14"/><ellipse cx="12" cy="24" rx="4.500" ry="9"/><ellipse cx="12" cy="24" rx="1.500" ry="4"/><path d="M22 16H38M21 22H34M22 28H40M21 33H33"/>',
    l_bone:'<path class="s" d="M14 27 27 14C24 6 34 2 37 9 45 10 43 21 35 21L21 34C25 42 15 46 11 39 3 38 5 27 14 27Z"/>'+dots([[22,26],[26,22],[20,30],[25,27],[29,19],[16,35],[13,31]],1.300),
    l_honeycomb:'<path class="s" d="M4 6H44V42H4Z"/><path class="f" d="M24 15 31 19V28L24 32 17 28V19Z"/><path d="M24 15V6M31 19 39 15V6M17 19 9 15V6M31 28 39 32 44 29M17 28 9 32 4 29M24 32V42M39 32V42M9 32V42M39 15 44 18M9 15 4 18"/>',
    l_wavy:'<path class="s" d="M5 40V18C9 8 17 8 21 15 25 7 38 5 43 17V40Z"/><path d="M5 24C9 14 17 14 21 21 25 13 38 11 43 23M5 30C9 20 17 20 21 27 25 19 38 17 43 29M5 36C9 26 17 26 21 33 25 25 38 23 43 35"/>',
    e_fan:'<path class="s" d="M24 42C10 36 5 26 8 16 14 8 34 8 40 16 43 26 38 36 24 42Z"/><path d="M24 42V9M24 42 14 11M24 42 34 11M24 42 7 19M24 42 41 19"/>',
    e_rings:'<path class="s" d="M14 6H34V42H14Z"/><path class="t" d="M14 13C20 16 28 16 34 13M14 21C20 24 28 24 34 21M14 29C20 32 28 32 34 29M14 37C20 40 28 40 34 37"/>',
    e_rooms:'<path class="s" d="M4 14H44V34H4Z"/><path class="t" d="M14 14C10 18 18 21 14 25 10 29 18 31 14 34M25 14C21 18 29 21 25 25 21 29 29 31 25 34M36 14C32 18 40 21 36 25 32 29 40 31 36 34"/>',
    e_lobes:'<path class="s" d="M24 5C12 5 8 14 9 24 10 36 16 43 24 43 32 43 38 36 39 24 40 14 36 5 24 5Z"/><path class="f" d="M19 6C17 18 18 32 21 43H27C30 32 31 18 29 6 26 5 22 5 19 6Z"/><path d="M9 20H39M10 27H38M13 35H35"/>',
    e_pores:rock(dots([[14,20],[20,16],[26,13],[32,17],[37,21],[17,26],[23,22],[29,22],[35,28],[13,32],[20,32],[26,29],[31,33],[24,36]],2.100,'w2')),
    e_grain:'<path class="s" d="M4 12H44V36H4Z"/><path d="M4 18C16 16 30 20 44 17M4 24H44M4 30C18 32 28 28 44 31M10 12V12M20 21H34M12 27H24M26 33H40"/>',
    e_veins:'<path class="s" d="M10 42C6 22 18 8 40 6 42 28 30 42 10 42Z"/><path class="t" d="M10 42 34 13"/><path d="M17 34 15 22M17 34 29 34M24 26 22 15M24 26 36 25"/>',
    e_edge:'<path class="s" d="M10 6H38L36 14 38 16 34 20 36 23 31 27 32 31 28 34 24 44Z"/><path class="t" d="M38 6 36 14 38 16 34 20 36 23 31 27 32 31 28 34 24 44"/>',
    e_smooth:'<ellipse class="s" cx="24" cy="25" rx="18" ry="14"/><path class="w" d="M13 23C16 18 21 15 27 16"/>',
    v_dark:rock('<path style="stroke-width:3" d="M8 33 19 28 25 8M19 28 27 33 42 26M27 33 26 40M14 15 21 20"/>'),
    v_white:rock('<path class="w" style="stroke-width:4" d="M9 32 19 27 24 10M19 27 28 32 40 25"/>','m'),
    v_gold:rock('<g style="fill:#e2b33c">'+dots([[16,20],[24,15],[33,18],[21,27],[29,25],[36,30],[15,33],[26,35]],2.300,'')+'</g>','m'),
    r_none:'<path class="s" d="M4 36 9 27 22 23 35 27 40 36 32 43 11 43Z"/><path class="f" d="M20 24C18 14 26 4 34 3 42 4 42 12 37 17L29 25C26 28 21 28 20 24Z"/><path class="w" d="M33 7C37 7 38 9 37 12"/>',
    r_sand:'<path class="s" d="M4 32 9 23 22 19 35 23 40 32 32 39 11 39Z"/><path class="f" d="M20 20C18 11 26 3 34 2 42 3 42 10 37 14L29 21C26 24 21 24 20 20Z"/>'+dots([[10,43],[16,45],[22,43],[28,45],[34,43],[40,41],[43,36],[44,44]],1.500),
    r_dust:'<path class="s" d="M4 40 9 32 20 29 30 33 33 40 26 45 10 45Z"/><path class="f" d="M22 27C17 16 24 5 33 3 43 4 45 13 40 20 36 28 27 33 22 27Z"/><g class="k2"><path class="k" d="M23 26C20 20 24 16 28 18 32 21 31 27 27 29 25 29 24 28 23 26Z"/></g>',
    r_soap:'<rect class="s" x="5" y="24" width="38" height="17" rx="8"/><path class="w" d="M12 30H26"/><circle cx="14" cy="14" r="5"/><circle cx="25" cy="9" r="3.500"/><circle cx="33" cy="16" r="5"/>',
    r_flake:'<path class="s" d="M5 38 20 32 43 36 28 43Z"/><path class="s" d="M5 32 20 26 43 30 28 37Z"/><path class="f" d="M5 27 20 21C30 22 38 18 41 8 35 14 24 12 14 16Z"/>',
    r_warm:'<rect class="s" x="7" y="25" width="34" height="16" rx="7"/><g class="t"><path d="M15 20C11 15 19 12 15 6M24 20C20 15 28 12 24 6M33 20C29 15 37 12 33 6"/></g>',
    x_none:rock('<path d="M12 16 21 21 38 13M21 21 18 40"/>'),
    x_inner:rock('<path class="f" d="M14 28 26 12 32 14 21 34Z"/><path class="t" d="M26 32 36 17M29 35 39 21"/>'),
    x_band:'<ellipse class="s" cx="24" cy="24" rx="18" ry="14"/><path class="f" d="M20 10C24 16 24 32 20 38L27 38C31 32 31 16 27 10Z"/><path d="M12 15V33M37 15V33"/>',
    x_sparkle:rock(dots([[14,22],[19,17],[25,13],[31,16],[36,20],[17,27],[22,22],[28,21],[33,25],[38,28],[13,32],[20,32],[26,28],[31,32],[24,36],[17,37]],1.100,'k')+'<path d="M40 3V11M36 7H44M7 6V12M4 9H10"/>'),
    x_glow:'<g class="t"><path d="M24 1V5M45 22H48M0 22H3M40 6 43 3M8 6 5 3"/></g><circle class="s" cx="24" cy="25" r="16"/><circle class="f" cx="24" cy="25" r="9"/>',
    d_none:'<path class="s" d="M10 40 14 14 27 7 37 17 34 40Z"/><path d="M14 14 22 20 37 17M22 20 20 40"/>',
    d_bubbles:'<path class="s" d="M10 40 14 14 27 7 37 17 34 40Z"/><circle class="w2" cx="20" cy="20" r="2.500"/><circle class="w2" cx="28" cy="17" r="1.800"/><circle class="w2" cx="27" cy="27" r="3.200"/><circle class="w2" cx="18" cy="31" r="2"/><circle class="w2" cx="30" cy="35" r="1.600"/>',
    d_seam:'<path class="s" d="M8 25C8 13 40 13 40 25 40 38 8 38 8 25Z"/><path class="t" d="M4 25H44"/><path d="M14 20C18 17 24 16 30 17"/>',
    d_dye:'<ellipse class="s" cx="24" cy="24" rx="18" ry="16"/><g class="t"><path d="M12 14 20 21 18 29 25 34 24 40M20 21 30 18 36 11M25 34 36 32"/></g>',
    z_yes:'<path class="s" d="M4 38 9 30 22 27 35 30 40 38 32 44 11 44Z"/><path class="f" d="M22 2C27 8 28 11 26 14 24 16 20 16 18 14 16 11 17 8 22 2Z"/>'+'<circle cx="15" cy="24" r="2.500"/><circle cx="22" cy="21" r="3"/><circle cx="29" cy="24" r="2"/><circle cx="33" cy="19" r="1.500"/><circle cx="10" cy="19" r="1.500"/>',
    z_no:'<path class="s" d="M4 38 9 30 22 27 35 30 40 38 32 44 11 44Z"/><path class="f" d="M22 5C27 11 28 14 26 17 24 19 20 19 18 17 16 14 17 11 22 5Z"/><path d="M14 28C17 25 27 25 30 28"/>'
  };
  const swatch=c=>`<path d="M9 18 17 8H31L39 18 24 41Z" style="fill:${c}"/><path d="M9 18H39M17 8 19 18 24 41 29 18 31 8"/>`;
  const line=c=>`<rect style="fill:#faf8f4" x="4" y="10" width="40" height="28" rx="3"/><path d="M10 31C18 24 26 26 38 17" style="stroke:${c};stroke-width:5"/>`;
  Object.assign(ART,{c_white:swatch('#f7f5f0'),c_clear:'<path d="M9 18 17 8H31L39 18 24 41Z"/><path d="M9 18H39M17 8 19 18 24 41 29 18 31 8"/>',c_grey:swatch('#8f9296'),c_black:'<path d="M9 18 17 8H31L39 18 24 41Z" style="fill:#1b1b1f"/><path d="M9 18H39M17 8 19 18 24 41 29 18 31 8" style="stroke:#8c8c94"/>',c_brown:swatch('#94653c'),c_red:swatch('#b52b2b'),c_pink:swatch('#eda0b3'),c_orange:swatch('#e8812f'),c_yellow:swatch('#f2d23c'),c_green:swatch('#3f9a55'),c_blue:swatch('#3f7ed0'),c_purple:swatch('#8a56b8'),c_gold:swatch('#cda434'),c_silver:swatch('#c3c8ce'),
    c_many:'<path d="M9 18H19L24 41Z" style="fill:#3f7ed0"/><path d="M19 18H29L24 41Z" style="fill:#f2d23c"/><path d="M29 18H39L24 41Z" style="fill:#b52b2b"/><path d="M9 18 17 8H31L39 18Z" style="fill:#3f9a55"/><path d="M17 8 19 18M29 18 31 8"/>',
    k_white:line('#cfcac0'),k_black:line('#3a3a3f'),k_red:line('#96361f'),k_brown:line('#b8862c'),k_yellow:line('#e0b52a'),k_green:line('#5aa777'),k_blue:line('#5a86c8')});

  // ---------------------------------------------------------------------------------------------
  // Questions. [answer id, words on the button, short words for the results page, drawing]
  // err: how often a beginner gets this one wrong. ease: how readily we ask it. test: touches the specimen.
  // ---------------------------------------------------------------------------------------------
  const HARD={nail:{at:2.35,w:.12},penny:{at:3.3,w:.15},steel:{at:5.2,w:.25},glass:{at:5.6,w:.18,up:1}};
  const Q=[
    {id:'kind',name:'Overall',q:'What does it look like most?',hint:'Go with your first thought.',err:.06,ease:1,opts:[
      ['rock','A rock. Solid, rough or grainy','a plain rock','k_rock'],['crystal','A crystal. Flat faces, points, or clear and sparkly','a crystal','k_crystal'],['life','Something once alive. Shell, bone, wood, leaf, tooth','something once alive','k_life'],['polished','Smooth and polished, or cut by someone','polished smooth','k_polished']]},
    {id:'life',name:'Shape',q:'Which one is it most like?',hint:'A print or a broken piece counts too.',err:.06,ease:3,opts:[
      ['shell','A ribbed or plain shell, like a clam','a shell','l_shell'],['coil','A flat coil','a flat coil','l_coil'],['spire','A shell that winds to a point','a pointed, winding shell','l_spire'],['disc','Little discs or stacked coins','little discs','l_disc'],['cone','A long, straight cone','a long cone','l_cone'],['bug','A bug with ribs or segments','a ribbed bug','l_bug'],['tooth','A tooth','a tooth','l_tooth'],['bone','A bone, spongy inside','a bone','l_bone'],['wood','Wood, with grain or rings','wood','l_wood'],['leaf','A leaf or fern','a leaf','l_leaf'],['branch','Thin black twigs or moss','black twigs or moss','l_branch'],['honeycomb','Honeycomb, stars or small cups','honeycomb or stars','l_honeycomb'],['wavy','Wavy stacked layers','wavy stacked layers','l_wavy']]},
    {id:'shine',name:'Shine',q:'How does it shine?',hint:'Wipe it, let it dry, and look at the cleanest, freshest spot in good light.',err:.12,ease:2,opts:[
      ['metal','Like metal','like metal','s_metal'],['glass','Like glass','like glass','s_glass'],['wax','Like wax or a candle','like wax','s_wax'],['silk','Like silk or a pearl','like silk or pearl','s_silk'],['dull','Not shiny. Dull or earthy','dull','s_dull']]},
    {id:'colour',name:'Color',q:'What color is most of it?',hint:'Choose the main color of the piece, not the dirt or a stain on the outside.',err:.1,ease:2,small:1,opts:[
      ['clear','Clear','clear','c_clear'],['white','White','white','c_white'],['grey','Gray','gray','c_grey'],['black','Black','black','c_black'],['brown','Brown or tan','brown or tan','c_brown'],['red','Red','red','c_red'],['pink','Pink','pink','c_pink'],['orange','Orange','orange','c_orange'],['yellow','Yellow','yellow','c_yellow'],['green','Green','green','c_green'],['blue','Blue','blue','c_blue'],['purple','Purple','purple','c_purple'],['gold','Gold or brass','gold or brass','c_gold'],['silver','Silver','silver','c_silver'],['many','A real mix','a mix of colors','c_many']]},
    {id:'through',name:'Light',q:'Hold it up to a bright light. What gets through?',hint:'A phone flashlight held right behind it works well. Look at the thinnest edge. Don’t look at the sun.',err:.1,ease:1,opts:[
      ['clear','I can see through it','see-through','t_clear'],['edges','It glows, or light gets through the edges','glows at the edges','t_edges'],['none','No light at all','no light gets through','t_none']]},
    {id:'pattern',name:'Pattern',q:'Look closer. What do you see in it?',hint:'A magnifier or your phone camera zoomed in helps. Pick what stands out most.',err:.12,ease:1.1,opts:[
      ['plain','Nothing much. The same all over','the same all over','a_plain'],['layers','Flat layers, like pages','flat layers','a_layers'],['bands','Stripes, or curved bands or rings','stripes or bands','a_bands'],['patch','Patches or veins of another color','patches or veins','a_patch'],['speckle','Speckles. Different crystals locked together','speckled with crystals','a_speckle'],['spots','Bigger crystals dotted in a plain background','dotted with bigger crystals','a_spots'],['holes','Holes or bubbles','full of holes','a_holes'],['sand','Grains, like sand or sugar','sandy or sugary grains','a_sand'],['pebbles','Pebbles or chunks stuck together','pebbles stuck together','a_pebbles'],['glitter','Glitter or tiny flakes','glittery','a_glitter'],['fibres','Fine threads or straight fibers','fine fibers','a_fibres'],['ferny','Black fern or moss shapes','black fern shapes','a_ferny']]},
    {id:'marks',name:'Marks',q:'What marks can you see on it?',hint:'A magnifier helps. Pick the clearest one.',err:.1,ease:1.2,opts:[
      ['fan','Lines that fan out from one end','lines that fan out','e_fan'],['rings','Rings or ridges across it','rings or ridges across it','e_rings'],['rooms','Walls or wiggly lines that divide it into rooms','walled rooms','e_rooms'],['lobes','Three long lobes, side by side','three long lobes','e_lobes'],['pores','Lots of small holes or cups','small holes or cups','e_pores'],['grain','Long, straight grain','long, straight grain','e_grain'],['veins','A stem with branches or veins','branching veins','e_veins'],['edge','A sharp or saw-toothed edge','a sharp or saw-toothed edge','e_edge'],['smooth','Nothing much. It’s smooth','smooth, with no marks','e_smooth']]},
    {id:'veins',name:'Lines and flecks',q:'Any lines, flecks or patches of another color?',hint:'Look at the stone itself, not the dirt on it.',err:.1,ease:1,opts:[
      ['none','None, or hardly any','no other color in it','a_plain'],['dark','Dark lines or a dark web','dark lines','v_dark'],['white','White lines or patches','white lines or patches','v_white'],['gold','Gold-colored specks','gold-colored specks','v_gold'],['colour','Another color, like green or pink','patches of another color','a_patch']]},
    {id:'grain',name:'Grain size',q:'Can you see separate grains or crystals in it?',hint:'Look at a clean, broken face, close up.',err:.1,ease:1.05,opts:[
      ['big','Yes, easily. As big as rice or bigger','grains as big as rice','a_speckle'],['sugar','Yes, small. Like sugar or sand','small grains, like sugar','a_sand'],['tiny','No. It’s all one smooth mass','no grains you can see','a_plain']]},
    {id:'shape',name:'Crystal shape',q:'Does it have a crystal shape?',hint:'Look for flat faces that nature made. Broken pieces often have no shape at all, and that’s fine.',err:.1,ease:1.1,opts:[
      ['none','No clear shape','no clear shape','f_none'],['cube','Cubes','cubes','f_cube'],['six','Six sides with a point','six sides with a point','f_six'],['sixflat','Six sides with a flat top','six sides with a flat top','f_sixflat'],['groove','A stick with grooves along it','a grooved stick','f_groove'],['needle','Thin needles or blades','needles or blades','f_needle'],['octa','Two pyramids, base to base','a double pyramid','f_octa'],['ball','A ball with lots of flat faces','a many-sided ball','f_ball'],['box','A box or slanted block','a box or block','f_box'],['plates','Flat plates, like stacked paper','flat plates','f_plates'],['petals','Petals, like a rose','petals','f_petals'],['lumps','Smooth bubbly lumps','bubbly lumps','f_lumps'],['cross','A cross or X','a cross','f_cross'],['stairs','Square steps, like a maze','square steps','f_stairs']]},
    {id:'heft',name:'Weight',q:'How heavy does it feel for its size?',hint:'Hold an ordinary pebble or a piece of brick about the same size in your other hand.',err:.12,ease:1,opts:[
      ['light','Surprisingly light','light for its size','h_light'],['normal','About what I’d expect','an ordinary weight','h_normal'],['heavy','Surprisingly heavy','heavy for its size','h_heavy']]},
    {id:'rub',name:'Touch',q:'Rub it firmly with your thumb. What happens?',hint:'Rub a clean, dry spot. If it has loose, hair-like threads, don’t rub it. Tap Skip.',err:.08,ease:.95,opts:[
      ['none','Nothing. It feels like cold stone','cold, and nothing rubs off','r_none'],['sand','Grains come off, or it feels like sandpaper','sandy, grains rub off','r_sand'],['dust','Dust or color comes off on my thumb','leaves dust on your thumb','r_dust'],['soap','It feels slippery, like soap','slippery like soap','r_soap'],['flake','Thin flakes peel off','peels into flakes','r_flake'],['warm','It feels warm and light, like plastic','warm and light like plastic','r_warm']]},
    {id:'flash',name:'Flash',q:'Tilt it back and forth in the light. Anything special?',hint:'Turn it slowly near a lamp or a window.',err:.07,ease:1,opts:[
      ['none','Nothing special','no special flash','x_none'],['inner','Blue or rainbow colors light up inside','color flashes inside','x_inner'],['band','One silky line of light slides across','a sliding band of light','x_band'],['sparkle','Lots of tiny sparkles','tiny sparkles','x_sparkle'],['glow','Blue in the hand, orange against the light','blue, but orange against a light','x_glow']]},
    {id:'made',name:'Made by people?',q:'Any sign that people made or colored it?',hint:'Check any glassy bits, cracks and edges. A magnifier helps.',err:.08,ease:1,opts:[
      ['none','No, nothing like that','no sign of being man-made','d_none'],['bubbles','Tiny round bubbles inside','round bubbles inside','d_bubbles'],['seam','A mold line, or one perfectly flat side','a mold line or flat cast side','d_seam'],['dye','Very bright color, darker in the cracks','dye in the cracks','d_dye']]},
    {id:'magnet',name:'Magnet',q:'Does a magnet stick to it?',hint:'A fridge magnet will do. A strong one is better. Dangle it on a thread to feel a weak pull.',err:.04,ease:.95,opts:[
      ['strong','Yes, it sticks hard','strongly magnetic','m_strong'],['weak','A faint pull','weakly magnetic','m_weak'],['none','No pull','not magnetic','m_none']]},
    {id:'break',name:'Broken edge',q:'Find a place where it’s already broken. How does it look?',hint:'Only look. Don’t break it. Tap Not sure if there’s no fresh edge.',err:.15,ease:.8,opts:[
      ['sheets','Flat sheets, like pages','splits into flat sheets','b_sheets'],['steps','Square steps or cubes','breaks in square steps','b_steps'],['lean','Slanted, flat faces','breaks on slanted faces','b_lean'],['curved','Smooth and curved, like broken glass','breaks in smooth curves','b_curved'],['splinter','Splinters or threads','breaks in splinters','b_splinter'],['grainy','Rough and uneven','breaks rough and uneven','b_grainy']]},
    {id:'nail',name:'Fingernail',q:'Can your fingernail scratch it?',hint:'Pick a hidden, clean spot and push hard once. Then wipe it. A real scratch stays.',test:1,err:.06,ease:.95,opts:[
      ['yes','Yes, it leaves a groove','soft enough for a fingernail','n_yes'],['no','No, nothing','too hard for a fingernail','n_no']]},
    {id:'penny',name:'Copper coin',q:'Can the edge of a copper penny scratch it?',hint:'Rub the edge along a hidden spot, then wipe it. A shiny copper line is only metal left behind. That counts as no.',test:1,err:.1,ease:.75,opts:[
      ['yes','Yes, it leaves a groove','soft enough for a copper coin','p_yes'],['no','No, it stays smooth','too hard for a copper coin','p_no']]},
    {id:'steel',name:'Steel nail',q:'Can a steel nail scratch it?',hint:'Set the rock on a table, choose a hidden spot and push away from you. Then wipe it. A gray line that wipes off is only metal. That counts as no.',warn:'Keep your other hand out of the way of the point. Children need a grown-up for this one.',test:1,err:.08,ease:.8,opts:[
      ['yes','Yes, it leaves a groove','soft enough for a steel nail','i_yes'],['no','No, it stays smooth','too hard for a steel nail','i_no']]},
    {id:'glass',name:'Glass',q:'Does it scratch glass?',hint:'Use an old glass jar you don’t need. Rub a corner of the rock on it once, then wipe the glass and feel for a scratch.',warn:'Stand the jar on a table and wear eye protection. Don’t hold loose glass in your hand, and don’t use a window or a screen.',test:1,err:.08,ease:.7,opts:[
      ['yes','Yes, it cuts a scratch','hard enough to scratch glass','g_yes'],['no','No scratch','too soft to scratch glass','g_no']]},
    {id:'streak',name:'Streak',q:'Rub it on unglazed tile. What color is the line?',hint:'Use the rough back of a bathroom tile, or the unglazed ring under a mug. The powder can be a different color from the rock.',warn:'One short line is enough. Don’t breathe in the powder, and wash your hands after.',test:1,err:.08,ease:.85,small:1,opts:[
      ['white','White, pale gray, or no line','white or no line','k_white'],['black','Black or dark gray','black or dark gray','k_black'],['red','Rusty red','rusty red','k_red'],['brown','Yellow-brown','yellow-brown','k_brown'],['yellow','Yellow, or shiny gold or copper','yellow, gold or copper','k_yellow'],['green','Green','green','k_green'],['blue','Blue','blue','k_blue']]},
    {id:'fizz',name:'Vinegar',q:'Does one drop of white vinegar fizz on it?',hint:'One drop, on a hidden, freshly scratched spot. Watch closely for a minute. The bubbles can be tiny. Then rinse and dry it.',warn:'Vinegar leaves a mark. Skip this on anything you care about, and on pearls, shells and polished stones. Kitchen vinegar only, never a stronger acid.',test:1,err:.1,ease:.45,opts:[
      ['yes','Yes, it fizzes','fizzes in vinegar','z_yes'],['no','No bubbles','no fizz in vinegar','z_no']]}
  ];
  const Qby={};Q.forEach(q=>{Qby[q.id]=q;q.by={};q.opts.forEach(o=>q.by[o[0]]=o)});

  // Pairs where the plain comparison isn't the best advice.
  const PAIRS={
    'amethyst|citrine':'These are the same mineral in two colors. Color is the only difference.',
    'agate|carnelian':'Both are the same fine-grained quartz. Bands you can see make it agate. An even orange or red makes it carnelian.',
    'jasper|flint':'These are the same stuff, and the names overlap. Red, yellow and patterned pieces are usually called jasper. Plain gray, brown or black ones are called chert or flint.',
    'agate|flint':'Hold a thin edge to a bright light. Agate glows. Most chert doesn’t.',
    'pyrite|gold':'Press it gently with a pin. Gold dents. Pyrite is hard and won’t.',
    'peacock|gold':'Press it gently with a pin. Gold dents. The copper ores crumble.',
    'lapis|sodalite':'Look for flecks of gold-colored pyrite with a magnifier. Lapis usually has them. Sodalite almost never does.',
    'shell-fossil|snail-fossil':'Look at the whole outline. Two matching halves make a clam or brachiopod. One winding tube makes a snail.',
    'turquoise|howlite':'Dampen a cotton bud and rub a hidden spot. Dye may come off on it. Turquoise is also harder, so a steel nail struggles to mark it.',
    'amber|resin':'Stir plenty of salt into a glass of warm water until no more dissolves. Amber usually floats and most hard plastics sink. Rinse and dry it after. It isn’t proof, because some plastics float too.',
    'jade|serpentine':'On a hidden spot of an unpolished piece, try a steel nail. It scratches serpentine and not jade. On a polished piece, ask a jeweler.',
    'halite|clear-quartz':'Put one drop of water on a corner and wait. Halite goes sticky as it dissolves. Quartz doesn’t change.',
    'corundum|garnet':'Look at the shape. Garnet makes rounded balls of flat faces. Ruby makes six-sided barrels with flat ends.',
    'opal|opalite':'Hold it against a light. Man-made opalite goes orange, and you may see round bubbles with a magnifier.',
    'moonstone|opalite':'Hold it against a light. Man-made opalite goes orange, and you may see round bubbles with a magnifier.',
    'tigers-eye|goldstone':'Tilt it. Tiger’s eye has one silky band that slides. Goldstone has thousands of tiny, even sparkles.'
  };

  // ---------------------------------------------------------------------------------------------
  // The reasoning. Each entry says how likely every answer is. We multiply those up as answers come in.
  // Mistakes are allowed for, so one wrong answer can't rule anything out.
  // ---------------------------------------------------------------------------------------------
  const W={'':1,'~':.45,'?':.15};
  const ENTRIES=E.map(([id,name,type,prior,h,props,about,care,save,made])=>{
    const e={id,name,type,prior,h,about,care:care||'',save:save||name,made:!!made,p:{},typ:{}};
    Q.forEach(q=>{ if(HARD[q.id])return;
      const txt=props[q.id]||DEFAULTS[q.id],raw={};let sum=0;
      if(!txt)return; // not known, or doesn't apply: this question says nothing about it
      txt.split(' ').forEach(w=>{const m=/^(\w+)([~?]?)$/.exec(w);if(!q.by[m[1]])throw new Error('detective: '+id+' '+q.id+' '+w);raw[m[1]]=W[m[2]];sum+=W[m[2]]});
      const n=q.opts.length;e.p[q.id]={};
      q.opts.forEach(o=>e.p[q.id][o[0]]=(1-q.err)*(raw[o[0]]||0)/sum+q.err/n);
      e.typ[q.id]=raw;
    });
    e.hs=[0,.25,.5,.75,1].map(t=>h[0]+(h[1]-h[0])*t);
    return e;
  });
  const Eby={};ENTRIES.forEach(e=>Eby[e.id]=e);

  // Scratch tests hang together (if a fingernail marks it, a steel nail will), so they're worked out as one.
  function pAtHardness(qid,ans,h){const k=HARD[qid],yes=1/(1+Math.exp((k.up?k.at-h:h-k.at)/k.w)),p=ans==='yes'?yes:1-yes,err=Qby[qid].err;return (1-err)*p+err/2}
  function hardness(e,ans){let s=0;for(const h of e.hs){let p=1;for(const k in HARD)if(ans[k])p*=pAtHardness(k,ans[k],h);s+=p}return s/e.hs.length}
  function likely(e,qid,o,ans){ // chance of answer o if it really is e, given the answers so far
    if(HARD[qid]){const a={};for(const k in HARD)if(ans[k]&&k!==qid)a[k]=ans[k];const base=hardness(e,a);a[qid]=o;return hardness(e,a)/base}
    return e.p[qid]?e.p[qid][o]:1/Qby[qid].opts.length;
  }
  function score(ans){
    let sum=0;const list=ENTRIES.map(e=>{let p=e.prior*hardness(e,ans);for(const k in ans)if(ans[k]&&!HARD[k])p*=likely(e,k,ans[k],ans);sum+=p;return{e,p}});
    list.forEach(x=>x.p/=sum);return list.sort((a,b)=>b.p-a.p);
  }
  // What we won't ask. Nothing that scratches or wets a fossil or a polished stone, or stirs up fibres or lead.
  function allowed(q,ans,rank){
    const k=ans.kind;
    if(q.id==='life'||q.id==='marks')return k==='life';
    if(q.id==='shape'&&(k==='life'||k==='polished'))return false;
    if(q.id==='break'&&(k==='polished'||k==='life'))return false;
    if((q.id==='pattern'||q.id==='grain'||q.id==='veins')&&k==='life')return false;
    if(q.test){
      if(k==='life'||k==='polished'||ans.life)return false;
      if(ans.pattern==='fibres'||ans.break==='splinter')return false;
      if(rank.some(x=>(x.e.id==='galena'||x.e.id==='cinnabar')&&x.p>.35))return false;
      const fossil=rank.reduce((s,x)=>s+(x.e.type==='Fossil'&&x.e.id!=='amber'?x.p:0),0);if(fossil>.5)return false;
      if(q.id==='fizz'&&ans.rub==='warm')return false;
    }
    if(q.id==='rub'&&(ans.pattern==='fibres'||ans.break==='splinter'))return false;
    return true;
  }
  function weigh(q,ans,rank){ // how much would we learn, and could it change our mind?
    const top=rank[0].e;let gain=0,change=0;
    const used=rank.filter(x=>x.p>.002);
    const rows=used.map(x=>q.opts.map(o=>likely(x.e,q.id,o[0],ans)));
    q.opts.forEach((o,i)=>{
      let po=0,best=-1,who=null;
      used.forEach((x,j)=>{const v=x.p*rows[j][i];po+=v;if(v>best){best=v;who=x.e}});
      if(po>0){gain-=po*Math.log2(po);if(who!==top)change+=po}
    });
    used.forEach((x,j)=>rows[j].forEach(p=>{if(p>0)gain+=x.p*p*Math.log2(p)}));
    return{gain,change};
  }
  const LIMITS={least:7,most:13,change:.05,gain:.05};
  function next(ans,asked){ // the next question id, or null when it's time to answer
    if(!asked.includes('kind'))return'kind';
    const rank=score(ans),open=Q.filter(q=>!asked.includes(q.id)&&ans[q.id]===undefined&&allowed(q,ans,rank));
    for(const id of ['life','shine','colour'])if(open.some(q=>q.id===id))return id;
    const n=Object.keys(ans).filter(k=>ans[k]).length;
    if(n>=LIMITS.most||asked.length>=LIMITS.most+4||!open.length)return null;
    if(asked.length-n>8&&n<3)return null;
    let best=null,bs=0,most=0;
    for(const q of open){const w=weigh(q,ans,rank);most=Math.max(most,w.change);const s=w.gain*q.ease*(1+w.change)*(q.test&&n<6?.55:1);// looking comes before scratching
      if(w.gain>LIMITS.gain&&s>bs){bs=s;best=q.id}}
    if(n>=LIMITS.least&&most<LIMITS.change)return null;
    return best;
  }
  const typical=(e,q)=>{ // the usual answers for an entry
    if(HARD[q.id]){const p=likely(e,q.id,'yes',{});return p>.7?['yes']:p<.3?['no']:['yes','no']}
    const r=e.typ[q.id];return r?Object.keys(r).filter(k=>r[k]===1):[]};
  function fit(e,ans){ // what matches, what doesn't
    const yes=[],no=[];
    for(const k in ans){if(!ans[k])continue;const q=Qby[k],o=q.by[ans[k]],p=likely(e,k,ans[k],{}),avg=ENTRIES.reduce((s,x)=>s+likely(x,k,ans[k],{}),0)/ENTRIES.length;
      const w=HARD[k]?p:(e.typ[k]?(e.typ[k][ans[k]]||0):null);if(w===null)continue;
      if(HARD[k]?p>.4:w>=.45)yes.push({q,o,s:Math.log(p/avg)});
      else no.push({q,o,rare:HARD[k]?p>.15:w>0,usual:typical(e,q).map(t=>q.by[t][2])})}
    yes.sort((a,b)=>b.s-a.s);no.sort((a,b)=>a.rare-b.rare);return{yes,no};
  }
  function separate(a,b,ans){ // the one test that best tells these two apart
    const note=PAIRS[a.id+'|'+b.id]||PAIRS[b.id+'|'+a.id]||'',rank=score(ans);let best=null,bs=.4;
    for(const q of Q){if(ans[q.id]||q.id==='kind'||!allowed(q,ans,rank))continue;
      let d=0;q.opts.forEach(o=>d+=Math.abs(likely(a,q.id,o[0],ans)-likely(b,q.id,o[0],ans)));d=d/2*(.7+.3*Math.min(1,q.ease));if(d>bs){bs=d;best=q}}
    const say=e=>{const t=typical(e,best);return HARD[best.id]&&t.length>1?'could go either way':t.map(k=>best.by[k][2]).slice(0,3).join(', or ')||'no usual answer'};
    if(best&&say(a)===say(b))best=null;
    return{note,q:best,a:best&&say(a),b:best&&say(b)};
  }
  // Honest words. Never a percentage, never "certain".
  function verdict(ans){
    const rank=score(ans),n=Object.keys(ans).filter(k=>ans[k]).length,top=rank.slice(0,3).map(x=>{
      const f=fit(x.e,ans),bad=f.no.filter(z=>!z.rare).length;
      const level=x.p>.72&&bad===0&&n>=5?3:x.p>.42&&bad<=1&&n>=4?2:x.p>.12&&bad<=2?1:0;
      return{e:x.e,p:x.p,level,word:['Long shot','Possible','Good match','Strong match'][level],...f}});
    const cant=n<3||top[0].level===0||(top[0].p<.2);
    return{top,cant,n};
  }

  // ---------------------------------------------------------------------------------------------
  // The screens
  // ---------------------------------------------------------------------------------------------
  const CSS=`:host{all:initial;display:block;color-scheme:inherit;font-family:inherit}
.r{--bg0:var(--det-bg,var(--bg,Canvas));--card0:var(--det-card,var(--card,color-mix(in srgb,CanvasText 5%,Canvas)));--ink0:var(--det-ink,var(--ink,CanvasText));--mute0:var(--det-mute,var(--mute,color-mix(in srgb,CanvasText 68%,Canvas)));--line0:var(--det-line,var(--line,color-mix(in srgb,CanvasText 18%,Canvas)));--acc0:var(--det-acc,var(--acc,#2f6fb0));--accink0:var(--det-acc-ink,var(--acc-ink,#fff));--rad:var(--det-radius,14px);
background:var(--bg0);color:var(--ink0);font-size:16px;line-height:1.45;padding:12px 14px 16px;box-sizing:border-box;max-width:680px;margin:0 auto;overflow-wrap:break-word}
.r *{box-sizing:border-box}h2,h3,p,ul{margin:0;padding:0}ul{list-style:none}
button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button:focus-visible,summary:focus-visible{outline:3px solid var(--ink0);outline-offset:2px}h2:focus,h3:focus{outline:none}
.bar{display:flex;align-items:center;gap:8px;min-height:44px;color:var(--mute0);font-size:15px}.bar .sp{flex:1}
.x{width:44px;height:44px;border:0;background:none;border-radius:50%;display:grid;place-items:center;margin-right:-10px}.x svg{width:22px;height:22px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
h2{font-size:24px;line-height:1.2;font-weight:700;text-wrap:balance}h3{font-size:18px;line-height:1.3;font-weight:700}
.hint{color:var(--mute0);margin-top:6px}.warn{display:flex;gap:10px;margin-top:10px;padding:10px 12px;border:1.5px solid var(--ink0);border-radius:var(--rad);font-size:15px}.warn svg{flex:none;width:24px;height:24px;margin-top:1px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:16px}.grid.small{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
@media(min-width:560px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.grid.small{grid-template-columns:repeat(5,minmax(0,1fr))}.grid.two{grid-template-columns:repeat(4,minmax(0,1fr))}.grid.duo{grid-template-columns:repeat(2,minmax(0,1fr))}}
.a{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:112px;padding:12px 8px 10px;background:var(--card0);border:1.5px solid var(--line0);border-radius:var(--rad);text-align:center;font-size:16px;line-height:1.25}
.a svg{width:60px;height:60px;flex:none}.small .a{min-height:88px;padding:8px 4px}.small .a svg{width:42px;height:42px}
.a[aria-pressed=true]{border-color:var(--ink0);box-shadow:inset 0 0 0 1.5px var(--ink0)}.a:active{transform:scale(.98)}
@media(hover:hover){.a:hover{border-color:var(--ink0)}}
.i{stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round}.i .s{fill:color-mix(in srgb,var(--ink0) 11%,var(--bg0))}.i .m{fill:color-mix(in srgb,var(--ink0) 34%,var(--bg0))}.i .f{fill:var(--acc0)}.i .k{fill:currentColor}.i circle.k{stroke:none}.i .w{stroke:var(--bg0);stroke-width:2.6}.i .w2{fill:var(--bg0)}.i .g{fill:color-mix(in srgb,var(--acc0) 22%,transparent)}.i .t,.i .t *{stroke:var(--acc0);stroke-width:3}.i .b{stroke-width:2.4}.i .d{stroke-width:1.4}
.foot{display:flex;gap:10px;margin-top:14px;position:sticky;bottom:0;background:var(--bg0);padding:8px 0}
.b1,.b2,.b3{min-height:48px;padding:10px 16px;border-radius:var(--rad);border:1.5px solid var(--line0);background:var(--card0);font-weight:600}.foot .b2{flex:1}
.b1{background:var(--acc0);color:var(--accink0);border-color:transparent;font-weight:700}.b1.wide,.b2.wide{width:100%}.b3{background:none;border-color:transparent;text-decoration:underline;text-underline-offset:3px;padding:10px 8px}
.intro ul{margin:14px 0 18px}.intro li{display:flex;gap:10px;padding:7px 0}.intro li svg{flex:none;width:28px;height:28px}
.card{background:var(--card0);border:1.5px solid var(--line0);border-radius:var(--rad);padding:14px;margin-top:12px}.card.top{border-color:var(--ink0)}
.lev{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;margin-bottom:4px}.lev i{display:flex;gap:3px}.lev u{width:18px;height:8px;border-radius:4px;border:1.5px solid var(--ink0)}.lev u.on{background:var(--ink0)}
.ty{color:var(--mute0);font-size:15px;margin:1px 0 6px}.lab{font-weight:700;margin-top:10px}
.fit li{display:flex;gap:8px;padding:2px 0}.fit svg{flex:none;width:18px;height:18px;margin-top:3px;stroke:currentColor;stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.care{margin-top:10px;display:flex;gap:8px}.care svg{flex:none;width:22px;height:22px}.card .b1,.card .b2{margin-top:12px}
details{margin-top:8px}summary{min-height:46px;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.sep p{margin-top:6px}.ans button{display:flex;width:100%;min-height:46px;gap:10px;align-items:center;justify-content:space-between;background:none;border:0;border-bottom:1px solid var(--line0);padding:8px 2px;text-align:left}.ans span:last-child{text-decoration:underline;text-underline-offset:3px;flex:none}
.row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.note{color:var(--mute0);font-size:15px;margin-top:14px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:no-preference){.in{animation:in .18s ease-out}@keyframes in{from{transform:translateY(8px)}}}`;
  const svg=(k,c='i')=>`<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ART[k]}</svg>`;
  const TICK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 11 8 15 16 5"/></svg>',NOPE='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5 15 15M15 5 5 15"/></svg>',QUERY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10H16"/></svg>';
  const ALERT='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 21H2Z"/><path d="M12 10V15M12 18V18.200"/></svg>';
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  let uid=0;

  function mount(element,opts){
    opts=opts||{};if(!element)throw new Error('detective.mount needs an element');
    element.querySelectorAll(':scope > .detective-host').forEach(x=>x.remove());
    const host=document.createElement('div');host.className='detective-host';element.appendChild(host);
    const root=host.attachShadow({mode:'open'}),id='det'+(++uid);
    root.innerHTML=`<style>${CSS}</style><section class="r" aria-label="Name that rock"><div class="v"></div><div class="sr" role="status" aria-live="polite"></div></section>`;
    const view=root.querySelector('.v'),live=root.querySelector('.sr');
    const known=opts.start&&typeof opts.start==='object'?Object.assign({},opts.start):{};
    let ans,asked,screen,forced;

    const bar=t=>`<div class="bar"><span>${t}</span><span class="sp"></span>${opts.onClose?'<button class="x" data-do="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg></button>':''}</div>`;
    function show(html,quiet){
      view.innerHTML=`<div class="in">${html}</div>`;
      if(quiet)return;
      const h=view.querySelector('h2');h.focus({preventScroll:true});
      const top=host.getBoundingClientRect().top;if(top<0||top>innerHeight*.6)host.scrollIntoView({block:'start'});
    }
    function intro(quiet){screen='intro';live.textContent='';
      show(`${bar('Name that rock')}<div class="intro"><h2 tabindex="-1">What did you find?</h2><p class="hint">Answer a few easy questions and get up to three likely names, with the reasons. Skip anything you can’t tell.</p>
<ul><li>${svg('n_yes')}<span>A coin, a steel nail, a magnet and the back of an old tile help. None of them are required.</span></li>
<li>${svg('k_polished')}<span>Test a hidden spot. Never scratch fossils, polished stones or anything valuable.</span></li>
<li>${svg('r_dust')}<span>Never lick a rock to test it. Wash your hands when you’re done.</span></li></ul>
<button class="b1 wide" data-do="begin">Start</button></div>`,quiet)}
    function reset(){ans={};asked=[];forced=null;if(known.color&&!known.colour)known.colour=known.color;for(const k in known)if(Qby[k]&&Qby[k].by[known[k]]){ans[k]=known[k];asked.push(k)}}
    function step(quiet){const id=next(ans,asked);id?ask(id,quiet):results(quiet)}
    function ask(qid,quiet){
      const q=Qby[qid];screen=qid;live.textContent='';
      const n=asked.indexOf(qid)<0?asked.length+1:asked.indexOf(qid)+1,two=q.opts.length===2||q.opts.length===4;
      show(`${bar(forced?'One more test':`Question ${n}. Most finds take 7 to 10`)}<h2 tabindex="-1" id="${id}q">${q.q}</h2><p class="hint">${q.hint}</p>${q.test?`<p class="warn">${ALERT}<span>${q.warn?q.warn+' ':''}Not on fossils, polished or valuable pieces, or anything with loose fibers. Tap Skip instead.</span></p>`:''}
<div class="grid${q.small?' small':''}${q.opts.length===2?' duo':two?' two':''}" role="group" aria-labelledby="${id}q">${q.opts.map(o=>`<button class="a" data-a="${o[0]}"${ans[qid]===o[0]?' aria-pressed="true"':''}>${svg(o[3])}<span>${o[1]}</span></button>`).join('')}</div>
<div class="foot">${asked.length||!opts.start||forced?'<button class="b2" data-do="back">Back</button>':''}<button class="b2" data-do="skip">${q.test||qid==='magnet'?'Skip':'Not sure'}</button></div>`,quiet)}
    function card(x,i){
      const e=x.e,bars=`<i aria-hidden="true">${[1,2,3].map(n=>`<u class="${x.level>=n?'on':''}"></u>`).join('')}</i>`;
      const body=`<p>${e.about}</p>
${x.yes.length?`<p class="lab">What fits</p><ul class="fit">${x.yes.slice(0,i?3:5).map(y=>`<li>${TICK}<span>${y.q.name}: ${y.o[2]}</span></li>`).join('')}</ul>`:''}
${x.no.length?`<p class="lab">What doesn’t</p><ul class="fit">${x.no.slice(0,3).map(y=>`<li>${y.rare?QUERY:NOPE}<span>${y.q.name}: you said ${y.o[2]}. ${y.rare?'That happens, but it’s usually':'It’s usually'} ${y.usual.slice(0,4).join(', or ')||'something else'}.</span></li>`).join('')}</ul>`:x.yes.length?'<p class="lab">Nothing you said goes against it.</p>':''}
${e.care?`<p class="care">${ALERT}<span>${e.care}</span></p>`:''}
<button class="${i||x.level<1?'b2':'b1'} wide" data-pick="${i}">This is my rock<span class="sr">: ${e.save}</span></button>`;
      return`<li class="card${i?'':' top'}"><p class="lev">${bars}${x.word}</p><h3>${e.name}</h3><p class="ty">${e.made?'Made by people':e.type==='Mineral / crystal'?'Mineral or crystal':e.type}</p>${i?`<details><summary>Why it might be this</summary>${body}</details>`:body}</li>`}
    let last=null;
    function results(quiet){
      screen='results';forced=null;const v=verdict(ans);last=v;const [a,b]=v.top;
      const s=separate(a.e,b.e,ans),more=next2(),bare=v.n<2;
      const title=v.cant?'I can’t tell from this':a.level===3?'I think it’s this':a.level===2?'It’s probably this':'It could be one of these';
      const lead=v.cant?(bare?'I need a few more answers before I can guess.':v.n<3?'I need a few more answers before I can guess. These are only the most common things that fit so far.':'Your answers don’t point clearly at anything I know. These are the closest, but don’t trust them much.'):a.level>=2?'Not proof, but it fits what you told me best.':'More than one thing fits. The test below would help most.';
      const sep=!bare&&(a.level<3||b.p>.04)?`<div class="card sep"><h3>${s.q||s.note?'The best test to tell them apart':'Hard to split at home'}</h3>
${s.note?`<p>${s.note}</p>`:''}${s.q&&!s.note?`<p><b>${s.q.name}.</b> ${s.q.q}</p><p>${a.e.name}: ${s.a}.</p><p>${b.e.name}: ${s.b}.</p>`:''}${!s.q&&!s.note?`<p>I don’t have a safe home test that separates ${a.e.name.toLowerCase()} from ${b.e.name.toLowerCase()}. A rock shop, rock club or museum can often tell at a glance.</p>`:''}
${s.q?`<button class="b2 wide" data-test="${s.q.id}">${s.note?s.q.name+' test: answer it now':'I’ve done it. Answer now'}</button>`:''}</div>`:'';
      show(`${bar('Name that rock')}<h2 tabindex="-1">${title}</h2><p class="hint">${lead}</p>${v.cant&&more?'<button class="b1 wide" data-do="more" style="margin-top:12px">Answer more questions</button>':''}
${bare?'':`<ol style="list-style:none;margin:0;padding:0">${card(a,0)}</ol>${sep}<ol start="2" style="list-style:none;margin:0;padding:0">${v.top.slice(1).map((x,i)=>card(x,i+1)).join('')}</ol>`}
<div class="card"><h3>${bare?'No idea?':'None of these?'}</h3><p>That’s normal. Lots of rocks can’t be named by looks alone. Save it with no name for now and ask someone local.</p><button class="b2 wide" data-do="mystery">Save it as a mystery rock</button></div>
<details><summary>See or change my answers</summary><ul class="ans">${asked.map(k=>`<li><button data-edit="${k}"><span>${Qby[k].name}: ${ans[k]?Qby[k].by[ans[k]][2]:'skipped'}</span><span>Change</span></button></li>`).join('')}</ul></details>
<div class="row">${more&&!v.cant?'<button class="b2" data-do="more">Answer more questions</button>':''}<button class="b2" data-do="again">Start over</button></div>
<p class="note">This covers about ${Math.floor(ENTRIES.length/10)*10} common finds, not every rock there is. Don’t buy, sell, taste or grind anything because of it.</p>`,quiet);
      live.textContent=bare?title:`${title}. ${v.top.map(x=>x.word+': '+x.e.name).join('. ')}.`;
    }
    function next2(){const rank=score(ans);let best=null,bs=.03;for(const q of Q){if(ans[q.id]||q.id==='kind'&&ans.kind||asked.includes(q.id)||!allowed(q,ans,rank))continue;const w=weigh(q,ans,rank);if(w.gain*q.ease>bs){bs=w.gain*q.ease;best=q.id}}
      return best||asked.find(k=>!ans[k]&&allowed(Qby[k],ans,rank))||null}
    const testList=()=>asked.filter(k=>ans[k]).map(k=>Qby[k].name+': '+Qby[k].by[ans[k]][2]);
    function drop(k){delete ans[k];asked=asked.filter(x=>x!==k)}
    function tidy(){ // an edited answer can rule out questions already asked
      const rank=score(ans);asked.slice().forEach(k=>{const q=Qby[k];if(k!=='kind'&&ans[k]&&(k==='life'||k==='marks'||q.test)&&!allowed(q,Object.assign({},ans,{[k]:undefined}),rank)&&(k==='life'||k==='marks'?ans.kind!=='life':ans.kind==='life'))drop(k)})}
    function answer(a){
      const q=screen;if(!Qby[q])return;if(a)ans[q]=a;else delete ans[q];if(!asked.includes(q))asked.push(q);
      if(q==='kind')tidy();
      if(forced){const f=forced;forced=null;if(f==='edit'&&q==='kind')return step();return results()}step()}
    function back(){
      if(forced){forced=null;return results()}
      const k=asked[asked.length-1];if(!k)return intro();
      asked.pop();ask(k);delete ans[k]; // drawn first, so the old answer shows as chosen
    }
    root.addEventListener('click',ev=>{
      const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
      if(d.a)return answer(d.a);
      if(d.test){forced='test';return ask(d.test)}
      if(d.edit){forced='edit';return ask(d.edit)}
      if(d.pick){const x=last.top[+d.pick],e=x.e;const fits=x.yes.slice(0,3).map(y=>y.q.name.toLowerCase()+' ('+y.o[2]+')').join(', ');
        return opts.onPick&&opts.onPick({name:e.save,type:e.type,why:e.about+(fits?' It fits on '+fits+'.':''),tests:testList(),id:e.id,manmade:e.made,confidence:x.word,care:e.care})}
      switch(d.do){
        case'close':return opts.onClose&&opts.onClose();
        case'begin':case'again':reset();return step();
        case'skip':return answer(null);
        case'back':return back();
        case'more':{const n=next2();if(n){forced='test';ask(n)}return}
        case'mystery':return opts.onPick&&opts.onPick({name:'Mystery rock',type:{crystal:M,life:F}[ans.kind]||R,why:'Not named yet.'+(last.n<2?'':' The closest guesses were '+last.top.map(x=>x.e.name).join(', ')+'.'),tests:testList(),id:null,manmade:false,confidence:'Can’t tell',care:''});
      }
    });
    reset();opts.start?step(true):intro(true);
    return{destroy(){host.remove()},restart(){reset();opts.start?step():intro()}};
  }

  window.detective={mount,entries:ENTRIES.map(e=>({id:e.id,name:e.name,type:e.type,manmade:e.made})),_engine:{ART,ENTRIES,Q,Qby,score,next,verdict,separate,likely,HARD,LIMITS,typical,allowed}};
})();
