
import {PI,TAU,rad,rot,rng,clamp,lerp,boxPoly} from './campus.js';
import {laboratory} from './laboratory.js';
import {tint,between} from './mesh.js';

export const white=0xf3f3ef,stone=0xc8c6bf,steel=0x69757c,glass=0x647878,soot=0x293746,blue=0x416599,honey=0xc69250,brick=0xb85539;
const themes={
 academic:[0xdad6ca,0xc3a181,white,0x929590],
 terracotta:[0xad604d,0x864634,0xe8e6d8,0x898582],
 teaching:[0xe4e0db,0xb87762,0xf5f6f0,0x868582],
 amber:[0xebd5bd,0xd68762,0xf4e6d4,0x938980],
 cream:[0xe8d9c4,0xcebd9e,white,0xa29f93],
 dorm:[0xe3ddd2,0xb1a395,0xf1ece0,0x726c66],
 home:[0xd8d5c7,0x949080,0xf2eee6,0x60737e],
 modern:[0xf1f1e9,0x989f9e,0xffffff,0xa7a9a5],
 public:[0xd6b698,0xa25439,0xf0e6cc,0x9e9283],
 red:[0xb54834,0x953f2b,0xf3d9ac,0x80939a],
 street:[0xe5d4bd,0x865745,0xf5e9dc,0x686b72],
 jade:[0xd3d7d0,0x3e605e,0xdadfd6,0x557d78]
};
export function ramp(g,x,z,w,len,h,steps=10,base=.06){
 let rise=h/steps;
 for(let j=0;j<steps;j++){
  let Z=z+len*(j+.5)/steps;
  g.box(x,Z,base,w,len/steps+.012,(j+1)*rise,0xb9b8b3);
  g.box(x,Z-len/steps*.5,base+(j+1)*rise-.045,w,.055,.052,0xe7e4da)
 }
 for(let j of [-1,1]){
  g.group(x+j*w/2,z,PI/2,b=>b.profile([[0,base-.04],[0,base+rise+.105],[-len,base+h+.118],[-len,base-.04]],0,.29,0xc5c2b9));
  g.beam([x+j*w/2,base+rise+.11,z],[x+j*w/2,base+h+.13,z+len],.078,0xe1e1d9,4);
 }
 let [a,b]=g.xy(x,z+len/2);g.ctx.surface(a,b,w+.34,len+.35,g.a,g.oy+base+rise,g.oy+base+h)
}
export function stairFlight(b,x,z,w,len,h,steps,color=0xaba9a3){
 const f=len/steps,r=(h-.087)/steps;
 for(let j=0;j<steps;j++){
  const Z=z+j*f,Y=.087+r*(j+1);
  b.box(x,Z+.505*f,.084,w,f*1.011,Y-.084,color,'granite');
  b.box(x,Z+.014,Y-.045,w+.014,.068,.049,tint(color,1.12),'granite');
  b.box(x,Z+.051,Y+.002,w,.029,.004,tint(color,.73))
 }
 let [a,c]=b.xy(x,z+len*.5);
 b.ctx.surface(a,c,w+.02,len+.119,b.a,b.oy+.085+r*.57,b.oy+h)
}
export function doors(g,x,z,y,w,h,dir=0){
 g.group(x,z,dir,b=>{
  b.wall(0,-.03,y,w,h,0xcad6d8,'glass',0,Math.max(1,Math.round(w/3.4))*.125,.25);
  b.box(0,-.08,y+h-.12,w+.24,.18,.14,0x79776e);
  let n=Math.max(2,Math.round(w/1.65)*2);
  for(let i=0;i<=n;i++)b.box(w*(i/n-.5),-.09,y,.075,.12,h,0xd6d1c4);
  b.box(0,-.13,y+h*.72,w,.09,.07,white);
  for(let j of [-1,1])b.box(j*.16,-.18,y+.76,.04,.07,.61,0xceb696)
 })
}
export function hip(g,x,z,y,w,d,h,color=blue,ridge=.77,m='roof'){
 let l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2,t=y+h;
 let p=[x-w*ridge/2,t,z],q=[x+w*ridge/2,t,z];
 g.quad([r,y,f],[l,y,f],p,q,color,m,[0,0,w/6,0,w*(1+ridge)/12,d/10,w*(1-ridge)/12,d/10]);
 g.quad([l,y,b],[r,y,b],q,p,tint(color,.94),m,[0,0,w/6,0,w*(1+ridge)/12,d/10,w*(1-ridge)/12,d/10]);
 g.tri([l,y,f],[l,y,b],p,tint(color,.86),m);
 g.tri([r,y,b],[r,y,f],q,tint(color,.93),m);
 g.box(x,z,y-.18,w,d,.18,tint(color,.8));
 g.box(x,z,t-.03,w*ridge+.45,.26,.18,tint(color,1.2))
}
function mansard(g,x,z,y,w,d,h,color,inset=3.4){
 let x1=w*.5,z1=d*.5,x2=x1-inset,z2=z1-inset;
 for(let a of [0,PI*.5,PI,-PI*.5]){
  let flip=Math.abs(Math.sin(a))>.5,L=flip?z1:x1,H=flip?x1:z1,u=L-inset,v=H-inset;
  g.group(x,z,a,b=>{
   b.quad([L,y,-H],[-L,y,-H],[-u,y+h,-v],[u,y+h,-v],color,'zinc',[0,0,L/2,0,(L+u)/4,1,(L-u)/4,1]);
   b.beam([L,y,-H],[u,y+h,-v],.092,tint(color,1.35),4);
  })
 }
 g.box(x,z,y-.21,w+.15,d+.15,.21,white);g.box(x,z,y+h-.1,2*x2+.1,2*z2+.1,.18,0xabb3bb)
}
export function panels(g,x,z,y,w,h,style='windows',cols=8,floors=5,angle=0,col=0xffffff){
 g.wall(x,z,y,w,h,col,style,angle,cols/8,floors/4)
}
export function block(g,x,z,w,d,levels,style='academic',opts={}){
 let {a=0,base=.04,story=3.86,top=levels*story+base,front=true,back=true,sides=true,pitch=0,doorside='',label='',kind=style==='dorm'?'dorm':style==='home'?'home':'academic',collision=true,windows=true,marker=true,towers=false,accent=0,trim=0,wall=0,air=true}=opts;
 let [c,c2,c3,c4]=themes[style];
 c=wall||c;c2=accent||c2;c3=trim||c3;
 const h=top-base,house=style==='dorm'||style==='home',isModern=style==='modern';
 g.group(x,z,a,b=>{
  if(collision)b.boxCollider(0,0,w+.12,d+.12,top,0,base);
  if(marker)b.mark(0,0,w,d,0,kind);
  b.box(0,0,base,w,d,h,c,style==='terracotta'||style==='amber'||style==='teaching'?'faience':'solid',.754);
  b.box(0,0,base,w+.34,d+.34,Math.min(1,h*.08),0x868682);
  b.box(0,0,top-.38,w+.74,d+.74,.47,c3);
  b.box(0,0,top-.86,w+.25,d+.25,.18,c2);
  b.slab(0,0,top+.11,w-.65,d-.65,c4,'paver',6);
  if(windows){
   const panel=(wid,depth,angle,end,active,entry)=>{
    b.group(0,0,angle,q=>{
     let f=-depth/2;
     let cols=Math.max(1,Math.round((wid-2)/(house?3.65:4.1))),marg=Math.min(1.6,wid*.13);
     if(!active){
      q.box(0,f-.06,base+.65,wid*.5,.14,h-1.3,c2);
      return
     }
     if(isModern){
      panels(q,0,f-.04,base+1,wid-1,h-1.5,'glass',cols,levels);
      for(let j=0;j<=cols*2;j++)q.box((wid-1)*(j/(cols*2)-.5),f-.3,base+story*.91,.29,.54,h-story*.91,c3);
      for(let j=1;j<levels;j+=3)q.box(0,f-.35,base+story*j,wid+.15,.8,.21,c3);
     }else if(end&&house){
      q.box(0,f-.08,base+1,wid*.32,.29,h-1.5,c2);
      panels(q,0,f-.24,base+1,wid*.2,h-2,'windows',1,levels);
      for(let k of [-1,1])q.box(k*(wid*.5-.28),f-.18,base,.4,.34,h,c3)
     }else{
      panels(q,0,f-.06,base+.67,wid-marg*2,h-1.45,house?'balcony':'windows',cols,levels,0,house?0xf9fcff:0xfbf8f2);
      if(!house){
       q.box(0,f-.16,top-1.08,wid,.43,.76,c2);
       if(style==='terracotta'||style==='red'||style==='teaching'){
        for(let k of [-1,1])q.box((wid/2-marg/2)*k,f-.18,base+.3,marg+.08,.43,h-.5,c2)
       }
      }
      let parts=Math.max(1,Math.round(cols/(house?3:2)));
      for(let j=0;j<=parts;j++){
       let a=(j/parts-.5)*(wid-2*marg);
       q.box(a,f-.19,base+.5,house?.29:.36,.43,h-1,house?c3:c)
      }
      for(let j=1;j<levels;j++){
       let y=base+.67+j*((h-1.45)/levels);
       q.box(0,f-(house?.4:.21),y-.17,wid-(house?.5:1.1),house?.92:.52,house?.16:.13,c3);
       if(house)q.box(0,f-.84,y+.02,wid-.7,.08,.21,c2)
      }
      if(house&&!end){
       for(let j=1;j<parts;j++)q.box((j/parts-.5)*(wid-2*marg),f-.48,base+.48,.22,1,h-1,c3);
      }
     }
     if(entry){
      let width=clamp(wid*.3,4,10);
      q.box(0,f-.37,base,width+1,.72,story+.15,c2);
      doors(q,0,f-.77,base+.08,width,story*.77);
      q.box(0,f-1.1,base+story*.81,width+1.88,2.6,.32,c3);
      for(let k of [-1,1])q.box(k*(width*.5+.5),f-1.68,base,.25,.25,story*.83,c2)
     }
    })
   };
   panel(w,d,0,false,front,doorside==='front');panel(w,d,PI,false,back,doorside==='back');
   panel(d,w,PI*.5,true,sides,doorside==='west');panel(d,w,-PI*.5,true,sides,doorside==='east')
  }
  if(pitch)hip(b,0,0,top+.12,w+1.3,d+1.3,pitch,c4,Math.max(.28,1-d*.64/w));
  else if(air&&w>16&&d>8){
   for(let f of [-1,1]){
    b.box(f*w*.31,0,top+.1,Math.min(w*.2,6),Math.min(5,d*.4),1.68,tint(c,.93));
    b.box(f*w*.31,0,top+1.77,Math.min(w*.2,6)+.34,Math.min(5,d*.4)+.34,.24,c3);
   }
   for(let f of [-1,1]){
    b.box(0,f*(d*.5-.15),top,w,.26,.42,c);
    b.box(f*(w*.5-.15),0,top,.26,d,.42,c)
   }
  }
  if(label){
   let width=Math.min(w-1.2,label.length*1.36+.7);
   b.sign(label,0,-d*.5-.63,base+story+.2,width,1.8,0,'#ffe6a1','#6f3827','kai')
  }
 })
}
function tower(g,x,z,base,h,w=5,d=6){
 g.box(x,z,base,w,d,h,steel);
 for(let a of [0,PI/2,PI,-PI/2]){
  g.group(x,z,a,q=>{
   let W=Math.abs(Math.cos(a))>.5?w:d,L=(W===w?d:w)/2;
   panels(q,0,-L-.02,base,W,h,'glass',3,Math.round(h/3.9));
   for(let k of [-1,1])q.box(k*(W*.5-.12),-L-.12,base,.32,.34,h+.6,white);
   for(let j=4;j<h;j+=4)q.box(0,-L-.12,base+j,W+.1,.34,.25,white);
   for(let k of [-1,1])q.box(k*(W*.5-.15),-L+.05,h+base,.46,.48,2.4,white)
  })
 }
 g.box(x,z,h+base+2.39,w+.72,d+.72,.75,0xdadfdc);
 g.boxCollider(x,z,w,d,h+base+2.7)
}
export function arch(g,x,z,y,w,h,sag,d,col){
 let pts=[[-w/2,h],[w/2,h]];
 for(let i=0;i<=18;i++){let t=1-i/9;pts.push([w/2*t,sag*(1-t*t)])}
 g.group(x,z,0,b=>b.profile(pts,0,d,col),y)
}


