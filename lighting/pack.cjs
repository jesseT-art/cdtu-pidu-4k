const fs=require("fs"),sharp=require("sharp");
const config=JSON.parse(fs.readFileSync("lighting/raw.json"));
const test=JSON.parse(fs.readFileSync("lighting/check.json"));
if(config.W!==test.W||config.H!==test.H||config.sum!==test.sum||config.density!==test.density)throw Error('lightmap mismatch');
let {W:width,H:height}=config,buffer=fs.readFileSync('lighting/visibility.bin'),file="src/textures/bounce.png";
if(buffer.length!==width*height)throw Error('wrong buffer length');
const raw={width,height,channels:1};
(async()=>{
 const b=await sharp(buffer.map(v=>255-Math.round((255-v)/3)*3),{raw}).toColourspace('b-w').png({compressionLevel:9,adaptiveFiltering:true}).toBuffer();
 fs.writeFileSync(file,b);console.log("visibility texture bytes",b.length);
 const path="src/radiance.js",src=fs.readFileSync(path,'utf8').replace(/uv.sum!==[0-9]+/,'uv.sum!=='+config.sum).replace(/density=[0-9.]+/,'density='+config.density);
 fs.writeFileSync(path,src);
})()
