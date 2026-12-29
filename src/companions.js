'use strict';
// GLBs are fetched once per visitor on first use. Districts retain their
// original actors until every mesh, material and animation is ready.
const companionVersions={
 Ember:'f866e494a7',
 BellDeer:'a8afc5d71d',
 BlueFox:'fdd45f8fb7',DawnMother:'330f0de473',CloudCandy:'6e4aa8f37b',IcingBear:'22f054257d',
 Peach:'1e45360192',Chestnut:'0559c1a8d6',Caramel:'5d59257bac',
 WarmHart:'de990d7e68',DewMoth:'f04d1dc17c',NightDragon:'fca2e30a2e',
 Chengxiao:'dde1e2e9cf',Button:'55b72fe68b',Yuzu:'e2d9c215bd',CloudKoi:'e1961f5bb9'
};
const mountCompanion=(()=>{
 const library=new Map(),base=new URL('./',document.baseURI);
 function material(source){
  // Diffuse pigment plus a little self-light keeps painted faces clear
  // against blue night fog. Preserve the silk's two-sided alpha.
  const {name,map,side,transparent,opacity,alphaTest,depthWrite}=source;
  const color=source.color.clone();
  if(map){map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());map.userData.companion=true}
  const mat=new T.MeshLambertMaterial({name,map,side,transparent,opacity,alphaTest,depthWrite,
   color,emissive:source.emissive,emissiveMap:source.emissiveMap,vertexColors:source.vertexColors});
  mat.customProgramCacheKey=()=>transparent?'companion-silk':'companion-paint';
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight = .78 * outgoingLight + diffuseColor.rgb * '+(transparent?'.49':'.36')+';\n#include <opaque_fragment>')
  };
  return mat
 }
 async function load(key){
  const {GLTFLoader}=await import(new URL('vendor/gltf/GLTFLoader.js',base).href);
  const url=new URL('src/companions/'+key+'.glb?v='+companionVersions[key],base);
  const {scene:asset,animations,parser}=await new GLTFLoader().loadAsync(url.href);
  const clip=animations[0],materials=new Map();
  if(!clip?.duration)throw new Error('Missing motion clip');
  asset.traverse(o=>{
   if(o.isBone){
    const idx=parser.associations.get(o)?.nodes;
    o.userData.joint=parser.json.nodes[idx]?.name||o.userData.name||o.name
   }
   if(!o.isMesh)return;
   const original=o.material;
   const def=parser.json.materials[parser.associations.get(original)?.materials];
   if(def?.pbrMetallicRoughness?.baseColorTexture&&!original.map)throw new Error('Missing colour texture');
   if(!materials.has(original))materials.set(original,material(original));
   o.material=materials.get(original);
   // Avoid computing skinned bounds on the first frame. Include the full
   // stroke of each wing and fin. The long dragon follows a world spline.
   if(key==='Chengxiao')o.frustumCulled=false;
   else if(o.isSkinnedMesh){
    o.geometry.computeBoundingSphere();
    o.boundingSphere=o.geometry.boundingSphere.clone();
    o.boundingSphere.radius+=key==='CloudKoi'?.72:.51
   }
  });
  return {asset,clip}
 }
 function instance({asset,clip}){
  // Share buffers and maps, never bones or playback state. Multiple
  // primitives can share the same skeleton, including the koi's 10 fins.
  const model=asset.clone(),nodes=new Map(),skeletons=new Map(),rig=Object.create(null);
  function pair(a,b){
   nodes.set(a,b);
   if(b.isBone){rig[b.name]=b;rig[b.userData.joint]=b}
   for(let i=0;i<a.children.length;i++)pair(a.children[i],b.children[i])
  }
  pair(asset,model);
  for(const [src,dst] of nodes)if(src.isSkinnedMesh){
   const sk=src.skeleton;
   if(!skeletons.has(sk))skeletons.set(sk,new T.Skeleton(sk.bones.map(b=>nodes.get(b)),sk.boneInverses));
   dst.bind(skeletons.get(sk),src.bindMatrix)
  }
  // Absolute time lets a player pause, re-enter a room or scrub a ride.
  // Apply tracks even for equal timestamps, before the local action layer.
  const channels=clip.tracks.map(track=>{
   const {nodeName,propertyName}=T.PropertyBinding.parseTrackName(track.name);
   const target=rig[nodeName]||model.getObjectByName(nodeName);
   if(!target?.[propertyName])throw new Error('Missing joint '+track.name);
   return [target[propertyName],track.createInterpolant()]
  });
  function sample(t){
   const local=T.MathUtils.euclideanModulo(t,clip.duration);
   for(const [prop,curve] of channels)prop.fromArray(curve.evaluate(local))
  }
  return {model,rig,sample}
 }
 return function mountCompanion(key,parent,legacy,prepare){
  const root=new T.Group();
  root.name='Companion:'+key;root.userData.ready=false;parent.add(root);
  const fallback=Array.isArray(legacy)?legacy:legacy?[legacy]:[];
  let current=null,time=0;
  function pose(seconds){time=seconds;if(current)current.sample(time)}
  if(location.protocol!=='file:'&&Object.hasOwn(companionVersions,key)){
   if(!library.has(key))library.set(key,load(key));
   library.get(key).then(data=>{
    const result=instance(data);
    if(prepare)prepare(result.model);
    result.sample(time);root.add(result.model);
    for(const o of fallback)o.visible=false;
    current=result;root.userData.ready=true;renderer.shadowMap.needsUpdate=true
   }).catch(err=>{
    library.delete(key);
    console.warn('Keeping the original '+key+' model.',err)
   })
  }
  return {root,pose,get ready(){return !!current},get rig(){return current?.rig},get model(){return current?.model}}
 }
})();
