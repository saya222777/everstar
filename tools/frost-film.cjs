// Fixed-timestep overview filmed from the ice rink and in-game sleigh ride.
// Set FFMPEG to a local NVENC build. Reuse the game's bundled original waltz.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','frost');
const width=1280,height=720,fps=24,duration=24;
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
   journal.state['frost/crown']=true;
   transfer('frost');actor.visible=contact.visible=false;
   const view=(x,y,z,u,v,w)=>{camera.position.set(x,y,z);camera.lookAt(u,v,w)};
   const dt=1/fps;time=4;
   function fade(a){c.fillStyle='rgba(16,10,40,'+clamp(a,0,1)+')';c.fillRect(0,0,width,height)}
   window.take=index=>{
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    const t=index/fps;
    if(t<4){
     view(0,2.291+Math.cos(.779*t)*.41,18.658-1.992*t,0,6,-20);
    }else if(t<7){
     view(-16.037-(t-4)*1.0,1.842,.618-(t-4)*.269,-21.41,2.11,0);
     player.set(-18.511,0,0)
    }else if(t<10){
     const f=t-7;
     view(4.97-f*1.611,1.336+f*.34,-10.24,0,3.45,-17.56)
    }else if(t<13){
     view(17.476+(t-10)*.791,1.79,-6.368,20.583,1.89,-1.876);
    }else if(t<21){
     if(!riding)active.events.find(a=>a.sleigh).run();
     riding.age=t<16.5?t-11.4:t<19?t-6.4:t+5.02;
     updateRide(0)
    }else{
     if(riding)endRide();
     actor.visible=contact.visible=false;
     view(-5.437+(t-21)*1.931,2.434,7.665-(t-21)*1.207,0,8.409,-20.59)
    }
    campusCulling();active.beforeDraw();renderer.render(scene,camera);
    c.drawImage(canvas,0,0);
    if(t<4){
     c.save();c.textAlign='center';c.shadowBlur=16;c.shadowColor='#081529';fade(.137);
     c.fillStyle='#fff0ce';c.font='bold 65px PMingLiU,serif';c.fillText('霜 星 舞 會',640,516);
     c.fillStyle='#ffdc96';c.font='27px PMingLiU,serif';c.fillText('暮 星 學 院　 ·　鈴 鹿 飛 車',640,579);
     for(const x of [371,909])compassStar(c,x,493,18,4,'#fff9be');
     c.restore()
    }
    fade(Math.max(1-t/.37,...[4,7,10,13,16.5,19,21].map(s=>1-Math.abs(t-s)/.137),(t-23.236)/.764));
    return cv.toDataURL('image/jpeg',.943).split(',')[1]
   }
  },[width,height,fps]);
  const temp=path.join(dir,'霜星舞會.mp4');
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.32,afade=t=out:st=21.66:d=2.32','-t',String(duration),'-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  for(let i=0;i<fps*duration;i++){
   const bytes=Buffer.from(await p.evaluate(n=>window.take(n),i),'base64');
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   if(i%48===24)fs.writeFileSync(path.join(dir,'film'+i+'.jpg'),bytes)
  }
  ff.stdin.end();const [code]=await done;if(code)throw Error('Encode '+code);
  fs.copyFileSync(temp,path.join(root,'暮星學院－霜星舞會.mp4'));
  console.log('Encoded',fps*duration,'winter frames.')
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})






