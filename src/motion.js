
import * as T from 'three';
import {places,byId,interp,length,clamp,lerp,rad,PI,TAU} from './campus.js';
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-dt*k));
export function diff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
export function nearest(x,z,prefer){
 let best=places[0],score=Infinity;
 for(let spot of places){
  let [u,w]=spot.pin,[v,q]=spot.spawn;
  let d=Math.min(Math.hypot(x-u,z-w),Math.hypot(x-v,z-q)*1.19+9);
  if(spot.id===prefer)d-=7;
  if(d<score){best=spot;score=d}
 }
 return {best,score}
}
const tilts={lake:.111,relief:.071,bank:-.083,shopgate:.052,lib:-.217,chen:-.018,yun:-.246,de:-.123,wen:-.092,training:-.132,jia:-.067,cafe:-.12,service:-.123,hall:-.108,air:-.087,dorm8:.014,exchange:-.177,clinic:.003,west:-.05,test:-.105,labs:-.028,gate:.056,gate2:.049,bridge:.101,square:.031,track:.065,waterside:.061,pool:.051,court:.036,tennis:.068,office:-.106};

// A follow camera, a pedestrian viewpoint and a drone that orbits a point on the ground.
export class Motion {
 constructor(ctx,camera){
  this.ctx=ctx;this.cam=camera;this.walk=null;
  this.mode=0;this.dist=5.14;this.zoom=138;this.arm=this.dist;
  this.player={x:0,z:0,angle:0,base:.09,jump:0,vy:0,vx:0,vz:0};
  this.ctx.visitor=this.player;
  this.look=new T.Vector3();this.eye=new T.Vector3();this.dir=new T.Vector3();
  this.fly={x:0,z:0};this.flightTime=0;
  this.go(byId.square)
 }
 get here(){return this.mode===2?this.fly:this.player}
 go(spot){
  const [x,z,a]=spot.spawn;
  if(this.mode===2){
   this.fly.x=spot.pin[0];this.fly.z=spot.pin[1];this.zoom=148;
   this.yaw=a*rad;this.tilt=.77;
  }else{
   this.place(x,z,a*rad);this.tilt=(tilts[spot.id]??(spot.id.startsWith('dorm')?.011:.04))-(this.mode===1?.052:0);
  }
  this.arm=this.dist;this.angle=this.yaw;this.pitch=this.tilt;this.radius=this.zoom;
  this.airX=this.fly.x;this.airZ=this.fly.z;this.prefer=spot.id;this.bob=0
 }
 place(x,z,a){
  let p=this.player;
  [x,z]=this.ctx.free(x,z);
  Object.assign(p,{x,z,angle:a,base:this.ctx.height(x,z),vx:0,vz:0,jump:0,vy:0});
  this.yaw=this.angle=a;this.floor=p.base;this.tilt=.094;this.bob=0;this.arm=this.dist
 }
 switch(mode){
  if(this.mode===mode)return;
  const prev=this.mode;this.mode=mode;
  let p=this.player;
  if(mode===2){
   this.airX=this.fly.x=p.x;this.airZ=this.fly.z=p.z;
   this.radius=this.zoom=166;this.tilt=.72
  }else if(prev===2){
   this.place(this.fly.x,this.fly.z,this.yaw);
  }else if(mode===1)this.tilt=clamp(this.tilt-.118,-.35,.3);
  else this.tilt=clamp(this.tilt+.118,-.215,.34);
  this.pitch=this.tilt;this.angle=this.yaw;this.arm=this.dist;this.stop()
 }
 stop(){let p=this.player;p.vx=p.vz=p.groundSpeed=0;this.walk=null}
 follow(path,goal){
  if(this.mode===2||!path||path.length<2||this.player.vy>0||this.player.jump>.004)return false;
  this.stop();
  this.walk={path,goal,s:0,distance:length(path),speed:0,look:0};
  this.tilt=this.mode===1?-.01:.096;
  return true
 }
 advance(dt,fast){
  const p=this.player,w=this.walk,ctx=this.ctx;
  if(!w)return false;
  const s=w.s,rate=fast?7.43:2.97;
  w.speed=damp(w.speed,Math.min(rate,Math.max(.63,(w.distance-s)*3.3)),8.4,dt);
  const n=Math.max(1,Math.ceil(dt*w.speed/.145)),step=dt*w.speed/n;
  let x=p.x,z=p.z;
  for(let j=0;j<n;j++){
   const dist=Math.min(w.distance,w.s+step),[u,v]=interp(w.path,dist);
   const y=ctx.height(u,v);
   if(y>p.base+.423||ctx.blocked(u,v,.357,Math.max(p.base+.03,y),1.68)){
    this.stop();return false
   }
   w.s=dist;p.x=u;p.z=v;p.base=y
  }
  p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt;p.groundSpeed=Math.hypot(p.vx,p.vz);
  const left=w.distance-w.s,[ax,az]=interp(w.path,w.s+Math.min(left,fast?5.75:3.1));
  const ahead=left<.12?w.goal.spawn[2]*rad:Math.atan2(ax-p.x,az-p.z);
  const facing=Math.atan2(p.vx,p.vz);
  p.angle+=diff(facing,p.angle)*(1-Math.exp(-dt*13.4));
  w.look-=dt;
  if(w.look<=0)this.yaw+=clamp(diff(ahead,this.yaw)*(1-Math.exp(-dt*6.2)),-dt*2.87,dt*2.87);
  this.angle+=diff(this.yaw,this.angle)*(1-Math.exp(-dt*14));
  this.pitch=damp(this.pitch,this.tilt,16,dt);
  this.bob+=(w.s-s)*2.54;
  this.floor=damp(this.floor,p.base,17,dt);
  return true
 }
 arrive(spot){
  this.stop();this.prefer=spot.id;
  this.yaw=spot.spawn[2]*rad;
  this.tilt=(tilts[spot.id]??(spot.id.startsWith('dorm')?.011:.04))-(this.mode===1?.052:0);
  this.player.angle=this.yaw
 }
 drag(x,y,touch){
  let f=(touch?.0059:.00433)*(this.mode===2?.86:1);
  if(this.walk)this.walk.look=2.7;
  this.yaw+=x*f;
  this.tilt=clamp(this.tilt-y*f*.82,...(this.mode===2?[.24,1.55]:this.mode===1?[-1.25,1.18]:[-.81,1.05]));
 }
 scale(f){
  if(this.mode===2)this.zoom=clamp(this.zoom*f,58,940);
  if(this.mode===0)this.dist=clamp(this.dist*f,3.25,9.5);
 }
 jump(){
  let p=this.player;if(this.mode===2||p.jump>.001||p.vy>0)return false;
  p.vy=5.82;return true
 }
 step(dt,input){
  const p=this.player,ctx=this.ctx;
  if(input.turn)this.yaw-=input.turn*dt*2.15;
  this.angle+=diff(this.yaw,this.angle)*(1-Math.exp(-dt*21));
  this.pitch=damp(this.pitch,this.tilt,22,dt);
  const s=Math.sin(this.angle),c=Math.cos(this.angle),tx=input.x,tz=input.y;
  const vx=s*tz-c*tx,vz=c*tz+s*tx;
  const speed=Math.min(Math.hypot(tx,tz),1);
  if(this.mode===2){
   let v=clamp(this.zoom*.36,22,178)*dt;
   this.fly.x=clamp(this.fly.x+vx*v,-556,420);
   this.fly.z=clamp(this.fly.z+vz*v,-12,688);
   this.zoom=clamp(this.zoom*Math.exp(input.lift*dt*1.29),58,940);
   this.airX=damp(this.airX,this.fly.x,12,dt);this.airZ=damp(this.airZ,this.fly.z,12,dt);
   this.radius=damp(this.radius,this.zoom,13,dt);
   return
  }
  let rate=input.fast?7.43:2.97,k=p.jump>.05?5.5:(speed>0?11.7:18);
  p.vx=damp(p.vx,rate*vx,k,dt);p.vz=damp(p.vz,rate*vz,k,dt);
  if(speed>.05||this.mode===1){
   let a=this.mode===1?this.angle:Math.atan2(vx,vz);
   p.angle+=diff(a,p.angle)*(1-Math.exp(-dt*15.5))
  }
  if(Math.abs(p.vx)+Math.abs(p.vz)<.009)p.vx=p.vz=0;
  const startX=p.x,startZ=p.z;
  let sub=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vz)*dt/.148),Math.ceil(dt/.027));
  for(let i=0;i<sub;i++){
   let h=dt/sub,dx=p.vx*h,dz=p.vz*h;
   if(p.jump>0||p.vy>0){
    p.jump=Math.max(p.jump+p.vy*h-8.15*h*h,0);p.vy-=16.3*h;
    if(p.jump===0)p.vy=0
   }
   if(!dx&&!dz)continue;
   const feet=p.base+Math.max(p.jump,.03);
   // Keep feet on solid surfaces. A low flower border can be cleared in a jump.
   const clear=(x,z)=>{
    let y=ctx.height(x,z);
    if(y>feet+.425)return false;
    if(ctx.blocked(x,z,.357,Math.max(feet,y),1.68))return false;
    return true
   };
   let x=p.x,z=p.z;
   if(clear(x+dx,z+dz)){p.x+=dx;p.z+=dz}
   else {
    let hit=false;
    if(dx&&clear(x+dx,z)){p.x+=dx;hit=true}
    if(dz&&clear(p.x,z+dz)){p.z+=dz;hit=true}
    if(!hit){
     // Slide along diagonal façades rather than snapping to an axis.
     for(let a of ctx.around(x,z)){
      if(a.top<feet||a.base>feet+1.7)continue;
      let u=x-a.x,v=z-a.z,bx=Math.abs(u*a.c-v*a.s)-a.hw,bz=Math.abs(u*a.s+v*a.c)-a.hd;
      if(Math.max(bx,bz)>.58)continue;
      let t=bx>bz?a.s:a.c,w=bx>bz?a.c:-a.s,j=t*dx+w*dz;
      if(Math.abs(j)>.0005&&clear(x+t*j,z+w*j)){p.x+=t*j;p.z+=w*j;break}
     }
    }
   }
   let g=ctx.height(p.x,p.z);
   if(p.jump>0||p.base>g+.28){
    for(let a of ctx.around(p.x,p.z)){
     if(a.top<=g||a.top>feet+.18||a.top>1.7)continue;
     let x=p.x-a.x,z=p.z-a.z;
     if(Math.abs(x*a.c-z*a.s)<=a.hw+.36&&Math.abs(x*a.s+z*a.c)<=a.hd+.36)g=a.top
    }
   }
   if(p.base-g>.26)p.jump+=p.base-g;
   if(g-p.base>.142&&p.jump>0)p.jump=Math.max(0,p.jump-(g-p.base));
   p.base=g
  }
  p.groundSpeed=Math.hypot(p.x-startX,p.z-startZ)/Math.max(dt,.0001);
  this.bob+=dt*p.groundSpeed*2.54;
  this.floor=damp(this.floor,p.base,17,dt)
 }
 camera(dt,aspect){
  const cam=this.cam,p=this.player,fly=this.fly,eye=this.eye,look=this.look,dir=this.dir;
  const s=Math.sin(this.angle),c=Math.cos(this.angle),h=Math.cos(this.pitch),v=Math.sin(this.pitch);
  let show=this.mode===0;
  let portrait=clamp((1.1-aspect)*1.65,0,1);
  let fov=54+portrait*13;
  if(this.mode===2){
   let arm=this.radius;
   look.set(this.airX,1.15,this.airZ);
   eye.set(look.x-s*arm*h,Math.max(76,arm*v+1.15),look.z-c*arm*h);
   fov=50+portrait*15
  }else if(this.mode===1){
   let d=Math.min(1,Math.hypot(p.vx,p.vz)*.22);
   eye.set(p.x,this.floor+1.624+p.jump+Math.sin(this.bob)*d*.024,p.z);
   look.set(p.x+s*h,eye.y-v,p.z+c*h);
   fov=66+portrait*7
  }else{
   const max=this.dist,high=this.floor+1.58+Math.min(.38,(max-3.25)*.138)+p.jump*.53;
   let shoulder=.55*(1-portrait*.36)*clamp(this.arm/3,0,1);
   if(this.ctx.blocked(p.x-c*shoulder,p.z+s*shoulder,.22,high-.23,.43,true))shoulder=0;
   look.set(p.x-c*shoulder,high,p.z+s*shoulder);dir.set(-s*h,v,-c*h);
   let desired=max;
   for(let m=.33;m<max;m+=.165){
    let x=look.x+dir.x*m,z=look.z+dir.z*m,y=high+dir.y*m;
    if(this.ctx.blocked(x,z,.15,y-.16,.32,true)||this.ctx.height(x,z)>.5+y){
     desired=Math.max(.135,m-.24);break
    }
   }
   this.arm=Math.min(desired,damp(this.arm,desired,8.9,dt));
   show=this.arm>1.19;
   eye.copy(look).addScaledVector(dir,this.arm);
   let floor=this.ctx.height(eye.x,eye.z)+.25;
   if(eye.y<floor){look.y+=floor-eye.y;eye.y=floor}
   if(!show){eye.copy(look);eye.y=this.floor+1.645+p.jump;look.copy(eye).sub(dir)}
   fov+=clamp((Math.hypot(p.vx,p.vz)-3.5)*1.43,0,6)
  }
  this.setView(eye,look,fov,aspect);
  return show
 }
 setView(eye,look,fov,aspect){
  const cam=this.cam;
  cam.position.copy(eye);cam.lookAt(look);cam.aspect=aspect;cam.fov=fov;
  cam.near=clamp(Math.min(eye.y*.235,Math.max(eye.y*.031,(eye.y-78)*.62)),.126,108);
  cam.far=Math.max(2210,eye.y*2.96);
  cam.updateProjectionMatrix()
 }
}

