// Библиотека блоков: поиск по-русски или по id. Выбор заменяет блок или копирует id.
const RU={default:'',stone:'камень',cobble:'булыжник',brick:'кирпич',stonebrick:'каменный кирпич',sand:'песок',sandstone:'песчаник',dirt:'земля',grass:'трава',gravel:'гравий',clay:'глина',hardened:'обожжённая',glass:'стекло',stained:'цветное',wood:'доски',tree:'бревно',stripped:'обтёсанное',leaves:'листва',oak:'дуб',junglewood:'тропическое дерево',jungle:'джунгли',acacia:'акация',pine:'ель',aspen:'берёза',birch:'берёза',cherry:'вишня',wool:'шерсть',concrete:'бетон',quartz:'кварц',obsidian:'обсидиан',gold:'золото',goldblock:'блок золота|золото',steel:'железо',steelblock:'блок железа|железо',diamond:'алмаз',diamondblock:'алмазный блок',copper:'медь',coal:'уголь',emerald:'изумруд',snow:'снег',ice:'лёд',water:'вода',lava:'лава',mossy:'замшелый',desert:'пустынный',silver:'светлый',block:'блок',black:'чёрный|чёрная',white:'белый|белая',red:'красный|красная',blue:'синий|синяя',green:'зелёный|зелёная',yellow:'жёлтый|жёлтая',orange:'оранжевый|оранжевая',brown:'коричневый',pink:'розовый',violet:'фиолетовый',magenta:'пурпурный',cyan:'бирюзовый',grey:'серый',dark:'тёмный',light:'светлый',amethyst:'аметист',sapphire:'сапфир',ruby:'рубин',torch:'факел',door:'дверь',fence:'забор',ladder:'лестница приставная',chest:'сундук',furnace:'печь',pumpkin:'тыква',straw:'сено солома'};
const ruName=id=>id.split(':').join('_').split('_').map(w=>w in RU?RU[w].split('|')[0]:w).filter((w,i,a)=>w&&a.indexOf(w)===i).join(' ');
const searchText=id=>(id+' '+id.split(/[:_]/).map(w=>RU[w]||'').join(' ')).toLowerCase().replace(/ё/g,'е');
const findBlocks=q=>{const words=q.toLowerCase().replace(/ё/g,'е').split(/\s+/).filter(Boolean);
 return[...blockChoices().values()].filter(id=>{const t=searchText(id);return words.every(w=>t.includes(w))}).sort()};
const catOf=id=>Object.keys(DUMP_BLOCKS).find(k=>(' '+DUMP_BLOCKS[k]+' ').includes(' '+id+' '))||'Строительные и прочие';
function openLibrary(pick){
 const sel=document.createElement('select');for(const c of['Все категории',...Object.keys(DUMP_BLOCKS)])sel.append(new Option(c));
 const back=document.createElement('div'),box=document.createElement('div'),q=document.createElement('input'),close=document.createElement('button'),list=document.createElement('div');
 back.id='lib';box.className='panel';list.className='liblist';q.placeholder='Поиск: дуб, красный бетон, stone…';close.textContent='Закрыть';close.onclick=()=>back.remove();
 const draw=()=>{list.textContent='';
  if(pick){const b=document.createElement('button');b.textContent='↺ Вернуть как было';b.onclick=()=>{back.remove();pick('')};list.append(b)}
  const found=findBlocks(q.value).filter(id=>!sel.selectedIndex||catOf(id)===sel.value);
  for(const id of found.slice(0,300)){
   const b=document.createElement('button'),sw=document.createElement('i'),t=document.createElement('span'),known=PALETTE.find(p=>p[0]===id);
   sw.style.background='rgb('+(known?known.slice(1,4):previewColor(id)).join(',')+')';
   t.textContent=ruName(id)+(STAIRABLE.has(flat(id))?' · есть ступени':'');const code=document.createElement('small');code.textContent=id;t.append(code);
   b.append(sw,t);
   b.onclick=()=>{if(pick){back.remove();pick(id)}else navigator.clipboard.writeText(id).then(()=>toast('Скопировано: '+id),()=>toast(id))};
   list.append(b)}
  if(found.length>300){const n=document.createElement('div');n.className='hint';n.textContent='Показано 300 из '+found.length+': уточните поиск';list.append(n)}};
 q.oninput=draw;sel.onchange=draw;box.append(close,q,sel,list);back.append(box);document.body.append(back);draw()}
$('libbtn').onclick=()=>openLibrary();