export function northGate(ctx){
 ctx.set('中信大道 · 一号门',g=>{
  // Locations are measured from the line of the street. The actual gate is set back behind the forecourt.
  const base=0x323032,polished=0x242224,tile=0xb7b5b0,trim=0xe0deda,cream=0xd6d4d0,band=0x827e77;
  g.group(0,24.83,0,q=>{
   q.box(0,0,.094,16.47,2.95,.19,0x343439,'stone',.66);
   q.box(0,0,.278,16.14,2.54,.18,base,'stone');
   q.box(0,0,.453,15.89,1.72,2.31,polished,'granite',.78);
   q.box(0,0,2.77,15.97,1.82,.095,0x363334);
   q.box(0,-.88,.51,15.89,.03,.034,0x796843);
   for(let i=-3;i<=3;i++)q.box(i*1.993,-.867,.57,.011,.013,2.15,0x39383b);
   q.sign('成都工业学院',0,-.902,.67,13.37,1.91,0,'#ffd984','','kai',750);
   q.sign('手脑并用　学做合一',0,.883,.92,11.4,1.38,PI,'#ffe3a4','','kai');
   q.boxCollider(0,0,16.45,2.95,2.87);q.mark(0,0,16,2.95);
  });
  for(let s of [-1,1]){
   // Two high piers. Capping courses, recessed upper arches, stone base and window reveals.
   const ax=s*22.03;
   g.group(ax,25.43,0,q=>{
    q.box(0,0,.1,4.96,6.41,10.85,tile,'limestone',.65);
    q.box(0,0,.08,5.29,6.77,1.1,0x525353,'granite');
    for(let [y,w,h,c] of [[1.16,5.33,.18,cream],[3.41,5.29,.25,trim],[7.98,5.59,.37,trim],[8.32,5.85,.19,0xbcb5b0],[8.53,5.45,.31,0x827e7b],[10.77,5.62,.29,cream],[11.03,6,.18,trim],[11.21,5.53,.31,tile]]){
     q.box(0,0,y,w,w+1.39,h,c)
    }
    q.box(0,0,11.48,5.11,6.5,.14,0x7d8083);
    for(let a of [0,PI]){
     q.group(0,0,a,b=>{
      for(let [y,h] of [[1.4,1.88],[3.85,2.85]]){
       panels(b,0,-3.225,y,3.67,h,'glass',3,1);
       for(let x of [-1.85,-.65,.65,1.85])b.box(x,-3.27,y,.085,.12,h,0xd9ddde);
       b.box(0,-3.27,y+h*.7,3.72,.1,.081,0xe3e3e4);
       b.box(0,-3.33,y-.08,4.11,.29,.14,trim)
      }
      b.box(0,-3.22,8.99,4.08,.11,1.82,0x736c65);
      for(let k=-8;k<=8;k++)b.box(k*.22,-3.303,9,.055,.096,1.56,band);
      arch(b,0,-3.32,9.1,4.98,1.81,1.27,.44,cream);
      for(let k=0;k<22;k++){
       let f=k/11-1,t=(k+1)/11-1;
       const pt=n=>[n*2.38,9.13+1.23*(1-n*n),-3.61];
       b.beam(pt(f),pt(t),.122,trim,5)
      }
      for(let k of [-1,1]){
       b.box(2.18*k,-3.24,1.11,.5,.51,6.98,cream,'limestone');
       b.box(2.18*k,-3.24,7.68,.64,.64,.29,trim);
       b.box(2.12*k,-3.29,9.09,.55,.49,1.81,trim);
       b.box(2.38*k,-3.26,11.26,.32,.33,.78,cream)
      }
      b.box(0,-3.28,11.69,5.08,.38,.17,trim)
     });
     q.group(0,0,a+PI*.5,b=>{
      panels(b,0,-2.508,1.41,4.59,1.84,'glass',3,1);
      panels(b,0,-2.54,4.03,4.59,2.66,'glass',3,1);
      for(let k of [-1,1])b.box(2.87*k,-2.53,1.42,.57,.31,6.71,cream,'limestone');
      b.box(0,-2.55,9.1,5.62,.23,1.32,0xc1bcb6);
      b.box(0,-2.56,11.58,6.56,.31,.31,trim)
     })
    }
    q.boxCollider(0,0,5.35,6.91,12.03);q.mark(0,0,5.44,6.95);
   });
   // Inner and outer covered openings are independent of the central gate piers.
   for(let [x,z,w,d,top] of [[17.76,25.25,5.67,5.92,5.33],[28.57,26.96,8.51,5.47,7.26],[33.12,21.86,6.4,5.71,5.65]]){
    g.group(x*s,z,0,b=>{
     let e=w/2-.73;
     b.box(0,0,top-1.58,w-.68,d-.61,.72,cream,'ashlar');
     b.box(0,0,top-.92,w+.13,d+.08,.23,trim);
     b.box(0,0,top-.68,w,d,.13,band);
     b.box(0,0,top-.56,w-.42,d-.41,.18,cream);
     b.box(0,0,top-.39,w-.5,d-.53,.51,0x75797b);
     for(let c of [-1,1]){
      b.box(c*(w*.5-.3),0,top,.19,d-.25,.37,cream);
      b.box(0,c*(d*.5-.23),top,w-.37,.17,.37,cream);
      b.box(0,c*(d*.5-.26),top+.36,w-.26,.29,.057,trim);
      b.box(c*(w*.5-.3),0,top+.36,.28,d-.26,.057,trim)
     }
     const inner=x<20;
     if(inner){
      arch(b,0,-d*.5+.28,top-2.03,w-.72,.88,.55,.68,trim);
      for(let side of [-1,1]){
       b.box(e*side,0,.07,.84,d-.65,top-1.53,tile,'ashlar');
       b.box(e*side,0,.1,1,d-.38,.56,0x5b5f66,'stone');
       b.box(e*side,0,top-2.13,1.12,d-.25,.25,trim);
       b.boxCollider(e*side,0,.99,d-.34,top-1.3)
      }
      b.sign('1 号门',-e*s,-d*.5-.04,2.31,.81,.42,0,'#fff0bc','#265074','sans')
     }else{
      for(let side of [-1,1])for(let t of [-1,1]){
       const u=side*e,v=t*(d*.5-.8);
       b.box(u,v,.1,1.11,1.11,top-1.54,tile,'ashlar',.76);
       b.box(u,v,.09,1.29,1.29,.63,0x666869,'stone');
       b.box(u,v,top-2.05,1.46,1.46,.48,trim);
       b.boxCollider(u,v,1.22,1.22,top-1.51)
      }
     }
     b.boxCollider(0,0,w+.06,d+.09,top+.43,0,top-1.61);
     b.mark(0,0,w,d,0,'civic');
     b.box(0,0,top-1.599,.31,2.29,.04,0xffefcd,'glow')
    });
   }
   g.group(13.72*s,25.87,0,q=>{
    q.box(0,0,.06,1.68,3.98,3.11,0xa5b7b8,'ashlar');
    panels(q,0,-2.03,1.06,1.51,1.62,'glass',1,1);
    for(let k of [-1,1])panels(q,k*.86,0,1.08,3.36,1.58,'glass',2,1,-k*PI*.5);
    q.box(0,0,3.11,1.98,4.28,.15,trim);q.box(0,0,3.26,2.04,4.41,.07,0x466681);
    q.boxCollider(0,0,1.71,4,3.41);q.mark(0,0,1.71,4,0,'civic')
   });
   for(let j=0;j<5;j++){
    let x=(8.8+j*.81)*s;g.slab(x,25.57,.101,.42,1.7,0xfff4d8,'paint')
   }
   g.box(s*12.54,25.56,.1,.43,.91,1.09,0xe7a027);
   g.box(s*12.54,25.56,1.16,.49,1,.22,0x52505a);
   g.boxCollider(s*12.54,25.56,.45,.94,1.42);
   for(let j=0;j<6;j++)g.box(s*12.54,25.56,1.34+j*.52,.086,.13,.52,j%2?white:0xe65436);
   // Reflective posts, tactile approach and diagonal hatching.
   for(let j=0;j<7;j++){
    const x=s*(8.53+.29*j),z=23.08-2.37*j;
    g.cyl(x,z,.073,.094,.53,0x454b51,8,.087);g.cyl(x,z,.43,.102,.09,0xf2d284,8);
    g.cyl(x,z,.57,.092,.067,0xb1b5b3,8);
   }
   for(let j=0;j<=7;j++){
    const x0=s*16,x1=s*28.8,z=8.94+j*1.68;
    g.segment([x0,z],[x1,z],.105,.077,0,0xffd251,'paint');
   }
   for(let k of [-1,1])for(let j=0;j<8;j++){
    const p=16+j*1.6,a=Math.max(16,p-4.8),b=Math.min(28.8,p+4.8);
    g.segment([s*a,14.89+(a-p)*1.22*k],[s*b,14.89+(b-p)*1.22*k],.108,.084,0,0xffcf55,'paint')
   }
   for(let xx of [16,28.8])g.slab(s*xx,14.82,.106,.089,11.89,0xffce53,'paint');
   for(let z of [14.3,37.6]){
    g.ring(s*11.78,z,.117,1.17,1.17,.093,0xffd05a,28,0,TAU,'paint');
    for(let [px,pz,l,c] of [[0,.69,1.11,.15],[0,0,1.09,.15],[0,-.69,1.09,.15],[.46,.36,.16,.78],[-.46,-.36,.16,.78]])g.slab(s*11.78+px,z+pz,.117,l,c,0xffcd52,'paint')
   }
   for(let z of [3.02,19.32])g.slab(5.52*s,z,.102,.10,6.9,0xf6efcf,'paint')
  }
 });
 ctx.set('教工住宅 · 西侧校门',g=>{
  g.group(-552,167.15,PI/2,q=>{
   q.slab(0,0,.056,23.1,16.4,0xb0b2ac,'paver',4.06);
   for(let k of [-1,1]){
    q.box(k*8.61,0,.09,5.42,6.51,3.6,0xdcd2c5);
    q.box(k*8.61,0,3.66,6.49,7.52,.47,white);
    q.boxCollider(k*8.61,0,5.44,6.54,3.86);
    q.mark(k*8.61,0,5.54,6.54,0,'civic');
    panels(q,k*8.61,-3.29,1.01,4.1,2.16,'glass',2,1);
    panels(q,k*8.61,3.29,1.01,4.1,2.16,'glass',2,1,PI);
    panels(q,k*5.86,0,1.18,5.2,1.97,'glass',3,1,k*PI/2)
   }
   q.box(0,-1.12,4.33,22.34,3.34,1.17,0x51616e);
   for(let k of [0,PI])q.sign('成都工业学院',0,-1.12-Math.cos(k)*1.78,4.45,10.66,.97,k,'#ffe0a7')
  });
  g.group(-430,164,0,q=>{
   for(let i=0;i<9;i++){
    const angle=(i-7.6)*.177;
    q.group(18*Math.sin(angle),-18*Math.cos(angle),-angle,b=>{
     b.box(0,0,.14,3.64,7.9,3.47,0x975f49);
     b.box(0,0,3.61,4.01,8.81,.16,white);
     hip(b,0,0,3.82,3.98,8.45,1.42,0x806769,.88);
     panels(b,0,3.99,.7,2.42,2.21,'glass',2,1,PI);
     b.boxCollider(0,0,3.65,7.9,5);b.mark(0,0,3.66,7.98,0,'civic')
    })
   }
  });
 });
 ctx.set('西肆 · 生活区出入口',g=>g.group(-557.6,461.49,PI/2,q=>{
  q.slab(0,0,.048,19.2,10.15,0xd2cec4,'tile',4.4);
  for(let side of [-1,1]){
   q.box(side*6.91,0,.09,3.34,4.12,3.02,0xcdbda7,'ashlar');
   q.box(side*6.91,0,3.1,4.3,4.68,.24,white);
   q.boxCollider(side*6.91,0,3.38,4.24,3.28);
   q.mark(side*6.91,0,3.34,4.12,0,'civic');
   panels(q,side*6.91,2.09,1.07,2.92,1.72,'glass',2,1,PI);
   panels(q,side*6.91,-2.09,1.07,2.92,1.72,'glass',2,1);
   panels(q,side*5.21,0,1.07,3.85,1.72,'glass',3,1,side*PI/2);
   q.box(side*5.42,.21,.08,.42,.68,4.53,0x784739);
   q.cyl(side*4.63,1.83,.06,.11,1,0x535a65,7);
   q.cyl(side*4.63,1.83,.78,.115,.12,0xf2c151,7)
  }
  q.box(0,.19,4.38,13.3,2.93,.79,0x595860);
  q.box(0,.19,5.11,13.53,3.24,.12,0xe4dbcd);
  q.sign('成都工业学院',0,1.69,4.41,6.53,.73,PI,'#ffebb5');
  q.sign('成都工业学院',0,-1.31,4.41,6.53,.73,0,'#ffebb5');
 }));
 ctx.set('实训片区 · 二号门',g=>{
  for(let s of [-1,1]){
   g.box(416+s*6.6,-9,0,3.85,4,3.55,stone);
   g.box(416+s*6.6,-9,3.55,4.5,4.42,.3,white);
   panels(g,416+s*6.6,-6.96,1,3,2,'glass',2,1,PI);
   g.boxCollider(416+s*6.6,-9,3.85,4,4);g.mark(416+s*6.6,-9,3.85,4)
  }
  g.box(416,-9,3.83,18,4.5,1,0x535d68);g.sign('成都工业学院   2 号门',416,-6.71,3.84,10,.98,PI)
 })
}
function flag(g,x,z,y,h){
 g.cyl(x,z,y,.092,h,0xc5d0ce,12,.06);g.ell(x,z,y+h,.12,.12,.115,0xe3c176,9,4);
 const w=4.23,d=w*2/3;
 for(let i=0;i<32;i++){
  let u=i/32,v=(i+1)/32;
  let p=(a,b)=>[x-w*a,y+h-.14-b*d-.23*a,z+.098*Math.sin(a*7.3)+a*.066*b];
  g.quad(p(u,1),p(v,1),p(v,0),p(u,0),0xffffff,'ensign',[u,0,v,0,v,1,u,1])
 }
}
// Local projections for the layered entrance of the main library.
function libraryDoor(g){
 // Proportions are measured against the six reading-room bays in the same elevation.
 const surround=0xdbc8a6,step=0x767575,trim=0xe7d8b9,metal=0x454841,stone=0xd8c4a4;
 g.box(0,220.3,.38,23.05,6.27,10.72,0x403d37);
 g.boxCollider(0,220.34,22.95,6.3,10.6);
 // The outer glazing is behind the two piers. These are separate panes of dark
 // glass so that the lawn and the edge of the canopy can reflect independently.
 g.wall(0,217.117,.56,19.1,7.05,0x455049,'windowPane');
 for(let i=-9;i<=9;i++)g.box(i*1.031,217.065,.58,.048,.127,6.92,metal);
 for(let y of [.62,1.39,3.17,4.98,6.81])g.box(0,217.031,y,19.1,.12,.055,metal);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)g.box((s*5.06+i*.29),217.037,5.035-j*.17,.114,.043,.031,0x9b9f8f,'glow');
 }
 // Portal, deep reveal, glass door leaves, threshold and bronze handles.
 g.box(0,216.45,.49,4.96,1.26,5.09,0x4a4742,'limestone');
 g.box(0,215.793,.58,4.65,.25,3.54,0x312f2a,'granite');
 g.wall(0,215.622,.634,4.4,3.36,0x242822,'windowPane');
 g.wall(0,215.6,2.95,2.14,.84,0x5b6965,'glass',0,.125,.25);
 for(let i=-2;i<=2;i++){
  g.box(i*1.072,215.56,.604,.052,.102,3.53,0x6e5844);
  g.box(i*1.072+.018,215.502,.614,.012,.027,3.51,0xb89c70)
 }
 g.box(0,215.56,.58,4.57,.22,.07,0x403d39);
 g.box(0,215.56,2.895,4.46,.09,.065,0x584b40);
 for(let s of [-1,1]){
  g.box(s*.119,215.405,1.44,.038,.081,.81,0xc6ae77);
  for(let h of [1.53,2.15])g.box(s*.119,215.48,h,.038,.15,.039,0xae905c);
  g.box(s*2.36,215.54,.58,.296,.51,4.92,trim,'limestone',.85);
  g.box(s*2.36,215.39,.58,.34,.34,.17,0xc5b69b);
  g.box(s*2.20,215.32,.58,.032,.049,3.6,0xc2b192);
  // Slender incised moulding down the square piers either side of the door.
  const x=s*3.42;
  g.box(x,215.66,.58,.86,1.23,6.2,0xece0c7,'limestone',.83);
  g.box(x,215.62,.58,.92,1.25,.33,0x4a4842,'granite');
  g.box(x,215.016,.93,.127,.083,5.69,0x977d5d,'russet');
  for(let k of [-1,1])g.box(x+.079*k,215.008,.92,.041,.12,5.72,0xe8d7b7);
  g.boxCollider(x,215.66,.84,1.23,6.8)
 }
 g.boxCollider(0,216.11,4.98,1.69,5.72);
 const frame=[[-2.508,4.01],[2.508,4.01]];
 for(let i=0;i<=20;i++){let f=1-i/10;frame.push([2.508*f,5.75-.21*f*f])}
 g.profile(frame,215.54,.572,0xe9d8b8,'limestone');
 g.box(0,215.213,4.02,4.81,.109,.13,0xe9daba);
 g.wall(0,215.193,4.222,4.49,1.23,0xfff0cb,'scroll');
 for(let i=0;i<18;i++){
  let f=1-i/9,x=2.49*f,u=(f-1/9);
  g.beam([x,5.751-.21*f*f,215.24],[u*2.49,5.751-.21*u*u,215.24],.041,trim,5)
 }
 // Arched spandrel with three recessed panels. Cut the bottom of all offsets
 // to the same curve, so the trim reads continuously from oblique angles.
 const Y=x=>6.931-.0182*x*x;
 function arc(x1,x2,top,drop){
  const pts=[[x1,top],[x2,top]];
  for(let i=0;i<=36;i++){const x=x2+(x1-x2)*i/36;pts.push([x,Y(x)+drop])}
  return pts
 }
 g.profile(arc(-8.37,8.37,9.432,0),215.68,2.96,0xd5bc94,'limestone');
 for(let i=0;i<40;i++){
  const x=-8.25+i*.4125,x1=x+.4125;
  g.beam([x,Y(x)+.03,214.163],[x1,Y(x1)+.03,214.163],.044,0xe0cca8,5);
  g.beam([x,Y(x)-.035,214.31],[x1,Y(x1)-.035,214.31],.052,0x978164,5)
 }
 for(let [l,r] of [[-7.49,-3.84],[-3.04,3.04],[3.84,7.49]]){
  g.profile(arc(l-.042,r+.042,8.877,.361),214.171,.068,0x998766);
  g.profile(arc(l,r,8.833,.388),214.142,.048,0xdacdb0,'limestone');
 }
 g.sign('图书馆',0,213.972,7.464,5.77,1.386,0,'#ffdc82');
 g.box(0,215.59,9.25,17.61,4.11,.18,0xb49d79,'limestone');
 g.box(0,215.596,9.433,17.74,4.23,.34,0xdcc39c,'limestone');
 g.box(0,215.6,9.776,17.61,4.33,.063,0x78664b);
 g.quad([8.37,9.824,213.39],[-8.37,9.824,213.39],[-8.37,11.99,215.86],[8.37,11.99,215.86],0xaab5d1,'zinc');
 for(let j=-20;j<=20;j++)g.beam([j*.4,9.843,213.39],[j*.4,12.013,215.86],.021,0x949fb4,4);
 g.box(0,215.87,11.941,16.81,.18,.129,0x737887);
 g.box(0,218.46,11.625,16.69,5.193,.34,0x8f98a7,'aluminium');
 g.box(0,220.46,10.33,17.02,3.76,1.32,0x80745b);
 for(let s of [-1,1]){
  // The outer edge rakes in at the top, the inner edge meets the metal roof.
  const bx=10.028*s;
  g.box(bx,216.93,.075,4.04,6.6,9.729,surround,'limestone',.807);
  g.box(bx,216.92,.076,4.098,6.666,.514,0xc6b491,'limestone');
  const cap=[[8.008*s,9.804],[12.048*s,9.804],[10.59*s,13.15],[8.008*s,13.15]];
  g.profile(cap,217.035,6.81,0xd9c39f,'limestone');
  g.box(9.3*s,217.02,13.145,2.59,6.82,.112,0xd2bd99,'limestone');
  g.boxCollider(bx,216.93,4.046,6.617,13.23);
  // Slightly proud stone frame and recessed rust-coloured slab.
  g.box(bx,213.589,1.414,2.829,.134,8.477,0xd5c2a1,'limestone');
  g.box(bx,213.503,1.506,2.63,.077,8.282,0xaa9679,'granite');
  g.box(bx,213.455,1.559,2.497,.044,8.167,0xc97a1f,'russet',.81);
  for(let n of [-1,1]){
   g.box(bx+n*1.35,213.43,1.46,.072,.111,8.363,0xe3d1ae);
   g.box(bx,213.43,5.651+n*4.14,2.754,.115,.079,0xe0ceb0)
  }
  for(let j=0;j<5;j++)g.box(bx,213.423,2.92+j*1.366,2.481,.023,.021,0x975828);
  g.box(bx,213.425,1.56,.018,.017,8.16,0x995f37);
  // Low arcing planters with stone pickets.
  const R=rng(53401+s),cx=s*5.829;
  g.box(cx,214.54,.58,3.274,1.295,.249,0x534b37,'granite');
  g.boxCollider(cx,214.49,3.29,1.46,1.979);
  for(let i=0;i<18;i++)g.box(cx+(i-8.5)*.178,213.785+.00375*(i-8.5)**2,.578,.12,.102,.35,0xe6e5df);
  for(let j=0;j<11;j++){
   const x=(j-5)*.249,sy=.164+R()*.068+.041*(1-Math.min(x*x,1)),v=.69+R()*.36;
   g.ctx.trees.push({x:cx+x,z:214.46+R()*.41,y:.792,h:10*sy,kind:'scrub',angle:R()*TAU,sx:.144,sy,sz:.145,r:v*.83,g:v*.86,b:v*.92});
   if(j%2===0)g.ctx.trees.push({x:cx+x,z:213.984,y:.793,h:.708,kind:'scrub',angle:R()*TAU,sx:.079,sy:.071,sz:.074,r:.97,g:.89,b:.85})
  }
 }
 // Three treads in dark granite, level forecourt and diagonal buff inset.
 for(let i=0;i<3;i++){
  const z=211.18+i*.594,h=.075+(i+1)*.168;
  g.box(0,z,.076,24.77-i*.108,.606,h-.076,step,'granite');
  g.box(0,z-.292,h-.04,24.803-i*.108,.057,.048,0x9d9a8e,'granite');
  g.box(0,z-.13,h+.003,24.7-i*.108,.034,.008,0x5f605d)
 }
 g.ctx.surface(0,211.75,24.83,1.913,0,.15,.581);
 g.box(0,214.97,.05,24.53,4.594,.53,0x8d8980,'granite');
 g.ctx.surface(0,214.97,24.53,4.66,0,.58);
 g.slab(0,199,.083,28.04,23.69,0xc2c0b8,'granite');
 // Non-rotated edges with diagonal tile courses.
 const m=6.126,L=23.667;
 const fore=[[m/2,187.166],[-m/2,187.166],[-m/2,187.166+L],[m/2,187.166+L]];
 const uv=fore.flatMap(([x,z])=>[(x+z)*.219,(x-z)*.219]);
 g.quad(...fore.map(([x,z])=>[x,.093,z]),0xf9f1dd,'paver',uv);
 for(let s of [-1,1])g.slab(s*3.201,199,.098,.29,L,0x989894,'granite');
 for(let z of [189.25,194.61,199.973,205.33,210.688])g.slab(0,z,.104,28.04,.119,0x9c9b92,'granite')
}

