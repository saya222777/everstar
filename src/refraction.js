'use strict';
// Screen-space refraction for the two crystal districts. Only the nearest
// translucent surface is drawn, over a single shared copy of the opaque scene.
const crystalRefraction=(()=>{
const origin=new T.Vector2(),screenTex={value:null},frameSize={value:new T.Vector2()};
function release(){
 screenTex.value?.dispose();screenTex.value=null
}
function snapshot(r,scene,camera,geometry,material){
 if(r.getRenderTarget()!==null)return;
 const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 if(!w||!h)return;
 if(!screenTex.value||frameSize.value.x!==w||frameSize.value.y!==h){
  release();
  const tex=new T.FramebufferTexture(w,h);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;
  screenTex.value=tex;frameSize.value.set(w,h)
 }
 r.copyFramebufferToTexture(origin,screenTex.value);
 material.uniformsNeedUpdate=true
}

// Use the same transform that Model.emit baked into the merged mesh.
// Nothing here runs on the plain material unless the player opts in.
function addAttributes(geo,prism,transforms){
 const p=prism.attributes.position,n=geo.attributes.position.count;
 const center=new Float32Array(n*3),local=new Float32Array(n*3);
 const size=new Float32Array(n*2),rotation=new Float32Array(n*4);
 const rot=new T.Quaternion(),scale=V(),mid=V();
 let i=0;
 for(const m of transforms){
  m.decompose(mid,rot,scale);
  mid.set(0,.45,0).applyMatrix4(m);
  local.set(p.array,i*3);
  for(let j=0;j<p.count;j++,i++){
   mid.toArray(center,i*3);rot.toArray(rotation,i*4);
   size[2*i]=scale.x;size[2*i+1]=scale.y
  }
 }
 geo.setAttribute('crCenter',new T.BufferAttribute(center,3));
 geo.setAttribute('crLocal',new T.BufferAttribute(local,3));
 geo.setAttribute('crSize',new T.BufferAttribute(size,2));
 geo.setAttribute('crRot',new T.BufferAttribute(rotation,4))
}

function exitPlanes(prism,count){
 const planes=[],p=prism.attributes.position;
 function plane(a,b,c){
  const n=V().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();
  if(n.dot(V(0,.36,0).sub(a))>0)n.negate();
  planes.push(new T.Vector4(n.x,n.y,n.z,n.dot(a)))
 }
 // Combine each pair of shaft triangles at the midpoint of its uneven
 // shoulder. The cap triangles and bottom have exact planes.
 for(let i=0;i<count;i++){
  const point=k=>V().fromBufferAttribute(p,7*i+k);
  plane(point(0),point(1),point(2).lerp(point(3),.5));
  plane(point(4),point(5),point(6))
 }
 planes.push(new T.Vector4(0,-1,0,0));
 return planes
}

const varyings=`
varying float fineQ;
varying vec3 localQ;
varying vec2 dimensionsQ;
varying vec4 rotQ;
`;
const vertex=varyings+`
attribute vec3 crCenter,crLocal;
attribute vec2 crSize;
attribute vec4 crRot;
void prepareRefraction(){
 // Every facet of a shard transitions at once, including its tip.
 fineQ=1.-smoothstep(6.,7.5,distance(crCenter,cameraPosition));
 localQ=crLocal;dimensionsQ=crSize;rotQ=crRot;
}
`;
const fragment=varyings+`
uniform sampler2D screenTex;
uniform vec2 frameSize;
uniform mat4 projectionMatrix;
uniform float indexRatio;
vec3 turnQ(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
vec2 projectQ(vec3 v){
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*v,1.);
 return .5+.5*clip.xy/max(.1,clip.w);
}
float insideQ(vec2 uv){
 vec2 e=min(uv,1.-uv);
 return smoothstep(.0,.052,min(e.x,e.y));
}
uniform vec4 wallsQ[PLANE_COUNT];
// Intersect the ray inside a convex, tapered crystal with its exit planes.
// The ray direction remains in metres even after the local-space transform.
float traceQ(vec3 pt,vec3 dir,vec3 scl,vec4 rot,out vec3 exitNormal){
 vec3 d=turnQ(vec4(-rot.xyz,rot.w),dir)/scl;
 float best=1.e4;vec3 face=vec3(0.,1.,0.);
 for(int i=0;i<PLANE_COUNT;i++){
  vec4 wall=wallsQ[i];
  float denom=dot(wall.xyz,d);
  float t=(wall.w-dot(wall.xyz,pt))/max(denom,.00001);
  if(denom>.00001&&t>.00015&&t<best){best=t;face=wall.xyz;}
 }
 exitNormal=normalize(turnQ(rot,face/scl));
 return min(best,length(scl));
}
void transmit(vec3 p,vec3 normalDir,vec3 pigment,float y,float detail,float rim,vec3 grain,float alpha,inout vec4 rgba){
 vec2 uv=gl_FragCoord.xy/frameSize;
 if(detail<=0.){
  rgba=vec4(mix(texture2D(screenTex,uv).rgb,clamp(rgba.rgb,0.,1.),alpha),1.);
  return;
 }
 vec3 viewRay=normalize(p);
 vec3 N=faceforward(normalDir,viewRay,normalDir);
 float radius=dimensionsQ.x;
 float amount=detail;
 vec3 ray=refract(viewRay,N,1./indexRatio);
 float c=clamp(dot(-viewRay,N),0.,1.);
 float R0=(indexRatio-1.)/(indexRatio+1.);R0*=R0;
 float reflectance=R0+(1.-R0)*pow(1.-c,5.);
 vec3 outgoing=ray;
 float tir=0.;
 float thickness=radius*1.72*(1.-.26*y)*(1.-.84*smoothstep(.70,1.,y));
 float travelled=thickness;
 vec3 behind=p+ray*travelled;
 vec3 background=vec3(0.);
 // All vertices of one shard use the same weight. The expensive face
 // intersection and dispersion never run in the single-pass region.
 // Leave room for perspective interpolation roundoff at both endpoints.
 if(fineQ<.99999){
  vec2 bend=(projectQ(behind)-uv)*amount;
  vec2 entry=uv+bend*(.24/max(.24,length(bend)));
  background=mix(texture2D(screenTex,uv).rgb,texture2D(screenTex,entry).rgb,insideQ(entry));
 }
 if(fineQ>.00001){
  vec3 scl=dimensionsQ.xyx;
  vec4 rot=normalize(rotQ);
  vec3 wall;
  travelled=traceQ(localQ,ray,scl,rot,wall);
  behind=p+travelled*ray;
  outgoing=refract(ray,-wall,indexRatio);
  if(dot(outgoing,outgoing)<.01){
   // A ray leaving at a grazing angle can reflect internally once.
   vec3 r2=reflect(ray,-wall);
   vec3 loc=localQ+turnQ(vec4(-rot.xyz,rot.w),travelled*ray)/scl;
   float second=traceQ(loc,r2,scl,rot,wall);
   behind+=r2*second;travelled+=second;
   outgoing=refract(r2,-wall,indexRatio);
   if(dot(outgoing,outgoing)<.01){outgoing=reflect(r2,-wall);tir=1.;}
   else tir=.34;
  }
  // Estimate the remaining distance to opaque scenery, which has no depth
  // texture in this single-copy path. Fall back smoothly at the viewport.
  behind+=outgoing*min(radius*3.5,length(p)*.49);
  vec2 delta=(projectQ(behind)-uv)*amount;
  float width=length(delta);
  vec2 hit=uv+delta*(.24/max(.24,width));
  vec2 approx=projectQ(p+ray*thickness);
  vec2 safe=mix(uv,approx,insideQ(approx)*amount);
  vec3 sampleQ=texture2D(screenTex,hit).rgb;
  vec2 split=(hit-uv)*.018;
  sampleQ.r=texture2D(screenTex,hit-split).r;
  sampleQ.b=texture2D(screenTex,hit+split).b;
  float rayOK=insideQ(hit)*smoothstep(.07,.65,dot(outgoing,viewRay))*(1.-smoothstep(.23,.53,width));
  sampleQ=mix(texture2D(screenTex,safe).rgb,sampleQ,rayOK);
  background=mix(background,sampleQ,fineQ);
  travelled=mix(thickness,travelled,fineQ);
  tir*=fineQ;
 }
 vec3 body=clamp(rgba.rgb,0.,1.);
 float path=clamp(travelled/max(.001,radius),0.,3.7);
 vec3 absorb=exp(-(.135*(1.-sqrt(clamp(pigment,0.,1.)))+.012)*path*amount);
 float passage=(1.-alpha)*(1.+amount*(.47-.5*reflectance-.48*tir));
 vec3 col=mix(body,background*absorb,passage);
 vec3 sheen=mix(vec3(.65,.87,1.),vec3(.98,.82,1.),pigment.r);
 float glint=pow(max(.0,dot(reflect(viewRay,N),normalize(vec3(.42,.71,-.66)))),20.);
 col+=amount*sheen*(.19*glint+.18*reflectance+.12*tir+.085*rim)*smoothstep(.0,.36,y);
 col+=amount*(body*.074+grain.g*.04*sheen);
 rgba=vec4(col,1.);
}
`;

function attach(glass,prism,count,transforms){
 const plain=glass.material;
 let refracted=null;
 return enabled=>{
  if(!enabled){
   glass.material=plain;glass.onBeforeRender=T.Mesh.prototype.onBeforeRender;return
  }
  if(!refracted){
   addAttributes(glass.geometry,prism,transforms);
   transforms.length=0;
   const planes=exitPlanes(prism,count);
   refracted=new T.ShaderMaterial({
    vertexShader:vertex+plain.vertexShader,fragmentShader:fragment+plain.fragmentShader,
    uniforms:{...plain.uniforms,screenTex,frameSize,wallsQ:{value:planes},indexRatio:{value:1.35}},
    defines:{...plain.defines,REFRACTION:1,PLANE_COUNT:planes.length},
    vertexColors:true,transparent:true,depthWrite:false,depthFunc:T.EqualDepth,
    side:T.DoubleSide,forceSinglePass:true,blending:T.NoBlending
   })
  }
  glass.material=refracted;glass.onBeforeRender=snapshot
 }
}
return {attach,release}
})();
