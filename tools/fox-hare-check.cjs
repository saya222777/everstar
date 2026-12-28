// Deterministic offline encounter QA. Run against source by default, or add
// --pages after building the hosted entry. Requires Playwright and Chrome.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'checks','fox-hare');
const entry=process.argv.includes('--pages')?'checks/pages/index.html':'index.html';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:860,height:660}}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>{
   const next=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)
  });
  await p.goto(pathToFileURL(path.join(root,entry)).href+'#visit=haven&view=yue');
  await p.waitForFunction(()=>active.root.getObjectByName('棉月')?.material.map);
  const shot=async(name,subject,side=0)=>{
   const jpg=await p.evaluate(([subject,side])=>{
    const hare=subject==='hare',pet=hare?active.root.getObjectByName('逐月兔・棉月'):inkFriend.root;
    const target=pet.position.clone(),angle=pet.rotation.y+side;
    target.y+=(hare?.45:.63)*pet.scale.y;
    const dist=(hare?1.61:2.49)*pet.scale.y;
    camera.position.set(target.x+dist*Math.sin(angle),target.y+.082*dist,target.z+dist*Math.cos(angle));
    camera.fov=41;camera.updateProjectionMatrix();camera.lookAt(target);
    sky.position.copy(camera.position);actor.visible=contact.visible=false;
    active.beforeDraw?.();renderer.render(scene,camera);
    return canvas.toDataURL('image/jpeg',.944).split(',')[1]
   },[subject,side]);
   fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(jpg,'base64'))
  };
  const tick=dt=>p.evaluate(dt=>{time+=dt;tickZone(dt)},dt);
  const legs=()=>p.evaluate(()=>{
   const mesh=active.root.getObjectByName('棉月'),v=V();
   mesh.updateWorldMatrix(true,false);
   mesh.parent.updateMatrixWorld(true);
   let min=Infinity;
   for(let j=0;j<mesh.geometry.attributes.position.count;j++)
    min=Math.min(min,mesh.getVertexPosition(j,v).y);
   return min
  });
  await tick(.45);
  const low=await legs();
  await shot('01-flight','hare',1.36);
  await p.evaluate(()=>{
   active.events.find(e=>e.moonBell).run();active.events.find(e=>e.carrot).run();
   for(let j=0;j<82;j++)tickZone(.05);
   active.events.find(e=>e.moonHare).run()
  });
  await tick(.82);
  const seated=await legs();
  assert.ok(low<-.065&&Math.abs(seated)<.01,JSON.stringify({low,seated}));
  await shot('02-smile','hare');
  await tick(.78);
  await shot('03-peek','hare');
  await p.evaluate(()=>{
   transfer('campus',zones.get('campus').spawn);
   first=false;stop();journal.state['campus/moonstory']=journal.state.inkFox=true;
   for(let i=0;i<48;i++){time+=1/60;followInkFox(time,1/60)}
  });
  await p.waitForFunction(()=>inkFriend?.root.visible&&inkFriend.root.getObjectByName('墨尾')?.material.map);
  await p.keyboard.press('Space');
  const advance=frames=>p.evaluate(n=>{
   for(let i=0;i<n;i++){time+=1/60;step(1/60);followInkFox(time,1/60)}
   const o=inkFriend.root,{x,y,z}=o.position;
   const lift=y-terrain(x,z);
   return {lift,shadow:lift+o.scale.y*(inkFriend.footprint.position.y-.019),
    ...Object.fromEntries(['Front.L','Front.R','Back.L','Back.R'].map(k=>[k,o.getObjectByName(k).position.z]))}
  },frames);
  const rising=await advance(13);
  await shot('04-lift','fox',1.3);
  const mid=await advance(8);
  await shot('05-air','fox',1.3);
  const falling=await advance(8);
  await shot('06-reach','fox',1.3);
  const land=await advance(21);
  assert.ok(mid.lift>.65&&land.lift===0);
  for(const state of [rising,mid,falling,land])assert.ok(Math.abs(state.shadow)<.0001);
  for(const side of ['L','R']){
   assert.ok(falling['Back.'+side]-rising['Back.'+side]>.09);
   assert.ok(land['Front.'+side]-mid['Front.'+side]>.03)
  }
  assert.deepEqual(errors,[]);
  console.log('Fox and hare OK',entry,{low,seated,lift:mid.lift})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
