
import {clamp} from './campus.js';
import {icon} from './icons.js';
const $=s=>document.getElementById(s);
export function controls(game,actions){
 const {motion}=game,stick=$('stick'),knob=$('nub'),world=$('world'),run=$('run'),jump=$('jump');
 let keys=new Set(),boost=false,joystick=null,aim=new Map(),lift=new Map(),axis={x:0,y:0},animated=0,name='',vx=0,vz=0;
 const canMove=()=>game.state==='play'&&!game.modal;
 const canLook=()=>canMove()||game.state==='photo'&&!game.modal;
 function stickMove(x,z){
  if(x===vx&&z===vz)return;
  vx=x;vz=z;
  knob.style.transform='translate('+x*75+'%,'+(-z*75)+'%)'
 }
 function joy(e){
  const {x,y,r}=joystick;
  let a=e.clientX-x,b=y-e.clientY,n=Math.hypot(a,b),m=clamp((n/r-.105)/.895,0,1);
  axis.x=n?m*a/n:0;axis.y=n?m*b/n:0;
  stickMove(axis.x,axis.y);
  if(m>.09)actions.hideTips()
 }
 function pressJoy(e){
  if(joystick||!canMove())return;
  const b=stick.getBoundingClientRect();
  joystick={id:e.pointerId,x:b.x+b.width/2,y:b.y+b.height/2,r:b.width*.32};
  if(e.target===world){
   joystick.x=e.clientX;joystick.y=e.clientY;
   $('pad').style.transform='translate('+(joystick.x-b.x-b.width/2)+'px,'+(joystick.y-b.y-b.height/2)+'px)'
  }
  e.currentTarget.setPointerCapture(e.pointerId);
  stick.classList.add('active');e.preventDefault();joy(e)
 }
 stick.onpointerdown=pressJoy;
 function zoomGap(){let [a,b]=aim.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 world.onpointerdown=e=>{
  if(!canLook()||e.button>0)return;
  if(canMove()&&e.pointerType!=='mouse'&&!joystick&&e.clientX<innerWidth*.43&&e.clientY>innerHeight*.52){pressJoy(e);return}
  e.preventDefault();world.setPointerCapture(e.pointerId);
  aim.set(e.pointerId,[e.clientX,e.clientY])
 };
 function move(e){
  const id=e.pointerId;
  if(joystick?.id===id){joy(e);return}
  if(!aim.has(id)||!canLook())return;
  const [x,y]=aim.get(id),d=aim.size>1?zoomGap():0;
  aim.set(id,[e.clientX,e.clientY]);
  if(d>6){let g=zoomGap();if(g>6)motion.scale(clamp(d/g,.7,1.43))}
  else if(aim.size===1)motion.drag(e.clientX-x,e.clientY-y,e.pointerType!=='mouse');
  if(Math.abs(x-e.clientX)+Math.abs(y-e.clientY)>1.2)actions.hideTips()
 }
 function releaseJoy(){
  joystick=null;axis.x=axis.y=0;stickMove(0,0);stick.classList.remove('active');$('pad').style.transform=''
 }
 function release(e){
  if(joystick?.id===e.pointerId)releaseJoy();
  aim.delete(e.pointerId);
  if(lift.has(e.pointerId)){
   lift.delete(e.pointerId);run.classList.remove('pressed');jump.classList.remove('pressed')
  }
 }
 function reset(){
  keys.clear();releaseJoy();aim.clear();lift.clear();motion.stop();
  run.classList.remove('pressed');jump.classList.remove('pressed')
 }
 addEventListener('pointermove',move,{passive:true});
 for(let e of ['pointerup','pointercancel','lostpointercapture'])addEventListener(e,release);
 world.onwheel=e=>{if(!canLook())return;e.preventDefault();motion.scale(Math.exp(clamp(e.deltaY,-140,140)*.00214))};
 for(let element of [world,stick,jump,run])element.oncontextmenu=e=>e.preventDefault();
 document.addEventListener('gesturestart',e=>{if(!game.modal)e.preventDefault()},{passive:false});
 function toggle(value){
  boost=value??!boost;
  run.setAttribute('aria-pressed',String(boost));
  if(motion.mode!==2)run.querySelector('span').textContent=boost?'奔跑中':'奔跑'
 }
 function buttons(){
  let air=motion.mode===2;
  jump.querySelector('i').innerHTML=icon(air?'up':'jump');
  jump.querySelector('span').textContent=air?'升高':'跳跃';
  run.querySelector('i').innerHTML=icon(air?'down':'run');
  run.querySelector('span').textContent=air?'降低':boost?'奔跑中':'奔跑';
  run.setAttribute('aria-pressed',String(!air&&boost));run.setAttribute('aria-label',air?'降低':'切换奔跑');
  run.title=air?'降低  Q':'切换奔跑  Shift';
  jump.setAttribute('aria-label',air?'升高':'跳跃');jump.title=air?'升高  E':'跳跃  空格';
  $('view').innerHTML=icon(['orbit','eye','fly'][motion.mode]);
  $('view').classList.toggle('on',motion.mode!==0);
 }
 function leap(){
  if(motion.jump()){
   jump.classList.add('pressed');clearTimeout(animated);
   animated=setTimeout(()=>jump.classList.remove('pressed'),260)
  }
 }
 for(let btn of [run,jump]){
  btn.onpointerdown=e=>{
   if(!canMove())return;e.preventDefault();actions.hideTips();
   btn.setPointerCapture(e.pointerId);
   if(motion.mode===2){lift.set(e.pointerId,btn===run?-1:1);btn.classList.add('pressed');return}
   if(btn===run)toggle();else leap()
  };
  btn.onclick=e=>{
   if(e.detail!==0||!canMove()||e.pointerType)return;
   if(motion.mode===2)motion.scale(btn===run?.75:1.35);else if(btn===run)toggle();else leap()
  }
 }
 function keydown(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing)return;
  let k=e.code;
  if(k==='Escape'){e.preventDefault();actions.escape();return}
  if(e.target.tagName==='INPUT'||game.modal)return;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  if(game.state==='tour'){
   if(k==='Space')$('pause').click();if(k==='ArrowLeft')$('prev').click();if(k==='ArrowRight')$('next').click();return
  }
  if(game.state==='photo'&&['Space','Enter'].includes(k)){$('snap').click();return}
  if(!canMove())return;
  if(k==='KeyM'){actions.map();return}
  if(k==='KeyP'){actions.photo();return}
  if(k==='KeyT'){actions.tour();return}
  if(k==='KeyV'){actions.camera();return}
  if(k==='KeyF'){actions.full();return}
  if(k==='KeyR'){actions.restart();return}
  if(k==='Space'&&motion.mode!==2)leap();
  keys.add(k);
  if(k.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD','Space'].includes(k))actions.hideTips()
 }
 addEventListener('keydown',keydown);addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 function sample(){
  const key=(...c)=>c.some(i=>keys.has(i))?1:0;
  let x=axis.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
  let y=axis.y+key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
  let n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;
  if(!joystick)stickMove(x,y);
  let altitude=0;for(let v of lift.values())altitude+=v;
  let air=motion.mode===2;
  altitude+=key('KeyE','Space')-key('KeyQ','ShiftLeft','ShiftRight');
  let fast=!air&&(boost||key('ShiftLeft','ShiftRight'));
  if(!air)run.classList.toggle('pressed',!!fast);
  return {x,y,fast,turn:air?0:key('KeyE')-key('KeyQ'),lift:air?clamp(altitude,-1,1):0}
 }
 buttons();return {sample,reset,buttons}
}

