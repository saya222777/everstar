// Finish the seven stamps via in-game E, using the guide spell to find walkable approaches.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'../checks');fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text())}});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院.html')).href);
  const ready=()=>page.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:12000});
  await ready();
  const shot=async n=>page.screenshot({path:path.join(dir,n+'.jpg'),quality:92});
  async function use(id,x,z,anticipate){
   const response=await page.evaluate(([id,x,z])=>{
    if(active.id!==id)transfer(id);
    const e=active.events.find(a=>Math.hypot(x-a.x,z-a.z)<.26);
    if(!e)throw Error('Missing '+id+' '+x+' '+z);
    const route=findTrail(player,e);
    if(!route.length)throw Error('No route to '+id+' '+x+' '+z);
    for(let i=1;i<route.length;i++){
     const p=route[i];
     if(blocked(p.x,p.z,p.y+.42,.34))throw Error('block '+id+' '+x+' '+z+' at '+p.toArray().join());
    }
    player.copy(route.at(-1));yaw=Math.atan2(e.x-player.x,player.z-e.z);pitch=-.18;
    actor.rotation.y=-yaw;
    return [e===nearby(),typeof e.label==='function'?e.label():e.label]
   },[id,x,z]);
   assert.ok(response[0],response[1]);await page.keyboard.press('e');
   if(anticipate){
    await page.waitForTimeout(1400);await shot(anticipate)
   }
   return response[1]
  }
  const courier=[[2.666,31.011],[-3.1,-24.898],[-24.401,5.74],[22.794,5.854],[2.666,31.011]];
  for(const [x,z] of courier)await use('campus',x,z);
  assert.equal(await page.evaluate(()=>journal.state['campus/courier']),5);
  await use('campus',0,0);
  await use('dorm',3.39,-5.062);await use('feast',0,-6.375);
  await use('village',0,5.82);
  await use('dungeon',7,-1.2);
  assert.ok(await page.evaluate(()=>!journal.stamps.dungeon));
  for(const [x,z] of [[1.9,7.5],[-7,-1.2],[7,-1.2]])await use('dungeon',x,z);
  await use('cave',0,-3.75);
  await use('forest',-14.89,3.6);await use('forest',14.89,3.6);await use('forest',.87,-3.77);
  assert.equal(await page.evaluate(()=>Object.keys(journal.stamps).length),7);
  console.log('Stamps',await page.evaluate(()=>journal.stamps));
  for(const [id,parent,x,z] of [['glasshouse','feast',-11.27,0],['orrery','campus',32.1,0],['lagoon','village',21.55,7.66]]){
   await page.keyboard.press('m');
   await page.locator('#showSecrets').click();
   await page.locator('#secretCards article:has(.'+id+') button').first().click();
   assert.equal(await page.evaluate(()=>trail?.dest.portal),id);
   await use(parent,x,z);
   assert.equal(await page.evaluate(()=>active.id),id);
   if(id==='glasshouse'){
    await use(id,-11.617,2.457);await use(id,11.617,2.457);
    for(let i=0;i<3;i++)await use(id,0,-17.927);
    await use(id,0,7.937)
   }else if(id==='lagoon'){
    await use(id,-33,-4.86);await use(id,33,-4.86);await use(id,0,-23.84)
   }else{
    for(const [dx,dz,n] of [[20.47,0,2],[0,-20.47,3],[-20.47,0,2],[0,0,1]])for(let k=0;k<n;k++)await use(id,dx,dz)
   }
   assert.equal(await page.evaluate(id=>journal.state[id+'/found'],id),true);
   await page.waitForTimeout(1760);await shot('solved-'+id);
   const pos=await page.evaluate(()=>{const e=active.events.find(a=>a.portal);return [e.x,e.z]});
   await use(id,...pos);
   assert.equal(await page.evaluate(()=>active.id),parent);
   assert.equal(await page.evaluate(()=>blocked(player.x,player.z,player.y+.42,.34)),false);
  }
  await page.keyboard.press('r');await page.waitForTimeout(1250);await shot('wings');
  await page.keyboard.press('k');assert.equal(await page.evaluate(()=>journal.state.wings),false);
  await page.keyboard.press('k');assert.equal(await page.evaluate(()=>journal.state.wings),true);
  console.log('All secret routes, rewards and returns passed.');
  await page.reload();await ready();
  assert.equal(await page.evaluate(()=>secretsFound()),3);
  assert.equal(await page.evaluate(()=>Object.keys(journal.stamps).length),7);
  await page.keyboard.press('m');await page.waitForTimeout(380);await shot('collected');await page.keyboard.press('Escape');
  await use('campus',0,0);
  await page.waitForTimeout(2350);
  assert.equal(await page.evaluate(()=>riding.finale),true);
  await shot('finale');
  await page.keyboard.press('p');
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:12000}),page.keyboard.press('q')]);
  const image=path.join(dir,'postcard.png');await download.saveAs(image);assert.ok(fs.statSync(image).size>80000);
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>!!riding),false);
  const n=await page.evaluate(()=>{const s=document.getElementById('score');s.muted=true;return s.paused});assert.ok(n);
  await page.keyboard.press('b');await page.waitForFunction(()=>document.getElementById('score').currentTime>0,null,{timeout:4500});
  await page.keyboard.press('b');
  assert.ok(await page.evaluate(()=>document.getElementById('score').paused));
  console.log('Companion, finale, saved progress, postcard and music controls passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

