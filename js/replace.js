// Ручные замены блоков для схем и миров. Материал меняется вместе с его ступенями и плитами.
const SHAPE_RE=/^stairs:(stair|innerstair|outerstair|slab)_(.+)$/;
const flat=id=>id.replace(':','_');
let choices=null;
function blockChoices(){
 if(choices)return choices;
 const m=new Map(),add=id=>{if(id&&!SHAPE_RE.test(id))m.set(flat(id),id)};
 Object.values(BLOCK_MAPPING).forEach(add);PALETTE.forEach(e=>add(e[0]));
 const mods=['hardened_clay','mushroom_caves','mushroom_forest','stained_glass','stripped_wood','pink_biome','water_plants','swamp_biome','beach_biome','mobs_animals','ocean_coral','ruby_mods','amethyst_geode','autumn','bees','charoite','concrete','default','farming','quartz','sapphire','wool'];
 const skip=new Set(['default_extended_copperblock','ocean_coral_blue_heliopora_block']); // таких нод нет в дампе
 for(const f of STAIRABLE){if(skip.has(f))continue;const mod=mods.find(x=>f.startsWith(x+'_'));if(mod&&!m.has(f)&&mod!=='autumn'&&mod!=='charoite')m.set(f,mod+':'+f.slice(mod.length+1))}
 Object.values(DUMP_BLOCKS).forEach(v=>v.split(' ').forEach(add));
 return choices=m}
const material=id=>{const s=SHAPE_RE.exec(id);return s?blockChoices().get(s[2])||s[2]:id};
const savedRepl=()=>{try{return JSON.parse(localStorage.getItem('we-repl'))||{}}catch(e){return{}}};
const replKey=e=>material(e.orig)+(e.unk?'|'+e.unk:'');
// новый id записи палитры; у ступеней без такого варианта материал не меняется
function replacedId(orig,to){
 const s=SHAPE_RE.exec(orig);if(!to)return orig;if(!s)return to;
 return STAIRABLE.has(flat(to))?'stairs:'+s[1]+'_'+flat(to):orig}
function applyReplacements(entries){
 const r=savedRepl();
 for(const e of entries){const id=replacedId(e.orig,r[replKey(e)]),known=PALETTE.find(p=>p[0]===id);
  e[0]=id;[e[1],e[2],e[3]]=known?known.slice(1,4):previewColor(id)}}
function setReplacement(key,to){
 const r=savedRepl();if(to)r[key]=to;else delete r[key];
 try{localStorage.setItem('we-repl',JSON.stringify(r))}catch(e){}
 applyReplacements(whole.entries);showStructure(schem);renderReplacements()}
function renderReplacements(){
 const box=$('repl'),list=$('rlist');box.style.display=whole?'':'none';list.textContent='';if(!whole)return;
 const count=new Map(),base=PALETTE.length;
 for(let i=3;i<whole.list.length;i+=6){const k=whole.list[i]-base;count.set(k,(count.get(k)||0)+1)}
 const groups=new Map();
 whole.entries.forEach((e,k)=>{const key=replKey(e);let g=groups.get(key);
  if(!g)groups.set(key,g={n:0,src:new Set(),mat:material(e.orig),unk:e.unk,shaped:false});
  g.n+=count.get(k)||0;e.src.forEach(x=>g.src.add(x));if(SHAPE_RE.test(e.orig))g.shaped=true});
 const saved=savedRepl();
 for(const[key,g]of[...groups].sort((a,b)=>!!b[1].unk-!!a[1].unk||b[1].n-a[1].n)){
  const row=document.createElement('div'),lab=document.createElement('label'),btn=document.createElement('button');
  row.className='f';lab.textContent=(g.unk?'⚠ не распознан: ':'')+[...g.src].join(', ')+' — '+g.n+' шт.';
  const now=saved[key]||g.mat;btn.type='button';btn.textContent=(saved[key]?'✎ ':'')+ruName(now)+' ('+now+')';
  btn.onclick=()=>openLibrary(v=>{if(v&&g.shaped&&!STAIRABLE.has(flat(v)))toast('Ступени и плиты останутся прежними',1);setReplacement(key,v)});
  row.append(lab,btn);list.append(row)}}
