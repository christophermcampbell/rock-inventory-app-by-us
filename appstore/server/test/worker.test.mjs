import assert from 'node:assert/strict';import{rig}from'./rig.mjs';
const P='/9j/'+'A'.repeat(200),dev=c=>c.repeat(32),ok={device:dev('a'),photos:[P],kinds:['dry'],tests:[]};
const code=async r=>[r.status,(await r.json()).code];
{ const t=await rig();
  const r=await t.call(ok),j=await r.json();assert.equal(r.status,200);assert.equal(j.answer.guesses[0].name,'Rose quartz');assert.equal(j.left,2);
  const b=t.seen[0];assert.equal(b.model,'claude-opus-5-6');assert.equal(b.fallbacks,'default');assert.equal(b.messages[0].content[0].type,'image');
  // things the app must not be able to send on
  await t.call({...ok,where:'SECRET PLACE',notes:'SECRET NOTE',system:'SECRET',model:'other'});assert(!JSON.stringify(t.seen[1]).includes('SECRET'));assert.equal(t.seen[1].model,'claude-opus-5-6');
  for(const bad of['{',{},{...ok,device:'x'},{...ok,photos:[]},{...ok,photos:['<svg>'.repeat(50)]},{...ok,photos:Array(5).fill(P)}])assert.deepEqual(await code(await t.call(bad)),[400,'bad_request']);
  assert.equal((await t.call(ok,{origin:'https://evil.example'})).status,403);assert.equal((await t.call(ok,{path:'/other'})).status,404);assert.equal((await t.call({},{origin:'https://x'})).status,400); // the test page, at the server's own address
  assert.equal((await t.call(null,{method:'OPTIONS'})).status,204);assert.equal(t.seen.length,2);
  const s=await(await t.call({...ok,photos:[],second:true,name:'Quartz',tests:['Magnet: No pull at all'],before:[{name:'Rose quartz',sure:60}]})).json();assert(s.answer.changed);assert(t.seen[2].messages[0].content.at(-1).text.includes('Rose quartz 60%'));
  assert.deepEqual(await code(await t.call(ok)),[429,'limit_phone']);assert.equal(t.seen.length,3);t.close();}
{ // ten at once can't get past the total
  const t=await rig();const all=await Promise.all([...'0123456789'].map(c=>t.call({...ok,device:dev(c)})));assert.equal(all.filter(r=>r.status===200).length,5);assert.equal(t.seen.length,5);assert.equal(all.filter(r=>r.status===429).length,5);t.close();}
{ const t=await rig({EVERYONE:'oops'});assert.deepEqual(await code(await t.call(ok)),[429,'limit_all']);assert.equal(t.seen.length,0);t.close();}
{ const t=await rig();t.m.set('p:2020-01:old',3);await t.call(ok);assert(!t.m.has('p:2020-01:old'));t.next.stop='refusal';const e=console.error;console.error=()=>{};assert.deepEqual(await code(await t.call(ok)),[502,'failed']);console.error=e;t.close();}
{ const t=await rig({MODEL:'claude-haiku-5-5'});await t.call(ok);assert(!t.seen[0].fallbacks);t.close();}
{ // asking what's left uses nothing, and a failed check is given back
  const t=await rig(),left=async()=>(await(await t.call({device:dev('a')},{path:'/left'})).json()),e=console.error;console.error=()=>{};
  assert.deepEqual(await left(),{left:3,per:3});await t.call(ok);assert.deepEqual(await left(),{left:2,per:3});
  t.next.status=400;assert.deepEqual(await code(await t.call(ok)),[502,'failed']);assert.equal((await left()).left,2);assert.equal([...t.m].find(([k])=>k.startsWith('all:'))[1],1);
  t.next.status=200;t.next.stop='refusal';await t.call(ok);assert.equal((await left()).left,1); // Claude was paid for this one
  assert.deepEqual(await code(await t.call({device:'x'},{path:'/left'})),[400,'bad_request']);console.error=e;t.close();}
{ const t=await rig({TEST_PAGE:'4'}),per=async o=>(await(await t.call({device:dev('a')},{path:'/left',...o})).json()).per;assert.equal(await per(),3);assert.equal(await per({origin:'https://x'}),4);t.close();}
{ // only the test page can choose the model, and only from the list
  const t=await rig(),page={origin:'https://x'};
  const j=await(await t.call({...ok,model:'claude-sonnet-5-6'},page)).json();assert.equal(t.seen[0].model,'claude-sonnet-5-6');assert.equal(j.tokens.out,1);
  await t.call({...ok,model:'other'},page);assert.equal(t.seen[1].model,'claude-opus-5-6');
  const a=await(await t.call({...ok,device:dev('b'),model:'claude-haiku-5-5'})).json();assert.equal(t.seen[2].model,'claude-opus-5-6');assert(!a.tokens);t.close();}
{ // Keep It or Toss It: exactly one photo, its own question, and it counts as one check
  const t=await rig(),j=await(await t.call({device:dev('a'),photos:[P],toss:true,where:'SECRET PLACE'})).json(),b=t.seen[0];
  assert.equal(j.left,2);assert(b.output_config.format.schema.properties.verdict);assert(b.system.includes('digging'));assert(!JSON.stringify(b).includes('SECRET'));
  for(const photos of[[],[P,P]])assert.deepEqual(await code(await t.call({device:dev('a'),photos,toss:true})),[400,'bad_request']);
  await t.call({...ok,toss:'yes'});assert(!t.seen[1].output_config.format.schema.properties.verdict);t.close();}
console.log('all worker tests passed');
