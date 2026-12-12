// Вокселизация. voxelizeData — чистая функция (без DOM и three.js):
// её исходный код отправляется в Web Worker, поэтому она зависит только от lab, pick, sample и PALETTE.
function voxelizeData(D,N,cat,fill,report){
 const{P,U,V,M,Bc,tex,mn,sz}=D,T=M.length/2,s=N/Math.max(sz[0],sz[1],sz[2]),
  X=Math.floor(sz[0]*s)+1,Y=Math.floor(sz[1]*s)+1,Z=Math.floor(sz[2]*s)+1,
  grid=new Int16Array(X*Y*Z).fill(-1),cache=new Map();
 for(let t=0;t<T;t++){
  if(t%2000===0)report(t/T*.8);
  const o=t*9,ax=P[o],ay=P[o+1],az=P[o+2],bx=P[o+3],by=P[o+4],bz=P[o+5],cx=P[o+6],cy=P[o+7],cz=P[o+8],
   n=Math.min(300,Math.ceil(Math.sqrt(Math.max((ax-bx)**2+(ay-by)**2+(az-bz)**2,(bx-cx)**2+(by-cy)**2+(bz-cz)**2,(cx-ax)**2+(cy-ay)**2+(cz-az)**2))*s*2)+1),
   mode=M[t*2],tx=mode===2?tex[M[t*2+1]]:null;
  for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
   const wb=u/n,wc=v/n,wa=1-wb-wc,
    x=Math.min(X-1,Math.floor((ax*wa+bx*wb+cx*wc-mn[0])*s+1e-6)),y=Math.min(Y-1,Math.floor((ay*wa+by*wb+cy*wc-mn[1])*s+1e-6)),
    z=Math.min(Z-1,Math.floor((az*wa+bz*wb+cz*wc-mn[2])*s+1e-6)),k=x+X*(y+Y*z);
   if(grid[k]>=0)continue;
   let r,g,b;
   if(mode===1){r=(V[o]*wa+V[o+3]*wb+V[o+6]*wc)*255;g=(V[o+1]*wa+V[o+4]*wb+V[o+7]*wc)*255;b=(V[o+2]*wa+V[o+5]*wb+V[o+8]*wc)*255}
   else if(mode===2){[r,g,b]=sample(tx,U[t*6]*wa+U[t*6+2]*wb+U[t*6+4]*wc,U[t*6+1]*wa+U[t*6+3]*wb+U[t*6+5]*wc)}
   else{r=Bc[t*3];g=Bc[t*3+1];b=Bc[t*3+2]}
   grid[k]=pick(r|0,g|0,b|0,cat,cache)}}
 report(.85);
 if(fill){ // всё, что недостижимо снаружи, считается внутренностью
  const out=new Uint8Array(X*Y*Z),st=[],push=(x,y,z)=>{const k=x+X*(y+Y*z);if(grid[k]<0&&!out[k]){out[k]=1;st.push(k)}};
  for(let a=0;a<X;a++)for(let b=0;b<Y;b++){push(a,b,0);push(a,b,Z-1)}
  for(let a=0;a<X;a++)for(let b=0;b<Z;b++){push(a,0,b);push(a,Y-1,b)}
  for(let a=0;a<Y;a++)for(let b=0;b<Z;b++){push(0,a,b);push(X-1,a,b)}
  while(st.length){const k=st.pop(),x=k%X,r=(k-x)/X,y=r%Y,z=(r-y)/Y;
   if(x>0)push(x-1,y,z);if(x<X-1)push(x+1,y,z);if(y>0)push(x,y-1,z);if(y<Y-1)push(x,y+1,z);if(z>0)push(x,y,z-1);if(z<Z-1)push(x,y,z+1)}
  for(let x=0;x<X;x++)for(let z=0;z<Z;z++){let last=-1;for(let y=0;y<Y;y++){const k=x+X*(y+Y*z);
   if(grid[k]>=0)last=grid[k];else if(!out[k]&&last>=0)grid[k]=last}}}
 report(.95);
 const L=[]; // порядок обхода: слои y, затем z, x змейкой — меньше /shift
 for(let y=0;y<Y;y++)for(let z=0;z<Z;z++){const rev=(y+z)&1;
  for(let i=0;i<X;i++){const x=rev?X-1-i:i,p=grid[x+X*(y+Y*z)];if(p>=0)L.push(x,y,z,p)}}
 report(1);return{list:new Int16Array(L),X,Y,Z,grid}}

// Основной поток: превращаем модель three.js в плоские массивы (мировые координаты)
function flattenModel(model){
 model.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(model),sz=box.getSize(new THREE.Vector3()),
  P=[],U=[],V=[],M=[],Bc=[],tex=[],ids=new Map(),A=new THREE.Vector3();
 model.traverse(m=>{
  if(!m.isMesh||!m.geometry.attributes.position)return;
  const g=m.geometry,pos=g.attributes.position,uv=g.attributes.uv,col=g.attributes.color,ix=g.index,
   mat=Array.isArray(m.material)?m.material[0]:m.material;let ti=-1;
  if(mat&&mat.map&&mat.map.image&&uv){const id=mat.map.uuid;
   if(!ids.has(id)){const d=texData(mat.map);ids.set(id,d?tex.push(d)-1:-1)}ti=ids.get(id)}
  const mode=col?1:ti>=0?2:0,bc=mat&&mat.color?mat.color:{r:.5,g:.5,b:.5};
  for(let t=0,T=(ix?ix.count:pos.count)/3;t<T;t++){
   for(let k=0;k<3;k++){const i=ix?ix.getX(t*3+k):t*3+k;
    A.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);P.push(A.x,A.y,A.z);
    col?V.push(col.getX(i),col.getY(i),col.getZ(i)):V.push(0,0,0);
    mode===2?U.push(uv.getX(i),uv.getY(i)):U.push(0,0)}
   M.push(mode,ti);Bc.push(bc.r*255,bc.g*255,bc.b*255)}});
 return{P:new Float32Array(P),U:new Float32Array(U),V:new Float32Array(V),M:new Int16Array(M),Bc:new Uint8Array(Bc),
  tex,mn:[box.min.x,box.min.y,box.min.z],sz:[sz.x,sz.y,sz.z]}}

// Запуск в Web Worker (код собирается в Blob — работает и с file://); если воркер недоступен — в основном потоке
function runVoxelize(model,N,cat,fill,onProgress){
 const D=flattenModel(model),
  done=r=>{const L=r.list,list=[];for(let i=0;i<L.length;i+=4)list.push([L[i],L[i+1],L[i+2],L[i+3]]);
   return{list,X:r.X,Y:r.Y,Z:r.Z,grid:r.grid,mn:new THREE.Vector3(...D.mn),s:N/Math.max(...D.sz)}},
  direct=()=>done(voxelizeData(D,N,cat,fill,onProgress));
 let w;
 try{const src=`const PALETTE=${JSON.stringify(PALETTE)};${lab}\n${pick}\n${sample}\n${voxelizeData}\n`+
   `const PL=PALETTE.map(p=>lab(p[1],p[2],p[3]));\n`+
   `onmessage=e=>{const a=e.data,r=voxelizeData(a.D,a.N,a.cat,a.fill,p=>postMessage({p}));postMessage({r},[r.list.buffer,r.grid.buffer])};`;
  w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){return Promise.resolve(direct())}
 return new Promise(res=>{
  w.onmessage=e=>{if(e.data.p!==undefined)onProgress(e.data.p);else{w.terminate();res(done(e.data.r))}};
  w.onerror=()=>{w.terminate();res(direct())};
  w.postMessage({D,N,cat,fill})})}
