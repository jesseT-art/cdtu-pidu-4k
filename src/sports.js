
import {PI,TAU,rad,rot,rng,boxPoly} from './campus.js';
import {white,steel,stone,coveredRoof,stairFlight,panels,doors} from './buildings.js';
import {railing} from './ground.js';
import {repeat} from './detail.js';
import {tint} from './mesh.js';
const paint=0xfff7d9,net=0xe4e4dc;
function line(g,x,z,w,d,y=.167,col=paint){g.slab(x,z,y,w,d,col,'paint')}
function soccer(g,x,z,L,W,s=1){
 g.group(x,z,0,b=>{
  let w=W*.5,d=L*.5;
  // Adjacent strips share their edges, so shallow views cannot expose a backing plane.
  for(let j=0;j<16;j++){
   const start=j*L/16-d-(j===0?2.5*s:0),end=(j+1)*L/16-d+(j===15?2.5*s:0);
   b.slab(0,(start+end)*.5,.139,W+3*s,end-start,j%2?0x609b5e:0x78ab63,'turf',6);
  }
  line(b,0,0,W,.135*s);
  b.ring(0,0,.173,9.1*s,9.1*s,.14*s,paint,60,0,TAU,'paint');
  b.disk(0,0,.171,.22*s,.22*s,paint,12,'paint');
  for(let k of [-1,1]){
   line(b,0,d*k,W,.14*s);line(b,w*k,0,.14*s,L);
   line(b,0,(d-16.5*s)*k,40.3*s,.14*s);line(b,0,(d-5.5*s)*k,18.3*s,.14*s);
   b.disk(0,(d-11*s)*k,.171,.25*s,.25*s,paint,12,'paint');
   b.ring(0,(d-11*s)*k,.174,9.1*s,9.1*s,.14*s,paint,18,k===1?PI+.65:.65,k===1?TAU-.65:PI-.65,'paint');
   for(let h of [-1,1]){
    line(b,h*20.15*s,(d-8.25*s)*k,.14*s,16.5*s);
    line(b,h*9.15*s,(d-2.75*s)*k,.14*s,5.5*s);
    b.box(h*3.66*s,d*k,.12,.15,.16,2.44*s,white);
    b.beam([h*3.66*s,.12,(d+1.79*s)*k],[h*3.66*s,.12+2.44*s,d*k],.067,white,6);
    b.boxCollider(h*3.66*s,d*k,.16,.16,2.62*s,0,0,'pole');
    b.cyl(w*h,d*k,.14,.041,1.46,white,6);
    b.box(w*h+.25,d*k,1.23,.51,.04,.36,0xf36030)
   }
   b.box(0,k*d,.12+2.44*s,7.48*s,.151,.16,white);
   for(let j=0;j<=22;j++){
    let X=(j-11)*7.32/22*s;b.beam([X,.15,k*(d+1.8*s)],[X,2.43*s+.12,d*k],.017,net,3)
   }
   for(let j=0;j<9;j++)b.box(0,(d+(1-j/9)*1.81*s)*k,.16+j*2.42*s/9,7.32*s,.03,.03,net)
  }
 })
}
export const field=[196,330,.5498];
export function athletics(ctx){
 ctx.set('田径场 · 八道跑道与足球场',g=>{
  g.group(...field,q=>{
   let radius=36.52,straight=84.34,outer=radius+9.76;
   q.slab(0,0,.054,101,187,0x427858,'field',6);q.mark(0,0,100,184,0,'track');
   for(let k of [-1,1])q.disk(0,k*straight/2,.077,outer+.9,outer+.9,0xb35141,84,'field');
   q.slab(0,0,.078,2*outer+1.8,straight,0xb35141,'field');
   for(let k of [-1,1])q.disk(0,k*straight/2,.087,radius,radius,0x387458,80,'field');
   q.slab(0,0,.09,radius*2,straight+.12,0x387458,'field');
   for(let j=0;j<=8;j++){
    let r=radius+j*1.22;
    for(let s of [-1,1]){
     line(q,s*r,0,j===0?.18:.079,straight,.108);
     let angle=s===1?0:PI;
     q.ring(0,s*straight/2,.108,r,r,j===0?.18:.076,paint,56,angle,angle+PI,'paint')
    }
   }
   for(let j=0;j<=7;j++){
    line(q,-radius-1.22*(j+.5),straight/2-j*3.84,1.22,.1,.118);
    line(q,radius+1.22*(j+.5),-straight/2+j*3.84,1.22,.1,.118)
   }
   for(let k of [-1,1]){
    line(q,k*(radius+4.95),k*straight*.5,9.74,.17,.117);
    q.slab(0,k*69,.112,15,4.5,0x548f80,'field');
    q.slab(17*k,k*60,.107,7.44,5.43,0x408797,'field')
   }
   soccer(q,0,0,105,68);
   for(let s of [-1,1])for(let r of [-1,1]){
    let x=s*48,z=80*r;
    q.cyl(x,z,.09,.28,21.8,0x688085,8,.17);
    q.box(x,z,21.66,6.43,.41,2.69,0x6d7478);
    for(let j=0;j<7;j++)for(let f=0;f<3;f++)q.box(x+(j-3)*.87,z-r*.24,21.96+.77*f,.67,.12,.59,0xfff8d8,'glow');
    q.boxCollider(x,z,.65,.65,22,0,0,'pole')
   }
  })
 });
 const seats=[];
 ctx.set('田径场 · 张拉膜看台',g=>{
  g.group(...field,q=>{
   const concrete=0xe5e2db,frame=0x8b9194,steel=0x666e77;
   const letters={
    C:['0111110','1100011','1100000','1100000','1100000','1100011','0111110'],
    D:['1111100','1100110','1100011','1100011','1100011','1100110','1111100'],
    T:['1111111','1111111','0011100','0011100','0011100','0011100','0011100'],
    U:['1100011','1100011','1100011','1100011','1100011','1100011','0111110']
   };
   const zone=[['C',40.53],['D',23.24],['T',-23.24],['U',-40.53]];
   // In the public face-on photographs the lower stand spells CD / TU in yellow.
   // Individual chair shells are instanced. No poster or event image is used.
   function chair(x,z,y,col){
    let [X,Z]=q.xy(x,z);
    seats.push([X,Z,y,q.a,1,col])
   }
   q.mark(-61.37,0,22.24,110,0,'civic');
   q.box(-69.16,0,.059,6.57,109.86,5.873,0xc3c3bf,'limestone');
   q.boxCollider(-69.16,0,6.577,109.86,5.963);
   for(let side of [-1,1]){
    q.box(-69.171,side*54.78,.054,6.687,.53,6.184,concrete);
    q.boxCollider(-59.81,55.06*side,15.14,.257,6.629,0,0,'railing')
   }
   // Each bank has a stepped solid base. The access aisle between them is level.
   for(let bank=0;bank<2;bank++){
    const X=bank?-60.218:-51.052,H=bank?3.067:.082,d=.873,r=.366,count=8;
    for(let j=0;j<count;j++){
     const x=X-j*d,h=(j+1)*r+H;
     q.box(x,0,.078,d+.011,109.533,h-.078,concrete,'solid',.876);
     for(let side of [-1,1])q.box(x,54.692*side,.081,d+.017,.366,h+.37,0xe9e4dd);
     for(let [letter,z] of zone){
      let K=28;
      for(let i=0;i<K;i++){
       const Z=z+((K-1)*.5-i)*.552,entry=bank&&j<4&&Math.abs(Math.abs(Z)-36.843)<1.76;
       if(entry)continue;
       let col;
       if(!bank){
        const yellow=j>0&&letters[letter][7-j][Math.floor(i/4)]==='1';
        col=yellow?0xf4d575:j===0?0xc0d3da:0x67a1cd
       }else col=j===7?0xf1f1ed:j<=1?0xb9d1e0:j===2?0x99bfd7:0x6aa1cc;
       chair(x+.016,Z,h,col)
      }
     }
     if(bank)for(let i=-23;i<=23;i++)chair(x,.501*i,h,j<3?0xe4b8c1:0xca8198);
     else if(j<7){
      for(let s of [-1,1])for(let i=0;i<6;i++)chair(x,s*(9.427+i*.511),h,0xe0a8b4)
     }
     for(let z of [-51,-31.865,-13.878,13.878,31.865,51]){
      q.box(x+.206,z,h-r,d*.521,1.59,r*.54,0xc3c0ba,'granite');
      q.box(x-.234,z,h-r*.5,d*.521,1.59,r*.52,0xd7d3ce,'granite')
     }
    }
    let [a,b]=q.xy(X-(count-1)*d*.5,0);
    ctx.surface(a,b,109.719,count*d+.126,q.a-PI/2,H+.233,H+r*count)
   }
   q.box(-58.693,0,.081,2.254,109.84,2.988,0xe3dfd9);
   let [a,b]=q.xy(-58.693,0);ctx.surface(a,b,109.86,2.284,q.a-PI/2,3.089);
   for(let s of [-1,1]){
    // Recessed openings and stair entrances between the seating sections.
    const z=36.843*s;
    q.box(-60.092,z,3.075,1.152,3.624,2.08,0xece9e5,'limestone');
    q.box(-59.486,z,3.075,.149,2.61,1.91,0x464847);
    q.box(-60.177,z,5.009,2.104,4.046,.253,concrete);
    q.boxCollider(-60.102,z,1.263,3.73,5.281);
    q.sign(s===1?' 1 ':' 2 ',-59.381,z,4.193,.492,.509,-PI/2,'#e6f7ff','#37618d','latin');
    q.box(-51.189,s*8.279,.091,.6,.329,2.277,0xece8dd);
    for(let x of [-57.99,-51.109]){
     q.beam([x,x<-54?3.889:1.253,15.844*s],[x,x<-54?3.889:1.253,49.373*s],.039,0xc2c7cc,6);
     for(let j=0;j<16;j++)q.cyl(x,(15.84+j*2.227)*s,x<-54?3:.309,.038,.935,0xb9c1c4,6);
    }
   }
   // Rear concourse, parapet and press rail.
   q.box(-71.682,0,5.883,.91,106,1.819,0xdcdcd7,'limestone');
   panels(q,-72.147,0,2.511,102,.814,'windows',22,1,PI/2);
   q.box(-71.567,0,7.604,1.315,106.493,.214,0xf2efec);
   q.box(-63.669,0,6.036,.444,36.937,3.038,0x952e3a);
   q.sign('从成工出发　向成功迈进',-63.398,0,6.269,35.171,2.579,-PI/2,'#ffefd0','','kai');
   for(let z of [-18.22,-6,6,18.22])q.box(-63.847,z,5.12,.259,.274,4.252,0xbec7cb);
   // A continuous tensioned membrane with a higher pair of central ribs.
   const spans=[-55.4,-41.51,-27.65,-13.88,-2.46,2.46,13.88,27.65,41.51,55.4];
   const depth=u=>-71.549+21.414*u;
   function truss(z,u){
    let centre=1-Math.min(1,Math.abs(z)/55.4);
    return 12.674+.902*u+2.93*centre*centre-.83*Math.sin(u*PI)
   }
   function pt(z,u,v=0){return [depth(u),truss(z,u)+v,z]}
   for(let [i,z] of spans.entries()){
    q.cyl(-68.897,z,5.896,.207,7.766,0xd6d7d2,12,.145);
    q.boxCollider(-68.897,z,.4,.39,14.267);
    q.beam([-71.25,6.493,z],pt(z,.323,-1.017),.122,frame,8);
    q.beam([-68.897,7.117,z],pt(z,.147,-.918),.112,frame,7);
    for(let j=0;j<10;j++){
     let u=j/10,v=(j+1)/10,drop=t=>-.567-1.458*(1-t*t);
     q.beam(pt(z,u),pt(z,v),.105,steel,6);
     q.beam(pt(z,u,drop(u)),pt(z,v,drop(v)),.092,frame,6);
     q.beam(pt(z,u,j%2?0:drop(u)),pt(z,v,j%2?drop(v):0),.051,steel,5);
     if(j%2===0)q.beam(pt(z,u),pt(z,u,drop(u)),.042,steel,5)
    }
    if(i===spans.length-1)continue;
    let next=spans[i+1],width=next-z;
    const p=(u,v)=>{
     const bend=Math.sin(Math.PI*v),deep=(1.047+.256*Math.sin(u*PI))*bend*width/13.8;
     return [depth(u)+(.57-u)*1.622*bend,truss(z,u)*(1-v)+truss(next,u)*v-.24-deep,z+width*v]
    };
    for(let j=0;j<12;j++)for(let k=0;k<12;k++){
     const A=p(j/12,k/12),B=p(j/12,(k+1)/12),C=p((j+1)/12,(k+1)/12),D=p((j+1)/12,k/12);
     q.quad(A,B,C,D,0xeceeef,'canopy');
     if(j===0)q.beam(A,B,.054,0x979c9f,5);
     if(j===11)q.beam(D,C,.069,0x878b91,5)
    }
    for(let j=0;j<=3;j++)q.beam(pt(z,j/3,-1.738),pt(next,j/3,-1.738),.045,frame,5);
    q.beam(pt(z,0,-1.689),pt(next,.59,-1.724),.032,0x626976,4);
    q.beam(pt(next,0,-1.689),pt(z,.59,-1.724),.032,0x626976,4);
   }
  })
 });
 repeat(ctx,'田径场座椅',seats,b=>{
  b.box(.037,0,.028,.424,.493,.135,0xffffff,'solid',.52);
  b.box(-.157,0,.136,.063,.487,.248,0xffffff,'solid',.77);
  b.box(-.185,0,.383,.054,.425,.041,0xffffff)
 })
}

