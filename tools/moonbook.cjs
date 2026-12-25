// Offline puzzle regression and film contact sheet source.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/moonbook');fs.mkdirSync(dir,{recursive:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});
 p.on('console',e=>{if(e.type()==='error'){errs.push(e.text());console.error(e.text())}});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 const ready=async()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:13000});
 await ready();
 const shot=async(name,ms=100)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:94})};
 const pos=async(x,z,yaw,pitch=.02)=>p.evaluate(pt=>go(['',...pt]),[x,z,yaw,pitch]);
 const travel=async i=>{
  const r=await p.evaluate(id=>{
   const e=campus.events.find(a=>a.moonbook===id);
   const points=findTrail(player,e);
   if(!points.length)return 'unreachable '+id;
   // Exercise the same swept path as the guide star at player width.
   for(let j=1;j<points.length;j++){
    for(let k=0;k<=4;k++){
     const o=points[j-1].clone().lerp(points[j],k/4);
     if(blocked(o.x,o.z,terrain(o.x,o.z)+.42,.34))return ['blocked',id,o.toArray()]
    }
   }
   const {x,z}=points.at(-1);
   go(['',x,z,Math.atan2(e.x-x,z-e.z),-.051]);tickZone(0);
   return [nearby()?.moonbook,el('memory').hidden]
  },i);
  assert.deepEqual(r,[i,true]);
 };
 const grade=()=>p.evaluate(()=>journal.state['campus/moonprint']||0);
 const tap=async (id,expected)=>{
  await travel(id);await p.keyboard.press('e');assert.equal(await grade(),expected)
 };
 await p.keyboard.press('o');
 assert.equal(await p.evaluate(()=>inkFoxAway()),false);
 await p.keyboard.press('i');await shot('bookGuide',430);
 await p.locator('#gifts button').filter({hasText:'墨尾書狐'}).click();
 assert.equal(await p.evaluate(()=>trail.dest.moonbook),0);
 await pos(0,-17,0,-.043);await shot('approach',490);
 await tap(2,0);await shot('clue');
 await tap(0,1);await shot('rain',645);
 await tap(0,1);await tap(1,2);await shot('bud',580);
 await p.reload();await ready();assert.equal(await grade(),2);
 await pos(0,-17,0);await p.keyboard.press('Space');
 assert.equal(await p.evaluate(()=>trail.dest.moonbook),2);
 await tap(2,3);await tap(3,3);
 assert.equal(await p.evaluate(()=>riding.title),'借月小城');
 await p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 for(const t of [2,4,7,9.63,11.29,12.75,14.12,15.55,17.5,19.47]){
  await p.evaluate(t=>{riding.age=t},t);
  await shot('page'+t,117)
 }
 await p.keyboard.press('h');
 for(const t of [8.7,11.23,12.75,14.17,15.78,16.7,17.7,19.49]){
  await p.evaluate(t=>{riding.age=t},t);
  await shot('clean'+t,123)
 }
 await p.keyboard.press('h');
 await p.evaluate(()=>{riding.age=riding.duration});await p.waitForFunction(()=>!riding);
 assert.equal(await p.evaluate(()=>nearby()?.moonbook),3);
 await p.keyboard.press('e');assert.equal(await p.evaluate(()=>riding?.title),'借月小城');
 await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>riding),null);
 await p.reload();await ready();
 assert.equal(await p.evaluate(()=>journal.state['campus/moonstory']),true);
 await pos(1.285,-24.75,Math.PI*.5,-.084);await shot('stage',360);
 await p.keyboard.press('v');await pos(3.82,-24.9,Math.PI*.5,-.174);await shot('first',230);
 await p.keyboard.press('h');await pos(4.1,-24.75,1.554,-.173);await shot('full',375);
 await p.keyboard.press('n');await shot('night',1820);
 await pos(0,-32,0,0);await p.waitForTimeout(188);
 assert.equal(await p.evaluate(()=>el('memory').hidden),false);
 await p.keyboard.press('r');await p.keyboard.press('y');await p.keyboard.press('o');
 await p.waitForFunction(()=>inkFriend?.root.visible);
 await shot('friend',1920);
 await p.keyboard.down('w');await shot('walking',939);await p.keyboard.up('w');
 await p.waitForTimeout(510);
 const distance=await p.evaluate(()=>inkFriend.root.position.distanceTo(player));
 assert.ok(distance>.55&&distance<1.9);
 await p.keyboard.press('f');await p.waitForFunction(()=>!inkFriend.root.visible);
 await p.keyboard.press('Escape');await p.waitForFunction(()=>inkFriend.root.visible);
 await p.keyboard.press('p');await p.waitForFunction(()=>!inkFriend.root.visible);
 await p.keyboard.press('p');await p.waitForFunction(()=>inkFriend.root.visible);
 await p.evaluate(()=>transfer('dorm'));await shot('dorm',1200);
 assert.equal(await p.evaluate(()=>inkFriend.zone.id),'dorm');
 await p.reload();await ready();await p.waitForFunction(()=>inkFriend?.root.visible);
 await p.keyboard.press('i');await shot('gifts',510);
 await p.locator('#gifts button').filter({hasText:'墨尾書狐'}).click();
 await p.keyboard.press('Escape');
 await p.waitForFunction(()=>!inkFriend.root.visible);
 assert.equal(await p.evaluate(()=>inkFoxAway()),false);
 assert.deepEqual(errs,[]);
 console.log('Puzzle, hints, paths, film, replay, save, frame, walking companion, portal, riding and camera modes verified.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
