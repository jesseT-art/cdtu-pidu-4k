"""Export the architectural model as a 1:1000 Apple Quick Look exhibit."""
from pathlib import Path
import numpy as np
import sys,json,os,struct,subprocess
from pxr import Usd,UsdGeom,UsdShade,UsdUtils,Sdf,Vt,Gf
root=Path(__file__).resolve().parent.parent
models=root/'build/models'
wd=root/'build/usd'
wd.mkdir(parents=True,exist_ok=True)
os.chdir(wd)
data=(models/'architecture.glb').read_bytes()
size,=struct.unpack_from('<I',data,12)
g=json.loads(data[20:size+20]);raw=memoryview(data)[28+size:]
def chunk(k):
 d=g['bufferViews'][k];start=d.get('byteOffset',0)
 return raw[start:start+d['byteLength']]
def load(k):
 a=g['accessors'][k]
 return np.frombuffer(chunk(a['bufferView']),{5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]).reshape(a['count'],-1)
maps=[]
for i,im in enumerate(g['images']):
 name='T%03d.'%i+('jpg' if im['mimeType']=='image/jpeg' else 'png')
 Path(name).write_bytes(chunk(im['bufferView']));maps.append(name)
stage=Usd.Stage.CreateNew(str(wd/'Campus.usdc'))
UsdGeom.SetStageUpAxis(stage,UsdGeom.Tokens.y)
UsdGeom.SetStageMetersPerUnit(stage,1)
group=UsdGeom.Xform.Define(stage,'/Campus')
stage.SetDefaultPrim(group.GetPrim())
group.GetPrim().SetDisplayName('成都工业学院郫都校区 · 1∶1000')
group.GetPrim().SetDocumentation('Tabletop model at 1:1000. Map © OpenStreetMap contributors (ODbL 1.0). OpenFreeMap, OpenMapTiles. Surface textures from Poly Haven (CC0). Exterior reconstruction with approximate details. Dorm 7/8 numbers are estimated.')
scope=UsdGeom.Scope.Define(stage,'/Campus/Materials')
D=Sdf.ValueTypeNames
palette='Palette.png'
cache={}
def finish_material(index,scale,mode='texture'):
 k=index,tuple(scale),mode
 if k in cache:return cache[k]
 ref=g['materials'][index]
 pbr=ref['pbrMetallicRoughness']
 key='/Campus/Materials/M%03d'%len(cache)
 m=UsdShade.Material.Define(stage,key)
 m.GetPrim().SetDisplayName(ref['name'])
 s=UsdShade.Shader.Define(stage,key+'/Preview')
 s.CreateIdAttr('UsdPreviewSurface')
 s.CreateInput('metallic',D.Float).Set(pbr['metallicFactor'])
 s.CreateInput('roughness',D.Float).Set(pbr['roughnessFactor'])
 m.CreateSurfaceOutput().ConnectToSource(s.CreateOutput('surface',D.Token))
 if mode=='texture':
  tex=g['textures'][pbr['baseColorTexture']['index']];fn=maps[tex['source']]
  wrap='repeat' if g['samplers'][tex['sampler']]['wrapS']==10497 else 'clamp'
 else:fn=palette;wrap='clamp'
 prim=UsdShade.Shader.Define(stage,key+'/UV')
 prim.CreateIdAttr('UsdPrimvarReader_float2')
 prim.CreateInput('varname',D.String).Set('st')
 uv=prim.CreateOutput('result',D.Float2)
 t=UsdShade.Shader.Define(stage,key+'/Image')
 t.CreateIdAttr('UsdUVTexture')
 t.CreateInput('file',D.Asset).Set(Sdf.AssetPath('./'+fn))
 t.CreateInput('sourceColorSpace',D.Token).Set('sRGB')
 for c in ['S','T']:t.CreateInput('wrap'+c,D.Token).Set(wrap)
 t.CreateInput('st',D.Float2).ConnectToSource(uv)
 t.CreateInput('scale',D.Float4).Set(Gf.Vec4f(*[float(x) for x in scale],1.))
 s.CreateInput('diffuseColor',D.Color3f).ConnectToSource(t.CreateOutput('rgb',D.Float3))
 if ref.get('alphaMode')=='MASK':
  s.CreateInput('opacityThreshold',D.Float).Set(float(ref.get('alphaCutoff',.35)))
  s.CreateInput('opacity',D.Float).ConnectToSource(t.CreateOutput('a',D.Float))
 cache[k]=m
 return m
def prims():
 for obj in g['meshes']:
  for p in obj['primitives']:yield p
def colors(p):
 a=p['attributes']
 if 'COLOR_0' not in a:return np.ones((1,3),np.uint8)*255
 return load(a['COLOR_0'])[:,:3]
