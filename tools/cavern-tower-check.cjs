// node tools/cavern-tower-check.cjs [--touch] [--live]
// Check the current bundle in a clean profile. Only --live may fetch the hosted page.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const live=process.argv.includes('--live'),touch=process.argv.includes('--touch');
const target=live?'https://saya222777.github.io/everstar/':pathToFileURL(path.resolve(__dirname,'../checks/pages/index.html')).href;
const harp='撥動潮汐琴|放飛晶潮鰩',rose='玫瑰潮|靛藍潮',jelly='浮燈水母';
const dials=['鶴尾星儀','鶴翼星儀','鶴首星儀'],summit='查看星盤|啟動星盤|再次放飛星鶴';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[];
  const page=await browser.newPage({serviceWorkers:'block',...(touch?
   {viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:
   {viewport:{width:1280,height:760}})});
  await page.context().setOffline(!live);
  page.on('pageerror',e=>errors.push(e.stack||e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))});
  page.on('websocket',()=>errors.push('Unexpected WebSocket'));
  await page.route(/^https?:/,route=>{
   const req=route.request();
   if(live&&req.isNavigationRequest()&&req.frame()===page.mainFrame()&&req.url()===target)return route.continue();
   errors.push('Unexpected external request');return route.abort()
  });
  async function load(reload=false){
   const response=await (reload?page.reload({timeout:90000}):page.goto(target,{timeout:90000}));
   if(live)assert.ok(response?.ok(),'Hosted page unavailable');
   await page.waitForFunction(()=>document.getElementById('cover')?.hidden,null,{timeout:60000});
   assert.equal(await page.evaluate(()=>touchTravel.enabled),touch);
   assert.deepEqual(errors,[])
  }
  const checked=new Set();
  const enter=async id=>{
   await page.evaluate(id=>transfer(id),id);
   await page.waitForFunction(id=>active.id===id&&active.root.visible&&active.elapsed>0,id);
   if(checked.has(id))return;
   await page.evaluate(()=>{
    const seen=new Set();
    active.root.traverse(o=>{
     if(!o.geometry||seen.has(o.geometry))return;
     seen.add(o.geometry);
     const label=o.name||o.parent.name;
     if(![].concat(o.material).every(m=>m?.isMaterial))throw Error('Invalid material: '+label);
     for(const [attr,v] of Object.entries(o.geometry.attributes)){
      if(v.array instanceof Float32Array&&!v.array.every(Number.isFinite))throw Error('Invalid '+attr+': '+label)
     }
    })
   });
   checked.add(id)
  };
  const press=button=>touch?page.locator(button==='e'?'#touchInteract':'#touchGuide').tap():page.keyboard.press(button);
  const progress=()=>page.evaluate(()=>({
   stamp:journal.stamps.cave,rose:journal.state['cave/rose'],dials:journal.state['orrery/dials'],
   found:!!journal.state['orrery/found'],secrets:secretsFound()
  }));
  // A batch's meshes inherit its name too. Count groups or actual instances.
  const visible=(name,n)=>page.waitForFunction(([name,n])=>{
   let count=0;active.root.traverseVisible(o=>{
    if(o.name===name)count+=o.isInstancedMesh?o.count:o.isGroup?1:0
   });
   return count===n
  },[name,n],{timeout:15000}).catch(e=>{throw Error('Expected '+n+' visible '+name,{cause:e})});
  // Check each destination independently from spawn, then chain real approaches
  // in story order. Skip travel time only after checking the full collision path.
  async function route(pattern,fromSpawn=false){
   const result=await page.evaluate(([pattern,fromSpawn])=>{
    const label=a=>typeof a.label==='function'?a.label():a.label;
    const re=new RegExp(pattern),matches=active.events.filter(a=>!a.portal&&re.test(label(a)));
    if(matches.length!==1)throw Error('Expected one event for '+pattern+', found '+matches.length);
    const e=matches[0],[x,z]=active.spawn,start=fromSpawn?V(x,terrain(x,z),z):player;
    const path=findTrail(start,e);
    if(!path.length)throw Error('No trail to '+label(e));
    for(let i=0;i<path.length;i++){
     const a=path[Math.max(0,i-1)],b=path[i],n=Math.max(1,Math.ceil(a.distanceTo(b)/.09));
     for(let j=1;j<=n;j++){
      const p=a.clone().lerp(b,j/n),ground=terrain(p.x,p.z);
      if(!Number.isFinite(ground)||blocked(p.x,p.z,ground+.42,.34)||Math.abs(ground-p.y)>.35)
       throw Error('Invalid trail to '+label(e)+' near '+p.toArray().join(','))
     }
    }
    const end=path.at(-1);
    if(nearby(end.x,end.z)!==e)throw Error('Another interaction blocks '+label(e));
    if(!fromSpawn){
     player.copy(end);yaw=Math.atan2(e.x-player.x,player.z-e.z);actor.rotation.set(0,-yaw,0);
     if(nearby()!==e||!el('memory').hidden)throw Error('Cannot interact with '+label(e))
    }
    return {name:label(e),points:path.length,y:end.y}
   },[pattern,fromSpawn]);
   if(fromSpawn)console.log('Spawn trail',result.name,result.points,'points, height',result.y.toFixed(2));
   return result
  }
  const guide=async pattern=>{
   await press('4');
   assert.ok(await page.evaluate(pattern=>{
    const e=trail?.dest;return e&&new RegExp(pattern).test(typeof e.label==='function'?e.label():e.label)
   },pattern),'Wrong first guide target for '+pattern)
  };
  const use=async pattern=>{const result=await route(pattern);await press('e');return result.name};
  // Step only the local scene here. Progress and interactions above still
  // go through the normal controls, including on a saved visit.
  const show=async(name,expected,seconds=0)=>{
   const visible=await page.evaluate(([name,seconds])=>{
    for(let i=0;i<Math.round(seconds*30);i++)tickZone(1/30);
    const obj=active.root.getObjectByName(name);
    if(!obj)throw Error('Missing '+name);
    return obj.visible
   },[name,seconds]);
   assert.equal(visible,expected,name+' visibility')
  };
  const crane=name=>'星鶴投影-'+name.slice(0,2);
  console.log(live?'Hosted':'Offline',touch?'touch':'desktop');
  await load();
  assert.ok(await page.evaluate(()=>canSave&&!journal.stamps.cave&&!journal.state['orrery/dials']&&!secretsFound()));
  await enter('cave');
  assert.ok(await page.evaluate(()=>active.root.getObjectByName('潮音・流金飛魚')?.isMesh));
  for(const key of [harp,rose,jelly])await route(key,true);
  await guide(harp);
  await show('月汐星軌',false);
  await use(harp);
  assert.equal((await progress()).stamp,'晶潮鰩印');
  assert.ok(await page.evaluate(()=>nearby().done()));
  await show('月汐星軌',false,.7);
  await show('月汐星軌',true,2.6);
  assert.match(await use(harp),/放飛/);
  assert.ok(await page.evaluate(()=>!nearby().done()));
  await show('月汐星軌',false,.75);
  await use(harp);
  await show('月汐星軌',true,3.4);
  await show('月汐星軌',false,4.6);
  await use(rose);assert.equal((await progress()).rose,true);
  await use(jelly);await visible('浮燈水母',12);
  console.log('Tide harp, stamp, rose tide and jellyfish passed');

  await enter('orrery');
  assert.ok(await page.evaluate(()=>active.root.getObjectByName('星儀引路・折金雀')?.visible));
  await page.evaluate(()=>{
   const mode=first;
   for(const [x,z,a] of [[16.78,0,Math.PI/2],[0,-16.78,0],[-16.78,0,-Math.PI/2]]){
    first=false;go(['',x,z,a,-.35],true);step(0);tickZone(0);
    if(camera.position.y<terrain(x,z)+2.3)throw Error('Rail blocks the dial');
    if(yaw!==a||pitch!==-.35)throw Error('Framing changed the input angles');
    if(active.root.getObjectByName('星儀引路・折金雀').visible)throw Error('Finches in front of dial');
    first=true;step(0);
    if(Math.abs(camera.rotation.x-.35)>.001||Math.abs(camera.position.y-player.y-1.676)>.001)
     throw Error('First person view shifted')
   }
   first=mode;go(['',...active.spawn],true);step(0)
  });
  for(const key of [...dials,summit])await route(key,true);
  await guide(dials[0]);
  assert.match(await use(summit),/查看星盤/);
  assert.equal((await progress()).found,false);
  await visible('星鶴',0);
  await enter('orrery');
  const left=[2,3,2];
  for(const [i,name] of dials.entries()){
   await show(crane(name),false);
   while(left[i]){
    await use(name);left[i]--;
    const state=await progress();
    assert.deepEqual(state.dials,left);assert.equal(state.found,false);
    assert.equal(await page.evaluate(()=>nearby().done()),left[i]===0);
    await show(crane(name),left[i]===0,.15);
    if(i===0&&left[i]===1){
     await load(true);assert.deepEqual(await progress(),state);
     await enter('orrery')
    }
   }
   await visible('星鶴座',i+1);
   await show(crane(name),true,2.6);
   await show(name.slice(0,2)+'餘星',false);
   await show(crane(name),false,3.65);
   await show(name.slice(0,2)+'餘星',true)
  }
  assert.match(await use(summit),/啟動星盤/);
  await visible('星鶴',9);
  await page.waitForFunction(()=>active.root.children.some(o=>o.name==='星鶴・群飛'&&o.count>0&&o.visible));
  assert.equal(await page.evaluate(()=>active.root.getObjectByName('星儀引路・折金雀').visible),false);
  const finished={stamp:'晶潮鰩印',rose:true,dials:[0,0,0],found:true,secrets:1};
  assert.deepEqual(await progress(),finished);
  console.log('Locked summit, partial save, three dials, constellation and nine cranes passed');

  await load(true);assert.deepEqual(await progress(),finished);
  await enter('cave');
  assert.match((await route(rose)).name,/靛藍潮/);
  await use(harp);
  await enter('orrery');
  for(const name of dials){
   await show(crane(name),false);
   assert.match(await use(name),/已校準.*重播/);
   await show(crane(name),true,1);
   await show(crane(name),false,5.3);
   assert.deepEqual(await progress(),finished)
  }
  await visible('星鶴座',3);await visible('星鶴',9);
  assert.match(await use(summit),/再次放飛/);
  await visible('星鶴',9);
  assert.deepEqual(await progress(),finished);
  assert.deepEqual(errors,[]);
  console.log('Reload, revisit and replay passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
