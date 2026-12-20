
import * as T from 'three';
import {surroundings} from './context.js';
import {PI,rad,TAU,rng,clamp,rot,lerp,roads,paths,lake,outline,bridges,inside,onLine,interp,length} from './campus.js';
import {white,steel,soot,stone,brick,blue} from './buildings.js';
import {vehicle} from './vehicles.js';
import {foliageShader} from './arbor.js';
import {Builder,tint,between,pack} from './mesh.js';
import {canvas,tex,softMap} from './materials.js';
const bronze=0x4c453d,bark=0xa57045;
export function repeat(ctx,name,items,fn,params={}){
 if(!items.length)return;
 const g=new Builder(ctx,name);fn(g);let root=new T.Group();root.name=name;
 const dummy=new T.Object3D(),color=new T.Color();
 for(const [key,b] of Object.entries(g.batches)){
  const mesh=new T.InstancedMesh(pack(b),ctx.materials[key],items.length);
  mesh.receiveShadow=true;mesh.castShadow=!params.flat&&!['glow','ao','paint','emissive'].includes(key);
  mesh.name=name+' · '+key;mesh.userData.mat=key;
  items.forEach(([x,z,y=.035,a=0,s=1,c=0xffffff],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.y=a;
   if(typeof s==='number')dummy.scale.setScalar(s);else dummy.scale.set(...s);
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(c))
  });
  mesh.computeBoundingSphere();root.add(mesh);
 }
 root.userData.staticProp=true;ctx.root.add(root);
 return root
}
function bench(g){
 for(let i=-2;i<=2;i++)g.box(0,i*.126,.459,2.26,.109,.071,bark);
 for(let i=0;i<3;i++)g.box(0,.29,.629+i*.146,2.24,.088,.114,bark);
 for(let s of [-1,1]){
  g.box(.87*s,0,.398,.078,.63,.076,soot);
  g.box(.87*s,.29,.24,.074,.062,.77,soot);
  g.box(.87*s,.014,.09,.06,.54,.59,soot);
  g.box(.87*s,0,.03,.19,.59,.072,soot)
 }
}
function waste(g){
 g.box(0,0,.05,1.15,.54,1.07,0x394a4e);g.box(0,0,1.08,1.24,.63,.091,0x556363);
 for(let k of [-1,1]){
  g.box(k*.273,-.287,.16,.48,.06,.57,k>0?0x558172:0x55798a);
  g.box(k*.273,-.287,.78,.41,.051,.195,0x121d21);
  g.box(k*.273,-.336,.44,.22,.024,.036,white);g.box(k*.273,-.336,.56,.156,.024,.047,white)
 }
}
function lamp(g){
 g.cyl(0,0,.031,.157,.57,0x414a4d,7,.116);
 g.cyl(0,0,.49,.091,5.65,0x5c686c,7,.053);
 g.beam([0,5.43,0],[0,6.33,-.95],.046,steel,5);
 g.beam([0,6.04,.29],[0,6.53,-1.61],.071,0xbac5be,5);
 g.box(0,-1.76,6.44,.53,1.04,.14,0xbbc4c5);
 g.box(0,-1.78,6.39,.46,.89,.064,0xffedc2,'glow')
}
function lampGlow(ctx,lights){
 const c=canvas(128),q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'#fff');g.addColorStop(.21,'#ffffff6b');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(0,0,128,128);
 const halo=new T.Points(new T.BufferGeometry().setFromPoints(lights.map(([x,z,y,a])=>new T.Vector3(x-Math.sin(a)*1.77,6.39+y,z-Math.cos(a)*1.77))),new T.PointsMaterial({size:3.45,color:0xffd88e,depthWrite:false,transparent:true,blending:T.AdditiveBlending,map:tex(c,false)}));
 halo.name='暖光 · 灯晕';
  const group=new T.Group();group.add(halo);group.userData.runtime=true;ctx.root.add(group);
 // Lamp and entrance illumination is evaluated once, with smooth falloff in world space.
 const im=ctx.spill.image,b=im.getContext('2d');
 b.fillStyle='black';b.fillRect(0,0,im.width,im.height);b.globalCompositeOperation='lighter';
 b.scale(im.width/1080,im.height/840);b.translate(600,100);
 function glow(x,z,w,d,v){
  b.save();b.translate(x,z);b.scale(w,d);
  const u=b.createRadialGradient(0,0,0,0,0,1);
  for(let [n,f] of [[0,1],[.17,.881],[.53,.37],[.74,.126],[1,0]])u.addColorStop(n,'rgba(255,255,255,'+(f*v)+')');
  b.fillStyle=u;b.fillRect(-1,-1,2,2);b.restore()
 }
 for(let [x,z,y,a] of lights)glow(x-Math.sin(a)*2,z-Math.cos(a)*2,10.8,10.8,.774);
 for(let [x,z,w,d,v] of [
   [0,25,28,12,.89],[-22,23,8,10,.83],[22,23,8,10,.83],[0,53,15,14,.48],[0,182,14,11,.75],
   [0,214,27,18,.86],[-23,216,14,21,.57],[23,216,14,21,.57],
   [-77,135,14,18,.83],[68,146,18,15,.92],[-108,208,14,14,.67],[97,205,14,9,.86],
   [-289,569,24,15,.95],[-363,443,17,10,.78],[-553,462,13,12,.6],[416,7,12,12,.76],
   [4,473,22,10,.929],[-20,442,14,10,.627],[-128,73,20,12,.49],[287,175,31,16,.68]
 ])glow(x,z,w,d,v);
 for(let x of [-387,-297,-197,-109])glow(x,470,11,10,.77);
 for(let x of [-197,-109])glow(x,446,11,11,.82);
 for(let x=-545;x<-450;x+=12.2)glow(x,448,11,9,.81);
 ctx.spill.needsUpdate=true;
 ctx.glow=()=>{let n=ctx.night.value;group.visible=n>.01;halo.material.opacity=.89*n}
}
function bike(g){
 const steel=0x545b5e,rim=0x1d2729,az=0x4c9398;
 for(let z of [-.59,.59]){
  for(let j=0;j<16;j++){
   const p=a=>[0,.37+Math.cos(a)*.343,z+Math.sin(a)*.343];g.beam(p(j*PI/8),p((j+1)*PI/8),.026,rim,4);
   if(j%2===0)g.beam(p(j*PI/8),[0,.37,z],.006,steel,3)
  }
 }
 for(let [a,b] of [[[0,.37,.59],[0,.92,.37]],[[0,.37,.59],[0,.37,-.04]],[[0,.37,-.04],[0,.92,.37]],[[0,.37,-.04],[0,.88,-.19]],[[0,.37,-.59],[0,.88,-.19]],[[0,.37,-.59],[0,.37,-.04]],[[0,.88,-.19],[0,.79,.38]]])g.beam(a,b,.03,az,5);
 g.box(0,-.18,.872,.25,.25,.077,0x282b28);g.box(0,.37,.93,.65,.06,.059,steel);
}
export function furnishings(ctx){
 let seats=[],bins=[],poles=[],racks=[],R=rng(444);
 for(let s of [-1,1]){
  for(let z of [68,91,110,121,159]){
   seats.push([s*47.26,z,.035,s*PI/2]);
   bins.push([s*47.26,z+2.14,.035,s*PI/2])
  }
  for(let z of [49,75,100,126,152,179,204,228,252,277])poles.push([s*58.93,z,.03,s*PI/2]);
  for(let z of [77.9,96.36,113.2,132,153.2])poles.push([s*8.23,z,.02,s*PI/2]);
  for(let z of [3.18,31.13])poles.push([s*26.13,z,.04,s*PI/2]);
  for(let x=34;x<47;x+=1.34)racks.push([s*x,187.32,.071,.22,1.02]);
 }
 for(let [w,p] of roads){
  if(w<5.8)continue;
  for(let d=13;d<length(p)-2;d+=24.55){
   let [u,v,a]=interp(p,d),s=R()>.47?1:-1;
   let [x,z]=rot(s*(w*.5+1.12),0,u,v,a);
   if(!inside(x,z,outline)||x>-65&&x<65&&z<279||inside(x,z,lake)||ctx.blocked(x,z,.86,.15,1.3,true))continue;
   if(roads.some(([w1,p1])=>p1!==p&&onLine(x,z,p1,w1/2+.6)))continue;
   poles.push([x,z,.032,a+s*PI/2]);
   if(R()<.28&&w>6)bins.push([x+.81*Math.sin(a),z+.81*Math.cos(a),.054,a+s*PI/2])
  }
 }
 for(let [x,z,a] of [[-43,306,PI],[1,307,0],[-120,299,PI],[-157,304,PI],[-247,366,0],[-232,368,0],[-280,273,PI],[-318,342,PI],[-324,336,PI],[-283,562,0],[-296,562,0],[-7,289,PI],[67,248,PI*.78],[-178,151,0],[-162,149,0],[-319,379,0],[-286,231,PI*.75]])seats.push([x,z,.054,a]);
 for(let [x,z,m,a] of [[-77,178,9,0],[-41,198,14,0],[-78,208,10,-PI*.5],[75,182,13,0],[171,128,15,PI*.5],[-250,560,18,0],[-410,465,10,0],[-124,468,13,0],[-170,451,12,0],[-10,450,14,0],[-192,31,9,0],[129,97,11,0],[372,106,12,0]]){
  for(let k=0;k<m;k++){
   let [u,v]=rot(k*.78,0,x,z,a);racks.push([u,v,.09,a+R()*.34,1,0xffffff])
  }
 }
 poles=poles.filter(([x,z])=>!(x>285&&x<303&&z>20&&z<36||x<-90&&x>-121&&z>444&&z<473||x>262&&x<284&&z>166&&z<200||x>-296&&x<-284&&z>538&&z<577||x<-350&&x>-376&&z>439&&z<475||x<-511&&x>-540&&z>445&&z<477||Math.abs(x-115)<4&&Math.abs(z-102)<8));
 bins=bins.filter(([x,z])=>!(x>222&&x<250&&z>163&&z<198||Math.abs(x-115)<7&&Math.abs(z-102)<9||x>-298&&x<-280&&z>543&&z<575||x>265&&x<281&&z>174&&z<203||x>-214&&x<-184&&z>448&&z<480));
 repeat(ctx,'木椅',seats,bench);
 repeat(ctx,'分类回收',bins,waste);
 repeat(ctx,'校园路灯',poles,lamp);
 repeat(ctx,'自行车停放点',racks,bike);
 lampGlow(ctx,poles);
 for(let [x,z,y,a] of seats)ctx.obstacle(x,z,2.22,.66,1.02,a,0,'bench');
 for(let [x,z,y,a] of bins)ctx.obstacle(x,z,1.11,.61,1.26,a,0,'bench');
 for(let [x,z,y,a] of poles)ctx.obstacle(x,z,.2,.2,6.6,a,0,'pole');
 for(let [x,z,y,a] of racks)ctx.obstacle(x,z,.42,1.68,.99,a,0,'bench');
 ctx.set('导视与校门灯柱',g=>{
  for(let s of [-1,1]){
   g.cyl(31.9*s,-4,.022,.4,1.8,0x8d6035,10,.28);
   g.cyl(31.9*s,-4,1.73,.225,8.39,0xc09150,10,.142);
   for(let j=0;j<6;j++){
    let a=j*PI/3;
    g.group(s*31.9,-4,a,b=>{
     b.beam([0,8.72,0],[1.04,9.6,0],.079,0xb28b46,6);
     b.ell(1.04,0,9.91,.2,.21,.51,0xfff1c6,7,4,'glow')
    })
   }
   g.ell(31.9*s,-4,10.66,.33,.31,.63,0xffedc1,8,6,'glow');
  }
  for(let [x,z,a,txt,latin] of [
    [-15,53,0,'弘毅广场','HONGYI SQUARE'],[42,157,0,'图书馆','LIBRARY'],[-60.6,181,0,'文澄楼','WENCHENG HALL'],
    [-246,260,.55,'九洲湖','JIUZHOU LAKE'],[-289,287.3,PI*.5,'九曲桥','JIUQU BRIDGE'],
    [64,296,0,'田径场','STADIUM'],[-58,108,PI*.5,'允明楼','YUNMING HALL'],[58.4,118,PI*.5,'德五楼','DEWU HALL'],[-231,468,0,'学生公寓','RESIDENCE HALLS'],
    [-307,560,0,'学生食堂','DINING HALL'],[82,200,0,'陈毅纪念园','MEMORIAL GARDEN'],[241,174,PI/2,'甲工楼','JIAGONG HALL']
   ]){
    g.group(x,z,a,b=>{
     b.box(0,0,.04,2.69,.53,.24,0x6e6861);
     b.box(0,0,.28,2.39,.28,1.71,0x1b3d49);
     b.box(.91,0,.21,.083,.32,1.92,0xd6b071);
     b.box(.39,0,2,.9,.29,.09,0xb9b7a7);
     b.sign(txt,-.12,-.161,1.09,1.84,.52,0,'#f9f8ec','','sans');
     b.sign(latin,-.12,-.168,.74,1.84,.195,0,'#dcc58e','','latin',500);
     b.boxCollider(0,0,2.51,.4,1.99)
    })
   }
 })
}


