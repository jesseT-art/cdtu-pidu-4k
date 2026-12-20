import * as T from 'three';
import {rng,PI,TAU,rot,lerp,clamp} from './campus.js';
import {Builder,pack,tint,between} from './mesh.js';
import {photo} from './resources.js';
const palette={
 canopy:[0x12351f,0x2e6129,0x609340,0x9ab94f],
 ash:[0x10392a,0x275b3b,0x508348,0x8cab59],
 gold:[0x5d4222,0x926a24,0xcfa337,0xffde60],
 pine:[0x112f29,0x214f40,0x417457,0x87a762],
 flower:[0x572539,0x98564f,0xe29399,0xffc9b7],
 willow:[0x194129,0x3c6c39,0x649247,0xacc34d],
 scrub:[0x1d3a1b,0x426625,0x66933c,0x86b349],
 purple:[0x341626,0x592333,0xa22d49,0xcf4c66],
 cypress:[0x16342c,0x254c3e,0x447f58,0x77a960],
 grove:[0x213e30,0x305e34,0x619142,0xa5b853]
};
export const speciesKeys=Object.keys(palette);
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),origin=V();
const sphere=(a,h,r)=>V(Math.sin(a)*r,h,Math.cos(a)*r);
const mix=(p,q,t)=>p.clone().lerp(q,t);
function patch(g,O,dir,side,width,span,clr,index,normal,m='leaf',brightness=1){
 const C=dir.clone().normalize().multiplyScalar(span/2),B=side.clone().normalize().multiplyScalar(width/2);
 const points=[O.clone().sub(B).sub(C),O.clone().add(B).sub(C),O.clone().add(B).add(C),O.clone().sub(B).add(C)];
 const s=index%4*.25+.0019,t=.5-Math.floor(index/4)*.5+.0038,w=.2462,h=.4924;
 const normals=points.map(v=>v.clone().sub(O).normalize().multiplyScalar(.29).add(normal).normalize().toArray());
 const lo=tint(clr,.70*brightness),hi=tint(clr,1.20*brightness);
 g.face(points.map(v=>v.toArray()),clr,[s,t,s+w,t,s+w,t+h,s,t+h],m,[lo,lo,hi,hi],normals)
}
function trunk(b,A,B,ra,rb,steps,col,offset=0){
 const axis=B.clone().sub(A),len=axis.length();if(len<.01)return;
 axis.normalize();
 const right=axis.clone().cross(Math.abs(axis.y)<.92?up:V(0,0,1)).normalize();
 const normal=axis.clone().cross(right).normalize();
 const along=t=>right.clone().multiplyScalar(Math.cos(t)).addScaledVector(normal,Math.sin(t));
 const span=Math.min(1.4,TAU*ra/1.9),lo=offset*.27,hi=lo+len/2;
 for(let i=0;i<steps;i++){
  const a=along(i*TAU/steps),c=along((i+1)*TAU/steps);
  const forward=(p,k,r)=>p.clone().addScaledVector(k,r).toArray();
  const s=i/steps*span,t=(i+1)/steps*span;
  const color=tint(col,1+.13*Math.cos(i*2.61));
  b.face([forward(A,a,ra),forward(A,c,ra),forward(B,c,rb),forward(B,a,rb)],color,[s,lo,t,lo,t,hi,s,hi],'bark',null,[a.toArray(),c.toArray(),c.toArray(),a.toArray()])
 }
}
export function plantModel(species,level,seed){
 const b=new Builder(),p=palette[species],r=rng(seed),aux=rng(seed*2647),hi=level>=2;
 const conifer=species==='cypress'||species==='pine',narrow=species==='cypress',slow=species==='willow';
 const bush=species==='scrub'||species==='purple',flower=species==='flower';
 const k=species==='ash'?.87:species==='gold'?.82:flower?.93:1;
 const bark=conifer?0x70513d:slow?0x716249:0x6c5747;
 const cap=V(0,6.73,0),base=V(0,-.09,0),start=V(.048,1.01,-.028),fork=V(.12,2.96,.093),tip=V(-.21,5.51,.062);
 function tone(v){
  const a=clamp(v,0,.999)*3,f=Math.floor(a);return between(p[f],p[f+1],a-f)
 }
 function tuft(O,width,h,index,n,center=cap,strength=1){
  const bent=O.clone().sub(center);
  if(bent.length()<.1)bent.y=1;
  const N=bent.normalize();N.y=N.y*.71+.56;N.normalize();
  const brightness=clamp(.12+.67*(O.y-(bush?0:2.9))/(bush?7:7)+aux()*.22,0,1);
  for(let j=0;j<n;j++){
   const angle=j*2.3999+aux()*1.7,dy=aux()*1.66-.62,rad=Math.sqrt(Math.max(0,1-dy*dy)),vector=sphere(angle,dy,rad);
   const C=O.clone().addScaledVector(vector,width*(hi?.27:.13));
   const right=sphere(angle+PI/2,aux()*.34-.17,1);
   let D=vector.clone().addScaledVector(up,.64+aux()*.47).normalize();
   if(j%4===1)D=up.clone().multiplyScalar(.28+aux()*.18).addScaledVector(sphere(angle,0,1),1).normalize();
   const paint=tone(brightness+(aux()-.5)*.26+dy*.056);
   const size=.72+aux()*.44;
   let s=index>=0?index:aux()<.53?0:aux()<.6?1:6;
   patch(b,C,D,right,size*width,size*h,paint,s,N,'leaf',strength)
  }
 }
 if(!bush){
  trunk(b,base,start,.265,.195,hi?12:5,conifer?bark:0xb9b1a2);
  trunk(b,start,fork,.195,.154,hi?12:5,bark,1);
  trunk(b,fork,tip,.163,.088,hi?9:4,bark,2);
  if(hi)for(let j=0;j<5;j++){
   let a=(j+.24)*TAU/5,l=.37+aux()*.18;
   trunk(b,sphere(a,.47,.124),sphere(a,.005,l),.123,.045,5,0x786b58)
  }
 }
 if(conifer){
  trunk(b,tip,V(0,9.78,0),.097,.021,hi?6:3,bark,4);
  for(let j=0;j<11;j++){
   let u=j/10,y=(narrow?1.53:2.67)+u*(narrow?8.57:7.46),rad=(narrow?1.16:2.27)*(1-.83*u);
   for(let m=0;m<6;m++){
    let a=m*TAU/6+j*2.45+aux()*.13;
    let t=sphere(a,y+aux()*.43-.17,rad*(.8+aux()*.34));
    if(!hi&&(m%2===1||j%2===1))continue;
    if(hi)trunk(b,V(0,y+.42,0),t,.04*(1.13-.67*u),.012,3,bark);
    const L=(hi?1:1.48)*(narrow?1.26:2.14)*(1-u*.49);
    let col=tone(Math.min(1,.222+u*.45+aux()*.27));
    for(let i=0;i<(hi?3:2);i++){
     const N=sphere(a,.77,1).normalize();
     patch(b,t.clone().multiply(V(.78,1,.78)),sphere(a+i*.66-1,narrow?1.21:i?-.11:.79,1),sphere(a+i*.66-1+PI/2,.17,1),L,L*1.12,col,narrow?2:3,N)
    }
   }
  }
 }else if(bush){
  let C=V(0,3.4,0);
  for(let i=0;i<(hi?34:13);i++){
   let y=1.-2*(i+.5)/(hi?34:13),angle=i*2.4,d=(3.17+aux()*.65)*Math.sqrt(1-y*y);
   let t=sphere(angle,2.96+y*2.51,d);
   tuft(t,hi?3.36:5.32,hi?3.89:5.85,5,hi?4:3,C)
  }
 }else{
  let branches=slow?9:12;
  for(let j=0;j<branches;j++){
   let t=(j+.5)/branches,a=j*2.399962+r()*.53,top=2.62+t*3.22;
   const mid=V(.057,top,.043),ell=(2.22+r()*.98)*(1-.54*t*t)*k;
   const target=sphere(a,slow?5.89+t*2.23:4.96+3.81*t+r()*.58,ell);
   const knee=mix(mid,target,.47).add(sphere(a+.76,.37+r()*.52,.36));
   if(hi){
    trunk(b,mid,knee,.122-.05*t,.071,6,bark);
    trunk(b,knee,target,.071,.029,5,bark,1.4)
   }else trunk(b,mid,target,.111,.032,3,bark);
   const steps=hi?5:2;
   for(let m=0;m<steps;m++){
    const angle=2.4*m+1.9*j+(r()-.5)*.97,mp=m/steps;
    const C=target.clone().add(sphere(angle,(mp-.41)*1.93+.52*r(),k*(.68+r()*.49)));
    if(hi){
     let joint=mix(knee,target,.62+r()*.43);
     trunk(b,joint,C,.036,.013,4,bark);
     for(let i of [-1,1]){
      const d=sphere(angle+i*.85,.53,.53);
      trunk(b,mix(joint,C,.67),C.clone().add(d),.017,.006,3,bark)
     }
    }
    let n=hi?5:3,W=(hi?1.83:3.74)*k;
    tuft(C,W,hi?2.11:3.54,hi?(flower?2:-1):2,n,cap,flower?1.18:1.11)
   }
  }
  if(!slow){
   for(let i=0;i<(hi?16:5);i++)tuft(sphere(i*2.4,5.19+aux()*3.33,.42+aux()),hi?2.6:4,hi?2.8:4,2,hi?4:2,cap,.63)
  }else{
   for(let i=0;i<(hi?50:22);i++){
    let a=i*2.399+aux()*.15,base=1.26+aux()*2.5,h=7.58+aux()*.83,d=(hi?1.83:2.71);
    const center=sphere(a,(h+base)/2,2.73+aux()*1.12);
    let dir=sphere(a,1,-.16);
    let N=sphere(a,.42,1).normalize();
    patch(b,center,dir,sphere(a+PI/2,.11,1),d,h-base,tone(.45+aux()*.44),4,N,'leaf',1.32)
   }
  }
 }
 return Object.fromEntries(Object.entries(b.batches).map(([m,r])=>[m,pack(r)]))
}
export function distantModel(species){
 // Four sides and a top view rendered from the same branch model. Restrict each
 // plane to the interior of its tile to avoid bleeding through mip levels.
 const idx=species==='grove'?0:speciesKeys.indexOf(species),b=new Builder();
 const sx=(idx%3)*2,sy=Math.floor(idx/3)*2;
 const U=6.18,y=5.26,top=species==='scrub'||species==='purple'?3.65:6.87;
 for(let j=0;j<4;j++){
  const a=[0,PI*.5,PI*.25,0][j];
  const s=(sx+j%2)/6+.0016,t=1-(sy+Math.floor(j/2)+1)/6+.0016,L=1/6-.0032;
  const A=[s,t,s+L,t,s+L,t+L,s,t+L],clr=0xffffff;
  const pt=(x,Y)=>j===3?[x,top,y-Y]:[x*Math.cos(a),Y,-x*Math.sin(a)];
  const P=[pt(-U,y-U),pt(U,y-U),pt(U,y+U),pt(-U,y+U)];
  const N=P.map(([x,Y,z])=>V(x*.092,.74,z*.092).normalize().toArray());
  b.face(P,clr,A,'canopyFar',null,N)
 }
 return {canopyFar:pack(b.batches.canopyFar)}
}
export function foliageShader(ctx,far=false){
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:photo(far?'crowns':'sprigs','sprite'),alphaTest:far?.31:.39,side:T.DoubleSide});
 mat.name=far?'树冠 · 远景':'叶片';
 mat.customProgramCacheKey=()=>'leaves-'+(+far);
 mat.shadowSide=T.DoubleSide;
 mat.onBeforeCompile=s=>{
  s.uniforms.uTime=ctx.clock;
  s.uniforms.uNight=ctx.night;
  s.uniforms.uSun=ctx.surfaceU.uSun;
  if(!far){
   s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float aWave=dot(position.xz,vec2(.825,1.39))+position.y*.417;
    #ifdef USE_INSTANCING
     aWave+=dot(instanceMatrix[3].xz,vec2(.041,.17));
    #endif
    transformed.xz+=vec2(sin(aWave+.96*uTime)+sin(1.81*aWave+1.34*uTime)*.63,cos(aWave*.88+uTime))*vec2(.038,.037)*smoothstep(.5,5.,position.y);
   `)
  }
  s.fragmentShader='uniform float uNight;uniform vec3 uSun;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal=normalize(vNormal);
  `).replace('#include <opaque_fragment>',`
   vec3 eyeDir=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
   float back=pow(max(0.,dot(-eyeDir,uSun)),3.);
   outgoingLight=outgoingLight*vec3(.974,.926,.994)+diffuseColor.rgb*(.098+back*.365)*(1.-uNight*.85);
   #include <opaque_fragment>
  `)
 };
 return mat
}
