'use strict';
// node tools/companion-moonflight-check.cjs [source or Pages URL] [--desktop|--touch|--states]
// The touch suite expects the hosted build. --states covers every saved combination.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const url=process.argv.slice(2).find(arg=>/^https?:/.test(arg));
const out=path.resolve(__dirname,'../checks/companion-moonflight');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,mode,mask){
 const touch=mode==='touch',inspect=mode!=='states',errors=[];
 const target=new URL(url||(touch?'http://127.0.0.1:8395/':'http://127.0.0.1:8394/'));
 target.hash='visit=haven&view=moonflight';
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1200,height:750},
  isMobile:touch,hasTouch:touch});
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.on('console',m=>{if(/shader error|failed to compile|webgl.*invalid/i.test(m.text()))errors.push(m.text())});
 const flags=['moonRabbit','moonCarrot','moonWish'].map(name=>'haven/'+name);
 const saved=Object.fromEntries(flags.map((key,i)=>[key,mask==null?null:!!(mask&(1<<i))]));
 await p.addInitScript(({mask,saved})=>{
  if(mask!=null)localStorage.setItem('evenstar.expedition.3',JSON.stringify({stamps:{},visited:{},state:saved}));
  // Keep real keyboard, tap, view and return handlers. Only advance the simulation
  // on demand so a slow WebGL machine can sample the same points in the flight.
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 },{mask,saved});
 const input=(key,button)=>touch?p.tap(button):p.keyboard.press(key);
 const board=()=>input('e','#touchInteract'),toggle=()=>input('v','#touchView');
 const shoot=async label=>{
  if(!inspect)return;
  const jpg=await p.evaluate(()=>{
   renderer.render(scene,camera);
   return canvas.toDataURL('image/jpeg',.93).split(',')[1]
  });
  fs.writeFileSync(path.join(out,mode+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 function preserved(info){
  assert.equal(info.zone,'haven');
  assert.deepEqual(info.values,saved,'Flight changed quest progress');
  assert.deepEqual(info.persisted,saved,'Flight rewrote saved quest progress');
  assert(info.finite,'Invalid camera, actor or rabbit transform')
 }
 const snapshot=()=>p.evaluate(()=>window.moonCheck.read());
 const stepTo=async age=>{
  const s=await p.evaluate(age=>{
   if(!riding?.moonflight)throw Error('Not on a moon flight');
   let left=age-riding.age;
   if(left<0)throw Error('Backwards flight sample');
   while(left>.065&&riding){
    const dt=1/30;
    time+=dt;clockUniform.value=time;tickZone(dt);updateRide(dt);left-=dt
   }
   frame(last+1000*Math.max(0,left));
   return window.moonCheck.read()
  },age);
  preserved(s);
  if(s.mounted){
   assert(s.flight&&s.hud&&!s.tipHidden);
   assert(Math.abs(s.age-age)<.003);
   assert(Math.abs(s.progress-100*s.age/s.duration)<.05);
   assert(s.fov>12&&s.fov<140)
  }
  return s
 };
 try{
  await p.goto(target.href,{timeout:120000});
  if(touch)assert.equal(await p.locator('#touchInteract').count(),1,'Use the hosted build for touch verification');
  const origin=await p.evaluate(keys=>{
   frame(last+36);
   if(!active.viewpoints?.moonflight)throw Error('Missing haven moonflight viewpoint');
   const hare=active.root.getObjectByName('逐月兔・棉月');
   if(!hare)throw Error('Missing Yue in haven');
   const guide=active.root.getObjectByName('棉月的引路燈'),shade=active.root.getObjectByName('棉月的影子');
   if(!guide||!shade)throw Error('Missing departure lamp or cushion shadow');
   const readFlags=state=>Object.fromEntries(keys.map(k=>[k,state[k]??null]));
   const label=e=>typeof e?.label==='function'?e.label():e?.label;
   function read(){
    const actors=[camera,actor,hare];
    const trail=scene.getObjectsByProperty('name','棉月灑下的星砂');
    camera.updateMatrixWorld(true);
    return {
     zone:active.id,values:readFlags(journal.state),persisted:readFlags(JSON.parse(localStorage.getItem(journalKey)).state),
     place:player.toArray(),yaw,pitch,first,fov:camera.fov,scale:actor.scale.toArray(),
     camera:camera.position.toArray(),visible:actor.visible||contact.visible,
     trail:trail.length,glints:trail.some(o=>o.visible),shade:shade.visible,
     guide:guide.visible&&nearby()?.moonflight===true,
     focus:hare.position.clone().add(V(0,1.71,0)).project(camera).toArray(),
     hare:hare.position.toArray(),tipHidden:el('rideTip').hidden,hud:document.body.classList.contains('riding'),
     mounted:!!riding,flight:!!riding?.moonflight,age:riding?.age,duration:riding?.duration,
     progress:parseFloat(el('rideBar').style.width),title:el('rideNote').textContent,
     event:label(nearby()),blocked:blocked(player.x,player.z,player.y+.42,.34),
     quest:active.events.filter(e=>e.moonBell||e.moonHare||e.carrot).map(label),
     finite:actors.every(o=>[...o.position,...o.quaternion,...o.scale].every(Number.isFinite))
    }
   }
   window.moonCheck={read};
   return read()
  },flags);
  preserved(origin);
  assert(!origin.blocked&&!origin.mounted&&!origin.hud);
  assert.equal(origin.quest.length,3);
  assert(origin.guide);
  assert.equal(origin.event,'跟著棉月飛越雲海');
  await shoot('arrival');
  async function launch(){
   await board();
   const s=await snapshot();
   preserved(s);assert(s.flight&&s.hud&&!s.tipHidden,'The lamp did not start the flight');
   assert(!s.first);
   assert.match(s.title,/棉月/);
   assert.equal(s.duration,43.5);
   return s.duration
  }
  async function checkReturn(first){
   const s=await p.evaluate(()=>{frame(last+36);return window.moonCheck.read()});
   preserved(s);
   assert(!s.mounted&&!s.hud&&s.tipHidden);
   assert.deepEqual(s.place,origin.place,'Did not return to the lamp');
   assert.equal(s.yaw,origin.yaw);assert.equal(s.pitch,origin.pitch);assert.equal(s.fov,origin.fov);
   assert.deepEqual(s.scale,origin.scale);assert(!s.blocked);
   assert.equal(s.first,first);assert(!s.glints&&s.guide);assert.equal(s.trail,1);
   assert.equal(s.shade,!!saved['haven/moonRabbit'],'Rabbit did not return to its prior home state');
   assert.equal(s.event,origin.event,'Lamp is no longer interactive');
   assert.deepEqual(s.quest,origin.quest,'Bell, cushion or carrot action changed')
  }
  const duration=await launch();
  if(inspect){
   const points=[];
   async function record(name,t,first=false){
    const s=await stepTo(t);
    assert(s.flight);assert.equal(s.first,first);
    assert(!s.visible&&!s.shade,'Traveller or cushion shadow remained in flight');
    assert.equal(s.glints,!first);
    if(!first)assert(Math.abs(s.focus[0])<.8&&Math.abs(s.focus[1])<.8&&Math.abs(s.focus[2])<1,'Lost sight of Yue');
    points.push(s);await shoot(name);
    return s
   }
   await record('launch',.74);
   await record('rise',3.68);
   await toggle();await record('seat',5.73,true);await toggle();
   await record('climb',10.8);
   await record('flight',13.8);
   await record('crest',16.6);
   await record('lookback',20);
   await record('clock',26);
   await record('turn',29.1);
   await record('windmill',32.3);
   await record('glide',35.2);
   await toggle();await record('approach',duration-4.18,true);await toggle();
   await record('landing',duration-.52);
   const span=axis=>{const coords=points.map(s=>s.camera[axis]);return Math.max(...coords)-Math.min(...coords)};
   assert(span(1)>10&&span(0)>100&&span(2)>65,'The route did not traverse the islands');
   console.log(mode,origin.event,duration+'s','camera spans',[0,1,2].map(i=>span(i).toFixed(2)))
  }
  assert(!(await stepTo(duration+.014)).mounted);
  await checkReturn(origin.first);await shoot('return');
  // Reboard after completion, then leave early while in the opposite view.
  await toggle();
  await launch();await stepTo(inspect?7.9:1.55);
  await toggle();await stepTo(inspect?8.14:1.71);
  await input('Escape','#touchReturn');await checkReturn(!origin.first);await shoot('cancel');
  assert.deepEqual(errors,[]);
  console.log(mode,mask==null?'fresh':mask.toString(2).padStart(3,'0'),'passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 const modes=['desktop','touch','states'],selected=modes.filter(m=>process.argv.includes('--'+m));
 try{
  for(const mode of selected.length?selected:modes){
   if(mode==='states')for(let mask=0;mask<8;mask++)await visit(browser,mode,mask);
   else await visit(browser,mode,mode==='touch'?7:null)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
