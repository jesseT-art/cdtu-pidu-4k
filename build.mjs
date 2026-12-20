import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,copyFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

process.chdir(dirname(fileURLToPath(import.meta.url)));
const read=p=>readFileSync(p,'utf8');
const dev=process.argv.includes('--test'),offline=process.argv.includes('--offline'),stage=process.argv.includes('--staging');
const external=!dev&&!offline;
const dest=offline?'offline':dev?'build/qa':stage?'build/stage':'dist';
mkdirSync(dest,{recursive:true});
const executable=process.platform==='win32'?'node_modules/.bin/esbuild.cmd':'node_modules/.bin/esbuild';
const loader=external?'file':'dataurl';
const options=['--bundle','--target=es2020','--minify','--legal-comments=inline','--charset=utf8',...['.jpg','.webp','.png'].map(x=>'--loader:'+x+'='+loader),'--loader=js','--sourcefile=entry.js'];
if(external)options.push('--outfile='+resolve(dest,'campus.js'),'--asset-names=maps/[name]-[hash]');
let entry=read('src/entry.js');
if(dev)entry=entry.replace('// TEST_ENTRY','window.__sites=byId;window.__test={game,motion,cam,renderer,ctx,scene,control,nav,env,actor,npc,go,camera,guided,map,audio,getData,ready:true};');
const proc=spawnSync(resolve(executable),options,{cwd:'src',input:entry,encoding:'utf8',maxBuffer:40*1024*1024,shell:process.platform==='win32'});
if(proc.status!==0)throw new Error(proc.stderr||proc.error);
const script=external?read(dest+'/campus.js'):proc.stdout;
if(!dev&&script.includes('window.__test='))throw new Error('unexpected test hooks');
let html=read('src/template.html').replace('/*STYLE*/',()=>read('src/style.css'));
const files=readdirSync('public').filter(file=>/^[a-z\d-]+\.(jpg|png|webmanifest|webp|svg)$/.test(file));
if(!offline)for(let f of files)copyFileSync('public/'+f,dest+'/'+f);
if(dev)html=html.replace(/<link rel="manifest".*?>/g,'');
let boot='';
if(offline){
 const pack={};
 for(let f of files.filter(x=>x.endsWith('.jpg')))pack[f.slice(0,-4)]='data:image/jpeg;base64,'+readFileSync('public/'+f).toString('base64');
 boot='window.CAMPUS_GALLERY='+JSON.stringify(pack)+';';
 html=html.replace('./apple-touch-icon.png','data:image/png;base64,'+readFileSync('public/apple-touch-icon.png').toString('base64')).replace(/<link rel="manifest".*?>/g,'')
}
if(external){
 const version=createHash('sha256').update(script).digest('hex').slice(0,12);
 html=html.replace('<script>/*SCRIPT*/</script>','<script src="./campus.js?v='+version+'" onerror="document.getElementById(\'progress\').textContent=\'网络连接失败，请刷新重试\'"></script>');
}else html=html.replace('/*SCRIPT*/',()=>(boot+script).replace(/<\/script/gi,'<\\/script'));
writeFileSync(dest+'/index.html',html);
console.log(dest,'HTML',Buffer.byteLength(html),'JS',Buffer.byteLength(script),'images',files.length);
