// Compare identical views at fixed resolution. No real phone is implied by touch emulation.
// Run node tools/build-pages.cjs on each revision. Copy the reference build
// from checks/pages/index.html to checks/detail/baseline.html before rebuilding.
// node tools/scenery-bench.cjs [--baseline] [--quick] [--quiet | --home]
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const home=process.argv.includes('--home'),study=home?'home':process.argv.includes('--quiet')?'quiet':'detail';
const checks=path.resolve(__dirname,'../checks'),out=path.join(checks,study);
fs.mkdirSync(out,{recursive:true});
const baseline=process.argv.includes('--baseline'),quick=process.argv.includes('--quick');
const file=baseline?study+'/baseline.html':'pages/index.html';
const dir=path.join(out,baseline?'before':'after');
fs.mkdirSync(dir,{recursive:true});
const profiles=[['desktop',1440,900,1],['touch',844,390,3]];
const shot=(p,n)=>p.screenshot({path:path.join(dir,n+'.jpg'),scale:'css',type:'jpeg',quality:93});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),report=[];
 try{
  for(const [name,width,height,dpr] of profiles){
   const p=await b.newPage({offline:true,isMobile:dpr>1,hasTouch:dpr>1,deviceScaleFactor:dpr,viewport:{width,height}});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
   await p.goto(pathToFileURL(path.join(checks,file)).href);
   await p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:50000});
   const config=await p.evaluate(()=>{
    autoScale=()=>{};drawBudget=touchTravel.enabled?820000:2160000;resize();
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
    return {touch:touchTravel.enabled,software:!!info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)),
     buffer:[canvas.width,canvas.height]}
   });
   assert.equal(config.touch,dpr>1);
   console.log(name,config);
   for(const [zone,views] of home?[
    ['dorm',[[0,4.333,0,-.027],[.9,-.48,1.04,.02],[0,-5.23,0,-.23]]],
    ['feast',[[0,12.772,0,-.046],[1.66,2.13,1.31,.08],[0,-4.13,0,-.28]]]
   ]:[
    ['cave',[[0,15.32,0,-.094],[0,.12,0,-.16],[14.3,.52,1.57,-.095]]],
    ['orrery',[[.56,16.35,-.033,-.215],[17.15,0,Math.PI/2,-.2],[-5.65,0,Math.PI/2,-.32]]]
   ]){
    const assets=await p.evaluate(id=>{
     const before=performance.now();transfer(id);const buildMs=Math.round(performance.now()-before);
     const buffers=new Set(),maps=new Set(),groups={};
     active.root.traverse(obj=>{
      const geo=obj.geometry;if(!geo)return;
      for(const a of [...Object.values(geo.attributes),geo.index,obj.instanceMatrix,obj.instanceColor]){
       if(a?.array)buffers.add(a.array.buffer)
      }
      for(const m of [].concat(obj.material||[])){
       const textures=[...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u.value)];
       for(const t of textures)if(t?.isTexture&&t.image?.width)maps.add(t.image)
      }
      if(obj.isMesh){
       const key=obj.name||obj.parent.name||'other';
       groups[key]=(groups[key]||0)+(geo.index||geo.attributes.position).count/3*(obj.isInstancedMesh?obj.count:1)
      }
     });
     const mb=bytes=>+(bytes/1048576).toFixed(2);
     return {buildMs,geometryMiB:mb([...buffers].reduce((a,b)=>a+b.byteLength,0)),mapRGBA:mb([...maps].reduce((a,b)=>a+b.width*b.height*4,0)),
      meshes:Object.entries(groups).sort((a,b)=>b[1]-a[1]).slice(0,15)}
    },zone);
    console.log(zone,assets.geometryMiB,'MiB buffers,',assets.mapRGBA,'MiB maps');
    // Repeat the final view with the expensive interactive effects on.
    for(const [idx,pos] of [...views,views[2]].entries()){
     if(idx===3)await p.evaluate(async id=>{
      const action=(re,n=1)=>{
       const e=active.events.find(o=>re.test(typeof o.label==='function'?o.label():o.label));
       if(!e)throw Error('Action missing: '+re);
       for(let i=0;i<n;i++)e.run()
      };
      if(id==='dorm'){action(/展開織夢儀/);action(/摸摸翼貓/);action(/魔法松果/)}
      else if(id==='feast'){action(/催開/);action(/按下送餐鈴/);action(/舉杯/)}
      else if(id==='cave'){action(/潮汐琴/);action(/玫瑰潮/);action(/喚醒浮燈水母/)}
      else{action(/鶴尾星儀/,2);action(/鶴翼星儀/,3);action(/鶴首星儀/,2);action(/啟動星盤/)}
      // Advance the animation to steady state, leaving player stats unchanged.
      for(let i=0;i<180;i++)tickZone(1/30)
     },zone);
     const stats=await p.evaluate(async({pos,n})=>{
      first=false;go(['',...pos],true);
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      for(let k=0;k<8;k++)await frame();
      const samples=[],calls=[],triangles=[];
      let t=performance.now();
      for(let k=0;k<n;k++){
       await frame();const now=performance.now();samples.push(now-t);t=now;
       calls.push(renderer.info.render.calls);triangles.push(renderer.info.render.triangles)
      }
      const mid=a=>Math.round(a.sort((x,y)=>x-y)[a.length>>1]);
      return {calls:mid(calls),triangles:mid(triangles),medianMs:mid(samples),fps:+(n*1000/samples.reduce((a,b)=>a+b,0)).toFixed(1)}
     },{pos,n:quick?6:42});
     console.log(name,zone,idx,stats);
     report.push({name,zone,idx,config,stats,...(idx===0?{assets}:{})});
     await shot(p,name+'-'+zone+'-'+idx)
    }
   }
   assert.deepEqual(errors,[]);await p.close()
  }
  fs.writeFileSync(path.join(dir,quick?'quick.json':'metrics.json'),JSON.stringify(report,null,2))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
