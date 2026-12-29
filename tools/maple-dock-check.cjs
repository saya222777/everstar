'use strict';
// Run against the source game or a disposable Pages preview.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=path.resolve(__dirname,'../checks/maple-dock'),site=process.argv[2]||'http://127.0.0.1:8394/';
fs.mkdirSync(dir,{recursive:true});
async function exercise(browser,touch){
 const mode=touch?'touch':'desktop',errors=[];
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1100,height:686},isMobile:touch,hasTouch:touch});
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 await p.addInitScript(()=>{const next=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)});
 try{
  await p.goto(site+'#visit=campus&view=mapledock',{timeout:120000});
  async function picture(name){
   const buf=await p.evaluate(()=>{
    frame(last+80);
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   });
   fs.writeFileSync(path.join(dir,mode+'-'+name+'.jpg'),Buffer.from(buf,'base64'))
  }
  const press=async()=>touch&&await p.locator('#touchInteract').count()?p.tap('#touchInteract'):p.keyboard.press('e');
  await picture('entrance');
  await p.evaluate(()=>{go(['',-16.64,8.207,PI+.096,.192],true)});
  await picture('landing');
  await p.evaluate(()=>{go(['',...campus.viewpoints.mapledock],true)});
  const audit=await p.evaluate(()=>{
   const {x,start,foot,deck,end,treads}=mapleDock;
   const ferry=campus.events.find(a=>a.portal==='village'&&a.x===x);
   const gate=campus.events.find(a=>a.portal==='village'&&a!==ferry);
   const free=(a,b)=>!blocked(a,b,terrain(a,b)+.42,.34);
   const fail=[];
   const test=(ok,label)=>{if(!ok)fail.push(label)};
   test(first&&player.x===x&&free(player.x,player.z),'entry');
   test(terrain(x,start)===0&&terrain(x,foot)===deck&&terrain(x,end)===deck,'heights');
   for(let i=0;i<=treads;i++){
    const z=start+(foot-start)*i/treads;
    test(Math.abs(terrain(x,z)-deck*i/treads)<.0001,'tread '+i);
    test(!nearby(x,z),'no action on stairs')
   }
   for(let z=11;z<end-.7;z+=.05){
    test(free(x,z),'blocked at '+z);
    if(z>12)for(const side of [-1,1])test(!free(x+side*1.15,z),'edge at '+z)
   }
   for(let dx=-6;dx<6;dx+=.2)if(Math.abs(dx)>=1.8)test(!free(x+dx,11.94),'wall '+dx);
   test(!free(x,end),'jetty end');
   test(gate&&gate.z>48&&ferry&&ferry.z>22&&ferry.z<end-.7,'both routes');
   test(free(0,16)&&Math.abs(terrain(0,16)+.8)<.001,'bridge ramp');
   const route=([,a,b],to)=>findTrail(V(a,terrain(a,b),b),to).length;
   const routes=[route(locations[3],ferry),route(locations[0],ferry),route(locations[0],gate),route(['',x,25],gate)];
   test(routes.every(n=>n>1),'trail routes');
   return {fail,routes,stick:typeof touchTravel!=='undefined'&&touchTravel.enabled}
  });
  console.log(mode,audit);assert.deepEqual(audit.fail,[]);
  const walk=target=>p.evaluate(goal=>{
   const moving=goal>player.z,stick=typeof touchTravel!=='undefined'&&touchTravel.enabled;
   const record=[player.z];first=false;
   yaw=moving?PI:0;pitch=moving?.428:-.138;
   if(stick)touchTravel.forward=1;else keys.add('KeyW');
   for(let j=0;j<300&&((goal-player.z)*(moving?1:-1)>.31);j++){
    step(1/60);record.push(player.z)
   }
   if(stick)touchTravel.reset();keys.clear();
   for(let j=0;j<36;j++)step(1/60);
   return {z:player.z,ground:terrain(player.x,player.z),foot:actor.position.y,longest:Math.max(...record.slice(1).map((z,i)=>Math.abs(z-record[i]))),label:nearby()?.portal}
  },target);
  for(const [goal,name] of [[16.4,'steps'],[24.65,'jetty'],[17.1,'uphill'],[10.4,'garden'],[24.65,'return']]){
   const info=await walk(goal);
   assert(Math.abs(info.z-goal)<.2,JSON.stringify(info));
   assert(Math.abs(info.ground-info.foot)<.001&&info.longest<.1);
   assert.equal(info.label,goal>23?'village':undefined);
   if(name!=='return')await picture(name)
  }
  await p.evaluate(()=>{pitch=.084;frame(last+41)});
  await picture('boarding');
  assert.equal(await p.locator('#zone').textContent(),'楓葉碼頭');
  assert.match(await p.locator('#action span').textContent(),/錦鱗水鎮/);
  await p.screenshot({path:path.join(dir,mode+'-prompt.jpg'),quality:92,animations:'disabled'});
  await press();
  assert.equal(await p.evaluate(()=>active.id),'village');
  await picture('arrival');
  await p.evaluate(()=>{go(['',0,22.76,PI,0],true);frame(last+32)});
  assert.equal(await p.evaluate(()=>nearby()?.portal),'campus');await press();
  const old=await p.evaluate(()=>{
   const landing=[active.id,player.x,player.z];
   go(['',-4.4,47.5,PI,.12],true);frame(last+32);
   return [...landing,nearby()?.portal]
  });
  assert.deepEqual(old,['campus',-4,43,'village']);await press();
  assert.equal(await p.evaluate(()=>active.id),'village');
  assert.deepEqual(errors,[]);console.log(mode,'passed')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{await exercise(b,false);await exercise(b,true)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
