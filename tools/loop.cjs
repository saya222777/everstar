// A walking circuit uses actual movement and collisions, starting at the fountain.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/loop');fs.mkdirSync(dir,{recursive:true});
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 await p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:14000});
 const shot=async(name,ms=440)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})};
 await shot('start');
 await p.keyboard.press('m');await shot('places');await p.keyboard.press('j');await shot('points');await p.keyboard.press('Escape');
 await p.keyboard.press('h');
 for(const [name,x,z,a,h] of [
  ['stairW',-34,-4,-1.57,.075],['rear',-2,-60,3.01,-.425],['look',-16,-65,3.14159,-.318],
  ['westBridge',-55,-45,0,-.285],['arches',-50,-65,1.5708,-.04],['eastBridge',55,-42,3.14159,.18],['stairE',36,-4,1.57,-.045],
  ['dock',-49,-4,-1.57,-.04],['aerie',48.2,-4,1.57,-.04],['garden',0,-65,0,-.076],
  ['left',-51,-65,2.42,-.242],['right',52,-65,-2.478,-.187]
 ]){
  const state=await p.evaluate(([x,z,a,h])=>{go(['',x,z,a,h]);return [title(),blocked(x,z,player.y+.42,.34),renderer.info.render.triangles,renderer.info.render.calls]},[x,z,a,h]);
  console.log(name,state);await shot(name,265)
 }
 const walk=await p.evaluate(()=>{
  const legs=[];
  go(['',-27,-4,-PI/2,0]);
  for(const [x,z] of [[-55,-4],[-55,-65],[55,-65],[55,-4],[28,-4]]){
   stop();yaw=Math.atan2(x-player.x,player.z-z);
   keys.add('KeyW');keys.add('ShiftLeft');
   let n=0;while(Math.hypot(player.x-x,player.z-z)>.162&&n++<1500)step(1/60);
   legs.push([n,player.toArray().map(v=>+v.toFixed(2))]);
   if(n>=1500)break
  }
  stop();
  const shortcuts=locations.map(([,x,z])=>[x,z,blocked(x,z,terrain(x,z)+.42,.34)]);
  return {legs,shortcuts}
 });
 console.log('Circuit',JSON.stringify(walk));
 assert.ok(walk.legs.length===5&&walk.legs.at(-1)[0]<1500);
 assert.ok(walk.shortcuts.every(a=>!a[2]));
 await p.keyboard.press('h');
 function label(a){return typeof a.label==='function'?a.label():a.label}
 for(const [index,target,name] of [[5,'灑下','swan'],[5,'紙船','paper'],[6,'翻轉沙漏','cascade'],[6,'日晷','sundial'],[7,'摘一顆','fruit'],[7,'餵羽龍','mother'],[7,'用絨羽','birth']]){
  await p.keyboard.press('m');await p.locator('#places button').nth(index).click();
  await p.keyboard.press('j');
  await p.locator('#fieldIndex button').filter({hasText:target}).first().click();
  const valid=await p.evaluate(match=>{
   if(trail){player.copy(trail.path.at(-1));clearTrail()}
   const near=nearby();if(!near)return false;
   yaw=Math.atan2(near.x-player.x,player.z-near.z);pitch=-.17;
   return (typeof near.label==='function'?near.label():near.label).includes(match)
  },target);
  assert.ok(valid,name);await p.keyboard.press('e');await shot(name,930)
 }
 assert.equal(await p.evaluate(()=>journal.state['campus/aerie']),3);
 await p.reload();await p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:14000});
 assert.equal(await p.evaluate(()=>journal.state['campus/aerie']),3);
 assert.deepEqual(errs,[]);
 console.log('All seven perimeter interactions, journal routing, shortcuts and hatchling persistence verified.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

