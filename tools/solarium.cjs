const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/solarium');fs.mkdirSync(dir,{recursive:true});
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
 await p.keyboard.press('i');await p.locator('#gifts button').filter({hasText:'曙金冠'}).click();
 assert.equal(await p.evaluate(()=>active.id),'dungeon');
 await travel(0,.91);assert.equal(await p.evaluate(()=>active.id),'dungeon');
 await travel(1.9,7.5);
 await p.reload();await ready();await p.evaluate(()=>transfer('dungeon'));
 await travel(-7,-1.2);await travel(7,-1.2);assert.ok(await p.evaluate(()=>journal.stamps.dungeon));
 await p.keyboard.press('h');
 await pos(0,7.31,0,-.099);await shot('seal',950);
 await travel(0,.91);await p.waitForFunction(()=>active.id==='solarium',null,{timeout:5000});
 await shot('intro',940);await pos(0,31.29,0,-.096,false);await shot('landing');
 await pos(0,25,0,-.194);await shot('court');
 await pos(3.8,7,-.16,-.176);await shot('gallery');
 await pos(0,6.34,0,-.285);await shot('twin');
 assert.ok(await p.evaluate(()=>blocked(0,-14,1.92,.36)));
 await travel(-23.55,0);await p.keyboard.press('e');await pos(-19.5,0,-1.57,-.152);await shot('lotus',810);
 await travel(23.55,0);await pos(18.57,1.77,1.241,-.163);await shot('sun',811);
 await travel(0,0);
 await pos(1.93,-5.39,-.069,-.272);await shot('rise',2222);
 await p.evaluate(()=>{for(let j=0;j<110;j++)tickZone(.05)});
 await shot('summit');
 const tr=await p.evaluate(()=>{
   first=false;go(['',0,-4.3,0,-.078],true);keys.add('KeyW');
   let n=0;while(player.z> -22.6&&n++<600)step(1/60);stop();
   return [n,player.z,player.y,renderer.info.render.triangles,renderer.info.render.calls]
 });console.log('walk stairs and rendering',tr);assert.ok(tr[0]<600&&tr[2]>4.1);await shot('bird');
 await pos(4.316,-22.152,-.852,-.253);await shot('perch');
 await pos(2.891,-16.69,-.361,-.227);await shot('angel');
 await p.evaluate(()=>first=false);await travel(0,-25.697);
 await p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 for(const t of [.2,2,4,7,10,14,17,21,24,28,31,35,38,40,41,42,43,44,45,46]){
  await p.evaluate(t=>riding.age=t,t);await shot('flight'+t,155)
 }
 await p.keyboard.press('v');await p.evaluate(()=>riding.age=15);await shot('eyes');
 await p.keyboard.press('v');await p.evaluate(()=>riding.age=riding.duration);
 await p.waitForFunction(()=>!riding);assert.ok(await p.evaluate(()=>hasSunCrown()&&sunCrown.visible));
 await p.keyboard.press('u');assert.ok(await p.evaluate(()=>!sunCrown.visible));await p.keyboard.press('u');
 await p.keyboard.press('e');assert.ok(await p.evaluate(()=>!!riding));await p.keyboard.press('Escape');
 await pos(0,-12.897,0,-.183,false);await shot('crown');
 await p.keyboard.press('i');await shot('dressed',500);
 await p.locator('#gifts button').filter({hasText:'曙金冠'}).click();assert.ok(await p.evaluate(()=>!sunCrown.visible));
 await p.locator('#gifts button').filter({hasText:'曙金冠'}).click();
 await p.reload();await ready();await p.evaluate(()=>transfer('solarium'));
 assert.ok(await p.evaluate(()=>!blocked(0,-14,1.92,.36)&&sunCrown.visible));
 await travel(0,37.758);assert.equal(await p.evaluate(()=>active.id),'dungeon');assert.deepEqual(errs,[]);
 console.log('PASS offline seals, reflections, stairs, flight, crown, saves, return');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

