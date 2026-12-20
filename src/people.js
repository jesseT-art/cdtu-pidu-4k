
import * as T from 'three';
import {PI,TAU,rng,clamp,rot,lerp,length,interp} from './campus.js';
import {Builder,pack,tint} from './mesh.js';
import {softMap} from './materials.js';
const fabric=0xf3f0e8,skin=0xf1b189,darkSkin=0xbc7049,hair=0x302627,navy=0x263852,pants=0x334358,bag=0x233951,yellow=0xf2a838;
let bodyMat;
function bone(parent,name,x=0,y=0,z=0){
 let obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj
}
function shape(parent,fn){
 const g=new Builder();fn(g);
 const mesh=new T.Mesh(pack(g.batches.solid),bodyMat);
 mesh.receiveShadow=true;mesh.layers.enable(6);mesh.name=parent.name;parent.add(mesh);return mesh
}
function form(g,list,c,n=14){
 const rings=[],normals=[];
 for(let t=0;t<list.length;t++){
  const [y,rx,rz,x=0,z=0]=list[t],a=list[Math.max(t-1,0)],b=list[Math.min(t+1,list.length-1)];
  const set=[],v=[];
  for(let k=0;k<n;k++){
   let A=TAU*k/n,u=Math.cos(A),w=Math.sin(A);
   set.push([x+rx*u,y,z+rz*w]);
   let X=u/rx,Z=w/rz,Y=-((b[1]-a[1])*u*X+(b[2]-a[2])*w*Z+((b[3]||0)-(a[3]||0))*X+((b[4]||0)-(a[4]||0))*Z)/(b[0]-a[0]||.01);
   let L=Math.hypot(X,Y,Z);v.push([X/L,Y/L,Z/L])
  }
  rings.push(set);normals.push(v)
 }
 for(let k=0;k<rings.length-1;k++){
  let p=rings[k],q=rings[k+1],a=normals[k],b=normals[k+1];
  for(let i=0;i<n;i++){
   let j=(i+1)%n;
   g.face([p[j],p[i],q[i],q[j]],c,undefined,'solid',null,[a[j],a[i],b[i],b[j]])
  }
 }
 for(let s of [0,rings.length-1]){
  let [y,rx,rz,x=0,z=0]=list[s];
  for(let j=0;j<n;j++){
   let a=rings[s][j],b=rings[s][(j+1)%n];
   if(s===0)g.tri([x,y,z],a,b,c);else g.tri([x,y,z],b,a,c)
  }
 }
}
export function visitor(scene){
 bodyMat=new T.MeshLambertMaterial({vertexColors:true});
 const rig=bone(scene,'漫游者'),root=bone(rig,'骨盆',0,.913,0),spine=bone(root,'上身',0,.02,0);
 const head=bone(spine,'头',0,.584,0);
 shape(spine,g=>{
  // Wearing a relaxed varsity jacket with contrast sleeves and a day pack.
  form(g,[[-.052,.184,.14],[-.005,.191,.148],[.05,.208,.149],[.21,.176,.128],[.38,.214,.136],[.45,.218,.115],[.505,.149,.105],[.52,.077,.068]],yellow);
  form(g,[[-.051,.185,.142],[-.012,.194,.152]],navy);
  form(g,[[-.036,.19,.148],[-.027,.191,.149]],fabric);
  g.cyl(0,0,.465,.077,.16,skin,12,.071);
  g.cyl(0,0,.481,.13,.058,navy,14,.117);
  g.cyl(0,0,.512,.126,.011,fabric,14,.122);
  g.ell(0,-.071,.489,.165,.117,.084,0xd38b29,12,5);
  g.beam([0,-.009,.153],[0,.476,.123],.008,0xe8ce91,6);
  for(let y of [.099,.19,.28,.37,.45])g.ell(0,.14,y,.011,.011,.011,0xdec57f,5,3);
  for(let s of [-1,1]){
   g.beam([s*.151,.39,.117],[s*.148,.052,.123],.019,navy,6);
   g.beam([s*.151,.39,.117],[s*.149,.503,.03],.022,navy,6);
   g.beam([s*.149,.503,.03],[s*.126,.468,-.17],.022,navy,6)
  }
  form(g,[[.017,.111,.051,0,-.165],[.052,.158,.092,0,-.172],[.14,.162,.095,0,-.174],[.336,.154,.085,0,-.175],[.444,.118,.064,0,-.164],[.463,.075,.041,0,-.168]],bag);
  g.ell(0,-.24,.156,.145,.056,.119,0x354b60,12,6);
  g.box(0,-.28,.193,.236,.021,.013,0xb58a53);
  g.box(.096,-.293,.165,.012,.013,.04,0xf0c17e);
  for(let s of [-1,1]){
   const edge=[[.028,.127,-.185],[.075,.142,-.226],[.17,.147,-.221],[.341,.129,-.223],[.424,.101,-.202],[.449,.066,-.205],[.456,0,-.203]];
   for(let j=1;j<edge.length;j++){
    let [y1,x1,z1]=edge[j-1],[y2,x2,z2]=edge[j];
    g.beam([x1*s,y1,z1],[x2*s,y2,z2],.0048,0x767978,4)
   }
   let x=s*.151;
   g.ell(x,-.165,.112,.028,.068,.07,navy,8,4);
   if(s===-1){
    g.cyl(x,-.166,.155,.034,.107,0xadbdc5,10,.032);
    g.cyl(x,-.166,.26,.031,.026,0x38585e,10)
   }
   g.box(x,-.206,.116,.018,.031,.056,0x2a3647)
  }
  g.box(0,-.264,.288,.082,.011,.059,0xc59359);
  g.box(0,-.272,.308,.051,.011,.006,0x795331);
  g.box(0,-.272,.296,.035,.011,.004,0x795331);
  g.beam([-.046,.435,-.157],[0,.508,-.157],.012,bag,5);g.beam([.046,.435,-.157],[0,.508,-.157],.012,bag,5);
  for(let s of [-1,1])g.box(.136*s,-.229,.06,.023,.029,.181,0x657686)
 });
 shape(head,g=>{
  form(g,[[.003,.04,.064,0,.025],[.041,.084,.097,0,.019],[.083,.106,.109,0,.011],[.155,.116,.112,0,.003],[.212,.103,.097],[.244,.066,.081]],skin,16);
  g.ell(0,-.024,.156,.131,.127,.142,hair,13,8,'solid',.02,17,.72,true);
  for(let i=0;i<11;i++){
   let a=TAU*i/11;g.ell(.091*Math.sin(a),-.017+.091*Math.cos(a),.206+.019*Math.sin(i*4.1),.051,.052,.059,0x332724,7,5,'solid',.1,i)
  }
  g.ell(-.029,.092,.19,.091,.032,.048,hair,8,4);
  g.ell(0,.115,.092,.016,.021,.023,0xe19a74,7,4);
  for(let s of [-1,1]){
   g.ell(.112*s,.001,.096,.022,.018,.034,skin,7,4);
   g.ell(.049*s,.113,.114,.013,.011,.018,0x2d2424,9,5);
   g.ell(.048*s,.123,.119,.004,.002,.004,0xffffff,6,3);
   g.beam([.033*s,.115,.142],[.069*s,.098,.146],.005,hair,6)
  }
  g.beam([-.024,.116,.058],[0,.119,.055],.0037,0x9f5542,4);g.beam([.024,.116,.058],[0,.119,.055],.0037,0x9f5542,4)
 });
 shape(root,g=>g.ell(0,0,-.028,.17,.119,.125,pants,12,5));
 let members=[];
 for(let k of [-1,1]){
  const shoulder=bone(spine,'肩',k*.221,.418,.004),elbow=bone(shoulder,'肘',0,-.292,0);
  shape(shoulder,g=>{
   g.ell(0,0,0,.087,.092,.089,fabric,10,6);
   form(g,[[-.289,.067,.078],[-.233,.082,.079],[-.207,.078,.079],[-.091,.089,.092],[.007,.087,.094]],fabric,10);
   g.cyl(0,0,-.16,.091,.021,navy,12);g.cyl(0,0,-.19,.087,.013,yellow,12)
  });
  shape(elbow,g=>{
   g.ell(0,0,0,.073,.074,.076,0xeae7e1,9,5);
   form(g,[[-.25,.056,.052],[-.208,.068,.072],[-.17,.071,.071],[-.1,.069,.072],[-.083,.076,.076],[0,.07,.074]],fabric,10);
   g.cyl(0,0,-.265,.056,.054,navy,11,.06);
   g.cyl(0,0,-.247,.058,.009,yellow,11,.059);
   g.ell(0,.005,-.321,.045,.052,.079,skin,9,6);g.ell(-k*.032,.031,-.306,.027,.036,.047,skin,8,4)
  });
  const thigh=bone(root,'髋',k*.09,-.037,0),knee=bone(thigh,'膝',0,-.39,0),ankle=bone(knee,'踝',0,-.378,0);
  shape(thigh,g=>{
   form(g,[[-.397,.073,.072],[-.351,.076,.084],[-.262,.081,.089],[-.101,.09,.096],[.027,.094,.101]],pants,11)
  });
  shape(knee,g=>{
   g.ell(0,0,.009,.076,.082,.067,pants,9,5);
   form(g,[[-.369,.059,.057],[-.349,.07,.062],[-.31,.067,.068],[-.281,.073,.071],[-.13,.072,.08],[-.029,.079,.084],[.008,.072,.077]],0x304056,10);
   g.cyl(0,0,-.36,.069,.033,0x263649,10)
  });
  shape(ankle,g=>{
   g.ell(0,.047,-.05,.081,.146,.067,0xf4efdc,10,5);
   g.ell(0,.038,-.092,.083,.155,.031,0xe4dfd4,10,4);
   g.box(0,-.093,-.066,.119,.029,.051,0xe3a537);
   for(let j=0;j<3;j++)g.box(0,.077+.025*j,-.006-.006*j,.07,.011,.014,0x8b9292)
  });
  members.push({k,shoulder,elbow,thigh,knee,ankle})
 }
 let floor=new T.Mesh(new T.PlaneGeometry(1.15,.74),new T.MeshBasicMaterial({color:0x12202b,transparent:true,opacity:.64,depthWrite:false,map:softMap(),polygonOffset:true,polygonOffsetFactor:-4}));
 floor.rotation.x=-PI/2;scene.add(floor);
 let beat=0,motion=0,pace=0,slide=0,land=0,wasAir=false;
 const smooth=x=>x*x*(3-2*x);
 const feet=[];
 // Two-link leg IK. While each foot is supporting the body, its target
 // advances backwards at the ground speed. The return path lifts at the heel.
 function pose(dt,time,p,visible=true){
  rig.visible=visible;floor.visible=visible;
  const rate=Math.hypot(p.vx,p.vz),actual=Math.min(rate,p.groundSpeed??rate),run=clamp((actual-1.75)/4.87,0,1);
  const air=p.jump>.004||p.vy>0;
  if(!air&&wasAir)land=1;
  wasAir=air;land*=Math.exp(-dt*12);
  motion=lerp(motion,clamp(actual*1.23,0,1),1-Math.exp(-14*dt));
  pace=lerp(pace,run,1-Math.exp(-11*dt));
  slide=lerp(slide,actual,1-Math.exp(-15*dt));
  const frequency=.785+Math.min(slide,3)*.233+Math.max(0,slide-3)*.173;
  const step=Math.min(.358,slide/frequency*.253);
  const contact=clamp(.688*frequency/Math.max(slide,.01),.195,.516);
  beat=(beat+dt*motion*frequency*(air?.28:1))%1;
  if(!visible)return;
  let phase=beat*TAU,s=Math.sin(phase),c=Math.cos(phase),idle=1-motion;
  const breath=Math.sin(time*2.46),sway=Math.sin(time*1.12),jump=clamp(p.jump/.41,0,1);
  rig.position.set(p.x,p.base+p.jump,p.z);rig.rotation.y=p.angle;
  let rootY=lerp(.909+.0045*breath,.865+.023*Math.cos(phase*2)+pace*(.005-.082*Math.cos(phase*2)),motion)-land*.079;
  feet.length=0;
  for(let k of [-1,1]){
   const t=(beat+(k>0?.5:0))%1,local=t<.5?t:t-1;
   const planted=Math.abs(local)<=contact*.5;
   const f=clamp((t-.5*contact)/(1-contact),0,1),lift=planted?0:Math.sin(f*PI);
   const z=planted?-local/(contact*.5):2*smooth(f)-1-1.87*f*(1-f)*(1-2*f);
   const extent=lerp(k*.073-.015,z*step,motion);
   let pitch=planted?.13*local/contact:lift*(.39+.38*pace)*Math.cos(PI*f);
   let heel=.123+(pitch<0?-pitch*.088:pitch*.153)*motion+motion*lift*(.083+pace*.247)*(1.39-f);
   if(planted)rootY=Math.min(rootY,.037+heel+Math.sqrt(.765**2-extent**2));
   feet.push([extent,heel,pitch*motion])
  }
  root.position.y=lerp(rootY,.899,jump);root.position.x=idle*(-.011+.008*sway)+motion*c*.016;
  spine.rotation.set(.026+motion*(.076+pace*.19)+jump*.107+breath*.008,-s*motion*.122+idle*(.095+.032*sway),.035*c*motion+idle*.018);
  head.rotation.set(-spine.rotation.x*.784+.022*Math.sin(time*1.81),.088*s*motion+idle*(.243*Math.sin(time*.76)-.087),-.032*sway);
  for(let i=0;i<members.length;i++){
   let {k,shoulder,elbow,thigh,knee,ankle}=members[i], [dz,heel,tilt]=feet[i];
   let reach=Math.max(.075,root.position.y-.037-heel),length=Math.min(.7679,Math.hypot(reach,dz));
   let bend=Math.acos(clamp((length*length-.39**2-.378**2)/(2*.39*.378),-1,1));
   let hip=Math.atan2(-dz,reach)-Math.atan2(.378*Math.sin(bend),.39+.378*Math.cos(bend));
   thigh.rotation.x=lerp(hip,k>0?-1.03:-.09,jump);
   thigh.rotation.z=k*(.058*idle+.011*motion);
   knee.rotation.x=lerp(bend,k>0?.68:1.11,jump);
   ankle.rotation.x=tilt-thigh.rotation.x-knee.rotation.x+jump*.44;
   ankle.rotation.y=.116*k*(1-motion*.75);
   ankle.rotation.z=-thigh.rotation.z;
   let swing=clamp(dz/.344,-1,1);
   shoulder.rotation.x=.124+swing*(.49+pace*.33)*motion+motion*pace*.38+jump*(k>0?.49:-.71)+idle*(k*.104+.02*breath);
   shoulder.rotation.z=k*(.116+.046*motion+.37*jump+idle*.022*sway);
   elbow.rotation.x=-.314-motion*(.216+.85*pace)-jump*.28+.03*breath;
   elbow.rotation.z=-k*(.108+.08*pace)
  }
  floor.position.set(p.x,p.base+.023,p.z);floor.material.opacity=.51-.32*jump;floor.scale.setScalar(1+.31*jump)
 }
 return {rig,pose}
}