// Continuous relief UVs across the stone profile. The pine is an original engraving.
function plazaRelief(g){
 g.box(0,179,.071,14.52,4.29,.18,0x814739,'stone');
 g.box(0,179,.243,14.33,4.14,.094,0xb26754,'stone');
 g.slab(0,179,.343,14.3,4.12,0xc4745a,'stone',3);
 const path=[[6.131,3.37],[5.14,3.51],[4.32,3.58],[3.22,3.69],[2.06,3.73],[1.88,3.57],[1.68,3.41],[1.39,3.19],[.83,3.05],[.79,2.88],[.89,2.77],[.69,2.58],[.25,2.55],[-.03,2.59],[-.25,2.47],[-.55,2.43],[-.78,2.41],[-1.06,2.15],[-1.38,2.12],[-1.76,2.06],[-2.26,2.12],[-2.62,2.04],[-2.94,1.91],[-3.31,1.67],[-3.53,1.54],[-4.06,1.55],[-4.58,1.51],[-4.94,1.47],[-5.41,1.35],[-6.16,.9],[-6.19,.35],[6.131,.35]];
 const target='relief';
 g.profile(path,179.57,1.035,0xb38379,'stone');
 const offsets=[0,.24,.47,.73,.96,1];
 function pt(a,f){let [x,y]=a;return [x,.35+(y-.35)*f,179.029-.013*Math.cos(x)*Math.sin(5*f)]}
 const uv=(...points)=>points.flatMap(([x,y])=>[(6.16-x)/12.38,(y-.35)/3.4]);
 for(let j=0;j<path.length-3;j++){
  for(let k=0;k<offsets.length-1;k++){
   const a=pt(path[j],offsets[k]),b=pt(path[j+1],offsets[k]);
   const d=pt(path[j],offsets[k+1]),c=pt(path[j+1],offsets[k+1]);
   if(b[0]<a[0])g.quad(a,b,c,d,0xfff9f4,target,uv(a,b,c,d));
   else g.quad(b,a,d,c,0xfff9f4,target,uv(b,a,d,c))
  }
  g.beam(pt(path[j],1),pt(path[j+1],1),.029,0xd7aea0,5)
 }
 for(let [i,row] of [[4.81,178.42,.48,1.09,.58,.64],[2.3,177.94,.46,.92,.54,.33],[-.41,177.84,.46,1.12,.56,.26],[5.49,178.07,.46,.44,.39,.21]].entries()){
  g.ell(...row,i?0xe2cdc2:0x895c52,12,5,'stone',.44,33+i,.36)
 }
 g.boxCollider(0,179,14.55,4.25,3.73)
}
export function library(ctx){
 // The near wings share the 92 m plinth footprint. The upper floors are a
 // narrower, set-back volume. A frontal photo gives relative window and clock positions.
 const sand=0xf1f0e9,plaster=0xedece6,stonewall=0xe5e4de,mullion=0xfbfdfa,
       shadowline=0x9e9c92,roofBlue=0x6f86bc,roofEdge=0x879dca;
 const yBase=[1.24,5.89,10.22,15.64,19.89,24.2,28.49,32.8,37.11,41.45,45.84];
 const clockX=0;
 ctx.set('图书馆 · 十一层主楼',g=>{
  // Low reading wings run from the front terrace to the back service elevation.
  g.box(0,241.09,.04,69.49,35.85,45.13,sand,'faience',.76);
  g.boxCollider(0,241.09,69.49,35.85,48.7);g.mark(0,241.09,69.49,35.85);
  g.box(0,240.33,45.17,40.15,34.29,5.1,sand,'faience');
  g.box(0,240.33,50.23,40.62,34.81,.38,plaster);
  g.slab(0,240.33,50.63,39.73,34.19,0xa39b91,'paver',5.4);
  for(let s of [-1,1]){
   const x=s*34.83;
   g.box(x,230.12,.05,22.47,57.72,14.86,plaster,'faience',.78);
   g.boxCollider(x,230.12,22.47,57.72,19.1);g.mark(x,230.12,22.47,57.72);
   g.box(x,230.12,14.54,23.14,58.22,.62,white);
   g.box(x,230.12,15.15,22.6,57.74,.17,0x9c9995);
   // Forward blue roofs, roof terraces and parapets.
   mansard(g,x,212.93,15.56,22.63,23.92,3.64,roofEdge,3.4);
   g.box(x,212.93,19.21,16.07,17.28,1.09,plaster,'faience');
   g.box(x,212.93,20.25,16.49,17.53,.33,white);
   g.slab(x,212.93,20.59,15.25,16.5,0x9f9b98,'paver',3.9);
   g.box(x+s*5.71,209.44,20.61,1.57,2.87,.78,0x9a9795);
   g.box(x+s*5.71,209.44,21.39,1.67,2.99,.17,0xe7e5e0);
   for(let row=0;row<3;row++){
    const y=1.42+row*4.41;
    panels(g,x,201.16,y,20.06,2.72,'reading',5,1);
    panels(g,x,259.08,y,20.06,2.72,'reading',5,1,PI);
    panels(g,x+s*11.31,230.12,y,55.44,2.72,'reading',14,1,-s*PI/2);
    panels(g,x-s*11.31,212.18,y,19.8,2.72,'reading',5,1,s*PI/2);
   }
   for(let j=0;j<6;j++)g.box(x-10+j*4,200.83,.64,.73,.98,14.87,white);
   for(let j=0;j<13;j++)g.box(x+s*11.27,202.65+j*4.48,.64,.77,.68,14.42,white);
   for(let j=0;j<=4;j++)g.box(x-s*11.27,202.65+j*4.48,.64,.71,.66,14.42,white);
   g.box(x,230.12,9.14,23.43,58.37,.54,white);
   g.box(x,230.12,.94,23.29,58.37,.51,stone);
   g.box(x+s*10.92,241.36,15.32,.26,35.45,.72,sand);
   g.box(x+s*10.92,241.36,16.04,.49,35.53,.13,plaster);
   // Three window bays and the glazed, full-height strip at the end of the upper wing.
   g.box(s*26.94,223.08,11.32,15.63,.62,33.76,stonewall,'faience',.8);
   for(let j=0;j<=9;j++){
    panels(g,s*24.12,222.726,yBase[j],10.04,j===9?2.76:2.21,'reading',3,1);
    g.box(s*24.12,222.68,yBase[j]-.18,10.14,.31,.14,shadowline);
   }
   panels(g,s*31.82,222.64,14.34,2.8,29.17,'glass',1,7);
   for(let j=0;j<=7;j++)g.box(s*31.83,222.53,14.31+j*4.13,2.97,.31,.21,j===7?plaster:0x938e87);
   for(let j=1;j<=2;j++)g.box(s*(19.09+3.34*j),222.32,12.06,.58,.91,33.38,plaster);
   for(let t of [-1,1])g.box(s*31.85+t*2.13,222.44,13.93,1.79,1.23,31.07,plaster,'faience',.76);
   g.box(s*26.91,222.24,40.33,16.03,1.57,.49,plaster);
   g.box(s*26.94,222.42,40.12,15.95,1.45,.21,shadowline);
   g.box(s*27.28,239.45,44.94,15.59,34.37,.62,plaster);
   mansard(g,27.01*s,239.89,45.71,16.77,35.64,3.38,roofBlue,2.28);
   for(let k=0;k<=7;k++)g.box(34.65*s,225.09+k*4.51,14.93,.84,.59,30.14,plaster);
   for(let k=3;k<=9;k++){
    panels(g,34.82*s,241.1,yBase[k],33.29,2.32,'reading',8,1,-s*PI/2);
    panels(g,26.37*s,259.03,yBase[k],15.45,2.31,'reading',4,1,PI)
   }
   for(let k=0;k<=4;k++)g.box((18.88+3.77*k)*s,258.99,13.41,.63,.68,31.35,plaster);
   // Paired vertical strips of windows on both sides of the six central bays.
   const pier=14.916*s;
   g.box(pier,224.48,.09,8.44,8.38,53.12,sand,'faience',.78);
   g.box(pier,224.47,50.53,8.64,8.68,.47,mullion);
   g.box(pier,224.47,53.03,8.94,9.04,.43,mullion);
   g.box(pier,224.47,53.43,8.51,8.67,.39,stone);
   g.box(pier,224.47,53.76,8.93,9.18,.19,plaster);
   for(let k of [-1,1]){
    const u=pier+k*.79;
    g.box(u,220.255,5.89,.86,.092,43.64,0xabaaa3);
    for(let j=1;j<=10;j++){
     const y=yBase[j];
     panels(g,u,220.173,y,.78,j===10?3.15:2.18,'reading',.5,1);
     g.box(u,220.15,y-.085,.98,.19,.087,plaster)
    }
   }
   for(let y of [14.02,44.51]){
    g.box(pier,219.99,y-.17,8.83,.73,.19,shadowline);
    g.box(pier,220.01,y,8.91,.94,.46,mullion)
   }
   g.boxCollider(pier,224.48,8.44,8.38,54.06);
  }
  g.box(0,222.52,10.5,21.68,2.72,39.44,sand,'faience',.76);
  for(let j=3;j<11;j++){
   let y=yBase[j],h=j===10?3.11:2.29;
   panels(g,0,221.108,y,21.39,h,'reading',6,1);
   g.box(0,221.13,y+h,21.41,.39,.17,0xb7b5ab);
   g.box(0,221.04,y-.22,21.42,.41,.15,0x90928d);
   g.box(0,221.05,y-.094,21.44,.41,.089,0xdedad4);
   for(let k=-2;k<=2;k++)g.box(k*3.564,220.845,y+h*.17,.197,.69,h*.78,0xe4e5dd)
  }
  for(let j=-2;j<=2;j++){
   g.box(j*3.56,220.421,11.85,.802,1.49,33.16,mullion,'limestone',.84);
   for(let q of [-1,1])g.box(j*3.56+q*.316,219.641,11.887,.038,.091,33.022,0xffffff);
   g.box(j*3.56,220.75,44.57,.49,.81,4.91,mullion)
  }
  g.box(0,220.34,44.31,21.87,1.31,.33,shadowline);
  g.box(0,220.42,44.59,21.86,1.72,.67,mullion);
  g.box(0,220.93,49.1,21.85,1.46,.71,plaster);
  g.box(0,221.37,49.79,22.18,2.57,1.37,sand,'faience');
  g.box(0,221.33,51.11,22.29,2.83,.27,mullion);
  // Recessed blue-grey fascia under the clock, sloping roof and roof plant.
  g.box(0,230.82,51.23,21.08,20.73,3.71,0x526a93,'canopy');
  for(let i=-21;i<=21;i++)g.box(i*.484,220.39,51.43,.042,.085,3.19,0x64789f);
  mansard(g,0,231.09,54.93,22.14,22.45,3.81,0x617dae,2.63);
  g.box(0,230.98,58.74,17.67,17.53,.62,plaster);
  g.box(0,230.98,59.35,17.85,17.59,.19,mullion);
  for(let s of [-1,1]){
   g.box(s*6.98,224.34,59.54,3.07,2.22,.71,sand);
   g.box(s*6.98,224.34,60.24,3.41,2.51,.16,plaster);
  }
  const curve=[[-3.72,51.25],[3.72,51.25],[3.72,53.59]];
  for(let k=1;k<=36;k++)curve.push([3.72*Math.cos(k*PI/36),53.59+3.48*Math.sin(k*PI/36)]);
  g.profile(curve,221.19,3.74,0xe7e5df,'faience');
  for(let i=2;i<curve.length-1;i++){
   const [x,y]=curve[i],[u,v]=curve[i+1];
   g.beam([x,y,219.27],[u,v,219.27],.126,0xfffbf1,6)
  }
  g.cyl(clockX,226.24,59.43,.56,.47,0xa6a6a3);
  g.sign('@clock',clockX,219.173,51.29,4.94,4.94);
  flag(g,0,226.24,59.89,6.22);
  // Narrow rooftop perimeter and central fixtures.
  for(let s of [-1,1]){
   g.box(16.12*s,241,50.64,6.61,16.42,.58,0x817d79);
   for(let j=0;j<5;j++){
    g.box(16.23*s,234.55+3.11*j,51.24,4.38,2.3,.47,0xc4c6c5);
    g.slab(16.23*s,234.55+3.11*j,51.739,3.82,1.8,0x758185,'paver',2.4)
   }
  }
  g.slab(0,245.8,50.666,16.62,10.1,0x4a5e65,'glass',3.86);
  for(let i=-4;i<=4;i++)g.box(2.071*i,245.8,50.671,.098,10.4,.17,plaster);
  for(let j=0;j<4;j++)g.box(0,240.8+j*3.34,50.67,16.7,.065,.19,plaster);
  // Arc of the lake-side reading rooms and an inset glass drum.
  g.cyl(0,264,.12,17.83,21.76,sand,44);
  g.box(0,261,0,33,8,21.78,sand);
  g.mark(0,266,33,20);
  for(let k=0;k<20;k++){
   let a=-PI*.5+PI*(k+.5)/20;
   g.group(Math.sin(a)*17.76,264+Math.cos(a)*17.76,a,b=>{
    panels(b,0,.12,.64,2.84,20.98,'glass',1,5,PI);
    b.box(1.36,.12,.29,.31,.69,21.89,white);b.boxCollider(0,-6.77,2.95,13.8,22.94)
   });
   g.group(Math.sin(a)*13.98,263.99+Math.cos(a)*13.98,a,b=>{
    panels(b,0,.09,22.15,2.28,11.61,'glass',1,3,PI);
    b.box(1.088,.12,21.82,.17,.49,12.29,0xcac8c4);
   })
  }
  g.boxCollider(0,262,34,10,22);
  for(let j of [5.07,9.28,13.46,17.66,21.84])g.cyl(0,264,j,18.19,.36,0xd3d2cd,44);
  g.cyl(0,264,22.22,13.96,11.59,0x788485,44);
  g.cyl(0,264,33.74,14.42,.49,0xc6c9bf,44);
  g.cyl(0,264,34.24,13.67,.1,0x7d7974,44);
  g.box(0,262,22.1,28,8,11.64,0xa4aaae,'faience');
  for(let i=-6;i<=6;i++)g.box(i*2.3,262.04,34.36,.12,8.22,.18,white);
  for(let k=3;k<11;k++)panels(g,0,259.13,yBase[k],36.05,2.7,'reading',10,1,PI);
  g.box(0,258.79,44.6,39.56,1.1,.47,white)
 });
 ctx.set('图书馆 · 正门与雨棚',libraryDoor);
 ctx.set('广场 · 纪念景墙',g=>g.group(0,3.15,0,plazaRelief))
}

