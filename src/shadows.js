import * as T from 'three';
// Two independent maps avoid re-drawing the campus for every moving person.
// The light-space depth tile follows the walker. Static distant objects still
// use the campus-wide shadow cascade managed by Three.
const V=(...a)=>new T.Vector3(...a);
const bias=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
export function projectionUniforms(){
 return {
  uCloseShadow:{value:null},uToSun:{value:new T.Matrix4()},uCloseTexel:{value:0},
  uActors:{value:null},uToActors:{value:new T.Matrix4()},uCast:{value:0}
 }
}
export const shadowCode=`
uniform highp sampler2D uCloseShadow;
uniform sampler2D uActors;
uniform mat4 uToSun,uToActors;
uniform float uCast,uCloseTexel;
float highShadow(float distant,vec3 position,vec3 normalDir){
 if(uCloseTexel<.00001)return distant;
 vec4 st=uToSun*vec4(position+normalDir*.043,1.);
 vec2 pd=abs(st.xy-.5);
 float weight=1.-smoothstep(.34,.495,max(pd.x,pd.y));
 if(weight<.012)return distant;
 float compareDepth=st.z-.000264;
 vec2 grid=st.xy/uCloseTexel-.5;
 vec2 f=fract(grid),base=(floor(grid)+.5)*uCloseTexel;
 vec4 sampleZ=vec4(texture2D(uCloseShadow,base).x,texture2D(uCloseShadow,base+vec2(uCloseTexel,0.)).x,
                   texture2D(uCloseShadow,base+vec2(0.,uCloseTexel)).x,texture2D(uCloseShadow,base+vec2(uCloseTexel)).x);
 vec4 samples=step(vec4(compareDepth),sampleZ);
 float close=mix(mix(samples.x,samples.y,f.x),mix(samples.z,samples.w,f.x),f.y);
 return mix(distant,close,weight);
}
float personLight(vec3 pos){
 if(uCast<.01)return 1.;
 vec2 st=(uToActors*vec4(pos,1.)).xy;
 vec2 pd=abs(st-.5);
 float weight=1.-smoothstep(.404,.495,max(pd.x,pd.y));
 if(weight<=.001)return 1.;
 vec2 d=vec2(.00085,.00085);
 float shade=.25*(texture2D(uActors,st-d).r+texture2D(uActors,st+d).r+texture2D(uActors,st+vec2(d.x,-d.y)).r+texture2D(uActors,st+vec2(-d.x,d.y)).r);
 return mix(1.,shade,weight*uCast);
}
`;
export function setupShadows(renderer,scene,ctx,mobile){
 const uniforms=ctx.shadeU;
 const small=new T.OrthographicCamera(-16,16,16,-16,1,230),medium=new T.OrthographicCamera(-47,47,47,-47,1,490);
 small.layers.set(6);medium.layers.set(7);
 const nearMap=mobile?768:1280,closeMap=Math.min(mobile?2048:3072,renderer.capabilities.maxTextureSize);
 const actors=new T.WebGLRenderTarget(nearMap,nearMap,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const shadow=new T.WebGLRenderTarget(closeMap,closeMap,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 shadow.depthTexture=new T.DepthTexture(closeMap,closeMap,T.UnsignedIntType);
 shadow.depthTexture.minFilter=shadow.depthTexture.magFilter=T.NearestFilter;
 uniforms.uActors.value=actors.texture;uniforms.uCloseShadow.value=shadow.depthTexture;
 const silhouette=new T.MeshBasicMaterial({color:0x000000,side:T.DoubleSide,depthWrite:false,depthTest:false,fog:false});
 const dark=new T.MeshDepthMaterial({side:T.DoubleSide}),maps=new Map();
 const casters=[];
 ctx.root.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.parent?.userData.context)return;
  o.layers.enable(7);
  const prev=o.material;
  if(prev.alphaTest>.001&&prev.map&&!maps.has(prev))maps.set(prev,new T.MeshDepthMaterial({map:prev.map,alphaTest:prev.alphaTest,side:T.DoubleSide}));
  casters.push([o,prev,maps.get(prev)||dark])
 });
 let a=V(),b=V(),focus=V(),toLight=V(),ref=V(-9999,0,0),last=V(-9999,0,0),color=new T.Color(),lastSun=V(),lastTime=-100;
 function align(camera,center,sun,mat,dist){
  camera.position.copy(center).addScaledVector(sun,dist);
  camera.lookAt(center);camera.updateMatrixWorld(true);
  mat.copy(bias).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
 }
 function render(target,camera){
  const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
  renderer.getClearColor(color);renderer.setClearColor(0xffffff,1);
  renderer.setRenderTarget(target);renderer.render(scene,camera);
  renderer.setRenderTarget(prev);renderer.setClearColor(color,alpha)
 }
 return function update(cam,quality,time){
  let pos=cam.position;
  const sun=ctx.surfaceU.uSun.value,lowSun=ctx.night.value>.8;
  const diurnal=lastSun.distanceToSquared(sun)>.0001;
  if(pos.y>79||lowSun){
   uniforms.uCloseTexel.value=0;uniforms.uCast.value=0;return
  }
  cam.getWorldDirection(b);b.y=0;if(b.lengthSq()>.001)b.normalize();
  focus.copy(pos).addScaledVector(b,6);
  focus.y=Math.max(0,Math.min(10,focus.y-2));
  if(diurnal||ref.distanceToSquared(focus)>17*17||uniforms.uCloseTexel.value===0){
   ctx.cull(cam,quality,'local');ctx.cullProps(cam,quality,true);
   ref.copy(focus);lastSun.copy(sun);
   align(medium,ref,sun,uniforms.uToSun.value,240);
   for(let [o,base,override] of casters)o.material=override;
   render(shadow,medium);
   for(let [o,base] of casters)o.material=base;
   uniforms.uCloseTexel.value=1/closeMap
  }
  a.copy(pos).addScaledVector(b,6.7);a.y=Math.max(0,pos.y-2);
  const visible=pos.y<18;
  if(visible&&(diurnal||last.distanceToSquared(a)>.091||time-lastTime>(quality===2?.014:quality===1?.028:.048)||!uniforms.uCast.value)){
   last.copy(a);lastTime=time;
   align(small,a,sun,uniforms.uToActors.value,110);
   let prev=scene.overrideMaterial;scene.overrideMaterial=silhouette;
   render(actors,small);scene.overrideMaterial=prev
  }
  uniforms.uCast.value=visible?1:0
 }
}

