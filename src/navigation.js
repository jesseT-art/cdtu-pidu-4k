
import * as T from 'three';
import {clamp,roads,paths,bridges,inside,lake,boundary,apron,parkZones,interp,length,PI,TAU} from './campus.js';
import {Builder,pack} from './mesh.js';

const left=-577,top=-44,unit=1.24,cols=828,rows=603,size=cols*rows;
const id=(x,z)=>Math.round((z-top)/unit)*cols+Math.round((x-left)/unit);
const point=i=>[left+i%cols*unit,top+Math.floor(i/cols)*unit];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const neighbors=[-1,1,-cols,cols,-cols-1,-cols+1,cols-1,cols+1];
function costs(ctx){
 const cv=document.createElement('canvas');cv.width=cols;cv.height=rows;
 const b=cv.getContext('2d',{willReadFrequently:true});b.scale(1/unit,1/unit);b.translate(-left+.5*unit,-top+.5*unit);
 const path=(p,w,c)=>{
  b.beginPath();for(let a of p)b.lineTo(a[0],a[1]);
  if(w){b.strokeStyle=c;b.lineWidth=w;b.stroke()}else{b.fillStyle=c;b.fill()}
 };
 b.fillStyle='#777';b.fillRect(left,top,cols*unit,rows*unit);
 b.lineJoin='round';b.lineCap='round';
 for(let [w,p] of [...roads,...paths])path(p,w+1.1,'#151515');
 path(apron,0,'#050505');b.fillStyle='#222';b.fillRect(-24,164,48,55);
 path([[-10,1],[-10,38],[-9,51]],5,'#111');
 path([[10,1],[10,38],[9,51]],5,'#111');
 for(let [p,w] of bridges)path(p,w-.98,'#000');
 for(let a of ctx.blocks){
  if(a.top<.16||a.base>2.4)continue;
  b.save();b.translate(a.x,a.z);b.rotate(-a.angle);b.fillStyle='#ededed';
  b.fillRect(-a.hw-1.83,-a.hd-1.83,a.hw*2+3.66,a.hd*2+3.66);b.restore()
 }
 const data=b.getImageData(0,0,cols,rows).data,weights=new Float32Array(size);
 for(let i=0;i<size;i++)weights[i]=1+(data[i*4]/140)**1.46;
 cv.width=1;cv.height=1;return weights
}
// Evaluate the same walkable surfaces as the player, only where the search goes.
export class Finder{
 constructor(ctx){
  this.ctx=ctx;
  this.weights=costs(ctx);this.g=new Float32Array(size);this.came=new Int32Array(size);
  this.valid=new Int8Array(size);this.heights=new Float32Array(size);this.closed=new Uint8Array(size);
  this.nodes=new Int32Array(size);this.ranks=new Float32Array(size)
 }
 clear(x,z,r=.52){
  return !this.ctx.blocked(x,z,r,this.ctx.height(x,z))
 }
 good(k){
  if(k<0||k>=size)return false;
  if(!this.valid[k]){const [x,z]=point(k);let h=this.heights[k]=this.ctx.height(x,z);this.valid[k]=this.ctx.blocked(x,z,.52,h)?-1:1}
  return this.valid[k]===1
 }
 segment(a,b,r=.405){
  let n=Math.ceil(dist(a,b)/.155),last=this.ctx.height(...a);
  for(let i=1;i<n;i++){
   let f=i/n,x=a[0]+f*(b[0]-a[0]),z=a[1]+f*(b[1]-a[1]),floor=this.ctx.height(x,z);
   if(Math.abs(floor-last)>.407||this.ctx.blocked(x,z,r,floor))return false;
   last=floor
  }
  return Math.abs(last-this.ctx.height(...b))<.41
 }
 snap(pt){
  const i=id(...pt);
  for(let a=0;a<=6;a++){
   let best=-1,d=999;
   for(let v=-a;v<=a;v++)for(let u=-a;u<=a;u++){
    if(a>0&&Math.abs(u)!==a&&Math.abs(v)!==a)continue;
    let k=i+u+v*cols;if(!this.good(k))continue;
    let dst=dist(point(k),pt);
    if(dst<d&&this.segment(pt,point(k),.352)){best=k;d=dst}
   }
   if(best>=0)return best
  }
  return -1
 }
 push(node,rank){
  let a=this.end++;
  while(a>0){
   let p=(a-1)>>1;if(this.ranks[p]<=rank)break;
   this.nodes[a]=this.nodes[p];this.ranks[a]=this.ranks[p];a=p
  }
  this.ranks[a]=rank;this.nodes[a]=node
 }
 pop(){
  this.end--;
  let a=0,n=this.nodes[0],rank=this.ranks[this.end];
  for(;;){
   let b=2*a+1;
   if(b>=this.end)break;
   if(b+1<this.end&&this.ranks[b+1]<this.ranks[b])b++;
   if(this.ranks[b]>=rank)break;
   this.ranks[a]=this.ranks[b];this.nodes[a]=this.nodes[b];a=b
  }
  this.nodes[a]=this.nodes[this.end];this.ranks[a]=rank;return n
 }
 path(start,goal){
  let a=this.snap(start),b=this.snap(goal);
  if(a<0||b<0)return null;
  let bx=b%cols,bz=Math.floor(b/cols);
  this.closed.fill(0);this.g.fill(Infinity);
  this.end=0;this.g[a]=0;this.push(a,0);
  while(this.end){
   let k=this.pop();
   if(k===b){
    let p=[goal];while(k!==a){p.push(point(k));k=this.came[k]}
    p.push(point(a),start);p.reverse();
    // Round off stair-stepping on a grid without cutting across walls or water.
    let simple=[start],j=0;
    while(j<p.length-1){
     let u=Math.min(j+14,p.length-1);
     while(u>j+1&&!this.segment(p[j],p[u],j?.57:.38))u--;
     if(u===j+1&&!this.segment(p[j],p[u],.355))return null;
     if(dist(p[u],simple[simple.length-1])>.03)simple.push(p[u]);
     j=u
    }
    if(simple.length<2)simple.push(goal);
    return simple
   }
   if(this.closed[k])continue;
   this.closed[k]=1;
   for(let m=0;m<8;m++){
    let n=k+neighbors[m];if(this.closed[n]||!this.good(n))continue;
    if(m>=4&&(!this.good(k+(m%2?1:-1))||!this.good(k+(m<6?-cols:cols))))continue;
    let price=this.g[k]+(m>=4?1.414:1)*this.weights[n];
    if(price>=this.g[n])continue;
    const dx=Math.abs(n%cols-bx),dz=Math.abs(Math.floor(n/cols)-bz);
    if(Math.abs(this.heights[k]-this.heights[n])>.77)continue;
    if(this.weights[n]>1.91||this.weights[k]>1.91||Math.abs(n%cols-236)<21&&Math.abs(Math.floor(n/cols)-184)<12){
     if(!this.segment(point(k),point(n),.392))continue
    }
    this.came[n]=k;this.g[n]=price;
    this.push(n,price+1.42*(Math.max(dx,dz)+.414*Math.min(dx,dz)))
   }
  }
  return null
 }
}
export function guidance(scene,ctx){
 const group=new T.Group();group.name='漫游路线';scene.add(group);group.visible=false;
 const b=new Builder();
 for(let k of [-1,1])b.quad([0,.012,.55],[k*.53,.012,.08],[k*.53,.012,-.26],[0,.012,.14],0xffbf36);
 const arrows=new T.InstancedMesh(pack(b.batches.solid),new T.MeshBasicMaterial({color:0xffca39,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),32);
 arrows.frustumCulled=false;group.add(arrows);
 const ring=new T.Mesh(new T.RingGeometry(1.29,1.48,56),new T.MeshBasicMaterial({color:0xffcd43,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI*.5;group.add(ring);
 const flag=new T.Mesh(new T.ConeGeometry(.32,.54,7),new T.MeshBasicMaterial({color:0xffc236}));
 flag.rotation.x=PI;group.add(flag);
 let finder=null,route=[],target=null,last=-5,tip=0,matrix=new T.Object3D(),index=0;
 function stop(){group.visible=false;route=[];target=null}
 function start(p,place){
  finder??=new Finder(ctx);
  const end=place.spawn.slice(0,2);
  let path=finder.path([p.x,p.z],end);
  if(!path)return false;
  route=path;target=place;last=-9;tip=0;index=0;
  group.visible=true;
  flag.position.set(end[0],2.3,end[1]);ring.position.set(end[0],ctx.height(...end)+.19,end[1]);
  return true
 }
 function remaining(){return target?route.slice(index):null}
 function update(p,t,walking=false){
  if(!target)return null;
  flag.position.y=ring.position.y+1.93+Math.sin(t*2.7)*.19;
  let pt=[p.x,p.z];
  let end=target.spawn;
  if(dist(pt,end)<(walking?.09:3.37)){let place=target;stop();return {finished:place}}
  let best=Infinity,f=0;
  for(let i=index;i<Math.min(index+8,route.length-1);i++){
   let a=route[i],b=route[i+1],dx=b[0]-a[0],dz=b[1]-a[1];
   let progress=clamp(((pt[0]-a[0])*dx+(pt[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
   let d=Math.hypot(pt[0]-a[0]-progress*dx,pt[1]-a[1]-progress*dz);
   if(d<best){index=i;best=d;f=progress}
  }
  if(!walking&&(best>6.75||index>0&&f===0&&best>3)&&t-last>1.12){
   if(!start(p,target)){last=t}else{last=t;f=0;best=0}
  }
  const path=remaining(),gone=dist(path[0],path[1])*f,d=length(path)-gone;
  const anchor=interp(path,gone+(best>4?.6:4.8));
  let angle=Math.atan2(anchor[0]-p.x,anchor[1]-p.z);
  arrows.count=0;
  for(let j=2+t*1.6%3.12;j<Math.min(d,98);j+=3.12){
   let [x,z,a]=interp(path,j+gone);
   matrix.position.set(x,ctx.height(x,z)+.134,z);matrix.rotation.y=a;
   matrix.scale.setScalar(.91+.075*Math.sin(t*3+j));matrix.updateMatrix();arrows.setMatrixAt(arrows.count++,matrix.matrix)
  }
  arrows.instanceMatrix.needsUpdate=true;
  return {d:Math.round(d+best),angle,name:target.name}
 }
 return {start,stop,update,remaining,get target(){return target}}
}

