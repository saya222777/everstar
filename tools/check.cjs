// Local, headless regression test. Requires the Playwright package and Chrome.
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}});
 const errors=[];
 p.on('pageerror',e=>{console.error('Error',e.stack);errors.push(e.message)});
 p.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}});
 await p.context().setOffline(true);
 const dir=path.resolve(__dirname,'../checks');
 fs.mkdirSync(dir,{recursive:true});
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 await p.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:9000});
 const shot=async(name)=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})
 }
 console.log(await p.evaluate(()=>({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,loaded:performance.now()})));
 await shot('bridge');
 if(process.argv.includes('quick'))return;
 await p.keyboard.press('m');await shot('plan');
 for(let i=1;i<5;i++){
  if(i>1)await p.keyboard.press('m');
  await p.locator('#places button').nth(i).click(); await shot(['','court','hall','west','east'][i])
 }
 await p.keyboard.press('r');await p.keyboard.press('v');await shot('first');
 await p.keyboard.press('h');
 await p.keyboard.down('w');await p.keyboard.down('Shift');
 for(const [name,z] of [['steps',16],['door',-6],['aisle',-24],['back',-34]]){
  await p.waitForFunction(z=>player.z<=z,z,{timeout:14000});await shot(name)
 }
 await p.keyboard.up('w');await p.keyboard.up('Shift');
 console.log('Arrived',await p.evaluate(()=>player.toArray()));
 await p.keyboard.press('h');
 await p.keyboard.press('v');await p.waitForFunction(()=>camDist>5);await shot('book');
 if(!process.argv.includes('source')){
  await p.setInputFiles('#photo',path.join(dir,'bridge.jpg'));
  await p.locator('#save').waitFor({state:'visible'});
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
  const copy=path.join(dir,'memory.html');await file.saveAs(copy);
  await p.goto(pathToFileURL(copy).href);
  await p.waitForFunction(()=>!document.querySelector('#save').hidden&&document.querySelector('#cover').hidden,null,{timeout:8000});
  await p.evaluate(()=>go(['Test',0,-31,0,-.16]));
  await shot('memory');
  fs.unlinkSync(copy);
 }
 await p.keyboard.press('r');
 const routes=await p.evaluate(()=>{
  const result=[];
  for(const [i,k,t] of [[0,'KeyW',20],[1,'KeyA',10],[1,'KeyD',10],[0,'KeyS',10],[0,'KeyD',5],[0,'KeyA',5]]){
   go(locations[i]);if(i===1){player.z=0}keys.add(k);
   for(let s=0;s<60*t;s++)step(1/60);
   result.push([i,k,player.toArray().map(v=>v.toFixed(1))]);
  }
  for(const [i,target] of [[0,0],[3,-16],[4,16]]){
   go(locations[i]);if(Math.abs(player.x-target)>.01||blocked(player.x,player.z,player.y+.42,.34))throw Error('Blocked arrival '+i);
  }
  stop();return result
 });
 console.log('Routes',routes);
 assert.ok(routes[0][2][2]<-34 && routes[0][2][2]>-35,'Reach and stop at the lectern');
 assert.ok(routes[1][2][0]<-21 && routes[1][2][0]>-23,'Reach the fountain');
 assert.ok(routes[2][2][0]>23 && routes[2][2][0]<25,'Reach the telescope');
 assert.ok(routes[3][2][2]<48.5 && routes[3][2][2]>48,'Stop at the gliding instructor desk');
 assert.ok(routes[4][2][0]<4 && routes[5][2][0]>-4,'Stay on the bridge');
 await p.keyboard.press('r');
 await p.mouse.move(540,360);await p.mouse.down();await p.mouse.move(810,306,{steps:7});await p.mouse.up();
 assert.ok(await p.evaluate(()=>yaw>1&&pitch<0),'Drag to turn');
 await p.keyboard.press('m');
 await p.locator('#places button').nth(3).click();
 await p.waitForFunction(()=>title()==='楓葉花園'&&document.querySelector('#atlas').hidden);
 await p.keyboard.press('r');
 await p.setViewportSize({width:1920,height:1080});
 console.log('Frame rate',await p.evaluate(async()=>{
   home();
   const t0=performance.now();
   for(let i=0;i<35;i++)await new Promise(requestAnimationFrame);
   return Math.round(35000/(performance.now()-t0))
 }));
 if(errors.length)throw Error('Render errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
