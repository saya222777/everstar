// Run after build-pages.cjs. --live checks the deployed copy without any game progress.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const live=process.argv.includes('--live'),checks=path.resolve(__dirname,'../checks');
const url=live?'https://saya222777.github.io/everstar/jinling.html':
 pathToFileURL(path.join(checks,'pages/jinling.html')).href;
const dir=path.join(checks,'jinling',live?'live':'local');
fs.mkdirSync(dir,{recursive:true});

async function test(browser,phone){
 const label=phone?'touch':'desktop',width=phone?390:1440,height=phone?844:880;
 const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,offline:!live,
  reducedMotion:'no-preference'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const click=id=>phone?p.tap('#'+id):p.click('#'+id);
 const save=name=>p.screenshot({path:path.join(dir,label+'-'+name+'.jpg'),quality:94});
 try{
  await p.goto(url,{timeout:90000});
  assert.deepEqual(errors,[]);
  await p.waitForFunction(()=>ready&&model.mesh.material.map,null,{timeout:35000});
  await click('pause');
  await p.waitForFunction(()=>paused&&!dirty);
  const rest=await p.evaluate(()=>{
   const [a,b]=model.wings;
   return {span:b.root.position.x-a.root.position.x,shared:a.mesh.material===b.mesh.material&&
    a.mesh.geometry===b.mesh.geometry&&a.mesh.skeleton!==b.mesh.skeleton,
    texture:model.mesh.material.map.image.width}
  });
  assert(rest.shared&&rest.texture===(phone?1024:2048));await save('perch');
  await p.locator('#apart').press('End');
  await p.waitForFunction(()=>separation===1&&!dirty);
  const span=()=>p.evaluate(()=>model.wings[1].root.position.x-model.wings[0].root.position.x);
  assert(Math.abs(await span()-rest.span-5.84)<.001);await save('parts');
  await click('reset');await p.waitForFunction(()=>separation===0&&!dirty);
  assert(Math.abs(await span()-rest.span)<.001);
  await click('fly');await p.waitForFunction(()=>flight===1&&!dirty);await save('flight');
  await click('classic');await p.waitForFunction(()=>classic&&ready);
  assert(await p.isDisabled('#apart'));
  await click('rest');await p.waitForFunction(()=>flight===0&&!dirty);await save('classic');
  await click('modern');await p.waitForFunction(()=>!classic&&ready);
  if(!phone){
   await p.mouse.move(width/2,height/2);await p.mouse.down();
   await p.mouse.move(width*.73,height*.63);await p.mouse.up();await p.mouse.wheel(0,-150);
   await p.waitForFunction(()=>zoom>1&&angle!==homeAngle)
  }
  await click('reset');await click('pause');
  assert(await p.evaluate(()=>angle===homeAngle&&zoom===1&&!paused&&separation===0));
  await p.goto(url+'?flight=1',{timeout:90000});
  await p.waitForFunction(()=>ready&&flight===1&&flying&&model.mesh.material.map,null,{timeout:35000});
  assert.equal(await p.getAttribute('#fly','aria-pressed'),'true');
  await save('wingbeat');
  await p.goto(url+'?dial=1',{timeout:90000});
  await p.waitForFunction(()=>ready&&model.mesh.material.map&&zoom>=1.4,null,{timeout:35000});
  assert.equal(await p.locator('.title').isHidden(),phone);
  await save('dial');
  await click('fly');
  await p.waitForFunction(()=>flight===1&&zoom===1);
  assert(await p.locator('.title').isVisible());
  assert.deepEqual(errors,[]);console.log(label,rest,'split, reset, flight, version switching passed')
 }finally{await p.close()}
}

(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await test(b,phone)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
