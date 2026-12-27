// Verify 澄霄 in the hosted build. Run node tools/build-pages.cjs first.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const checks=path.join(__dirname,'../checks');
const site=pathToFileURL(path.join(checks,'pages/index.html')).href;
const out=path.join(checks,'jade-rig');
fs.mkdirSync(out,{recursive:true});

async function run(b,phone){
 const name=phone?'touch':'desktop';
 const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},
  isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1,offline:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
 p.on('websocket',()=>errors.push('Unexpected network'));
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 try{
  await p.goto(site+'#visit=jade&view=dragon',{timeout:90000});assert.deepEqual(errors,[]);
  const stats=await p.evaluate(phone=>{
   const verify=(ok,why)=>{if(!ok)throw Error(why)};
   function draw(){frame(last+32)}
   draw();
   verify(active.id==='jade'&&touchTravel.enabled===phone&&first,'Wrong arrival');
   verify(!blocked(player.x,player.z,player.y+.42,.34),'Blocked viewpoint');
   const root=scene.getObjectByName('澄霄'),skin=root.getObjectByName('澄霄・流光鱗');
   const eyes=root.getObjectsByProperty('name','星海龍瞳').filter(o=>o.isGroup);
   const star=root.getObjectByName('落星'),bones=skin.skeleton.bones;
   verify(bones.length===61&&bones.filter(b=>b.name==='腕').length===4,'Missing joints');
   verify(eyes.length===2&&eyes.every(o=>o.visible)&&!star.visible,'Wrong resting expression');
   const w=skin.geometry.attributes.skinWeight,p=V(),weights=new T.Vector4();
   for(let i=0;i<w.count;i++){
    weights.fromBufferAttribute(w,i);
    const sum=weights.x+weights.y+weights.z+weights.w;
    verify(Math.abs(sum-1)<.0001,'Invalid skin weight at '+i)
   }
   function pose(){
    root.updateMatrixWorld(true);
    for(let i=0;i<w.count;i+=11){
     skin.getVertexPosition(i,p);
     verify(Number.isFinite(p.lengthSq())&&p.length()<65,'Detached skin at '+i)
    }
    const gl=renderer.getContext();
    verify(!gl.isContextLost()&&gl.getError()===0,'Lost WebGL context')
   }
   const poseAtEntrance=()=>go(['',...active.viewpoints.dragon],true);
   const near=key=>{
    const a=active.events.find(e=>e[key]);
    go(['',a.x,a.z+(key==='dragon'?.91:1.72),0,-.149],true);draw();
    verify(nearby()===a,'Unreachable '+key)
   };
   let calls=0,triangles=0;
   root.traverseVisible(o=>{
    if(o.isMesh){calls++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1)}
   });
   pose();
   const wrist=bones.find(b=>b.name==='腕'),joint=wrist.quaternion.clone();
   const picture=()=>{renderer.render(scene,camera);return canvas.toDataURL('image/jpeg',.94).split(',')[1]};
   window.jadeQA={root,eyes,star,skin,near,pose,draw,poseAtEntrance,picture,verify,wrist,joint};
   return {bones:bones.length,calls,triangles}
  },phone);
  const shot=async label=>{
   const data=await p.evaluate(()=>jadeQA.picture());
   fs.writeFileSync(path.join(out,name+'-'+label+'.jpg'),Buffer.from(data,'base64'))
  };
  const interact=()=>phone?p.tap('#touchInteract'):p.keyboard.press('e');
  await shot('welcome');
  await p.evaluate(()=>jadeQA.near('petDragon'));await interact();
  await p.evaluate(()=>{
   const {poseAtEntrance,pose,draw,verify,wrist,joint,eyes,star}=jadeQA;
   poseAtEntrance();active.elapsed+=1.64;draw();pose();
   verify(star.visible&&eyes.every(o=>!o.visible),'Star or smile missing');
   verify(wrist.quaternion.angleTo(joint)>.01,'Stationary wrist')
  });
  await shot('star');
  await p.evaluate(()=>{
   const {verify,star,draw,near}=jadeQA;
   active.elapsed+=4.5;draw();verify(!star.visible,'Star never faded');
   near('dragon');interact();verify(!riding,'Bypassed offerings');
   for(const id of ['jade/dew','jade/spore','jade/bloom'])journal.state[id]=true;
   draw()
  });
  await interact();
  await p.evaluate(()=>{
   const {verify,draw,pose}=jadeQA;
   verify(riding?.title==='乘龍入月','Cannot start flight');
   first=false;
   for(const age of [1,7,15,28,38,43]){riding.age=age;draw();pose()}
  });
  await shot('flight');
  await p.evaluate(()=>{
   const {skin,draw,verify,root}=jadeQA;
   const here=riding.origin.clone();
   riding.age=riding.duration;draw();
   verify(!riding&&here.distanceTo(player)<.01&&courtDragon.activeFriend(),'Bad dismount');
   home();draw();time+=.686;draw();
   verify(root.visible&&root.scale.x<.105&&root.scale.x>.095&&skin.skeleton.bones.length===61,'Missing companion');
   courtDragon.toggle();draw();verify(!root.visible,'Companion did not hide');
   courtDragon.toggle();draw();verify(root.visible,'Companion did not return')
  });
  assert.deepEqual(errors,[]);
  console.log(name,stats,'dragon viewpoint, skin, falling star, flight and companion passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await run(browser,phone)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
