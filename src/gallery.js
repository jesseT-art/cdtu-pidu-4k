import near from './closeups.json';
import {places,byId,refs} from './campus.js';
import {icon} from './icons.js';
const $=s=>document.getElementById(s);
const general=[
 {id:'campus',name:'弘毅广场与图书馆',note:'从中信大道上空望向校园。点开地图，可以查看各处的三维渲染图。',spot:'square'},
 {id:'panorama',name:'郫都校区全景',note:'从高空俯瞰，九洲湖两侧分布着教学区、运动场和学生公寓。校园以外为简化远景。',spot:'gate'},
 ...places,
 {id:'residences',name:'学生生活区',note:'沿湖的五舍、六舍与三舍、四舍隔路相望。靠近田径场的两组公寓楼号为推定。',spot:'dorm5'},
 {id:'sunset',name:'九洲湖 · 黄昏',note:'越过小岛与桥面，望向文澄楼和图书馆。',spot:'lake'},
 {id:'night',name:'世纪大道 · 入夜',note:'楼里的灯渐次亮起，花坛和行道树一直延伸到图书馆。',spot:'square'}
];
export const isNear=id=>id==='details'||near.some(x=>x.id===id);
export function albumView(game,events){
 let slides=general;
 let index=0,drag,loaded='',request=0,fromMenu=false,zoom=1,panX=0,panY=0,pinch=null;
 const fingers=new Map();
 const cn=$('liteImage'),stage=$('lite'),fit=$('fitPhoto');
 const get=i=>slides[((i%slides.length)+slides.length)%slides.length];
 let vertical=false;
 const preferPortrait=()=>!stage.classList.contains('contain')&&innerWidth<=innerHeight*.9;
 const src=id=>window.CAMPUS_GALLERY?.[id]||'./'+id+'.jpg?v=4k2';
 function reset(){
  zoom=1;panX=0;panY=0;drag=null;pinch=null;fingers.clear();stage.classList.remove('clean');layout()
 }
 function layout(){
  if(stage.hidden)return;
  const full=stage.classList.contains('contain'),w=stage.clientWidth,h=stage.clientHeight,
        u=vertical?9:16,v=vertical?16:9,
        f=(full?Math.min:Math.max)(w/u,h/v)*zoom,W=u*f,H=v*f;
  const mx=Math.max(0,(W-w)/2),my=Math.max(0,(H-h)/2);
  panX=Math.max(-mx,Math.min(mx,panX));panY=Math.max(-my,Math.min(my,panY));
  cn.style.width=W+'px';cn.style.height=H+'px';cn.style.left='0';cn.style.top='0';
  const offset=full&&!stage.classList.contains('clean')&&h>=w&&zoom<=1?-Math.min((h-H)*.19,h*.05):0;
  cn.style.transform='translate3d('+((w-W)/2+panX)+'px,'+((h-H)/2+panY+offset)+'px,0)';
  stage.style.cursor=zoom>1?'move':'default'
 }
 function magnify(k,cx,cy){
  const prev=zoom;zoom=Math.min(5,Math.max(1,k));
  const x=cx-stage.clientWidth*.5,y=cy-stage.clientHeight*.5;
  panX=x-(x-panX)*zoom/prev;panY=y-(y-panY)*zoom/prev;
  if(zoom===1)panX=panY=0;
  layout()
 }
 function setFit(full){
  stage.classList.toggle('contain',full);
  reset();fit.innerHTML=icon(full?'expand':'shrink');fit.setAttribute('aria-label',full?'铺满屏幕':'查看完整横幅');
  fit.setAttribute('aria-pressed',String(full))
 }
 function show(i){
  vertical=preferPortrait();reset();const target=get(i);index=slides.indexOf(target);
  const serial=++request,slug=target.id+(vertical?'-p':'');
  $('liteCount').textContent=String(index+1).padStart(2,'0')+' / '+slides.length;
  const detail=slides===near,btn=$('series'),link=$('reference');
  btn.firstElementChild.textContent=detail?'建筑近景':'校园图集';
  btn.setAttribute('aria-label',detail?'切换到校园图集':'切换到建筑近景');
  link.hidden=!detail;$('tones').replaceChildren();
  $('retry').innerHTML=detail?icon('orbit')+'三维细看':icon(fromMenu?'walk':'refresh')+(fromMenu?'在此漫游':'进入三维');
  $('retry').setAttribute('aria-label',detail?'从这个角度进入三维近景':fromMenu?'在此漫游':'重新尝试三维漫游');
  if(detail){
   link.href=refs[target.ref][1];link.setAttribute('aria-label','实景参考 · '+refs[target.ref][0]);
   for(let color of target.palette){let chip=document.createElement('i');chip.style.background=color;chip.title=color;$('tones').appendChild(chip)}
  }else link.removeAttribute('href');
  $('liteTitle').textContent=target.name;$('liteDesc').textContent=target.note;
  $('liteTitle').classList.toggle('estimated',target.id==='dorm7'||target.id==='dorm8');
  $('liteLoading').hidden=true;
  const timeout=setTimeout(()=>{if(serial===request&&!stage.hidden)$('liteLoading').hidden=false},410);
  const image=new Image();
  image.onload=()=>{
   if(serial!==request)return;clearTimeout(timeout);$('liteLoading').hidden=true;
   cn.alt=target.name+' · 三维渲染';cn.src=image.src;cn.style.opacity=1;
   $('liteWorld').style.backgroundImage='url("'+image.src+'")';loaded=slug;
   if(navigator.connection?.saveData||window.CAMPUS_GALLERY)return;
   setTimeout(()=>{if(serial===request&&!stage.hidden){let next=new Image();next.src=src(get(index+1).id+(vertical?'-p':''))}},720)
  };
  image.onerror=()=>{
   if(serial!==request)return;
   clearTimeout(timeout);$('liteLoading').hidden=true;
   if(vertical){setFit(true);show(i);return}
   if(loaded!==target.id){cn.style.opacity=0;$('liteWorld').style.backgroundImage='none'}
   events.notify('图片加载失败，可左右切换后重试')
  };
  if(loaded&&loaded!==slug)cn.style.opacity=.43;
  image.src=src(slug)
 }
 function choose(id){
  slides=isNear(id)?near:general;
  const i=slides.findIndex(s=>s.id===id);show(i<0?0:i)
 }
 function spot(){let o=get(index);return byId[o.spot||o.id]}
 function enter(id,reason,back){
  fromMenu=back;
  $('reason').hidden=!reason;$('reason').textContent=reason||'';
  $('retry').innerHTML=icon(back?'walk':'refresh')+(back?'在此漫游':'进入三维');
  $('retry').setAttribute('aria-label',back?'在此漫游':'重新尝试三维漫游');
  $('liteExit').hidden=!back;
  setFit(false);
  stage.hidden=false;choose(id);
 }
 function hide(){
  stage.hidden=true;reset();request++;$('liteLoading').hidden=true;drag=null
 }
 $('series').onclick=()=>choose(slides===near?get(index).spot:near.find(x=>x.spot===get(index).id)?.id||'details');
 fit.onclick=()=>{setFit(!stage.classList.contains('contain'));if(vertical!==preferPortrait())show(index)};
 $('liteBack').onclick=()=>show(index-1);$('liteNext').onclick=()=>show(index+1);
 $('liteExit').onclick=()=>events.exit(null);
 $('retry').onclick=()=>events.exit(spot(),!fromMenu,slides===near?get(index).id:null);
 const both=()=>{
  const [a,b]=[...fingers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.max(6,Math.hypot(a.x-b.x,a.y-b.y))}
 };
 stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a')||fingers.size>=2||e.button!==0)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);
  if(fingers.size===1)drag={x:e.clientX,y:e.clientY,panX,panY,time:e.timeStamp};
  else{pinch=both();drag=null}
 });
 stage.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId))return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&fingers.size===2){
   const b=both();panX+=b.x-pinch.x;panY+=b.y-pinch.y;
   magnify(zoom*b.r/pinch.r,b.x,b.y);pinch=b;
  }else if(drag&&zoom>1){
   panX=drag.panX+e.clientX-drag.x;panY=drag.panY+e.clientY-drag.y;layout()
  }
 });
 stage.addEventListener('pointerup',e=>{
  if(!fingers.delete(e.pointerId))return;
  if(pinch){
   pinch=null;drag=null;
   if(zoom<1.06){zoom=1;panX=panY=0;layout()}
   return
  }
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=e.timeStamp-drag.time;drag=null;
  if(zoom<=1&&Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)*1.36)show(index+(dx<0?1:-1));
  else if(dt<550&&Math.hypot(dx,dy)<9){
   if(zoom>1){reset();return}
   stage.classList.toggle('clean');layout()
  }
 });
 stage.addEventListener('pointercancel',reset);
 stage.addEventListener('wheel',e=>{
  if(e.target.closest('button,a')||game.modal)return;
  e.preventDefault();magnify(zoom*Math.exp(-.002*e.deltaY),e.clientX,e.clientY)
 },{passive:false});
 addEventListener('resize',()=>{if(game.lite&&!stage.hidden){if(vertical!==preferPortrait())show(index);else layout()}});
 addEventListener('keydown',e=>{
  if(!game.lite||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
  if(game.modal){
   if(e.key==='Escape'){e.stopImmediatePropagation();document.querySelector('#dialog article:not([hidden]) .close')?.click()}
   return
  }
  if(e.key==='ArrowRight')show(index+1);
  if(e.key==='ArrowLeft')show(index-1);
  if(e.key==='Escape'){
   e.stopImmediatePropagation();e.preventDefault();
   if(zoom>1||stage.classList.contains('clean'))reset();
   else if(fromMenu)events.exit(null)
  }
 });
 return {enter,choose,spot,hide}
}
