'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=path.resolve(__dirname,'../checks/lanterns'),site=process.argv[2]||'http://127.0.0.1:8394/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1000,height:620},hasTouch:mobile,isMobile:mobile});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{const next=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)});
  await p.goto(site+'#visit=village&view=owls',{timeout:90000});
  const results=await p.evaluate(()=>{
   frame(last+28);
   const owls=[];scene.traverse(o=>{if(o.name==='燈市夜梟')owls.push(o)});
   const close=()=>{for(let j=0;j<44;j++){time+=.042;tickZone(.042)}};
   close();
   const fit=owls.map(o=>{
    const skin=o.getObjectByName('彎尖帽、羽面與金絲眼鏡'),eye=skin.getObjectByName('會眨的琥珀眼');
    let count=0,error=0;
    eye.traverse(m=>{
     if(!m.isMesh)return;
     const p=m.geometry.attributes.position;
     for(let i=0;i<p.count;i++){
      const x=(Math.abs(p.getX(i))-.165),y=p.getY(i)-.17,z=p.getZ(i)-.238;
      const c=Math.cos(.282),s=Math.sin(.282),u=x*c-z*s,v=x*s+z*c;
      const uv=m.geometry.attributes.uv;
      if(!uv||uv.getX(i)<=.021||uv.getX(i)>=.979||uv.getY(i)<=.021||uv.getY(i)>=.979)continue;
      const e=((u/.225)**2+(y/.208)**2+(v/.151)**2)**.5-1;
      error=Math.max(error,Math.abs(e));count++;
     }
    });
    return [count,error]
   });
   window.portrait=(n,a,blink)=>{
    const o=owls[n],head=o.getObjectByName('彎尖帽、羽面與金絲眼鏡');
    if(blink)for(let i=0;i<240;i++){
     tickZone(.027);time+=.027;
     const e=head.getObjectByName('會眨的琥珀眼').getObjectByProperty('isMesh',true);
     if(e.material.map.offset.x>.74&&e.material.map.offset.y<.01)break
    }
    const c=camera.clone(); c.fov=34;c.updateProjectionMatrix();
    c.position.copy(head.localToWorld(V(2.28*Math.sin(a),.41,2.28*Math.cos(a))));
    c.lookAt(head.localToWorld(V(0,.16,0)));renderer.render(scene,c);
    return canvas.toDataURL('image/jpeg',.94).split(',')[1]
   };
   return fit
  });
  console.log('Watch',results);
  assert.equal(results.length,3);
  if(!mobile)for(const i of [0,1,2])for(const [mode,a,shut] of [['front',0,false],['side',1.45,false],['closed',-.76,true]]){
   const data=await p.evaluate(args=>window.portrait(...args),[i,a,shut]);
   fs.writeFileSync(path.join(dir,i+'-'+mode+'.jpg'),Buffer.from(data,'base64'))
  }
  for(const [n,e] of results)assert(n>20&&e<.0001,'Eye contour mismatch');
  const pace=await p.evaluate(()=>{
   transfer('campus');
   function trial(fast,stick){
    go(['',0,35,0,0],true);
    const held=typeof touchTravel!=='undefined'&&touchTravel.enabled&&stick;
    if(held){touchTravel.forward=1;touchTravel.stride=fast?1.5:1}
    else{keys.add('KeyW');if(fast)keys.add('ShiftLeft')}
    const z=player.z;
    let frames=0;while(z-player.z<10&&frames<200){step(1/60);frames++}
    const speedNow=speed.length(),was=player.z;
    if(held)touchTravel.reset();keys.clear();
    for(let i=0;i<36;i++)step(1/60);
    return [speedNow,frames/60,was-player.z]
   }
   return [trial(false,false),trial(true,false),trial(false,true),trial(true,true)]
  });
  console.log(mobile?'mobile':'desktop',pace);
  for(const [i,[speed,t,brake]] of pace.entries()){
   assert(Math.abs(speed-(i%2?7.8:5.2))<.01);assert(t<2.08&&brake<.52)
  }
  assert.deepEqual(errors,[]);await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
