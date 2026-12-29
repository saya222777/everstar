'use strict';
// Both districts share the same crystal cuts and mineral inclusions. The
// lyre, rose tide and proximity light belong to the currently active room.
const tideQuartz=(()=>{
const {sin,cos}=Math;
const colors=[0x20d3fb,0x465de9,0xb668f7,0x2edcb7,0xff79be];
const maps=new Map();
// A device preference, independent of the journal and the room host.
const preference='evenstar.crystalRefraction',surfaces=[];
let refraction=!document.documentElement.classList.contains('touch')&&!matchMedia('(pointer:coarse)').matches;
try{
 const saved=localStorage.getItem(preference);
 if(saved==='on'||saved==='off')refraction=saved==='on'
}catch{}
function setRefraction(enabled){
 refraction=!!enabled;
 for(const apply of surfaces)apply(refraction);
 if(!refraction)crystalRefraction.release();
 try{localStorage.setItem(preference,refraction?'on':'off')}catch{}
}
// A single set of inclusion maps lights both the mineral seams and the
// quartz above them. Red holds the cut facets, green the layers of growth,
// and blue the tiny fractures and flecks of pyrite. Keep these as linear data.
function mineralMap(small){
 const n=small?256:512;
 const map=paint(n,n,c=>{
  c.scale(n/512,n/512);
  c.fillStyle='#420000';c.fillRect(0,0,512,512);
  for(let k=0;k<4;k++){
   c.save();c.translate(k*128,0);
   c.beginPath();c.rect(0,0,128,512);c.clip();
   for(let j=0;j<41;j++){
    const x=rand(-31,159),y=rand(0,512);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-111,71),y-rand(40,261));
    c.lineTo(x+rand(-45,105),y+rand(-121,261));c.closePath();
    c.fillStyle='rgba('+pick([1,15,188,255])+',0,0,'+rand(.08,.47)+')';c.fill()
   }
   c.globalCompositeOperation='lighter';
   for(let j=0;j<8;j++){
    const x=rand(-30,151),y=rand(0,500),d=rand(.12,.57),count=rand(2,8);
    for(let i=0;i<count;i++){
     const z=y+.8*i*i;
     c.beginPath();c.moveTo(-1,z+x*d);c.lineTo(x,z);c.lineTo(129,z+(129-x)*d);
     c.strokeStyle='rgba(0,255,0,'+rand(.1,.64)+')';c.lineWidth=rand(.72,2.35);c.stroke()
    }
   }
   for(let j=0;j<28;j++){
    const x=rand(3,126),y=rand(0,512),d=rand(17,141);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-5,5),y+d);
    c.strokeStyle='rgba(0,195,0,'+rand(.09,.48)+')';c.lineWidth=rand(.47,1.44);c.stroke()
   }
   for(let j=0;j<56;j++){
    const x=rand(0,128),y=rand(0,512),w=rand(.52,2.28);
    c.fillStyle=j%3?'#00008b':'#0000ff';
    c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y+w*1.8);c.lineTo(x+w,y);c.lineTo(x,y-w*2.1);c.fill();
    if(j%19===0)compassStar(c,x,y,rand(4,8),4,'#0000ff',.23)
   }
   c.restore()
  }
 });
 map.colorSpace=T.NoColorSpace;
 return map
}
// The two fronts of a chord pass from the strings across the lake. The
// same travelling wave reaches the gems, their reflections and the lamps.
const chordGLSL=`
 uniform float chord;
 float wave(vec2 point){
  float d=length(point-vec2(.0,-3.75))-chord;
  float f=min(abs(d),1.72*abs(d+1.58));
  return (1.-smoothstep(.0,1.34,f))*(1.-smoothstep(27.,43.,chord));
 }
`;
function inclusions(small){
 // Keep the cave's original texture whichever district is visited first.
 if(!maps.has(small)){
  const prior=seed;
  try{seed=zoneSeed('cave');maps.set(small,mineralMap(small))}
  finally{seed=prior}
 }
 return maps.get(small)
}
function create(small,{rose=false,mist=.00072}={}){
 const uniforms={t:clockUniform,ore:{value:inclusions(small)},bloomTex:{value:halo},
  feet:{value:new T.Vector2()},chord:{value:48},spectrum:{value:rose?1:0},mist:{value:mist}};
 // A prism needs just three triangles per face, including the pointed cap.
 // Separate vertices on the bevel keep its normal independent of the shaft.
 const prism=new T.BufferGeometry(),p=[],uv=[],idx=[],count=small?5:6;
 for(let i=0;i<count;i++){
  const k=p.length/3,a=TAU*i/count,b=TAU*(i+1)/count;
  const y=.74+.041*cos(3*a+.63),z=.74+.041*cos(3*b+.63);
  const topA=[.737*sin(a),y,.737*cos(a)],topB=[.737*sin(b),z,.737*cos(b)];
  p.push(sin(a),0,cos(a),sin(b),0,cos(b),...topB,...topA,...topA,...topB,.089,1,-.108);
  const l=i+.001,r=i+.999;
  uv.push(l,0,r,0,r,z,l,y,l,y,r,z,i+.5,1);
  idx.push(k,k+1,k+2,k,k+2,k+3,k+4,k+5,k+6)
 }
 prism.setAttribute('position',new T.Float32BufferAttribute(p,3));
 prism.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 prism.setIndex(idx);prism.computeVertexNormals();
 const crystals=new Model(),transforms=[];
 const material={
  vertexColors:true,side:T.DoubleSide,uniforms,
  vertexShader:`varying vec3 tint,n,p;varying vec2 v,h;
   uniform vec2 feet;
   void main(){
    tint=color;v=uv;n=normal;
    #ifdef REFRACTION
    prepareRefraction();
    #endif
    p=position-cameraPosition;
    h=vec2(1.-smoothstep(1.4,6.3,distance(feet,position.xz)),normal.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:chordGLSL+`
   varying vec3 tint,n,p;varying vec2 v,h;uniform float t,spectrum,mist;
   uniform sampler2D ore;
   void main(){
    vec3 eye=normalize(p),normalDir=normalize(n);
    vec3 rose=vec3(.34+.68*tint.b,.051+.216*tint.g,.12+.62*tint.r+.36*(1.-tint.g));
    // Keep the inclusions close to the player. In the far galleries only
    // the silhouettes and the broad facets should show through the mist.
    float detail=1.-smoothstep(100.,784.,dot(p,p));
    vec3 ambient=mix(vec3(.154,.4,.725),vec3(.51,.193,.485),spectrum);
    vec3 cd=mix(mix(tint,rose,spectrum),ambient,.34-.18*detail);
    float f=1.-abs(dot(normalDir,eye));
    float ray=dot(reflect(eye,normalDir),vec3(.45,.79,-.41));
    float cut=fract(v.x);
    float g=abs(cut-.5);
    float rim=smoothstep(.478,.5,g);
    float y=v.y;
    vec3 grain=texture2D(ore,vec2(v.x*.25,y)).rgb;
    float phase=dot(p+cameraPosition,vec3(1.,.55,.63));
    float pulse=wave(p.xz+cameraPosition.xz);
    float nearGlow=h.x*(.61+.39*sin(2.53*t+phase));
    float strike=max(.0,1.-abs(fract(.96*y+.177*ray+.17*grain.r+.086*sin(t*.65+phase*.14))-.68)*6.);
    float fire=(.35+grain.r+f*.76+ray*.32)*(.042+y*y*.92)+strike*.137;
    vec3 edge=mix(vec3(.086,.17,.43),vec3(.56,.96,1.),y);
    vec3 col=mix(vec3(.015,.014,.076),cd,.06)+cd*fire;
    col+=edge*(grain.g*(.19+.28*ray+.46*nearGlow)*(.22+.78*detail)+rim*(.43+y*.37)*(.47+.53*detail)+f*f*.193);
    col+=vec3(.36,.29,.41)*max(0.,grain.r-.52)*(.7+y+nearGlow);
    col+=vec3(1.,.77,.43)*grain.b*(detail*(.49+.45*sin(t*2.2+phase*1.5))+nearGlow+1.63*pulse);
    col+=pow(y,8.)*vec3(.57,.74,.87)+(.09+cd)*(.16*nearGlow+.76*pulse);
    col+=vec3(.32,.65,.78)*pow(max(0.,ray),14.)*(.18+.79*y);
    vec3 haze=mix(vec3(.038,.048,.16),vec3(.112,.04,.147),spectrum);
    float alpha=1.;
    #ifdef TRANSLUCENT_QUARTZ
    // The inclusions shift beneath the face as the eye moves. Leave a
    // clear band between the dense foot and the reflective bevel.
    vec2 slide=vec2(dot(eye.xz,normalDir.zx*vec2(.1,-.1)),.069*eye.y);
    vec3 inner=texture2D(ore,vec2(.5-v.x*.25,.94*y)+slide).rgb;
    float window=smoothstep(.07,.39,y)*(1.-.61*smoothstep(.7,.99,y));
    float clarity=.39*detail*window;
    col+=clarity*((.19+.5*inner.g+.17*inner.r)*mix(cd,edge,.42)+col*.8);
    float gleam=.58*f*f+.94*rim+.48*grain.g+.94*grain.b+.78*pulse;
    alpha=1.-clarity*clamp(1.1-gleam-.37*grain.r,.09,1.);
    #endif
    gl_FragColor=vec4(mix(haze,col,exp(-mist*dot(p,p))),alpha);
    #include <colorspace_fragment>
    #ifdef REFRACTION
    transmit(p,normalDir,cd,y,detail,rim,grain,alpha,gl_FragColor);
    #endif
   }`
 };
 const crystalMat=new T.ShaderMaterial({...material,defines:{TRANSLUCENT_QUARTZ:1},
  transparent:true,depthWrite:false,depthFunc:T.EqualDepth,forceSinglePass:true});
 // Distant veins in the rock use one opaque pass. Those behind clear
 // crystals are then visible through them and cost no second depth draw.
 const stoneMat=new T.ShaderMaterial(material);
 function shard(x,y,z,r,h,a,lean,c){
  crystals.transform=b.transform;
  const m=matrix(x,y,z,r,h,r,lean,a,0);
  crystals.emit(prism,m,c,crystalMat);
  // emit premultiplies the parent transform. Preserve it before matrix() reuses m.
  transforms.push(m.clone())
 }
 function vein(x,y,z,r,h,a,lean,c){
  crystals.transform=b.transform;
  crystals.emit(prism,matrix(x,y,z,r,h,r,lean,a,0),c,stoneMat)
 }
 function mount(){
  // Resolve the nearest facet before tinting the existing scene. Adjacent
  // prisms cannot reorder or compound their opacity as the camera circles.
  const group=crystals.finish('晶潮・透光晶簇',scene,false);
  const glass=group.children.find(mesh=>mesh.material===crystalMat);
  if(!glass)return;
  const depth=new T.Mesh(glass.geometry,new T.ShaderMaterial({
   uniforms,vertexColors:true,vertexShader:crystalMat.vertexShader,
   fragmentShader:'void main(){gl_FragColor=vec4(0.);}',
   side:T.DoubleSide,transparent:true,colorWrite:false,forceSinglePass:true
  }));
  depth.name='晶潮・晶面深度';
  const apply=crystalRefraction.attach(glass,prism,count,transforms);
  surfaces.push(apply);apply(refraction);
  depth.renderOrder=-2;glass.renderOrder=-1;group.add(depth)
 }
 return {uniforms,shard,vein,mount}
}
return {create,inclusions,colors,chordGLSL,setRefraction,get refraction(){return refraction}}
})();
