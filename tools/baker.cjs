const {open}=require('./browser.cjs'),fs=require('fs'),path=require('path');
(async()=>{
 const [eng='webkit',name='raw',w0=3072,d0=2.05]=process.argv.slice(2);
 const W=+w0,density=+d0;
 const {b,p}=await open(eng);try{
  await p.goto('file://'+path.resolve('build/bake.html'));await p.waitForFunction(()=>!!window.pack);
  if(name==='test'){
   for(let d of [1.3,1.65,1.8,2.05,2.25,2.5,2.87,3,3.55])console.log(d,JSON.stringify(await p.evaluate(({W,d})=>window.pack(W,d,false),{W,d})))
  }else{
   let [file,data]=await Promise.all([p.waitForEvent('download'),p.evaluate(({W,d})=>window.pack(W,d,true),{W,d:density})]);
   await file.saveAs('lighting/'+name+'.bin');
   data.H=Math.ceil(data.height/16)*16;
   fs.writeFileSync('lighting/'+name+'.json',JSON.stringify({...data,density}));console.log(eng,'packed',data)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
