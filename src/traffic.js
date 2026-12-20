import * as T from 'three';
import {Builder,pack} from './mesh.js';
import {PI,rng,interp,length} from './campus.js';
import {motorway} from './ground.js';

// The carriageways stay outside the campus walking boundary. Continuous lane
// offsets and per-lane speeds keep passing cars independent of frame timing.
export function traffic(ctx){
 const R=rng(910213),path=motorway,run=length(path),routes=[],g=new Builder(ctx,'外环车流');
 const paint=[0xf8f8fa,0x565b62,0x888f9c,0xf6f6ef,0x365170,0x272e38,0xdededa,0xaa3832,0x1f2227,0xeeeee8];
 for(let side of [-1,1])for(let lane=0;lane<3;lane++){
  let n=lane===1?32:lane===0?24:15,gap=run/n,speed=side*([24.2,21.3,17.4][lane]+R()*.74);
  for(let j=0;j<n;j++){
   const scale=.87+.16*R();
   routes.push({start:gap*(j+.63*R()),lane:(lane*4+3)*-side,side,speed,color:new T.Color(paint[~~(R()*paint.length)]),
    scale:new T.Vector3(scale,lane===2&&R()>.56?scale*1.19:scale,scale*(lane===2?1.13:1))})
  }
 }
 g.box(0,0,.19,1.89,4.49,.69,0xffffff,'bodywork',.51);
 g.box(0,-.16,.85,1.77,2.39,.67,0x506478,'bodywork');
 g.box(0,-.16,1.5,1.78,2.4,.091,0xffffff,'bodywork');
 g.slab(0,0,.029,2.18,4.73,0x242526,'bodywork');
 for(let s of [-1,1]){
  for(let p of [-1.36,1.4])g.box(s*.839,p,.005,.27,.57,.41,0x16232d,'bodywork');
  g.box(s*.666,2.26,.52,.47,.06,.21,0xfff0c7,'glow');
  g.box(s*.713,-2.26,.53,.392,.06,.245,0xe43722,'glow')
 }
 const group=new T.Group();
 group.name='蓉昌高速 · 双向车流';group.userData.context=true;group.userData.runtime=true;
 const batches=[];
 for(let [name,batch] of Object.entries(g.batches)){
  let m=new T.InstancedMesh(pack(batch),ctx.materials[name],routes.length);
  m.userData.mat=name;m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.receiveShadow=false;m.castShadow=false;
  if(name==='bodywork')m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(routes.length*3),3).setUsage(T.DynamicDrawUsage);
  group.add(m);batches.push(m)
 }
 ctx.root.add(group);
 const focus=new T.Object3D(),aabb=new T.Sphere(new T.Vector3(),5),fr=new T.Frustum(),pv=new T.Matrix4();
 ctx.traffic=(cam,t,quality)=>{
  const ref=cam.position;
  fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  let n=0,range=quality===0?280:quality===1?509:755;
  for(let r of routes){
   const x=(r.start+r.speed*t)%run,s=x<0?x+run:x;
   const [a,b]=interp(path,s);
   if((ref.x-a)**2+(ref.z-b)**2>range*range)continue;
   // Four metres each side of a vertex give a continuous steering angle.
   const p=interp(path,Math.max(0,s-4)),q=interp(path,Math.min(run,s+4)),yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);
   aabb.center.set(a+r.lane*Math.cos(yaw),.852,b-r.lane*Math.sin(yaw));
   if(!fr.intersectsSphere(aabb))continue;
   focus.position.set(aabb.center.x,.037,aabb.center.z);focus.scale.copy(r.scale);focus.rotation.y=yaw+(r.side===1?0:PI);
   focus.updateMatrix();
   for(let mesh of batches){
    mesh.setMatrixAt(n,focus.matrix);
    if(mesh.instanceColor)mesh.setColorAt(n,r.color)
   }
   n++
  }
  group.visible=n>0;
  for(let mesh of batches){
   mesh.count=n;if(n){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  }
 }
}

