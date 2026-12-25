// Exercise the real flight controls and compare the model's world-space
// forward vector to its movement, including the half-turn that used to fail.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const site=process.argv.includes('--live'),single=process.argv.includes('--solo');
const url=site?'https://saya222777.github.io/everstar/':
 pathToFileURL(path.resolve(__dirname,single?'../暮星學院.html':'../checks/pages/index.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const p=await b.newPage({offline:!site,viewport:{width:1280,height:720}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('websocket',()=>errors.push('unexpected network connection'));
  await p.goto(url,{timeout:90000});
  await p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:50000});
  await p.evaluate(()=>{
   // This is a fresh, isolated test browser. Unlock both flights before loading their zones.
   for(const k of ['jade/dew','jade/spore','jade/bloom','solarium/bridge'])journal.state[k]=true;
   journal.stamps.dungeon=true
  });
  for(const [id,z,key] of [['jade',-20,'e'],['solarium',-22,'e'],['campus',36,'f'],['campus',36,'g']]){
   for(const exit of ['escape','complete']){
    const angle=exit==='escape'?Math.PI:-Math.PI;
    await p.evaluate(([id,z,angle])=>{first=false;transfer(id,[0,z,angle,0])},[id,z,angle]);
    await p.keyboard.press(key);
    const ride=await p.evaluate(()=>{
     if(!riding)throw Error('Flight was not started');
     riding.age=riding.duration*.46;updateRide(.016);
     return riding.title
    });
    await p.mouse.move(490,300);await p.mouse.down();await p.mouse.move(785,260,{steps:3});await p.mouse.up();
    assert(await p.evaluate(()=>Math.abs(yaw-riding.yaw)>.5),'Flight camera never turned');
    if(exit==='escape')await p.keyboard.press('Escape');
    else await p.evaluate(()=>{riding.age=riding.duration});
    await p.waitForFunction(()=>!riding);
    assert(await p.evaluate(([z,a])=>Math.abs(player.z-z)<.01&&Math.abs(yaw-a)<.001,[z,angle]),ride+' origin');
    await p.keyboard.down('w');
    try{
     await p.waitForFunction(z=>player.z>z+1.15,z,{timeout:5000});
     const alignment=await p.evaluate(()=>{
      const front=V(0,0,-1).applyQuaternion(actor.getWorldQuaternion(new T.Quaternion()));
      return front.dot(speed.clone().normalize())
     });
     assert(alignment>.995,ride+' '+exit+' forward alignment '+alignment)
    }finally{await p.keyboard.up('w')}
   }
   console.log(id,key,'passed Escape and natural landing with a rotated camera')
  }
  const count=await p.evaluate(()=>{
   let n=0;
   for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI*.67,-Math.PI*.75,Math.PI,-Math.PI,3.9*Math.PI]){
    go(['',0,36,angle,0]);startRide();updateRide(.12);endRide();
    for(const code of ['KeyW','KeyD','KeyS','KeyA']){
     keys.add(code);
     for(let i=0;i<35;i++)step(1/60);
     const front=V(0,0,-1).applyQuaternion(actor.quaternion);
     if(front.dot(speed.clone().normalize())<.995)throw Error(angle+' '+code+' facing');
     stop();n++
    }
   }
   return n
  });
  assert.equal(count,32);
  assert.deepEqual(errors,[]);
  console.log('All '+count+' movement and heading combinations passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
