// Sizes refer to physical drawing-buffer pixels. Never multiply CSS pixels by
// devicePixelRatio again after selecting a target. Keep the camera's aspect.
export const profiles=[
 {name:'1080p',long:1920,short:1080},
 {name:'1440p',long:2560,short:1440},
 {name:'4K',long:3840,short:2160}
];
export function targetPixels(w,h,quality,limits={}){
 const {long,short}=profiles[quality]||profiles[2];
 const min=Math.min(w,h),max=Math.max(w,h);
 const wanted=Math.max(long/max,short/min);
 // Guard against extreme split screens and GPUs with small renderbuffers.
 const scale=Math.min(wanted,(limits.width||8192)/w,(limits.height||8192)/h,Math.sqrt(15400000/(w*h)));
 const width=Math.max(1,Math.ceil(w*scale-1e-7)),height=Math.max(1,Math.ceil(h*scale-1e-7));
 return {width,height,scale,limited:Math.min(width,height)<short||Math.max(width,height)<long}
}
export function viewportLimits(gl){
 const xy=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
 const cap=Math.min(8192,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE));
 return {width:Math.min(xy[0],cap),height:Math.min(xy[1],cap)}
}
export function supportsPixels(w,h,index=2){
 const p=profiles[index];
 return Math.min(w,h)>=p.short&&Math.max(w,h)>=p.long
}
