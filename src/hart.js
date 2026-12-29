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
 const herd=new T.Group();herd.name='白鹿';scene.add(herd);
 const star=companionStar(herd,.4,2.9,-4.014,1.26);
 const warm=mountCompanion('WarmHart',herd,star);
 // The source faces left. Mirror the whole rig so the raised bank, the
 // collision circles and the visitor offering a fern stay on their side.
 warm.root.position.set(-.65,0,-4.71);warm.root.scale.set(-4.93,4.93,4.93);
 const lights=[];
 const shoulders=new T.Quaternion(),look=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ');
 const {sin,cos}=Math,{lerp,smoothstep}=T.MathUtils;
 let turn=.146,express,moonlight;
 function prepare(){
  const {Head,Moon}=warm.rig;
  express=warmHartExpressions(warm.model);
  batch('暖瞳鹿影',()=>{
   shadow(-.061,-.01,-.026,1.064,.59);
   for(const [x,z] of [[-.375,-.021],[-.208,.122],[-.015,-.162],[.292,-.074]]){
    shadow(x,-.009,z,.169,.149);shadow(x,-.008,z,.089,.076)
   }
  },warm.root,false);
  const branches=[[-.04,1.089,.132],[.109,1.169,.122],[.253,1.185,.096],[.358,1.139,.063]];
  for(let i=0;i<8;i++){
   const [x,y,z]=branches[i%4],sp=glow(0,0,0,.142,0xffcf69,.57);
   lights.push(sp);Head.add(sp);sp.scale.setScalar(.142);
   sp.position.set((i<4?x:-.334-x)+.187,y-.806,z-.079)
  }
  moonlight=glow(0,0,0,.31,0xffce83,.5);Moon.add(moonlight);moonlight.position.set(0,0,0)
 }
 const inverse=new T.Quaternion();
 function warmPose(t,bow,reach,lift,chew,petting,blessing,dx,dz){
  warm.pose(t);if(!express)prepare();
  const r=warm.rig;
  // Lean from the shoulders, preserving the length of both neck segments.
  // Translating the neck alone pinches the mane above the fixed collar.
  const yaw=lerp(-turn-.072,-.236,reach),lean=.327*reach-.022*lift;
  r.Chest.position.y-=.041*reach;
  r.Chest.rotateX(lean);
  r.Neck.rotateX(.525*reach-.033*lift);r.Neck.rotateY(.428*yaw);
  shoulders.multiplyQuaternions(r.Chest.quaternion,r.Neck.quaternion);
  const nod=.132*(1-smoothstep(Math.hypot(dx,dz),1.9,9.16));
  look.setFromEuler(angles.set(lerp(nod,petting?.414:.542,bow)-.148*lift+.031*chew*sin(16*t),
   yaw,.039*bow,'YXZ'));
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
  r.Pendant.rotateX(-lean);
  r.Moon.scale.setScalar(Math.max(.0001,blessing));
  moonlight.material.opacity=.44+.094*sin(t*1.65);
  const blink=Math.max(1-smoothstep(Math.abs((t+.86)%4.5-2.25),.035,.16),petting?smoothstep(bow,.71,.952):0);
  const twitch=q=>.12*sin(q)+.86*Math.pow(Math.max(0,cos(q)),24)+.26*bow;
  express(blink,chew*(.52+.48*sin(16*t)),twitch(1.071*t),twitch(1.071*t+1.76))
 }
 function pose(t,p,feeding,dt,petting,blessing){
  const bow=.5-.5*cos(TAU*clamp(feeding,0,1));
  const chew=bow*(petting?0:smoothstep(feeding,.426,.553));
  const reach=bow*(petting?.89:1);
  const dx=p.x-.401,dz=p.z+4.014;
  const gaze=clamp(Math.atan2(dx,Math.max(.12,dz))+.078,-.364,1.04);
  turn+=(lerp(gaze,.515,reach)-turn)*(1-Math.exp(-4.6*dt));
  const lift=petting?0:sin(Math.PI*smoothstep(feeding,.635,.979));
  for(let i=0;i<lights.length;i++)lights[i].material.opacity=.407+.21*bow+.29*lift+.145*sin(i*1.647+t*2.123);
  if(warm.ready)return warmPose(t,bow,reach,lift,chew,petting,blessing,dx,dz);
  star.position.y=2.9+.09*sin(2*t)-1.18*reach
 }
 function muzzle(point){
  if(warm.ready)return warm.rig.Head.localToWorld(point.set(.023,-.037,.132));
  return star.getWorldPosition(point)
 }
 return {pose,muzzle}
}
