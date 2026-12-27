'use strict';
// 汐白 · The source swims along +X with a raised tail. A rigid thorax keeps
// the rider on its actual saddle while a wave travels down the seven vertebrae.
function makeTideWhale(animal){
 const {root,mesh,rig}=creatureSkin(whaleData,'汐白','whale');
 const seat=new T.Object3D(),scale=15.6;
 seat.name='汐白・星鞍';seat.position.set(0,1.97,-1.51);
 const saddle=rig.Saddle.position;
 root.rotation.y=PI/2;root.scale.setScalar(scale);
 root.position.copy(seat.position).sub(saddle.clone().multiplyScalar(scale).applyQuaternion(root.quaternion));
 animal.add(root,seat);

 // Bends are relative to the preceding bone. Rest offsets unwind the lifted
 // peduncle, so the flukes clear the saddle and can drive into both strokes.
 const spine=[
  [.013,.046,0],[.046,.081,.68],[.118,.105,1.31],[.103,.115,1.93],
  [.153,.125,2.42],[.227,.16,3],[.289,.20,3.4]
 ].map(([rest,sweep,lag],i)=>({bone:rig['Spine.'+i],rest,sweep,lag}));
 const sides=['L','R'].map((id,i)=>({
  sign:i?1:-1,shoulder:rig['Shoulder.'+id],elbow:rig['Elbow.'+id],paddle:rig['Paddle.'+id],
  fluke:rig['Fluke.'+id],tip:rig['Notch.'+id],eye:rig['Lid.'+id]
 }));

 // Pins in the source skin, from the gold stars by the eyes to the silver
 // speckles along the spine. One draw, following the same weights as the skin.
 const pins=[14913,13730,14100,17329,12035,9267,12587,9328,10347,4226,5006,
             4267,5134,3576,3325,2422,1236,2593,1198,4506,5647,2616,87];
 const spots=new T.BufferGeometry(),pin=V();
 const xyz=new T.BufferAttribute(new Float32Array(pins.length*3),3);
 const colors=new T.BufferAttribute(new Float32Array(pins.length*3),3);
 spots.setAttribute('position',xyz);spots.setAttribute('color',colors);
 spots.boundingSphere=mesh.boundingSphere.clone();
 const shimmer=paint(96,96,c=>{
  const fade=c.createRadialGradient(48,48,1,48,48,47);
  fade.addColorStop(0,'#fff');fade.addColorStop(.21,'#ffffff80');fade.addColorStop(1,'#ffffff00');
  c.fillStyle=fade;c.fillRect(0,0,96,96);
  c.fillStyle='#fff';c.beginPath();c.moveTo(48,4);
  c.quadraticCurveTo(51,46,81,48);c.quadraticCurveTo(51,50,48,92);
  c.quadraticCurveTo(45,50,15,48);c.quadraticCurveTo(45,46,48,4);c.fill()
 });
 const lights=new T.Points(spots,new T.PointsMaterial({
  vertexColors:true,map:shimmer,transparent:true,depthWrite:false,size:1.12,blending:T.AdditiveBlending
 }));
 lights.name='汐白・潮星';root.add(lights);
 const anchors=pins.map(i=>V().fromBufferAttribute(mesh.geometry.attributes.position,i)
  .addScaledVector(V().fromBufferAttribute(mesh.geometry.attributes.normal,i),.0022));
 function glints(t){
  root.updateMatrixWorld(true);
  for(let i=0;i<pins.length;i++){
   mesh.applyBoneTransform(pins[i],pin.copy(anchors[i]));
   xyz.setXYZ(i,pin.x,pin.y,pin.z);
   const pulse=Math.pow(.5+.5*Math.cos(t*1.77-i*.46),10);
   const light=(i<5?.22:.082)+(.62+.24*Math.cos(t*2.78+i*3))*pulse;
   if(i<5)colors.setXYZ(i,light,light*.79,light*.36);
   else colors.setXYZ(i,light*.48,light*.9,light)
  }
  xyz.needsUpdate=colors.needsUpdate=true
 }
 function pose(t,bank=0,ridden=false){
  const lean=clamp(bank,-.52,.52);
  const phase=t*1.47+.22*Math.sin(.74*t)+.31*Math.sin(.29*t);
  const strength=(ridden?.84:.95)+.08*Math.sin(t*.57);
  const breath=Math.sin(.97*t-.36);
  rig.Throat.scale.set(1,1+.019*breath,1+.013*breath);
  for(const {bone,rest,sweep,lag} of spine){
   const stroke=phase-lag;
   bone.rotation.set(.013*Math.sin(.73*t-lag),
    .015*Math.sin(phase*.56-lag*.93)+lean*.105*Math.cos(lag*.48),
    rest+sweep*strength*Math.sin(stroke))
  }
  const blink=Math.pow(Math.max(0,Math.cos(.91*t+.62+.2*Math.sin(.37*t))),164);
  for(const {sign:s,shoulder,elbow,paddle,fluke,tip,eye} of sides){
   const stroke=phase+.6+s*.092;
   // The far fin in the painting is higher and more swept. Recover a
   // balanced glide without mirroring its slightly different silhouette.
   shoulder.rotation.set(s*((s<0?.21:-.025)+.243*Math.sin(stroke))+.54*lean,
                         s*(.015+.044*Math.sin(stroke-.46)),.071*Math.sin(stroke-.31));
   elbow.rotation.set(s*((s<0?.26:-.04)+.176*Math.sin(stroke-.71)),0,.044*Math.sin(stroke-.88));
   paddle.rotation.set(s*(-.058+.163*Math.sin(stroke-1.37)),
                       s*.036*Math.cos(stroke-.32),.112*Math.sin(stroke-1.51));
   fluke.rotation.set(-s*.094*Math.cos(phase-3.18),s*.044*Math.sin(phase-3.03),.107*Math.sin(phase-3.62));
   tip.rotation.set(-s*.14*Math.cos(phase-3.73),s*.049*Math.sin(phase-3.68),.089*Math.sin(phase-4.21));
   eye.scale.set(1,1-.91*blink,1-.18*blink)
  }
  glints(t)
 }
 pose(0);
 return {pose,seat,mesh}
}
