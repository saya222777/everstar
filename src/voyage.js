'use strict';
// The star whale is an articulated, tapered surface. Dedicated fin pivots,
// a long-wave caudal stroke and bank from the path tangent keep it swimming.
let riding=null,whale;
function starWhale(){
 const animal=new T.Group();animal.name='星鯨・汐白';scene.add(animal);
 const ocean=0x275b86,mist=0xc8f5f3,light=0x85faff;
 const sections=[[-6.16,.08,.06],[-5.94,1.14,.49],[-5.42,1.93,1.03],[-4.24,2.41,1.57],[-2.68,2.49,1.84],[-1,2.28,1.8],[.56,1.98,1.58],[2,1.52,1.25],[3.74,1.02,.83],[5.3,.66,.59],[7.3,.38,.32],[8.28,.24,.18],[8.37,.02,.02]];
 const section=new T.CatmullRomCurve3(sections.map(s=>V(...s)));
 const spine=section.getPoints(74);
 const atRing=(v,a,offset=0)=>{
  const h=v.x,z=h;
  return V((v.y+offset)*Math.cos(a),(.045*Math.max(0,h)+.013*Math.min(0,h))+(v.z+offset)*Math.sin(a),z)
 };
 const stripColor=(p,f)=>{
  const s=Math.sin(p),skyline=.26+Math.sin(f*.1)*.08;
  if(s<-.30)return tint(mist).clone().lerp(tint(0x76cdd7),.19+.16*Math.cos(23*p));
  if(s<-.18)return tint(0x73edfa);
  if(s<-.05)return tint(0x315e8d);
  return tint(0x337b9e).clone().lerp(tint(0x252556),clamp(.1+skyline+.5*s,0,1))
 };
 const verts=[],cols=[],faces=[],sides=48;
 spine.forEach((v,i)=>{
  for(let j=0;j<sides;j++){
   const p=TAU*j/sides,pt=atRing(v,p),color=stripColor(p,i);
   verts.push(...pt.toArray());cols.push(...color.toArray());
   if(i<spine.length-1){
    const n=i*sides+j,m=i*sides+(j+1)%sides;
    faces.push(n,m,n+sides,m,m+sides,n+sides)
   }
  }
 });
 function surface(pos,colors,indices,root){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x132c46,emissiveIntensity:.43}));root.add(m);
  return m
 }
 const skin=surface(verts,cols,faces,animal);
 const detail=batch('鯨背星圖',()=>{
  function ridge(start,end,angle,offset,color,r,material=base){
   let p;
   for(let i=start;i<=end;i++){
    const a=atRing(spine[i],angle(i),offset);
    if(p)beam(...p.toArray(),...a.toArray(),r,color,material,5);
    p=a
   }
  }
  for(let i=0;i<11;i++){
   ridge(2,42,j=>-PI/2+(i-5)*.211*(1-j/86),.014,0x7ec5cb,.022)
  }
  for(const s of [-1,1]){
   const eyeX=s*2.434;
   orb(eyeX,-.059,-3.64,.149,.34,.36,0xf5c562,flat,1);
   orb(s*2.498,-.052,-3.64,.168,.273,.285,0x122338,unlit,1);
   orb(s*2.642,.008,-3.73,.047,.081,.08,0xfcffdd,unlit,1);
   orb(s*2.617,-.146,-3.58,.044,.036,.049,light,unlit);
   for(const d of [.17,.33,.5]){
    orb(s*(2.478-d*.13),d*.69,-3.17+d*2.2,.061,.064,.16,light,unlit,1)
   }
   ridge(1,16,j=>(s===1?0:PI)+s*(-.245+.00024*j*j),.025,0x14243e,.047);
   ridge(20,65,j=>(s===1?0:PI)+s*(.1+Math.sin(j*.19)*.096),.018,0xffde83,.018,unlit);
   for(let j=0;j<83;j++){
    const i=Math.floor(rand(7,65)),pt=atRing(spine[i],(s===1?0:PI)+rand(.21,1.56)*s,.032),r=rand(.015,.085);
    orb(...pt.toArray(),r,r,r*1.42,pick([light,0xebffff,0xffdd91]),unlit)
   }
   for(const i of [17,30,39]){
    let p;
    for(let j=0;j<=23;j++){
     const pt=atRing(spine[i],s>0?j*PI/23:PI+j*PI/23,.043);
     if(p)beam(...p.toArray(),...pt.toArray(),.036,i===30?light:golden,base,5);
     p=pt
    }
   }
   for(let j=0;j<8;j++){
    const v=spine[29+j],p=atRing(v,s>0?.63:PI-.63,.03);
    orb(...p.toArray(),.083,.093,.077,0xffeab7,unlit)
   }
  }
  // A gilded star saddle with a narrow seat and high prow.
  for(const [r,h,y,c] of [[1.11,.14,1.78,0x58313b],[1.05,.057,1.87,golden],[.93,.074,1.93,0x2b445a]]){
   cyl(0,y,-1.51,r,r,h,c,base,20)
  }
  for(const s of [-1,1]){
   beam(.7*s,1.75,-1.94,.63*s,2.27,-2.29,.048,golden);
   orb(.63*s,2.28,-2.29,.09,.09,.09,light,unlit);
   beam(.64*s,2.28,-2.29,0,2.18,-2.49,.05,golden)
  }
  for(let i=0;i<3;i++){
   cyl(0,1.3-i*.24,2.8+i*.83,.018,.32,.8-i*.16,0x387c9a,flat,5,-.43)
  }
 },animal,false);
 function fin(side,tail){
  const group=new T.Group();animal.add(group);
  group.position.set(tail?.07*side:1.86*side,tail?.26:-.44,tail?7.8:-1.86);
  const pos=[],color=[],tri=[],N=28;
  for(let i=0;i<=N;i++){
   const k=i/N;
   const x=(tail?4.21:4.4)*k*side;
   const z=tail?2.42*k-1.29*Math.sin(k*PI):4.67*k**1.45;
   const half=(tail?1.71:1.07)*Math.sin(k*PI)**.67+(1-k)*(tail?.53:.84);
   const y=tail?.53*k*k:-1.92*Math.sin(k*1.81)+k*.5;
   for(let j=0;j<=6;j++){
    const v=j/6;
    pos.push(x,y+.23*Math.sin(v*PI),z+(2*v-1)*half);
    color.push(...tint(j===0||j===6||i===N?light:j===1?0xe4fcf6:j===5?0x608da7:tail?0x2b6e98:0x286287).toArray());
    if(i<N&&j<6){const a=i*7+j;tri.push(a,a+1,a+7,a+7,a+1,a+8)}
   }
  }
  surface(pos,color,tri,group);
  batch('鯨翼描金',()=>{
   for(const q of [0,4]){
    for(let j=0;j<N;j++){
     const a=(j*7+q)*3;
     beam(...pos.slice(a,a+3),...pos.slice(a+21,a+24),q===0?.029:.016,q===0?light:0xffd36b,unlit,5)
    }
   }
  },group,false);
  return group
 }
 const fins=[fin(-1,false),fin(1,false)],flukes=[fin(-1,true),fin(1,true)];
 const pieces=[skin,...detail.children].map(o=>({p:o.geometry.attributes.position,rest:o.geometry.attributes.position.array.slice()}));
 // Only the caudal region bends. The head, thorax and saddle remain rigid.
 function pose(t){
  const wave=z=>Math.sin(t*2.05-z*.35)*1.08*Math.max(0,(z-1)/7)**1.43;
  for(const {p,rest} of pieces){
   for(let i=0;i<rest.length;i+=3){
    const z=rest[i+2];if(z>1)p.array[i+1]=rest[i+1]+wave(z)
   }
   p.needsUpdate=true
  }
  for(let j=0;j<2;j++){
   fins[j].rotation.z=(1-2*j)*(.26*Math.cos(t*1.39)+.09);
   flukes[j].position.y=.26+wave(7.8);flukes[j].rotation.x=.27*Math.cos(t*2.05-2.73)
  }
 }
 const glitter=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),272);animal.add(glitter);
 glitter.frustumCulled=false;
 const stars=[];
 for(let i=0;i<272;i++){
  stars.push([rand(0,1),rand(0,TAU),rand(.021,.099)]);
  glitter.setColorAt(i,tint(pick([0x83faff,0xffe8a8,0xe0f9ff,0x76d7ff])))
 }
 function drift(t){
  for(let i=0;i<stars.length;i++){
   const [f,a,r]=stars[i],k=(f+t*.24)%1,w=r*Math.sin(k*PI),j=1.33+3.14*k;
   glitter.setMatrixAt(i,matrix(Math.sin(a+k*2)*j,Math.cos(a+k*2)*j,4+k*16,w,w*1.88,w,t,a,i))
  }
  glitter.instanceMatrix.needsUpdate=true
 }
 return {animal,pose,drift}
}
const airRoute=new T.CatmullRomCurve3([
 [-8,6,60],[1,7,42],[0,9.5,22],[-16,12.6,14],[-37,16,12],[-51,22,0],[-46,28,-14],[-26,32,-7],
 [-8,34,-3],[10,31,2],[27,22,6],[44,17,7],[49,10,23],[38,5,38],[19,2,45],[7,6,35],[0,11,19]
].map(p=>V(...p)),false,'catmullrom',.45);
const routeLook=new T.CatmullRomCurve3([
 [-10,4,13],[-5,5,14],[-3,5,17],[-3,7,14],[-9,4,12],[-15,7,5],[-15,7,1],[-12,8,10],[-8,9,13],[3,9,13],[8,6,13],[14,5,8],[14,4,8],[8,3,14],[4,3,15],[-6,3,13],[-4,4,13]
].map(p=>V(...p)),false,'catmullrom',.44);
function buildWhale(api){
 whale=starWhale();
 api.tick(t=>{
  const w=whale.animal;whale.pose(t);whale.drift(t);
  if(riding)return;
  const a=t*.102+2.52;
  w.scale.setScalar(1);
  w.position.set(32*Math.sin(a),16.25+4*Math.sin(t*.29-.44),4+8*Math.cos(a));
  const ahead=V(32*Math.sin(a+.021),16.25+4*Math.sin((t+.206)*.29-.44),4+8*Math.cos(a+.021));
  w.lookAt(w.position.clone().multiplyScalar(2).sub(ahead));
  w.rotateZ(.108*Math.sin(t*.58))
 })
}
function startRide(finale=false){
 if(active!==campus||riding||!whale)return;
 beginExcursion({name:finale?'星落巡禮　·　七曜同輝':'汐白　·　星鯨巡遊',title:finale?'星落之夜':'雲海之上',duration:45,finale})
}
function beginExcursion(route){
 if(riding)return;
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
 actor.rotation.set(0,-yaw,0);actor.scale.setScalar(1);
 actor.quaternion.setFromEuler(actor.rotation);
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
 w.position.copy(p);
 w.lookAt(p.clone().sub(d));w.rotateZ(.09*Math.sin(t*.9));
 w.updateMatrixWorld();
 actor.visible=!showScene&&!first;contact.visible=false;
 actor.position.set(0,1.97,-1.51).applyMatrix4(w.matrixWorld);actor.quaternion.copy(w.quaternion);
 const offset=routeLook.getPoint(ratio);
 const lookAt=p.clone().addScaledVector(d,1.3).add(V(0,2.41,0));
 if(first){
  camera.position.set(0,3.72,-1.7).applyMatrix4(w.matrixWorld);
  camera.lookAt(p.clone().addScaledVector(d,17).add(V(0,1,0)))
 }else{
  const angle=yaw-riding.yaw;
  offset.applyAxisAngle(up,-angle);
  offset.y+=clamp((pitch-riding.pitch)*7,-3.5,8);
  camera.position.copy(p).add(offset);camera.lookAt(lookAt)
 }
 sky.position.copy(camera.position);
 el('rideBar').style.width=(ratio*100)+'%';
 if(riding.finale&&Math.floor(t*2)>riding.lastFire){
  riding.lastFire=Math.floor(t*2);const v=p.clone().sub(offset.clone().multiplyScalar(.72));v.y+=rand(1,7);
  sparks(v.x+rand(-9,9),v.y,v.z+rand(-7,7),pick([0xffae72,0x68ffff,0xff7dce]))
 }
}
