// Fixed-timestep overview filmed from the opening scene and in-game dragon ride.
// Set FFMPEG to a local NVENC build. Reuse the game's bundled original waltz.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','jade');
const width=1280,height=720,fps=24,duration=19;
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
   for(const k of ['dew','spore','bloom'])journal.state['jade/'+k]=true;
   transfer('jade');actor.visible=contact.visible=false;
   const dt=1/fps;time=4;
   function fade(a){c.fillStyle='rgba(16,10,40,'+clamp(a,0,1)+')';c.fillRect(0,0,width,height)}
   window.take=index=>{
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    const t=index/fps;
    if(t<3.5){
     camera.position.set(0,5.247,16.732-3.671*t);camera.lookAt(0,9.712,-25.141)
    }else if(t<6.5){
     camera.position.set(-11.764-(t-3.5)*1.272,4.651,.826);camera.lookAt(-23.714,6.743,0)
    }else{
     if(!riding)active.events.find(a=>a.dragon).run();
     riding.age=t<10?t-6.5:t<14?t+3.425:t<16.5?t+9.782:t+13.529;
     updateRide(0)
    }
    courtDragon.follow(time,dt);campusCulling();renderer.render(scene,camera);
    c.drawImage(canvas,0,0);
    if(t<3.5){
     c.save();c.textAlign='center';c.shadowBlur=16;c.shadowColor='#081529';fade(.137);
     c.fillStyle='#fff0ce';c.font='bold 65px PMingLiU,serif';c.fillText('乘 龍 入 月',640,516);
     c.fillStyle='#ffdc96';c.font='27px PMingLiU,serif';c.fillText('暮 星 學 院　 ·　螢 海 龍 庭',640,579);
     for(const x of [371,909])compassStar(c,x,493,18,4,'#fff9be');
     c.restore()
    }
    fade(Math.max(1-t/.37,...[3.5,6.5,10,14,16.5].map(s=>1-Math.abs(t-s)/.137),(t-18.236)/.764));
    return cv.toDataURL('image/jpeg',.943).split(',')[1]
   }
  },[width,height,fps]);
  const temp=path.join(dir,'乘龍入月.mp4');
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.32,afade=t=out:st=16.66:d=2.32','-t',String(duration),'-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  for(let i=0;i<fps*duration;i++){
   const bytes=Buffer.from(await p.evaluate(n=>window.take(n),i),'base64');
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   if(i%48===24)fs.writeFileSync(path.join(dir,'film'+i+'.jpg'),bytes)
  }
  ff.stdin.end();const [code]=await done;if(code)throw Error('Encode '+code);
  fs.copyFileSync(temp,path.join(root,'暮星學院－乘龍入月.mp4'));
  console.log('Encoded',fps*duration,'dragon frames.')
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})




