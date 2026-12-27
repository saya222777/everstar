'use strict';
// 金翎 · two source meshes, three separately posed skins. The shoulder
// pivots live in the same units as the perch and the companion camera.
function makeSolarFalcon(){
 const {sin,cos}=Math,{lerp,smoothstep}=T.MathUtils;
 const root=new T.Group(),body=creatureSkin(solarbodyData,'金翎','solar');
 const {mesh,rig}=body,unit=5.93;
 body.root.name='Falcon';body.root.scale.setScalar(unit);
 body.root.position.set(.155*unit,-.00122*unit,-.119*unit);root.add(body.root);
 // Fit the dial to the slope of the raised pendant. Its copper skirt
 // sinks into the relief, leaving the turning indices clear of the enamel.
 const dial=carveSunbird(new T.Group(),true);
 dial.root.name='日晷胸針';
 dial.root.position.set(-.0128,.0298,.174);
 dial.root.rotation.set(-.105,-.006,0);
 dial.root.scale.setScalar(.192);
 rig.Breast.add(dial.root);
 const wingSkin=creatureSkin(solarwingData,'左翼','solar');
 const wings=[-1,1].map((sign,k)=>{
  const skin=k?bindCreatureSkin(solarwingData,'右翼',wingSkin.mesh.geometry,wingSkin.mesh.material,true):wingSkin;
  const shoulder=new T.Group(),mirror=new T.Group();
  shoulder.name='Shoulder';mirror.name='Mirror';mirror.scale.x=sign;
  root.add(shoulder);shoulder.add(mirror);mirror.add(skin.root);
  const size=6.27;
  skin.root.name='Fan';skin.root.scale.setScalar(size);
  skin.root.position.set(.451*size,-.27*size,0);
  const scapula=rig['Scapula.'+(k?'R':'L')],anchor=V();
  const ribs=['Spar.0','Elbow','Spar.1','Wrist','Spar.2','Spar.3','Spar.4','Spar.5']
   .map((name,i)=>[skin.rig[name],skin.rig['Vane.'+i]]);
  const pos=skin.mesh.geometry.attributes.position;
  let tip=0;
  for(let j=1;j<pos.count;j++){
   if(pos.getX(j)+.39*pos.getY(j)>pos.getX(tip)+.39*pos.getY(tip))tip=j
  }
  function move(phase,f,drive,breath,amplitude,soar){
   phase+=.023*sign;
   const stroke=sin(phase),speed=cos(phase),lift=amplitude*stroke;
   const recovery=smoothstep(cos(phase-.27),-.31,1);
   // At the top of the stroke the shoulders are already rolling forward.
   // Use the same pivot for the mantle skin and the separate wing mesh.
   scapula.position.y=.049+.017*drive*lift;
   scapula.position.z=.013+.009*drive*cos(phase+.32);
   scapula.rotation.set(.094*drive*speed,0,sign*.19*drive*lift);
   anchor.copy(scapula.position).applyQuaternion(rig.Breast.quaternion).add(rig.Breast.position);
   shoulder.position.copy(anchor).multiplyScalar(unit).add(body.root.position);
   shoulder.rotation.set(.22+.944*f-.186*drive*recovery,
    sign*(.788-.77*f+drive*(.143*recovery-.072*stroke)),
    sign*(.14+.036*breath*(1-f)+f*(-.047+.529*lift)+drive*(.132*lift-.094)+.025*soar*breath),'ZYX');
   for(let j=0;j<ribs.length;j++){
    // Local Y bends the pitched wing, Z changes sweep. The elbow lifts
    // before the wrist folds back, then the primaries catch the air last.
    const [spar,vane]=ribs[j],u=j/7,lag=phase-.077-.67*u;
    const drag=cos(lag)*amplitude,fold=smoothstep(cos(lag+.16),-.22,1);
    const elbow=j===1,wrist=j===3;
    const bend=elbow ? .123*fold : wrist ? -.109*drag-.142*fold : -(.051+.014*u)*drag;
    const sweep=elbow ? .149*fold : wrist ? -.213*fold : -.033*fold;
    spar.rotation.set(.015-drive*(.021+.039*u)*drag,
     .064*(1-f)*(1-u)+drive*bend, -.036*(1-f)+drive*sweep);
    vane.rotation.x=-.15+.072*u-drive*(.148+.142*u)*cos(lag-.32)+soar*.047*cos(lag-.32);
    vane.rotation.z=.016+drive*.054*sin(lag-.56)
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
 function pose(t,flight=0,gaze=0,nod=0,glide=0,dialTime=t){
  const f=smoothstep(flight,0,1),beat=t*4.451,breath=sin(t*1.716);
  // Short power stroke, longer recovery. The chest carries through each
  // reversal, with the weight of the outstretched wings acting against it.
  const airborne=smoothstep(f,.31,.96),soar=airborne*glide;
  const phase=beat-.19*sin(beat),amplitude=(.94+.06*cos(beat/3))*(1-soar);
  const drive=airborne*(1-soar),effort=airborne*amplitude;
  const heave=effort*(-.044*sin(beat-.34)+.004*cos(2*beat-.68));
  const trim=effort*(-.062*sin(beat-.12)+.009*cos(2*beat-.36));
  const pitch=.727*f+trim;
  rig.Breast.rotation.x=pitch;
  // The initial reach of the claws precedes their fold. A small push-off
  // keeps the underside of both talons clear of the platform during the turn.
  rig.Breast.position.y=.418+.04*f+heave+.058*sin(Math.PI*f)**.72;
  rig.Breast.position.z=.106+.011*effort*cos(beat-.36);
  dial.clock.rotation.z=dial.angle(dialTime*4.451/(2*Math.PI));
  const bow=nod*(.81+.19*cos(1.272*t));
  const look=lerp(.16*sin(.939*t)+.07*sin(t*2.082),gaze+.032*sin(t*.991),nod)*(1-.76*f);
  // Flex the neck independently to damp the vertical travel at the eyes.
  rig.Neck.rotation.set(.024*breath-.42*pitch+.162*bow+.35*trim,.314*look,0);
  rig.Neck.position.y=.148+.0046*breath-.244*heave;
  rig.Neck.position.z=.006+.201*heave;
  rig.Head.rotation.set(.022*cos(t*2.219)-.48*pitch+.217*bow-.43*trim,.686*look+.12,.064*sin(t*1.262)+.038*nod,'YXZ');
  rig.Beak.rotation.x=.069*Math.max(0,sin(2.11*t+.211))**12;
  const blink=Math.max(0,cos(1.623*t+2.238+.431*sin(.711*t)))**120;
  rig['Eye.L'].scale.y=rig['Eye.R'].scale.y=1-.864*blink;
  sun.scale.setScalar(.341+.022*sin(t*3.7));
  for(const {sign,hip,ankle,foot,claw} of legs){
   hip.position.y=-.181-(sign>0?.0082*(1-f):0);
   hip.rotation.set(f*(.375+.031*sign)+.087*airborne-.57*trim,0,sign*.077*f);
   ankle.rotation.x=f*(.70+.045*breath)+.121*airborne+.053*effort*sin(beat-.91);
   foot.rotation.x=.237*f+.082*airborne;
   claw.rotation.x=f*.67+.067*effort*sin(beat-1.39)
  }
  const wind=.048-.02*f,swish=2.673*t;
  rig.Train.rotation.set(.034*sin(swish)-.199*f-.76*trim,.174+.661*f+.038*sin(t*1.57),.032);
  rig.Fan.rotation.set(.028+wind*cos(swish-.71)+.062*effort*sin(beat-.83),.098+.283*f,.061*f);
  rig.Plume.rotation.set(wind*cos(swish-1.32)+.082*effort*sin(beat-1.42),.061+.121*f+.044*sin(swish-.73),.037*f);
  rig.Filaments.rotation.set(wind*cos(swish-2.22)+.112*effort*sin(beat-2.05),.041*sin(swish-1.37),0);
  // As the tail comes around from its side-swept pose, roll the fan open
  // along its own shaft, distributed over the three rows of feathers.
  twist.setFromAxisAngle(spindle,-.412*f);
  rig.Train.quaternion.multiply(twist);rig.Fan.quaternion.multiply(twist);
  rig.Plume.quaternion.multiply(twist);
  for(const wing of wings)wing.move(phase,f,drive,breath,amplitude,soar)
 }
 function tip(sign){
  const w=wings[sign<0?0:1];
  return w.mesh.getVertexPosition(w.tip,V()).applyMatrix4(w.mesh.matrixWorld)
 }
 return {root,mesh,rig,wings,dial,pose,tip}
}
