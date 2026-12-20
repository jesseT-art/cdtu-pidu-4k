
import * as T from 'three';
import {metric} from './mesh.js';
import {photo} from './resources.js';
import {projectionUniforms} from './shadows.js';
import {decorate,lightUniforms} from './surface.js';
import {rng,clamp,PI,TAU} from './campus.js';
export function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function tex(c,repeat=true){
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export function noiseTexture(n=256){
 let c=canvas(n),ctx=c.getContext("2d"),d=ctx.createImageData(n,n),r=rng(1591),grid=[];
 for(let j=0;j<6;j++){let l=4<<j;grid.push(Array.from({length:l*l},r))}
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  let i=(z*n+x)*4,v=0,m=0;
  for(let j=0;j<6;j++){
   let l=4<<j,u=x*l/n,w=z*l/n,a=Math.floor(u),b=Math.floor(w),s=u-a,t=w-b,k=Math.pow(.58,j);
   s=s*s*(3-2*s);t=t*t*(3-2*t);
   let d=grid[j];v+=k*((d[a+b*l]*(1-s)+d[(a+1)%l+b*l]*s)*(1-t)+(d[a+(b+1)%l*l]*(1-s)+d[(a+1)%l+(b+1)%l*l]*s)*t);m+=k;
  }
  d.data[i]=255*v/m;d.data[i+1]=r()*255;d.data[i+2]=r()*255;d.data[i+3]=255
 }
 ctx.putImageData(d,0,0);const t=tex(c);t.colorSpace=T.NoColorSpace;return t
}
function ground(kind){
 let c=canvas(512),ctx=c.getContext('2d'),r=rng(334);
 const rect=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)};
 const gray=v=>'rgb('+v+','+v+','+v+')';
 if(kind==='grass'){
  rect(0,0,512,512,'#eeede6');
  for(let i=0;i<12000;i++){
   let x=r()*512,y=r()*512,h=1+r()*6;ctx.beginPath();ctx.moveTo(x-1,y);ctx.lineTo(x+2*r()-4,y-h);ctx.lineTo(x+1.2,y+.8);
   ctx.fillStyle=r()>.56?'rgba(75,85,39,.12)':'#fffff842';ctx.fill()
  }
 }else if(kind==='road'){
  rect(0,0,512,512,'#ebebeb');
  for(let i=0;i<11000;i++)rect(512*r(),512*r(),.5+r()*2,.5+r(),gray(130+r()*125));
 }else if(kind==='tile'){
  rect(0,0,512,512,'#b3b3b3');
  for(let j=0;j<10;j++)for(let i=0;i<5;i++){
   let x=i*102.4,y=j*51.2;
   rect(x+.5,y+.5,101.4,50.2,gray(218+r()*35));rect(x+1,y+1,100,1,'#fafafa');rect(x+1,y+48.6,100,1,'#c8c8c8');
  }
 }else if(kind==='paver'){
  rect(0,0,512,512,'#afafaf');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   rect(i*64+1,j*64+1,62.8,62.8,gray(225+r()*30));
   rect(i*64+1,j*64+1,62,1,'#fff');
  }
 }else if(kind==='brick'){
  rect(0,0,512,512,'#98999b');
  for(let j=0;j<24;j++)for(let i=-1;i<10;i++){
   let x=(i+.5*(j%2))*51.2,y=j*512/24;
   rect(x+.45,y+.45,50.3,20.6,gray(210+45*r()));
  }
 }else if(kind==='roof'){
  rect(0,0,512,512,'#ddd');
  for(let j=0;j<16;j++){rect(32*j,0,1,512,'#fbfbfb');rect(32*j+1,0,4,512,'#9e9e9e')}
 }else if(kind==='wood'){
  rect(0,0,512,512,'#f1efe9');
  for(let j=0;j<32;j++)rect(0,j*16,512,.94,'#938575')
 }else{rect(0,0,512,512,'#f9f9f9')}
 let d=ctx.getImageData(0,0,512,512),amp=kind==='road'?65:kind==='grass'?42:19;
 for(let i=0;i<d.data.length;i+=4){let k=(r()-.46)*amp;for(let j=0;j<3;j++)d.data[i+j]+=k}
 ctx.putImageData(d,0,0);
 return tex(c)
}
// Six-storey courtyard residences have a partly enclosed gallery. Unlike the
// newer full-width glazing there is a plaster wall between the door and window.
function dormGallery(){
 const c=canvas(2048,1024),p=c.getContext('2d'),r=rng(668201);
 const fill=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)};
 const curtains=['#8c9da4','#859fad','#779999','#dfddd0','#cfcfc7','#59483f','#535653','#92aeb7','#618080'];
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  p.save();p.translate(256*i,256*j);
  if((i+1)%2){p.translate(256,0);p.scale(-1,1)}
  const wall=p.createLinearGradient(0,0,0,256);
  wall.addColorStop(0,'#96989a');wall.addColorStop(.12,'#c9cccd');wall.addColorStop(.41,'#edeef1');wall.addColorStop(.84,'#e2e4e6');wall.addColorStop(1,'#b5b7bb');fill(0,0,256,256,wall);
  for(let y=0;y<256;y+=12.3)fill(0,y,256,.69,'#72808a23');
  for(let x=0;x<256;x+=16.9)fill(x,0,.7,256,'#72808a1f');
  const side=p.createLinearGradient(0,0,36,0);
  side.addColorStop(0,'#24293053');side.addColorStop(1,'#24292900');fill(0,0,36,256,side);
  const degree=r(),hung=curtains[Math.floor(r()*curtains.length)];
  for(let [x,y,w,h,door] of [[17,44,79,199,true],[134,54,90,119,false]]){
   fill(x+2,y+5,w+1,h+1,'#49504d38');fill(x-1,y-1,w+2,h+2,'#63696b');
   fill(x,y,w,h,'#cfd5d7');fill(x+4,y+4,w-8,h-8,'#5b625f');
   const v=p.createLinearGradient(x,y,x+w,y+h);
   v.addColorStop(0,door?'#3b4345':'#778587');v.addColorStop(1,door?'#182322':'#314348');
   fill(x+5,y+5,w-10,h-10,v);
   if(door&&degree<.42){
    fill(x+7,y+32,w-13,h-39,'#13191c');
    fill(x+w-23,y+32,18,h-37,'#768380');
    fill(x+11,y+57,15,64,'#3b4b54');
    fill(x+11,y+59,12,56,'#5c6a5b');
    fill(x+8,y+169,w-15,19,'#624f41')
   }else{
    const right=x+w-5,L=(w-11)*(.25+r()*.76);
    const clip=door?h-77:h-35;
    fill(right-L,y+29,L,clip,hung+'ba');
    for(let n=0;n<L-2;n+=5.3){
     fill(right-n-2.5,y+29,1.9,clip,'#14263840');
     fill(right-n-1,y+29,.86,clip,'#faf6eb37')
    }
    if(door){
     fill(x+4,y+h-53,w-8,48,'#91a1a3');
     fill(x+5,y+h-52,w-11,45,'#b6c1bd');
     fill(x+11,y+h-47,w-24,37,'#7e8e8e');
     fill(x+4,y+h-58,w-8,4,'#ced2cf');
     fill(x+w-17,y+113,11,3,'#ced6d6')
    }else{
     fill(x+w*.5,y+2,4,h-4,'#d4dbd7');
     fill(x+2,y+6,3,h-10,'#ebefea')
    }
   }
   fill(x+3,y+24,w-6,4,'#c2cbca');fill(x+4,y+28,w-8,3,'#2a424053');
   fill(x+2,y+2,w-4,5,'#1f262d69');fill(x-3,y+h,w+6,4,'#f6f5eb');
   fill(x,y+h+4,w,4,'#454e564a')
  }
  fill(111,113,7,12,'#a2a4a0');fill(111,113,6,9,'#dfdbd5');
  p.restore()
 }
 return tex(c)
}

