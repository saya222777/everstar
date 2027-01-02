'use strict';
// Capture only after the last script has been parsed, before creating any dynamic UI.
memories.capture();addSecretRoutes();connectWorkshops();
const el=id=>document.getElementById(id);
const locations=[
 ['映月長橋',...campus.spawn],['星儀中庭',0,8,0,-.18],['藏書大廳',0,-16,0,-.19],
 ['楓葉花園',-16,0,-PI/2,-.035],['觀星露臺',16,0,PI/2,-.062],
 ['白鷺船塢',-48.2,-4,-PI/2,-.064],['時漏庭園',0,-64,0,-.193],['曦羽獸舍',48.2,-4,PI/2,-.064],
];
// Named encounters use the normal first-person camera and movement path.
// Each row gives the subject's position, its height of interest above the
// ground, then the heading and two viewing distances (landscape, portrait).
const portraitCounters=new Map();
for(const [id,key,x,z,h,angle,wide,tall,portraitWidth] of [
 ['campus','lideng',2.666,31.011,1.91,.73,2.04,2.73],
 ['campus','liyin',22.794,5.854,1.16,2.21,2.89,3],
 ['campus','peach',9.218,45.243,2.23,PI/2,2.51,3.598,.59],
 ['campus','dawnmother',62.614,-18.219,3.244,PI/2,4.86,5.405,.615],
 ['campus','duoli',61.453,-23.545,1.62,1.28,2.62,3.25,.67],
 ['campus','meibing',61.462,-12.865,1.62,PI-1.28,2.62,3.25,.67],
 ['campus','cloudcandy',49.219,-18.219,2.103,-PI/2,2.911,3.31,.58],
 ['station','peach',-9.18,-5.948,2.23,-PI/2,2.51,3.598,.59],
 ['express','bluefox',1.755,-6.386,1.153,.791,1.86,2.332,.68],
 ['frost','bells',21.175,-1.819,1.6,PI,4.381,5.781,.72],
 ['feast','icingbear',-7.01,-16.98,2.39,-.132,3.31,3.54,.78],
 ['station','bluefox',-8.326,16.002,3.321,-.852,2.106,2.572,.69],
 ['sugar','caramel',-5.234,-5.565,1.77,-.344,2.89,3.12,.83],
 ['orrery','cranes',0,0,2.074,-.154,3.18,3.82,.711],
 ['elixir','chestnut',0,-9.472,3.31,-.09,3.79,4.56,.84],
 ['campus','nightdragon',-24.401,5.74,1.212,1.821,2.83,3.12],
 ['dorm','button',-3.091,-7.584,1.603,-.91,1.618,1.951],
 ['feast','button',4.617,1.048,1.44,1.75,1.615,1.985],
 ['village','yuzu',18.795,-1.832,.139,.58,2.925,3.18],
 ['loft','banban',-6.908,-3.474,2.45,-1.12,2.45,3.23],
 ['loft','palette',6.716,-3.583,2.65,1.288,2.55,3.28,.69],
 ['glasshouse','dew',0,7.387,1.671,-.208,1.19,2.58],
 ['village','owls',-4.38,12.616,1.68,-2.03,1.63,2.13],
 ['elixir','cauldron',0,0,1.71,-.35,3.89,7.58],
 ['jade','agui',-18.12,2.53,.84,-1.96,2.11,2.68],
 ['jade','baoyue',-18.6,-2.64,.84,-1.09,2.11,2.68]
]){
 const zone=zones.get(id);
 if(portraitWidth){
  if(!portraitCounters.has(zone))portraitCounters.set(zone,[]);
  portraitCounters.get(zone).push({x,z,angle,tall,portraitWidth})
 }
 Object.defineProperty(zone.viewpoints??={},key,{enumerable:true,get(){
  const d=camera.aspect<.88?tall:wide;
  const px=x-d*Math.sin(angle),pz=z+d*Math.cos(angle);
  const eye=zone.terrain(px,pz)+(elixirClass.shifting()?.852:1.676);
  const aim=key==='caramel'&&camera.aspect<.83?angle-.078:angle;
  return [px,pz,aim,Math.atan2(eye-zone.terrain(x,z)-h,d)]
 }})
}
const keys=new Set(),player=V(),speed=V();
let yaw=0,pitch=.025,thirdDistance=5.4,first=false,drag=null,phase=0,run=0,camDist=5.4;
let time=0,last=performance.now(),lastMap=-1;
const atMapleDock=(x,z)=>z>=mapleDock.start&&z<=mapleDock.end&&Math.abs(x-mapleDock.x)<2;
function campusTitle({x,z}){
 if(z< -52||Math.abs(x)>38&&z< -37)return Math.abs(x)<19?'時漏庭園':'北岸拱橋';
 if(Math.abs(x)>38)return locations[x<0?5:7][0];
 if(atMapleDock(x,z))return '楓葉碼頭';
 return locations[z>12?0:z< -12?2:x< -13?3:x>13?4:1][0]
}
function title(){return active===campus?campusTitle(player):active.name}
function stop(){keys.clear();speed.setScalar(0);drag=null;playerJump.reset()}
function go(place,stay=false){
 bridgeRest.stand();
 if(riding)endRide();
 if(!stay && (active!==campus||!campus.ready))activateZone('campus');
 stop();const [,x,z,y,p]=place;player.set(x,terrain(x,z),z);
 if(active===campus)memories.update(player);else el('memory').hidden=true;
 yaw=y;pitch=p;faceTraveller(actor,-y);phase=0;run=0;camDist=active===campus?16:thirdDistance;lastMap=-1;
 el('atlas').hidden=true;el('controls').hidden=true;
 if(showScene)photograph();
 clearTrail();lastMap=-1;el('toast').hidden=true;
}
function inside(x,z) {
 return active.paths.some(([mx,mz,w,d,round])=>round?(x-mx)**2+(z-mz)**2<=w*w*.25:Math.abs(x-mx)<=w/2 && Math.abs(z-mz)<=d/2)
}
function blocked(x,z,y,r,cam=false){
 if(!cam){
  const s=active===campus?.7:.38;
  for(const dx of [-s,s])for(const dz of [-s,s])if(!inside(x+dx,z+dz))return true;
  if(active===campus&&z< -9&&z> -12&&Math.abs(Math.abs(x)-5.4)<.27)return true;
 }
 for(const w of walls)if(y>=w.bottom-r&&y<=w.top+r&&x>w.x0-r&&x<w.x1+r&&z>w.z0-r&&z<w.z1+r)return true;
 for(const p of circles)if(y>=p.bottom-r&&y<=p.top+r&&(p.x-x)**2+(p.z-z)**2<(r+p.r)**2)return true;
 return false
}
function step(dt){
 const input=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 yaw+=input('ArrowRight','ArrowLeft')*dt*1.82;
 pitch=clamp(pitch+input('ArrowDown','ArrowUp')*dt*1.2,-1.26,1.11);
 const f=riding?0:input('KeyW','KeyS'),s=riding?0:input('KeyD','KeyA'),sy=Math.sin(yaw),cy=Math.cos(yaw);
 if(bridgeRest.seated&&(f||s||elixirClass.isCat()))bridgeRest.stand();
 const skating=!riding&&active.skating?.(player.x,player.z);
 const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');
 const amount=(skating?(sprint?10.7:6.52):(sprint?7.8:5.2))/Math.max(1,Math.hypot(f,s));
 const blend=1-Math.exp(-dt*(skating?(f||s?4.17:2.76):15));
 speed.x+=((sy*f+cy*s)*amount-speed.x)*blend;
 speed.z+=((-cy*f+sy*s)*amount-speed.z)*blend;
 const {x,z}=player,footing=player.y-playerJump.height;
 const n=Math.ceil(dt*70);
 for(let i=0;i<n;i++){
  const px=player.x+speed.x*dt/n,pz=player.z+speed.z*dt/n;
  if(!blocked(px,player.z,footing+.42,.34))player.x=px;
  if(!blocked(player.x,pz,footing+.42,.34))player.z=pz;
 }
 const travel=Math.hypot(player.x-x,player.z-z);
 run+=(Math.min(1,travel/Math.max(.0001,dt*4.5))-run)*blend;phase+=travel*2.8;
 if((f||s)&&travel>.00001){
  const a=Math.atan2(-speed.x,-speed.z)-actor.rotation.y;
  faceTraveller(actor,actor.rotation.y+Math.atan2(Math.sin(a),Math.cos(a))*blend)
 }
 const ground=terrain(player.x,player.z);
 playerJump.tick(dt,ground);
 player.y=footing+(ground-footing)*(1-Math.exp(-dt*25))+playerJump.height;
 actor.position.set(player.x,ground+playerJump.height,player.z);contact.position.set(player.x,ground+.043,player.z);
 walk(time,phase,run);flutter(time);
 // Trace from the traveller toward the camera, including lintels and furniture.
 const salute=elixirClass.salute();
 // Frame both towers above the hat on arrival. Fade the wider view when
 // the player approaches the steps, turns aside or manually zooms in.
 const entry=active===campus&&!bridgeRest.seated&&!first&&!riding?
  T.MathUtils.smoothstep(player.z,23,35)*(1-T.MathUtils.smoothstep(player.z,37,43))*
  (1-T.MathUtils.smoothstep(Math.abs(player.x),1.7,4))*T.MathUtils.smoothstep(cy,.47,.93)*
  T.MathUtils.smoothstep(thirdDistance,3.18,5.4):0;
 const d=first?0:T.MathUtils.lerp(thirdDistance+entry*3.64,2.803,salute),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rise=Math.min(.95,d*.178)+entry*1.687,back=d*cp-rise*sp;
 const eyeLevel=player.y-(first?0:playerJump.height*.72)-(bridgeRest.seated?.102:0);
 const pivot=V(player.x,eyeLevel+(elixirClass.isCat()?(first?.852:1.067-.27*salute):1.676),player.z);
 const dest=V(-sy*back,d*sp+rise*cp,cy*back);
 const len=dest.length();dest.normalize();
 let limit=len;
 for(let k=.1;k<=len;k+=.09){
  const x=pivot.x+k*dest.x,y=pivot.y+k*dest.y,z=pivot.z+k*dest.z;
  if(y<terrain(x,z)+.22||blocked(x,z,y,.14,true)){limit=Math.max(0,k-.12);break}
 }
 camDist=Math.min(limit,camDist+(limit-camDist)*(1-Math.exp(-dt*12)));
 camera.position.copy(pivot).addScaledVector(dest,camDist);
 camera.rotation.set(-pitch,-yaw,0,'YXZ');
 actor.visible=!showScene&&!first&&camDist>1.92;
 if(actor.visible)active.frameView?.(camera,player,yaw,pitch);
 contact.visible=actor.visible;
 sky.position.copy(camera.position);
}
el('plan').onclick=e=>{
 const rect=el('plan').getBoundingClientRect(),[cx,cz,range]=mapFrame();
 const x=((e.clientX-rect.left)/rect.width-.5)*range+cx,z=((e.clientY-rect.top)/rect.height-.5)*range+cz;
 let closest=active.events.map(a=>[a,Math.hypot(a.x-x,a.z-z)]).sort((a,b)=>a[1]-b[1])[0];
 if(closest&&closest[1]<range*.056){guideFromBook(closest[0]);return}
 if(active===campus&&inside(x,z)){
  if(atMapleDock(x,z))go(['楓葉碼頭',...campus.viewpoints.mapledock]);
  else go(locations[z< -52?6:x< -38?5:x>38?7:z>12?0:z< -12?2:x< -13?3:x>13?4:1])
 }
};
function viewSwitch(){first=!first;if(first)pitch=clamp(pitch,-1.2,.94)}
function hideHUD(){el('hud').classList.toggle('off');document.activeElement.blur()}
function home(){thirdDistance=5.4;first=false;go(locations[0])}
el('home').onclick=home;el('perspective').onclick=viewSwitch;
el('jump').onclick=playerJump.start;
el('hide').onclick=hideHUD;setupAtlas();
locations.forEach(place=>{
 const btn=document.createElement('button');btn.textContent=place[0];btn.onclick=()=>go(place);el('places').append(btn)
});
if(zones.has('haven')){
 const button=document.createElement('button');button.textContent='雲眠小築';
 button.title='回到雲海上的房間';button.onclick=()=>transfer('haven');
 el('places').append(button)
}
window.addEventListener('blur',stop);
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 if(e.code==='Space'){
  if(!el('atlas').hidden||document.querySelector('dialog[open]')||e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return;
  e.preventDefault();if(!e.repeat)playerJump.start();return
 }
 if(e.repeat)return;
 if(e.code==='Escape'){
  if(!el('controls').hidden)controls();else if(!el('atlas').hidden)closeBook();else if(showScene)photograph();else if(riding)endRide();else el('hud').classList.remove('off');return
 }
 if(e.code==='Slash'){controls();return}
 if(e.code==='KeyM'){atlas();return}
 if(e.code==='KeyJ'){atlas('log');return}
 if(e.code==='KeyI'){atlas('kit');return}
 if(!el('atlas').hidden)return;
 if(e.code==='KeyP')photograph();
 if(e.code==='KeyG'){launchGlider();return}
 if(e.code==='KeyF'){if(riding)endRide();else if(active===campus)startRide(Object.keys(journal.stamps).length===7);else tell('回到學院就能乘著星鯨飛行。');return}
 if(e.code==='KeyN')toggleNight();
 if(e.code==='KeyY')toggleMorning();
 if(e.code==='KeyT')weather.cycle();
 if(e.code==='KeyQ'){postcard();return}
 if(e.code==='KeyB')el('music').click();
 if(e.code==='Digit4'||e.code==='Numpad4'){guideStar();return}
 if(e.code==='KeyK')toggleWings();
 if(e.code==='KeyL')toggleLamp();
 if(e.code==='KeyO')toggleInkFox();
 if(e.code==='KeyU')toggleCrown();
 if(e.code==='KeyC')courtDragon.toggle();
 if(e.code==='KeyZ')elixirClass.cast();
 if(e.code==='KeyX')elixirClass.wave();
 if(e.code==='KeyE'){e.preventDefault();if(riding)endRide();else if(!showScene)interact()}
 if(e.code==='KeyR')home();if(e.code==='KeyV')viewSwitch();if(e.code==='KeyH')hideHUD();
 if(e.code.startsWith('Arrow'))e.preventDefault();
 keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 document.activeElement.blur();drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(!drag)return;yaw+=(e.clientX-drag.x)*.005;pitch=clamp(pitch+(e.clientY-drag.y)*.004,-1.26,1.11);
 drag={x:e.clientX,y:e.clientY};
});
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null;
canvas.addEventListener('wheel',e=>{
 if(first&&e.deltaY>0){first=false;thirdDistance=3.6}
 else if(!first)thirdDistance=clamp(thirdDistance+e.deltaY*.006,3,9);
 e.preventDefault()
},{passive:false});
let drawBudget=2160000,frameAccum=0,frameCount=0;
function autoScale(dt){
 if(dt<=0||dt>=.076||document.hidden)return;
 frameAccum+=dt;frameCount++;
 if(frameAccum<2.3)return;
 const fps=frameCount/frameAccum,old=drawBudget;
 if(fps<34&&innerWidth*innerHeight*devicePixelRatio**2>850000)drawBudget=Math.max(854000,Math.min(drawBudget,innerWidth*innerHeight*devicePixelRatio**2)*.78);
 else if(fps>54&&drawBudget<2160000)drawBudget=Math.min(2160000,drawBudget*1.14);
 frameCount=frameAccum=0;
 if(old!==drawBudget)resize()
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(drawBudget/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
// Fit the outstretched wand and the chef's tail on narrow phones. Ease
// back to the normal lens as the visitor leaves the counter or turns away.
function frameCounter(){
 let zoom=1;
 const counters=first&&!riding&&portraitCounters.get(active);
 if(counters)for(const {x,z,angle,tall,portraitWidth} of counters){
  if(camera.aspect>=portraitWidth)continue;
  const near=1-T.MathUtils.smoothstep(Math.hypot(player.x-x,player.z-z),tall+.1,tall+2.4);
  const facing=T.MathUtils.smoothstep(Math.cos(yaw-angle),.42,.92);
  zoom=Math.min(zoom,T.MathUtils.lerp(1,Math.max(.54,camera.aspect/portraitWidth),near*facing))
 }
 if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
}
function frame(now){
 const dt=clamp((now-last)/1000,0,.08);last=now;
 if(el('atlas').hidden){
  autoScale(dt);time+=dt;clockUniform.value=time;step(dt);
  motes.position.set(Math.sin(time*.4),Math.sin(time*.83)*.58,Math.cos(time*.6)*1.3);
  fireflies.position.set(Math.cos(time*.24)*2,Math.cos(time*.62)*.94,Math.sin(time*.4)*2);
  tickZone(dt);moveSky(dt);followStar(dt);updateRide(dt);followLamp(time,dt);weather.tick(dt);dawnFlight(dt);festival(time);if(!showScene&&!riding)fieldHints();
  if(time-lastMap>.075){
   lastMap=time;el('zone').textContent=title();mapDraw('radar')
  }
  elixirClass.hub();elixirClass.actorPose(time,dt);
  frameCounter();followInkFox(time,dt);courtDragon.follow(time,dt);campusCulling();active.beforeDraw?.();renderer.render(scene,camera);el('cover').hidden=true;
 }else if(pageType==='kit')wardrobe.render(now);
 requestAnimationFrame(frame)
}
wardrobe.setup();resize();home();
if(travelCopy&&zones.has(travelCopy.zone)){
 const {where,zone}=travelCopy;
 weather.setMode(travelCopy.weather||0);night=!!travelCopy.night;moonlight=Number(night);setMorning(!!travelCopy.morning);daybreak=Number(morning);
 el('night').setAttribute('aria-pressed',String(night));first=!!travelCopy.first;
 activateZone(zone);
 const [x,z]=where;
 go([active.name,...(blocked(x,z,terrain(x,z)+.42,.34)?active.spawn:where)],true);
 tell('歡迎回來。已展開你的旅程副本。')
}else if(location.hash.startsWith('#visit=')){
 const args=new URLSearchParams(location.hash.slice(1)),id=args.get('visit');
 if(zones.has(id)){
  // A plain district link starts at its entrance. Only a photo link with
  // coordinates should point the guide star at an event (including 0,0).
  const x=args.has('x')?Number(args.get('x')):NaN,z=args.has('z')?Number(args.get('z')):NaN;
  const dock=id==='campus'?(atMapleDock(x,z)?['楓葉碼頭',...campus.viewpoints.mapledock]:
   z< -50?locations[6]:x< -40?locations[5]:x>40?locations[7]:z< -12&&Math.abs(x)<10?locations[2]:null):null;
  if(id==='solarium'&&!journal.stamps.dungeon){
   transfer('dungeon');guideStar()
  }else{
   // Only named, tested poses may replace the entrance on a scenery link.
   const views=zones.get(id).viewpoints,key=args.get('view');
   const view=views&&Object.prototype.hasOwnProperty.call(views,key)?views[key]:null;
   if(view)first=true;
   transfer(id,view||dock?.slice(1));
   const goal=active.events.find(a=>Math.hypot(a.x-x,a.z-z)<.115);
   if(goal)guideStar(!goal.enabled||goal.enabled()?goal:undefined)
   if(id==='campus'&&args.get('ride')==='whale')startRide(Object.keys(journal.stamps).length===7)
  }
 }
}
requestAnimationFrame(frame);

