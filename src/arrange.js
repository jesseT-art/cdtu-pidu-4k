
import * as T from 'three';
import {northGate,library,teaching,practice} from './buildings.js';
import {memorial} from './garden.js';
import {dorms,living} from './living.js';
import {athletics,westSports} from './sports.js';
import {ground,buildBridges} from './ground.js';
import {flowerbeds,city,furnishings} from './detail.js';
import {vegetation} from './trees.js';
import {traffic} from './traffic.js';
import {installProbes} from './probes.js';
import {bakedLight} from './radiance.js';
// The source geometry is retained for the GLB build, the render lists are camera dependent.
export function arrange(ctx){
 ground(ctx);buildBridges(ctx);northGate(ctx);library(ctx);
 teaching(ctx);practice(ctx);memorial(ctx);
 dorms(ctx);living(ctx);athletics(ctx);westSports(ctx);
 flowerbeds(ctx);furnishings(ctx);city(ctx);
 vegetation(ctx);traffic(ctx);ctx.finishShade();ctx.glow();bakedLight(ctx);
 ctx.surface(196,330,99,184,.5498,.164);ctx.surface(-485.81,632.63,74,110,0,.16);
 for(let rect of [[-159.48,587.13,152.4,31.1],[-197.31,618,76.73,31.22],[-470.7,540.43,56.3,62.8],[-533.16,526,36.66,33.46],[-542.36,559.92,18.17,33.31]])ctx.surface(...rect,0,.159);
 const items=[],decoration=[],frustum=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
 const distance={'田径场座椅':420,'自行车停放点':88,'停放车辆':218,'荷叶':145,'湖畔荷花':82,'花境 · 四季花':230,'水草':95,'湖石':144,'灌木篱':205,'木椅':95,'分类回收':92,'校园路灯':221};
 ctx.root.traverse(obj=>{
  if(obj.isMesh&&['windows','balcony','quarters','glass','reading','windowPane'].includes(obj.userData.mat)){
   const g=obj.geometry,pos=g.attributes.position,idx=g.index?.array;
   installProbes(g);
   if(idx&&!g.hasAttribute('panel')){
    const seed=new Uint8Array(pos.count);
    for(let k=0;k<idx.length;){
     const i=idx[k],four=k+5<idx.length&&idx[k+3]===i&&idx[k+5]===i+3;
     const v=Math.abs(Math.round((pos.getY(i)*17+pos.getX(i)*2.933+pos.getZ(i)*5.147)*73))%255;
     seed.fill(v,i,i+(four?4:3));
     k+=four?6:3
    }
    g.setAttribute('panel',new T.BufferAttribute(seed,1,true))
   }
  }
  if(obj.isMesh&&obj.parent?.userData.near){
   const s=obj.geometry.boundingSphere;
   decoration.push([obj,s.center,obj.parent.userData.near+s.radius]);obj.castShadow=false
  }else if(obj.isInstancedMesh&&obj.parent?.userData.staticProp){
   const lim=distance[obj.parent.name]||255;
   items.push({obj,n:obj.count,lim,mat:obj.instanceMatrix.array.slice(),col:obj.instanceColor.array.slice()})
  }else if(obj.isMesh&&!obj.isInstancedMesh&&obj.userData.mat?.startsWith('字牌')){
   let s=obj.geometry.boundingSphere;
   decoration.push([obj,s.center,Math.max(70,s.radius*(obj.parent?.name.includes('十一层')?180:81))])
  }
 });
 const qFactor=q=>[.69,1,2.07][q];
 const old=new T.Vector3(99999,0,0),f=new T.Vector3(),prev=new T.Vector3();
 let last=-2;
 ctx.cullProps=(cam,quality,shadow=false)=>{
  cam.getWorldDirection(f);let p=cam.position;
  if(last===quality&&!shadow&&old.distanceToSquared(p)<2.89&&prev.dot(f)>.999)return;
  last=shadow?-2:quality;prev.copy(f);old.copy(p);
  pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  for(let [o,c,l] of decoration)o.visible=shadow?!o.parent?.userData.near:p.distanceToSquared(c)<l*l*(qFactor(quality));
  for(let {obj,n,lim,mat,col} of items){
   if(shadow){
    obj.visible=true;obj.count=n;obj.instanceMatrix.array.set(mat);obj.instanceColor.array.set(col);
   }else{
    let m=obj.instanceMatrix.array,c=obj.instanceColor.array,i=0,j=0,max=lim*[.67,1,1.52][quality];max*=max;
    for(let k=0;k<n;k++){
     let a=k*16;sphere.center.set(mat[a+12],mat[a+13],mat[a+14]);sphere.radius=12;
     if(sphere.center.distanceToSquared(p)>max||!frustum.intersectsSphere(sphere))continue;
     for(let q=0;q<16;q++)m[i++]=mat[a+q];
     c[j++]=col[k*3];c[j++]=col[k*3+1];c[j++]=col[k*3+2]
    }
    obj.count=j/3;obj.visible=j>0
   }
   obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true
  }
 };
 ctx.propSource=items;
 return ctx
}
export function drawWorld(renderer,cam,scene,ctx,env,t,q,reflect=true){
 cam.updateMatrixWorld();
 scene.fog.density=(env.zone===2?.00218:env.zone===3?.00292:.00161)/(1+cam.position.y*.00481);
 if(renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate){
  ctx.cull(cam,q,true);ctx.cullProps(cam,q,true);
  renderer.render(scene,cam)
 }
 env.updateShadows(cam,q,t);
 ctx.cull(cam,q);ctx.cullProps(cam,q);ctx.traffic(cam,t,q);ctx.glow();
 if(reflect)env.reflect(cam,t,q);
 env.updatePond(cam,t,q);
 renderer.render(scene,cam)
}

