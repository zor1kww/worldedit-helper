// Генерация команд WorldEdit
// прозрачные и неполные блоки: не закрывают соседей и не поглощают скрытые
const SEE_THROUGH=/stairs:|slab|glass|pane|xpanes|leaves|needles|water|lava|fence|walls:|door|gate|torch|ladder|cactus|flower|chest|lantern|sugarcane|beds:/;
function buildCommands(r,mode,off,absorb){
 const{list,X,Y,Z,grid}=r,lines=[];
 if(mode==='short'){let cx=0,cy=0,cz=0;
  for(let i=0;i<list.length;i+=6){const x=list[i],y=list[i+1],z=list[i+2];
   if(x!==cx){lines.push('/shift x '+(x-cx));cx=x}
   if(y!==cy){lines.push('/shift y '+(y-cy));cy=y}
   if(z!==cz){lines.push('/shift z '+(z-cz));cz=z}
   lines.push('/s '+blockId(list,i));if(list[i+5])lines.push('/param2 '+list[i+5])}}
 else{const[ox,oy,oz]=off; // кубоиды: соседние блоки с одним id и поворотом заливаются одной командой
  const key=new Int16Array(X*Y*Z).fill(-1),kinds=[],seen=new Map();
  for(let i=0;i<list.length;i+=6){const id=blockId(list,i),p2=list[i+5],s=id+' '+p2;let k=seen.get(s);
   if(k===undefined){k=kinds.push([id,p2])-1;seen.set(s,k)}key[list[i]+X*(list[i+1]+Y*list[i+2])]=k}
  // absorb: блок, у которого все 6 соседей непрозрачные, не виден — кубоид может залить его своим материалом
  let hid=null;
  if(absorb){const solid=kinds.map(([id])=>!SEE_THROUGH.test(id)),s=q=>key[q]>=0&&solid[key[q]],D=[1,X,X*Y];hid=new Uint8Array(X*Y*Z);
   for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const p=x+X*(y+Y*z);if(key[p]>=0&&D.every(d=>s(p-d)&&s(p+d)))hid[p]=1}}
  const can=kinds.map(([id])=>!!hid&&!SEE_THROUGH.test(id));
  const fits=(q,k)=>key[q]===k||(can[k]&&key[q]>=0&&hid[q]===1);
  const row=(x,e,y,z,k)=>{for(let a=x;a<=e;a++)if(!fits(a+X*(y+Y*z),k))return false;return true};
  const layer=(x,e,y,z,f,k)=>{for(let c=z;c<=f;c++)if(!row(x,e,y,c,k))return false;return true};
  for(let y=0;y<Y;y++)for(let z=0;z<Z;z++)for(let x=0;x<X;x++){const k=key[x+X*(y+Y*z)];if(k<0)continue;
   let e=x,f=z,g=y;while(e+1<X&&fits(e+1+X*(y+Y*z),k))e++;
   while(f+1<Z&&row(x,e,y,f+1,k))f++;
   while(g+1<Y&&layer(x,e,g+1,z,f,k))g++;
   for(let b=y;b<=g;b++)for(let c=z;c<=f;c++)key.fill(-1,x+X*(b+Y*c),e+1+X*(b+Y*c));
   const[id,p2]=kinds[k];
   lines.push('/fp set1 '+(x+ox)+' '+(y+oy)+' '+(z+oz),'/fp set2 '+(e+ox)+' '+(g+oy)+' '+(f+oz),'/s '+id);
   if(p2)lines.push('/param2 '+p2)}}
 return lines}
function chunkLines(lines,mode,cs){ // части не разрывают группу команд одного кубоида или блока
 const size=Math.max(4,cs<0?Math.ceil(lines.length/-cs):cs),out=[];
 const ok=e=>e>=lines.length||(mode==='short'?!lines[e].startsWith('/param2'):lines[e].startsWith('/fp set1'));
 for(let i=0;i<lines.length;){let e=Math.min(lines.length,i+size);
  while(!ok(e))cs<0?e++:e--;
  out.push(lines.slice(i,e).join('\n'));i=e}
 return out}
