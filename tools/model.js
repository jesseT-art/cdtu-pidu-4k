import * as T from 'three';
import {Campus} from '../src/world.js';
import {arrange} from '../src/arrange.js';
import {prepare} from '../src/resources.js';
import {inside,outline,places,north} from '../src/campus.js';
import {Builder} from '../src/mesh.js';
import geo from '../src/geometry.json';
const title='成都工业学院 · 郫都校区';
const push=(a,e)=>a.push(e)-1;
const round=x=>Math.round(x*1e6)/1e6;
const bytes=uri=>Uint8Array.from(atob(uri.slice(uri.indexOf(',')+1)),c=>c.charCodeAt(0));
const mNames={quarters:'宿舍外廊门窗',scroll:'门楣卷草纹',limestone:'浅色石材',faience:'细面砖',granite:'抛光花岗石',aluminium:'铝板',zinc:'立边咬合金属屋面',russet:'锈色石材嵌板',glass:'幕墙',ashlar:'砂岩立面',solid:'建筑与构件',wood:'木纹',paint:'标线',pine:'松枝',stone:'石材',balcony:'宿舍阳台',windows:'开窗立面',roof:'屋面',windowPane:'窗玻璃',grass:'草坪',brick:'外墙砖',water:'九洲湖水面',florets:'花簇',tile:'铺装',paths:'步道',road:'沥青路面',paver:'石板广场',turf:'草地',bark:'树皮',leaf:'树冠',petal:'荷花与浮叶',bodywork:'车身',carGlass:'汽车玻璃',hedge:'枝叶',ac:'室外机',fabric:'阳台细节',reading:'书墙',relief:'浮雕',ensign:'国旗',field:'运动场',edge:'路沿'};
async function assemble(ctx,fine){
 const name=title+(fine?' · 全景':' · 建筑');
 const scene={name,nodes:[0]},nodes=[{name,children:[]}],materials=[],meshes=[],accessors=[],images=[],textures=[],samplers=[],bufferViews=[],chunks=[],colors=new Map(),maps=new Map(),geoms=new Map();
 const stats={name,groups:0,trees:0,furnishings:0,triangles:0,uniqueTriangles:0,positions:0};
 let size=0;
 function group(name,parent=0){
  let slot=push(nodes,{name,children:[]});nodes[parent].children.push(slot);stats.groups++;return slot;
 }
 function addMesh(name,primitives){
  if(!primitives.length)throw new Error('Empty mesh '+name);
  return push(meshes,{name,primitives});
 }
 function node(name,mesh,parent,matrix){
  let n={name,mesh};if(matrix)n.matrix=Array.from(matrix,round);
  nodes[parent].children.push(push(nodes,n));
  for(let prim of meshes[mesh].primitives)stats.triangles+=accessors[prim.indices].count/3
 }
 function view(array,target){
  if(!array.byteLength)throw new Error('Missing buffer');
  let i=push(bufferViews,{buffer:0,byteOffset:size,byteLength:array.byteLength,target});
  size+=array.byteLength;chunks.push(array);
  if(size%4){let pad=4-size%4;chunks.push(new Uint8Array(pad));size+=pad}
  return i
 }
 function accessor(array,dim,elem=false,withBounds=false){
  let a={bufferView:view(array,elem?34963:34962),componentType:array instanceof Float32Array?5126:array instanceof Uint32Array?5125:array instanceof Uint16Array?5123:5121,count:array.length/dim,type:dim===1?'SCALAR':'VEC'+dim};
  if(array instanceof Uint8Array)a.normalized=true;
  if(withBounds){
   a.min=new Array(dim).fill(Infinity);a.max=new Array(dim).fill(-Infinity);
   for(let i=0;i<array.length;i++){
    let c=i%dim;a.min[c]=Math.min(a.min[c],array[i]);a.max[c]=Math.max(a.max[c],array[i])
   }
  }
  return push(accessors,a)
 }
 function map(tex,k,alpha=false){
  if(maps.has(tex))return maps.get(tex);
  const source=k==='AO'?ctx.bake.source:tex.image;
  if(!source||!source.width)throw new Error('Empty image: '+k);
  let uri=source.src;
  if(!uri?.startsWith('data:image/jpeg')&&!uri?.startsWith('data:image/png')){
   const canvas=document.createElement('canvas');
   canvas.width=source.width;canvas.height=source.height;canvas.getContext('2d').drawImage(source,0,0);
   uri=canvas.toDataURL(alpha||k.startsWith('字牌')?'image/png':'image/jpeg',.95);
   canvas.width=canvas.height=1
  }
  const data=bytes(uri);
  const im=push(images,{name:tex.name||k,mimeType:uri.slice(5,uri.indexOf(';')),bufferView:view(data)});
  let wrapS=tex.wrapS===T.RepeatWrapping?10497:33071,wrapT=tex.wrapT===T.RepeatWrapping?10497:33071;
  let minFilter=k==='AO'?9729:9987;
  let sm=samplers.findIndex(s=>s.wrapS===wrapS&&s.wrapT===wrapT&&s.minFilter===minFilter);
  if(sm<0)sm=push(samplers,{magFilter:9729,minFilter,wrapS,wrapT});
  let j=push(textures,{name:tex.name||k,sampler:sm,source:im});maps.set(tex,j);return j
 }
 function mat(k,col,occ=false){
  const key=k+(col?col.join('/'):'')+(occ?'_AO':'');
  if(colors.has(key))return colors.get(key);
  let s=ctx.materials[k];
  if(!s)throw Error('Missing material '+k);
  const base=col||[1,1,1],p={baseColorFactor:base.concat(1),metallicFactor:k==='zinc'?.54:k==='aluminium'?.5:['windowPane','glass','carGlass','bodywork'].includes(k)?.16:0,roughnessFactor:({zinc:.34,aluminium:.43,granite:.31,russet:.37,limestone:.74,faience:.5,water:.18,bodywork:.45,carGlass:.19,windowPane:.23,glass:.26,windows:.54,roof:.68,paint:.7})[k]||.9},m={name:mNames[k]||k,pbrMetallicRoughness:p,doubleSided:s.side===T.DoubleSide};
  if(s.map)p.baseColorTexture={index:map(s.map,k,!!s.alphaTest)};
  if(s.alphaTest){m.alphaMode='MASK';m.alphaCutoff=s.alphaTest}
  if(occ)m.occlusionTexture={index:map(ctx.bake.tex,'AO'),texCoord:s.map?1:0,strength:.84};
  if(s.normalMap)m.normalTexture={index:map(s.normalMap,k+' N'),scale:s.normalScale.x};
  if(k==='glow'||k==='emissive')m.emissiveFactor=[.25,.19,.11];
  let i=push(materials,m);colors.set(key,i);return i
 }
 function primitive(g,k,col,drop=0){
  const lit=g.hasAttribute('uv1');
  const material=mat(k,col,lit);
  if(geoms.has(g))return {...geoms.get(g),material};
  const {position,normal,color,uv}=g.attributes;
  let pos=position.array.slice(drop*3),norm=normal.array.slice(drop*3),n=pos.length/3;
  if(n<=0)throw Error('Too short '+k);
  let a={POSITION:accessor(pos,3,false,true)};
  for(let j=0;j<norm.length;j+=3){
   let mag=Math.hypot(norm[j],norm[j+1],norm[j+2]);
   if(mag<=1e-10){norm[j]=norm[j+2]=0;norm[j+1]=1;continue}
   for(let h=0;h<3;h++)norm[j+h]/=mag
  }
  a.NORMAL=accessor(norm,3);
  let idx=g.index.array.slice(drop?6:0);
  if(drop)idx=idx.map(i=>i-drop);
  if(n<65535&&idx instanceof Uint32Array)idx=new Uint16Array(idx);
  if(color&&ctx.materials[k].vertexColors){
   const c=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<3;j++)c[i*4+j]=Math.round(Math.max(0,Math.min(1,color.array[(i+drop)*3+j]))*255);c[i*4+3]=255}
   a.COLOR_0=accessor(c,4);
  }
  if(uv&&ctx.materials[k].map){
   const t=uv.array.slice(2*drop);
   for(let j=1;j<t.length;j+=2)t[j]=1-t[j];
   a.TEXCOORD_0=accessor(t,2);
   if(ctx.materials[k].normalMap){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.BufferAttribute(pos,3));geom.setAttribute('normal',new T.BufferAttribute(norm,3));geom.setAttribute('uv',new T.BufferAttribute(t,2));geom.setIndex(new T.BufferAttribute(idx,1));geom.computeTangents();
    const u=geom.attributes.tangent.array;
    for(let j=0;j<n;j++){
     let b=j*4,l=Math.hypot(u[b],u[b+1],u[b+2]);if(l<.99||!Number.isFinite(l)){let normal=new T.Vector3().fromArray(norm,j*3),tangent=new T.Vector3(Math.abs(normal.x)<.9?1:0,0,Math.abs(normal.x)<.9?0:1).cross(normal).normalize();tangent.toArray(u,b);u[b+3]=1}
    }
    a.TANGENT=accessor(u,4)
   }
  }
  if(lit)a[ctx.materials[k].map?'TEXCOORD_1':'TEXCOORD_0']=accessor(Float32Array.from(g.attributes.uv1.array.slice(2*drop),v=>v/65535),2);
  let raw={attributes:a,indices:accessor(idx,1,true)};geoms.set(g,raw);stats.uniqueTriangles+=idx.length/3;stats.positions+=n;return {...raw,material}
 }
 const frame=group('01 · 地形与路网'),bridges=group('02 · 湖岸与桥梁'),buildings=group('03 · 校园建筑'),gardens=group('04 · 广场与园林'),sports=group('05 · 体育场地');
 const dormGroups=new Map();
 const staticBlocks=ctx.root.children.filter(g=>g!==ctx.treeGroup&&!g.userData.staticProp&&!g.userData.context&&!g.userData.runtime&&!g.name.startsWith('校外'));
 for(let obj of staticBlocks){
  const name=obj.name,parts=[];
  for(let m of obj.children){
   const k=m.userData.mat;
   if(!m.isMesh||!k||k==='ao'||!m.geometry.index?.count)continue;
   parts.push(primitive(m.geometry,k,null,name.startsWith('地面')&&k==='grass'?4:0));
  }
  if(!parts.length)continue;
  const target=/^(地面|路面)/.test(name)?frame:name.startsWith('九洲湖')?bridges:/田径|篮球|排球|网球|羽毛|泳池|游泳|气膜|运动场|球场/.test(name)?sports:/花坛|花境|围墙|导视|雕塑|广场/.test(name)?gardens:buildings;
  if(/^学生[一二三四五六七八]舍/.test(name)){
    const d=name.slice(0,4);if(!dormGroups.has(d))dormGroups.set(d,group(d+(/[七八]/.test(d)?'（楼号推定）':''),buildings));
    node(name,addMesh(name,parts),dormGroups.get(d))
  }else node(name,addMesh(name,parts),target)
 }
 // Thin, closed presentation base under the model. The roadway outside the campus is excluded.
 const base=new Builder(ctx,'用地底座');
 base.extrusion(outline,-2.74,2.68,0x475150);base.extrusion(outline,-3.04,.3,0x2f3b40);
 for(const q of T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[])){
  const [a,b,c]=q.map(i=>[outline[i][0],-3.04,outline[i][1]]);
  if((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])<0)base.tri(a,c,b,0x2f3b40);else base.tri(a,b,c,0x2f3b40)
 }
 const baseGroup=base.finish(null);
 node('用地底座',addMesh('用地底座',baseGroup.children.map(m=>primitive(m.geometry,m.userData.mat))),frame);
 if(fine){
  const prop=group('06 · 公共设施与景观');
  const sets=new Map();
  for(const o of ctx.propSource){
   let g=o.obj.parent;if(!sets.has(g))sets.set(g,[]);sets.get(g).push(o)
  }
  for(let [g,source] of sets){
   let parent=null,variations=new Map(),o=source[0];
   for(let i=0;i<o.n;i++){
    let m=o.mat.subarray(i*16,i*16+16);
    if(!inside(m[12],m[14],outline))continue;
    if(parent===null)parent=group(g.name,prop);
    const c=Array.from(o.col.subarray(i*3,i*3+3),x=>Math.min(1,Math.max(0,round(x)))),key=c.join('/');
    if(!variations.has(key)){
     const prim=source.map(a=>primitive(a.obj.geometry,a.obj.userData.mat,c));
     variations.set(key,addMesh(g.name,prim))
    }
    node(g.name+' '+(i+1),variations.get(key),parent,m);stats.furnishings++
   }
  }
  const forest=group('07 · 绿化');
  for(let [k,levels] of Object.entries(ctx.treePrototypes)){
   let list=ctx.trees.filter(t=>t.kind===k&&k!=='grove'&&inside(t.x,t.z,outline));if(!list.length)continue;
   const variants={},parent=group(k,forest);
   list.forEach((t,i)=>{
    const light=Math.round((Math.min(1,t.g)*10))/10;
    if(!(light in variants))variants[light]=addMesh(k,Object.entries(levels[1]).map(([name,geom])=>primitive(geom,name,[light,light,light])));
    node(k+' '+(i+1),variants[light],parent,t.mat.elements);stats.trees++
   });
  }
 }
 for(let n of nodes)if(!n.children?.length)delete n.children;
 const lod=fine?'landscape':'architecture';
 const asset={version:'2.0',generator:'Pidu Walk · Campus exporter 1.0',copyright:geo.attribution,extras:{credits:'Poly Haven, CC0. Map data © OpenStreetMap contributors, ODbL 1.0.',units:'m',north:[north[0],0,north[1]],axis:geo.axis,variant:lod,notes:'基于公开资料的校园外观重建。七、八舍楼号按建设时间与影像推定。地形非测绘成果。'}};
 let json={asset,scene:0,scenes:[scene],nodes,meshes,materials,accessors,bufferViews,images,samplers,textures,buffers:[{byteLength:size}]};
 const enc=new TextEncoder(),payload=enc.encode(JSON.stringify(json)),jsonSize=Math.ceil(payload.length/4)*4;
 let j=new Uint8Array(jsonSize).fill(32);j.set(payload);
 const glb=new Blob([new Uint32Array([0x46546c67,2,28+size+jsonSize,jsonSize,0x4e4f534a]),j,new Uint32Array([size,0x004e4942]),...chunks],{type:'model/gltf-binary'});
 let a=document.createElement('a');a.href=URL.createObjectURL(glb);a.download=lod+'.glb';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),16000);
 return {...stats,bytes:glb.size,objects:nodes.length,meshes:meshes.length,images:images.length,materials:materials.length};
}
(async()=>{await prepare();let c=new Campus();c.materials.water=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});arrange(c);
window.model=fine=>{if(!c.bake)throw Error('Missing bake');return assemble(c,fine)};
window.report=()=>c.root.children.map(p=>[p.name,p.children.length,p.children[0]?.count||1]);
})();
