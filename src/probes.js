// World-space rectangular glass. Every panel is assigned one capture position.
// Distances in the table describe the approximate depth of the opposite scene.
import * as T from 'three';
import sites from './reflection-sites.json';
export const count=sites.length;
export function installProbes(g){
 const a=g.attributes.position,n=g.attributes.normal,idx=g.index?.array;
 if(!n||!idx||g.hasAttribute('capture'))return;
 const capture=new Float32Array(a.count*4),radius=new Uint8Array(a.count);
 for(let k=0;k<idx.length;){
  const i=idx[k],four=k+5<idx.length&&idx[k+3]===i&&idx[k+4]===i+2&&idx[k+5]===i+3;
  const x=(a.getX(i)+a.getX(i+2))*.5,z=(a.getZ(i)+a.getZ(i+2))*.5;
  const dx=n.getX(i),dz=n.getZ(i);
  let take=0,best=1e20;
  for(let j=0;j<count;j++){
   const [,u,v,w]=sites[j],l=u-x,r=w-z;
   // Penalise captures behind the face. This separates the two sides of the
   // library, where the lawn and the lake would otherwise share one image.
   const facing=l*dx+r*dz;
   let d=l*l+r*r+Math.max(0,-facing-.75)*84;
   if(d<best){take=j;best=d}
  }
  const [,X,Y,Z,R]=sites[take];
  for(let j=i;j<i+(four?4:3);j++){
   capture[j*4]=X;capture[j*4+1]=Y;capture[j*4+2]=Z;capture[j*4+3]=(take+.5)/count;radius[j]=R
  }
  k+=four?6:3
 }
 g.setAttribute('capture',new T.BufferAttribute(capture,4));
 g.setAttribute('radiusPx',new T.BufferAttribute(radius,1,false))
}
