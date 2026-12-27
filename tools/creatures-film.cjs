// Render a silent playthrough of the offering and complete ride, offline.
// Build with tools/build-pages.cjs. Set FFMPEG or put ffmpeg on the PATH.
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{once}=require('node:events'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'checks','creature-film');
const width=1280,height=720,fps=24,duration=53;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 let ff;
 try{
  const p=await b.newPage({viewport:{width,height},offline:true});
  p.on('pageerror',e=>console.error(e.message));
  await p.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
  });
  await p.goto(pathToFileURL(path.join(root,'checks/pages/index.html')).href+'#visit=forest&view=stag');
  await p.waitForFunction(()=>active.root.getObjectByName('霧庭守月')?.material.map&&whale.mesh.material.map);
  await p.evaluate(fps=>{
   const dt=1/fps,view=document.createElement('canvas'),ctx=view.getContext('2d',{alpha:false});
   view.width=innerWidth;view.height=innerHeight;
   const action=label=>active.events.find(e=>typeof e.label==='function'&&e.label().includes(label)).run();
   action('收集月露');action('收集日光孢子');
   for(let i=0;i<48;i++)tickZone(dt);
   window.recordFrame=i=>{
    const t=i/fps;
    if(i===2*fps){go(['',2.28,-.77,-.43,-.271],true);action('獻上鹿角蕨')}
    if(i===5*fps)go(['',...active.viewpoints.stag],true);
    if(i===8*fps){home();startRide()}
    if(i===47*fps)toggleNight();
    // Fixed camera resolution even if encoding throughput is below real time.
    frameAccum=0;frame(last+dt*1000);
    if(t<8){
     if(t>=2&&t<5){
      const k=T.MathUtils.smoothstep(t,2.19,3.75)-T.MathUtils.smoothstep(t,4.08,5.05);
      camera.position.set(5.1-.31*(t-2),2.65,-.43);
      camera.lookAt(.48,3.78-k*.98,-3.93);
     }else{
      camera.position.set(1.9-.18*t,1.68+.04*t,5.1+.52*Math.cos(t*.71));
      camera.lookAt(.06,t<2?2.85:3.38,-4.16)
     }
     renderer.render(scene,camera)
    }
    ctx.drawImage(canvas,0,0);
    const fade=clamp(Math.min(t*3,Math.abs(t-8)*2.42,(53-t)*1.13),0,1);
    if(fade<1){ctx.fillStyle='rgba(9,12,34,'+(1-fade)+')';ctx.fillRect(0,0,innerWidth,innerHeight)}
    return view.toDataURL('image/jpeg',.955).split(',')[1]
   }
  },fps);
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-threads','4','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',
    path.join(out,'evenstar.mp4')],{windowsHide:true,stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close');
  for(let i=0;i<duration*fps;i++){
   const frame=Buffer.from(await p.evaluate(n=>window.recordFrame(n),i),'base64');
   if(!ff.stdin.write(frame))await once(ff.stdin,'drain');
   if(i%fps===fps/2)fs.writeFileSync(path.join(out,'frame'+Math.floor(i/fps)+'.jpg'),frame);
   if(i%(10*fps)===0)console.log(i/fps,'s rendered')
  }
  ff.stdin.end();const [code]=await done;
  if(code)throw Error('FFmpeg returned '+code);
  console.log('Complete',duration,'seconds')
 }finally{if(ff&&ff.exitCode===null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