export function flowerbeds(ctx){
 const rnd=rng(706);
 let flowers=[],stoneChips=[],pads=[],lotus=[],reeds=[],smallHedges=[];
 const colors=[0xbc213e,0xd53a30,0xf4a331,0xf4d343,0xfb737c,0xfff1da];
 ctx.set('弘毅广场 · 校名石花坛与花境',g=>{
  for(let s of [-1,1]){
   for(let [a,b] of [[69.6,100.63],[105.47,142.6],[147.35,163.5]]){
    let n=Math.round((b-a)/4.76);
    g.box(s*7.36,(a+b)/2,.036,2.21,b-a,.19,0xd2b897);
    g.box(s*7.36,(a+b)/2,.22,2.02,b-a-.14,.26,0x3a642e);
    for(let i=0;i<n;i++){
     const p=a+i*(b-a)/n,q=a+(i+1)*(b-a)/n;
     let col=s===1?i%2:(i+1)%2;
     g.tri([s*6.36,.486,p],[s*8.35,.486,q],[s*6.36,.486,q],colors[col?2:0],'roof');
     g.tri([s*8.35,.486,q],[s*6.36,.486,p],[s*8.35,.486,p],colors[col?0:3],'roof');
     for(let j=0;j<55;j++){
      let u=rnd(),v=rnd();
      flowers.push([s*(6.39+1.92*u),p+(q-p)*v,.48,TAU*rnd(),.66+rnd()*.89,colors[u<v?(col?2:0):(col?0:3)]])
     }
    }
    g.boxCollider(s*7.36,(a+b)/2,2.11,b-a,.51,0,0,'bench')
   }
   g.cyl(s*2.45,54.55,.05,3.13,.23,0xd3bf9d,28,2.87,'solid',.65);
   g.ell(s*2.45,54.55,.53,3.12,2.13,.62,0x639044,16,6,'solid',.11,s+4);
   for(let j=0;j<150;j++){
    let t=TAU*rnd(),r=Math.sqrt(rnd())*.95;
    flowers.push([s*2.45+Math.cos(t)*3.11*r,54.55+Math.sin(t)*2.13*r,.55+.58*Math.sqrt(1-r*r),t,1.16,colors[r<.71?1:3]])
   }
   g.boxCollider(s*2.45,54.55,5.43,3.77,1,0,0,'bench');
   for(let x of [s*26,s*34,s*42])for(let v of [65,162]){
    let z=v+(Math.abs(x)-33)*.31*(v===65?-1:1);
    for(let j=0;j<34;j++)flowers.push([x+rnd()*3.6-1.8,z+rnd()*2-1,.12,rnd()*TAU,1.53,colors[rnd()>.54?3:0]])
   }
   for(let j=0;j<29;j++){
    const t=PI*j/28;flowers.push([7.99*s*Math.cos(t),23.48-1.4*Math.sin(t),.136,t,1.16,0xc92a23]);
    for(let k=0;k<8;k++)flowers.push([s*(j*.268+rnd()*.4),23.18-rnd()*.73,.192,rnd()*6,.86+rnd()*.5,rnd()>.76?0xffcb2c:0xb91423])
   }
   for(let j=0;j<39;j++)smallHedges.push([s*(24.87+j*.58),167+Math.sin(j*.16)*.76,.05,0,[.86,.61+rnd()*.34,1.48],0x548033]);
   for(let j=0;j<28;j++)smallHedges.push([s*(30.9+Math.cos(j*.12)*1.2),.34+j*.66,.05,0,[1.15,.89,1.42],0x52823b]);
  }
  g.box(0,22.86,.09,15.86,1.12,.16,0x426d34);
  g.box(0,22.22,.07,16.08,.15,.16,0x95745c);
  g.ell(34.5,61.5,1.02,2.39,1.19,1.54,0x9d9685,12,6,'stone',.24,7,.7);
  g.sign('弘毅',34.5,60.21,.93,2.44,1.16,0,'#a42b1d');
  g.boxCollider(34.5,61.5,4.55,2.11,2.3);
  for(let j=0;j<115;j++){
   let t=TAU*rnd(),r=1+rnd()*.4;flowers.push([34.5+Math.cos(t)*r*2.4,61.5+Math.sin(t)*r*1.49,.12,t,1.22,colors[rnd()>.5?1:3]])
  }
  for(let [x,z,a,num] of [[-58,149,0,18],[-60,94,0,24],[61,149,0,28],[61,58,0,44],[-180,198,PI/2,38],[68,200,PI/2,22],[112,201,PI/2,23],[153,199,PI/2,23],[-151,303,PI/2,39],[-312,556,PI/2,18],[-283,556,PI/2,14],[-398,407,PI/2,43]]){
   for(let k=0;k<num;k++)smallHedges.push([x+Math.sin(a)*k*.78,z+Math.cos(a)*k*.78,.036,a,[1.56,.68+rnd()*.55,1],k%10<5?0x3d762f:0x698735])
  }
 });
 for(let [x,z,R,n] of [[-268,307,6.5,65],[-243,328,6,78],[-249,343,5,48],[-288,345,12,84],[-232,295,7,56],[-217,338,6,53],[-178,322,8,58],[110,250,5.1,31],[124,236,5.23,36],[85,279,5.51,32],[-362,389,5,19]]){
  for(let j=0;j<n;j++){
   let a=rnd()*TAU,r=R*Math.sqrt(rnd()),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
   if(!inside(X,Z,lake)||bridges.some(([p,w])=>onLine(X,Z,p,w*.5+.29)))continue;
   let s=.56+rnd()*1.1;
   pads.push([X,Z,.105+rnd()*.062,a,s,rnd()<.43?0x749c46:0x519364]);
   if(rnd()<.19)lotus.push([X,Z,.15,a,.6+rnd()*.88,rnd()>.38?0xf46e94:0xffd2d9])
  }
 }
 for(let j=0;j<lake.length;j++){
  let a=lake[j],b=lake[(j+1)%lake.length],d=length([a,b]);
  for(let i=0;i<d;i+=rnd()*2+.5){
   let x=lerp(a[0],b[0],i/d),z=lerp(a[1],b[1],i/d);
   if(bridges.some(([p,w])=>onLine(x,z,p,w*.5+1.1)))continue;
   if(rnd()<.33)stoneChips.push([x,z,.14,rnd()*TAU,.54+rnd(),rnd()>.51?0x83806e:0x9b907d]);
   if(rnd()<.59)reeds.push([x+rnd(),z+rnd(),.04,rnd()*TAU,.36+rnd()*.99,rnd()<.7?0x76923e:0x648853])
  }
 }
 ctx.materials.hedge=foliageShader(ctx);
 repeat(ctx,'灌木篱',smallHedges,b=>{
  b.ell(0,0,.5,1.023,.93,.68,0xc2c7be,9,5,'foliage',.15,11,.38,true);
  const noise=rng(7389);
  for(let i=0;i<35;i++){
   let a=i*2.39996,s=Math.sin(a),c=Math.cos(a),h=Math.sqrt((i+.26)/35),r=Math.sqrt(1-h*h);
   let u=.994*r*s,v=.851*r*c,y=.46+h*.66;
   let dx=c*.39,dz=-s*.39,k=i%3===0?.12:h*.43;
   let dir=[s*r,h,c*r],p=(j,t)=>[u+j*dx+s*t*k,y+t*(.486-.18*h),v+j*dz+c*t*k];
   let x=(i%3)*.25+.002,t=i%5<4?.503:.004;
   let col=tint(0xffffff,1.19+noise()*.58);
   b.face([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],col,[x,t,x+.246,t,x+.246,t+.49,x,t+.49],'hedge',[tint(col,.46),tint(col,.46),col,col],[dir,dir,dir,dir])
  }
 });
 repeat(ctx,'花境 · 四季花',flowers,b=>{
  for(let a of [0,PI*.5]){
   const x=.254*Math.cos(a),z=-.254*Math.sin(a);
   b.quad([x*.87,-.052,z*.87],[-x*.87,-.052,-z*.87],[-x,.315,-z],[x,.315,z],0xffffff,'florets')
  }
  b.quad([-.198,.152,.177],[.203,.178,.177],[.198,.208,-.172],[-.198,.178,-.163],0xffffff,'florets');
 },{flat:true});
 repeat(ctx,'湖石',stoneChips,b=>b.ell(0,0,.086,.74,.51,.49,0xffffff,6,4,'solid',.42,12,.56));
 repeat(ctx,'水草',reeds,b=>{
  for(let j=0;j<13;j++){
   let a=j*2.4,r=rnd()*.55,x=r*Math.sin(a),z=r*Math.cos(a);
   b.tri([x-.066,.01,z],[x*1.75,rnd()*.73+.32,z*1.75],[x+.07,.01,z+.18],0xffffff,'roof')
  }
 },{flat:true});
 repeat(ctx,'荷叶',pads,g=>{
  const point=(a,r)=>[r*Math.cos(a)*(.334+.012*Math.cos(a*7)),.005+.047*r*r+.023*r*Math.sin(a*4),r*Math.sin(a)*.318];
  for(let i=0;i<22;i++){
   const a=i*.272,c=a+.272;
   const A=point(a,.43),B=point(c,.43),U=point(a,1),V=point(c,1);
   let col=tint(0xffffff,.78+.13*Math.cos(a*5));
   g.tri([0,.006,0],B,A,col,'petal',undefined,[0xf7ffe4,col,col]);
   g.quad(A,B,V,U,col,'petal',undefined,[col,col,0xd7dbc9,0xc7dbc2]);
   if(i%2===0)g.tri([0,.009,0],[V[0]*.56,B[1]+.007,V[2]*.56],[B[0]-.014,B[1]+.004,B[2]],0xf6fdba,'petal')
  }
 },{flat:true});
 repeat(ctx,'湖畔荷花',lotus,g=>{
  g.cyl(0,0,-.083,.012,.516,0x71a047,6,.009,'petal');
  for(let j=0;j<15;j++){
   let a=j*2.399;
   g.group(0,0,a,b=>{
    let spread=.209-.109*(j/15),t=.54+.099*(j/15)+.018*Math.sin(j*3.848);
    let width=.094-.038*(j/15);
    const root=[0,.384,.007],L=[-width,.481,spread*.63],R=[width,.481,spread*.63],ridge=[0,.465,spread*.76],tip=[0,t,spread];
    const w=0xfff3da,c=j<9?0xff9699:0xffc2bc,bud=0xf6c3c3;
    b.tri(root,L,ridge,w,'petal',undefined,[bud,w,c]);b.tri(root,ridge,R,w,'petal',undefined,[bud,c,w]);
    b.tri(L,tip,ridge,w,'petal',undefined,[w,0xe44e64,w]);b.tri(R,ridge,tip,w,'petal',undefined,[w,w,0xe44e64])
   })
  }
  g.ell(0,0,.478,.061,.059,.045,0xffec72,9,4,'petal')
 },{flat:true})
}


