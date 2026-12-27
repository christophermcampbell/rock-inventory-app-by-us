// Checks every file in batches/ and puts them together as ../www/guides.json.
//   node build.mjs            check and build
//   node build.mjs some.json  only check these files
// It stops at any problem, so a half-written guide can't reach the app. It checks the shape, not whether the advice is right.
import fs from'node:fs';import vm from'node:vm';
const here=new URL('.',import.meta.url),only=process.argv.slice(2),bad=[],www=new URL('../www/',here);
const box={window:{}};box.window.window=box.window;vm.createContext(box);
for(const f of['hazards.js','safe.js'])vm.runInContext(`with(window){${fs.readFileSync(new URL(f,www),'utf8')}\n}`,box);
const TOOLS=new Set([...fs.readFileSync(new URL('art.js',www),'utf8').matchAll(/^ ([a-z0-9]+):\[/gm)].map(m=>m[1])),safe=box.window.safe;
const files=only.length?only:fs.readdirSync(new URL('batches/',here)).filter(f=>f.endsWith('.json')).sort().map(f=>new URL('batches/'+f,here));
const key=n=>safe.name(n).replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim(),names=new Map(),out=[];
const isStr=x=>typeof x==='string';
for(const f of files){
  const short=String(f).split('/').pop();let list;
  try{list=JSON.parse(fs.readFileSync(f,'utf8'));if(!Array.isArray(list))throw new Error('it should be a list, starting with [')}catch(e){bad.push(`${short}: ${e.message}`);continue}
  list.forEach((e,i)=>{
    const say=m=>bad.push(`${short}, ${e?.name||'entry '+(i+1)}: ${m}`);
    if(!e||typeof e!=='object')return say('is not an entry');
    const text=(x,n,w,need)=>{if(x===undefined&&!need)return'';if(!isStr(x)||need&&!x.trim())say(`${w} is missing`);else if(x.length>n)say(`${w} is over ${n} characters`);return isStr(x)?x.trim():''};
    const items=(x,w,min=0,max=12)=>{if(x===undefined&&!min)return[];if(!Array.isArray(x)||!x.every(isStr)){say(`${w} should be a list of sentences`);return[]}if(x.length<min||x.length>max)say(`${w} has ${x.length} items, and should have ${min} to ${max}`);return x.map(y=>text(y,400,w,true))};
    const links=(x,w,re=/^https:\/\/[^\s"<>]+$/)=>(Array.isArray(x)?x:x===undefined?[]:(say(`${w} should be a list`),[])).map(y=>{if(!re.test(y?.u||''))say(`${w} has a bad link: ${y?.u}`);return{t:text(y?.t,160,w+' title',true),u:String(y?.u||''),...(y?.n?{n:text(y.n,200,w+' note')}:{})}});
    const all=[text(e.name,80,'name',true),...items(e.also||[],'also',0,30)];
    for(const n of all){const k=key(n);if(names.has(k)&&names.get(k)!==e)say(`"${n}" is already used by ${names.get(k).name}`);else names.set(k,e)}
    if(!['Rock','Mineral / crystal','Fossil'].includes(e.type))say('type must be Rock, Mineral / crystal or Fossil');
    const g=e.guide||(say('has no guide'),{}),ro=g.rotary||{},fa=e.facts||(say('has no facts'),{}),h=safe.of(e);
    const fact=k=>{const x=fa[k];return x?.t?{t:text(x.t,600,k),u:text(x.u||'',300,k+' doubt')}:null};
    if(!['Yes','Careful','No'].includes(ro.verdict))say('rotary verdict must be Yes, Careful or No');
    if(h?.shape==='no'&&ro.verdict!=='No')say('the app’s own warnings say never shape this, so the rotary verdict must be No');
    if(h?.tumble==='no'&&!/never|\bdon.?t\b|^no\b|^not\b|not recommended/i.test(g.tumbleVerdict||''))say('the app’s own warnings say never tumble this, so tumbleVerdict must start with No');
    for(const x of g.toolkit||[])if(!TOOLS.has(x?.k))say(`the app has no tool called "${x?.k}"`);
    const o={name:all[0],also:all.slice(1),type:e.type,hardness:text(e.hardness||'',30,'hardness'),
      guide:{care:items(g.care,'care',1),cleaning:items(g.cleaning,'cleaning',1),avoid:items(g.avoid,'avoid',1),
        rotary:{verdict:ro.verdict,steps:items(ro.steps,'rotary steps',1),bits:items(ro.bits,'rotary bits')},
        methods:(g.methods||[]).slice(0,3).map(m=>({n:text(m?.n,80,'method name',true),steps:items(m?.steps,'method steps',1,8)})),
        toolkit:(g.toolkit||[]).slice(0,16).map(x=>({k:x?.k,why:text(x?.why||'',80,'toolkit why')})),
        tumbleVerdict:text(g.tumbleVerdict,60,'tumbleVerdict',true),tumbleWith:items(g.tumbleWith,'tumbleWith',0,15),dontTumbleWith:items(g.dontTumbleWith,'dontTumbleWith',0,15),tumbleNote:text(g.tumbleNote||'',300,'tumbleNote'),
        videos:links(g.videos,'videos',/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/[^\s"<>]+$/),similarQuery:text(g.similarQuery||'',80,'similarQuery')||all[0],sources:links(g.sources,'guide sources')},
      facts:{idu:text(fa.idu||'',300,'idu'),sources:links(fa.sources,'fact sources')}};
    for(const k of['made','forms','found','age','critter']){const x=fact(k);if(x)o.facts[k]=x;else if(k==='made'||k==='forms')say(`facts are missing "${k}"`)}
    out.push(o);
  });
}
if(bad.length){console.log(bad.join('\n')+`\n${bad.length} to fix. Nothing was built.`);process.exit(1)}
if(!only.length)fs.writeFileSync(new URL('guides.json',www),JSON.stringify(out));
console.log(`${out.length} guides OK${only.length?'':', saved in www/guides.json'}`);
