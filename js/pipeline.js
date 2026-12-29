// 3D-модель -> блоки -> команды. Вызывается из main.js
async function runPipeline(model,o,onProgress){
 const r=await runVoxelize(model,o.N,o.cat,o.fill,onProgress),{X,Y,Z}=r;
 // в модели (как в Minecraft) «вперёд» это +Z в правой системе координат, в игре оси левые: переворачиваем Z
 const grid=new Int16Array(X*Y*Z).fill(-1);
 for(const[x,y,z,p]of r.list)grid[x+X*(y+Y*(Z-1-z))]=p;
 const cells=[];
 for(let y=0;y<Y;y++)for(let z=0;z<Z;z++)for(let i=0;i<X;i++){const x=(y+z)&1?X-1-i:i,p=grid[x+X*(y+Y*z)];
  if(p>=0)cells.push([x,y,z,p,0,0])}
 if(o.mode==='short'&&o.shapes)applyShapes({list:cells,X,Y,Z,grid});
 const list=new Int16Array(cells.length*6);
 cells.forEach((v,i)=>list.set(v,i*6));
 const s={list,grid,X,Y,Z};let chunks=[],lines=0;
 if(cells.length){
  if(o.mode==='short'){const q=lazyShortChunks(s,o.cs);chunks=q.parts;lines=q.total}
  else{const all=buildCommands(s,o.mode,o.off);chunks=chunkLines(all,o.mode,o.cs);lines=all.length}}
 const view=list.slice(); // предпросмотр показываем как исходную модель
 for(let i=2;i<view.length;i+=6)view[i]=Z-1-view[i];
 return{n:cells.length,list:view,mn:r.mn,s:r.s,chunks,lines}}
