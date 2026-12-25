// Drawings made for Pocket: the taped rock, a stand-in for each kind of rock with no photo, and the small icons.
window.pocketArt=(()=>{
const TAPE='#ff3d81',TAPE_D='#d61f62',TAPE_L='#ff78a8';
const svg=(vb,x,a='')=>`<svg viewBox="${vb}" aria-hidden="true" ${a}>${x}</svg>`,p=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const safe=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// a rock with a strip of flagging tape tied round it. words are written along the tape
function hero(words='keep this one'){
  const w=safe(words),size=Math.max(10.5,Math.min(24,268/Math.max(1,String(words).length)));
  return svg('0 0 360 250',`
   <ellipse cx="184" cy="228" rx="146" ry="13" fill="var(--rock)"/>
   ${p('M40 176 62 98 124 44 222 26 300 74 330 158 294 214 92 226Z','#8b98a3')}
   ${p('M62 98 124 44 222 26 204 86 116 106Z','#dfe5ea')}
   ${p('M222 26 300 74 330 158 246 134 204 86Z','#aab5be')}
   ${p('M116 106 204 86 246 134 222 220 92 226 40 176 62 98Z','#c3ccd3')}
   ${p('M116 106 204 86 246 134 150 160Z','#d3dae0')}
   ${p('M246 134 330 158 294 214 222 220Z','#74828e')}
   ${p('M40 176 92 226 222 220 230 192 110 194Z','#9aa7b1')}
   <path d="M150 60l28-9M136 72l16-5M268 84l22 14M84 206l30-3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none"/>
   <g class="tails">
    ${p('M262 152C286 124 304 128 322 96L346 104 340 80C322 122 296 118 256 140Z',TAPE_D)}
    ${p('M260 160C290 162 306 178 344 168L336 186 352 198C312 206 286 188 254 178Z',TAPE)}
   </g>
   ${p('M50 150 241 141 330 158 324 184 236 173 42 183Z',TAPE)}
   ${p('M241 141 330 158 324 184 236 173Z',TAPE_D)}
   ${p('M50 150 64 149.300 57 182.200 42 183Z',TAPE_L)}
   ${p('M240 136 268 134 276 160 266 184 238 182 230 158Z',TAPE)}
   ${p('M240 136 268 134 258 158 230 158Z',TAPE_L)}
   ${p('M268 134 276 160 266 184 258 158Z',TAPE_D)}
   <path id="tapeLine" d="M68 171.500 232 163.500" fill="none"/>
   <text font-size="${size}" font-weight="700" fill="#141416" style="font-size:${size}px" dominant-baseline="auto"><textPath href="#tapeLine" startOffset="2">${w}</textPath></text>`,'class="heroart"');
}
// no photo yet: a rock, a crystal or a fossil, in the same cut-stone greys
const KIND={
 rock:p('M9 33 14 18 26 10 40 13 50 27 46 41 30 46 15 43Z','#a8b3bc')+p('M14 18 26 10 40 13 32 23 19 26Z','#e1e6ea')+p('M40 13 50 27 38 31 32 23Z','#c0c9d0')+p('M38 31 50 27 46 41 30 46Z','#7b8894'),
 crystal:p('M20 46 16 26 24 8 32 26 30 46Z','#dfe5ea')+p('M24 8 32 26 30 46H24Z','#a8b3bc')+p('M32 46 34 30 43 18 47 32 43 46Z','#c9d1d7')+p('M43 18 47 32 43 46H39Z','#7b8894')+p('M16 46 9 34 11 24 18 32 21 46Z','#93a0ab'),
 fossil:'<circle cx="29" cy="28" r="19" fill="#c3ccd3"/><path d="M29 28c2-3 6-1 5 3-2 5-10 4-11-2-1-8 9-12 15-7 8 7 3 20-9 20-13 0-19-14-12-23" fill="none" stroke="#74828e" stroke-width="3.500" stroke-linecap="round"/><path d="M41 15l-4 5M47 27l-7 1M41 41l-5-5M28 47v-6M14 40l5-4" stroke="#74828e" stroke-width="2.500" stroke-linecap="round"/>'
};
const rock=t=>svg('0 0 58 56',KIND[/fossil/i.test(t||'')?'fossil':/mineral|crystal/i.test(t||'')?'crystal':'rock'],'class="stand"');
const I={ // 24 grid, line icons
 rock:'<path d="M3 17.500 5.500 9l5-4.500 6.500 1.500 4 6.500-1.500 5.500-6 2H6z"/><path d="m5.500 9 6 2 5.500-5M11.500 11l2 9"/>',
 camera:'<path d="M3 8h4l1.500-3h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>',
 pile:'<path d="M3 19l3-6h5l2 6zM11.500 19l2.500-7h4l3 7zM7.500 12l2-6h5l1.500 5"/>',
 split:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16M3 12h18"/>',
 form:'<path d="M5 3h14v18H5zM8.500 8h7M8.500 12h7M8.500 16h4"/>',
 look:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5.500 5.500"/>',
 ask:'<path d="M4 4h16v12h-8l-4.500 4v-4H4z"/><path d="M10 8.500a2 2 0 1 1 2.500 2v1M12.500 13.600v.1"/>',
 target:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4"/>',
 test:'<path d="M7 3v9a5 5 0 0 0 10 0V3h-3.500v9a1.500 1.500 0 0 1-3 0V3zM7 7h3.500M13.500 7H17"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3.500 6h1.500M3.500 12h1.500M3.500 18h1.500"/>',
 show:'<path d="M3 5h18v12H3zM8 21h8M12 17v4"/><path d="m6 14 4-4 3 3 2-2 3 3"/>',
 gap:'<path d="M5 3h14v18H5zM9 8h6M9 16h2"/><path d="M9 12h.1M12 12h.1M15 12h.1"/>',
 dup:'<path d="M8 8h12v12H8z"/><path d="M16 8V4H4v12h4"/>',
 later:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.500l3.500 2"/>',
 star:'<path d="m12 3.500 2.600 5.500 6 .8-4.400 4.100 1.100 5.900L12 17l-5.300 2.800 1.100-5.900-4.400-4.100 6-.8z"/>',
 care:'<path d="M14 3h4v7h-4zM12.500 10h7v3h-7zM13.500 13v7M16 13v7M18.500 13v7M4 7c0 3 4 3 4 0L6 3.500zM4 17c0 3 4 3 4 0l-2-3.500z"/>',
 fact:'<path d="M4 4h16v16H4zM12 11v5.500M12 7.500v.1"/>',
 tumbler:'<circle cx="12" cy="11" r="7.500"/><path d="M5 21h14M8 11.500l2.500-3 3.500 1 1.500 3-3 2.500-3.500-.5z"/>',
 tools:'<path d="M4 7.500 9 3l4 3.500-4.500 4.500zM10.500 9l9 9-2.500 2.500-9-9"/>',
 bit:'<path d="M10 3h4v9h-4zM8.500 12h7l-1.500 6-2 3-2-3z"/>',
 save:'<path d="M12 3v11M7.500 10l4.500 4.500L16.500 10M4 16v5h16v-5"/>',
 load:'<path d="M12 15V4M7.500 8 12 3.500 16.500 8M4 16v5h16v-5"/>',
 sheet:'<path d="M3 5h18v14H3zM3 10h18M9 5v14"/>',
 undo:'<path d="M9 5 4 9.500 9 14M4 9.500h10a5.500 5.500 0 0 1 0 11H9"/>',
 set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 guide:'<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"/>',
 sample:'<path d="M5 8h14v13H5zM8 8V4h8v4M9 14.500l2 2 4-4"/>',
 fossil:'<path d="M12 12c1-2 4-1 3.500 1.500C15 16.500 9 16 8.500 12 8 7 14.500 5 17.500 9c3.500 5-1 11-7 10.500C4 19 2 12 5 8"/>',
 pin:'<path d="M12 21.500c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11z"/><circle cx="12" cy="10.500" r="2"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">${I[k]||I.look}</svg>`;
return{hero,rock,icon,camera:icon('camera')};
})();
