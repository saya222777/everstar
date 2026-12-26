// Run node tools/build-pages.cjs first, or use --live to check the published game.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://campus.test/';
const body=live?null:fs.readFileSync(path.join(__dirname,'../checks/pages/index.html'));

async function bench(p,phone){
 await p.evaluate(()=>go(['',-4.88,31,0,0],true));
 if(phone)await p.tap('#touchInteract');else await p.keyboard.press('e');
 await p.waitForFunction(()=>bridgeRest.seated);
 let release;
 if(phone){
  // Hold the virtual stick for a game frame, even on a slow software GPU.
  const pad=await p.locator('#walkPad').boundingBox();
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await touch('touchStart',[{x:pad.x+pad.width*.5,y:pad.y+pad.height*.24}]);
  release=async()=>{await touch('touchEnd',[]);await cdp.detach()}
 }else{
  await p.keyboard.down('w');release=()=>p.keyboard.up('w')
 }
 try{await p.waitForFunction(()=>!bridgeRest.seated)}
 finally{await release()}
}

async function check(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1366,height:768};
 const p=await browser.newPage({viewport,offline:!live,deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone});
 const errors=[],label=phone?'touch':'desktop';
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,380))});
 if(!live)await p.route(/^https?:/,r=>r.request().url()===site?r.fulfill({contentType:'text/html; charset=utf-8',body}):r.abort());
 for(const key of ['','rose','stacks','quay','nook']){
  // A hash-only navigation would keep the previous camera and skip startup.
  await p.goto('about:blank');
  const res=await p.goto(site+(key?'#visit=campus&view='+key:''),{timeout:90000});
  assert.equal(res.status(),200);
  await p.waitForFunction(()=>el('cover').hidden);
  await p.evaluate(({key,phone,viewport})=>{
   if(touchTravel.enabled!==phone||innerWidth!==viewport.width||innerHeight!==viewport.height)throw Error('Unexpected viewport');
   if(active!==campus||!campus.root.visible||first!==!!key||phase!==0)throw Error('Wrong arrival mode');
   if(key){
    const [x,z,a,h]=campus.viewpoints[key];
    if(Math.hypot(player.x-x,player.z-z,yaw-a,pitch-h)>.001)throw Error('Wrong camera for '+key)
   }else if(Math.hypot(player.x,player.z-36)>.001||pitch>=0)throw Error('Bridge framing');
   const clear=(x,z)=>{if(blocked(x,z,terrain(x,z)+.42,.34))throw Error('Blocked at '+[x,z])};
   clear(player.x,player.z);
   if(!key){
    for(const [,x,z] of locations)clear(x,z);
    for(let z=36;z>=-34;z-=.25)clear(0,z);
    // The post owl and parcel stack stand in front of the eastern seat.
    for(let x=0;x<=5;x+=.25){clear(-x,31);clear(x,29.2)}
    for(let z=29.2;z<=31;z+=.1)clear(5,z);
   }
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR||!renderer.info.render.calls)throw Error('Missing WebGL frame')
  },{key,phone,viewport});
  if(!key){
   await bench(p,phone);
   if(phone){
    await p.setViewportSize({width:844,height:390});
    await p.waitForFunction(()=>innerWidth===844&&innerHeight===390&&Math.abs(camera.aspect-844/390)<.001)
   }
   await p.evaluate(()=>{
    home();
    const gl=renderer.getContext();
    function draw(){
     step(1/30);moveSky(2);tickZone(1/30);campusCulling();renderer.render(scene,camera);
     if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL in '+active.id)
    }
    toggleMorning();draw();if(dawnUniform.value!==1)throw Error('Missing dawn');
    toggleNight();draw();if(nightUniform.value!==1)throw Error('Missing moonlight');
    toggleNight();draw();if(nightUniform.value||dawnUniform.value)throw Error('Missing sunset');
    const campusOnly=new Set();
    campus.root.traverse(o=>campusOnly.add(o));
    for(const id of ['dungeon','dorm']){
     transfer(id);draw();
     if(active.id!==id||campus.root.visible||lake.visible||sky.visible)throw Error('Exterior still visible in '+id);
     scene.traverseVisible(o=>{if(campusOnly.has(o))throw Error('Campus object in '+id+': '+o.name)})
    }
    home();draw();
    if(active!==campus||!campus.root.visible||bridgeRest.seated)throw Error('Failed to return to the bridge')
   });
   if(phone)await p.setViewportSize(viewport)
  }
  assert.deepEqual(errors,[]);
  console.log(label,key||'bridge, benches, sky and transfers','passed')
 }
 await p.goto('about:blank');
 await p.goto(site+'#visit=dungeon&view=moon',{timeout:90000});
 await p.waitForFunction(()=>el('cover').hidden);
 await p.evaluate(()=>{
  const symbol=active.root.getObjectByName('月印');
  if(!first||active.id!=='dungeon'||!symbol||blocked(player.x,player.z,player.y+.42,.34))throw Error('Moon viewpoint');
  const center=symbol.position.clone().project(camera);
  if(Math.abs(center.x)>.08||Math.abs(center.y)>.19||center.z>1)throw Error('Moon framing');
  for(const [x,z] of [[1.9,7.5],[-7,-1.2],[7,-1.2]])active.events.find(a=>a.x===x&&a.z===z).run();
  if(!journal.stamps.dungeon)throw Error('Three seals failed')
 });
 assert.deepEqual(errors,[]);
 console.log(label,'moon seal and puzzle passed');
 await p.close()
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await check(browser,phone)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
