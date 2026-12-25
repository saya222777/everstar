'use strict';
// Wind school. The centreline handles altitude and turns. The pilot controls
// lateral movement and airspeed, so there is no falling or compulsory retry.
let soar=null;
function buildWindSchool(api){
 const ink=0x192b4d,navy=0x233965,glacier=0x66e6ff,coral=0xf05e4e,butter=0xffe1a1,white=0xfff4cc;
 const airframe=new T.Group();
 airframe.name='雙燕飛翼';
 const membranes=[];
 for(const s of [-1,1]){
  const span=new T.Group();span.position.set(.42*s,0,0);airframe.add(span);
  const stripes=[navy,0x325c81,0x3283a0,0x43b2b8,0xffcc65,0xd04c41,navy];
  const pt=(u,v)=>V((.02+u*3.764)*s,.335*u+.4*Math.sin(u*PI*.96)*Math.sin(v*PI)-v*.145,
   -1.87+u*2.62+(3.256-3.035*u)*v+.26*v*v*Math.sin(u*PI*7)**2);
  batch('織入風裡的金線',()=>{
   for(let j=0;j<7;j++){
    let vs=[],idx=[];
    for(let x=0;x<=6;x++)for(let y=0;y<=8;y++){
     const u=(j+x/6)/7,v=y/8;
     vs.push(...pt(u,v).toArray());
     if(x<6&&y<8){
      const k=x*9+y;idx.push(k,k+1,k+9,k+1,k+10,k+9)
     }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));geom.setIndex(idx);geom.computeVertexNormals();
    b.emit(geom,new T.Matrix4(),stripes[j],dark);
    for(let i=0;i<8;i++){
     const a=pt(j/7,i/8),d=pt(j/7,(i+1)/8);
     beam(...a.toArray(),...d.toArray(),.021,lightGold,base,5)
    }
    if(j<5)for(const v of [.291,.794]){
     const a=pt((j+.47)/7,v);
     at(a.x,a.y+.03,a.z,0,()=>{
      box(0,0,0,.108,.018,.108,white,unlit,.785);
      orb(0,0,0,.029,.019,.148,white,unlit)
     })
    }
   }
   const nose=pt(0,0),tip=pt(1,0);
   beam(...nose.toArray(),...tip.toArray(),.077,golden,base,9,.032);
   orb(...tip.toArray(),.11,.078,.106,butter,unlit,1);
   beam(0,0,.86,s*1.9,.311,.276,.032,ink);
   for(const f of [-.009,.025])beam(s*3.72,.326,.844+f,s*3.805,.216,2.31+f,.049,coral,dark,5,.018)
  },span,false);membranes.push([s,span])
 }
 batch('飛葉舟',()=>{
  for(const s of [-1,1]){
   beam(s*.47,0,-1.87,s*.47,0,1.46,.069,golden);
   beam(s*.46,.098,1.14,s*.25,.263,2.56,.121,ink,base,8,.039);
   orb(s*.266,.24,2.446,.094,.126,.268,butter,unlit);
   for(let i=0;i<3;i++){
    const x=(.361+.196*i)*s;
    beam(s*.34,.13,-1.246,x,.464,-.746+.177*i,.102,white,base,8,.019)
   }
  }
  box(0,0,0,1.069,.16,2.79,ink);
  box(0,.088,.13,.866,.044,2.23,0x683c37);
  for(let i=-5;i<=5;i++)box(0,.126,.16+i*.179,.844,.017,.142,0x965333);
  for(let i=0;i<3;i++)orb(0,.096,-1.4-i*.228,.542-i*.13,.229,.52,golden,base,1);
  orb(0,.25,-1.528,.239,.234,.291,glacier,unlit,1);
  ring(0,.269,-1.455,.264,.035,ink,base,PI*.5);
  ring(0,.159,1.225,.268,.043,lightGold,base,PI*.5)
 },airframe,false);
 const stage=airframe.clone();
 stage.scale.setScalar(.354);stage.position.set(0,.36,50.107);stage.rotation.x=.946;scene.add(stage);
 batch('風行課・接待桌',()=>{
  at(0,-1.6,50,PI,()=>{
   shadow(0,0,0,3.15,2.73);
   cyl(0,.11,0,1.3,1.42,.209,ink,base,12);cyl(0,.23,0,1.275,1.28,.05,golden);
   cyl(0,.37,0,.71,1.229,.259,navy,base,12);cyl(0,.547,0,.646,.761,.263,lightGold);
   cyl(0,.861,0,.536,.508,.519,ink,base,12);
   for(let i=0;i<12;i++)at(0,0,0,i*PI/6,()=>box(0,.853,.539,.108,.108,.046,lightGold,base,0,0,.785));
   cyl(0,1.17,0,.781,.66,.167,navy,base,12);
   cyl(0,1.268,0,.793,.793,.049,golden,base,12);
   pool(0,1.324,0,2.673,glacier);
   plane(0,.856,.6,1.59,.371,0xffffff,brassSign('追風試煉'));
   glow(0,1.816,.041,2.337,glacier,.634)
  })
 });
 obstacle(0,50,1.356,1.442);
 api.tick(t=>{stage.position.y=.421+.102*Math.sin(t*2.51);stage.rotation.y=t*.68;stage.rotation.x=.635+.21*Math.sin(t)});
 const course=new T.CatmullRomCurve3([
  [0,8.9,78],[0,9.47,47],[-7,14.16,25],[-36,18,19],[-57,23,-1],[-58,32,-29],
  [-33,42,-56],[0,56,-62],[33,49,-52],[61,39,-24],[55,24,9],[37,13.38,30],
  [11,10.682,43],[-16,13.61,54],[-41,20.251,42],[-45,28.51,18],[-25,32.952,7],
  [4,33.122,8],[32,29.677,13],[44,19.32,34],[36,12.26,57],[14,9.75,76],[-5,11.85,70],[-10,14.02,47],[0,18.37,27],[0,21.17,15]
 ].map(p=>V(...p)),false,'catmullrom',.45);
 course.arcLengthDivisions=1800;
 const path=t=>course.getPointAt(clamp(t,0,1));
 const dir=t=>course.getTangentAt(clamp(t,0,1));
 const right=t=>dir(t).cross(up).normalize();
 const pos=(t,x)=>path(t).addScaledVector(right(t),x);
 const world=new T.Group();scene.add(world);world.visible=false;world.add(airframe);
 const gates=[],weave=[0,-4.24,-4.24,0,4.24,0,-4.24,0,4.24,4.24,0,-4.24,4.24,0];
 const duration=56,size=weave.length;
 function buildCourse(){
  // All rings are clones. The moon enamel and brass fittings share buffers.
  const gate=batch('月相星環',()=>{
   for(const [r,th,c,m] of [[2.638,.115,ink,base],[2.752,.034,lightGold,unlit],[2.519,.062,0xffd873,unlit],[2.317,.023,white,unlit]]){
    ring(0,0,0,r,th,c,m,0,0,0,64)
   }
   for(let i=0;i<40;i++)at(0,0,0,i*TAU/40,()=>{
    box(0,2.641,.114,i%5?.066:.244,i%5?.13:.244,.046,lightGold,unlit,0,0,.785);
    if(!(i%5)){
     box(0,2.64,.151,.119,.119,.052,0x2988a0,unlit,0,0,.785);
     orb(0,2.984,0,.105,.294,.094,glacier,unlit);
    }
   });
   for(const s of [-1,1]){
    for(let j=0;j<3;j++){
     beam(s*2.79,.345-j*.37,0,s*(3.976-j*.22),.876-j*.61,0,.213,j===1?glacier:butter,unlit,5,.008)
    }
   }
  },world,false);
  const marker=batch('星心',()=>{
   for(const r of [0,.785]){const a=r?.39:.65;box(0,0,0,a,a,.096,0xffdb83,unlit,0,0,r+.785)}
   for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>cyl(0,.56,0,.001,.124,.69,white,unlit,4));
   plane(0,0,.1,3.62,3.62,0xffae24,litMat)
  },world,false);
  for(let j=0;j<size;j++){
   const x=weave[j],u=.066+j*.066;
   const ring=j===0?gate:gate.clone(),star=j===0?marker:marker.clone();
   if(j)world.add(star,ring);
   ring.position.copy(pos(u,x));ring.position.y+=1.06;
   ring.lookAt(ring.position.clone().sub(dir(u)));
   star.position.copy(ring.position);
   gates.push({x,u,ring,star})
  }
 }

 const stream=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),132);
 stream.frustumCulled=false;world.add(stream);
 let score,next,lane,velocity,flame,bank,fleet;
 const remind=el('rideTip').querySelector('span'),original=remind.textContent;
 function end(){
  world.visible=false;remind.textContent=original;
  if(active===campus)valley.scale.setScalar(1);
  actor.rotation.z=0;el('aim').hidden=true;el('rideBar').style.background=''
 }
 function frame(t,dt,r){
  const u=t/duration;fleet(t);
  const rightHeld=keys.has('KeyD')||keys.has('ArrowRight'),leftHeld=keys.has('KeyA')||keys.has('ArrowLeft');
  const turn=Number(rightHeld)-Number(leftHeld);
  const boost=keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('KeyW')?1.54:keys.has('KeyS')?.51:1;
  r.tempo+=((u<.95?boost:1)-r.tempo)*(1-Math.exp(-dt*4.3));
  velocity+=((turn*7.06)-velocity)*(1-Math.exp(-dt*(turn?9.9:13.7)));
  lane=clamp(lane+velocity*dt,-5.51,5.51);r.lane=lane;
  if(u>.94)lane*=Math.exp(-dt*1.56);
  const p=pos(u,lane),d=dir(u),side=right(u);
  const tilt=clamp(dir(Math.min(1,u+.014)).dot(side)*1.55,-.39,.39);
  bank+=((-tilt-.032*velocity)-bank)*(1-Math.exp(-dt*6));
  p.y+=.147*Math.sin(t*2.77);
  airframe.position.copy(p);airframe.lookAt(p.clone().sub(d));airframe.rotateZ(bank);
  airframe.updateMatrixWorld();
  for(const [s,m] of membranes)m.rotation.z=s*(.046+.05*Math.sin(t*3.1));
  actor.visible=!first&&!showScene;contact.visible=false;
  player.copy(p);
  actor.position.set(0,.14,0).applyMatrix4(airframe.matrixWorld);
  actor.quaternion.copy(airframe.quaternion);actor.rotateX(-.135);
  walk(time,PI*.115,.46);
  const camRight=pos(Math.max(0,u-.014),lane);
  if(first){
   camera.position.set(0,1.856,-.49).applyMatrix4(airframe.matrixWorld);
   camera.lookAt(pos(u+.022,lane).add(V(0,.864,0)))
  }else{
   const shadow=p.clone().addScaledVector(d,-8.11);
   if(u>.016)shadow.lerp(camRight,.291);
   camera.position.copy(shadow).add(V(0,3.688,0));
   camera.lookAt(p.clone().addScaledVector(d,5.87).lerp(pos(u+.014,lane),.432).add(V(0,.89,0)))
  }
  camera.rotateZ(.19*bank);
  const fov=64+(r.tempo-1)*12;
  if(Math.abs(fov-camera.fov)>.1){camera.fov=fov;camera.updateProjectionMatrix()}
  sky.position.copy(camera.position);
  const goal=gates[next];
  if(goal&&u>=goal.u){
   if(Math.abs(goal.x-lane)<2.576){
    score++;r.score=score;flame=t+1.022;sparks(...goal.ring.position.toArray(),0xffbf66);
    journal.state.highFlight=Math.max(journal.state.highFlight||0,score);saveJournal()
   }
   next++
  }
  for(let i=0;i<gates.length;i++){
   const g=gates[i],gap=g.u-u;
   g.ring.visible=gap>-.001&&gap<.138;
   g.star.visible=g.ring.visible;
   if(g.star.visible){g.star.quaternion.copy(g.ring.quaternion);g.star.rotateZ(t*1.576);g.star.scale.setScalar(1+.101*Math.cos(5*t))}
  }
  for(let i=0;i<132;i++){
   const v=(t*.81+i*.618)%1,sz=.038*(1-v);
   const a=V((i%2?1:-1)*(3.99+v*Math.cos(i)*.46),.398+.197*Math.sin(i),.797+v*9.7).applyMatrix4(airframe.matrixWorld);
   stream.setMatrixAt(i,matrix(a.x,a.y,a.z,sz,sz*1.74,sz,t,i,0));
   stream.setColorAt(i,tint(i%3?glacier:white))
  }
  stream.instanceMatrix.needsUpdate=stream.instanceColor.needsUpdate=true;
  el('rideNote').textContent='追風試煉　✦　'+score+' / '+size;
  const upcoming=gates[next],aim=el('aim');r.next=next;r.target=upcoming?.x;
  if(upcoming){
   const diff=upcoming.x-lane;
   aim.textContent=flame>t?'✧　接住星光！':Math.abs(diff)<2?'✦　對準星環':diff<0?'◀　往左飛':'往右飛　▶';
   aim.style.color=(Math.abs(diff)<2?'#a8ffed':'#ffdf94')
  }else{
   aim.textContent=score>=8?'✦　試煉完成　·　'+score+' 枚星光':'收下了 '+score+' 枚星光';
   r.farewell=score>=8?'通過追風試煉！最佳紀錄為 '+journal.state.highFlight+' 枚星光。':'已回到長橋。接住八枚星光就能通過試煉，隨時能再出發。'
  }
  el('rideBar').style.background=flame>t?'#77ffe0':'#ffe592'
 }
 soar=()=>{
  if(active!==campus||riding)return;
  if(!gates.length){buildCourse();fleet=mountCloudFleet(world)}
  score=next=lane=velocity=bank=flame=0;
  valley.scale.set(2.19,1,2.183);
  world.visible=true;
  api.ride({name:'追風試煉',title:'追風試煉',duration,tempo:1,lane,score,frame,end,glider:true});
  remind.textContent='A / D 左右移動　·　W 加速　·　S 慢飛　·　Esc 返回';
  el('aim').hidden=false
 };
 api.action({x:0,z:49.47,y:1.165,r:2.755,done:()=>journal.state.highFlight>=8,
  label:()=>journal.state.highFlight?'再飛一次　·　最佳 '+journal.state.highFlight+' / 14':'追風試煉　·　穿過八座星環',run:soar})
}
function launchGlider(){
 if(riding?.glider){endRide();return}
 if(riding)return;
 if(active!==campus)tell('回到學院後按 G，就能乘雙燕翼出發。');
 else soar?.()
}

