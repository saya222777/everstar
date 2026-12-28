'use strict';
// node tools/yue-check.cjs [URL] [--phone]
// Verify the seated, airborne and supper poses against the actual zone.
// Run the isolated motion over all phases to check separation at each hip.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const site=process.argv.slice(2).find(a=>!a.startsWith('--'))||'http://127.0.0.1:8394/';
const phone=process.argv.includes('--phone');
const out=path.resolve(__dirname,'../checks/yue');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  const page=await browser.newPage(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:
   {viewport:{width:900,height:800}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/WebGL|THREE/.test(m.text()))errors.push(m.text())});
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
  });
  await page.goto(site+'#visit=haven&view=yue',{timeout:120000});
  await page.waitForFunction(()=>active.root.getObjectByName('棉月')?.material.map);
  const touch=await page.evaluate(()=>{
   frame(last+20);
   return typeof touchTravel==='undefined'?null:touchTravel.enabled
  });
  if(touch!==null)assert.equal(touch,phone);
  await page.evaluate(()=>{
   const hare=active.root.getObjectByName('逐月兔・棉月');
   const mesh=hare.getObjectByName('棉月');
   function advance(dt){
    const n=Math.ceil(dt/.05);
    for(let i=0;i<n;i++){time+=dt/n;tickZone(dt/n)}
    hare.updateWorldMatrix(true,true)
   }
   function photo(yaw,part,pitch){
    const angle=hare.rotation.y+yaw;
    const target=hare.position.clone();
    target.y+=(part==='feet'?.035:part==='face'?.532:.46)*hare.scale.y;
    const dist=hare.scale.y*(part==='feet'?.876:part==='face'?.81:1.62);
    camera.position.set(target.x+dist*Math.sin(angle),target.y+pitch*dist,target.z+dist*Math.cos(angle));
    camera.fov=41;camera.updateProjectionMatrix();camera.lookAt(target);
    sky.position.copy(camera.position);actor.visible=contact.visible=false;
    active.beforeDraw?.();renderer.render(scene,camera);
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
   }
   window.qa={advance,photo,mesh,hare}
  });
  const advance=dt=>page.evaluate(t=>qa.advance(t),dt);
  const trigger=async event=>{
   await page.evaluate(event=>{
    const action=active.events.find(e=>e[event]),end=findTrail(player,action).at(-1);
    if(!end)throw Error('Route missing '+event);
    go(['',end.x,end.z,Math.atan2(action.x-end.x,end.z-action.z),.03],true);
    if(nearby()!==action)throw Error('Wrong target '+event)
   },event);
   if(touch)await page.locator('#touchInteract').tap();
   else await page.keyboard.press('e')
  };
  async function photo(label,yaw=0,part='all',pitch=.055){
   const data=await page.evaluate(args=>qa.photo(...args),[yaw,part,pitch]);
   fs.writeFileSync(path.join(out,(phone?'phone-':'')+label+'.jpg'),Buffer.from(data,'base64'))
  }
  await advance(.45);
  await photo('flight');await photo('flight-side',1.53);
  await photo('feet',-.413,'feet',-.189);
  await photo('side',1.42,'feet',-.1);
  await trigger('moonBell');await trigger('carrot');
  await advance(2.23);await photo('approach',.48,'feet',-.121);
  await advance(1.87);await photo('sit');await photo('sit-side',1.14,'feet');
  await trigger('moonHare');
  await advance(.82);
  assert(await page.evaluate(()=>journal.state['haven/moonWish']&&qa.hare.getObjectByName('星糖蘿蔔').visible));
  await photo('smile');await photo('face',0,'face');
  await advance(.78);await photo('peek',0,'face');
  await advance(3.33);await trigger('moonBell');
  await advance(1.41);await photo('rise',-.58);
  const result=await page.evaluate(()=>{
   const {root,pose,mesh}=makeYue(),geo=mesh.geometry;
   const {skinIndex:ix,skinWeight:w,position:p}=geo.attributes;
   const names=mesh.skeleton.bones.map(b=>b.name);
   const classes=new Set(),legs=[],hips=[],body=[],toe=[];
   const point=V();
   for(let i=0;i<p.count;i++){
    const joint=names[ix.getX(i)],leg=/^(Foot|Hip)\./.test(joint)?joint.slice(-1):'seat';
    classes.add(leg);
    for(let j=0;j<4;j++){
     if(!w.array[i*4+j])continue;
     const name=names[ix.array[i*4+j]];
     if((/^(Foot|Hip)\./.test(name)?name.slice(-1):'seat')!==leg)throw Error('Shared belly weight')
    }
    legs[i]=leg;
    if(leg!=='seat'){
     if(p.getZ(i)<.004)hips.push(i);
     if(p.getZ(i)>.192)toe.push(i)
    }else if(p.getY(i)<.16)body.push(i)
   }
   for(let k=0;k<geo.index.count;k+=3){
    const j=geo.index.array;
    if(legs[j[k]]!==legs[j[k+1]]||legs[j[k]]!==legs[j[k+2]])throw Error('Joined foot triangle')
   }
   let drift=0,heel=Infinity,low=Infinity,high=-Infinity,speed=0;
   let last;
   for(let i=0;i<=120;i++){
    const t=i/19,flight=.5-.5*Math.cos(i*Math.PI/60);
    pose(t,flight,0,4);root.updateMatrixWorld(true);
    const idle=body.map(j=>mesh.getVertexPosition(j,V()));
    // At least one closed section of each heel must remain inside the belly.
    for(const j of hips){
     mesh.getVertexPosition(j,point);
     const radial=Math.hypot((point.x+.024)/.229,(point.y-.143)/.138,point.z/.17);
     heel=Math.min(heel,1-radial)
    }
    let minY=Infinity;
    for(const j of toe)minY=Math.min(minY,mesh.getVertexPosition(j,point).y);
    if(flight>.97)low=Math.min(low,minY);
    if(flight<.01)high=Math.max(high,minY);
    if(last!=null)speed=Math.max(speed,Math.abs(minY-last));
    // Bend only the ankles and hips, independent of breathing and tail sway.
    for(const joint of mesh.skeleton.bones)if(/^(Foot|Hip)\./.test(joint.name))joint.rotation.x=0;
    root.updateMatrixWorld(true);
    for(let k=0;k<body.length;k++)
     drift=Math.max(drift,mesh.getVertexPosition(body[k],point).distanceTo(idle[k]));
    last=minY
   }
   return {parts:classes.size,drift,heel,low,high,speed,feet:toe.length}
  });
  console.log(phone?'phone':'desktop',touch?'#touchInteract':'keyboard',result);
  assert.equal(result.parts,3);
  assert(result.feet>100&&result.heel>0&&result.drift<.0002);
  assert(result.low<-.081&&Math.abs(result.high)<.02&&result.speed<.012);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
