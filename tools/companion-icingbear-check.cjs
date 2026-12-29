'use strict';
// node tools/companion-icingbear-check.cjs [URL] [desktop|phone|fallback]
// Enter from the named viewpoint and complete both halves of the recipe.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const dir=path.resolve(__dirname,'../checks/companion-icingbear');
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
 page.on('request',r=>{if(/IcingBear\.glb\b/.test(r.url()))loads.push(r.url())});
 if(fallback)await page.route(/IcingBear\.glb\b/,r=>r.abort());
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
 });
 const photo=async(label,side=false)=>{
  const jpg=await page.evaluate(side=>{
   const view=camera.clone();
   if(side){
    const target=qa.chef.getWorldPosition(V()).add(V(0,1.27,0));
    view.position.copy(target).add(V(2.26,.82,2.34));
    view.lookAt(target);view.zoom=1;view.updateProjectionMatrix()
   }
   renderer.render(scene,view);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError()!==0)throw Error('WebGL error');
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  },side);
  fs.writeFileSync(path.join(dir,mode+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 try{
  await page.goto(site+'#visit=feast&view=icingbear',{timeout:120000});
  await page.evaluate(()=>frame(last+20));
  const touch=await page.evaluate(()=>typeof touchTravel==='undefined'?null:touchTravel.enabled);
  if(touch!==null)assert.equal(touch,phone);
  const press=()=>touch?page.locator('#touchInteract').tap():page.keyboard.press('e');
  const ingredient=async label=>{
   await page.evaluate(label=>{
    const e=active.events.find(e=>(typeof e.label==='function'?e.label():e.label).includes(label));
    const end=findTrail(player,e).at(-1);
    if(!end)throw Error('No route to '+label);
    go(['',end.x,end.z,Math.atan2(e.x-end.x,end.z-e.z),.03],true);
    if(nearby()!==e)throw Error('Wrong action '+label)
   },label);
   await press();
   await page.evaluate(()=>{
    go(['',...active.viewpoints.icingbear],true);
    qa.advance(.72);
    if(!nearby().label().includes('糖霜熊'))throw Error('Failed to return to the counter')
   })
  };
  if(fallback)await page.waitForFunction(()=>active.root.getObjectByName('糖霜熊')?.visible);
  else await page.waitForFunction(()=>active.root.getObjectByName('Companion:IcingBear')?.userData.ready,null,{timeout:40000});
  const data=await page.evaluate(()=>{
   const chef=active.root.getObjectByName('第一口留給你'),model=chef.getObjectByName('Companion:IcingBear');
   const old=chef.getObjectByName('糖霜熊'),winner=active.root.getObjectByName('春釀千層塔');
   const mesh=model.getObjectByProperty('isSkinnedMesh',true);
   const rig=Object.fromEntries(mesh?.skeleton.bones.map(b=>[b.userData.joint,b])||[]);
   function advance(seconds){
    const n=Math.ceil(seconds/.04);
    for(let i=0;i<n;i++){time+=seconds/n;tickZone(seconds/n)}
    chef.updateWorldMatrix(true,true);winner.updateWorldMatrix(true,true)
   }
   function check(ok,label){if(!ok)throw Error(label)}
   window.qa={advance,check,chef,model,old,winner,rig};
   advance(.83);frame(last+25);
   const maps=[];let tri=0;
   model.traverse(o=>{
    if(o.isSkinnedMesh){
     if(o.material.map)maps.push(o.material.map.image.width);
     tri+=o.geometry.index.count/3
    }
   });
   return {id:active.id,first,model:model.userData.ready,old:old.visible,maps,tri,
    bones:Object.keys(rig).length,near:nearby()?.label?.(),blocked:blocked(player.x,player.z,player.y+.42,.34)}
  });
  console.log(mode,touch?'#touchInteract':'keyboard',data);await photo('arrival');
  if(!phone)await photo('side',true);
  assert(data.id==='feast'&&data.first&&!data.blocked);
  assert(data.model===!fallback&&data.old===fallback);
  assert.equal(data.near,'和糖霜熊說話');
  if(!fallback)assert(data.bones>=8&&data.maps[0]>=1024&&data.tri<70000);
  await press();
  await page.evaluate(()=>{
   const {advance,check,winner}=qa;
   advance(.55);
   check(!winner.visible&&journal.state['feast/recipe']===1,'Skipped recipe');
  });
  await ingredient('催開');
  await press();
  await page.evaluate(()=>{
   const {advance,check,winner}=qa;
   advance(.65);
   check(!winner.visible&&journal.state['feast/recipe']===1,'Missing soda');
  });
  await ingredient('調製');
  await press();
  await page.evaluate(()=>{
   const {advance,check,winner}=qa;
   advance(.82);
   check(winner.visible&&journal.state['feast/recipe']===2,'Tower missing');
   check(nearby().label()==='品嚐春釀千層塔','Recipe did not finish')
  });
  await photo('offer');
  if(touch)await page.screenshot({path:path.join(dir,'phone-controls.jpg'),quality:91});
  await page.evaluate(()=>qa.advance(1.75));
  await press();await page.evaluate(()=>qa.advance(.55));await photo('tower');
  if(!fallback){
   const stats=await page.evaluate(()=>{
    const {advance,check,model,winner,rig}=qa;
    const local=o=>model.worldToLocal(o.getWorldPosition(V()));
    const minGap=winner.position.x-1.037;
    let gap=Infinity,travel=0,tilt=0,foot=Infinity,dish=Infinity;
    const start=local(rig.Offer);
    for(let i=0;i<=170;i++){
     advance(.041);
     travel=Math.max(travel,local(rig.Offer).distanceTo(start));
     tilt=Math.max(tilt,Math.abs(rig.Head.rotation.z));
     for(const paw of [rig['PawL'],rig['PawR']]){
      const v=rig.Offer.worldToLocal(paw.getWorldPosition(V()));
      check(Math.abs(v.y+.049)<.02&&Math.abs(v.x)<.157&&Math.abs(v.z)<.1,'Sliding plate')
     }
     if(i%5===0)model.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      for(let k=0;k<o.geometry.attributes.position.count;k+=5){
       const p=o.getVertexPosition(k,V()).applyMatrix4(o.matrixWorld);
       check(Number.isFinite(p.length())&&p.y>.797&&p.y<4.02,'Out of counter');
       foot=Math.min(foot,p.y);
       const bone=o.skeleton.bones[o.geometry.attributes.skinIndex.getX(k)].userData.joint;
       if(bone==='Plate')dish=Math.min(dish,p.y);
       if(p.y<1.367)check(p.z< -16.24&&p.x> -8.38&&p.x< -6.614,'Chef intersects worktop');
       if(p.y<.81)check(Math.hypot(p.x+7.477,p.z+17.221)<.732,'Foot off stool');
       gap=Math.min(gap,minGap-p.x)
      }
     })
    }
    check(foot<.81&&dish>1.367&&dish<1.58,'Feet behind ledge, serving above it');
    return {gap,travel,tilt,foot,dish}
   });
   console.log(mode,stats);
   assert(stats.gap>0&&stats.travel>.026&&stats.tilt>.081);
   await page.evaluate(()=>{transfer('campus');frame(last+28);first=true;transfer('feast',zones.get('feast').viewpoints.icingbear);frame(last+28)});
   await page.waitForFunction(()=>active.root.getObjectByName('Companion:IcingBear')?.userData.ready);
   await page.evaluate(()=>{frame(last+30);qa.check(nearby().label()==='品嚐春釀千層塔','Progress lost')});
   await photo('return')
  }
  assert.equal(loads.length,1);
  assert.equal(warnings.some(x=>x.includes('IcingBear')),fallback);
  assert.deepEqual(errors,[]);
  console.log(mode,'OK')
 }finally{if(errors.length)console.log(errors);await page.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mode of process.argv[3]?[process.argv[3]]:['desktop','phone','fallback'])await visit(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
