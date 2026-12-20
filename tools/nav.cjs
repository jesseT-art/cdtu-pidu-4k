const {open}=require('./browser.cjs'),path=require('path');
(async()=>{
 const {b,p}=await open('webkit');
 try{
  await p.goto('file://'+path.resolve('build/nav.html'));
  require('fs').writeFileSync('build/current.json',JSON.stringify(await p.evaluate(()=>window.data())));
  const data=await p.evaluate(()=>window.grid());
  console.log('Initial checks',data[0],data[1].filter(v=>!v[2]||v.at(-1)),data[2]);let count=0,errors=[];
  for(let k of data[1]){const [id,ms,n,es]=await p.evaluate(k=>window.each(k),k[0]);count+=n;errors.push(...es)}
  require('fs').writeFileSync('build/navigation.json',JSON.stringify({count,errors,bridgeErrors:data[2],spawnErrors:data[1].filter(v=>!v[2]||v.at(-1))})); console.log('Paths checked',count,'Errors',errors.length,JSON.stringify(errors.slice(0,15)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
