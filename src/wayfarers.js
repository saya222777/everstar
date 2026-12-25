'use strict';
// Small folded figures share a vertex buffer. Only positions change in flight,
// keeping each whole school or flock to a single draw, including the wing tips.
function foldedFlock(name,count,pattern){
 const vertices=[],colors=[];
 function facet(a,b,c,ink){
  const col=tint(ink);
  for(const v of [a,b,c]){
   vertices.push(v);colors.push(col.r,col.g,col.b)
  }
 }
 pattern(facet);
 const size=vertices.length,geo=new T.BufferGeometry();
 const pos=new T.BufferAttribute(new Float32Array(count*size*3),3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);
 geo.setAttribute('color',new T.Float32BufferAttribute(Array(count).fill(colors).flat(),3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 mesh.name=name;mesh.frustumCulled=false;scene.add(mesh);
 const point=V(),q=new T.Quaternion(),euler=new T.Euler();
 function pose(i,x,y,z,yaw,pitch,bank,scale,stroke,sweep){
  const flapX=Math.cos(stroke),flapY=Math.sin(stroke);
  q.setFromEuler(euler.set(-pitch,yaw,bank,'YXZ'));
  for(let j=0;j<size;j++){
   const v=vertices[j],wing=v[3]||0,tail=v[4]||0;
   point.set(v[0]+wing*(flapX-1)+sweep*tail,v[1]+Math.abs(wing)*flapY,v[2]);
   point.applyQuaternion(q).multiplyScalar(scale);
   pos.setXYZ(i*size+j,x+point.x,y+point.y,z+point.z)
  }
 }
 return {mesh,pose,flush(){pos.needsUpdate=true}}
}

// Two shoals skim along opposite sides of the pool. The moving wave from the
// strings lifts the leaders first, then their companions burst out in sequence.
function tideMinnows(api,chord,spectrum){
 const {sin,cos}=Math;
 const half=document.documentElement.classList.contains('touch')?5:8;
 const school=foldedFlock('潮音・流金飛魚',half*2,tri=>{
  const nose=[0,0,.54],back=[0,.174,.11],belly=[0,-.132,.08],tail=[0,.025,-.42,0,.35];
  for(const s of [-1,1]){
   const side=[s*.114,0,.116],tip=[.47*s,.092,-.34,s*.365],rear=[.242*s,-.02,-.36,.14*s];
   tri(nose,side,back,0xffc35d);tri(nose,side,belly,0xfffee1);
   tri(side,tail,back,0xf5774e);tri(side,tail,belly,0xffda85);
   tri(back,side,tip,0xfff3a8);tri(tip,side,rear,0x82fff9);
   tri(side,rear,tail,0xf29761);
   tri([.091*s,.034,.201],[.091*s,.064,.178],[.103*s,.041,.147],0x622340)
  }
  for(const s of [-1,1]){
   const fork=[0,s*.226,-.8,0,1],notch=[0,.03,-.642,0,.74];
   tri(tail,fork,notch,s>0?0xffb752:0xffe887);
   tri(fork,notch,[0,s*.081,-.816,0,1],0xa4fff4)
  }
 });
 api.tick((t,dt,p)=>{
  const approach=clamp(Math.min(15-p.z,20-Math.abs(p.x))*.25,0,1);
  school.mesh.visible=approach>0;
  if(!school.mesh.visible)return;
  const blush=spectrum.value;
  school.mesh.material.color.setRGB(1,.96-.46*blush,.72+.63*blush);
  for(let i=0;i<half*2;i++){
   const j=i%half,side=i<half?1:-1,phase=t*.54-j*.143+(side<0?PI:0);
   const rx=5.26+.74*sin(j*2),rz=2+.47*cos(j*2.17);
   const x=rx*sin(phase),z=-9.02+rz*cos(phase);
   const u=phase*3.1+j*.17;
   const drift=.5+.5*sin(u),arc=(chord.value-4.1-j*1.32)/6.75;
   const jump=Math.max(0,1-arc*arc);
   const y=-1.28+drift*drift*(1.09+.36*cos(j*3.17))+1.93*jump-3.4*(1-approach);
   const yaw=Math.atan2(rx*cos(phase),-rz*sin(phase));
   const pitch=.42*cos(u)-(jump>0?arc*.94:0);
   school.pose(i,x,y,z,yaw,pitch,.24*sin(u*1.22),j?.52+.17*cos(j*4.14):.88,
    .25+.46*cos(t*8+j),.24*sin(t*10+j*3))
  }
  school.flush()
 })
}

// A fold of gold paper waits for the traveller, leading by a few steps.
// Measure the route in metres so the same motion continues onto the bridge.
function stairFinches(api,dials,level){
 const {sin,cos}=Math;
 const flock=foldedFlock('星儀引路・折金雀',3,tri=>{
  const head=[0,.171,.34],keel=[0,-.111,.118],tail=[0,.052,-.329];
  for(const s of [-1,1]){
   const joint=[.116*s,.044,.096],peak=[.62*s,.128,-.376,.504*s];
   const pleat=[.34*s,.074,-.329,.224*s],edge=[.31*s,-.039,-.486,.194*s];
   tri(head,keel,joint,0xffdc77);tri(head,[0,.121,.53],joint,0xff9651);
   tri(head,joint,tail,0xfff7ce);tri(keel,joint,tail,0xef8136);
   tri(joint,peak,pleat,0xfffad4);tri(joint,pleat,edge,0xffab39);
   tri(joint,edge,tail,0xffea91);tri(pleat,peak,edge,0xffce5a);
   tri(tail,[.17*s,.125,-.701],joint,0xffc756);
   tri(tail,[.078*s,.032,-.832],[.17*s,.125,-.701],0xacfff6);
   tri([.059*s,.104,.271],[.047*s,.141,.257],[.074*s,.112,.238],0x5b3549)
  }
 });
 const section=18*PI/2,top=3*section;
 let lead=0,heading=1,initial=true;
 api.tick((t,dt,p)=>{
  let angle=Math.atan2(p.x,p.z);
  if(angle< -PI/4)angle+=TAU;
  const step=Math.hypot(p.x,p.z)<14||p.x< -13&&p.x>=-18&&Math.abs(p.z)<2.9?
   top+clamp(18+p.x,0,18):18*angle;
  // As we reach a landing the flock lifts away from the sightline to
  // the dial. Use the path distance so this also works on the inner rail.
  const landing=Math.abs(step-section*clamp(Math.round(step/section),1,3));
  const sky=clamp((landing-3.6)/3.9,0,1);
  const fade=sky*sky*(3-2*sky)*(api.get('found',false)?clamp((top+11-step)*.32,0,1):1);
  flock.mesh.visible=fade>0;
  if(!flock.mesh.visible)return;
  const next=dials.findIndex(n=>n>0);
  const goal=next<0?top+15:(next+1)*section;
  const aim=clamp(goal,step-5.2,step+5.2);
  if(initial||Math.abs(aim-lead)>10){lead=aim;initial=false}
  lead+=(aim-lead)*(1-Math.exp(-dt*4.8));
  if(Math.abs(step-goal)>1)heading=step>goal?-1:1;
  const near=clamp(1-Math.abs(lead-goal)*.31,0,1);
  for(let i=0;i<3;i++){
   const phase=t*2.03+i*2.1,side=i===0?0:i===1?1:-1;
   const d=lead+sin(phase)*.54-(i?heading*1.21:0),a=Math.min(d,top)/18;
   const lane=.74*side+.39*sin(phase*.6);
   const corner=clamp((d-top+2)/2,0,1);
   const r=16.43+(lane+(next>=0?near*.79:0))*(1-corner);
   const x=d>=top?-r+d-top:r*sin(a),z=r*cos(a)+lane*corner;
   const h=level(a)+1.9+.24*sin(phase)+.33*side+near*.65+1.82*(1-sky);
   const yaw=PI/2+a+corner*PI/2;
   flock.pose(i,x,h,z,yaw+(heading<0?PI:0)+.26*sin(phase*.5),.11+.095*cos(phase),.23*sin(phase),
    (i?.57:.9)*fade,.32+.78*sin(t*7+i*1.64),0)
  }
  flock.flush()
 })
}

// All nine cranes share five rigid parts. Keep each skeleton for the wing
// animation and update only the visible instances just before rendering.
function batchCraneFlight(birds,zone){
 const parts=new Map(),frustum=new T.Frustum(),vp=new T.Matrix4();
 for(const bird of birds){
  bird.traverse(piece=>{
   if(!piece.isMesh)return;
   if(!parts.has(piece.geometry)){
    const batch=new T.InstancedMesh(piece.geometry,piece.material,birds.length);
    batch.name=piece.name+'・群飛';batch.count=0;batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.set(piece.geometry,{batch,poses:[]});scene.add(batch)
   }
   parts.get(piece.geometry).poses.push({bird,piece});
   piece.visible=false
  })
 }
 zone.beforeDraw=()=>{
  if(birds[0].visible){
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const bird of birds)if(bird.visible)bird.updateMatrixWorld(true)
  }
  for(const {batch,poses} of parts.values()){
   batch.count=0;
   for(const {bird,piece} of poses){
    if(bird.visible&&frustum.intersectsObject(piece))batch.setMatrixAt(batch.count++,piece.matrixWorld)
   }
   batch.visible=batch.count>0;
   if(batch.visible)batch.instanceMatrix.needsUpdate=true
  }
 }
}