def flatcodes(p):
 c=colors(p);i=load(p['indices']).reshape(-1,3)
 f=c[i].astype('f').mean(axis=1).round().astype(np.int32)
 return (f[:,0]*65536+f[:,1]*256+f[:,2])
def textured(p):
 return 'baseColorTexture' in g['materials'][p['material']]['pbrMetallicRoughness']
codes=np.unique(np.concatenate([flatcodes(p) for p in prims() if not textured(p)]))
palsize=1
while palsize*palsize<len(codes):palsize*=2
print('palette',len(codes),palsize)
# A repeatable, padded palette is used so viewers without vertex colours also reproduce plaster, stone and window frames.
js="""const sharp=require('sharp'),list=JSON.parse(require('fs').readFileSync(0,'utf8')),w=+process.argv[1],d=Buffer.alloc(w*w*3);for(let i=0;i<list.length;i++){let k=list[i];for(let j=0;j<3;j++){let u=(k>>(16-j*8)&255)/255;d[3*i+j]=Math.round(255*(u<.0031308?u*12.92:1.055*Math.pow(u,1/2.4)-.055))}}sharp(d,{raw:{width:w,height:w,channels:3}}).resize(2048,2048,{kernel:'nearest'}).png().toFile('Palette.png');"""
subprocess.run(['node','-e',js,str(palsize)],input=json.dumps(codes.tolist()).encode(),check=True)
counts=[0,0,0]
def build(i,pth):
 n=g['nodes'][i]
 assert 'matrix' not in n
 path=pth+'/G%03d'%i
 x=UsdGeom.Xform.Define(stage,path)
 x.GetPrim().SetDisplayName(n.get('name',''))
 counts[0]+=1
 for c in n.get('children',[]):build(c,path)
 if 'mesh' not in n:return
 for j,p in enumerate(g['meshes'][n['mesh']]['primitives']):
  m=UsdGeom.Mesh.Define(stage,path+'/Part%03d'%j)
  a=p['attributes'];mi=p['material'];ref=g['materials'][mi]
  m.GetPrim().SetDisplayName(ref['name'])
  pos=load(a['POSITION']).copy()
  pos[:,0]=-(pos[:,0]+71.1);pos[:,1]+=3.04;pos[:,2]=-(pos[:,2]-328.5);pos*=.001
  norm=load(a['NORMAL']).copy();norm[:,0]*=-1;norm[:,2]*=-1
  idx=load(p['indices']).astype(np.int32).reshape(-1)
  m.CreatePointsAttr(Vt.Vec3fArray.FromNumpy(pos))
  m.CreateNormalsAttr(Vt.Vec3fArray.FromNumpy(norm));m.SetNormalsInterpolation('vertex')
  m.CreateFaceVertexCountsAttr(Vt.IntArray.FromNumpy(np.full(len(idx)//3,3,np.int32)))
  m.CreateFaceVertexIndicesAttr(Vt.IntArray.FromNumpy(idx))
  m.CreateSubdivisionSchemeAttr().Set('none')
  m.CreateDoubleSidedAttr().Set(ref.get('doubleSided',False))
  m.CreateExtentAttr().Set([Gf.Vec3f(*pos.min(0).tolist()),Gf.Vec3f(*pos.max(0).tolist())])
  api=UsdGeom.PrimvarsAPI(m)
  if textured(p):
   coords=load(a['TEXCOORD_0']).copy();coords[:,1]=1-coords[:,1]
   sc=np.median(colors(p),axis=0)/255
   tex=finish_material(mi,sc)
   ip='vertex'
  else:
   k=np.searchsorted(codes,flatcodes(p))
   coords=np.stack([((k%palsize)+.5)/palsize,1-((k//palsize)+.5)/palsize],axis=1).astype(np.float32)
   coords=np.repeat(coords,3,axis=0)
   ip='faceVarying'
   tex=finish_material(mi,[1.,1.,1.],'palette')
  api.CreatePrimvar('st',D.TexCoord2fArray,ip).Set(Vt.Vec2fArray.FromNumpy(np.ascontiguousarray(coords)))
  UsdShade.MaterialBindingAPI.Apply(m.GetPrim()).Bind(tex)
  counts[1]+=1;counts[2]+=len(idx)//3
for c in g['scenes'][0]['nodes']:build(c,'/Campus')
stage.GetRootLayer().Save()
z=models/'tabletop.usdz'
assert UsdUtils.CreateNewUsdzPackage(Sdf.AssetPath('Campus.usdc'),str(z))
loaded=Usd.Stage.Open(str(z));assert loaded.GetDefaultPrim()
n=sum(p.IsA(UsdGeom.Mesh) for p in loaded.Traverse())
assert n==counts[1]
print({'groups':counts[0],'meshes':n,'triangles':counts[2],'materials':len(cache),'bytes':z.stat().st_size})
