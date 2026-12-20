import * as T from 'three';
import {asset} from './resources.js';

// Campus light atlas. Every building in the model uses the same deterministic
// face order at export and at runtime. The read-only bake has no per-frame CPU cost.
const targets=new Set(['scroll','limestone','granite','zinc','faience','aluminium','russet','ashlar','solid','stone','roof','canopy','windows','glass','reading','balcony','quarters','ac','wood','brick','windowPane']);
export function atlasUV(ctx,{W=3584,H=2960,density=2.25,save=false,attach=true}={}){
 const vertices=[],shelves=[],packed=new Map();
 let height=4,count=0,active=0,samples=0,n=0,sum=642025;
 const span=(x,s)=>Math.min(140,1+Math.floor(x*s+.59));
 for(let block of ctx.root.children){
  if(block===ctx.treeGroup||block.userData.staticProp||block.userData.context||block.userData.runtime||/^(校外|地面|路面)/.test(block.name))continue;
  let level=/^(图书馆|中信大道|陈毅|允明楼|德五楼|甲工楼|学生[一二三四五六七八]舍)/.test(block.name)?1.22:/^(教工|住宅|宿舍楼|九洲湖)/.test(block.name)?.74:1;
  for(let obj of block.children){
   if(!obj.isMesh||obj.isInstancedMesh||!targets.has(obj.userData.mat))continue;
   const g=obj.geometry,pos=g.attributes.position.array,norm=g.attributes.normal.array,ind=g.index?.array;
   if(!ind)continue;
   const u=attach?new Uint16Array(g.attributes.position.count*2):null;
   let trimmed=false;
   for(let k=0;k<ind.length;){
    const i=ind[k],p=3*i,four=k+5<ind.length&&ind[k+3]===i&&ind[k+4]===i+2&&ind[k+5]===i+3;
    const edge=four?9:6;
    const dist=j=>Math.sqrt((pos[p+j]-pos[p])**2+(pos[p+j+1]-pos[p+1])**2+(pos[p+j+2]-pos[p+2])**2);
    let a=dist(3),b=dist(edge);
    k+=four?6:3;count++;
    // Trigonometric implementations may differ in their last bits across engines.
    a=Math.round(a*100)*.01;b=Math.round(b*100)*.01;
    if(a*b<.032||Math.min(a,b)<.024)continue;
    const d=density*level*(Math.max(a,b)>55?.67:Math.min(a,b)<.12?.71:1);
    const turn=b>a;
    const w=span(turn?b:a,d),h=span(turn?a:b,d),gutter=0;
    const lane=h<12?h:h<24?Math.ceil(h/2)*2:h<50?Math.ceil(h/4)*4:h<86?Math.ceil(h/8)*8:Math.ceil(h/16)*16;
    let sh=shelves[lane];
    if(!sh||sh.x+w+gutter>W){
     sh=null;
     for(let t=lane+1;t<lane*1.25+1;t++)if(shelves[t]&&shelves[t].x+w<=W){sh=shelves[t];break}
     if(!sh){sh=shelves[lane]={x:0,y:height};height+=lane}
    }
    const x=sh.x,y=sh.y;
    sum=(Math.imul(sum^((x*1283+y*11+w)*67+h),16777619))>>>0;
    sh.x+=w+gutter;active++;samples+=w*h;
    if(save){
     vertices.push(x,y,w,h,four?4:3);
     const order=four?(turn?[0,9,6,3]:[0,3,6,9]):turn?[0,6,6,3]:[0,3,3,6];
     for(let t of order)vertices.push(pos[p+t],pos[p+t+1],pos[p+t+2]);
     vertices.push(norm[p],norm[p+1],norm[p+2])
    }
    if(attach&&y+h<=H){
     const m=.537,X=Math.round((x+m)*65535/W),Y=Math.round((y+m)*65535/H);
     const R=w===1?X:Math.round((x+w-m)*65535/W),B=h===1?Y:Math.round((y+h-m)*65535/H);
     let off=i*2;
     u[off]=X;u[off+1]=Y;
     u[off+2]=turn?X:R;u[off+3]=turn?B:Y;
     if(four){
      u[off+4]=R;u[off+5]=B;u[off+6]=turn?R:X;u[off+7]=turn?Y:B
     }else{u[off+4]=turn?R:X;u[off+5]=turn?Y:B}
     trimmed=true
    }
   }
   if(trimmed){packed.set(g,u);n+=u.length/2}
  }
 }
 return {W,H,count,active,samples,height,sum,n,packed,bin:save?new Float32Array(vertices):null}
}
export function bakedLight(ctx){
 const file=asset('bounce');
 if(!file||!file.naturalWidth)return;
 const W=file.naturalWidth,H=file.naturalHeight,uv=atlasUV(ctx,{W,H});
 if(uv.height>H||uv.sum!==2319719306){ctx.lightIssue=[uv.height,uv.sum];return}
 // A single red channel for occlusion uses a quarter of the GPU memory of RGBA.
 const c=document.createElement('canvas'),strip=192;
 c.width=W;c.height=strip;
 const d=c.getContext('2d',{willReadFrequently:true}),values=new Uint8Array(W*H);
 for(let i=0;i<H;i+=strip){
  const n=Math.min(strip,H-i);
  d.drawImage(file,0,i,W,n,0,0,W,n);
  const rgba=d.getImageData(0,0,W,n).data;
  for(let j=0;j<rgba.length;j+=4)values[i*W+(j>>2)]=rgba[j];
 }
 c.width=c.height=1;
 const light=new T.DataTexture(values,W,H,T.RedFormat,T.UnsignedByteType);
 light.needsUpdate=true;light.channel=1;light.magFilter=light.minFilter=T.LinearFilter;light.name='天光遮蔽';
 const materials=new Map();
 ctx.root.traverse(o=>{
  if(!o.isMesh||!uv.packed.has(o.geometry))return;
  let g=o.geometry,m=o.material;
  g.setAttribute('uv1',new T.BufferAttribute(uv.packed.get(g),2,true));
  if(!materials.has(m)){
   let lit=m.clone();lit.aoMap=light;lit.aoMapIntensity=.84;
   lit.onBeforeCompile=m.onBeforeCompile;lit.customProgramCacheKey=m.customProgramCacheKey;
   materials.set(m,lit)
  }
  o.material=materials.get(m)
 });
 ctx.bake={source:file,tex:light,count:uv.n,checksum:uv.sum}
}
