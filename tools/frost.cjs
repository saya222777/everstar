const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/frost');fs.mkdirSync(dir,{recursive:true});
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
 await p.evaluate(()=>transfer('feast'));await p.keyboard.press('h');await pos(5.044,11.716,Math.PI-.319,-.036);await shot('portal',910);
 await travel(6.526,16.23);assert.equal(await p.evaluate(()=>active.id),'frost');await shot('intro',1054);
 const stats=await p.evaluate(()=>active.events.map(e=>[e.x,e.z,typeof e.label==='string'?e.label:e.label(),findTrail(player,e).length]));
 console.log(stats,await p.evaluate(()=>[renderer.info.render.triangles,renderer.info.render.calls]));
 assert.ok(stats.every(e=>e[3]>0));
 for(const [name,x,z,a,v,third] of [['whole',.1,18.213,0,-.101],['market',-14.027,.13,-1.572,-.097],['cocoa',-18.743,.651,-1.816,-.114],['train',2.4,-10.2,-.348,-.167],['tower',4.78,.057,-.224,-.339],['tree',0,-2.78,0,-.357],['gifts',-3.652,-12.9,.41,-.073],['side',13.84,3.714,1.139,-.016],['reindeer',18.76,-5.783,Math.PI-.454,-.11],['sleigh',15.831,7.969,.711,-.035],['exit',0,13.676,Math.PI,-.157],['west',-11.516,16.327,1.868,-.044],['box',-10.702,14.828,Math.PI+.36,-.012]]){
  await pos(x,z,a,v,!third);await shot(name,160)
 }
 await travel(-19.855,0);await shot('warm');
 await pos(0,15.916,0,-.029,false);await p.keyboard.down('w');await p.waitForFunction(()=>journal.state['frost/ice']===1,null,{timeout:7100});await p.keyboard.up('w');await shot('skate');
 await p.reload();await ready();await p.keyboard.press('i');await p.getByRole('button',{name:'前往霜星舞會'}).click();await p.keyboard.press('h');
 assert.ok(await p.evaluate(()=>journal.state['frost/ice']===1&&journal.state['frost/cocoa']));
 for(const pt of stats.slice(2,6))await travel(pt[0],pt[1]);
 assert.equal(await p.evaluate(()=>journal.state['frost/ice']),31);
 await travel(0,-15.325);assert.equal(await p.evaluate(()=>journal.state['frost/crown']),true);
 const freeze=()=>p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 const show=async(name,ages)=>{for(const t of ages){await p.evaluate(s=>riding.age=s,t);await shot(name+t,184)}};
 await freeze();await show('show',[2,4,7,9,11,14]);
 await p.keyboard.press('Escape');await pos(0,8.91,0,-.19);await shot('lit',430);
 await p.evaluate(()=>first=false);await travel(19.691,3.711);await freeze();await show('flight',[0,2,4,6,8,10,13,15,17,19,21,23,25,27,29,31,33,35,37]);
 await p.keyboard.press('v');await show('other',[3,11,25,35]);await p.keyboard.press('v');
 await p.evaluate(()=>{riding.age=riding.duration-.043;riding.tempo=1});await p.waitForFunction(()=>!riding);
 await travel(-12.051,18.43);assert.equal(await p.evaluate(()=>journal.state['frost/ice']),0);
 for(const pt of stats.slice(1,6))await travel(pt[0],pt[1]);
 assert.ok(await p.evaluate(()=>journal.state['frost/record']>0));
 await travel(0,22.48);assert.equal(await p.evaluate(()=>active.id),'feast');assert.ok(await p.evaluate(()=>!blocked(player.x,player.z,player.y+.42,.34)));
 await p.reload();await ready();await p.evaluate(()=>{transfer('frost')});
 assert.equal(await p.evaluate(()=>journal.state['frost/crown']),true);
 await p.keyboard.press('h');await pos(0,16,0,-.096);await shot('new',1147);
 await travel(19.691,3.711);await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!riding));
 await p.keyboard.press('r');assert.ok(await p.evaluate(()=>active.id==='campus'&&limbs.every(({arm,leg})=>!(arm.rotation.z||leg.rotation.z))));
 assert.deepEqual(errs,[]);console.log('Passed winter ball, collecting, re-entry, cabin, flight and landing');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
