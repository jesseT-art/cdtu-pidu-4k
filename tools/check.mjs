import {buildSync} from 'esbuild';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {profiles,targetPixels,supportsPixels} from '../src/resolution.js';
import {publicURL} from '../src/brand.js';
const json=p=>JSON.parse(readFileSync(p));
const read=p=>readFileSync(p,'utf8');
const bundle=buildSync({entryPoints:['src/campus.js'],write:false,bundle:true,format:'esm'}).outputFiles[0];
const {places,refs,bridges,byId}=await import('data:text/javascript;base64,'+Buffer.from(bundle.contents).toString('base64'));
const close=json('src/closeups.json'),atlas=json('src/atlas-data.json');
assert.equal(places.length,41);
assert.equal(Object.keys(byId).length,places.length);
assert.equal(close.length,10);assert.equal(bridges.length,7);
assert.equal(atlas.marks.length,163);
for(const site of places){
 assert(site.pin.length===2&&site.spawn.length===3&&site.spawn.concat(site.pin).every(Number.isFinite),site.name);
 assert(site.name&&site.note&&site.area&&site.id===byId[site.id].id)
}
const ids=['panorama','campus','residences','sunset','night',...places.map(a=>a.id),...close.map(a=>a.id)];
assert.equal(new Set(ids).size,ids.length);
assert.equal(readdirSync('public').filter(x=>x.endsWith('.jpg')).length,ids.length*2);
for(const a of close){
 assert(byId[a.spot]&&a.shot.length>=3&&a.tall.length>=3&&/^https?:\/\//.test(refs[a.ref][1]));
 assert.equal(a.palette.length,a.parts.length)
}
for(let id of ids)for(let tall of [false,true]){
 const file='public/'+id+(tall?'-p':'')+'.jpg',data=await sharp(file).metadata();
 assert.deepEqual([data.width,data.height],tall?[2160,3840]:[3840,2160],file);
}
const screens=[[1920,1080],[412,915],[390,844],[768,1024],[320,568],[800,800],[1680,720],[3840,2160]];
for(const screen of screens)for(const [w,h] of [screen,screen.slice().reverse()]){
 for(let i=0;i<profiles.length;i++){
  let result=targetPixels(w,h,i);
  assert(supportsPixels(result.width,result.height,i)&&!result.limited);
  assert(Math.abs(result.width/result.height-w/h)<.003);
 }
}
assert(targetPixels(390,844,2,{width:2048,height:2048}).limited);
assert(targetPixels(30,1280,2).limited);
for(const icon of json('public/campus.webmanifest').icons)assert(existsSync(join('public',icon.src)));
assert(new URL(publicURL).protocol==='https:');
if(existsSync('dist')){
 const js=read('dist/campus.js'),version=createHash('sha256').update(js).digest('hex').slice(0,12);
 assert(read('dist/index.html').includes('campus.js?v='+version));
 assert(!js.includes('window.__test='));
 const assets=[...js.matchAll(/(?:\.\/)?maps\/[A-Za-z0-9_-]+\.(?:jpg|png|webp)/g)].map(m=>m[0]);
 assert(assets.length>30);
 for(let src of assets)assert(existsSync(join('dist',src)),src);
}
console.log(places.length,'places /',close.length,'detail views /',refs.length,'references /',2*ids.length,'4K images /',screens.length*6,'screen profiles OK');
