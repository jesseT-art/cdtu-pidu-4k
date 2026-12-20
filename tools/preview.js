import * as T from 'three';
import {Campus,info} from '../src/world.js';
import {arrange,drawWorld} from '../src/arrange.js';
import {visitor,students} from '../src/people.js';
import {Motion} from '../src/motion.js';
import {sky} from '../src/sky.js';
import {places,byId} from '../src/campus.js';
import {shots} from '../src/tour.js';
import {prepare} from '../src/resources.js';
(async()=>{let t=performance.now();await prepare();
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.append(renderer.domElement);
renderer.setSize(innerWidth,innerHeight);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,innerWidth/innerHeight,.16,2240),ctx=new Campus();
const atmosphere=sky(scene,ctx,renderer,false);
scene.add(ctx.root);arrange(ctx);
const motion=new Motion(ctx,cam),actor=visitor(scene),npc=students(scene,ctx);
console.log('built',performance.now()-t,JSON.stringify(info(ctx)),npc.count,'baked',ctx.bake?.count,ctx.lightIssue);
let tm=0;
window.test=(p,a,fov=52,zone=0,quality=1,time)=>{
 if(atmosphere.zone!==zone)atmosphere.change(zone);
 tm=time??tm+.521;ctx.clock.value=tm;
 let where='';
 if(typeof p==='string'){
  motion.switch(a||0);motion.go(byId[p]);let show=motion.camera(.6,innerWidth/innerHeight);actor.pose(.1,tm,motion.player,show);
  let u=motion.here;where=[u.x,u.z,u.base,motion.arm]
 }else{
  motion.setView(new T.Vector3(...p),new T.Vector3(...a),fov,innerWidth/innerHeight);
  actor.pose(.1,tm,motion.player,false)
 }
 npc.update(tm,cam,quality);drawWorld(renderer,cam,scene,ctx,atmosphere,tm,quality);
 return [Math.round(performance.now()-t),renderer.info.render.calls,renderer.info.render.triangles,where]
}
window.places=places;window.dests=places.map(p=>p.id);window.rows=shots;window.scene=scene;window.ctx=ctx;window.motion=motion;window.r=renderer;window.atmosphere=atmosphere;window.cam=cam;window.npc=npc;window.actor=actor;
window.snap=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;
let p=c.getContext('2d');p.drawImage(renderer.domElement,0,0,w,h);return c.toDataURL('image/jpeg',.91).split(',')[1]};
window.setSize=(w,h)=>{renderer.setSize(w,h)};
})();
