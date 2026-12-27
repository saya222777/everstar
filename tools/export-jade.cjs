// node tools/export-jade.cjs <output-directory> [path-to-gltf-validator]
// Keep the procedural mesh, wrist rig, eye texture and animated mane, all
// sampled offline from the production builders in a small canvas document.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

async function bakeDragon(){
 const doc={
  asset:{version:'2.0',generator:'Evenstar Academy / tools/export-jade.cjs'},
  scenes:[{name:'澄霄',nodes:[0]}],scene:0,
  nodes:[{name:'Jade Dragon',children:[]}],meshes:[],skins:[],accessors:[],
  materials:[],textures:[],images:[],samplers:[],bufferViews:[],animations:[]
 };
 const chunks=[];
 let size=0;
 function store(data,target){
  const index=doc.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target})-1;
  const extra=(4-data.byteLength%4)%4;
  chunks.push(data,new Uint8Array(extra));size+=data.byteLength+extra;
  return index
 }
 function range(data,n){
  const min=Array(n).fill(Infinity),max=Array(n).fill(-Infinity);
  for(let i=0;i<data.length;i++){
   const j=i%n;
   min[j]=Math.min(min[j],data[i]);max[j]=Math.max(max[j],data[i])
  }
  return {min,max}
 }
 function attr(data,type,target,normalized=false,bounds=false){
  const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type];
  const componentType=data instanceof Float32Array?5126:data instanceof Uint32Array?5125:data instanceof Uint16Array?5123:5121;
  if(!data.every(Number.isFinite))throw Error('Invalid '+type+' array');
  return doc.accessors.push({bufferView:store(data,target),type,componentType,count:data.length/width,
   normalized,...(bounds?range(data,width):{})})-1
 }
 const materials=new Map();
 function material(m){
  if(materials.has(m))return materials.get(m);
  const pbr={metallicFactor:0,roughnessFactor:m.shininess>30?.358:.628};
  if(m.map){
   const image=m.map.image.toDataURL('image/png').split(',')[1];
   const bytes=Uint8Array.from(atob(image),ch=>ch.charCodeAt(0));
   const source=doc.images.push({name:'碧波',bufferView:store(bytes),mimeType:'image/png'})-1;
   const sampler=doc.samplers.push({wrapS:33071,wrapT:33071})-1;
   pbr.baseColorTexture={index:doc.textures.push({source,sampler})-1}
  }
  const idx=doc.materials.push({name:m.map?'星海龍瞳':'霞光 '+materials.size,
   pbrMetallicRoughness:pbr,doubleSided:true})-1;
  materials.set(m,idx);return idx
 }
 const container=new T.Group();
 const head=buildJadeHead(container),body=buildJadeBody(container);
 const dragon=body.root.getObjectByProperty('isSkinnedMesh',true);
 // Every animated facial group gets its own joint in the same armature
 // as the spine. The neck points forward along -Z here.
 head.root.rotation.y=PI;
 container.updateMatrixWorld(true);
 const joints=dragon.skeleton.bones.slice();
 head.root.traverse(o=>{if(o.isGroup)joints.push(o)});
 const matrices=new Float32Array(joints.length*16);
 for(const [i,o] of joints.entries()){
  const parent=joints.indexOf(o.parent)+1;
  doc.nodes.push({name:o.name+' '+String(i+1).padStart(2,'0')});
  (doc.nodes[parent].children??=[]).push(i+1);
  o.matrixWorld.clone().invert().toArray(matrices,i*16)
 }
 doc.skins.push({name:'澄霄骨架',skeleton:0,joints:joints.map((_,i)=>i+1),inverseBindMatrices:attr(matrices,'MAT4')});
 const groups=new Map();
 const position=V(),normal=V(),source=V();
 function emit(obj){
  if(!obj.isMesh)return;
  const g=obj.geometry,{position:p,color,normal:n,uv,skinWeight,skinIndex}=g.attributes;
  const count=p.count,joint=joints.indexOf(obj.parent),nm=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
  if(!skinWeight&&joint===-1)throw Error('Missing parent on '+obj.name);
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3);
  const rgba=new Uint8Array(count*4),weights=new Uint8Array(count*4),ids=new Uint8Array(count*4);
  const tex=obj.material.map?new Float32Array(count*2):null;
  for(let i=0;i<count;i++){
   position.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld).toArray(pos,3*i);
   normal.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
   if(normal.lengthSq()<.1)normal.set(0,1,0);
   normal.toArray(norm,3*i);
   source.fromBufferAttribute(color,i).multiplyScalar(255);
   rgba.set([Math.round(source.x),Math.round(source.y),Math.round(source.z),255],i*4);
   if(tex)tex.set([clamp(uv.getX(i),0,1),1-clamp(uv.getY(i),0,1)],i*2);
   if(!skinWeight){ids[4*i]=joint;weights[4*i]=255;continue}
   let prior=0,weight=0;
   for(let k=0;k<4;k++){
    const ix=4*i+k;
    weight+=skinWeight.array[ix];
    const w=Math.round(255*weight)-prior;prior+=w;
    if(!w)continue;
    // Clamp at both ends of the spline can repeat a joint.
    const id=skinIndex.array[ix];
    let slot=ix;
    for(let j=k-1;j>=0;j--)if(weights[4*i+j]&&ids[4*i+j]===id)slot=4*i+j;
    ids[slot]=id;weights[slot]+=w
   }
  }
  const A={POSITION:attr(pos,'VEC3',34962,false,true),NORMAL:attr(norm,'VEC3',34962),
   COLOR_0:attr(rgba,'VEC4',34962,true),JOINTS_0:attr(ids,'VEC4',34962),WEIGHTS_0:attr(weights,'VEC4',34962,true)};
  if(tex)A.TEXCOORD_0=attr(tex,'VEC2',34962);
  const prim={attributes:A,material:material(obj.material),indices:attr(g.index.array,'SCALAR',34963)};
  const morph=g.morphAttributes.position;
  if(morph){
   prim.targets=morph.map(shape=>{
    const delta=new Float32Array(count*3);
    for(let j=0;j<count;j++){
     source.fromBufferAttribute(shape,j).applyMatrix4(obj.matrixWorld);
     source.sub(position.fromArray(pos,j*3)).toArray(delta,3*j)
    }
    return {POSITION:attr(delta,'VEC3',34962,false,true)}
   })
  }
  const key=morph?obj:null;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(prim)
 }
 container.traverse(emit);
 const morphs=[];
 for(const [o,primitives] of groups){
  const name=o?o.name:'澄霄・流光鱗';
  const mesh=doc.meshes.push({name,primitives,...(o?{extras:{targetNames:['Sine','Cosine']}}:{})})-1;
  const node=doc.nodes.push({name,mesh,skin:0})-1;
  if(o)morphs.push({node,o});
  doc.scenes[0].nodes.push(node)
 }
 // Use the exact game rig. Sample in place so the exported actor does not
 // need the complete environment-sized camera route to swim.
 const points=Array.from({length:45},()=>V());
 const dir=V(),look=new T.Matrix4(),fps=30;
 function pose(t,pet){
  const joy=pet?T.MathUtils.smoothstep(t,1.611,2.24)*(1-T.MathUtils.smoothstep(t,4.674,5.84)):0;
  const pace=pet?.86:1.284;
  points[0].set(.291*Math.sin(t*pace),.266*Math.cos(t*pace)-.671*joy,0);
  for(let i=1;i<45;i++){
   const yaw=.416*Math.sin(.284*i-t*pace)-.137;
   const pitch=.563*Math.sin(.226*i+.187*Math.cos(t*pace))+.249*Math.sin(.322*i-pace*t)-.162*joy*Math.cos(.54*i);
   dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   points[i].copy(points[i-1]).add(dir)
  }
  body.animate(t,points,joy);
  head.root.position.copy(points[0]);
  look.lookAt(points[0],points[1],up);
  head.root.quaternion.setFromRotationMatrix(look);
  head.root.rotateX(.112+.141*joy);
  head.root.rotateZ(.048*Math.sin(t*pace)+.084*joy);
  head.animate(t,joy)
 }
 function clip(name,duration,pet,initial){
  const end=fps*duration,fade=fps;
  const keys=Float32Array.from({length:end+1},(_,i)=>i/fps);
  const input=attr(keys,'SCALAR',undefined,false,true);
  const tracks=[];
  for(const [i,o] of joints.entries()){
   tracks.push(
    {node:i+1,path:'translation',keys:[],read:()=>o.position.clone()},
    {node:i+1,path:'rotation',keys:[],read:()=>o.quaternion.clone().normalize()},
    {node:i+1,path:'scale',keys:[],read:()=>o.visible?o.scale.clone():V(.0001,.0001,.0001)}
   )
  }
  for(const {node,o} of morphs)tracks.push({
   node,path:'weights',keys:[],read:()=>new T.Vector2(...o.morphTargetInfluences)
  });
  for(let i=0;i<=end+fade;i++){
   pose(i/fps,pet);
   for(const t of tracks)t.keys.push(t.read())
  }
  const samplers=[],channels=[];
  for(const {node,path,keys} of tracks){
   const rot=path==='rotation';
   for(let f=0;f<fade;f++){
    const a=keys[f+end].clone(),b=keys[f],k=T.MathUtils.smootherstep(f/fade,0,1);
    keys[f]=rot?a.slerp(b,k).normalize():a.lerp(b,k)
   }
   keys.length=end+1;
   if(rot)for(let f=1;f<=end;f++){
    const cur=keys[f],prev=keys[f-1];
    if(prev.dot(cur)<0)cur.set(-cur.x,-cur.y,-cur.z,-cur.w)
   }
   const base=doc.nodes[node];
   if(initial)base[path]=keys[0].toArray();
   if(!keys.some(v=>v.toArray().some((a,i)=>Math.abs(a-base[path][i])>.000001)))continue;
   const out=Float32Array.from(keys.flatMap(v=>v.toArray()));
   const output=attr(out,rot?'VEC4':path==='weights'?'SCALAR':'VEC3');
   const sampler=samplers.push({input,output,interpolation:'LINEAR'})-1;
   channels.push({sampler,target:{node,path}})
  }
  doc.animations.push({name,channels,samplers})
 }
 clip('Cloud Swim',10,false,true);clip('Falling Star',8,true,false);
 doc.buffers=[{byteLength:size}];
 const bytes=new TextEncoder().encode(JSON.stringify(doc));
 const json=new Uint8Array(Math.ceil(bytes.length/4)*4);
 json.fill(32);json.set(bytes);
 const header=new Uint32Array([0x46546c67,2,28+json.length+size,json.length,0x4e4f534a]);
 const bin=new Uint32Array([size,0x004e4942]);
 const blob=new Blob([header,json,bin,...chunks]);
 const src=await new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)
 });
 return {src,stats:{joints:joints.length,morphs:morphs.length,clips:doc.animations.map(a=>a.name)}}
}

(async()=>{
 const [, ,out,validatorPath]=process.argv;
 assert(out,'Specify output directory');
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({offline:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.setContent('<canvas id="view"></canvas>');
  for(const file of ['vendor/three.min.js','src/core.js','src/jadedragon.js','src/jadebody.js'])
   await p.addScriptTag({path:path.join(__dirname,'..',file)});
  assert.deepEqual(errors,[]);
  const {src,stats}=await p.evaluate(bakeDragon);
  const bytes=Buffer.from(src,'base64');
  if(validatorPath){
   const {issues}=await require(path.resolve(validatorPath)).validateBytes(bytes,{format:'glb'});
   console.log(issues.numErrors,'errors',issues.numWarnings,'warnings',issues.messages.slice(0,5));
   assert.equal(issues.numErrors+issues.numWarnings,0)
  }
  fs.mkdirSync(out,{recursive:true});
  const filename=path.resolve(out,'JadeDragon.glb');
  fs.writeFileSync(filename,bytes);console.log(filename,stats,bytes.length,'bytes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
