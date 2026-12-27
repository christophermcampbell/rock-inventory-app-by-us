#!/bin/sh
# sh try.sh App.app folder-for-pictures   (used by .github/workflows/ios.yml)
set -e
APP=$1; OUT=$2; ID=com.christophermcampbell.rockapp; mkdir -p "$OUT"
PHONE=$(xcrun simctl list devices available | grep -E "iPhone [0-9]+" | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl boot "$PHONE" || true; xcrun simctl bootstatus "$PHONE" -b >/dev/null
xcrun simctl install "$PHONE" "$APP"
ask() { # runs a little JavaScript in the app, prints the answer and takes a picture
  xcrun simctl terminate "$PHONE" $ID 2>/dev/null || true
  F="$(xcrun simctl get_app_container "$PHONE" $ID data)/Documents/selftest.json"; rm -f "$F"
  SIMCTL_CHILD_ROCKS_TEST="$2" xcrun simctl launch "$PHONE" $ID >/dev/null
  i=0; while [ ! -f "$F" ] && [ $i -lt 110 ]; do sleep 1; i=$((i+1)); done
  sleep 2; xcrun simctl io "$PHONE" screenshot "$OUT/$1.png" >/dev/null 2>&1
  [ -f "$F" ] && cat "$F" || echo "no answer"
}
CHECK() { [ "$1" = "$2" ] || { echo "expected: $2"; exit 1; }; }
SAVE="const c=document.createElement('canvas');c.width=1600;c.height=1200;c.getContext('2d').fillRect(0,0,900,900);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));const a=await appStore.use('assets'),d=await appStore.use('db');const p=await a.upload(b);await d.doc('rocks/try1').set({id:'try1',name:'Amethyst',type:'Mineral / crystal',count:1,photos:[p.id],created:1});await d.doc('rocks/try2').set({id:'try2',name:'Gone',photos:[]});await d.doc('rocks/try2').delete();return 'inApp='+appStore.inApp()+' temporary='+appStore.temporary()"
LOOK="const d=await appStore.use('db'),l=(await d.collection('rocks').get()).docs.map(x=>x.data());const i=new Image();i.src=appStore.url(l[0].photos[0]);await i.decode();const n=(await appStore.blob(l[0].photos[0]).arrayBuffer()).byteLength;location.hash='#collection';return l.length+' '+l[0].name+' '+i.naturalWidth+' '+(n>1000)+' '+appStore.unread()"
A=$(ask 1-first-open "return document.title"); echo "$A"; CHECK "$A" "Pocket of Rocks"
A=$(ask 2-saved "$SAVE"); echo "$A"; CHECK "$A" "inApp=true temporary=false"
A=$(ask 3-after-reopening "$LOOK"); echo "$A"; CHECK "$A" "1 Amethyst 1600 true 0"
A=$(ask 4-rock "location.hash='#collection';await new Promise(r=>setTimeout(r,900));document.querySelector('[data-page=collection] img')?.closest('button,.row,li,article,div')?.click();await new Promise(r=>setTimeout(r,900));return 'ok'"); echo "$A"
A=$(ask 5-identify "location.hash='#identify';await new Promise(r=>setTimeout(r,900));return 'ok'"); echo "$A"
A=$(ask 6-share "const f=(await appStore.use('downloads')).save({filename:'rock-collection-backup-test.zip',data:new Blob([new Uint8Array(7000000)])});f.catch(()=>{});await new Promise(r=>setTimeout(r,5000));return 'opened'"); echo "$A"
# asks the photo server how many checks are left. It sends no photo and costs nothing.
A=$(ask 7-server "location.hash='#identify';const r=await fetch(NAMING_SERVER+'/left',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({device:crypto.randomUUID().replace(/-/g,'')})});return r.status+' '+(await r.text()).slice(0,200)"); echo "$A"
case "$A" in 200*) ;; *) echo "the photo server didn't answer"; exit 1;; esac
echo "all good"
