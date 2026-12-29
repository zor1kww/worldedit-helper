// Сохранение мира Java Edition в ZIP: region/*.mca основного мира -> {W,H,L,names,idx}, как у .schem
const NATURAL=/^minecraft:(bedrock|dirt|grass_block|coarse_dirt|podzol|stone|sand|sandstone|gravel|water|lava|granite|diorite|andesite|deepslate|netherrack|end_stone|snow|snow_block|clay|grass|short_grass|tall_grass)$/;

async function inflate(u8,format){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream(format))).arrayBuffer())}

function zipEntries(u){const d=new DataView(u.buffer,u.byteOffset,u.byteLength),td=new TextDecoder();
 let e=u.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('Это не ZIP-архив');
 const out=[];let p=d.getUint32(e+16,true);
 for(let i=0,n=d.getUint16(e+10,true);i<n;i++){
  const method=d.getUint16(p+10,true),size=d.getUint32(p+20,true),nl=d.getUint16(p+28,true),skip=d.getUint16(p+30,true)+d.getUint16(p+32,true),at=d.getUint32(p+42,true);
  out.push({name:td.decode(u.subarray(p+46,p+46+nl)),method,size,at});p+=46+nl+skip}
 return out}
async function zipRead(u,f){const d=new DataView(u.buffer,u.byteOffset,u.byteLength),s=f.at+30+d.getUint16(f.at+26,true)+d.getUint16(f.at+28,true),b=u.subarray(s,s+f.size);
 return f.method===0?b:inflate(b,'deflate-raw')}

// longArray (big-endian) -> 4096 индексов палитры. С 1.16 значения не переходят через границу long
function unpack(raw,count,spill){const n=raw.length/8,w=new Uint32Array(n*2+1),d=new DataView(raw.buffer,raw.byteOffset,raw.length);
 for(let i=0;i<n;i++){w[2*i]=d.getUint32(8*i+4);w[2*i+1]=d.getUint32(8*i)}
 const bits=Math.max(4,32-Math.clz32(count-1)),per=Math.floor(64/bits),mask=(1<<bits)-1,out=new Uint16Array(4096);
 for(let i=0;i<4096;i++){const p=spill?i*bits:Math.floor(i/per)*64+i%per*bits,j=p>>>5,s=p&31;
  out[i]=(s+bits>32?(w[j]>>>s)|(w[j+1]<<(32-s)):w[j]>>>s)&mask}
 return out}

async function readWorld(buf,progress){
 const u=new Uint8Array(buf),files=zipEntries(u),level=files.filter(f=>/(^|\/)level\.dat$/.test(f.name)).sort((a,b)=>a.name.length-b.name.length)[0];
 if(!level)throw new Error('В архиве нет level.dat: это не мир Java Edition');
 const root=level.name.slice(0,-9),region=files.filter(f=>f.name.startsWith(root+'region/')&&/r\.-?\d+\.-?\d+\.mca$/.test(f.name)&&f.size);
 const names=['minecraft:air'],ids=new Map([['minecraft:air',0]]),sections=[];let old=0,done=0;
 const idOf=e=>{const p=e.Properties,k=e.Name+(p?'['+Object.keys(p).map(a=>a+'='+p[a]).join(',')+']':'');
  if(/:(cave_|void_)?air$/.test(e.Name))return 0;
  let i=ids.get(k);if(i===undefined){i=names.push(k)-1;ids.set(k,i)}return i};
 for(const f of region){
  const r=await zipRead(u,f),d=new DataView(r.buffer,r.byteOffset,r.byteLength);if(progress)progress(++done,region.length);
  if(r.length<8192)continue;
  for(let c=0;c<1024;c++){const at=(d.getUint32(c*4)>>>8)*4096;if(!at||at+5>r.length)continue;
   const len=d.getUint32(at),type=r[at+4],body=r.slice(at+5,at+4+len);
   const nbt=readNBT(type===3?body:await inflate(body,type===1?'gzip':'deflate')),lv=nbt.Level||nbt,
    cx=lv.xPos,cz=lv.zPos,spill=(nbt.DataVersion||0)<2527;
   for(const s of lv.Sections||lv.sections||[]){
    if(s.Blocks){old++;continue}
    const pal=s.Palette||(s.block_states&&s.block_states.palette),data=s.BlockStates||(s.block_states&&s.block_states.data);if(!pal)continue;
    const map=pal.map(idOf);if(map.every(v=>!v))continue;
    const a=data?unpack(data,pal.length,spill):new Uint16Array(4096);
    for(let i=0;i<4096;i++)a[i]=map[a[i]]||0;
    sections.push({x:cx*16,y:s.Y*16,z:cz*16,a})}}}
 if(!sections.length)throw new Error(old?'Миры старше 1.13 пока не поддерживаются':'В мире нет блоков');

 // Плоский ландшафт: снизу вверх убираем слои из природных блоков, залитые почти по всей площади мира
 const chunks=new Set(sections.map(s=>s.x+','+s.z)).size,layers=new Map();
 for(const s of sections)for(let i=0;i<4096;i++){const v=s.a[i];if(!v)continue;const y=s.y+(i>>8);
  let l=layers.get(y);if(!l)layers.set(y,l={n:0,nat:0});l.n++;if(NATURAL.test(names[v].split('[')[0]))l.nat++}
 let ground=-Infinity;
 for(const y of[...layers.keys()].sort((a,b)=>a-b)){const l=layers.get(y);if(l.n>=chunks*256*.9&&l.nat>=l.n*.98)ground=y;else break}
 const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
 for(const s of sections)for(let i=0;i<4096;i++){if(!s.a[i])continue;const p=[s.x+(i&15),s.y+(i>>8),s.z+(i>>4&15)];
  if(p[1]<=ground){s.a[i]=0;continue}
  for(let k=0;k<3;k++){if(p[k]<min[k])min[k]=p[k];if(p[k]>max[k])max[k]=p[k]}}
 if(min[0]>max[0])throw new Error('Кроме ландшафта в мире ничего нет');
 const [W,H,L]=max.map((m,k)=>m-min[k]+1),total=W*H*L;
 if(total>1e8||W>32767||L>32767)throw new Error('Постройка слишком большая: '+W+' × '+H+' × '+L);
 const idx=new Uint16Array(total);
 for(const s of sections)for(let i=0;i<4096;i++)if(s.a[i])idx[s.x+(i&15)-min[0]+(s.z+(i>>4&15)-min[2])*W+(s.y+(i>>8)-min[1])*W*L]=s.a[i];
 return{W,H,L,names,idx,ground:ground>-Infinity}}
