// The stamps. Every one is drawn here in a single ink (currentColor), the way a rubber stamp prints.
// --kp is the paper colour, used where the ink is cut away to show a line.
// stampArt.mission(key,{date,ghost}) and stampArt.place(name,{date,ghost}) both return an SVG string.
window.stampArt=(()=>{
const n1=x=>Math.round(x*10)/10;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=(d,x='')=>`<path d="${d}" fill="currentColor" ${x}/>`;                       // solid ink
const k=(d,x='')=>`<path d="${d}" fill="var(--kp,#fff)" ${x}/>`;                       // cut away
const s=(d,w=3,x='')=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const ks=(d,w=2.2,x='')=>`<path d="${d}" fill="none" stroke="var(--kp,#fff)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const kf=(d,w=5)=>`<path d="${d}" fill="currentColor" stroke="var(--kp,#fff)" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"/>`; // ink with a clear edge round it
const c=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`,kc=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--kp,#fff)"/>`,sc=(x,y,r,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const g=(t,x)=>`<g transform="${t}">${x}</g>`;
const star=(x,y,R,r=R*.32,n=4)=>{let d='';for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r:R;d+=(i?'L':'M')+n1(x+Math.cos(a)*q)+' '+n1(y+Math.sin(a)*q)}return d+'Z'};
const blob=(R,seed,amp=.1,cx=0,cy=0,sy=1)=>{const p=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2,q=R*(1+amp*Math.sin(a*2+seed)+amp*.6*Math.sin(a*3+seed*2.3)+amp*.3*Math.sin(a*5+seed*4));p.push(n1(cx+Math.cos(a)*q)+' '+n1(cy+Math.sin(a)*q*sy))}return'M'+p.join('L')+'Z'};
// one upright quartz point: solid, with its edges cut in and the lit side hatched
const point=(x,y,w,h,r=0)=>{const t=-h-w*1.5,m=-w*.3;let hatch='';for(let q=-h+5;q<-3;q+=5)hatch+=`M${n1(-w+2.500)} ${n1(q+3)}L${n1(m-2)} ${n1(q-1)}`;
  return g(`translate(${x} ${y}) rotate(${r})`,kf(`M${-w} 0V${-h}L${n1(m*.4)} ${n1(t)}L${w} ${-h}V0Z`,5)+ks(`M${n1(m)} 0V${n1(-h+w*.25)}L${n1(m*.4)} ${n1(t+3)}M${-w+1} ${-h}L${n1(m)} ${n1(-h+w*.25)}L${w-1} ${-h}`,1.900)+ks(hatch,1.500))};
const pebble=(x,y,q=1,r=0)=>g(`translate(${x} ${y}) rotate(${r}) scale(${q})`,kf('M-14 6L-12-6L-2-12L10-9L15 2L9 10L-6 11Z',4)+ks('M-12-6L-3 0L-6 11M-3 0L9-1L10-9M9-1L15 2',1.800));
const hammer=(t)=>g(t,`<g stroke="var(--kp,#fff)" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${f('M-32 3Q-16-13 0-13L13-13V-16H25V4H13V1H5V22H-5V1Q-20-2-32 3Z')}${f('M-7 21H7L8 54Q0 59-8 54Z')}</g>`+ks('M-6 29H6M-6.500 36H6.500M-7 43H7',1.800)+ks('M14-12V1',1.500));
// ammonite: a log spiral cut into a solid shell, with ribs that bend as they cross each turn
function ammonite(R){
  const turns=3.300,w=2.150,rad=t=>R*Math.pow(w,-t/(2*Math.PI)),P=(t,q)=>n1(Math.cos(t)*q)+' '+n1(Math.sin(t)*q);
  let out='';for(let t=0;t<=2*Math.PI+.01;t+=.09)out+=(out?'L':'M')+P(t,rad(t));out+='Z';
  let sp='';for(let t=2*Math.PI*.98;t<turns*2*Math.PI;t+=.1)sp+=(sp?'L':'M')+P(t,rad(t-.0));
  let ribs='';for(let t=.24;t<2*Math.PI*2.500;t+=t<6.300?.215:t<12.600?.27:.4){const a=rad(t)*.955,b=rad(t+2*Math.PI)*1.120;ribs+=`M${P(t,a)}Q${P(t+.1,(a+b)/2)} ${P(t+.02,b)}`}
  return g('rotate(28)',f(out)+ks(sp,2.600)+ks(ribs,1.900))+'';
}
function trilobite(q=1){let r='';for(let i=0;i<7;i++){const y=-8+i*6,w=19-i*1.700;r+=`M-5 ${y}L${-w} ${y+4}M5 ${y}L${w} ${y+4}`}
  return g(`scale(${q})`,f('M0-34C16-34 25-24 26-12L22-6C20 14 14 32 0 40C-14 32-20 14-22-6L-26-12C-25-24-16-34 0-34Z')+ks('M-6-31C-9-22-8-14-6-9V34M6-31C9-22 8-14 6-9V34M-23-9Q0-14 23-9',1.900)+ks(r,1.700)+kc(-14,-21,3)+kc(14,-21,3))}
const wave=(y,w,h=4,n=5)=>{let d=`M${-w} ${y}`;for(let i=0;i<n;i++)d+=`q${n1(w/n/2)} ${-h} ${n1(w/n)} 0t${n1(w/n)} 0`;return d};
const gemTop=(R)=>{const P=(r,a)=>n1(Math.cos(a)*r)+' '+n1(Math.sin(a)*r),A=i=>(i+.5)*Math.PI/4;return{P,A,R}};

// each drawing sits in a circle of about 50 around 0,0
const ART={
 first:()=>g('translate(-7 2)',f('M-36 42L-42 24L-26 7L-2 2L18 13L28 31L22 42Z')+ks('M-26 7L-15 22L-36 41M-15 22L8 24L-2 2M8 24L21 41M8 24L18 13'))+hammer('translate(13 -21) rotate(-36)')+s('M-32-2L-46-8M-25-11L-34-26M-13-14L-14-31',3.400),
 photo:()=>f('M-54-24H-26L-19-37H17L24-24H50Q56-24 56-18V32Q56 38 50 38H-54Q-60 38-60 32V-18Q-60-24-54-24Z')+kc(0,7,26)+sc(0,7,21.500,3)+f('M-13 2L-7-6H7L13 2L0 20Z')+ks('M-13 2H13M-7-6L-4 2L0 20L4 2L7-6',1.700)+k('M34-17H48V-9H34Z')+ks('M-52-15H-34M-52-8H-38',2.200),
 name:()=>g('translate(-10 22)',f('M-32 20L-37 2L-22-14L2-17L23-6L29 12L20 21Z')+ks('M-22-14L-13 2L-32 19M-13 2L10 4L2-17M10 4L20 20M10 4L23-6'))+s('M-12 8C-26-14-8-22 6-24',2.400)+g('translate(4 -24) rotate(14)',kf('M0 0L12-15H50V15H12Z',5)+kc(10,0,3.800)+ks('M20-6Q24-11 27-6T34-6T42-7M20 5H38',2.200)),
 test:()=>`<path d="M-24 6V-18A24 24 0 0 1 24-18V6" fill="none" stroke="currentColor" stroke-width="17"/>`+ks('M-34-6H-14M14-6H34',3)+g('translate(0 34)',f('M-22 12L-25 0L-12-11L6-12L21-3L24 9L16 14Z')+ks('M-12-11L-5 1L-20 12M-5 1L12 2L6-12M12 2L16 13',1.900))+s('M-24 13V19M24 13V19M-12 11V17M12 11V17M0 9V15',2.800),
 detective:()=>`<path d="M16 16L41 41" stroke="currentColor" stroke-width="12" stroke-linecap="round"/>`+ks('M21 21L26 26',3)+kc(-8,-8,37)+sc(-8,-8,33,6)+sc(-8,-8,26.500,1.600)+g('translate(-8 12) scale(.62)',point(-15,0,9,18,-14)+point(15,0,9,16,14)+point(0,2,12,30))+f(star(9,-26,7)),
 map:()=>[48,38,28,18].map((r,i)=>s(blob(r,.6+i*.35,.11,i*2.500-2,i*3-1,.86),i%2?1.600:2.400)).join('')+kf('M4 20C-10 2-14-6-14-14A18 18 0 0 1 22-14C22-6 18 2 4 20Z',6)+kc(4,-14,7),
 tools:()=>g('translate(0 2)',
   g('translate(-46 0)',f('M-7-34L7-34L5-24H4V14H-4V-24H-5Z')+ks('M-6-30H6',1.600))+ // chisel
   g('translate(-20 0)',f('M-3 14V-14H3V14Z')+f('M-8-14H8V-20H-8Z')+f('M-8-21L-10-40H10L8-21Z')+ks('M-4-24L-5-38M0-24V-38M4-24L5-38',1.600))+ // brush
   g('translate(9 -22) scale(.78)',f('M-26 3Q-13-13 0-13L10-13V-16H22V4H10V1H5V50H-5V1Q-16-2-26 3Z'))+
   g('translate(46 0)',sc(0,-24,13,5)+f('M-3.500-9H3.500V14H-3.500Z')+s('M-5-28Q-3-32 2-32',2))+
   kf('M-66 4H66V38Q66 42 62 42H-62Q-66 42-66 38Z',5)+ks('M-61 10H61',2,'stroke-dasharray="5 4"')+ks('M-33 14V38M-6 14V38M21 14V38',2)),
 fossil:()=>ammonite(49),
 crystal:()=>point(-25,30,9,24,-24)+point(26,30,9,20,25)+point(-13,33,10,38,-9)+point(15,33,10,33,11)+point(1,36,13,52)+f('M-44 38Q-40 26-26 28Q-8 24 4 28Q22 23 32 28Q44 28 45 38Q30 47 0 47T-44 38Z','stroke="var(--kp,#fff)" stroke-width="3"')+ks('M-30 36L-20 32M-6 40L4 34M18 40L28 34',1.900),
 each:()=>g('translate(0 -30)',trilobite(.72))+g('translate(-29 34) scale(.66)',point(-13,0,9,20,-14)+point(13,0,9,16,14)+point(0,2,12,34))+pebble(28,22,1.400,-6),
 five:()=>[[-24,-19,1,-10],[24,-20,1.050,14],[-9,-31,1.050,20],[11,-33,.95,-18],[1,-17,1.100,6]].map(a=>pebble(...a)).join('')+kf('M-38-12H38V20Q36 36 0 48Q-36 36-38 20Z',5)+ks('M-32-5H32M-32-1V18Q-30 30 0 41Q30 30 32 18V-1',2,'stroke-dasharray="5 4"')+ks('M-12 12Q0 22 12 12',2.200)+kc(-33,-7,0),
 shelf:()=>f('M-64-3H64V4H-64ZM-64 39H64V46H-64ZM-64-42H-58V46H-64ZM58-42H64V46H58Z')+g('translate(-38 -3) scale(.6)',point(-10,0,8,20,-12)+point(10,0,8,14,14)+point(0,0,11,32))+g('translate(-5 -20) scale(.34)',ammonite(48))+g('translate(33 -17)',f('M-13 14L-14-6L-5-15L9-13L14-1L12 14Z')+ks('M-5-15L-1-2L-13 13M-1-2L13-1M-1-2L3 13',1.800))+g('translate(-40 25)',f('M-14 14V0A14 14 0 0 1 14 0V14Z')+ks('M-8 14V1A8 8 0 0 1 8 1V14M-2 14V3A2 2 0 0 1 2 3V14',1.900))+g('translate(-6 24) scale(.42)',trilobite(1))+g('translate(33 39) scale(.5)',point(-22,0,9,18,-6)+point(0,0,10,30)+point(22,0,9,14,8)),
 colors:()=>{const R=48,r=25,P=(q,i)=>{const a=(i+.5)*Math.PI/4;return[n1(Math.cos(a)*q),n1(Math.sin(a)*q)]};let o='',seg=i=>`M${P(R,i)}L${P(R,i+1)}L${P(r,i+1)}L${P(r,i)}Z`;
   const hat=(i,n)=>{let d='';for(let j=1;j<n;j++){const t=j/n,a=P(R,i),b=P(R,i+1),e=P(r,i),h=P(r,i+1);d+=`M${n1(a[0]+(b[0]-a[0])*t)} ${n1(a[1]+(b[1]-a[1])*t)}L${n1(e[0]+(h[0]-e[0])*t)} ${n1(e[1]+(h[1]-e[1])*t)}`}return d},
    ring=(i,n)=>{let d='';for(let j=1;j<n;j++){const q=r+(R-r)*j/n;d+=`M${P(q,i)}L${P(q,i+1)}`}return d};
   for(const i of[0,3,5])o+=f(seg(i));o+=s(hat(1,7),1.800)+s(ring(2,5),2)+s(ring(4,8),1.400)+s(hat(6,4),2.400)+s(ring(7,4),1.600)+s(hat(7,5),1.600)+ks(ring(3,4),2);
   let ol='',il='',sp='';for(let i=0;i<8;i++){ol+=(i?'L':'M')+P(R,i);il+=(i?'L':'M')+P(r,i);sp+=`M${P(r,i)}L${P(R,i)}`}
   return o+s(ol+'Z',3.500)+s(il+'Z',3)+s(sp,2.600)+f(star(0,0,15,4.500))},
 places:()=>f('M-58 30L-30-14L-19 2L2-36L28 6L37-6L58 30Z')+ks('M-11-13L-4-18L2-11L8-18L15-12M-37-3L-31-7L-26-1L-22-3',2.400)+ks('M-40 30C-20 22-34 14-14 12S4 22 20 18S28 28 44 27',3,'stroke-dasharray="1 6"')+[[-40,30],[-6,12],[44,27]].map(([x,y])=>g(`translate(${x} ${y})`,kf('M0 0C-8-10-9-13-9-17A9 9 0 0 1 9-17C9-13 8-10 0 0Z',4)+kc(0,-17,3.600))).join('')+s('M-58 38H58',2.500),
 stored:()=>s('M-60-34H60V26H-60Z',4)+s('M-20-34V26M20-34V26M-60-4H60',2.500)+g('translate(-40 -19) scale(.24)',ammonite(48))+g('translate(0 -9) scale(.42)',point(-10,0,8,18,-12)+point(10,0,8,14,14)+point(0,0,10,28))+pebble(40,-19,.72)+pebble(-40,11,.7,40)+g('translate(0 11)',f('M-11-4L-6-10H6L11-4L0 10Z')+ks('M-11-4H11M-6-10L-3-4L0 9L3-4L6-10',1.500))+g('translate(40 11) scale(.29)',trilobite(1))+kf('M-66 24H66V46H-66Z',4)+k('M-20 29H20V41H-20Z')+s('M-13 35H13',2.500)+kc(-44,35,4)+kc(44,35,4),
 measure:()=>f('M-50-34H50V-20H-50Z')+ks('M-26-34V-26M-19-34V-29M-12-34V-26M-5-34V-29M2-34V-26M9-34V-29M16-34V-26',1.800)+f('M-50-36H-34V-12L-38 32Q-50 14-50-12Z')+kf('M24-40H46V-14L46-12Q46 14 34 32L29-12H24Z',4)+k('M29-33H41V-26H29Z')+g('translate(-4 9)',f('M-28 14L-30-3L-16-19L8-21L27-8L31 7L20 20L-10 21Z')+ks('M-16-19L-8-2L-26 14M-8-2L14 0L8-21M14 0L20 19M14 0L27-8M-8-2L-10 20')),
 notes:()=>g('rotate(-5)',f('M-32-46H30Q35-46 35-41V41Q35 46 30 46H-32Z')+k('M-20-37H27V37H-20Z')+f('M-14-31H8V-14H-14Z')+g('translate(-3 -22) scale(.42)',ks('M-22 14L-12-10L2-14L18-4L22 14Z',4))+s('M13-29H22M13-22H22M-14-5H22M-14 4H18M-14 13H22M-14 22H4',2.400)+ks('M-27-36V-28M-27-20V-12M-27-4V4M-27 12V20M-27 28V36',3.500))+g('translate(28 18) rotate(38)',kf('M-5-46H5V8L0 20L-5 8Z',5)+ks('M-5-37H5M-5 8H5M0-34V5',1.700)),
 tumbler:()=>{let h='';for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;h+=(i?'L':'M')+n1(Math.cos(a)*36)+' '+n1(Math.sin(a)*36-8)}h+='Z';return f(h)+kc(0,-8,26)+pebble(-9,3,.72,10)+pebble(9,1,.66,-25)+pebble(-1,-9,.56,60)+pebble(13,-11,.4,0)+s('M-14-23A20 20 0 0 1 8-26',2.600)+f('M6-32L15-24L4-20Z')+c(-20,34,7)+c(20,34,7)+kc(-20,34,2.500)+kc(20,34,2.500)+f('M-44 42H44V49H-44Z')},
 polished:()=>{let r='';for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?43:49;r+=`M${n1(Math.cos(a)*36)} ${n1(Math.sin(a)*36)}L${n1(Math.cos(a)*q)} ${n1(Math.sin(a)*q)}`}
   return s(r,3)+`<ellipse rx="21" ry="29" fill="currentColor"/>`+ks('M-12-6C-11-16-6-21 0-22',3.400)+ks('M-12 4V3',3.400)+ks('M-3 23C8 21 14 12 15 2',1.800)+ks('M0 15C6 13 9 8 10 2',1.800)+kf(star(16,-22,14,4),4)},
 wish:()=>f('M-48 40L-22 0L-8 20L8-4L34 30L38 25L48 40Z')+ks('M-32 16L-24 11L-18 17L-13 13M-1 11L7 5L13 12L20 7',2.600)+g('translate(16 -28)',f(star(0,0,15,6,5)))+s('M2-22L-30-8M4-32L-20-24M8-14L-10-4',2.800)+f(star(-34,-28,5))+f(star(36,2,4.500)),
 granted:()=>{let t='';for(let i=0;i<13;i++){const a=i/13*Math.PI*2,b=a+.24,m=a-.24,R=27,q=9+(i%3)*4;t+=`M${n1(Math.cos(m)*R)} ${n1(Math.sin(m)*R)}L${n1(Math.cos(a)*q)} ${n1(Math.sin(a)*q)}L${n1(Math.cos(b)*R)} ${n1(Math.sin(b)*R)}Z`}
   return f(blob(46,1.200,.045))+ks(blob(40,1.200,.035),2)+ks(blob(35.500,1.200,.03),1.500)+kc(0,0,29.500)+f(t)+sc(0,0,28,2.400)+f(star(0,0,9,3.400,5))},
 backup:()=>f('M-42-8V-14Q-42-36-20-36H20Q42-36 42-14V-8Z')+f('M-42-3H42V36Q42 40 38 40H-38Q-42 40-42 36Z')+ks('M-26-36V-8M26-36V-8M-26-3V40M26-3V40',2.600)+kf('M-13-14H13V12Q13 20 0 24Q-13 20-13 12Z',5)+k('M-6 0L-3-5H3L6 0L0 10Z')+s('M-46 44H46',3),
 // places
 mine:()=>f('M-50 34C-46-4-30-34 0-38C30-34 46-4 50 34Z')+k('M-27 34V4A27 24 0 0 1 27 4V34Z')+f('M-34-3L-27-5V34H-34ZM27-5L34-3V34H27ZM-37-10H37V-2H-37Z')+ks('M-20-29L-8-22M12-30L22-20M-40 8L-38 18M40 4L41 16',2)+g('translate(0 22)',f('M-19-10H19L14 7H-14Z')+c(-8,10,4.500)+c(8,10,4.500)+g('scale(.8) translate(0 -14)',f('M-16 2L-12-8L-3-5L3-12L12-7L17 2Z')+ks('M-3-5L-1 2M3-12L6 2',1.600)))+s('M-50 38H50',3),
 creek:()=>f('M-50 2L-28-32L-14-14L4-40L30-8L38-16L50 2Z')+ks('M-8-22L-1-27L5-20L11-27L18-22M-35-20L-28-24L-22-18',2.400)+s(wave(12,48),3.400)+s(wave(23,44),3)+s(wave(34,34),2.600)+pebble(-20,20,.62,10)+pebble(14,29,.74,-20)+pebble(30,16,.44,0),
 peak:()=>f('M-50 34L-24-10L-14 4L4-36L28 6L36-4L50 34Z')+ks('M-9-9L-1-16L5-8L11-16L19-9M-32 3L-25-3L-18 4',2.600)+s('M-50 40H50',2.600)+f(star(-32,-26,8,3)),
 shop:()=>f('M-44-26H44L50-6H-50Z')+ks('M-26-26L-29-6M-9-26L-10-6M9-26L10-6M26-26L29-6',2.400)+s('M-42-4V36H42V-4',4)+s('M-32 6H12V28H-32Z',2.600)+pebble(-20,20,.6)+g('translate(-1 28) scale(.38)',point(-8,0,8,16,-10)+point(8,0,9,28))+f('M20 6H34V36H20Z')+kc(31,22,1.900)+s('M-50 39H50',2.600),
 shore:()=>c(0,-14,17)+s('M0-42V-37M-24-34L-21-30M24-34L21-30M-34-14H-28M34-14H28',3)+k('M-50 2H50V40H-50Z')+s(wave(6,48),3.400)+s(wave(17,46),3)+g('translate(-15 38) rotate(-8)',f('M0 4L-17-10Q-14-24 0-25Q14-24 17-10Z')+ks('M0 2V-23M-3 1L-9-21M3 1L9-21',1.900)+f('M-7 6L-4-1H4L7 6Z'))+pebble(18,32,.7,10),
 // badges and the cover
 trilo:()=>trilobite(1.150),
 gem:()=>f('M-46-12L-24-38H24L46-12L0 42Z')+ks('M-46-12H46M-24-38L-16-12L0 42L16-12L24-38M-16-12L0-38L16-12',2.600),
 hammers:()=>hammer('translate(-14 -14) rotate(38) scale(-1 1)')+hammer('translate(14 -14) rotate(-38)'),
 emblem:()=>{const h=m=>g(`scale(${m} 1) translate(25 -24) rotate(40)`,`<g stroke="var(--kp,#fff)" stroke-width="4.500" stroke-linejoin="round" paint-order="stroke">${f('M-29 4Q-15-11 0-11L11-11V-14H22V5H11V2H4.500V16H-4.500V1Q-18-1-29 4Z')}${f('M-4 15H4V44H-4Z')}${f('M-6.500 43H6.500L7.500 74Q0 78-7.500 74Z')}</g>`+ks('M-6 50H6M-6.500 57H6.500M-7 64H7',1.800));return h(1)+h(-1)+g('translate(0 -30) scale(.34)',f('M-46-12L-24-38H24L46-12L0 42Z')+ks('M-46-12H46M-24-38L-16-12L0 42L16-12L24-38M-16-12L0-38L16-12',4.200))+f(star(-40,20,6)+star(40,20,6))},
 compass:()=>{let t='';for(let i=0;i<32;i++){const a=i*Math.PI/16,q=i%4?43:39;t+=`M${n1(Math.cos(a)*47)} ${n1(Math.sin(a)*47)}L${n1(Math.cos(a)*q)} ${n1(Math.sin(a)*q)}`}return s(t,2.200)+g('rotate(45)',f(star(0,0,26,7)))+kf(star(0,0,38,8),4)+k('M0-36L6-7L0 0ZM36 0L7 6L0 0ZM0 36L-6 7L0 0ZM-36 0L-7-6L0 0Z')+s('M0-36L6-7L0 0ZM36 0L7 6L0 0ZM0 36L-6 7L0 0ZM-36 0L-7-6L0 0Z',1.400)}
};

