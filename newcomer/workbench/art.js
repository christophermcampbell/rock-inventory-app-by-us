// Drawings of tools, bits and supplies, used by the care guides, My tools and the Bit guide. Nothing here is a photo.
{
// each drawing is 48 x 48: m = metal, w = wood or tan, a = accent, d = dark, l = light
const INK={m:'#9aa3ad',w:'#c79a63',a:'#e8a20c',d:'#4d636d',l:'#e3eae9',b:'#4f9bd1',g:'#3f9a78',p:'#e07f6e'};
const R=(x,y,w,h,c,r=2,t='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${INK[c]}"${t&&` transform="${t}"`}/>`,C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${INK[c]}"/>`,L=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${INK[c]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,S=(d,c)=>`<path d="${d}" fill="${INK[c]}"/>`;
const bit=(x,head)=>R(x-1.500,22,3,19,'m',1)+head;
const TOOLS={
 rotary:['Rotary tool','dremel variable speed rotary tool kit','Low speed setting matters most',R(8,18,24,13,'d',6)+R(12,18,5,13,'a',0)+R(32,21,6,7,'m',1)+R(38,23.500,6,2,'m',1)+L('M8 25c-5 1-3 9-6 13','d',2)],
 burrs:['Diamond burrs','diamond burr set 1/8 shank 120 grit lapidary','Shaping hard stone',bit(12,C(12,17,6,'b'))+bit(24,R(19.500,9,9,14,'b',2))+bit(36,S('M36 7l6 16H30z','b'))],
 cutoff:['Diamond cutting disc','diamond cutting disc rotary tool 1/8 mandrel','Trimming extra rock',C(24,20,14,'m')+C(24,20,10,'b')+C(24,20,3,'l')+R(22.500,20,3,24,'d',1)],
 discs:['Fine sanding discs','diamond sanding discs rotary tool 400 1000 3000 grit 1/8 shank','Taking out scratches, coarse to fine',C(16,19,10,'w')+C(32,19,10,'a')+C(24,33,10,'p')+C(16,19,2,'l')+C(32,19,2,'l')+C(24,33,2,'l')],
 rubber:['Rubber polishing bits','silicone rubber polishing bits rotary tool 1/8 shank','Smoothing before the final shine',bit(12,S('M12 6c5 6 5 12 4 17H8c-1-5-1-11 4-17z','g'))+bit(24,R(19,10,10,13,'p',3))+bit(36,S('M36 6c5 6 5 12 4 17h-8c-1-5-1-11 4-17z','b'))],
 felt:['Felt polishing wheels','felt polishing wheels rotary tool 1/8 mandrel','Final shine with polish',R(10,8,28,12,'l',4)+L('M14 14h20','w',1.500)+R(22.500,20,3,22,'m',1)],
 cerium:['Cerium oxide polish','cerium oxide polishing powder lapidary','Glassy shine on quartz and jasper',R(11,14,26,28,'l',4)+R(11,21,26,13,'p',0)+R(14,7,20,8,'d',2)+L('M17 27.500h14','l',2.500)],
 alumina:['Aluminum oxide polish','aluminum oxide polishing powder lapidary','Gentler shine on softer stone',R(11,14,26,28,'l',4)+R(11,21,26,13,'b',0)+R(14,7,20,8,'d',2)+L('M17 27.500h14','l',2.500)],
 paper:['Wet/dry sandpaper','wet dry sandpaper assortment 220 to 3000 grit','Hand sanding with water',R(9,8,24,30,'d',1,'rotate(-8 21 23)')+R(14,10,24,30,'w',1)+L('M19 17h14M19 23h14M19 29h9','l',1.500)],
 leather:['Smooth leather piece','smooth leather scraps pieces for polishing','Rubbing in the polish by hand',S('M10 12c8-5 12 1 18-1s12 2 11 9 2 10-3 16-12 1-18 3-10-4-9-11-3-11 1-16z','w')+L('M14 17c6-3 12 0 20-2','l',1.200)],
 vise:['Small clamp or vise','small bench vise soft jaws hobby','Holds the stone, not your fingers',R(8,18,9,14,'m',2)+R(31,18,9,14,'m',2)+C(24,24,7,'p')+R(8,32,32,6,'d',2)+R(40,23,5,3,'d',1)],
 goggles:['Safety goggles','safety goggles anti fog clear','Chips fly',R(5,17,38,16,'d',8)+R(9,20,13,10,'b',5)+R(26,20,13,10,'b',5)],
 mask:['P100 respirator','NIOSH P100 half mask respirator','Stone dust harms your lungs',S('M24 9c9 0 14 9 13 18-1 8-7 12-13 12s-12-4-13-12C10 18 15 9 24 9z','d')+C(11,30,7,'p')+C(37,30,7,'p')+R(20,27,8,6,'m',2)],
 gfci:['GFCI safety plug','GFCI adapter plug portable','Cuts the power if water gets in',R(12,8,24,32,'l',5)+R(16,13,3,8,'d',1)+R(29,13,3,8,'d',1)+C(24,24,2.500,'d')+R(16,30,7,5,'a',1)+R(25,30,7,5,'g',1)],
 tumbler:['Rock tumbler','rotary rock tumbler kit 3 lb','Rounds and polishes a whole batch',C(24,20,13,'d')+C(24,20,9,'b')+C(21,22,3,'w')+C(27,20,3.500,'p')+R(8,35,32,6,'a',2)],
 grit:['Tumbler grit and polish set','rock tumbler grit refill kit 4 step','One step at a time, coarse to polish',S('M8 16h9l2 24H6z','w')+S('M20 13h9l2 27H18z','m')+S('M32 16h9l2 24H30z','p')],
 brush:['Soft brushes','soft bristle detail brush set cleaning','Loosens dirt without scratching',`<g transform="rotate(-32 24 24)">`+R(2,20,26,8,'a',4)+R(26,17,9,14,'m',2)+`<path d="M35 17h9q2 7 0 14h-9z" fill="#c79a63"/><path d="M36 20.500h8M36 24h9M36 27.500h8" stroke="#8d6536" stroke-width="1.300"/></g>`],
 blower:['Air blower bulb','camera lens air blower bulb','Blows dust off without touching',S('M8 28c0-9 7-13 14-13 6 0 9 4 9 8v4c0 5-4 9-10 9-7 0-13-3-13-8z','d')+S('M30 22l14 2v3l-14 2z','m')],
 picks:['Dental picks','stainless steel dental pick set hobby','Lifts dirt and soft rock away',L('M12 42L22 20','m',3.500)+L('M22 20c2-6 6-8 9-6','m',2)+L('M27 42l5-20','m',3.500)+L('M32 22c0-7 5-9 8-7','m',2)],
 pinvise:['Pin vise with needles','pin vise hand tool with needles','Tiny, careful scraping',R(20,18,8,24,'m',3)+R(20,24,8,8,'d',0)+R(22,12,4,7,'m',1)+R(23.200,3,1.600,10,'d',0)],
 loupe:['Magnifier with light','10x loupe magnifier with LED light','See what you’re about to touch',L('M29 29l12 12','d',6)+C(20,20,13,'d')+C(20,20,9.500,'b')+L('M15 18c1-3 4-4 6-4','l',2)],
 b72:['Paraloid B-72','Paraloid B-72 fossil consolidant','Museum glue for crumbly fossils',S('M18 7h12v8l5 7v18a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V22l5-7z','l')+R(13,26,22,10,'g',0)+R(18,4,12,5,'d',1)],
 gloves:['Nitrile gloves','nitrile gloves disposable','For glue and chemicals',S('M14 42V25l-5-6c-2-3 1-5 3-3l5 5V9c0-3 4-3 4 0v-2c0-3 4-3 4 0v2c0-3 4-3 4 0v3c0-3 4-3 4 0v18c0 5-2 7-2 12z','b')],
 silica:['Silica gel packs','silica gel packets desiccant','Keeps damp air off',R(9,10,30,28,'l',3)+L('M9 15h30M9 33h30','m',1.500)+C(18,22,2.500,'b')+C(25,26,2.500,'b')+C(31,21,2.500,'b')+C(22,29,2,'b')],
 box:['Display box with a lid','clear display box with lid rock specimen','Keeps off dust and bumps',R(7,14,34,27,'b',3)+R(10,18,28,20,'l',1)+S('M17 36l4-11 6-3 5 14z','p')+R(5,9,38,6,'d',2)],
 putty:['Museum putty','museum putty clear','Holds it upright, comes off clean',S('M9 34c0-7 6-7 9-11s8-6 12-2 9 6 9 12-6 7-15 7-15-1-15-6z','l')+S('M20 21l5-14 7 13z','p')],
 sticks:['Bamboo skewers','bamboo skewers thin','Softer than metal for tight spots',L('M10 40L30 7','w',2.500)+L('M18 41L38 9','w',2.500)+L('M26 42l15-24','w',2.500)]
};

// ---------- more drawings: things in My tools and the Bit guide that the care guides don't list ----------
const shank=R(22.5,26,3,18,'m',1),sq=(x,y,w,h,c,r)=>R(x,y,w,h,c,r),speck=(...p)=>p.map(([x,y])=>C(x,y,1.1,'l')).join('');
const arrow=S('M34 5l9 9h-6v9h-6v-9h-6z','a');
const BITART={
 s_ball:shank+C(24,17,9,'b')+speck([20,14],[26,12],[28,19],[22,21]),s_needle:shank+S('M24 4l3 23h-6z','b')+speck([24,18],[24,23]),
 s_flame:shank+S('M24 5c7 8 8 15 5 22h-10c-3-7-2-14 5-22z','b')+speck([22,15],[26,20],[22,23]),s_cyl:shank+R(17,8,14,19,'b',1)+speck([21,12],[27,15],[21,19],[27,23]),
 s_round:shank+R(17,8,14,19,'b',7)+speck([21,14],[27,16],[22,21]),s_cone:shank+S('M14 9h20l-7 18h-6z','b')+speck([20,13],[27,13],[24,20]),
 s_wheel:shank+R(9,16,30,9,'b',2)+speck([14,20],[21,21],[28,19],[35,21]),s_cup:shank+S('M8 10h32c0 9-6 16-13 17h-6c-7-1-13-8-13-17z','b')+speck([15,14],[24,18],[33,14]),
 s_tear:shank+S('M24 4c3 6 10 9 10 15a10 9 0 0 1-20 0c0-6 7-9 10-15z','b')+speck([20,18],[27,16],[25,23]),
 dsm:bit(12,C(12,17,5,'b'))+bit(24,S('M24 6l3 17h-6z','b'))+bit(36,R(32,12,8,11,'b',1)),dmd:shank+S('M24 4c9 9 10 16 6 23h-12c-4-7-3-14 6-23z','b')+speck([21,15],[27,18],[22,23]),
 dwd:shank+R(6,13,36,12,'b',3)+speck([12,17],[20,20],[29,17],[37,21]),ddi:R(22.5,20,3,24,'d',1)+C(24,20,16,'m')+C(24,20,13,'b')+C(24,20,8,'m')+C(24,20,2.5,'l')+[0,60,120,180,240,300].map(a=>C(24+5.5*Math.cos(a*Math.PI/180),20+5.5*Math.sin(a*Math.PI/180),1.3,'l')).join(''),
 bgs:shank+S('M16 25l4-19h8l4 19z','g')+speck([22,12],[26,18],[21,21]),pink:shank+S('M15 26l5-20h8l5 20z','p'),orange:shank+R(14,8,20,18,'a',3),brown:shank+R(8,13,32,12,'w',2),
 cone:shank+S('M24 5l8 21H16z','w'),cut:shank+R(17,8,14,18,'m',5)+L('M19 24l9-15M23 26l8-13M18 18l6-9','d',1.6),carb:shank+C(24,18,8,'m')+L('M18 21l9-9M22 25l9-10','d',1.6)+R(22.5,35,3,9,'a',1),
 drl:R(22,28,4,16,'m',1)+S('M24 3l3 5v21h-6V8z','m')+L('M21 27l6-5M21 21l6-5M21 15l6-5','d',1.8),sdr:shank+R(14,7,20,20,'w',2)+R(14,4,20,4,'d',1)+speck([18,13],[25,16],[30,21],[19,22]),
 rub:R(22.5,20,3,24,'m',1)+C(24,20,14,'d')+speck([17,15],[29,14],[31,24],[19,27])+C(24,20,3,'m'),sdi:C(18,20,12,'w')+C(30,28,12,'a')+C(30,28,2.5,'l'),
 flp:shank+[0,45,90,135,180,225,270,315].map(a=>R(23,4,5,13,'w',1,`rotate(${a} 24 18)`)).join('')+C(24,18,4,'d'),buf:R(22.5,20,3,24,'m',1)+C(24,20,14,'w')+L('M14 15l19 11M13 22l14 9M20 9l15 9','d',1.4)+C(24,20,2.5,'m'),
 wbd:R(22.5,20,3,24,'m',1)+[0,40,80,120,160,200,240,280,320].map(a=>L('M24 20q8-3 12-9','l',3).replace('/>',` transform="rotate(${a} 24 20)"/>`)).join('')+C(24,20,4,'m'),
 flt:R(22.5,20,3,24,'m',1)+R(9,11,30,15,'l',4)+L('M12 15h24M12 21h24','m',1),tub:R(9,17,30,22,'d',4)+R(7,11,34,8,'m',3)+R(15,24,18,8,'a',1),
 wire:shank+[12,16,20,24,28,32,36].map(x=>L(`M24 26L${x} 6`,'m',1.8)).join('')+R(20,22,8,6,'d',1),soft:shank+[14,17,20,23,26,29,32].map(x=>L(`M24 26L${x} 7`,'d',2.4)).join('')+R(20,22,8,6,'m',1),
 man:R(10,14,3,28,'m',1)+R(7,9,9,5,'m',1)+R(22.5,14,3,28,'m',1)+R(20,6,8,9,'a',2)+R(35,20,3,22,'m',1)+S('M36.5 5l3 16h-6z','m')+L('M35 17h3M35 13h3','d',1.2),
 col:R(9,10,9,26,'m',2)+L('M13.5 11v14','d',1.6)+R(26,16,15,15,'d',3)+C(33.5,23.5,4,'l'),cof:R(22.5,20,3,24,'m',1)+C(24,20,15,'d')+L('M12 14l24 12M12 26l24-12M24 6v28','m',1)+C(24,20,4,'a'),
 coblk:R(22.5,20,3,24,'m',1)+C(24,20,15,'d')+L('M10 20h28M24 6v28','m',1)+C(24,20,2.5,'l'),saw:R(22.5,20,3,24,'d',1)+[...Array(16)].map((_,i)=>S('M22 7l4-4v5z','m').replace('/>',` transform="rotate(${i*22.5} 24 20)"/>`)).join('')+C(24,20,13,'m')+C(24,20,2.5,'l'),
 slv:R(8,12,14,24,'w',7)+R(11,13,8,6,'d',4)+R(27,17,12,19,'w',6)+R(30,18,6,5,'d',3)
};
Object.assign(TOOLS,{
 hammer:['Rock hammer','geology rock hammer pointed tip','Breaking rock in the field',R(21,14,6,30,'w',2)+S('M6 12c6-6 14-7 21-6h10v11H25C18 16 12 15 6 12z','m')],
 chisel:['Cold chisel','cold chisel masonry set','Splitting layers and freeing crystals',R(19,5,10,24,'d',3)+S('M20 29h8l2 14H18z','m')],
 bucket:['Bucket and sifter','classifier sifting screen gem mining bucket','Washing and sorting gravel',S('M10 18h28l-4 24H14z','b')+R(7,12,34,8,'w',2)+L('M12 16h24M17 12v8M24 12v8M31 12v8','d',1.2)+L('M10 26c-6-2-6 8 3 9','m',2)],
 magnet:['Strong magnet','neodymium magnet with hook','Home test for iron',S('M10 6h9v18a5 5 0 0 0 10 0V6h9v19a14 14 0 0 1-28 0z','a')+R(10,6,9,7,'l',0)+R(29,6,9,7,'l',0)],
 streak:['Streak plate','unglazed porcelain streak plate','Shows a mineral’s true powder color',R(6,12,36,24,'l',3)+L('M13 28l10-9','a',3.5)+L('M24 30l10-9','d',3.5)],
 nail:['Hardness test kit','mohs hardness test kit','Penny, nail and glass scratch tests',C(14,20,9,'w')+C(14,20,6,'a')+R(29,6,8,3,'m',1)+S('M31 9h4v24l-2 9-2-9z','m')],
 uv:['UV flashlight','365nm uv flashlight minerals','Makes some minerals glow',R(6,19,24,11,'d',3)+S('M30 16h7v17h-7z','m')+L('M40 18l5-3M41 24.5h5M40 31l5 3','p',2.4)],
 scale:['Small digital scale','digital pocket scale grams ounces','Weighing for the tumbler',R(7,26,34,15,'d',4)+R(11,18,26,7,'m',2)+R(16,30,16,7,'g',1)],
 calipers:['Digital calipers','digital calipers 6 inch','Measuring size',R(4,18,40,6,'m',1)+S('M9 8h5v32l-5-6z','m')+R(23,13,14,14,'d',2)+R(25,16,10,5,'g',1)+S('M22 24h5v10l-5 6z','m')],
 drill8150:['Cordless rotary tool','cordless rotary tool variable speed','Quick, light jobs',R(8,17,26,15,'d',7)+R(12,17,5,15,'g',0)+R(34,21,6,7,'m',1)+R(40,23.5,6,2,'m',1)],
 flex:['Flex shaft','rotary tool flex shaft attachment','Keeps the motor away from water',L('M6 10c18-4 2 28 22 24','d',5)+R(27,29,13,8,'m',3)+R(40,31.5,6,3,'b',1)],
 vibe:['Vibratory tumbler','vibratory rock tumbler','Fast smoothing and polishing',S('M8 12h32l-4 20H12z','b')+R(14,32,20,8,'d',2)+C(18,18,3,'w')+C(26,19,3.5,'p')+C(33,17,2.5,'a')+L('M4 16v10M44 16v10','a',2)],
 trimsaw:['Trim saw','lapidary trim saw diamond blade','Cutting slabs and bigger rocks',R(5,26,38,14,'d',3)+S('M10 26a14 14 0 0 1 28 0z','b')+C(24,26,3,'l')],
 cab:['Cabbing machine','cabbing machine lapidary diamond wheels','Shaping and polishing on wet wheels',R(5,32,38,8,'d',2)+R(8,14,7,18,'b',2)+R(17,14,7,18,'g',2)+R(26,14,7,18,'p',2)+R(35,14,6,18,'l',2)+R(4,21,40,3,'m',1)]
});
const wrap=x=>`<svg viewBox="0 0 48 48" aria-hidden="true">${x}</svg>`;
window.toolArt=TOOLS;
window.bitArt=k=>wrap(BITART[k]||TOOLS[k]?.[3]||'');
}
