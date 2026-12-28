// Capture the five encounters from a fresh offline Pages build.
// node tools/build-pages.cjs && node tools/companions-film.cjs
// Requires Chrome, Playwright and ffmpeg (set FFMPEG to its path).
'use strict';
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{once}=require('node:events'),{spawn}=require('node:child_process');
const out=path.resolve(__dirname,'../checks/companions'),fps=24;
const review=process.argv.includes('--stills');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 let ff;
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(()=>{
   const next=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)
  });
  await p.goto(pathToFileURL(path.join(out,'../pages/index.html')).href+'#visit=dorm&view=mian');
  await p.evaluate(fps=>{
   const view=document.createElement('canvas'),c=view.getContext('2d',{alpha:false});
   view.width=1280;view.height=720;
   const dt=1/fps;
   const act=key=>active.events.find(e=>e[key]).run();
   const aim=(x,y,z,tx,ty,tz,fov)=>{
    camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);
    camera.fov=fov;camera.updateProjectionMatrix()
   };
   window.loadShot=async shot=>{
    const [id,key,pet]=[['dorm','mian','綿綿'],['village','jinju','金橘師傅'],
     ['campus','mowei','墨尾'],['haven','cotton','星縫玩偶・小棉球'],['haven','yue','棉月']][shot];
    if(riding)endRide();
    first=true;transfer(id,zones.get(id).viewpoints[key]);
    const mesh=active.root.getObjectByName(pet);
    if(!mesh?.isSkinnedMesh)throw Error(pet);
    while(!mesh.material.map)await new Promise(resolve=>requestAnimationFrame(resolve));
    for(let i=0;i<24;i++)tickZone(dt);
    if(shot===1)active.events.find(a=>a.x===-5.646).run();
    if(shot===2){
     for(let i=0;i<=3;i++)active.events.find(e=>e.moonbook===i).run();
     for(let i=0;i<Math.round(10.36*fps);i++)updateRide(dt)
    }
    if(shot===4){
     act('moonBell');act('carrot');
     for(let i=0;i<96;i++)tickZone(dt);
     go([active.name,...active.viewpoints.yue],true)
    }
    actor.visible=contact.visible=false;frame(last+1000*dt)
   };
   window.renderShot=(shot,i,frames,capture)=>{
    const t=i/fps,k=i/(frames-1);
    if(shot===0&&(i===19||i===74))interact();
    if(shot===1&&i===23)interact();
    if(shot===3&&(i===21||i===64))interact();
    if(shot===4&&i===14)act('moonHare');
    time+=dt;clockUniform.value=time;tickZone(dt);moveSky(dt);weather.tick(dt);
    if(shot===2)updateRide(dt);
    if(!capture)return;
    if(shot===0)aim(-3.74+1.37*k,1.77+.25*k,-2.08-.15*k,-3.39,1.652+.22*Math.sin(k*PI),-5.062,47);
    if(shot===1)aim(-2.01-1.85*k,2.23+.32*k,-7.96,-3.61,1.94,-10.72,44);
    if(shot===3)aim(-2.57-.63*k,2.36+.18*k,.41-.48*k,-5.87,2.013,-.102,45);
    if(shot===4){
     const lift=T.MathUtils.smootherstep(k,.56,1);
     aim(-1.65+2.84*k,2.75-.64*lift,-9.82-.37*Math.sin(k*PI)+1.18*lift,.062,1.995+.97*lift,-14.96,47+5*lift)
    }
    actor.visible=contact.visible=false;sky.position.copy(camera.position);
    campusCulling();active.beforeDraw?.();renderer.render(scene,camera);
    c.drawImage(canvas,0,0,view.width,view.height);
    const fade=clamp(Math.min(i,frames-1-i)/6,0,1);
    if(fade<1){c.fillStyle='rgba(12,13,38,'+(1-fade)+')';c.fillRect(0,0,view.width,view.height)}
    return view.toDataURL('image/jpeg',.96).split(',')[1]
   }
  },fps);
  let done;
  if(!review){
   ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-framerate',String(fps),'-f','image2pipe',
    '-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','4','-crf','17','-pix_fmt','yuv420p',
    '-movflags','+faststart',path.join(out,'companions.mp4')],{windowsHide:true,stdio:['pipe','inherit','inherit']});
   done=once(ff,'close')
  }
  for(const [s,seconds] of [4.5,4,8,4.5,8].entries()){
   const n=seconds*fps;
   await p.evaluate(s=>loadShot(s),s);
   for(let i=0;i<n;i++){
    const still=i%fps===12;
    const data=await p.evaluate(a=>renderShot(...a),[s,i,n,!review||still]);
    if(!data)continue;
    const frame=Buffer.from(data,'base64');
    if(still)fs.writeFileSync(path.join(out,s+'-'+Math.floor(i/fps)+'.jpg'),frame);
    if(ff&&!ff.stdin.write(frame))await once(ff.stdin,'drain')
   }
   console.log('Scene',s,seconds+'s')
  }
  if(ff){ff.stdin.end();const [code]=await done;if(code)throw Error('FFmpeg '+code)}
  if(errors.length)throw Error(errors.join(', '))
 }finally{if(ff&&ff.exitCode===null)ff.kill();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
