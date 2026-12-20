import * as T from 'three';
import {PI,TAU,lerp,clamp,lake} from './campus.js';
import {pond} from './pond.js';
import {setupShadows} from './shadows.js';
import {skySampling} from './surface.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// Summer sun in the local school frame, with true north 31.1° west of -Z.
// For the two daytime views, solar declination +23.4° at latitude 30.8°.
const states=[
 {low:0xd7e4ef,horizon:0xfff4e5,sun:0xfff8ea,shade:0xd4e4fa,bounce:0xe2ddd3,sky:1.72,light:2.81,direction:[.595,.683,-.423],night:0,water:0x286e66},
 {low:0xe9baa4,horizon:0xffb779,sun:0xffab5e,shade:0xc3c9ed,bounce:0xf2baa6,sky:1.46,light:3.33,direction:[-.973,.168,.161],night:.17,water:0x496569},
 {low:0x293954,horizon:0x706782,sun:0xbad9fa,shade:0x99baf1,bounce:0x96849e,sky:.525,light:.418,direction:[.48,.8,-.41],night:1,water:0x143343},
 {low:0xd9ddde,horizon:0xf5f4ef,sun:0xfff7e9,shade:0xeff3fa,bounce:0xd8d4ca,sky:2.885,light:.61,direction:[.348,.91,-.102],night:0,water:0x436e62},
 {low:0xd6e2ef,horizon:0xfff4de,sun:0xfff4e3,shade:0xcadcf9,bounce:0xe3dfd6,sky:1.758,light:2.75,direction:[-.579,.746,.329],night:0,water:0x24695d}
];
const skyCode=skySampling+`
varying vec3 vDir;
uniform vec3 uLow,uHorizon;
uniform sampler2D uNoise;
void main(){
 vec3 d=normalize(vDir);
 float y=max(0.,d.y);
 float a=max(0.,dot(d,uSun));
 vec3 col=skySample(d);
 vec3 rim=mix(uLow,uHorizon,.16+.47*pow(a,7.));
 float air=(.11+uDusk*.12);
 float elevation=smoothstep(-.022,air,y);
 col=mix(uLow,mix(rim,col,.32+.68*elevation),smoothstep(-.04,.095,y));
 col+=vec3(1.,.86,.67)*(pow(a,36.)*.14+pow(a,2800.)*.75)*(1.-uNight)*(1.-.97*uCloud);
 float star=step(.996,texture2D(uNoise,d.xz/(.15+y)*.41).b)*smoothstep(.067,.31,y);
 col+=vec3(star*.43*smoothstep(.82,1.,uNight));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
`;
const waveCode=skySampling+`
varying vec4 screen;
varying vec3 pos;
uniform vec3 uWater,uLow;
uniform float uTime,valid;
uniform sampler2D uNoise,refl;
void main(){
 vec2 uv=screen.xy/screen.w*.5+.5;
 vec3 vd=normalize(cameraPosition-pos);
 float dist=distance(cameraPosition,pos);
 vec2 xz=vec2(.93*pos.x+.365*pos.z,.93*pos.z-.365*pos.x);
 vec2 flow=xz*vec2(.093,.21);
 float speed=uTime*.019;
 vec2 a=texture2D(uNoise,flow+vec2(speed,speed*.44)).rg;
 vec2 b=texture2D(uNoise,flow*vec2(2.23,2.34)-speed*.62).rg;
 float bulk=texture2D(uNoise,xz*.023-.29*speed).r;
 float shimmer=.5*(a.y+b.y)-.5;
 float c=sin(xz.y*6.06+2.1*bulk+uTime*1.91)*.14+.48*a.x+.39*b.x-.442;
 vec2 wave=vec2(c+.35*(b.x-.5),.49*(a.x-.5)+.65*c+.38*shimmer);
 vec3 normal=normalize(vec3(wave.x*.21,1.,wave.y*.29));
 vec3 ray=reflect(-vd,normal);
 float fresnel=pow(1.-max(0.,dot(normal,vd)),3.4);
 vec3 env=mix(uLow,skySample(ray),smoothstep(-.03,.28,ray.y));
 vec2 st=vec2(uv.x,1.-uv.y)+wave*mix(vec2(.029,.093),vec2(.011,.053),smoothstep(8.,150.,dist));
 if(valid>.5)env=mix(env,sRGBTransferEOTF(texture2D(refl,clamp(st,.002,.998))).rgb,.95);
 vec3 col=mix(uWater*(.71+bulk*.54+.31*c),env,.205+.54*fresnel);
 float shine=max(.0,dot(uSun,ray));
 col+=vec3(1.,.823,.602)*(pow(shine,127.)*.34+pow(shine,968.)*2.)*(1.-uNight)*(1.-.96*uCloud);
 col+=vec3(.44,.56,.66)*smoothstep(.225,.41,c)*.14;
 col=mix(col,uLow,1.-exp(-dist*dist*.00000235/(1.+cameraPosition.y*.01)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
`;
export function sky(scene,ctx,renderer,mobile=false){
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(0xfff0d2,2);
 scene.add(hemi,sun,sun.target);
 scene.fog=new T.FogExp2(0xcbdfea,.00166);
 const shadow=sun.shadow;
 const size=Math.min(mobile?3072:4096,renderer.capabilities.maxTextureSize);
 shadow.mapSize.set(size,size);shadow.bias=-.000093;shadow.normalBias=.114;shadow.radius=1.55;
 Object.assign(shadow.camera,{left:-669,right:669,top:592,bottom:-592,near:390,far:1930});
 shadow.camera.updateProjectionMatrix();
 sun.castShadow=true;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const u={...ctx.surfaceU,uLow:{value:new T.Color()},uHorizon:{value:new T.Color()},uNoise:{value:ctx.noise},uTime:ctx.clock};
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms:u,vertexShader:
 'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
 fragmentShader:skyCode});
 const dome=new T.Mesh(new T.SphereGeometry(10,36,20),skyMat);dome.name='天空';dome.frustumCulled=false;dome.renderOrder=900;scene.add(dome);
 let target=null,mirror=new T.PerspectiveCamera(),refFrame=-100;
 const w={...u,uWater:{value:new T.Color(0x488677)},refl:{value:null},valid:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:w,vertexShader:
 'varying vec4 screen;varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;screen=projectionMatrix*viewMatrix*vec4(pos,1.);gl_Position=screen;}',
 fragmentShader:waveCode});
 ctx.materials.water=mat;
 let zone=0;
 function change(index){
  zone=index;
  const s=states[index];ctx.night.value=s.night;
  sun.color.set(s.sun);sun.intensity=s.light;hemi.intensity=s.sky;hemi.color.set(s.shade);hemi.groundColor.set(s.bounce);
  scene.fog.color.set(s.low);renderer.setClearColor(s.low,1);
  let dir=V(...s.direction).normalize();
  sun.target.position.set(-60,0,312);sun.position.copy(sun.target.position).addScaledVector(dir,1220);
  u.uLow.value.set(s.low);u.uHorizon.value.set(s.horizon);ctx.alignSky(zone,dir);
  renderer.shadowMap.needsUpdate=true;w.uWater.value.set(s.water);refFrame=-100
 }
 const last=V(9999,0,0),dir=V(),oldDir=V(),ahead=V(),proj=new T.Matrix4(),frustum=new T.Frustum();
 const bounds=lake.map(([x,z])=>new T.Sphere(V(x,0,z),24));
 function reflect(camera,t,quality){
  const {x,y,z}=camera.position;
  if(y>81||z<110||z>455||x>445||x<-481){w.valid.value=0;return}
  proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(proj);
  if(!bounds.some(o=>camera.position.distanceToSquared(o.center)<165*165&&frustum.intersectsSphere(o))){w.valid.value=0;return}
  camera.getWorldDirection(dir);
  if(t-refFrame<[.254,mobile?.116:.071,.04][quality]&&w.valid.value>.5&&last.distanceToSquared(camera.position)<.82&&dir.dot(oldDir)>.9992)return;
  oldDir.copy(dir);last.copy(camera.position);refFrame=t;
  if(!target){
   const scale=mobile?1152:1792;
   target=new T.WebGLRenderTarget(scale,Math.round(scale*.72),{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   // Three r172 compiles distinct shader variants for linear offscreen output.
   // Its display-target path (also used for XR) can reuse the main programs.
   // Store sRGB bytes in RGBA8; decode exactly once in the water shader.
   target.isXRRenderTarget=true;
   target.texture.colorSpace=T.SRGBColorSpace;
   target.texture.internalFormat='RGBA8';
   w.refl.value=target.texture
  }
  dir.y=-dir.y;
  mirror.copy(camera);mirror.position.set(x,.162-y,z);mirror.lookAt(ahead.copy(dir).add(mirror.position));
  mirror.updateMatrixWorld();
  mat.visible=false;
  let prev=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,mirror);renderer.setRenderTarget(prev);
  mat.visible=true;w.valid.value=1
 }
 change(0);
 let shadows;const updatePond=pond(scene,ctx);
 const updateShadows=(cam,q,t)=>{if(!shadows)shadows=setupShadows(renderer,scene,ctx,mobile);shadows(cam,q,t)};
 return {sun,hemi,dome,change,reflect,updatePond,updateShadows,water:mat,get zone(){return zone}}
}
