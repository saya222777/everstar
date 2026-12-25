const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/express');fs.mkdirSync(dir,{recursive:true});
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
 const freeze=()=>p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 const show=async(name,ages)=>{for(const t of ages){await p.evaluate(s=>riding.age=s,t);await shot(name+t,168)}};
 const sample=async shots=>{for(const [name,x,z,a,v,third] of shots){await pos(x,z,a,v,!third);await shot(name,126)}};
 await p.evaluate(()=>transfer('campus',[2.771,44.449,1.676,-.116]));await p.keyboard.press('h');
 await pos(3.116,44.386,1.706,-.116);await shot('kiosk',940);
 await travel(8.135,45.243);assert.equal(await p.evaluate(()=>active.id),'station');await shot('arrival',946);
 await sample([['depot',-4.111,18.22,.211,-.156],['lobby',-4.066,18.341,.127,-.148,true],['wheels',-2.53,9.141,.837,-.073],['front',-.883,14.383,.891,-.146],['engine',-2.679,15.56,.739,-.108],['stack',-.641,2.413,1.191,-.175],['clock',-4.684,4.063,.013,-.391],['counter',-3.88,-5.316,-1.676,-.104],['board',-2.741,-10.687,1.317,-.094],['corridor',-3.785,-19.51,Math.PI-.071,-.112]]);
 await travel(.842,9.291);await freeze();await show('tour',[.2,3,5,8,10,13,15]);await p.keyboard.press('Escape');
 await travel(1.649,-12.151);assert.equal(await p.evaluate(()=>active.id),'express');await shot('car',1017);
 console.log(await p.evaluate(()=>active.events.map(a=>[a.x,a.z,typeof a.label==='string'?a.label:a.label(),findTrail(player,a).length])));
 await sample([['room',0,10.89,0,-.041,true],['tea',0,6.151,1.079,.108],['cats',0,-3.674,-.913,.109],['bunny',0,5.355,.798,.122],['guard',0,5.511,-.751,.117],['student',0,-4.591,-.745,.078],['window',-.546,.334,-1.47,-.087],['window2',.79,.39,1.661,-.139],['clock2',0,7.04,Math.PI,-.051]]);
 await travel(0,-5.125);assert.ok(await p.evaluate(()=>journal.state['express/tea']));
 await travel(-2.037,0);await freeze();
 await show('dusk',[.2,2,4,6,8,11,13,15,17,19,21,23,25,27,29,31,33,35]);
 await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!riding));
 await travel(0,5.018);await pos(.093,.163,1.477,-.093);await shot('moon',1991);
 await travel(2.037,0);await freeze();await show('night',[.2,3,6,9,12,15,18,21,24,27,30,33,35]);
 await p.evaluate(()=>{riding.tempo=1;riding.age=riding.duration-.022});await p.waitForFunction(()=>!riding);
 await p.reload();await ready();await p.evaluate(()=>transfer('express'));assert.ok(await p.evaluate(()=>journal.state['express/moon']&&journal.state['express/seen']));
 await travel(0,12.325);assert.equal(await p.evaluate(()=>active.id),'station');
 await travel(-5,23.713);assert.equal(await p.evaluate(()=>active.id),'campus');
 assert.ok(await p.evaluate(()=>!blocked(player.x,player.z,player.y+.42,.34)));
 assert.deepEqual(errs,[]);console.log('Platform, train, windows, saved night, flyby, arrival and return passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
