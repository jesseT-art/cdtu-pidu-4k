(function(){
const out=document.createElement('canvas'),raw=window.r.domElement;
out.width=raw.width;out.height=raw.height;const d=out.getContext('2d',{alpha:false}),W=1920,H=1080;
const width=out.width,height=out.height;
const title=['home','成都工业学院','郫都校区　·　三维漫游',[-136,226,-238],[56,142,-177],[-52,2,277],[-19,3,244],45];
const living=['dorm8','公寓院落','沿四舍向东，走进浅色外墙的学生公寓。',[.2,3.76,445.63],[4.1,2.21,455.2],[4.5,7.15,485],[6.1,6.51,489],57];
const tail=['night','校园夜色','成都工业学院　·　郫都校区',[-28,38,25],[-51,79,-63],[0,11,224],[0,2,203],50,2];
const dormCut=window.rows.findIndex(x=>x[0]==='dorm8')+1;
let cuts=[title,...window.rows.slice(0,dormCut),living,...window.rows.slice(dormCut),tail];
const mix=(u,v,s)=>u+(v-u)*s,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function titleText(str,x,y,size=24,weight=500,color='#fff',face='"PingFang SC",sans-serif'){
 d.font=weight+' '+size+'px '+face;
 d.fillStyle=color;d.fillText(str,x,y)
}
function background(k,t,alpha){
 let [id,title,note,start,finish,from,to,fov,zone=0]=cuts[k];
 // Include handles for the dissolves, with slow continuous movement throughout each cut.
 let s=t*.745+(.5-.5*Math.cos(t*Math.PI))*.255;
 let pos=start.map((v,i)=>mix(v,finish[i],s)),look=from.map((v,i)=>mix(v,to[i],s));
 window.test(pos,look,fov,zone,2,9+k*12+t*6);
 if(window.r.getContext().isContextLost())throw Error('GPU context lost');
 d.globalAlpha=alpha;d.drawImage(raw,0,0,W,H);d.globalAlpha=1
}
function labels(k,t){
 let [id,title,note]=cuts[k],first=k===0,last=k===cuts.length-1,sp=first||last;
 let op=smooth((t-.071)/.128)*smooth((.905-t)/.125);
 let shift=14*(1-smooth((t-.058)/.18));
 d.save();
 let bottom=d.createLinearGradient(0,sp?488:601,0,H);
 bottom.addColorStop(0,'rgba(3,19,32,0)');bottom.addColorStop(.57,'rgba(3,19,32,.38)');bottom.addColorStop(1,'rgba(3,19,32,.77)');
 d.globalAlpha=.5+.5*op;d.fillStyle=bottom;d.fillRect(0,0,W,H);
 d.globalAlpha=op;d.translate(0,shift);
 if(sp){
  if(first){
   d.fillStyle='#ffd375';d.fillRect(115,751,66,5);
   titleText('CHENGDU TECHNOLOGICAL UNIVERSITY',200,762,24,550,'#fff1c9','Arial');
   titleText(title,110,871,94,650);
   titleText(note,117,951,41,490,'#fff4cd');
  }else{
   titleText(note,110,810,58,620);
   d.fillStyle='#ffd375';d.fillRect(116,854,59,4);
   titleText('独立制作的三维场景　/　建筑外观与位置为近似还原',116,913,29,510,'#ffeebf');
   titleText('底图数据 © OpenStreetMap contributors   ·   OpenFreeMap   ·   OpenMapTiles       材质 Poly Haven',116,966,25,450,'#e3ece7')
  }
 }else{
  const num=String(k).padStart(2,'0');
  titleText(num,116,835,29,660,'#ffda7c','Arial');
  d.fillStyle='#ffcd64';d.fillRect(171,824,53,3);
  titleText('郫都校区',245,833,24,580,'#fff2ce');
  titleText(title,111,920,62,600);
  titleText(note,116,982,30.5,450,'#fff8eb');
 }
 d.restore();
 d.save();d.globalAlpha=.8;d.textAlign='right';
 titleText('© OpenStreetMap contributors',1862,1040,17.2,400,'#fff','Arial');
 d.restore()
}
window.film=(seconds,proof=false)=>{
 let k=Math.min(cuts.length-1,Math.floor(seconds/6)),t=seconds/6-k,windowSize=.046;
 d.setTransform(width/W,0,0,height/H,0,0);
 if(k>0&&t<windowSize){
  background(k-1,1+t,1);background(k,t,smooth(.5+t*.5/windowSize))
 }else if(k<cuts.length-1&&t>1-windowSize){
  background(k,t,1);background(k+1,t-1,smooth(.5+(t-1)*.5/windowSize))
 }else background(k,t,1);
 labels(k,t);
 d.fillStyle='#081c2a';d.globalAlpha=(1-smooth(seconds/.68)*smooth((cuts.length*6-seconds)/1.015));
 if(d.globalAlpha>.0001)d.fillRect(0,0,W,H);
 d.globalAlpha=1;
 return out.toDataURL('image/jpeg',proof?.943:.976).split(',')[1]
};
window.cuts=cuts;
})();