export function city(ctx){
 const R=rng(87127),cars=[],hedges=[],lots=[];
 ctx.set('校园围墙与车位',g=>{
  const segments=[
   [[-549,-22],[-534,-33],[-375,-22]],[[-361,-22],[-31,1]],[[31,1],[408,-16]],[[424,-15],[421,289],[267,412],[174,488],[5,574],[-168,638],[-312,676],[-445,690],[-561,692],[-561,470]],
   [[-561,451],[-556,180]],[[-556,154],[-551,-22]]
  ];
  for(let p of segments){
   for(let i=1;i<p.length;i++){
    let [a,b]=[p[i-1],p[i]],dist=length([a,b]);
    g.segment(a,b,.01,.39,.54,0x888780);
    g.segment(a,b,.55,.45,.075,0xcec8ba);
    for(let y of [.74,1.19,1.61])g.segment(a,b,y,.09,.08,0x3b514e);
    for(let k=0;k<dist;k+=4.82){
     let [x,z]=interp([a,b],k);
     g.box(x,z,.08,.39,.39,1.87,0xb8ab99);g.box(x,z,1.93,.53,.53,.11,stone)
    }
    g.boxCollider((a[0]+b[0])/2,(a[1]+b[1])/2,.52,dist,2,Math.atan2(b[0]-a[0],b[1]-a[1]))
   }
  }
  for(let [x,z,k,a] of [[-45,244,4,PI/2],[39,267,4,0],[-39,271,4,0],[-217.67,63,7,PI/2],[-231.1,60,8,PI/2],[-204.4,61,8,PI/2],[231,115,6,PI/2],[211,122,6,PI/2],[-513.6,482.5,10,PI/2],[-344,207,8,0],[-317,225,5,0],[196,97,7,0],[322,122,11,0],[-301,364,5,.2],[-522,476,4,PI/2],[-365,534,6,0],[-88,449,3,0]]){
   for(let j=0;j<k;j++){
    let [X,Z]=rot((j-k*.5)*2.82,0,x,z,a);
    if(ctx.blocked(X,Z,1.15,.1,2,true)||inside(X,Z,lake)||roads.some(([w,p])=>onLine(X,Z,p,w/2+2.05))||paths.some(([w,p])=>onLine(X,Z,p,w/2+1.25)))continue;
    g.slab(X,Z,.084,2.78,5.3,0x9a9d97,'paver',3.6,a);
    let [X1,Z1]=rot(1.355,0,X,Z,a);
    g.slab(X1,Z1,.093,.09,5.2,0xfffaea,'paint',0,a);
    if(R()>.34){
      cars.push([X,Z,.091,a+(R()>.5?PI:0),.96,[0xf7f6ed,0x8b9fa8,0x434452,0xb85048,0xdddddf,0x536d85][Math.floor(R()*6)]]);
      ctx.obstacle(X,Z,1.94,4.52,1.67,a,0,'vehicle')
    }
   }
  }
 });
 for(let type of [0,1])repeat(ctx,'停放车辆',cars.filter((_,i)=>+(i%3===1)===type),g=>vehicle(g,type));
 // Context beyond the campus is illustrative and omitted from the model export.
 surroundings(ctx);
}
