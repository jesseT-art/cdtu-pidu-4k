import {Campus} from '../src/world.js';
import {arrange} from '../src/arrange.js';
import {atlasUV} from '../src/radiance.js';
let ctx=new Campus();ctx.materials.water=ctx.materials.solid;arrange(ctx);
window.pack=(W,density,save)=>{
 let {bin,packed,...data}=atlasUV(ctx,{W,density,save,attach:false});
 if(save){
  const file=document.createElement('a');
  file.href=URL.createObjectURL(new Blob([bin],{type:'application/octet-stream'}));
  file.download='AO-input.bin';file.click()
 }
 return data
};
