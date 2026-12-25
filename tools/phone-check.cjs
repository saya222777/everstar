// Solo touch QA. Set PARTY_URL to a local preview or the published Pages entry.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../checks/mobile');
const portrait={width:390,height:844},landscape={width:844,height:390};
let step='validating PARTY_URL';
function url(){
 const target=new URL(process.env.PARTY_URL||'');
 const local=['localhost','127.0.0.1','[::1]'].includes(target.hostname);
 if(target.origin==='https://saya222777.github.io'&&target.pathname==='/everstar')target.pathname+='/';
 assert.ok(!target.username&&!target.password&&!target.hash&&['http:','https:'].includes(target.protocol)&&
  (local||(target.origin==='https://saya222777.github.io'&&target.pathname==='/everstar/')),
  'Use a localhost URL or https://saya222777.github.io/everstar/ without a room invitation');
 return target.href
}
const wait=(page,fn,arg,timeout=20000)=>page.waitForFunction(fn,arg,{timeout});
const tap=(page,selector)=>page.locator(selector).tap({timeout:18000});
const shot=(page,file)=>page.screenshot({
 path:path.join(dir,file+'.jpg'),scale:'css',type:'jpeg',quality:92,animations:'disabled'
});
async function resize(page,size){
 await page.setViewportSize(size);
 await wait(page,({width,height})=>innerWidth===width&&innerHeight===height&&
  Math.abs(camera.aspect-width/height)<.01,size)
}
async function command(page,name){
 await tap(page,'#touchMenu');
 await page.locator('#journeyMenu').waitFor({state:'visible'});
 if(name==='home'&&await page.evaluate(()=>active.id==='campus'))await shot(page,'menu');
 await tap(page,'#journeyMenu [data-command="'+name+'"]');
 await page.locator('#journeyMenu').waitFor({state:'hidden'})
}

