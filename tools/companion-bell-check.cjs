'use strict';
// node tools/companion-bell-check.cjs [source or Pages URL] [--desktop|--touch|--fallback]
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv.slice(2).find(s=>/^https?:/.test(s))||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-bell');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,mode){
 const touch=mode==='touch',fallback=mode==='fallback',errors=[],hits=[];
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1200,height:750},isMobile:touch,hasTouch:touch});
 const deer=/\/BellDeer\.glb(?:\?|$)/;
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.on('console',m=>{if(/shader error|failed to compile|webgl.*invalid/i.test(m.text()))errors.push(m.text())});
 p.on('request',r=>{if(deer.test(r.url()))hits.push(r.url())});
 if(fallback)await p.route(deer,r=>r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 let touchControls=false;
 const input=async(key,button)=>touchControls?p.tap(button):p.keyboard.press(key);
 const interact=()=>input('e','#touchInteract'),toggle=()=>input('v','#touchView');
 const shoot=async(label,view=null)=>{
  const jpg=await p.evaluate(view=>{
   const c=camera.clone();
   if(view){
    const {sled}=window.bellTest,[at,offset,fov]=view;
    const pos=sled.localToWorld(V(...at));
    c.position.copy(pos).add(V(...offset).applyQuaternion(sled.quaternion));c.lookAt(pos);
    c.fov=fov;c.zoom=1;c.updateProjectionMatrix()
   }
   renderer.render(scene,c);return canvas.toDataURL('image/jpeg',.93).split(',')[1]
  },view);
  fs.writeFileSync(path.join(out,mode+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 const stepTo=t=>p.evaluate(t=>{
  const elapsed=t-riding.age;
  if(elapsed<0)throw Error('Backwards ride sample');
  // Advance scene and ride together while rendering only selected frames.
  let dt=elapsed;
  while(dt>.065){window.bellTest.next(1/30);dt-=1/30}
  frame(last+1000*dt);
  const {sled,q}=window.bellTest;
  return {age:riding?.age,first,altitude:sled.position.y,turn:sled.quaternion.angleTo(q)}
 },t);
 const checkStation=async name=>{
  const placement=await p.evaluate(k=>{
   if(k==='sleigh')go(['',...active.viewpoints.sleigh],true);
   frame(last+32);
   const label=nearby()?.label;
   return [active.id,blocked(player.x,player.z,player.y+.42,.34),typeof label==='function'?label():label]
  },name);
  console.log(mode,name,placement);
  assert.equal(placement[0],'frost');assert(!placement[1]);
  assert.match(placement[2],name==='sleigh'?/搭上鈴鹿飛車/:/向鈴鹿打招呼/)
 };
 try{
  await p.goto(base+'#visit=frost&view=bells',{timeout:120000});
  if(touch){
   touchControls=await p.locator('#touchInteract').count()>0;
   if(!touchControls){
    assert(await p.locator('script[src="src/play.js"]').count(),'Missing Pages touch controls');
    console.log('Local source uses keyboard in portrait. Run against Pages to test touch controls.')
   }
  }
  await checkStation('bells');
  if(fallback)await p.waitForFunction(()=>active.root.getObjectByName('馴鹿・絨毛與轡飾')?.visible);
  else await p.waitForFunction(()=>{
   const roots=active.root.getObjectsByProperty('name','Companion:BellDeer');
   return roots.length===2&&roots.every(o=>o.userData.ready)
  },null,{timeout:40000});
  const info=await p.evaluate(fallback=>{
   frame(last+44);
   const sled=active.root.getObjectByName('星鈴雪橇');
   function next(dt){time+=dt;tickZone(dt);updateRide(dt)}
   const actors=sled.getObjectsByProperty('name','Companion:BellDeer');
   const seen=[];sled.traverseVisible(o=>seen.push(o));
   const legacy=seen.filter(o=>o.isGroup&&o.name==='馴鹿・絨毛與轡飾');
   const original=sled.position.clone(),q=sled.quaternion.clone();
   window.bellTest={sled,original,q,next};
   if(fallback)return {legacy:legacy.length,ready:actors.filter(o=>o.userData.ready).length};
   const meshes=actors.map(o=>o.getObjectsByProperty('isSkinnedMesh',true).find(m=>m.material.map&&seen.includes(m)));
   for(const actor of actors){
    const bells=actor.getObjectsByProperty('isSkinnedMesh',true).filter(m=>m.material.name==='Starbell'&&seen.includes(m));
    if(bells.length!==1||bells[0].material.map||!bells[0].material.vertexColors)throw Error('Missing independently coloured bell');
    const bell=bells[0],{skinIndex,skinWeight}=bell.geometry.attributes;
    const joint=bell.skeleton.bones.findIndex(b=>(b.userData.joint||b.name)==='Bell');
    for(let i=0;i<skinIndex.count;i++){
     if(skinIndex.getX(i)!==joint||skinWeight.getX(i)!==1)throw Error('Bell must move rigidly with its hanger');
    }
   }
   // Sample vertices weighted to each hoof, not just joint rotations. The
   // local trajectory must also change when the whole sleigh is moving.
   const probes=meshes.map(mesh=>{
    const bones=mesh.skeleton.bones,{skinIndex,skinWeight}=mesh.geometry.attributes;
    return ['ForeHoofL','ForeHoofR','HindHoofL','HindHoofR'].map(name=>{
     const id=bones.findIndex(b=>(b.userData.joint||b.name)===name);
     const ids=[];
     for(let j=0;j<skinIndex.count;j++)for(let k=0;k<skinIndex.itemSize;k++){
      if(skinIndex.getComponent(j,k)===id&&skinWeight.getComponent(j,k)>.32){ids.push(j);break}
     }
     if(!ids.length)throw Error('Missing weighted hoof '+name);
     const samples=Array.from({length:Math.min(24,ids.length)},(_,i)=>ids[Math.floor(i*ids.length/Math.min(24,ids.length))]);
     return ()=>{const point=V();for(const j of samples)point.add(mesh.getVertexPosition(j,V()));
      return point.multiplyScalar(1/samples.length).applyMatrix4(mesh.matrixWorld)}
    })
   });
   window.bellTest.pose=()=>{
    sled.updateMatrixWorld(true);
    const inv=sled.matrixWorld.clone().invert();
    return probes.flat().map(read=>read().applyMatrix4(inv).toArray())
   };
   return {legacy:legacy.length,count:meshes.length,
    bones:meshes.map(m=>m.skeleton.bones.length),texture:meshes[0].material.map.image.width,
    shared:meshes[0].material.map===meshes[1].material.map,
    independent:meshes[0].skeleton!==meshes[1].skeleton&&meshes[0].skeleton.bones[0]!==meshes[1].skeleton.bones[0]}
  },fallback);
  console.log(mode,info);
  if(fallback)assert.deepEqual(info,{legacy:2,ready:0});
  else assert(info.count===2&&info.legacy===0&&info.shared&&info.independent&&info.bones.every(n=>n>=19)&&info.texture>=512);
  assert.deepEqual(errors,[]);
  await shoot('arrival');
  if(!touch)await shoot('pair',[[0,1.61,-5.88],[.5,.4,-6.32],39]);
  await interact();
  assert.match(await p.locator('#toast').textContent(),/鈴鹿/);
  await p.evaluate(()=>{for(let i=0;i<19;i++)window.bellTest.next(1/30);frame(last+32)});
  await shoot('greeting');
  await checkStation('sleigh');
  await shoot('board');
  if(await p.evaluate(()=>first))await toggle();
  const origin=await p.evaluate(()=>player.toArray());
  await interact();assert(await p.evaluate(()=>riding?.sleigh));
  const current=await stepTo(.74);assert(!current.first&&current.altitude>0);
  await shoot('launch');
  const stride=async(label,count,minimum)=>{
   if(fallback)return;
   const {reach,split}=await p.evaluate(n=>{
    const {pose,next}=window.bellTest;
    const samples=[];
    for(let i=0;i<n;i++){next(1/40);samples.push(pose())}
    const range=a=>Math.max(...a)-Math.min(...a);
    const reach=Array.from({length:8},(_,i)=>range(samples.map(f=>f[i][2])));
    const split=Array.from({length:4},(_,i)=>range(samples.map(f=>f[i*2][2]-f[i*2+1][2])));
    return {reach,split}
   },count);
   console.log(mode,label,Math.min(...reach),Math.min(...split));
   assert(reach.every(v=>v>minimum)&&split.every(v=>v>.08),'Stiff or paired legs')
  };
  await stride('lift',28,.12);
  const bank=await stepTo(4.28);assert(bank.altitude>current.altitude&&bank.turn>.45);
  await shoot('bank');
  await toggle();assert((await stepTo(5.37)).first);await shoot('seat');await toggle();
  assert(!(await stepTo(11.09)).first);
  await shoot('flight');
  await stride('cruise',55,.24);
  assert((await stepTo(17.36)).altitude>12);
  if(!touch){
   await shoot('side',[ [0,1.73,-5.53],[-7.05,.18,-4.3],35 ]);
   await shoot('team',[ [0,1.47,-2.92],[-10.6,.86,-5.97],38 ]);
   await stepTo(17.66);await shoot('reach',[ [0,1.73,-5.55],[7.16,.11,-4.34],35 ])
  }
  const duration=await p.evaluate(()=>riding.duration);
  assert((await stepTo(duration-.54)).altitude<2);await shoot('landing');
  await stepTo(duration+.012);
  const reset=()=>p.evaluate(()=>{
   const {original,q,sled}=window.bellTest;
   return !riding&&!document.body.classList.contains('riding')&&sled.position.distanceTo(original)<.001&&sled.quaternion.angleTo(q)<.001
  });
  assert(await reset());assert.deepEqual(await p.evaluate(()=>player.toArray()),origin);
  await interact();await stepTo(2.17);await input('Escape','#touchReturn');
  assert(await reset());assert.deepEqual(await p.evaluate(()=>player.toArray()),origin);
  assert.equal(hits.length,1,'Both reindeer should use a single model download');
  assert.deepEqual(errors,[]);console.log(mode,'passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const modes=['desktop','touch','fallback'],selected=modes.filter(s=>process.argv.includes('--'+s));
 try{for(const mode of selected.length?selected:modes)await visit(browser,mode)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
