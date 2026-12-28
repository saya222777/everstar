'use strict';
// node tools/companion-peach-check.cjs <source or published URL>
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const dir=path.resolve(__dirname,'../checks/companion-peach');
fs.mkdirSync(dir,{recursive:true});
async function check(browser,mode){
 const phone=mode==='touch',fallback=mode==='fallback',errors=[],requests=[],warnings=[];
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1160,height:716},isMobile:phone,hasTouch:phone});
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
 p.on('request',r=>{if(r.url().includes('/Peach.glb'))requests.push(r.url())});
 p.on('console',m=>{
  if(m.type()==='warning'&&m.text().includes('original Peach'))warnings.push(m.text());
  if(m.type()==='error'&&/WebGL|THREE/.test(m.text()))errors.push(m.text())
 });
 if(fallback)await p.route('**/Peach.glb*',r=>r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 const press=async()=>phone&&await p.locator('#touchInteract').count()?p.tap('#touchInteract'):p.keyboard.press('e');
 const step=async n=>p.evaluate(n=>{
  for(let i=0;i<n;i++){time+=.04;tickZone(.04)}
  frame(last+32)
 },n);
 const snap=async tag=>{
  const jpg=await p.evaluate(()=>{
   renderer.render(scene,camera);return canvas.toDataURL('image/jpeg',.94).split(',')[1]
  });
  fs.writeFileSync(path.join(dir,mode+'-'+tag+'.jpg'),Buffer.from(jpg,'base64'))
 };
 try{
  await p.goto(site+'#visit=campus&view=peach',{timeout:120000});
  for(const zone of ['campus','station']){
   assert.equal(await p.evaluate(()=>active.id),zone);
   if(zone==='station'){
    await step(1);
    assert.equal(await p.evaluate(()=>!!active.root.getObjectByName('Companion:Peach')),false);
    await p.evaluate(()=>{first=true;go(['',...active.viewpoints.peach],true)})
   }
   await step(1);
   if(!fallback)await p.waitForFunction(()=>active.root.getObjectByName('Companion:Peach')?.userData.ready,null,{timeout:30000});
   else await p.waitForTimeout(200);
   await step(33);
   const state=await p.evaluate(()=>{
    const root=active.root,pet=root.getObjectByName('Companion:Peach'),label=nearby()?.label;
    return {ready:pet?.userData.ready,legacy:root.getObjectByName('站務員 • 桃子')?.visible,
      texture:pet?.getObjectByProperty('isSkinnedMesh',true)?.material?.map?.image.width,
      label:typeof label==='function'?label():label,first,
      blocked:blocked(player.x,player.z,player.y+.42,.34)}
   });
   console.log(mode,zone,state);
   assert(!state.blocked&&state.first);assert.equal(state.ready,!fallback);
   assert.equal(state.legacy,fallback);assert.match(state.label,zone==='campus'?/驛站/:/向桃子選購車票/);
   await snap(zone+'-wave');
   if(!fallback){
    assert(state.texture>=1024);
    await step(65);await snap(zone+'-ticket');
    if(!phone&&zone==='campus'){
     const stats=await p.evaluate(()=>{
      const pet=active.root.getObjectByName('Companion:Peach'),parent=pet.parent;
      const skin=pet.getObjectByProperty('isSkinnedMesh',true),ticket=pet.getObjectByName('星海金票');
      if(!ticket?.isSkinnedMesh||!ticket.geometry.attributes.color)throw Error('Missing ticket');
      const names=['Head','WavePaw','Ticket','TailTip'],vec=V(),mat=new T.Matrix4();
      const targets=names.map(n=>pet.getObjectByName(n)),start=targets.map(b=>b.quaternion.clone());
      const angles=start.map(()=>0),tip=pet.getObjectByName('Ticket');
      let high=-Infinity,low=Infinity,gap=0,near=1,far=0;
      const bound=new T.Box3();
      for(let i=0;i<=160;i++){
       time+=.04;tickZone(.04);parent.updateWorldMatrix(true,true);
       targets.forEach((b,j)=>angles[j]=Math.max(angles[j],b.quaternion.angleTo(start[j])));
       const grip=parent.worldToLocal(tip.getWorldPosition(V()));
       near=Math.min(near,grip.z);far=Math.max(far,grip.z);
       if(i%4)continue;
       for(const mesh of [skin,ticket]){
        mat.copy(parent.matrixWorld).invert().multiply(mesh.matrixWorld);
        let min=Infinity;
        for(let j=0;j<mesh.geometry.attributes.position.count;j++){
         mesh.getVertexPosition(j,vec).applyMatrix4(mat);
         if(mesh===ticket)bound.expandByPoint(vec);
         high=Math.max(high,vec.y);low=Math.min(low,vec.y);
         min=Math.min(min,grip.distanceToSquared(vec))
        }
        gap=Math.max(gap,Math.sqrt(min))
       }
      }
      const gl=renderer.getContext();
      if(gl.isContextLost()||gl.getError())throw Error('WebGL');
      return {angles,low,high,gap,near,far,ticketMin:bound.min.toArray(),ticketMax:bound.max.toArray()}
     });
     console.log('animation',stats);
     assert(stats.low>-.033&&stats.high<1.393,'Counter or sign collision');
     assert(stats.angles.every(a=>a>.10),'Missing joint motion');
     assert(stats.gap<.066&&stats.far-stats.near>.045,'Paw lost the golden ticket');
     assert(stats.ticketMin[1]>.12&&stats.ticketMax[0]<1.103,'Ticket collision');
     await p.evaluate(()=>go(['',6.88,44.09,2.014,-.232],true));await step(39);
     await snap('side');
     await p.evaluate(()=>go(['',...active.viewpoints.peach],true));await step(8)
    }
   }
   await press()
  }
  await p.waitForFunction(()=>!el('atlas').hidden&&!el('rail').hidden,null,{timeout:8000});
  assert.equal(requests.length,fallback?2:1,'Model should be shared by both counters');
  assert.equal(warnings.length,fallback?2:0);assert.deepEqual(errors,[]);
  console.log(mode,'ticket desk passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mode of process.argv[3]?[process.argv[3]]:['desktop','touch','fallback'])await check(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
