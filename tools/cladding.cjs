// Portable, deterministic cladding generator. Image space x/right, y/down.
// Heights are measured in mm. Periodic noise and periodic gutters for every material.
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const out=path.resolve(process.argv[2]||'src/textures');
fs.mkdirSync(out,{recursive:true});
let state=73134;
function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
const clamp=(a,hi=1)=>Math.min(hi,Math.max(0,a)),fract=t=>t-Math.floor(t),S=t=>t*t*(3-2*t),mix=(a,b,x)=>a+(b-a)*x;
function tex(nx,ny=nx){
 const v=Float32Array.from({length:nx*ny},()=>rnd()-.5);
 return (x,y)=>{
  let i=Math.floor(x*=nx),j=Math.floor(y*=ny),u=S(x-i),w=S(y-j);
  const a=((i%nx)+nx)%nx,c=(a+1)%nx,b=(((j%ny)+ny)%ny)*nx,d=(b+nx)%v.length;
  return mix(mix(v[a+b],v[c+b],u),mix(v[a+d],v[c+d],u),w)
 }
}
async function material(name,N,W,H,X,Y,style){
 const M=Math.round(N*H/W),area=N*M,buf=Buffer.alloc(area),normal=Buffer.alloc(area*3),height=new Float32Array(area);
 const clouds=tex(5,6),flecks=tex(93,81),vein=tex(16,19),run=tex(154,3),sand=tex(315,258),tall=tex(41,7),brush=tex(15,257),blocks=tex(X,Y);
 const edge=(r,t)=>S(clamp(1-r/t));
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const x=(i+.5)/N,y=(j+.5)/M,o=i+j*N,grain=rnd()+rnd()-1,
  a=clouds(x,y),b=flecks(x,y),c=vein(x,y),u=run(x,y),e=sand(x,y),t=tall(x,y),
  stains=Math.max(0,u*.7+t*.4-.11),w=brush(x,y),sx=x*X,sy=y*Y,
  B=blocks(Math.floor(sx)/X,Math.floor(sy)/Y),
  dx=(fract(sx+.5)-.5)*W*1000/X,dy=(fract(sy+.5)-.5)*H*1000/Y,
  d=Math.min(Math.abs(dx),Math.abs(dy));
  let l=235,h=0;
  if(style==='metal'){
   let seam=edge(Math.abs(dx),6.6),shadow=edge(Math.abs(dx-6),15),cut=edge(Math.abs(dx+5),4.5);
   //Standing seam roofs have a raised double-fold and shallow water channels.
   h=seam*5+cut*1.4+(.45+a*.4)*Math.sin(x*X*Math.PI*4)+w*.035+grain*.025;
   l=243+a*4+t*4+u*5+w*3+grain*4-shadow*42+cut*11+seam*8
  }else if(style==='panel'){
   const joint=edge(d,10.6),edge2=edge(d-7,8)-edge(d,7);
   l=246+w*10+grain*3-c*3+u*3+t*4+B*6-110*joint+edge2*4-stains*11;
   h=grain*.024+w*.127+t*.17-3.2*joint+.2*edge2
  }else{
   const polished=style==='granite',porcelain=style==='tile',hot=style==='copper';
   const g=polished?6.3:porcelain?4.2:hot?5.7:9;
   const joint=edge(d,g),bevel=edge(d,g+3)-joint;
   const r=vein(x+.02*a,y+.024*b),mottle=clouds(x+.082*c,y+.018*a);
   const sands=grain*.52+e*.69+b*.34,crystal=S(clamp((Math.abs(sands)-.31)*4));
   const v1=.5-Math.abs(fract(c+r*.73+e*.17+t*.13)-.5);
   const stratum=Math.max(0,v1-.37);
   l=242+a*5+b*4+c*6-grain*5+(porcelain?13:polished?6:10)*B-22*stains+t*5-88*joint-16*bevel;
   h=.057*grain+.19*e+.08*b+.12*c-(porcelain?1:2.7)*joint-.92*bevel;
   if(polished){
    l=231+19*sands+21*grain+16*c+34*crystal*(sands<0?-1:.5)-82*joint-23*bevel;
    h=h*.57+.13*crystal
   }else if(porcelain){
    l+=w*5-4*e;h+=.07*w
   }else if(hot){
    l=226+19*a+27*c+18*b+13*e+19*B+26*mottle+7*grain-70*joint-11*bevel-78*stratum;
    h+=.2*sands
   }else{
    l+=w*6+5*mottle+7*r-54*stratum-6*crystal;h+=.36*r+.18*b+.43*sands
   }
  }
  buf[o]=Math.round(clamp(l,255));height[o]=h
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const k=j*N+i;
  const x=(height[k+(i? -1:N-1)]-height[k+(i===N-1?1-N:1)])*N/(W*2000);
  const y=(height[k+(j===M-1?N-area:N)]-height[k+(j?-N:area-N)])*M/(H*2000);
  const t=127/Math.hypot(x,y,1);
  normal[3*k]=Math.round(128+x*t);normal[3*k+1]=Math.round(128+y*t);normal[3*k+2]=Math.round(128+t)
 }
 const save=(buf,n,ch,q)=>sharp(buf,{raw:{width:N,height:M,channels:ch}}).jpeg({quality:q,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(path.join(out,n+'.jpg'));
 const [a,b]=await Promise.all([save(buf,name,1,92),save(normal,name+'N',3,94)]);
 console.log(name,N,M,Math.round((a.size+b.size)/1024)+' KiB')
}
(async()=>{
 for(const info of [
  ['limestone',1024,4.8,3,5,5,'limestone'],['faience',1024,2.4,1.6,12,16,'tile'],
  ['zinc',672,3.2,1.6,8,1,'metal'],['aluminium',768,3.6,2.4,4,4,'panel'],
  ['granite',1024,3.6,2.4,4,4,'granite'],['russet',832,2.4,3,2,5,'copper']
 ])await material(...info)
})().catch(e=>{console.error(e);process.exitCode=1});
