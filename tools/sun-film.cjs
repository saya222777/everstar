// Fixed-timestep overview filmed from the opening scene and in-game bird ride.
// Set FFMPEG to a local NVENC build. Reuse the game's bundled original waltz.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','solarium');
const width=1600,height=900,fps=24,duration=28;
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
   journal.stamps.dungeon='無聲鐘印';
   journal.state['solarium/dawn']=2;journal.state['solarium/dusk']=1;
   transfer('solarium');actor.visible=contact.visible=false;
   const dt=1/fps;time=1.81;
   const darken=(a)=>{c.fillStyle='rgba(22,10,34,'+clamp(a,0,1)+')';c.fillRect(0,0,width,height)};
   const play=t=>{riding.age=t;updateRide(0)};
   window.take=index=>{
    const t=index/fps;
    if(t>=3.99&&!journal.state['solarium/bridge'])active.events.find(a=>a.scales).run();
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    if(t<4){
     camera.position.set(.13*t,2.95,34-3.31*t);camera.lookAt(0,7.67,-28.9)
    }else if(t<10){
     camera.position.set(2.6-.36*(t-4),3.7+.26*(t-4),-5.7-(t-4)*1.114);camera.lookAt(0,9.675,-31)
    }else{
     if(!riding)active.events.find(a=>a.bird).run();
     play(t<18?t-10:37.445+t-18)
    }
    sky.position.copy(camera.position);campusCulling();renderer.render(scene,camera);
    c.drawImage(canvas,0,0);c.save();
    const vignette=c.createRadialGradient(800,412,212,800,433,1080);
    vignette.addColorStop(0,'#23083300');vignette.addColorStop(1,'#26072585');c.fillStyle=vignette;c.fillRect(0,0,width,height);
    if(t<4){
     c.globalAlpha=clamp((3.82-t)*2.6,0,1);darken(.165);c.textAlign='center';c.shadowBlur=20;c.shadowColor='#2b1328';
     c.fillStyle='#fff0ce';c.font='bold 88px PMingLiU,serif';c.fillText('日 輪 之 翼',800,659);
     c.fillStyle='#ffdc96';c.font='32px PMingLiU,serif';c.fillText('暮 星 學 院　 ·　時 砂 遺 庭',800,746);
     for(const x of [482,1118])compassStar(c,x,625,22,4,'#ffe7ab')
    }
    c.restore();
    darken(Math.max(1-t/.61,...[4,10,18].map(k=>1-Math.abs(t-k)/.22),(t-26.835)/1.165));
    return cv.toDataURL('image/jpeg',.943).split(',')[1]
   }
  },[width,height,fps]);
  const temp=path.join(dir,'日輪之翼.mp4');
  ff=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.32,afade=t=out:st=25.66:d=2.32','-t',String(duration),'-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(ff,'close');
  for(let i=0;i<fps*duration;i++){
   const bytes=Buffer.from(await p.evaluate(n=>window.take(n),i),'base64');
   if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
   if(i%48===24)fs.writeFileSync(path.join(dir,'film'+i+'.jpg'),bytes)
  }
  ff.stdin.end();const [code]=await done;if(code)throw Error('Encode '+code);
  fs.copyFileSync(temp,path.join(root,'暮星學院－日輪之翼.mp4'));
  console.log('Encoded',fps*duration,'solarium frames.')
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


