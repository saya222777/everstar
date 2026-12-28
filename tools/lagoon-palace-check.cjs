'use strict';
// Exercise the real sea palace and save data in an isolated profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const dir=path.resolve(__dirname,'../checks/lagoon-palace'+(process.argv[4]==='-before'?'-before':''));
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
 const goal=()=>p.evaluate(()=>({
  name:active.id,west:journal.state['lagoon/west'],east:journal.state['lagoon/east'],found:journal.state['lagoon/found'],
  visible:active.root.getObjectByName('流光珍珠').visible,
  label:typeof nearby()?.label==='function'?nearby().label():nearby()?.label,
  blocked:blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34)
 }));
 const overview=phone?[0,2.12,0,-.296]:[0,-2.74,0,-.379];
 const press=async()=>{if(phone&&await p.locator('#touchInteract').count())await p.tap('#touchInteract');else await p.keyboard.press('e');await tick()};
 try{
  await p.goto(site+'#visit=lagoon',{timeout:120000});
  await visit(overview);assert.equal((await goal()).name,'lagoon');await shot('entrance');
  const stats=await p.evaluate(()=>{
   const root=active.root.getObjectByName('沉海宮殿');
   let tris=0,verts=0;
   for(const mesh of root.children){
    tris+=mesh.geometry.index.count/3;
    verts+=mesh.geometry.attributes.position.count;
   }
   return {tris,verts,calls:root.children.length,all:{...renderer.info.render}}
  });
  console.log(mode,stats);
  await visit([3.91,-10.95,-.24,-.418]);await shot('side');
  await visit([-3.83,-16.45,.533,-.762]);await shot('vault');
  await visit([0,-19.51,0,-.158]);assert.match((await goal()).label,/空貝座/);
  await press();assert(!(await goal()).found);
  for(const s of [-1,1]){
   await visit([s*33,-2.211,0,-.111]);
   const desk=await goal();assert(!desk.blocked);
   assert.match(desk.label,s<0?/寶箱/:/珠母貝/);
   await press();assert((await goal())[s<0?'west':'east'])
  }
  await visit([0,-19.51,0,-.158]);
  assert.match((await goal()).label,/合起/);
  await press();await tick(1.69);
  assert((await goal()).visible&&(await goal()).found);
  await visit(overview);await shot('surge');
  await tick(7.72);await visit([0,-12.196,0,-.268]);await shot('pearl');
  await visit([0,-19.51,0,-.158]);
  assert.match((await goal()).label,/再現/);await press();await tick(.55);
  await p.reload({timeout:120000});await visit(overview);assert((await goal()).visible);
  await shot('saved');
  assert.deepEqual(errors,[]);
  console.log(mode,'passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mode of process.argv[3]?[process.argv[3]]:['desktop','touch'])await verify(browser,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
