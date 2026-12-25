const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/express');fs.mkdirSync(dir,{recursive:true});
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});
 p.on('console',e=>{if(e.type()==='error'){errs.push(e.text());console.error(e.text())}});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 const ready=async()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:13000});
 await ready();
 const shot=async(name,ms=180)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})};

 await p.keyboard.press('m');await p.locator('#showRail').click();await shot('stops',510);assert.equal(await p.locator('#departures button').count(),20);
 await p.locator('[data-stop=station]').click();await p.evaluate(()=>go(['',-6.637,-5.948,-1.57,-.136],true));await p.keyboard.press('e');await p.waitForSelector('#rail:not([hidden])',{timeout:3000});
 await p.locator('[data-stop=express]').click();await p.evaluate(()=>go(['',0,-11.3,0,0],true));await p.keyboard.press('e');await p.locator('[data-stop=solarium]').click({timeout:3000});
 assert.equal(await p.evaluate(()=>active.id),'dungeon');assert.deepEqual(errs,[]);console.log('20 stops, ticket counter, cabin departures and destination lock passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
