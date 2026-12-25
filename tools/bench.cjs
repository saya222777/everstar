const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
 await p.waitForFunction(()=>document.querySelector('#cover')?.hidden);
 console.log('ready',await p.evaluate(()=>performance.now()));
 console.log('routes',await p.evaluate(()=>{
  const timings=[];
  for(const e of active.events.filter(e=>Math.abs(e.x)>43||e.z< -48)){
   const t=performance.now();
   const path=findTrail(player,e);
   timings.push([e.x,e.z,path.length,Math.round(performance.now()-t)])
  }return timings
 }));
 for(const pos of [0,7,6,2]){
  console.log(await p.evaluate(async i=>{
   go(locations[i]);let t=performance.now();
   for(let j=0;j<96;j++)await new Promise(r=>requestAnimationFrame(r));
   return [title(),renderer.info.render.calls,renderer.info.render.triangles,renderer.domElement.width,Math.round(96000/(performance.now()-t))]
  },pos))
 }
 }finally{await browser.close()}
})()
