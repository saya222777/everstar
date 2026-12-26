'use strict';
// The Blender asset stays packed until the first visit to Mistwood.
// Positions are in units of 1/4096 m. Normals use signed normalized bytes.
// The coat, face, gold, crystal and glints share a draw and one skeleton.
function makeMoonHart(){
 const {bones,vertices,triangles,tips,feet}=hartData;
 const bytes=atob(vertices),count=bytes.length/16,raw=atob(triangles);
 const pos=new Float32Array(3*count),norm=new Int8Array(3*count);
 const coat=new Uint8Array(3*count),part=new Uint8Array(count);
 const ids=new Uint8Array(4*count),weights=new Uint8Array(4*count);
 const indices=new Uint16Array(raw.length/2);
 const linear=new Uint8Array(256);
 for(let i=0;i<256;i++){
  const c=i/255;
  linear[i]=Math.round(255*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))
 }
 for(let i=0;i<count;i++){
  const p=i*16;
  for(let j=0;j<3;j++){
   const k=p+2*j,q=bytes.charCodeAt(k)+(bytes.charCodeAt(k+1)<<8);
   pos[i*3+j]=(q>=32768?q-65536:q)/4096;
   norm[i*3+j]=bytes.charCodeAt(p+6+j);
   coat[i*3+j]=linear[bytes.charCodeAt(p+9+j)]
  }
  part[i]=bytes.charCodeAt(p+12);
  ids[4*i]=bytes.charCodeAt(p+13);ids[4*i+1]=bytes.charCodeAt(p+14);
  weights[4*i]=bytes.charCodeAt(p+15);weights[4*i+1]=255-weights[4*i]
 }
 for(let i=0;i<indices.length;i++)indices[i]=raw.charCodeAt(2*i)+(raw.charCodeAt(2*i+1)<<8);
 const geo=new T.BufferGeometry();
 for(const [name,array,size,normalized] of [
  ['position',pos,3,false],['normal',norm,3,true],['color',coat,3,true],
  ['surface',part,1,false],['skinIndex',ids,4,false],['skinWeight',weights,4,true]
 ])geo.setAttribute(name,new T.BufferAttribute(array,size,normalized));
 geo.setIndex(new T.BufferAttribute(indices,1));
 const silk=mat();
 silk.onBeforeCompile=s=>{
  s.vertexShader='attribute float surface; varying float finish;\n'+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinish=surface;');
  s.fragmentShader='varying float finish;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float facing=max(0.,dot(normal,normalize(vViewPosition)));
   float edge=pow(1.-min(1.,facing),3.);
   vec3 albedo=diffuseColor.rgb;
   if(finish<.5){
    vec3 skyNormal=inverseTransformDirection(normal,viewMatrix);
    float warm=smoothstep(-.56,.78,skyNormal.y-.31*skyNormal.x);
    vec3 bounce=mix(vec3(.298,.312,.325),vec3(.414,.355,.263),warm);
    outgoingLight=outgoingLight*.648+albedo*bounce;
    outgoingLight+=edge*mix(vec3(.13,.246,.23),vec3(.48,.33,.145),warm);
   }else if(finish<1.5){
    float band=pow(max(0.,dot(normal,normalize(vec3(-.39,.71,.54)))),5.);
    outgoingLight=albedo*(.94+edge*.61)+.46*outgoingLight+vec3(.47,.364,.17)*band;
   }else if(finish<2.5){
    outgoingLight=outgoingLight*.58+albedo*.55;
   }else if(finish<3.5){
    outgoingLight=vec3(.088,.829,.579)+vec3(.61,.38,.37)*edge;
   }else outgoingLight=albedo*1.44;
   #include <opaque_fragment>`)
 };
 const stag=new T.Group(),skin=new T.SkinnedMesh(geo,silk);
 stag.name='白鹿';skin.name='霧庭守月';
 const rig={},joints=[];
 for(const [name,parent,x,y,z] of bones){
  const bone=new T.Bone();
  bone.name=name==='Eye.L'?'林間之瞳':name==='Ear.L'?'耳尖':name;
  rig[name]=bone;joints.push(bone);
  bone.position.set(x,y,z);
  if(parent>=0){
   const [, ,a,h,d]=bones[parent];
   bone.position.sub(V(a,h,d));joints[parent].add(bone)
  }else stag.add(bone)
 }
 stag.add(skin);stag.updateMatrixWorld(true);
 skin.bind(new T.Skeleton(joints));
 // Conservative bounds include the full sweep of the crown at feeding time.
 skin.boundingSphere=new T.Sphere(V(0,3.12,.9),5.91);
 batch('鹿影',()=>{
  shadow(0,.001,0,3.17,5.22);
  for(const [x,z] of feet){shadow(x,.007,z+.07,.87,.92);shadow(x,.009,z+.073,.43,.62)}
 },stag,false);
 const lights=[];
 for(const [x,y,z] of tips){
  const sprite=glow(0,0,0,.72,0xffcf69,.57);
  rig.Head.add(sprite);sprite.position.set(x,y-4.014,z-1.546);
  lights.push(sprite)
 }
 scene.add(stag);stag.rotation.y=1.17;stag.position.set(-.95,0,-4.8);
 const rotation=new T.Quaternion(),desired=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ');
 let turn=-1.04;
 function pose(t,p,feeding,dt,petting){
  const bow=.5-.5*Math.cos(TAU*clamp(feeding,0,1)),breath=Math.sin(t*1.64);
  const gaze=clamp(Math.atan2(p.x-.51,p.z+4.21),-.37,1.53);
  const target=T.MathUtils.lerp(clamp(gaze-1.306,-1.233,.48),-.51,bow);
  turn+=(target-turn)*(1-Math.exp(-4.2*dt));
  const nod=.015*breath;
  rig.Chest.scale.set(1+.018*breath,1+.012*breath,1);
  rig.Withers.rotation.set(nod+.56*bow,turn*.081,0,'YXZ');
  rig.Neck.rotation.set(nod*.84+.61*bow,turn*.246,0,'YXZ');
  rotation.multiplyQuaternions(rig.Withers.quaternion,rig.Neck.quaternion);
  const tilt=.253+.155*(1-T.MathUtils.smoothstep(Math.hypot(p.x-.51,p.z+4.21),1.88,8.61));
  desired.setFromEuler(angles.set(T.MathUtils.lerp(tilt,.976,bow)+.035*Math.cos(t*.91),turn,-.046*Math.sin(t*.67)));
  rig.Head.quaternion.copy(rotation).invert().multiply(desired);
  const blink=Math.min(1,Math.abs((t+.86)%4.5-2.25)*7.4)*(petting?1-T.MathUtils.smoothstep(bow,.727,.969):1);
  for(let i=0;i<2;i++){
   const side=i?'R':'L',twitch=Math.pow(Math.max(0,Math.sin(t*1.071+i*1.76)),24);
   rig['Ear.'+side].rotation.set(.058*Math.sin(4*t+i)+.324*twitch,(i?1:-1)*(.085+.27*twitch),.034*Math.sin(t*2.32+i));
   rig['Eye.'+side].scale.y=.073+.927*blink
  }
  rig.Tail.rotation.set(.041*Math.sin(t*1.54),.103*Math.sin(t*1.748),.19*Math.pow(Math.max(0,Math.cos(t*1.43)),10));
  for(let i=0;i<4;i++){
   const drop=rig['Drop.'+i];
   drop.quaternion.copy(desired).invert();
   drop.rotateX(.043*Math.sin(t*2.77+i*.9)+.083*bow*Math.cos(t*6.24));
   drop.rotateZ(.067*Math.cos(t*2.13+i*.81))
  }
  rig.Pendant.rotation.set(-.74*bow-.017*breath,0,.036*Math.sin(t*2.01));
  for(let i=0;i<lights.length;i++)lights[i].material.opacity=.455+.21*bow+.145*Math.sin(i*1.647+t*2.123)
 }
 // The tip of the lower lip follows the same bones used by the GPU.
 function muzzle(point){
  const [,,x,y,z]=bones[joints.indexOf(rig.Head)];
  return rig.Head.localToWorld(point.set(-x,3.73-y,2.501-z))
 }
 return {pose,muzzle}
}
