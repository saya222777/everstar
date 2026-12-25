// Deterministic in-engine cinematography and optional local NVENC export.
// node tools/reel.cjs                     contact sheet sources
// node tools/reel.cjs render              full music-synced 79 second MP4
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {spawn}=require('node:child_process'), {once}=require('node:events');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','reel');
const fps=30,render=process.argv[2]==='render',width=render?1600:960,height=width*.5625;
const scenes=[
 // in, district, label, start camera, end camera, look at start, look at end, lens, scene setup, time of day
 [0,'campus','',[5.15,13.85,65],[-1.89,9.8,55],[0,11,-11],[0,12,-9],54,[],false],
 [7,'campus','映月長橋',[-1.9,1.1,41.2],[.1,.98,32.8],[.6,2.5,20],[.1,2.25,10],58,[],false],
 [13,'campus','藏書大廳',[.3,2.53,-14.1],[-1.08,3.47,-21.3],[0,5.7,-32],[.36,6.2,-35],67,[],false],
 [18,'dorm','星絨宿舍',[.3,2.38,10.6],[-.65,1.89,4.59],[0,2.23,-5],[.15,2.78,-5],63,[4,5],false],
 [23,'feast','燭宴餐廳',[.13,3.07,12.68],[-1.55,4.65,4.42],[0,4.55,-8.5],[.32,5.28,-8.6],63,[2,3],false],
 [28,'village','錦鱗水鎮',[-1.3,2.03,15.33],[.47,2.78,9.71],[.17,3.5,2],[.21,4.55,-2.31],67,[0,6,8],true],
 [34,'forest','霧鹿森庭',[.93,2.03,11.48],[2.28,1.86,5.67],[0,3.5,-4],[.22,3.4,-4.3],56,[2,3,4],false],
 [39,'dungeon','沉鐘地牢',[-2.27,3.77,15.69],[-1.66,2.35,4.14],[.7,4.42,-8],[0,4.32,-10],61,[2,3,4],false],
 [44,'cave','晶潮洞窟',[.2,2.42,14.95],[-1.34,2.37,-.85],[0,4.21,-3],[.48,4.72,-10.65],64,[2,4],false],
 [50,'lagoon','沉星海庭',[-1.12,2.6,18.83],[1.39,2.83,9.09],[0,4.54,-9],[0,4.75,-8],65,[],false],
 [56,'glasshouse','月露溫室',[.28,3.34,15.63],[-1.3,2.42,9.91],[0,4.84,-4],[.14,4.56,-4],63,[1,2,3,3,3,0],false],
 [62,'orrery','天穹星塔',[.18,2.12,20.72],[-1.66,3.38,13.87],[0,8.14,0],[.3,9.29,0],68,[],false],
 [67,'campus','星鯨巡遊',[0,0,0],[0,0,0],[0,0,0],[0,0,0],58,[],true],
 [73,'campus','',[1,4.09,34.43],[-3,6,46.5],[0,11,-10],[0,10.05,-10],61,[],true],
 [79]
];
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 let ff=null;
 try{
 const p=await b.newPage({viewport:{width,height}});
 const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 await p.context().setOffline(true);
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 await p.goto(pathToFileURL(path.join(root,'暮星學院.html')).href);
 await p.evaluate(([width,height,fps])=>{
  renderer.setPixelRatio(1);renderer.setSize(width,height,false);
  const cv=document.createElement('canvas');cv.width=width;cv.height=height;
  const c=cv.getContext('2d',{alpha:false});
  function blend(a,b,u){return V(...a).lerp(V(...b),u)}
  window.shotStart=(s,duration)=>{
   const [start,id,name,from,to,lookA,lookB,fov,events,nighttime]=s;
   if(riding)endRide();
   if(!zones.has(id))throw Error(id+' not ready');
   transfer(id);
   stop();first=false;night=nighttime;moonlight=Number(nighttime);
   active.elapsed=start===0?1.15:start===7?0:start===73?15:3;
   actor.visible=contact.visible=false;
   camera.fov=fov;camera.updateProjectionMatrix();
   for(const a of events)active.events[a]?.run();
   if(start===18)player.set(.34,0,2.832);
   if(start===67)startRide(true);
   if(start===73)weather.cycle();
   for(let i=0;i<24;i++){time+=1/24;tickZone(1/24)}
   window.take=(f,delta)=>{
    const u=f/duration,eased=.6*u+.4*u*u*(3-2*u);
    const dt=delta||1/fps;
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);
    camera.position.copy(blend(from,to,eased));camera.lookAt(blend(lookA,lookB,eased));
    if(start===7){
     actor.visible=contact.visible=true;
     actor.position.set(0,-1.6,36-9*u);actor.rotation.set(0,0,0);contact.position.copy(actor.position);contact.position.y+=.04;
     walk(time,9*u*2.8,.69);
    }
    if(riding){riding.age=5.15+f*1.47;updateRide(0)}
    weather.tick(dt);festival(start+f);sky.position.copy(camera.position);
    renderer.render(scene,camera);c.clearRect(0,0,width,height);c.drawImage(canvas,0,0,width,height);
    window.cleanFrame=()=>cv.toDataURL('image/jpeg',.915).split(',')[1];
    if(f===duration*.5&&['glasshouse','orrery','lagoon'].includes(id)&&width===960)window.thumb=window.cleanFrame();
    c.save();c.scale(width/1600,width/1600);
    const vignette=c.createRadialGradient(800,450,220,800,450,975);
    vignette.addColorStop(0,'#10112700');vignette.addColorStop(1,'#070b2b77');c.fillStyle=vignette;c.fillRect(0,0,1600,900);
    const fadeIn=start===0?1:.33,fadeOut=start===73?1.55:.34;
    const alpha=1-clamp(Math.min(f/fadeIn,(duration-f)/fadeOut),0,1);
    if(name){
     const grad=c.createLinearGradient(0,0,505,0);
     grad.addColorStop(0,'#121a31b5');grad.addColorStop(1,'#10173600');
     c.fillStyle=grad;c.fillRect(0,744,505,92);
     c.translate(98,790);c.globalAlpha=clamp(Math.min(f-.12,duration-f-.22)*2.4,0,1);
     crest(c,0,0,44);c.shadowColor='#08122e';c.shadowBlur=12;
     c.fillStyle='#ffedcd';c.font='bold 35px PMingLiU,serif';c.fillText(name.split('').join(' '),61,12);
    }else{
     const end=start===73;
     const y=end?664:591;
     const shade=c.createLinearGradient(0,465,0,900);shade.addColorStop(0,'#100c2200');shade.addColorStop(1,'#0a0b2bda');
     c.fillStyle=shade;c.fillRect(0,465,1600,435);
     c.textAlign='center';c.fillStyle='#ffefc5';c.shadowColor='#281731';c.shadowBlur=15;
     if(end){
      c.font='bold 43px PMingLiU,serif';c.fillText('明天的你，也要記得回來看夕陽。',800,y+75);
     }else{
      c.font='bold 88px PMingLiU,serif';c.fillText('暮 星 學 院',800,y+45);
      c.font='italic 34px Georgia';c.fillText('Evenstar     ✦     A Journey Through Starlight',800,y+118);
      for(const x of [513,1087]){compassStar(c,x,y+13,20,4,'#ffdc98')}
     }
    }
    c.restore();c.fillStyle='rgba(8,12,27,'+alpha+')';c.fillRect(0,0,width,height);
    return cv.toDataURL('image/jpeg',.94).split(',')[1]
   }
  };
 },[width,height,fps]);
 let finished;
 if(render){
  const bin=process.env.FFMPEG||'ffmpeg';
  ff=spawn(bin,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(root,'music','evening.mp3'),'-c:v','h264_nvenc','-pix_fmt','yuv420p','-preset','p5','-cq','19','-b:v','0','-c:a','aac','-b:a','192k','-af','afade=t=in:st=0:d=0.3,afade=t=out:st=77.9:d=1.1','-t','79','-movflags','+faststart',path.join(dir,'巡禮.mp4')],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  finished=once(ff,'close');
 }
 for(let i=0;i<scenes.length-1;i++){
  const s=scenes[i],duration=scenes[i+1][0]-s[0];
  if(!render && !await p.evaluate(id=>zones.has(id),s[1]))continue;
  await p.evaluate(([s,duration])=>window.shotStart(s,duration),[s,duration]);
  const n=render?fps*duration:3;
  for(let f=0;f<n;f++){
   const data=await p.evaluate(([time,dt])=>window.take(time,dt),render?[f/fps,null]:[[.99,duration*.5,duration-.8][f],1.1]);
   if(!render&&f===1&&['glasshouse','orrery','lagoon'].includes(s[1])){
    const photo=await p.evaluate(()=>window.thumb);
    fs.writeFileSync(path.join(root,'art',s[1]+'.jpg'),Buffer.from(photo,'base64'))
   }
   const buffer=Buffer.from(data,'base64');
   if(render){if(!ff.stdin.write(buffer))await once(ff.stdin,'drain')}
   else fs.writeFileSync(path.join(dir,'shot-'+String(i*3+f).padStart(2,'0')+'.jpg'),buffer);
  }
  console.log(i,s[1],s[2]);
  if(errors.length)throw Error(errors.join('\n'));
 }
 if(render){
  ff.stdin.end();const [code]=await finished;
  if(code)throw Error('Encoder error '+code);
  fs.copyFileSync(path.join(dir,'巡禮.mp4'),path.join(root,'暮星學院－星河巡禮.mp4'))
 }
 }finally{if(ff&&ff.exitCode==null)ff.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

