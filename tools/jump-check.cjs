// Build Pages first, then run with Playwright and Chrome. Uses no room or signal server.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const checks=path.resolve(__dirname,'../checks'),out=path.join(checks,'jump');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 const errors=[];
 const open=async(options={})=>{
  const p=await b.newPage({...options,offline:true});
  p.on('pageerror',e=>errors.push(e.message));p.on('websocket',()=>errors.push('unexpected network'));
  await p.goto(pathToFileURL(path.join(checks,'pages/index.html')).href);
  await p.waitForFunction(()=>document.querySelector('#cover').hidden);
  return p
 };
 const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:93,scale:'css'});
 try{
  const p=await open({viewport:{width:1280,height:720}});
  await p.keyboard.down('w');await p.keyboard.down('Space');
  await p.waitForFunction(()=>playerJump.height>.61);
  await shot(p,'run');
  await p.keyboard.down('Space'); // Browser repeat
  await p.waitForFunction(()=>playerJump.height===0&&player.z<35);
  await p.keyboard.up('Space');await p.keyboard.up('w');
  assert(await p.evaluate(()=>!trail&&Math.abs(actor.position.y-terrain(player.x,player.z))<.001));
  await p.keyboard.press('4');await p.waitForFunction(()=>!!trail);
  await p.keyboard.press('r');
  const result=await p.evaluate(()=>{
   const heights=[];
   for(const dt of [1/120,1/60,1/24,.08]){
    home();playerJump.start();
    let peak=0,elapsed=0;
    for(let i=0;i<Math.ceil(1/dt);i++){
     step(dt);elapsed+=dt;
     if(i===2)playerJump.start(); // Another tap while airborne must not restart the arc.
     peak=Math.max(peak,playerJump.height);
     const floor=terrain(player.x,player.z);
     if(Math.abs(contact.position.y-floor-.043)>.001||Math.abs(actor.position.y-floor-playerJump.height)>.001)throw Error('footprint or jump height');
     if(!playerJump.height)break
    }
    heights.push([peak,elapsed])
   }
   return heights
  });
  for(const [peak,duration] of result)assert(peak>1&&peak<1.1&&duration>=.67&&duration<=.75);
  await p.evaluate(()=>{home();playerJump.start();step(.08);atlas()});
  await p.keyboard.press('Space');
  assert(await p.evaluate(()=>!el('atlas').hidden&&!playerJump.height));
  await p.keyboard.press('Escape');await p.keyboard.press('1');
  await p.locator('#partyName').fill('Moon');await p.keyboard.press('End');await p.keyboard.press('Space');
  assert.equal(await p.locator('#partyName').inputValue(),'Moon ');
  await p.keyboard.press('Escape');
  await p.evaluate(()=>{home();first=true;playerJump.start();step(.08);step(.08)});
  assert(await p.evaluate(()=>first&&!actor.visible&&camera.position.y>terrain(player.x,player.z)+2));
  await p.evaluate(()=>{home();journal.state['elixir/book']=true;elixirClass.cast()});
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>playerJump.height>.5&&scene.getObjectByName('星釀貓')?.position.y>terrain(player.x,player.z)+.4);
  await p.evaluate(()=>transfer('frost',[0,8,0,0]));
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>playerJump.height>.5&&actor.position.y>.5);
  await p.evaluate(()=>{home();startRide()});
  await p.keyboard.press('Space');
  assert(await p.evaluate(()=>!!riding&&!playerJump.height));
  await p.close();
  console.log('Desktop jump, airtime, no double jump, shadow, guide, forms, first person, cat, ice and ride passed');
  const m=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const cdp=await m.context().newCDPSession(m);
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  for(const [width,height] of [[390,844],[844,390],[320,568],[568,320]]){
   await m.setViewportSize({width,height});
   await m.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
   await m.evaluate(()=>home());
   const points=await m.evaluate(()=>['walkPad','touchJump','touchGuide','touchView','touchInteract'].map((id,i)=>{
    const b=el(id).getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
    if(!el(id).contains(document.elementFromPoint(x,y))||Math.min(b.width,b.height)<44)throw Error(id+' is obscured or too small');
    return {x,y,id:i+1}
   }));
   const [pad,jump]=points,up={...pad,y:pad.y-37};
   await send('touchStart',pad);await send('touchMove',up);await send('touchStart',up,jump);
   await m.waitForFunction(()=>playerJump.height>.48&&player.z<35.9);
   await shot(m,'phone-'+width);
   await send('touchEnd');await m.waitForFunction(()=>!playerJump.height&&speed.length()<.02)
  }
  assert.deepEqual(errors,[]);
  console.log('Simultaneous joystick and jump passed at all four phone sizes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
