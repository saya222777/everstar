// Exercise the standalone game in an otherwise empty directory with Chrome offline.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const isolated=fs.mkdtempSync(path.resolve(__dirname,"../checks","independent-"));
 const href=path.join(isolated,"暮星學院.html");
 fs.copyFileSync(path.resolve(__dirname,"../暮星學院.html"),href);
 let browser;
 try{
  browser=await chromium.launch({headless:true,channel:"chrome"});
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[],outside=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.stack)});
  p.on("request",req=>{if(!req.url().startsWith("data:")&&!req.url().startsWith("blob:")&&req.url()!==pathToFileURL(href).href)outside.push(req.url().slice(0,120))});
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(href).href);
  await p.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:20000});
  await p.waitForTimeout(1050);
  const shot=name=>p.screenshot({path:path.resolve(__dirname,'../checks/最後驗收'+name+'.jpg'),quality:95});
  await shot('長橋');
  const open=async()=>{await p.keyboard.press('m');await p.locator('#showRail').click({timeout:8000})};
  await open();
  const ids=await p.locator('#departures button').evaluateAll(list=>list.map(x=>x.dataset.stop));
  assert.equal(ids.length,20);assert.equal(new Set(ids).size,20);
  const travel=async(id,dest=id)=>{
   const btn=p.locator('[data-stop='+id+']');
   console.log('Dispatch',id,await btn.innerText());
   await btn.click({timeout:8000});
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
   const result=await p.evaluate(()=>[active.id,active.events.length,blocked(player.x,player.z,player.y+.42,.34),document.querySelector('#atlas').hidden]);
   console.log('Arrived',result);
   assert.equal(result[0],dest);assert.ok(result[1]>0);assert.equal(result[2],false);assert.equal(result[3],true)
  };
  // Validate the locked route, then simulate a solved dungeon in this disposable browser.
  await travel('solarium','dungeon');
  await p.evaluate(()=>{journal.stamps.dungeon='無聲鐘印'});
  for(const id of ids){await open();await travel(id)}
  // The entry is just in front of the timber hatch. A clear spawn alone
  // cannot tell us whether the rear window frame covers the chase camera.
  const loft=await p.evaluate(()=>{
   transfer('dorm');active.events.find(e=>e.portal==='loft').run();
   const start=active.id,normal=thirdDistance,views=[];
   for(const d of [normal,9]){
    thirdDistance=camDist=d;step(0);
    views.push(actor.visible&&camera.position.z<10.45)
   }
   thirdDistance=normal;
   const hatch=active.events.find(e=>e.portal==='dorm');
   const clear=!blocked(hatch.x,hatch.z,.42,.34);
   hatch.run();return [start,...views,clear,active.id]
  });
  assert.deepEqual(loft,['loft',true,true,true,'dorm']);
  await open();await p.waitForTimeout(450);await shot('車票');
  const hint=await p.locator('#railHint').innerText();console.log(hint);assert.match(hint,/20\s*\/\s*20/);
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
  console.log('Single isolated file, offline Chrome, opening, dungeon lock and all twenty stops passed, no additional requests.');
 }finally{if(browser)await browser.close();fs.unlinkSync(href);fs.rmdirSync(isolated)}
})().catch(e=>{console.error(e);process.exitCode=1});
