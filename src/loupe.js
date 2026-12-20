import {Vector3} from 'three';
import near from './closeups.json';
import {byId,refs,clamp,rad} from './campus.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const times=['晴日','黄昏','夜晚','阴天','午后'],symbols=['sun','sunset','moon','cloud','noon'],cycle=[0,4,1,2,3];
export const fromView=id=>id==='look'?near[0]:near.find(x=>'look-'+x.id===id);
export function closeView(game,actions){
 const {motion,env}=game;
 const root=$('lens'),canvas=$('world'),hands=new Map();
 const eye=new Vector3(),look=new Vector3(),aim=new Vector3();
 let current,idx,previous,azimuth,elevation,fov,vertical=false,zone;
 let zoom=1,yaw=0,pitch=0,yawGoal=0,pitchGoal=0,goal=1;
 const active=()=>game.state==='lens'&&!game.modal&&!game.lite;
 const stop=()=>hands.clear();
 function lighting(k){
  if(k!==env.zone)env.change(k);
  $('lightLens').innerHTML=icon(symbols[k])+'<span>'+times[k]+'</span>';
  $('lightLens').setAttribute('aria-label','切换光照，当前为'+times[k]);
  for(const el of $('lightOptions').children)el.setAttribute('aria-pressed',String(el.dataset.zone==k))
 }
 function palette(show){
  $('samples').hidden=!show;
  $('colours').setAttribute('aria-expanded',String(show));
  if(show)lightOptions(false)
 }
 function lightOptions(show){
  $('lightOptions').hidden=!show;
  $('lightLens').setAttribute('aria-expanded',String(show));
  if(show)palette(false)
 }
 function setZoom(n){
  goal=clamp(n,.8,5.8);
  $('focal').textContent=goal.toFixed(1)+'×';
  $('minusLens').disabled=goal<=.8;
  $('plusLens').disabled=goal>=5.8
 }
 function pose(tall,reset){
  vertical=tall;
  const view=vertical?current.tall:current.shot;
  eye.fromArray(view[0]);aim.fromArray(view[1]).sub(eye).normalize();
  azimuth=Math.atan2(aim.x,aim.z);elevation=Math.asin(aim.y);fov=view[2]*rad;
  if(reset){yaw=yawGoal=0;pitch=pitchGoal=0;zoom=1;setZoom(1)}
  stop()
 }
 function restore(){
  pose(innerWidth/innerHeight<=.9,true);
  lightOptions(false);palette(false);zone=current.shot[3]??0;lighting(zone)
 }
 function select(i){
  idx=(i+near.length)%near.length;current=near[idx];
  $('lensName').textContent=current.name;
  $('lensNo').textContent=String(idx+1).padStart(2,'0')+' / '+near.length;
  $('lensCaption').textContent=current.note;
  $('lensRef').href=refs[current.ref][1];
  $('lensRef').title=refs[current.ref][0];
  $('colours').replaceChildren();$('swatchList').replaceChildren();
  current.palette.forEach((c,j)=>{
   const chip=document.createElement('i'),row=document.createElement('span'),value=document.createElement('b');
   chip.style.backgroundColor=c;value.textContent=c.toUpperCase();
   $('colours').append(chip);row.append(chip.cloneNode(),current.parts[j],value);$('swatchList').append(row)
  });
  $('colours').append('实景参考',newArrow());
  restore()
 }
 function newArrow(){const arrow=document.createElement('small');arrow.textContent='⌄';arrow.setAttribute('aria-hidden','true');return arrow}
 function start(id){
  previous=env.zone;root.hidden=false;
  let i=near.findIndex(o=>o.id===id);
  if(i<0)i=near.findIndex(o=>o.spot===game.location.id);
  select(Math.max(0,i))
 }
 function draw(aspect,dt){
  if(vertical!==(aspect<=.9))pose(!vertical,false);
  const f=1-Math.exp(-dt*26);
  yaw+=(yawGoal-yaw)*f;pitch+=(pitchGoal-pitch)*f;zoom+=(goal-zoom)*f;
  const a=azimuth+yaw,e=clamp(elevation+pitch,-1.41,1.49),cos=Math.cos(e);
  look.set(Math.sin(a)*cos,Math.sin(e),Math.cos(a)*cos).add(eye);
  const lensFOV=Math.min(101,2*Math.atan(Math.tan(fov*.5)/zoom)/rad);
  motion.setView(eye,look,lensFOV,aspect)
 }
 function hide(){
  stop();root.hidden=true;
  if(previous!==undefined&&env.zone!==previous)env.change(previous);
  previous=undefined
 }
 function close(walk=false){
  if(!active())return;
  hide();actions.exit(walk?byId[current.spot]:null)
 }
 const step=n=>{if(active())select(idx+n)};
 const gap=()=>{const [a,b]=[...hands.values()];return Math.hypot(b[0]-a[0],b[1]-a[1])};
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button!==0||hands.size>=2)return;
  e.preventDefault();palette(false);lightOptions(false);
  canvas.setPointerCapture(e.pointerId);hands.set(e.pointerId,[e.clientX,e.clientY])
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active()||!hands.has(e.pointerId))return;
  const old=hands.size===2?gap():0,[x,y]=hands.get(e.pointerId);
  hands.set(e.pointerId,[e.clientX,e.clientY]);
  if(hands.size===2){if(old>6)setZoom(goal*clamp(gap()/old,.72,1.39));return}
  const s=2*Math.tan(fov*.5)/Math.max(1,innerHeight)/goal;
  yawGoal=clamp(yawGoal+(e.clientX-x)*s,-Math.PI,Math.PI);
  pitchGoal=clamp(pitchGoal+(e.clientY-y)*s,-1.41-elevation,1.49-elevation)
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>hands.delete(e.pointerId));
 addEventListener('blur',stop);
 canvas.addEventListener('wheel',e=>{
  if(!active())return;
  e.preventDefault();setZoom(goal*Math.exp(-clamp(e.deltaY,-150,150)*.0023))
 },{passive:false});
 for(const k of cycle){
  const b=document.createElement('button');b.innerHTML=icon(symbols[k])+times[k];b.dataset.zone=k;
  b.onclick=()=>{lighting(k);lightOptions(false)};$('lightOptions').append(b)
 }
 $('colours').onclick=()=>palette($('samples').hidden);
 $('closeSamples').onclick=()=>palette(false);
 $('lightLens').onclick=()=>lightOptions($('lightOptions').hidden);
 $('prevLens').onclick=()=>step(-1);$('nextLens').onclick=()=>step(1);
 $('plusLens').onclick=()=>setZoom(goal*1.45);$('minusLens').onclick=()=>setZoom(goal/1.45);
 $('restoreLens').onclick=restore;
 $('exitLens').onclick=()=>close();$('walkLens').onclick=()=>close(true);
 $('captureLens').onclick=()=>{palette(false);lightOptions(false);actions.capture()};
 addEventListener('keydown',e=>{
  if(!active()||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  const fn={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),Equal:()=>setZoom(goal*1.18),Minus:()=>setZoom(goal/1.18),
   KeyL:()=>lighting(cycle[(cycle.indexOf(env.zone)+1)%cycle.length]),KeyP:actions.capture,KeyR:restore}[e.code];
  if(fn){e.preventDefault();fn()}
 });
 return {start,draw,close,hide,get spot(){return byId[current.spot]},get label(){return current.name},get target(){return current}}
}
