import * as T from 'three';
import {Campus} from '../src/world.js';
import {arrange,drawWorld} from '../src/arrange.js';
import {sky} from '../src/sky.js';
import {prepare} from '../src/resources.js';
import sites from '../src/reflection-sites.json';
(async()=>{
 await prepare();
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 document.body.appendChild(r.domElement);r.setSize(innerWidth,innerHeight);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(90,1,.097,1650);
 const ctx=new Campus(),env=sky(scene,ctx,r,false);
 if(ctx.surfaceU.uProbeAmount)ctx.surfaceU.uProbeAmount.value=0;
 scene.add(ctx.root);arrange(ctx);
 if(!ctx.bake)throw Error('Rebake before capturing glass reflections');
 ctx.clock.value=21.301;
 window.mirrors=sites;
 window.snapFace=(index,face)=>{
  const [name,x,y,z]=sites[index],a=face*Math.PI*.5;
  cam.position.set(x,y,z);cam.lookAt(x+Math.sin(a)*50,y,z+Math.cos(a)*50);
  drawWorld(r,cam,scene,ctx,env,21.301,2,true);
  if(r.getContext().getError()!==0)throw Error(name+' WebGL error');
  return r.domElement.toDataURL('image/jpeg',.984).slice(23)
 }
})()
