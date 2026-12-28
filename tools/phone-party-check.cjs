// Set PARTY_URL to the hosted app or a local test server and pass --online.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const companionRequest=require('./companion-request.cjs');
const dir=path.resolve(__dirname,'../checks/mobile-party');
let step='checking PARTY_URL and --online';
const wait=(page,test,arg,timeout=45000)=>page.waitForFunction(test,arg,{timeout});
const tap=(page,selector)=>page.locator(selector).tap({timeout:15000});
const shot=(page,file)=>page.screenshot({
 path:path.join(dir,file+'.jpg'),quality:94,
 // Hide values even in a top-layer dialog, above screenshot mask overlays.
 style:'#partyCode,#partyRoomCode,#partyUrl{visibility:hidden!important}',
 mask:[page.locator('#partyCode:visible,#partyRoomCode:visible,#partyUrl:visible')]
});
async function load(page,url,errors){
 let initial=true,sockets=0;
 page.on('pageerror',()=>errors.push('page error'));
 page.on('console',msg=>{if(msg.type()==='error')errors.push('console error')});
 page.on('websocket',()=>sockets++);
 page.on('request',req=>{
  if(!/^https?:/i.test(req.url()))return;
  if(initial&&req.url().split('#')[0]===url.split('#')[0]&&req.method()==='GET'&&
     req.isNavigationRequest()&&req.frame()===page.mainFrame()){initial=false;return}
  if(!companionRequest(req,url))errors.push('extra HTTP request')
 });
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedInvite=text}}});
  document.addEventListener('copy',e=>e.preventDefault(),true)
 });
 const response=await page.goto(url,{timeout:90000});
 assert.ok(response?.ok()&&!initial,'Hosted game did not load');
 await wait(page,()=>document.querySelector('#cover')?.hidden,null,60000);
 return ()=>sockets
}
async function online(page){
 await wait(page,()=>['online','error'].includes(el('partyDialog').dataset.state),null,50000);
 assert.ok(await page.evaluate(()=>el('partyDialog').dataset.state==='online'),'Pairing failed');
 await wait(page,()=>el('partyPlayers').children.length===2)
}
const remote=page=>wait(page,()=>scene.getObjectByName('同行旅人')?.visible);
async function jump(sender,observer,fromPhone){
 const label=fromPhone?'phone to desktop':'desktop to phone';
 const pages=[sender,observer];
 step='waiting for both players to stand on the bridge ('+label+')';
 // Start sampling before the input. A slow tap or delayed WebRTC update can
 // otherwise hide the entire local jump while we wait for the other page.
 await Promise.all(pages.map((page,index)=>page.evaluate(local=>{
  const state=window.__partyJumpCheck={peak:0,grounded:0};
  function sample(){
   const friend=local?null:scene.getObjectByName('同行旅人');
   const p=friend?.position;
   const h=local?playerJump.height:friend?.visible?p.y-terrain(p.x,p.z):NaN;
   if(Number.isFinite(h))state.peak=Math.max(state.peak,h);
   state.grounded=Math.abs(h)<.045?state.grounded+1:0;
   state.frame=requestAnimationFrame(sample)
  }
  sample()
 },index===0)));
 try{
  const grounded=()=>Promise.all(pages.map(p=>wait(p,()=>window.__partyJumpCheck.grounded>=3,null,20000)));
  await grounded();
  await Promise.all(pages.map(p=>p.evaluate(()=>{window.__partyJumpCheck.peak=0})));
  step='checking jump takeoff and replication ('+label+')';
  await Promise.all([
   wait(sender,()=>window.__partyJumpCheck.peak>.55,null,20000),
   wait(observer,()=>window.__partyJumpCheck.peak>.27,null,20000)
    .then(()=>fromPhone?undefined:shot(observer,'jump')),
   fromPhone?tap(sender,'#touchJump'):sender.keyboard.press('Space')
  ]);
  step='checking local and remote landings ('+label+')';
  await grounded();
  const heights=await Promise.all(pages.map(p=>p.evaluate(()=>window.__partyJumpCheck.peak.toFixed(2))));
  console.log('Jump and landing passed ('+label+'), local and remote peaks in metres:',heights)
 }finally{
  await Promise.all(pages.map(p=>p.evaluate(()=>{
   cancelAnimationFrame(window.__partyJumpCheck.frame);
   delete window.__partyJumpCheck
  })))
 }
}
async function walk(phone,host){
 const pad=phone.locator('#walkPad');
 await pad.waitFor({state:'visible'});
 const box=await pad.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
 const before=await phone.evaluate(()=>[player.x,player.z]);
 await wait(host,([x,z])=>{
  const p=scene.getObjectByName('同行旅人').position;
  return Math.hypot(x-p.x,z-p.z)<.1
 },before);
 const cdp=await phone.context().newCDPSession(phone);
 const touch=(type,dy=0)=>cdp.send('Input.dispatchTouchEvent',{
  type,touchPoints:type==='touchEnd'?[]:[{x,y:y+dy,id:1}]
 });
 try{
  await touch('touchStart');
  await touch('touchMove',-40);
  const start=Date.now();
  await phone.waitForTimeout(650);
  while(Date.now()-start<1250){
   if(await phone.evaluate(([x,z])=>Math.hypot(player.x-x,player.z-z)>=1,before))break;
   await phone.waitForTimeout(60)
  }
 }finally{
  try{await touch('touchEnd')}finally{await cdp.detach()}
 }
 await wait(phone,([x,z])=>Math.hypot(player.x-x,player.z-z)>=1&&run<.05,before,8000);
 const after=await phone.evaluate(()=>[player.x,player.z]);
 await wait(host,([[x,z],[tx,tz]])=>{
  const friend=scene.getObjectByName('同行旅人');
  return friend?.visible&&Math.hypot(friend.position.x-x,friend.position.z-z)>=1&&
   Math.hypot(friend.position.x-tx,friend.position.z-tz)<.15
 },[before,after])
}
(async()=>{
 if(!process.argv.includes('--online')||!process.env.PARTY_URL)throw Error('usage');
 const target=new URL(process.env.PARTY_URL);
 const local=['localhost','127.0.0.1','[::1]'].includes(target.hostname);
 if(target.origin==='https://saya222777.github.io'&&target.pathname==='/everstar')target.pathname+='/';
 assert.ok(!target.username&&!target.password&&!target.hash&&['http:','https:'].includes(target.protocol)&&
  (local||(target.origin==='https://saya222777.github.io'&&target.pathname==='/everstar/')));
 step='launching Chrome';
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true,channel:'chrome',args:[
  '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'
 ]});
 try{
  const errors=[];
  step='opening the desktop room';
  const host=await browser.newPage({viewport:{width:1280,height:800}});
  const desktopSockets=await load(host,target.href,errors);
  await host.keyboard.press('1');
  await host.locator('#partyName').fill('栗燈');
  assert.equal(desktopSockets(),0);
  await host.locator('#partyHost').click();
  await wait(host,()=>['waiting','error'].includes(el('partyDialog').dataset.state));
  assert.ok(await host.evaluate(()=>el('partyDialog').dataset.state==='waiting'));
  step='capturing a same-site invitation';
  await host.locator('#partyLink').click();
  const invite=await host.evaluate(()=>window.copiedInvite);
  const code=await host.locator('#partyRoomCode').textContent();
  assert.ok(/^[A-HJ-NP-Z2-9]{4}(?:-[A-HJ-NP-Z2-9]{4}){2}$/.test(code));
  assert.ok(invite===new URL('./',target).href+'#room='+code);
  step='opening the invitation on a portrait phone';
  const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const phoneSockets=await load(phone,invite,errors);
  await wait(phone,()=>el('partyDialog').open);
  assert.ok(!new URL(phone.url()).hash&&await phone.locator('#partyCode').inputValue()===code);
  await tap(phone,'#partyName');
  await phone.locator('#partyName').fill('月桂');
  await shot(phone,'invite');
  assert.equal(phoneSockets(),0);
  step='joining the desktop room by touch';
  await tap(phone,'#partyJoin');
  await Promise.all([online(host),online(phone)]);
  assert.ok(desktopSockets()>0&&phoneSockets()>0);
  await shot(phone,'room');
  await Promise.all([host.locator('#partyResume').click(),tap(phone,'#partyResume')]);
  step='checking mutual presence on the bridge';
  await Promise.all([remote(host),remote(phone)]);
  await wait(host,()=>Math.abs(scene.getObjectByName('同行旅人').position.x-player.x)>1);
  await wait(host,()=>document.querySelector('.partyNameplate:not([hidden])')?.textContent.includes('月桂'));
  for(const selector of ['#partyButton','#partyWave','#walkPad'])await phone.locator(selector).waitFor({state:'visible'});
  await shot(phone,'bridge');
  console.log('Invitation, touch join and two independent players passed');
  await jump(phone,host,true);
  await jump(host,phone,false);
  step='saving a portrait photo of both players';
  const photo=phone.waitForEvent('download',{timeout:20000});
  await tap(phone,'#partyShot');
  const file=await photo;
  const dest=path.join(dir,'portrait.png');
  await file.saveAs(dest);
  const png=fs.readFileSync(dest);
  assert.ok(png.readUInt32BE(16)>720&&png.readUInt32BE(20)===1800,'Expected a portrait postcard');
  step='moving the touch joystick and checking the desktop position';
  await walk(phone,host);
  step='waving from the phone';
  await tap(phone,'#partyWave');
  await wait(host,()=>document.querySelector('.partyNameplate.saluting:not([hidden])')?.textContent.includes('月桂'));
  await shot(host,'wave');
  console.log('Touch movement and wave received on desktop');
  step='sending the desktop host to the station';
  await host.keyboard.press('m');
  await host.locator('#showRail').click();
  await host.locator('[data-stop=station]').click();
  await wait(phone,()=>el('partyPlayers').textContent.includes('暮星驛站')&&!scene.getObjectByName('同行旅人').visible);
  step='meeting the host from the phone';
  await tap(phone,'#partyButton');
  await tap(phone,'[data-meet]');
  await wait(phone,()=>active.id==='station'&&!el('partyDialog').open);
  await Promise.all([remote(host),remote(phone)]);
  await wait(phone,()=>document.querySelector('.partyNameplate:not([hidden])')?.textContent.includes('栗燈'));
  await phone.waitForTimeout(1050);
  await shot(phone,'reunion');
  step='leaving from the phone and closing the room';
  await tap(phone,'#partyButton');
  await tap(phone,'#partyLeave');
  await wait(phone,()=>el('partyDialog').dataset.state==='idle'&&!scene.getObjectByName('同行旅人'));
  await wait(host,()=>el('partyDialog').dataset.state==='waiting'&&!scene.getObjectByName('同行旅人'));
  await host.keyboard.press('1');
  await host.locator('#partyLeave').click();
  await wait(host,()=>el('partyDialog').dataset.state==='idle');
  step='checking browser and network errors';
  assert.deepEqual(errors,[]);
  console.log('Station reunion, mobile departure and clean room closure passed')
 }finally{await browser.close()}
})().catch(error=>{
 // Playwright errors may include the invited URL, typed values or DOM excerpts.
 console.error('Mobile party check failed during '+step+(error.name==='TimeoutError'?' (timeout)':''));
 process.exitCode=1
});
