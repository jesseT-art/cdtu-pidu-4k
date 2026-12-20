import {embedded} from './payload.js';
import * as T from 'three';
const images=new Map(),textures=new Map();
let work;
export function prepare(progress){
 if(work)return work;
 const assets=Object.entries(embedded),missing=[];
 let ready=0;
 work=Promise.all(assets.map(([k,src])=>new Promise(resolve=>{
  let im=new Image(),settled=false,attempts=0,timer;
  function finish(ok){
   if(settled)return;
   clearTimeout(timer);im.onload=im.onerror=null;settled=true;
   if(ok)images.set(k,im);else missing.push(k);
   progress?.(++ready,assets.length);resolve()
  }
  im.onload=()=>finish(true);
  im.onerror=()=>{
   if(!attempts++&&!src.startsWith('data:')){im.src=src+'?retry=1';return}
   finish(false)
  };
  timer=setTimeout(()=>finish(false),55000);
  im.src=src
 }))).then(()=>missing);
 return work
}
export function asset(name){return images.get(name)}
export function photo(name,mode='surface'){
 if(!images.has(name))return null;
 const key=name+':'+mode;
 if(!textures.has(key)){
  const t=new T.Texture(images.get(name));
  t.name=name;t.colorSpace=mode==='normal'?T.NoColorSpace:T.SRGBColorSpace;
  t.wrapS=mode==='sprite'?T.ClampToEdgeWrapping:T.RepeatWrapping;
  t.wrapT=mode==='sky'||mode==='sprite'?T.ClampToEdgeWrapping:T.RepeatWrapping;
  t.anisotropy=mode==='sky'||mode==='sprite'?2:8;
  t.needsUpdate=true;textures.set(key,t)
 }
 return textures.get(key)
}