export function teaching(ctx){
 ctx.set('允明楼 · 东翼与主入口',g=>{
  block(g,-128.1,106.7,76.4,21.8,5,'teaching',{story:4.06,doorside:'back'});
  block(g,-128.6,164.6,78.5,21.8,5,'teaching',{story:4.06,doorside:'front'});
  // The entrance faces the central lawn; the broad steps lead up to the first terrace.
  g.group(-81,135,-PI/2,b=>{
   const enamel=0xf9f8f4,granite=0xa19d98,clay=0xb37462,rail=0xcacfd1,shadow=0x494747;
   b.box(0,3,.02,45.6,14.8,16.56,0xe3dfd9,'limestone',.82);
   b.boxCollider(0,3,45.6,14.8,16.7);b.mark(0,3,45.6,14.8);
   b.box(0,2.89,16.54,45.81,15.29,.28,white);
   panels(b,0,10.44,1,43.1,14.96,'windows',10,4,PI);
   for(let s of [-1,1]){
    b.box(s*18.69,-2.28,.1,8.37,9.13,19.13,enamel,'limestone',.926);
    b.box(s*18.69,-2.28,19.17,8.44,9.22,.168,0xe6e6de);
    b.boxCollider(s*18.69,-2.28,8.37,9.13,19.25);
    for(let y of [2.27,5.97,9.82,13.68]){
     for(let j of [-1,1]){
      const x=s*18.31+j*1.031;
      b.box(x,-6.868,y,1.473,.084,2.096,0x5f5e59);
      b.wall(x,-6.937,y+.04,1.332,1.953,0x414f55,'windowPane');
      b.box(x,-6.976,y,.089,.098,2.071,0xf6f5ed);
      b.box(x,-6.976,y+1.35,1.419,.099,.095,0xf8f7ed);
      b.box(x,-6.979,y-.11,1.653,.17,.133,white)
     }
    }
    // Glass corner stair towers and the recessed screens on top.
    for(let j=0;j<4;j++){
     b.box(s*25.13,-1.15,j*4.03+4.55,7.24,4.56,.34,0xbebfbe);
     b.box(s*25.13,-2.33,j*4.03+4.64,7.48,2.1,.76,0xe9e9e5,'limestone')
    }
    tower(b,s*28.87,-1.021,0,20.17,5.64,7.17);
    b.box(s*32.49,.97,.07,1.79,8.18,21.36,clay,'faience',.78);
    b.boxCollider(s*32.49,.97,1.79,8.18,21.4);
    b.box(s*28.87,-1.04,20.21,5.25,6.87,2.31,0x6c4a48);
    for(let i=0;i<11;i++)b.box(s*28.87,-4.582,20.29+i*.197,5.38,.235,.092,0x9d6962);
    for(let i=-2;i<=2;i++)b.box(s*28.87+i*1.132,-4.812,20.186,.084,.123,2.82,0x5c6067);
    b.box(s*28.87,-1.02,22.55,6.48,7.96,.92,0xb5b6b7,'aluminium');
    b.box(s*28.87,-1.02,23.473,6.57,8.01,.125,0x5e6266)
   }
   // Three entrance bays, a recessed transom and four square tiled piers.
   b.box(0,-4.523,4.165,29.13,.22,7.61,0x262b2c);
   b.wall(0,-4.682,4.24,28.97,7.49,0x394548,'windowPane');
   for(let i=-11;i<=11;i++)b.box(i*1.273,-4.773,4.21,.071,.112,7.09,0x737b7b);
   for(let y of [5.31,7.47,8.96,10.52])b.box(0,-4.8,y,29,.097,.076,0x7d8280);
   for(let i of [-1,0,1]){
    b.group(i*7.086,-4.95,0,c=>{
     c.box(0,0,4.224,4.48,.26,3.493,0x4d5354);
     c.wall(0,-.16,4.262,4.299,3.249,0x343e40,'windowPane');
     for(let k=-2;k<=2;k++)c.box(k*1.077,-.189,4.229,.059,.089,3.402,0x90908a);
     for(let k of [-1,1])c.box(k*.119,-.25,5.16,.043,.089,.862,0xb3afa3);
     c.box(0,-.2,6.867,4.281,.087,.072,rail)
    })
   }
   for(let i of [-3,-1,1,3]){
    const x=i*3.543;
    b.box(x,-5.71,4.2,1.603,1.446,7.26,clay,'faience',.81);
    b.box(x,-5.71,4.208,1.647,1.48,.28,0x68635a,'granite');
    b.box(x,-5.71,11.159,1.682,1.496,.22,0xa76958);
    b.boxCollider(x,-5.71,1.603,1.446,11.3,0,4.16)
   }
   b.box(0,-5.674,11.03,29.26,3.668,1.304,enamel,'limestone');
   b.box(0,-5.688,12.319,29.27,3.67,.127,0x615e59);
   b.box(0,-5.755,12.469,29.21,3.564,2.17,0xf4f0e7,'limestone');
   b.box(0,-5.711,14.63,29.24,3.87,.127,rail);
   b.sign('允明楼',0,-7.61,12.709,9.771,1.751,0,'#805b32');
   b.quad([14.57,14.76,-7.51],[-14.57,14.76,-7.51],[-14.57,16.861,-4.188],[14.57,16.861,-4.188],0x869298,'windowPane');
   for(let j=-9;j<=9;j++)b.beam([j*1.599,14.77,-7.53],[j*1.599,16.899,-4.19],.065,0xa1a5a5,4);
   for(let f of [0,.66,1])b.box(0,-7.58+f*3.322,14.742+f*2.099,29.21,.13,.127,0x777d80);
   // Clerestory truss above the sloping glass, with open gaps to the sky.
   for(let j=-9;j<=9;j++){
    b.beam([j*1.597,16.83,-3.63],[j*1.597,19.035,1.42],.078,rail,4);
    if(j%3===0){
     b.box(j*1.597,1.42,16.776,.172,.198,2.329,rail);
     b.beam([j*1.597,16.82,1.402],[j*1.597,18.577,.35],.063,0x767e7e,5)
    }
   }
   for(let f of [0,.51,1])b.box(0,-3.61+5.04*f,16.842+2.19*f,29.16,.146,.164,0x8d9392);
   b.box(0,1.433,18.966,29.27,.401,.274,0xb9b9b2,'aluminium');
   // The steps are individually modelled. Motion follows a continuous ramp
   // underneath the treads to avoid making a phone camera bob at each riser.
   const front=-17.64,len=9.38,top=4.22;
   stairFlight(b,0,front,24.79,len,top,25,granite);
   b.box(0,-6.387,.08,29.32,3.794,top-.08,0x898682,'granite');
   for(let s of [-1,1]){
    const x=s*13.1;
    b.box(x,-6.817,.073,1.47,4.42,4.793,0xe9e3d7,'limestone');
    b.group(x,front,PI/2,q=>q.profile([[0,.095],[0,.764],[-len,4.93],[-len,.095]],0,1.43,0xe6e0d6,'limestone'));
    b.beam([x,.764,front],[x,4.93,front+len],.148,0xdedbd4,4);
    b.boxCollider(x,front+len*.5,1.389,len,5);
    b.boxCollider(x,-6.56,1.389,3.771,5);
    for(let j=0;j<=7;j++){
     const u=j/7;
     b.cyl(x-s*.748,front+u*len,.213+4.081*u,.041,.903,rail,7)
    }
    b.beam([x-s*.748,1.116,front],[x-s*.748,5.196,front+len],.055,rail,8)
   }
   let [x,z]=b.xy(0,-6.381);ctx.surface(x,z,29.25,3.99,b.a,top)
  });

  // Curved west wing and enclosed teaching garden.
  for(let j=0;j<9;j++){
   let t=-(j+.5)*PI/18;
   let x=-186+44*Math.sin(t),z=149-44*Math.cos(t);
   g.group(x,z,-t,b=>{
    b.box(0,0,.07,9.45,17.76,19.86,0xc08469,'faience',.78);
    b.boxCollider(0,0,9.5,17.76,19.93);b.mark(0,0,9.51,17.76);
    b.box(0,0,19.91,9.74,18.67,.48,white);
    panels(b,0,-8.95,1.2,8.85,17.45,'windows',2,5);
    panels(b,0,8.95,1.2,5.99,17.45,'windows',2,5,PI);
    b.box(4.35,-9,.23,.43,.51,19.74,0xbb6447)
   })
  }
  block(g,-177,105,21,17.8,5,'teaching',{air:false,story:4.05});
  block(g,-229.9,157,17.9,18.98,5,'teaching',{air:false,story:4});
  for(let [x,z,w,d] of [[-196,134,54,5.2],[-193.5,162,50,5.25],[-177,190,5.4,48]]){
   g.box(x,z,4.36,w,d,3.84,0xbc654b);
   g.box(x,z,8.18,w+.37,d+.38,.22,white);
   g.boxCollider(x,z,w,d,8.4,0,4.36,'gallery');
   if(w>d)for(let k of [-1,1])panels(g,x,z+k*(d/2+.04),5.12,w-.7,2.48,'glass',12,1,k===-1?0:PI);
   else for(let k of [-1,1])panels(g,x+k*(w/2+.04),z,5.12,d-.7,2.48,'glass',12,1,-k*PI/2)
  }
  for(let x of [-211,-181])for(let y of [134,162]){g.cyl(x,y,0,.29,4.4,stone,9);g.boxCollider(x,y,.6,.6,4.38,0,0,'pole')}
  for(let [x,z,w,d] of [[-128.1,106.7,75,20.21],[-128.6,164.6,77,20.33]]){
   g.slab(x,z,20.54,w,d,0x675556,'paver',6.55);
   for(let i=-4;i<=4;i++){
    g.box(x+i*7.24,z,20.61,.78,d-.3,.28,0x93908c);
    for(let side of [-1,1])g.cyl(x+7.24*i,z+side*6.31,20.61,.217,.91,0xc6cece,7)
   }
  }
  g.slab(-126,144,.08,41,11.81,0x9eb765,'grass',3.51);
  g.disk(-199,149,.08,12,9.4,0x8cae65,24,'turf');
 });
 ctx.set('文澄楼 · 实验教学区',g=>{
  block(g,-116.8,219.65,70.58,23.71,5,'amber',{story:4,doorside:'back'});
  block(g,-115.9,273.47,72.79,24.03,5,'amber',{story:4,doorside:'front'});
  block(g,-142.12,246.33,8.33,31.8,4,'cream',{air:false});
  for(let z of [219.6,273.4]){
   for(let x of [-145,-87.6])tower(g,x,z-10,.09,18.77,6.01,4.69);
   g.box(-119.04,z-11.75,.04,10.78,3.4,20.66,0xd78f66,'faience');
   panels(g,-119.04,z-13.49,.93,4.04,19.29,'glass',2,5);
   g.boxCollider(-119.04,z-11.75,10.75,3.4,20.72);
   g.box(-116.66,z,19.96,72,25,.51,0xf5eddd)
  }
  for(let z of [219.6,273.4]){
   g.slab(-116.67,z,20.57,69,21.6,0x946352,'paver',6);
   g.box(-84.62,z,20.61,11.47,11.04,1.89,0xcec8b9);
   g.box(-84.62,z,22.45,11.88,11.4,.27,0xd9d9d3)
  }
  block(g,-84.48,246.2,10.25,31,3,'cream',{air:false,base:4.85,story:3.68});
  for(let x of [-88.56,-80.42])for(let z of [232.3,245.8,260.1]){
   g.box(x,z,.06,.61,.61,5,0xddd3b7);g.boxCollider(x,z,.65,.65,5)
  }
  g.box(-104.94,206.32,4.87,17.6,3.1,1.46,0x975a47,'faience');doors(g,-104.94,207.76,.08,13.42,4.82);
  g.sign('文澄楼',-104.94,204.71,4.91,6.2,1.37);
  for(let x of [-113,-96])g.box(x,205.82,.09,.68,1.67,4.82,0x914f36);
  block(g,-223.68,215.4,18.7,28.41,4,'terracotta',{a:-.13});
  block(g,-181.3,237.31,15.12,28.84,4,'terracotta',{a:.09,doorside:'back'});
  block(g,-201.37,225,27,14,4,'cream',{doorside:'front',air:false});
  g.cyl(-203,238,.06,8.73,4.21,0xe5dece,28);
  for(let j=0;j<10;j++){
   let t=(j+.5)*PI/10-PI/2;
   g.group(-203+Math.sin(t)*8.72,238+Math.cos(t)*8.72,t,b=>{
    panels(b,0,.01,4.38,2.79,10.37,'glass',1,3,PI);
    b.box(1.36,.11,4.25,.19,.25,10.77,white)
   })
  }
  g.cyl(-203,238,14.77,9.07,.43,stone,28);
  g.boxCollider(-203,238,14.84,14.03,15);
  g.slab(-112,253.1,.085,38,10,0x9cb866,'turf',4)
 });
 ctx.set('德五楼 · 专修实验楼',g=>{
  g.group(119,143,2.05*rad,b=>{
   block(b,-41,0,22.42,69.5,5,'terracotta',{story:4.09,doorside:'east'});
   block(b,41,0,18.9,68.4,5,'terracotta',{story:4.09,doorside:'west'});
   block(b,0,-2.3,68,29.68,5,'teaching',{story:4.13,doorside:'back'});
   for(let s of [-1,1]){
    b.group(s*49.52,0,-s*PI/2,q=>{
     q.box(0,-1.93,.06,69,1.68,20.86,0x995344,'faience');
     q.boxCollider(0,-2,69,1.74,21);
     panels(q,0,-2.81,1.12,65.86,17.24,'windows',15,5);
     q.box(0,-2.85,18.86,70,1.27,1.96,0xa85846,'faience');
     q.box(0,-3.11,19.13,13.26,2.02,1.87,stone);
     panels(q,0,-3.41,1,13.08,19.93,'glass',5,5);
     for(let k of [-1,1]){
      q.box(k*7.13,-3.34,.32,1.14,1.53,21.47,0xa75d49,'faience');
      for(let j=0;j<9;j++)q.box(k*(8.32+j*2.99),-3.05,.85,.28,.7,17.46,white)
     }
     doors(q,0,-3.56,.18,9.15,4.15);
     q.box(0,-4.05,4.61,13.09,2.96,.96,0x874835,'faience');
     q.sign('德五楼',0,-5.56,4.59,5.94,1.1,0,'#ffd27f');
     q.box(0,-1.84,20.91,13.1,3.31,1.51,0xaac2c9);
     for(let j=-5;j<=5;j++)q.box(j*1.18,-3.58,20.92,.09,.2,1.59,steel)
    })
   }
   for(let i=-4;i<=4;i++)for(let z of [-13,8]){
    b.box(i*6,z,20.41,.45,.51,2.98,white)
   }
   for(let z of [-13,8])b.box(0,z,23.13,48.5,.59,.51,white);
   for(let x of [-24,-12,0,12,24])b.box(x,-2.4,23.19,.4,21.91,.38,white);
   b.slab(0,25,.073,51,16,0x92b768,'grass',3.7);
   b.box(0,12.68,.04,18.2,3.8,21.12,0xa95d46,'faience');
   panels(b,0,14.64,.85,14,19.8,'glass',4,5,PI);
   b.sign('德五楼',0,14.72,4.93,5.42,1.24,PI,'#ffe9bf','#913d26')
  })
 });
 ctx.set('办公楼',g=>{
  g.group(114,74,.044,b=>{
   block(b,0,10.3,91.08,15.8,4,'terracotta',{story:3.77,air:false,doorside:'back'});
   block(b,0,-9,16.4,29.71,4,'terracotta',{story:3.86,air:false});
   block(b,0,-26.8,47,9.13,4,'terracotta',{story:3.77,air:false});
   hip(b,0,10.3,15.41,92.68,17.54,3.6,0x4b5c82,.88);
   b.group(0,-10,PI/2,h=>hip(h,0,0,15.69,32.99,17.85,3.51,0x4c5e85,.77));
   hip(b,0,-26.8,15.41,48.62,10.73,2.68,0x465473,.85);
   b.box(0,18.56,.03,17.2,2,15.48,0xc7876a,'faience');
   panels(b,0,19.62,.7,14,14.41,'glass',6,4,PI);
   b.box(0,20,4.31,17.33,3.5,1.1,0x9a4836);
   b.sign('办公楼',0,21.82,4.32,5.9,1.15,PI);
   doors(b,0,19.74,.12,7.8,4,PI);
   b.boxCollider(0,18.5,17.1,2,15.59)
  })
 });
}


