import * as T from 'three';
import {shadowCode} from './shadows.js';
import {count as probeCount} from './probes.js';
import {photo} from './resources.js';

export const skySampling=`
uniform sampler2D uSky;
uniform vec3 uSun;
uniform float uDusk, uNight, uRotation, uCloud;
vec3 skySample(vec3 direction){
 vec3 dir=normalize(direction);
 // Equirectangular radiance sampled above the horizon. The lower hemisphere
 // is replaced by the school environment and the lake reflection.
 float u=atan(dir.z,dir.x)*0.159154943+uRotation;
 float v=asin(clamp(dir.y,0.,.99999))*0.63661977;
 vec3 q=texture2D(uSky,vec2(u,mix(clamp(v,.002,.998),.102+v*.895,uCloud))).rgb;
 vec3 light=q*vec3(1.38,1.54,1.54);
 vec3 dusk=q*vec3(1.58,1.07,.78);
 vec3 col=mix(light,dusk,uDusk);
 float mist=dot(q,vec3(.243,.616,.141));
 col=mix(col,mix(vec3(.76,.803,.83),q*.31+vec3(.429,.487,.542)+vec3(mist*.55),smoothstep(.03,.87,v)),uCloud);
 col=col/(1.+max(col-vec3(.62),vec3(0.))*.72);
 col=mix(col,vec3(.002,.006,.018)+q*vec3(.023,.038,.087),smoothstep(.27,1.,uNight));
 return col;
}
`;
export function lightUniforms(clock,night){
 const day=photo('day','sky'),dusk=photo('dusk','sky')||day;
 const cloud=photo('cloud','sky')||day;
 const captured=photo('courtyard','sky');
 const u={uCloud:{value:0},uCourtyard:{value:captured||day},uProbeAmount:{value:captured?1:0},uSky:{value:day},uRotation:{value:0},uDusk:{value:0},uNight:night,uClock:clock,uSun:{value:new T.Vector3(.45,.71,-.48)}};
 return {surfaceU:u,alignSky:(zone,sun)=>{
  u.uSky.value=zone===3?cloud:zone===1?dusk:day;
  u.uCloud.value=zone===3?1:0;
  u.uDusk.value=zone===1?1:0;
  u.uRotation.value=(zone===1?.643:.621)-Math.atan2(sun.z,sun.x)/(Math.PI*2);
  u.uSun.value.copy(sun)
 }}
}
const coords=`
#include <project_vertex>
vec4 localCampus=vec4(transformed,1.);
#ifdef USE_INSTANCING
 localCampus=instanceMatrix*localCampus;
#endif
vCampus=(modelMatrix*localCampus).xyz;
vCampN=normalize(inverseTransformDirection(transformedNormal,viewMatrix));
`;
const occlusion=`
 float lit=personLight(vCampus);
 outgoingLight=(reflectedLight.directDiffuse*lit+reflectedLight.indirectDiffuse+totalEmissiveRadiance)*(.87+.13*lit);
 vec2 cUV=(vCampus.xz+vec2(600.,100.))/vec2(1080.,840.);
 float ao=(all(greaterThan(cUV,vec2(0.)))&&all(lessThan(cUV,vec2(1.))))?texture2D(uShade,vec2(cUV.x,1.-cUV.y)).r:1.;
 outgoingLight*=mix(vec3(.015,.041,.057),vec3(1.),ao);
`;
const lawn=`
 float m=texture2D(uNoise,vCampus.xz*.0172).r;
 float q=texture2D(uNoise,vec2(vCampus.x+vCampus.z,vCampus.z-vCampus.x)*.075).r;
 float dx=smoothstep(.21,.78,m*.69+q*.31);
 vec3 extra=texture2D(uDetail,vCampus.xz*.53).rgb;
 vec3 gr=mix(vec3(.60,.78,.55),vec3(1.14,1.09,.84),dx);
 outgoingLight*=gr*mix(vec3(1.),extra*1.53,.71-.54*smoothstep(8.,39.,distance(cameraPosition,vCampus)));
`;
const mown=`
 float broad=texture2D(uNoise,vCampus.xz*.0137).r;
 float grain=texture2D(uNoise,vCampus.xz*.33).r;
 outgoingLight*=mix(.894,1.34,broad*.37+grain*.63);
`;
const rubber=`
 float micro=texture2D(uNoise,vCampus.xz*.23).g;
 float slope=texture2D(uNoise,vCampus.xz*.36).r;
 float dust=texture2D(uNoise,vCampus.xz*.039).r;
 outgoingLight*=mix(.647,1.29,dust*.3+slope*.18+micro*.52);
`;
const facade=`
 // World-space aggregate. Vertical façades retain a constant grain independent of bay size.
 vec3 normalDir=abs(vCampN);
 vec2 xy=normalDir.y>.66?vCampus.xz:vec2(normalDir.x>normalDir.z?vCampus.z:vCampus.x,vCampus.y);
 float aDetail=texture2D(uDetail,xy*.29).g;
 float dots=texture2D(uNoise,xy*.48).g;
 float streak=texture2D(uNoise,xy*vec2(.12,.017)).r;
 float darken=smoothstep(.0,2.6,vCampus.y);
 float weather=smoothstep(.04,.55,streak+(.5-dots)*.31);
 float strength=mix(.28,1.,1.-smoothstep(16.,117.,length(cameraPosition-vCampus)));
 outgoingLight*=mix(1.,.35+aDetail*.84+dots*.072,strength)*mix(.89,1.02,weather)*(.78+.22*darken);
`;
const joints=`
 vec2 indexPanel=xy/vec2(1.21,.69);
 vec2 distJoint=abs(fract(indexPanel+.5)-.5);
 vec2 pixelJoint=max(fwidth(indexPanel)*.65,vec2(.002));
 vec2 joint=1.-smoothstep(vec2(.001),vec2(.006,.011)+pixelJoint,distJoint);
 float jointStrength=max(joint.x,joint.y)*(1.-smoothstep(.012,.19,max(pixelJoint.x,pixelJoint.y)));
 float grainTint=(texture2D(uNoise,floor(indexPanel)*.011).g-.5)*.048;
 outgoingLight*=1.+grainTint-.247*jointStrength;
`;
// View-dependent highlights use the perturbed normal, including the seam relief.
// Reflected colours are kept in linear space until the display transform.
const coating={limestone:[.022,.11,28],granite:[.146,.51,105],russet:[.034,.18,49],
  faience:[.028,.12,55],aluminium:[.115,.36,39],zinc:[.224,.65,83]};
