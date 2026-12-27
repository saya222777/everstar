'use strict';
// 金翎 · two source meshes, three separately posed skins. The shoulder
// pivots live in the same units as the perch and the companion camera.
function makeSolarFalcon(){
 const {sin,cos}=Math,{lerp,smoothstep}=T.MathUtils;
 const root=new T.Group(),body=creatureSkin(solarbodyData,'金翎','solar');
 const {mesh,rig}=body,unit=5.93;
 body.root.name='Falcon';body.root.scale.setScalar(unit);
 body.root.position.set(.155*unit,-.00122*unit,-.119*unit);root.add(body.root);
 const wingSkin=creatureSkin(solarwingData,'左翼','solar');
 const wings=[-1,1].map((sign,k)=>{
  const skin=k?bindCreatureSkin(solarwingData,'右翼',wingSkin.mesh.geometry,wingSkin.mesh.material,true):wingSkin;
  const shoulder=new T.Group(),mirror=new T.Group();
  shoulder.name='Shoulder';mirror.name='Mirror';mirror.scale.x=sign;
  root.add(shoulder);shoulder.add(mirror);mirror.add(skin.root);
  const size=6.27;
  skin.root.name='Fan';skin.root.scale.setScalar(size);
  skin.root.position.set(.451*size,-.27*size,0);
  const ribs=Array.from({length:6},(_,i)=>[skin.rig['Spar.'+i],skin.rig['Vane.'+i]]);
  const pos=skin.mesh.geometry.attributes.position;
  let tip=0;
  for(let j=1;j<pos.count;j++){
   if(pos.getX(j)+.39*pos.getY(j)>pos.getX(tip)+.39*pos.getY(tip))tip=j
  }
  const socket=V(sign*.155,.049,.013),anchor=V();
  function move(beat,f,breath){
   // Follow the lifting sternum. The stud sits just outboard of this pivot,
   // leaving the rounded inner margin underneath the shoulder feathers.
   anchor.copy(socket).applyQuaternion(rig.Breast.quaternion).add(rig.Breast.position);
   shoulder.position.copy(anchor).multiplyScalar(unit).add(body.root.position);
   const phase=beat+.023*sign;
   shoulder.rotation.set(.22+.902*f+.048*f*cos(phase),sign*(.788-.77*f),
    sign*(.14+.036*breath+f*(-.063+.473*sin(phase))),'ZYX');
   for(let j=0;j<ribs.length;j++){
    const [spar,vane]=ribs[j],u=j/5,lag=phase-.45-1.22*u;
    spar.rotation.set(.02+.027*f*cos(lag),.084*(1-f)*(1-u)+.029*f*cos(lag),
     -.048*(1-f)+(.073+.019*u)*f*sin(lag));
    vane.rotation.x=-.15+.072*u+.203*f*cos(lag-.33);
    vane.rotation.z=.016+.039*f*sin(lag-.56)
   }
  }
  return {root:shoulder,mesh:skin.mesh,rig:skin.rig,tip,move}
 });
 const sun=new T.Sprite(new T.SpriteMaterial({color:0xffb637,map:halo,transparent:true,
  depthWrite:false,opacity:.51,blending:T.AdditiveBlending}));
 sun.name='日冕';sun.position.set(.013,.226,-.035);rig.Head.add(sun);
 const legs=['L','R'].map((side,k)=>({sign:k?1:-1,hip:rig['Leg.'+side],
  ankle:rig['Ankle.'+side],foot:rig['Foot.'+side],claw:rig['Claw.'+side]}));
 const twist=new T.Quaternion(),spindle=V(.86,-.415,-.398).normalize();
 function pose(t,flight=0,gaze=0,nod=0){
  const f=smoothstep(flight,0,1),beat=t*4.451,breath=sin(t*1.716);
  const pitch=f*(.727+.047*sin(beat));
  rig.Breast.rotation.x=pitch;
  // The initial reach of the claws precedes their fold. A small push-off
  // keeps the underside of both talons clear of the platform during the turn.
  rig.Breast.position.y=.418+f*(.04-.015*sin(beat))+.058*sin(Math.PI*f)**.72;
  const bow=nod*(.81+.19*cos(1.272*t));
  const look=lerp(.16*sin(.939*t)+.07*sin(t*2.082),gaze+.032*sin(t*.991),nod)*(1-.76*f);
  rig.Neck.rotation.set(.024*breath-.42*pitch+.162*bow,.314*look,0);
  rig.Neck.position.y=.148+.0046*breath;
  rig.Head.rotation.set(.022*cos(t*2.219)-.48*pitch+.217*bow,.686*look+.12,.064*sin(t*1.262)+.038*nod,'YXZ');
  rig.Beak.rotation.x=.069*Math.max(0,sin(2.11*t+.211))**12;
  const blink=Math.max(0,cos(1.623*t+2.238+.431*sin(.711*t)))**120;
  rig['Eye.L'].scale.y=rig['Eye.R'].scale.y=1-.864*blink;
  sun.scale.setScalar(.341+.022*sin(t*3.7));
  for(const {sign,hip,ankle,foot,claw} of legs){
   hip.position.y=-.181-(sign>0?.0082*(1-f):0);
   hip.rotation.set(f*(.375+.031*sign),0,sign*.077*f);
   ankle.rotation.x=f*(.70+.045*breath);
   foot.rotation.x=.237*f;
   claw.rotation.x=f*(.67+.105*sin(beat))
  }
  const wind=.048+.063*f,swish=2.673*t;
  rig.Train.rotation.set(.034*sin(swish)-.199*f,.174+.661*f+.038*sin(t*1.57),.032);
  rig.Fan.rotation.set(.028+wind*cos(swish-.71),.098+.283*f,.061*f);
  rig.Plume.rotation.set(wind*cos(swish-1.32),.061+.121*f+.044*sin(swish-.73),.037*f);
  rig.Filaments.rotation.set(wind*cos(swish-2.22),.041*sin(swish-1.37),0);
  // As the tail comes around from its side-swept pose, roll the fan open
  // along its own shaft, distributed over the three rows of feathers.
  twist.setFromAxisAngle(spindle,-.412*f);
  rig.Train.quaternion.multiply(twist);rig.Fan.quaternion.multiply(twist);
  rig.Plume.quaternion.multiply(twist);
  for(const wing of wings)wing.move(beat,f,breath)
 }
 function tip(sign){
  const w=wings[sign<0?0:1];
  return w.mesh.getVertexPosition(w.tip,V()).applyMatrix4(w.mesh.matrixWorld)
 }
 return {root,mesh,rig,wings,pose,tip}
}
