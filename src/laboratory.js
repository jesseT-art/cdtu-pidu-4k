
// Horizontal bands and folded screens of the two lakeside teaching buildings.
import {PI} from './campus.js';
export function laboratory(b,block,panels,doors){
 b.group(-31.65,11,0,q=>{
  const W=88.32,D=30.1,high=25.25;
  q.mark(0,0,W,D);q.boxCollider(0,0,W-.88,D-.86,high);
  q.box(0,0,.06,W-1.02,D-1.66,4.41,0x842d1d,'faience',.686);
  q.box(0,0,4.49,W,D,high-4.46,0x4e565c,'solid',.73);
  for(let a of [0,PI,PI/2,-PI/2])q.group(0,0,a,o=>{
   const long=Math.abs(Math.sin(a))<.1,w=long?W:D,d=long?D:W;
   const n=long?31:11,dX=w/n,z=-d/2;
   if(long){
    o.box(0,z+.69,.09,w-1,.43,4.32,0xa84528,'faience',.71);
    panels(o,a===0?-3.8:-3.22,z+.445,.27,w*.681,4.13,'reading',18,1,0,0x898e90);
    for(let i=0;i<11;i++)o.box((i-5)*8.38,z+.044,.1,.71,1.52,4.43,0xa34729,'faience',.64);
    if(a===PI)doors(o,9.4,z+.35,.09,5.7,3.17)
   }else{
    panels(o,0,z+.72,.42,w-2,3.75,'reading',6,1,0,0x868989);
    for(let i=-1;i<2;i++)o.box(i*7.85,z+.15,.08,.57,1.29,4.36,0x9a462a,'faience');
   }
   for(let j=0;j<5;j++){
    let y=4.66+j*4.06;
    panels(o,0,z-.068,y+.25,w,2.71,'reading',n*.64,1,0,long?0x424948:0x494e51);
    o.box(0,z-.131,y+2.96,w,.22,1.32,0x4a5155,'aluminium');
    o.box(0,z-.208,y+2.84,w,.1,.113,0xa6adae,'aluminium');
    o.box(0,z-.098,y+.177,w,.091,.134,0x323740)
   }
   // Projecting anodised aluminium panels, each with three folded vertical sections.
   for(let i=0;i<n;i++){
    let px=(i+.49-n/2)*dX;
    let fine=a===0&&Math.abs(px)<10.43,A=fine?.209:dX*(i%10===1?.492:.567);
    o.box(px,z-.323,4.51,A,.345,20.55,0xf4f6f6,'aluminium',.957);
    if(!fine)for(let k of [-1,1]){
     o.box(px+k*A*.205,z-.507,4.52,.036,.058,20.39,0xbec7ca,'aluminium');
     o.box(px+k*A*.47,z-.562,4.52,.058,.154,20.62,0xf8fafa,'aluminium')
    }
   }
   for(let y of [4.46,12.731,25.11]){
    o.box(0,z-.35,y-.08,w+2.04,1.51,.212,0xdad7c1,'aluminium');
    o.box(0,z-1.016,y-.152,w+2.14,.173,.078,0x7f7869);
    o.box(0,z-1.096,y+.096,w+2.15,.076,.058,0xf7f5e3)
   }
  });
  q.slab(0,0,25.34,W+1.33,D+.87,0x918e87,'paver',5.1);
  for(let s of [-1,1]){
   q.box(0,(D/2+.16)*s,25.34,W+1.01,.29,.47,0xcdc6b7);
   q.box((W/2+.19)*s,0,25.34,.32,D+.71,.47,0xd0c9bc);
   q.box(s*30,-7,25.37,9.15,5.64,1.69,0xbfc0bb);
   q.box(s*30,-7,27.06,9.64,6.08,.17,0xdddcd3);
  }
  for(let i=0;i<24;i++)q.box(i*3.39-39.13,0,25.35,.07,D-1,.088,0xbbb9ae);
  q.box(-9.4,D/2+.58,3.27,11.79,.87,1.1,0x913b20);
  q.sign('甲工楼',-9.41,D/2+1.068,3.295,6.37,1.15,PI,'#ffedc3');
  q.slab(-9.4,D/2+3.47,.068,18.5,7.14,0xd3d4d1,'tile',4.61);
  for(let s of [-1,1])for(let x of [-30.12,20.19,36.27]){
   q.slab(x,s*(D*.5+1.12),.077,13.47,1.82,0x7d974d,'turf',2.33)
  }
 });
 block(b,21.48,11.6,23,10.1,3,'modern',{base:5.38,story:4.32,air:false});
 b.group(55.3,-1,0,q=>{
  const W=46,D=56.4,H=41.72;
  q.box(0,0,.03,W,D,H,0xdedfdc,'limestone',.72);
  q.boxCollider(0,0,W+.48,D+.49,H);q.mark(0,0,W,D);
  for(let a of [PI,0,PI*.5,-PI*.5])q.group(0,0,a,d=>{
   let long=Math.abs(Math.sin(a))>.6,w=long?D:W,z=long?-W/2:-D/2;
   const west=a>1.48&&a<1.75,front=a===PI;
   const vis=west?w-.26:front?23.48:w-2.62,mid=front?11.23:0;
   d.box(mid,z-.05,.19,vis,.66,H-.36,0x293039,'solid',.64);
   for(let j=0;j<10;j++){
    let y=.43+j*4.115;
    panels(d,mid,z-.47,y,vis,3.84,'glass',Math.floor(vis/2.64),1,0,west||front?0xa3abae:0xcbd7d5);
    d.box(mid,z-.47,y+2.96,vis,.12,1.12,0x515b63,'aluminium');
    d.box(mid,z-.53,y+2.94,vis,.11,.093,0x96a0a3);
   }
   let bars=Math.floor(vis/(front||west?1.29:1.54));
   for(let i=0;i<=bars;i++){
    let x=mid+(i/bars-.5)*vis;
    d.box(x,z-.493,.13,front?.128:west?.139:.51,.613,H+.17,0xe2e6e5,'aluminium')
   }
   if(front){
    d.box(-11.81,z-.22,.11,22.37,.91,H,0xe9e8df,'limestone');
    panels(d,-14.4,z-.732,1,15.89,39.35,'windows',6,10,0,0xe5e2d8);
    for(let j=0;j<=6;j++)d.box(-22.31+2.651*j,z-.74,.31,.36,.47,40.02,0xf7f6ec);
    for(let j=0;j<9;j++)d.box(-3.74,z-.81,1.1+j*4.24,.59,.23,2.79,0x505a65);
   }
   d.box(0,z-.4,H,w+2.01,1.45,.37,west?0x29313b:0xd0d4d3);
   d.box(0,z-.4,.11,w+.74,.9,.42,0x75706b)
  });
  for(let s of [-1,1])q.box(s*8.62,-5,H,8.14,20,1.06,0xacada9);
  q.slab(0,0,H+.47,W+.27,D+.77,0x9c9d98,'paver',5.5);
  q.sign('甲工楼',0,-29.28,31,8.82,2.68,0,'#f9b441','#3d5057')
 })
}