function highlight(name){
 const [reflectance,energy,hardness]=coating[name];
 return `
   vec3 nor=normalize(inverseTransformDirection(normal,viewMatrix));
   vec3 sight=normalize(cameraPosition-vCampus);
   vec3 specRay=reflect(-sight,nor);
   float grazing=1.-clamp(dot(nor,sight),0.,1.);
   float f0=${reflectance}+.165*grazing*grazing*grazing;
   float shadeOnPanel=smoothstep(.002,.122,dot(reflectedLight.directDiffuse,vec3(.37,.43,.2)));
   float lobe=(1.-.82*uCloud)*pow(max(dot(nor,normalize(sight+uSun)),0.),${hardness}.)*shadeOnPanel;
   vec3 skyShine=skySample(vec3(specRay.x,abs(specRay.y)*.58+.062,specRay.z));
   float gateSky=smoothstep(-.21,.28,specRay.y+.087*texture2D(uNoise,specRay.xz).r);
   vec3 floorShine=mix(vec3(.075,.087,.074),vec3(.21,.214,.179),max(-specRay.y,0.))*(1.-uNight*.98);
   vec3 bounced=mix(floorShine,skyShine,gateSky);
   float bounceLevel=smoothstep(.009,.137,dot(outgoingLight,vec3(.2,.55,.25)));
   float drips=texture2D(uNoise,vec2((vCampus.x+vCampus.z)*.061,vCampus.y*.0105)).r;
   float wetBase=(.52+.48*drips)*(1.-smoothstep(.12,1.19,vCampus.y));
   outgoingLight*=(1.-wetBase*.17)*(1.-.04*smoothstep(.6,.83,drips));
   outgoingLight=mix(outgoingLight,bounced,f0*(.14+.86*bounceLevel));
   outgoingLight+=lobe*vec3(1.,.964,.918)*${energy}*(1.-uNight);
 `
}