function windows(kind){
 const c=canvas(2048,1024),p=c.getContext('2d'),r=rng(52444);p.scale(2,2);
 let fill=(x,y,w,h,a)=>{p.fillStyle=a;p.fillRect(x,y,w,h)};
 const rows=4,n=8,W=1024/n,H=512/rows;
 const interior=rng(4521),drapes=['#ccb59e','#9facbb','#7699a2','#e2d1b1','#bbc4bf','#757994','#a29d96','#9dabad'];
 let residential=kind==='balcony',curtain=kind==='glass';
 fill(0,0,1024,512,'#7d898f');
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  let x=i*W,y=j*H,w=W,h=H;
  if(!curtain){
   fill(x,y,w,h,'#edeff0');
   fill(x+3,y,3,h,'#c5c8c8');fill(x+6,y,1,h,'#fffdf8');
   fill(x,y,w,6,'#b5baba');
   fill(x,y+h-5,w,3,'#f4f5ef');
   let left=residential?8:11,top=residential?7:12;
   x+=left;y+=top;w-=left*2;h-=residential?20:45;
  }
  fill(x,y,w,h,'#42454a');fill(x+2,y+3,w-3,h-5,'#c6cecf');
  let panes=curtain?2:3;
  for(let k=0;k<panes;k++){
   let xx=x+4+k*(w-7)/panes,ww=(w-7)/panes-2;
   let hot=r();
   let g=p.createLinearGradient(xx,y,xx+ww*.6,y+h);
   g.addColorStop(0,hot<.25?'#acb6b7':hot<.66?'#778684':'#536065');
   g.addColorStop(.4,hot<.25?'#879593':hot<.66?'#607170':'#37484a');
   g.addColorStop(1,hot<.27?'#424b49':'#293432');
   fill(xx,y+5,ww,h-9,g);fill(xx,y+5,1.5,h-9,'#273432');
   if(residential){
    const back=interior(),dh=h-32,dy=y+25;
    fill(xx+1,dy,ww-1,dh,'rgba(17,27,36,'+(.24+back*.36)+')');
    let width=back<.17?ww-2:interior()*ww*.63;
    let left=xx+1+(k===0||interior()<.39?0:ww-2-width);
    fill(left,dy,width,dh,drapes[Math.floor(interior()*drapes.length)]+'c5');
    for(let f=0;f<width-1;f+=3.4){
     fill(left+f,dy,1.35,dh,'#25203142');fill(left+f+1.3,dy,.79,dh,'#d9d0c339')
    }
    if(back>.71)fill(xx+2,y+5,ww*.4,15,'#24394bde');
    fill(xx+1,dy,ww-1,4,'#17263767');
    fill(xx+4,dy+dh*.5,2.3,8.8,'#b3b6b6');
    fill(xx+ww-2,dy,1.1,dh,'#dde1db');
   }else if(!curtain&&r()<.42){
    let h2=h*(.17+r()*.76);fill(xx+1,y+6,ww-2,h2,r()<.4?'#bfc8c4cc':'#b4b9b788');
    for(let l=0;l<h2;l+=4)fill(xx+1,y+6+l,ww-2,1.1,'#d9e2dd77');
   }
   if(!residential){
    const rim=p.createLinearGradient(xx,y+5,xx+ww*.15,y+10);
    rim.addColorStop(0,'#101817a3');rim.addColorStop(1,'#141d1800');
    fill(xx,y+5,ww,h-10,rim);fill(xx+.42,y+6,.57,h-11,'#d9e9e66e');
    fill(xx+1,y+5,ww-1,.72,'#ced5cd93');
    if(hot<.195){fill(xx+ww*.2,y+h*.2,ww*.58,.82,'#eef4f991');fill(xx+ww*.21,y+h*.2+.83,ww*.56,1,'#93a09867')}
   }
   if(!curtain){fill(xx,y+22,ww,2.2,'#26394b');fill(xx,y+24,ww,1.6,'#d2d3c9')}
  }
  if(curtain){
   fill(x,y+h*.72,w,3,'#394655');fill(x,y+h*.73,w,1,'#dbdfdc');
   fill(x,y,w,h*.11,'#26354438');fill(x+1,y,2,h,'#f4f7f888')
  }else{
   fill(x,y,w,5,'#2d3038aa');fill(x-2,y+h,w+4,4,'#f8f8ef');fill(x-1,y+h+4,w+2,3.3,'#929593');
   if(residential){
    fill(x,y+h-15,w,15,'#36404a92');
    fill(x,y+h-2,w,4,'#778183');
    if(interior()<.44){
     let dx=x+7+interior()*(w-38);
     fill(dx,y+h-22,20,20,'#465765');fill(dx-1,y+h-25,22,4,'#727a80');
     for(let l=0;l<4;l++)fill(dx+4,y+h-21+l*2.5,12,.82,'#333c42')
    }
   }
  }
 }
 return tex(c)
}
export function signMaterial(text,w,h,color,bg,font,weight){
 let aspect=w/h,width=text==='@clock'?512:Math.min(2048,Math.max(128,Math.round(202*aspect))),height=Math.max(52,Math.round(width/aspect));
 const c=canvas(width,height),p=c.getContext('2d');
 if(bg){p.fillStyle=bg;p.fillRect(0,0,width,height)}
 if(text==='@clock'){
  let rad=height*.47;p.translate(width*.5,height*.5);
  const dial=p.createLinearGradient(-rad*.31,-rad,rad*.31,rad);dial.addColorStop(0,'#ffefbe');dial.addColorStop(1,'#e5c373');p.fillStyle=dial;p.strokeStyle='#685646';p.lineWidth=height*.032;
  p.beginPath();p.arc(0,0,rad,0,TAU);p.fill();p.stroke();
  p.fillStyle='#362b23';p.font='bold '+height*.116+'px Georgia';p.textAlign='center';p.textBaseline='middle';
  for(let i=1;i<=12;i++){
   let a=i*PI/6;p.fillText(i,Math.sin(a)*rad*.74,-Math.cos(a)*rad*.74);
   p.save();p.rotate(a);p.fillRect(-1,-rad*.94,2,rad*.07);p.restore()
  }
  for(let i=0;i<60;i++){p.save();p.rotate(i*PI/30);p.fillRect(-1.72,-rad*.958,3.44,i%5?rad*.042:rad*.094);p.restore()}
  p.beginPath();p.arc(0,0,rad*.943,0,TAU);p.lineWidth=2.28;p.stroke();
  p.rotate(-PI/3);p.fillRect(-9,-rad*.52,18,rad*.65);p.rotate(PI*.66);p.fillRect(-5,-rad*.76,10,rad*.89);
  p.beginPath();p.arc(0,0,rad*.066,0,TAU);p.fill();
 }else{
  let size=height*.77;
  const family=font==='kai'?'"Kaiti SC","STKaiti","KaiTi","Songti SC","Noto Serif CJK SC",serif':font==='latin'?'Georgia,serif':'"PingFang SC","Microsoft Yahei",sans-serif';
  p.font=weight+' '+size+'px '+family;
  let total=p.measureText(text).width;if(total>width*.93)size*=width*.93/total;
  p.font=weight+' '+size+'px '+family;p.textBaseline='middle';p.textAlign='center';
  let step=Math.min(width/(text.length+.33),size*1.72);
  let glyphs=typeof text==='string'&&text.length<15&&font!=='latin'?[...text]:[text];
  let y=height*.52;
  for(let i=0;i<glyphs.length;i++){
   const x=width/2+(i-(glyphs.length-1)/2)*step;
   p.fillStyle='#271d1a80';p.fillText(glyphs[i],x+size*.018,y+size*.023);
   p.fillStyle=color;p.fillText(glyphs[i],x,y)
  }
 }
 let t=tex(c,false);t.anisotropy=8;
 const m=new T.MeshBasicMaterial({map:t,transparent:!bg,alphaTest:bg?0:.12,depthWrite:true,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 return m
}
function ensign(){
 const c=canvas(600,400),g=c.getContext('2d');
 g.fillStyle='#ee2425';g.fillRect(0,0,600,400);
 function star(x,y,r,angle){
  g.beginPath();
  for(let k=0;k<10;k++){
   const a=k*PI/5+angle,s=r*(k%2?.381966:1);
   g.lineTo((x+Math.cos(a)*s)*20,(y+Math.sin(a)*s)*20)
  }
  g.closePath();g.fillStyle='#ffe423';g.fill()
 }
 star(5,5,3,-PI/2);
 for(let [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x));
 return tex(c,false)
}
function fanUnit(){
 const c=canvas(256,168),p=c.getContext('2d');
 p.fillStyle='#e9e6d8';p.fillRect(0,0,256,168);
 p.fillStyle='#494b4b';p.beginPath();p.arc(93,84,69,0,TAU);p.fill();
 p.translate(93,84);
 for(let i=0;i<4;i++){
  p.rotate(TAU/4);p.fillStyle='#696e70';p.beginPath();p.ellipse(24,19,39,14,.41,0,TAU);p.fill()
 }
 p.strokeStyle='#abaeaa';p.lineWidth=2.3;
 for(let j=0;j<7;j++){
  p.rotate(TAU/7);p.beginPath();p.moveTo(5,0);p.lineTo(70,0);p.stroke()
 }
 for(let r=9;r<=73;r+=5.3){p.beginPath();p.arc(0,0,r,0,TAU);p.stroke()}
 p.fillStyle='#dad9d2';p.beginPath();p.arc(0,0,14,0,TAU);p.fill();
 p.fillStyle='#909998';p.fillRect(87,-84,2,168);p.fillStyle='#59756e';p.fillRect(100,-52,45,11);
 return tex(c,false)
}
// A tiled physical facade for the distant blocks. Mipmaps retain the difference
// between glass, slab edges, loggias and opaque concrete at oblique angles.
function neighbourhood(){
 const c=canvas(512),k=c.getContext('2d'),R=rng(71731);
 function fill(x,y,w,h,v){k.fillStyle=v;k.fillRect(x,y,w,h)}
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  k.save();k.translate(col*64,row*64);
  const bay=[1,2,5].includes(col),narrow=[0,4].includes(col),end=[3,7].includes(col);
  const shade=R(),a=bay?3:narrow?19:10,b=bay?58:narrow?28:45,t=bay?9:10,f=bay?50:36;
  fill(0,0,64,64,narrow?'#dedbd6':end?'#f1efea':'#fffcf9');
  fill(0,0,64,3,'#d1d1ce');fill(0,3,64,1,'#ebebeb');
  fill(0,61,64,2,'#f9f8f3');
  if(end){fill(57,0,7,64,'#cac8c3');fill(57,0,2,64,'#9c9b96')}
  fill(a-2,t-2,b+4,f+4,'#d5d2ca');
  fill(a,t,b,f,'#374451');
  fill(a+1,t+2,b-2,f-3,shade<.36?'#677f91':shade<.7?'#50657b':'#8a9dac');
  fill(a,t,b,6,'#1b2c3a66');fill(a+1,t,3,f,'#1b273555');
  if(R()>.67)fill(a+4,t+3,b*R()*.67,f-6,'#eee3c371');
  if(R()>.74)fill(a+2,t+3,b-4,(f-5)*R()*.92,'#c6bcaebd');
  for(let j=1,n=narrow?2:bay?4:3;j<n;j++)fill(a+b*j/n-1,t,1.7,f,'#303b4c');
  fill(a,t+f*.7,b,1.6,'#313e47');
  if(bay){
   fill(0,43,64,16,'#31475d87');fill(0,43,64,2,'#27313b');
   for(let j=2;j<64;j+=6)fill(j,45,1,15,'#1726339e');
   fill(0,59,64,4,'#f0f0ef');fill(0,63,64,1,'#696662')
  }else{
   fill(a-3,t+f,b+6,3,'#f4f4f4');fill(a-3,t+f+3,b+6,2,'#a09991');
   if(narrow){fill(1,9,14,42,'#58504c');for(let j=11;j<51;j+=4)fill(1,j,14,2,'#a8a6a3')}
  }
  k.restore()
 }
 const t=tex(c);t.repeat.set(.125,.125);t.anisotropy=2;return t
}
export function makeMaterials(){
 const materials={},clock={value:0},night={value:0},haze={value:0};
 const illumination={...lightUniforms(clock,night),shadeU:projectionUniforms()};
 const luminance=canvas(1024,768),spill=tex(luminance,false);spill.colorSpace=T.NoColorSpace;
 illumination.surfaceU.uPool={value:spill};
 const noise=noiseTexture(384),ao=canvas(2048),aoTex=tex(ao,false);aoTex.colorSpace=T.NoColorSpace;
 const floor=['grass','road','tile','paver','paths','paint','turf','field','edge'];
 for(const name of ['solid','foliage','pine','stone','brick','wood','roof','glow','city','district','windows','glass','balcony','quarters','windowPane','ac','fabric','bodywork','carGlass','petal','canopy','bark','ashlar','reading','relief','florets','ensign','scroll',...Object.keys(metric),...floor]){
  let opts={vertexColors:true},map=null;
  if(name==='quarters')map=dormGallery();
  if(['windows','glass','balcony'].includes(name))map=windows(name);
  if(['road','grass','tile','paver','brick','wood','roof','stone'].includes(name))map=ground(name);
  if(name==='ac')map=fanUnit();
  if(name==='district')map=neighbourhood();
  if(['fabric','bodywork','carGlass','petal'].includes(name))opts.side=T.DoubleSide;
  if(name==='reading')map=photo('reading')||windows('glass');
  if(name==='relief')map=photo('graniteRelief','sprite');
  if(name==='florets'){
   map=photo('florets','sprite');opts.alphaTest=.41;opts.side=T.DoubleSide;opts.alphaToCoverage=true
  }
  if(name==='ensign'){map=ensign();opts.side=T.DoubleSide}
  if(['grass','tile','paver','brick','roof','bark','road'].includes(name))map=photo(name==='road'?'asphalt':name)||map;
  if(name==='paths')map=photo('slabs')||materials.tile.map;
  if(name==='turf')map=photo('lawn')||materials.grass.map;
  if(metric[name]||name==='scroll'){
   map=photo(name);
   const nm=photo(name+'N','normal'),f=({scroll:.95,limestone:1.08,granite:.58,russet:.73,aluminium:.69,faience:.77,zinc:.94})[name];
   if(nm){opts.normalMap=nm;opts.normalScale=new T.Vector2(f,f)}
   if(name==='zinc')opts.side=T.DoubleSide
  }
  if(map)opts.map=map;
  if(['tile','paver','grass'].includes(name)){
   const target=name==='tile'?'stoneN':name==='grass'?'grassN':'paverN';
   const nm=photo(target,'normal');
   if(nm){opts.normalMap=nm;let f=name==='grass'?.49:.64;opts.normalScale=new T.Vector2(f,f)}
  }
  if(name==='roof'||name==='foliage'||name==='canopy')opts.side=T.DoubleSide;
  const mat=new T.MeshLambertMaterial(opts);
  let offset=({grass:0,road:3,tile:1,paver:1,paths:4,paint:6,turf:2,field:2,edge:2})[name];
  if(offset){mat.polygonOffset=true;mat.polygonOffsetFactor=-offset*.72;mat.polygonOffsetUnits=-offset}
  mat.name=name;decorate(mat,name,{...illumination,noise,aoTex},floor);
  materials[name]=mat
 }
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});materials.emissive=m;
 materials.ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:softMap(),color:0x132235,opacity:.4});
 return {materials,night,noise,clock,haze,ao,aoTex,spill,...illumination}
}
export function softMap(){
 const c=canvas(128),p=c.getContext('2d'),g=p.createRadialGradient(64,64,3,64,64,64);
 g.addColorStop(0,'#fff');g.addColorStop(.45,'rgba(255,255,255,.56)');g.addColorStop(1,'rgba(255,255,255,0)');p.fillStyle=g;p.fillRect(0,0,128,128);return tex(c,false)
}

