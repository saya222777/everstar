// Run after node tools/build-pages.cjs. The tests use fresh, isolated browser data.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://fox.test/';
const body=live?null:fs.readFileSync(path.join(__dirname,'../checks/pages/index.html'));
const out=path.join(__dirname,'../checks/fox-test',live?'live':'local');
fs.mkdirSync(out,{recursive:true});
async function check(browser,phone){
 const label=phone?'touch':'desktop',viewport=phone?{width:390,height:844}:{width:1440,height:864};
 const p=await browser.newPage({viewport,offline:!live,isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('websocket',()=>errors.push('Unexpected network connection'));
 if(!live)await p.route(/^https?:/,r=>r.request().url()===site?r.fulfill({contentType:'text/html; charset=utf-8',body}):r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 const wait=()=>p.waitForFunction(()=>!!active.root.getObjectByName('藍圍巾小狐狸')?.material.map?.image?.width,null,{polling:100,timeout:35000});
 const interact=()=>phone?p.tap('#touchInteract'):p.keyboard.press('e');
 const save=async(name,delta=0)=>{
  const data=await p.evaluate(dt=>{
   const f=window.foxTest;
   f.advance(dt);f.validate();
   renderer.render(scene,camera);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR||!renderer.info.render.calls)throw Error('WebGL error');
   return canvas.toDataURL('image/jpeg',.94).split(',')[1]
  },delta);
  fs.writeFileSync(path.join(out,label+'-'+name+'.jpg'),Buffer.from(data,'base64'))
 };
 try{
  const response=await p.goto(site+'#visit=express&view=tea',{timeout:90000});
  assert.equal(response.status(),200);assert.deepEqual(errors,[]);await wait();
  const metrics=await p.evaluate(phone=>{
   function verify(ok,msg){if(!ok)throw Error(msg)}
   function atTea(){
    verify(active.id==='express'&&first,'Wrong tea viewpoint');
    verify(!blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34),'Tea viewpoint blocked');
    verify(nearby()?.label==='與小乘客分享下午茶','Tea interaction out of range')
   }
   frame(last+25);atTea();
   verify(!journal.state['express/tea'],'Expected a new journey');
   const mesh=active.root.getObjectByName('藍圍巾小狐狸');
   verify(mesh.isSkinnedMesh&&mesh.skeleton.bones.length===13,'Missing fox rig');
   verify(mesh.material.map.image.width>=(phone?1024:2048)&&!mesh.material.map.flipY,'Fox texture not decoded');
   const bone=name=>mesh.skeleton.getBoneByName(name);
   function validate(){
    verify(active.root.getObjectByName('藍圍巾小狐狸')===mesh,'Skin is not shared');
    mesh.parent.updateMatrixWorld(true);
    const v=V(),pos=mesh.geometry.getAttribute('position'),weights=mesh.geometry.getAttribute('skinWeight');
    let min=Infinity;
    for(let i=0;i<pos.count;i++){
     const total=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i);
     verify(Math.abs(total-1)<1e-4,'Bad bone weights');
     mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
     verify(Number.isFinite(v.lengthSq()),'Invalid vertex');
     min=Math.min(min,v.y);
    }
    const base=active.id==='station'?2.86:.653;
    verify(Math.abs(min-base)<.035,'Ground contact lost '+min)
   }
   function advance(seconds){
    while(seconds>1/30){time+=1/30;tickZone(1/30);seconds-=1/30}
    frame(last+seconds*1000)
   }
   function face(){
    const nose=bone('Nose').getWorldPosition(V());
    return {height:nose.y,open:bone('Eye.L').scale.y,yaw:bone('Head').rotation.y}
   }
   window.foxTest={mesh,validate,advance,face,atTea};
   return {bones:mesh.skeleton.bones.length,triangles:mesh.geometry.index.count/3,texture:mesh.material.map.image.width}
  },phone);
  await save('nap',.46);
  const before=await p.evaluate(()=>foxTest.face());assert(before.open<.21);
  await interact();await save('sniff',1.08);
  const sniff=await p.evaluate(()=>foxTest.face());
  assert(sniff.height-before.height>.054,'Tea failed to lift the head');
  assert(sniff.yaw>.17,'Did not turn toward the tea');
  await save('awake',2.05);
  assert(await p.evaluate(()=>journal.state['express/tea']&&foxTest.face().open>.25),'Did not wake');
  await interact();await save('second-cup',1.13);
  assert((await p.evaluate(()=>foxTest.face())).yaw>.17,'Did not smell the second cup');
  await p.evaluate(()=>{
   const cameraPose=zones.get('station').viewpoints.luggage;
   transfer('station',cameraPose);first=true;frame(last+25);
   if(blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34))throw Error('Luggage view blocked')
  });
  await save('luggage',1);
  assert((await p.evaluate(()=>foxTest.face())).open<.21,'The platform fox should nap');
  await p.evaluate(()=>{
   transfer('express',zones.get('express').viewpoints.tea);frame(last+25);foxTest.atTea();foxTest.validate()
  });
  await save('return',.55);
  await p.reload({timeout:90000});await wait();
  assert(await p.evaluate(()=>{
   frame(last+25);
   const mesh=active.root.getObjectByName('藍圍巾小狐狸');
   return journal.state['express/tea']&&mesh.skeleton.getBoneByName('Eye.L').scale.y>.25
  }),'Tea preference missing on reload');
  assert.deepEqual(errors,[]);
  console.log(label,metrics,'tea, repeated sniff, luggage, shared skin and reload passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await check(browser,phone)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
