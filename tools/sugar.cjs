const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const dir=path.resolve(__dirname,'../checks/sugar');fs.mkdirSync(dir,{recursive:true});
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
 await p.evaluate(()=>transfer('village'));
 const location=await p.evaluate(()=>{const e=active.events.find(a=>a.portal==='sugar');return [e.x,e.z]});
 console.log('door',location);
 await p.keyboard.press('h');await pos(-20.991,10.21,Math.PI,-.091);await shot('porch',856);
 await travel(...location);
 assert.equal(await p.evaluate(()=>active.id),'sugar');
 await shot('entry',950);
 await p.evaluate(()=>{first=false});await shot('tour');
 await p.evaluate(()=>{first=true});
 for(const [name,x,z,a,v] of [['hall',.061,6.493,0,-.169],['dining',-5.821,4.031,.883,-.26],['shop',0,-2.845,0,-.096],['rail',3.34,0,.452,-.714],['chef',-4.323,-2.234,-.247,-.077],['tea',-4.43,2.515,-1.115,-.108],['station',3.995,2.32,1.031,-.124],['window',6.042,3.157,1.624,-.263],['door',0,3.788,Math.PI,-.116],['table',6.448,4.704,2.087,-.073],['clock',0,-4.712,0,-.591],['pie',1.246,-5.119,-.112,.063]]){
  await pos(x,z,a,v);await shot(name,135)
 }
 console.log(await p.evaluate(()=>({render:renderer.info.render.triangles,calls:renderer.info.render.calls,events:active.events.map(e=>[e.x,e.z,typeof e.label==='string'?e.label:e.label()])})));
 await travel(-5.234,-5.565);await shot('clap',553);
 await travel(0,-7.286);await p.evaluate(()=>{riding.tempo=0;riding.age=3.81});await shot('bakery',905);await p.keyboard.press('Escape');
 await travel(0,0);
 const ui=p.locator('#cakeStudio');
 await ui.waitFor({state:'visible',timeout:3300});
 await shot('studio',477);
 const download=p.waitForEvent('download',{timeout:6300});await p.keyboard.press('q');
 assert.ok((await download).suggestedFilename().includes('心願蛋糕'));
 const select=(k,n)=>ui.locator('[data-layer="'+k+'"][data-n="'+n+'"]').click();
 await select('k',3);await select('p',3);await shot('blossom');
 await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>!!journal.state['sugar/recipe']),false);
 for(const [i,p1,c,k,name] of [[0,0,0,0,'雪兔'],[1,1,2,1,'月亮'],[2,2,3,2,'天鵝'],[3,3,0,4,'列車']]){
  await p.keyboard.press('e');await ui.waitFor({state:'visible',timeout:3600});
  await select('p',p1);await select('c',c);await select('k',k);
  await p.locator('#icingText').fill('晚安暮星');await shot('order'+i,302);
  if(i===3){
   await p.setViewportSize({width:1040,height:645});await shot('small');
   await p.setViewportSize({width:1440,height:900});
   await ui.locator('#lightCake').click();await ui.locator('#lightCake').click()
  }
  await ui.locator('#shareCake').click();assert.deepEqual(await p.evaluate(()=>[journal.state['sugar/rank'],journal.state['sugar/recipe'].word]),[Math.min(3,i+1),'晚安暮星']);
  await pos(1.361,4.728,-.252,-.347);await shot('party'+i,792);await pos(0,2.896,0,-.259)
 }
 await travel(-7.662,.754);await pos(-4.43,2.515,-1.115,-.108);await shot('teaBubbles',1340);
 await travel(7.164,.315);await p.evaluate(()=>{riding.tempo=0;el('passage').style.display='none'});
 for(const f of [1,3,6,8,10,12,15,17,19,21,23,24.98]){
  await p.evaluate(s=>{riding.age=s;for(let i=0;i<18;i++)tickZone(.088)},f);await shot('rail'+f,106)
 }
 await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!riding));
 await travel(0,9.285);assert.equal(await p.evaluate(()=>active.id),'village');
 await p.reload();await ready();
 await p.evaluate(()=>transfer('haven'));await p.keyboard.press('h');await pos(1.663,-1.4,.619,.02);await shot('delivered',948);
 assert.equal(await p.evaluate(()=>journal.state['sugar/recipe'].k),4);
 await travel(3.933,-4.392);assert.ok(await p.evaluate(()=>journal.state['sugar/wished']));
 await pos(2.338,-2.261,.603,-.069);await shot('wish',794);
 await travel(3.933,-4.392);assert.ok(await p.evaluate(()=>!journal.state['sugar/wished']));
 await p.keyboard.press('i');await shot('kit',420);
 await p.locator('#activities button').filter({hasText:'前往製菓室'}).click();
 assert.equal(await p.evaluate(()=>active.id),'sugar');
 assert.deepEqual(errs,[]);console.log('sugar offline PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

