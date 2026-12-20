
import {islets,PI,rad,TAU,clamp,places,byId,outline,lake,parkZones,apron,paths,roads,bridges,north,rot,boxPoly,rng} from './campus.js';
import {icon} from './icons.js';
const $=s=>document.getElementById(s);
const colors={academic:'#dba577',life:'#e7ae63',home:'#bbb8a7',civic:'#a4b7bc',dorm:'#dfbc75',track:'#c36952',sport:'#6cb491',pool:'#5daec6',garden:'#ada095'};
const font=' -apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
const nameIndex=new Map(places.map(p=>{
 const labels={gate:'1号门 一号门 正门 大门 中信大道',gate2:'2号门 二号门 东门',side:'西门 西侧校门 家属区 北门',shopgate:'西门 西肆 后门',west:'商业街 小吃街 西门',homes:'家属区 教师公寓 教工宿舍',yard:'院落',relief:'青松 纪念碑 石刻',square:'世纪大道 大草坪',bridge:'白桥 九洲湖',chen:'陈毅纪念馆',office:'行政楼',test:'报告厅',training:'实训楼A座 实训楼B座 实训综合楼',clinic:'校医院 停车场',exchange:'学术交流中心',court:'南区运动场 篮球',tennis:'西区运动场 网球 篮球场',air:'气膜馆 乒羽馆 羽毛球 乒乓球',soccer:'西区运动场 西区足球场 西肆足球场 足球场',track:'操场 足球场 跑道 体育场',cafe:'食堂 餐厅 饭堂',hall:'学生活动中心',jia:'创新大楼 综合实验大楼 甲工楼A座 甲工楼B座',yun:'教学楼 允明楼',lib:'钟楼 学术报告厅',de:'教学楼 实验楼',bank:'甲工楼 湖畔 九洲湖'};
 let text=p.name+' '+p.area+' '+(labels[p.id]||'');
 if(p.id.startsWith('dorm')){
  const num=+p.id.slice(4),cn='一二三四五六七八'[num-1];
  text+=' 宿舍 学生公寓 寝室 致远居 '+[num,cn].flatMap(n=>[n+'舍',n+'号楼',n+'号公寓',n+'号宿舍',n+'栋',n+'宿舍',n+'公寓','宿舍'+n,'学生'+n+'舍','致远居'+n+'号楼','学生'+n+'宿舍','第'+n+'宿舍','致远居'+n+'栋']).join(' ')
 }
 return [p,text.toLowerCase().replace(/\s/g,'')]
}));
const matchesFilter=(p,k)=>(k!=='宿舍'||p.id.startsWith('dorm'))&&nameIndex.get(p).includes(k);
const normal=value=>value.trim().toLowerCase().replace(/\s/g,'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));

function line(c,p,col,w,closed=false){
 c.beginPath();for(let [x,z] of p)c.lineTo(x,z);if(closed)c.closePath();
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function dot(c,x,y,r,fill,line=null,w=1){
 c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function round(c,x,y,w,h,r,fill){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r);c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r);
 c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r);c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.fillStyle=fill;c.fill()
}
function bake(ctx){
 let a=document.createElement('canvas');a.width=2240;a.height=1728;
 let c=a.getContext('2d'),rnd=rng(7883);
 c.scale(2,2);c.translate(630,110);
 c.lineCap='round';c.lineJoin='round';
 c.fillStyle='#e4eae0';c.fillRect(-630,-110,1120,864);
 for(let i=-650;i<500;i+=50)line(c,[[i,-125],[i,765]],'#d9e2d9',.79);
 for(let i=-100;i<780;i+=50)line(c,[[-652,i],[536,i]],'#d9e2d9',.79);
 for(let p of [[[-619,-70],[-523,-63],[0,-27],[487,-51]],[[-574,-84],[-595,400],[-598,770]],[[-623,772],[-469,763],[-334,748],[-164,700],[53,622],[234,511],[397,405],[493,318]]]){
  line(c,p,'#f8f9f2',28);line(c,p,'#c6d3c7',2)
 }
 line(c,outline,'#c1d9ba',0,true);line(c,outline,'#8fa994',2.1,true);
 line(c,lake,'#72bec4',0,true);line(c,lake,'#afd9d4',1.1,true);
 for(let [x,z,rx,rz] of islets){
  c.beginPath();c.ellipse(x,z,rx,rz,0,0,Math.PI*2);c.fillStyle='#86ae75';c.fill()
 }
 for(let t of ctx.trees){
  if(t.kind==='grove'||t.z<0)continue;
  dot(c,t.x,t.z,clamp(t.h*.44,2.1,5.2),t.kind==='gold'?'#c1bd70':rnd()<.39?'#91ba8d':'#a5c792')
 }
 for(let p of parkZones)line(c,p,'#9ec87e',0,true);
 line(c,apron,'#f5ecd5',0,true);line(c,boxPoly(0,185,95,39),'#f2e7d0',0,true);
 line(c,boxPoly(0,16,63,46),'#f4ebd6',0,true);
 for(let [w,p] of paths)line(c,p,'#f8f7e8',w+1.2);
 for(let [w,p] of roads)line(c,p,'#b6c3b8',w+3);
 for(let [w,p] of roads)line(c,p,'#fbf9ef',w+1.6);
 for(let [p,w] of bridges){
  line(c,p,'#498882',w+1.6);line(c,p,'#fffbee',w)
 }
 for(let {poly,kind} of ctx.marks){
  if(kind==='track')continue;
  line(c,poly,'#838c8466',2.2,true);line(c,poly,colors[kind]||colors.academic,0,true);
  line(c,poly,'#fff7e338',.8,true)
 }
 c.save();c.translate(196,330);c.rotate(-.5498);
 line(c,[[0,-42],[0,42]],'#cd7358',94);
 for(let r of [91,86,81,76])line(c,[[0,-42],[0,42]],'#f1c897',r),line(c,[[0,-42],[0,42]],'#cf7356',r-1.05);
 line(c,[[0,-42],[0,42]],'#7bb77a',72);
 line(c,boxPoly(0,0,66,106),'#e9f4da',1.24,true);line(c,[[-33,0],[33,0]],'#eef4d6',1.22);dot(c,0,0,9,null,'#e9f0e0',1.22);
 c.restore();
 for(let p of [[-485.81,632.63,64.52,100.49],[-372.3,609.47,25.3,50.27],[-384.04,657.36,49.96,24.43]])line(c,boxPoly(...p),'#eff5da',1.3,true);
 for(let i=0;i<10;i++)line(c,[[-384.9+i*2.53,584.4],[-384.9+i*2.53,634.6]],'#f6f5dd',.6);
 for(let [u,v,n,s] of [[-226.35,587.26,8,19.05],[-226.35,618.05,4,19.05],[-490.06,524.6,3,18.78],[-490.06,556.26,3,18.78],[-542.36,526,2,18.46],[-542.36,560.4,1,18.46]])for(let i=0;i<n;i++){
 const pts=boxPoly(u+i*s,v,16.6,28);
 line(c,pts,'#5f94b7',0,true);line(c,pts,'#e5edd0',1.02,true);
 line(c,[[u+i*s-8,v],[u+i*s+8,v]],'#e5edd0',.69)
}
 return a
}
function arrow(c,x,y,yaw,size=1){
 c.save();c.translate(x,y);c.rotate(Math.PI-yaw);c.scale(size,size);
 let a=[[0,-14],[10,10],[0,6],[-10,10]];
 c.lineJoin='round';c.shadowColor='#08293477';c.shadowBlur=5;c.shadowOffsetY=2;
 line(c,a,'#fffef6',4,true);c.shadowBlur=0;c.shadowOffsetY=0;line(c,a,'#153f52',0,true);line(c,[[0,-9],[4,4],[0,2],[-4,4]],'#ffcb54',0,true);c.restore()
}
function ribbon(c,path,s){
 if(!path)return;
 c.lineCap='round';c.lineJoin='round';
 line(c,path,'#fffaf0',5.1/s);line(c,path,'#2469a5',3.3/s)
}
export function atlas(ctx,game){
 const source=bake(ctx),mini=$('radar'),c=mini.getContext('2d'),plan=$('plan'),b=plan.getContext('2d');
 let center=[-70,327],zoom=1,fit=1,tapped=byId.square,labels=[],touch=new Map(),panning=null,canClick=false;
 let W=0,H=0,dpr=1,drawn='',filter='';
 function radar(force=false){
  let pos=game.motion.here,a=game.motion.angle,air=game.motion.mode===2;
  const key=[Math.round(pos.x*1.82),Math.round(pos.z*1.82),Math.round(a*140),air,game.nav?.target?.id,game.visited.size].join('/');
  if(key===drawn&&!force)return;drawn=key;
  let dim=mini.width,R=dim/2,u=dim/132,s=air?dim/448:dim/204;
  c.save();c.fillStyle='#dce6dc';c.fillRect(0,0,dim,dim);
  c.translate(R,R);c.scale(s,s);c.rotate(PI+a);c.translate(-pos.x,-pos.z);
  c.drawImage(source,-630,-110,1120,864);
  ribbon(c,game.nav?.remaining(),s/u);
  for(let item of places){
   let [x,z]=item.pin;
   if(Math.hypot(x-pos.x,z-pos.z)<15)continue;
   dot(c,x,z,3.7*u/s,'#e9ae44','#263f47',1.45*u/s)
  }
  c.restore();c.save();c.translate(R,R);
  let phi=PI+a+Math.atan2(north[1],north[0]);
  c.scale(u,u);
  let x=Math.cos(phi)*53,y=Math.sin(phi)*53;
  dot(c,x,y,9.5,'#183744de','#ffffffb5',1);
  c.textAlign='center';c.textBaseline='middle';c.font='750 11px Arial';c.fillStyle='#fff';c.fillText('N',x,y+.5);
  let glow=c.createRadialGradient(0,0,4,0,0,56);glow.addColorStop(0,'#155983b9');glow.addColorStop(1,'#2b80bb00');
  c.beginPath();c.moveTo(0,0);c.arc(0,0,56,-2.16,-.99);c.fillStyle=glow;c.fill();
  arrow(c,0,0,PI,.91);c.restore()
 }
 const screen=(x,z)=>[(x-center[0])*fit*zoom+W*.5,(z-center[1])*fit*zoom+H*.5];
 const local=(x,y)=>[center[0]+(x-W*.5)/(fit*zoom),center[1]+(y-H*.5)/(fit*zoom)];
 function bounds(){
  center[0]=clamp(center[0],-558,420);center[1]=clamp(center[1],-19,698)
 }
 function draw(){
  if(!plan.clientWidth||!plan.clientHeight)return;
  W=plan.clientWidth;H=plan.clientHeight;dpr=Math.min(devicePixelRatio||1,2.5);
  if(plan.width!==Math.round(W*dpr)||plan.height!==Math.round(H*dpr)){plan.width=Math.round(W*dpr);plan.height=Math.round(H*dpr)}
  fit=Math.min((W-28)/1024,(H-37)/754);
  let s=fit*zoom;
  b.setTransform(dpr,0,0,dpr,0,0);
  b.fillStyle='#e4eae0';b.fillRect(0,0,W,H);
  b.save();
  b.translate(W*.5,H*.5);b.scale(s,s);b.translate(-center[0],-center[1]);b.drawImage(source,-630,-110,1120,864);
  ribbon(b,game.nav?.remaining(),s);b.restore();
  const pt=game.motion.here,[mx,my]=screen(pt.x,pt.z);
  const district=normal(filter)==='宿舍',short=district&&(W<422||s<.72);
  let padding=short?4:W<380?4:6,h=short?18:W<380?21:24,fs=short?10.8:W<500?10.8:12.3;
  b.font='630 '+fs+'px'+font;b.textAlign='center';b.textBaseline='middle';
  labels=[];
  const allowed=p=>matchesFilter(p,normal(filter));
  let list=[tapped,...places.filter(p=>p!==tapped)].filter(allowed);
  for(let p of list){
   let [x,y]=screen(...p.pin),hot=p===tapped,visited=game.visited.has(p.id);
   if(x<0||x>W||y<0||y>H)continue;
   dot(b,x,y,hot?6:3.7,hot?'#ac5229':visited?'#27705a':'#344f55','#fff',1.6);
   let label=short?p.name.replace('学生',''):p.name;
   if(['dorm7','dorm8'].includes(p.id))label+='*';
   if(short)visited=false;
   let w=Math.ceil(b.measureText(label).width)+padding*2+(visited?8:0);
   let offsets=[[0,-h*.5-7],[0,h*.5+7],[-w*.5-7,0],[w*.5+7,0]];
   if(filter==='宿舍'&&W<445&&Math.abs(p.pin[1]-500)<20&&['dorm2','dorm4'].includes(p.id))offsets.unshift([0,h*.5+7]);
   if(district&&p.id==='dorm7')offsets=[[0,-h*.5-7],[-w*.5-7,0],[0,h*.5+7]];
   if(district&&p.id==='dorm8')offsets=[[0,h*.5+7],[0,-h*.5-7],[-w*.5-7,0]];
   for(let [dx,dy] of offsets){
    let u=clamp(x+dx,w*.5+3,W-w*.5-3),v=clamp(y+dy,h*.5+3,H-h*.5-9);
    if((district||['dorm7','dorm8'].includes(p.id)||labels.some(t=>t.p.id==='dorm7'||t.p.id==='dorm8'))&&v<35+h*.5&&u>W-84-w*.5)continue;
    if((u>W-(district?41:49)-w*.5&&v>H-182||u<50+w*.5&&v<48||v>H-23)&&!hot)continue;
    if(labels.some(t=>Math.abs(t.u-u)<(t.w+w)*.5+2&&Math.abs(t.v-v)<h+2))continue;
    if(!game.lite&&Math.abs(u-mx)<w*.5+7&&Math.abs(v-my)<h*.5+8&&offsets.some(([dx1,dy1])=>Math.abs(x+dx1-mx)>=w*.5+8||Math.abs(y+dy1-my)>=h*.5+9))continue;
    if(!game.lite&&!hot&&Math.abs(u-mx)<w*.5+9&&Math.abs(v-my)<h*.5+10)continue;
    if(Math.abs(u-x)<(w*.5+1)&&Math.abs(v-y)<(h*.5+1)&&dy<0)continue;
    labels.push({u,v,w,h,p,visited,hot,label});break
   }
  }
  for(let {u,v,w,h,p,visited,hot,label} of labels.reverse()){
   b.shadowColor='#173b4426';b.shadowOffsetY=1.36;b.shadowBlur=4;
   round(b,u-w/2,v-h/2,w,h,7,hot?'#1e4851':'#fffef5ec');b.shadowBlur=b.shadowOffsetY=0;
   b.fillStyle=hot?'#ffe099':'#29484d';
   b.fillText(label,u+(visited?4:0),v+.5);
   if(visited)dot(b,u-w*.5+padding+1.8,v,2.38,hot?'#ffca58':'#37856a')
  }
  if(!game.lite)arrow(b,mx,my,game.motion.angle,W<460?.76:.96);
  $('uncertain').hidden=!labels.some(t=>['dorm7','dorm8'].includes(t.p.id))&&!district;
  b.save();b.translate(26,27);dot(b,0,0,17,'#fffef4cd');
  b.rotate(-31.1*rad);
  line(b,[[0,-13],[5,1],[0,-1],[-5,1]],'#b35037');b.fillStyle='#254749';b.font='700 10px Arial';b.fillText('N',0,7.6);b.restore();
  if(W>275&&H>225){
   let n=s<.75?100:s<1.8?50:s<3.4?20:10;
   b.font='550 10px'+font;b.fillStyle='#395959';b.textAlign='left';b.fillText(n+' 米',17,H-27);
   line(b,[[17,H-19],[17,H-15],[17+n*s,H-15],[17+n*s,H-19]],'#395959',1.42)
  }
 }
 function resize(){if(!$('atlas').hidden)draw()}
 function focus(place){
  let [x,z]=place.pin;
  zoom=Math.max(zoom,Math.min(2.7,1.25/fit));center=[x,z];bounds()
 }
 function details(){
  let a=tapped,pt=game.motion.here;
  $('cardPlace').textContent=a.name;const hint=['dorm7','dorm8'].includes(a.id)?'楼号推定':['clinic','exchange','test','bank','shopgate'].includes(a.id)?'示意位置':null;
  $('category').textContent=hint||a.area;$('category').classList.toggle('inferred',!!hint);
  $('distance').textContent=game.lite?'':'直线 '+Math.round(Math.hypot(pt.x-a.spawn[0],pt.z-a.spawn[1]))+' m';
  $('note').textContent=a.note;$('note').scrollTop=0;
  let cancel=game.nav?.target===a;
  $('route').classList.toggle('on',cancel);$('route').innerHTML=icon(cancel?'close':'route')+(cancel?'取消引导':'带我走');
  $('route').hidden=game.lite;$('warp').hidden=false;
  $('warp').innerHTML=game.lite?icon('photos')+'查看此处':icon('pin')+(game.motion.mode===2?'飞到这里':'直接前往');
  for(let el of $('results').children)el.classList.toggle('sel',el.dataset.id===a.id);
 }
 function select(p,centered=false,scroll=false){
  tapped=p;details();
  if(centered)focus(p);
  if(scroll){
   let row=$('results').querySelector('.sel');if(row)row.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  draw()
 }
 function results(){
  let list=$('results');list.textContent='';
  const key=normal(filter);
  let matches=places.filter(p=>matchesFilter(p,key));
  $('card').hidden=!matches.length;
  $('dormsOnly').setAttribute('aria-pressed',String(key==='宿舍'));
  if(!matches.length)list.innerHTML='<p>未找到地点，试试“湖”或“教学”。</p>';
  for(let p of matches){
   let btn=document.createElement('button');btn.dataset.id=p.id;
   let ok=game.visited.has(p.id);btn.classList.toggle('ok',ok);
   btn.innerHTML=icon(ok?'check':'pin')+'<span>'+p.name+(['dorm7','dorm8'].includes(p.id)?'*':'')+'</span><small>'+p.area+'</small>';
   btn.onclick=()=>{$('query').blur();select(p,true)};
   list.append(btn)
  }
  $('clear').hidden=!filter;
  return matches
 }
 function search(){
  filter=$('query').value.trim().replace(/号门/g,' 号门').replace(/ +/g,' ').trim();
  let matches=results();listToTop();if(matches.length>1&&matches.every(p=>p.id.startsWith('dorm'))){dormArea(matches[0]);return}
  select(matches[0]||tapped,!!filter&&matches.length===1);if(matches.length>1||!filter)reset()
 }
 $('query').addEventListener('input',search);$('query').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('clear').onclick=e=>{e.preventDefault();$('query').value='';filter='';results();select(tapped,false,true);$('query').blur()};
 function reset(){center=[-70,327];zoom=1;draw()}
 function listToTop(){$('results').scrollTop=0}
 function dormArea(first){
  let width=Math.max(1,W-94),height=Math.max(1,H-77);
  zoom=clamp(Math.min(width/412,height/154)/fit,1,6.2);
  center=[-184+20/(fit*zoom),455];select(first)
 }
 $('dormsOnly').onclick=()=>{
  $('query').blur();
  if(filter==='宿舍'){filter='';$('query').value='';results();reset();select(tapped,false,true)}
  else {filter='宿舍';$('query').value=filter;results();dormArea(tapped.id.startsWith('dorm')?tapped:byId.dorm8);select(tapped,false,true)}
 };
 $('fit').onclick=()=>{if(filter){filter='';$('query').value='';results()}reset();select(tapped,false,true)};
 $('locate').onclick=()=>{let a=game.motion.here;zoom=clamp(1.8/fit,1.65,4.2);center=[a.x,a.z];draw()};
 $('locate').hidden=game.lite;
 function scale(f,x=W/2,y=H/2){
  let [u,v]=local(x,y);zoom=clamp(zoom*f,1,7.8);
  center=[u-(x-W/2)/(zoom*fit),v-(y-H/2)/(zoom*fit)];
  if(zoom===1)center=[-70,327];
  bounds();draw()
 }
 $('zoomIn').onclick=()=>scale(1.47);$('zoomOut').onclick=()=>scale(1/1.47);
 const coords=e=>{let r=plan.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 plan.onwheel=e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-135,135)*.004),...coords(e))};
 function stats(){
  let [a,b]=touch.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[a[0],a[1],0]
 }
 let tap0;
 plan.onpointerdown=e=>{
  e.preventDefault();$('query').blur();touch.set(e.pointerId,coords(e));plan.setPointerCapture(e.pointerId);
  canClick=touch.size===1;panning=stats();tap0=panning;
 };
 plan.onpointermove=e=>{
  if(!touch.has(e.pointerId))return;
  touch.set(e.pointerId,coords(e));
  const cur=stats(),dx=cur[0]-panning[0],dy=cur[1]-panning[1];
  if(Math.hypot(cur[0]-tap0[0],cur[1]-tap0[1])>6)canClick=false;
  if(cur[2]&&panning[2])scale(cur[2]/panning[2],cur[0],cur[1]);
  center[0]-=dx/(fit*zoom);center[1]-=dy/(fit*zoom);
  bounds();panning=cur;draw()
 };
 plan.onpointerup=plan.onpointercancel=e=>{
  if(!touch.delete(e.pointerId))return;
  if(touch.size)panning=stats();
  if(canClick&&e.type==='pointerup'){
   let [x,y]=coords(e),chosen=labels.find(({u,v,w,h})=>Math.abs(u-x)<w*.5+1.8&&Math.abs(v-y)<h*.5+1.8)?.p;
   if(!chosen){
    let best=24;
    for(let p of places){
     if(!matchesFilter(p,normal(filter)))continue;
     let [u,v]=screen(...p.pin),d=Math.hypot(x-u,y-v);if(d<best){best=d;chosen=p}
    }
   }
   if(chosen)select(chosen,false,true)
  }
  canClick=false
 };
 if(window.ResizeObserver)new ResizeObserver(resize).observe($('mapSpace'));
 function open(place){
  $('card').hidden=false;$('marks').textContent=game.lite?places.length+' 个地点':'足迹 '+game.visited.size+' / '+places.length;
  filter='';$('query').value='';touch.clear();results();reset();select(place||byId.square,false,true);
  requestAnimationFrame(draw)
 }
 return {open,draw,radar,get labels(){return labels},get choice(){return tapped}}
}

