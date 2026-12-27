// node tools/build-pages.cjs && node tools/sunbird-check.cjs
// An isolated local visit, with the balance puzzle solved only in the test.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const base=path.resolve(__dirname,'../checks'),dir=path.join(base,'sunbird-test');
fs.mkdirSync(dir,{recursive:true});
async function check(b,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:864},label=phone?'phone':'desktop';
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
  await page.goto(pathToFileURL(path.join(base,'pages','index.html')).href,{timeout:90000});
  const metrics=await page.evaluate(()=>{
   const test=(ok,why)=>{if(!ok)throw Error(why)};
   journal.stamps.dungeon='無聲鐘印';journal.state['solarium/bridge']=true;
   transfer('solarium',zones.get('solarium').viewpoints?.bird||[4.2,-22.26,-.749,-.397]);
   first=true;frame(last+32);
   test(!blocked(player.x,player.z,player.y+.42,.34)&&nearby()?.bird,'Perch unreachable');
   const bird=active.root.getObjectByName('太陽神鳥'),mesh=bird.getObjectByName('金翎');
   test(mesh?.isSkinnedMesh&&mesh.skeleton.bones.length===36,'Wrong sunbird');
   const pt=V(),n=mesh.geometry.attributes.position.count;
   let floor=1e3;
   for(let i=0;i<n;i++){
    mesh.getVertexPosition(i,pt);
    test(Number.isFinite(pt.lengthSq()),'Invalid skin weight');
    floor=Math.min(pt.y,floor)
   }
   test(Math.abs(floor)<.053,'Floating talons');
   const get=name=>bird.getObjectByName(name),head=get('隼首'),eye=get('琥珀眼1');
   let blink=false;
   for(let i=0;i<130;i++){tickZone(1/30);if(eye.scale.y<.24)blink=true}
   test(blink&&head.rotation.x>.05,'No blink or greeting');
   if(Math.abs(player.x)>2)test(head.rotation.y*Math.sign(player.x)>.166,'No gaze');
   const origin=player.clone(),heading=yaw;
   function sweep(){
    test(riding&&hasSunCrown()&&sunCrown.visible&&!first,'Flight did not start');
    let edge=0,low=30,high=-30;
    for(let j=0;j<236;j++){
     riding.age=.2*j;updateRide(0);camera.updateMatrixWorld(true);
     const amplitude=get('翼根1').rotation.z;
     low=Math.min(low,amplitude);high=Math.max(high,amplitude);
     for(let i=0;i<n;i+=47){
      mesh.getVertexPosition(i,pt).applyMatrix4(mesh.matrixWorld).project(camera);
      edge=Math.max(edge,Math.abs(pt.x),Math.abs(pt.y))
     }
    }
    test(high-low>.82,'Wing stroke too small');
    test(edge<1.003,'Cropped wing at '+edge);
    return {edge,stroke:high-low}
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
    test(!riding&&first&&player.distanceTo(origin)<.01&&Math.abs(yaw-heading)<.001,'Landing error')
   }
   window.solarTest={shot,sweep,homeAgain};
   return {bones:mesh.skeleton.bones.length,triangles:mesh.geometry.index.count/3}
  });
  const shot=async(name,t=null)=>{
   const jpg=await page.evaluate(t=>solarTest.shot(t),t);
   fs.writeFileSync(path.join(dir,label+'-'+name+'.jpg'),Buffer.from(jpg,'base64'))
  };
  const go=()=>phone?page.tap('#touchInteract'):page.keyboard.press('e');
  const view=()=>phone?page.tap('#touchView'):page.keyboard.press('v');
  await shot('gate');await go();
  const sweep=await page.evaluate(()=>solarTest.sweep());
  await shot('takeoff',1.73);await shot('glide',2.7);await shot('train',13.14);
  await view();assert(await page.evaluate(()=>first));await shot('first',16.72);
  if(phone)await page.tap('#touchReturn');else await page.keyboard.press('Escape');
  await page.evaluate(()=>solarTest.homeAgain());await go();
  await page.evaluate(()=>{riding.age=riding.duration;frame(last+25);solarTest.homeAgain()});
  assert.deepEqual(errors,[]);console.log(label,metrics,sweep,'blink, greeting, flight, view, crown, return and landing passed')
 }finally{await page.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const phone of [false,true])await check(b,phone)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
