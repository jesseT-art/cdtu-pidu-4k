
import * as T from 'three';
import {rad,PI,TAU,lerp,clamp,rng,rot,boxPoly} from './campus.js';

// Local coordinates are metres. The ground plane is (x,z), with y increasing upwards.
const swatches=new Map();
export function rgb(c){
 if(typeof c==='object')return c;
 if(!swatches.has(c)){
  let t=new T.Color(c);
  swatches.set(c,[t.r,t.g,t.b]);
 }
 return swatches.get(c)
}
export function tint(c,k){let v=rgb(c);return [v[0]*k,v[1]*k,v[2]*k]}
export function between(a,b,t){a=rgb(a);b=rgb(b);return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
// Periodic albedo and relief share the same metre grid. A standing seam always
// follows the roof slope. Joined surfaces keep continuous grout at corners.
export const metric={limestone:[4.8,3],faience:[2.4,1.6],zinc:[3.2,1.6],aluminium:[3.6,2.4],granite:[3.6,2.4],russet:[2.4,3]};
const defaultUV=[0,0,1,0,1,1,0,1];
export const nested=(g,fn)=>{fn(g);return g};
const fresh=()=>({p:[],n:[],uv:[],col:[],idx:[]});
export function pack(r){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(r.p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(r.n,3));
 g.setAttribute('color',new T.Float32BufferAttribute(r.col,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(r.uv,2));
 g.setIndex(r.idx);
 g.computeBoundingSphere();
 return g;
}
export class Builder{
 constructor(ctx=null,name='shape',ox=0,oz=0,angle=0,oy=0){
  this.ctx=ctx;this.name=name;this.ox=ox;this.oy=oy;this.oz=oz;this.a=angle;
  this.c=Math.cos(angle);this.s=Math.sin(angle);this.batches={};this.mat='solid';
 }
 p(x,y,z){return [this.ox+x*this.c+z*this.s,this.oy+y,this.oz-x*this.s+z*this.c]}
 xy(x,z){return [this.ox+x*this.c+z*this.s,this.oz-x*this.s+z*this.c]}
 group(x,z,angle,fn,y=0){
  let [cx,cz]=this.xy(x,z),g=new Builder(this.ctx,this.name,cx,cz,this.a+angle,this.oy+y);
  g.batches=this.batches;g.mat=this.mat;fn(g);return this;
 }
 use(mat,fn){const old=this.mat;this.mat=mat;fn(this);this.mat=old;return this}
 boxCollider(x,z,w,d,h=40,angle=0,y=0,kind='wall'){
  let [cx,cz]=this.xy(x,z);
  this.ctx?.obstacle(cx,cz,w,d,h+this.oy,this.a+angle,y+this.oy,kind)
 }
 mark(x,z,w,d,angle=0,kind='academic'){
  let [cx,cz]=this.xy(x,z);
  this.ctx?.marks.push({poly:boxPoly(cx,cz,w,d,this.a+angle),kind,name:this.name})
 }
 face(v,color,uv=defaultUV,m=this.mat,vertexColors=null,normals=null){
  const b=this.batches[m]||(this.batches[m]=fresh()),n=v.length,idx=b.p.length/3;
  const V=v[0],A=v[1],B=v[2],ax=A[0]-V[0],ay=A[1]-V[1],az=A[2]-V[2],bx=B[0]-V[0],by=B[1]-V[1],bz=B[2]-V[2];
  let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  let div=Math.hypot(nx,ny,nz);if(div<1e-10)return;
  nx/=div;ny/=div;nz/=div;
  const span=metric[m],normalXZ=span?Math.hypot(nx,nz):0;
  let tx=1,tz=0;
  if(span&&normalXZ>1e-4){tx=-nz/normalXZ;tz=nx/normalXZ}
  const c=rgb(color);
  for(let i=0;i<n;i++){
   const p=v[i],col=vertexColors?rgb(vertexColors[i]):c;
   b.p.push(p[0],p[1],p[2]);
   if(normals){let nm=normals[i];b.n.push(nm[0],nm[1],nm[2])}else b.n.push(nx,ny,nz);
   b.col.push(col[0],col[1],col[2]);if(span){
    const v=normalXZ<1e-4?-p[2]:p[1]*normalXZ+(p[0]*tz-p[2]*tx)*-ny;
    b.uv.push((p[0]*tx+p[2]*tz)/span[0],v/span[1])
   }else b.uv.push(uv[i*2],uv[i*2+1])
  }
  b.idx.push(idx,idx+1,idx+2);if(n===4)b.idx.push(idx,idx+2,idx+3);
 }
 quad(a,b,c,d,col,m=this.mat,uv=defaultUV,vc=null){
  this.face([this.p(...a),this.p(...b),this.p(...c),this.p(...d)],col,uv,m,vc)
 }
 tri(a,b,c,col,m=this.mat,uv=defaultUV,vc=null){
  this.face([this.p(...a),this.p(...b),this.p(...c)],col,uv,m,vc)
 }
 // A box's height starts at y, so assemblies can be stacked without half-height arithmetic.
 box(x,z,y,w,d,h,col,mat=this.mat,fade=1){
  if(w<0.0001||h<0.0001||d<0.0001)return;
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
  const f0=this.p(l,y,a),f1=this.p(r,y,a),f2=this.p(r,y,b),f3=this.p(l,y,b);
  const F0=this.p(l,t,a),F1=this.p(r,t,a),F2=this.p(r,t,b),F3=this.p(l,t,b);
  let vc=null;
  if(fade!==1){const low=tint(col,fade);vc=[low,low,col,col]}
  this.face([f1,f0,F0,F1],col,defaultUV,mat,vc);
  this.face([f2,f1,F1,F2],col,defaultUV,mat,vc);
  this.face([f3,f2,F2,F3],col,defaultUV,mat,vc);
  this.face([f0,f3,F3,F0],col,defaultUV,mat,vc);
  this.face([F3,F2,F1,F0],col,defaultUV,mat);
  if(y>.12)this.face([f0,f1,f2,f3],tint(col,.86),defaultUV,mat);
 }
 slab(x,z,y,w,d,col,mat=this.mat,repeat=0,turn=0){
  if(turn)return this.group(x,z,turn,g=>g.slab(0,0,y,w,d,col,mat,repeat));
  let a=w/2,b=d/2;
  const uv=repeat?[0,0,w/repeat,0,w/repeat,d/repeat,0,d/repeat]:defaultUV;
  this.quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],col,mat,uv)
 }
 wall(x,z,y,w,h,col,mat=this.mat,dir=0,repx=1,repy=1,offset=0){
  const c=Math.cos(dir)*w/2,s=Math.sin(dir)*w/2;
  this.quad([x+c,y,z-s],[x-c,y,z+s],[x-c,y+h,z+s],[x+c,y+h,z-s],col,mat,[offset,0,offset+repx,0,offset+repx,repy,offset,repy])
 }
 poly(points,y,col,mat=this.mat,repeat=6){
  const pts=points.map(([a,b])=>new T.Vector2(a,b));
  const triangles=T.ShapeUtils.triangulateShape(pts,[]);
  for(const t of triangles){
   const v=t.map(i=>points[i]);
   let [a,b,c]=v;
   if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0)v.reverse();
   this.face(v.map(([x,z])=>this.p(x,y,z)),col,v.flatMap(([x,z])=>[x/repeat,-z/repeat]),mat);
  }
 }
 extrusion(points,y,h,col,mat=this.mat){
  this.poly(points,y+h,col,mat);
  let area=points.reduce((sum,[x,z],i)=>{let [u,v]=points[(i+1)%points.length];return sum+x*v-u*z},0);
  for(let i=0;i<points.length;i++){
   let [a,b]=[points[i],points[(i+1)%points.length]];if(area>0)[a,b]=[b,a];
   this.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],col,mat)
  }
 }
 profile(points,z,d,col,mat=this.mat){
  const pts=points.map(([a,b])=>new T.Vector2(a,b)),faces=T.ShapeUtils.triangulateShape(pts,[]);
  for(let t of faces){
   const v=t.map(i=>points[i]);
   let [a,b,c]=v;
   if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0)v.reverse();
   for(let side of [-1,1]){
    this.face(v.map(([x,y])=>this.p(x,y,z+side*d/2)),col,v.flatMap(([x,y])=>[x*.3,y*.3]),mat);v.reverse()
   }
  }
  let area=points.reduce((sum,[x,y],i)=>{let [u,v]=points[(i+1)%points.length];return sum+x*v-u*y},0);
  for(let i=0;i<points.length;i++){
   let [a,b]=[points[i],points[(i+1)%points.length]];if(area<0)[a,b]=[b,a];
   this.quad([a[0],a[1],z-d/2],[b[0],b[1],z-d/2],[b[0],b[1],z+d/2],[a[0],a[1],z+d/2],col,mat)
  }
 }
 disk(x,z,y,rx,rz,col,n=24,m=this.mat){
  const pt=t=>[x+rx*Math.cos(t),y,z+rz*Math.sin(t)];
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n;
   this.tri([x,y,z],pt(b),pt(a),col,m,[.5,.5,.5+.5*Math.cos(b),.5-.5*Math.sin(b),.5+.5*Math.cos(a),.5-.5*Math.sin(a)])
  }
 }
 cyl(x,z,y,r,h,col,n=12,rt=r,m=this.mat,rz=1){
  if(rt>0)this.disk(x,z,y+h,rt,rt*rz,col,n,m);
  const pt=(t,v,a)=>[x+a*Math.cos(t),v,z+a*rz*Math.sin(t)];
  for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+1)*TAU/n;
   if(rt>0)this.quad(pt(b,y,r),pt(a,y,r),pt(a,y+h,rt),pt(b,y+h,rt),col,m);
   else this.tri(pt(b,y,r),pt(a,y,r),[x,y+h,z],col,m)
  }
 }
 ring(x,z,y,rx,rz,w,col,n=40,start=0,end=TAU,m=this.mat){
  let pt=(a,d)=>[x+(rx+d)*Math.cos(a),y,z+(rz+d)*Math.sin(a)];
  for(let i=0;i<n;i++){
   let a=lerp(start,end,i/n),b=lerp(start,end,(i+1)/n);
   this.quad(pt(a,w),pt(a,0),pt(b,0),pt(b,w),col,m)
  }
 }
 beam(a,b,r,col,n=5,r2=r,m=this.mat){
  let p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p).normalize();
  const x=d.clone().cross(Math.abs(d.y)<.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize(),z=d.clone().cross(x);
  let pt=(p,t,r)=>[p.x+r*(x.x*Math.cos(t)+z.x*Math.sin(t)),p.y+r*(x.y*Math.cos(t)+z.y*Math.sin(t)),p.z+r*(x.z*Math.cos(t)+z.z*Math.sin(t))];
  for(let i=0;i<n;i++){
   let a=i*TAU/n,b=(i+1)*TAU/n;this.quad(pt(p,a,r),pt(p,b,r),pt(q,b,r2),pt(q,a,r2),col,m)
  }
 }
 ell(x,z,y,rx,rz,ry,col,n=7,k=4,m=this.mat,wobble=0,seed=0,fade=.75,smooth=false){
  let v=[],vcol=[],norm=[];
  const roll=rng(seed||67);
  for(let j=0;j<=k;j++){
   let b=PI*j/k,bs=Math.sin(b),bc=-Math.cos(b);
   for(let i=0;i<n;i++){
    let a=TAU*(i+(j%2)*.27)/n,dx=Math.cos(a)*bs,dz=Math.sin(a)*bs;
    let scale=1+(roll()-.5)*wobble*(j>0&&j<k?1:0);
    v.push(this.p(x+rx*dx*scale,y+ry*bc*scale,z+rz*dz*scale));
    vcol.push(tint(col,lerp(fade,1,Math.pow(j/k,.75))*(1+(roll()-.5)*wobble*.68)));
    norm.push([dx*this.c+dz*this.s,bc,-dx*this.s+dz*this.c])
   }
  }
  let tri=(a,b,c)=>this.face([v[a],v[b],v[c]],col,defaultUV,m,[vcol[a],vcol[b],vcol[c]],smooth?[norm[a],norm[b],norm[c]]:null);
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
   let a=j*n+i,b=j*n+(i+1)%n;
   if(j!==0)tri(a,a+n,b);
   if(j!==k-1)tri(a+n,b+n,b);
  }
 }
 segment(a,b,y,w,h,col,m=this.mat){
  const x=b[0]-a[0],z=b[1]-a[1];
  this.group((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(x,z),g=>{
   if(h)g.box(0,0,y,w,Math.hypot(x,z)+.015,h,col,m);else g.slab(0,0,y,w,Math.hypot(x,z)+.015,col,m)
  })
 }
 strip(path,y,w,col,m=this.mat,shift=0,scale=5){
  const rows=[];let dist=0,dir=null;
  for(let i=0;i<path.length;i++){
   let [x,z]=path[i],a=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)];
   let p=i?Math.atan2(x-a[0],z-a[1]):Math.atan2(b[0]-x,b[1]-z);
   let q=i<path.length-1?Math.atan2(b[0]-x,b[1]-z):p;
   let s=Math.atan2(Math.sin(p)+Math.sin(q),Math.cos(p)+Math.cos(q));
   let k=1/Math.max(.35,Math.abs(Math.cos(p-s))),r=Math.cos(s)*k,t=-Math.sin(s)*k;
   dist+=i?Math.hypot(x-a[0],z-a[1]):0;
   let h=typeof y==='function'?y(dist):y;
   rows.push([[x+r*(shift-w/2),h,z+t*(shift-w/2)],[x+r*(shift+w/2),h,z+t*(shift+w/2)],dist]);
   if(i){
    let [l,r,d]=rows[i-1],[L,R,D]=rows[i];
    this.quad(l,L,R,r,col,m,[0,d/scale,0,D/scale,w/scale,D/scale,w/scale,d/scale])
   }
  }
  return rows
 }
 sign(text,x,z,y,w,h,angle=0,color='#fff3c2',bg='',font='kai',bold=640){
  const id=this.ctx.signage(text,w,h,color,bg,font,bold);
  this.wall(x,z,y,w,h,0xffffff,id,angle)
 }
 finish(parent=this.ctx?.root){
  let root=new T.Group();root.name=this.name;
  for(let [m,b] of Object.entries(this.batches)){
   if(!b.idx.length)continue;
   let obj=new T.Mesh(pack(b),this.ctx?.materials[m]||new T.MeshLambertMaterial({vertexColors:true}));
   obj.name=this.name+' · '+m;
   obj.castShadow=!!metric[m]||['solid','wood','stone','roof','foliage','brick','canopy','ashlar'].includes(m);obj.receiveShadow=!['ao','glow'].includes(m);
   obj.userData.mat=m;
   root.add(obj)
  }
  this.batches={};if(parent)parent.add(root);
  return root;
 }
}

