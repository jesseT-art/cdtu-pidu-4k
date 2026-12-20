// Devices without a hardware WebGL driver can spend minutes on the first
// frame. Detect known software rasterizers locally. No renderer name is saved.
export function softwareRasterizer(gl){
 try{
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const name=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
  return !!name&&/(?:swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render)/i.test(name)
 }catch{return false}
}

// Used only after choosing to enter 3D on a software rasterizer. Keep the
// original geometry, architectural textures, baked AO, lighting and routes.
export function softwareScene(renderer,scene,env,ctx){
 renderer.shadowMap.enabled=false;
 env.updateShadows=env.reflect=()=>{};
 const processed=new Set();
 scene.traverse(o=>{
  if(!o.isMesh||!o.material||processed.has(o.material))return;
  const m=o.material;processed.add(m);
  if(m.map)m.map.anisotropy=1;
  if(m.isMeshLambertMaterial&&m.customProgramCacheKey().startsWith('campus-v3-')){
   m.normalMap=null;
   m.onBeforeCompile=()=>{};
   m.customProgramCacheKey=()=>'campus-cpu'
  }
 });
 ctx.noise.anisotropy=1
}
