'use strict';
// node tools/companion-chestnut-check.cjs [URL]
// Verify both the painted rig and the local teacher kept for failed downloads.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-chestnut');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,mode){
 const phone=mode==='touch',fallback=mode==='fallback',errors=[],warnings=[];
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1216,height:760},
   hasTouch:phone,isMobile:phone});
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{
  if(m.type()==='warning'&&m.text().includes('original Chestnut'))warnings.push(m.text());
  if(m.type()==='error'&&/WebGL|THREE/.test(m.text()))errors.push(m.text())
 });
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 if(fallback)await p.route('**/Chestnut.glb*',r=>r.abort());
 const snap=async (name,side=0)=>{
  const buf=await p.evaluate(side=>{
   const view=camera.clone();
   if(side){
    view.position.set(side*3.83,3.05,-8.267);
    view.lookAt(0,3.47,-9.43);view.fov=43;view.updateProjectionMatrix()
   }
   renderer.render(scene,view);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
   return canvas.toDataURL('image/jpeg',.94).split(',')[1]
  },side);
  fs.writeFileSync(path.join(out,mode+'-'+name+'.jpg'),Buffer.from(buf,'base64'))
 };
 try{
  await p.goto(base+'#visit=elixir&view=chestnut',{timeout:140000});
  await p.waitForFunction(()=>active?.id==='elixir'&&active.root.getObjectByName('Companion:Chestnut'));
  if(fallback)await p.waitForFunction(()=>active.root.getObjectByName('栗博士 • 栗色小爪')?.visible);
  else await p.waitForFunction(()=>active.root.getObjectByName('Companion:Chestnut').userData.ready,null,{timeout:35000});
  const start=await p.evaluate(()=>{
   frame(last+30);
   const actor=active.root.getObjectByName('Companion:Chestnut');
   const old=active.root.getObjectByName('栗博士 • 栗色小爪');
   const maps=[];
   actor.traverse(o=>{if(o.isSkinnedMesh&&o.material.map)maps.push(o.material.map.image.width)});
   return {maps,first,ready:actor.userData.ready,legacy:old.visible,
    label:nearby()?.label,blocked:blocked(player.x,player.z,player.y+.42,.34)}
  });
  console.log(mode,start);await snap('arrival');
  assert.ok(start.first&&!start.blocked&&start.label==='請教栗博士');
  assert.equal(start.ready,!fallback);assert.equal(start.legacy,fallback);
  if(!fallback)assert.ok(start.maps.some(v=>v>=1024));
  if(phone&&await p.locator('#touchInteract').count()){
   await p.tap('#touchInteract');console.log('tapped lesson')
  }
  else await p.keyboard.press('e');
  assert.ok(await p.evaluate(()=>journal.state['elixir/lesson']));
  if(!fallback){
   const movement=await p.evaluate(()=>{
    const model=active.root.getObjectByName('Companion:Chestnut');
    const rig=model.getObjectByProperty('isSkinnedMesh',true).skeleton.bones;
    const get=name=>rig.find(b=>b.userData.joint===name);
    const lamp=model.getObjectByName('栗博士 • 星火');
    const {StarCore,Head,Spectacles,Wand}=Object.fromEntries(rig.map(b=>[b.userData.joint,b]));
    if(!lamp||Spectacles.parent!==Head||StarCore.parent!==Wand)throw Error('Missing accessories');
    const frames=Spectacles.position.clone(),pin=get('Grip').worldToLocal(Wand.getWorldPosition(V()));
    const parts=['Head','Cord','Fringe','Wand','LeftWing','RightWing','Jaw'].map(name=>{
     const bone=get(name);return {bone,q:bone.quaternion.clone(),range:0}
    });
    function advance(n){
     for(let i=0;i<n;i++){
      time+=1/30;tickZone(1/30);
      model.updateWorldMatrix(true,true);
      if(lamp.getWorldPosition(V()).distanceTo(StarCore.getWorldPosition(V()))>.001)throw Error('Detached star');
      if(frames.distanceTo(Spectacles.position)>.0001)throw Error('Slipping glasses');
      if(get('Grip').worldToLocal(Wand.getWorldPosition(V())).distanceTo(pin)>.0001)throw Error('Slipping wand');
      for(const p of parts)p.range=Math.max(p.range,p.q.angleTo(p.bone.quaternion))
     }
    }
    window.owlAdvance=advance;
    advance(85);return parts.map(p=>[p.bone.userData.joint,p.range])
   });
   console.log(mode,movement);await snap('teaching');
   if(!phone){await snap('glasses',1);await snap('cap',-1)}
   assert(movement.every(([,delta])=>delta>.02&&delta<1.9));
   await p.evaluate(()=>owlAdvance(51));await snap('wand');
   await p.evaluate(()=>owlAdvance(49));await snap('rest');
   if(phone){
    const before=await p.evaluate(()=>camera.zoom);
    if(await p.locator('#touchView').count())await p.tap('#touchView');
    else await p.evaluate(()=>viewSwitch());
    const zoom=[before,await p.evaluate(()=>{frame(last+33);return camera.zoom})];
    console.log('change of view',zoom);
    assert.ok(zoom[0]<.7);assert.equal(zoom[1],1)
   }
  }
  assert.equal(warnings.length>0,fallback);
  assert.deepEqual(errors,[]);
  console.log(mode,'OK')
 }finally{if(errors.length)console.error(errors);await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const mode of ['desktop','touch','fallback'])await visit(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
