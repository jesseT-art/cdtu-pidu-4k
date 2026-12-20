import {TAU,PI} from './campus.js';
import {tint} from './mesh.js';
// Four longitudinal sections at the waist and a separate canopy follow the body taper.
// Both car types share the same wheelbase and collision envelope.
export function vehicle(g,wagon=false){
 const paint=0xffffff,black=0x28313a,steel=0x96a2ab,trim=0xc3cbd1,glass=0x476477;
 const rings=[
  [-2.226,.728,.71],[-2.108,.864,.834],[-1.861,.91,.904],[-1.442,.934,.93],
  [-.34,.916,.919],[.46,.899,.91],[1.23,.935,.914],[1.77,.907,.855],[2.092,.852,.759],[2.222,.686,.646]
 ];
 const form=rings.map(([z,w,h])=>[[w*.92,.242,z],[w,.368,z],[w,.61,z],[w*.979,h-.048,z],[w*.86,h,z],[w*.54,h+.024,z],[-w*.54,h+.024,z],[-w*.86,h,z],[-w*.979,h-.048,z],[-w,.61,z],[-w,.368,z],[-w*.92,.242,z]]);
 form.forEach((r,i)=>{
  if(!i)return;
  const p=form[i-1];
  for(let j=0;j<r.length;j++){
   let k=(j+1)%r.length;
   g.quad(p[j],p[k],r[k],r[j],j===11?black:tint(paint,j===0||j===10?.48:j===2||j===8?.894:1),'bodywork')
  }
 });
 for(let s of [-1,1]){
   const end=s===1?form[form.length-1]:form[0];
   for(let j=0;j<end.length;j++)g.tri([0,.46,end[0][2]],end[j],end[(j+1)%end.length],0xd3d7db,'bodywork');
   g.box(0,s*2.228,.343,.958,.017,.212,s>0?black:0xd4d5d6,'bodywork');
   g.box(0,s*2.244,.387,.454,.021,.153,0x3679a1,'bodywork');
   g.box(0,s*2.256,.439,.32,.009,.026,0xb6bdbd,'bodywork');
   if(s===-1)g.box(0,-2.23,.62,1.227,.022,.101,0xb12a1b,'bodywork');
   for(let t of [-1,1]){
    const a=.434*t,b=.767*t;
    g.quad([a,.528,s*2.246],[b,.58,s*2.193],[b,.74,s*2.178],[a,.603,s*2.244],s>0?0xe6edf3:0xc93022,'bodywork');
    g.quad([b,.58,s*2.193],[.87*t,.63,s*2.04],[.85*t,.751,s*2.032],[b,.74,s*2.178],s>0?0xdfe7ed:0xb91f16,'bodywork')
   }
 }
 const top=wagon?1.654:1.481,back=wagon?-1.521:-.984,base=wagon?-1.906:-1.656;
 const cab=[[base,.826,.903],[back-.17,.74,top-.082],[back,.705,top],[.155,.701,top+.018],[.33,.736,top-.049],[1.08,.827,.908]];
 for(let j=1;j<cab.length;j++){
  const [a,w0,h0]=cab[j-1],[b,w1,h1]=cab[j],pane=j===1||j===cab.length-1;
  for(let t of [-1,1]){
   let left=[t*w0,h0,a],right=[t*w1,h1,b];
   g.quad(left,[0,h0+.047,a],[0,h1+.047,b],right,pane?glass:paint,pane?'carGlass':'bodywork');
   g.quad(left,right,[t*.859,.875,b],[t*.859,.875,a],glass,'carGlass');
   g.beam(left,right,.0355,paint,5,.0355,'bodywork');
   g.beam([t*.859,.894,a],[t*.859,.894,b],.029,steel,4,.029,'bodywork')
  }
 }
 for(let s of [-1,1]){
  const A=(z,h,w)=>[s*w,h,z];
  g.quad(A(-.396,.866,.887),A(-.269,.866,.887),A(-.34,top,.735),A(-.462,top,.735),black,'bodywork');
  g.beam(A(1.071,.927,.842),A(.27,top-.039,.744),.034,paint,5,.036,'bodywork');
  g.beam(A(base,.923,.866),A(back-.15,top-.064,.751),wagon?.066:.105,paint,5,.046,'bodywork');
  g.box(s*.91,.667,.95,.195,.09,.059,black,'bodywork');
  g.ell(s*.98,.686,1.031,.116,.09,.077,paint,8,5,'bodywork');
  g.box(s*.931,.044,.233,.043,2.286,.084,black,'bodywork');
  for(let z of [-1.042,-.287]){
   g.box(s*.942,z,.794,.028,.179,.043,trim,'bodywork');
   g.quad(A(z-.171,.284,.946),A(z-.183,.284,.946),A(z-.216,.873,.941),A(z-.205,.873,.941),0x626870,'bodywork')
  }
  for(let z of [-1.407,1.397]){
   let point=(a,r,t)=>[t*s,.352+Math.sin(a)*r,z+Math.cos(a)*r];
   let center=point(0,0,.992);
   for(let j=0;j<20;j++){
    let a=TAU*j/20,b=TAU*(j+1)/20;
    g.quad(point(a,.35,.797),point(a,.35,.982),point(b,.35,.982),point(b,.35,.797),0x11171b,'bodywork');
    g.quad(point(a,.35,.982),point(a,.235,.99),point(b,.235,.99),point(b,.35,.982),0x24282c,'bodywork');
    g.quad(point(a,.235,.99),point(a,.203,.997),point(b,.203,.997),point(b,.235,.99),trim,'bodywork');
    g.tri(point(a,.203,.997),point(b,.203,.997),center,j%4?black:0xd1d2d6,'bodywork');
    g.tri(point(a,.082,.998),point(b,.082,.998),point(0,0,1.013),steel,'bodywork')
   }
  }
  if(wagon)g.beam(A(.087,top+.065,.565),A(-1.37,top+.048,.566),.026,steel,5,.026,'bodywork')
 }
 g.slab(0,0,.011,1.86,4.22,0x19202b,'bodywork');
}
