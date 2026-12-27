// node tools/export-sunbird.cjs <output directory> [path to gltf-validator]
// Bake the game's procedural sunbird as a single portable glTF 2.0 skin.
// The camera, sky, corona sprite and wingtip trails are scene effects.
'use strict';
const T=require('../vendor/three.min.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const V=(...args)=>new T.Vector3(...args),PI=Math.PI,TAU=PI*2,FPS=48;
const context=vm.createContext({
 T,V,PI,TAU,halo:new T.Texture(),clamp:T.MathUtils.clamp,
 tint:c=>c.isColor?c:new T.Color(c),
 packedChannel(values,signed){
  const scale=signed?32767:65535,Type=signed?Int16Array:Uint16Array;
  const packed=Type.from(values,c=>Math.round(T.MathUtils.clamp(c,signed?-1:0,1)*scale));
  return new T.BufferAttribute(packed,3,true)
 }
});
const source=path.resolve(__dirname,'../src/sunbird.js');
vm.runInContext(fs.readFileSync(source,'utf8'),context,{filename:source});
const {root,animate}=context.buildSunbird(new T.Group());
const mesh=root.getObjectByProperty('isSkinnedMesh',true);
const {bones,boneInverses}=mesh.skeleton;
const angleClock=root.getObjectByName('日晷時針'),solarDisk=root.getObjectByName('日輪刻度');
const {smoothstep,smootherstep}=T.MathUtils;
const doc={
 asset:{version:'2.0',generator:'Everstar Academy / tools/export-sunbird.cjs'},
 scene:0,scenes:[{nodes:[0,1]}],
 nodes:[{name:'金翎',skin:0,mesh:0},{name:'Solstice',children:[]}],
 skins:[],meshes:[],materials:[{name:'Gilded Enamel',doubleSided:true,
   pbrMetallicRoughness:{metallicFactor:.23,roughnessFactor:.47}}],
 buffers:[{byteLength:0}],bufferViews:[],accessors:[],animations:[]
};
const chunks=[];
function append(values,type,options={},target){
 const offset=doc.buffers[0].byteLength;
 const bytes=Buffer.from(values.buffer,values.byteOffset,values.byteLength);
 const pad=Buffer.alloc((4-bytes.length%4)%4);
 chunks.push(bytes,pad);
 doc.buffers[0].byteLength+=bytes.length+pad.length;
 const bufferView=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target})-1;
 const componentType=values instanceof Float32Array?5126:values instanceof Uint16Array?5123:5121;
 const count=values.length/({VEC3:3,VEC4:4,SCALAR:1,MAT4:16}[type]);
 return doc.accessors.push({bufferView,componentType,type,count,...options})-1
}
function surface(){
 const g=mesh.geometry;
 const {position,normal,color,skinIndex,skinWeight,brush,polish}=g.attributes;
 g.computeBoundingBox();
 const {min,max}=g.boundingBox;
 const rgb=[],normals=[],pt=V();
 for(let i=0;i<position.count;i++){
  pt.fromBufferAttribute(normal,i);
  if(pt.lengthSq()<1e-9)pt.set(0,1,0);
  normals.push(...pt.normalize().toArray());
  // Fold the painted feather-edge highlight into the linear vertex colour.
  const c=new T.Color().fromBufferAttribute(color,i);
  const u=Math.abs(brush.getX(i)),t=brush.getY(i);
  if(t>=0)c.lerp(new T.Color(.98,.632,.21).multiplyScalar(.32+.69*t),.76*smoothstep(u,.882,.995));
  c.multiplyScalar(1+.23*polish.getY(i));
  rgb.push(...c.toArray().map(v=>Math.min(v,1)))
 }
 const weights=skinWeight.array;
 const attributes={
  POSITION:append(position.array,'VEC3',{min:min.toArray(),max:max.toArray()},34962),
  NORMAL:append(Float32Array.from(normals),'VEC3',{},34962),
  COLOR_0:append(Float32Array.from(rgb),'VEC3',{},34962),
  JOINTS_0:append(Uint8Array.from(skinIndex.array,(value,i)=>weights[i]?value:0),'VEC4',{},34962),
  WEIGHTS_0:append(weights,'VEC4',{normalized:true},34962)
 };
 const indices=append(g.index.array,'SCALAR',{},34963);
 doc.meshes.push({name:mesh.name,primitives:[{attributes,indices,material:0}]});
 const joints=bones.map((bone,i)=>{
  const parent=bone.parent.isBone?2+bones.indexOf(bone.parent):1;
  assert(parent>0&&parent<i+2);
  // Display a natural perched pose in viewers that do not run clips.
  const node=doc.nodes.push({name:bone.name,translation:bone.position.toArray(),
   rotation:bone.quaternion.toArray(),scale:bone.scale.toArray()})-1;
  (doc.nodes[parent].children??=[]).push(node);
  return node
 });
 doc.skins.push({name:'Jinling',joints,skeleton:1,
   inverseBindMatrices:append(Float32Array.from(boneInverses.flatMap(m=>m.toArray())),'MAT4')})
}
// Sample complete wingbeat cycles and blend the continuation back into
// the first half-second so asynchronous blinks and breaths wrap cleanly.
function clip(name,cycles,pose){
 const frames=Math.round(cycles*TAU/4.451*FPS),overlap=FPS/2;
 const tracks=bones.flatMap((bone,i)=>[
  ['translation',bone.position],['rotation',bone.quaternion],['scale',bone.scale]
 ].map(([path,value])=>({node:i+2,path,value,keys:[]})));
 for(let i=0;i<=frames+overlap;i++){
  const phase=i/frames;
  pose(phase*cycles*TAU/4.451,phase);
  // Complete a full revolution of the clock in each in-place clip.
  const tick=phase*20;
  angleClock.rotation.z=-(Math.floor(tick)+smoothstep(tick%1,0,.41))*TAU/20;
  solarDisk.rotation.z=.27*Math.sin(phase*TAU);
  for(const track of tracks)track.keys.push(track.value.clone())
 }
 const samplers=[],channels=[];
 const times=Float32Array.from({length:frames+1},(_,i)=>i/FPS);
 const input=append(times,'SCALAR',{min:[0],max:[times[frames]]});
 for(const {node,path,keys} of tracks){
  if(keys.every(v=>v.equals(keys[0]))&&keys[0].toArray().every((v,i)=>v===doc.nodes[node][path][i]))continue;
  const rotation=path==='rotation';
  for(let i=0;i<overlap;i++){
   const a=keys[frames+i].clone(),b=keys[i],blend=smootherstep(i/overlap,0,1);
   keys[i]=rotation?a.slerp(b,blend).normalize():a.lerp(b,blend)
  }
  keys.length=frames+1;
  if(rotation)for(let i=1;i<keys.length;i++){
   const dot=keys[i-1].dot(keys[i]);
   assert(Math.abs(dot)>.982,'Abrupt rotation at '+doc.nodes[node].name);
   if(dot<0)keys[i].set(...keys[i].toArray().map(v=>-v))
  }
  const values=Float32Array.from(keys.flatMap(v=>v.toArray()));
  assert(values.every(Number.isFinite));
  const output=append(values,rotation?'VEC4':'VEC3');
  const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1;
  channels.push({sampler,target:{node,path}})
 }
 doc.animations.push({name,samplers,channels})
}
function build(){
 surface();
 clip('Perch',5,t=>animate(t,0));
 clip('Greeting',4,(t,f)=>{
  const glance=.67*Math.sin(TAU*(f+.04));
  animate(t,0,glance,smoothstep(f,.13,.32)*(1-smoothstep(f,.72,.9)))
 });
 clip('Flight',6,t=>animate(t,1));
 clip('Launch and Return',8,(t,f)=>animate(t,smoothstep(f,.093,.26)*(1-smoothstep(f,.718,.92))));
 const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32);
 const head=Buffer.alloc(20),bin=Buffer.alloc(8),len=json.length+pad.length;
 head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+len+doc.buffers[0].byteLength,8);
 head.writeUInt32LE(len,12);head.write('JSON',16);
 bin.writeUInt32LE(doc.buffers[0].byteLength);bin.write('BIN\0',4);
 return Buffer.concat([head,json,pad,bin,...chunks])
}
async function main(){
 const [folder,validator]=process.argv.slice(2);
 assert(folder,'Specify output directory');
 const bytes=build();
 if(validator){
  const {issues}=await require(path.resolve(validator)).validateBytes(bytes,{format:'glb'});
  console.log(issues.numErrors,issues.numWarnings,issues.messages.slice(0,4));
  assert.equal(issues.numErrors+issues.numWarnings,0)
 }
 fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'Sunbird.glb'),bytes);
 console.log(mesh.name,bones.length,'bones',doc.animations.map(a=>a.name),bytes.length,'bytes')
}
main().catch(error=>{console.error(error);process.exitCode=1});
