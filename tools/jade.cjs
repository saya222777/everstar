const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/jade');fs.mkdirSync(dir,{recursive:true});
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});
 p.on('console',e=>{if(e.type()==='error'){errs.push(e.text());console.error(e.text())}});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 const ready=async()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:13000});
 await ready();
 const shot=async(name,ms=180)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})};
 const pos=async(x,z,angle,pitch,firstPerson=true)=>p.evaluate(([where,fp])=>{first=fp;go(['',...where],true)},[[x,z,angle,pitch],firstPerson]);
 const travel=async(x,z)=>{const result=await p.evaluate(([x,z])=>{
   const a=active.events.find(e=>Math.hypot(x-e.x,z-e.z)<.05);
   if(!a)return 'no event';
   const route=findTrail(player,a);
   if(!route.length)return 'no path';
   if(route.some(t=>blocked(t.x,t.z,t.y+.42,.34)))return 'blocked';
   const q=route.at(-1);go(['',q.x,q.z,Math.atan2(a.x-q.x,q.z-a.z),-.09],true); return nearby()===a;
 },[x,z]);assert.equal(result,true,[x,z,result].join(' '));await p.keyboard.press('e')};
 await p.evaluate(()=>transfer('cave'));await p.keyboard.press('h');await pos(0,5.21,0,-.086);await shot('portal',908);
 await travel(0,0);assert.equal(await p.evaluate(()=>active.id),'jade');await shot('intro',955);
 const stations=await p.evaluate(()=>active.events.map(e=>[e.x,e.z,typeof e.label==='string'?e.label:e.label(),findTrail(player,e).length]));
 console.log(stations,await p.evaluate(()=>[renderer.info.render.triangles,renderer.info.render.calls]));
 for(const [name,x,z,a,v,third] of [['first',0,23.621,0,-.148,true],['gate',1.823,24.429,-.034,-.19],['path',0,15.044,0,-.088],['shrine',0,-7.689,0,-.187],['sky',0,-16.17,0,-.196],['shroom',-8.686,0,-1.57,-.163],['tea',-15.44,1.762,-1.849,-.013],['garden',11.746,.61,1.539,-.176],['pond',17.048,3.739,1.139,-.231],['wishes',14.177,-3.275,.697,-.12],['cascades',29.29,-.154,1.109,-.146],['south',0,-2.471,Math.PI,-.158]]){
  await pos(x,z,a,v,!third);await shot(name,132)
 }
 await travel(20.984,2.023);assert.ok(await p.evaluate(()=>!journal.state['jade/bloom']));
 await travel(-18.12,2.53);await shot('greet',414);
 await p.reload();await ready();await p.evaluate(()=>transfer('jade'));await p.keyboard.press('h');
 assert.ok(await p.evaluate(()=>journal.state['jade/dew']));
 await travel(-18.6,-2.64);await travel(20.984,2.023);
 await pos(16.467,3.313,1.372,-.166);await shot('awaken',3053);
 assert.ok(await p.evaluate(()=>journal.state['jade/bloom']));
 await pos(16.912,2.016,1.536,-.193);await shot('flower');
 await travel(16.135,-5.116);
 await pos(18.333,-2.879,1.33,-.459);await shot('petals');
 await pos(0,.311,0,-.103,false);
 console.log(await p.evaluate(()=>{
  stop();keys.add('KeyW');let n=0;
  while(player.z> -19.93&&n++<512)step(1/60);
  stop();return [n,player.z,player.y]
 }));
 await shot('meeting',382);
 await travel(-2.517,-24.042);await pos(-2.818,-19.357,.362,-.202);await shot('comfort',791);
 await pos(-3.123,-18.91,.413,-.174);await shot('eyes');
 await pos(0,-17.941,0,-.182,false);
 await travel(0,-22.514);await p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 for(const a of [.2,1.3,3,4,5.4,7,8.5,10,11.5,13,15,16.5,18,19,20,21,21.5,22,23,25,27,29,31,33,35,36,37,38,39,41,43,45,46.5,47.5,48]){
  await p.evaluate(s=>riding.age=s,a);await shot('ride'+a,111)
 }
 await p.keyboard.press('v');await p.evaluate(()=>riding.age=29);await shot('through');
 await p.keyboard.press('v');await p.evaluate(()=>riding.age=riding.duration);
 await p.waitForFunction(()=>!riding);assert.ok(await p.evaluate(()=>courtDragon.friends()&&courtDragon.activeFriend()));
 await p.keyboard.press('e');assert.ok(await p.evaluate(()=>!!riding));await p.keyboard.press('Escape');
 await travel(0,27.759);assert.equal(await p.evaluate(()=>active.id),'cave');
 await p.keyboard.press('r');await shot('friend',1396);await p.keyboard.press('c');
 assert.ok(await p.evaluate(()=>!courtDragon.activeFriend()));await p.keyboard.press('c');
 await p.reload();await ready();await p.keyboard.press('h');await shot('saved',1413);
 assert.ok(await p.evaluate(()=>courtDragon.activeFriend()));
 await p.keyboard.press('i');await shot('kit',471);
 await p.locator('#gifts button').filter({hasText:'小龍澄霄'}).click();assert.ok(await p.evaluate(()=>!courtDragon.activeFriend()));
 assert.deepEqual(errs,[]);console.log('Jade offline PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

