// Made-up sample rocks, so a visitor can look around a full app before adding their own.
// Every one is marked demo:true and has an id starting with "demo-", so clearing them never touches a real rock.
window.demoRocks=(()=>{
const day=n=>{const d=new Date(Date.now()-n*864e5);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const P=(d,f,o=1)=>`<path d="${d}" fill="${f}" opacity="${o}"/>`,E=(x,y,a,b,f,o=1,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" opacity="${o}"${t&&` transform="${t}"`}/>`,S=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const frame=(bg,shade,x)=>`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 320 320"><rect width="320" height="320" fill="${bg}"/>${E(166,262,112,20,shade,.5)}${x}</svg>`;
// one upright crystal: left face light, right face dark, pointed top
const xtal=(x,y,w,h,l,m,d)=>P(`M${x-w} ${y}V${y-h}L${x-w*.2} ${y-h-w*1.25}V${y}Z`,l)+P(`M${x-w*.2} ${y}V${y-h-w*1.25}L${x+w*.55} ${y-h+w*.1}V${y}Z`,m)+P(`M${x+w*.55} ${y}V${y-h+w*.1}L${x+w} ${y-h+w*.35}V${y}Z`,d)+P(`M${x-w*.2} ${y-h-w*1.25}L${x+w} ${y-h+w*.35}L${x+w*.55} ${y-h+w*.1}Z`,d,.7);
const ART={
 amethyst:frame('#e9e2ee','#8d7b9c',P('M58 250q-14-34 22-46l162-6q34 10 26 44-6 24-40 26H92q-26 0-34-18z','#6d6470')+P('M58 250q-14-34 22-46l40-2-22 66q-32 2-40-18z','#8b818f')+xtal(110,226,22,62,'#c9a5ea','#9c68cd','#6c3b9d')+xtal(210,226,24,58,'#c29be6','#8f5ac2','#5f318f')+xtal(158,232,30,112,'#d9bdf3','#a876d8','#70409f')+xtal(76,232,14,30,'#d2b2ef','#a06fd0','#6c3b9d')+xtal(246,232,15,28,'#d2b2ef','#9560c6','#5f318f')+xtal(132,240,16,34,'#e3ccf7','#b184dd','#7a49aa')+xtal(186,242,15,26,'#e3ccf7','#b184dd','#7a49aa')),
 rose:frame('#f3e9e4','#b59a92',P('M66 236q-22-52 18-94 34-54 96-54 62 4 82 62 20 60-12 88-22 20-92 20-76 0-92-22z','#e9a9b4')+P('M84 142q34-54 96-54l-22 62-72 34q-20-14-2-42z','#f7cfd5')+P('M158 150l22-62q62 4 82 62l-52 24z','#efb9c2')+P('M210 174l52-24q20 60-12 88-22 20-92 20z','#d58b99')+P('M86 184l72-34 52 24-52 84q-76 0-92-22-10-28 20-52z','#e9a9b4')+S('M112 206q30-14 62-8M180 118q26 6 40 24','#fff',4,.5)),
 fluorite:frame('#e3ebe8','#7f9a92',P('M92 128l76-34 76 34-76 36z','#a5ead0')+P('M92 128v86l76 40v-90z','#5cc3a0')+P('M244 128v86l-76 40v-90z','#35947a')+P('M92 160l76 38 76-38v18l-76 38-76-38z','#8a6bd1',.6)+P('M214 206l40-18 36 18-36 18z','#b9f0dd')+P('M214 206v36l40 20v-38z','#6bcbab')+P('M290 206v36l-36 20v-38z','#3d9c82')+S('M106 134l62 28 62-28','#fff',3,.6)),
 tiger:frame('#efe8dc','#a08e6d',P('M60 196q-6-60 56-86 70-26 124 12 42 36 22 86-20 44-98 46-90 0-104-58z','#8a4f14')+S('M74 178q60-54 178-34M70 200q80-54 194-28M80 222q82-48 182-24M104 240q70-36 144-20','#e6a93a',9)+S('M80 166q60-46 150-34M72 190q80-54 190-30M76 212q80-50 188-26','#f7d77d',3.5)+S('M108 128q40-18 84-10','#fff',6,.55)),
 ammonite:frame('#e8e4da','#9b9078',P('M54 176q-4-66 52-94 70-30 126 12 48 44 26 104-28 60-104 60-88-4-100-82z','#c9bb9b')+E(160,172,82,80,'#8c6f45')+S('M160 172q6-10 16-2 8 12-4 22-18 10-32-6-10-24 12-40 32-14 54 12 16 36-14 62-44 24-78-12-20-48 20-82 58-28 98 12','#e4cf9f',15)+S('M152 142l-4-14M176 144l8-12M194 164l14-4M192 188l12 8M170 206l4 14M142 202l-8 12M124 176l-14 2M126 148l-12-8M138 118l-6-12M170 108l2-14M202 122l10-10M222 150l14-6M226 184l14 2','#6f5530',4)),
 tooth:frame('#e6ebee','#8a979e',P('M84 100q30-24 76-14 46-10 78 14 8 24-10 40H94q-18-16-10-40z','#7d6a55')+P('M94 138h134q-14 74-66 124-52-50-68-124z','#4c5a66')+P('M94 138h52q-2 74 16 124-52-50-68-124z','#75858f')+P('M94 138q66 26 134 0l-6 16q-60 20-122 0z','#a59680')+S('M116 164q8 40 30 72','#c6d2d9',5,.7)),
 wood:frame('#ece5dc','#9b8a78',P('M64 178q-8-70 62-90 74-18 120 26 36 46 8 98-34 46-104 42-78-10-86-76z','#5d3a24')+E(158,170,86,72,'#b5652f')+E(156,170,68,56,'#d99a55')+E(154,170,50,41,'#a5502a')+E(152,170,33,27,'#e3b173')+E(150,170,17,14,'#7f3a20')+S('M150 170l62-46M150 170l74 26M150 170l-62 34','#f3dcb8',3,.7)),
 jasper:frame('#ece6e2','#a08d86',P('M72 206q-18-46 26-82 52-38 112-18 52 24 48 84-10 56-88 58-80 2-98-42z','#a23a2a')+P('M98 124q52-38 112-18-20 34-66 34-40 4-46-16z','#c65a41')+S('M88 176q46-24 80 4t84-10M100 214q44-20 70 4t72-16','#f0c79a',7,.85)+S('M96 190q40-16 70 8t84-8','#6b1f18',4,.8))
};
const F=t=>({t,u:''});
const ROCKS=[
 {k:'amethyst',name:'Amethyst cluster',type:'Mineral / crystal',color:'Purple with clear tips',stage:'Raw',where:'Sample creek dig',stored:'Shelf 1',count:1,ago:2,psize:3,notes:'Sample rock. Found it by washing gray gravel.',
  facts:{made:F('Quartz, which is silicon and oxygen. Traces of iron and natural radiation turn it purple.'),forms:F('Hot, mineral-rich water fills a hollow in rock, and crystals slowly grow inward from the walls.'),found:F('Hollows in old lava and cracks in other rock. Brazil and Uruguay are famous for it.')},
  guide:{care:['Keep it out of strong sun. The purple can fade.','Set it on putty or a soft pad so the points don’t chip.'],cleaning:['Rinse with lukewarm water and a drop of dish soap.','Use a soft toothbrush between the points.','Let it air dry.'],avoid:['Hot water after cold, which can crack it.','Bumping the points together.'],rotary:{verdict:'No',steps:['Grinding would destroy the natural points, which are the best part.'],bits:[]},tumbleVerdict:'Not recommended',tumbleNote:'Clusters break apart in a tumbler. Loose, solid pieces of amethyst are fine.'}},
 {k:'rose',name:'Rose quartz',type:'Mineral / crystal',color:'Pale pink',stage:'Raw',where:'Copper Creek Gem Mine',stored:'Box A',count:3,ago:5,psize:1.5,notes:'Sample rock. A good first one for a tumbler.'},
 {k:'fluorite',name:'Green fluorite',type:'Mineral / crystal',color:'Green with a purple band',stage:'Raw',where:'Copper Creek Gem Mine',stored:'Box A',count:1,ago:9,psize:1.5,notes:'Sample rock. Soft, so it stays away from the quartz.'},
 {k:'tiger',name:'Tiger’s eye',type:'Mineral / crystal',color:'Gold and brown stripes',stage:'Polished',where:'Copper Creek Gem Mine',stored:'Shelf 1',count:2,ago:14,psize:1,notes:'Sample rock. Polished, and the stripe moves in the light.'},
 {k:'ammonite',name:'Ammonite',type:'Fossil',color:'Tan and brown',stage:'Raw',where:'Sample rock show',stored:'Shelf 2',count:1,ago:20,psize:2,notes:'Sample fossil.',facts:{made:F('A shell replaced by minerals, often calcite.'),forms:F('The shell was buried in sea mud, and minerals slowly took its place.'),found:F('In rocks that were once sea floor, all over the world.'),age:F('Ammonites lived until about 66 million years ago.'),critter:F('A sea animal with tentacles, related to squid and octopus.')}},
 {k:'tooth',name:'Fossil shark tooth',type:'Fossil',color:'Gray and blue-black',stage:'Raw',where:'Sample beach walk',stored:'Shelf 2',count:4,ago:26,psize:1,notes:'Sample fossil.'},
 {k:'wood',name:'Petrified wood',type:'Fossil',color:'Red, tan and brown',stage:'Sanded / shaped',where:'Sample rock show',stored:'Shelf 2',count:1,ago:33,psize:3,notes:'Sample fossil.'},
 {k:'jasper',name:'Red jasper',type:'Rock',color:'Brick red with cream lines',stage:'In tumbler',where:'Sample creek dig',stored:'Barrel 1',count:5,ago:40,psize:1,notes:'Sample rock. In the tumbler now.',tum:1}
];
const paint=k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=640;c.getContext('2d').drawImage(i,0,0,640,640);c.toBlob(b=>b?ok(b):no(new Error('draw')),'image/jpeg',.9)};i.onerror=()=>no(new Error('draw'));i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ART[k])});
let busy=null;
const all=async()=>(await(await appStore.use('db')).collection('rocks').get()).docs.map(d=>({...d.data(),id:d.id})).filter(r=>r.demo===true&&r.id.startsWith('demo-'));
return{
  list:ROCKS.map(({k,name,type})=>({k,name,type})),
  picture:k=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ART[k]||ART.amethyst), // for use in an <img>
  active:async()=>(await all()).length,
  load(only){return busy||=(async()=>{try{ // only: names of samples to add, like ['amethyst']; leave out for all of them
    const db=await appStore.use('db'),as=await appStore.use('assets'),have=new Set((await db.collection('rocks').get()).docs.map(d=>d.id));
    for(const{k,ago,tum,...r}of ROCKS){const id='demo-'+k;if(have.has(id)||(only&&!only.includes(k)))continue;const p=(await as.upload(await paint(k))).id,t=Date.now()-ago*864e5;
      if(r.guide)r.guide={...r.guide,updated:day(ago),by:'Sample guide'};if(r.facts)r.facts={idu:'',sources:[],...r.facts,forName:r.name,updated:day(ago),by:'Sample facts'};
      await db.doc('rocks/'+id).set({...r,id,demo:true,photos:[p],photoKinds:{},date:day(ago),created:t,updated:t,...(tum?{tumble:{on:true,n:5,b:1,start:day(9),before:[p],after:[],steps:[{s:0,at:day(9),days:7,b:1},{s:1,at:day(2),days:7,b:1}]}}:{})})}
  }finally{busy=null}})()},
  async clear(){const db=await appStore.use('db'),as=await appStore.use('assets');for(const r of await all()){await db.doc('rocks/'+r.id).delete();for(const p of r.photos||[])await as.delete(p).catch(()=>{})}}
};
})();
