// 3D-сцена. Рендер только при изменениях (камера, модель, блоки) — без постоянной нагрузки на видеокарту.
let scene,camera,renderer,controls,model=null,vox=null,msize=null;
const draw=()=>renderer.render(scene,camera);
function resetCam(){camera.position.set(3,3,5);controls.target.set(0,0,0);controls.update()}
function init(){const cv=$('cv'),bx=cv.parentElement;scene=new THREE.Scene();scene.background=new THREE.Color(0);
 camera=new THREE.PerspectiveCamera(45,bx.clientWidth/bx.clientHeight,.1,1000);
 renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(bx.clientWidth,bx.clientHeight);
 controls=new THREE.OrbitControls(camera,cv);controls.addEventListener('change',draw);resetCam();
 scene.add(new THREE.AmbientLight(0xffffff,.8));const d=new THREE.DirectionalLight(0xffffff,.6);d.position.set(5,10,7);scene.add(d);
 cv.ondblclick=resetCam;
 addEventListener('resize',()=>{camera.aspect=bx.clientWidth/bx.clientHeight;camera.updateProjectionMatrix();renderer.setSize(bx.clientWidth,bx.clientHeight);draw()});draw()}
function setup(obj){if(model)scene.remove(model);if(vox){scene.remove(vox);vox.geometry.dispose();vox=null}
 const g=new THREE.Group();g.add(obj);const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
 g.scale.setScalar(3/Math.max(s.x,s.y,s.z,1e-6));g.updateMatrixWorld(true);
 g.position.sub(new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()));g.updateMatrixWorld(true);
 schem=null;whole=null;estimateParts();renderReplacements();lockModelSettings(false);$('est').textContent='';model=g;scene.add(g);msize=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
 $('go').disabled=false;$('res').style.display='none';showBlocks(false);showDims();resetCam()}
function load(f){if(!f)return;toast('Загрузка файла...');const url=URL.createObjectURL(f),ext=f.name.split('.').pop().toLowerCase(),
 ok=o=>{URL.revokeObjectURL(url);setup(o);toast('Файл загружен')},er=()=>{URL.revokeObjectURL(url);toast('Ошибка чтения файла',1)};
 if(ext==='schem'||ext==='schematic'||ext==='zip'){URL.revokeObjectURL(url);return loadSchematic(f)}
 if(ext==='obj')new THREE.OBJLoader().load(url,ok,null,er);
 else if(ext==='glb'||ext==='gltf')new THREE.GLTFLoader().load(url,g=>ok(g.scene),null,er);
 else if(ext==='stl')new THREE.STLLoader().load(url,g=>{g.center();ok(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x888888})))},null,er);
 else er()}
function preview(list,mn,s){if(vox){scene.remove(vox);vox.geometry.dispose()}
 const n=list.length/6,P=new Float32Array(n*3),K=new Float32Array(n*3);
 for(let i=0,j=0;i<list.length;i+=6,j+=3){P[j]=mn.x+(list[i]+.5)/s;P[j+1]=mn.y+(list[i+1]+.5)/s;P[j+2]=mn.z+(list[i+2]+.5)/s;
  const c=PALETTE[list[i+3]];K[j]=c[1]/255;K[j+1]=c[2]/255;K[j+2]=c[3]/255}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));
 vox=new THREE.Points(g,new THREE.PointsMaterial({size:1.1/s,vertexColors:true}));scene.add(vox);showBlocks(true)}
function showBlocks(b){if(model)model.visible=!b;if(vox)vox.visible=b;
 $('tv').disabled=!vox;$('tv').textContent=b?'Показать: модель':'Показать: блоки';draw()}
