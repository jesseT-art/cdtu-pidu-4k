
import * as T from 'three';
import {profiles,targetPixels,viewportLimits,supportsPixels} from './resolution.js';
import {prepare} from './resources.js';
import {Campus} from './world.js';
import {sky} from './sky.js';
import {arrange,drawWorld} from './arrange.js';
import {visitor,students} from './people.js';
import {Motion,nearest} from './motion.js';
import {controls} from './controls.js';
import {atlas} from './atlas.js';
import {albumView,isNear} from './gallery.js';
import {guidance} from './navigation.js';
import {closeView,fromView} from './loupe.js';
import {tour} from './tour.js';
import {ambience} from './audio.js';
import {icon,installIcons} from './icons.js';
import {PI,TAU,rad,clamp,byId,places,refs,roads,paths,bridges,north} from './campus.js';
import original from './geometry.json';
import flat from './atlas-data.json';
import surroundings from './context.json';
import {softwareRasterizer,softwareScene} from './compatibility.js';
import {publicURL,QR,MIT} from './brand.js';

const $=s=>document.getElementById(s);
const touch=!!(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches);
if(touch)document.body.classList.add('touch');
const waitFrame=()=>new Promise(fn=>requestAnimationFrame(fn));
const store=(key,v)=>{try{localStorage.setItem('piduWalk:'+key,JSON.stringify(v))}catch(e){}};
const load=(key,v)=>{try{return JSON.parse(localStorage.getItem('piduWalk:'+key))??v}catch(e){return v}};
const game={state:'loading',modal:null,location:byId.square,visited:new Set(load('visited',[]).filter(k=>Object.hasOwnProperty.call(byId,k))),lite:false,
quality:[0,1,2].includes(load('pixelsV2',2))?load('pixelsV2',2):2,detail:2,time:0,hideActor:false};
const canvas=$('world'),modal=$('dialog'),audio=ambience();
let lens,gallery,renderer,scene,cam,ctx,env,motion,actor,npc,nav,map,control,guided,photoBlob,photoURL,photoFuture=false;
let bufferLimits,aspect=1,lastSize='',dirty=true,hiddenOnce=false,startTips,toastTimer,lastSample=0,stamp=0,avg=24,frames=0,lastPos=0,dragTarget=null;
const empty={x:0,y:0,turn:0,fast:false,lift:0};
function busy(n,text){$('progress').textContent=text;$('trackLoad').firstElementChild.style.width=n+'%'}
function notify(text,ms=2100){
 $('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function removeCover(){
 $('cover').classList.add('ready');
 setTimeout(()=>$('cover').hidden=true,520)
}
function hideTips(){
 $('tips').style.opacity='0';clearTimeout(startTips)
}
function resize(force=false,quality=game.quality){
 const w=Math.max(1,$('stage').clientWidth),h=Math.max(1,$('stage').clientHeight);
 aspect=w/h;
 const {width,height}=targetPixels(w,h,quality,bufferLimits);
 const id=[w,h,width,height].join('-');
 if(force||lastSize!==id){
  if(renderer&&!game.lite){
   // Shrink before growing on rotation to avoid a transient square MSAA
   // framebuffer with both dimensions set to the phone's long edge.
   if(width>canvas.width&&height<canvas.height)canvas.height=height;
   if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
   const gl=renderer.getContext(),actualW=gl.drawingBufferWidth,actualH=gl.drawingBufferHeight;
   game.limited=!supportsPixels(actualW,actualH,quality);
   $('pixels').textContent=actualW+' × '+actualH;
   $('pixelAdvice').textContent=game.limited?'当前设备或窗口限制了输出，实际像素见上方。':'';
   if(game.software)$('pixelAdvice').textContent+=' 软件绘制模式已精简阴影和反射。建议开启浏览器的硬件加速。';
   $('pixelAdvice').hidden=!game.limited&&!game.software
  }
  lastSize=id;dirty=true;map?.radar(true);
  if(game.modal==='atlas')map?.draw()
 }
}
function chooseQuality(){
 game.detail=game.software?0:game.quality;avg=22;frames=0;resize(true)
}
function adapt(dt){
 if(game.software||game.quality===0||game.state==='photo')return;
 avg=avg*.934+dt*1000*.066;frames++;
 if(frames<45)return;
 frames=0;
 if(avg>46&&game.detail>(game.quality===2?1:0))game.detail--;
 else if(avg<26&&game.detail<game.quality)game.detail++
}
function resetInput(){control?.reset();if(motion)motion.stop();walkButton();stamp=0}
function walkButton(){
 let b=$('autoWalk'),on=!!motion?.walk;
 b.setAttribute('aria-pressed',String(on));b.textContent=on?'暂停':'自动走'
}
function toggleWalk(){
 if(motion.walk){motion.stop();walkButton();return}
 if(!nav.target)return;
 const p=motion.player;
 if(p.jump>.004||p.vy>0)return;
 if(!nav.start(p,nav.target)||!motion.follow(nav.remaining(),nav.target)){
  notify('移到附近的校道上再试');return
 }
 walkButton();hideTips();notify('可按奔跑加速，推动摇杆接管移动',2200)
}
function panel(id=null){
 resetInput();game.modal=id;modal.hidden=!id;
 for(let child of modal.children)child.hidden=child.id!==id;
 game.state==='play'&&($('hud').hidden=!!id);
 if(id){
  hideTips();$('toast').classList.remove('show');audio.quiet(true);
  if(id==='menu'){
   for(let [list,a] of [['views',motion.mode],['times',env.zone],['quality',game.quality]])select(list,a);
   $('settings').scrollTop=0
  }
  if(id==='credits')$('credits').lastElementChild.scrollTop=0;
  if(id==='atlas')map.open(game.lite?gallery.spot():nav?.target||game.location)
  if(id==='shareCard'){$('qrCode').innerHTML=QR;$('url').value=publicURL}
 }else{dirty=true;audio.quiet(game.lite);if(document.activeElement?.blur)document.activeElement.blur()}
}
function select(id,k){
 [...$(id).children].forEach((b,i)=>{b.classList.toggle('sel',i===k);b.setAttribute('aria-pressed',String(i===k))})
}
function play(){
 if(photoFuture===true)photoFuture=false;
 panel();game.state='play';$('hud').hidden=false;$('guided').hidden=true;$('photo').hidden=true;dirty=true;
 control?.buttons();game.hideActor=false;stamp=0
}
function visit(p){
 if(!p||game.visited.has(p.id))return;
 game.visited.add(p.id);store('visited',[...game.visited])
}
function locate(p,force=false){
 if(p!==game.location||force){
  game.location=p;$('placeName').textContent=p.name;
  $('location').setAttribute('aria-label',p.name+'，打开校园地图')
 }
}
function here(){
 const pos=motion.here;
 let {best,score}=nearest(pos.x,pos.z,motion.prefer);
 if(score>26)motion.prefer=null;
 let q=game.location,[u,v]=q.spawn;
 if(motion.mode!==2&&Math.hypot(u-pos.x,v-pos.z)<13)return;
 locate(best);
 if(motion.mode!==2&&(Math.hypot(pos.x-best.spawn[0],pos.z-best.spawn[1])<10||Math.hypot(pos.x-best.pin[0],pos.z-best.pin[1])<12))visit(best)
}
function stopRoute(){
 if(motion?.walk){motion.stop();walkButton()}
 nav?.stop();$('target').hidden=true
}
function go(p,ground=false){
 if(game.lite)return;
 stopRoute();
 if(ground)motion.switch(0);
 motion.go(p);
 if(motion.mode!==2)visit(p);
 locate(p,true);play();map.radar(true);
 notify((motion.mode===2?'俯瞰 · ':'')+p.name,1450)
}
function beginRoute(){
 let dest=map.choice;
 if(nav.target===dest){stopRoute();panel();notify('已取消引导');return}
 if(motion.mode===2){
  motion.switch(0);control.buttons()
 }
 let p=motion.player;
 if(Math.hypot(dest.spawn[0]-p.x,dest.spawn[1]-p.z)<3.3){
  stopRoute();panel();visit(dest);locate(dest);notify('已在'+dest.name+'附近');return
 }
 if(!nav.start(p,dest)){notify('这里暂时找不到步行路线，可点“直接前往”');return}
 panel();map.radar(true);notify('跟随地面的金色箭头',1750)
}
function guideStep(){
 if(!nav.target){$('target').hidden=true;return}
 let status=nav.update(motion.player,game.time,!!motion.walk);
 if(status?.finished){
  if(motion.walk){motion.arrive(status.finished);walkButton()}
  $('target').hidden=true;locate(status.finished);visit(status.finished);notify('已到达 · '+status.finished.name);return
 }
 let btn=$('target');btn.hidden=false;
 btn.querySelector('span').textContent=status.name;btn.querySelector('b').textContent=status.d+' m';
 btn.querySelector('i').style.transform='rotate('+(motion.angle-status.angle)+'rad)';
}
function camera(mode=(motion.mode+1)%3){
 if(mode===2)stopRoute();
 motion.switch(mode);control.buttons();map.radar(true);panel();
 notify(['第三人称','第一人称','自由飞行 · 摇杆移动，升降调节高度'][mode],1900)
}
function photo(){
 panel();hideTips();game.state='photo';$('hud').hidden=true;$('photo').hidden=false;
 game.hideActor=motion.mode!==0;
 $('self').hidden=motion.mode!==0;$('self').classList.toggle('on',!game.hideActor);
 dirty=true;notify('拖动画面构图，按快门拍摄 4K 照片',1900)
}
function look(id){
 panel();stopRoute();hideTips();game.state='lens';$('hud').hidden=true;
 $('toast').classList.remove('show');lens.start(id);dirty=true;stamp=0
}
const shooting=()=>game.state==='photo'||game.state==='lens';
const photoName=()=>game.state==='lens'?lens.label:game.location.name;
function take(){
 if(photoFuture||game.modal||!shooting())return;
 photoFuture=true;dirty=true
}
function readPhoto(){
 const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 const didLimit=game.limited,source=game.state;
 function done(blob){
  photoFuture=false;
  if(game.state!==source)return;
  if(!blob){notify('未能保存照片，请关闭其他浏览器标签后重试');return}
  if(photoURL)URL.revokeObjectURL(photoURL);
  photoBlob=blob;photoURL=URL.createObjectURL(blob);$('snapshot').src=photoURL;
  $('photoSize').textContent=(didLimit?'设备上限':'4K')+' · '+w+' × '+h;
  $('sendPhoto').hidden=!navigator.share||!navigator.canShare?.({files:[new File([blob],'campus.jpg',{type:'image/jpeg'})]});
  panel('album')
 }
 photoFuture='saving';
 try{canvas.toBlob(done,'image/jpeg',.983)}catch{done(null)}
}
function watch(){
 panel();hideTips();game.state='tour';stopRoute();$('hud').hidden=true;$('guided').hidden=false;guided.start();dirty=true
}
function escape(){
 if(game.modal){panel();return}
 if(game.lite)return;
 if(game.state==='lens'){lens.close();return}
 if(game.state==='tour'){guided.end();return}
 if(game.state==='photo'){play();return}
 if(game.state==='play')panel('menu')
}
function download(blob,file){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
function getData(){
 let data={...original,surroundings,license:'ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/',north,roads,paths,bridges,buildings:ctx.marks,landmarks:places.map(({id,name,pin,spawn})=>({id,name,pin,spawn})),remarks:'Virtual campus model. Approximate geometry, not for navigation.'};
 return JSON.stringify(data,(key,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)
}
async function full(){
 try{
  let d=document,root=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement)await (d.exitFullscreen||d.webkitExitFullscreen).call(d);
  else if(root.requestFullscreen||root.webkitRequestFullscreen)await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  else{notify('可用浏览器的“添加到主屏幕”进入独立窗口');return}
  panel()
 }catch{notify('当前浏览器未提供全屏模式')}
}
function updateFull(){
 let on=!!(document.fullscreenElement||document.webkitFullscreenElement);
 $('expand').innerHTML=icon(on?'shrink':'expand')+(on?'退出全屏':'全屏')
}
function common(){
 $('liteCredits').onclick=$('lic').onclick=$('about').onclick=()=>panel('credits');$('more').onclick=()=>panel('menu');
 $('mini').onclick=$('location').onclick=$('liteMap').onclick=()=>panel('atlas');
 for(let el of document.querySelectorAll('.sheet .close'))el.onclick=()=>panel();
 modal.addEventListener('click',e=>{if(e.target===modal)panel()});
 $('getGeo').onclick=()=>download(new Blob([getData()],{type:'application/json'}),'CDTU-Pidu-map-ODbL.json');
 $('license').textContent=MIT;
 for(let [label,link] of refs){
  let a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;$('sources').append(a)
 }
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(publicURL);notify('已复制公开链接')}
  catch{
   let a=$('url');a.focus();a.select();a.setSelectionRange(0,publicURL.length);
   try{if(!document.execCommand('copy'))throw 0;notify('已复制公开链接')}catch{notify('长按已选中的链接即可复制')}
  }
 };
 $('share').onclick=()=>panel('shareCard');
 $('send').hidden=!navigator.share;
 $('send').onclick=async()=>{
  try{await navigator.share({title:'成都工业学院 · 郫都校区',text:'来校园走一走',url:publicURL})}
  catch(e){if(e.name!=='AbortError')notify('可以直接复制链接分享')}
 };
 $('sendPhoto').onclick=async()=>{
  try{await navigator.share({files:[new File([photoBlob],'校园留影.jpg',{type:'image/jpeg'})],title:'郫都校区 · '+photoName()})}
  catch(e){if(e.name!=='AbortError')notify('请长按照片保存后分享')}
 };
 $('download').onclick=()=>download(photoBlob,'郫都校区-'+photoName()+'.jpg');
 gallery=albumView(game,{notify,exit:(spot,refresh,detail)=>{
  if(refresh){
   try{history.replaceState({...(history.state||{}),enterCampus3D:true},'')}catch{}
   if(renderer?.getContext().isContextLost())store('pixelsV2',0);
   if(spot)try{history.replaceState(history.state,'',location.href.split('#')[0]+'#'+(detail?'look-'+detail:spot.id))}catch{}
   location.reload();return
  }
  gallery.hide();game.lite=false;$('world').hidden=false;$('locate').hidden=false;
  chooseQuality();if(detail)look(detail);else if(spot)go(spot,true);else play();
 }});
 $('photos').onclick=()=>lite('',true,game.location.id);
 $('nearby').onclick=()=>look();
 $('warp').onclick=()=>{if(game.lite){panel();gallery.choose(map.choice.id)}else go(map.choice)};
 window.addEventListener('resize',()=>{resetInput();if(!game.lite&&renderer)chooseQuality();else resize(true)});
 window.visualViewport?.addEventListener('resize',()=>resize());
 document.addEventListener('fullscreenchange',updateFull);document.addEventListener('webkitfullscreenchange',updateFull);
 if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('expand').hidden=true;
 document.addEventListener('visibilitychange',()=>{audio.quiet(document.hidden||!!game.modal||game.lite);stamp=0})
}
function connect(){
 $('view').onclick=()=>camera();$('watch').onclick=watch;
 $('route').onclick=beginRoute;
 $('routeInfo').onclick=()=>panel('atlas');
 $('autoWalk').onclick=toggleWalk;
 $('stopRoute').onclick=()=>{stopRoute();notify('已取消引导')};
 $('camera').onclick=photo;$('snap').onclick=take;$('endPhoto').onclick=play;
 $('self').onclick=()=>{game.hideActor=!game.hideActor;$('self').classList.toggle('on',!game.hideActor);dirty=true};
 $('home').onclick=()=>go(byId.gate,true);
 for(let [id,choose] of [
  ['views',camera],
  ['times',i=>{env.change(i);panel();dirty=true;notify(['晴日','黄昏','夜晚','阴天','午后'][i],1300)}],
  ['quality',i=>{game.quality=i;store('pixelsV2',i);chooseQuality();panel();notify((game.limited?'设备上限':profiles[i].name)+' · '+$('pixels').textContent,1600)}]
 ]){
  [...$(id).children].forEach((el,i)=>el.onclick=()=>{select(id,i);choose(i)})
 }
 $('expand').onclick=full;
 $('audio').onclick=()=>{
  try{
   audio.start();
   $('audio').classList.toggle('on',audio.enabled);$('audio').innerHTML=icon(audio.enabled?'sound':'soundOff')+(audio.enabled?'已开启':'环境音');
   notify(audio.enabled?'已开启环境音':'已关闭环境音',1300)
  }catch{notify('此浏览器未启用声音')}
 };
 control=controls(game,{escape,tour:watch,camera,map:()=>panel('atlas'),photo,full,hideTips,restart:()=>go(byId.gate,true)});
 lens=closeView(game,{capture:take,exit:spot=>spot?go(spot,true):play()});
 guided=tour(game,{exit:spot=>spot?go(spot,true):play()})
}


