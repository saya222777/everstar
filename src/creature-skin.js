'use strict';
// The visitors share an atlas reader. Each is unpacked only on the first
// visit to its own district. Four influences are evaluated on the GPU.
function creatureSkin(data,name,kind){
 function bytes(s){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
  const b=atob(s),out=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);
  return out
 }
 const geo=new T.BufferGeometry(),n=data.count,buf=bytes(data.vertices).buffer;
 const raw=new Int16Array(buf,0,n*3);
 const pos=Float32Array.from(raw,v=>v/32767);
 for(const [attr,a,size,normalize] of [
  ['position',pos,3,false],['uv',new Uint16Array(buf,n*6,n*2),2,true],
  ['normal',new Int8Array(buf,n*10,n*3),3,true],['skinIndex',new Uint8Array(buf,n*13,n*4),4,false],
  ['skinWeight',new Uint8Array(buf,n*17,n*4),4,true]
 ])geo.setAttribute(attr,new T.BufferAttribute(a,size,normalize));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.triangles).buffer),1));

 // A one-metre base mesh, Y up, glTF UVs. Release the large decoded image
 // after making a 1K map on touch devices. leaveZone retires those GPU maps.
 const compact=typeof touchTravel!=='undefined'&&touchTravel.enabled;
 const tex=compact?new T.CanvasTexture(document.createElement('canvas')):new T.Texture();
 tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;
 tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const plush=kind==='plush';
 const warm=plush||kind==='hart'||kind==='fox'||kind==='solar';
 const material=new T.MeshLambertMaterial({color:kind==='fox'?0xd57848:warm?0xfff2dd:0x597dd0,side:T.DoubleSide});
 const image=new Image();
 // Avoid a flash of unpainted fur while the embedded JPEG is decoding.
 material.visible=false;
 image.onerror=()=>{material.visible=true};
 image.onload=()=>{
  if(compact){
   const c=tex.image;c.width=Math.min(1024,image.naturalWidth);c.height=Math.min(1024,image.naturalHeight);
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,c.width,c.height)
  }else tex.image=image;
  tex.needsUpdate=true;
  material.color.set(0xffffff);material.map=tex;material.needsUpdate=true;material.visible=true
 };
 image.src='data:image/jpeg;base64,'+data.texture;
 material.customProgramCacheKey=()=>kind;
 material.onBeforeCompile=shader=>{
  if(plush){
   // Keep the painted faces legible in moonlight, with a soft fabric rim.
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    vec3 dye=diffuseColor.rgb;
    outgoingLight=.65*outgoingLight + .42*dye;
    outgoingLight+=grazing*grazing*(.09*dye+vec3(.032,.023,.025));
    #include <opaque_fragment>`);
   return
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   vec3 albedo=diffuseColor.rgb;
   float gold=smoothstep(.105,.36,albedo.r-albedo.b);
   float band=pow(max(0.,dot(normal,normalize(vec3(-.37,.81,.47)))),8.);
   vec3 sheen=${kind==='fox'?'vec3(.14,.073,.028)':'mix(vec3(.035,.098,.136),vec3(.33,.20,.06),gold)'};
   outgoingLight=outgoingLight*.72 + albedo*${warm?'vec3(.33,.321,.31)':'vec3(.30,.35,.42)'};
   outgoingLight+=sheen*(edge+.36*gold*band)+gold*albedo*.11;
   #include <opaque_fragment>`)
 };
 return bindCreatureSkin(data,name,geo,material,warm)
}

// Mirrored wings can use the same buffers and material, with independent poses.
function bindCreatureSkin(data,name,geo,material,warm){
 const root=new T.Group(),mesh=new T.SkinnedMesh(geo,material),joints=[],rig=Object.create(null);
 mesh.name=name;
 for(const [key,parent,x,y,z] of data.bones){
  const bone=rig[key]=new T.Bone();
  bone.name=key;bone.position.set(x,y,z);
  if(parent<0)root.add(bone);
  else{
   const [,,px,py,pz]=data.bones[parent];
   bone.position.sub(V(px,py,pz));joints[parent].add(bone)
  }
  joints.push(bone)
 }
 root.add(mesh);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton(joints));
 // Include all strokes and bows without rescanning the skin each frame.
 mesh.boundingSphere=new T.Sphere(V(0,warm?.48:.22,0),warm?1.06:1.1);
 return {root,mesh,rig}
}
