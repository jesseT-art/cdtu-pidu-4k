// Recheck the distributed 4K image and the interactive swatches without a
// network connection. Supply the original reference files to check them too.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),sharp=require('sharp');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const originals=process.argv[3];
const data=JSON.parse(fs.readFileSync(path.join(root,'docs/colors.json')));
const near=JSON.parse(fs.readFileSync(path.join(root,'src/closeups.json')));
const samples={libdoor:[[73,56,18,17],[65,89,26,83],[157,62,103,11],[116,135,43,22]]};
function read(data,info,rect){
 const {width:w,height:h,channels:n}=info;
 const [x,y,width,height]=rect;
 assert(x>=0&&y>=0&&x+width<=w&&y+height<=h&&width>0&&height>0&&n===3);
 const rows=Array.from({length:n},()=>new Uint32Array(256));
 for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)for(let k=0;k<n;k++)rows[k][data[(j*w+i)*n+k]]++;
 const target=Math.floor(width*height/2);
 return '#'+rows.map(row=>{
  let a=0;
  for(let i=0;i<256;i++){a+=row[i];if(a>target)return i.toString(16).padStart(2,'0')}
 }).join('')
}
const rgb=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16));
const open=file=>sharp(file).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true});
async function verify(){
 assert.equal(data.records.length,near.length);
 const result={image:'public/libdoor.jpg',note:'取网页横图与参考照片上各自的对应部位，在原始像素坐标下统计 sRGB 各通道的上中位数。delta 为渲染图减实景图。结果仅描述四个区域，无法代表整栋楼、其他光照条件或其他机位。',items:[]};
 let count=0,verified=0;
 for(let x of data.records){
  const view=near.find(y=>y.id===x.id);
  assert(view&&view.name===x.name);
  assert.deepEqual(x.samples.map(q=>q.sRGB),view.palette);
  assert.deepEqual(x.samples.map(q=>q.part),view.parts);
  let photos,render;
  const file=originals&&path.join(originals,x.id+'.jpg');
  if(file&&fs.existsSync(file)){
   photos=await open(file);
   assert(photos.info.width===x.width&&photos.info.height===x.height,x.id+': wrong source dimensions');
  }
  if(samples[x.id]){render=await open(path.join(root,'public',x.id+'.jpg'));assert.equal(render.info.width,3840);assert.equal(render.info.height,2160)}
  x.samples.forEach(({part,rect,sRGB},k)=>{
   count++;
   if(photos){assert.equal(read(photos.data,photos.info,rect),sRGB,x.id+' '+part);verified++}
   if(!render)return;
   const [a,b,w,h]=samples[x.id][k];
   const [l,t,r,z]=[a,b,a+w,b+h].map(i=>Math.round(i*3840/427));
   const renderRect=[l,t,r-l,z-t],target=read(render.data,render.info,renderRect);
   const delta=rgb(target).map((v,i)=>v-rgb(sRGB)[i]);
   result.items.push({part,reference:{rect,sRGB},render:{rect:renderRect,sRGB:target},delta})
  })
 }
 result.maxChannelDifference=Math.max(...result.items.flatMap(x=>x.delta.map(Math.abs)));
 result.samples=count;
 console.table(result.items.map(x=>({部位:x.part,公开照片:x.reference.sRGB,网页横图:x.render.sRGB,RGB差值:x.delta.join(' / ')})));
 console.log(count,'swatches checked,',verified,'source patches resampled, max channel difference in four library patches:',result.maxChannelDifference);
 fs.mkdirSync(path.join(root,'build'),{recursive:true});
 fs.writeFileSync(path.join(root,'build/color-test.json'),JSON.stringify(result,null,2)+'\n');
 assert(result.maxChannelDifference<=8,'Check image exposure before publication');
}
verify().catch(e=>{console.error(e);process.exit(1)})
