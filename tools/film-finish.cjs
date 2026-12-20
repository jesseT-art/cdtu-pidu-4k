const {spawnSync}=require('child_process'),path=require('path'),fs=require('fs'),assert=require('assert').strict;
const bin=process.env.FFMPEG || 'ffmpeg';
const dir=path.resolve('build/film');process.chdir(dir);
let titles=require(dir+'/timeline.json').map(v=>v[1]);titles[0]='郫都校区 · 序';titles[titles.length-1]='校园夜色';
const run=(...args)=>{
 let a=spawnSync(bin,['-loglevel','warning','-hide_banner','-nostdin','-y',...args],{stdio:'inherit'});
 if(a.status!==0)throw Error(a.error?.message||'exit '+a.status)
};
const shots=titles.map((t,i)=>'shot'+String(i).padStart(2,'0')+'.mp4');
assert(shots.length===24&&shots.every(f=>fs.statSync(f).size>4000000));
fs.writeFileSync('concat.txt',shots.map(f=>'file '+f+'\nduration 6.0000').join('\n')+'\n');
fs.writeFileSync('tags.txt',';FFMETADATA1\ntitle=成都工业学院 · 郫都校区 3D 漫游\ncomment=校园外景三维重建。独立制作，非校方官方发布。地图数据 © OpenStreetMap contributors. ODbL 1.0. OpenFreeMap / OpenMapTiles. CC0 textures from Poly Haven.\n'+titles.map((name,i)=>'[CHAPTER]\nTIMEBASE=1/1000\nSTART='+6000*i+'\nEND='+6000*(i+1)+'\ntitle='+name+'\n').join(''));
run('-f','concat','-safe','1','-i','concat.txt','-i','score.wav','-i','tags.txt','-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-c:v','copy','-c:a','aac','-b:a','256k','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-movflags','+faststart+write_colr','campus-4k.mp4');
require('./colour-mp4.cjs')('campus-4k.mp4');
console.log('4k complete',fs.statSync('campus-4k.mp4').size);
run('-i','campus-4k.mp4','-map','0:v:0','-map','0:a:0','-map_metadata','0','-map_chapters','0','-vf','scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','fast','-threads','6','-profile:v','high','-level:v','4.1','-crf','18','-maxrate','16500k','-bufsize','24M','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-movflags','+faststart+write_colr','campus-hd.mp4');
require('./colour-mp4.cjs')('campus-hd.mp4');
console.log('HD complete',fs.statSync('campus-hd.mp4').size);
