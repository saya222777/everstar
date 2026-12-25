// Fixed-timestep overview filmed from the laboratory and an in-game transformation.
// Set FFMPEG to a local NVENC build. Reuse the game's bundled original waltz.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','elixir');
const width=1280,height=720,fps=24,duration=26;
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
   journal.state['elixir/mix']='012';
   transfer('elixir');actor.visible=contact.visible=false;first=false;
   const view=(x,y,z,u,v,w)=>{camera.position.set(x,y,z);camera.lookAt(u,v,w)};
   const dt=1/fps;time=4;
   function fade(a){c.fillStyle='rgba(16,10,40,'+clamp(a,0,1)+')';c.fillRect(0,0,width,height)}
   window.take=index=>{
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    const t=index/fps;
    if(t<4){
     view(1.471-.428*t,2.081+.312*t,13.979-1.374*t,0,4.636,-10.18);
    }else if(t<7.5){
     if(index===4*fps)active.events.find(a=>a.professor).run();
     view(-1.921+(t-4)*.784,2.969,-3.417-(t-4)*.566,0,2.853,-9.36)
    }else if(t<10.5){
     const v=t-7.5;
     view(-3.836-.688*v,2.711+v*.362,7.336+v*.337,-6.177,2.237,5.313);
    }else if(t<13){
     const v=t-10.5;
     view(5.719+v*.326,3.213-v*.204,1.037-v*.367,6.177,2.814,-2.174)
    }else if(t<21.4){
     if(!riding)active.events.find(a=>a.cauldron).run();
     riding.age=t-13;updateRide(0);
     if(t>=18.5)journal.state['elixir/coat']=1;
     if(t>=20)journal.state['elixir/coat']=2;
     elixirClass.actorPose(time,dt)
    }else{
     if(riding){
      endRide();transfer('campus',[0,35,0,.076]);
      journal.state['elixir/coat']=0;keys.add('KeyW')
     }
     if(index===Math.round(22.868*fps))elixirClass.wave();
     step(dt);elixirClass.actorPose(time,dt)
    }
    campusCulling();renderer.render(scene,camera);
    c.drawImage(canvas,0,0);
    if(t<4){
     c.save();c.textAlign='center';c.shadowBlur=16;c.shadowColor='#081529';fade(.137);
     c.fillStyle='#fff0ce';c.font='bold 65px PMingLiU,serif';c.fillText('星 釀 魔 藥 課',640,516);
     c.fillStyle='#ffdc96';c.font='27px PMingLiU,serif';c.fillText('暮 星 學 院　 ·　栗 博 士 的 變 身 術',640,579);
     for(const x of [318,962])compassStar(c,x,493,18,4,'#fff9be');
     c.restore()
    }
    fade(Math.max(1-t/.37,...[4,7.5,10.5,13,18.5,20,21.4].map(s=>1-Math.abs(t-s)/.137),(t-25.236)/.764));
    return cv.toDataURL('image/jpeg',.943).split(',')[1]
   }
  },[width,height,fps]);
  const temp=path.join(dir,'星釀魔藥課.mp4');
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.32,afade=t=out:st=23.66:d=2.32','-t',String(duration),'-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  for(let i=0;i<fps*duration;i++){
   const bytes=Buffer.from(await p.evaluate(n=>window.take(n),i),'base64');
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   if(i%48===24)fs.writeFileSync(path.join(dir,'film'+i+'.jpg'),bytes)
  }
  ff.stdin.end();const [code]=await done;if(code)throw Error('Encode '+code);
  fs.copyFileSync(temp,path.join(root,'暮星學院－星釀魔藥課.mp4'));
  console.log('Encoded',fps*duration,'potion frames.')
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})






