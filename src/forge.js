'use strict';
(()=>{
const {sin,cos}=Math,half=PI/2,signs=[-1,1];
const basalt=0x323947,obsidian=0x161e2d,slateRock=0x636677,azure=0x1d626c,ironBlue=0x294961;
const gold=0xe7b063,rust=0x78443c,bronze=0xb87a55,brown=0x63342c,scarlet=0x8d2540;
const fire=0xff5114,apricot=0xffad3f,whiteHot=0xffef99,ice=0x93ffff;
function spokes(n,fn){for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>fn(i))}
function wheel(n,fn){for(let i=0;i<n;i++)at(0,0,0,0,()=>fn(i),1,0,i*TAU/n)}
function disk(x,y,z,r,h,c,m=base,n=16){cyl(x,y,z,r,r,h,c,m,n)}
function hoop(x,y,z,r,w,c,m=base,n=32){ring(x,y,z,r,w,c,m,half,0,0,n)}
function bolt(x,y,z,r=.08,c=gold){cyl(x,y,z,r,r*1.06,r*.69,c,base,6,half)}
function rune(x,y,z,s,c=apricot){
 at(x,y,z,0,()=>face([[0,1],[.44,0],[0,-1],[-.44,0],[-.17,0],[0,-.48],[.17,0],[0,.48],[-.17,0],[-.44,0]],0,c,unlit),s)
}
function chain(x,y,z,h,r=.117){
 const n=Math.max(1,Math.round(h/(r*1.98)));
 const link=cached('forge-link',()=>new T.TorusGeometry(1,.29,4,10));
 for(let i=0;i<=n;i++){
  b.emit(link,matrix(x,y+h*i/n,z,r*.86,r*1.28,r,0,(i%2)*half+.25,0),i%2?bronze:gold,base)
 }
}
function rock(x,y,z,w,h,d,c,m=flat){
 const geo=cached('forge-basalt',()=>new T.DodecahedronGeometry(1));
 b.emit(geo,matrix(x,y,z,w,h,d,rand(-.42,.42),rand(-.4,1.65),rand(-.4,.4)),c,m)
}
// The river advects a broken basalt crust. The two chutes share the same
// heat palette with stretched UVs to keep the descending metal legible.
function magma(api,heat){
 // The chutes curve .4 towards the bridge before they meet the river.
 const outlet=new T.Vector2(9.58,-9.98);
 const uniforms={t:clockUniform,heat,outlet:{value:outlet}};
 const vertexShader=`
  varying vec2 v;
  void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `;
 const header=noiseGLSL+`
  varying vec2 v;uniform float t,heat;
  vec3 melt(float a){
   vec3 lava=mix(vec3(.31,.014,.033),vec3(.98,.153,.031),smoothstep(.17,.51,a));
   lava=mix(lava,vec3(1.,.648,.095),smoothstep(.48,.91,a));
   lava=mix(lava,vec3(1.,.932,.56),smoothstep(.78,1.15,a));
   return lava;
  }
 `;
 const hot=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:header+`
  uniform vec2 outlet;
  void main(){
   vec2 p=v*32.;
   p+=vec2(.22*sin(p.y*1.28+t*.43),.13*t+.31*sin(p.x*.83-t*.5));
   float f=fbm(p*1.17+.84*fbm(.61*p-t*.047));
   float fissure=abs(.56-f);
   vec3 col=mix(melt(.167+f*.47+heat*.1),vec3(.13,.024,.041),smoothstep(.49,.68,f)*.923);
   col=mix(col,melt(.81),1.-smoothstep(.001,.032,fissure));
   col*=.91+.14*noise(p*8.)+.08*heat;
   // Paint the surge directly in the river. Distance starts at the
   // elliptical lip of the stream, then rounds out as the front slows.
   vec2 world=(v-.5)*vec2(84.,-84.);
   vec2 q=vec2(abs(world.x),world.y)-outlet;
   if(dot(q,q)<16.){
    float r=length(q);
    float lip=r/max(.01,length(q*vec2(.881,1.314)));
    float d=max(0.,r-lip);
    float beat=t*.82+sign(world.x)*.32;
    float tide=beat+.093*sin(beat*2.3)+.04*sin(beat*3.47);
    float eddy=noise(q*2.06+vec2(.29*t,-.45*t));
    float drift=d+(.19*(eddy-.5)+.25*(f-.48))*smoothstep(0.,.84,d);
    float age=fract(tide-drift*(.484+.079*drift));
    float crest=smoothstep(.0,.083,age)*(1.-smoothstep(.083,.44,age));
    float trail=(1.-smoothstep(.38,2.69,d))*(.39+.61*smoothstep(.11,.74,eddy));
    float foam=1.-smoothstep(.01,.54+.28*eddy,d);
    col=mix(col,melt(.67+.31*crest),trail*(.18+.81*crest));
    col=mix(col,melt(1.12),foam*(.76+.17*eddy+.12*heat));
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`});
 const river=new T.Mesh(new T.PlaneGeometry(84,84),hot);
 river.rotation.x=-half;river.position.y=-2.7;scene.add(river);
 const falls=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader,fragmentShader:header+`
  void main(){
   vec2 st=vec2(v.x*16.,v.y*2.2+t*1.93);
   float f=fbm(st)+.3*noise(2.*st);
   float a=.39+f*.44+.205*sin(v.y*2.71)+heat*.192;
   gl_FragColor=vec4(melt(a),1.);
   #include <colorspace_fragment>
  }`});
 // Both falls share one small spray. Each droplet's transform records
 // its throw and scale. Animate in the vertex shader, with no CPU uploads.
 const spray=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.ShaderMaterial({
  uniforms,vertexShader:`
   uniform float t;uniform vec2 outlet;varying vec3 dye;
   void main(){
    vec3 end=instanceMatrix[3].xyz;
    vec2 hit=vec2(sign(end.x)*outlet.x,outlet.y);
    float seed=fract(end.x*3.76+end.z*5.39);
    float u=fract(t*(.79+.57*seed)+13.*end.y);
    float arc=4.*u*(1.-u);
    vec3 p=mat3(instanceMatrix)*position*arc*vec3(.74,.55,.74);
    p.xz+=mix(hit,end.xz,.46+.54*u);
    p.y+=-2.72+(.24+.94*(end.y+2.65))*arc;
    dye=mix(vec3(1.,.86,.36),instanceColor,u);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 dye;
   void main(){
    gl_FragColor=vec4(dye,1.);
    #include <colorspace_fragment>
   }`
 }),130);
 spray.name='飛濺的鐵水';
 spray.boundingSphere=new T.Sphere(V(0,-2.25,outlet.y),13);
 scene.add(spray);
 let drop=0;
 for(const s of signs){
  const x=outlet.x*s,z=outlet.y-.4;
  const g=new T.CylinderGeometry(.868,1.136,11.42,16,16,true);
  const position=g.attributes.position;
  for(let j=0;j<position.count;j++){
   const p=position.getY(j)/11.42+.5;
   position.setZ(j,position.getZ(j)*.671+.4-p**4*.98)
  }
  const stream=new T.Mesh(g,falls);stream.position.set(x,2.83,z);scene.add(stream);
  for(let i=0;i<65;i++){
   const a=rand(0,TAU),r=rand(1.57,2.74);
   spray.setMatrixAt(drop,matrix(x+r*sin(a),rand(-2.65,-1.96),outlet.y+r*cos(a),.081,rand(.07,.26),.082,0,0,0));
   spray.setColorAt(drop++,tint(pick([whiteHot,apricot,fire])))
  }
  glow(x,3.68,z+1,8.6,fire,.54)
 }
 const blaze=new T.ShaderMaterial({uniforms,vertexShader,side:T.DoubleSide,transparent:true,depthWrite:false,fragmentShader:header+`
  void main(){
   vec2 p=vec2(v.x*3.81,v.y*3.82-t*1.5);
   float f=fbm(p+vec2(noise(.71*p),0.));
   float h=1.-v.y+.42*(f-.5)-.19*abs(2.*v.x-1.)+.17*heat;
   float a=smoothstep(.31,.45,h);
   gl_FragColor=vec4(melt(h*h*1.41+.18*f),a);
   #include <colorspace_fragment>
  }`});
 for(let j=0;j<3;j++){
  const f=new T.Mesh(new T.PlaneGeometry(7.75,5.8),blaze);
  f.position.set(0,2.35,-13.67+j*.534);f.rotation.y=j%2?.27:-.27;scene.add(f)
 }
 const light=new T.PointLight(0xff742a,258,26);
 light.position.set(0,3,-9.61);scene.add(light);
 api.tick(t=>light.intensity=239+33*sin(2*t)+18*cos(6*t)+193*heat.value)
}
function ash(api,heat){
 const coords=[];
 for(let i=0;i<2300;i++){
  if(i<1500)coords.push(rand(-23,23),rand(0,1),rand(-19,21));
  else{
   const x=pick([-9.6,0,9.6]);coords.push(x+rand(-1.71,1.71),rand(0,1),rand(-13,-8))
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 const dust=new T.Points(geo,new T.ShaderMaterial({
  uniforms:{t:clockUniform,heat},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float t,heat;varying float glow;
   void main(){
    float id=position.x*98.+position.z*4.286;
    float h=fract(position.y+t*(.069+.041*cos(id)));
    vec4 p=modelViewMatrix*vec4(position.x+sin(h*6.+id),-2.71+h*18.,position.z+1.81*cos(h*3.+id),1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((39.+27.*sin(id)+heat*18.)/(-p.z),1.,9.);
    glow=(1.-h)*(.79+.58*heat+.3*sin(t*4.+id));
   }`,
  fragmentShader:`
   varying float glow;
   void main(){
    vec2 d=gl_PointCoord*2.-1.;float a=(1.-smoothstep(.1,1.,length(d)))*glow;
    gl_FragColor=vec4(1.,.62,.09,a);
   }`
 }));
 dust.frustumCulled=false;scene.add(dust)
}
function kiln(api,heat){
 const eyeMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 batch('銅鬚爐王',()=>at(0,0,-15.33,0,()=>{
  // The flue sits in a fan of dark, lapped blue metal plates. A small
  // opening around the crown lets some of the hot backlight through.
  const plates=19;
  for(let j=0;j<plates;j++){
   const a=(j+.009)*PI/plates,d=(j+.991)*PI/plates;
   const p=(angle,r)=>[r*cos(angle),8.65+r*sin(angle)];
   const voussoir=(r,R,z,c,m=base)=>face([p(a,r),p(a,R),p(d,R),p(d,r)],z,c,m,.113);
   voussoir(8.73,12.034,-.34,j%2?0x204153:0x23394c);
   voussoir(10.77,11.77,-.17,obsidian);
   voussoir(11.967,12.111,-.136,bronze);
   voussoir(10.42,10.529,-.099,0xff944a,unlit)
  }
  box(0,8,-3.27,17.4,22,7.13,basalt,stone);
  for(const [w,h,y,z,c] of [[17.72,1.05,-.47,1.17,obsidian],[17.46,.31,-.03,1.21,bronze],[14.7,1.56,8.77,1.13,rust],[14.41,4.43,10.48,1.02,slateRock],[15.52,1.05,13,.93,bronze],[15.27,.23,12.44,1,gold]]){
   box(0,y,z,w,h,1.38,c)
  }
  // Five-sided furnace opening with a pair of luminous stepped voussoirs.
  for(const [r,y,z,c,m] of [[4.51,6.02,1.24,obsidian,base],[4.23,5.73,1.349,bronze,base],[3.99,5.52,1.44,gold,base],[3.69,5.29,1.537,fire,unlit],[3.52,5.06,1.608,0xbe2920,unlit]])
   face([[-r,-.41],[r,-.41],[r,y*.66],[r*.53,y],[r*-.53,y],[-r,y*.66]],z,c,m,.068);
  for(let j=-4;j<=4;j++){
   const h=2.17+.76*cos(j*1.41);
   box(j*.81,h*.5,3.24,.18,h,.32,basalt);
   cyl(j*.81,h+.16,3.24,.001,.184,.417,bronze,base,6)
  }
  box(0,.63,3.23,8,.31,.32,obsidian);
  box(0,.98,3.23,7.61,.08,.41,gold);
  box(0,0,3.36,9.41,.78,1.77,ironBlue);
  box(0,.44,3.41,9.24,.143,1.44,gold);
  face([[0,18.18],[3.43,17.68],[5.16,16.59],[6.87,14.52],[7.36,13.44],[-7.36,13.44],[-6.87,14.52],[-5.16,16.59],[-3.43,17.68]],1.04,ironBlue,base,1.034);
  for(const s of signs){
   function shape(points,z,c,m=base,d=.16){face(points.map(([x,y])=>[x*s,y]),z,c,m,d)}
   // The angled eyebrows, eyes and ram's horns are separate reliefs.
   shape([[.62,8.69],[.81,10.48],[5.3,11.34],[5.91,10.29],[4.65,8.52],[1.67,8.08]],2,obsidian);
   shape([[1.26,9.82],[5.27,10.94],[4.62,9.59],[3.09,9.13],[2.04,9.17]],2.31,0xff8c21,eyeMaterial);
   shape([[1.75,9.88],[4.83,10.71],[4.27,9.93],[3.08,9.46],[2.14,9.45]],2.516,whiteHot,eyeMaterial);
   shape([[.51,9.86],[.69,11.09],[6.81,12.31],[5.31,11.03],[1.09,9.62]],2.84,bronze);
   shape([[.51,10.27],[.69,11.21],[6.68,12.22],[5.31,11.43]],3.02,gold);
   shape([[1.42,8.4],[5.69,9.32],[6.04,8.59],[3.51,7.37],[1.04,7.51]],2.36,bronze);
   for(const p of [0,1,2]){
    const x=4.17+p*1.067,bt=.65+p*.91;
    shape([[x,7.2],[x+.42,8.47],[x+1.18,7.37],[x+1.09,bt+1.12],[x+.46,bt],[x+.17,bt+.86]],2.46,ironBlue);
    shape([[x+.36,7.09],[x+.56,7.8],[x+.74,bt+.91],[x+.45,bt+.52]],2.71,bronze);
    if(p===0)rune((x+.64)*s,bt+1.64,2.98,.454)
   }
   shape([[.13,6.02],[.87,7.92],[3.26,8.01],[4.34,7.02],[6.28,5.41],[7.52,6.48],[7.31,4.86],[6.08,3.95],[4.32,4.94],[2.54,6.16]],3.09,bronze,base,.58);
   shape([[.67,6.57],[1.21,7.48],[2.84,7.6],[6.26,4.93],[7.16,5.69],[6.19,4.49],[2.55,6.85]],3.71,gold);
   shape([[.45,17.71],[3.21,17.35],[4.98,16.34],[6.61,14.37],[6.61,13.83],[1.54,13.83]],2.14,azure);
   shape([[1,17.12],[3.05,16.84],[4.92,15.52],[5.61,14.48],[1.94,14.48]],2.39,ironBlue);
   const horn=[[6.07,13.76,1.07,1.67],[9.37,14.86,1.16,1.49],[11.76,17.04,1,1.16],[12.12,19.9,.42,.886],[11.42,22.26,-.04,.51],[9.46,23.95,-.45,.01]];
   for(let k=1;k<horn.length;k++){
    const [x,y,z,r]=horn[k-1],[u,v,w,d]=horn[k];
    beam(s*x,y,z,s*u,v,w,r,bronze,flat,10,d);
    beam(s*x,y,z,s*(x+(u-x)*.17),y+(v-y)*.17,z+(w-z)*.17,r*1.043,k%2?gold:ironBlue,base,10,r*1.01);
    if(k<5)orb(u*s,v,w,d,d,d,bronze,flat,1)
   }
   for(let i=1;i<=6;i++)bolt(s*i,12.95,2.16,.157);
   bolt(6.73*s,12.62,2,.654,bronze);
   glow(s*3.2,9.92,2.9,4.76,fire,.76);
   // Shoulder armour encloses a pouring spout above each lava fall.
   box(9.54*s,3.21,-1.01,3.13,12,5.3,basalt,stone);
   box(9.54*s,7.7,1.4,3.65,1.55,5.2,obsidian);
   box(9.54*s,7.74,2.3,3.48,.31,3.8,bronze);
   box(9.54*s,9.04,.57,4.12,.67,6.97,azure);
   for(const p of signs){
    box(9.54*s+p*1.29,8.18,3.21,.4,1.11,2.43,bronze);
    bolt(9.54*s+p*1.29,8.39,4.43,.145);
    rune(9.54*s+p*1.69,9.06,4.14,.24,ice)
   }
   box(9.57*s,8.37,3.19,2.21,.21,2.41,whiteHot,unlit)
  }
  face([[-.42,11.44],[.42,11.44],[1.72,8.22],[.81,7.02],[-.81,7.02],[-1.72,8.22]],3.11,rust,base,1.21);
  face([[-.35,11.43],[.35,11.43],[1.36,8.35],[0,7.79],[-1.36,8.35]],4.35,gold,base,.056);
  face([[-.43,11.42],[.4,11.4],[1.38,8.35],[0,7.79]],4.43,bronze);
  for(const [d,z,c,m] of [[1.86,2.14,bronze,base],[1.54,2.46,obsidian,base],[1.22,2.72,gold,base],[.99,3.02,fire,unlit],[.42,3.21,whiteHot,unlit]])
   face([[0,13.87+1.84*d],[d,13.87],[0,13.87-1.84*d],[-d,13.87]],z,c,m,.23);
  glow(0,13.87,3.63,7.56,fire,.87);
  glow(0,2.51,3.86,13.36,fire,.75)
 }),scene,false);
 api.tick(t=>eyeMaterial.color.setScalar(.77+.129*sin(t*2.86)+heat.value*.88))
}
function gearbox(api,heat){
 const gears=[],axles=[];
 // Equal tooth pitch and opposite angular velocities let adjacent gears mesh.
 function gear(x,y,z,r,n,omega,start,angle=0){
  const wheelPart=batch('傳動輪',()=>{
   const width=TAU*r/n;
   for(const [size,w,col] of [[.947,.073,ironBlue],[.83,.036,azure],[.268,.038,bronze]])
    ring(0,0,0,size*r,w*r,col,base,0,0,0,Math.max(24,n*2));
   ring(0,0,.073*r,.945*r,.013*r,gold,base,0,0,0,Math.max(24,n*2));
   cyl(0,0,0,r*.246,r*.246,.31*r,azure,base,16,half);
   cyl(0,0,.137*r,.151*r,.151*r,.092*r,obsidian,base,12,half);
   cyl(0,0,.206*r,.094*r,.094*r,.092*r,bronze,base,6,half);
   wheel(n,j=>{
    box(0,.998*r,0,width*.426,.585*width,r*.124,0x496072)
   });
   wheel(6,()=>{
    box(0,.586*r,0,r*.11,r*.716,r*.095,ironBlue);
    box(.037*r,.56*r,.054*r,.015*r,.53*r,.017*r,bronze);
    bolt(0,.829*r,.062*r,r*.028)
   })
  },scene,false);
  wheelPart.position.set(x,y,z);wheelPart.rotation.order='YXZ';wheelPart.rotation.y=angle;
  gears.push({part:wheelPart,omega,start});
  axles.push(()=>{
   at(x,y,z,angle,()=>{
    beam(0,0,0,0,0,-7,.132*r,bronze);
    cyl(0,0,-2.29,.38*r,.38*r,.52,ironBlue,base,10,half);
    box(0,0,-3.21,2.17,29,1.95,basalt,stone);
    for(const s of signs)box(s*.91,0,-2.09,.26,29,.21,ironBlue)
   })
  })
 }
 for(const s of signs){
  gear(s*18,8.27,-16.57,6.64,40,.177*s,0);
  gear(s*18,18.37,-16.57,3.32,20,-.354*s,PI/20);
  gear(s*27.91,8.27,-16.57,3.32,20,-.354*s,PI/20);
  gear(s*25.4,9.29,.7,5.56,36,.16*s,0,-s*half);
  gear(s*25.4,9.29,10.16,3.71,24,-.24*s,PI/24,-s*half);
  gear(s*10.85,12.81,22.36,5.66,32,.221*s,.43,PI)
 }
 batch('輪軸',()=>axles.forEach(draw=>draw()),scene,false);
 let angle=0;
 api.tick((t,dt)=>{
  angle+=dt*(1+heat.value*.57);
  for(const {part,omega,start} of gears)part.rotation.z=start+angle*omega
 })
}
function stoneworks(api){
 batch('玄武岩熔室',()=>{
  box(0,30,0,82,3.8,76,obsidian,stone);
  for(const s of signs){
   box(s*34,13,0,3,39,79,obsidian,stone);
   box(0,13,s*29.72,76,39,3,obsidian,stone);
   for(let i=0;i<40;i++){
    const x=rand(-37,37),y=rand(-1,28),r=rand(1.7,6.13);
    rock(x,y,s*26.6,r,rand(1.6,9),r,pick([obsidian,basalt,ironBlue]));
    rock(s*31.8,y,x,r,rand(2.6,12),r,pick([obsidian,basalt,ironBlue]))
   }
   for(let j=0;j<73;j++){
    const x=rand(-31,31),z=rand(-24,24),r=rand(.27,2.43);
    if(Math.abs(x)<22&&Math.abs(z)<16)continue;
    rock(x,rand(-2.71,-2),z,r,rand(.73,4.17),r,pick([obsidian,basalt,slateRock]))
   }
   for(let i=-2;i<=2;i++){
    const z=i*9.97;
    box(27.11*s,11,z,3.31,31,3.32,basalt,stone);
    for(const x of [26.213,26.482])box(s*x,11,z,.32,31,.96,bronze);
    for(const y of [.74,4,15.2,15.69,19.91,23.46])box(s*27.1,y,z,4.12,.28,4.15,ironBlue);
    beam(s*27.1,15.99,z,s*17.94,21.86,z,.92,ironBlue,base,8);
    beam(s*17.94,21.86,z,s*3.01,26.99,z,1.04,ironBlue,base,8);
    for(const h of [-1.16,1.16]){
     beam(s*26,16.86+h,z,s*17.9,21.86+h,z,.147,basalt);
     beam(s*17.9,21.86+h,z,s*3,27.11+h,z,.15,basalt)
    }
    for(let k=0;k<4;k++){
     const x=s*(16.31-2.9*k),y=22.4+k*.992;
     box(x,y,z,.36,2.54,2.29,bronze,base,0,0,-s*.33);
     orb(x,y-1.47,z,.16,.31,.16,apricot,unlit)
    }
   }
   for(const x of [3.21,13.56,22.6]){
    beam(x*s,25.63,-28,x*s,25.63,29,.66,ironBlue);
    for(let j=-5;j<=5;j++)cyl(x*s,25.63,5*j,.856,.856,.29,bronze,base,10,half)
   }
   for(const z of [-20.35,19.2]){
    for(const y of [2.4,4.17,14.1,16.9,20.27]){
     beam(s*3,y,z,s*31,y,z,.52,ironBlue,base,10);
     beam(s*3,y+.29,z+.41,s*31,y+.29,z+.41,.137,basalt,base,6);
     for(let j=0;j<6;j++)beam(s*(5.1+4.55*j),y,z,s*(5.45+4.55*j),y,z,.791,ironBlue,base,10)
     if(z>0){
      // The old steam mains turn back into the stone behind the door.
      beam(s*3,y,z,s*2.49,y,z+.57,.519,ironBlue,base,10);
      orb(s*3,y,z,.54,.54,.54,ironBlue,base,1);
      orb(s*2.49,y,z+.57,.55,.55,.55,ironBlue,base,1);
      beam(s*2.49,y,z+.57,s*2.49,y,28.32,.52,ironBlue,base,10);
      for(const k of [1.21,3.13])beam(s*2.49,y,z+k,s*2.49,y,z+k+.22,.59,bronze,base,10)
     }
    }
   }
   for(let i=0;i<4;i++){
    const x=15.38*s,z=-8.71+i*8.7;
    chain(x,12.9,z,1.13,.19);
    beam(x,13.97,z,x,26.15,z,.084,ironBlue,base,6);
    for(const y of [11.08,12.94]){
     disk(x,y,z,1.03,.22,bronze,base,8);
     disk(x,y+.14,z,1.1,.14,gold,base,8)
    }
    cyl(x,12.03,z,.772,.91,1.71,0xffca62,unlit,8);
    at(x,12.02,z,0,()=>spokes(8,()=>box(0,0,.842,.13,2,.14,obsidian)));
    cyl(x,13.55,z,.17,1.22,.99,ironBlue,base,8);
    glow(x,11.96,z,5.75,apricot,.57)
   }
   for(const z of [-5.46,8.41]){
    const x=23.74*s;
    disk(x,8,z,.656,22,ironBlue,base,10);
    for(let j=0;j<5;j++)disk(x,.98+j*3.72,z,.88,.211,0x465365,base,10);
    beam(x,13.88,z,s*17.27,13.88,z,.587,basalt);
    beam(s*17.27,13.88,z,s*17.27,22,z,.587,basalt);
    orb(s*17.27,13.88,z,.81,.85,.81,ironBlue,flat,1)
   }
  }
  for(let k=0;k<45;k++){
   const x=rand(-25,25),z=rand(-24,24);
   cyl(x,25.12,z,rand(.59,1.56),.02,rand(2.31,8),obsidian,flat,6)
  }
  // A dark furnace flue and a fan of cast brass fins frame the crown.
  disk(0,22.78,-18.81,5.81,12.91,basalt,stone,12);
  for(let i=0;i<4;i++)disk(0,18.77+i*2.6,-18.81,6.09,.42,bronze,base,12);
  for(let i=-6;i<=6;i++){
   const x=i*1.07,h=20.89-.083*x*x;
   cyl(x,h-2.98,-15.19,.51,.47,5.98,ironBlue,base,8);
   disk(x,h,-15.19,.614,.2,bronze,base,8);
   disk(x,h-.37,-15.19,.618,.14,apricot,unlit,8)
  }
 },scene,false);
 // Buckets of molten ore circulate on the upper chainway.
 const buckets=[];
 for(let i=0;i<5;i++){
  const pot=batch('運礦吊斗',()=>{
   chain(0,2.12,0,1.26,.121);
   beam(0,3.372,0,0,8.958,0,.074,ironBlue,base,6);
   cyl(0,0,0,1.213,.821,1.78,ironBlue,base,10);
   for(const [y,r] of [[-.78,.847],[.22,1.077],[.8,1.242]])disk(0,y,0,r+.04,.183,bronze,base,10);
   disk(0,.904,0,1.13,.074,apricot,unlit,10);
   for(const s of signs){
    beam(1.14*s,.239,0,0,2.22,0,.079,gold);
    bolt(s,.14,.566,.193)
   }
   spokes(10,j=>{
    if(j%2===0)at(0,.54,1.23,0,()=>rune(0,0,0,.24,whiteHot))
   })
  },scene,false);
  buckets.push(pot)
 }
 batch('環形軌道',()=>{
  hoop(0,21.28,0,10.32,.32,ironBlue,base,72);
  hoop(0,20.94,0,10.32,.118,bronze,base,72);
  spokes(12,()=>disk(0,24,10.32,.117,6.41,bronze,base,6))
 },scene,false);
 api.tick(t=>{
  for(let j=0;j<buckets.length;j++){
   const a=j*TAU/buckets.length+t*.136+.54,p=buckets[j];
   p.position.set(10.32*sin(a),12.17,10.32*cos(a));p.rotation.set(.052*sin(t+j),a,.074*sin(t*1.47+j),'YXZ')
  }
 })
}

function platform(){
 function deck(x,z,w,d){
  at(x,0,z,0,()=>{
   box(0,-.84,0,w+.12,1.11,d+.12,obsidian,stone);
   box(0,-.32,0,w+.16,.148,d+.16,bronze);
   box(0,-.18,0,w,.36,d,slateRock,floor);
   for(const s of signs){
    box(0,.021,s*(d*.5-.12),w,.042,.27,ironBlue);
    box(s*(w*.5-.12),.021,0,.27,.042,d,ironBlue);
    for(const u of [.26,.34]){
     box(0,.021,s*(d*.5-u),w-.47,.05,.033,gold);
     box(s*(w*.5-u),.021,0,.033,.05,d-.47,gold)
    }
    for(const k of signs){
     disk(s*(w*.5-.67),-1.81,k*(d*.5-.67),.71,3.12,ironBlue,base,8);
     disk(s*(w*.5-.67),-2.49,k*(d*.5-.67),.84,.27,bronze,base,8)
    }
   }
  })
 }
 function rail(x,z,angle,length,count){
  at(x,0,z,angle,()=>{
   box(0,.328,0,length,.103,.087,obsidian);
   box(0,.984,0,length,.132,.157,0x705041);
   box(0,1.056,0,length,.026,.076,gold);
   for(let j=0;j<=count;j++){
    const xx=length*j/count-length*.5;
    box(xx,.476,0,.173,1.14,.173,ironBlue);
    box(xx,.149,0,.362,.295,.362,obsidian);
    box(xx,.309,0,.331,.076,.331,ironBlue);
    disk(xx,1.058,0,.152,.082,bronze,base,8);
    if(!j||j===count)orb(xx,1.164,0,.109,.135,.109,gold)
   }
  })
 }
 function path(x,z,angle,w,d,n){
  at(x,0,z,angle,()=>{
   box(0,-.36,0,w-.3,.37,d,obsidian);
   for(let j=0;j<n;j++){
    const zz=d*(j+.5)/n-d*.5;
    box(0,-.098,zz,w-.2,.196,d/n-.019,j%2?0x303e53:0x323f54);
    for(const s of signs){
     disk(s*(w*.5-.56),.018,zz,.069,.032,ironBlue,base,6)
    }
   }
   for(const s of signs){
    box(s*(w*.5-.198),-.13,0,.39,.43,d,ironBlue);
    box(s*(w*.5-.869),.018,0,.046,.039,d,bronze);
    box(s*(w*.5-.98),.018,0,.026,.037,d,gold);
    for(const xx of [.19,1.17])box(s*(w*.5-xx),-.61,0,.23,.51,d,ironBlue);
   }
  })
 }
 batch('熔爐棧橋',()=>{
  deck(0,1.7,14.82,13.4);path(0,14.97,0,6.2,13.12,16);
  rail(0,-4.936,0,14.61,8);
  rail(0,21.42,0,6.12,4);
  for(const s of signs){
   path(9.87*s,1.7,half,4.93,4.94,6);
   deck(17*s,1.7,9.31,13.02);
   rail(5.213*s,8.326,0,4.211,2);
   rail(7.32*s,-2.786,half,4.234,2);
   rail(7.32*s,6.24,half,4.12,2);
   rail(9.85*s,-.688,0,4.94,3);
   rail(9.85*s,4.091,0,4.94,3);
   rail(12.407*s,-2.702,half,4.02,2);
   rail(12.407*s,6.127,half,3.94,2);
   rail(17*s,-4.71,0,9.147,5);
   rail(17*s,8.11,0,9.147,5);
   rail(21.56*s,1.7,half,12.85,7);
   rail(3.05*s,14.87,half,13.03,7);
   for(const z of [-3.9,7.21])for(const x of [6.24,13.37,20.64]){
    const a=x*s;
    box(a,.047,z,.717,.092,.725,obsidian,base,PI/4);
    box(a,.079,z,.612,.097,.603,bronze,base,PI/4);
    box(a,.121,z,.433,.039,.431,ironBlue,base,PI/4);
    disk(a,.164,z,.146,.118,gold,base,6)
   }
  }
  at(0,0,.13,0,()=>{
   for(const [r,c] of [[2.79,obsidian],[2.85,bronze],[3.83,gold],[3.94,bronze],[4.047,obsidian],[4.14,bronze]])
    hoop(0,.02,0,r,.037,c,base,64);
   spokes(36,i=>{
    box(0,.029,3.67,.13,.051,i%3===0?.63:.26,gold);
    if(i%3===0){
     box(0,.023,3.09,.3,.048,.3,obsidian,base,PI/4);
     box(0,.043,3.09,.178,.036,.178,apricot,unlit,PI/4);
    }
   })
  });
  for(const x of [-2.34,2.34]){
   box(x,.012,6.28,.075,.027,4.09,gold);
   for(let i=0;i<6;i++)box(x,.041,4.719+i*.65,.171,.065,.17,bronze,base,PI/4)
  }
  for(const [x,z] of [[-2.77,9.12],[2.77,9.12],[-2.77,19.34],[2.77,19.34],[-12.38,.04],[12.38,.04],[-12.38,3.38],[12.38,3.38]]){
   at(x,0,z,0,()=>{
    disk(0,.21,0,.46,.42,ironBlue,base,8);
    disk(0,.436,0,.487,.076,gold,base,8);
    disk(0,.911,0,.28,.921,obsidian,base,8);
    for(const h of [.62,1.16,1.32,1.78])disk(0,h,0,.366,.074,bronze,base,8);
    disk(0,1.561,0,.272,.39,whiteHot,unlit,8);
    spokes(6,()=>box(0,1.57,.277,.039,.511,.066,bronze));
    cyl(0,1.968,0,.065,.423,.34,ironBlue,base,6);
    orb(0,2.16,0,.058,.116,.058,apricot,unlit)
   });
   glow(x,1.56,z,2.52,apricot,.63);
   obstacle(x,z,.354,2.1)
  }
 },scene,false)
}
function exit(api){
 const z=20.77;
 batch('地牢回程門',()=>at(0,0,z,PI,()=>{
  for(const s of signs){
   box(s*1.93,.61,0,.74,1.28,.74,basalt,stone);
   box(s*1.93,1.281,0,.77,.125,.78,bronze);
   box(s*1.93,1.64,0,.45,.61,.45,obsidian);
   orb(s*1.93,2.29,0,.18,.27,.18,whiteHot,unlit);
   rune(s*1.93,.659,.394,.37);
   glow(s*1.93,2.27,0,2.96,fire,.67)
  }
  for(const [r,w,c,m] of [[1.83,.122,ironBlue,base],[1.67,.117,bronze,base],[1.56,.034,apricot,unlit]])
   ring(0,1.99,0,r,w,c,m);
  cyl(0,1.99,-.091,1.57,1.57,.136,obsidian,base,48,half);
  plane(0,.972,.194,1.7,.388,0xffffff,brassSign('沉鐘地牢'));
  for(let i=0;i<16;i++)at(0,1.99,0,0,()=>box(0,1.81,.123,.16,.16,.176,gold,base,0,0,.786),1,0,i*PI/8);
  face([[-.623,1.8],[-.461,1.929],[-.414,2.46],[-.21,2.693],[.21,2.693],[.414,2.46],[.461,1.929],[.623,1.8]],.116,gold,unlit);
  orb(0,1.718,.122,.102,.119,.089,apricot,unlit);
  ring(0,2.79,.108,.108,.033,gold,unlit,0,0,0,16);
  glow(0,2.14,.196,4.14,fire,.73)
 }),scene,false);
 const turn=batch('銅星',()=>{
  wheel(12,()=>rune(0,1.246,0,.153))
 },scene,false);
 turn.position.set(0,1.99,z-.101);turn.rotation.order='YXZ';turn.rotation.y=PI;
 api.tick(t=>turn.rotation.z=-t*.221);
 wall(0,z,4.33,.63,3.87);
 api.portal(0,z,'dungeon',3.42,[-8,-11.14,PI,.02])
}

// Ember motion begin
function dressEmber(model,role){
 const ore=role==='ore',smith=role==='smith';
 const mood={value:new T.Vector4()};
 const materials=new Map();
 model.traverse(o=>{
  if(o.isBone&&o.name==='Body')o.userData.emberMood=mood;
  if(!o.isSkinnedMesh)return;
  if(o.name==='OreProp'){o.visible=ore;return}
  if(o.name==='HammerProp'){o.visible=smith;return}
  const source=o.material;
  if(materials.has(source)){o.material=materials.get(source);return}
  const hand=o.name==='Hands',mat=source.clone();
  materials.set(source,mat);
  mat.customProgramCacheKey=()=>hand?'forge-hands':'forge-flames';
  mat.onBeforeCompile=(shader,gl)=>{
   source.onBeforeCompile(shader,gl);
   shader.uniforms.emberMood=mood;
   shader.uniforms.emberDye={value:ore?-1:smith?1:0};
   shader.vertexShader='varying vec3 home;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nhome=position;');
   shader.fragmentShader='varying vec3 home;uniform float emberDye;uniform vec4 emberMood;\n'+shader.fragmentShader.replace('#include <color_fragment>',hand?`
    #include <color_fragment>
    if(emberDye<-.5)diffuseColor.rgb=vec3(.79,.887,.993)*diffuseColor.r;`:`
    #include <color_fragment>
    vec3 c=diffuseColor.rgb;
    // Work in rest coordinates so dye and eye shapes stay registered
    // with the atlas when the lobes stretch or the body tilts.
    vec3 v=home;
    float warm=smoothstep(.47,.84,c.r)*(1.-smoothstep(.37,.68,c.b/max(.02,c.r)));
    float orange=clamp(c.g/max(c.r,.01),0.,1.);
    float coat=smoothstep(.13,.63,orange);
    float buckle=abs(v.x+.002)+abs(v.y+.239);
    warm*=mix(1.,smoothstep(.106,.12,buckle),smoothstep(.32,.38,v.z));
    if(emberDye<-.5){
     vec3 sky=mix(vec3(.203,.303,.948),vec3(.347,.682,1.06),coat);
     sky=mix(sky,vec3(.847,.957,1.),smoothstep(.61,.918,orange));
     c=mix(c,sky*max(c.r,.51),warm);
    }else if(emberDye>.5){
     vec3 rose=mix(vec3(1.065,.208,.151),vec3(1.067,.572,.33),coat);
     c=mix(c,rose*c.r,.89*warm);
    }
    // A little light gathers at the roots, trailing the breathing crest.
    c+=vec3(.039,.033,.024)*warm*smoothstep(.26,.72,v.y)*(1.2+emberMood.w);
    if(v.z>.155&&v.y>-.195&&v.y<.388){
     vec2 q=vec2(abs(v.x+.002),v.y);
     vec3 cream=emberDye<-.5?vec3(.974,.857,.723):vec3(1.,.803,.548);
     float patchDist=length((q-vec2(0.,.082))/vec2(.407,.256));
     float face=(1.-smoothstep(.656,1.14,patchDist))*smoothstep(.16,.298,v.z);
     vec2 eye=q-vec2(.182,.154);
     float fill=1.-smoothstep(.78,1.26,length(eye/vec2(.077,.1)));
     c=mix(c,cream,max(face,fill));
     float cheek=length((q-vec2(.275,.063))/vec2(.091,.072));
     c=mix(c,vec3(.991,.311,.22),.47*(1.-smoothstep(.02,1.,cheek)));

     float blink=clamp(emberMood.x+emberMood.z*.79,0.,1.);
     float bend=clamp(eye.x/.047,-1.,1.);
     vec2 e=vec2(eye.x,eye.y+blink*(bend*bend*.016+.004));
     float oval=length(e/vec2(.043,mix(.065,.008,blink)));
     float edge=min(.18,fwidth(oval)*.45+.018);
     vec3 cacao=mix(vec3(.251,.084,.038),vec3(.081,.022,.013),smoothstep(-.058,.033,e.y));
     float shine=length((e-vec2(-.008,.029*(1.-blink)))/vec2(.012,.0135-.01*blink));
     cacao=mix(cacao,vec3(1.,.969,.829),(1.-smoothstep(.82,1.09,shine))*(1.-blink));
     c=mix(c,cacao,1.-smoothstep(1.-edge,1.+edge,oval));
     if(emberDye==0.){
      // The waving keeper has an open, laughing mouth.
      vec2 m=vec2(v.x+.001,v.y-.083);
      c=mix(c,cream,1.-smoothstep(.076,.091,length(m)));
      float lip=m.y-.028-.008*pow(abs(m.x)*15.,2.);
      float d=max(lip, length(vec2(m.x,m.y-.026))-.063);
      vec3 smile=mix(vec3(.971,.227,.099),vec3(.539,.066,.022),smoothstep(-.021,-.015,m.y+.45*m.x*m.x*16.));
      c=mix(c,smile,1.-smoothstep(-.002,.003,d));
     }else{
      float sx=clamp(v.x,-.054,.054);
      float lip=length(vec2(v.x-sx,v.y-.089-4.95*sx*sx));
      c=mix(c,vec3(.798,.154,.054),1.-smoothstep(.005,.011,lip));
     }
     if(emberDye>.5){
      vec2 a=v.xy-vec2(.264,.061);
      a.y-=a.x*.42;
      float dust=1.-smoothstep(.39,1.1,length(a/vec2(.061,.033)));
      c=mix(c,vec3(.247,.074,.037),dust*(.43+.099*sin(372.*a.y+sin(a.x*233.))));
     }
    }
    diffuseColor.rgb=c;`).replace('#include <opaque_fragment>',`
     outgoingLight=mix(outgoingLight,diffuseColor.rgb,.61)+diffuseColor.rgb*(.136+.13*emberMood.w);
     #include <opaque_fragment>`)
  };
  o.material=mat
 })
}
function poseEmber(r,t,role,heat,pulse,work=0){
 const ore=role==='ore',wave=role==='bellows',smith=role==='smith';
 // The bellows and hammer have their own clocks. A response must work
 // even when it begins halfway through an idle loop.
 const u=t*TAU/6,h=clamp(heat,0,1.2);
 const ease=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
 const hello=ease(pulse/.32)*(1-ease((pulse-1.19)/.65));
 const beat=(pulse/.83)%1;
 const forge=smith&&pulse>=0&&pulse<2.49;
 const down=forge?(beat<.484?(beat/.484)**2:((1-beat)/.516)**2):0;
 const hit=forge?Math.exp(-Math.abs(beat-.484)*21):0;
 const jump=ore?.095*hello:wave?.165*hello:-.091*down;
 const tilt=ore?.138:wave?-.126:-.117;
 r.Body.position.set(.022*sin(2*u),.042*sin(3*u)+jump,.016*cos(2*u));
 r.Body.rotation.set(.032*sin(3*u-.29)+.135*down-.071*hello,.049*sin(2*u),tilt+.049*cos(2*u-.364)+.099*hello*tilt-.142*down,'YXZ');
 // Each lobe inherits the body, with a slower bend near the roots.
 // A delayed, lighter tip folds after the central tongue changes direction.
 const breeze=.061*sin(4*u)+.029*sin(7*u+.54)+.014*cos(13*u-.77);
 const pulseFire=.068*sin(5*u+.45)+.036*sin(9*u-.48)+.021*cos(14*u);
 const push=h*(wave?.29:.14)+.079*hello+.084*hit;
 r.FlameMid.rotation.set(.046*cos(4*u),0,breeze*(1+.55*h)+.081*down);
 r.FlameMid.scale.set(1-.19*pulseFire-.118*push,1+pulseFire+push,1-.227*pulseFire);
 r.FlameTip.rotation.set(.071*cos(4*u-.57),.061*sin(3*u),.161*sin(4*u-.64)+.09*sin(7*u-.47)+.049*cos(12*u)+.108*down);
 r.FlameTip.scale.set(1,1+.09*sin(5*u-.41)+.036*cos(12*u-.8)+.31*push,1);
 for(const s of [-1,1]){
  const tongue=r[s<0?'FlameL':'FlameR'];
  tongue.rotation.set(.081*sin(6*u+s),0,breeze+.137*sin(5*u+s*1.31)+s*.039*cos(11*u));
  tongue.scale.set(1,1+.112*sin(6*u+s*1.24)+.063*cos(11*u+s)+push*.64,1)
 }
 const L=r.HandL,R=r.HandR;
 const bob=.022*cos(u*3-.89);
 L.rotation.set(0,0,-.1);R.rotation.set(0,0,.1);
 r.Ore.scale.setScalar(ore?.887:.0001);
 r.Hammer.scale.setScalar(smith?1:.0001);
 r.Hammer.rotation.set(0,0,0);
 if(ore){
  const y=-.096+bob+.042*hello,z=.517+.131*hello;
  r.Ore.position.set(0,y,z);
  r.Ore.rotation.set(-.069+.039*sin(3*u),.105*sin(2*u),.046*cos(4*u));
  L.position.set(-.152,y-.037,z+.022);R.position.set(.152,y-.037,z+.022)
 }else if(wave){
  const flick=sin(8*u+.48)+.32*sin(13*u+.31);
  L.position.set(-.448-.039*flick,.13+.061*cos(8*u)+hello*.102,.25+.062*sin(4*u));
  L.rotation.z=.365*flick;
  R.position.set(.466,-.117+bob,.213+.033*cos(3*u))
 }else{
  L.position.set(-.421,-.12+bob+.095*down,.325);
  R.position.set(.414-.085*work,-.113+bob-.072*down,.356+.073*work+.078*down+.037*work*(1-down));
  R.rotation.set(0,-1.37*work,.1,'YXZ');
  // Ease out the idle sway just before impact. With the tilt of the
  // wrist and body, this puts the flat brass end square on the horn.
  const seat=ease((down-.45)/.55);
  r.Body.position.multiplyScalar(1-seat);r.Body.position.y-=.091*seat;
  const turn=r.Body.rotation;
  turn.set(turn.x*(1-seat)+.095*seat,turn.y*(1-seat),turn.z*(1-seat)-.123*seat,'YXZ');
  R.position.y-=bob*seat;
  r.Hammer.rotation.set(.101*down,.033*cos(2*u)*(1-seat),
   (.079*sin(3*u-.33)-.227*work)*(1-seat)-1.048*down)
 }
 const mood=r.Body.userData.emberMood;
 if(mood)mood.value.set(ease((cos(2*u+.34*sin(u))-.982)/.018),hello,hit,push+pulseFire)
 return down
}
// Ember motion end
const levels={ore:1.034,bellows:1.106,smith:1.093};
function forgeKeeper(api,x,y,z,scale,role,heat){
 // The painted model replaces the little flame only after the GLB and its
 // atlas are decoded. Keep the very same hit targets on a slow connection.
 const metal=role==='ore';
 const old=ember(api,x,y,z,scale,metal,heat);
 if(typeof mountCompanion!=='function')return ()=>{};
 const anchor=new T.Group();anchor.name='工坊精靈・'+role;scene.add(anchor);
 const sprite=mountCompanion('Ember',anchor,old.shell,m=>dressEmber(m,role));
 let last=-99,launchYaw=0;
 const phase=metal?1.77:role==='bellows'?3.04:.694;
 anchor.rotation.order='YXZ';
 anchor.scale.setScalar(levels[role]);
 api.tick((t,dt,p)=>{
  if(!sprite.ready)return;
  const sec=t+phase,pulse=t-last;
  const a=t*2.71+.67*x;
  anchor.position.set(x+.112*cos(a*.44),y+.085*sin(a)+.044*heat.value,z+.072*sin(a*.48));
  const dx=p.x-anchor.position.x,dz=p.z-anchor.position.z;
  const angle=Math.atan2(dx,dz);
  const f=anchor.userData.placed?1-Math.exp(-7*dt):1;
  anchor.userData.placed=true;
  anchor.rotation.y+=Math.atan2(sin(angle-anchor.rotation.y),cos(angle-anchor.rotation.y))*f;
  const look=clamp(Math.atan2(y-p.y-1.61,Math.max(.1,Math.hypot(dx,dz)))*.73,-.18,.47);
  anchor.rotation.x+=(look-anchor.rotation.x)*f;
  const rise=role==='smith'&&pulse<2.48?T.MathUtils.smoothstep(pulse,0,.32):0;
  const work=rise*(1-T.MathUtils.smoothstep(pulse,2.15,2.48));
  const down=poseEmber(sprite.rig,sec,role,heat.value,pulse,work);
  if(work){
   // Rise clear of the horn before turning in. Only the face of the
   // little hammer reaches the anvil, in time with all three blows.
   const swing=-1.367-launchYaw;
   if(pulse<2.15)anchor.rotation.y=launchYaw+Math.atan2(sin(swing),cos(swing))*rise;
   anchor.rotation.x*=1-work;
   anchor.position.x+=(3.193-anchor.position.x)*work;
   anchor.position.y+=(2.672+.093*(1-down)-anchor.position.y)*work;
   anchor.position.z+=(-.426-anchor.position.z)*work
  }
  old.sheen.position.copy(anchor.position);
  old.sheen.material.opacity=.31+.07*cos(a)+.119*heat.value
 });
 return ()=>{last=active.elapsed;launchYaw=anchor.rotation.y}
}
// Lightweight stand-in for the floating flame while its atlas loads.
function ember(api,x,y,z,scale,metal,heat){
 const palette=metal?[0x3c55b6,0x19b9db,0xf3ffff]:[0xd5300d,0xff8d1b,0xfff294];
 const shell=batch(metal?'星屑精靈':'爐火精靈',()=>{
  orb(0,-.043,0,.471,.448,.453,palette[1],unlit,1);
  orb(0,-.109,.055,.441,.361,.442,palette[2],unlit,1);
  for(const s of signs){
   orb(.204*s,-.101,.411,.075,.045,.042,metal?0x80e6fc:0xff864a,unlit,1);
   orb(s*.471,-.169,.05,.108,.129,.116,palette[1],unlit,1)
  }
  beam(-.068,-.075,.49,0,-.117,.497,.015,obsidian,unlit);
  beam(.068,-.075,.49,0,-.117,.497,.015,obsidian,unlit);
  hoop(0,-.318,0,.389,.041,0x37365e,unlit,20);
  box(0,-.32,.421,.153,.153,.055,0xffb843,unlit,0,0,PI/4);
  box(0,-.32,.456,.077,.077,.053,metal?ice:0xfffaf2,unlit,0,0,PI/4)
 },scene,false);
 const eyes=batch('煤晶眼',()=>{
  for(const s of signs){
   orb(.154*s,0,.46,.053,.092,.047,0x291426,unlit,1);
   orb(.14*s,.045,.504,.016,.022,.014,0xffffff,unlit,1)
  }
 },shell,false);
 eyes.position.y=.047;
 const crown=batch('星焰',()=>{
  for(let k=-1;k<=1;k++){
   const x=.231*k,y=.126,h=k?.571:1.012;
   const pts=[[x,y,.001,k?.202:.313],[x+.047*k,y+h*.31,-.031,k?.153:.275],[x-.082+.073*k,y+h*.61,-.047,k?.087:.128],[x+.108+.094*k,y+h,-.101,.004]];
   for(let j=1;j<pts.length;j++){
    const [a,b,c,d]=pts[j-1],[u,v,w,r]=pts[j];
    beam(a,b,c,u,v,w,d,j===1?palette[1]:palette[2],unlit,9,r)
   }
  }
  for(const s of signs)orb(.36*s,.728+s*.092,.108,.04,.079,.04,palette[1],unlit)
 },shell,false);
 const sheen=glow(x,y,z,3.45*scale,palette[1],.5);
 api.tick((t,dt,p)=>{
  if(!shell.visible)return;
  const a=t*2.71+.67*x,bob=.134*sin(a)+heat.value*.081;
  shell.position.set(x+.144*cos(a*.44),y+bob,z+.08*sin(a*.48));
  shell.rotation.y=Math.atan2(p.x-x,p.z-z);
  shell.rotation.z=.082*cos(a*.59);
  shell.scale.setScalar(scale);
  crown.rotation.z=.156*sin(a*1.27);
  crown.scale.y=1+.12*sin(t*5.71)+heat.value*.33;
  eyes.scale.y=.08+.92*clamp(29*(1-cos(.4*a)),0,1);
  sheen.position.copy(shell.position);sheen.material.opacity=.39+.11*cos(a)
 });
 return {shell,sheen}
}
function smithTools(){
 const blueprint=new T.MeshBasicMaterial({vertexColors:true,map:paint(288,224,c=>{
  c.fillStyle='#164253';c.fillRect(0,0,288,224);
  c.strokeStyle='#f1ce93';c.lineWidth=2;c.strokeRect(7,7,274,210);
  c.strokeStyle='#caece5';c.lineWidth=3;c.beginPath();
  c.moveTo(93,147);c.lineTo(193,147);c.lineTo(202,162);c.lineTo(84,162);c.closePath();
  c.moveTo(83,76);c.lineTo(144,40);c.lineTo(204,76);c.closePath();
  c.moveTo(92,76);c.lineTo(100,146);c.moveTo(196,76);c.lineTo(188,146);c.stroke();
  strokeCircle(c,144,32,9,'#c3ece1',3);compassStar(c,144,110,31,4,'#ffe199',.286);
  c.fillStyle='#89b1b9';
  for(let i=0;i<3;i++)c.fillRect(28,184+i*7,72-i*11,2);
  c.fillStyle='#f0cf8d';c.font='21px serif';c.fillText('✧',237,187)
 })});
 function hammer(x,y,z,a,size){
  at(x,y,z,a,()=>{
   disk(0,.39,0,.081,.78,brown,base,8);
   box(0,.816,0,.767,.251,.29,ironBlue);
   for(const s of signs){
    box(s*.331,.816,0,.066,.304,.367,bronze);
    box(s*.113,.814,.161,.059,.227,.033,gold)
   }
  },size,-.22,.101)
 }
 function crate(x,z,a,s){
  at(x,0,z,a,()=>{
   shadow(0,0,0,2.66,2.66);
   box(0,.594,0,1.53,1.18,1.24,brown);
   for(const n of signs){
    for(const h of [.127,1.06]){
     box(0,h,n*.616,1.56,.15,.146,bronze);
     box(n*.761,h,0,.136,.15,1.23,bronze)
    }
    box(0,.579,n*.639,1.73,.162,.112,rust,base,0,0,.63*n);
    for(const p of signs)box(.698*n,.609,.584*p,.173,1.26,.163,ironBlue)
   }
   for(let i=-2;i<=2;i++)box(.28*i,1.2,0,.254,.12,1.14,0x8c4640)
  },s);
  obstacle(x,z,.817*s,1.32*s)
 }
 function barrel(x,z,s){
  at(x,0,z,0,()=>{
   shadow(0,.023,0,1.82);
   cyl(0,.37,0,.651,.552,.74,brown,base,12);
   cyl(0,.977,0,.544,.651,.543,brown,base,12);
   for(const [y,r] of [[.135,.596],[.646,.677],[1.185,.612]])disk(0,y,0,r,.111,ironBlue,base,12);
   disk(0,1.287,0,.481,.055,obsidian,base,12);
   spokes(7,()=>hammer(0,.953,.321,rand(-.376,.384),rand(.83,1.32)))
  },s);
  obstacle(x,z,.662*s,2.28*s)
 }
 function bench(x,z){
  at(x,0,z,0,()=>{
   shadow(0,.051,0,5.74,2.33);
   box(0,1.091,0,4.91,.171,1.436,brown);
   box(0,1.073,.724,4.89,.139,.047,bronze);
   box(0,2.018,-.571,4.61,1.89,.201,brown);
   for(let j=-3;j<=3;j++){
    box(.579*j,2.106,-.462,.546,1.598,.074,rust);
    if(j%2===0)hammer(.562*j,1.638,-.352,0,1.07);
    else{
     ring(.573*j,2.12,-.337,.199,.052,ironBlue,base,0,0,0,10);
     beam(j*.573,2.119,-.346,.545*j,1.594,-.211,.057,bronze)
    }
   }
   for(const h of [1.341,2.937])box(0,h,-.464,4.91,.119,.23,bronze);
   for(const s of signs){
    for(const b of signs)box(s*2.11,.536,b*.524,.233,1.14,.224,ironBlue);
    box(s*2.28,2.038,-.574,.178,2.057,.198,ironBlue)
   }
   for(let i=0;i<3;i++)box(-1.976+i*.342,1.284,.17,.26,.19,.674,i%2?bronze:ironBlue);
   for(let j=0;j<2;j++)box(-1.821+j*.365,1.472,.17,.29,.19,.656,gold);
   // A partly rolled drawing of the lantern the player is about to forge.
   at(-.17,1.186,.169,-.116,()=>{
    plane(0,0,0,1.331,1.041,0xffffff,blueprint,0,-half);
    cyl(-.654,.049,0,.063,.063,1.031,0xfad18a,base,10,half);
    beam(.676,.034,-.47,.945,.039,.32,.031,scarlet,base,6);
    beam(.676,.034,-.47,.638,.031,-.582,.031,0xfbdd94,base,6,.003)
   });
   for(const side of signs){
    const x=side*.19+.199;
    ring(x,1.228,.499,.146,.025,gold,base,half,0,0,15);
    disk(x,1.216,.499,.134,.016,0x246574,base,14);
    beam(x+.129*side,1.241,.491,x+.206*side,1.255,.18,.019,bronze,base,6)
   }
   beam(.147,1.246,.502,.259,1.246,.502,.026,gold,base,6);
   disk(1.28,1.456,.12,.407,.546,ironBlue,base,10);
   disk(1.28,1.756,.12,.434,.086,bronze,base,10);
   for(let j=0;j<4;j++)beam(1.21+j*.087,1.69,.16,1.05+j*.233,2.18+.117*(j%2),.263,.047,bronze)
  });
  wall(x,z,4.938,1.514,3.01)
 }
 batch('矮人工作臺',()=>{
  for(const s of signs){
   bench(s*16,-3.17);
   crate(s*5.73,-2.81,.27*s,.97);
   crate(s*4.56,-3.39,0,.627);
   barrel(s*6.59,6.35,.824);
   crate(s*19.86,6.45,-.27*s,1.25);
   crate(s*18.06,6.65,.134*s,.85);
   barrel(s*14.43,6.46,.98);
   barrel(s*20.461,-3.16,.922);
   for(let i=0;i<37;i++){
    const x=rand(13.98,20.23);
    rock(s*x,.059,pick([-.761,5.523])+rand(-.64,.49),rand(.054,.123),rand(.056,.144),rand(.05,.167),pick([slateRock,basalt,bronze,obsidian]))
   }
   for(let i=0;i<13;i++){
    const z=rand(1.51,5.22);
    rock(s*rand(5.776,6.719),.051,z,.067,.074,.066,rand()>.81?gold:slateRock)
   }
  }
 },scene,false)
}
function mineCart(api,heat,state){
 const home=-17.97,z=1.72;
 batch('星鐵礦道',()=>{
  for(const s of signs)box(-17,.154,z+.851*s,8.9,.132,.125,bronze);
  for(let j=0;j<11;j++)box(-13.01-j*.79,.057,z,.373,.108,2.58,brown);
  for(const x of [-21.04]){
   box(x,.296,z,.278,.427,2.313,ironBlue);
   for(const s of signs)disk(x,.558,z+.87*s,.122,.111,bronze,base,6)
  }
 },scene,false);
 const wagon=batch('星鐵礦車',()=>{
  shadow(0,.181,0,5,3.423);
  box(0,.851,0,3.68,.261,2,ironBlue);
  for(let j=0;j<4;j++)box(0,1.026+j*.244,0,3.333+j*.12,.221,1.878+j*.091,j%2?rust:brown);
  for(const s of signs){
   box(0,1.88,1.11*s,3.92,.153,.139,bronze);
   box(1.912*s,1.878,0,.151,.152,2.34,bronze);
   for(const p of signs){
    box(s*1.74,1.41,p*1.101,.121,1.14,.128,ironBlue,base,0,0,-.18*s);
    box(s*.727,1.41,p*1.113,.134,1.091,.141,ironBlue);
    cyl(1.188*s,.591,.92*p,.432,.432,.24,obsidian,base,16,half);
    ring(1.188*s,.591,1.05*p,.388,.053,bronze,base,0,0,0,16);
    bolt(s*1.188,.591,1.136*p,.16);
   }
  }
  for(let j=0;j<50;j++){
   const x=rand(-1.54,1.54),z=rand(-.719,.719);
   rock(x,1.96+rand(0,.29)-.118*(Math.abs(x)+Math.abs(z)),z,rand(.33,.53),rand(.251,.551),rand(.27,.415),pick([0x223053,slateRock,obsidian,0x175a83]))
  }
  for(let i=0;i<16;i++){
   const x=rand(-1.51,1.51),z=rand(-.81,.726),h=rand(.265,.831);
   beam(x,1.937,z,x+.071,h+1.93,z+.088,.119,0x428abc,flat,5,.209);
   beam(x+.071,h+1.93,z+.088,x+.141,h+2.209,z+.142,.209,pick([ice,0x79ccff]),unlit,5,.002)
  }
  plane(2.011,1.39,0,1.723,.379,0xffffff,brassSign('星鐵礦車'),half)
 },scene,false);
 const ore=batch('隕鐵',()=>{
  orb(0,0,0,.428,.628,.417,0x428aca,flat);
  for(const a of [0,half])ring(0,0,0,.596,.026,ice,unlit,0,a,0,24);
  spokes(6,()=>rune(0,0,.417,.223,ice))
 },scene,false);
 const haloGem=glow(home,3.12,z,4.18,ice,.81);
 const caveLight=new T.PointLight(0x38a6ff,24,8.7);caveLight.position.set(home+.86,3.27,z);scene.add(caveLight);
 const offer=forgeKeeper(api,home+1.34,3.216,z+1.02,.773,'ore',heat);
 wall(home,z,4.12,2.37,2.72);
 let motion=12;
 api.tick((t,dt)=>{
  motion+=dt;
  const bounce=Math.exp(-motion*1.83)*sin(9.43*motion);
  wagon.position.set(home+bounce*.49,0,z);
   ore.position.set(home-.1,3.28+.144*sin(t*2.32)+.73*bounce,z-.42);
  ore.rotation.y=1.62*t;ore.rotation.z=.36*sin(t*2.31);
  haloGem.position.copy(ore.position);
  ore.visible=haloGem.visible=!state.ore;
  caveLight.intensity=23+5.2*sin(t*2.88)
 });
 api.action({x:home+1.03,z,y:3.94,r:3.85,done:()=>state.ore,
  label:()=>state.ore?'和星屑精靈打招呼':'收集星鐵',
  run(){
   offer();motion=0;api.burst(home+1.97,2.438,z,ice);
   if(state.ore){api.say(state.forged?'星屑精靈又把整輛車裝滿了。下一盞提燈會陪誰遠行呢？':'星鐵已經在鐵砧上等你了。');return}
   state.ore=true;api.set('ore',true);
   api.say('星屑精靈送了你一塊星鐵。'+(state.flame?'回到中央鐵砧，敲出屬於你的提燈。':'穿過中央廣場，到另一頭的風箱借火。'),4600)
  }
 })
}

function windchest(api,heat,state){
 const x=18.43,z=1.67;
 batch('熔爐風箱',()=>at(x,0,z,0,()=>{
  shadow(0,.083,0,5.7,4.9);
  box(0,.157,0,3.77,.309,3.259,obsidian);
  box(0,.366,0,3.64,.119,3.127,bronze);
  disk(0,.491,0,1.47,.173,brown,base,12);
  for(const s of signs){
   beam(0,.621,1.022*s,0,.639,2.115*s,.229,ironBlue);
   beam(0,.64,2.1*s,3.14,.63,2.1*s,.226,bronze);
   for(const k of signs){
    const xx=k*1.593,zz=s*1.329;
    box(xx,1.684,zz,.231,2.764,.234,ironBlue);
    for(const h of [.463,.691,2.726,2.95])box(xx,h,zz,.341,.139,.351,bronze);
    orb(xx,3.122,zz,.121,.18,.121,apricot,unlit);
   }
   box(0,2.679,1.315*s,3.43,.138,.195,bronze);
   box(1.59*s,2.679,0,.195,.138,2.77,bronze)
  }
  beam(0,.734,0,0,.76,-1.749,.384,bronze);
  beam(0,.76,-1.749,0,2.912,-1.749,.411,ironBlue);
  for(const h of [.65,1.29,2.44,2.89])disk(0,h,-1.749,.532,.122,bronze,base,10);
  cyl(0,3.346,-1.749,.739,.341,.891,bronze,base,10);
  disk(0,3.827,-1.749,.799,.151,gold,base,10);
  disk(0,3.923,-1.749,.676,.067,whiteHot,unlit,10);
  beam(-2.12,1.255,0,-1.414,1.255,0,.223,bronze);
  plane(-1.867,2.67,0,1.69,.371,0xffffff,brassSign('爐王風箱'),-half)
 }),scene,false);
 const bag=batch('風箱折皮',()=>{
  for(let j=0;j<5;j++){
   const h=j*.296;
   cyl(0,h+.074,0,1.429,1.19,.148,scarlet,flat,16);
   cyl(0,h+.222,0,1.19,1.429,.148,brown,flat,16);
   disk(0,h+.146,0,1.461,.042,bronze,base,16)
  }
 },scene,false);
 bag.position.set(x,.566,z);
 const press=batch('風箱踏板',()=>{
  disk(0,0,0,1.551,.16,brown,base,16);
  disk(0,.091,0,1.524,.062,bronze,base,16);
  disk(0,.171,0,1.331,.099,ironBlue,base,16);
  spokes(8,()=>disk(0,.263,1.186,.071,.095,gold,base,6));
  for(const s of signs){
   box(s*1.445,0,0,.267,.198,2.654,bronze);
   for(const q of signs)box(s*1.59,0,q*1.331,.439,.228,.438,gold)
  }
 },scene,false);
 const valve=batch('風閥',()=>{
  ring(0,0,0,.752,.109,gold,base,0,0,0,32);
  wheel(6,()=>{
   box(0,.42,0,.08,.687,.117,bronze);
   bolt(0,.755,.096,.071);
   cyl(0,.896,0,.072,.048,.276,brown,base,8)
  });
  bolt(0,0,0,.263,ironBlue);bolt(0,0,.143,.17,gold);rune(0,0,.219,.134,whiteHot)
 },scene,false);
 valve.position.set(x-2.19,1.22,z);valve.rotation.order='YXZ';valve.rotation.y=-half;
 const jet=batch('盛放火花',()=>{
  for(let i=0;i<45;i++){
   const a=rand(0,TAU),r=rand(.112,.954),h=rand(.09,2.58);
   orb(r*sin(a),h,r*cos(a),.04,.118,.051,pick([apricot,whiteHot,fire]),unlit)
  }
 },scene,false);
 jet.position.set(x,3.939,z-1.75);
 const shine=glow(x,4.12,z-1.75,4.33,fire,.79);
 const wave=forgeKeeper(api,x-2.08,3.42,z+1.1,.86,'bellows',heat);
 wall(x-.31,z,4.614,3.745,3.46);
 let pulse=9;
 api.tick((t,dt)=>{
  pulse+=dt;
  const strength=.92*clamp(1-pulse/3,0,1)**.28;
  heat.value=(state.flame?.28:0)+strength;
  const compression=.912+(.078+.333*strength)*sin((pulse%TAU)*6);
  press.position.set(x,.57+1.48*compression,z);
  bag.scale.y=compression;
  valve.rotation.z=.113*t+TAU*Math.min(1,pulse/1.34);
  jet.rotation.y=t*1.04;
  jet.scale.y=.357+.186*cos(t*4.47)+1.03*strength;
  shine.scale.setScalar(3.35+3.54*strength)
 });
 api.action({x:x-1.82,z,y:4.38,r:3.51,done:()=>state.flame,label:()=>state.flame?'再鼓一次風':'轉動風箱，向火精靈借火',
  run(){
   wave();pulse=0;api.burst(x,4.141,z-1.75,apricot);
   if(state.flame){api.say('齒輪轉快了，熔星爐的火光也跟著亮了起來。');return}
   state.flame=true;api.set('flame',true);
   api.say('火精靈分了你一點火苗。'+(state.ore?'星鐵正等著你，到中央鐵砧鍛造提燈吧。':'過橋到另一頭，向礦車旁的精靈取星鐵。'),4600)
  }
 })
}
function smithy(api,heat,state){
 const x=.15,z=.13,pivot=-2.608,hy=2.88;
 batch('星火砧',()=>{
  shadow(x,.074,z,6.77,4.72);
  for(const [r,y,h,c] of [[2.067,.202,.326,obsidian],[1.839,.404,.114,bronze],[1.573,.497,.09,ironBlue]])disk(x,y,z,r,h,c,base,12);
  hoop(x,.378,z,1.944,.037,apricot,unlit,36);
  at(x,0,z,0,()=>{
   const outline=[[-1.431,.561],[1.376,.561],[.969,.838],[.596,.953],[.564,1.241],[1.19,1.531],[1.721,1.611],[2.181,1.875],[2.402,2.073],[-1.638,2.073],[-1.638,1.656],[-.841,1.541],[-.562,1.248],[-.564,.954],[-1.046,.819]];
   face(outline,-.546,ironBlue,base,1.092);
   box(0,.637,0,2.946,.236,1.347,bronze);
   box(-.133,2.069,0,3.13,.126,1.316,slateRock);
   for(const s of signs){
    box(-.141,1.944,s*.568,2.962,.132,.101,bronze);
    box(-.11,1.319,s*.583,.759,.751,.125,bronze,base,0,0,.786);
    box(-.11,1.318,s*.654,.548,.548,.07,obsidian,base,0,0,.786);
    for(const u of [-1.189,-.77,.761,1.113])bolt(u,1.79,.594,.082)
   }
   rune(-.106,1.326,.704,.319);
   rune(-.106,1.326,-.704,.319);
   pool(0,2.143,0,2.24,fire)
  });
  disk(pivot,.257,z,.842,.51,ironBlue,base,8);
  disk(pivot,.55,z,.898,.116,bronze,base,8);
  for(const s of signs){
   box(pivot,1.734,z+.571*s,.736,2.318,.333,ironBlue);
   for(const y of [.814,2.473,2.974])box(pivot,y,z+.571*s,.888,.161,.441,bronze);
   for(const p of signs)beam(pivot+p*.63,.644,z+.55*s,pivot,2.46,z+.55*s,.087,gold)
  }
  cyl(pivot,hy,z,.502,.504,1.88,bronze,base,12,half);
  cyl(pivot,hy,z,.334,.334,2.04,ironBlue,base,8,half);
  box(pivot,hy,1.191,.306,.306,.134,gold,base,0,0,.786)
 },scene,false);
 obstacle(x,z,1.82,2.396);obstacle(pivot,z,.891,3.36);
 const arm=batch('鍛星落槌',()=>{
  const length=x-pivot;
  box(length*.5,0,0,length,.341,.39,brown);
  box(length*.5,.169,0,length,.098,.421,bronze);
  for(let j=0;j<5;j++)box(.49+j*.328,0,0,.076,.443,.482,gold);
  box(length,0,0,1.097,.9,1.06,ironBlue);
  for(const s of signs){
   box(length,s*.428,0,1.256,.148,1.168,bronze);
   box(length,s*.508,0,1.176,.069,1.063,gold);
   box(length,s*.556,0,1.099,.062,.95,obsidian);
   box(length,0,.551*s,.58,.58,.132,bronze,base,0,0,.786);
   box(length,0,.626*s,.412,.412,.09,obsidian,base,0,0,.786);
   rune(length,0,.686*s,.262,whiteHot)
  }
 },scene,false);
 arm.position.set(pivot,hy,z);
 const ore=batch('赤鐵',()=>{
  box(0,0,0,.819,.162,.471,whiteHot,unlit);
  for(const s of signs)box(.326*s,0,0,.147,.173,.491,apricot,unlit)
 },scene,false);ore.position.set(x,2.212,z);
 const incandescence=glow(x,2.362,z,2.89,fire,.76);
 const nova=batch('鍛造星芒',()=>{
  for(let j=0;j<3;j++)ring(0,0,0,.461+j*.111,.022,j===1?ice:whiteHot,unlit,.38+j,0,.61*j,36);
  for(const a of [0,half])at(0,0,0,a,()=>{
   const star=[];for(let k=0;k<16;k++){
    const r=k%2?.102:k%4?.267:.422;
    star.push([r*cos(k*PI/8),r*sin(k*PI/8)])
   }
   face(star,0,whiteHot,unlit)
  })
 },scene,false);
 const flash=new T.PointLight(0xffa049,0,7.6);flash.position.set(x,3.14,z+.76);scene.add(flash);
 const strike=forgeKeeper(api,3.74,2.079,z+.498,.863,'smith',heat);
 let elapsed=20,strokes=3;
 api.tick((t,dt)=>{
  elapsed+=dt;
  const interval=.83,u=clamp(elapsed/interval,0,3);
  const phase=u%1,dip=Math.min(1,phase/.484)**2;
  const lift=phase<.484?1-dip:1-(1-(phase-.484)/.516)**2;
  arm.rotation.z=(.61+.026*sin(t*2.48))*lift;
  if(strokes<3&&u>=strokes+.484){
   strokes++;
   api.burst(x,2.347,z+.179,strokes===3?whiteHot:apricot);
   if(strokes===3)api.burst(x,2.613,z+.279,ice);
   flash.intensity=62
  }
  flash.intensity*=Math.exp(-dt*4.89);
  ore.visible=state.ore&&(!state.forged||strokes<3);
  const active=state.forged&&elapsed>2.27&&elapsed<5.54;
  incandescence.visible=ore.visible||active;
  incandescence.position.set(x,2.366,z);
  incandescence.scale.setScalar(2.87+flash.intensity*.061);
  nova.visible=active;
  if(active){
   const p=(elapsed-2.27)/3.27;
   nova.position.set(x+1.19*Math.sqrt(p),2.413+2.91*Math.sqrt(p),z+.714*Math.sqrt(p));
   nova.scale.setScalar(1.372*(1-(2*p-1)**4));nova.rotation.y=3.54*t;
   incandescence.position.copy(nova.position)
  }
 });
 api.action({x,z,y:3.71,r:4.13,done:()=>state.forged,
  label:()=>elapsed<2.48?'落槌鍛造中':state.forged?'再看一次鍛造星芒':state.ore&&state.flame?'鍛造星火提燈':'查看鐵砧　·　備料 '+(+state.ore + +state.flame)+' / 2',
  run(){
   if(elapsed<2.48)return;
   if(!state.ore||!state.flame){
    const hint=!state.ore&&!state.flame?'到礦車取一塊星鐵，再到另一側的風箱借火。':!state.ore?'到礦車找藍色的星屑精靈，帶回一塊星鐵。':'還差一點火，到另一側的風箱借火吧。';
    api.say(hint,4700);return
   }
   strike();elapsed=0;strokes=0;
   if(!state.forged){
    state.forged=true;api.set('forged',true);
    api.say('星火提燈認得你了。它會一路跟著你，按 L 就能收起或喚回。',6000)
   }else api.say('爐王再為你敲出一顆小小的星星。')
  }
 })
}

function workshop(api){
 const heat={value:0};magma(api,heat);ash(api,heat);kiln(api,heat);
 stoneworks(api);gearbox(api,heat);platform();exit(api);smithTools();
 const forged=api.get('forged',false),state={forged,ore:forged||api.get('ore',false),flame:forged||api.get('flame',false)};
 mineCart(api,heat,state);windchest(api,heat,state);smithy(api,heat,state)
}
registerZone({id:'forge',name:'熔星工坊',
 viewpoints:{ore:[-14.26,3.19,-1.383,-.606],bellows:[13.97,3.5,1.273,-.649],get smith(){return camera.aspect<.86?[-.95,4.026,.898,-.163]:[3,2.93,.123,-.235]}},
 paths:[[0,13.4,6.2,16.2],[0,1.7,14.8,13.4],[0,1.7,39.6,4.8],[-17,1.7,9.3,13],[17,1.7,9.3,13]],spawn:[.35,14.1,0,-.126],fog:[0x1c2a44,.0204],light:[0x89cffc,2.35,0xb55551,0xffc58e,1.73],build:workshop});
})();