// ---------- the frames ----------
let uid=0;
const T=(t,x,y,z,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" ${o}>${esc(t)}</text>`;
const arc=(t,r,z,bottom,cx=100,cy=100,ry=r)=>{const id='st'+(++uid);return`<path id="${id}" d="M${n1(cx-r)} ${cy}A${n1(r)} ${n1(ry)} 0 0 ${bottom?0:1} ${n1(cx+r)} ${cy}" fill="none"/><text font-size="${z}" text-anchor="middle" letter-spacing="1.200"><textPath href="#${id}" startOffset="50%">${esc(t)}</textPath></text>`};
const poly=(n,R,rot=0,cx=100,cy=100)=>{let d='';for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2;d+=(i?'L':'M')+n1(cx+Math.cos(a)*R)+' '+n1(cy+Math.sin(a)*R)}return d+'Z'};
const scallop=(R,n)=>{let d='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,q=R*Math.sin(Math.PI/n)*1.150;d+=(i?'':`M${n1(100+Math.cos(a)*R)} ${n1(100+Math.sin(a)*R)}`)+`A${n1(q)} ${n1(q)} 0 0 1 ${n1(100+Math.cos(b)*R)} ${n1(100+Math.sin(b)*R)}`}return d+'Z'};
const fit=(t,z,room,per=.52)=>Math.min(z,n1(room/(t.length*per+.01)));
const FRAMES={
 // name round the top, date round the bottom
 round:(n,d,a,o)=>[200,200,`<g class="so">${sc(100,100,94,5)}</g>${sc(100,100,87.500,1.500)}${sc(100,100,60.500,2.200)}${arc(n,67.500,fit(n,20,225,.58))}${arc(d,81,17,true)}${dots(o,73.500)}${g('translate(100 100) scale(1.060)',a)}`],
 scallop:(n,d,a,o)=>[200,200,`<g class="so"><path d="${scallop(88,26)}" fill="none" stroke="currentColor" stroke-width="4"/></g>${sc(100,100,83,1.600)}<circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-width="22"/><g class="kn">${arc(n,64.200,fit(n,18.500,215,.58))}${arc(d,76.500,16,true)}</g>${g('translate(100 100) scale(1.020)',a)}`],
 // a border post stamp: name in a solid bar, date under the drawing
 wide:(n,d,a)=>[210,156,`<g class="so"><rect x="4" y="4" width="202" height="148" rx="12" fill="none" stroke="currentColor" stroke-width="5"/></g><rect x="10.500" y="10.500" width="189" height="135" rx="7" fill="none" stroke="currentColor" stroke-width="1.500"/><path d="M11 17Q11 11 17 11H193Q199 11 199 17V38H11Z" fill="currentColor"/><g class="kn">${T(n,105,31.500,fit(n,21,176))}</g>${g('translate(105 82) scale(.97)',a)}${T(d,105,141,16)}`],
 tall:(n,d,a)=>[156,200,`<g class="so"><rect x="4" y="4" width="148" height="192" rx="10" fill="none" stroke="currentColor" stroke-width="5"/></g><rect x="10.500" y="10.500" width="135" height="179" rx="5" fill="none" stroke="currentColor" stroke-width="1.500"/>${T(n,78,34,fit(n,21,126))}<path d="M20 41H136" stroke="currentColor" stroke-width="2"/>${g('translate(78 101) scale(1.080)',a)}<path d="M11 162H145V184Q145 189 140 189H16Q11 189 11 184Z" fill="currentColor"/><g class="kn">${T(d,78,181,17)}</g>`],
 hex:(n,d,a)=>[210,188,`<g class="so"><path d="${poly(6,99,0,105,94)}" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g><path d="${poly(6,91.500,0,105,94)}" fill="none" stroke="currentColor" stroke-width="1.500"/>${T(n,105,37,fit(n,19,96))}<path d="M46 43H164M46 146H164" stroke="currentColor" stroke-width="2"/>${g('translate(105 94) scale(.94)',a)}${T(d,105,164,16.500)}`],
 octagon:(n,d,a)=>[200,200,`<g class="so"><path d="${poly(8,99,Math.PI/8)}" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g><path d="${poly(8,91.500,Math.PI/8)}" fill="none" stroke="currentColor" stroke-width="1.500"/>${T(n,100,37,fit(n,19.500,96))}${g('translate(100 101) scale(1.140)',a)}${T(d,100,177,16.500)}`],
 triangle:(n,d,a)=>[220,204,`<g class="so"><path d="M110 7L213 192Q215 198 209 198H11Q5 198 7 192Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g><path d="M110 22L200 187Q202 190 198 190H22Q18 190 20 187Z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/>${g('translate(110 98) scale(1.020)',a)}${T(d,110,154,14.500)}<path d="M30 160H190L204 184Q206 190 199 190H21Q14 190 16 184Z" fill="currentColor"/><g class="kn">${T(n,110,182,21,'letter-spacing="2"')}</g>`],
 oval:(n,d,a)=>[230,164,`<g class="so"><ellipse cx="115" cy="82" rx="110" ry="77" fill="none" stroke="currentColor" stroke-width="5"/></g><ellipse cx="115" cy="82" rx="103" ry="70" fill="none" stroke="currentColor" stroke-width="1.500"/>${arc(n,84,fit(n,18.500,200,.6),false,115,82,51)}${arc(d,97,16,true,115,82,64)}<ellipse cx="115" cy="82" rx="77" ry="45" fill="none" stroke="currentColor" stroke-width="2"/>${g('translate(115 82) scale(.86)',a)}`],
 arch:(n,d,a)=>[180,200,`<g class="so"><path d="M6 194V92A84 86 0 0 1 174 92V194Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g><path d="M13 187V92A77 79 0 0 1 167 92V187Z" fill="none" stroke="currentColor" stroke-width="1.500"/>${arc(n,57,fit(n,18.500,170,.58),false,90,92,59)}<path d="M36 158V92A54 55 0 0 1 144 92V158" fill="none" stroke="currentColor" stroke-width="2"/>${g('translate(90 108) scale(.98)',a)}<path d="M13 158H167V187H13Z" fill="currentColor"/><g class="kn">${T(d,90,179,18)}</g>`],
 shield:(n,d,a)=>[190,204,`<g class="so"><path d="M95 6Q130 22 182 22V104Q182 166 95 199Q8 166 8 104V22Q60 22 95 6Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g><path d="M95 14.500Q128 29 175 29V103Q175 160 95 191Q15 160 15 103V29Q62 29 95 14.500Z" fill="none" stroke="currentColor" stroke-width="1.500"/>${T(n,95,49,fit(n,20,140))}<path d="M24 56H166" stroke="currentColor" stroke-width="2"/>${g('translate(95 103) scale(.92)',a)}${T(d,95,166,16)}`],
 // place stamps: a postmark, with the date in a bar across the middle
 postmark:(n,d,a,o,sub)=>{const[t,b]=split(n);return[200,200,`<g class="so">${sc(100,100,94,5)}</g>${sc(100,100,64,2.200)}${arc(t,70.500,fit(t,19,225,.58))}${b?arc(b,84.500,fit(b,19,225,.58),true):''}${dots(o,77)}<g transform="translate(100 79) scale(.88)">${a}</g><path d="M22 118H178V143H22Z" fill="currentColor" stroke="var(--kp,#fff)" stroke-width="5" paint-order="stroke"/><g class="kn">${T(d,100,137,20,d.length>11?'textLength="140" lengthAdjust="spacingAndGlyphs"':'')}</g>${sub?T(sub,100,158,13.500,'letter-spacing=".6"'):''}`]}
};
const dots=(o,r)=>o==='gem'?`<path d="${star(100-r,100,7,3)}${star(100+r,100,7,3)}" fill="currentColor"/>`:`<circle cx="${100-r}" cy="100" r="3" fill="currentColor"/><circle cx="${100+r}" cy="100" r="3" fill="currentColor"/>`;
function split(n){const w=n.split(' ');if(w.length<2)return[n,''];let best=1,gap=1e9;for(let i=1;i<w.length;i++){const q=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length-1);if(q<gap){gap=q;best=i}}return[w.slice(0,best).join(' '),w.slice(best).join(' ')]}