// Find a clear horizontal strip. The HUD, action markers and map can all
// overlap the WebGL surface, and the two contacts need independent targets.
async function canvasStrip(page){
 const strip=await page.evaluate(()=>{
  const canvas=document.querySelector('canvas#view');
  for(const ratio of [.48,.42,.55,.36,.62,.31]){
   const y=Math.round(innerHeight*ratio);
   if([.22,.34,.42,.58,.66,.78].every(x=>document.elementFromPoint(innerWidth*x,y)===canvas))
    return {width:innerWidth,y}
  }
 });
 assert.ok(strip,'No clear canvas area for gestures');
 return strip
}
async function gestures(page){
 const pad=page.locator('#walkPad');
 await pad.waitFor({state:'visible'});
 const box=await pad.boundingBox();
 assert.ok(box&&box.width>0&&box.height>0,'Joystick has no hit area');
 const x=box.x+box.width/2,y=box.y+box.height/2;
 const cdp=await page.context().newCDPSession(page);
 const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const contact=(id,x,y)=>({id,x:Math.round(x),y:Math.round(y)});
 try{
  step='walking and turning at the same time';
  const initial=await page.evaluate(()=>({yaw,z:player.z}));
  const a=await canvasStrip(page);
  const stick=t=>contact(1,x,y-t*Math.min(48,box.height*.43));
  const look=t=>contact(2,a.width*(.58+.17*t),a.y);
  try{
   await send('touchStart',stick(0));
   await send('touchStart',stick(0),look(0));
   for(let i=1;i<=4;i++)await send('touchMove',stick(i/4),look(i/4));
   await wait(page,base=>player.z<base.z-.55&&Math.abs(yaw-base.yaw)>.04,initial)
  }finally{await send('touchEnd')}
  step='checking joystick and camera release';
  await wait(page,()=>run<.04&&speed.lengthSq()<.01&&
   !['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].some(k=>keys.has(k)));
  const end=await page.evaluate(()=>({x:player.x,z:player.z,yaw,time}));
  await wait(page,t=>time>t+.18,end.time);
  assert.ok(await page.evaluate(p=>Math.hypot(player.x-p.x,player.z-p.z)<.055&&Math.abs(yaw-p.yaw)<.015,end),
   'Movement or rotation continued after releasing the fingers');
  step='pinching with two fingers on the view';
  const before=await page.evaluate(()=>thirdDistance);
  const b=await canvasStrip(page);
  const pinch=t=>[-1,1].map((side,i)=>contact(i+3,b.width*(.5+side*(.08+.18*t)),b.y));
  try{
   await send('touchStart',pinch(0)[0]);
   await send('touchStart',...pinch(0));
   for(let i=1;i<=4;i++)await send('touchMove',...pinch(i/4))
  }finally{await send('touchEnd')}
  await wait(page,prev=>Math.abs(thirdDistance-prev)>.1,before);
  assert.equal(await page.evaluate(()=>visualViewport.scale),1,'Pinch zoomed the page itself');
  console.log('Touch walk, simultaneous turn, release and pinch passed')
 }finally{await cdp.detach()}
}

(async()=>{
 const target=url();
 fs.mkdirSync(dir,{recursive:true});
 step='opening mobile Chrome';
 const browser=await chromium.launch({headless:true,channel:'chrome',args:[
  '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'
 ]});
 try{
  const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];
  let sockets=0;
  page.on('websocket',()=>sockets++);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  step='loading the solo game';
  const response=await page.goto(target,{timeout:90000});
  assert.ok(response?.ok(),'Game did not load');
  await wait(page,()=>document.querySelector('#cover')?.hidden,null,65000);
  assert.ok(await page.evaluate(()=>document.documentElement.classList.contains('touch')&&
   devicePixelRatio===2&&active.id==='campus'&&!first),'Expected touch mode on the bridge');
  assert.equal(sockets,0,'Unexpected WebSocket on load');
  await shot(page,'portrait');
  await gestures(page);
  step='switching viewpoints and using touch actions';
  await tap(page,'#touchView');await wait(page,()=>first);
  await tap(page,'#touchView');await wait(page,()=>!first);
  await tap(page,'#touchGuide');
  await wait(page,()=>!!trail||!el('toast').hidden);
  await tap(page,'#touchInteract');
  step='returning to the bridge through the journey menu';
  await command(page,'home');
  await wait(page,()=>active.id==='campus'&&Math.abs(player.z-36)<.1&&!riding&&!first);
  step='entering and exiting photo mode';
  await command(page,'photo');await wait(page,()=>showScene);
  await shot(page,'photo');
  await tap(page,'#touchReturn');await wait(page,()=>!showScene);
  step='starting and leaving the glider trial';
  await command(page,'glide');await wait(page,()=>riding?.glider);
  await shot(page,'glide');
  await tap(page,'#touchReturn');await wait(page,()=>!riding);
  console.log('View, guide, interaction, menu, photo mode and glider passed');
  step='rotating into landscape and opening the atlas';
  await resize(page,landscape);
  await shot(page,'landscape');
  await tap(page,'#nav');await wait(page,()=>!el('atlas').hidden);
  await shot(page,'landscape-atlas');
  step='rotating back to portrait with the atlas open';
  await resize(page,portrait);
  await shot(page,'atlas');
  step='checking the wardrobe preview and departures';
  await tap(page,'#showKit');await wait(page,()=>!el('kit').hidden&&pageType==='kit');
  await page.waitForTimeout(400);
  await shot(page,'kit');
  await tap(page,'#showRail');await wait(page,()=>!el('rail').hidden&&pageType==='rail');
  await shot(page,'rail');
  step='transferring to the dormitory and back';
  await tap(page,'[data-stop="dorm"]');
  await wait(page,()=>active.id==='dorm'&&el('atlas').hidden);
  await shot(page,'dorm');
  await command(page,'home');
  await wait(page,()=>active.id==='campus'&&Math.abs(player.z-36)<.1);
  step='opening and closing the idle room on a small phone';
  await resize(page,{width:320,height:568});
  await tap(page,'#partyButton');
  await wait(page,()=>el('partyDialog').open&&el('partyDialog').dataset.state==='idle');
  await shot(page,'small-party');
  await tap(page,'#partyClose');await wait(page,()=>!el('partyDialog').open);
  await shot(page,'small');
  step='checking solo networking and browser errors';
  assert.equal(sockets,0,'Single-player mode opened a WebSocket');
  assert.deepEqual(errors,[]);
  console.log('Orientation, atlas, wardrobe, rail, dorm and small-phone idle party passed. No WebSockets.')
 }finally{await browser.close()}
})().catch(error=>{
 console.error('Mobile solo QA failed during '+step,error);
 process.exitCode=1
});
