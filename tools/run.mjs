import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'));
const [job,...args]=process.argv.slice(2);
const which={model:'model',importer:'importer',nav:'nav',album:'preview',baker:'baker',film:'preview',probes:'probes-view'};
if(!Object.hasOwn(which,job))throw new Error('Jobs: '+Object.keys(which).join(', '));
const source=which[job],file=job==='baker'?'bake':job==='probes'?'probes':source;
function run(bin,params,opt={}){
 const result=spawnSync(bin,params,{stdio:'inherit',...opt});
 if(result.status!==0)throw result.error||Error(bin+' failed, status '+result.status)
}
const exe=process.platform==='win32'?'esbuild.cmd':'esbuild';
mkdirSync('build',{recursive:true});
run(resolve('node_modules','.bin',exe),['tools/'+source+'.js','--bundle','--loader:.jpg=dataurl','--loader:.webp=dataurl','--loader:.png=dataurl','--outfile=build/'+file+'.js'],{shell:process.platform==='win32'});
writeFileSync('build/'+file+'.html','<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}</style><body><script src="'+file+'.js"></script>');
run(process.execPath,['tools/'+job+'.cjs',...args])
