const {open}=require('./browser.cjs'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs'),path=require('path'),near=require('../src/closeups.json');
const [eng='webkit',source='dev',folder='lens',mode='all']=process.argv.slice(2);
const base=source==='dev'?pathToFileURL(path.resolve('build/qa/index.html')).href:source;
const dest='build/'+folder;fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const {p,b,context}=await open(eng,{viewport:{width:390,height:844},deviceScaleFactor:2.66,isMobile:true,hasTouch:true});
 let err=[];p.on('pageerror',e=>err.push(String(e)));
 p.setDefaultTimeout(111000);
 const wait=(ms=200)=>p.waitForTimeout(ms);
 const click=async s=>{await p.locator(s).tap();await wait(120)};
 const save=async name=>{await wait();await p.screenshot({path:dest+'/'+name+'.jpg',scale:'css',type:'jpeg',quality:94})};
 const layout=async tag=>{
   const invalid=await p.evaluate(()=>{
    let out={};
    for(let e of document.querySelectorAll('#lens button,#lens a,#lensName,#lens .lensIndex,#samples')){
     let r=e.getBoundingClientRect();
     if(!r.width||!r.height||e.closest('#samples')&&e.id!=='samples')continue;
     if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2&&e.id!=='samples'){
      out[e.id||e.className]=[r.x,r.y,r.width,r.height,e.clientWidth,e.scrollWidth]
     }
    }
    return out
   });
   if(Object.keys(invalid).length)console.log('Layout',tag,invalid);
   return invalid
 };
 try{
  await p.goto(base+'#look-libdoor',{waitUntil:'domcontentloaded',timeout:131000});
  await p.locator('#cover').waitFor({state:'hidden'});await p.locator('#lens').waitFor();
  await save('welcome');
  for(let i=0;i<(mode==='all'?10:2);i++){
   if(i)await click('#nextLens');
   const item=near[i],name=item.id;
   assert.equal(await p.locator('#lensName').innerText(),item.name);
   const issue=await layout(item.id);assert.deepEqual(issue,{});
   await save(name);
   await click('#colours');assert.equal(await p.locator('#swatchList span').count(),item.palette.length);
   const ref=await p.locator('#lensRef').getAttribute('href');assert(/^https:/.test(ref));
   if(i<3)await save(name+'-swatch');
   await click('#closeSamples');
  }
  if(mode==='all')await click('#nextLens');else await click('#prevLens');
  assert.equal(await p.locator('#lensName').innerText(),near[0].name);
  await click('#plusLens');await click('#plusLens');
  await p.mouse.move(150,411);await p.mouse.down();await p.mouse.move(200,455,{steps:6});await p.mouse.up();
  await save('zoom');assert.equal(await p.locator('#focal').innerText(),'2.1×');
  await click('#restoreLens');await click('#lightLens');await save('times');
  for(let z of (mode==='all'?[1,4,2,3,0]:[4])){
   await click('#lightOptions [data-zone="'+z+'"]');await save('zone'+z);
   assert.equal(await p.locator('#lightOptions [data-zone="'+z+'"]').getAttribute('aria-pressed'),'true');
   if(!z||mode!=='all')break;
   await click('#lightLens')
  }
  await click('#captureLens');await p.locator('#album').waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#snapshot').naturalWidth>=2160);
  const dims=await p.evaluate(()=>{let el=document.getElementById('snapshot');return [el.naturalWidth,el.naturalHeight]});assert(Math.max(...dims)>=3840&&Math.min(...dims)>=2160);console.log('Lens snapshot',dims);
  await save('capture');await click('#album .close');
  await click('#nextLens');await click('#nextLens');
  if(mode==='all')for(let [width,height] of [[320,568],[568,320],[844,390],[768,1024],[1366,768]]){
   const k='r'+width;await p.setViewportSize({width,height});await wait(200);await save(k);
   await layout(k);
   await click('#lightLens');await save(k+'-times');await layout(k+'-time');await click('#lightLens');
   await click('#colours');await save(k+'-swatch');await layout(k+'-swatch');await click('#closeSamples')
  }
  await click('#walkLens');await p.locator('#hud').waitFor();assert.equal(await p.locator('#placeName').innerText(),'学生八舍');await save('land');
  await click('#more');await save('menu');await click('#nearby');await p.locator('#lens').waitFor();assert.equal(await p.locator('#lensName').innerText(),near[2].name);
  await click('#exitLens');await p.locator('#hud').waitFor();assert.equal(await p.locator('#placeName').innerText(),'学生八舍');
  console.log('lens OK',eng,err.length);assert.deepEqual(err,[])
 }catch(e){await save('error').catch(()=>{});throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
