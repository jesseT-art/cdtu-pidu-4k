// Original carved scroll pattern. No university photographs are bundled.
const sharp=require('sharp'),path=require('path');
const out=path.resolve(process.argv[2]||'src/textures');
const w=1280,h=384;
let d='',leaves='';
for(const s of [-1,1]){
 const xx=x=>640+s*x;
 for(const dir of [-1,1]){
  let y=v=>192+v*dir;
  for(let j=0;j<4;j++){
   let x=72+121*j,v=17+j*11;
   d+=`M${xx(x)} ${y(0)} q 0 ${dir*52} ${s*66} ${dir*56} c ${s*65} ${dir*5} ${s*49} ${dir*89} ${-8*s} ${dir*65} c ${-27*s} ${-12*dir} ${6*s} ${-50*dir} ${18*s} ${-21*dir} `;
   d+=`M${xx(x+28)} ${y(20)} c ${s*18} ${dir*33} ${s*88} ${dir*26} ${s*64} ${-dir*6} q ${-s*14} ${-dir*12} ${-s*26} 3 `;
   d+=`M${xx(x-1)} ${y(84)} q ${19*s} ${44*dir} ${s*4} ${dir*64} q ${42*s} ${10*dir} ${s*45} ${-dir*15} `;
   for(let k=0;k<5;k++){
    const a=k*1.2566;
    leaves+=`<ellipse cx="${xx(x+14+Math.cos(a)*16)}" cy="${y(66+Math.sin(a)*16)}" rx="9" ry="10"/>`;
   }
  }
  d+=`M${xx(550)} ${y(35)} c ${s*36} ${dir*52} ${s*40} ${dir*70} ${s*14} ${dir*118} q ${s*51} ${dir*4} ${s*44} ${-dir*55} `;
 }
}
for(let j=0;j<16;j++){
 const a=j*Math.PI/8;
 leaves+=`<ellipse cx="${640+Math.cos(a)*55}" cy="${192+Math.sin(a)*55}" rx="10" ry="11"/>`;
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="384"><rect width="1280" height="384" fill="#373737"/><path d="${d}" fill="none" stroke="#e5e5e5" stroke-width="13" stroke-linecap="round"/><g fill="white">${leaves}</g><g stroke="white" fill="none"><rect x="7" y="7" width="1266" height="370" stroke-width="9"/><rect x="21" y="21" width="1238" height="342" stroke-width="5"/><circle cx="640" cy="192" r="76" stroke-width="9"/><circle cx="640" cy="192" r="31" stroke-width="15"/></g></svg>`;
(async()=>{
 const H=await sharp(Buffer.from(svg)).grayscale().blur(2.88).raw().toBuffer(),base=Buffer.alloc(w*h),nor=Buffer.alloc(w*h*3);
 for(let i=0;i<w*h;i++){
  const x=(H[i-1]-H[i+1])*.011||0,y=(H[i+w]-H[i-w])*.011||0,k=127/Math.hypot(x,y,1);
  base[i]=Math.max(0,Math.min(255,170+.326*H[i]-x*14+y*25));
  nor[i*3]=128+x*k;nor[i*3+1]=128+y*k;nor[i*3+2]=128+k
 }
 for(let [name,b,c] of [['scroll',base,1],['scrollN',nor,3]]) await sharp(b,{raw:{width:w,height:h,channels:c}}).jpeg({quality:94,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(path.join(out,name+'.jpg'))
})()
