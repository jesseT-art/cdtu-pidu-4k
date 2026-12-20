// Cubemap side faces to a vertically stacked latitude strip atlas. Elevation is
// restricted to the surroundings of the horizon. The rest comes from the sky.
const {open}=require('./browser.cjs'),sharp=require('sharp'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const N=+process.argv[2]||960,W=2048,H=200;
function unwrap(faces){
 const raw=Buffer.alloc(W*H*3);
 for(let x=0;x<W;x++){
  const theta=(x+.5)/W*2*Math.PI-Math.PI,face=Math.round(theta/(.5*Math.PI));
  const angle=theta-face*Math.PI*.5,src=faces[(face+4)%4],cos=Math.cos(angle);
  const u=(.5-.5*Math.tan(angle))*N-.5,i=Math.max(0,Math.min(N-2,Math.floor(u))),s=Math.min(1,Math.max(0,u-i));
  for(let y=0;y<H;y++){
   const pitch=(.5-(y+.5)/H)*1.002;
   const v=N*(.5-.5*Math.tan(pitch)/cos)-.5,j=Math.max(0,Math.min(N-2,Math.floor(v))),t=Math.min(1,Math.max(0,v-j));
   const a=(j*N+i)*3,b=a+N*3;
   for(let k=0;k<3;k++){
    const top=src[a+k]*(1-s)+src[a+k+3]*s,btm=src[b+k]*(1-s)+src[b+k+3]*s;
    raw[3*(y*W+x)+k]=Math.round((1-t)*top+t*btm)
   }
  }
 }
 return raw
}
(async()=>{
 const {b,p}=await open('webkit',{viewport:{width:N,height:N}});
 let errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1400))});
 try{
  await p.goto(pathToFileURL(path.resolve('build/probes.html')).href);
  await p.waitForFunction(()=>window.snapFace||false,null,{timeout:100000});
  const sites=await p.evaluate(()=>window.mirrors);
  if(H*sites.length>4096)throw Error('Atlas exceeds mobile budget');
  const rows=[];
  for(let j=0;j<sites.length;j++){
   const faces=[];
   for(let face=0;face<4;face++){
    const jpg=await p.evaluate(([i,k])=>window.snapFace(i,k),[j,face]);
    if(errors.length)throw Error(errors[0]);
    const {info,data}=await sharp(Buffer.from(jpg,'base64')).removeAlpha().raw().toBuffer({resolveWithObject:true});
    if(info.width!==N||info.height!==N||info.channels!==3)throw Error('Unexpected cubemap shape');
    faces.push(data)
   }
   rows.push(unwrap(faces));console.log(j+1,sites[j][0])
  }
  const info=await sharp(Buffer.concat(rows),{raw:{width:W,height:H*sites.length,channels:3}}).jpeg({quality:87,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile('src/textures/courtyard.jpg');
  console.log(info.width,info.height,info.size)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
