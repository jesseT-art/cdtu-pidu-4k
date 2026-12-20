
import {PI,TAU,rad,rng,rot} from './campus.js';
import {arch,doors,white,stone} from './buildings.js';
import {railing} from './ground.js';
import {tint} from './mesh.js';
const brick=0x7e8181,cap=0x616465,tile=0x434245,red=0x773127,ivory=0xe9e7df;
function traditionalRoof(g,x,z,y,w,d,h){
 g.group(x,z,0,b=>{
  let f=(a,u,k)=>[u,y+h*Math.pow(1-a,1.77)+.97*Math.pow(Math.abs(u*2/w),5)*a,d*.5*a*k];
  let n=Math.round(w/2.25);
  for(let k of [-1,1]){
   for(let j=0;j<7;j++){
    let a=j/7,t=(j+1)/7;
    for(let i=0;i<n;i++){
     let u=w*(i/n-.5),v=u+w/n;
     let C=tint(tile,1+Math.sin(i*8)*.063);
     b.quad(f(a,u,k),f(a,v,k),f(t,v,k),f(t,u,k),C,'roof',[0,0,.65,0,.65,.39,0,.39]);
     if(j===6)b.beam(f(1,u,k),f(1,v,k),.18,0x414447,6)
    }
    for(let s of [-1,1]){
     b.beam(f(a,s*w/2,k),f(t,s*w/2,k),.167,0x393634,7);
     b.beam(f(a,s*(w/2-.26),k),f(t,s*(w/2-.26),k),.147,0x898783,6)
    }
   }
   for(let j=0;j<=Math.round(w/1.03);j++){
    let u=w*(j/Math.round(w/1.03)-.5);
    let A=f(1,u,k),B=f(.63,u,k);
    b.beam([A[0],A[1]-.16,A[2]*.98],[B[0],B[1]-.24,B[2]],.113,red,5);
   }
  }
  b.box(0,0,y+h-.09,w+.72,.65,.53,0x414448);
  for(let s of [-1,1]){
   b.box(s*(w/2+.07),0,y+h,.39,.69,.68,cap);
   b.cyl(s*(w/2+.07),0,y+h+.64,.44,.58,cap,6,.01)
  }
 })
}
function baseHall(g,x,z,w,d,levels,angle=0){
 let h=levels*4.14+.24;
 g.group(x,z,angle,b=>{
  b.box(0,0,.01,w+.7,d+.86,.66,0x818380);
  b.box(0,0,.58,w,d,h-.54,brick,'solid',.59);
  b.boxCollider(0,0,w+.51,d+.51,h+2);
  b.mark(0,0,w,d,0,'history');
  for(let a of [0,PI]){
   b.group(0,0,a,q=>{
    let f=-d/2;
    q.wall(0,f-.02,.62,w,h-.61,0x7a8281,'brick',0,w/3.3,h/3.1);
    let n=Math.floor((w-.94)/3.7),s=(w-1.14)/n;
    for(let j=0;j<n;j++){
     let X=s*(j+.5-n/2);
     for(let t=0;t<levels;t++){
      let Y=t*4.11;
      q.box(X,f-.06,Y+1.12,2.2,.16,2.35,red);
      q.box(X,f-.16,Y+1.28,1.9,.079,2.01,0x344247);
      for(let k=-2;k<=2;k++)q.box(X+k*.36,f-.202,Y+1.29,.05,.076,2.03,0x95593c);
      for(let k=0;k<=2;k++)q.box(X,f-.213,Y+1.49+k*.61,1.98,.07,.05,0x92593d);
      q.box(X,f-.18,Y+1.05,2.32,.33,.12,0x9c9486);
     }
     if(levels===2){
      arch(q,X,f-1.78,3.08,s,.95,.73,.36,brick);
      q.box(X-s/2,f-1.78,.05,.64,.64,3.53,brick)
     }
    }
    if(levels===2){
     q.box(0,f-1.1,4.03,w+1.61,2.51,.33,white);
     railing(q,[[-w/2-.64,f-2.08],[w/2+.64,f-2.08]],0,4.31,false,true,false)
    }
    for(let j=0;j<=n;j++){
     let X=s*(j-n/2);
     q.cyl(X,f-1.74,levels===2?4.28:.1,.16,h-(levels===2?4:.18),red,9);
     q.box(X,f-1.74,h-.77,.65,.74,.28,red);q.box(X,f-1.74,h-.49,1.22,.88,.31,0x653427)
    }
    q.box(0,f-1.76,h-.27,w+.8,.59,.43,red);
   })
  }
  for(let s of [-1,1]){
   b.group(s*.5*w,0,-s*PI/2,q=>{
    q.profile([[-d/2-1.82,h-.02],[0,h+3.53],[d/2+1.82,h-.02]],0,.29,ivory);
    for(let k=-2;k<=2;k++)q.box(k*2.35,-.21,h,.14,.22,Math.max(.23,3.35-1.19*Math.abs(k)),red);
    q.box(0,-.19,h+.82,d-.51,.24,.13,red);
    for(let e of [-1,1])q.beam([0,h+3.36,-.22],[e*(d*.5+1.77),h-.08,-.22],.18,red,4)
   })
  }
  traditionalRoof(b,0,0,h+.28,w+4.17,d+6.32,3.71)
 })
}
function archway(g){
 let k=0x92958f,trim=0xb8b6ab;
 g.group(98,207.5,0,b=>{
  b.box(0,0,.07,22,3.96,.51,0x98978f);
  for(let i=0;i<4;i++)b.box(0,-4.09+i*.61,.065,22.57,.62,.13*(i+1),0xb5b3ad);
  b.ctx.surface(98,204.3,22.6,2.7,0,.12,.58);
  b.ctx.surface(98,207.8,22,4.3,0,.58);
  b.ctx.surface(98,210.5,6,1.36,0,.58,.09);
  for(let s of [-1,1]){
   b.box(6.17*s,0,.59,7.81,1.43,6.47,k);
   b.boxCollider(6.17*s,0,7.81,1.43,7.09);
   b.box(6.13*s,0,.56,8,2.09,.71,cap);
   b.wall(6.16*s,-.727,1.26,7.81,5.76,0xabaea9,'brick',0,2.1,1.6);
   for(let X of [2.52,4.21,9.55]){
    b.box(X*s,-.67,.66,.67,.83,6.88,k);
    b.box(X*s,-.67,1.22,.76,.92,.24,trim);
    for(let j=0;j<13;j++)b.box(X*s,-.68,1.48+j*.42,.72,.88,.069,cap);
    b.box(X*s,-.72,6.93,.87,1,.19,trim);
    b.box(X*s,-.69,7.23,.89,.95,.38,k);
    b.cyl(X*s,-.69,7.61,.61,.82,cap,4,0)
   }
   b.box(6.98*s,-.721,2.06,3.13,.45,2.81,cap);
   for(let j=-3;j<=3;j++)b.box(6.98*s+.36*j,-.99,2.08,.089,.21,2.86,trim);
   for(let j=0;j<6;j++)b.box(6.98*s,-.99,2.28+.47*j,3.09,.2,.092,trim);
   b.ell(6.96*s,-.7,6.07,1.09,.18,.96,0x7a7d78,18,10);
   b.sign(s>0?'勤':'朴',6.96*s,-.91,5.3,1.32,1.53,0,'#dedad0');
   b.box(3.38*s,-1,1.64,.68,.22,3.77,0xe8d7bd);
   let words=s>0?'四川省立':'工业学校';
   for(let j=0;j<4;j++)b.sign(words[j],3.38*s,-1.16,4.52-j*.76,.51,.64,0,'#86442d');
   b.box(s*2.2,-.76,.63,.31,.64,3.99,red);
   b.box(7.02*s,-.12,6.98,5.33,1.86,.25,0x777973);
   b.beam([4.34*s,7.28,-.84],[9.83*s,7.2,-.84],.12,0xbab5ad,5);
  }
  arch(b,0,0,4.36,5.25,3.58,1.02,1.52,k);
  arch(b,0,-.85,4.43,4.69,1.18,.78,.5,cap);
  b.boxCollider(0,0,5,1.48,9.22,0,4.3,'gallery');
  b.box(0,-.89,5.98,4.12,.18,1.32,cap);
  b.sign('第一甲种工业学校',0,-1.07,6.09,4.05,.97,0,'#eca561','#823a22');
  let pts=[[-4.6,7.67],[-4.1,8.16],[-3.31,8.17],[-2.68,8.94],[-2.37,9.72],[-1.8,10.09],[-1.01,10.11],[-.62,10.5],[0,11.3],[.62,10.5],[1.01,10.11],[1.8,10.09],[2.37,9.72],[2.68,8.94],[3.31,8.17],[4.1,8.16],[4.6,7.67]];
  b.profile(pts,0,1.57,0x858981);
  for(let j=1;j<pts.length;j++){
   let p=pts[j-1],q=pts[j];b.beam([p[0],p[1],-.83],[q[0],q[1],-.83],.135,trim,5)
  }
  b.box(0,-.04,7.55,8.52,1.87,.35,trim);
  for(let j=0;j<3;j++)for(let i=-4+j;i<=4-j;i++){
   let x=i*.57,y=8.32+j*.48;
   b.beam([x-.25,y,-.867],[x,y+.22,-.867],.062,trim,4);
   b.beam([x,y+.22,-.867],[x+.25,y,-.867],.062,trim,4)
  }
  for(let x of [-6.49,6.49]){
   b.cyl(x,-3.85,.19,.64,.82,0x54575a,12,.84);
   b.cyl(x,-3.85,1,.87,.17,cap,12);
   b.cyl(x,-3.85,1.16,.094,1.43,0x6c4c38,7);
   for(let j=0;j<3;j++)b.ell(x+(j%2)*.24,-3.85,1.53+j*.5,.94-j*.23,.72-j*.13,.48,0x47633b,9,5,'solid',.31,j);
   b.boxCollider(x,-3.85,1.55,1.55,2.68)
  }
 })
}
export function memorial(ctx){
 ctx.set('陈毅纪念园 · 旧校门',g=>{
  archway(g);
  for(let s of [-1,1]){
   g.box(98+17*s,207.6,.14,14.12,1.22,3.81,brick);
   g.boxCollider(98+17*s,207.6,14.12,1.25,4.1);
   traditionalRoof(g,98+17*s,207.6,4.04,14.3,2.82,.91)
  }
  g.sign('陈毅纪念园',84.65,206.87,1.57,5.22,1.13,0,'#f9dc99','#733925')
 });
 ctx.set('陈毅纪念园 · 临水廊院',g=>{
  baseHall(g,139.1,218.53,25.16,12.11,2);
  baseHall(g,77.18,223.1,25.8,10.76,1,PI/2);
  baseHall(g,96.23,227.4,24.6,10.55,1);
  g.slab(105,223.7,.057,40.51,24.25,0xc1bcb1,'tile',3.2);
  g.slab(139,228.2,.13,30.6,6.8,0xc0bcae,'tile',4);
  for(let u of [89,114.5]){
   g.disk(u,218,.071,4.61,4.61,0x809554,20,'turf');
   g.ring(u,218,.17,4.51,4.51,.21,ivory,24);
  }
  for(let i=0;i<=6;i++){
   for(let z of [211.8,215.4])g.cyl(108.67+i*2.9,z,.04,.148,3.53,red,8)
  }
  traditionalRoof(g,117.51,213.61,3.54,21.1,6.11,1.76);
  railing(g,[[125.79,228.72],[137.8,228.72]],0,.22,false,true);
  g.sign('陈毅纪念园',139,225.01,4.7,6.3,1.33,PI,'#ffdd7d','#70351d')
 })
}

