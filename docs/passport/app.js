// For the versions on ordinary web hosting: works with no signal, and can go on a phone's Home Screen.
// Inside Claude this file does nothing.
(()=>{
if(window.top!==window||window.claude?.use||!/^https?:$/.test(location.protocol))return;
navigator.serviceWorker?.register('sw.js').catch(()=>{});
const home=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const phone=iphone||/Android/.test(navigator.userAgent),KEY='addhome-'+window.APP_ID;
let seen=false;try{seen=!!localStorage.getItem(KEY)}catch{}
if(home||!phone||seen)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');css.textContent=`#addHome{background:var(--bg,Canvas);color:var(--ink,CanvasText);border:1px solid currentColor;border-radius:14px;padding:12px 14px;margin:12px 0;font-size:16px;line-height:1.4}
#addHome p{margin:0 0 8px}#addHome ol{margin:0 0 10px;padding-left:22px}#addHome li{margin-bottom:6px}#addHome .r{display:flex;flex-wrap:wrap;gap:8px}#addHome button{min-height:44px;font-size:16px}`;
const box=el('section');box.id='addHome';box.setAttribute('aria-label','Add to your Home Screen');
const text=el('p'),row=el('div','r'),how=el('button',null,'Show me how'),no=el('button',null,'Not now');how.type=no.type='button';
row.append(how,no);box.append(text,row);
no.addEventListener('click',()=>{try{localStorage.setItem(KEY,'1')}catch{}box.remove()});
let ask=null; // Android's own install question, when the browser offers one
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;how.textContent='Add it'});
addEventListener('appinstalled',()=>box.remove());
let own=0;
const words=()=>{text.textContent=!iphone?'Want this as an app? Put it on your Home Screen and it opens even with no signal. Your rocks come with it.'
  :own?'Want this as an app? It starts empty on your Home Screen, so save a copy of your rocks here first, then bring it back there.'
  :'Want this as an app? Put it on your Home Screen before you add any rocks. An iPhone keeps a separate list there.'};
how.addEventListener('click',async()=>{
  if(ask){const e=ask;ask=null;await e.prompt();const c=await e.userChoice.catch(()=>null);if(c?.outcome==='accepted')box.remove();else how.textContent='Show me how';return}
  const ol=el('ol');
  (iphone?[...(own?['Save a copy of your rocks from this app’s backup section.']:[]),'Tap Share, the square with an arrow pointing up. If you don’t see it, tap the three dots first.','Scroll down and tap Add to Home Screen, then Add.','Open it from the new icon and use that one from now on.',...(own?['There, open the same backup section and restore your copy.']:[])]
    :['Tap the three dots in your browser.','Tap Add to Home screen or Install app.','Open it from the new icon.']).forEach(t=>ol.append(el('li',null,t)));
  how.remove();row.before(ol);no.textContent='Got it'});
(async()=>{try{
  const db=await window.appStore.use('db'),rocks=db.collection('rocks');
  rocks.onSnapshot(s=>{own=s.docs.filter(d=>!d.data().demo).length;words()});
}catch{}words();document.head.append(css);const page=document.querySelector('header')?.parentElement?.querySelector('.page');page?.prepend(box)})();
})();
