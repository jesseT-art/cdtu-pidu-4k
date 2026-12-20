
import * as T from 'three';
import {byId,rad,clamp,lerp} from './campus.js';
import near from './closeups.json';
import {icon} from './icons.js';
const $=s=>document.getElementById(s);
export const shots=[
 ['gate','中信大道 · 1 号门','穿过两座门楼，正前方就是学校中轴。',[-3.15,4.21,1.63],[1,3.69,8.83],[0,4.52,43],[0,3.89,41],51],
 ['square','弘毅广场','世纪大道把六块草坪分成两列，一直通向图书馆。',[-13,56,-33],[6,31,25],[0,9,145],[0,14,151],49],
 ['lib','图书馆','沿着花境向前，抬头看蓝屋顶上的钟。',[4,5,116],[-3,4,147],[0,24.3,224],[0,29.47,228],54],
 ['lib','图书馆门廊','挑檐下，赭色嵌板和砂色石材相间。门楣上刻着回卷的花纹。',[-2.01,3.12,184.46],[1.62,2.14,189.88],[0,6.12,214],[0,6.65,214],39,3,'libdoor'],
 ['yun','允明楼','绕过教学楼，可以看到弧形外廊围合的庭院。',[-292,88,68],[-254,75,40],[-177,9,141],[-169,11,135],51],
 ['yun','允明楼入口','从广场西侧抬头，能看到四根砖柱和屋顶的斜面采光窗。',[-22.35,2.57,151.56],[-28,3.15,146.87],[-73.8,10.48,135],[-73.8,9.62,133],38,0,'yunglass'],
 ['de','德五楼','从广场东侧走近德五楼，正门两边是红墙和白色格栅。',[43.65,4.12,140.45],[48.67,3.39,145.69],[81.9,12.7,146.52],[75,11.26,144.8],66],
 ['jia','甲工楼','实验楼临水而建，玻璃转角面向湖岸。',[229,51,274],[258,28,231],[314,12,158],[326,14,162],51,4],
 ['jia','甲工楼 · 西南转角','银白色遮阳板沿转角折回，午后的阳光落在金属折边上。',[237.18,2.14,191.66],[239.64,3.54,192.1],[257.63,16.21,173.17],[260.74,16.003,172.78],68.5,4,'jiafins'],
 ['chen','陈毅纪念园','灰砖拱门背后，是临水的青瓦廊院。',[98.3,4,181],[97.8,3.17,191],[98,4.3,211],[98,4,211],53],
 ['track','田径场','沿着跑道长轴，俯瞰足球场和西侧看台。',[271,83,479],[309,64,421],[197,0,334],[196,1,321],55],
 ['track','田径场看台','蓝色座椅间，黄色座椅拼出学校的英文缩写。',[244.15,32.7,304.38],[228.94,22.8,307.55],[141.98,4.1,365.95],[140.4,4.91,364.35],35,0,'bleachers'],
 ['dorm8','东南侧学生公寓','斜向的红顶楼群临近田径场，浅色新楼沿校道围合出院落。',[86,85,603],[11,71,618],[6,9,468],[-5,11,463],55],
 ['dorm5','湖与学生公寓','九洲湖以南，三舍和四舍隔着校道与五舍、六舍相望。',[-47,96,560],[-149,83,593],[-164,7,411],[-218,8,437],55],
 ['dorm6','六舍 · 临湖一侧','隔着中桥的石栏，楼梯间的浅粉色外墙从连廊后露了出来。',[-45.39,3.36,309.67],[-48.08,2.68,316.12],[-93.06,10.54,348.7],[-89.73,10.4,348.4],36,3,'sixlake'],
 ['cafe','南侧生活区','球场、学生食堂和游泳池沿着南边校道排开。',[-146,121,699],[-231,97,719],[-335,0,573],[-377,3,570],54],
 ['air','西区运动场','沿着球场西侧的白色气膜馆向北看，室外球场就在前面。',[-566,84,731],[-523,75,711],[-488,6,599],[-496,4,581],57],
 ['hall','学生活动中心','沿着湖面向西，绿窗和深色坡屋顶倒映在水里。',[-333.17,4.47,362.61],[-344,3.2,369.12],[-362,7.61,418],[-361,7.1,417],43,0,'clubwater'],
 ['bridge','九曲桥','顺着白色石栏走，看看九洲湖面上的倒影。',[-282,3.61,291],[-269,2.49,291],[-244,2.26,299],[-231,2.1,309],59],
 ['lake','九洲湖 · 黄昏','从湖面回望教学区，晚霞把图书馆一侧照成暖色。',[-218,21,338],[-148,37,313],[-70,6,255],[4,7,240],51,1],
 ['square','世纪大道 · 入夜','天色渐暗，楼里和路边的灯亮了。',[14,12,58],[-1,6,96],[0,16.86,216],[0,22.5,216],52,2]
];
export function tour(game,events){
 let index=0,elapsed=0,paused=false,period=7.8,resetZone=0;
 const pos=new T.Vector3(),look=new T.Vector3();
 function pause(value){
  paused=value;$('pause').innerHTML=icon(paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'继续导览':'暂停导览')
 }
 function choose(i){
  index=(i+shots.length)%shots.length;
  let [id,title,note,start,end,from,to,fov,zone=0]=shots[index];
  elapsed=0;
  if(game.env.zone!==zone)game.env.change(zone);
  $('tourName').textContent=title;$('tourNote').textContent=note;
  $('stepCount').textContent=String(index+1).padStart(2,'0')+' / '+shots.length;
  $('land').innerHTML=icon('walk')+'到这里漫游';
  game.motion.prefer=id;
  pause(false)
 }
 function start(){
  resetZone=game.env.zone;choose(0);$('veil').style.opacity=0;
 }
 function end(land=false){
  $('veil').style.opacity=0;
  if(!land&&game.env.zone!==resetZone)game.env.change(resetZone);
  events.exit(land?byId[shots[index][0]]:null)
 }
 function frame(dt,aspect){
  if(!paused)elapsed+=dt;
  if(elapsed>=period){
   if(index===shots.length-1){end(true);return false}
   choose(index+1)
  }
  let [id,title,note,start,finish,from,to,fov]=shots[index];
  let f=elapsed/period,s=f*.67+(.5-.5*Math.cos(f*Math.PI))*.33;
  pos.set(...start).lerp(look.set(...finish),s);
  look.set(lerp(from[0],to[0],s),lerp(from[1],to[1],s),lerp(from[2],to[2],s));
  let correction=clamp((1.26-aspect)*1.34,0,1);
  if(index===0&&correction){
   pos.z-=correction*10;pos.y+=correction*.61
  }
  if(id==='air'&&correction)look.x-=correction*10;
  fov+=correction*19;
  if(shots[index][9]&&correction){
   // Recenter the six close approaches for a handset. Preserve a little dolly motion.
   let [eye,focus,f]=near.find(x=>x.id===shots[index][9]).tall;
   for(let j=0;j<3;j++){
    const k=['x','y','z'][j],delta=s-.5;
    pos[k]=lerp(pos[k],eye[j]+(finish[j]-start[j])*delta*.29,correction);
    look[k]=lerp(look[k],focus[j]+(to[j]-from[j])*delta*.31,correction)
   }
   fov=lerp(fov,f,correction)
  }
  game.motion.setView(pos,look,fov,aspect);
  let fade=(index===0?period:elapsed);
  $('veil').style.opacity=paused?0:clamp(1-Math.min(fade,period-elapsed)*3.6,0,1);
  $('tourLine').firstElementChild.style.transform='scaleX('+f+')';return true
 }
 $('pause').onclick=()=>pause(!paused);$('next').onclick=()=>choose(index+1);$('prev').onclick=()=>choose(index-1);$('land').onclick=()=>end(true);$('end').onclick=()=>end();
 return {start,end,frame,choose,get index(){return index}}
}

