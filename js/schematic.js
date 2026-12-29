// Чтение .schem (Sponge v1-v3) и .schematic (MCEdit). Блоки переводятся по BLOCK_MAPPING (block_mapping.js).
let schem=null;
function readNBT(u8){const d=new DataView(u8.buffer),td=new TextDecoder();let p=0;
 const num=(n,f)=>{const v=d[f](p);p+=n;return v},str=()=>{const n=num(2,'getUint16');return td.decode(u8.subarray(p,p+=n))};
 const val=t=>{
  if(t===1)return num(1,'getInt8');if(t===2)return num(2,'getInt16');if(t===3)return num(4,'getInt32');
  if(t===4){p+=8;return 0}if(t===5)return num(4,'getFloat32');if(t===6)return num(8,'getFloat64');
  if(t===7){const n=num(4,'getInt32');return u8.subarray(p,p+=n)}if(t===8)return str();
  if(t===9){const e=num(1,'getUint8'),n=num(4,'getInt32'),a=[];for(let i=0;i<n;i++)a.push(val(e));return a}
  if(t===10){const o={};for(let k;(k=num(1,'getUint8'));){const name=str();o[name]=val(k)}return o}
  if(t===11||t===12){const n=num(4,'getInt32');p+=n*(t===11?4:8);return null}
  throw new Error('NBT')};
 const t=num(1,'getUint8');str();return val(t)}
async function gunzip(buf){const u=new Uint8Array(buf);if(u[0]!==31||u[1]!==139)return u;
 return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}