const glossy=`
 vec3 eye=normalize(vCampus-cameraPosition);
 vec3 nrm=normalize(vCampN);
 vec3 ray=reflect(eye,nrm);
 float fres=pow(1.-clamp(abs(dot(-eye,nrm)),0.,1.),3.);
 float clearGlass=1.-smoothstep(.14,.48,diffuseColor.r);
 float v=.33;
 #ifdef USE_MAP
  vec2 room=vMapUv*vec2(8.,4.);
  vec2 cell=floor(room);
  v=fract(sin(dot(cell+vec2(vPanel*51.31,vPanel*92.51),vec2(18.449,67.31)))*1734.3541);
 #else
  v=fract(sin(dot(floor(vCampus.xy*.28),vec2(13.85,72.211)))*438.52);
 #endif
 // Project the reflected ray onto the local horizon captured from the model.
 // The finite radius offsets the sight line as the camera moves between bays.
 vec3 corr=vCampus-vCapture.xyz;
 float depth=max(vRadius,15.);
 vec3 clipped=corr*min(1.,depth*.79/(length(corr)+.01));
 vec3 dir=normalize(ray*depth+clipped);
 float pitch=asin(clamp(dir.y,-.9999,.9999));
 float az=atan(dir.x,dir.z)*.159154943+.5;
 float row=vCapture.w-clamp(pitch/1.002,-.477,.477)*PROBE_STEP;
 vec2 panoCoord=vec2(az,1.-row);
 vec2 gx=dFdx(panoCoord),gy=dFdy(panoCoord);
 gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
 vec3 envScene=textureGrad(uCourtyard,panoCoord,gx,gy).rgb;
 float blend=(1.-smoothstep(.318,.477,abs(pitch)))*uProbeAmount;
 float eyeHeight=smoothstep(.2,21.,vCampus.y);
 vec3 skyWindow=skySample(vec3(ray.x,max(.033,ray.y),ray.z));
 vec3 groundWindow=mix(vec3(.042,.065,.046),vec3(.149,.167,.154),max(0.,-ray.y));
 vec3 surroundings=mix(groundWindow*(1.-.96*uNight),skyWindow,smoothstep(-.01,.27,dir.y));
 vec3 chrome=mix(vec3(1.),vec3(1.05,.67,.51),uDusk);
 envScene=mix(envScene,envScene*.77+dot(envScene,vec3(.052,.092,.016)),uCloud);
 vec3 viewRefl=mix(surroundings,envScene*chrome*(1.-.963*uNight),blend);
 float sheeny=.246+.116*eyeHeight+.337*fres;
 float irreg=1.+(v-.5)*.089;
 // Slight iron-green absorption through the glazing.
 vec3 reflectedView=viewRefl*irreg*vec3(.69,.785,.756);
 outgoingLight=mix(outgoingLight*vec3(.982,.997,.992),reflectedView,clearGlass*sheeny);
 outgoingLight+=pow(max(0.,dot(ray,uSun)),560.)*clearGlass*.84*(1.-uCloud)*vec3(1.,.924,.79)*(1.-uNight);

 if(uNight>.001){
  #ifdef USE_MAP
   vec2 t=fract(room);
   float vertical=abs(fract(room.x*3.)-.5);
   float frame=1.-smoothstep(.412,.51,vertical);
   float topRail=1.-.74*smoothstep(.71,.756,t.y)*(1.-smoothstep(.781,.84,t.y));
   float glow=.73+.45*sin(t.y*3.)+.083*sin(9.*t.x+v*9.);
   vec3 lamp=mix(vec3(.82,.82,.714),vec3(1.13,.661,.282),smoothstep(.58,1.,v));
   float curtain=.34+.66*smoothstep(.034,.269,diffuseColor.b);
   float illumination=(.68+.18*cos(12.*v))*topRail*glow*curtain*mix(.28,1.,frame);
   vec3 litRoom=lamp*illumination;
   outgoingLight=mix(outgoingLight,litRoom,clearGlass*(step(.49,v)*.92+.011)*uNight);
  #endif
 }
`;
const stone=`
 vec3 n=normalize(vCampN);
 vec3 e=normalize(cameraPosition-vCampus);
 vec3 halfRay=normalize(uSun+e);
 float spec=pow(max(dot(n,halfRay),.0),32.);
 outgoingLight+=spec*(1.-.81*uCloud)*vec3(.11,.114,.12)*(1.-uNight);
`;
const finish=`
 if(uNight>.02&&vCampus.y<17.){
  vec2 lampCoord=(vCampus.xz+vec2(600.,100.))/vec2(1080.,840.);
  float glow=texture2D(uPool,vec2(lampCoord.x,1.-lampCoord.y)).r;
  float nearY=1.-smoothstep(5.7,17.,vCampus.y);
  outgoingLight+=diffuseColor.rgb*vec3(.944,.617,.337)*(1.27+.28*vCampN.y)*glow*nearY*uNight;
 }
 // Preserve detail in sunlit areas, retain a slight blue bias in deep shade.
 outgoingLight*=vec3(1.003,1.,.998);
 vec3 hot=max(vec3(0.),outgoingLight-.73);
 outgoingLight=min(vec3(.73),outgoingLight)+hot/(1.+hot*3.32);
`;
export function decorate(mat,name,env,floor){
 const isFloor=floor.includes(name);
 const pane=['windows','balcony','glass','quarters','windowPane'].includes(name);
 const grass=name==='grass'||name==='turf';
 const surface=name==='ashlar'||name==='solid'||name==='stone'||name==='brick'||name==='canopy';
 const detail=grass?photo('lawn'):photo('plaster');
 const key=coating[name]?name:name==='petal'?'petal':name==='carGlass'?'carGlass':name==='reading'?'reading':name==='ashlar'?'ashlar':name==='ensign'?'flag':name==='florets'?'florets':pane?'pane'+name:surface?'facade'+(name==='stone'?1:0):isFloor?name==='turf'?'mown':name==='field'?'field':grass?'grass':'track':name==='glow'?'lighting':name==='city'?'city':name==='district'?'district':'standard';
 mat.customProgramCacheKey=()=>'campus-v3-'+key;
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env.surfaceU,env.shadeU,{uNoise:{value:env.noise},uDetail:{value:detail||env.noise},uShade:{value:env.aoTex}});
  const vars='varying vec3 vCampus; varying vec3 vCampN;\n';
  s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',coords);
  s.fragmentShader=vars+'uniform sampler2D uNoise,uShade,uDetail,uPool;\n'+skySampling+shadowCode+'\n'+s.fragmentShader;
  const lightCode=T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \].+?\)/g,'highShadow($&,vCampus,normalize(vCampN))');
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',lightCode);
  if(name==='ensign'){
   s.fragmentShader='uniform float uClock;\n'+s.fragmentShader;
   s.vertexShader='uniform float uClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float swing=.71*uv.x*(.39+.083*sin(1.12*uClock))*(sin(uv.x*8.9-uClock*2.26+uv.y*.67)+.21*sin(uv.x*17.6-uClock*5.1));
    transformed.z+=swing;
    transformed.y+=uv.x*.15*sin(uv.x*5.79-uClock*2.);
   `)
  }
  if(pane||name==='reading'){
   const shared='varying vec4 vCapture;varying float vRadius;\n';
   s.vertexShader='attribute vec4 capture;attribute float radiusPx;\n'+shared+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCapture=capture;vRadius=radiusPx;');
   s.fragmentShader='#define PROBE_STEP '+(1/probeCount).toFixed(8)+'\nuniform sampler2D uCourtyard;uniform float uProbeAmount;\n'+shared+s.fragmentShader
  }
  if((pane||name==='reading')&&mat.map){
   s.vertexShader='attribute float panel;varying float vPanel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPanel=panel;');
   s.fragmentShader='varying float vPanel;\n'+s.fragmentShader
  }
  let code='';
  if(isFloor)code=occlusion+(name==='turf'?mown:name==='field'?rubber:grass?lawn:'');
  else if(name==='carGlass')code=`
   vec3 carEye=normalize(vCampus-cameraPosition);
   vec3 carRay=reflect(carEye,normalize(vCampN));
   vec3 skyC=skySample(vec3(carRay.x,abs(carRay.y)*.425+.116,carRay.z));
   float shadeC=smoothstep(-.112,.327,carRay.y+texture2D(uNoise,carRay.xz*1.28).r*.33-.182);
   vec3 seen=mix(vec3(.032,.045,.031)*(1.-uNight*.85),skyC,shadeC);
   outgoingLight=outgoingLight*.44+seen*vec3(.24,.32,.35);
  `;
  else if(name==='reading')code=glossy.replace('clearGlass*sheeny','clearGlass*sheeny*.61');
  else if(coating[name])code=highlight(name);
  else if(name==='ashlar')code=facade+joints;
  else if(name==='petal')code='outgoingLight+=diffuseColor.rgb*(.24-uNight*.19);';
  else if(name==='florets')code='outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.-uNight*.72),.26);';
  else if(name==='ensign')code='outgoingLight=diffuseColor.rgb*(.80+.17*sin(vCampus.x*2.13+uClock*2.26+vCampus.y*.55))*(1.-uNight*.89);';
  else if(pane)code=glossy.replace('clearGlass*sheeny','clearGlass*sheeny*'+(name==='windowPane'?'.92':name==='glass'?'1.12':name==='quarters'?'.47':'.72'));
  else if(surface)code=facade+(name==='stone'?stone:'');
  else if(name==='glow')code='outgoingLight+=diffuseColor.rgb*(.29+uNight*2.47);';
  else if(name==='district'){
   s.vertexShader='varying vec2 vTower;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTower=uv;');
   s.fragmentShader='varying vec2 vTower;\n'+s.fragmentShader;
   code=`
    vec2 q=fract(vTower);
    vec2 d=min(fwidth(vTower)*.64,vec2(.46));
    vec2 mask=1.-smoothstep(vec2(.28,.27)-d,vec2(.31,.29)+d,abs(q-.55));
    float pane=mask.x*mask.y;
    vec2 cell=floor(vTower);
    float blind=fract(sin(dot(cell,vec2(11.913,93.773)))*5231.91);
    float horizon=clamp(normalize(vCampus-cameraPosition).y*.84+.34,.02,.65);
    vec3 refl=vec3(.084,.15,.22)*(.61+.83*blind+.94*horizon)*(1.-.93*uNight);
    float occupancy=.87*step(.701,blind)*uNight;
    vec3 glow=mix(vec3(.52,.42,.31),vec3(.93,.63,.31),fract(blind*14.));
    float shutters=.61+.33*smoothstep(.022,.069,abs(q.x-.54));
    outgoingLight=mix(outgoingLight,refl,.28*pane);
    outgoingLight+=glow*pane*occupancy*shutters;
    outgoingLight=mix(outgoingLight,vec3(.28,.36,.43)*(1.-uNight*.91),.052);
   `;
  }
  else if(name==='city')code='float variation=texture2D(uNoise,vCampus.xz*.0028).r;outgoingLight*=.68+.53*variation;outgoingLight=mix(outgoingLight,vec3(.32,.41,.52)*(1.-uNight*.91),.081);';
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',code+'\n'+finish+'\n#include <opaque_fragment>')
 }
}

