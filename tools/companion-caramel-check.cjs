'use strict';
// Chrome on a local source or Pages preview. Test the same party-free
// encounter using keyboard, a portrait touch display and a failed download.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const lite=new URL(site).searchParams.get('caramel')==='lite';
const dir=path.resolve(__dirname,'../checks/companion-caramel'+(lite?'-lite':''));
fs.mkdirSync(dir,{recursive:true});
async function visit(browser,mode){
 const phone=mode==='phone',fallback=mode==='fallback',errors=[],warnings=[],loads=[];
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1250,height:765},
  isMobile:phone,hasTouch:phone,deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(e.stack));
 page.on('console',m=>{
  if(m.type()==='error'&&/THREE|WebGL/.test(m.text()))errors.push(m.text());
  if(m.type()==='warning'&&m.text().includes('Keeping the original'))warnings.push(m.text())
 });
 page.on('request',r=>{if(/Caramel(?:Lite)?\.glb\b/.test(r.url()))loads.push(r.url())});
 if(fallback)await page.route(/Caramel(?:Lite)?\.glb\b/,r=>r.abort());
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
 });
 const photo=async label=>{
  const jpg=await page.evaluate(()=>{
   renderer.render(scene,camera);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError()!==0)throw Error('WebGL error');
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  });
  fs.writeFileSync(path.join(dir,mode+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 try{
  await page.goto(site+'#visit=sugar&view=caramel',{timeout:120000});
  await page.evaluate(()=>frame(last+20));
  const touch=await page.evaluate(()=>typeof touchTravel==='undefined'?null:touchTravel.enabled);
  if(touch!==null)assert.equal(touch,phone);
  const press=()=>touch?page.locator('#touchInteract').tap():page.keyboard.press('e');
  if(!fallback)await page.waitForFunction(()=>active.root.getObjectByName('Companion:Caramel')?.userData.ready,null,{timeout:40000});
  const data=await page.evaluate(()=>{
   const chef=active.root.getObjectByName('焦糖'),model=chef.getObjectByName('Companion:Caramel');
   const old=chef.getObjectByName('烘焙師'),stars=chef.getObjectsByProperty('name','星糖').filter(s=>s.isGroup);
   const mesh=model.getObjectByProperty('isSkinnedMesh',true);
   const rig=Object.fromEntries(mesh?.skeleton.bones.map(b=>[b.userData.joint,b])||[]);
   function advance(seconds){
    const n=Math.ceil(seconds/.04);
    for(let i=0;i<n;i++){time+=seconds/n;tickZone(seconds/n)}
    chef.updateWorldMatrix(true,true)
   }
   function check(ok,label){if(!ok)throw Error(label)}
   window.qa={advance,check,chef,model,old,stars,rig};
   advance(.83);frame(last+25);
   const maps=[];let tri=0;
   if(mesh)check(mesh.material.customProgramCacheKey().endsWith('-portrait-Caramel'),'Missing portrait');
   model.traverse(o=>{
    if(o.isSkinnedMesh){
     if(o.material.map)maps.push(o.material.map.image.width);
     tri+=o.geometry.index.count/3
    }
   });
   return {id:active.id,first,model:model.userData.ready,old:old.visible,maps,tri,
    bones:Object.keys(rig).length,near:nearby()?.chef||false,
    blocked:blocked(player.x,player.z,player.y+.42,.34)}
  });
  console.log(mode,touch?'#touchInteract':'keyboard',data);await photo('arrival');
  assert(data.id==='sugar'&&data.first&&!data.blocked);
  assert(data.model===!fallback&&data.old===fallback);
  if(!fallback){
   assert(data.bones>=12&&data.maps[0]>=1024);
   assert.equal(data.tri,lite?20018:42278)
  }
  if(!data.near){
   const reached=await page.evaluate(()=>{
    stop();keys.add('KeyW');
    for(let i=0;i<75&&!nearby()?.chef;i++)step(1/60);
    stop();frame(last+33);return nearby()?.chef
   });
   assert.equal(reached,true);
   await photo('near')
  }
  await press();
  await page.evaluate(()=>{
   const {advance,check,stars}=qa;
   advance(.7);check(stars.some(s=>s.visible),'Missing starburst');
   check(nearby().label().includes('0 / 3'),'Unexpected order')
  });
  await photo('greeting');
  if(touch)await page.screenshot({path:path.join(dir,'phone-controls.jpg'),quality:91});
  await page.evaluate(()=>{
   const {advance,check,stars}=qa;
   advance(3.65);check(stars.every(s=>!s.visible),'Stars did not settle');
   journal.state['sugar/rank']=3;
   check(nearby().label()==='和焦糖一起慶祝','Celebration locked')
  });
  await press();
  await page.evaluate(()=>qa.advance(.49));await photo('party');
  if(!fallback){
   const stats=await page.evaluate(()=>{
    const {advance,check,chef,model,rig}=qa;
    const local=o=>chef.worldToLocal(o.getWorldPosition(V()));
    const grip=rig.Grip,spoon=rig.Spoon,bowl=rig.Bowl,cream=rig.Cream,tail=rig.Plume;
    const start=local(tail);
    let stir=0,swing=0,jump=0,raise=0,first=null;
    const s=model.scale.x;
    for(let i=0;i<250;i++){
     advance(.04);
     const p=local(grip),q=local(bowl);
     check(p.distanceTo(local(spoon))<.001,'Detached spoon');
     check(q.distanceTo(local(cream))<.001,'Floating cream');
     jump=Math.max(jump,model.parent.position.y);
     swing=Math.max(swing,local(tail).distanceTo(start));
     const tip=spoon.localToWorld(V(0,-.163,0));
     const relative=bowl.worldToLocal(tip);
     if(i<54)raise=Math.max(raise,relative.y);
     if(i>96){
      first??=relative.clone();
      stir=Math.max(stir,relative.distanceTo(first));
      check(Math.hypot(relative.x,relative.z)<.116&&relative.y<.085&&relative.y>-.018,'Spoon missed the cream')
     }
     if(i%8===0)model.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      for(let k=0;k<o.geometry.attributes.position.count;k+=41){
       const p=chef.worldToLocal(o.getVertexPosition(k,V()).applyMatrix4(o.matrixWorld));
       check(Number.isFinite(p.length())&&p.y>-.05&&p.y<1.3*s,'Invalid vertex')
      }
     })
    }
    return {stir,swing,jump,raise}
   });
   console.log(mode,stats);
   assert(stats.stir>.052&&stats.swing>.042&&stats.jump>.25&&stats.raise>.09);
   await photo('settle');
   await page.evaluate(()=>{transfer('campus');frame(last+28);first=true;transfer('sugar',zones.get('sugar').viewpoints.caramel);frame(last+28)});
   await page.waitForFunction(()=>active.root.getObjectByName('Companion:Caramel')?.userData.ready);
   await page.evaluate(()=>frame(last+30));
   await photo('return')
  }
  assert.equal(loads.length,1);
  assert.equal(path.basename(new URL(loads[0]).pathname),lite?'CaramelLite.glb':'Caramel.glb');
  assert.equal(warnings.some(x=>x.includes('Caramel')),fallback);
  assert.deepEqual(errors,[]);
  console.log(mode,'OK')
 }finally{if(errors.length)console.log(errors);await page.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mode of ['desktop','phone','fallback'])await visit(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
