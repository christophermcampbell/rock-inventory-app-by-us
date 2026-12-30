import{start,ok,done}from'./start.mjs';
const s=await start(8801,{BUDGET:'260'});
try{
  const go=(p,o={},c='')=>fetch(s.at+p,{redirect:'manual',...o,headers:{origin:s.at,cookie:c,...o.headers}});
  const enter=(code,h={})=>go('/enter',{method:'POST',body:new URLSearchParams({code}),headers:h}),tick=r=>/fb=[a-f0-9]+/.exec(r.headers.get('set-cookie')||'')?.[0]||'';
  let r=await go('/');ok('locked without the passcode',(await r.text()).includes('Passcode')&&!r.headers.get('x-app'));
  for(const p of['/app.js','/guides.json'])ok(p+' is locked',(await(await go(p)).text()).includes('Passcode'));
  ok('data is locked',(await go('/api/all')).status===401);ok('photos are locked',(await go('/photo/abc-1')).status===401);
  ok('the icon is open',(await go('/icon-180.png')).headers.get('content-type')==='image/png');
  ok('wrong passcode refused',(await enter('nope-nope')).status===401);
  r=await enter('test-one');const a=tick(r);ok('right passcode opens',r.status===303&&a);const b=tick(await enter('test-two'));ok('second passcode gets its own ticket',b&&b!==a);
  r=await go('/',{},a);ok('the app opens and renews the sign-in',r.headers.get('x-app')==='1'&&tick(r)===a);
  ok('other sites are refused',(await go('/api/save',{method:'POST',body:'{}',headers:{origin:'https://evil.example'}},a)).status===403);
  const save=(id,set,c=a)=>go('/api/save',{method:'POST',body:JSON.stringify({kind:'rock',id,set})},c),all=async(c=a)=>(await(await go('/api/all',{},c)).json()).items;
  await Promise.all([save('rock-1',{name:'Agate',notes:'x'}),save('rock-1',{where:'Creek'})]);await save('rock-1',{notes:null});
  let l=await all();ok('two edits merge, and null clears',JSON.stringify(Object.entries(l[0].data).sort())==='[["name","Agate"],["where","Creek"]]',JSON.stringify(l));
  ok('the second collection can’t see it',(await all(b)).length===0);await save('rock-1',{name:'Other'},b);ok('same id in the other collection changes nothing here',(await all())[0].data.name==='Agate');
  ok('junk refused',(await save('../x',{})).status===400&&(await save('rock-2',[1])).status===400);
  const J=n=>new Blob([new Uint8Array([255,216,255,...Array(n).fill(7)])]),put=(id,x,c=a)=>{const f=new FormData;f.append('full',x,'f');f.append('small',J(20),'s');return go('/photo/'+id,{method:'PUT',body:f},c)};
  ok('photo saved',(await put('pic-1',J(500000))).status===200);await put('pic-1',J(5));r=await go('/photo/pic-1',{},a);ok('photo comes back whole and can’t be written over',(await r.arrayBuffer()).byteLength===500003);
  ok('other collection can’t see the photo',(await go('/photo/pic-1',{},b)).status===404);ok('not a photo is refused',(await put('pic-2',new Blob(['hello']))).status===400);
  const name=o=>go('/api/name',{method:'POST',body:JSON.stringify({photos:['/9j/'+'A'.repeat(400)],...o})},a);
  s.setMode('down');ok('a refused check fails',(await name()).status===502);s.setMode('ok');
  r=await(await name()).json();ok('naming works, and the failed one cost nothing',r.answer?.guesses.length===3&&r.used===15,JSON.stringify(r));ok('cheap model first',s.seen.at(-1).model==='claude-haiku-5-5');
  r=await(await name({closer:true})).json();ok('closer look uses the better model',s.seen.at(-1).model==='claude-sonnet-5-6'&&r.used===245);
  await name();const c=s.seen.length;ok('stops at the spending limit',(await name()).status===429&&s.seen.length===c);
  for(let i=0;i<9;i++)await enter('guess-'+i);ok('too many guesses are blocked',(await enter('test-one')).status===429);
}finally{s.stop()}
const t=await start(8811,{PASSCODE:'abc',PASSCODE_2:''});try{ok('stays shut with a short passcode',(await fetch(t.at+'/')).status===503)}finally{t.stop()}
done();
