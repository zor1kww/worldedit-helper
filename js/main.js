// Интерфейс и связка модулей
const $=i=>document.getElementById(i);
let chunks=[];
function toast(t,e){const o=$('toast');o.textContent=t;o.classList.toggle('err',!!e);o.classList.add('on');setTimeout(()=>o.classList.remove('on'),2200)}
function setProg(p){const b=$('prog');b.style.display=p<0?'none':'block';
 if(p>=0){b.firstChild.style.width=p*100+'%';b.lastChild.textContent=Math.round(p*100)+'%'}}
async function process(){
 if(!model)return toast('Загрузите 3D-модель',1);
 const go=$('go');if(go.disabled)return;go.disabled=true;setProg(0);
 try{
  const r=await runVoxelize(model,+$('size').value,$('cat').value,$('fill').checked,setProg);
  if(!r.list.length)return toast('Модель пуста — увеличьте размер',1);
  preview(r.list,r.mn,r.s);
  const mode=$('mode').value;if(mode==='short'&&$('shapes').checked)applyShapes(r);
  const lines=buildCommands(r,mode,[+$('ox').value|0,+$('oy').value|0,+$('oz').value|0]);
  chunks=chunkLines(lines,mode,+$('cs').value);
  const sel=$('part');sel.innerHTML='';chunks.forEach((_,k)=>sel.add(new Option('Часть '+(k+1)+' из '+chunks.length,k)));
  $('n1').textContent=r.list.length;$('n2').textContent=lines.length;$('n3').textContent=chunks.length;show();
  lines.length>20000?toast('Очень много команд — уменьшите размер',1):toast('Готово!')
 }catch(e){toast('Ошибка обработки',1);console.error(e)}
 finally{go.disabled=false;setTimeout(()=>setProg(-1),700)}}
function show(){$('out').textContent=chunks[+$('part').value||0]||''}

$('size').oninput=e=>$('sv').textContent=e.target.value;
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
$('go').onclick=process;$('part').onchange=show;
$('tm').onclick=()=>{if(model)model.visible=!model.visible};$('tv').onclick=()=>{if(vox)vox.visible=!vox.visible};
$('rc').onclick=()=>{camera.position.set(3,3,5);controls.target.set(0,0,0)};
$('cp').onclick=()=>navigator.clipboard.writeText($('out').textContent).then(()=>toast('Часть скопирована'));
$('dl').onclick=()=>{if(!chunks.length)return;const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([chunks.join('\n')],{type:'text/plain'}));a.download='worldedit_build.txt';a.click()};
addEventListener('DOMContentLoaded',init);
