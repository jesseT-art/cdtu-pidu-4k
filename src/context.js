import geo from './context.json';
import {PI,TAU,inside,outline,rot,rng,onLine} from './campus.js';
import {tint,between} from './mesh.js';

// Beyond the campus only the neighbourhood silhouettes, river and street alignments
// matter. No school navigation uses this layer. Heights and roof details are indicative.
export function surroundings(ctx){
 const R=rng(298218),envR=rng(26734),trees=[];
 const streets=geo.roads;
 const edge=(x,z)=>x<-615||x>449||z<-86||z>720;
 function sheet(name,fn){
  const obj=ctx.set('远景 · '+name,fn);obj.userData.context=true;
  for(const part of obj.children){
    part.castShadow=false;part.receiveShadow=false
  }
  return obj
 }
 const asphalt=[0x8d908b,0x929491,0x898e8d],pale=[0xb9b3a4,0xc2bba9,0xb1af9d];
 const used=(x,z)=>inside(x,z,outline)||streets.some(([w,p])=>onLine(x,z,p,w*.5+2.7));
 sheet('城市地面',g=>{
  for(const [k,p] of geo.patches){
   const water=['pond','lake','river','swimming_pool'].includes(k),wood=['grass','wood','pitch'].includes(k);
   let col=wood?(k==='wood'?0x558054:k==='pitch'?0x547e68:0x7b9459):water?0x578582:k==='industrial'?pale[~~(R()*pale.length)]:k==='residential'?0x97a77a:0xb4b19f;
   g.poly(p,water?-.043:wood?-.05:-.063,col,'city');
   if(wood&&k!=='pitch'){
    let x=p.map(v=>v[0]),z=p.map(v=>v[1]);
    const left=Math.min(...x),top=Math.min(...z),w=Math.max(...x)-left,d=Math.max(...z)-top;
    for(let j=0;j<Math.min(108,w*d/216);j++){
      let X=left+R()*w,Z=top+R()*d;if(inside(X,Z,p)&&!used(X,Z))trees.push([X,Z,9+9*R()])
    }
   }
  }
  for(const [w,p] of geo.channels)g.strip(p,-.044,w,0x518ca5,'city');
  for(const [w,p] of streets){
    const v=w===12?14:w;
    g.strip(p,-.038,v+3.4,0xb8b4a8,'city');
    g.strip(p,-.025+v*.00062,v,asphalt[~~(R()*asphalt.length)],'city');
    if(w>=8)g.strip(p,-.009,.24,0xccc4ac,'city');
    for(let i=1;i<p.length;i++){
     let [x,z]=p[i-1],[a,b]=p[i],dist=Math.hypot(x-a,z-b);
     if(!dist||w<7)continue;
     for(let j=R()*23;j<dist;j+=14+R()*11){
      const s=R()>.5?1:-1,dx=a-x,dz=b-z,f=(w*.5+4+R()*2.1)*s;
      let u=x+dx*j/dist+dz*f/dist,v=z+dz*j/dist-dx*f/dist;
      if(!edge(u,v)||dist>2400||Math.hypot(u,v-280)>1290||inside(u,v,outline))continue;
      trees.push([u,v,9+R()*9])
     }
    }
  }
 });
 const groups=new Map();
 const treesNear=[];
 const point=(x,z,h)=>{if(!inside(x,z,outline))treesNear.push([x,z,h])};
 for(let [h,p] of geo.blocks){
  let x=p.reduce((n,q)=>n+q[0],0)/p.length,z=p.reduce((n,q)=>n+q[1],0)/p.length;
  if(x<-1670||x>1560||z<-1045||z>1730)continue;
  const key=Math.floor((x+85)/525)+','+Math.floor((z-290)/528);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push([x,z,h,p]);
 }
 const tones=[0xe0c9ac,0xb5ac98,0xb19f84,0xbfb8aa,0xcabca7,0x9d9493,0xb49f8d,0xb8b5ae,0xb59882,0xa28b7e];
 for(const [k,regions] of groups)sheet('街区 '+k,g=>{
  for(let [x,z,h,p] of regions){
   let near=Math.hypot(x+60,z-300)<1070,tall=h>=32,industrial=h<=16&&(z>440&&x>-470);
   const tone=tones[~~(R()*tones.length)],color=industrial?0xc6cac7:tone;
   const roof=industrial?R()>.53?0x768eaa:0x98a4a7:R()>.38?0x969392:0xa09f95;
   let area=0,w=0,d=0;for(let i=0;i<p.length;i++){
    let a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-a[1]*b[0];
    w=Math.max(w,Math.abs(x-a[0]));d=Math.max(d,Math.abs(z-a[1]))
   }
   if(area>0)p=p.slice().reverse();
   g.poly(p,h,roof,'city');
   let variant=envR(),offset=(envR()*8)|0,levels=Math.max(1,Math.round(h/3.06));
   let podium=tall&&near?(.72+variant*.66):0;
   for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[u,v]=p[(i+1)%p.length];
    let l=Math.hypot(u-a,v-b);
    if(l<.31)continue;
    const A=[a,-.075,b],B=[u,-.075,v],C=[u,h,v],D=[a,h,b];
    const bays=Math.max(1,Math.round(l/(3.22+variant*.75)));
    const dark=tint(color,.51),lit=tint(color,1.22);
    g.quad(A,B,C,D,color,'district',[offset,0,offset+bays,0,offset+bays,levels,offset,levels],[dark,dark,lit,lit]);
    if(near&&tall&&l>1.72){
     const move=(off,t,y)=>[a+t*(u-a)-(v-b)*off/l,y,b+t*(v-b)+(u-a)*off/l];
     const strip=(off,L,U,paint,start=0,end=1)=>g.quad(move(off,start,L),move(off,end,L),move(off,end,U),move(off,start,U),paint,'city');
     strip(.048,h-.53,h+podium,0xe1d6c3);
     strip(.05,h-.87,h-.53,0x635b55);
     if(l>6.9){
      const line=variant<.4?0x7d7069:0x978269;
      strip(.051,.01,Math.min(3.9,h*.11),line);
      strip(.049,h*.86,h*.86+.49,0xdad7cd);
      if(bays>2){
       for(let j=0;j<=bays;j+=4){
        const hw=.3/bays,mid=Math.max(hw,Math.min(1-hw,j/bays));
        const from=mid-hw,to=mid+hw;
        strip(.54,.01,h-.85,variant>.62?line:0xd9d0c4,from,to);
        g.quad(move(0,from,.01),move(.54,from,.01),move(.54,from,h-.85),move(0,from,h-.85),line,'city');
        g.quad(move(.54,to,.01),move(0,to,.01),move(0,to,h-.85),move(.54,to,h-.85),line,'city')
       }
      }
     }
    }
   }
   if(near&&w>6&&d>5){
    g.box(x,z,h,w*.54,d*.44,tall?3.65:1.7,roof,'city',.61);
    if(tall){g.box(x,z,h+3.64,w*.58,d*.47,.36,0xdfded2,'city');g.box(x,z,h+3.99,w*.34,d*.32,.74,0x848787,'city')}
   }
   if(near&&tall){
    const centerPt=(pt,r)=>[pt[0]+(pt[0]-x)*r/(w+.001),pt[1]+(pt[1]-z)*r/(d+.001)];
    // Contact darkening and paved aprons belong to the context layer only.
    if(w<50&&d<49){
     g.poly(p.map(t=>centerPt(t,3.8)),-.049,0x9f9988,'city');
     g.poly(p.map(t=>centerPt(t,1.38)),-.045,0x746d60,'city');
     for(let j=0;j<9;j++){
      const a=envR()*Math.PI*2,X=x+Math.cos(a)*(w+7+envR()*8),Z=z+Math.sin(a)*(d+8+envR()*6);
      if(!edge(X,Z)||used(X,Z)||inside(X,Z,p))continue;
      trees.push([X,Z,7+envR()*6])
     }
    }
   }
   if(near&&tall&&w<37&&d<37)for(let s of [-1,1])point(x+s*(w+7),z+R()*16-8,10+R()*8)
  }
 });
 // The open data is sparse in the industrial zone south of the motorway.
 // Restrained, low workshop silhouettes sit within the corresponding polygons.
 const greyZones=geo.patches.filter(([k])=>k==='industrial').map(([,p])=>p);
 function factoryFree(x,z,w,d){
  if(!greyZones.some(p=>inside(x,z,p)))return false;
  const c=[x-w*.5,z-d*.5,x+w*.5,z+d*.5];
  if(streets.some(([l,p])=>onLine(x,z,p,d*.49+l+4)))return false;
  for(let [_,p] of geo.blocks){
   if(Math.abs(p[0][0]-x)>w+137||Math.abs(z-p[0][1])>d+137)continue;
   if(p.some(q=>q[0]>=c[0]-8&&q[0]<=c[2]+8&&q[1]>=c[1]-6&&q[1]<=c[3]+6)||inside(x,z,p))return false;
  }
  return !inside(x,z,outline)
 }
 sheet('外围厂房',g=>{
  for(let z=400;z<=1450;z+=74)for(let x=-970;x<=1280;x+=123){
   if(z<790&&z<770-.000427*(x+475)**2+115||x<390&&z<540)continue;
   let w=73+R()*29,d=32+R()*24;
   if(!factoryFree(x,z,w,d))continue;
   const h=8+4*R(),c=[0x8c9ba5,0xb4bfc7,0x819cb1,0x7497ba,0xb8b5a7,0xb4b7b2][~~(R()*6)];
   g.box(x,z,-.1,w,d,h,0xb7b9b8,'city',.64);
   for(let s of [-1,1]){
    g.quad([x-w/2,h-.2,z+s*d*.5],[x+w/2,h-.2,z+s*d*.5],[x+w/2,h+2.1,z],[x-w/2,h+2.1,z],c,'roof',[0,0,w/9,0,w/9,4,0,4]);
    g.wall(x,z+s*(d*.5+.08),2.7,w*.91,3.1,0x8499aa,'district',s<0?0:PI,w/4,1)
   }
   for(let j=-2;j<=2;j++)point(x+j*18,z-d/2-7,7+R()*6)
  }
 });
 ctx.outerTrees=treesNear.concat(trees);
}

