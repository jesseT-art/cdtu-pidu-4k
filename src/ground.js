
import {PI,TAU,rad,rng,length,interp,bridges,roads,paths,islets,lake,outline,apron,parkZones,rot} from './campus.js';
import {tint} from './mesh.js';
export const paving=0xdad8d0,asphalt=0x737576,ivory=0xf9f1db;
const grass=0x91a961;
function sidewalk(g,p,w=8,lanes=true){
 const m=length(p);
 g.strip(p,.025,w+3.4,0xcac5b8,'tile');
 g.strip(p,.061,w,asphalt,'road',0,6);
 for(let t of [-1,1]){
  g.strip(p,.066,.26,0xc6c5bf,'edge',t*(w/2+.12));
  if(w>7.3)g.strip(p,.069,.102,0xe6e3cd,'paint',t*(w/2-.37))
 }
 if(lanes&&w>=7.5&&m>22){
  for(let d=5;d<m-5;d+=8.3){
   const [x,z,a]=interp(p,d);
   g.slab(x,z,.075,.119,3.96,0xf7ecbc,'paint',0,a);
  }
 }
}
function zebra(g,x,z,w,d,a=0){
 g.group(x,z,a,q=>{
  q.slab(0,0,.077,w-1,d+.32,0x747779,'road',4);
  let n=Math.floor((w-.7)/.82);
  for(let i=0;i<n;i++)q.slab((i-(n-1)/2)*.82,0,.082,.44,d,0xfffaeb,'paint')
 })
}
export const motorway=[[-1510,723],[-833,769],[-637,776],[-540,772],[-460,767],[-386,757],[-322,746],[-256,732],[-194,718],[-139,700],[-78,679],[-18,656],[93,605],[148,575],[224,529],[306,475],[540,300],[962,-240]];
export function ground(ctx){
 ctx.set('地面 · 成都平原',g=>{
  g.slab(-70,310,-.075,4200,4200,0x8ba76f,'grass',8);
  g.poly(outline,-.035,grass,'grass',6.8);
  g.poly(lake,.081,0x488b87,'water');
  for(let p of parkZones)g.poly(p,.038,0x99b165,'turf',4.2);
  g.poly(apron,.051,paving,'paver',6);
  g.slab(0,17.66,.051,53.6,45.14,0x86888b,'road',6);
  g.slab(0,30.21,.053,64.4,18.88,0x80848a,'road',7);
  for(let s of [-1,1]){
   g.slab(22.94*s,8.54,.055,18.14,27.6,0xbfb8ad,'paver',4.93);
   g.slab(22.45*s,13.58,.06,17.83,16.32,0x898a8b,'road',5.85);
   g.slab(14.16*s,8.21,.068,.31,27.23,0xb9b9b0,'edge');
  }
  g.slab(0,183,.052,98,38,paving,'paver',6);
  g.slab(0,209,.052,49,31.4,0xd8d4c7,'paver',5);
  for(let s of [-1,1]){
   g.slab(s*24.7,191,.057,1.75,46.6,0x9e9b94,'paths',3);
   g.slab(s*10.58,207,.057,.68,27,0xa59886,'paths',3);
   g.slab(s*17.5,182,.057,.99,31,0xb4a492,'paths',3)
  }
  for(let z of [166,171,187,196,203,211]){
   g.slab(0,z,.065,z<196?48:21,.51,0xa9a299,'paths',4)
  }
  g.slab(0,115.9,.018,13.25,99,0xe5dcd0,'tile',4);
  g.slab(0,32.99,.057,41.8,13.49,0x7a7a7c,'road',5);
  g.slab(-435.5,151.9,.016,14,17,0xbab8a7,'paver',6);
  g.slab(-113,135,.007,114,108,0xd6d0c4,'paver',5);
  g.slab(-163,110,.007,183,56,0xc3c2b7,'paver',6);
  g.slab(-134,57,.006,131,46,0xd7c6af,'paver',5);
  g.slab(-218,227,.009,68,66,0xc5bdb4,'paver',5);
  g.slab(-114,239,.012,102,96,0xcfc7bf,'paver',5);
  g.slab(115,142,.012,118,90,0xd2c9bd,'paver',6);
  g.slab(114,67,.012,105,59,0xdcd2c0,'paver',6);
  g.slab(325,103,.014,180,153,0xc4bcb2,'paver',5);
  g.slab(109,214,.018,99,41,0xd1c8b9,'paver',5);
  g.slab(-288,598,.012,91,70,0xcabdaf,'paver',5);
  g.slab(-441,433,.012,231,47,0xcabcd0,'tile',6);
  g.slab(-428,432,.02,255,48,0xc1bbb1,'tile',6);
  g.slab(-489,447,.052,86,16,0xd5ccba,'tile',5);

 });
 ctx.set('路面 · 林荫道与校园步道',g=>{
  for(let [w,p] of paths)g.strip(p,.046,w,0xe1d7c5,'tile');
  for(let [w,p] of roads)sidewalk(g,p,w,w>8.2);
  for(let [w,p] of roads)for(let v of [p[0],p[p.length-1]])g.disk(v[0],v[1],.062,w*.5,w*.5,0x72777c,12,'road');
  for(let s of [-1,1]){
   for(let z of [52,103,145,184,199])zebra(g,s<0?-53:53,z,8.85,3.35);
   zebra(g,s*43,192,9.2,3.5,PI/2);
   g.slab(s*5.2,116,.073,.52,96.4,0xbba280,'paths',2);
   g.slab(s*4.71,116,.077,.12,96.4,0x7a7769,'paths',2);
   g.slab(s*4.3,116,.076,.09,96.4,0xb39370,'paths',2);
   g.slab(s*6.15,116,.063,.31,96,0xd6c7ad,'paths',2);
   g.strip([[s*28.3,51],[s*13,69],[s*6,69]],.078,1.9,0x4da5b4,'paths');
  }
  zebra(g,-255,181,8.45,3.8);zebra(g,95,191,9.5,4,PI/2);
  for(let x of [-432,-242,-153,-58])zebra(g,x,467,7.45,3.51);
  for(let x of [-289,-186,-101])zebra(g,x,552,7.36,3.71,PI/2);
  for(let j=0;j<11;j++){
   let z=73+j*8.6;
   g.slab(0,z,.076,2.2,1.84,0x9a7955,'paths');
   g.slab(0,z,.081,1.93,1.57,0x5d5243,'paint');
   for(let k=0;k<8;k++){
    g.slab(.21,z-.58+.16*k,.093,1.28-.14*(k%3),.046,0xc59f65,'paint');
   }
   g.ring(-.673,z,.093,.155,.155,.043,0xd9b575,14,0,TAU,'paint')
  }
  for(let s of [-1,1])zebra(g,s*27.04,44.52,11.31,4.51,PI/2);
  for(let z of [51.7,55.4,59.6,63.8])for(let x=-17;x<=17;x+=2)g.slab(x,z,.074,.36,.36,0xf3ece5,'paver',0,.7854)
 });
 ctx.set('校外 · 中信大道与蓉昌高速',g=>{
  let cityRoad=[[-1280,-114],[-532,-63],[-1,-27],[530,-52],[1320,-97]],west=[[-529,-750],[-574,-85],[-595,401],[-598,1050]],highway=motorway;
  for(let [p,w] of [[cityRoad,28],[west,26],[highway,26]]){
   g.strip(p,-.034,w+11,0xbcb5a1,'tile');g.strip(p,.011,w,0x696e78,'road');
   g.strip(p,.029,2.3,0x9eb16c,'turf');
   let m=length(p);
   for(let s of [-1,1]){
    g.strip(p,.022,.18,0xfcda93,'paint',s*1.26);
    g.strip(p,.023,.19,ivory,'paint',s*(w*.5-.66));
    for(let d=0;d<m;d+=11){
     let [x,z,a]=interp(p,d);
     if(p===cityRoad&&Math.abs(x)<33)continue;
     for(let k=1;k<=2;k++)g.slab(x+s*(1+4*k)*Math.cos(a),z-s*(1+4*k)*Math.sin(a),.032,.16,4.2,ivory,'paint',0,a)
    }
   }
  }
  g.slab(0,-23,.037,61,28,0x75797d,'road',6);
  g.slab(-3,-8,.053,71,6,0x797e81,'road',6);
  for(let s of [-1,1])zebra(g,35*s,-27,26,4,PI*.5);
 });
}
export function railing(g,path,w,y,both=true,isStone=false,collide=true,carved=false){
 let dist=length(path),n=Math.ceil(dist/(isStone?2.56:3.5));
 for(let s of both?[-1,1]:[1]){
  let last;
  for(let i=0;i<=n;i++){
   const t=i*dist/n,[x,z,a]=interp(path,t);
   let X=x+s*Math.cos(a)*w*.5,Z=z-s*Math.sin(a)*w*.5,Y=typeof y==='function'?y(t):y;
   let color=isStone?0xf6f4ed:0xe6e4d9,H=isStone?1.09:1.21;
   let p=[X,Y,Z],wid=isStone?.18:.13;
   g.box(X,Z,Y,wid,wid,H,color);
   if(carved){
    g.box(X,Z,Y,.278,.278,.186,0x9b9c98,'granite');
    g.box(X,Z,Y+H-.201,.242,.242,.084,0xafb1ad,'granite');
    g.box(X,Z,Y+H-.121,.254,.254,.191,0xe6e4db,'granite')
   }else if(isStone){
    g.box(X,Z,Y+H-.13,.26,.26,.068,ivory);
    g.ell(X,Z,Y+H+.05,.115,.115,.13,0xf5f4f0,6,3)
   }
   if(last&&!(X<-211&&X>-218&&Math.min(Z,last[2])<328.38&&Math.max(Z,last[2])>323.62&&path[0][0]===-220)){
    for(let r of isStone?[.07,.55,.87]:[.21,.57,1.03]){
     g.beam([last[0],last[1]+r,last[2]],[X,Y+r,Z],isStone&&r<.6?.075:.054,color,4)
    }
    if(carved){
     const [u,h,v]=last,dx=X-u,dz=Z-v,D=Math.hypot(dx,dz);
     // Carved panels between the square stone piers on the central bridge.
     for(const s of [-1,1]){
      const z=t=>v+t*dz+s*dx*.047/D,x=t=>u+t*dx-s*dz*.047/D;
      const lo=.106,hi=1-lo,P=(t,y)=>[x(t),h+(Y-h)*t+y,z(t)];
      const a=s>0?lo:hi,b=s>0?hi:lo;
      g.quad(P(a,.064),P(b,.064),P(b,.571),P(a,.571),0xe1e1dc,'scroll');
     }
     for(let f of [.087,.913])g.box(u+dx*f,v+dz*f,h+(Y-h)*f+.058,.129,.117,.53,0xdcdcd7,'granite');
    }else if(isStone){
     let [u,h,v]=last,dx=(X-u)*.09,dz=(Z-v)*.09;
     g.quad([u+dx,h+.12,v+dz],[X-dx,Y+.12,Z-dz],[X-dx,Y+.55,Z-dz],[u+dx,h+.55,v+dz],0xe8e5d9,'roof');
     g.beam([(u+X)/2,(h+Y)/2+.54,(v+Z)/2],[(u+X)/2,(h+Y)/2+.9,(v+Z)/2],.045,whiteStone,4)
    }
    if(collide)g.boxCollider((X+last[0])/2,(Z+last[2])/2,.13,Math.hypot(X-last[0],Z-last[2]),Y+H,Math.atan2(X-last[0],Z-last[2]),Y-.06,'railing')
   }
   last=p
  }
 }
}
const whiteStone=0xf0ede1;
export function buildBridges(ctx){
 ctx.set('九洲湖 · 湖岸',g=>{
  for(let [x,z,rx,rz] of islets){
   g.cyl(x,z,-.06,rx,.51,0x6d7255,22,rx*.93,'stone',rz/rx);
   g.disk(x,z,.457,rx*.93,rz*.93,0x749553,24,'turf');
   g.ell(x,z,.41,.82*rx,.84*rz,1.24,0x567139,19,5,'foliage',.053,3,.73,true);
  }
  let p=[...lake,lake[0]];
  g.strip(p,.085,.92,0x8b9a7c,'edge',.38);
  g.strip(p,.09,.17,0xb4b189,'edge',.63);
  for(let i=1;i<p.length;i++){
   let a=p[i-1],b=p[i];
   g.segment(a,b,-.014,.47,.27,0x8b9074);
  }
 });
 for(let [path,w,name] of bridges)ctx.set('九洲湖 · '+name,g=>{
  const total=length(path),isStone=w<5;
  let h=isStone?.54:.72;
  let ya=t=>.093+Math.min(1,Math.max(t,0)/(isStone?3.4:6.4),name==='九曲桥'?1:Math.max(0,total-t)/(isStone?3.4:6.4))*h+(name==='九曲桥'?.18*Math.max(0,1-Math.max(0,total-t)/3):0);
  let p=[],n=0;
  for(let i=1;i<path.length;i++){
   let [x,z]=path[i-1],[a,b]=path[i],m=Math.hypot(a-x,b-z),count=Math.ceil(m/2.9),yaw=Math.atan2(a-x,b-z);
   ctx.surface((x+a)*.5,(z+b)*.5,w+.18,m,yaw,ya(n),ya(n+m),{offset:n,ya});
   for(let j=0;j<count;j++){
    let u=x+(a-x)*j/count,v=z+(b-z)*j/count,t=n+m*j/count;
    p.push([u,v]);

   }

   n+=m
  }
  p.push(path[path.length-1]);
  let rows=g.strip(p,ya,w,isStone?0xf0ede3:0x979999,isStone?'tile':'road',0,4);
  for(let i=1;i<rows.length;i++)for(let j=0;j<2;j++){
   let a=rows[i-1][j],b=rows[i][j];g.quad(a,b,[b[0],b[1]-.56,b[2]],[a[0],a[1]-.56,a[2]],0xbfbcb2,'roof')
  }
  for(let t of [-1,1]){
   g.strip(p,v=>ya(v)+.02,.22,0xf7f2e6,'paint',t*(w/2-.33));
  }
  if(isStone){
   // Join the inside and outside rails at the actual mitres. Each turn stays open.
   for(let side of [-1,1]){
    let edge=path.map(([x,z],i)=>{
     let [x0,z0]=path[Math.max(0,i-1)],[x1,z1]=path[Math.min(path.length-1,i+1)];
     let a=i?Math.atan2(x-x0,z-z0):Math.atan2(x1-x,z1-z);
     let b=i<path.length-1?Math.atan2(x1-x,z1-z):a;
     let angle=Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b));
     let m=(w/2-.09)*side/Math.cos(angle-a);
     return [x+Math.cos(angle)*m,z-Math.sin(angle)*m]
    });
    for(let i=1;i<edge.length;i++){
     let seg=[edge[i-1],edge[i]],len=length(seg);
     railing(g,seg,0,v=>ya(i===1?v:i===edge.length-1?total-len+v:total*.5),false,true,true)
    }
   }
  }else railing(g,path,w-.25,ya,true,name==='中桥',true,name==='中桥');
  for(let d=3;d<total-2;d+=5){
   const [x,z,a]=interp(path,d);
   for(let s of [-1,1])g.cyl(x+s*Math.cos(a)*w*.32,z-s*Math.sin(a)*w*.32,0,.36,ya(d),0xabab9e,7)
  }
 })
}

