'use strict';
// Mistcourt keeps its original turned head. The antlers, ears, eyes, jewels,
// jaw and tuft are all part of the same weighted, textured skin.
function makeMoonHart(){
 const {root,rig}=creatureSkin(hartData,'霧庭守月','hart');
 const height=5.87;
 root.name='白鹿';root.position.set(-.08,0,-4.56);root.scale.setScalar(height);scene.add(root);
 rig['Eye.L'].name='林間之瞳';rig['Ear.L'].name='耳尖';
 const feet=[[-.383,-.028],[-.164,-.173],[.004,.077],[.143,-.020]];
 batch('鹿影',()=>{
  shadow(-.108,-.010,-.041,.961,.52);
  for(const [x,z] of feet){
   shadow(x,-.009,z,.183,.153);shadow(x,-.008,z,.102,.081)
  }
 },root,false);
 // Keep the warm lights attached to the tips as the poll rotates.
 const tips=[[-.304,.925,.074],[-.205,.996,.046],[-.024,.973,.063],[.02,.938,.072],
             [.132,.940,.071],[.173,.976,.058],[.331,1,.038],[.423,.923,.066]];
 const lights=tips.map(([x,y,z])=>{
  const sp=glow(0,0,0,.126,0xffcf69,.57);
  rig.Head.add(sp);sp.position.set(x-.082,y-.687,z-.093);
  return sp
 });
 const shoulders=new T.Quaternion(),look=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ');
 const {sin,cos}=Math,{lerp,smoothstep}=T.MathUtils;
 let turn=.146;
 function pose(t,p,feeding,dt,petting){
  const bow=.5-.5*cos(TAU*clamp(feeding,0,1));
  const breath=sin(t*1.58),lean=sin(t*.89),chew=bow*(petting?0:smoothstep(feeding,.426,.553));
  const reach=bow*(petting?.89:1);
  const dx=p.x-.401,dz=p.z+4.014;
  const gaze=clamp(Math.atan2(dx,Math.max(.12,dz))+.078,-.364,1.04);
  turn+=(lerp(gaze,.515,reach)-turn)*(1-Math.exp(-4.6*dt));
  const lift=petting?0:sin(Math.PI*smoothstep(feeding,.635,.979));
  // Chest expansion rolls into the shoulders, with weight shifting onto
  // the forelegs as the stag reaches for the fern. All hooves stay planted.
  rig.Chest.scale.set(1+.006*breath,1+.014*breath,1+.018*breath);
  rig.Chest.rotation.z=-.027*reach+.007*lean;
  rig['Fore.L'].rotation.set(.012*lean,0,-.039*reach-.009*breath);
  rig['Fore.R'].rotation.set(.012*lean,0,-.043*reach-.009*breath);
  rig['Hind.L'].rotation.z=.012*lean-.018*reach;
  rig['Hind.R'].rotation.z=-.009*lean-.018*reach;
  rig.Withers.rotation.set(.012*breath+.648*reach-.037*lift,.08*turn,-.19*reach,'YXZ');
  rig.Neck.rotation.set(.018*breath+.767*reach-.056*lift,.257*turn,-.17*reach,'YXZ');
  shoulders.multiplyQuaternions(rig.Withers.quaternion,rig.Neck.quaternion);
  const tilt=.046+.139*(1-smoothstep(Math.hypot(dx,dz),1.91,9.16));
  look.setFromEuler(angles.set(lerp(tilt,petting?.55:.72,bow)+.027*cos(t*.91)-.167*lift,
   turn,-.034*sin(t*.67)-.055*bow));
  rig.Head.quaternion.copy(shoulders).invert().multiply(look);
  rig.Jaw.rotation.x=chew*(.072+.066*sin(16*t));
  const blink=Math.min(1,Math.abs((t+.86)%4.5-2.25)*7.4)*(petting?1-smoothstep(bow,.727,.969):1);
  for(let i=0;i<2;i++){
   const side=i?'R':'L',s=i?1:-1,twitch=Math.pow(Math.max(0,sin(t*1.071+i*1.76)),24);
   rig['Ear.'+side].rotation.set(.052*sin(4*t+i),s*(.215*twitch-.158*bow),s*(.037*sin(2.11*t+i)-.137*twitch-.093*bow));
   rig['Eye.'+side].scale.y=.083+.917*blink;
   // Remove head pitch and roll, then add a delayed swing in gravity space.
   const chain=rig['Drop.'+side];
   chain.quaternion.copy(look).invert();
   chain.rotateX(.043*sin(2.77*t+i*.9)+.106*bow*cos(6.24*t));
   chain.rotateY(turn);
   chain.rotateZ(.065*cos(2.13*t+i*.81))
  }
  rig.Tail.rotation.set(.113*sin(1.58*t),.057*cos(1.31*t),-.143*Math.pow(Math.max(0,cos(1.43*t)),10));
  rig.Tuft.rotation.x=.147*sin(1.58*t-.82);
  rig.Pendant.rotation.set(-.031*breath-.037*reach,0,.032*sin(2.01*t));
  for(let i=0;i<lights.length;i++)lights[i].material.opacity=.407+.21*bow+.29*lift+.145*sin(i*1.647+t*2.123)
 }
 function muzzle(point){
  return rig.Jaw.localToWorld(point.set(0,-.021,.059))
 }
 return {pose,muzzle}
}
