'use strict';
// WarmHart has a rigid skull and painted lashes. These small bind-space
// offsets are applied before skinning, so expressions travel with the
// muzzle, the lashes, and the two catchlights in the moon material.
function warmHartExpressions(model){
 const targets=[],{smoothstep}=T.MathUtils;
 model.traverse(mesh=>{
  if(!mesh.isSkinnedMesh||!['WarmHart','月華'].includes(mesh.name))return;
  const body=mesh.name==='WarmHart',g=mesh.geometry,p=g.attributes.position;
  if(!g.morphAttributes.position){
   const deltas=Array.from({length:body?4:1},()=>new T.BufferAttribute(new Float32Array(p.count*3),3));
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<.736||y>1)continue;
    const left=x<-.17,s=left?-1:1;
    if(y>.79&&y<.946&&z>.093){
     // Project each eye onto its own cheek tangent, not a common XY
     // plane. The far eye is more oblique than the near one.
     const dx=s*(x+(left?.218:.119)),dz=z-(left?.164:.152);
     const a=left?.38:.66,b=Math.sqrt(1-a*a);
     const h=dx*b-dz*a,depth=dx*a+dz*b,dy=y-(left?.869:.851)-.41*h;
     const w=(1-smoothstep(Math.abs(h),.03,.047))*(1-smoothstep(Math.abs(dy),.023,.044))*
      smoothstep(depth,-.026,-.009)*(1-smoothstep(depth,.022,.034));
     // The lashes stand proud of the eyeball. Flatten them toward the
     // closed lid as well, otherwise a dark gap remains in profile.
     const sink=body?.002+.82*Math.max(depth,0):.013;
     deltas[0].setXYZ(i,-s*a*sink*w,(-.944*dy-.008+.005*(h/.026)**2)*w,-b*sink*w)
    }
    if(!body)continue;
    const jaw=smoothstep(z,.129,.187)*(1-smoothstep(y,.762,.782))*smoothstep(y,.736,.753);
    deltas[1].setXYZ(i,.001*jaw,-.008*jaw,.001*jaw);
    const ear=smoothstep(s*(x+.167),.097,.196)*smoothstep(y,.81,.875);
    deltas[left?2:3].setXYZ(i,.006*s*ear,-.026*ear,.024*ear)
   }
   g.morphAttributes.position=deltas;g.morphTargetsRelative=true
  }
  mesh.updateMorphTargets();targets.push(mesh.morphTargetInfluences)
 });
 return (blink,chew,earL,earR)=>{
  for(const w of targets){
   w[0]=blink;
   if(w.length>1){w[1]=chew;w[2]=earL;w[3]=earR}
  }
 }
}
function makeMoonHart(){
 const {root,rig}=creatureSkin(hartData,'霧庭守月','hart');
 const height=5.87;
 const herd=new T.Group();herd.name='白鹿';scene.add(herd);herd.add(root);
 root.position.set(-.08,0,-4.56);root.scale.setScalar(height);
 const warm=mountCompanion('WarmHart',herd,root);
 // The source faces left. Mirror the whole rig so the raised bank, the
 // collision circles and the visitor offering a fern stay on their side.
 warm.root.position.set(-.65,0,-4.71);warm.root.scale.set(-4.93,4.93,4.93);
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
 let turn=.146,express,neckOrigin,moonlight;
 function prepare(){
  const {Head,Moon,Neck}=warm.rig;
  neckOrigin=Neck.position.clone();
  express=warmHartExpressions(warm.model);
  batch('暖瞳鹿影',()=>{
   shadow(-.061,-.01,-.026,1.064,.59);
   for(const [x,z] of [[-.375,-.021],[-.208,.122],[-.015,-.162],[.292,-.074]]){
    shadow(x,-.009,z,.169,.149);shadow(x,-.008,z,.089,.076)
   }
  },warm.root,false);
  const branches=[[-.04,1.089,.132],[.109,1.169,.122],[.253,1.185,.096],[.358,1.139,.063]];
  for(let i=0;i<lights.length;i++){
   const [x,y,z]=branches[i%4],sp=lights[i];
   Head.add(sp);sp.scale.setScalar(.142);
   sp.position.set((i<4?x:-.334-x)+.187,y-.806,z-.079)
  }
  moonlight=glow(0,0,0,.31,0xffce83,.5);Moon.add(moonlight);moonlight.position.set(0,0,0)
 }
 const inverse=new T.Quaternion();
 function warmPose(t,bow,reach,lift,chew,petting,blessing,dx,dz){
  warm.pose(t);if(!express)prepare();
  const r=warm.rig;
  // Work in the mirrored bind frame. Shift the upper neck forward for
  // the offering without moving the feet or forcing the chin into the mane.
  const yaw=-turn-.072;
  r.Chest.rotateX(.21*reach-.022*lift);
  r.Neck.position.copy(neckOrigin);
  r.Neck.position.y-=.052*reach;r.Neck.position.z+=.043*reach;
  r.Neck.rotateX(.71*reach-.033*lift);r.Neck.rotateY(.19*yaw);
  shoulders.multiplyQuaternions(r.Chest.quaternion,r.Neck.quaternion);
  const nod=.132*(1-smoothstep(Math.hypot(dx,dz),1.9,9.16));
  look.setFromEuler(angles.set(lerp(nod,petting?.302:.438,bow)-.148*lift+.031*chew*sin(16*t),
   lerp(yaw,-.236,reach),.039*bow,'YXZ'));
  look.multiply(r.Head.quaternion);
  inverse.copy(shoulders).invert();
  r.Head.quaternion.multiplyQuaternions(inverse,look);
  // Counter-rotate the gold drops so they hang vertically even at full bow.
  inverse.copy(look).invert();
  for(let i=0;i<2;i++){
   const drop=r[i?'Drop.R':'Drop.L'];
   drop.quaternion.copy(inverse);
   drop.rotateX(.045*sin(2.77*t+i*.9)+.087*bow*cos(6.24*t));
   drop.rotateY(yaw);drop.rotateZ(.065*cos(2.13*t+i*.81))
  }
  r.Pendant.rotateX(-.09*reach);
  r.Moon.scale.setScalar(Math.max(.0001,blessing));
  moonlight.material.opacity=.44+.094*sin(t*1.65);
  const blink=Math.max(1-smoothstep(Math.abs((t+.86)%4.5-2.25),.035,.16),petting?smoothstep(bow,.71,.952):0);
  const twitch=q=>.12*sin(q)+.86*Math.pow(Math.max(0,cos(q)),24)+.26*bow;
  express(blink,chew*(.52+.48*sin(16*t)),twitch(1.071*t),twitch(1.071*t+1.76))
 }
 function pose(t,p,feeding,dt,petting,blessing){
  const bow=.5-.5*cos(TAU*clamp(feeding,0,1));
  const breath=sin(t*1.58),lean=sin(t*.89),chew=bow*(petting?0:smoothstep(feeding,.426,.553));
  const reach=bow*(petting?.89:1);
  const dx=p.x-.401,dz=p.z+4.014;
  const gaze=clamp(Math.atan2(dx,Math.max(.12,dz))+.078,-.364,1.04);
  turn+=(lerp(gaze,.515,reach)-turn)*(1-Math.exp(-4.6*dt));
  const lift=petting?0:sin(Math.PI*smoothstep(feeding,.635,.979));
  for(let i=0;i<lights.length;i++)lights[i].material.opacity=.407+.21*bow+.29*lift+.145*sin(i*1.647+t*2.123);
  if(warm.ready)return warmPose(t,bow,reach,lift,chew,petting,blessing,dx,dz);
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
 }
 function muzzle(point){
  if(warm.ready)return warm.rig.Head.localToWorld(point.set(.023,-.037,.132));
  return rig.Jaw.localToWorld(point.set(0,-.021,.059))
 }
 return {pose,muzzle}
}
