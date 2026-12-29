'use strict';
// node tools/solarium-water-check.cjs [source or Pages URL]
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv.find(x=>x.startsWith('http'))||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/solarium-water');
fs.mkdirSync(out,{recursive:true});
async function test(browser,phone){
 const mode=(phone?'phone':'desktop'),errors=[];
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1120,height:680},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(/shader error|failed to compile|webgl.*invalid|typeerror/i.test(m.text()))errors.push(m.text().slice(0,900))});
 await p.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)});
 try{
  await p.goto(base,{waitUntil:'domcontentloaded',timeout:90000});
  const s=await p.evaluate(()=>{
   journal.stamps.dungeon='無聲鐘印';transfer('solarium');frame(last+32);
   const lilies=active.root.getObjectByName('水上睡蓮'),torches=active.root.getObjectByName('日焰');
   const count=grp=>{let draws=0,tris=0;grp?.traverse(m=>{if(!m.isMesh)return;draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)*(m.isInstancedMesh?m.count:1)/3});return {draws,tris}};
   const pads=lilies.children.find(k=>k.material===base),pts=pads.geometry.attributes.position;
   const info={zone:active.id,lilies:count(lilies),torches:count(torches),amount:torches?.count};
   const shape=geoCache.get('oasis-pad');
   const n=shape.attributes.position.count,disks=[];
   let minGap=1e6,water=1e6,near=0,far=0;
   for(let k=0;k<pts.count;k+=n){
    const x=pts.getX(k),z=pts.getZ(k);let r=0;
    for(let i=0;i<n;i++){
     r=Math.max(r,Math.hypot(pts.getX(k+i)-x,pts.getZ(k+i)-z));
     water=Math.min(water,pts.getY(k+i)+1.208-.026)
    }
    for(const [a,b,c] of disks)minGap=Math.min(minGap,Math.hypot(x-a,z-b)-r-c);
    if(Math.abs(x)<10)near++;else if(Math.abs(x)>16)far++;
    disks.push([x,z,r])
   }
   return {...info,count:disks.length,minGap,water,near,far}
  });
  console.log(mode,JSON.stringify(s));
  const shot=async(label,from,to,fov,t=.54)=>{
   const result=await p.evaluate(({from,to,fov,t})=>{
    time=t;clockUniform.value=time;tickZone(.016);
    const c=camera.clone();c.position.set(...from);c.lookAt(V(...to));c.fov=fov;c.zoom=1;c.updateProjectionMatrix();
    renderer.render(scene,c);
    return {jpg:canvas.toDataURL('image/jpeg',.95).split(',')[1],draws:renderer.info.render.calls,tris:renderer.info.render.triangles}
   },{from,to,fov,t});
   fs.writeFileSync(path.join(out,mode+'-'+label+'.jpg'),Buffer.from(result.jpg,'base64'));
   console.log(label,result.draws,result.tris)
  };
  await shot('bridge',[1.5,5.7,15.3],[8.7,-1.06,15.3],phone?62:50);
  await shot('torch',[1.86,1.83,17.64],[3.57,1.327,16.03],phone?49:37,.61);
  if(!phone){
   await shot('torch2',[1.86,1.83,17.64],[3.57,1.327,16.03],37,.899);
   // Isolate the flame geometry so moving water cannot give a false pass.
   const flicker=await p.evaluate(()=>{
    const flames=active.root.getObjectByName('日焰'),sample=new T.Scene(),c=camera.clone();
    sample.fog=scene.fog;sample.add(flames.clone());
    c.position.set(1.86,1.83,17.64);c.lookAt(3.57,1.327,16.03);
    const draw=t=>{clockUniform.value=t;renderer.render(sample,c);return canvas.toDataURL()};
    return draw(.61)!==draw(.899)
   });
   assert(flicker,'The torch flames stayed still');
   await shot('brazier',[14.48,15.4,-27.83],[12.312,15.31,-32.095],42,.7);
   await shot('wide',[6,16.4,28.1],[3.3,-.85,8.3],62);
   await shot('west',[-.7,4.35,15],[-7.6,-.97,15.8],51);
   await shot('near',[6,1.76,14.02],[8,-1.1,12.9],51)
  }
  assert.equal(s.zone,'solarium');assert.deepEqual(errors,[]);
  assert.equal(s.torches.draws,1);assert.equal(s.amount,36);assert(s.count>100&&s.count<206);
  assert(s.minGap>.05&&s.water>.009);assert(s.lilies.tris<28000)
 }finally{console.log('Errors',errors);await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{await test(b,false);await test(b,true)}
 finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
