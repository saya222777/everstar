// Render the current 3D story and its in-game captions at a fixed timestep.
// Set FFMPEG to a local NVENC build. Reuse the game's bundled original waltz.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','moonbook');
const width=1600,height=900,fps=30,duration=25;
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 let ff;
 try{
  const p=await b.newPage({viewport:{width,height}});
  p.on('pageerror',e=>console.error(e.stack));await p.context().setOffline(true);
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await p.goto(pathToFileURL(path.join(root,'暮星學院.html')).href);
  await p.evaluate(([width,height,fps])=>{
   renderer.setPixelRatio(1);renderer.setSize(width,height,false);
   const cv=document.createElement('canvas');cv.width=width;cv.height=height;
   const c=cv.getContext('2d',{alpha:false});
   go(locations[2]);actor.visible=contact.visible=false;
   const act=i=>active.events.find(a=>a.moonbook===i);
   const dt=1/fps;time=1.8;
   for(let i=0;i<3;i++)act(i).run();
   stepSparks(0,true);
   for(let j=0;j<27;j++)tickZone(.046);
   let lastNote='',since=-1;
   const darken=(a)=>{c.fillStyle='rgba(11,17,40,'+clamp(a,0,1)+')';c.fillRect(0,0,width,height)};
   window.take=(index)=>{
    const t=index/fps,f=t-3.4,ending=f>=19.65;
    if(f>=0&&!riding)act(3).run();
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    if(!riding){
     camera.position.set(.12,3.349,-13.43-1.72*t);camera.lookAt(0,3.79,-34.5)
    }else{
     riding.age=Math.min(f,19.642);updateRide(0);
     if(ending){
      const d=f-19.65;
      camera.position.add(V(-d*.323,d*.173,d*.125));camera.lookAt(8.216,3.338,-24.77)
     }
    }
    sky.position.copy(camera.position);campusCulling();renderer.render(scene,camera);
    c.drawImage(canvas,0,0);c.save();
    const night=c.createRadialGradient(800,412,218,800,433,1040);
    night.addColorStop(0,'#11123a00');night.addColorStop(1,'#0e092d96');c.fillStyle=night;c.fillRect(0,0,width,height);
    const g=c.createLinearGradient(0,535,0,900);g.addColorStop(0,'#0b112800');g.addColorStop(1,'#0b1128f5');
    c.fillStyle=g;c.fillRect(0,535,width,height-535);
    c.textAlign='center';c.shadowBlur=14;c.shadowColor='#111335';
    if(f<0){
     darken(.24);crest(c,800,300,107);
     c.fillStyle='#fff0ce';c.font='bold 96px PMingLiU,serif';c.fillText('借 月 小 城',800,505);
     c.fillStyle='#ffdc96';c.font='32px PMingLiU,serif';c.fillText('暮 星 學 院　 ·　藏 書 大 廳',800,592);
     for(const x of [476,1124])compassStar(c,x,468,21,4,'#ffe7ab');
    }else{
     const note=el('rideNote').textContent;
     if(lastNote!==note){since=f;lastNote=note}
     c.globalAlpha=clamp((f-since)/.156,0,1);
     c.fillStyle='#fff1d1';c.font='bold 41px PMingLiU,serif';c.fillText(note,800,811);
     const reach=c.measureText(note).width/2+54;
     for(const x of [800-reach,800+reach])compassStar(c,x,796,13,4,'#ffde8f')
    }
    c.restore();
    darken(Math.max(1-t/.64,1-Math.abs(f)/.32,(t-23.88)/1.12));
    return cv.toDataURL('image/jpeg',.943).split(',')[1]
   }
  },[width,height,fps]);
  const temp=path.join(dir,'借月小城.mp4');
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.32,afade=t=out:st=22.66:d=2.32','-t',String(duration),'-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  for(let i=0;i<fps*duration;i++){
   const bytes=Buffer.from(await p.evaluate(n=>window.take(n),i),'base64');
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   if(i%60===30)fs.writeFileSync(path.join(dir,'film'+i+'.jpg'),bytes)
  }
  ff.stdin.end();const [code]=await done;if(code)throw Error('Encode '+code);
  fs.copyFileSync(temp,path.join(root,'暮星學院－借月小城.mp4'));
  console.log('Encoded',fps*duration,'story frames.')
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
