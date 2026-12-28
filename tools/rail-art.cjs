'use strict';
// Capture the current 20 destinations directly from a running game at the
// ticket card aspect ratio. Use --publish to save after checking the proof.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'checks/rail-art'),publish=process.argv.includes('--publish');
fs.mkdirSync(out,{recursive:true});
const url=process.argv.find(a=>a.startsWith('http'))||'http://127.0.0.1:8394/';
const shots={
 station:{pos:[-3.95,14.2,.44,-.125],fov:56},
 express:{pos:[0,3.1,0,-.082],fov:62},
 campus:{pos:[.019,42.911,0,-.226],fov:49},dorm:{pos:[.1,3.1,0,-.101],fov:58},
 feast:{pos:[0,11.4,0,-.204],fov:69},
 village:{view:'koi',age:2.06,from:[4.2,5.2,11.5],to:[0,5.1,-1.6],fov:49},
 forest:{view:'stag',age:1.34,fov:49},dungeon:{pos:[0,11.2,0,-.214]},
 cave:{pos:[.54,9.8,-.028,-.132],fov:58},glasshouse:{view:'moth',age:4.38},
 orrery:{fov:72},lagoon:{pos:[0,-2.74,0,-.379],fov:60},
 loft:{fov:50},forge:{fov:51},haven:{pos:[-.611,1.85,.08,-.098],fov:61},
 solarium:{pos:[0,26.51,0,-.184]},sugar:{view:'caramel',age:2,fov:67},
 jade:{view:'dragon',age:1.6},frost:{fov:51},elixir:{view:'chestnut',fov:68}
};
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:824}}),errors=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});p.on('console',m=>{if(m.text().includes('Keeping the original'))console.warn(m.text().slice(0,150))});
  await p.addInitScript(()=>{const next=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)});
  await p.goto(url,{timeout:120000});
  await p.evaluate(()=>{frame(last+23);atlas('map')});
  await p.screenshot({path:path.join(out,'map.jpg'),quality:88});
  const stops=await p.evaluate(()=>{
   changePage('rail');const ids=[...document.querySelectorAll('[data-stop]')].map(b=>b.dataset.stop);
   closeBook();first=true;stop();
   window.sheet=document.createElement('canvas');
   window.sheet.width=2400;window.sheet.height=1000;
   renderer.setPixelRatio(1);renderer.setSize(1200,624,false);camera.aspect=1200/624;
   return ids
  });
  assert.equal(stops.length,20);assert.equal(new Set(stops).size,20);
  for(const [i,id]of stops.entries()){
   const shot=shots[id]||{};
   await p.evaluate(({id,shot})=>{
    const z=zones.get(id);first=true;
    if(['lagoon','glasshouse','orrery'].includes(id))journal.state[id+'/found']=true;
    transfer(id,shot.pos||z.viewpoints?.[shot.view]||z.spawn);
    frame(last+34);
   },{id,shot});
   console.log('loading',id);await p.waitForFunction(()=>{
    let ready=true;scene.traverseVisible(o=>{if(o.name?.startsWith('Companion:')&&!o.userData.ready)ready=false});return ready
   },null,{timeout:30000});
   const dim=await p.evaluate(({id,i,shot})=>{
    const advance=t=>{for(let j=0;j<Math.ceil(t/.045);j++){time+=.045;clockUniform.value=time;tickZone(.045)}};
    advance(.43);
    if(id==='village')active.events.find(e=>(typeof e.label==='function'?e.label():e.label)?.includes('搖響潮鈴')).run();
    advance(shot.age||1.1);frame(last+34);
    const c=camera.clone();c.zoom=1;
    if(shot.from){c.position.set(...shot.from);c.lookAt(...shot.to)}
    c.fov=shot.fov||58;c.updateProjectionMatrix();
    actor.visible=contact.visible=false;sky.position.copy(c.position);
    renderer.render(scene,c);
    const ctx=window.sheet.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(canvas,i%5*480,Math.floor(i/5)*250,480,250);
    return [id,renderer.info.render.calls,renderer.info.render.triangles]
   },{id,i,shot});
   console.log(...dim);
  }
  const render=async(w,h)=>Buffer.from(await p.evaluate(([w,h])=>{
    const board=document.createElement('canvas');board.width=w;board.height=h;
    let g=board.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(window.sheet,0,0,w,h);
    return board.toDataURL('image/jpeg',.925).split(',')[1]
  },[w,h]),'base64');
  fs.writeFileSync(path.join(out,'proof.jpg'),await render(1400,583));
  const jpg=await render(2400,1000);
  fs.writeFileSync(path.join(out,'lines.jpg'),jpg);
  assert.deepEqual(errors,[]);
  if(publish)fs.writeFileSync(path.join(root,'art/lines.jpg'),jpg)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
