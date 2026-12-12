// Генерация команд WorldEdit
function buildCommands(r,mode,off){
 const{list,X,Y,Z,grid}=r,lines=[];
 if(mode==='short'){lines.push('/1');let c=[0,0,0];
  for(const v of list){for(let a=0;a<3;a++){const d=v[a]-c[a];if(d){lines.push('/shift '+'xyz'[a]+' '+d);c[a]=v[a]}}lines.push('/s '+blockId(v));if(v[5])lines.push('/param2 '+v[5])}}
 else{const[ox,oy,oz]=off; // отрезки одного блока вдоль X
  for(let y=0;y<Y;y++)for(let z=0;z<Z;z++){let x=0;while(x<X){const p=grid[x+X*(y+Y*z)];if(p<0){x++;continue}
   let e=x;while(e+1<X&&grid[e+1+X*(y+Y*z)]===p)e++;
   lines.push('//pos1 '+(x+ox)+','+(y+oy)+','+(z+oz),'//pos2 '+(e+ox)+','+(y+oy)+','+(z+oz),'//set '+PALETTE[p][0]);x=e+1}}}
 return lines}
function chunkLines(lines,mode,cs){ // стандартные команды идут тройками — не разрываем их
 const unit=mode==='short'?1:3,size=Math.max(unit,Math.floor(cs/unit)*unit),out=[];
 for(let i=0;i<lines.length;){let e=Math.min(lines.length,i+size);while(e<lines.length&&lines[e].startsWith('/param2'))e++; // /param2 не отрываем от /s
  out.push(lines.slice(i,e).join('\n'));i=e}
 return out}