export function coveredRoof(g,x,z,y,w,d,sag,color=0x8697a4,th=.58){
 const shape=(v,u,h)=>[x+u,y-h+sag*(1-v*v),z+d*v*.5];
 for(let j=0;j<20;j++){
  let a=j/10-1,b=(j+1)/10-1;
  g.quad(shape(a,w/2,0),shape(a,-w/2,0),shape(b,-w/2,0),shape(b,w/2,0),color,'zinc',[0,0,w/5,0,w/5,.2,0,.2]);
  g.quad(shape(a,-w/2,th),shape(a,w/2,th),shape(b,w/2,th),shape(b,-w/2,th),tint(color,.42),'aluminium');
  for(let k of [-1,1]){
   let u=k*w/2;
   g.quad(shape(a,u,0),shape(a,u,th),shape(b,u,th),shape(b,u,0),0xbec4c7,'aluminium')
  }
 }
 for(let k of [-1,1])g.box(x,z+k*d/2,y-th,w,.22,th,0x7b8588)
}
export function practice(ctx){
 ctx.set('师生事务服务中心 · 礼堂',g=>{
  block(g,-168.1,54.7,36,32.32,3,'academic',{story:4.61,doorside:'back',pitch:.9});
  g.group(-115,55.9,.015,b=>{
   const clay=0xd28865,side=0xc07359,frame=0xa8b0b1,soffit=0x41464a;
   b.box(0,0,.08,54.2,36.3,15.69,side,'faience',.76);
   b.boxCollider(0,0,54.2,36.3,16.8);b.mark(0,0,54.2,36.3);
   b.box(0,0,15.661,49.8,36.28,1.681,0x975640);
   b.box(0,0,17.23,35.64,36.27,1.29,0x8b5242);
   for(let k of [-1,1]){
    b.group(k*27.17,0,-k*PI/2,q=>{
     if(k<0){
      panels(q,0,-.026,1.34,34.7,14.06,'glass',10,3);
      for(let j=-2;j<=2;j++)q.box(j*6.11,-.22,.12,2.64,.64,15.83,clay,'faience');
      q.box(0,-.4,14.61,36.24,.98,1.33,side,'faience');
      return
     }
     const bx=14.17;
     // The centre recedes between two solid end walls. The stair is to
     // the right when approaching the hall from the central lawn.
     q.box(0,-.092,.09,25.4,.33,15.54,0x81766e,'limestone');
     panels(q,0,-.352,.48,23.81,9.59,'glass',10,2,0,0xdce1e0);
     q.wall(0,-.378,9.98,23.81,4.29,0x889694,'windowPane');
     for(let j=-9;j<=9;j++)q.box(j*1.26,-.423,.51,.066,.101,13.47,frame);
     for(let h of [2.91,4.611,6.166,8.86,10.03,12.27,14.34])q.box(0,-.433,h,23.23,.147,.077,frame);
     for(let i=-4;i<=4;i++)q.box(i*2.52,-.485,9.97,1.077,.184,4.39,0xcac3bf,'aluminium');
     q.box(0,-.418,14.32,23.5,.125,1.66,0xa7988c,'limestone');
     q.box(0,-.517,9.87,23.84,.42,.258,frame,'aluminium');
     for(let s of [-1,1]){
      q.box(s*bx,-1.625,.084,7.894,3.53,15.958,clay,'faience',.87);
      q.boxCollider(s*bx,-1.625,7.899,3.54,16.07);
      q.box(s*bx,-1.63,.082,7.93,3.58,.436,0x7a6254,'granite');
      q.box(s*bx,-3.429,2.889,2.477,.13,10.029,0xa8b6b8,'aluminium');
      for(let j=0;j<4;j++){
       const y=3.004+j*2.465;
       q.wall(s*bx,-3.533,y,2.317,2.299,0x96a5a8,'windowPane');
       q.box(s*bx,-3.583,y,.059,.121,2.336,frame);
       q.box(s*bx,-3.58,y+1.69,2.37,.088,.054,frame)
      }
      q.box(s*11.507,-3.467,.12,.123,.116,15.973,0xd1c6b1);
      for(let j=0;j<4;j++)q.box(s*bx,-3.395,1.741+3.23*j,7.887,.019,.027,0x965e48);
      for(let j=0;j<3;j++){
       q.box(s*(12.744+j*1.454),-3.475,.476,1.135,.167,2.46,0x71655d,'aluminium');
       q.box(s*(12.744+j*1.454),-3.585,1.412,.382,.094,.372,0xbeb09a)
      }
      q.group(s*10.208,-1.827,0,u=>{
       u.profile([[s*1.662,4.742],[s*1.662,15.962],[0,15.962],[-s*1.832,4.742]],0,3.27,0xb26e54,'faience')
      });
      q.box(s*10.206,-1.87,.09,1.041,3.23,4.76,0x996151,'faience');
      q.boxCollider(s*10.198,-1.84,1.131,3.355,16.11)
     }
     doors(q,4.71,-.561,.162,7.58,3.62);
     doors(q,-4.825,-.608,4.798,7.334,3.921);
     stairFlight(q,-5.215,-12.92,10.75,8.619,4.794,28,0xc0b9af);
     q.box(-5.215,-2.175,.08,10.704,4.27,4.716,0xc7bbae,'granite');
     let [x,z]=q.xy(-5.215,-2.121);ctx.surface(x,z,10.782,4.49,q.a,4.794);
     for(let s of [-1,1]){
      const X=-5.215+s*5.537;
      q.group(X,-12.92,PI/2,u=>u.profile([[0,.09],[0,.984],[-8.619,5.638],[-8.619,.09]],0,.621,0xb5afa4,'limestone'));
      q.beam([X,1.04,-12.92],[X,5.695,-4.301],.102,0xe2dfd7,4);
      q.box(X,-2.625,.075,.623,3.57,5.569,0xa9a19a,'limestone');
      q.boxCollider(X,-8.584,.662,8.651,5.629);
      q.boxCollider(X,-2.612,.662,3.666,5.634);
      for(let j=0;j<6;j++)q.cyl(X-s*.37,-12.92+j*1.723,.228+j*.925,.041,1.05,0xb7bdbe,7);
      q.beam([X-s*.37,1.268,-12.92],[X-s*.37,5.912,-4.305],.05,0xb5babb,8)
     }
     // Exposed soffit. Diagonal webs make the truss read in silhouette.
     for(let r=0;r<3;r++){
      const d=-1.11-r*1.569,y=16.31-.298*r;
      q.box(0,d,y,36.82,.13,.129,soffit);
      q.box(0,d,y+.709,36.82,.152,.105,soffit);
      for(let j=0;j<24;j++){
       const x=-18.4+j*1.533;
       q.beam([x,y,d],[x+.766,y+.707,d],.047,soffit,4);
       q.beam([x+.766,y+.707,d],[x+1.533,y,d],.045,soffit,4);
       if(r<2)q.beam([x,y,d],[x+.766,y-.298,d-1.569],.045,soffit,4)
      }
     }
    });
    b.group(0,18.1*k,k===1?PI:0,q=>{
     panels(q,0,-.146,1.15,44.15,14.19,'glass',13,4,0,0xc4d8dc);
     for(let j=-5;j<=5;j++)q.box(j*3.66,-.51,.07,1.911,1.31,16.76,side,'faience');
     for(let h of [3.99,7.68,11.473,15.25])q.box(0,-.339,h,44.41,.079,.72,0x9aabaf,'aluminium');
     q.box(0,-.65,15.99,43.11,1.34,1.263,0x874a36);
     doors(q,0,-1.222,.09,11.85,3.6);
     q.box(0,-1.371,4.02,14.04,2.18,1.03,0x98563e,'faience');
     q.sign('师生事务服务中心',0,-2.503,4.05,12.58,1.005);
     for(let s of [-1,1]){
      q.box(s*24.516,-.46,.083,6.46,1.56,15.91,clay,'faience');
      for(let y of [3.04,6.752,10.51,13.355]){
       const X=s*24.66;
       q.box(X,-1.292,y,3.928,.18,1.084,0xe1e0d6);
       q.wall(X,-1.434,y+.11,3.704,.88,0x4a565b,'windowPane');
       for(let i=-2;i<=2;i++)q.box(X+i*.566,-1.469,y+.047,.067,.099,.982,0xe3e3df)
      }
     }
    })
   }
   // Straight silver fascia over the east entrance, curved edge toward the gate.
   b.group(0,0,PI/2,r=>coveredRoof(r,0,0,16.622,41.952,64.413,3.34,0xe1e1dd,.68));
   for(let s of [-1,1]){
    b.box(32.139*s,0,15.889,.323,41.96,.859,0xe3e5e5,'aluminium');
    for(let j=-11;j<=11;j++)b.box(s*32.316,j*1.83,15.917,.039,.024,.818,0x9e9e9c)
   }
  });

  g.slab(-216.7,57,.038,42.8,38.9,0x747275,'road',6);
  for(let x of [-231.1,-217.7,-204.4])for(let j=0;j<11;j++)g.slab(x,41.6+3.07*j,.074,5.77,.094,0xfaf2db,'paint');
  for(let x of [-177.38,-147.3])coveredRoof(g,x,56.06,14.23,16.51,34.44,1.49,0xdce1de,.6);
  block(g,-145,56.46,14.14,31.95,3,'academic',{air:false,story:4.4,kind:'academic'});
  for(let z of [45,50.5,56,61.5,67]){
   g.box(-162.31,z,14.28,8.93,3.52,.28,0xb4ad9e);
   g.slab(-162.31,z,14.59,8.51,3.22,0x817770,'paver',5)
  }
 });
 ctx.set('甲工楼 · 实验楼和创新大楼',g=>{
  g.group(321,148,2*rad,b=>{
   laboratory(b,block,panels,doors);
  })
 });
 ctx.set('实训综合楼 · A 座与 B 座',g=>{
  block(g,294,11.56,98.5,21,4,'public',{a:.045,doorside:'back',story:4.51});
  block(g,380,7.9,40.2,19.9,4,'teaching',{a:.045,doorside:'back',story:4.51});

  g.sign('实训楼 A 座',294,23.38,5.23,9,1.52,PI+.045,'#ffedc5','#773826');
  g.sign('实训楼 B 座',380,19.13,5.23,9,1.52,PI+.045,'#ffedc5','#773826');

 });
 ctx.set('工程实训中心',g=>{
  g.group(335,57.64,.025,b=>{
   b.box(0,0,.05,135,49.71,10.96,0xd6c5a1,'solid',.63);
   b.boxCollider(0,0,135,49.71,12.1);b.mark(0,0,135,49.71);
   for(let s of [-1,1]){
    for(let i=-8;i<=8;i++){
     let x=i*7.8;
     b.box(x-3.86,25*s,0,.55,1,11.49,0xb17c56);
     panels(b,x,s*24.97,5.41,6.63,4.1,'glass',3,1,s>0?PI:0);
     if(i%4===0)b.box(x,s*24.91,0,5.51,.22,4.88,0x586773)
    }
    panels(b,67.59*s,0,4.89,47,5,'glass',15,1,-s*PI/2)
   }
   coveredRoof(b,0,0,11.23,137,52,3.6,0x384655);
   const pos=(x,v)=>[x,11.27+3.6*(1-v*v),26*v];
   for(let j=-9;j<=9;j++)for(let s of [-1,1])for(let n=2;n<10;n++){
    let u=j*6.71,v=n/10*s,t=(n+1)/10*s;
    b.quad(pos(u-.197,v),pos(u+.197,v),pos(u+.197,t),pos(u-.197,t),0x879ba8,'canopy');
   }
   for(let j=-25;j<=25;j++)for(let s of [-1,1]){
    let x=j*2.31;
    b.box(x,1.9*s,14.83,2.28,3.54,.24,0xd9d8cc);
    b.slab(x,1.9*s,15.08,1.96,3.24,0x7b9198,'glass')
   }
   b.sign('工程实训中心',0,25.75,4.25,16.65,2.25,PI,'#f9eccd','#90462e','sans')
  });

 })
}

