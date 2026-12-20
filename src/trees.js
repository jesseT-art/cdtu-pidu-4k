
import * as T from 'three';
import {canvas,tex} from './materials.js';
import {islets,PI,lerp,TAU,rad,rot,rng,clamp,inside,onLine,distSq,roads,paths,bridges,lake,outline,length,interp} from './campus.js';
import {Builder,pack,tint,between,rgb} from './mesh.js';
import {speciesKeys,plantModel,distantModel,foliageShader} from './arbor.js';
function plant(ctx){
 let rnd=rng(21911),count=0,spatial=new Map();
 const sport=ctx.marks.filter(m=>['sport','track','pool'].includes(m.kind));
 function grow(x,z,h=9,species='canopy',force=false,spacing=3.85,aspect=1){
  let trunk=!['grove','scrub','purple'].includes(species);
  if(!force&&(
    Math.abs(x)<35&&z<39||x>-52&&x<13&&z>345&&z<357||x>8&&x<57&&Math.abs(z-357+x*.578)<6||x>-211&&x<-179&&z>368&&z<376||
    x>-235&&x<-196&&z>40&&z<77||x<-484&&x>-555&&z>455&&z<507||
    z>326&&z<481&&x<-33&&x>-58||x>-20&&x<21&&z>457&&z<529||
    x>-491&&x<-447&&z>508&&z<580||x>251&&x<410&&z>99&&z<172||
    x>-237&&x<-74&&z>569&&z<608||
    x>-426&&x<-61&&z>441&&z<484&&[-387,-297,-196,-109].some(u=>Math.abs(u-x)<11)
  ))return;
  if(sport.some(m=>inside(x,z,m.poly))||bridges.some(([p,w])=>onLine(x,z,p,w/2+1.32)))return;
  if(!force){
   if(!inside(x,z,outline)||inside(x,z,lake)||ctx.blocked(x,z,trunk?1.34:.49,.1,1.8,true))return;
   if(roads.some(([w,p])=>onLine(x,z,p,w/2+1.84))||paths.some(([w,p])=>onLine(x,z,p,w/2+.71))||bridges.some(([p,w])=>onLine(x,z,p,w/2+1)))return;
   let u=Math.floor(x/5),v=Math.floor(z/5);
   for(let a=u-1;a<=u+1;a++)for(let j=v-1;j<=v+1;j++){
    let t=spatial.get(a*1024+j);if(t&&t.some(q=>(x-q[0])**2+(z-q[1])**2<spacing**2))return
   }
  }
  const k=Math.floor(x/5)*1024+Math.floor(z/5);if(!spatial.has(k))spatial.set(k,[]);spatial.get(k).push([x,z]);
  let a=rnd()*TAU,scale=h/10,S=scale*aspect*(.88+rnd()*.32);
  let variation=.81+rnd()*.47;
  ctx.trees.push({x,z,h,kind:species,angle:a,sx:S,sy:scale,sz:S*(.88+.23*rnd()),r:variation*(.91+rnd()*.19),g:variation,b:variation*(.9+rnd()*.21)});
  // Leave the axes of the entries open, including the approach to the canteen.
  if((x<-42&&x>-47&&z>66&&z<73.2)||(x>237&&x<252&&z>117.14&&z<144.93&&h>7)||(x>66&&x<104&&z>462&&z<495&&h>6)||(x>-86&&x<-51&&z>315&&z<349&&h>7)||(x>-396&&x<-330&&z>366&&z<411&&h>7.1)||(x>-441&&x<-403&&z>584&&z<632)||(Math.abs(x)>37.6&&Math.abs(x)<52.3&&z>(x<0?120.4:127)&&z<151.1)||(x>229&&x<245.2&&z>163.6&&z<187.4&&h>5.74)||!force&&(
    x>257&&x<284&&z>214&&z<234||x>-560&&x<-535&&z>451&&z<472||x>-36&&x<-13&&z>446&&z<475||x>-549&&x<-515&&z>537&&z<582||x>275&&x<317&&z>18&&z<38||x>47&&x<70&&z>136&&z<152||x>-75&&x<-51&&z>122&&z<148||x>-219&&x<-192&&z>182&&z<212||x>87&&x<108&&z>167&&z<193||x>-112&&x<-80&&z>76&&z<94||x>-114&&x<-96&&z>179&&z<207||
    x>240&&x<365&&z>173&&z<220||x>-302&&x<-280&&z>534&&z<571||
    x>-375&&x<-353&&z>440&&z<469||x>103&&x<127&&z>91&&z<122||
    x<-445&&x>-553&&z>444&&z<471||x>250&&x<411&&z>19&&z<34||
    x>321&&x<352&&z>80&&z<115||x>-214&&x<-166&&z>440&&z<477||
    x>-458&&x<-420&&z>517&&z<549||x<-110&&x>-128&&z>21&&z<44||
    x>-99&&x<-60&&z>31&&z<69||x>-433&&x<-401&&z>0&&z<32||
    x>192&&x<222&&z>86&&z<117||x<-142&&x>-220&&z>553&&z<571
  )){
   ctx.trees.pop();return
  }
  if(x>-70&&x<-64&&z>352&&z<363&&h>14){
    const t=ctx.trees[ctx.trees.length-1];t.sx*=.37;t.sy*=.58;t.sz*=.36;t.h*=.58;t.kind='ash'
  }
  if(trunk&&inside(x,z,outline))ctx.obstacle(x,z,.38*scale+.028,.38*scale+.028,h*.42,0,0,'tree');
  count++
 }
 // The paired rows on the central lawn are trimmed, not a random forest.
 for(let s of [-1,1]){
  for(let z of [73.6,82.6,91.7,98,108.6,118.4,128.4,137.5,150.4,159.4])grow(s*15.64,z,4.98+rnd()*.58,'canopy',true,3,.89);
  for(let z=51;z<=194;z+=9.5){
   if(Math.abs(103-z)<4||Math.abs(145-z)<4||Math.abs(z-191)<7)continue;
   grow(43.87*s,z,12.4+rnd()*4.04,rnd()<.16?'gold':'ash',true,4,1.06);
  }
  for(let z=11;z<170;z+=8.2)if(Math.abs(z-34)>5&&Math.abs(z-82)>4&&Math.abs(z-134)>7&&Math.abs(z-103)>5)grow(60.1*s,z,12.15+rnd()*4.82,rnd()<.18?'gold':'canopy',false);
  for(let j=0;j<12;j++){
   let x=(24+rnd()*22)*s,z=168+rnd()*17;
   grow(x,z,9.53+rnd()*6.4,j%4===0?'pine':'canopy',false,4.05);
  }
  for(let i=0;i<10;i++){
   grow(s*(35.56+i%2*8.5),8+i*2.12,7.7+rnd()*4.5,i%3!==0?'cypress':'ash',false,3.1)
  }
  for(let j=0;j<28;j++){
   let z=6+rnd()*24,x=(32+rnd()*24)*s;
   grow(x,z,9.5+rnd()*5,j%8===0?'flower':'canopy',false,3.55)
  }
  for(let z=56;z<=66;z+=4.91)grow(s*(46-(z-55)*1.02),z,1.85+rnd()*1.05,'scrub',true);
  for(let x=27;x<46;x+=2.1)grow(x*s,164.8,2+rnd(),'scrub',true);
  for(let z of [208.52,216.46])grow(s*19.7,z,11.12,z<210?'ash':'canopy',true,4,.92);
  for(let k of [0,1])grow(s*(19.82+k*5.1),199.59-k*2.17,13+2*k,'canopy',true,4,.94);
  for(let z of [204,208.7,213.3,218.2])grow(s*16.5,z,2.14,'scrub',true);
 }
 for(let [x,z,h,k] of [[-70,116,7.8,'ash'],[-69,153,8.77,'gold'],[-60,152,6,'ash'],[-73,118,7.2,'gold'],[-208,146,8,'flower'],[-188,150,7.5,'ash'],[107,221,6.9,'flower'],[86,213,5.65,'cypress'],[72,208,10.84,'ash'],[123,208,9.78,'ash'],[89,218,7.33,'ash'],[114.5,218,5.9,'ash'],[153.2,227.7,8.8,'willow'],[132,226.3,4.74,'scrub']])grow(x,z,h,k,true);
 for(let [w,p] of roads){
  if(w<5.3)continue;
  for(let s of [-1,1]){
   for(let l=3+rnd()*3;l<length(p)-3;l+=7.2+rnd()*3.7){
    let [u,v,a]=interp(p,l),d=(w/2+2.93+rnd()*1.04)*s;
    let x=u+d*Math.cos(a),z=v-d*Math.sin(a);
    if((Math.abs(x)<68&&z<207)||(z>139&&z<267&&x>69&&x<160)||(x>85&&x<286&&z>260&&z<406)||(x<-444&&z>470)||(x>-419&&x<-345&&z>570))continue;
    grow(x,z,7.94+rnd()*4.06,rnd()<.1?'gold':rnd()<.05?'flower':rnd()<.45?'ash':'canopy')
   }
  }
 }
 for(let k=0;k<lake.length;k++){
  let a=lake[k],b=lake[(k+1)%lake.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  let ux=(b[1]-a[1])/d,uz=(a[0]-b[0])/d;
  for(let u=0;u<d;u+=2.8+rnd()*1.8){
   let offset=1.5+rnd()*3.3;
   let x=lerp(a[0],b[0],u/d)+ux*offset,z=lerp(a[1],b[1],u/d)+uz*offset;
   let small=rnd()<.57;
   if(x>72&&x<155&&z>200&&z<271)continue;
   grow(x,z,small?2.4+rnd()*3.4:6.99+rnd()*4.9,small?'scrub':rnd()<.59?'willow':'canopy',false,small?1.99:4.91)
  }
 }
 for(let [x,z,rx,rz] of islets){
  grow(x,z,9.33,'willow',true);
  for(let k=0;k<10;k++){
   const a=k*TAU/10;
   grow(x+.64*rx*Math.cos(a),z+.54*rz*Math.sin(a),k%3?3.15:6.87,k%3?'scrub':'willow',true)
  }
 }
 const zones=[
  [-562,0,-532,447,185],[-499,114,-383,179,58],[-374,45,-265,170,82],[-449,192,-283,385,175],[-438,377,-263,429,72],[-190,184,-152,297,49],
  [-260,131,-232,259,41],[-269,41,-181,85,23],[-273,262,-164,305,26],[-48,267,60,312,74],[49,201,77,279,23],[151,198,201,241,52],
  [179,33,237,169,105],[215,196,412,267,157],[276,218,417,356,147],[262,282,350,356,65],[67,403,171,521,106],[-175,332,69,440,124],
  [-276,354,-209,451,85],[-431,449,-15,556,202],[-366,624,-240,686,42],[-440,656,-228,690,47],[-551,493,-529,659,75],[-553,40,-416,145,69],
  [-309,312,-217,381,39],[-292,235,-242,306,34],[18,235,120,319,26],[-298,361,-251,390,25],[255,23,402,129,39],[-553,685,-399,697,19],
  [-364,1,-270,174,392],[-329,-6,-48,26,215],[43,0,245,24,208],
  [-550,26,-394,380,333],[-543,180,-287,425,326],[-436,360,-238,411,175],
  [-242,205,-51,301,210],[-455,456,-59,550,342],[-242,352,-62,441,170],
  [-457,453,-73,474,131],[-422,539,-77,566,166],[-416,405,-42,454,245],
  [160,40,239,187,125],[234,95,365,126,72],[252,218,409,372,420],
  [60,259,290,493,324],[-204,638,-42,656,58],[-237,62,-51,194,193],
  [58,29,166,185,229],[-117,29,-53,136,72],[-531,455,-439,557,103],
  [-191,277,-126,305,38],[-45,264,-15,294,31],[-301,302,-180,369,125]
 ];
 for(let [x1,z1,x2,z2,num] of zones)for(let i=0;i<num;i++){
  let x=x1+(x2-x1)*rnd(),z=z1+(z2-z1)*rnd(),v=rnd();
  if((x>65&&x<299&&z>220&&z<454)){
   let dx=x-196,dz=z-330;
   if(Math.abs(.853*dx-.522*dz+13)<65&&Math.abs(.522*dx+.853*dz)<95)continue
  }
  if((x<-293&&x>-430&&z>567)||(x<-446&&x>-528&&z>475)||(x<-75&&x>-241&&z>563&&z<641))continue;
  grow(x,z,8.91+rnd()*7.3,v<.092?'pine':v<.143?'gold':v<.16?'flower':v<.54?'ash':'canopy')
 }
 // Outer tree belt and distant massing.
 for(let j=0;j<outline.length;j++){
  let p=[outline[j],outline[(j+1)%outline.length]],d=length(p);
  for(let k=4;k<d;k+=6+rnd()*3.8){
   let [x,z,a]=interp(p,k);
   if(Math.abs(x)<36&&z<58||x<-547&&[166,459].some(v=>Math.abs(z-v)<11)||x>409&&z<24)continue;
   grow(x-Math.cos(a)*6.5,z+Math.sin(a)*6.5,8.89+rnd()*6.7,'canopy',false,4.7);
   if(z>143&&x>-547){
    for(let n=0;n<2;n++){
     let m=15+rnd()*26;
     grow(x+Math.cos(a)*m,z-Math.sin(a)*m,14+rnd()*11,'grove',true)
    }
   }
  }
 }
 // A line of small courtyard trees and weeping willows along the south bank of the labs.
 for(let [x,z,h,t] of [[215,196,9.33,'ash'],[227,196.6,12.37,'willow'],[249,202.2,8.57,'willow'],[261.7,204.31,6.49,'willow'],[283.3,201.9,12.44,'willow'],[288.8,198.4,8.86,'ash'],[313.7,196.6,9.46,'willow'],[335.6,196.1,10.63,'willow'],[351.1,196.2,8.74,'willow'],[371.7,203.5,11.1,'willow'],[392,216.4,8.2,'willow'],[329.8,209,9.1,'ash'],[345.7,219.1,7.53,'willow']]){
  if(!inside(x,z,lake)&&!ctx.blocked(x,z,.57)&&!roads.some(([w,p])=>onLine(x,z,p,w/2+.9)))grow(x,z,h,t,true,3.2)
 }
 for(let i=0;i<13;i++){
  let x=244.7+i*7.53,z=180.12-i*.19;
  if(x>256&&x<287||ctx.blocked(x,z,.64))continue;
  grow(x,z,4.23+rnd()*2.4,'ash',true,2.5,.66);
 }
 // Mature trees form a second line along the main avenue and at the library wings.
 for(let s of [-1,1]){
  for(let j=0;j<17;j++){
   let x=s*(38.37+rnd()*2.5),z=55.4+j*6.64;
   if(Math.abs(z-103)<3||Math.abs(z-145)<3||z>127&&z<140)continue;
   grow(x,z,9.4+rnd()*3.54,j%3?'canopy':'ash',false,4.28,1.02)
  }
  for(let [x,z,h] of [[27.4,199.8,14],[33.3,202.1,12],[40.8,201.5,13.1],[44.1,207.25,17.51],[45.2,214.5,12.2],[37.1,169.5,14]]){
   grow(s*x,z,h,'canopy',false,3.62)
  }
  for(let i=0;i<36;i++)grow((67+rnd()*43)*s,9+rnd()*16,13+rnd()*7.83,i%4?'ash':'canopy',false,3.6);
 }
 // Broad tree groups flank the forecourt and screen the lower wings of the library.
 // This row uses a separate sequence so tuning it does not move any off-axis trees.
 for(let s of [-1,1]){
  for(let k=0;k<11;k++){
   const x=s*(15.74+k*2.79),z=173.6+(k*7%13);
   grow(x,z,14.67+(k*7%39)*.118,k%4===2?'ash':'canopy',false,2.72,1.21);
  }
  for(let k=0;k<7;k++)grow(s*(18.19+3.9*k),169.25+k%3,11.6+(k*5%7),k%3===0?'pine':'ash',false,2.18,1.21);
  for(let k=0;k<4;k++)grow(s*(32.8+k*.31),2.2+4.33*k,10.8+k*2.37,k%2?'pine':'ash',true,2.56,.79);
 }
 for(let i=0;i<120;i++)grow(-610+rnd()*1130,-63-rnd()*17,11+rnd()*8,rnd()<.2?'ash':'canopy',true);
 for(const [x,z,h] of ctx.outerTrees||[])grow(x,z,h,'grove',true);
 return grow
}

export function vegetation(ctx){
 const grow=plant(ctx);
 // Small planted groups between the student centre and the water.
 for(let [x,z,h,k] of [[-381.84,405.2,6.4,'canopy'],[-370.24,406.3,5.1,'willow'],[-366.07,402.2,6.01,'canopy'],[-337.5,405.6,5.37,'ash'],[-331.74,407.24,6.39,'canopy'],[-85.94,333.1,6,'flower'],[-79.7,351,4.889,'pine'],[-384.4,402.1,3.81,'cypress']]){
  if(!inside(x,z,lake)&&!ctx.blocked(x,z,.75)&&!roads.some(([w,p])=>onLine(x,z,p,w/2+.66)))grow(x,z,h,k,true,3.2,.86)
 }
 // Pink flowering trees, shrubs and mounded planting along the path to Hall 6.
 // Secondary planting is added after the seeded woodland so that its layout is stable.
 for(const [x,z,h,kind,width] of [
  [-95.71,339.47,7.25,'flower',.924],[-88.85,339.94,4.22,'ash',.661],[-108.42,339.61,6.88,'ash',.76],
  [-125.81,339.91,9.9,'flower',.92],[-72.68,347.45,8.929,'ash',.45],[-73.52,362.52,5.65,'flower',.73],
  [-119.01,339.92,7.69,'ash',.561],[-83.31,339.63,6.05,'pine',.575],
  [-64.49,344.83,5.68,'ash',.51],[-62.33,57.64,5.998,'ash',.6],
  [-68.48,121.47,10.969,'cypress',.87],[-68.33,149.02,10.87,'cypress',.85]
 ])if(!ctx.blocked(x,z,.65)&&!roads.some(([w,p])=>onLine(x,z,p,w/2+.2)))grow(x,z,h,kind,true,2.6,width);
 const bed=rng(77186);
 for(const [X,Z,xStep,zStep,N,H] of [
  [-130.34,340.41,.81,.008,58,1.26],[-124.9,341.23,.731,.012,29,.73],[-73.89,344.97,.003,.78,12,1.32],
  [-66.83,40.23,0,.89,13,1.55],[-64.44,108.24,0,.81,15,1.47],
  [-64.52,151.02,0,.79,15,1.56],[-412.33,612.96,.07,.806,6,1.04],[-412.45,604.54,.04,-.789,5,1.37],
  [244.806,150.51,.034,.85,29,1.88],[245.13,176.56,.708,-.024,16,.91],[324.26,173.77,.884,-.029,11,.92]
 ]){
  for(let i=0;i<N;i++){
   const x=X+i*xStep+(bed()-.5)*.39,z=Z+i*zStep+(bed()-.5)*.39,h=H*(.79+.31*bed());
   if(ctx.blocked(x,z,.13)||roads.some(([w,p])=>onLine(x,z,p,w/2+.21)))continue;
   ctx.trees.push({x,z,h,kind:'scrub',angle:bed()*TAU,sx:.136+bed()*.08,sy:h*.129,sz:.132+bed()*.035,r:.7+bed()*.32,g:.65+bed()*.22,b:.674+bed()*.12})
  }
 }
 const batch=new T.Group();batch.name='行道树与园林';
 ctx.materials.leaf=foliageShader(ctx);
 ctx.materials.canopyFar=foliageShader(ctx,true);
 let pools=[],all=ctx.trees;
 const dummy=new T.Object3D();
 const prototypes={};
 for(const [j,species] of speciesKeys.entries()){
  let arr=all.filter(v=>v.kind===species);if(!arr.length)continue;
  let variants=[];
  for(let level=0;level<=2;level++){
   let meshes=level===0?distantModel(species):plantModel(species,level,112+j);
   let result=Object.entries(meshes).map(([name,g])=>{
    const mesh=new T.InstancedMesh(g,ctx.materials[name],arr.length);
    mesh.name=species+'-'+level+'-'+name;mesh.frustumCulled=false;mesh.count=0;
    mesh.castShadow=true;mesh.userData.mat=name;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    let t=Array.from({length:arr.length},()=>[.9,.9,.9]).flat();
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(t),3).setUsage(T.DynamicDrawUsage);
    batch.add(mesh);return mesh
   });
   variants.push(result)
  }
  for(let t of arr){
   dummy.position.set(t.x,t.y??-.03,t.z);dummy.rotation.y=t.angle;
   dummy.scale.set(t.sx,t.sy,t.sz);dummy.updateMatrix();t.mat=dummy.matrix.clone();t.color=new T.Color(t.r,t.g,t.b)
  }
  pools.push({variants,arr});prototypes[species]=variants.map(set=>Object.fromEntries(set.map(m=>[m.userData.mat,m.geometry])));
 }
 ctx.root.add(batch);ctx.treePrototypes=prototypes;ctx.treeGroup=batch;
 const last=new T.Vector3(1e4,0,0),forward=new T.Vector3(),dir=new T.Vector3();
 const f=new T.Frustum(),mat=new T.Matrix4(),sphere=new T.Sphere();
 let lastMode=-1;
 ctx.cull=(camera,quality=1,shadow=false)=>{
  const p=camera.position;camera.getWorldDirection(dir);
  if(!shadow&&quality===lastMode&&p.distanceToSquared(last)<4&&forward.dot(dir)>.9987)return;
  lastMode=shadow?-1:quality;last.copy(p);forward.copy(dir);
  mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);f.setFromProjectionMatrix(mat);
  const high=quality===2?67:quality===1?38:23,mid=quality===2?202:quality===1?132:85;
  for(const {arr,variants} of pools){
   for(let list of variants)for(let obj of list)obj.count=0;
   for(let t of arr){
    let dist=Math.hypot(t.x-p.x,t.z-p.z,p.y);
    if((shadow&&t.kind==='grove')||shadow==='local'&&dist>201)continue;
    if(!shadow){
     sphere.center.set(t.x,t.h*.51,t.z);sphere.radius=18+t.h*.89;
     if(!f.intersectsSphere(sphere)||dist>(p.y<80&&quality===0?462:1450))continue
    }
    let k=dist<high&&t.kind!=='grove'?2:dist<mid&&t.kind!=='grove'?1:0;
    if(shadow)k=shadow==='local'&&dist<78?1:0;
    for(let obj of variants[k]){
     obj.setMatrixAt(obj.count,t.mat);obj.setColorAt(obj.count,t.color);obj.count++
    }
   }
   for(let list of variants)for(let obj of list){
    obj.visible=obj.count>0;
    if(obj.visible){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
   }
  }
 };
 return grow
}

