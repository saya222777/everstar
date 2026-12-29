'use strict';
// Exercise the same passenger at the platform and on the moving train.
// The seed and notebook are confined to the temporary browser context.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const base=process.argv.find(s=>s.startsWith('http'))||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-bluefox');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,mode){
 const touch=mode==='touch',fallback=mode==='fallback',errors=[],warnings=[];
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1120,height:760},
   hasTouch:touch,isMobile:touch});
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{
  if(m.type()==='warning'&&m.text().includes('star for BlueFox'))warnings.push(m.text());
  if(m.type()==='error'&&/WebGL|THREE/.test(m.text()))errors.push(m.text())
 });
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 if(fallback)await p.route('**/BlueFox.glb*',r=>r.abort());
 async function start(){
  await p.waitForFunction(()=>active.id==='express'&&!!active.root.getObjectByName('Companion star')?.material.map?.image?.width);
  if(fallback)await p.waitForFunction(()=>active.root.getObjectByName('Companion star')?.visible);
  else await p.waitForFunction(()=>active.root.getObjectByName('Companion:BlueFox')?.userData.ready,null,{timeout:45000});
  await p.evaluate(fallback=>{
   const star=active.root.getObjectByName('Companion star');
   const model=active.root.getObjectByName('Companion:BlueFox');
   if(active.root.getObjectByName('藍圍巾小狐狸'))throw Error('Retired model still present');
   if(!star.isSprite||star.visible!==fallback)throw Error('Incorrect loading marker');
   const mesh=model.getObjectByProperty('isSkinnedMesh',true);
   if(fallback){
    if(mesh||model.userData.ready)throw Error('Unexpected model');
    window.foxTrip={advance,sample(){
     if(!star.visible||!Number.isFinite(star.getWorldPosition(V()).y))throw Error('Marker unavailable');
     if(active.id==='express'&&nearby()?.label!=='與小乘客分享下午茶')throw Error('Lost interaction');
     return {tea:!!journal.state['express/tea']}
    }};
    return
   }
   const rig=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.userData.joint||b.name,b]));
   if(!mesh.material.map||mesh.material.map.image.width<1024)throw Error('Missing atlas');
   function advance(t){
    for(;t>1/30;t-=1/30){time+=1/30;tickZone(1/30)}
    frame(last+1000*t)
   }
   function sample(){
    if(active.root.getObjectByName('Companion:BlueFox')!==model)throw Error('Different fox');
    if(blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34))throw Error('Viewpoint blocked');
    if(active.id==='express'&&nearby()?.label!=='與小乘客分享下午茶')throw Error('Tea out of range');
    mesh.updateWorldMatrix(true,true);
    const base=active.id==='station'?2.861:.653;
    let bottom=Infinity;
    const v=V(),pos=mesh.geometry.getAttribute('position'),weight=mesh.geometry.getAttribute('skinWeight');
    for(let i=0;i<pos.count;i++){
     const w=weight.getX(i)+weight.getY(i)+weight.getZ(i)+weight.getW(i);
     if(Math.abs(w-1)>.001)throw Error('Invalid skin');
     mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
     if(!Number.isFinite(v.lengthSq()))throw Error('Invalid vertex');
     bottom=Math.min(bottom,v.y-base)
    }
    if(Math.abs(bottom)>.022)throw Error('Fox lost contact at '+bottom);
    const eye=model.userData.eyes.x;
    const vHead=rig.Head.rotation;
    return {height:rig.Nose.getWorldPosition(V()).y,eye,yaw:vHead.y,
     ears:[rig['Ear.L'].rotation.z,rig['Ear.R'].rotation.z],tip:rig.Tip.rotation.z,
     chest:rig.Chest.scale.y,texture:mesh.material.map.image.width,bones:mesh.skeleton.bones.length,
     tea:!!journal.state['express/tea'],floor:bottom}
   }
   window.foxTrip={advance,sample,rig}
  },fallback)
 }
 async function snap(label,t=.033){
  const {data,pose}=await p.evaluate(t=>{
   const {advance,sample}=foxTrip;
   advance(t);
   renderer.render(scene,camera);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
   return {data:canvas.toDataURL('image/jpeg',.948).split(',')[1],pose:sample()}
  },t);
  fs.writeFileSync(path.join(out,mode+'-'+label+'.jpg'),Buffer.from(data,'base64'));
  console.log(mode,label,JSON.stringify(pose));return pose
 }
 const tea=async()=>{
  if(touch&&await p.locator('#touchInteract').count()){
   await p.tap('#touchInteract');console.log(mode,'tapped tea')
  }else await p.keyboard.press('e')
 };
 try{
  await p.goto(base+'#visit=express&view=bluefox',{timeout:130000});
  await start();
  const nap=await snap('nap',.48);
  if(fallback){
   assert(!nap.tea);await tea();assert((await snap('offering',1.3)).tea);
   await p.evaluate(()=>{transfer('station',zones.get('station').viewpoints.bluefox);first=true});
   await snap('luggage',.53);
   assert.equal(warnings.length,1);assert.deepEqual(errors,[]);console.log(mode,'OK');return
  }
  assert(!nap.tea&&nap.eye<.21);
  await tea();
  const first=await snap('sniff',1.08);
  const second=await snap('second-sniff',.64);
  const awake=await snap('awake',1.39);
  assert(awake.tea&&awake.eye>.46&&awake.height>nap.height+.047&&first.yaw>.125);
  assert(Math.abs(first.tip-nap.tip)>.004||Math.abs(awake.tip-nap.tip)>.004);
  assert(first.ears.every((v,k)=>Math.abs(v-awake.ears[k])>.001||Math.abs(v-nap.ears[k])>.001));
  assert(Math.abs(first.chest-second.chest)>.0002);
  await tea();assert((await snap('again',1.08)).yaw>.125);
  await p.evaluate(()=>{transfer('station',zones.get('station').viewpoints.bluefox);first=true});
  assert((await snap('luggage',1.011)).eye<.21);
  await p.evaluate(()=>{transfer('express',zones.get('express').viewpoints.bluefox);first=true});
  assert((await snap('return',.75)).tea);
  if(!fallback){
   await p.reload({timeout:130000});await start();
   const persisted=await snap('persisted',.89);assert(persisted.tea&&persisted.eye>.25)
  }
  assert.equal(warnings.length>0,fallback);
  assert.deepEqual(errors,[]);console.log(mode,'OK')
 }finally{if(errors.length)console.error(errors);await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 console.log('Testing',base);
 const modes=process.argv.slice(2).filter(x=>['desktop','touch','fallback'].includes(x));
 try{for(const mode of modes.length?modes:['desktop','touch','fallback'])await visit(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
