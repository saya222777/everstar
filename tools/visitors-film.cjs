// Render a silent playthrough of the four creature encounters, offline.
// Build with tools/build-pages.cjs. Set FFMPEG or put ffmpeg on the PATH.
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{once}=require('node:events'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'checks','visitors');
const width=1280,height=720,fps=24,duration=20;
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
  await p.goto(pathToFileURL(path.join(root,'checks/pages/index.html')).href+'#visit=express&view=tea');
  await p.waitForFunction(()=>active.root.getObjectByName('藍圍巾小狐狸')?.material.map);
  await p.evaluate(fps=>{
   const view=document.createElement('canvas'),ctx=view.getContext('2d',{alpha:false});
   view.width=innerWidth;view.height=innerHeight;
   function arrive(id,shot){
    transfer(id,zones.get(id).viewpoints[shot]);first=true;
    for(let i=0;i<6;i++)tickZone(1/fps)
   }
   // This recording uses a disposable profile with access to the sun garden.
   journal.stamps.dungeon='無聲鐘印';journal.state['solarium/bridge']=true;
   window.recordFrame=async i=>{
    const t=i/fps;
    if(i===fps)interact();
    if(i===5*fps)arrive('jade','dragon');
    if(i===6*fps)active.events.find(e=>e.petDragon).run();
    if(i===9*fps)arrive('solarium','bird');
    if(i===11*fps)interact();
    if(i===14*fps){
     arrive('cave','manta');
     const skin=active.root.getObjectByName('晶潮鰩');
     while(!skin.material.map)await new Promise(resolve=>requestAnimationFrame(resolve))
    }
    if(i===15*fps)interact();
    frameAccum=0;frame(last+1000/fps);
    ctx.drawImage(canvas,0,0,view.width,view.height);
    const fade=clamp(Math.min(t*2,Math.abs(t-5)*3.7,Math.abs(t-9)*3.7,Math.abs(t-14)*3.7,(20-t)*1.56),0,1);
    if(fade<1){ctx.fillStyle='rgba(9,12,34,'+(1-fade)+')';ctx.fillRect(0,0,innerWidth,innerHeight)}
    return view.toDataURL('image/jpeg',.95).split(',')[1]
   }
  },fps);
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-threads','4','-crf','17','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',
    path.join(out,'visitors.mp4')],{windowsHide:true,stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close');
  for(let i=0;i<duration*fps;i++){
   const frame=Buffer.from(await p.evaluate(n=>window.recordFrame(n),i),'base64');
   if(!ff.stdin.write(frame))await once(ff.stdin,'drain');
   if(i%fps===fps/2)fs.writeFileSync(path.join(out,'frame'+Math.floor(i/fps)+'.jpg'),frame);
   if(i%(4*fps)===0)console.log(i/fps,'s rendered')
  }
  ff.stdin.end();const [code]=await done;
  if(code)throw Error('FFmpeg returned '+code);
  console.log('Complete',duration,'seconds')
 }finally{if(ff&&ff.exitCode===null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
