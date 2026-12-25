const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const dir=path.resolve(__dirname,'../checks/glide');fs.mkdirSync(dir,{recursive:true});
  const p=await b.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院.html')).href);
  const ready=()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:9500});
  const shot=async n=>await p.screenshot({path:path.join(dir,n+'.jpg'),quality:89});
  await ready();
  await p.keyboard.press('g');await p.waitForTimeout(1150);await shot('pilot');
  await p.keyboard.down('d');await p.keyboard.down('w');await p.waitForTimeout(570);
  assert.equal(await p.evaluate(()=>riding.tempo>1.2&&riding.lane>1),true);
  await p.keyboard.up('d');await p.keyboard.up('w');
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>riding===null&&player.z===36),true);
  await p.keyboard.press('g');
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
  for(let j=0;j<28;j++){
   const data=await p.evaluate(n=>{
    while(riding&&riding.age<n){
     const err=riding.target-riding.lane;
     for(const [dir,test] of [['KeyA',err<-.41],['KeyD',err>.41]])test?keys.add(dir):keys.delete(dir);
     time+=.033;step(.033);tickZone(.033);updateRide(.033);moveSky(.033)
    }
    renderer.render(scene,camera);
    return [riding.score,riding.lane,canvas.toDataURL('image/jpeg',.89).split(',')[1]];
   },j*2+1);
   fs.writeFileSync(path.join(dir,'glide'+String(j).padStart(2,'0')+'.jpg'),Buffer.from(data[2],'base64'));
   if(j===27)assert.equal(data[0],14)
  }
  await p.evaluate(()=>{while(riding)updateRide(.03)});
  assert.equal(await p.evaluate(()=>riding===null&&player.z===36&&journal.state.highFlight===14&&valley.scale.x===1),true);
  assert.deepEqual(errors,[]);console.log('Flight angles, controls, 14 gates, best score, exit and landing passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
