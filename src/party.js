'use strict';
// In-world presence. All state here is temporary and initialized after memories.capture().
function makeSchoolParty(){
 const members=new Map(),manual=makeManualParty(),waypoint=V();
 const colors=['#ffe19d','#80ffef','#ffa5cf','#b9beff','#ccff8b','#ffc893'];
 const tags=document.createElement('div');
 tags.id='partyTags';el('hud').append(tags);
 let me=null,skyState=null,previousSky=null,hello=-10,lastPanel=0,lastZone=null,lastOverlap=0;
 bridgeRest.setOccupancy((x,z)=>[...members.values()].some(({row:r})=>
  r.zone==='campus'&&r.seated&&Math.hypot(x-r.x,z-r.z)<.55));
 const jumpHeight=()=>riding||typeof playerJump==='undefined'?0:playerJump.height;
 const localPose=()=>{
  const pos=riding?.origin||player;
  return {...partyLook(),x:pos.x,z:pos.z,zone:active.id,a:Math.atan2(Math.sin(actor.rotation.y),Math.cos(actor.rotation.y)),
   jump:jumpHeight(),run:riding?0:run,wave:riding?0:Math.max(greeting(),elixirClass.salute()),riding:!!riding,seated:bridgeRest.seated}
 };
 function greeting(){return clamp(Math.min((time-hello)*6,(hello+2.45-time)*5),0,1)}
 function area(row){
  if(row.zone!=='campus')return zones.get(row.zone).name;
  const {x,z}=row;
  if(z< -52||Math.abs(x)>38&&z< -37)return Math.abs(x)<19?'時漏庭園':'北岸拱橋';
  return locations[Math.abs(x)>38?(x<0?5:7):z>12?0:z< -12?2:x< -13?3:x>13?4:1][0]
 }
 function updatePanel(){
  panel.render({...net.model(),players:[...members.values()].map(({row:r})=>({
   id:r.id,name:r.name,host:r.id==='0',place:area(r),riding:r.riding,
   distance:r.zone===active.id?Math.hypot(r.x-player.x,r.z-player.z):null
  }))})
 }
 function forget(id,quiet=false){
  const m=members.get(id);if(!m)return;
  m.avatar?.dispose();m.label.remove();members.delete(id);
  if(!quiet)tell(m.row.name+' 已離開。');
  updatePanel()
 }
 function reset(){
  for(const id of members.keys())forget(id,true);
  if(previousSky&&active.outdoor)applySky(previousSky);
  skyState=previousSky=me=lastZone=null;hello=-10;
  lastMap=-1
 }
 function applySky(s){
  if(!s||!active.outdoor)return;
  if(weather.mode()!==s.weather)weather.setMode(s.weather);
  if(night!==s.night){night=s.night;el('night').setAttribute('aria-pressed',String(night))}
  if(morning!==s.morning)setMorning(s.morning)
 }
 function sync(rows,id,sky){
  if(!me&&id!=='0')previousSky={weather:weather.mode(),night,morning};
  me=id;skyState=sky;
  const ids=new Set(rows.map(r=>r.id));
  for(const key of members.keys())if(!ids.has(key))forget(key);
  let changed=false;
  for(const r of rows){
   if(r.id===me)continue;
   let m=members.get(r.id);
   if(m&&m.row.name!==r.name){forget(r.id,true);m=null}
   if(!m){
    const label=document.createElement('div');label.hidden=true;label.className='partyNameplate';
    label.style.setProperty('--friend',colors[+r.id]);tags.append(label);
    m={row:r,label,visible:false,avatar:null,walk:0,jump:0,jumpAt:performance.now()};
    members.set(r.id,m);changed=true;
    tell(r.name+' 在'+area(r)+'。按 1 可以前往會合。',4200)
   }
   if(m.row.jump!==r.jump||m.row.zone!==r.zone)m.jumpAt=performance.now();
   if(m.row.zone!==r.zone||m.row.riding!==r.riding){
    if(m.row.zone!==r.zone)tell(r.name+' 前往'+area(r)+'。按 1 可以跟上。');
    changed=true;m.visible=false
   }
   m.row=r
  }
  if(changed)updatePanel()
 }
 const net=makePartyNetwork({pose:localPose,sync,reset,change:updatePanel,note:tell,depart:id=>forget(id)});
 const panel=makePartyPanel({
  host:net.host,join:net.join,kick:net.kick,retry:net.retry,meet,wave,photo,
  leave(){net.leave();tell('已回到單人探索。')},
  manual(name){
   panel.close();stop();
   manual.open({name:net.hosting()?net.model().name:name,hosting:net.hosting(),
    connect:result=>{net.manual(result);panel.open()},
    cancel:()=>panel.open()})
  }
 });
 function wave(){
  if(!net.connected()){tell('先按 1 邀請好友同行。');return}
  if(riding||showScene)return;
  if(elixirClass.isCat())elixirClass.wave();
  hello=time;
  sparks(player.x,player.y+(elixirClass.isCat()?.86:1.83),player.z,0xffdb8e)
 }
 function photo(){
  if(!net.connected()||riding||showScene)return;
  const friends=[...members.values()].filter(m=>m.visible&&m.row.zone===active.id&&
   !m.row.riding&&Math.hypot(m.row.x-player.x,m.row.z-player.z)<6);
  if(!friends.length){tell('靠近房友再按 3，一起拍一張合照。');return}
  const local=elixirClass.isCat()?scene.children.find(o=>o.name==='星釀貓'):actor;
  if(!local)return;
  // Only this render faces the lens. Nobody's movement or live camera is changed.
  const cast=[local,...friends.map(m=>m.avatar.root)],allCats=elixirClass.isCat()&&friends.every(m=>m.row.cat);
  const view=camera.position.clone(),direction=camera.quaternion.clone();
  const snapshots=cast.map(o=>[o,o.rotation.clone(),o.visible]);
  const center=cast.reduce((sum,o)=>sum.add(o.position),V()).divideScalar(cast.length);
  const tall=allCats?1.28:2.38;
  center.y+=tall*.424;
  const barrier=(x,y,z)=>y<terrain(x,z)+.15||blocked(x,z,y,.12,true);
  let best=null;
  for(let i=0;i<24;i++){
   const angle=yaw+TAU*i/24,c=Math.cos(angle),s=Math.sin(angle);
   const horizontal=[],ahead=[];
   let dist=0,score=Math.cos(angle-yaw)*.54;
   for(const o of cast){
    const x=o.position.x-center.x,z=o.position.z-center.z;
    const u=x*c+z*s,v=z*c-x*s;
    for(const prior of horizontal)score-=3*Math.max(0,1.17-Math.abs(prior-u));
    horizontal.push(u);ahead.push(v);
    dist=Math.max(dist,v+Math.max(tall*1.62+Math.abs(o.position.y+tall*.424-center.y)*2,
       (Math.abs(u)+.91)/(.47*camera.aspect)))
   }
   const point=V(center.x-s*dist,center.y+dist*.115,center.z+c*dist);
   if(barrier(point.x,point.y,point.z))continue;
   const ray=V();
   for(const o of cast){
    const target=o.position.clone();target.y+=tall*.64;
    for(let k=.05;k<.96;k+=.05){
     ray.lerpVectors(point,target,k);
     if(barrier(ray.x,ray.y,ray.z)){score-=20;break}
    }
   }
   score-=(Math.max(...ahead)-Math.min(...ahead))*.4;
   if(!best||score>best.score)best={score,point}
  }
  if(!best||best.score< -15){tell('這裡太擠了，找一塊空地並肩站好再試試。');return}
  try{
   camera.position.copy(best.point);camera.lookAt(center);camera.updateMatrixWorld();
   for(const o of cast){
    o.visible=true;
    o.rotation.set(0,Math.atan2(o.position.x-best.point.x,o.position.z-best.point.z),0)
   }
   postcard()
  }finally{
   for(const [o,rotation,visible] of snapshots){o.rotation.copy(rotation);o.visible=visible}
   camera.position.copy(view);camera.quaternion.copy(direction);camera.updateMatrixWorld()
  }
 }
 // Prefer a free spot to the side of a friend, checking this player's actual
 // bridges, walkable area, current terrain and everyone already standing nearby.
 function freeSpot(r,side=false){
  const theta=(side?-yaw:r.a)+(side?([0,0,6,2,4,8][Number(me)]||0)*PI/6:0);
  for(const rad of [1.56,2.32,1.12,3.25,4.1]){
   for(const n of [0,6,1,-1,5,7,2,-2,4,8,3,9]){
    const angle=theta+PI*n/6;
    const x=r.x+rad*Math.cos(angle),z=r.z-rad*Math.sin(angle);
    if(!inside(x,z)||blocked(x,z,terrain(x,z)+.42,.34))continue;
    if(Math.abs(terrain(x,z)-terrain(r.x,r.z))>1.02)continue;
    if(active.id==='solarium'&&z< -9&&!journal.state['solarium/bridge'])continue;
    if([...members.values()].some(({row:o})=>o.zone===active.id&&Math.hypot(x-o.x,z-o.z)<1))continue;
    return [x,z]
   }
  }
 }
 function meet(id){
  const r=members.get(id)?.row;
  if(!r){tell('這位同伴已經離開了。');return}
  if(riding)endRide();
  if(r.zone==='solarium'&&(!journal.stamps.dungeon||(r.z< -9&&!journal.state['solarium/bridge']))){
   if(!journal.stamps.dungeon){transfer('dungeon');guideStar();tell('先完成沉鐘地牢，才能前往同伴所在的時砂遺庭。')}
   else{transfer('solarium');guideStar();tell('先讓浮橋升起，才能到達同伴所在的神殿。')}
   return
  }
  if(active.id!==r.zone)transfer(r.zone);
  const target=freeSpot(r);
  if(!target){tell('附近沒有安全的落腳處，請從地圖上尋找同伴。');return}
  const [x,z]=target;
  // Stand side by side, with the lens pointing slightly toward the other
  // traveller. Looking directly at them would hide them behind our hat.
  const towards=Math.atan2(r.x-x,z-r.z);
  const delta=Math.atan2(Math.sin(towards+r.a),Math.cos(towards+r.a));
  const face=towards-(delta<0?-1:1)*1.24;
  go(['',x,z,face,.03],true);
  first=false;
  sparks(x,terrain(x,z)+.72,z,0x86ffe6);
  tell(r.riding?r.name+' 正在巡遊，這裡是出發點。':'已抵達 '+r.name+' 身邊。按 2 打聲招呼！')
 }
 function clearOverlap(){
  if(!me||riding||jumpHeight()>0||run>.1||showScene)return;
  // No pushing during movement. Only spread out when two players arrive at
  // precisely the same spawn point. The host never has to move.
  const other=[...members.values()].find(({row:r,jump})=>r.id<me&&r.zone===active.id&&!r.riding&&!jump&&r.run<.1&&Math.hypot(player.x-r.x,player.z-r.z)<.16);
  if(!other)return;
  if(bridgeRest.seated){bridgeRest.moveAside();return}
  const point=freeSpot(other.row,true);
  if(point){player.set(point[0],terrain(...point),point[1]);speed.setScalar(0);lastMap=-1}
 }
 function plate(m,x,y,z,d){
  const {row:r,label}=m;
  if(d>35||d<.7||riding||showScene){label.hidden=true;return}
  waypoint.set(x,y+(r.cat?1.54:2.64),z).project(camera);
  if(Math.abs(waypoint.x)>.96||Math.abs(waypoint.y)>.93||Math.abs(waypoint.z)>1){label.hidden=true;return}
  const text=(r.wave>.12?'✧ 嗨！　':r.id==='0'?'♛　':'✦　')+r.name;
  if(text!==label.textContent)label.textContent=text;
  label.classList.toggle('saluting',r.wave>.12);label.hidden=false;
  label.style.left=(waypoint.x+1)*50+'%';label.style.top=(1-waypoint.y)*50+'%';
  label.style.opacity=clamp((35-d)*.1,.38,1)
 }
 function frame(dt){
  if(!net.connected())return;
  applySky(skyState);
  const now=performance.now();
  if(now-lastPanel>360||active.id!==lastZone){updatePanel();lastPanel=now;lastZone=active.id}
  if(now-lastOverlap>320){clearOverlap();lastOverlap=now}
  const lift=greeting();
  if(lift&&!elixirClass.isCat()&&!riding){
   const arm=limbs[0].arm;
   arm.rotation.set(arm.rotation.x*(1-lift)-.635*lift,arm.rotation.y*(1-lift)-.343*lift,
    arm.rotation.z*(1-lift)+lift*(-2.16+.328*Math.sin(time*9.7)),'XZY')
  }else if(!jumpHeight()&&limbs[0].arm.rotation.y!==0)limbs[0].arm.rotation.set(limbs[0].arm.rotation.x,0,0,'XYZ');
  camera.updateMatrixWorld();
  for(const m of members.values()){
   const r=m.row,d=Math.hypot(player.x-r.x,player.z-r.z);
   if(showScene||r.zone!==active.id||r.riding||d>75||!inside(r.x,r.z)||
      (active.id==='solarium'&&r.z< -9&&!journal.state['solarium/bridge'])){
    if(m.avatar)m.avatar.root.visible=false;
    m.label.hidden=true;m.visible=false;continue
   }
   if(!m.avatar){
    const oldSeed=seed;
    try{m.avatar=makePartyAvatar()}finally{seed=oldSeed}
    scene.add(m.avatar.root)
   }
   const a=m.avatar.root,p=a.position;
   const snap=!m.visible||Math.hypot(p.x-r.x,p.z-r.z)>4.2;
   const f=snap?1:1-Math.exp(-dt*16);
   p.x+=(r.x-p.x)*f;p.z+=(r.z-p.z)*f;
   // Never leave a suspended client hovering on the last airborne sample.
   const height=now-m.jumpAt<700?r.jump:0;
   m.jump+=(height-m.jump)*(snap?1:1-Math.exp(-dt*21));
   if(!height&&m.jump<.004)m.jump=0;
   p.y=terrain(p.x,p.z)+m.jump;
   a.visible=camera.position.distanceToSquared(waypoint.set(p.x,p.y+(r.cat?.66:1.5),p.z))>.34;
   const turn=r.a-a.rotation.y;
   faceTraveller(a,a.rotation.y+Math.atan2(Math.sin(turn),Math.cos(turn))*f);
   m.walk+=(r.run-m.walk)*f;
   m.avatar.update({...r,run:m.walk,jump:m.jump},dt,time);
   if(!m.visible||r.wave>.1&&!m.saluting)sparks(p.x,p.y+(r.cat?.89:1.76),p.z,0x9effec);
   m.saluting=r.wave>.1;m.visible=true;
   plate(m,p.x,p.y,p.z,d);
   if(!a.visible)m.label.hidden=true
  }
 }
 function draw(ctx,scale,large){
  for(const {row:r} of members.values()){
   if(r.zone!==active.id||r.riding)continue;
   let x=r.x,z=r.z;
   if(!large){
    const dx=x-player.x,dz=z-player.z,k=Math.min(1,(active===campus?17.25:13)/Math.max(.01,Math.hypot(dx,dz)));
    x=player.x+dx*k;z=player.z+dz*k
   }
   ctx.save();ctx.translate(x,z);ctx.scale(scale,scale);
   ctx.fillStyle=colors[+r.id];ctx.strokeStyle='#171a3e';ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(0,0,10,0,TAU);ctx.fill();ctx.stroke();
   ctx.fillStyle='#182239';ctx.beginPath();ctx.arc(0,0,3.7,0,TAU);ctx.fill();
   if(large){ctx.textAlign='center';ctx.font='bold 14px Microsoft JhengHei';ctx.fillStyle=colors[+r.id];ctx.strokeText(r.name,0,-15);ctx.fillText(r.name,0,-15)}
   ctx.restore()
  }
 }
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing||document.querySelector('dialog[open]'))return;
  if(e.code==='Digit1'||e.code==='Numpad1'){
   if(!el('atlas').hidden)closeBook();
   if(riding)endRide();if(showScene)photograph();
   panel.open();e.preventDefault()
  }else if((e.code==='Digit2'||e.code==='Numpad2')&&el('atlas').hidden)wave();
  else if((e.code==='Digit3'||e.code==='Numpad3')&&el('atlas').hidden)photo()
 });
 window.addEventListener('pagehide',()=>{manual.close();net.leave()});
 for(const key of ['dawn','climate','night'])el(key).addEventListener('click',e=>{
  if(skyState){e.stopImmediatePropagation();tell('同行時的天候與光線由房主設定。')}
 },true);
 document.addEventListener('keydown',e=>{
  if(skyState&&['KeyY','KeyT','KeyN'].includes(e.code)&&el('atlas').hidden&&!document.querySelector('dialog[open]')){
   e.stopPropagation();tell('同行時的天候與光線由房主設定。')
  }
 });
 return {frame,draw,get hasPeers(){return members.size>0}}
}
