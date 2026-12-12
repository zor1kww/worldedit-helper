// 3D-сцена: инициализация, загрузка модели, предпросмотр блоков
let scene,camera,renderer,controls,model=null,vox=null;
function init(){const cv=$('cv'),bx=cv.parentElement;scene=new THREE.Scene();scene.background=new THREE.Color(0);
 camera=new THREE.PerspectiveCamera(45,bx.clientWidth/bx.clientHeight,.1,1000);camera.position.set(3,3,5);
 renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});renderer.setSize(bx.clientWidth,bx.clientHeight);
 controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
 scene.add(new THREE.AmbientLight(0xffffff,.8));const d=new THREE.DirectionalLight(0xffffff,.6);d.position.set(5,10,7);scene.add(d);
 addEventListener('resize',()=>{camera.aspect=bx.clientWidth/bx.clientHeight;camera.updateProjectionMatrix();renderer.setSize(bx.clientWidth,bx.clientHeight)});
 (function loop(){requestAnimationFrame(loop);controls.update();renderer.render(scene,camera)})()}

function setup(obj){if(model)scene.remove(model);if(vox){scene.remove(vox);vox=null}
 const g=new THREE.Group();g.add(obj);const s=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
 g.scale.setScalar(3/Math.max(s.x,s.y,s.z,1e-6));g.updateMatrixWorld(true);
 g.position.sub(new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()));g.updateMatrixWorld(true);
 model=g;scene.add(g);camera.position.set(3,3,5);controls.target.set(0,0,0)}
function load(f){if(!f)return;toast('Загрузка файла...');const url=URL.createObjectURL(f),ext=f.name.split('.').pop().toLowerCase(),
 ok=o=>{URL.revokeObjectURL(url);setup(o);toast('Файл загружен')},er=()=>{URL.revokeObjectURL(url);toast('Ошибка чтения файла',1)};
 if(ext==='obj')new THREE.OBJLoader().load(url,ok,null,er);
 else if(ext==='glb'||ext==='gltf')new THREE.GLTFLoader().load(url,g=>ok(g.scene),null,er);
 else if(ext==='stl')new THREE.STLLoader().load(url,g=>{g.center();ok(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x888888})))},null,er);
 else er()}
function preview(list,mn,s){if(vox)scene.remove(vox);const P=[],K=[];
 for(const[x,y,z,p]of list){P.push(mn.x+(x+.5)/s,mn.y+(y+.5)/s,mn.z+(z+.5)/s);K.push(PALETTE[p][1]/255,PALETTE[p][2]/255,PALETTE[p][3]/255)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
 vox=new THREE.Points(g,new THREE.PointsMaterial({size:1.1/s,vertexColors:true}));scene.add(vox)}