// старые числовые id (.schematic)
const COLORS16='white orange magenta light_blue yellow lime pink gray light_gray cyan purple blue brown green red black'.split(' ');
const WOODS='oak spruce birch jungle acacia dark_oak'.split(' ');
const OLD={1:'stone',2:'grass_block',3:'dirt',4:'cobblestone',7:'bedrock',8:'water',9:'water',10:'lava',11:'lava',12:'sand',13:'gravel',14:'gold_ore',15:'iron_ore',16:'coal_ore',20:'glass',24:'sandstone',41:'gold_block',42:'iron_block',45:'bricks',47:'bookshelf',48:'mossy_cobblestone',49:'obsidian',50:'torch',57:'diamond_block',80:'snow_block',82:'clay',89:'glowstone',98:'stone_bricks',102:'glass_pane',112:'nether_bricks',133:'emerald_block',155:'quartz_block',172:'terracotta',173:'coal_block'};
const OLD_STAIRS={53:'oak',67:'cobblestone',108:'brick',109:'stone_brick',114:'nether_brick',128:'sandstone',134:'spruce',135:'birch',136:'jungle',156:'quartz',163:'acacia',164:'dark_oak',180:'red_sandstone'};
function oldName(id,v){
 if(id===0)return'air';
 const DIR4=['south','west','north','east'],CH={2:'north',3:'south',4:'west',5:'east'};
 const GATES={107:'oak',183:'spruce',184:'birch',185:'jungle',186:'dark_oak',187:'acacia'};
 if(GATES[id])return GATES[id]+'_fence_gate[facing='+DIR4[v&3]+',open='+!!(v&4)+']';
 if(id===26)return v&8?'air':'red_bed[facing='+DIR4[v&3]+',part=foot]';
 if(id===130||id===146)return(id===130?'ender_chest':'trapped_chest')+'[facing='+(CH[v]||'north')+']';
 if(id===86||id===91)return(id===86?'carved_pumpkin':'jack_o_lantern')+'[facing='+DIR4[v&3]+']';
 if(id===155&&v>=2)return'quartz_pillar[axis='+({2:'y',3:'x',4:'z'}[v]||'y')+']';
 if(id===170)return'hay_block[axis='+(['y','x','z'][v>>2]||'y')+']';
 if(id===181||id===182)return'red_sandstone_slab[type='+(id===181?'double':v&8?'top':'bottom')+']';
 if(id===50)return v>=1&&v<=4?'wall_torch[facing='+['east','west','south','north'][v-1]+']':'torch';
 if(id===65)return'ladder[facing='+({2:'north',3:'south',4:'west',5:'east'}[v]||'north')+']';
 if(id===96||id===167)return(id===96?'oak':'iron')+'_trapdoor[facing='+['north','south','west','east'][v&3]+',open='+!!(v&4)+',half='+(v&8?'top':'bottom')+']';
 if(OLD_STAIRS[id])return OLD_STAIRS[id]+'_stairs[facing='+['east','west','south','north'][v&3]+',half='+(v&4?'top':'bottom')+']';
 if(id===5||id===125)return WOODS[v&7]+'_planks';
 if(id===17||id===162)return WOODS[(v&3)+(id===162?4:0)]+'_log[axis='+(['y','x','z','y'][v>>2])+']';
 if(id===54||id===61||id===62)return(id===54?'chest':'furnace')+'[facing='+({2:'north',3:'south',4:'west',5:'east'})[v]+']';
 if(id===18||id===161)return WOODS[(v&3)+(id===161?4:0)]+'_leaves';
 if(id===35)return COLORS16[v]+'_wool';if(id===95)return COLORS16[v]+'_stained_glass';
 if(id===159)return COLORS16[v]+'_terracotta';if(id===251)return COLORS16[v]+'_concrete';
 if(id===126)return WOODS[v&7]+'_slab[type='+(v&8?'top':'bottom')+']';
 if(id===43||id===44)return(['smooth_stone','sandstone','oak','cobblestone','brick','stone_brick','nether_brick','quartz'][v&7])+'_slab[type='+(id===43?'double':v&8?'top':'bottom')+']';
 if([6,31,32,37,38,39,40,55,59,63,68,69,70,72,75,76,77,143,147,148,166,175,217].includes(id))return'air'; // барьер, растения, таблички, кнопки
 if(id===160)return COLORS16[v]+'_stained_glass_pane';if(id===171)return COLORS16[v]+'_carpet';if(id===252)return COLORS16[v]+'_concrete_powder';
 const MORE={96:'oak_trapdoor',99:'brown_mushroom_block',100:'red_mushroom_block',139:'cobblestone_wall',188:'spruce_fence',189:'birch_fence',190:'jungle_fence',191:'dark_oak_fence',192:'acacia_fence',85:'oak_fence',213:'magma_block',214:'nether_wart_block',215:'red_nether_bricks',216:'bone_block',168:'prismarine',169:'sea_lantern',170:'hay_block',174:'packed_ice',79:'ice',87:'netherrack',88:'soul_sand',121:'end_stone',201:'purpur_block',206:'end_stone_bricks'};
 const DOORS={64:'oak',71:'iron',193:'spruce',194:'birch',195:'jungle',196:'acacia',197:'dark_oak'};
 if(DOORS[id])return v&8?'air':DOORS[id]+'_door[facing='+['east','south','west','north'][v&3]+',half=lower]'; // дверь — одна нода в нижнем блоке
 Object.assign(MORE,{21:'lapis_ore',26:v&8?'bed':'air',27:'air',54:'chest',56:'diamond_ore',58:'crafting_table',61:'furnace',62:'furnace',65:'ladder',73:'redstone_ore',81:'cactus',83:'sugar_cane',92:'cake',101:'iron_bars',103:'melon',106:'vine',113:'nether_brick_fence',115:'air',116:'enchanting_table',117:'brewing_stand',120:'end_portal_frame',123:'redstone_lamp',124:'redstone_lamp',129:'emerald_ore',130:'ender_chest',131:'air',140:'flower_pot',144:'skull',145:'anvil',152:'redstone_block',154:'hopper',167:'iron_trapdoor',177:'banner',179:'red_sandstone',198:'end_rod',203:'purpur_stairs',205:'purpur_block'});
 return OLD[id]||MORE[id]||'unknown_'+id}