function lite(reason='当前浏览器未启用 WebGL 2，已切换为高清图集。',back=false,id=null){
 if(game.state==='lens'){id=lens?.target?.id;lens?.hide()}
 game.lite=true;panel();resetInput();hideTips();game.state='lite';
 stopRoute();audio.quiet(true);
 for(let el of ['hud','guided','photo','world'])$(el).hidden=true;
 $('veil').style.opacity=0;$('locate').hidden=true;
 gallery.enter(id||location.hash.slice(1),reason,back);
 removeCover()
}
// Do not submit 4K frames faster than the GPU can display them. A zero-time
// poll yields to touch and DOM events on slow devices without reading pixels.
const pending=[];
function busyGPU(){
 if(pending.length<(game.software?1:3))return false;
 const gl=renderer.getContext(),state=gl.clientWaitSync(pending[0],0,0);
 if(state===gl.TIMEOUT_EXPIRED&&!dirty)return true;
 gl.deleteSync(pending.shift());return false
}
function markFrame(){
 const gl=renderer.getContext();
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 if(fence)pending.push(fence)
}
function frame(ts){
 requestAnimationFrame(frame);
 if(game.lite||game.modal||document.hidden){stamp=0;return}
 const raw=stamp===0?.0167:Math.max(.001,(ts-stamp)/1000);
 const input=game.state==='play'?control.sample():empty;
 const moving=!!motion.walk||Math.abs(input.x)+Math.abs(input.y)+Math.abs(input.turn)+Math.abs(input.lift)>.001||motion.player.jump>0||motion.player.vy>0||
   Math.abs(motion.yaw-motion.angle)>.003&&Math.abs(Math.sin((motion.yaw-motion.angle)*.5))>.001||Math.abs(motion.pitch-motion.tilt)>.002||
   game.state==='tour'||Math.abs(motion.dist-motion.arm)>.04&&motion.mode===0||Math.abs(motion.zoom-motion.radius)>.05&&motion.mode===2;
 const cap=game.software?(moving||game.state==='lens'?10:1):game.quality===0?30:moving?60:touch?30:42;
 if((!dirty&&raw<1/cap-.0021)||busyGPU())return;
 stamp=ts;
 const dt=Math.min(.102,raw);game.time+=dt;ctx.clock.value=game.time;
 if(moving&&!dirty)adapt(raw);
 let show=false;
 if(game.state==='lens'){
  lens.draw(aspect,dt)
 }else if(game.state==='tour'){
  if(!guided.frame(dt,aspect))return
 }else{
  if(motion.walk&&(Math.abs(input.x)+Math.abs(input.y)+Math.abs(input.turn)>.014||motion.player.vy>0)){
   motion.stop();walkButton()
  }
  if(motion.walk){
   if(!motion.advance(dt,input.fast)){walkButton();notify('前方有障碍，自动行走已暂停')}
  }else motion.step(dt,input);
  show=motion.camera(dt,aspect)&&!game.hideActor;
  if(game.state==='play'){
   guideStep();
   if(dirty||ts-lastSample>82){
    here();map.radar(dirty);lastSample=ts
   }
  }
 }
 actor.pose(dt,game.time,motion.player,show);npc.update(game.time,cam,game.detail);
 audio.update(game.time,motion.player,env.zone===2,game.state==='play'&&motion.mode!==2);
 const snap=photoFuture===true&&shooting();
 if(snap&&game.quality!==2)resize(true,2);
 drawWorld(renderer,cam,scene,ctx,env,game.time,shooting()&&!game.software?2:game.detail);
 markFrame();dirty=false;
 if(snap){readPhoto();if(game.quality!==2){resize(true);dirty=true}}
}
function flatMap(reason){
 // Unsupported devices skip all scene geometry, shader and image preparation.
 game.lite=true;
 ctx={marks:flat.marks,trees:flat.trees.map(([x,z,n])=>({x,z,h:Math.abs(n),kind:n<0?'gold':'leaf'}))};
 game.motion={here:{x:0,z:0},angle:0,mode:0};
 map=atlas(ctx,game);lite(reason,false,fromView(location.hash.slice(1))?.id)
}
async function boot(){
 installIcons();common();$('query').placeholder='搜索 '+places.length+' 个地点';busy(15,'正在铺设道路和湖岸');await waitFrame();await waitFrame();
 if(location.hash==='#photos'||isNear(location.hash.slice(1)))return flatMap('');
 const antialias=true;
 let gl=null;
 try{gl=canvas.getContext('webgl2',{alpha:false,antialias,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false})}
 catch(e){}
 if(!gl)return flatMap();
 game.software=softwareRasterizer(gl);
 const explicit=!!history.state?.enterCampus3D;
 if(explicit)try{const state={...history.state};delete state.enterCampus3D;history.replaceState(state,'')}catch{}
 if(game.software){
  if(!explicit)return flatMap('当前浏览器没有硬件加速，已打开 4K 图集。可尝试进入简化三维。');
  game.quality=0
 }
 try{
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias});
  bufferLimits=viewportLimits(gl);
 }catch{return flatMap()}
 let skip=false;
 const quick=$('earlyPhotos');
 const delayed=setTimeout(()=>{if(game.state==='loading')quick.hidden=false},4300);
 quick.onclick=()=>{quick.hidden=true;skip=true;flatMap('')};
 const missing=await prepare((n,total)=>{if(!skip)busy(15+36*n/total,'正在载入校园材质  '+n+' / '+total)});
 clearTimeout(delayed);quick.hidden=true;if(skip)return;
 if(missing?.length)return flatMap('部分材质未载入，已切换为图集。网络恢复后可重新进入三维。');
 ctx=new Campus();scene=new T.Scene();cam=new T.PerspectiveCamera(55,1,.14,2300);
 env=sky(scene,ctx,renderer,touch);
 busy(55,'正在搭建教学楼与生活区');await waitFrame();
 scene.add(ctx.root);arrange(ctx);motion=game.motion=new Motion(ctx,cam);
 game.env=env;actor=visitor(scene);npc=students(scene,ctx);nav=game.nav=guidance(scene,ctx);
 if(game.software)softwareScene(renderer,scene,env,ctx);
 busy(66,'正在绘制漫游地图');await waitFrame();
 map=atlas(ctx,game);
 if(gl.isContextLost())return lite('图形资源不足，已切换为高清图集。');
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  lite('图形资源不足，已切换为图集。点下方按钮以 1080p 重新进入三维。',false,game.location.id)
 });
 connect();chooseQuality();busy(82,'正在准备光影和人物');await waitFrame();
 if(location.hash){
  let q=location.hash.slice(1);
  if(Object.prototype.hasOwnProperty.call(byId,q)){motion.go(byId[q]);locate(byId[q],true)}
 }
 visit(game.location);map.radar(true);
 motion.step(.017,empty);let show=motion.camera(.16,aspect);actor.pose(.017,0,motion.player,show);npc.update(0,cam,game.detail);
 drawWorld(renderer,cam,scene,ctx,env,0,game.detail);
 busy(100,'欢迎来到郫都校区');await waitFrame();
 play();removeCover();
 startTips=setTimeout(hideTips,touch?5100:7600);
 if(location.hash==='#tour')watch();
 const direct=fromView(location.hash.slice(1));if(direct)look(direct.id);
 if(location.hash==='#gallery')lite('',true,'campus');
 requestAnimationFrame(frame);
 // TEST_ENTRY
}
boot().catch(err=>{
 console.error('校园加载失败',err?.stack||err);
 try{
  const warning='当前设备无法运行完整三维场景，已切换为校园图集。';
  if(map)lite(warning);else flatMap(warning);return
 }catch{}
 busy(100,'三维场景未能启动，请在系统浏览器中打开。');
 let btn=document.createElement('button');btn.className='pill yellow';btn.textContent='重新加载';btn.style.marginTop='25px';btn.onclick=()=>location.reload();$('progress').after(btn)
})

