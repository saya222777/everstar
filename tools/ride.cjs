// Flight path and control regression.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 const errors=[],out=path.resolve(__dirname,'../checks/flight');
 fs.mkdirSync(out,{recursive:true});
 p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院.html')).href);
 await p.waitForFunction(()=>document.querySelector('#cover').hidden);
 await p.keyboard.press('f');
 await p.waitForTimeout(900);
 for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]){
  await p.evaluate(i=>{riding.age=i===16?44.55:45*i/16},i);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await p.screenshot({path:path.join(out,'fly-'+String(i).padStart(2,'0')+'.jpg'),quality:90})
 }
 await p.waitForTimeout(750);assert.ok(await p.evaluate(()=>!riding));
 await p.keyboard.press('n');await p.keyboard.press('f');await p.waitForTimeout(1450);
 await p.evaluate(()=>{riding.age=8;riding.finale=true});await p.waitForTimeout(1800);
 await p.screenshot({path:path.join(out,'nightflight.jpg'),quality:92});
 await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!riding&&active.id==='campus'));
 assert.deepEqual(errors,[]);console.log('Flight OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

