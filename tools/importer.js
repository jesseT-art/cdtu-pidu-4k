import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});
document.body.append(renderer.domElement);
const scene=new T.Scene();
scene.background=new T.Color(0xeef2ee);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
let sun=new T.DirectionalLight(0xfff2da,2.47),f=new T.HemisphereLight(0xf5faff,0xd5ccbc,1.95);
sun.position.set(-417,950,-355);sun.target.position.set(-71,0,303);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-684,right:684,top:628,bottom:-628,near:102,far:2098});
sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.000061;sun.shadow.normalBias=.26;
scene.add(sun,f,sun.target);
const gltf=new GLTFLoader();
let object=null;
window.load=async(name)=>{
 if(object)scene.remove(object);
 let r=await gltf.loadAsync('models/'+name+'.glb');object=r.scene;scene.add(object);
 let ms=0,tris=0,txt=new Set(),total=0;object.traverse(o=>{
  if(o.isMesh){
   ms++;o.castShadow=o.receiveShadow=true;
   tris+=o.geometry.index.count/3;
   if(o.material.map){let im=o.material.map.image;if(!im?.width)throw Error('Empty texture');txt.add(im)}
   if(o.material.normalMap)txt.add(o.material.normalMap.image);
   if(o.material.aoMap){let a=o.material.aoMap;if(!a.image?.width||!o.geometry.hasAttribute(a.channel?'uv'+a.channel:'uv'))throw new Error('AO texcoord or image missing');txt.add(a.image)}
  }
  total++
 });
 let box=new T.Box3().setFromObject(object),result={ms,total,tris,maps:txt.size,min:box.min.toArray(),max:box.max.toArray()};
 return result
}
window.render=(mode,width,height)=>{
 let rt=width/height,cam;
 if(mode==='front'||mode==='tower'){
  cam=new T.PerspectiveCamera(mode==='front'?49:55,rt,.2,1800);cam.position.set(0,3.1,mode==='front'?-16:134);cam.lookAt(0,mode==='front'?3:20,mode==='front'?40:222);
  scene.background=new T.Color(0xbcd8ea)
 }else{
  let w=mode==='plan'?1045:mode==='isometric'?1350:1096,h=w/rt,mid=[-71,0,323];
  cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,3312);
  let eye=mode==='plan'?[0,1400,540]:mode==='isometric'?[-505,1320,-972]:[0,1320,-1005];
  cam.position.set(...eye).add(new T.Vector3(...mid));cam.lookAt(...mid);
  scene.background=null
 }
 renderer.setSize(width,height);renderer.render(scene,cam);
 return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,gl:renderer.getContext().getError()}
}