// key: words on the stamp, frame, ink, tilt
const LOOK={
 first:['FIRST FIND','round','garnet',-7],photo:['GOOD LOOK','wide','cobalt',3],name:['NAMED IT','scallop','teal',-4],place:['ON THE MAP','round','violet',6,'map'],test:['HOME TEST','hex','graphite',-3],tools:['TOOL ROLL','wide','garnet',4],
 crystal:['FIRST CRYSTAL','arch','violet',4],fossil:['FIRST FOSSIL','round','graphite',-5],each:['ONE OF EACH','triangle','teal',2],five:['POCKETFUL','round','cobalt',7],colors:['FIVE COLORS','octagon','magenta',-5],places:['THREE PLACES','oval','garnet',-4],shelf:['25 AND COUNTING','wide','violet',3],
 stored:['A PLACE FOR EACH','wide','teal',-3],measure:['MEASURED UP','round','magenta',5],notes:['FIELD NOTES','tall','cobalt',-4],detective:['ALL FOUR TESTS','scallop','garnet',5],tumbler:['FIRST LOAD','round','cobalt',-6],polished:['SHINY','scallop','magenta',4],wish:['WISH LIST','arch','cobalt',-4],granted:['WISH GRANTED','round','violet',6],backup:['SAFE KEEPING','shield','teal',-3]
};
const wrap=([w,h,x],ink,ghost,label)=>`<svg class="stamp ink-${ink}${ghost?' ghost':''}" viewBox="0 0 ${w} ${h}" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}>${x}</svg>`;
const hash=t=>{let h=7;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h};
const kindOf=n=>/\bmines?\b|mining|flume|quarry|\bgold\b/i.test(n)?'mine':/shop|store|show|museum|market|gallery|club|fair/i.test(n)?'shop':/beach|shore|coast|ocean|\bsea\b|\blake\b|island/i.test(n)?'shore':/creek|river|stream|falls|branch|spring|brook|\brun\b/i.test(n)?'creek':/mount|\bmt\b|ridge|peak|\bhill|\bgap\b|canyon|cliff|trail/i.test(n)?'peak':'compass';
const INKS=['garnet','cobalt','teal','violet','magenta','graphite'];
return{
  keys:Object.keys(LOOK),
  tilt:key=>LOOK[key]?.[3]||0,ink:key=>LOOK[key]?.[2],
  mission(key,{date='',ghost=false,label=''}={}){const[n,fr,ink,,art]=LOOK[key];return wrap(FRAMES[fr](n,ghost?'NOT YET':date,ART[art||key](),'gem'),ink,ghost,label)},
  place(name,{date='',ghost=false,label='',sub=''}={}){const n=String(name).toUpperCase().slice(0,44),h=hash(n);return wrap(FRAMES.postmark(n,ghost?'NOT YET':date,ART[kindOf(n)](),'gem',sub),INKS[(h>>>5)%5],ghost,label)},
  placeTilt:name=>(hash(String(name).toUpperCase())%13)-6,
  art:(key,size=100)=>`<svg viewBox="-54 -54 108 108" width="${size}" height="${size}" aria-hidden="true">${ART[key]()}</svg>`
};
})();
