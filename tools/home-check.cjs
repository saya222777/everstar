// node tools/home-check.cjs [--touch] [--live] [--upgrade]
// Direct visits and the saved supper, including the original room interactions.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const touch=process.argv.includes('--touch'),live=process.argv.includes('--live'),upgrade=process.argv.includes('--upgrade');
const dir=path.join(__dirname,'../checks/home'),label=touch?'phone':'pc';
const site=live?'https://saya222777.github.io/everstar/':'https://everstar.test/';
assert.ok(!(live&&upgrade),'Use --upgrade with a local copy of the previous build.');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({serviceWorkers:'block',viewport:touch?{width:390,height:844}:{width:1360,height:820},
   isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1});
  let old=upgrade;
  fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,640))});
  p.on('websocket',()=>errors.push('Unexpected websocket'));
  await p.route(/^https?:/,route=>{
   const r=route.request();
   if(!r.isNavigationRequest()||r.url()!==site){errors.push('External request');return route.abort()}
   if(live)return route.continue();
   return route.fulfill({path:path.join(dir,old?'baseline.html':'../pages/index.html'),contentType:'text/html; charset=utf-8'})
  });
  async function load(zone,view){
   await p.goto('about:blank');
   const spot=zone==='dorm'?'&x=-2.65&z=-7.71':'&x=4.31&z=1.558';
   const result=await p.goto(site+'#visit='+zone+(old?'':view?'&view='+view:spot),{timeout:90000});assert.ok(result.ok());
   await p.waitForFunction(id=>document.querySelector('#cover')?.hidden&&active.id===id,zone,{timeout:50000});
   if(view){
    await p.waitForFunction(()=>active.elapsed>.1);
    assert.ok(await p.evaluate(view=>{
     const [x,z,a]=active.viewpoints[view];
     return first&&Math.hypot(player.x-x,player.z-z)<.02&&Math.abs(yaw-a)<.01&&
      !blocked(x,z,player.y+.42,.34)&&active.root.getObjectByName('晚茶鎮・屋頂與鐘樓')?.visible
    },view),'Incorrect window viewpoint');
   }else if(!old)assert.ok(await p.evaluate(()=>!!trail?.dest.tea),'Incorrect destination for tea link');
   assert.equal(await p.evaluate(()=>touchTravel.enabled),touch);assert.deepEqual(errors,[])
  }
  const shot=name=>live?Promise.resolve():p.screenshot({path:path.join(dir,label+'-'+name+'.jpg'),scale:'css',type:'jpeg',quality:95});
  const room=id=>p.waitForFunction(id=>active.id===id&&active.elapsed>.12,id);
  async function paths(){
   const n=await p.evaluate(()=>{
    const [x,z]=active.spawn;
    for(const e of active.events){
     if(e.enabled&&!e.enabled())continue;
     const line=findTrail(V(x,terrain(x,z),z),e);
     if(!line.length)throw Error('Blocked event '+[active.id,e.x,e.z,e.portal||e.label]);
     for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],n=Math.ceil(a.distanceTo(b)/.09);
      for(let j=1;j<=n;j++){
       const q=a.clone().lerp(b,j/n);
       if(blocked(q.x,q.z,terrain(q.x,q.z)+.42,.34))throw Error('Blocked on path '+e.x+','+e.z)
      }
     }
    }
    active.root.traverse(o=>{
     if(o.geometry)for(const v of Object.values(o.geometry.attributes)){
      if(v.array instanceof Float32Array&&!v.array.every(Number.isFinite))throw Error('Broken geometry '+o.name)
     }
    });
    return active.events.length
   });
   console.log(await p.evaluate(()=>active.id),n,'destinations reachable')
  }
  async function use(match){
   await p.evaluate(pattern=>{
    const e=active.events.find(e=>pattern==='tea'?e.tea:new RegExp(pattern).test(typeof e.label==='function'?e.label():e.label));
    if(!e)throw Error('No action: '+pattern);
    const way=findTrail(player,e),end=way.at(-1);
    if(!end)throw Error('No route: '+pattern);
    go(['',end.x,end.z,Math.atan2(e.x-end.x,end.z-e.z),.09],true);
    if(nearby()!==e)throw Error('Wrong action: '+pattern);
   },match);
   if(touch)await p.locator('#touchInteract').tap();else await p.keyboard.press('e')
  }
  const state=()=>p.evaluate(()=>journal.state['dorm/tea']||'');
  const choose=async key=>{
   const btn=p.locator('#teaPost[open] [data-tea="'+key+'"]');
   await btn.waitFor({timeout:5000});
   if(touch)await btn.tap();else await btn.click()
  };
  const card=async(title,name)=>{
   await p.waitForFunction(t=>document.querySelector('#teaPost[open] h2')?.textContent===t,title,{timeout:5000});
   const fit=await p.evaluate(()=>{const d=document.querySelector('#teaPost'),r=d.getBoundingClientRect();
    const sign=d.querySelector('footer').getBoundingClientRect(),action=d.querySelector('.teaChoices').getBoundingClientRect();
    return d.scrollWidth<=d.clientWidth+1&&r.bottom<=innerHeight+1&&r.left>=0&&sign.bottom<=action.top+1});
   assert.ok(fit,'Letter overflows');await shot(name)
  };
  const still=async(name,x,z,a,u)=>{
   if(live)return;
   await p.evaluate(([x,z,a,u])=>{
    first=true;go(['',x,z,a,u],true);step(0);el('hud').classList.add('off');
    for(let f=0;f<55;f++)tickZone(1/30)
   },[x,z,a,u]);
   await p.waitForTimeout(480);await shot(name);
   await p.evaluate(()=>{first=false;el('hud').classList.remove('off')})
  };
  console.log(live?'Hosted':old?'Upgrade':'Local',label);
  await load('dorm');
  if(old){
   await p.evaluate(()=>{
    const run=key=>active.events.find(e=>key.test(typeof e.label==='function'?e.label():e.label)).run();
    run(/織夢/);run(/織色/);run(/松果/);transfer('feast');run(/催開/);run(/調製/);run(/糖霜熊/)
   });
   old=false;await load('dorm');
   assert.deepEqual(await p.evaluate(()=>[journal.state['dorm/dream'],journal.state['dorm/linen'],journal.state['dorm/coals'],journal.state['feast/harvest'],journal.state['feast/syrup'],journal.state['feast/recipe']]),[true,1,1,1,1,2]);
   console.log('Existing journal migrated')
  }
  await paths();
  if(!upgrade){await use('織色書');await use('展開織夢');await use('松果')}
  await use('摸摸翼貓');await use('回去打盹');
  await still('letter',-1.06,-6.79,-1.051,.25);
  await use('tea');await card('給晚歸的你','note');
  if(touch){
   await p.setViewportSize({width:844,height:390});
   await card('給晚歸的你','wide');
   await p.setViewportSize({width:390,height:844})
  }
  await p.keyboard.press('Escape');await p.locator('#teaPost').waitFor({state:'hidden'});
  assert.equal(await state(),'');
  await use('tea');await choose('visit');await room('feast');await paths();
  assert.ok(await p.evaluate(()=>!!trail?.dest.tea));
  await still('seat',2.806,1.724,1.46,.201);
  await use('tea');await card('你的位子還在','jam');
  await choose(touch?'orange':'berry');await card('包好了，趁熱！','pack');
  assert.equal(await state(),touch?'orange':'berry');
  await choose('later');
  await use('送餐鈴');await use('舉杯');
  if(!upgrade){await use('催開');await use('調製');await use('糖霜熊')}
  assert.equal(await p.evaluate(()=>journal.state['feast/recipe']),2);
  await load('feast');
  await use('tea');await card('包好了，趁熱！','saved');
  await choose('visit');await room('dorm');assert.ok(await p.evaluate(()=>!!trail?.dest.tea));
  await use('tea');await card('一人一半','share');await choose('share');
  assert.equal(await state(),touch?'shared-orange':'shared-berry');
  await still('together',-1.185,-6.624,-.918,.282);
  await load('dorm');await use('tea');await card('留在杯底的字條','reply');
  assert.deepEqual(await p.evaluate(()=>[journal.stamps.dorm,journal.stamps.feast,active.root.getObjectByName('榛糖的茶杯').visible]),['袖珍星系','四季花雨',true]);
  await choose('visit');await room('feast');await use('tea');await card('今天也替你留了','again');
  assert.deepEqual(errors,[]);console.log('Linen, fire, loom, kitten, cake, toast, tea post, two trails, reload and replay passed');
  if(!upgrade){
   for(const view of ['clock','viaduct']){
    await load('feast',view);
    const train=()=>p.evaluate(()=>active.root.getObjectByName('山谷晚班車').position.z);
    const from=await train();await p.waitForTimeout(500);assert.ok(Math.abs((await train())-from)>.05);
    assert.equal(await state(),touch?'shared-orange':'shared-berry');
    await shot(view)
   }
   assert.deepEqual(errors,[]);console.log('Both window views, train movement and saved tea passed')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
