import * as T from 'three';
import {Builder,pack,tint} from './mesh.js';
import {rng,TAU,PI,inside,lake,islets,bridges,onLine,clamp} from './campus.js';

// A small shoal is rendered through the interface of the lake. Body geometry
// lives below the water plane and is projected using the apparent depth in water.
function carp(){
 const g=new Builder();
 const profiles=[[.318,.017,.014],[.282,.048,.053],[.232,.065,.062],[.144,.083,.082],[.04,.079,.099],[-.055,.066,.085],[-.124,.052,.063],[-.184,.034,.043],[-.234,.022,.037]];
 const point=(j,k)=>{
  const a=k*TAU/10,[z,w,h]=profiles[j];
  return [Math.sin(a)*w,Math.cos(a)*h,z]
 };
 for(let j=0;j<profiles.length-1;j++)for(let k=0;k<10;k++){
  const quad=[point(j,k),point(j,k+1),point(j+1,k+1),point(j+1,k)];
  const c=j===2&&k>2&&k<8?0xffece2:0xffffff;
  g.face(quad,c,undefined,'solid',quad.map(v=>tint(c,.66+v[1]*3.44)))
 }
 for(let s of [-1,1]){
  g.ell(s*.058,.257,.019,.01,.013,.012,0x181515,6,4);
  g.tri([.065*s,0,.149],[.148*s,-.018,.04],[.079*s,.009,.049],0xd9a47c);
  g.tri([s*.026,.015,-.197],[s*.039,.096,-.365],[0,0,-.303],0xffd3b0);
  g.tri([s*.021,0,-.201],[0,-.06,-.344],[0,0,-.303],0xe4c9ae)
 }
 g.tri([0,.078,.109],[0,.118,-.062],[0,.052,-.158],0xe4c3a5);
 g.tri([0,.026,-.206],[0,.073,-.327],[0,-.052,-.332],0xf4b780);
 return pack(g.batches.solid)
}

export function pond(scene,ctx){
 const fish=[],r=rng(9337),V=new T.Object3D();
 for(const [x,z,s,n] of [[-250,296,4.6,5],[-241,313,3.3,4],[-217,299,3.8,6],[-238,329,4.5,4],[-260,315,6.6,4],[-274,299,4.4,4],[-200,299,3.9,6],[-212,341,2.8,4],[99,245,3.1,5],[126,241,3.9,5],[67,272,4,3],[-71,317,4.3,5],[14,305,3.8,4],[-184,326,3.2,4]]){
  for(let k=0;k<n;k++){
   const a=r()*TAU;
   fish.push({x:x+Math.cos(a)*s*.27,z:z+Math.sin(a)*s*.21,a,rx:s*(.56+.54*r()),rz:s*(.66+.36*r()),size:.41+r()*.78,v:(.21+r()*.37)/s*(r()>.35?1:-1),d:.103+.22*r()})
  }
 }
 const common={uT:ctx.clock,uNight:ctx.night};
 const mat=new T.ShaderMaterial({
  uniforms:common,side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,
  vertexShader:'varying vec3 vc,ws,loc;uniform float uT;void main(){vec3 p=position;'+
  'float beat=uT*5.39+instanceMatrix[3].x*.22;float tail=pow(max(0.,.37-p.z),1.76);'+
  'p.x+=.238*sin(beat+p.z*8.)*tail;p.y+=.015*sin(beat*.37+p.x*9.);loc=position;'+
  'ws=(instanceMatrix*vec4(p,1.)).xyz;vc=color;if(cameraPosition.y<.1){gl_Position=vec4(2.,2.,2.,1.);return;}'+
  'vec3 q=ws;q.y=.081+(q.y-.081)*.73;q.xz+=vec2(.012*cos(uT+ws.z*8.),.014*sin(uT*.8+ws.x*6.));'+
  'q=cameraPosition+(q-cameraPosition)*((cameraPosition.y-.089)/max(.05,cameraPosition.y-q.y));'+
  'gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
  fragmentShader:'varying vec3 vc,ws,loc;uniform float uNight;void main(){vec3 d=cameraPosition-ws;'+
  'float nd=clamp(normalize(d).y,0.,1.);float a=smoothstep(.047,.49,nd)*(1.-smoothstep(14.,42.,length(d)));'+
  'float m=sin(loc.z*32.+2.4*sin(loc.x*19.))+sin(loc.x*27.+loc.z*7.);'+
  'vec3 pigment=mix(vec3(.97,.167,.04),vec3(.91,.843,.63),smoothstep(-.22,.018,m));'+
  'vec3 c=mix(pigment*vc,vec3(.013,.13,.12),clamp(.13-ws.y,.1,.59));'+
  'gl_FragColor=vec4(c*(1.-.88*uNight),a*.87);'+
  '\n#include <colorspace_fragment>\n}'
 });
 const body=new T.InstancedMesh(carp(),mat,fish.length);
 body.name='九洲湖 · 锦鲤';body.frustumCulled=false;body.renderOrder=22;body.visible=false;
 scene.add(body);
 const path=new T.RingGeometry(.89,1,42);
 const ring=new T.InstancedMesh(path,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xb2e9d7,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending}),fish.length);
 ring.name='涟漪';ring.frustumCulled=false;ring.renderOrder=23;ring.visible=false;scene.add(ring);
 const bounds=new Map();
 function water(x,z){
  let k=Math.round(x*2)*4096+Math.round(z*2);
  if(!bounds.has(k))bounds.set(k,inside(x,z,lake)&&!islets.some(([u,v,b,d])=>((u-x)/(b+.4))**2+((v-z)/(d+.4))**2<1)&&!bridges.some(([p,w])=>onLine(x,z,p,w/2+.44)));
  return bounds.get(k)
 }
 return (camera,t,quality)=>{
  const p=camera.position;
  body.visible=ring.visible=false;
  if(p.y<.09||p.y>31||p.z<173||p.z>402||p.x<-325||p.x>192||ctx.night.value>.8)return;
  body.count=ring.count=0;
  for(let f of fish){
   if((p.x-f.x)**2+(p.z-f.z)**2>(quality===0?361:1920))continue;
   let a=f.a+f.v*t,x=f.x+Math.cos(a)*f.rx,z=f.z+Math.sin(a)*f.rz;
   if(!water(x,z))continue;
   let depth=f.d+.054*Math.cos(t*.947+f.a*8);
   let y=.059-depth;
   V.position.set(x,y,z);V.scale.setScalar(f.size);
   V.rotation.set(.032*Math.sin(t+f.a),Math.atan2(-f.v*Math.sin(a)*f.rx,f.v*Math.cos(a)*f.rz),.099*Math.cos(f.a+t),'YXZ');
   V.updateMatrix();body.setMatrixAt(body.count++,V.matrix);
   const u=(t*.214+f.a)%1;
   if(u<.22&&depth<.18){
    const size=.105+u*2.83;
    V.scale.setScalar(size);V.rotation.set(-PI*.5,0,0);
    V.position.set(x,.092,z);V.updateMatrix();
    ring.setMatrixAt(ring.count,V.matrix);
    ring.setColorAt(ring.count++,new T.Color().setScalar((1-u/.22)**1.7))
   }
  }
  if(body.count){body.instanceMatrix.needsUpdate=true;body.visible=true}
  if(ring.count){ring.instanceMatrix.needsUpdate=true;ring.instanceColor.needsUpdate=true;ring.visible=true}
 }
}
