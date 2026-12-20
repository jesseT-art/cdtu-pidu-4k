const {open}=require('./browser.cjs'),fs=require('fs'),path=require('path'),sharp=require('sharp');
const shots={
 campus:[[0,51,-54],[0,9,136],42],
 gate:[[0,3.63,8.73],[0,4.01,43],51],
 square:[[.12,4.23,71.49],[0,15.66,206],49],
 lib:[[0,3.67,152.35],[0,27.94,227],62],
 yun:[[-46,4.32,135],[-89,9.59,135],56],
 de:[[43.65,4.12,143.99],[81.9,12.7,146.52],66],
 wen:[[-105.3,6.55,178.3],[-115.6,10.66,218],58],
 chen:[[98,3.38,184.33],[98,5.19,218],48],
 jia:[[233,14.6,216],[301,11.11,145],52],
 lake:[[-206,5.84,309],[-250,3.92,288],61],
 waterside:[[97,3.88,269],[117,4.35,241],54],
 bridge:[[-282,3.32,291],[-218,2.82,305],61],
 track:[[72,55,438],[198,4,321],52],
 cafe:[[-294.5,3.4,549.7],[-289,7.46,590],53],
 dorm1:[[-383.7,4.14,451.6],[-391.8,11,478],59],
 dorm2:[[-309,5.5,453.45],[-297,10.7,481],64],
 dorm3:[[-201,4.11,451.6],[-195.7,10.4,480],61],
 dorm4:[[-104.2,4.68,452.8],[-112.54,11.13,480],65],
 dorm5:[[-187.3,5.19,462.1],[-198.6,10.14,435],61],
 dorm6:[[-114.75,6.34,464.04],[-107.72,10.98,434],64],
 dorm7:[[102,78,465],[11,7,400],55],
 dorm8:[[.4,3.1,451.3],[4.4,6.31,492],54],
 hall:[[-362.59,3.42,457.65],[-362.62,6,429],58],
 tennis:[[-424,57,602],[-498,.4,540],53],
 air:[[-525.18,3.79,558.23],[-550,7.52,596],52],
 pool:[[-356,28,571],[-383,3.41,633],59],
 service:[[-55.21,5.16,55.8],[-111,9.04,55.6],51],
 office:[[115,3.12,117.2],[114.1,7.56,90],55],
 training:[[386,32.2,42],[313,8.28,2],45],
 west:[[-523,3.12,455.9],[-464,4.23,436],59],
 side:[[-529,2.88,165],[-552,3.7,167],55],
 homes:[[-449,58,374],[-422,5.4,298],53],
 gate2:[[415.83,3.62,24.9],[416.3,3.19,4],54],
 court:[[-137,49,546],[-211,1,618],54],
 clinic:[[-488,35,527],[-530,3,469],52],
 soccer:[[-449,39,568],[-495,4,639],56],
 exchange:[[-389.7,16.88,25.5],[-429,6.6,-5],42],
 test:[[-202,4.56,188],[-203,8.61,232],54],
 relief:[[-6.6,2.29,169.16],[1.3,3.82,183.15],42],
 bank:[[264,3.47,221],[324,13.5,161],53],
 shopgate:[[-539,2.86,461.4],[-558,3.41,462.24],60],
 labs:[[326.52,3.64,109],[336.6,6,83.4],54],
 sunset:[[-185,26,329],[-40,11,254],51,1],
 night:[[9.3,9.76,77],[0,12.57,212],47,2],
 panorama:[[-158,764,-324],[-60,1,310],43],
 residences:[[28,181,725],[-184,3.6,433],55]
};
const portrait={
 campus:[[0,47,-10],[0,14,125],46], gate:[[0,4.31,-2.95],[0,4.71,42],71], square:[[0,4.4,91],[0,13.91,172],68],
 lib:[[0,3.8,147],[0,22.95,214],76],yun:[[-46,3.4,135],[-86,10.5,135],71],de:[[46.4,5.01,145.2],[84,10.8,144],72],
 wen:[[-105,5.47,182.15],[-104.94,8.47,205],69],chen:[[98,2.64,181.02],[98,4.47,212],70],
 jia:[[230,5.57,190],[270,15.47,159],74],lake:[[-211,3.81,305],[-256,3.72,292],72],
 waterside:[[98,4.59,268],[117,4.7,241],68],bridge:[[-282,3.13,291],[-254,2.85,295],68],
 track:[[125,49,154],[199,3,348],61], cafe:[[-290.4,3.47,548],[-289,8.61,590],66],
 dorm1:[[-384,5.22,451.1],[-387.21,7.71,471],73],
 dorm2:[[-301.4,6.11,451.6],[-297,7.87,471],70],
 dorm3:[[-201.6,4.61,453],[-197.1,7.82,472],71],
 dorm4:[[-104.2,3.64,453.4],[-109,8.14,474],72],
 dorm5:[[-189,6.26,462],[-197.5,8.11,444.2],74],
 dorm6:[[-114,5,462.3],[-109.4,8.11,444],72],
 dorm7:[[47,89,499],[2,0,403],73],dorm8:[[2.44,3.67,445.73],[4.4,6.3,504],64],
 hall:[[-362.62,3.64,460],[-362.62,6.2,430],77],air:[[-540,4.07,563.11],[-549,6.46,586],66],
 service:[[-58,4.3,56],[-111,10.44,55.4],70],office:[[114,3.7,118],[114,8.2,90],70],
 west:[[-522.65,3.36,455.9],[-480,4.88,439],70],side:[[-524.9,3.14,165],[-560,4.6,167],68],
 gate2:[[415.98,2.95,19],[416.3,4.8,0],63],shopgate:[[-536,3.1,461.7],[-558,4.52,462],69],
 relief:[[-6.6,2.92,168.15],[.7,4.49,183.15],71],bank:[[274,3.35,220],[332,14,158],73],
 labs:[[335.65,4.23,110],[335.65,5.13,83.12],84],
 night:[[0,7.31,83],[0,12.6,214],64,2],
 panorama:[[-661,741,322],[-68,0,319],71],residences:[[-567,249,458],[-192,3,459],60]
};
const closeups=require('../src/closeups.json');
for(const {id,shot,tall} of closeups){shots[id]=shot;portrait[id]=tall}
if(require.main!==module)module.exports={shots,portrait};
else (async()=>{
 const [mode='review',...keys]=process.argv.slice(2),tall=mode.startsWith('p'),quick=mode.includes('review'),names=keys.length?keys:Object.keys(shots),base=quick?1344:3840,w=tall?base*9/16:base,h=tall?base:base*9/16;
 const {b,p}=await open('webkit',{viewport:{width:w,height:h}});p.setDefaultTimeout(60000);
 const check=path.resolve('build/proofs'),large=path.resolve('build/gallery'),web=path.resolve('build/gallery-web');for(let dest of [check,large,web])fs.mkdirSync(dest,{recursive:true});
 try{
  await p.goto('file://'+path.resolve('build/preview.html'));
  await p.waitForFunction(()=>!!window.test);
  const atlas=await p.evaluate(()=>({marks:window.ctx.marks,trees:window.ctx.trees.filter(t=>t.kind!=='grove'&&t.z>0).map(t=>[Math.round(t.x),Math.round(t.z),Math.round(t.h)*(t.kind==='gold'?-1:1)])}));
  fs.writeFileSync('build/atlas.json',JSON.stringify(atlas,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
  const places=await p.evaluate(()=>window.places);fs.writeFileSync('build/places.json',JSON.stringify(places,null,2));
  for(const row of places)if(!shots[row.id])throw Error('Unmatched '+row.id);
  for(const key of names){
   let [position,look,fov,zone=0]=tall&&portrait[key]?portrait[key]:shots[key];
   if(tall&&!portrait[key])fov+=14;
   const slug=tall?key+'-p':key;
   let v=await p.evaluate(params=>{
    let st=window.test(...params);
    let c=window.r.domElement;
    if(window.r.getContext().getError())throw Error('Graphic error');
    return [st,c.toDataURL('image/jpeg',.984).split(',')[1]]
   },[position,look,fov,zone,2,4.88+Object.keys(shots).indexOf(key)*1.021]);
   const buf=Buffer.from(v[1],'base64'),properties=await sharp(buf).metadata();
   if(properties.width!==w||properties.height!==h)throw Error('wrong size');
   if(!quick){
    await sharp(buf).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(large+'/'+slug+'.jpg');
    await sharp(buf).jpeg({quality:85,mozjpeg:true,progressive:true}).toFile(web+'/'+slug+'.jpg')
   }
   const label=Buffer.from(('<svg xmlns="http://www.w3.org/2000/svg" width="362" height="204"><rect x="0" y="177" width="100" height="28" fill="#00161edf"/><text x="6" y="196" font-size="16" fill="white">'+key+'</text></svg>').replace('width="362" height="204"',tall?'width="204" height="362"':'width="362" height="204"'));
   await sharp(buf).resize(tall?204:362,tall?362:204).composite([{input:label}]).jpeg({quality:91}).toFile(check+'/'+slug+'.jpg');
   console.log(key,v[0].slice(0,3),buf.length)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
