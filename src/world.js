
import * as T from 'three';
import {Builder} from './mesh.js';
import {makeMaterials,signMaterial} from './materials.js';
import {lake,bridges,roads,paths,boundary,rot,onLine,inside,clamp,boxPoly,distSq,rad,TAU} from './campus.js';

const cell=(i,j)=>i*4096+j,unit=12;
export class Campus{
 constructor(){
  this.root=new T.Group();this.root.name='成都工业学院 · 郫都校区';
  this.blocks=[];this.grid=new Map();this.marks=[];this.surfaces=[];this.surfaceGrid=new Map();this.instances=[];this.signs=new Map();this.trees=[];
  this.tourRails=[];
  // Store shore segments in the same grid as solid obstacles, so a foot cannot overhang a bank.
  this.shore=new Map();
  for(let j=0;j<lake.length;j++){
   const a=lake[j],b=lake[(j+1)%lake.length];
   for(let m=Math.floor((Math.min(a[0],b[0])-2)/unit);m<=Math.floor((Math.max(a[0],b[0])+2)/unit);m++){
    for(let n=Math.floor((Math.min(a[1],b[1])-2)/unit);n<=Math.floor((Math.max(a[1],b[1])+2)/unit);n++){
     let k=cell(m,n);if(!this.shore.has(k))this.shore.set(k,[]);this.shore.get(k).push([a,b])
    }
   }
  }
  Object.assign(this,makeMaterials());
 }
 set(name,fn){
  let b=new Builder(this,name);fn(b);return b.finish();
 }
 signage(text,w,h,c,bg,f,bold){
  let key=[text,Math.round(w/h*100),c,bg,f,bold].join('_');
  if(!this.signs.has(key)){
    let tag='字牌'+this.signs.size;let m=signMaterial(text,w,h,c,bg,f,bold);this.materials[tag]=m;this.signs.set(key,tag)
  }
  return this.signs.get(key)
 }
 obstacle(x,z,w,d,top,angle=0,base=0,kind='wall'){
  let a={x,z,hw:w*.5,hd:d*.5,c:Math.cos(angle),s:Math.sin(angle),angle,top,base,kind};this.blocks.push(a);
  let u=Math.abs(a.c*a.hw)+Math.abs(a.s*a.hd)+1.9,v=Math.abs(a.s*a.hw)+Math.abs(a.c*a.hd)+1.9;
  for(let i=Math.floor((x-u)/unit);i<=Math.floor((x+u)/unit);i++)
   for(let j=Math.floor((z-v)/unit);j<=Math.floor((z+v)/unit);j++){
    let k=cell(i,j);if(!this.grid.has(k))this.grid.set(k,[]);this.grid.get(k).push(a);
   }
 }
 around(x,z){return this.grid.get(cell(Math.floor(x/unit),Math.floor(z/unit)))||[]}
 inWater(x,z,r=.33){
  if(z<36||z>407||x<-432||x>406)return false;
  if(!inside(x,z,lake)){
   let bank=this.shore.get(cell(Math.floor(x/unit),Math.floor(z/unit)));
   if(!bank||!bank.some(([a,b])=>distSq(x,z,a,b)<r*r))return false;
  }
  for(let [p,w] of bridges)if(onLine(x,z,p,w*.5-r))return false;
  return true
 }
 surface(x,z,w,d,a,from,to=from,deck=null){
  const c=Math.cos(a),s=Math.sin(a),lift={x,z,w,d,c,s,from,to,deck};
  this.surfaces.push(lift);
  const sx=(Math.abs(c*w)+Math.abs(s*d)+(deck?w:0))*.5+.1,sz=(Math.abs(s*w)+Math.abs(c*d)+(deck?w:0))*.5+.1;
  for(let i=Math.floor((x-sx)/unit);i<=Math.floor((x+sx)/unit);i++)
   for(let j=Math.floor((z-sz)/unit);j<=Math.floor((z+sz)/unit);j++){
    let k=cell(i,j);if(!this.surfaceGrid.has(k))this.surfaceGrid.set(k,[]);this.surfaceGrid.get(k).push(lift)
   }
 }
 height(x,z){
  const floors=this.surfaceGrid.get(cell(Math.floor(x/unit),Math.floor(z/unit)));
  let y=.09;if(!floors)return y;
  for(const a of floors){
   let u=x-a.x,v=z-a.z,dx=u*a.c-v*a.s,dz=u*a.s+v*a.c;
   if(Math.abs(dx)>=a.w*.5)continue;
   if(a.deck){
    let t=clamp(dz+a.d*.5,0,a.d),b=dz+a.d*.5-t;
    if(dx*dx+b*b<a.w*a.w*.25)y=Math.max(y,a.deck.ya(a.deck.offset+t));
   }else if(Math.abs(dz)<a.d*.5)y=Math.max(y,a.from+(a.to-a.from)*(dz/a.d+.5))
  }
  return y
 }
 blocked(x,z,r=.42,feet=.1,h=1.72,see=false){
  if(!see&&(!inside(x,z,boundary)||this.inWater(x,z,r)))return true;
  for(let a of this.around(x,z)){
   if(feet>a.top-.045||feet+h<a.base+.02||see&&['tree','bench','railing','pole'].includes(a.kind))continue;
   let u=x-a.x,v=z-a.z,dx=Math.abs(u*a.c-v*a.s)-a.hw;
   if(dx>r)continue;
   let dz=Math.abs(u*a.s+v*a.c)-a.hd;
   if(dz<=r && (dx<0||dz<0||dx*dx+dz*dz<r*r))return true;
  }
  return false
 }
 free(x,z,r=.5){
  if(!this.blocked(x,z,r,this.height(x,z)))return [x,z];
  for(let k=.5;k<=45;k+=.6)for(let i=0;i<32;i++){
   let u=x+k*Math.sin(i*TAU/32),v=z+k*Math.cos(i*TAU/32);
   if(!this.blocked(u,v,r,this.height(u,v)))return [u,v];
  }
  return [-11,-8]
 }
 finishShade(){
  const a=this.ao,c=a.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,a.width,a.height);
  c.scale(a.width/1080,a.height/840);c.translate(600,100);
  for(let b of this.blocks){
   if(b.base>1.2||b.kind==='pole'||b.kind==='railing')continue;
   let hw=b.hw,hd=b.hd;
   if(b.kind==='tree'){
    let r=Math.min(4.2,b.top*.38),g=c.createRadialGradient(b.x,b.z,.18,b.x,b.z,r);
    g.addColorStop(0,'rgba(5,16,13,.74)');g.addColorStop(.6,'rgba(10,20,32,.17)');g.addColorStop(1,'rgba(12,20,15,0)');
    c.fillStyle=g;c.fillRect(b.x-r,b.z-r,2*r,2*r);continue
   }
   c.save();c.translate(b.x,b.z);c.rotate(-b.angle);
   let k=b.top<2?.68:Math.min(4,b.top*.21);
   for(let j=1;j<=7;j++){
    let q=k*j/7;
    c.fillStyle='rgba(22,38,46,'+(.1*(8-j)/7)+')';c.fillRect(-hw-q,-hd-q,hw*2+q*2,hd*2+q*2)
   }
   c.restore()
  }
  // Ground contact under low shrubs is softer and wider than a trunk.
  // Stamps share one small gradient, keeping the dense planting cheap to rasterise.
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=64;
  const d=stamp.getContext('2d'),shade=d.createRadialGradient(32,32,1,32,32,32);
  shade.addColorStop(0,'rgba(10,18,22,.77)');
  shade.addColorStop(.44,'rgba(16,25,24,.42)');
  shade.addColorStop(.78,'rgba(19,26,30,.13)');
  shade.addColorStop(1,'rgba(9,20,26,0)');
  d.fillStyle=shade;d.fillRect(0,0,64,64);
  for(const t of this.trees)if((t.kind==='scrub'||t.kind==='purple')&&(!t.y||t.y<.15)){
   const sx=Math.max(.62,6.96*t.sx),sz=Math.max(.62,6.96*t.sz);
   c.drawImage(stamp,t.x-sx,t.z-sz,sx*2,sz*2)
  }
  c.setTransform(1,0,0,1,0,0);this.aoTex.needsUpdate=true;
 }
}
export function info(ctx){
 let triangles=0,calls=0,verts=0;
 ctx.root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry;calls++;triangles+=(g.index?.count||g.attributes.position.count)/3*(o.count||1);verts+=g.attributes.position.count});
 return {triangles:Math.round(triangles),verts,calls,obstacles:ctx.blocks.length,buildings:ctx.marks.length,trees:ctx.trees.length}
}

