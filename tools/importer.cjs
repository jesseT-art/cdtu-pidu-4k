const {open}=require('./browser.cjs'),fs=require('fs'),path=require('path'),assert=require('node:assert');
const root=path.resolve('build');
async function main(){
 const {b,p}=await open('webkit',{viewport:{width:1728,height:1080}}),stats=require('../build/models/stats.json');
 p.on('pageerror',e=>console.error(e.stack));
 try{
  await p.route('**/*',async r=>{
    let u=new URL(r.request().url());if(u.protocol==='blob:')return r.continue();
    if(u.hostname!=='local.test')return r.abort();
    return r.fulfill({path:path.join(root,u.pathname),contentType:u.pathname.endsWith('.glb')?'model/gltf-binary':undefined})
  });
  await p.goto('https://local.test/importer.html');
  const reports={};
  for(let name of ['architecture','landscape']){
    const q=await p.evaluate(n=>window.load(n),name);
    console.log(name,q);
    assert.equal(q.tris,stats[name].triangles);assert.equal(q.maps,stats[name].images);reports[name]=q;
    for(let [mode,w,h] of [['isometric',3840,2544],['front',1920,1080],['tower',1920,1080],['plan',4096,3000],['axial',3840,2360]]){
      if(name==='architecture'&&!['isometric','tower'].includes(mode))continue;
      await p.setViewportSize({width:w,height:h});
      let ct=await p.evaluate(args=>window.render(...args),[mode,w,h]);console.log(name,mode,ct);assert.equal(ct.gl,0);
      const png=path.join(root,'models',name+'-'+mode+'.png');
      await p.screenshot({path:png,omitBackground:true,timeout:64000});
    }
  }
  fs.writeFileSync(path.join(root,'models/checks.json'),JSON.stringify(reports,null,2))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})
