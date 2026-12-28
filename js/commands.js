// Генерация команд WorldEdit
function buildCommands(r,mode,off){
 const{list,X,Y,Z,grid}=r,lines=[];
 if(mode==='short'){lines.push('/1');let cx=0,cy=0,cz=0;
  for(let i=0;i<list.length;i+=6){const x=list[i],y=list[i+1],z=list[i+2];
   if(x!==cx){lines.push('/shift x '+(x-cx));cx=x}
   if(y!==cy){lines.push('/shift y '+(y-cy));cy=y}
   if(z!==cz){lines.push('/shift z '+(z-cz));cz=z}
   lines.push('/s '+blockId(list,i));if(list[i+5])lines.push('/param2 '+list[i+5])}}
 else{const[ox,oy,oz]=off; // отрезки одного блока вдоль X
  for(let y=0;y<Y;y++)for(let z=0;z<Z;z++){let x=0;const b=X*(y+Y*z);
   while(x<X){const p=grid[x+b];if(p<0){x++;continue}let e=x;while(e+1<X&&grid[e+1+b]===p)e++;
    lines.push('/pos1 '+(x+ox)+','+(y+oy)+','+(z+oz),'/pos2 '+(e+ox)+','+(y+oy)+','+(z+oz),'/set '+PALETTE[p][0]);x=e+1}}}
 return lines}
function chunkLines(lines,mode,cs){ // стандартные команды идут тройками, /param2 не отрываем от /s
 const unit=mode==='short'?1:3,size=Math.max(unit,cs<0?Math.ceil(lines.length/-cs/unit)*unit:Math.floor(cs/unit)*unit),out=[]; // cs<0: число равных частей
 for(let i=0;i<lines.length;){let e=Math.min(lines.length,i+size);while(e<lines.length&&lines[e].startsWith('/param2'))e++;
  out.push(lines.slice(i,e).join('\n'));i=e}
 return out}