// "oak_stairs[facing=east,half=top]" -> {id, p2} | null (воздух)
function convert(full,unknown){
 const[raw,st='']=full.replace(/\]$/,'').split('['),name=raw.includes(':')?raw:'minecraft:'+raw;
 if(/:(cave_|void_)?air$/.test(name))return null;
 const s=Object.fromEntries(st.split(',').map(x=>x.split('='))),shape=(name.match(/_(stairs|slab)$/)||[])[1];
 if(/_door$/.test(name)&&s.half==='upper'||/_bed$/.test(name)&&s.part==='head')return null; // вторую половину занимает та же нода
 let id=BLOCK_MAPPING[name],p2=0;if(id===null)return null;
 if(shape){
  if(shape==='stairs')p2=(s.half==='top'?{north:20,south:22,east:23,west:21}:{north:0,south:2,east:1,west:3})[s.facing]||0; // у перевёрнутых +X и -X меняются местами
  else if(s.type==='top')p2=20;
  const dbl=s.type==='double';
  if(dbl||!id||!id.startsWith('stairs:')){const b=name.slice(0,-shape.length-1),base=['','_planks','s','_block'].map(e=>BLOCK_MAPPING[b+e]).find(Boolean);
   if(base)id=dbl?base:'stairs:'+(shape==='stairs'?'stair_':'slab_')+base.replace(':','_')
   else if(dbl&&id)id=id.replace(/^stairs:slab_([a-z]+)_/,'$1:')}} // двойная плита = полный блок
 // угловые ступени: отдельные ноды innerstair/outerstair
 const corner=shape==='stairs'&&/^(inner|outer)_(left|right)$/.exec(s.shape||'');
 if(corner&&id&&id.startsWith('stairs:stair_')&&FACE[s.facing]){
  const[dx,dz]=FACE[s.facing],k=corner[2]==='left'?1:-1,sx=dz*k,sz=-dx*k,outer=corner[1]==='outer',
   qx=outer?dx+sx:-dx-sx,qz=-(outer?dz+sz:-dz-sz); // квадрант в координатах игры (Z перевёрнут)
  p2=CORNER_P2[(s.half==='top'?'top_':'')+corner[1]][qx+','+qz];
  id=id.replace('stairs:stair_','stairs:'+corner[1]+'stair_')}
 // стеклянные панели и решётки: соединяющаяся нода вместо плоской
 if(/(_pane|:iron_bars)$/.test(name)&&id)id=id==='default:glass'?'xpanes:pane':id.replace(/_flat$/,'');
 // факелы и лестницы: wallmounted (2=+X, 3=-X, 4=+Z, 5=-Z, 1=пол)
 const wall={north:5,south:4,west:2,east:3}[s.facing];
 if(name==='minecraft:torch'){id='default:torch';p2=1}
 else if(name==='minecraft:wall_torch'){id='default:torch_wall';p2=wall||5}
 else if(name==='minecraft:ladder')p2=wall||5;
 // люки
 if(/_trapdoor$/.test(name)&&id){const side={north:2,south:0,east:3,west:1}[s.facing]||0;
  if(s.open==='true'){id+='_open';p2=side}else p2=s.half==='top'?20:side}
 const turn={north:0,east:1,south:2,west:3}[s.facing]||0;
 if(/_door$/.test(name)&&id){if(!/_[ab]$/.test(id))id+='_a';if(s.hinge==='right')id=id.replace(/_a$/,'_b');p2=turn}
 if(/_fence_gate$/.test(name)&&id){p2=turn;if(s.open==='true')id+='_open'}
 if(/_bed$/.test(name)){const color={light_blue:'cyan',lime:'green',green:'dark_green',gray:'dark_grey',light_gray:'grey',purple:'violet'},n=name.slice(10,-4);
  id='beds:bed_'+(color[n]||n);p2={north:0,east:1,south:2,west:3}[s.facing]||0}
 if(!shape&&s.axis)p2=({x:12,z:4})[s.axis]||0; // брёвна
 if(/:(chest|trapped_chest|ender_chest|furnace|carved_pumpkin|jack_o_lantern)$/.test(name))p2=({north:2,south:0,east:3,west:1})[s.facing]||0;
 if(!id){unknown.add(name);id='default:stone'}
 return{id,p2}}

const FACE={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]}; // dx, dz в Minecraft
const CORNER_P2={outer:{'-1,1':0,'1,1':1,'1,-1':2,'-1,-1':3},inner:{'1,-1':0,'-1,-1':1,'-1,1':2,'1,1':3},
 top_outer:{'1,1':20,'-1,1':21,'-1,-1':22,'1,-1':23},top_inner:{'-1,-1':20,'1,-1':21,'1,1':22,'-1,1':23}};