function hoops(g,x,z,a,bg){
 g.group(x,z,a,b=>{
  b.slab(0,0,.11,17.66,30.71,bg,'field');
  b.ring(0,0,.133,1.79,1.79,.09,paint,34,0,TAU,'paint');
  line(b,0,0,15,.08,.139);
  for(let k of [-1,1]){
   b.slab(0,k*11.1,.121,4.9,5.8,0x2f69a8,'field');
   line(b,k*7.5,0,.093,28,.137);line(b,0,k*14,15,.09,.14);
   line(b,0,k*8.2,4.91,.09,.14);
   line(b,k*2.45,-11.09,.09,5.81,.14);line(b,k*2.45,11.09,.09,5.81,.14);
   let a=k===-1?0:PI;
   b.ring(0,k*8.2,.134,1.81,1.81,.09,paint,24,a,a+PI,'paint');
   b.ring(0,k*12.2,.138,6.72,6.72,.09,paint,40,a,a+PI,'paint');
   for(let m of [-1,1])line(b,m*6.77,k*13.1,.09,1.81,.14);
   b.box(0,k*15.24,.1,.34,.35,3.6,0x1c6456);b.box(0,k*13.87,3.52,.24,2.78,.2,0x236b53);
   b.box(0,k*12.56,3.11,1.89,.134,1.23,0xf8f5e9);b.box(0,k*12.44,3.19,1.72,.12,1.07,0x99c4cb);
   b.ring(0,k*12.17,3.19,.24,.24,.06,0xe95825,18,0,TAU,'paint');
   for(let l=0;l<8;l++){
    let t=l*TAU/8;b.beam([Math.cos(t)*.18,2.83,12.17*k+Math.sin(t)*.18],[Math.cos(t)*.23,3.17,12.17*k+Math.sin(t)*.23],.016,net,3)
   }
   b.boxCollider(0,15.24*k,.47,.92,3.62,0,0,'pole')
  }
 })
}
function courtFence(g,p,h=3.48){
 for(let j=1;j<p.length;j++){
  let [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(x-u,z-v)/4.67);
  for(let i=0;i<=n;i++)g.cyl(x+(u-x)*i/n,z+(v-z)*i/n,.07,.067,h,0x32675f,5);
  for(let i=0;i<=9;i++)g.beam([x,.31+i*.346,z],[u,.31+i*.346,v],i===9?.053:.018,0x46776e,4);
  g.boxCollider((x+u)/2,(z+v)/2,.12,Math.hypot(x-u,z-v),h,Math.atan2(u-x,v-z),0,'railing')
 }
}
function tennis(g,x,z){
 g.group(x,z,0,q=>{
  q.slab(0,0,.112,17.7,33.16,0x455f86,'field');
  q.slab(0,0,.121,10.97,23.77,0x40577e,'field');
  for(const k of [-1,1]){
   line(q,0,k*11.89,11,.073,.157);
   line(q,0,k*6.4,8.23,.065,.16);
   line(q,k*5.49,0,.074,23.81,.157);
   line(q,k*4.12,0,.078,23.81,.157);
   q.cyl(6.4*k,0,.13,.053,1.09,0x2e5654,5);
   q.beam([6.4*k,1.2,0],[0,1.057,0],.031,white,5);
   for(let j=0;j<9;j++)q.beam([6.4*k,.198+j*.112,0],[0,.19+j*.097,0],.013,0x434242,4)
  }
  line(q,0,0,.072,12.9,.159);
  q.boxCollider(0,0,12.88,.105,1.19,0,0,'railing');
 })
}
function dome(ctx){
 ctx.set('西区 · 气膜馆',g=>g.group(-548.06,635.9,0,b=>{
  const d=99.8,w=32.72;
  b.slab(0,0,.048,w+2,d+4,0xc0b9a3,'tile',4);
  b.box(0,0,.07,w,d,1.56,0xc5d3d6);
  b.boxCollider(0,0,w,d,15.31);b.mark(0,0,w,d,0,'civic');
  // Long fabric vault, curved end caps and narrow reinforced seams.
  const point=(u,v)=>{
   const a=PI*(u-.5),r=Math.sin(Math.max(0,Math.abs(v)-.82)*PI/.36);
   return [Math.sin(a)*(1-.048*r)*w*.5,1.55+13.85*Math.cos(a)*(1-.12*r),d*.5*v];
  };
  for(let i=0;i<32;i++){
   let a=i/32,k=(i+1)/32;
   for(let j=0;j<22;j++){
    const p=j/11-1,q=(j+1)/11-1;
    b.quad(point(a,p),point(a,q),point(k,q),point(k,p),i<3||i>=29?0x89a2ab:0xf1f2eb,'canopy');
    if(j%2===0)b.beam(point(a,p),point(k,p),.045,0xd1dddc,4)
   }
   for(let f of [-1,1]){
    b.tri([0,1.54,f*d/2],point(a,f),point(k,f),0xe5e9e4,'canopy');
    b.beam(point(a,f),point(k,f),.057,0xd0d6d7,4);
   }
  }
  b.box(0,-d/2-1,.09,11.27,4.8,3.96,0x97acb3);
  b.box(0,-d/2-1,4.05,11.75,5.61,.18,white);
  b.boxCollider(0,-d/2-1,11.31,4.8,4.1);
  doors(b,0,-d/2-3.61,.12,7.51,3.12);
  b.sign('气膜馆',0,-d/2-3.78,3.37,5.69,1.18,0,'#ffffff','#35557c','sans');
  for(let v of [-31,33]){
   b.box(w*.5+.81,v,.07,2.43,4.5,2.6,0xd4d7d7);
   b.boxCollider(w*.5+.81,v,2.43,4.51,2.64);
   doors(b,w*.5+2.06,v,.11,2.87,2.36,-PI/2)
  }
 }))
}
export function westSports(ctx){
 ctx.set('南侧运动中心 · 篮球场',g=>{
  for(let j=0;j<8;j++)hoops(g,-226.35+j*19.05,587.26,0,j%2?0x518ec2:0x548fbb);
  for(let j=0;j<4;j++)hoops(g,-226.35+j*19.05,618.05,0,0x4a8cbd);
  g.mark(-159.48,587.13,152.38,31.06,0,'sport');g.mark(-197.31,618,76.73,31.22,0,'sport');
  courtFence(g,[[-236,570],[-236,634.8],[-157.2,634.8]]);
  courtFence(g,[[-155.2,604.3],[-83.7,604.3],[-83.7,572]]);
  for(let x of [-235,-197,-159,-121,-83])for(let z of [569,603.04]){
   g.cyl(x,z,.08,.12,8,steel,7);g.box(x,z,7.8,1.46,.44,.78,steel);
   g.box(x,z+.26,7.87,1.23,.15,.53,0xf9ecc5,'glow')
  }
 });
 dome(ctx);
 ctx.set('西区 · 足球场与球网',g=>{
  g.slab(-485.81,632.63,.056,79.5,113.75,0xa8513f,'field');
  g.slab(-485.81,632.63,.079,73.07,107.43,0x447a49,'turf',5);
  g.mark(-485.81,632.63,74.5,111.52,0,'sport');
  soccer(g,-485.81,632.63,100.49,64.52,.95);
  courtFence(g,[[-526.59,577],[-526.59,689.4],[-445.18,689.4],[-445.18,667]]);
  courtFence(g,[[-445.18,657],[-445.18,576],[-492,576]]);
  courtFence(g,[[-501,576],[-526.59,576]]);
 });
 ctx.set('西区 · 室外球场',g=>{
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)hoops(g,-490.06+i*18.78,j?556.26:524.6,0,j%2?0x468dc2:0x548ac1);
  g.mark(-470.7,540.43,56.3,62.8,0,'sport');
  for(let i=0;i<2;i++)tennis(g,-542.36+18.46*i,526);
  tennis(g,-542.36,560.4);
  g.mark(-533.16,526,36.66,33.46,0,'sport');g.mark(-542.36,559.92,18.17,33.31,0,'sport');
  courtFence(g,[[-500,518],[-500,573.45],[-441.8,573.45],[-441.8,556]]);
  courtFence(g,[[-441.8,547],[-441.8,508.5],[-500,508.5]]);
  courtFence(g,[[-515,522],[-515,508],[-552.9,508],[-552.9,578.37],[-545.62,578.37]]);
 });
 ctx.set('游泳池',g=>{
  g.slab(-386.5,624.34,.06,64.88,92.7,0xe4ded4,'tile',3.12);
  g.mark(-372.3,609.47,25.3,50.27,0,'pool');g.mark(-384.04,657.36,49.96,24.43,0,'pool');
  for(let [x,z,w,d,n] of [[-372.3,609.47,25.3,50.27,10],[-384.04,657.36,49.96,24.43,8]]){
   g.box(x,z,.071,w+1.45,d+1.44,.16,white);g.slab(x,z,.24,w,d,0x358c98,'paver',4.5);
   g.boxCollider(x,z,w+.2,d+.2,1.9,0,0,'pool');
   g.group(x,z,n===10?0:PI/2,q=>{
    for(let j=1;j<n;j++){
     let u=(j/n-.5)*25;
     for(let i=-12;i<=12;i++)q.box(u,i*2,.247,.082,2,.046,Math.abs(i)>=10?0xe96f5d:i%2?0xffebc5:0x6394b4)
    }
    for(let j=0;j<n;j++)for(let k of [-1,1]){
     let u=((j+.5)/n-.5)*25;
     q.box(u,k*25.54,.23,.48,.66,.33,0x6f878d);
     q.box(u,k*25.54,.56,.58,.72,.08,white)
    }
   })
  }
  // The long western block is separate from both open pools. The façade is
  // reconstructed from an entrance photograph. Orientation follows the approach
  // from the western campus road, since the pools fill the opposite frontage.
  g.group(-401,608.7,PI/2,b=>{
   const cement=0xcacac8,window=0xe8e9e4,under=0xaba79b,level=3.762;
   b.mark(0,0,49.88,16.91,0,'life');
   b.box(0,.31,.067,49.86,16.29,9.79,cement,'solid',.853);
   b.boxCollider(0,.31,49.9,16.36,9.866);
   b.box(0,.254,9.802,50.04,16.73,.33,0xb4b3ae,'granite');
   b.slab(0,.19,10.151,49.26,15.82,0x73726d,'paver',5.319);
   b.box(0,-8.063,3.26,50.18,1.467,1.59,0xcccac4);
   b.box(0,-8.098,4.793,49.93,1.594,.158,0xeae9e3);
   b.box(0,-8.106,3.182,49.94,1.569,.113,0xbab7ab);
   for(let bay=-3;bay<=3;bay++){
    const x=bay*7.134;
    b.box(x,-8.167,8.476,7.086,1.991,1.917,cement,'solid',.86);
    b.box(x,-8.292,8.422,7.094,1.79,.064,under);
    b.box(x,-8.226,10.359,7.092,1.996,.067,0xe4e4de);
    b.box(x,-7.873,4.922,6.994,.121,3.59,0x434e47,'windowPane');
    for(let j=-5;j<=5;j++)b.box(x+j*.69,-8.014,4.855,j%5===0?.092:.049,.115,3.644,window);
    for(let y of [4.911,5.596,5.73,6.937,8.303])b.box(x,-8.022,y,7.119,.139,.071,window);
    if(bay!==0){
     b.wall(x,-7.888,.94,6.447,1.978,0x596561,'windowPane');
     for(let j=-4;j<=4;j++)b.box(x+.807*j,-7.941,.923,.072,.126,1.986,window);
     for(let j of [.921,2.468,2.915])b.box(x,-7.953,j,6.601,.108,.079,window);
     b.box(x,-7.957,.843,6.722,.163,.101,0xe6e6e0)
    }else{
     b.box(x,-7.93,.087,4.36,.369,3.037,0x4b514b);
     b.wall(0,-8.169,.308,3.86,2.489,0x333e39,'windowPane');
     for(let i=-2;i<=2;i++)b.box(i*.961,-8.201,.272,.063,.112,2.52,0x99998d);
     b.box(0,-8.207,2.379,3.91,.153,.069,0xafafa7)
    }
   }
   b.sign('游泳池',0,-8.879,3.379,5.373,1.36,0,'#963e32');
   for(let s of [-1,1]){
    b.box(s*24.656,-8.018,.078,.63,1.36,8.491,cement);
    // Stair parapets rise away from the central door. An upper landing
    // and continuous walkable ramps support both directions.
    b.group(8.43*s,-10.328,s*PI/2,c=>{
     const f=-4.191,t=4.1;
     stairFlight(c,0,f,2.614,t-f,level,22,0xbab7ac);
     for(let k of [-1,1]){
      const x=k*1.425;
      c.group(x,f,PI/2,q=>q.profile([[0,.081],[0,.997],[f-t,4.54],[f-t,.08]],0,.291,cement));
      c.boxCollider(x,0,.29,t-f,4.54);
      c.beam([x,.988,f],[x,4.54,t],.048,0xebebe4,4);
      c.beam([x,1.251,f],[x,4.791,t],.045,0x8c8e89,7);
      for(let j=0;j<6;j++)c.cyl(x,f+j*(t-f)/5,.935+3.553*j/5,.025,.314,0xa5a39a,6)
     }
     c.box(0,5.982,.084,3.451,3.809,3.684,under);
     let [x,z]=c.xy(0,5.98);ctx.surface(x,z,3.434,3.934,c.a,level);
     c.box(0,7.753,level,3.482,.27,.867,cement);
     c.boxCollider(0,7.753,3.511,.341,4.62);
     c.box(s*1.497,5.952,level,.278,3.857,.867,cement);
     c.boxCollider(s*1.497,5.952,.281,3.879,4.62);
    });
    b.box(s*15.239,-8.3,.077,6.07,1.111,4.765,cement);
    b.boxCollider(s*15.239,-8.3,6.077,1.112,4.858);
    b.box(s*15.228,-8.892,3.814,2.471,.179,2.619,0x818582);
    b.wall(s*15.228,-9.014,3.834,2.314,2.42,0x566059,'windowPane');
    b.box(s*15.23,-9.053,3.834,.083,.103,2.44,window);
    b.box(s*15.23,-9.068,6.366,2.89,.599,.152,window);
    // End facades face the dorms and the south practice pool.
    b.group(s*24.98,0,-s*PI/2,r=>{
     r.box(0,.02,.151,16.969,.592,9.86,cement);
     panels(r,0,-.334,.872,14.077,7.861,'windows',4,2);
     r.box(0,-.411,4.161,17.112,.282,.53,cement)
    })
   }
   panels(b,0,8.495,.91,47.12,7.65,'windows',14,2,PI);
   doors(b,0,8.604,.264,6.213,3.201,PI);
   b.box(0,9.243,3.481,16.802,1.811,.293,white);
   for(let j of [-1,1]){
    b.box(j*7.82,9.839,.16,.334,.395,3.428,white);
    b.boxCollider(j*7.82,9.839,.342,.39,3.57)
   }
   b.slab(0,-16.254,.088,7.064,16.634,0xe2dfd6,'tile',2.7);
   b.slab(0,-29.013,.085,6.174,9.313,0xcccbc6,'tile',2.7);
   for(let s of [-1,1]){
    b.box(3.59*s,-16.23,.058,.211,16.017,.216,0xe3e0d8);
    b.slab(2.687*s,-18.818,.101,.321,18.638,0xdba959);
    for(let j=-1;j<2;j++)b.box(s*2.687+j*.089,-18.816,.103,.037,18.605,.014,0xf3c15e)
   }
   b.box(0,-8.659,.082,4.251,.931,.169,0x9a9591,'granite');
   b.box(0,-9.315,.072,4.29,.414,.107,0xb1afa9,'granite');
   ctx.surface(-409.859,608.7,4.292,1.612,0,.262)
  });
  courtFence(g,[[-383,578],[-416,578],[-416,594.91]]);
  courtFence(g,[[-416,623.19],[-416,676],[-354,676],[-354,635]]);
  courtFence(g,[[-354,625],[-354,578],[-368,578]]);
  // Narrow ornamental trees leave a clear view to the change-room entrance.
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=-414.662,z=608.7+s*(4.938+i*5.366);
    ctx.trees.push({x,z,h:8.19,kind:'ash',angle:i*.74,sx:.276,sy:.835,sz:.269,r:.84,g:.838,b:.793});
    ctx.obstacle(x,z,.33,.34,3.7,0,0,'tree')
   }
   for(let j=0;j<8;j++)ctx.trees.push({x:-412.672-j*.59,z:608.7+s*(3.79+.13*Math.cos(j*5)),h:1.53,kind:'scrub',angle:j*.732,sx:.122,sy:j===2?.237:.159,sz:.13,r:.69,g:.767,b:.69})
  }

 })
}
