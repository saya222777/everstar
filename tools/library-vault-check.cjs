'use strict';
// Exercise the real campus and save data in an isolated profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const dir=path.resolve(__dirname,'../checks/library-vault');
fs.mkdirSync(dir,{recursive:true});
async function verify(browser,mode){
 const phone=mode==='touch',errors=[];
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1160,height:716},isMobile:phone,hasTouch:phone});
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
 p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
 });
 const tick=(s=.064)=>p.evaluate(s=>{
  for(;s>.081;s-=.08){time+=.08;tickZone(.08);updateRide(.08)}
  frame(last+1000*s)
 },s);
 const shot=async name=>{
  const jpg=await p.evaluate(()=>{
   renderer.render(scene,camera);
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError())throw Error('WebGL');
   return canvas.toDataURL('image/jpeg',.94).split(',')[1]
  });
  fs.writeFileSync(path.join(dir,mode+'-'+name+'.jpg'),Buffer.from(jpg,'base64'))
 };
 const visit=async(pt)=>{
  await p.evaluate(pt=>{first=true;go(['',...pt],true)},pt);
  await tick()
 };
 const book=[phone?2.28:3.76,-24.87,Math.PI*.5,phone?-.177:-.211];
 try{
  await p.goto(site+'#visit=campus&x=7.047&z=-24.87',{timeout:120000});
  await visit([0,-13.48,0,-.48]);await shot('door');
  await visit([5.11,-24.66,-.67,-.96]);await shot('vault');
  await visit(book);await shot('lock');
  await visit([3.52,-22.95,1.189,-.185]);await shot('corner');
  const press=()=>phone&&touch?p.tap('#touchInteract'):p.keyboard.press('e');
  const touch=await p.locator('#touchInteract').count();
  const state=()=>p.evaluate(()=>{
   const obj=name=>campus.root.getObjectByName(name);
   return {
    grade:journal.state['campus/moonprint']||0,story:!!journal.state['campus/moonstory'],
    seals:['雨','芽','月'].map(n=>obj('鎖上的'+n+'印').visible),
    locked:obj('黃銅月鎖').visible&&obj('月下燙金書衣').visible,
    cover:obj('鎏金巨書').rotation.x,
    turn:obj('前封與扉頁').rotation.z,
    town:obj('書頁上的小城').visible,
    nearby:nearby()?.moonbook,film:riding?.title
   }
  });
  const stamp=async(id,expected)=>{
   const sight=await p.evaluate(id=>{
    const event=campus.events.find(e=>e.moonbook===id);
    const line=findTrail(player,event);
    if(!line?.length)return 'no path';
    for(let i=1;i<line.length;i++)for(let j=0;j<=4;j++){
     const {x,z}=line[i-1].clone().lerp(line[i],j/4);
     if(blocked(x,z,terrain(x,z)+.42,.34))return ['collision',x,z]
    }
    const {x,z}=line.at(-1);
    go(['',x,z,Math.atan2(event.x-x,z-event.z),-.147],true);
    return nearby()?.moonbook
   },id);
   assert.equal(sight,id);await tick();await press();await tick();
   const s=await state();
   assert.equal(s.grade,expected);
   assert.deepEqual(s.seals,[expected>0,expected>1,expected>2]);
   if(expected<3)assert(s.locked&&!s.town&&!s.film&&!s.story)
  };
  assert((await state()).locked);
  await visit([0,-17,0,-.07]);
  await stamp(3,0);await stamp(2,0);await stamp(0,1);await stamp(0,1);
  await stamp(1,2);
  await p.reload({timeout:90000});
  await visit(book);await shot('two');
  assert.equal((await state()).grade,2);
  await stamp(3,2);await stamp(2,3);
  assert((await state()).locked);
  await visit([4.155,-24.87,Math.PI/2,-.213]);
  await tick(.29);await shot('bail');
  assert.equal((await state()).nearby,3);
  if(!phone){await tick(.77);await shot('draw');await tick(1.21);await shot('hinge')}
  else{await tick(3.41);assert((await state()).town)}
  await press();await tick();
  assert.equal((await state()).film,'借月小城');
  const film=async time=>{await p.evaluate(x=>{riding.age=riding.duration-19.65+x},time);await tick()};
  await film(12.2);await shot('story');
  assert((await state()).town);
  await film(19.64);
  let s=await state();
  assert(s.town&&!s.locked&&s.story&&!s.film&&s.nearby===3);
  assert(Math.abs(s.cover)<.001&&Math.abs(s.turn)<.001);
  await press();await tick();assert.equal((await state()).film,'借月小城');
  await p.keyboard.press('Escape');await tick();
  assert(!(await state()).film);
  await p.reload({timeout:90000});await visit(book);await shot('saved');
  s=await state();assert(s.town&&s.story&&!s.locked&&s.grade===3);
  assert.deepEqual(errors,[]);
  console.log(mode,'passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mode of process.argv[3]?[process.argv[3]]:['desktop','touch'])await verify(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