// .schematic не хранит форму угла: считаем по соседям, как Minecraft. at(dx,dz) — ступень рядом или null
function stairShape(me,at){
 const[dx,dz]=FACE[me.f],turned=o=>o&&o.half===me.half&&(FACE[o.f][0]===0)!==(dx===0),
  free=(a,b)=>{const o=at(a,b);return!o||o.f!==me.f||o.half!==me.half},
  side=o=>FACE[o.f][0]===dz&&FACE[o.f][1]===-dx?'left':'right';
 let o=at(dx,dz);if(turned(o)&&free(-FACE[o.f][0],-FACE[o.f][1]))return'outer_'+side(o);
 o=at(-dx,-dz);if(turned(o)&&free(FACE[o.f][0],FACE[o.f][1]))return'inner_'+side(o);
 return''}
// Z переворачивается: в Minecraft север это -Z, в игре +Z, иначе постройка выходит зеркальной
async function parseSchematic(buf){
 let n=readNBT(await gunzip(buf));n=n.Schematic||n;
 const W=n.Width&0xffff,H=n.Height&0xffff,L=n.Length&0xffff,total=W*H*L;
 if(!total||total>1e8)throw new Error('size');
 let names=[],idx=new Uint16Array(total);
 const pal=n.Palette||(n.Blocks&&n.Blocks.Palette),data=n.BlockData||(n.Blocks&&n.Blocks.Data);
 if(pal){for(const k in pal)names[pal[k]]=k;
  for(let i=0,p=0;i<total;i++){let v=0,s=0,b;do{b=data[p++];v|=(b&127)<<s;s+=7}while(b&128);idx[i]=v}}
 else{const seen=new Map();
  for(let i=0;i<total;i++){const key=(n.Blocks[i]&255)*16+(n.Data[i]&15);let k=seen.get(key);
   if(k===undefined){k=names.push(oldName(key>>4,key&15))-1;seen.set(key,k)}idx[i]=k}}
 const unknown=new Set(),entries=[],ids=new Map(),entry=nm=>{const c=convert(nm,unknown);if(!c)return null;
  if(!ids.has(c.id)){const known=PALETTE.find(e=>e[0]===c.id||c.id.endsWith(e[0].replace(':','_')));
   ids.set(c.id,entries.push([c.id,...(known?known.slice(1,4):[150,150,150]),'sch',0])-1)}
  return[ids.get(c.id),c.p2]},map=names.map(entry);
 const stairs=pal?[]:names.map(nm=>{const m=/_stairs\[facing=(\w+),half=(\w+)\]/.exec(nm);return m&&{f:m[1],half:m[2]}}),corners=new Map();
 // ступень в старой схеме: при повороте соседней ступени берём угловую ноду
 const cornered=(k,x,mz,y)=>{const me=stairs[k];
  const shape=stairShape(me,(dx,dz)=>{const a=x+dx,b=mz+dz;return a<0||b<0||a>=W||b>=L?null:stairs[idx[a+b*W+y*W*L]]});
  if(!shape)return map[k];const key=k+shape;
  if(!corners.has(key))corners.set(key,entry(names[k].replace(']',',shape='+shape+']')));
  return corners.get(key)};
 const base=PALETTE.length,grid=new Int16Array(total).fill(-1);let count=0; // grid: x+W*(y+H*z)
 for(let i=0;i<total;i++)if(map[idx[i]])count++;
 const list=new Int16Array(count*6);let o=0;
 for(let y=0;y<H;y++)for(let z=0;z<L;z++)for(let i=0;i<W;i++){const x=(y+z)&1?W-1-i:i,mz=L-1-z,k=idx[x+mz*W+y*W*L],m=stairs[k]?cornered(k,x,mz,y):map[k];
  if(m){grid[x+W*(y+H*z)]=base+m[0];list[o]=x;list[o+1]=y;list[o+2]=z;list[o+3]=base+m[0];list[o+5]=m[1];o+=6}}
 return{list,grid,X:W,Y:H,Z:L,entries,unknown:unknown.size}}

