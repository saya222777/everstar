'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8394/',dir=path.resolve(__dirname,'../checks/companion-dawn');
fs.mkdirSync(dir,{recursive:true});
async function visit(b,mode){
 const touch=mode==='touch',fail=mode==='fallback',errors=[],hits=[];
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1100,height:686},hasTouch:touch,isMobile:touch});
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('console',m=>{if(/shader error|failed to compile/i.test(m.text()))errors.push(m.text())});
 p.on('request',r=>{if(/(DawnMother|CloudCandy)\.glb/.test(r.url()))hits.push(r.url())});
 if(fail)await p.route(/(DawnMother|CloudCandy)\.glb/,r=>r.abort());
 await p.addInitScript(()=>{const next=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)});
 const press=async()=>touch&&await p.locator('#touchInteract').count()?p.tap('#touchInteract'):p.keyboard.press('e');
 const shot=async(name,seconds=.03,offset)=>{const buf=await p.evaluate(([sec,offset])=>{
  for(let i=1;i<sec*30;i++){time+=1/30;tickZone(1/30)}
  frame(last+33);
  const c=camera.clone();
  if(offset){
   const root=scene.getObjectByName(offset[0]);
   const pos=root.getWorldPosition(V());pos.y+=offset[1];c.zoom=1;
   c.position.copy(pos).add(V(...offset.slice(2)));c.lookAt(pos);c.updateProjectionMatrix()
  }
  renderer.render(scene,c);
  return canvas.toDataURL('image/jpeg',.91).split(',')[1]
 },[seconds,offset]);fs.writeFileSync(path.join(dir,mode+'-'+name+'.jpg'),Buffer.from(buf,'base64'))};
 const near=async key=>{const d=await p.evaluate(k=>{
  if(k)go(['',...campus.viewpoints[k]],true);
  frame(last+35);const lab=nearby()?.label;
  return [player.x,player.z,blocked(player.x,player.z,player.y+.42,.34),typeof lab==='function'?lab():lab]
 },key);console.log(mode,key,d);return d};
 const wait=async k=>{
  if(fail)await p.waitForFunction(k=>scene.getObjectByName('Companion:'+k)?.parent.children.some(o=>o.visible&&o.name!=='Companion:'+k),k);
  else await p.waitForFunction(k=>scene.getObjectByName('Companion:'+k)?.userData.ready,k,{timeout:30000});
  return p.evaluate(k=>{
   frame(last+35);
   const r=scene.getObjectByName('Companion:'+k);
   return [r.userData.ready,r.children.length,r.parent.children.filter(o=>o.visible).length,
    r.getObjectByProperty('isSkinnedMesh',true)?.skeleton.bones.length||0]
  },k)
 };
 try{
  await p.goto(base+'#visit=campus&view=dawnmother',{timeout:120000});
  const entry=await near();
  const a=await wait('DawnMother');
  for(const [k,name] of [['duoli','朵栗'],['meibing','莓餅']]){
   const sibling=await wait(name);assert.equal(sibling[0],!fail);
   if(!fail){assert.equal(sibling[3],19);assert.equal(sibling[2],1)}
   const pos=await near(k);assert(!pos[2],'blocked viewpoint '+k);
   await shot(k,1.26)
  }
  const family=await near('featherfamily');assert(!family[2]);
  await shot('family',.08);
  await near('dawnmother');
  await shot('mother',.72);if(!touch)await shot('wings',.1,['曦羽媽媽',1.78,-3.04,.28,-2.23]);
  const fruit=await near('sunfruit');await shot('orchard');await press();
  const feed=await near('dawnmother');await press();
  await shot('fruit',1.49);
  const egg=await near('cloudcandy');const c=await wait('CloudCandy');
  await press();await shot('hatch',.83);await shot('baby',1.37);
  const nest=await near();await press();await shot('flight',2.27,['雲糖',.94,2.08,.31,2.221]);
  await shot('turn',2.02,['雲糖',.94,2.35,.65,-1.87]);
  await shot('returned',4.9);
  console.log('rigs',a,c,'files',hits.length);
  for(const [row,re]of [[entry,/羽龍媽媽/],[fruit,/摘一顆/],[feed,/餵羽龍媽媽/],[egg,/用絨羽/],[nest,/陪雲糖/]]){
   assert.match(row[3],re);assert(!row[2])
  }
  assert.equal(a[0],!fail);assert.equal(c[0],!fail);
  if(!fail){assert.equal(a[3],14);assert.equal(c[3],19);assert.equal(a[2],1);assert.equal(c[2],1)}
  if(!fail){
   const independent=await p.evaluate(()=>{
    const bodies=['朵栗','莓餅','CloudCandy'].map(n=>{
     const asset=scene.getObjectByName('Companion:'+n);
     return asset.getObjectsByProperty('isSkinnedMesh',true).find(mesh=>mesh.material.map)
    });
    const [l,r,baby]=bodies;
    return [new Set(bodies.map(o=>o.skeleton)).size,new Set(bodies.map(o=>o.material)).size,
     new Set(bodies.map(o=>o.material.map)).size,l.geometry===r.geometry,l.geometry!==baby.geometry,
     l.skeleton.getBoneByName('Head')!==r.skeleton.getBoneByName('Head')]
   });
   assert.deepEqual(independent,[3,3,1,true,true,true])
  }
  assert.equal(hits.length,2);
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 for(let m of ['desktop','touch','fallback'])await visit(b,m)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
