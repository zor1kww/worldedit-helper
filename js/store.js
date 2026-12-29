// Сохранение частей в IndexedDB: после закрытия браузера копирование продолжается без загрузки схемы
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('we-helper',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function tx(db,mode,fn){return new Promise((ok,no)=>{const t=db.transaction('p',mode),r=fn(t.objectStore('p'));
 t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}
async function saveParts(){
 const b=$('save');b.disabled=true;
 try{const db=await idb(),n=chunks.length;await tx(db,'readwrite',s=>s.clear());
  for(let k=0;k<n;k++){const text=chunks[k];await tx(db,'readwrite',s=>s.put(text,k));
   if(k%5===0){setProg(k/n);await new Promise(r=>setTimeout(r))}}
  await tx(db,'readwrite',s=>s.put({n,info:$('info').textContent,labels:[...$('part').options].map(o=>o.textContent)},'meta'));
  localStorage.setItem('we-part','0');location.reload() // перезагрузка освобождает память от схемы
 }catch(e){console.error(e);toast('Не удалось сохранить: мало места?',1);b.disabled=false;setProg(-1)}}
async function restoreParts(){
 const db=await idb(),meta=await tx(db,'readonly',s=>s.get('meta'));if(!meta)return;
 let cur='';const sel=$('part');
 for(let k=0;k<meta.n;k++)sel.add(new Option(meta.labels?.[k]||'Часть '+(k+1)+' из '+meta.n,k));
 sel.value=Math.min(+localStorage.getItem('we-part')||0,meta.n-1);
 const open=async()=>{cur='';const k=+sel.value;localStorage.setItem('we-part',k);
  const t=await tx(db,'readonly',s=>s.get(k));if(k!==+sel.value)return;cur=t;
  $('out').textContent=t.split('\n',100).join('\n')+'\n…'};
 sel.onchange=open;
 $('cp').onclick=()=>{if(!cur)return toast('Часть ещё загружается',1);const k=+sel.value;
  navigator.clipboard.writeText(cur).then(()=>{toast('Скопирована часть '+(k+1)+' из '+meta.n);
   if(k<meta.n-1){sel.value=k+1;open()}},()=>toast('Не удалось скопировать',1))};
 $('info').textContent='Сохранено. '+meta.info;$('res').style.display='block';
 $('save').textContent='Удалить сохранённое';$('dl').style.display='none';
 $('save').onclick=async()=>{await tx(db,'readwrite',s=>s.clear());location.reload()};
 $('file').onchange=()=>{toast('Сначала удалите сохранённое',1);$('file').value=''};
 open()}
$('save').onclick=saveParts;
addEventListener('DOMContentLoaded',()=>restoreParts().catch(console.error));
