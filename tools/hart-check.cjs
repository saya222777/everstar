// Run node tools/build-pages.cjs first, or pass --live to test the published game.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://forest.test/';
const body=live?null:fs.readFileSync(path.join(__dirname,'../checks/pages/index.html'));
const dir=path.join(__dirname,'../checks/hart-test',live?'live':'local');
fs.mkdirSync(dir,{recursive:true});

async function check(browser,phone){
 const label=phone?'touch':'desktop',viewport=phone?{width:390,height:844}:{width:1440,height:864};
 const p=await browser.newPage({viewport,offline:!live,deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 if(!live)await p.route(/^https?:/,r=>r.request().url()===site?r.fulfill({contentType:'text/html; charset=utf-8',body}):r.abort());
 // Advance the game in fixed increments, while leaving the UI and input clock alone.
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
 });
 try{
  const response=await p.goto(site+'#visit=forest&view=stag',{timeout:90000});
  assert.equal(response.status(),200);assert.deepEqual(errors,[]);
  await p.waitForFunction(()=>active.root.getObjectByName('霧庭守月')?.material.map?.image?.width>0);
  const metrics=await p.evaluate(phone=>{
   function verify(ok,reason){if(!ok)throw Error(reason)}
   frame(last+25);
   verify(touchTravel.enabled===phone&&active.id==='forest'&&first,'Wrong arrival');
   const [x,z,a,h]=active.viewpoints.stag,root=active.root,eye=root.getObjectByName('林間之瞳');
   const moon=root.getObjectByName('鹿角之月'),fern=root.getObjectByName('鹿角蕨');
   const leaf=root.getObjectByName('月露新葉');
   verify(Math.hypot(player.x-x,player.z-z,yaw-a,pitch-h)<.001&&!blocked(x,z,terrain(x,z)+.42,.34),'Invalid viewpoint');
   verify(eye&&moon&&!moon.visible&&fern&&!fern.visible&&!journal.stamps.forest,'Expected a fresh forest');
   verify(leaf&&!leaf.visible,'Unexpected leaf at arrival');
   // Reject stale deployments which still display the old separate meshes.
   const stag=root.getObjectByName('白鹿'),skin=stag?.getObjectByName('霧庭守月');
   verify(skin?.isSkinnedMesh&&skin.skeleton.bones.includes(eye)&&skin.skeleton.bones.length===19,'Missing textured hart rig');
   verify(skin.material.map.image.width===(phone?1024:2048)&&!skin.material.map.flipY,'Incorrect hart texture');
   verify(skin.geometry.index.count===43216*3,'Incorrect hart mesh');
   const weights=skin.geometry.attributes.skinWeight;
   for(let i=0;i<weights.count;i++){
    verify(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<1e-6,'Unbalanced skin weights')
   }
   function meshCheck(framed){
    const pt=V(),feet=new Set();
    stag.updateMatrixWorld(true);
    for(let i=0;i<skin.geometry.attributes.position.count;i++){
     skin.getVertexPosition(i,pt);
     verify(Number.isFinite(pt.lengthSq()),'Invalid rig deformation');
     // Four separate dark hooves should touch the island even at full bow.
     if(pt.y<.01){
      const rear=pt.x<-.1;
      feet.add((rear?'hind':'fore')+(pt.z>(rear?-.1:.015)?'L':'R'))
     }
     if(framed){
      pt.applyMatrix4(skin.matrixWorld).project(camera);
      verify(Math.max(Math.abs(pt.x),Math.abs(pt.y),Math.abs(pt.z))<1,'Model clips viewpoint')
     }
    }
    verify(feet.size===4,'Hoof off ground')
   }
   const glance=()=>eye.getWorldPosition(V());
   function advance(seconds){
    const n=Math.ceil(seconds*30);
    for(let i=0;i<n;i++)tickZone(seconds/n);
    const pt=glance();
    verify(Number.isFinite(pt.lengthSq()),'Invalid head position');
    return pt.y
   }
   function draw(){
    renderer.render(scene,camera);
    const gl=renderer.getContext(),{calls,triangles}=renderer.info.render;
    verify(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR&&calls,'WebGL error');
    return {calls,triangles}
   }
   advance(1);const full=draw();meshCheck(true);
   stag.visible=false;const environment=draw();stag.visible=true;
   verify(full.triangles>environment.triangles,'No visible stag mesh');
   const approach=target=>{
    const event=active.events.find(a=>typeof a.label==='function'&&a.label().includes(target));
    verify(event,'No event for '+target);
    const trail=findTrail(player,event);
    verify(trail.length,'Unreachable '+target);
    const end=trail.at(-1);
    go(['',end.x,end.z,Math.atan2(event.x-end.x,end.z-event.z),-.18],true);
    frame(last+25);
    verify(nearby()===event,'Wrong event at '+target)
   };
   function bow(feeding){
    const start=glance().y,low=advance(1.79);
    meshCheck(false);
    verify(start-low>.6,'Neck did not lower');
    verify(!fern.visible,'Offering remained visible');
    verify(leaf.visible===feeding&&moon.visible!==feeding,'Wrong leaf or moon at mid-bow');
    verify((stag.getObjectByName('Jaw').rotation.x>0)===feeding,'Jaw movement during the wrong interaction');
    for(const side of ['L','R']){
     const drop=stag.getObjectByName('Drop.'+side);
     verify(V(0,-1,0).transformDirection(drop.matrixWorld).y<-.97,'Antler jewel is not hanging down')
    }
    if(feeding)verify(leaf.getWorldPosition(V()).distanceTo(glance())<1.2,'Leaf too far from head');
    else verify(eye.scale.y<.2&&stag.getObjectByName('Eye.R').scale.y<.2,'Expected closed eyes during petting');
    return {start,low}
   }
   window.hartQA={root,moon,fern,leaf,eye,advance,draw,approach,bow,meshCheck};
   return {scene:full,stag:{calls:full.calls-environment.calls,triangles:full.triangles-environment.triangles}}
  },phone);
  const save=async name=>{
   const jpg=await p.evaluate(()=>{hartQA.draw();return canvas.toDataURL('image/jpeg',.94).split(',')[1]});
   fs.writeFileSync(path.join(dir,label+'-'+name+'.jpg'),Buffer.from(jpg,'base64'))
  };
  const interact=async target=>{
   await p.evaluate(target=>hartQA.approach(target),target);
   if(phone)await p.tap('#touchInteract');else await p.keyboard.press('e')
  };
  await save('arrival');
  await interact('聽聽樹葉');
  assert.equal(await p.evaluate(()=>!!journal.state['forest/fed']),false);
  for(const [name,bits] of [['日光孢子',2],['月露',3]]){
   await interact('收集'+name);
   assert.equal(await p.evaluate(()=>journal.state['forest/herbs']),bits)
  }
  assert(await p.evaluate(()=>{hartQA.advance(.5);return hartQA.fern.visible&&!hartQA.moon.visible}));
  await interact('獻上鹿角蕨');
  const dip=await p.evaluate(()=>{
   if(!journal.state['forest/fed']||journal.stamps.forest!=='森鹿之印')throw Error('Missing blessing');
   return hartQA.bow(true)
  });
  await save('bow');
  await p.evaluate(low=>{
   const {moon,leaf,advance}=hartQA;
   advance(.95);
   if(leaf.visible||!moon.visible||moon.scale.x<=0||moon.scale.x>=.69)throw Error('Moon reveal timing');
   if(advance(.88)<low+.6||!moon.visible||moon.scale.x<.65)throw Error('Neck or moon did not rise')
  },dip.low);
  await interact('輕撫守護白鹿');
  const pet=await p.evaluate(()=>hartQA.bow(false));
  await save('petting');
  await p.evaluate(low=>{
   if(hartQA.advance(1.83)<low+.6)throw Error('Neck did not recover after petting');
   go(['',...active.viewpoints.stag],true);frame(last+25);hartQA.advance(1.9);
   hartQA.meshCheck(true);
   const center=hartQA.moon.getWorldPosition(V()).project(camera);
   if(!hartQA.moon.visible||Math.max(Math.abs(center.x),Math.abs(center.y),Math.abs(center.z))>=1)throw Error('Moon not in view')
  },pet.low);
  await save('blessing');
  await interact('返回學院');
  await p.evaluate(()=>{
   frame(last+25);
   const {root,eye,moon}=hartQA;
   if(active!==campus||root.visible)throw Error('Forest leaked into campus');
   transfer('forest');frame(last+25);hartQA.draw();
   if(!root.visible||active.root!==root||root.getObjectByName('林間之瞳')!==eye||!moon.visible||hartQA.leaf.visible||
      !active.events.some(a=>a.done?.()&&typeof a.label==='function'&&a.label()==='輕撫守護白鹿'))throw Error('Lost forest state');
   if(!JSON.parse(localStorage.getItem(journalKey)).state['forest/fed'])throw Error('Not saved')
  });
  assert.deepEqual(errors,[]);
  console.log(label,metrics,'bow',dip,'shrines, feeding, petting, moon and travel passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--force_high_performance_gpu']});
 try{for(const phone of [false,true])await check(browser,phone)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
