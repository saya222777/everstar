// Run after node tools/build-pages.cjs. Use --live to check the Pages build.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://tide.test/';
const body=live?null:fs.readFileSync(path.join(__dirname,'../checks/pages/index.html'));
const out=path.join(__dirname,'../checks/tide-test',live?'live':'local');
fs.mkdirSync(out,{recursive:true});

async function check(browser,phone){
 const label=phone?'touch':'desktop',viewport=phone?{width:390,height:844}:{width:1440,height:864};
 const p=await browser.newPage({viewport,offline:!live,isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 p.on('websocket',()=>errors.push('Unexpected network connection'));
 if(!live)await p.route(/^https?:/,r=>r.request().url()===site?r.fulfill({contentType:'text/html; charset=utf-8',body}):r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
 });
 try{
  const response=await p.goto(site+'#visit=campus&ride=whale',{timeout:90000});
  assert.equal(response.status(),200);assert.deepEqual(errors,[]);
  const metrics=await p.evaluate(phone=>{
   function verify(ok,why){if(!ok)throw Error(why)}
   verify(riding?.tide&&riding.duration===45,'Whale shortcut did not start cruise');
   frame(last+25);endRide();
   go(['',0,36,Math.PI,0]);frame(last+25);
   verify(active===campus&&touchTravel.enabled===phone&&!riding&&!first,'Bad initial state');
   let skin;
   whale.animal.traverse(o=>{if(o.isSkinnedMesh)skin=o});
   verify(skin?.skeleton.bones.length===21&&whale.seat?.isObject3D,'Missing whale rig or saddle');
   const visible=id=>!!el(id).getClientRects().length;
   function mounted(){
    verify(riding&&active===campus&&visible('rideTip')&&el('rideNote').textContent.trim(),'Missing flight HUD');
    verify(actor.visible===!first&&!contact.visible,'Rider or ground shadow visibility');
    if(phone)verify(visible('touchReturn')&&visible('touchView')&&!visible('touchJump'),'Wrong mobile controls');
    const seat=whale.seat.getWorldPosition(V()),hips=actor.localToWorld(V(0,.62,0));
    verify(hips.distanceTo(seat)<.04,'Rider separated from saddle: '+hips.distanceTo(seat));
    verify(limbs.every(({leg,knee})=>leg.rotation.x>1.5&&knee.rotation.x<-.5),'Rider standing');
    verify(camera.position.toArray().every(Number.isFinite)&&camera.quaternion.toArray().every(Number.isFinite),'Camera not finite')
   }
   function landed(){
    frame(last+25);
    verify(!riding&&!visible('rideTip')&&!document.body.classList.contains('riding'),'Flight HUD stuck after return');
    verify(limbs.every(({knee})=>!knee.rotation.x),'Seated knees after landing');
    verify(Math.abs(camera.fov-touchTravel.fov())<.01,'Field of view not restored');
    if(phone)verify(!visible('touchReturn')&&visible('touchJump')&&visible('walkPad'),'Mobile controls not restored')
   }
   // Sample skinned vertices in the animal's own coordinates, excluding route motion and banking.
   function tail(){
    whale.animal.updateMatrixWorld(true);
    const local=whale.animal.matrixWorld.clone().invert().multiply(skin.matrixWorld),point=V();
    const coords=[],count=skin.geometry.attributes.position.count;
    for(let i=0;i<count;i++){
     skin.getVertexPosition(i,point).applyMatrix4(local);
     verify(Number.isFinite(point.lengthSq()),'Nonfinite vertex '+i);
     coords.push(point.clone())
    }
    return coords
   }
   function stroke(){
    mounted();
    const rest=tail(),end=Math.max(...rest.map(v=>v.z));
    const tips=rest.flatMap((v,i)=>v.z>end-1.25?[i]:[]);
    let change=0;
    for(let k=0;k<3;k++){
     for(let i=0;i<14;i++){
      time+=1/30;step(1/30);tickZone(1/30);updateRide(1/30)
     }
     mounted();
     const now=tail();
     for(const i of tips)change=Math.max(change,Math.abs(now[i].y-rest[i].y))
    }
    verify(change>.1,'Flukes did not move relative to the body');
    return {tipVertices:tips.length,stroke:change}
   }
   function capture(progress){
    const goal=riding.duration*progress;
    // Step the bones and the fin wake even between recorded frames.
    while(riding.age+1/24<goal){
     time+=1/24;active.elapsed+=1/24;updateRide(1/24)
    }
    frame(last+1000*(goal-riding.age));mounted();
    verify(Math.abs(parseFloat(el('rideBar').style.width)-progress*100)<1,'Flight progress out of sync');
    const gl=renderer.getContext();
    verify(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR&&renderer.info.render.calls,'WebGL error');
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   }
   window.tideQA={mounted,landed,stroke,capture,skin};
   return {bones:skin.skeleton.bones.length,triangles:skin.geometry.index.count/3}
  },phone);
  // Arrival can render once before the embedded JPEG has decoded.
  await p.waitForFunction(()=>tideQA.skin.material.map?.image?.width>0,null,{polling:60,timeout:15000});
  metrics.texture=await p.evaluate(()=>tideQA.skin.material.map.image.width);
  assert(metrics.texture>=(phone?1024:2048),'Missing detail in star whale texture');
  const start=async()=>{
   if(phone){await p.tap('#touchMenu');await p.tap('[data-command="whale"]')}
   else await p.keyboard.press('f');
   await p.evaluate(()=>{frame(last+25);tideQA.mounted()})
  };
  const save=async(name,progress)=>{
   const jpg=await p.evaluate(t=>tideQA.capture(t),progress);
   fs.writeFileSync(path.join(out,label+'-'+name+'.jpg'),Buffer.from(jpg,'base64'))
  };
  const view=()=>phone?p.tap('#touchView'):p.keyboard.press('v');
  await start();
  assert.equal(await p.evaluate(()=>!!riding.finale),false);
  const stroke=await p.evaluate(()=>tideQA.stroke());
  await save('bridge',.085);
  await save('towers',.44);
  await view();assert.equal(await p.evaluate(()=>first),true);
  await save('first',.52);
  await view();assert.equal(await p.evaluate(()=>first),false);
  await save('lake',.84);
  await p.evaluate(()=>{yaw+=2.18;pitch=.22;frame(last+25);tideQA.mounted()});
  if(phone)await p.tap('#touchReturn');else await p.keyboard.press('Escape');
  await p.evaluate(()=>{
   tideQA.landed();
   if(Math.abs(yaw-Math.PI)>.001||Math.abs(pitch)>.001||Math.hypot(player.x,player.z-36)>.01)throw Error('Return point or heading lost')
  });
  if(phone)await p.tap('#touchJump');else await p.keyboard.press('Space');
  assert(await p.evaluate(()=>{frame(last+50);return playerJump.height>0}),'Jump unavailable after dismount');
  if(phone){
   const pad=await p.locator('#walkPad').boundingBox();
   await p.mouse.move(pad.x+pad.width/2,pad.y+pad.height*.26);await p.mouse.down()
  }else await p.keyboard.down('w');
  const alignment=await p.evaluate(()=>{
   for(let i=0;i<30;i++)step(1/30);
   if(playerJump.height||player.z<37)throw Error('Failed to land or walk forward');
   return V(0,0,-1).applyQuaternion(actor.quaternion).dot(speed.clone().normalize())
  });
  assert(alignment>.995,'Backwards walking after dismount: '+alignment);
  if(phone)await p.mouse.up();else await p.keyboard.up('w');
  await p.evaluate(()=>{
   const event=active.events.find(e=>/星鯨|汐白/.test(typeof e.label==='function'?e.label():e.label));
   if(!event)throw Error('Missing campus star whale interaction');
   go(['',event.x,event.z+event.r*.74,0,0]);frame(last+25);
   if(nearby()!==event)throw Error('Unable to reach whale interaction')
  });
  if(phone)await p.tap('#touchInteract');else await p.keyboard.press('e');
  await p.evaluate(()=>{frame(last+25);tideQA.mounted()});
  if(phone)await p.tap('#touchReturn');else await p.keyboard.press('e');
  await p.evaluate(()=>tideQA.landed());
  if(!phone){await start();await p.keyboard.press('f');await p.evaluate(()=>tideQA.landed())}
  await p.evaluate(()=>{
   home();
   for(const [id] of chapters.slice(0,7))journal.stamps[id]=true;
   if(!night)toggleNight();
   frame(last+25)
  });
  await start();
  assert.equal(await p.evaluate(()=>!!riding.finale),true);
  await save('finale',.66);
  await p.evaluate(()=>{
   const origin=riding.origin.clone();riding.age=riding.duration;frame(last+25);
   tideQA.landed();
   if(player.distanceTo(origin)>.01)throw Error('Finale did not return to departure point')
  });
  assert.deepEqual(errors,[]);
  console.log(label,metrics,stroke,'flight, views, return, jump, walking, boarding and finale passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--force_high_performance_gpu']});
 try{for(const phone of [false,true])await check(browser,phone)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
