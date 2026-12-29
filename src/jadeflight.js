'use strict';
// One articulated creature in two scales. Keeping it outside the district
// roots lets the same skeleton follow the traveller after the pilgrimage.
const courtDragon=(()=>{
 const {cos,sin}=Math;
 const friends=()=>!!journal.state['jade/friend'];
 const activeFriend=()=>friends()&&journal.state.dragon!==false;
 const ease=u=>{const a=clamp(u,0,1);return a*a*(3-2*a)};
 const VEC=()=>Array.from({length:45},()=>V());
 const points=VEC();
 const route=new T.CatmullRomCurve3([
  [0,8.673,-28.543],[.442,10.282,-17.417],[3.21,14.283,-4.743],[-3.46,14.714,11.347],
  [-16.515,10.11,19.537],[-25.892,13.875,17.853],[-29.16,19.661,5.671],[-26.812,24.17,-15.061],
  [-12.414,19.38,-23.3],[3.34,22.09,-19.351],[14.645,23.468,-10.34],[17.79,19.117,8.382],
  [14.253,14.265,18.498],[5.785,13.127,27.863],[-6.57,14.316,27.076],[-13.891,18.222,16.516],
  [-10.33,23,-1.146],[3.941,29,-6.646],[18.797,32,.517],[28.24,25,-6.391],
  [26,22,-18],[19.427,16.341,-29.995],[7.951,17.672,-37.231],[-1.426,11.493,-35.597]
 ].map(p=>V(...p)),true,'centripetal');
 route.arcLengthDivisions=3000;
 const length=route.getLength();
 function trace(distance,t,scale){
  for(let i=0;i<=44;i++){
   const k=i/44,v=points[i];
   route.getPointAt(((distance-i)/length+1)%1,v);
   // The wave passes from the head to the fins. An inextensible chain
   // bounds the sliding of adjacent scales during sharp turns.
   v.x+=scale*(.138+.893*k)*sin(i*.267-t*1.192);
   v.y+=scale*(.187+.552*k)*sin(1.565*t-i*.214+.17);
   v.z+=scale*(.067+.591*k)*cos(1.36*t-i*.245);
   if(i){const prev=points[i-1];v.sub(prev).normalize().add(prev)}
  }
 }
 let dragon,flight=false,joyStart=-10,now=0;
 const face=V(),tangent=V(),right=V(),tgt=V();
 // A lower row of swept locks on each side of the existing ivory crest.
 // Build once in a straight spine frame, then map it back into the curled
 // bind pose. Reuse the silk's draw call, moonlight shader and 45 controls.
 function layerMane(mesh,rest,bind,size){
  const frames=bind.map((q,i)=>{
   const origin=rest[i],m=new T.Matrix4().makeRotationFromQuaternion(q);
   m.multiply(new T.Matrix4().makeTranslation(-origin.x,-origin.y,-origin.z));
   m.elements[14]+=i/size;
   return m
  });
  const src=mesh.geometry,locks=new T.BufferGeometry(),vertices=[],triangles=[],rings=[];
  const across=9,along=12;
  function lock(a,b,flank){
   const sweep=sin(a*1.32);
   for(let k=0;k<=along;k++){
    const u=k/along,z=a+(b-a)*u,n=Math.floor(z),f=z-n;
    // Use the same uniform cubic weights as the painted skin, so the
    // roots stay buried on both the inside and outside of a tight turn.
    const weights=[(1-f)**3/6,(4-6*f*f+3*f**3)/6,(1+3*f+3*f*f-3*f**3)/6,f**3/6];
    const matrix=new T.Matrix4();
    for(let j=0;j<16;j++){
     let v=0;
     for(let m=0;m<4;m++)v+=weights[m]*frames[n-1+m].elements[j];
     matrix.elements[j]=v
    }
    const first=vertices.length/3;
    rings.push({first,n,weights,inv:matrix.invert(),u});
    const radius=1.59-.14*ease((z-11)/14)-.92*ease((z-24)/17);
    const bend=flank*(.28+(.31+.073*sweep)*ease(u*1.62)-.13*ease((u-.68)/.32));
    const height=radius*(.76+.44*ease(u*3.2)+.085*sin(TAU*u)+(.17+.07*sweep)*ease((u-.72)/.28));
    const thickness=radius*Math.pow(sin(PI*u),.72);
    for(let i=0;i<across;i++){
     const angle=TAU*i/across;
     const w=(.31+.025*sweep)*thickness*cos(angle),h=height+.238*thickness*sin(angle);
     vertices.push((sin(bend)*h+cos(bend)*w)/size,(cos(bend)*h-sin(bend)*w)/size,z/size);
     if(!k)continue;
     const j=first+i,l=first+(i+1)%across;
     if(k>1)triangles.push(j-across,l-across,j);
     if(k<along)triangles.push(j,l-across,l)
    }
   }
  }
  // Keep the saddle at 7.24 clear. Stagger the tips with respect to the
  // centre crest, filling the two longer gaps with smaller upright wisps.
  for(const s of [-1,1])for(const [a,b] of [[1.13,4.38],[3.21,6.58],[7.91,12.25],[10.33,14.83],
   [12.96,18.72],[16.23,21.18],[19.75,25.43],[23.38,27.94],[26.45,31.23],[29.33,34.85],[33.02,37.53],[36.04,40.14]])lock(a,b,s);
  lock(11.87,16.74,0);lock(29.28,33.62,0);
  locks.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  locks.setIndex(triangles);locks.computeVertexNormals();
  const merged=new T.BufferGeometry(),count=src.attributes.position.count;
  for(const [key,attr] of Object.entries(src.attributes)){
   const values=new attr.array.constructor((count+vertices.length/3)*attr.itemSize);
   values.set(attr.array);
   merged.setAttribute(key,new T.BufferAttribute(values,attr.itemSize,attr.normalized))
  }
  const {position,normal,skinIndex,skinWeight,color}=merged.attributes,v=V();
  for(const {first,n,inv,weights,u} of rings)for(let i=first;i<first+across;i++){
   const j=count+i;
   v.fromBufferAttribute(locks.attributes.position,i).applyMatrix4(inv);position.setXYZ(j,v.x,v.y,v.z);
   v.fromBufferAttribute(locks.attributes.normal,i).transformDirection(inv);normal.setXYZ(j,v.x,v.y,v.z);
   skinIndex.setXYZW(j,n-1,n,n+1,n+2);skinWeight.setXYZW(j,...weights);
   // Mint roots fading into the same pearl ivory as the original locks.
   color.setXYZW(j,(70+122*u+41*u**5)/255,(103+121*u)/255,(72+118*u)/255,1)
  }
  merged.setIndex([...src.index.array,...triangles.map(i=>i+count)]);
  mesh.geometry=merged
 }
 // The painted GLB starts out curled into an S, with the head in three-quarter
 // view. Match each section's own dorsal axis to the local flight frame.
 // Its 45 spine controls are siblings. The toes, pearl, mane and moustache
 // inherit the closest control, keeping their original animation intact.
 function bindClouds(asset,oldHead){
  const size=8.65,rig=asset.rig;
  asset.root.scale.setScalar(size);
  const neck=rig['雲鬃'],blink={value:0},delight={value:0};
  const spine=points.map((_,i)=>rig['潮脊.'+String(i).padStart(2,'0')]);
  const portrait=asset.model.getObjectByProperty('isSkinnedMesh',true),skeleton=portrait.skeleton;
  // Use inverse bind matrices, not the pose at the (asynchronous) load time.
  const rest=spine.map(b=>V().setFromMatrixPosition(skeleton.boneInverses[skeleton.bones.indexOf(b)]).negate());
  const fwd=V(),dorsal=V(),side=V(),basis=new T.Matrix4(),turn=new T.Quaternion();
  function section(path,i){
   return fwd.subVectors(path[Math.min(44,i+1)],path[Math.max(0,i-1)]).normalize()
  }
  const bind=rest.map((_,i)=>{
   section(rest,i);
   dorsal.set(-fwd.y,fwd.x,0).normalize();
   side.crossVectors(dorsal,fwd);
   return new T.Quaternion().setFromRotationMatrix(basis.makeBasis(side,dorsal,fwd)).invert()
  });
  // Each pair of paws shares one spine frame. Their mirrored motion and
  // the pearl now follow that frame directly, even on a tight turn.
  const front=new T.Quaternion().setFromAxisAngle(up,26*PI/180);
  const star=oldHead.getObjectByName('落星'),tip=new T.Group();
  // Measured on the fork of the left antler, in the original head mesh.
  tip.position.set(-.280,.562,-.099).applyAxisAngle(up,-26*PI/180).sub(neck.position);
  tip.scale.setScalar(1/size);tip.rotation.y=-26*PI/180;
  neck.add(tip);tip.add(star);
  const glow=star.getObjectByProperty('isSprite',true);
  // A thin wash of moving moonlight follows the spine, not world-space Z.
  const clock={value:0};
  asset.model.traverse(mesh=>{
   if(!mesh.isSkinnedMesh||!['玉色','雲尾'].includes(mesh.material.name))return;
   if(mesh.material.name==='雲尾')layerMane(mesh,rest,bind,size);
   const m=mesh.material,base=m.onBeforeCompile;
   m.customProgramCacheKey=()=> 'chengxiao-moonlight';
   m.onBeforeCompile=function(shader,...args){
    base.call(this,shader,...args);
    shader.uniforms.jadeTime=clock;shader.uniforms.jadeJoy=delight;
    shader.vertexShader='varying float wavePhase;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     wavePhase=dot(skinWeight,skinIndex);`);
    shader.fragmentShader='varying float wavePhase;uniform float jadeTime,jadeJoy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float edge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
     float wave=.5+.5*cos(.64*wavePhase-2.43*jadeTime);
     float crest=pow(wave,12.)*(.045+.15*jadeJoy);
     outgoingLight+=vec3(.27,.72,.69)*(.28*edge+crest);
     #include <opaque_fragment>`)
   }
  });
  // The eyes are painted into the GLB atlas. Move the lid over the iris in
  // bind space, so that the two stay aligned even as the head turns.
  const paint=portrait.material,original=paint.onBeforeCompile;
  paint.customProgramCacheKey=()=> 'chengxiao-lids';
  paint.onBeforeCompile=function(shader,...args){
   original.call(this,shader,...args);
   shader.uniforms.lids=blink;shader.uniforms.jadeJoy=delight;
   shader.vertexShader='varying vec3 maskPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 p=position-vec3(-.711765,.327451,.058824);
    maskPoint=vec3(.89879*p.x+.43837*p.z,p.y,.89879*p.z-.43837*p.x);`);
   shader.fragmentShader='varying vec3 maskPoint;uniform float lids,jadeJoy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 eye=maskPoint.xy-(maskPoint.x<0.?vec2(-.149,.046):vec2(.138,.039));
    eye.x*=sign(maskPoint.x);
    float area=length(eye/vec2(.100,.068));
    float arc=.004-.022*pow(min(1.,abs(eye.x)*13.),2.)+.085*eye.x;
    float lid=1.-smoothstep(.82,1.21,area);
    lid*=smoothstep(.13,.17,maskPoint.z)*(1.-smoothstep(.26,.285,maskPoint.z));
    float lash=(1.-smoothstep(.003,.008,abs(eye.y-arc)))*(1.-smoothstep(.055,.083,abs(eye.x)));
    vec3 ivory=vec3(.872,.817,.826)*(.88+.77*eye.y);
    outgoingLight=mix(outgoingLight,mix(ivory,vec3(.102,.049,.024),lash),lids*lid);
    outgoingLight+=vec3(.06,.028,.01)*jadeJoy;
    #include <opaque_fragment>`)
  };
  return (t,joy,h)=>{
   clock.value=t;asset.pose(t);
   for(let i=0;i<45;i++){
    const b=spine[i];
    section(points,i);
    side.crossVectors(up,fwd).normalize();
    dorsal.crossVectors(fwd,side);
    b.position.copy(points[i]).multiplyScalar(1/size);
    b.quaternion.setFromRotationMatrix(basis.makeBasis(side,dorsal,fwd)).multiply(bind[i])
   }
   turn.copy(spine[0].quaternion).invert().multiply(h.quaternion).multiply(front);
   neck.quaternion.premultiply(turn);
   delight.value=joy;
   blink.value=Math.max(joy,Math.max(0,sin(t*1.32-.87))**150);
   const shine=T.MathUtils.smoothstep(joy,.357,.856);
   star.visible=shine>0;
   if(star.visible){
    star.position.set(.05*sin(3*t),.13+1.392*(1-shine)+.073*sin(t*3.649),0);
    star.scale.setScalar(shine*(1+.13*sin(t*3.873)));
    star.rotation.y=-.35+.327*sin(t*1.63);glow.material.opacity=.73*shine
   }
  }
 }
 // The crest notch is a little deeper than a traveller's boots. A small
 // quilted pad fills the gap and follows the same frame as the rider.
 function cloudSeat(root){
  const g=new T.SphereGeometry(1,32,24);
  const p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
   const y=p.getY(i);
   const c=tint(y>.45?0x316871:y>.36?0xe7b669:y>.09?0x194453:y>-.09?0xe7b669:0x234353);
   colors.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const pad=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  pad.name='澄霄・雲鞍';
  g.scale(.68,.34,.63);g.translate(0,-.334,0);
  pad.visible=false;root.add(pad);
  return pad
 }
 function ensure(){
  if(dragon)return dragon;
  const root=new T.Group();scene.add(root);root.name='澄霄';
  const head=buildJadeHead(root),body=buildJadeBody(root);
  root.traverse(g=>{if(g.isMesh)g.castShadow=false});
  const asset=typeof mountCompanion==='function'?mountCompanion('Chengxiao',root,[head.root,body.root]):null;
  let clouds;
  const seat=cloudSeat(root);
  const heading=new T.Matrix4(),zero=V();
  const whiskers=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),216);
  whiskers.frustumCulled=false;root.add(whiskers);
  for(let i=0;i<216;i++)whiskers.setColorAt(i,tint([0x93fff6,0xffdc8c,0xff906f,0x57ffe6][i%4]));
  function pose(t,joy,tail=true,attention=0){
   const h=head.root;
   h.position.copy(points[0]);
   tangent.subVectors(points[0],points[1]).normalize();
   h.quaternion.setFromRotationMatrix(heading.lookAt(tangent,zero,up));
   // At the shrine the dragon lowers its snout and acknowledges the visitor.
   // Never borrow the player's heading for the flight path or small companion.
   if(attention){
    h.rotateX(attention*(.161-.058*joy));
    h.rotateY(attention*clamp((player.x-h.position.x)*.041,-.145,.145))
   }
   h.rotateZ(.037*sin(t*1.486)+joy*.115);
   if(asset?.ready){
    if(!clouds)clouds=bindClouds(asset,head.root);
    clouds(t,joy,h)
   }else{
    head.animate(t,joy);body.animate(t,points,joy)
   }
   seat.visible=flight;
   if(flight){
    // The shallow notch between the second and third crests stays free
    // of the mane. The seat and rider pitch together on climbs and dives.
    seat.position.lerpVectors(points[7],points[8],.24);
    right.subVectors(points[8],points[6]).normalize();
    seat.quaternion.setFromRotationMatrix(heading.lookAt(right,zero,up));
    seat.translateY(clouds?1.89:1.64)
   }
   whiskers.visible=tail;
   if(!tail)return;
   for(let i=0;i<216;i++){
    const f=(t*.129+i*.61441)%1,k=f*43,j=Math.floor(k),v=tgt.lerpVectors(points[j],points[j+1],k-j);
    const r=1.514+.491*cos(i*5.051)+.464*sin(f*PI),a=i%2*PI+t*1.831-f*19.47+.477*cos(i*4.184),s=.062*sin(PI*f)*(.721+.283*cos(i+6.79*t));
    whiskers.setMatrixAt(i,matrix(v.x+r*cos(a),v.y+.872*r*sin(a),v.z+r*.825*cos(a+.718),s,s*1.816,s,t*.497,i,a))
   }
   whiskers.instanceMatrix.needsUpdate=true
  }
  return dragon={root,pose,seat,zone:null,joined:0}
 }
 function toggle(){
  if(!friends()){tell('從晶潮洞窟中央的水蓮進入螢海，找菇靈們借兩份禮物。',4400);return}
  journal.state.dragon=!activeFriend();saveJournal();
  tell(!activeFriend()?'澄霄的分身回到螢海了。':'澄霄會化成小龍，在學院、水鎮、森庭與晶潮洞窟陪伴你。',4770)
 }
 function follow(t,dt){
  const court=active.id==='jade';
  const wandering=!court&&activeFriend()&&!showScene&&!riding&&['campus','village','cave','forest'].includes(active.id);
  if(!court&&!wandering){
   if(dragon){dragon.root.visible=false;dragon.zone=null}
   return
  }
  const o=ensure(),g=o.root;
  g.visible=true;
  if(court){
   g.position.setScalar(0);g.rotation.set(0,0,0);g.scale.setScalar(1);o.zone=active;
   if(flight)return;
   const age=now-joyStart,joy=ease(age/.524)*ease((5.209-age)/1.115);
   trace(0,now,1);
   for(let i=0;i<12;i++)points[i].y-=joy*.447*(1-i/12);
   o.pose(now,joy,true,ease((-player.z-9.5)/6.8));return
  }
  const sy=sin(yaw),cy=cos(yaw);
  const side=first?-1.467:-1.636;
  const behind=first?-2.892:-.362;
  let x=player.x+cy*side-sy*behind,z=player.z+sy*side+cy*behind;
  const y=player.y+1.941+.237*sin(t*2.277);
  for(let i=1;i<=6;i++){
   const u=player.x+(x-player.x)*i/6,v=player.z+(z-player.z)*i/6;
   if(blocked(u,v,y,.477,true)){g.visible=false;o.zone=null;return}
  }
  const a=1-Math.exp(-dt*6.746);
  if(o.zone!==active||g.position.distanceToSquared(player)>28){
   g.position.set(x,y,z);g.rotation.y=-yaw;o.zone=active;o.joined=t
  }
  g.position.lerp(tgt.set(x,y,z),a);
  const target=-yaw+.337+.336*sin(t*1.412);
  g.rotation.y+=Math.atan2(sin(target-g.rotation.y),cos(target-g.rotation.y))*a;
  g.scale.setScalar(.101*Math.max(.001,ease((t-o.joined)/.497)));
  for(let i=0;i<=44;i++){
   const q=i*.159,phase=t*2.64-i*.273;
   points[i].set(5.951*(1-cos(q))+.601*sin(phase),-i*.234+1.141*sin(phase-.61),-5.951*sin(q)+.626*sin(t*2.183+i*.286))
  }
  o.pose(t,.17+.149*sin(1.9*t),false)
 }
 function install(api,complete,guides,status){
  const duration=48.41;
  const stations=[
   [0,-.592,.142,10.641,0,41.7],
   [2.27,-.146,.032,10.196,0,39.8],
   [4.373,.361,.174,13.223,0,48],
   [7.027,1.228,.182,18.191,1.27,49],
   [9.416,1.726,.273,26.245,6.16,53],
   [12.316,2.694,.207,29.178,8.548,56],
   [16.621,3.398,.176,26.071,7.814,56],
   [18.842,3.727,.473,24.671,3.171,53],
   [21.549,5.171,.648,25.154,4.476,55],
   [24.426,5.993,.145,15.831,.314,47],
   [27.142,6.815,.174,15.734,0,46],
   [30.316,7.893,.326,27.464,6.273,55],
   [33.752,8.638,.067,26.488,4.653,53],
   [37.443,9.416,.634,26.371,1.461,55],
   [40.026,10.362,.379,19.923,3.89,48],
   [42.514,11.211,.188,26.132,5.981,52],
   [45.136,11.752,.267,21.263,2.667,48],
   [47.236,12.061,.129,13.297,.146,43],
   [48.41,12.218,.073,10.613,0,41.1]
  ];
  const localView=(age)=>{
   let j=0;
   while(j<stations.length-2&&stations[j+1][0]<age)j++;
   const a=stations[Math.max(0,j-1)],b=stations[j],c=stations[j+1],d=stations[Math.min(stations.length-1,j+2)];
   const u=clamp((age-b[0])/(c[0]-b[0]),0,1);
   return b.map((v,i)=>v+.5*u*(c[i]-a[i]+u*(2*a[i]-5*v+4*c[i]-d[i]+u*(3*(v-c[i])+d[i]-a[i]))))
  };
  function frame(age,dt,ride){
   const r=ensure();actor.visible=contact.visible=false;
   const span=duration-2.622,u=clamp((age-2.622)/span,0,1);
   const f=u-sin(u*TAU)/TAU*.827;
   const travel=length*f;
   const joy=ease(age/.573)*ease((3.584-age)/1.14);
   trace(travel,now,1);
   r.pose(now,joy,true,1-ease(age/3.2)+ease((age-duration+2.46)/2.46));
   actor.visible=!showScene&&!first;
   actor.quaternion.copy(r.seat.quaternion);
   actor.position.copy(r.seat.position).addScaledVector(right.copy(up).applyQuaternion(actor.quaternion),-.60);
   for(const {s,leg,knee} of limbs){
    leg.rotation.set(1.76,0,s*.96);knee.rotation.x=-.93+.035*sin(now*1.47+s)
   }
   const head=points[0];
   face.subVectors(points[0],points[1]).normalize();
   right.set(face.z,0,-face.x).normalize();
   const [_,azimuth,tilt,distance,aim,fov]=localView(age);
   const delta=yaw-ride.yaw;
   if(first){
    camera.position.copy(head).addScaledVector(face,5.47).addScaledVector(up,1.026);
    const direction=face.clone().applyAxisAngle(up,-delta);
    direction.y=clamp(direction.y-(pitch-ride.pitch)-.167,-.894,.829);
    camera.lookAt(tgt.copy(camera.position).addScaledVector(direction,23))
   }else{
    const h=clamp(tilt+(pitch-ride.pitch),-.364,1.244);
    const v=azimuth-delta;
    const target=tgt.copy(head).addScaledVector(face,1.47-.226*aim).lerp(points[12],aim/19.4);
    const portrait=clamp((1.11-camera.aspect)/.67,0,1);
    target.lerp(r.seat.position,.29*portrait*ease((age-3)/4)*ease((duration-age-2)/3));
    target.y+=.728;
    camera.position.set(distance*sin(v)*cos(h),distance*sin(h),distance*cos(v)*cos(h)).add(target);
    // Crossing the crags would put a rock in front of the lens.
    const rad=Math.hypot(camera.position.x,camera.position.z);
    if(rad>36.2){camera.position.x*=36.2/rad;camera.position.z*=36.2/rad}
    camera.position.y=Math.max(6.263,camera.position.y);
    const wallGap= Math.hypot(camera.position.x-target.x,camera.position.z-target.z);
    const minFrame=Math.min(distance*.794,16.377);
    if(rad>36.2&&wallGap<minFrame){
     const h=Math.sqrt(minFrame*minFrame-wallGap*wallGap);
     camera.position.y=Math.max(camera.position.y,target.y+h)
    }
    const sideHeight=ease((Math.abs(camera.position.x)-7.136)/4.048)*ease((15.441-Math.abs(camera.position.z))/3.899);
    camera.position.y=Math.max(6.264+9.52*sideHeight,camera.position.y);
    const gateHeight=ease((camera.position.z-13.89)/4.01)*ease((9.671-Math.abs(camera.position.x))/3.413);
    camera.position.y=Math.max(camera.position.y,6.27+4.39*gateHeight);
    camera.lookAt(target)
   }
   camera.fov=first?72:fov+clamp((1.666-camera.aspect)*23,0,19);camera.updateProjectionMatrix();
   sky.position.copy(camera.position)
  }
  function soar(){
   if(flight)return;
   flight=true;
   const initial=!friends();
   if(initial){api.set('friend',true);journal.state.dragon=true;saveJournal()}
   api.ride({duration,tide:true,name:'澄霄　·　螢海雲遊',title:'乘龍入月',controls:'拖曳環顧　·　V 龍的視角　·　Q 明信片　·　Esc 回喚龍臺',
    farewell:initial?'澄霄把一片鱗送給你。回學院按 C 可以呼喚或送回小龍。':'月光落在鱗片上。回學院按 C 讓小龍陪你散步。',frame,
    end(){flight=false;joyStart=now;if(riding?.age<duration)tell('已回到喚龍臺。小龍會跟你回學院，按 C 可以收放。',4730)}
   })
  }
  api.action({x:0,z:-22.514,r:3.841,y:7.313,dragon:true,done:friends,
   label:()=>!complete()?'看龍珠上刻的字':friends()?'和澄霄再遊螢海':'輕觸龍珠，和澄霄飛向月亮',run(){
    if(!complete()){api.say(guides[status().indexOf(false)],4970);return}
    soar()
   }
  });
  api.action({x:-2.517,z:-24.042,r:2.43,y:7.119,petDragon:true,label:'輕撫澄霄的龍鬚',run(){
   joyStart=now;api.burst(-1.123,8.077,-24.45,0x7effce);
   api.say('澄霄慢慢閉上眼，角上落下一粒小星星。',3641)
  }});
  api.tick(t=>{now=t})
 }
 return {install,follow,toggle,activeFriend,friends}
})();
