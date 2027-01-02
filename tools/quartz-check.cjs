// Compare refraction and alpha blending over a fixed scene.
// Run node tools/build-pages.cjs once before this check, or pass --live.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://quartz.test/';
const body=live?null:fs.readFileSync(path.join(__dirname,'../checks/pages/index.html'));
const views=[['jade','azure'],['jade','peach'],['cave','amethyst'],['forest','stag']];
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
 for(const phone of [false,true]){
 const errors=[];const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1180,height:708},deviceScaleFactor:phone?2:1,offline:!live,hasTouch:phone,isMobile:phone});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
 if(!live)await p.route(/^https?:/,route=>{
  const url=new URL(route.request().url());
  if(url.href===site)return route.fulfill({body,contentType:'text/html; charset=utf-8'});
  // The Pages build loads the companion rigs and their loader on demand.
  if(url.origin===new URL(site).origin&&/^\/(?:vendor\/gltf\/(?:GLTFLoader|BufferGeometryUtils)\.js|src\/companions\/[A-Za-z]+\.glb)$/.test(url.pathname)){
   return route.fulfill({path:path.join(__dirname,'../checks/pages',url.pathname),
    contentType:url.pathname.endsWith('.js')?'application/javascript':'model/gltf-binary'})
  }
  return route.abort()
 });
 await p.addInitScript(()=>requestAnimationFrame=()=>0);
 // Each fresh document must remember the previous view's UI toggle.
 let expected=!phone;
 for(const [zone,key] of views){
  await p.goto('about:blank');const res=await p.goto(site+'#visit='+zone+'&view='+key,{timeout:80000});assert.equal(res.status(),200);
  const result=await p.evaluate(([zone,key,phone,expected])=>{
   if(tideQuartz.refraction!==expected)throw Error('Unexpected refraction setting on load: '+key);
   if(active.id!==zone||!first||blocked(player.x,player.z,player.y+.42,.34))throw Error('Bad view '+key);
   const [x,z,a,u]=active.viewpoints[key];if(Math.hypot(player.x-x,player.z-z,yaw-a,pitch-u)>.001)throw Error('Wrong camera');
   autoScale=()=>{};resize();step(0);
   for(let i=0;i<45;i++){time+=1/30;clockUniform.value=time;step(1/30);tickZone(1/30)}
   let copies=0;
   const copy=renderer.copyFramebufferToTexture.bind(renderer);
   renderer.copyFramebufferToTexture=(...args)=>{copies++;return copy(...args)};
   function draw(){
    copies=0;campusCulling();active.beforeDraw?.();renderer.render(scene,camera);
    const wanted=tideQuartz.refraction&&active.id!=='forest'?1:0;
    if(copies!==wanted)throw Error(active.id+' framebuffer copies: '+copies+', expected '+wanted)
   }
   draw();
   if(zone==='forest')return 'deer loaded';
   tideQuartz.setRefraction(false);
   const group=active.root.getObjectByName('晶潮・透光晶簇');
   const depth=group.getObjectByName('晶潮・晶面深度'),glass=group.children.find(m=>m.material.depthFunc===T.EqualDepth);
   if(depth.geometry!==glass.geometry)throw Error('Depth buffer geometry is different');
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   function shot(){
    draw();const rgba=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);return rgba
   }
   // Keep the depth pass fixed across the three renders so the samples
   // measure transmission, independent of particles and translucent decals.
   const tinted=shot();glass.visible=false;const behind=shot();glass.visible=true;
   glass.material.blending=T.NoBlending;const opaque=shot();glass.material.blending=T.NormalBlending;
   // Estimate the visible opacity from high-contrast pixels only.
   let through=0,solid=0;
   for(let i=0;i<tinted.length;i+=4){
    for(let j=i;j<i+3;j++){
     if(Math.abs(behind[j]-opaque[j])<70)continue;
     const alpha=(tinted[j]-behind[j])/(opaque[j]-behind[j]);
     if(alpha>.46&&alpha<.87)through++;else if(alpha>.95)solid++;break
    }
   }
   if(through<200||solid<200)throw Error('Expected transparent and solid facets '+[through,solid]);
   tideQuartz.setRefraction(true);
   const refracted=shot();
   if(glass.material.uniforms.indexRatio.value!==1.35)throw Error('Wrong crystal index');
   let changed=0;
   for(let i=0;i<tinted.length;i+=4)if(Math.abs(tinted[i+1]-refracted[i+1])>8)changed++;
   if(changed<200)throw Error('No visible refraction: '+key);
   for(let i=-3;i<=3;i++){yaw=a+.103*i;step(1/24);tickZone(1/24);draw()}
   const next=zone==='jade'?'cave':'jade';
   transfer(next,zones.get(next).viewpoints[next==='jade'?'azure':'amethyst']);step(0);tickZone(.01);draw();
   const other=active.root.getObjectByName('晶潮・晶面深度').material.uniforms,m=glass.material.uniforms;
   if(other.ore.value!==m.ore.value||other.spectrum===m.spectrum||other.feet===m.feet||other.chord===m.chord)throw Error('Inconsistent mineral or shared room state');
   tideQuartz.setRefraction(expected);
   if(phone)el('touchMenu').click();
   const toggle=document.querySelector(phone?'#journeyMenu [data-command=refraction]':'#crystalLight');
   if(!toggle?.getClientRects().length)throw Error('Missing refraction control');
   toggle.click();draw();
   if(tideQuartz.refraction===expected)throw Error('Refraction switch did not toggle');
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL');
   return {through,solid,changed}
  },[zone,key,phone,expected]);
  if(zone!=='forest')expected=!expected;
  console.log(phone?'touch':'PC',key,result);assert.deepEqual(errors,[])
 }
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
