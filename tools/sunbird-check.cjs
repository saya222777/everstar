// node tools/build-pages.cjs && node tools/sunbird-check.cjs [--compare | --classic]
// An isolated local visit, with the balance puzzle solved only in the test.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const base=path.resolve(__dirname,'../checks'),dir=path.join(base,'sunbird-test');
fs.mkdirSync(dir,{recursive:true});
async function check(b,phone,classic){
 const viewport=phone?{width:390,height:844}:{width:1440,height:864};
 const label=(classic?'classic-':'')+(phone?'phone':'desktop');
 const page=await b.newPage({viewport,isMobile:phone,hasTouch:phone,offline:true,deviceScaleFactor:phone?2:1});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,410))});
 page.on('websocket',()=>errors.push('Unexpected network request'));
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 try{
  const url=pathToFileURL(path.join(base,'pages','index.html'));
  if(classic)url.searchParams.set('sunbird','classic');
  await page.goto(url.href,{timeout:90000});
  const metrics=await page.evaluate(classic=>{
   const test=(ok,why)=>{if(!ok)throw Error(why)};
   journal.stamps.dungeon='無聲鐘印';journal.state['solarium/bridge']=true;
   transfer('solarium',zones.get('solarium').viewpoints?.bird||[4.2,-22.26,-.749,-.397]);
   first=true;frame(last+32);
   test(!blocked(player.x,player.z,player.y+.42,.34)&&nearby()?.bird,'Perch unreachable');
   const bird=active.root.getObjectByName('太陽神鳥'),tips=active.root.getObjectByName('金翎・翼尖光芒');
   test(bird?.userData.sunbird===(classic?'classic':'tripo'),'Unexpected sunbird model');
   const skins=[],pt=V(),inverse=bird.matrixWorld.clone().invert();
   bird.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)});
   const dial=bird.getObjectByName('日晷'),hand=bird.getObjectByName('日晷時針');
   test(hand?.isBone,'Missing dial index');
   test(skins.length===(classic?1:4),'Incorrect number of skinned meshes');
   const bones=skins.map(m=>m.skeleton.bones.length);
   if(classic)test(bones[0]===36,'Wrong classic rig');
   else{
    test(dial?.skeleton.bones.includes(hand)&&dial.parent.parent.name==='Breast','Loose dial');
    test(new Set(skins.map(m=>m.skeleton)).size===4,'Wings and dial must articulate independently')
   }
   let floor=Infinity,triangles=0;
   for(const mesh of skins){
    const {position,skinWeight:w}=mesh.geometry.attributes;
    triangles+=mesh.geometry.index.count/3;
    for(let i=0;i<position.count;i++){
     test(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.0001,'Invalid skin weight');
     mesh.getVertexPosition(i,pt).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse);
     test(Number.isFinite(pt.lengthSq()),'Invalid posed vertex');
     if(Math.hypot(pt.x,pt.z)<2.1)floor=Math.min(pt.y,floor)
    }
   }
   test(Math.abs(floor)<.053,'Talons above or below perch by '+floor);
   const get=name=>bird.getObjectByName(name),head=get(classic?'隼首':'Head');
   const eyes=(classic?['琥珀眼1','琥珀眼-1']:['Eye.L','Eye.R']).map(get);
   const startAngle=hand.rotation.z;
   let blink=false;
   for(let i=0;i<130;i++){tickZone(1/30);if(eyes.every(eye=>eye.scale.y<.24))blink=true}
   test(blink&&head.rotation.x>.05,'No blink or greeting');
   test(hand.rotation.z<startAngle-.9,'Dial is stationary');
   if(Math.abs(player.x)>2)test(head.rotation.y*Math.sign(player.x)>.166,'No gaze');
   const origin=player.clone(),heading=yaw;
   function sweep(){
    test(riding&&hasSunCrown()&&sunCrown.visible&&!first,'Flight did not start');
    const low=[Infinity,Infinity],high=[-Infinity,-Infinity];
    let edge=0;
    const chest=[],coast=[],breast=get('Breast');
    for(let j=0;j<236;j++){
     if(j<12)tickZone(.1);
     riding.age=.2*j;updateRide(0);camera.updateMatrixWorld(true);
     test(Math.abs(hand.rotation.z-sunbirdDialAngle(active.elapsed*4.451/TAU))<1e-6,'Dial reset during flight');
     const full=j>=10&&j<=225,verify=full&&j%40===0;
     const gap=[Infinity,Infinity];
     if(full){
      test(tips.visible&&tips.children.length===2,'Missing wingtip flares');
      inverse.copy(bird.matrixWorld).invert();
      if(!classic){
       if(j>=20&&j<35)chest.push(breast.getWorldPosition(pt).applyMatrix4(inverse).y);
       if(j>=153&&j<=174)coast.push(pt.copy(tips.children[0].position).applyMatrix4(inverse).y)
      }
      for(let k=0;k<2;k++){
       pt.copy(tips.children[k].position).applyMatrix4(inverse);
       test((k?pt.x:-pt.x)>3.2,'Wings crossed at '+riding.age);
       low[k]=Math.min(low[k],pt.y);high[k]=Math.max(high[k],pt.y)
      }
     }
     for(const mesh of skins){
      const n=mesh.geometry.attributes.position.count;
      for(let i=0;i<n;i+=verify?1:47){
       mesh.getVertexPosition(i,pt).applyMatrix4(mesh.matrixWorld);
       if(verify)for(let k=0;k<2;k++)gap[k]=Math.min(gap[k],pt.distanceTo(tips.children[k].position));
       pt.project(camera);edge=Math.max(edge,Math.abs(pt.x),Math.abs(pt.y))
      }
     }
     if(verify)test(Math.max(...gap)<.16,'Detached wingtip flares at '+riding.age+'s: '+gap)
    }
    const stroke=high.map((y,k)=>y-low[k]);
    if(!classic){
     test(Math.max(...chest)-Math.min(...chest)>.37,'No body motion during powered flight');
     test(Math.max(...coast)-Math.min(...coast)<.5,'No glide during descent');
     // At a known path station the root should not cancel the breast heave.
     riding.age=4.78;updateRide(0);
     test(Math.abs(bird.position.y-11.851)<.001,'Unexpected vertical offset on flight path')
    }
    test(Math.min(...stroke)>3.6,'Wing stroke too small: '+stroke);
    test(edge<1.003,'Cropped wing at '+edge);
    return {edge,stroke}
   }
   function shot(t){
    if(t!==null)riding.age=t;
    frame(last+25);
    const gl=renderer.getContext();
    test(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL error');
    return canvas.toDataURL('image/jpeg',.95).split(',')[1]
   }
   function homeAgain(){
    frame(last+25);
    test(Math.abs(hand.rotation.z-sunbirdDialAngle(active.elapsed*4.451/TAU))<1e-6,'Dial reset on landing');
    test(!riding&&first&&player.distanceTo(origin)<.01&&Math.abs(yaw-heading)<.001,'Landing error');
    test(!tips.visible&&hasSunCrown()&&sunCrown.visible,'Bad state after landing')
   }
   window.solarTest={shot,sweep,homeAgain,ready:()=>skins.every(m=>m===dial||m.material.map?.image?.width>0)};
   return {bones,triangles,floor}
  },classic);
  if(!classic)await page.waitForFunction(()=>solarTest.ready(),null,{polling:100,timeout:35000});
  const shot=async(name,t=null)=>{
   const jpg=await page.evaluate(t=>solarTest.shot(t),t);
   fs.writeFileSync(path.join(dir,label+'-'+name+'.jpg'),Buffer.from(jpg,'base64'))
  };
  const go=()=>phone?page.tap('#touchInteract'):page.keyboard.press('e');
  const view=()=>phone?page.tap('#touchView'):page.keyboard.press('v');
  await shot('gate');await go();
  const sweep=await page.evaluate(()=>solarTest.sweep());
  await shot('takeoff',1.73);await shot('glide',2.7);await shot('train',13.14);
  if(!classic)await shot('coast',31.59);
  await view();assert(await page.evaluate(()=>first));await shot('first',16.72);
  if(phone)await page.tap('#touchReturn');else await page.keyboard.press('Escape');
  await page.evaluate(()=>solarTest.homeAgain());
  if(!phone){
   await page.keyboard.press('u');assert(await page.evaluate(()=>!sunCrown.visible));
   await page.keyboard.press('u');assert(await page.evaluate(()=>sunCrown.visible))
  }
  await go();
  await page.evaluate(()=>{riding.age=riding.duration;frame(last+25);solarTest.homeAgain()});
  assert.deepEqual(errors,[]);console.log(label,metrics,sweep,'blink, greeting, flight, view, crown, return and landing passed')
 }finally{await page.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 const versions=process.argv.includes('--compare')?[false,true]:[process.argv.includes('--classic')];
 try{for(const classic of versions)for(const phone of [false,true])await check(b,phone,classic)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
