'use strict';
let riding=null,whale;
// Each ripple is emitted at a skinned fin tip and stays in the air behind
// the swimmer. Sample by time, so a slow phone leaves the same length wake.
function tideWake(animal,skin){
 const tips=[4506,5641],points=tips.map(()=>V()),previous=tips.map(()=>V());
 const count=80,step=1/32,stars=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),2*count);
 const track=tips.map(()=>Array.from({length:count},()=>V()));
 stars.name='汐白・星沫';stars.frustumCulled=false;scene.add(stars);
 const geo=new T.BufferGeometry(),indices=[],xyz=new T.BufferAttribute(new Float32Array(4*count*3),3),colors=[];
 for(let s=0;s<2;s++)for(let i=0;i<count;i++){
  const k=s*count+i,v=i/(count-1),a=.68*(1-v)**2;
  stars.setColorAt(k,tint(i%6===0?0xffdb86:i%3===0?0xe6ffff:0x73e0ff));
  colors.push(.16*a,.76*a,a,.54*a,.9*a,a);
  const m=k*2;
  if(i>0)indices.push(m-2,m-1,m,m,m-1,m+1)
 }
 geo.setIndex(indices);geo.setAttribute('position',xyz);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const silk=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
 silk.name='汐白・潮痕';silk.frustumCulled=false;silk.material.forceSinglePass=true;scene.add(silk);
 let last=-1,next=0,head=0,size=0;
 return function drift(t){
  animal.updateMatrixWorld(true);
  for(let s=0;s<2;s++)skin.getVertexPosition(tips[s],points[s]).applyMatrix4(skin.matrixWorld);
  if(last<0||t-last>.32||t<last||points[0].distanceToSquared(previous[0])>16){
   head=size=0;next=t;last=t
  }
  while(next<=t){
   head=(head+1)%count;size=Math.min(size+1,count);
   for(let s=0;s<2;s++)track[s][head].lerpVectors(previous[s],points[s],t===last?1:(next-last)/(t-last));
   next+=step
  }
  for(let s=0;s<2;s++){
   previous[s].copy(points[s]);
   for(let i=0;i<count;i++){
    const v=i/count,k=s*count+i,p=i===0?points[s]:track[s][(head+count-Math.min(i-1,size-1))%count];
    const r=i<size?.12*(1-v)**2:0;
    xyz.setXYZ(k*2,p.x,p.y+r,p.z);xyz.setXYZ(k*2+1,p.x,p.y-r,p.z);
    const a=2.4*k+t*.62,w=i<size?.062*Math.sin(PI*v)*(.72+.4*Math.cos(t*3.1+2.7*k)):0;
    stars.setMatrixAt(k,matrix(p.x+v*1.32*Math.cos(a),p.y+v*(1.31*Math.sin(a)-.4),p.z+.97*v*Math.sin(a*3),w,w*1.96,w,t,a,k))
   }
  }
  last=t;xyz.needsUpdate=stars.instanceMatrix.needsUpdate=true
 }
}
// Dawn over the bridge, a climbing turn along the west wing, a pass above
// the roofs, then down to the lake to see the castle again from water level.
const airRoute=new T.CatmullRomCurve3([
 [-6,7,65],[0,9,46],[0,11,27],[-15,14,17],[-36,18,15],[-54,24,6],[-56,32,-11],[-40,41,-21],
 [-20,45,-21],[0,46,-16],[21,43,-11],[41,33,-6],[55,22,8],[51,11,30],[35,3,46],[16,4,48],[3,8,34],[-1,13,16]
].map(p=>V(...p)),false,'catmullrom',.45);
const routeLook=new T.CatmullRomCurve3([
 [-16,5,6],[-13,6,12],[-8,7,15],[-1,6,17],[-7,4,15],[-14,5,9],[-14,4,-6],[-15,7,-7],
 [-16,7,4],[-6,6,16],[8,6,14],[10,5,13],[16,6,2],[12,4,11],[6,4,16],[2,5,16],[9,6,14],[13,4,10]
].map(p=>V(...p)),false,'catmullrom',.44);
function buildWhale(api){
 const animal=new T.Group();animal.name='星鯨・汐白';scene.add(animal);
 const model=makeTideWhale(animal);
 whale={animal,...model,drift:tideWake(animal,model.mesh)};
 api.tick(t=>{
  if(riding?.tide)return;
  const a=t*.096+2.52,bank=.13*Math.sin(t*.55);
  animal.position.set(37*Math.sin(a),19.5+3.7*Math.sin(t*.29-.44),8+10*Math.cos(a));
  animal.lookAt(animal.position.clone().sub(V(3.552*Math.cos(a),1.073*Math.cos(t*.29-.44),-.96*Math.sin(a))));
  animal.rotateZ(bank);whale.pose(t,bank);whale.drift(t)
 })
}
function startRide(finale=false){
 if(active!==campus||riding||!whale)return;
 run=0;
 beginExcursion({tide:true,name:finale?'星落巡禮　·　七曜同輝':'汐白　·　星鯨巡遊',title:finale?'星落之夜':'雲海之上',duration:45,finale})
}
function beginExcursion(route){
 if(riding)return;
 bridgeRest.stand();
 stop();clearTrail();riding={...route,age:0,origin:player.clone(),yaw,pitch,lastFire:-1};
 document.body.classList.add('riding');
 el('rideNote').textContent=route.name;el('rideBar').style.width='0%';
 el('rideTip').querySelector('span').textContent=route.controls||(active.id==='orrery'?'Q 製作明信片　·　Esc 返回':'拖曳環顧　·　V 切換視角　·　Esc 返回');
 el('rideTip').hidden=false;
 el('passage').textContent=route.title;
 el('passage').classList.remove('crossing');void el('passage').offsetWidth;el('passage').classList.add('crossing')
}
function endRide(reset=true){
 if(!riding)return;
 riding.end?.();
 if(reset){player.copy(riding.origin);yaw=riding.yaw;pitch=riding.pitch}
 faceTraveller(actor,-yaw);actor.scale.setScalar(1);
 camera.fov=62;camera.updateProjectionMatrix();
 riding=null;document.body.classList.remove('riding');el('rideTip').hidden=true;
 stop()
}
function updateRide(dt){
 if(!riding)return;
 riding.age+=dt*(riding.tempo??1);
 const t=riding.age,ratio=clamp(t/riding.duration,0,1);
 if(ratio>=1){
  const farewell=riding.frame?(riding.farewell||'已回到出發地。'):'星鯨悄悄把你送回了出發的地方。';
  endRide();tell(farewell);step(0);return
 }
 if(riding.frame){
  riding.frame(t,dt,riding);el('rideBar').style.width=(ratio*100)+'%';return
 }
 const w=whale.animal,p=airRoute.getPoint(ratio),d=airRoute.getTangent(ratio);
 const behind=airRoute.getTangent(Math.max(0,ratio-.021)),ahead=airRoute.getTangent(Math.min(1,ratio+.021));
 const bank=clamp(behind.cross(ahead).y*.35,-.24,.24)+.038*Math.sin(t*1.41);
 p.y+=.25*Math.sin(t*1.47-.25);
 w.position.copy(p);w.lookAt(p.clone().sub(d));w.rotateZ(bank);
 whale.pose(active.elapsed,bank,true);whale.drift(active.elapsed);
 actor.visible=!showScene&&!first;contact.visible=false;
 const saddle=whale.seat.getWorldPosition(V());
 whale.seat.getWorldQuaternion(actor.quaternion);
 actor.position.copy(saddle).addScaledVector(V(0,1,0).applyQuaternion(actor.quaternion),elixirClass.isCat()?.015:-.60);
 const offset=routeLook.getPoint(ratio);
 const angle=yaw-riding.yaw,tilt=pitch-riding.pitch,portrait=clamp((1.23-camera.aspect)/.8,0,1);
 const fov=(first?70:58)+portrait*15;
 if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 if(first){
  camera.position.copy(saddle).add(V(0,elixirClass.isCat()?.8:1.066,-.13).applyQuaternion(actor.quaternion));
  camera.rotation.set(clamp(Math.asin(d.y)*.83-.245-tilt,-1.32,1.16),Math.atan2(-d.x,-d.z)-angle,bank*.27,'YXZ')
 }else{
  offset.applyAxisAngle(up,-angle);
  offset.y+=clamp(tilt*10,-5,12);
  // Keep the tail in frame while following the whale uphill. The wider
  // vertical field on a phone needs extra distance only from the side.
  const alignment=offset.clone().normalize().dot(d);
  const trailing=T.MathUtils.smoothstep(-alignment,.34,.9);
  const dive=T.MathUtils.smoothstep(-d.y,.11,.53);
  const wide=17.4+trailing*5.3+dive*2.66;
  const vertical=33.5-5.4*trailing+Math.max(0,.46-camera.aspect)*48;
  const normalZoom=typeof touchTravel==='undefined'?5.4:touchTravel.distance();
  offset.setLength(T.MathUtils.lerp(wide,vertical,portrait)*clamp(thirdDistance/normalZoom,.72,1.42));
  offset.y=Math.max(offset.y,2+5*trailing);
  const focus=p.clone().addScaledVector(d,-2.42-.77*trailing-.68*portrait).add(V(0,1.52-.59*trailing,0));
  camera.position.copy(focus).add(offset);
  camera.lookAt(focus)
 }
 sky.position.copy(camera.position);
 el('rideBar').style.width=(ratio*100)+'%';
 if(riding.finale&&Math.floor(t*2)>riding.lastFire){
  riding.lastFire=Math.floor(t*2);const v=p.clone().sub(offset.clone().multiplyScalar(.72));v.y+=rand(1,7);
  sparks(v.x+rand(-9,9),v.y,v.z+rand(-7,7),pick([0xffae72,0x68ffff,0xff7dce]))
 }
}
