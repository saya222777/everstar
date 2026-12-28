// Run once on the old rig with --before, then again on the revised rig.
// Add --pages after tools/build-pages.cjs to use the bundled release.
// Compare matching shots in checks/grove/compare.html. No network or save is needed.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'checks','grove');
const before=process.argv.includes('--before'),out=path.join(folder,before?'before':'after');
const entry=process.argv.includes('--pages')?'checks/pages/index.html':'index.html';
const names={agui:'桂雨 • 阿桂',baoyue:'月露 • 抱月'};
// Capture both travel directions, not just the start and end of the gesture.
const poses={
 agui:[['idle',0],['up',.318],['down',.531],['offer',1.366],['rest',2.87]],
 baoyue:[['idle',0],['lift',.318],['bow',1.366],['rest',2.87]]
};
const sides={agui:{front:0,hand:-1.04,cup:1.04},baoyue:{front:0,bottle:.99}};
// Embed both sets of photos so the comparison can be opened on its own.
function compare(files){
 const titles={agui:'阿桂',baoyue:'抱月',idle:'打招呼前',up:'抬手',down:'揮手',
  offer:'遞茶',lift:'舉瓶',bow:'鞠躬',rest:'回到原位',front:'正面',hand:'揮手側',cup:'茶杯側',bottle:'星瓶側'};
 const lead=['agui-down-front','baoyue-bow-front','agui-down-hand','agui-up-cup','baoyue-bow-bottle'];
 const order=[...new Set([...lead,...files])];
 const rows=order.map(id=>{
  const [key,pose,side]=id.split('-'),at=poses[key].find(p=>p[0]===pose)[1];
  const title=[titles[key],titles[pose],titles[side],at.toFixed(3)+' 秒'].join('　·　');
  const images=['before','after'].map((set,i)=>{
   const jpeg=fs.readFileSync(path.join(folder,set,id+'.jpg')).toString('base64');
   return '<figure><figcaption>'+(i?'修正後':'修正前')+'</figcaption><img loading="lazy" alt="'+title+
    '" width="840" height="640" src="data:image/jpeg;base64,'+jpeg+'"></figure>'
  });
  return '<section id="'+id+'"><h2>'+title+'</h2>'+images.join('')+'</section>'
 });
 fs.writeFileSync(path.join(folder,'compare.html'),`<!doctype html>
<html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>暮星學院・菇靈的招呼</title><style>
body{background:#17172a;color:#fff3d8;font:16px system-ui,sans-serif;margin:0 auto 6rem;max-width:1680px}
nav{text-align:center;position:sticky;top:0;z-index:1;background:#34314a;padding:12px}
a{color:#ffdda3;text-underline-offset:4px;padding:6px}
h1,h2{text-align:center;font-weight:500}h1{font-size:24px}h2{font-size:16px;grid-column:1/-1;margin:0 0 4px}
section{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:30px 12px;scroll-margin-top:64px}
figure{margin:0;position:relative}img{display:block;width:100%;height:auto;border-radius:8px}
figcaption{position:absolute;left:8px;top:8px;padding:3px 8px;color:white;background:#181827ce;border-radius:5px}
@media(max-width:650px){section{grid-template-columns:1fr;margin:24px 6px}h2,nav{font-size:14px}}
</style><h1>暮星學院・菇靈的招呼</h1>
<nav><a href="#agui-down-front">阿桂揮手</a><a href="#agui-up-cup">阿桂端茶</a><a href="#baoyue-bow-front">抱月舉瓶</a></nav>
${rows.join('')}</html>`)
}
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:840,height:640}}),errors=[],files=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>{
   const next=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:next(fn)
  });
  await p.goto(pathToFileURL(path.join(root,entry)).href+'#visit=jade&view=agui');
  await p.waitForFunction(names=>Object.values(names).every(n=>active.root.getObjectByName(n)?.material.map),names);
  for(const [key,name] of Object.entries(names)){
   const result=await p.evaluate(([key,name,poses,sides])=>{
    transfer('jade',zones.get('jade').viewpoints[key]);
    const mesh=active.root.getObjectByName(name),e=nearby();
    if(e?.sprite!==(key==='agui'?0:1))throw Error('Wrong greeting');
    const {bones,boneInverses}=mesh.skeleton,h=bones.findIndex(b=>b.name==='head');
    // Inspect the packed attributes actually used by the GPU. The face band
    // sits above the raised fingertips and cork, below the brim. Eyelids
    // are deliberately animated, but the rest must be rigid in head space.
    const {position,skinWeight,skinIndex}=mesh.geometry.attributes;
    const cheeks=[],q=V();
    let leaked=0,checked=0,maxDrift=0;
    for(let i=0;i<position.count;i++){
     q.fromBufferAttribute(position,i);
     if(q.y<=.302||q.y>=.45||q.z<=.05||Math.abs(q.x-.02)>=.21)continue;
     checked++;
     const joints=[0,1,2,3].filter(j=>skinWeight.array[i*4+j])
      .map(j=>bones[skinIndex.array[i*4+j]].name);
     if(joints.some(n=>!['head','eyeL','eyeR'].includes(n)))leaked++;
     if(!joints.some(n=>n.startsWith('eye')))cheeks.push(i)
    }
    // Exclude sparks, pollen and the star burst, which pass across both cheeks.
    fx.visible=actor.visible=contact.visible=false;
    const effects=[];
    active.root.traverse(o=>{if(['霧中花粉','回禮 • 星屑'].includes(o.name))effects.push(o)});
    camera.fov=32;camera.updateProjectionMatrix();
    const frames={},angles=[];
    time=active.elapsed=0;
    function advance(seconds){
     const n=Math.ceil(seconds*60);
     for(let i=0;i<n;i++){
      const dt=seconds/n;
      time+=dt;clockUniform.value=time;tickZone(dt)
     }
    }
    advance(2.12);
    let previous=0;
    for(const [pose,t] of poses){
     if(!previous&&t>0)e.run();
     advance(t-previous);previous=t;
     // Reference the head in bind space so that jumping, nodding and
     // tilting the cap cannot mask sliding between a cheek and a hand.
     mesh.parent.updateWorldMatrix(true,true);
     mesh.updateMatrixWorld(true);
     const frame=new T.Matrix4().multiplyMatrices(bones[h].matrixWorld,boneInverses[h]);
     const toHead=frame.clone().invert().multiply(mesh.matrixWorld);
     for(const i of cheeks){
      const local=mesh.getVertexPosition(i,q).applyMatrix4(toHead);
      maxDrift=Math.max(maxDrift,local.distanceTo(V().fromBufferAttribute(position,i)))
     }
     const origin=V(.025,.313,.054);
     const target=origin.clone().applyMatrix4(frame);
     effects.forEach(o=>o.visible=false);
     for(const [side,a] of Object.entries(sides)){
      camera.position.copy(origin).add(V(Math.sin(a),.032,Math.cos(a))).applyMatrix4(frame);
      camera.up.set(0,1,0).transformDirection(frame);
      camera.lookAt(target);sky.position.copy(camera.position);
      active.beforeDraw?.();renderer.render(scene,camera);
      frames[key+'-'+pose+'-'+side]=canvas.toDataURL('image/jpeg',.96).split(',')[1]
     }
     angles.push([pose,mesh.skeleton.getBoneByName('waveHand')?.rotation.z,
      mesh.skeleton.getBoneByName('gift')?.position.y])
    }
    return {frames,angles,done:e.done(),checked,leaked,maxDrift}
   },[key,name,poses[key],sides[key]]);
   assert.ok(result.done,name+' did not complete the greeting');
   console.log(key,result.angles,'face:',result.checked,'stray influences:',result.leaked,'drift:',result.maxDrift);
   if(!before){
    assert.ok(result.checked>400);
    assert.equal(result.leaked,0);
    assert.ok(result.maxDrift<1e-6,'cheek vertices moved relative to the head');
    assert.ok(result.angles.some(a=>a[2]>result.angles[0][2]+.02),'gift was not lifted');
    if(key==='agui')assert.ok(result.angles[2][1]-result.angles[1][1]>.5,'wave was lost')
   }
   for(const [id,jpg] of Object.entries(result.frames)){
    const bytes=Buffer.from(jpg,'base64');
    assert.ok(bytes.length>9000,id+' rendered blank');
    fs.writeFileSync(path.join(out,id+'.jpg'),bytes);files.push(id)
   }
  }
  assert.deepEqual(errors,[]);
  if(!before&&files.every(id=>fs.existsSync(path.join(folder,'before',id+'.jpg')))){
   compare(files)
  }
  console.log(files.length,'views saved in',out);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