const HUGE=500000; // больше блоков: быстрые команды не помещаются в память браузера
// временно добавляет блоки схемы в палитру, чтобы использовать общие preview и buildCommands
function withSchemPalette(fn){const n=PALETTE.length;PALETTE.push(...schem.entries);try{return fn()}finally{PALETTE.length=n}}
function lockModelSettings(on){['size','cat','fill','shapes'].forEach(i=>$(i).disabled=on)}
// для предпросмотра: только блоки, у которых есть пустой сосед (изнутри остальные всё равно не видны)
function surfaceOnly({list,grid,X,Y,Z}){const out=new Int16Array(list.length);let n=0;
 const has=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<X&&y<Y&&z<Z&&grid[x+X*(y+Y*z)]>=0;
 for(let i=0;i<list.length;i+=6){const x=list[i],y=list[i+1],z=list[i+2];
  if(has(x-1,y,z)&&has(x+1,y,z)&&has(x,y-1,z)&&has(x,y+1,z)&&has(x,y,z-1)&&has(x,y,z+1))continue;
  for(let k=0;k<6;k++)out[n++]=list[i+k]}
 return out.subarray(0,n)}
async function loadSchematic(f){
 try{toast('Чтение схемы...');const s=await parseSchematic(await f.arrayBuffer());
  if(!s.list.length)return toast('Схема пуста',1);
  if(model){scene.remove(model);model=null}msize=null;schem=s;lockModelSettings(true);
  const k=Math.max(s.X,s.Y,s.Z)/3;
  const pv=surfaceOnly(s);
  for(let i=2;i<pv.length;i+=6)pv[i]=s.Z-1-pv[i]; // предпросмотр показываем как в Minecraft
  withSchemPalette(()=>preview(pv,new THREE.Vector3(-s.X/2/k,-s.Y/2/k,-s.Z/2/k),k));
  $('dims').textContent='Схема: '+s.X+' × '+s.Y+' × '+s.Z+', масштаб 1:1';
  $('est').textContent=s.unknown?'Неизвестных типов (станут камнем): '+s.unknown:'';
  $('res').style.display='none';$('go').disabled=false;resetCam();toast('Схема загружена')
 }catch(e){console.error(e);toast('Не удалось прочитать схему',1)}}
// Быстрые команды для огромных схем: запоминаем только границы частей, текст части строится по запросу
function lazyShortChunks(s,cs){
 const L=s.list,cost=i=>{let n=1+(L[i+5]?1:0);for(let a=0;a<3;a++)if(L[i+a]!==(i?L[i-6+a]:0))n++;return n};
 let total=0;for(let i=0;i<L.length;i+=6)total+=cost(i);
 const size=cs<0?Math.ceil(total/-cs):cs,starts=[0];
 for(let i=0,n=0;i<L.length;i+=6){const c=cost(i);if(n+c>size&&n){starts.push(i);n=0}n+=c}
 const text=k=>withSchemPalette(()=>{const out=[],end=k+1<starts.length?starts[k+1]:L.length;
  for(let i=starts[k];i<end;i+=6){
   for(let a=0;a<3;a++){const d=L[i+a]-(i?L[i-6+a]:0);if(d)out.push('/shift '+'xyz'[a]+' '+d)}
   out.push('/s '+blockId(L,i));if(L[i+5])out.push('/param2 '+L[i+5])}
  return out.join('\n')});
 const parts=[];starts.forEach((_,k)=>Object.defineProperty(parts,k,{get:()=>text(k),enumerable:true}));
 return{parts,total}}
function processSchem(){
 const mode=$('mode').value,off=[+$('ox').value|0,+$('oy').value|0,+$('oz').value|0],cs=+$('cs').value;
 let total;
 if(mode==='short'){const r=lazyShortChunks(schem,cs);chunks=r.parts;total=r.total}
 else{const lines=withSchemPalette(()=>buildCommands(schem,mode,off,$('absorb').checked));chunks=chunkLines(lines,mode,cs);total=lines.length}
 const sel=$('part');sel.innerHTML='';for(let k=0;k<chunks.length;k++)sel.add(new Option('Часть '+(k+1)+' из '+chunks.length,k));
 $('info').textContent='Блоков: '+schem.list.length/6+' · команд: '+total+' · частей: '+chunks.length;
 $('res').style.display='block';show();toast('Готово!')}
