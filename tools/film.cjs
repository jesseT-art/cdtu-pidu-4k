const {open}=require('./browser.cjs'),path=require('path'),fs=require('fs'),{spawn}=require('child_process'),{once}=require('events'),sharp=require('sharp'),assert=require('assert/strict');
const [mode='proof',start='0',end='24']=process.argv.slice(2);
const proof=mode==='proof',side=proof?1280:3840,ww=side,hh=side*9/16;
const ffmpeg=(process.env.FFMPEG || 'ffmpeg');
const dir=path.resolve('build/film');fs.mkdirSync(dir,{recursive:true});
const FPS=30;
(async()=>{
 let {b,p}=await open('webkit',{viewport:{width:ww,height:hh}});
 let errors=[];p.on('pageerror',e=>errors.push(e.toString()));p.setDefaultTimeout(60000);
 let t=Date.now();
 try{
  await p.goto('file://'+path.resolve('build/preview.html'));
  await p.waitForFunction(()=>window.test&&window.r);
  await p.addScriptTag({path:'tools/film-view.js'});
  let cuts=await p.evaluate(()=>window.cuts);
  fs.writeFileSync(dir+'/timeline.json',JSON.stringify(cuts,null,2));
  let total=0;
  for(let j=Number(start);j<Math.min(cuts.length,Number(end));j++){
   let f=dir+'/shot'+String(j).padStart(2,'0')+'.mp4',r=Date.now();
   if(mode==='resume'&&fs.existsSync(f))continue;
   let pipe,complete;
   if(!proof){
    pipe=spawn(ffmpeg,['-hide_banner','-nostdin','-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-codec:v','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','faster','-threads','5','-crf','15','-profile:v','high','-level:v','5.1','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',f+'.partial.mp4'],{stdio:['pipe','ignore','inherit']});
    complete=once(pipe,'close');
    pipe.stdin.on('error',e=>{errors.push(String(e))})
   }
   let n=proof?5:6*FPS;
   for(let k=0;k<n;k++){
    let seconds=j*6+(proof?[.42,1.38,3.11,4.47,5.59][k]:k/FPS);
    let raw=Buffer.from(await p.evaluate(args=>window.film(...args),[seconds,proof]),'base64');
    if(k===0||proof){let m=await sharp(raw).metadata();assert(m.width===ww&&m.height===hh)}
    if(proof){
     await sharp(raw).resize(432,243).jpeg({quality:91}).toFile(dir+'/p'+j+'-'+k+'.jpg');
     if(k===2)fs.writeFileSync(dir+'/s'+j+'.jpg',raw)
    }else{
     if(!pipe.stdin.write(raw))await once(pipe.stdin,'drain');
     if(k%60===59)console.log(j,k+1,'frames',Math.round((Date.now()-r)/1000),'s');
    }
    total++;
    assert.equal(errors.length,0,JSON.stringify(errors).slice(0,480))
   }
   if(!proof){
    pipe.stdin.end();let [code]=await complete;assert.equal(code,0);fs.renameSync(f+'.partial.mp4',f)
   }
   console.log('shot',j,cuts[j][1],Date.now()-r,'ms',total)
  }
 }finally{await b.close()}
 console.log(mode,'done',Date.now()-t)
})().catch(e=>{console.error(e);process.exit(1)})
