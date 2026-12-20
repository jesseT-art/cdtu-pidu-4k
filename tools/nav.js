import * as T from 'three';
import {Campus,info} from '../src/world.js';
import {arrange} from '../src/arrange.js';
import {Motion} from '../src/motion.js';
import {Finder} from '../src/navigation.js';
import {places,byId,bridges,interp,length} from '../src/campus.js';
import {roads,paths} from '../src/campus.js';
const ctx=new Campus();ctx.materials.water=ctx.materials.solid;arrange(ctx);
window.data=()=>({buildings:ctx.marks,bridges,roads,paths,places,blocks:ctx.blocks,trees:ctx.trees.map(({x,z,kind})=>[x,z,kind])});
let t=performance.now();
const finder=new Finder(ctx),walker=new Motion(ctx,new T.PerspectiveCamera());
function inspect(){
 const all=[];
 let error=[];
 for(let [pts,w,name] of bridges){
  const n=length(pts),bad=[];
  for(let i=0;i<n;i+=.33){
   const [x,z]=interp(pts,i);if(ctx.blocked(x,z,.36,ctx.height(x,z)))bad.push([Math.round(x),Math.round(z)])
  }
  if(bad.length)error.push([name,bad[0],bad.at(-1),bad.length])
 }
 for(let p of places){
   let a=ctx.free(...p.spawn.slice(0,2)),b=byId.square.spawn.slice(0,2),s=performance.now(),r=finder.path(b,a);
   let count=r?.length,len=r?Math.round(length(r)):null;
   let bad=null;
   for(let i=0;i<len;i+=.118){
    let [x,z]=interp(r,i);
    if(ctx.blocked(x,z,.357,ctx.height(x,z))){bad=[x,z];break}
   }
   all.push([p.id,a,count,len,Math.round(performance.now()-s),bad])
 }
 return [Math.round(performance.now()-t),all,error]
}
window.grid=inspect;
window.each=(key)=>{
 let error=[],cost=performance.now(),n=0;
 for(let p of places){
  let k=byId[key];
  if(k===p)continue;
  let r=finder.path(ctx.free(p.spawn[0],p.spawn[1]),ctx.free(k.spawn[0],k.spawn[1]));
  if(!r)error.push([p.id,k.id,'no path']);
  else{
   let L=length(r);
   for(let d=0;d<L;d+=.21){
    let [x,z]=interp(r,d);
    if(ctx.blocked(x,z,.357,ctx.height(x,z))){error.push([p.id,k.id,x,z]);break}
   }
   walker.go(p);walker.follow(r,k);
   let frames=0;
   while(walker.walk&&walker.walk.s<walker.walk.distance-.08&&frames++<4200){
    if(!walker.advance(.1,true)){
     error.push([p.id,k.id,'auto',walker.player.x,walker.player.z]);break
    }
   }
   if(frames>=4200)error.push([p.id,k.id,'timeout']);
  }
  n++
 }
 return [key,Math.round(performance.now()-cost),n,error]
}
