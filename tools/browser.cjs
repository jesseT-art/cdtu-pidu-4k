const pw=require('playwright');
async function open(engine='webkit',options={}) {
 const b=await pw[engine].launch({headless:true});
 const context=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,...options});
 const p=await context.newPage();p.setDefaultTimeout(90000);
 p.on('pageerror',e=>console.error(e.stack||e.message));
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1300))});
 return {b,p,context}
}
module.exports={open,pw}
