const {open}=require('./browser.cjs'),fs=require('fs'),path=require('path'),v=require('gltf-validator');
async function main(){
 fs.mkdirSync('build/models',{recursive:true});
 let {b,p}=await open('webkit'),all={};
 try{
  await p.goto('file://'+path.resolve('build/model.html'));
  await p.waitForFunction(()=>window.model!=null);
  fs.writeFileSync('build/models/groups.json',JSON.stringify(await p.evaluate(()=>window.report())));
  for(let f of ['architecture','landscape']){
   let fn=path.resolve('build/models/'+f+'.glb');
   let [file,info]=await Promise.all([p.waitForEvent('download'),p.evaluate(f=>window.model(f==='landscape'),f)]);
   await file.saveAs(fn);console.log(info);
   all[f]=info;
  }
 }finally{await b.close()}
 fs.writeFileSync('build/models/stats.json',JSON.stringify(all,null,2));
 for(let f of Object.keys(all)){
  let fn='build/models/'+f;
  let report=await v.validateBytes(new Uint8Array(fs.readFileSync(fn+'.glb')),{maxIssues:5000});
  console.log(f,report.issues.numErrors,report.issues.numWarnings,report.issues.numInfos,report.issues.numHints,report.issues.messages.slice(0,5));
  fs.writeFileSync(fn+'.log.json',JSON.stringify(report,null,2));
  if(report.issues.numErrors>0)process.exitCode=1;
 }
}
main().catch(e=>{console.error(e);process.exit(1)});
