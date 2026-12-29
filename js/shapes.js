// Ступени и плиты (только для быстрых команд: //set не умеет задавать param2).
// Логика: рассматриваем только верхние блоки с опорой снизу.
//  - нет соседей на своём уровне (кончик «столба») -> плита;
//  - ровно одна сторона, где сосед на своём уровне стоит и над ним тоже есть блок (подъём) -> ступень,
//    высокой частью к этой стороне; остальное остаётся полным блоком.
// param2 ступени (направление подъёма): +z=0, +x=1, -z=2, -x=3 (как в японском конвертере).
const SHAPE_DIRS=[[0,1,0],[1,0,1],[0,-1,2],[-1,0,3]]; // dx, dz, param2
function applyShapes(r){
 const{list,X,Y,Z,grid}=r,has=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<X&&y<Y&&z<Z&&grid[x+X*(y+Y*z)]>=0;
 for(const v of list){const[x,y,z]=v;v[4]=0;v[5]=0;
  if(has(x,y+1,z)||!has(x,y-1,z))continue;
  let sides=0,ups=0,p2=0;
  for(const[dx,dz,p]of SHAPE_DIRS)if(has(x+dx,y,z+dz)){sides++;if(has(x+dx,y+1,z+dz)){ups++;p2=p}}
  if(!sides)v[4]=2;else if(ups===1){v[4]=1;v[5]=p2}}}
// id блока с учётом формы: 0 — полный, 1 — ступень, 2 — плита
function blockId(v,i=0){const id=PALETTE[v[i+3]][0],k=v[i+4]||0;
 return k===1?'stairs:stair_'+id.replace(':','_'):k===2?'stairs:slab_'+id.replace(':','_'):id}
