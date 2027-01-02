// Local source server or Pages preview: node tools/companion-garden-check.cjs <origin>
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const dir=path.join(__dirname,'../checks/companion-garden');
fs.mkdirSync(dir,{recursive:true});

async function check(browser,phone,id,key){
 const tag=(phone?'touch':'wide')+'-'+id+'-',errors=[];
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:780},
  isMobile:phone,hasTouch:phone,deviceScaleFactor:1});
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())});
 try{
  await p.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
  });
  await p.goto(site+'#visit='+id+'&view='+(id==='forest'?'stag':'moth'));
  await p.waitForFunction(key=>active.root.getObjectByName('Companion:'+key)?.userData.ready,key,{polling:100});
  const stats=await p.evaluate(key=>{
   frame(last+25);
   const zone=active.root,model=zone.getObjectByName('Companion:'+key);
   const byName=name=>zone.getObjectByName(name),part=name=>model.getObjectByName(name);
   function check(ok,reason){if(!ok)throw Error(reason)}
   check(first&&!blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34),'Blocked viewpoint');
   check(!model.parent.children[0].visible,'Duplicate fallback');
   function advance(seconds){
    const n=Math.ceil(seconds*30);
    for(let i=0;i<n;i++)tickZone(seconds/n);
    model.parent.updateWorldMatrix(true,true)
   }
   function interact(text){
    const a=active.events.find(e=>typeof e.label==='function'&&e.label().includes(text));
    check(a,'Missing '+text);a.run()
   }
   function photo(view=camera){
    renderer.render(scene,view);
    const gl=renderer.getContext();
    check(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL error');
    return canvas.toDataURL('image/jpeg',.94).split(',')[1]
   }
   let maps=0,triangles=0;
   model.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    triangles+=o.geometry.index.count/3;
    if(o.material.map?.image?.width>0)maps++
   });
   check(maps>=3,'Missing textures');
   advance(.675);
   window.qa={byName,part,advance,interact,photo,check,model};
   return {maps,triangles}
  },key);
  const save=async name=>{
   const data=await p.evaluate(()=>qa.photo());
   fs.writeFileSync(path.join(dir,tag+name+'.jpg'),Buffer.from(data,'base64'))
  };
  if(id==='forest'){
   await save('arrival');
   const metrics=await p.evaluate(()=>{
    const {byName,part,advance,interact,check}=qa;
    const head=part('Head'),skin=part('WarmHart'),moon=byName('鹿角之月'),leaf=byName('月露新葉');
    const start=head.getWorldPosition(V()).y;
    // Check both halves of each bow. Sliding the neck relative to the
    // chest used to collapse the throat almost completely in profile.
    const neck=part('Neck'),base=neck.position.clone(),top=head.position.clone();
    qa.bow=()=>{
     for(let i=0;i<54;i++){
      advance(1.79/54);
      check(neck.position.distanceTo(base)<.00001&&head.position.distanceTo(top)<.00001,'Neck joint displaced');
      check(V(0,-1,0).transformDirection(part('Pendant').matrixWorld).y<-.98,'Pendant tilted with the chest')
     }
    };
    check(!moon.visible&&part('Moon').scale.x<.01,'Early moon');
    interact('收集日光孢子');interact('收集月露');advance(.3);
    check(byName('鹿角蕨').visible,'Missing fern');
    interact('獻上鹿角蕨');qa.bow();
    const low=head.getWorldPosition(V()).y;
    const drops=['DropL','DropR'].map(name=>V(0,-1,0).transformDirection(part(name).matrixWorld).y);
    check(drops.every(y=>y<-.96),'Tilted antler drops');
    check(leaf.visible&&leaf.getWorldPosition(V()).distanceTo(head.getWorldPosition(V()))<1,'Missing leaf');
    check(skin.morphTargetInfluences[1]>0,'Missing bite');
    check(journal.stamps.forest==='森鹿之印','Missing stamp');
    return {start,low,drops}
   });
   await save('offering');
   await p.evaluate(()=>{
    const {byName,part,advance,interact,check}=qa;
    qa.bow();advance(.41);
    check(byName('鹿角之月').visible&&part('Moon').scale.x>.98&&!byName('月露新葉').visible,'Moon reveal');
    interact('輕撫守護白鹿');qa.bow();
    check(part('Head').getWorldPosition(V()).y<3.6,'Missing petting bow');
    check(part('WarmHart').morphTargetInfluences[0]>.99&&part('WarmHart').morphTargetInfluences[1]===0,'Petting expression')
   });
   await save('petting');
   const profile=await p.evaluate(()=>{
    const view=camera.clone();
    view.position.set(6.65,4.32,-4.75);
    view.lookAt(.31,3.16,-4.19);view.fov=view.aspect<.8?61:46;view.updateProjectionMatrix();
    return qa.photo(view)
   });
   fs.writeFileSync(path.join(dir,tag+'petting-profile.jpg'),Buffer.from(profile,'base64'));
   await p.evaluate(()=>{qa.bow();qa.advance(.21)});
   await save('blessing');
   console.log(tag,stats,metrics);
   assert(metrics.start-metrics.low>.6,'Neck not lowering')
  }else{
   await p.evaluate(()=>{
    const {byName,part,advance,interact,check}=qa;
    const moth=byName('月露蛾');
    const beds=byName('月露溫室・混植花徑'),rain=byName('紫藤落瓣');
    check(beds?.visible&&beds.children.some(o=>o.isMesh&&o.geometry.index.count),'Missing mixed beds');
    check(rain?.isInstancedMesh&&rain.count>0,'Missing wisteria petals');
    const layers=[];
    active.root.traverse(o=>{if(o.isMesh&&o.name==='眠月芙蕖・花輪')layers.push(o)});
    check(layers.length===4&&layers.every(o=>o.material.map&&o.morphTargetInfluences[0]>.99),'Expected closed lotus');
    check(!moth.visible,'Moth before bloom');
    const gems=byName('盛露盤・日蜜與夜露');
    const verifyGem=(i,side)=>{
     const pose=new T.Matrix4(),colour=new T.Color();
     gems.getMatrixAt(i,pose);gems.getColorAt(i,colour);
     check(pose.elements[12]*side>0&&(colour.b-colour.r)*side>0,'Swapped ingredient crystals')
    };
    check(!gems.visible&&gems.count===0,'Crystals before gathering');
    interact('收集夜露');advance(.1);
    check(gems.visible&&gems.count===1,'Missing night dew');verifyGem(0,1);
    interact('收集日蜜');advance(.1);
    check(gems.count===2,'Missing sun nectar');verifyGem(0,-1);verifyGem(1,1);
    for(let i=0;i<3;i++)interact('將月鏡轉向滿月');
    interact('催開眠月芙蕖');advance(1);
    check(layers[0].morphTargetInfluences[0]<layers[3].morphTargetInfluences[0],'Petals should open from outside in');
    advance(2);
    check(layers.every(o=>o.morphTargetInfluences[0]<.01),'Lotus did not finish opening');
    check(gems.visible&&gems.count===2,'Crystals lost after flowering');
    check(moth.visible&&moth.scale.x>.9,'Moth did not emerge');
    const angle=part('ForeL').quaternion.clone();
    advance(.187);
    check(angle.angleTo(part('ForeL').quaternion)>.01,'Stiff wings')
   });
   await save('emergence');
   await p.evaluate(()=>qa.advance(.29));
   await save('greeting');
   await p.evaluate(()=>{
    const {byName,advance,interact,check}=qa;
    interact('邀月露蛾共舞');advance(1.58);
    check(byName('月露蛾').position.x>5.4,'Missing figure-eight flight');
    active.root.traverse(o=>{if(o.isPoints&&o.geometry.attributes.position.count===323)qa.ink=o});
    check(qa.ink?.visible&&qa.ink.geometry.attributes.position.getX(320)>5.4,'Water trace')
   });
   await save('dance');
   await p.evaluate(()=>qa.advance(4.84));
   await save('trace');
   await p.evaluate(()=>{qa.advance(2);qa.check(!qa.ink.visible,'Trace did not dissolve')});
   console.log(tag,stats)
  }
  assert.deepEqual(errors,[])
 }finally{
  if(errors.length)console.warn(errors);
  await p.close()
 }
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const phone of [false,true])for(const [id,key] of [['forest','WarmHart'],['glasshouse','DewMoth']]){
   await check(browser,phone,id,key)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
