const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院.html')).href);
  const ready=()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:12000});
  const shot=async n=>{await p.waitForTimeout(580);await p.screenshot({path:path.resolve(__dirname,'../checks/'+n+'.jpg'),quality:92})};
  await ready();
  await p.keyboard.press('i');await shot('mirror');
  await p.locator('#fabrics button').nth(1).click();await p.locator('#dyes button').nth(3).click();
  await p.locator('#specs').click();await p.locator('#twin').click();await shot('reddress');
  await p.locator('#leftTurn').click();await p.waitForTimeout(340);
  await p.locator('#leftTurn').click();await shot('redback');
  await p.keyboard.press('Escape');await shot('redbridge');
  await p.reload();await ready();
  assert.deepEqual(await p.evaluate(()=>journal.state.dress),{outfit:1,dye:3,specs:true,twin:true});
  await p.evaluate(()=>{for(const [id] of detours)journal.state[id+'/found']=true;journal.state['forge/forged']=true});
  await p.keyboard.press('i');await shot('fullkit');
  await p.locator('#gifts button').first().click();await p.locator('#gifts button').last().click();
  assert.deepEqual(await p.evaluate(()=>[journal.state.wings,journal.state.lamp]),[false,false]);
  await p.keyboard.press('Escape');await p.keyboard.press('l');await p.keyboard.press('k');
  await shot('fullgear');
  await p.keyboard.press('i');await p.locator('#activities button').last().click();
  const ferry=await p.evaluate(()=>{const a=trail?.dest;if(!a)return false;player.copy(trail.path.at(-1));return a===nearby()&&a.label.includes('花燈號')});
  assert.ok(ferry);await p.keyboard.press('e');await shot('afloat');
  await p.keyboard.press('v');await shot('boat');
  await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>riding===null),true);
  await p.keyboard.press('Slash');await shot('help');
  assert.deepEqual(errors,[]);console.log('Wardrobe, accessories, progress, ferry guide and disembark passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
