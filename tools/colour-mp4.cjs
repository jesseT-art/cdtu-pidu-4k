// Match the MP4 nclx tag to the Rec. 709 primaries, transfer and matrix
// written in the H.264 SPS. Some FFmpeg builds leave two fields unknown.
const fs=require('node:fs'),assert=require('node:assert/strict');
function label709(file){
 const fd=fs.openSync(file,'r+');
 try{
  const b=Buffer.alloc(1024*1024);
  fs.readSync(fd,b,0,b.length,0);
  const p=b.indexOf('colrnclx');
  assert(p>4&&b.readUInt32BE(p-4)===19&&b.indexOf('moov')<p&&b.indexOf('avcC')<p&&b.indexOf('mdat')>p,'Expected a faststart MP4 with an nclx tag');
  for(const i of [8,10,12])assert([1,2].includes(b.readUInt16BE(p+i)),'Unexpected colour tag');
  assert.equal(b.readUInt8(p+14)&128,0,'Expected video range levels');
  for(const i of [8,10,12])b.writeUInt16BE(1,p+i);
  assert.equal(fs.writeSync(fd,b,p+8,6,p+8),6);
 }finally{fs.closeSync(fd)}
}
if(require.main===module)for(const file of process.argv.slice(2))label709(file)
module.exports=label709;
