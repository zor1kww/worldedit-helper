// Интерфейс и связка модулей
const $=i=>document.getElementById(i);
let chunks=[];
function toast(t,e){const o=$('toast');o.textContent=t;o.classList.toggle('err',!!e);o.classList.add('on');setTimeout(()=>o.classList.remove('on'),2200)}
function setProg(p){const b=$('prog');b.style.display=p<0?'none':'block';
 if(p>=0){b.firstChild.style.width=p*100+'%';b.lastChild.textContent=Math.round(p*100)+'%'}}
// Быстрая оценка без вокселизации: площадь поверхности и объём сетки (один раз на модель)
let statsFor=null,area=0,volume=0;
function meshStats(){if(statsFor===model)return;statsFor=model;area=0;volume=0;
 const P=flattenModel(model).P;
 for(let i=0;i<P.length;i+=9){const ax=P[i],ay=P[i+1],az=P[i+2],bx=P[i+3],by=P[i+4],bz=P[i+5],cx=P[i+6],cy=P[i+7],cz=P[i+8],
  ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
  area+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2;
  volume+=(ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx))/6}}
function estimate(N){meshStats();const s=N/Math.max(msize.x,msize.y,msize.z),shell=area*s*s,
 box=(msize.x*s+1)*(msize.y*s+1)*(msize.z*s+1);
 return Math.round(Math.min(box,$('fill').checked?Math.abs(volume)*s*s*s+shell/2:shell))}
function showEstimate(){if(!msize)return;const n=estimate(+$('size').value),short=$('mode').value==='short',o=$('est');
 o.textContent='Примерно '+n.toLocaleString('ru')+' блоков'+(short?', '+(n*2).toLocaleString('ru')+'+ команд':'');
 o.style.color=n>10000?'#fc0':''}
function showDims(){if(!msize)return;const N=+$('size').value,m=Math.max(msize.x,msize.y,msize.z),f=v=>Math.floor(v/m*N)+1;
 $('sv').textContent=N;$('dims').textContent='Модель: '+f(msize.x)+' × '+f(msize.y)+' × '+f(msize.z)+' блоков (X × Y × Z)';showEstimate()}
function modeUI(){const s=$('mode').value==='short';$('shapebox').style.display=s?'':'none';$('offbox').style.display=s?'none':''}
function show(){$('out').textContent=chunks[+$('part').value||0]||''}
async function process(){
 if(schem)return processSchem();
 const go=$('go');if(!model||go.disabled)return;go.disabled=true;setProg(0);
 await new Promise(r=>setTimeout(r,30)); // даём браузеру отрисовать прогресс до тяжёлой подготовки
 try{
  const o={N:+$('size').value,cat:$('cat').value,fill:$('fill').checked,mode:$('mode').value,shapes:$('shapes').checked,cs:+$('cs').value,
   off:[+$('ox').value|0,+$('oy').value|0,+$('oz').value|0]};
  const r=await runPipeline(model,o,setProg);
  if(!r.n)return toast('Модель пуста — увеличьте размер',1);
  preview(r.list,r.mn,r.s);chunks=r.chunks;
  const sel=$('part');sel.innerHTML='';chunks.forEach((_,k)=>sel.add(new Option('Часть '+(k+1)+' из '+chunks.length,k)));
  $('info').textContent='Блоков: '+r.n+' · команд: '+r.lines+' · частей: '+chunks.length;$('res').style.display='block';show();
  r.lines>20000?toast('Очень много команд — уменьшите размер или отключите заливку',1):toast('Готово!')
 }catch(e){toast('Ошибка обработки',1);console.error(e)}
 finally{go.disabled=false;setTimeout(()=>setProg(-1),700)}}
$('size').oninput=showDims;$('fill').onchange=showEstimate;$('mode').onchange=()=>{modeUI();showEstimate()};
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
$('go').onclick=process;$('part').onchange=show;
$('tv').onclick=()=>showBlocks(!(vox&&vox.visible));
$('cp').onclick=()=>navigator.clipboard.writeText($('out').textContent).then(()=>{const s=$('part'),k=+s.value;toast('Скопирована часть '+(k+1)+' из '+chunks.length);
  if(k<chunks.length-1){s.value=k+1;show()}},()=>toast('Не удалось скопировать',1));
$('dl').onclick=()=>{if(!chunks.length)return;const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([chunks.join('\n')],{type:'text/plain'}));a.download='worldedit_build.txt';a.click()};
addEventListener('DOMContentLoaded',()=>{init();modeUI()});
