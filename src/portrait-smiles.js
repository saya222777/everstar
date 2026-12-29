'use strict';
// Paint the two tiny expressions in bind space so the strokes follow
// the skinned muzzle continuously across seams and mip levels.
// Companions reuse their materials on every visit to the same room.
const paintedSmiles=new WeakSet();
function paintPortraitSmile(root,key){
 const cat=key==='Mian';
 let mesh;
 root.traverse(m=>{if(m.isSkinnedMesh&&(cat||m.material.name==='Buttercream'))mesh=m});
 if(!mesh||paintedSmiles.has(mesh.material))return;
 paintedSmiles.add(mesh.material);
 const mat=mesh.material,compile=mat.onBeforeCompile,prevKey=mat.customProgramCacheKey();
 // Quadratic patches fitted to the fur around each mouth. Flatten the
 // collapsed UV crease and give the patch an uninterrupted normal.
 const face=cat?
  'vec3(-.016,.458,.38719),vec2(.111,-.243),vec3(-1.642,.735,-3.954),vec2(.042,.029)':
  'vec3(-.007,.561,.21404),vec2(-.042,-.202),vec3(-1.375,-.745,-2.982),vec2(.035,.019)';
 const vs=`
 varying vec3 vSmile;
 void mouthPatch(inout vec3 p,inout vec3 n,vec3 center,vec2 slope,vec3 curvature,vec2 span) {
   vSmile=p-center;
   if(abs(vSmile.z)>.04)return;
   vec2 d=vSmile.xy;
   float weight=1.-smoothstep(1.,1.55,length(d/span));
   ${cat?'weight*=1.-smoothstep(.017,.021,d.y);':''}
   if(weight<=0.)return;
   vec2 c=curvature.xz*d+.5*curvature.y*d.yx;
   p.z=mix(p.z,center.z+dot(d,slope+c),weight);
   n=normalize(mix(n,normalize(vec3(-slope-2.*c,1.)),weight));
 }`;
 const draw=cat?`
   vec2 p=mat2(.993,-.116,.116,.993)*(d-vec2(-.0006,.016));
   p.x=abs(p.x);
   vec2 center=vec2(.047,.024),end=vec2(.032,-.02660);
   vec2 r=p-center;
   float edge=length(r)-.05277;
   if(dot(p,vec2(.024,-.047))<0.)edge=length(p);
   if(dot(p-end,vec2(.05060,-.015))>0.)edge=length(p-end);
   float width=.00419-.00105*smoothstep(.012,.033,p.x);
   float arch=abs(edge)-width, stem=length(p-vec2(0.,clamp(p.y,0.,.017)))-.004;
   float bridge=max(.003-abs(arch-stem),0.);
   float s=min(arch,stem)-bridge*bridge/.012;
   float noseArea=1.-smoothstep(1.,1.30,length((d-vec2(0.,.033))/vec2(.032,.026)));
   float cover=max(noseArea,(1.-smoothstep(1.,1.47,length(d/vec2(.046,.029))))*(1.-smoothstep(.020,.027,d.y)));
   vec3 base=vec3(.975,.752,.44)+vec3(.0,.025,.029)*clamp(-d.x/.054,-1.,1.);
   base*=.99-.20*(1.-smoothstep(.002,.030,length(p-vec2(0.,.012))));
   vec3 ink=mix(vec3(.15,.032,.012),vec3(.325,.091,.026),smoothstep(-.005,.015,-p.y));
   ink+=vec3(.060,.033,.009)*(1.-smoothstep(0.,.003,abs(edge+.00112)))*smoothstep(.0,.006,-p.y)*(1.-smoothstep(.027,.034,p.x));
   ink*=1.-.32*smoothstep(-.0022,.0002,s);
 `:`
   vec2 p=mat2(.992,.126,-.126,.992)*(d-vec2(0.,-.0055));
   p.x=abs(p.x);
   vec2 end=vec2(.025,.01267);
   float edge=length(p-vec2(0.,.031))-.031;
   if(dot(p-end,vec2(.01833,.025))>0.)edge=length(p-end);
   float s=abs(edge)-mix(.00265,.00208,smoothstep(.012,.026,p.x));
   float cover=1.-smoothstep(1.,1.48,length(d/vec2(.033,.0185)));
   vec3 base=vec3(.981,.795,.517);
   vec3 ink=mix(vec3(.33,.106,.026),vec3(.54,.217,.055),1.-smoothstep(.0003,.0028,abs(edge+.0005)));
 `;
 mat.customProgramCacheKey=()=>prevKey+'-smile-'+key;
 mat.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.vertexShader=vs+'\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 mouthPosition=position;mouthPatch(mouthPosition,objectNormal,'+face+');')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mouthPosition;');
  shader.fragmentShader='varying vec3 vSmile;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
   if(abs(vSmile.z)<.04 && abs(vSmile.x)<.072 && abs(vSmile.y)<.068){
    vec2 d=vSmile.xy;
    ${draw}
    float aa=max(.00012,.60*fwidth(s));
    base*=1.-.125*(1.-smoothstep(-aa,${cat?'.006':'.004'}+aa,s));
    vec3 paint=mix(ink,base,smoothstep(-aa,aa,s));
    ${cat?`
    float depth=vSmile.z-dot(d,vec2(.111,-.243)+vec2(-1.642,-3.954)*d+.3675*d.yx);
    float lower=smoothstep(.0195,.023,d.y);
    float nose=lower*smoothstep(.00078,.0024,depth-(.001+.0054*(1.-smoothstep(-.023,.003,d.x)))*smoothstep(.033,.056,d.y));
    nose=max(nose,(1.-smoothstep(.2,.53,diffuseColor.r))*smoothstep(.028,.034,d.y)*(1.-smoothstep(.050,.052,d.y)));
    float wall=max(d.x,-d.x+46.*(d.y-.038)*(d.y-.038));
    nose*=(1.-smoothstep(.05245,.0535,d.y))*(1.-smoothstep(.0285,.030,wall));
    vec3 darkNose=mix(vec3(.102,.027,.011),min(diffuseColor.rgb,vec3(.17,.065,.025)),.30);
    darkNose+=vec3(.066,.037,.016)*(1.-smoothstep(.001,.010,length((d-vec2(-.011,.046))*vec2(.76,1.6))));
    paint=mix(paint,mix(vec3(.060,.012,.004),darkNose,smoothstep(.024,.042,d.y)),nose);
    `:''}
    diffuseColor.rgb=mix(diffuseColor.rgb,paint,cover);
   }`);
 };
 mat.needsUpdate=true;
}
