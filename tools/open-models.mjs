// The repository contains three independently compressed, lossless models.
// Each is a single, deflated member. Never use a ZIP name as an output path.
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const targets=['architecture.glb','landscape.glb','tabletop.usdz'];
const dir='build/prebuilt',check=process.argv.includes('--check');
const hashes=new Map(readFileSync('models/SHA256SUMS.txt','utf8').trim().split(/\r?\n/).map(line=>line.split('  ').reverse()));
const digest=a=>createHash('sha256').update(a).digest('hex');
if(!check)mkdirSync(dir,{recursive:true});
for(const name of targets){
 const z=readFileSync('models/'+name+'.zip'),nameLen=z.readUInt16LE(26),skip=z.readUInt16LE(28);
 assert.equal(z.readUInt32LE(0),0x04034b50);
 assert.equal(z.readUInt16LE(8),8);
 assert.equal(z.subarray(30,30+nameLen).toString(),name);
 const start=30+nameLen+skip,end=start+z.readUInt32LE(18);
 assert.equal(z.readUInt32LE(end),0x02014b50);
 const data=inflateRawSync(z.subarray(start,end),{maxOutputLength:100_000_000});
 assert.equal(data.length,z.readUInt32LE(22));
 assert.equal(digest(data),hashes.get(name),name);
 const output=join(dir,name);
 if(!check){
  if(existsSync(output))assert.equal(digest(readFileSync(output)),hashes.get(name),'Existing file differs: '+output);
  else writeFileSync(output,data,{flag:'wx'});
 }
 console.log(check?name:output,data.length,'bytes, SHA-256 verified');
}
