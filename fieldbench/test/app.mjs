import{createRequire}from'node:module';import{start,ok,done}from'./start.mjs';
let pw;try{pw=createRequire(import.meta.url)('playwright')}catch{const{execSync}=await import('node:child_process');pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright')}
const s=await start(8821),br=await pw.chromium.launch(),errs=[];
const phone=async(code='test-one')=>{const c=await br.newContext({...pw.devices['iPhone 15'],defaultBrowserType:undefined});await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(e.message));await p.goto(s.at);await p.fill('#code',code);await p.click('button');await p.waitForSelector('#nav button');return{c,p}};
const t=(p,x)=>p.locator(`#dlg [data-a], #dlg button`).filter({hasText:x}).first().click(),dlg=p=>p.locator('#dlg').innerText(),sent=p=>p.waitForFunction(()=>store.state.waiting===0&&!store.state.offline);
const shotDir=process.env.SHOTS;const pic=async(p,n)=>{if(shotDir)await p.screenshot({path:`${shotDir}/${n}.png`,scale:'css'})};
try{
  const{c,p}=await phone();
  const jpg=Buffer.from((await p.evaluate(()=>{const c=document.createElement('canvas');c.width=3000;c.height=2200;const x=c.getContext('2d');x.fillStyle='#c98';x.fillRect(0,0,3000,2200);x.fillStyle='#e9b';x.beginPath();x.arc(1500,1100,800,0,7);x.fill();return c.toDataURL('image/jpeg')})).split(',')[1],'base64'),f={name:'r.jpg',mimeType:'image/jpeg',buffer:jpg};
  ok('starts blank',(await p.locator('#main').innerText()).includes('Nothing here yet'));await pic(p,'1-snap');
  await p.setInputFiles('.snap input',f);await p.waitForSelector('#dlg[open]');await t(p,'What is it?');await p.waitForSelector('#dlg .pick');
  ok('guess shown and warning is loud',/Rose quartz/.test(await dlg(p))&&/If it’s Cinnabar/.test(await dlg(p)));ok('text from Claude can’t run as code',await p.evaluate(()=>!window.bad));await pic(p,'2-guess');
  await p.reload();await p.waitForSelector('#dlg .pick');ok('a reload keeps the photo and guess',true);
  await t(p,'Keep It');await p.waitForFunction(()=>/Saved/.test(document.getElementById('dt')?.textContent));ok('saved, and still in the flow',/Snap the next one/.test(await dlg(p)));await pic(p,'3-saved');await sent(p);
  await t(p,'Put it away');await t(p,'Add a new spot');await p.fill('#one','Garage shelf');await p.click('#dlg form button');await p.waitForFunction(()=>/Put away/.test(document.getElementById('dt')?.textContent));
  ok('new spot made and used',/Garage shelf/.test(await dlg(p)));ok('offers another',/Store another/.test(await dlg(p)));await p.click('#dlg .close');
  await p.click('[data-a=side][data-v=bench]');await pic(p,'4-bench');await p.click('[data-a=job][data-v=tumble]');await t(p,'Rose quartz');ok('steps shown',/Do this/.test(await dlg(p)));await pic(p,'5-tumble');
  await p.click('#dlg .foot button');ok('Back goes one step',/which one/.test(await dlg(p)));await t(p,'Rose quartz');await t(p,'Add it to the next batch');await p.waitForFunction(()=>/next batch/.test(document.getElementById('dt')?.textContent));await t(p,'See the tumbler');
  await t(p,'Start the barrel');await p.waitForFunction(()=>/Started/.test(document.getElementById('dlg').innerText));ok('barrel starts',true);for(const x of['medium','fine','polish','They’re done']){await t(p,x);await p.waitForTimeout(250)}ok('barrel finishes and marks it polished',await p.evaluate(()=>store.list('rock')[0].stage==='polished'));await p.click('#dlg .close');await sent(p);
  // the second phone
  const{p:q,c:c2}=await phone();await q.waitForFunction(()=>store.list('rock').length===1);await q.click('[data-v=rocks]');ok('second phone sees the rock',(await q.locator('#main').innerText()).includes('Rose quartz'));
  await q.waitForFunction(()=>{const i=document.querySelector('#main img');return i?.naturalWidth>0});ok('and its photo',true);
  const id=await p.evaluate(()=>store.list('rock')[0].id);
  await c.setOffline(true);await p.evaluate(i=>store.save('rock',i,{notes:'from phone one'}),id);await q.evaluate(i=>store.save('rock',i,{color:'Deep pink'}),id);await sent(q);
  await p.evaluate(()=>document.querySelector('[data-v=field]').click());await p.setInputFiles('.snap input',f);await p.waitForSelector('#dlg[open]');await t(p,'What is it?');await p.waitForFunction(()=>/No signal/.test(document.getElementById('dlg').innerText));ok('no signal is explained',true);
  await t(p,'Keep It');await p.waitForFunction(()=>/Saved/.test(document.getElementById('dt')?.textContent));await p.waitForFunction(()=>document.getElementById('bar').classList.contains('on'));ok('saves with no signal, and says so',/saved on this phone/.test(await p.locator('#bar').innerText()));
  await p.waitForTimeout(500);await p.reload().catch(()=>{});await p.waitForFunction(()=>window.store?.list('rock').length===2);ok('app reopens with no signal, nothing lost',true);
  await c.setOffline(false);await p.evaluate(()=>{store.flush();store.pull()});await sent(p);await q.evaluate(()=>store.pull());await q.waitForFunction(()=>store.list('rock').length===2);
  const two=await Promise.all([p,q].map(async x=>{await x.evaluate(()=>store.pull());return x.evaluate(i=>{const r=store.get('rock',i);return r.notes+r.color},id)}));ok('both phones’ edits to one rock survive',two.every(x=>x==='from phone oneDeep pink'),two.join());
  // photos straight off an iPhone, which this browser can't open by itself
  if(await p.evaluate(()=>document.getElementById('dlg').open))await p.click('#dlg .close');
  await p.setInputFiles('.two input[data-f=shot]',new URL('iphone.heic',import.meta.url).pathname);await p.waitForSelector('#dlg img.pic',{timeout:20000});ok('an iPhone HEIC photo opens',await p.evaluate(async()=>{const i=document.querySelector('#dlg img.pic');await i.decode();return i.naturalWidth===1600}));await t(p,'Toss It');
  await p.setInputFiles('.two input[data-f=shot]',{name:'notes.pdf',mimeType:'application/pdf',buffer:Buffer.from('nope, not a photo')});await p.waitForFunction(()=>/PDF file couldn/.test(document.getElementById('toast').innerText));ok('a file that isn’t a photo gets a clear message',true);
  // remove, bring back, back up
  if(await p.evaluate(()=>document.getElementById('dlg').open))await p.click('#dlg .close');
  await p.click('[data-a=tab][data-v=rocks]');await p.locator('#main .row').last().click();await t(p,'Edit');await p.fill('#eName','<b>Weird</b> "rock"');await p.click('#dlg form button');await p.waitForFunction(()=>document.getElementById('dt').textContent==='<b>Weird</b> "rock"');ok('odd names are safe',true);
  await t(p,'Edit');await t(p,'Remove this rock');await p.waitForFunction(()=>/Removed/.test(document.getElementById('dt').textContent));await t(p,'Put it back');await p.waitForFunction(()=>store.list('rock').every(r=>!r.gone));ok('a removed rock comes back',true);await p.click('#dlg .close');
  await p.click('[data-a=more]');await t(p,'Back it up');await p.waitForSelector('#dlg a[download]');const[d]=await Promise.all([p.waitForEvent('download'),p.click('#dlg a[download]')]);const{execFileSync}=await import('node:child_process');const z=execFileSync('unzip',['-t',await d.path()]).toString();ok('backup is a good zip with both photos',(z.match(/photos\//g)||[]).length===2&&/No errors/.test(z),z);
  const{p:h}=await phone('test-two');await h.waitForFunction(()=>store.state.loaded);ok('the other passcode is a separate, blank collection',await h.evaluate(()=>store.list('rock').length===0));
  // every page and every job on a small screen
  await p.setViewportSize({width:320,height:640});let wide=[];for(const side of['field','bench']){await p.evaluate(()=>document.getElementById('dlg').open&&document.querySelector('#dlg .close').click());await p.click(`[data-a=side][data-v=${side}]`);for(const b of await p.locator('#nav button').all()){await b.click();if(await p.evaluate(()=>{const m=document.getElementById('main');return m.scrollWidth>m.clientWidth+1}))wide.push(side+await b.innerText())}}
  await p.click('[data-v=todo]');for(const j of['clean','shape','polish','tumble','store','name']){await p.click(`#main [data-a=job][data-v=${j}]`);if(!await p.locator('#dlg .foot button').isVisible())wide.push('no back '+j);if(await p.evaluate(()=>{const m=document.getElementById('dlg');return m.scrollWidth>m.clientWidth+1}))wide.push(j);await p.click('#dlg .close')}ok('fits a small phone, Back everywhere',!wide.length,wide.join());
  ok('no errors on the page',!errs.length,errs.join(' | '));
}catch(e){ok('ran to the end',false,e.message.slice(0,600)+' '+errs.join('|'))}finally{await br.close();s.stop()}
done();
