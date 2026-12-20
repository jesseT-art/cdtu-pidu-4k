
import {PI,TAU,rad,rng,rot,footprints,boxPoly} from './campus.js';
import {block,hip,doors,panels,white,steel,stone,brick,blue,soot} from './buildings.js';
const rand=rng(214);
export {dorms} from './residences.js';
function housingBlock(g,x,z,w,d,angle=0){
 block(g,x,z,w,d,6,'home',{a:angle,story:3.24,doorside:'back',pitch:1.92,accent:rand()>.5?0x8a9386:0x998679});
 g.group(x,z,angle,q=>{
  for(let i=0;i<Math.round(w/19);i++){
   let X=((i+.5)/Math.round(w/19)-.5)*w;
   q.box(X,d/2+.21,.04,3.85,1.26,20,0xc4b9ab);
   panels(q,X,d/2+.89,2.8,1.77,16.39,'windows',1,5,PI);
   q.box(X,d/2+.82,2.56,4.18,1.82,.22,0x707c76);
   q.box(X,d/2+.88,.08,2.4,.16,2.37,0x3f544e);
  }
 })
}
export function living(ctx){
 ctx.set('生活区 · 学生食堂',g=>{
  g.group(-289.68,595.44,0,b=>{
   block(b,0,0,80.76,47.66,3,'amber',{story:4.57,doorside:'back',kind:'life'});
   b.box(0,-24,.13,26.1,3.07,14.81,0xb16b4c,'faience');panels(b,0,-25.58,.23,22.9,13.22,'glass',7,3);
   doors(b,0,-25.63,.1,16,4.18);b.box(0,-26.16,4.15,28,4,.35,white);
   b.boxCollider(0,-24,26.14,3.12,15);b.sign('学生食堂',0,-25.73,10,9,2,0,'#ffedbd','#973f2a');
   for(let i=-4;i<=4;i++)b.box(3*i,-27.65,.12,.33,.33,4.12,white);
   for(let x of [-21,22])for(let j=-1;j<=1;j++){
    b.box(x,j*8.3,13.88,13.8,2.89,.41,0x959787);
    b.slab(x,j*8.3,14.32,13,2.57,0x516c7f,'glass')
   }
  });
  g.slab(-291,632,.041,77,22,0x868582,'paver',6);
  block(g,-287,636.98,10.96,12.23,1,'cream',{air:false,story:4.18,kind:'life'});
  hip(g,-287,636.98,4.39,11.56,13.04,.77,0x46658f,.81);
 });
 ctx.set('西肆商业街 · 校园服务',g=>{
  for(let [x,z] of [[-541.1,423.8],[-509,427],[-489.8,428.3],[-459,430]]){
   block(g,x,z,13.68,31.58,3,'street',{story:3.69,pitch:3.61,kind:'life',doorside:'back'})
  }
  for(let x of [-525.5,-475])block(g,x,426,20.9,13.5,2,'cream',{story:4.07,pitch:1.88,kind:'life'});
  let shops=['西肆','书店','茶饮','面馆','咖啡','校园超市','文具','花店'];
  for(let j=0;j<8;j++){
   let x=-542.3+j*12.21,z=444.34,w=11.91;
   let c=[0x943e2e,0x3f6268,0x518363,0xab5036,0xaf764f,0x627753,0x317977,0x8b543d][j];
   g.box(x,z,.1,w,7,5.89,0xe3d9c8,'limestone');g.boxCollider(x,z,w,7,6);g.mark(x,z,w,7,0,'life');
   panels(g,x,z+3.54,.23,11.14,3.4,'glass',4,1,PI);
   g.box(x,z+3.76,3.87,w,.85,1.6,c);g.sign(shops[j],x,z+4.22,4.03,5.87,1.26,PI,'#fff3cf','','sans');
   g.quad([x-5.85,3.91,z+3.81],[x+5.85,3.91,z+3.81],[x+5.85,3.09,z+5.53],[x-5.85,3.09,z+5.53],c,'roof');
   for(let k=-2;k<=2;k++)g.box(x+k*2.22,z+5.49,2.93,1.14,.07,.22,0xf2e3c9)
  }
  block(g,-417.94,429.74,18.88,29.48,3,'cream',{doorside:'back',kind:'life',pitch:1.77});
  block(g,-401.73,437.7,13.66,13.65,3,'cream',{doorside:'back',kind:'life',pitch:1.03});
  g.box(-413,443,3.32,30.5,3,1.45,0x8a4032);g.sign('学生服务中心',-413,444.56,3.5,10.44,1.13,PI);
 });
 ctx.set('学生活动中心',g=>{
  // Two pitched wings turn their gable ends towards the lake. Building and
  // shoreline are independent geometry. Glazed bays stand proud of the wall.
  const tile=0x524f4a,stucco=0xedece6,bar=0x3d4647,lime=0xeeeade;
  const roof=(b,w,d,y,rise)=>{
   for(let s of [-1,1]){
    const l=w*.5*s,r=d*.5;
    b.quad([l,y,r],[l,y,-r],[0,y+rise,-r],[0,y+rise,r],tile,'roof',[0,0,d/4.89,0,d/4.89,w/9.1,0,w/9.1]);
    b.box(l,0,y-.204,.234,d+.168,.196,lime);
    b.box(l,0,y-.032,.17,d+.163,.141,0x605e55);
    for(let k of [-1,1]){
     b.beam([l,y-.13,k*r],[0,y+rise-.147,k*r],.174,0xe6decb,4);
     b.beam([l,y+.049,k*r],[0,y+rise+.029,k*r],.107,0x5c5b54,6)
    }
   }
   b.box(0,0,y+rise-.159,.253,d+.849,.31,tile);
   b.box(0,0,y+rise+.043,.198,d+.71,.147,0x747064)
  };
  for(let x of [-380.1,-344.6])g.group(x,428.4,0,b=>{
   b.box(0,0,.089,13.75,33.984,12.95,stucco,'faience',.856);
   b.boxCollider(0,0,13.77,34.02,15.749);b.mark(0,0,13.771,34.01,0,'life');
   b.box(0,0,.094,13.827,34.22,.552,0x878780,'granite');
   b.profile([[-6.87,12.977],[0,15.959],[6.87,12.977]],0,33.985,stucco);
   roof(b,15.128,35.573,12.974,3.289);
   for(let s of [-1,1]){
    b.group(0,0,-s*PI/2,c=>{
     for(let i=0;i<3;i++){
      const y=1.162+4.238*i;
      panels(c,0,-6.949,y,32.41,2.869,'windows',10,1);
      c.box(0,-6.999,y-.114,32.5,.183,.143,lime)
     }
     for(let i=-5;i<=5;i++)c.box(3.247*i,-6.978,.52,.471,.252,12.17,stucco,'limestone')
    })
   }
   for(let side of [0,PI])b.group(0,0,side,c=>{
    for(let j of [-1,1]){
     const X=j*4.96;
     for(let y of [1.34,5.53,9.646]){
      c.wall(X,-17.06,y,1.85,2.336,0x415154,'windowPane');
      for(let k of [-1,0,1])c.box(X+.931*k,-17.123,y,.077,.103,2.362,0xe3e4e1);
      c.box(X,-17.122,y+1.769,1.896,.124,.072,0xebefed);
      c.box(X,-17.113,y-.089,1.982,.175,.123,white)
     }
     c.box(j*3.671,-17.231,.31,.567,.622,11.945,lime)
    }
    if(side===0){
     c.box(0,-17.355,.106,6.897,1.412,10.918,bar);
     c.boxCollider(0,-17.466,6.925,1.32,11.054);
     c.wall(0,-18.091,.524,6.77,10.351,0x28524c,'windowPane');
     for(let k of [-1,1])c.wall(3.467*k,-17.479,.48,1.208,10.512,0x254d4b,'windowPane',-k*PI/2);
     for(let i=0;i<10;i++)c.box((i-4.5)*.758,-18.148,.409,.073,.127,10.617,bar);
     for(let y of [.663,3.12,4.352,6.71,8.181,9.681,10.908])c.box(0,-18.148,y,6.927,.157,.111,bar);
     c.box(0,-17.508,11.016,7.021,1.462,.193,0x96948d,'aluminium')
    }else panels(c,0,-17.134,1.17,6.175,9.62,'windows',2,3);
    for(let j=-1;j<=1;j++){
     c.wall(j*1.23,-17.037,11.786,.767,1.391,0x434746,'windowPane');
     c.box(j*1.23,-17.089,12.816,.795,.117,.057,0xdce1e0)
    }
   })
  });
  g.group(-362.38,425.44,0,b=>{
   b.mark(0,0,21.93,12.968,0,'life');
   b.box(0,0,.129,21.95,12.962,12.64,stucco,'faience');
   b.boxCollider(0,0,21.875,12.899,15.08);
   b.group(0,0,PI/2,q=>roof(q,14.25,22.844,12.97,2.884));
   panels(b,0,-6.512,.85,21.75,7.44,'windows',7,2);
   b.wall(0,-6.544,8.774,21.511,3.745,0x414141,'windowPane');
   b.box(0,-6.879,8.684,21.975,1.027,.219,lime);
   b.box(0,-7.34,8.922,21.915,.124,.89,0x56463b,'wood');
   for(let j=-3;j<=3;j++)b.box(j*3.552,-7.122,.277,.424,1.111,12.63,stucco);
   doors(b,0,6.519,9.763,7.392,2.622,PI)
  });
  g.cyl(-362.62,431,.07,10.62,9.43,0xdadad3,32);
  g.cyl(-362.62,431,9.45,11.06,.55,white,32);
  for(let i=0;i<15;i++){
   let a=(i+.5)/15*PI-PI/2;
   g.group(-362.62+Math.sin(a)*10.59,431+Math.cos(a)*10.59,a,b=>{
    panels(b,0,.08,.78,2.19,8.11,'glass',1,2,PI,0xc9e0df);b.box(1.08,.1,.09,.16,.22,9.33,white)
   })
  }
  g.boxCollider(-362.62,432.22,18.4,18.11,10.1);
  g.sign('学生活动中心',-362.62,441.91,4.14,10.3,1.63,PI,'#f1ead2','#4c6460')


 });
 ctx.set('西区 · 生活服务与停车区',g=>{
  // The campus guide shows a hospital here, but recent imagery shows open space.
  // Model the narrow west-side service strip and parking, no assumed hospital block.
  block(g,-552.2,482.6,5.34,29.1,1,'cream',{kind:'life',air:false,doorside:'east',story:3.9});
  g.slab(-535.8,483.11,.041,45.62,34.6,0xc6c4b5,'paver',4.3);
  g.slab(-513.1,482.6,.053,13.26,34.83,0x6a6c6f,'road',5);
  for(let x of [-546,-537.9,-529.8,-521.7,-513.6])for(let j=0;j<=11;j++)g.slab(x,467.2+j*2.83,.072,5.17,.083,0xfff8e4,'paint');
  for(let s of [-1,1]){
   g.box(-529+s*3.7,468.4,.08,.15,.16,3.15,steel);
   g.box(-529+s*3.7,468.4,2.61,.81,.17,.85,0x356496);
   g.sign('P',-529+s*3.7,468.28,2.74,.53,.53,0,'#fff','','sans')
  }
 });
 ctx.set('教工住宅 · 西区',g=>{
  for(let i=24;i<=38;i++){
   let p=footprints['2.'+i];let [a,b]=p[0], [u,v]=p[1],len=Math.hypot(u-a,v-b);
   let x=p.reduce((n,p)=>n+p[0],0)/4,z=p.reduce((n,p)=>n+p[1],0)/4,ang=Math.atan2(a-u,b-v);
   let width=Math.max(...p.map(([a,b])=>Math.hypot(x-a,z-b)))*2;
   if(i===38){x=-394.5;z=353.8;ang=.213}
   else ang=i===26||i>=35?.225:i===24?-.091:-.023;
   housingBlock(g,x,z,Math.sqrt(Math.max(100,width*width-14**2)),14.11,ang)
  }
  housingBlock(g,-427.5,34.3,53.41,12.13,-.025);
  // The stands of mature trees west of the academic block have no visible row of flats.
 });
 ctx.set('北侧临街楼群 · 交流中心片区',g=>{
  block(g,-502.7,-11,21.81,19.7,4,'street',{a:-.06,doorside:'back',kind:'life'});
  block(g,-463.8,-10.7,30.64,20.2,4,'public',{a:-.06,doorside:'back',kind:'life'});
  block(g,-420.12,-5.1,50.1,16.87,4,'public',{a:-.06,doorside:'back',kind:'life'});
  block(g,-424.2,-.18,48.3,11.9,1,'cream',{a:-.06,base:0,story:4.48,air:false,kind:'life'});

  for(let j=0;j<8;j++){
   let x=-446+5.21*j;
   g.box(x,5.94+.06*(x+423),.1,.41,.4,4.53,white);
  }
 });
 ctx.set('生活区 · 东南侧低层配套',g=>{
  // Light-roofed buildings beside the last residential court. Their use is unconfirmed.
  g.group(78,477,.536,b=>{
   b.slab(0,0,.041,49,45,0xbab9af,'paver',6);
   for(let [u,v,w,d] of [[-2,-17,42,6.42],[-6,-6,31,6],[-7,6,29,6],[.8,18,43,6.41]]){
    block(b,u,v,w,d,1,'cream',{air:false,doorside:'front',story:3.4,kind:'life'});
    hip(b,u,v,3.6,w+.75,d+.6,.73,0x5f82ab,.95)
   }
   block(b,19,0,6,28.9,1,'cream',{air:false,story:3.45,kind:'life'});
   hip(b,19,0,3.68,6.71,29.9,1,0x6484a7,.6)
  })
 })
}