// Pedestrians and runners use shared articulated components with independently timed gait cycles.
export function students(scene,ctx){
 let rand=rng(134561),students=[];
 const route=(pts,n=2,jog=false)=>{
  const m=length(pts);
  if(!jog){
   for(let i=0;i<=m;i+=1.25){
    let [x,z]=interp(pts,i);
    if(ctx.blocked(x,z,.31,ctx.height(x,z)))return
   }
  }
  for(let i=0;i<n;i++){
   students.push({pts,m,d:(i+rand()*.7)*m/n,dir:jog||rand()>.5?1:-1,v:jog?3.56+rand()*1.78:1.08+rand()*.62,scale:.92+rand()*.126,
    a0:rand()*TAU,jog,tone:new T.Color([0x80b8bd,0xf5f2e9,0x5274a5,0xe0b471,0xd75e47,0xed9a9c,0x484d64,0x7da89b][Math.floor(rand()*8)])})
  }
 };
 for(let side of [-1,1]){
  route([[side*3.4,60],[side*3.4,161]],3);
  route([[side*1.91,72],[side*1.91,149]],2);
  route([[side*10.78,3],[side*10.83,43.5],[side*9,56],[side*3.87,68]],2);
  route([[side*53,42],[side*53,185]],3);
 }
 for(let x of [-54,-153,-243,-434]){
  route([[x,367],[x,449]],2);route([[x,462],[x,542]],2)
 }
 for(let path of [
  [[-243,81],[-58,82]],[[-250,185],[-251,53]],[[-247,190],[-46,192]],
  [[41,192],[198,188]],[[211,188],[408,182]],[[56,102],[169,100]],
  [[57,303],[159,478]],[[-139,333],[-57,334],[-54,199]],[[52,198],[51,274],[59,303]],
  [[-291,188],[-255,190]],[[-447,276],[-437,384],[-434,441]],
  [[-254,207],[-248,229],[-220,270],[-214,283],[-210,295],[-208,307],[-208,316],[-210,329],[-215,343],[-224,362]],
  [[-429,458],[-256,458]],[[-235,458],[-58,458]],[[-425,552],[-241,550]],[[-239,550],[-65,552]],
  [[-549,462],[-435,458]],[[216,218],[305,370]],[[233,36],[233,172]],[[245,96],[412,93]],
  [[-405,180],[-304,186]],[[98,193],[98,207]]
 ])route(path,length(path)<50?1:3);
 for(let lane of [1,3,4,6]){
  let r=36.52+1.22*(lane-.5),pts=[];
  for(let i=0;i<=1;i++){
   for(let j=0;j<=38;j++){
    let a=PI*(j/38+i);pts.push(rot(Math.cos(a)*r,(1-2*i)*42.17+Math.sin(a)*r,196,330,.5498))
   }
  }
  pts.push(pts[0]);route(pts,2,true)
 }
 for(let [p,n] of [
  [[[-54,461],[14,461],[112,405]],4],[[[2,462],[2,495],[.1,532]],2],[[[-153,503],[-106,503]],2],
  [[[146,418],[102,352],[77,313]],2],[[[-519,453],[-447,453]],3],[[[-313,562],[-303,562],[-273,562]],2],
  [[[-420,464],[-310,464]],3],[[[-205.35,312],[-207,299],[-215.1,276]],2],[[[52,229],[68,229]],1],
  [[[-561,462],[-504,460],[-446,458]],2],[[[239,166],[239,107],[239,64]],2],[[[269,191],[391,187]],3],
  [[[-239,550],[-153,551],[-56,553],[2,556]],3],[[[-245,413],[-245,548]],3],
  [[[0,60],[3,84],[3,128],[2.5,155]],2]
 ])route(p,n);
 const group=bone(scene,'校园日常');group.userData.runtime=true;
 const obj=new T.Object3D(),bagCol=0x344157;
 // Fade a passer-by only within a small corridor between the avatar and camera.
 const crowdMat=bodyMat.clone();
 crowdMat.customProgramCacheKey=()=> 'walker-fade';
 crowdMat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float passFade;varying float vPass;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPass=passFade;');
  shader.fragmentShader='varying float vPass;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(vPass<.999){
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
     if(grain>vPass)discard;
    }`);
 };
 function make(fn,name){
  const g=new Builder();fn(g);
  const o=new T.InstancedMesh(pack(g.batches.solid),crowdMat,students.length);
  o.geometry.setAttribute('passFade',new T.InstancedBufferAttribute(new Float32Array(students.length).fill(1),1).setUsage(T.DynamicDrawUsage));
  o.name=name;o.frustumCulled=false;o.receiveShadow=true;o.layers.enable(6);o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o
 }
 const coats=make(g=>{
  form(g,[[.823,.163,.121],[.869,.182,.14],[1.027,.164,.121],[1.26,.195,.134],[1.35,.202,.114],[1.401,.157,.104],[1.422,.091,.073]],0xffffff,10);
  form(g,[[.823,.165,.126],[.853,.182,.14]],0xc9c9c9,10);
  g.cyl(0,0,1.391,.108,.039,0xd8d8d8,9,.085)
 },'外套');
 const heads=make(g=>{
  g.cyl(0,.02,1.393,.062,.119,skin,8);
  form(g,[[1.465,.045,.066,0,.043],[1.514,.087,.094,0,.021],[1.58,.103,.108,0,.012],[1.651,.099,.103,0,.008],[1.711,.061,.061]],skin,10);
  g.ell(0,-.026,1.626,.12,.111,.128,hair,11,6,'solid',.039,17,.68,true);
  g.ell(.017,.065,1.689,.099,.043,.045,hair,8,4);
  for(let s of [-1,1]){
   g.ell(.041*s,.115,1.58,.01,.007,.013,0x302322,6,3);
   g.ell(.104*s,.016,1.567,.019,.018,.027,skin,6,4);
   g.beam([.025*s,1.603,.118],[.058*s,1.61,.106],.005,0x3b2722,5)
  }
  g.ell(0,.122,1.545,.014,.0125,.014,0xd38b68,6,3);
  g.beam([-.021,1.508,.116],[.021,1.508,.116],.0032,0xa35743,5)
 },'头部');
 const hairLong=make(g=>{
  g.ell(0,-.11,1.598,.079,.078,.075,0x3f2a26,8,4);
  form(g,[[1.277,.048,.037,0,-.186],[1.378,.074,.059,0,-.156],[1.47,.061,.05,0,-.138],[1.634,.066,.066,0,-.117]],0x302520,8)
 },'束发');
 const caps=make(g=>{
  g.ell(0,-.01,1.688,.125,.125,.092,0xffffff,10,5);
  g.ell(0,.115,1.675,.113,.112,.016,0xe3e3e3,10,4);
  g.ell(0,-.012,1.773,.016,.016,.015,0x56565c,6,3);
  g.box(0,.11,1.691,.04,.007,.029,0x45454b)
 },'棒球帽');
 const packs=make(g=>{
  for(let s of [-1,1]){
   g.beam([.125*s,.988,.102],[.128*s,1.35,.102],.018,bagCol,5);
   g.beam([.128*s,1.35,.102],[.112*s,1.401,-.008],.019,bagCol,5);
   g.beam([.112*s,1.401,-.008],[.096*s,1.309,-.17],.019,bagCol,5);
   g.beam([.125*s,.988,.102],[.155*s,.926,-.143],.019,bagCol,5)
  }
  form(g,[[.89,.126,.064,0,-.172],[.951,.151,.089,0,-.157],[1.19,.146,.085,0,-.157],[1.305,.11,.053,0,-.145],[1.324,.061,.032,0,-.145]],bagCol,9);
  g.ell(0,-.226,1.003,.125,.051,.097,0x3a4c64,10,4);
  g.box(0,-.266,1.045,.186,.016,.012,0xad8562);g.box(0,-.239,1.166,.052,.018,.039,0xc7aa80);
 },'背包');
 const limbs=[-1,1].map(k=>{
  const thigh=make(g=>form(g,[[-.397,.074,.078],[-.346,.069,.067],[-.17,.081,.089],[.024,.09,.099]],0xffffff,8),'裤腿');
  const shin=make(g=>{
   form(g,[[-.36,.055,.052],[-.285,.063,.064],[-.144,.07,.079],[-.046,.065,.065],[.026,.073,.074]],0xebebeb,8);
   g.cyl(0,0,-.372,.061,.045,0xdededf,8,.059)
  },'小腿');
  const shoe=make(g=>{
   g.ell(0,.041,-.044,.071,.138,.064,fabric,8,4);
   g.ell(0,.044,-.082,.072,.14,.031,0xd3d1cb,8,4);
   g.box(0,-.078,-.043,.086,.033,.047,0x717981)
  },'运动鞋');
  const arm=make(g=>{
   form(g,[[-.298,.065,.064],[-.195,.066,.073],[-.048,.077,.081],[.039,.065,.06],[.067,.038,.038]],0xffffff,8);
  },'上臂');
  const fore=make(g=>{
   form(g,[[-.242,.049,.05],[-.221,.054,.057],[-.13,.059,.061],[-.037,.069,.067],[.014,.064,.066]],0xfafafa,8);
   g.cyl(0,0,-.268,.049,.043,0xd5d5d5,8)
  },'衣袖');
  const hand=make(g=>g.ell(0,.009,-.302,.039,.045,.069,skin,7,4),'手掌');
  return {k,arm,fore,hand,thigh,shin,shoe}
 });
 const variants=rng(917311);
 for(let [i,a] of students.entries()){
  a.long=variants()<.33;a.pack=!a.jog&&variants()>.28;a.hat=!a.long&&variants()>.686;
  a.denim=new T.Color([0x31406a,0x29303a,0x414645,0x33415a,0x75624a,0x5b6879][i%6]);
  a.hatColor=new T.Color(i%2===0?0xf7f1db:0x315565);
  a.lane=(.33+.28*variants());a.side=i%2===1?-1:1
 }
 const shadow=new T.InstancedMesh(new T.PlaneGeometry(1.11,.79),new T.MeshBasicMaterial({color:0x122128,map:softMap(),transparent:true,opacity:.47,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-6}),students.length);
 shadow.frustumCulled=false;group.add(shadow);
 const fr=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere(undefined,2.6);
 const update=(time,cam,quality)=>{
  let range=[70,111,156][quality],cx=cam.position.x,cz=cam.position.z,visitor=ctx.visitor;
  group.visible=cam.position.y<range*.78;
  if(!group.visible)return;
  cam.updateMatrixWorld();
  proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(proj);
  for(let o of group.children)o.count=0;
  let fade=1;
  function set(mesh,c){
   if(mesh!==shadow)mesh.geometry.attributes.passFade.setX(mesh.count,fade);
   if(c)mesh.setColorAt(mesh.count,c);
   mesh.setMatrixAt(mesh.count++,obj.matrix)
  }
  function stamp(x,y,z,a,r=0,d=0){
   obj.position.set(x,y,z);obj.rotation.set(r,a,d,'YXZ');obj.updateMatrix()
  }
  let present=[];
  for(let st of students){
   let d=(st.d+time*st.v)%(st.m*2);
   if(st.jog)d%=st.m;
   let dir=d<=st.m?1:-1;if(dir<0)d=2*st.m-d;
   if(st.dir===-1){d=st.m-d;dir*=-1}
   let [x,z,a]=interp(st.pts,d);
   const dist=Math.hypot(x-cx,z-cz);
   if(dist>range||dist<.54&&cam.position.y<2.13)continue;
   sphere.center.set(x,1,z);
   if(dist>20&&!fr.intersectsSphere(sphere))continue;
   if(dir<0)a+=PI;
   const c=Math.cos(a),q=Math.sin(a);
   let bias=st.jog?0:st.lane*.73;
   const away=(u,v,radius)=>{
    let dx=u-x,dz=v-z,l=dx*q+dz*c,w=dx*c-dz*q;
    let side=bias<w?-1:1;
    let t=clamp((radius-Math.abs(l))/(radius*.8),0,1);
    bias+=side*Math.max(0,.96-Math.abs(w-bias))*t
   };
   if(visitor&&dist<14){
    away(visitor.x,visitor.z,st.jog?4.25:3.3);
    // Keep a clear corridor between the follow camera and the backpack.
    const ux=cx-visitor.x,uz=cz-visitor.z,l=ux*ux+uz*uz;
    if(l>1.13&&l<95){
     let t=((x-visitor.x)*ux+(z-visitor.z)*uz)/l;
     if(t>.04&&t<.97)away(visitor.x+ux*t,visitor.z+uz*t,2.12)
    }
   }
   for(let [u,v] of present)if(Math.abs(u-x)+Math.abs(v-z)<3)away(u,v,2.6);
   if(Math.abs(bias)>.06&&!ctx.blocked(x+c*bias,z-q*bias,.324,ctx.height(x,z))){x+=c*bias;z-=q*bias}
   if(visitor&&Math.hypot(x-visitor.x,z-visitor.z)<.58)continue;
   fade=1;
   if(visitor&&dist<12&&cam.position.y<5.35){
    const dx=cx-visitor.x,dz=cz-visitor.z,l=dx*dx+dz*dz;
    if(l>.65&&l<92){
     const u=x-visitor.x,v=z-visitor.z,along=(u*dx+v*dz)/l;
     if(along>.012&&along<1.22&&cam.position.y*along<2.57){
      const side=Math.abs(u*dz-v*dx)/Math.sqrt(l);
      fade=clamp((side-.41)/.39,0,1);
      if(fade<=0)continue
     }
    }
   }
   present.push([x,z]);
   if(cam.position.y<2.34&&(x-cx)**2+(z-cz)**2<.91**2)continue;
   const y=st.jog?.151:ctx.height(x,z);
   const phase=st.a0+time*(st.jog?9.3+st.v*.67:st.v*4.45+.33),walk=Math.sin(phase),sz=st.scale;
   const h=y+sz*((st.jog?.059:0)+.022*Math.cos(phase*2));
   const upper=st.jog?.13:.021;
   obj.scale.setScalar(sz);
   stamp(x,h,z,a+.057*walk);
   set(coats,st.tone);set(heads);
   if(st.long)set(hairLong);
   if(st.hat)set(caps,st.hatColor);
   if(st.pack)set(packs);
   for(let {k,arm,fore,hand,thigh,shin,shoe} of limbs){
    const forward=k*walk,lift=Math.max(0,k*Math.cos(phase));
    const legA=-.073-forward*(st.jog?.71:.414)-lift*(st.jog?.35:.12);
    const legB=legA+.116+lift*(st.jog?1.16:.41);
    let X=x+k*.092*c*sz,Y=h+.854*sz,Z=z-k*.092*q*sz;
    stamp(X,Y,Z,a,legA);set(thigh,st.denim);
    const reach=(angle,len)=>{
     let f=-Math.sin(angle)*len*sz;X+=f*q;Z+=f*c;Y-=Math.cos(angle)*len*sz
    };
    reach(legA,.384);stamp(X,Y,Z,a,legB);set(shin,st.denim);
    reach(legB,.359);stamp(X,Math.max(Y,y+.096*sz),Z,a,Math.max(-.21,legB*.34));set(shoe);
    X=x+k*.206*c*sz;Y=h+1.314*sz;Z=z-k*.206*q*sz;
    const ra=forward*(st.jog?.64:.351)+upper,rb=ra-(st.jog?1.24:.33);
    stamp(X,Y,Z,a,ra,k*.089);set(arm,st.tone);
    reach(ra,.277);X+=k*.021*sz*c;Z-=k*.021*sz*q;
    stamp(X,Y,Z,a,rb,k*.069);set(fore,st.tone);set(hand)
   }
   stamp(x,y+.032,z,a,-PI/2);set(shadow)
  }
  for(let o of group.children){
   o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;if(o!==shadow)o.geometry.attributes.passFade.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
 };
 return {group,update,count:students.length}
}
