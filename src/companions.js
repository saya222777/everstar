'use strict';
// One local sprite texture for slow arrivals. No extra asset request.
let companionGlow;
function companionStar(parent,x,y,z,size){
 companionGlow??=paint(96,96,ctx=>{
  const bloom=ctx.createRadialGradient(48,48,0,48,48,48);
  bloom.addColorStop(0,'#fff3c8');bloom.addColorStop(.34,'#ffcd72a0');bloom.addColorStop(1,'#ffc35900');
  ctx.fillStyle=bloom;ctx.fillRect(0,0,96,96);
  ctx.fillStyle='#fffbe6';
  for(const [u,v,r] of [[48,48,32],[22,23,7],[74,67,9]]){
   ctx.beginPath();ctx.moveTo(u,v-r);
   for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])ctx.quadraticCurveTo(u,v,u+a*r*.67,v+b*r);
   ctx.fill()
  }
 });
 const star=new T.Sprite(new T.SpriteMaterial({map:companionGlow,depthWrite:false}));
 star.name='Companion star';star.scale.setScalar(size);star.position.set(x,y,z);parent.add(star);
 return star
}
const companionVersions={
 Ember:'64fac6b2b7',
 BellDeer:'6e3592969a',
 BlueFox:'a53edcc7fd',DawnMother:'e9088768c1',CloudCandy:'af7ec63912',IcingBear:'6ba0aac5f0',
 Peach:'7fae851221',Chestnut:'a9b8378b7a',Caramel:'65a15ee59c',
 WarmHart:'334fb4e3b2',DewMoth:'216d53a45f',NightDragon:'88e13944fe',
 Chengxiao:'cc82b2a192',Button:'5c38c33b0a',Yuzu:'423ab27201',CloudKoi:'bfcfd1438f'
};
// The booth and the nursery are visible long before their proximity triggers.
// Reserve their places without fetching distant GLBs at the bridge spawn.
function usesCompanion(key){
 return location.protocol!=='file:'&&Object.hasOwn(companionVersions,key)
}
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
  if(usesCompanion(key)){
   // Only a failed download should expose the offline figure. A cached
   // rig normally arrives before a frame, so don't flash a loading sprite.
   for(const o of fallback)o.visible=false;
   const permanent=fallback[0]?.isSprite?fallback[0]:null;
   let marker;
   const delay=setTimeout(()=>{
    if(permanent){permanent.visible=true;return}
    // The long dragon already has a trail that follows the flight path.
    if(key==='Chengxiao')return;
    const point=key==='Ember'?[0,0,0,.69]:key==='CloudKoi'?[.48,0,0,.28]:
     key==='Yuzu'?[0,.76,.92,.45]:[0,.54,0,.44];
    marker=companionStar(root,...point)
   },450);
   function finish(){
    clearTimeout(delay);
    if(permanent)permanent.visible=false;
    if(marker){marker.removeFromParent();marker.material.dispose()}
   }
   if(!library.has(key))library.set(key,load(key));
   const request=library.get(key);
   request.then(data=>{
    const result=instance(data);
    if(prepare)prepare(result.model);
    result.sample(time);finish();root.add(result.model);
    current=result;root.userData.ready=true;renderer.shadowMap.needsUpdate=true
   }).catch(err=>{
    finish();
    for(const o of fallback)o.visible=true;
    renderer.shadowMap.needsUpdate=true;
    if(library.get(key)===request)library.delete(key);
    console.warn(fallback[0]?.isSprite?'Keeping the star for '+key:'Keeping the original '+key+' model.',err)
   })
  }
  return {root,pose,get ready(){return !!current},get rig(){return current?.rig},get model(){return current?.model}}
 }
})();
