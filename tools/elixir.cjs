const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/elixir');fs.mkdirSync(dir,{recursive:true});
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
 await p.evaluate(()=>transfer('campus',[-3.63,-32.885,-.675,-.113]));await p.keyboard.press('h');
 await pos(-4.673,-32.463,-.417,-.149);await shot('shelf',1031);
 await travel(-6.383,-35.758);
 assert.equal(await p.evaluate(()=>active.id),'elixir');await shot('intro',1038);
 console.log(await p.evaluate(()=>active.events.map(a=>[a.x,a.z,typeof a.label==='string'?a.label:a.label(),findTrail(player,a).length])));
 for(const [name,x,z,a,v,third] of [['room',-2.479,10.036,.003,-.104,true],['aisle',1.586,11.871,-.059,-.189],['glass',0,8.269,0,-.445],['upper',2.26,6.62,-.146,-.486],['cauldron',0,4.371,0,-.093],['brew',-1.011,2.958,.341,.141,true],['board',-5.682,-5.643,-.218,-.193],['note',5.681,-5.63,.216,-.204],['desk',.116,-3.416,0,-.116],['tutor',1.08,-5.629,-.257,-.343],['close',.13,-6.892,-.098,-.535],['lily',-4.012,7.943,-.738,-.127],['moon',5.024,8.437,.334,-.176],['fly',4.773,1.476,.375,-.175],['mirror',-5.221,1.49,-.242,-.213],['door',0,5.686,Math.PI,-.282]]){
  await pos(x,z,a,v,!third);await shot(name,146)
 }
 await travel(0,-7.889);await shot('teach',628);
 const items=[[-6.177,5.313],[6.177,5.313],[6.177,-2.174]];
 await travel(...items[0]);await travel(...items[2]);await travel(...items[1]);await travel(0,0);
 assert.ok(await p.evaluate(()=>!riding&&!elixirClass.unlocked()));
 await travel(...items[2]);assert.equal(await p.evaluate(()=>journal.state['elixir/mix']),'01');
 await p.reload();await ready();await p.keyboard.press('i');await shot('kit',396);
 await p.getByRole('button',{name:'前往星釀魔藥課'}).click();await shot('lesson',1167);
 assert.equal(await p.evaluate(()=>journal.state['elixir/mix']),'01');
 assert.ok(await p.evaluate(()=>trail?.dest.element===2));await shot('hint',621);
 await p.keyboard.press('h');await travel(...items[2]);
 const brew=async(name)=>{
  await travel(0,0);assert.ok(await p.evaluate(()=>riding?.metacat));
  await p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
  for(const t of [1.2,2.8,4.2,5.9,7.7]){await p.evaluate(s=>riding.age=s,t);await shot(name+t,t===4.2?944:287)}
  await p.evaluate(()=>{riding.tempo=1;riding.age=8.429});await p.waitForFunction(()=>!riding);
  assert.ok(await p.evaluate(()=>elixirClass.isCat()&&elixirClass.unlocked()))
 };
 await brew('berry');await p.keyboard.press('z');assert.ok(await p.evaluate(()=>!elixirClass.isCat()));
 await p.keyboard.press('z');
 for(const [name,seq] of [['ginger',[1,2,0]],['ice',[2,0,1]]]){
  for(const i of seq)await travel(...items[i]);
  await brew(name)
 }
 assert.equal(await p.evaluate(()=>journal.state['elixir/book']),7);
 await travel(-6.177,-2.174);assert.equal(await p.evaluate(()=>journal.state['elixir/coat']),0);
 await travel(0,15.163);assert.equal(await p.evaluate(()=>active.id),'campus');await shot('library',965);
 await p.keyboard.press('r');await shot('bridge',513);await p.keyboard.down('w');await shot('run',480);await p.keyboard.up('w');
 await p.mouse.wheel(0,-550);await p.keyboard.press('x');await shot('wave',1542);
 await p.keyboard.press('v');await shot('pov',410);await p.keyboard.press('v');
 await p.keyboard.press('f');await p.waitForTimeout(335);assert.ok(await p.evaluate(()=>!!riding&&!elixirClass.isCat()));
 await p.keyboard.press('Escape');await p.evaluate(()=>transfer('frost'));await p.waitForTimeout(396);
 assert.ok(await p.evaluate(()=>!elixirClass.isCat()));
 await p.reload();await ready();assert.ok(await p.evaluate(()=>elixirClass.isCat()));
 await p.keyboard.press('i');await shot('earned',381);await p.getByRole('button',{name:'化身小貓'}).click();await p.keyboard.press('Escape');
 await p.waitForTimeout(318);assert.ok(await p.evaluate(()=>actor.visible&&!elixirClass.isCat()));
 assert.deepEqual(errs,[]);console.log('Lab checks passed including mistaken formula, saved batch, three coats, shelf, flight, ice, reload and wardrobe')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
