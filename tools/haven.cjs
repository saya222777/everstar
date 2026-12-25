const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/haven');fs.mkdirSync(dir,{recursive:true});
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});
 p.on('console',e=>{if(e.type()==='error'){errs.push(e.text());console.error(e.text())}});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 const ready=async()=>p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:13000});
 await ready();
 const shot=async(name,ms=180)=>{await p.waitForTimeout(ms);await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95})};
 const pos=async(x,z,angle,pitch,firstPerson=true)=>p.evaluate(([where,fp])=>{first=fp;go(['',...where],true)},[[x,z,angle,pitch],firstPerson]);
 await p.keyboard.press('m');await shot('map',440);
 await p.locator('#places button').filter({hasText:'雲眠小築'}).click();
 await p.waitForFunction(()=>active.id==='haven',null,{timeout:5900});await shot('intro',930);
 const circuit=await p.evaluate(()=>{
  const out=[];
  for(const [x,z] of [[0,-11.926],[-3.027,-12.009],[3.034,-12.003],[.015,-12.426],[0,4.36]]){
   stop();yaw=Math.atan2(x-player.x,player.z-z);keys.add('KeyW');let i=0;
   while(Math.hypot(player.x-x,player.z-z)>.086&&i++<680)step(1/60);
   out.push([i,nearby()?.moonBell||false,nearby()?.carrot||false,nearby()?.moonHare||false])
  }
  stop();return out
 });
 assert.ok(circuit.every(([n])=>n<680),JSON.stringify(circuit));
 assert.ok(circuit[1][1]&&circuit[2][2]&&circuit[3][3]);
 await p.keyboard.press('h');
 for(const [name,x,z,angle,pitch,one] of [
  ['home',0,3.12,0,-.106,false],['living',0,6.51,0,-.204],['bed',1.41,-.337,-1.57,-.142],['shelves',2.11,-.1,1.57,-.083],
  ['garden',0,-5.85,0,-.146],['balcony',0,-12.63,0,-.097],['vista',0,-14.75,0,-.114],
  ['reverse',0,-12.83,Math.PI,-.127],['door',0,-.8,Math.PI,-.162],
  ['plants',3.41,-12.427,-.743,-.17],['wall',-1.12,-.665,.784,-.152],['view',0,-12.72,0,-.257,false]
 ]){
  await pos(x,z,angle,pitch,one!==false);await shot(name,255)
 }
 console.log(await p.evaluate(()=>({
  calls:renderer.info.render.calls,tris:renderer.info.render.triangles,
  routes:active.events.map(a=>[a.x,a.z,typeof a.label==='function'?a.label():a.label,findTrail(V(0,0,4.36),a).length])
 })));
 const travel=async id=>{
  const state=await p.evaluate(id=>{
   const e=active.events.find(a=>a[id]===true||a.portal===id||(typeof a.label==='function'?a.label():a.label).includes(id));
   if(!e)return ['no event',id];
   const route=findTrail(player,e);
   if(!route.length)return ['no route',id];
   for(let j=1;j<route.length;j++)for(let k=1;k<=4;k++){
    const v=route[j-1].clone().lerp(route[j],k/4);
    if(blocked(v.x,v.z,terrain(v.x,v.z)+.42,.34))return ['blocked',id,v.toArray()]
   }
   const pt=route.at(-1);go(['',pt.x,pt.z,Math.atan2(e.x-pt.x,pt.z-e.z),-.031],true);tickZone(0);
   return e===nearby()
  },id);assert.equal(state,true,JSON.stringify(state));await p.keyboard.press('e')
 };
 const advance=async dt=>p.evaluate(d=>{for(let i=0;i<d*20;i++)tickZone(.05)},dt);
 await pos(0,4.36,0,-.084,false);
 await travel('更換寢具');await advance(2);
 await pos(-.784,-.888,-1.527,-.128);await shot('silk');
 for(const [n,col] of [[2,'mint'],[3,'apricot'],[0,'blush'],[1,'lavender']]){
  await travel('更換寢具');await advance(1.28);
  await pos(.072,.147,-1.476,-.107);
  assert.equal(await p.evaluate(()=>journal.state['haven/coverlet']),n);
  await shot(col)
 }
 await travel('星紗衣櫥');
 await p.locator('#fabrics button').nth(1).click();await p.locator('#specs').click();
 await p.keyboard.press('Escape');await pos(-5.72,3.331,Math.PI,-.128);await shot('mirror');
 await travel('晚安箋');
 const lines='把今晚的月亮，借給明天的你。';
 await p.locator('#goodnight textarea').fill(lines);await shot('note');
 await p.locator('#goodnight button[type=submit]').click();await advance(2);
 await pos(5.71,3.271,Math.PI,-.101);await shot('portrait');
 await travel('晚安箋');await p.locator('#goodnight textarea').pressSequentially('ygtbmiq');
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('goodnight').open);
 assert.deepEqual(await p.evaluate(()=>[journal.state['haven/goodnight'].text,active.id,!!riding]),[lines,'haven',false]);
 await p.evaluate(()=>{for(const [i,[id]] of chapters.entries())journal.stamps[id]='測試印記'+i;tickZone(.015)});
 await travel('欣賞七曜');await pos(2.977,-.288,1.571,-.251);await shot('souvenirs');
 await travel('旅行手記');await advance(4.6);
 await pos(5.047,.726,1.57,.275);await shot('journal');
 await pos(0,-8.337,0,-.094);await shot('wild');
 await travel('moonBell');await advance(4);await pos(0,-10.736,0,-.05);await shot('summoned');
 await travel('carrot');await travel('moonHare');
 await pos(.259,-11.938,-.042,-.044);await shot('snack',356);
 await advance(5.6);await pos(-1.51,-11.50,.345,-.045);await shot('hare');
 await advance(4.2);await pos(0,-7.883,0,-.067);await shot('lanterns');
 await pos(.58,-10.923,-.084,-.024);await shot('harelamp');
 await pos(-3.678,-15.464,.175,-.126);await shot('moon');
 await pos(0,-11.063,0,-.2,false);await shot('pet');
 await pos(1.087,-11.785,-.283,-.14);await shot('lastWish');
 assert.deepEqual(await p.evaluate(()=>['coverlet','moonRabbit','moonCarrot','moonWish'].map(k=>journal.state['haven/'+k])),[1,true,false,true]);
 await travel('moonBell');await advance(4.5);await travel('moonBell');await advance(4);
 await travel('dorm');await p.waitForFunction(()=>active.id==='dorm');
 await pos(-2.078,.021,-1.557,-.097);await shot('gate',791);
 await travel('haven');await p.waitForFunction(()=>active.id==='haven');
 await p.reload();await ready();
 await p.evaluate(()=>transfer('haven'));await p.waitForFunction(()=>active.id==='haven');
 assert.deepEqual(await p.evaluate(()=>['coverlet','moonRabbit','moonWish'].map(k=>journal.state['haven/'+k])),[1,true,true]);
 assert.equal(await p.evaluate(()=>journal.state['haven/goodnight'].text),lines);
 await shot('return',994);
 console.log('Haven shortcut, walkable interactions, bed, collectibles, journal, rabbit, feeding, lanterns, both doors and save passed.');
 assert.deepEqual(errs,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
