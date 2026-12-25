'use strict';
(()=>{
const {sin,cos}=Math,deg=PI/180,turn=PI/2,rise=6.6,high=rise*3;
const sides=[-1,1],amber=0xffae38,warm=0xffecaa,mist=0x99ffef,brass=0xc59049,copper=0x986049;
const ink=0x182139,deep=0x142945,peacock=0x206373,pearl=0xfff7d6;
function each(n,fn){for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>fn(i))}
function disc(x,y,z,r,h,c,m=base,n=16){cyl(x,y,z,r,r,h,c,m,n)}
function hoop(x,y,z,r,t,c,m=base,n=64){ring(x,y,z,r,t,c,m,PI/2,0,0,n)}
function glint(x,y,z,s,c=warm){
 at(x,y,z,0,()=>face([[0,s],[-.16*s,.16*s],[-.71*s,0],[-.16*s,-.16*s],[0,-s],[.16*s,-.16*s],[.71*s,0],[.16*s,.16*s]],0,c,unlit))
}
function polar(a,y,r){return [r*sin(a),y,r*cos(a)]}
function segment(a,b,y1,y2,r,t,c,m=base,n=6){beam(...polar(a,y1,r),...polar(b,y2,r),t,c,m,n)}
// All three staircases occupy separate angular sectors. The landings and the
// fourth-storey bridge have disjoint footprints so ground, rays and navigation
// all agree about which flight is directly beneath the traveller.
function level(a){
 let h=0;
 for(let k=0;k<3;k++)h+=rise*clamp((a-k*turn-15*deg)/(60*deg),0,1);
 return h
}
function height(x,z){
 if(x*x+z*z<7.1**2||x<0&&Math.abs(z)<3.36&&x> -13.9)return high;
 let a=Math.atan2(x,z);
 if(a< -PI/4)a+=TAU;
 return level(a)
}
function routes(){
 const paths=[];
 for(let i=-18;i<=282;i+=1.5){
  const a=i*deg,w=7.57/(Math.abs(sin(a))+Math.abs(cos(a)));
  paths.push([18*sin(a),18*cos(a),w,w])
 }
 paths.push([-10.45,0,9.6,5.82]);
 for(let j=-6;j<=6;j++){
  const w=2*Math.sqrt(6.9**2-(Math.abs(j)+.52)**2);
  paths.push([0,j,w,1.06])
 }
 return paths
}
function heavens(api,power){
 const night=new T.Mesh(new T.SphereGeometry(233,60,36),new T.ShaderMaterial({
  uniforms:{time:clockUniform,power},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+`
   uniform float time,power; varying vec3 dir;
   vec3 points(vec2 uv,float freq){
    vec2 i=floor(uv*freq),q=fract(uv*freq)-.5;
    float k=hash(i);q+=vec2(hash(i*.24),hash(i*.41))*.54-.27;
    vec3 tint=mix(vec3(.42,.73,1.),vec3(1.,.83,.57),fract(k*49.7));
    float s=.25+.75*sin(k*3.9+time*.54)*sin(time*1.2+i.x);
    float spot=(1.-smoothstep(.007,.078,length(q)))+.14*exp(-14.*length(q));
    if(k>.994)spot+=exp(-45.*min(abs(q.x),abs(q.y)))*exp(-6.*length(q));
    return tint*spot*smoothstep(.86,.977,k)*(.8+.72*s);
   }
   void main(){
    vec3 d=normalize(dir);
    float angle=atan(d.x,d.z);
    vec2 uv=vec2(angle,asin(d.y));
    float sunset=exp(-5.6*abs(d.y+.09));
    vec3 col=mix(vec3(.068,.066,.198),vec3(.31,.33,.64),1.-smoothstep(-.2,.8,d.y));
    col+=vec3(.52,.21,.17)*sunset;
    vec2 st=vec2(d.x*3.+d.y,d.z*3.+d.y);
    float lanes=exp(-4.9*abs(dot(d,normalize(vec3(.42,1.,-.36)))));
    float wisps=fbm(st*1.6+time*.003);
    col+=vec3(.37,.31,.54)*lanes*wisps;
    col=mix(col,vec3(.085,.098,.28),smoothstep(.49,.69,wisps)*.71);
    float curtain=d.y-.21-.096*sin(angle*5.+time*.14)-.072*cos(angle*11.-time*.27);
    float ripple=noise(vec2(angle*42.+time*.23,d.y*1.8));
    col+=vec3(.11,.83,.57)*exp(-abs(curtain)*6.1)*(.41+.59*ripple)*(.36+.48*power);
    col+=vec3(.21,.08,.44)*exp(-abs(curtain-.14)*7.)*ripple;
    col+=(points(uv,61.)+.67*points(uv,154.))*smoothstep(-.18,.1,d.y);
    float r=length(d-normalize(vec3(-.72,.28,-1.)));
    col+=vec3(.72,.45,.19)*(.51*exp(-6.*r)+.72*exp(-70.*abs(r-.092)));
    col=mix(col,vec3(1.,.94,.74)*(.87+.22*noise(uv*110.)),1.-smoothstep(.087,.09,r));
    float sea=1.-smoothstep(-.58,-.06,d.y);
    vec2 v=d.xz/max(.051,-d.y);
    float w=fbm(v*2.4+vec2(time*.013,0.));
    col=mix(col,mix(vec3(.19,.21,.42),vec3(.91,.63,.61),smoothstep(.28,.68,w)),sea);
    gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`
 }));
 night.position.y=12;night.renderOrder=-20;scene.add(night);
 const spaceMaterial=new T.MeshBasicMaterial({vertexColors:true,fog:false});
 batch('雲海鐘樓',()=>{
  for(let i=0;i<42;i++){
   const a=TAU*i/42,h=rand(-8,14),r=rand(38,97);
   at(r*sin(a),h,r*cos(a),a,()=>{
    const w=rand(1.26,3.74),n=rand(4,13),c=pick([0x302c51,0x24274f,0x282341]);
    cyl(0,-30,0,w,w*1.46,60,c,base,9);
    for(const h of [-.1,-1.3,-6,-13])disc(0,h,0,w*1.12,.3,0x766384,base,9);
    cyl(0,n*.49,0,.016,w*1.26,n,0x25214d,base,9);
    orb(0,n+.23,0,.15,.41,.15,0xffc05c,spaceMaterial);
    each(9,j=>{
     if(j%2!==0)for(let k=0;k<3;k++)box(0,-2.81-3.94*k,.965*w,w*.18,1.44,.19,pick([0xffb451,0x684854,0xffd69c]),unlit);
    });
    for(let i=0;i<3;i++){
     orb(rand(-7,7),rand(-24,-16),rand(-6,6),rand(5,19),rand(3,8),rand(7,17),pick([0x6b5c8e,0x6e68a2,0x5e5a88]),flat,1,a);
    }
   })
  }
 },scene,false);
 const stars=[],dust=[];
 for(let i=0;i<1600;i++)stars.push(rand(-24,24),rand(-8,42),rand(-24,24));
 for(let i=0;i<360;i++)dust.push(rand(-4,4),rand(-.62,.62),rand(-4,4));
 const spawn=(a,size,c)=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
  const pts=new T.Points(geo,new T.PointsMaterial({color:c,size,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(pts);return pts
 };
 const flecks=spawn(stars,.33,0xffdb89),veil=spawn(dust,.25,0xaafcff);
 api.tick(t=>{
  flecks.rotation.y=.018*t;flecks.position.y=.52*sin(t*.58);
  veil.position.y=high+.73+.35*sin(t*.71);veil.rotation.y=t*.29;
 })
}
function dome(){
 const pane=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide});
 batch('琉璃星穹',()=>{
  const glass=new T.SphereGeometry(1,72,18,0,TAU,0,PI/2);
  b.emit(glass,matrix(0,24,0,25.1,20.2,25.1,0,0,0),0x6193e4,pane);
  const tube=new T.CylinderGeometry(25,25,62,72,1,true);
  b.emit(tube,matrix(0,-7,0,1,1,1,0,0,0),0x84aefa,pane);
  for(const [y,r,w,c] of [[-1.3,24.8,.24,ink],[6.1,24.8,.18,brass],[13.3,24.8,.18,brass],[20,24.8,.23,ink],[20.25,24.7,.061,brass],[23.52,24.82,.36,peacock],[24,24.74,.14,brass],[24.47,24.84,.21,copper]])
   hoop(0,y,0,r,w,c,base,96);
  each(24,j=>{
   const color=j%3===0?brass:ink;
   disc(0,-5,24.7,j%3===0?.285:.16,59,color,base,8);
   if(j%3===0)for(const s of sides)disc(.23*s,-5,24.59,.066,59,brass,base,6);
   for(const y of [-1.2,6.1,13.3,20,23.7]){
    disc(0,y,24.7,.46,.38,peacock,base,8);
    disc(0,y+.22,24.7,.48,.11,brass,base,8);
    box(0,y,24.27,.46,.46,.17,brass,base,0,0,PI/4);
    box(0,y,24.14,.28,.28,.08,0xffd68a,unlit,0,0,PI/4);
   }
   const xyz=t=>[0,24+20.1*sin(t),24.9*cos(t)];
   for(let i=0;i<14;i++){
    const a=i*PI/30,v=(i+1)*PI/30;
    beam(...xyz(a),...xyz(v),j%3===0?.206:.107,color,base,7);
    if(j%3===0){
     for(const s of sides)beam(s*.29,xyz(a)[1],xyz(a)[2],s*.29,xyz(v)[1],xyz(v)[2],.053,ink)
    }
   }
   at(0,0,0,PI/24,()=>{
    for(const s of sides){
     beam(s*3.26,19.9,24.43,s*2.31,21.56,24.43,.087,brass);
     beam(s*2.31,21.56,24.43,0,23.48,24.51,.087,brass);
     beam(s*3.26,19.9,24.43,s*.04,21.42,24.43,.042,peacock);
    }
    ring(0,22,24.43,.84,.069,0xca8f4e,base,0,0,0,16);
    glint(0,22,24.34,.52);
   })
  });
  for(const angle of [12,28,42,53,66,75,84]){
   const a=angle*deg;hoop(0,24+19.96*sin(a),0,24.76*cos(a),.114,brass,base,96)
  }
  disc(0,44,0,3,.37,peacock,base,32);
  hoop(0,43.8,0,2.87,.14,brass);hoop(0,43.71,0,2.36,.034,warm,unlit);
  orb(0,43.28,0,1.61,1.49,1.61,0xffdf93,unlit,1);
  each(12,()=>{
   beam(0,39.95,10.21,0,34.6,10.21,.033,brass);
   orb(0,34.52,10.21,.21,.5,.21,0xffe096,unlit);
   ring(0,34.52,10.21,.66,.063,brass,base,0,0,0,18);
  });
  glow(0,42.36,0,10,amber,.7)
 },scene,false)
}


function deck(){
 // Wedge extrusions avoid cracks on the radius of the curved stair runs.
 const wedgeGeo=new Map();
 function wedge(a,w,r0,r1,y0,y1,c,m=base){
  const key=[w.toFixed(5),r0,r1,(y1-y0).toFixed(4)].join(',');
  if(!wedgeGeo.has(key)){
   const s=sin(w*.5),l=cos(w*.5),h=y1-y0,vertices=[];
   const pts=[];
   for(const y of [0,h])for(const r of [r0,r1])for(const sign of sides)pts.push([sign*s*r,y,l*r]);
   for(const indices of [[0,1,2],[2,1,3],[4,6,5],[6,7,5],[1,0,5],[0,4,5],[2,3,6],[6,3,7],[0,2,4],[4,2,6],[3,1,7],[7,1,5]])
    for(const i of indices)vertices.push(...pts[i]);
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
   wedgeGeo.set(key,geometry)
  }
  b.emit(wedgeGeo.get(key),matrix(0,y0,0,1,1,1,0,a,0),c,m)
 }
 function baluster(x,y,z,lamp=false){
  at(x,y,z,0,()=>{
   const w=lamp?.133:.069;
   disc(0,.49,0,w,.98,peacock,base,8);
   disc(0,.079,0,w*1.92,.158,copper,base,8);
   disc(0,.87,0,w*1.5,.11,brass,base,8);
   orb(0,1.05,0,w*1.45,.14,w*1.45,brass);
   if(lamp){
    disc(0,1.15,0,.27,.11,ink,base,6);
    disc(0,1.24,0,.32,.088,brass,base,6);
    orb(0,1.52,0,.29,.33,.29,0xffe8a4,unlit,1);
    each(6,()=>beam(0,1.23,.26,0,1.8,.26,.024,copper,base,4));
    cyl(0,1.93,0,.031,.34,.27,ink,base,6);
    disc(0,1.8,0,.345,.06,brass,base,6);
    orb(0,2.11,0,.072,.155,.072,warm,unlit);
    glow(0,1.51,.23,3.11,amber,.66)
   }
  })
 }
 function window(a){return a>257.55*deg&&a<282.45*deg}
 batch('赤金旋梯',()=>{
  const step=1.5*deg;
  for(let i=-15;i<190;i++){
   const a=i*step,v=a+step,m=a+step*.5;
   const y=level(a),top=level(v),h=(top+y)/2;
   const climb=top-y>.01;
   wedge(m,step,13.94,22.1,h-.84,h-.14,ink);
   wedge(m,step*.995,14,22,h-.18,h-.01,i%2?0x535269:0x645a70);
   wedge(m,step*.985,15.87,20.1,h-.046,h+.005,i%2?0x314466:0x384966);
   for(const r of [15.49,15.78,20.18,20.46])wedge(m,step,r-.041,r+.041,h-.043,h+.016,brass);
   for(const r of [14.1,21.96]){
    segment(a,v,y-.62,top-.62,r,.092,brass);
    if(r<16&&window(m))continue;
    segment(a,v,y+1,top+1,r,.068,brass);
    segment(a,v,y+.29,top+.29,r,.031,peacock);
   }
   if(climb){
    at(0,h,0,a,()=>{
     box(0,-.01,18,.044,.051,8.05,brass);
     if(i%5===0)for(const s of sides)for(const gap of [0,.17])
       box(gap,.038,18+s*.19,.047,.02,.456,0xffdb8c,unlit,-s*.74)
    })
   }else if(i%4===0){
    at(0,h,0,a,()=>{
     for(const r of [15.23,20.77]){
      box(0,.021,r,.32,.031,.32,brass,base,PI/4);
      box(0,.047,r,.14,.023,.14,warm,unlit,PI/4)
     }
    })
   }
   if(i%5===0){
    for(const r of [14.1,21.96]){
     if(r<16&&window(a))continue;
     const lamp=i%20===10;
     baluster(...polar(a,y,r),lamp);
     if(lamp)obstacle(r*sin(a),r*cos(a),.28,y+2.2,y+.93)
    }
   }
   if(i%10===0){
    at(0,h,0,a,()=>{
     beam(0,-.49,14.11,0,-.49,24.73,.242,brass);
     beam(0,-.6,14.71,0,-5.37,24.63,.26,peacock);
     beam(0,-.7,17,0,-5.4,24.63,.102,brass);
     ring(0,-1.39,14.02,.64,.084,copper,base,0,0,0,18);
     glint(0,-1.37,13.99,.39)
    })
   }
  }
  for(const [a,y] of [[-22.5*deg,0],[285*deg,high]]){
   at(0,y,0,a,()=>{
    for(const r of [14.1,16.04,17.99,19.95,21.96])baluster(0,0,r);
    beam(0,1,14.1,0,1,21.96,.07,brass);
    beam(0,.29,14.1,0,.29,21.96,.036,peacock)
   })
  }
  // Glass-bottom bridge to the summit table.
  const pane=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  box(-10.14,high-.077,0,7.85,.144,5.91,0x528fe1,pane);
  for(let i=0;i<=8;i++)box(-6.28-i*.96,high-.168,0,.076,.29,5.95,copper);
  for(const s of sides){
   box(-10.16,high-.15,s*2.91,7.73,.31,.23,brass);
   box(-10.16,high-.088,s*1.32,7.71,.14,.073,brass);
   box(-10.16,high+1,s*2.91,7.73,.14,.14,brass);
   box(-10.16,high+.31,s*2.91,7.73,.054,.054,peacock);
   for(let i=0;i<=4;i++)baluster(-6.28-i*1.92,high,s*2.91,i===0);
  }
  disc(0,high-.54,0,6.94,1.01,peacock,base,72);
  disc(0,high-.09,0,6.88,.18,ink,base,72);
  for(const r of [5.63,5.88,6.63,6.94])hoop(0,high-.026,0,r,.054,brass);
  for(let j=0;j<60;j++){
   const a=j*TAU/60,v=(j+1)*TAU/60;
   if(Math.abs(j-45)<4.1)continue;
   if(j%3===0)baluster(...polar(a,high,6.74),j%12===0);
   segment(a,v,high+.98,high+.98,6.74,.072,brass);
   segment(a,v,high+.29,high+.29,6.74,.035,peacock)
  }
  at(0,high+.005,0,0,()=>inlay(0,0,0,5.36));
  for(const [r,y,w,c] of [[7.04,high-.32,.082,brass],[7,high-.84,.131,brass],[6.3,high-1.14,.076,amber],[4.5,high-1.46,.197,brass]])hoop(0,y,0,r,w,c);
  cyl(0,high-1.16,0,6.87,3.4,.55,ink,base,48);
  each(24,()=>{
   box(0,high-1.23,5.4,.29,.29,2.71,brass,base,0,-.18);
   orb(0,high-.62,6.94,.111,.156,.12,warm,unlit)
  })
 },scene,false);
 for(const g of wedgeGeo.values())g.dispose()
}
function planetMaterial(kind){
 const vertexShader=`
 varying vec3 p,n,viewDir;
 void main(){
  p=normalize(position);n=normalize(normalMatrix*normal);
  vec4 loc=modelViewMatrix*vec4(position,1.);
  viewDir=normalize(-loc.xyz);gl_Position=projectionMatrix*loc;
 }`;
 const body=[
 `float clouds=fbm(p.xy*3.8+p.z*1.11+vec2(t*.086,t*.012));
   float plume=fbm(p.yz*8.9+p.x*2.8+t*.026);
   vec3 col=mix(vec3(1.,.22,.024),vec3(1.,.91,.22),smoothstep(.3,.77,clouds*.64+.35*plume));
   col=mix(col,vec3(1.,.94,.65),rim*.87);`,
 `float clouds=fbm(p.xy*2.6+p.z*2.1);
   float land=fbm(p.xy*4.5-p.z+vec2(-1.1,2.9));
   vec3 col=mix(vec3(.01,.15,.44),vec3(.025,.59,.72),clouds);
   col=mix(col,vec3(.22,.59,.40),smoothstep(.48,.52,land));
   col=mix(col,vec3(.81,.74,.38),smoothstep(.58,.71,land));
   col=mix(col,vec3(.93,.95,1.),smoothstep(.58,.73,clouds)*.81);
   col=col*shade+rim*vec3(.26,.71,.98);`,
 `float clouds=fbm(p.xz*3.6+p.y);
   float v=p.y+.061*clouds;
   vec3 col=mix(vec3(.55,.16,.16),vec3(.95,.63,.35),.5+.5*sin(v*28.+5.*clouds));
   col+=vec3(.13,.093,.051)*sin(v*98.+.8)+vec3(.25,.25,.21)*smoothstep(.5,.86,sin(v*19.));
   col=col*shade+rim*vec3(.53,.36,.2);`,
 `float cells=fbm(p.xy*4.67+p.z);
   vec3 col=mix(vec3(.17,.039,.44),vec3(.93,.36,.74),smoothstep(.21,.75,cells));
   col=col*shade+rim*vec3(.52,.144,.53);`
 ][kind];
 return new T.ShaderMaterial({uniforms:{t:clockUniform},vertexShader,fragmentShader:noiseGLSL+`
  varying vec3 p,n,viewDir;uniform float t;
  void main(){
   float rim=pow(1.-abs(dot(normalize(n),normalize(viewDir))),2.4);
   float shade=.23+.79*max(.0,dot(normalize(n),normalize(vec3(-.61,.52,.71))));
   `+body+`
   gl_FragColor=vec4(max(vec3(0.),col),1.);
   #include <colorspace_fragment>
  }`})
}
function mechanism(api,power){
 const light=new T.PointLight(0xffb555,216,33);
 light.position.set(0,7.84,0);scene.add(light);
 batch('日輪機座',()=>{
  disc(0,-14,0,3.08,33,peacock,base,32);
  for(const y of [-22,-11,-6,-4,-2,-1,0,1,2,2.61]){
   disc(0,y,0,3.37,.49,brass,base,32);
   hoop(0,y+.28,0,3.32,.054,amber,unlit)
  }
  each(12,()=>{
   disc(0,-13.01,3.13,.144,31,brass,base,8);
   box(0,-4.6,3.3,.094,10.68,.092,0x82efff,unlit);
   beam(0,1.4,3.28,0,3.17,4.2,.127,brass)
  });
  for(const i of sides){
   const h=i>0?high-1.5:2.85;
   disc(0,h,0,4.27,.39,ink,base,48);
   hoop(0,h,0,4.16,.239,brass);
   cyl(0,h-.51*i,0,i>0?3.49:.81,i>0?.81:3.49,1.09,peacock,base,40);
   disc(0,h-1.22*i,0,.97,.18,brass,base,24)
  }
  // A fine meridian pierces the sun without obscuring its face.
  disc(0,10.42,0,.108,15,brass);
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   orb(1.63*sin(a),3.73,1.63*cos(a),.17,.39,.17,warm,unlit)
  }
  glow(0,7.84,0,21,amber,.67)
 },scene,false);
 const coreSphere=new T.SphereGeometry(1,56,34);
 function planet(kind,r,parent,x){
  const p=new T.Mesh(coreSphere,planetMaterial(kind));p.scale.setScalar(r);p.position.x=x;parent.add(p);return p
 }
 const hub=new T.Group();hub.position.y=7.84;scene.add(hub);
 const sunSphere=planet(0,2.68,hub,0);
 const corona=batch('日冕',()=>{
  ring(0,0,0,3.22,.16,brass);ring(0,0,0,3.53,.048,0xffea93,unlit);
  for(let j=0;j<48;j++)at(0,0,0,0,()=>{
   const size=j%4===0?.88:j%2===0?.58:.33;
   cyl(0,3.24+size/2,0,.005,size*.34,size,j%4===0?warm:0xffb94a,unlit,5)
  },1,0,j*TAU/48);
 },hub,false);
 const bodies=[];
 for(const [kind,radius,size,tilt,speed,start] of [[1,6.43,1.46,.27,.128,2.78],[2,9.48,1.91,-.19,-.084,-.35],[3,11.48,.97,.32,.097,2.42]]){
  const frame=new T.Group(),arm=new T.Group(),node=new T.Group();
  hub.add(frame);frame.add(arm);arm.add(node);
  frame.rotation.set(tilt,kind===3?1:.14,tilt*.71);node.position.x=radius;
  const globe=planet(kind,size,node,0);
  batch('行星軌',()=>{
   for(const d of [-.13,.13])hoop(0,0,0,radius+d,.029,d<0?brass:warm,d<0?base:unlit,96);
   each(36,j=>orb(0,0,radius,j%3===0?.062:.038,.068,.182,brass))
  },frame,false);
  const satellite=batch('星環',()=>{
   if(kind===2){
    for(let i=0;i<11;i++)hoop(0,0,0,2.21+i*.105,i===6?.031:.053,
      [0xc06352,0xd38d5b,0xeca45f,0xffcb88,0xffe3ac][Math.floor(4.95-i*.45)],unlit)
   }else{
    hoop(0,0,0,size+.68,.021,0xe6d9ae,unlit);
    orb(size+.68,0,0,.236,.236,.236,pearl,flat,1)
   }
  },node,false);
  satellite.rotation.set(.12,0,kind===2?.28:.61);
  bodies.push({arm,globe,satellite,speed,start})
 }
 const gyros=[];
 for(let j=0;j<3;j++){
  const radius=4.5+j*.51;
  const arm=batch('黃道儀',()=>{
   ring(0,0,0,radius,.114,brass,base,0,0,0,80);
   ring(0,0,0,radius+.21,.023,j%2?mist:warm,unlit,0,0,0,80);
   for(let k=0;k<48;k++)at(0,0,0,0,()=>{
    box(0,radius,0,.095,k%4===0?.53:.31,.218,k%4===0?warm:copper,k%4===0?unlit:base)
   },1,0,TAU*k/48)
  },hub,false);
  gyros.push(arm)
 }
 api.tick(t=>{
  sunSphere.rotation.y=.1*t;corona.rotation.z=.063*t;
  corona.rotation.y=.16*sin(t*.31);
  light.intensity=211+23*sin(t*1.4)+90*power.value;
  for(const [i,o] of gyros.entries()){
   o.rotation.set(.24+.71*i+.18*sin(t*.21+i),.3+.32*i+.26*sin(t*.34),t*.12*(i%2?1:-1))
  }
  for(const {arm,globe,satellite,speed,start} of bodies){
   arm.rotation.y=start+t*speed;globe.rotation.y=t*.24;satellite.rotation.y=t*.52
  }
 })
}


function returnGate(api){
 const x=-5.47,z=17.26,y=2.17,a=turn-.31;
 batch('星隙',()=>{
  at(x,y,z,a,()=>{
   for(const [r,t,c] of [[1.87,.106,peacock],[1.77,.042,brass],[1.64,.06,warm],[1.61,.061,brass]])ring(0,0,0,r,t,c,c===warm?unlit:base);
   cyl(0,0,-.061,1.64,1.64,.12,deep,base,64,turn);
   for(let j=0;j<24;j++)at(0,0,0,0,()=>{
    box(0,1.86,.092,j%3===0?.208:.085,j%3===0?.208:.085,.13,j%3===0?warm:brass,j%3===0?unlit:base,0,0,PI/4)
   },1,0,j*TAU/24);
   for(const s of sides){
    disc(1.64*s,-.94,0,.15,2.46,brass);
    for(const v of [-2,-1.89,-.54,.41,.61])disc(1.64*s,v,0,.26,.1,peacock);
    cyl(1.64*s,1.04,0,.026,.26,.86,brass);
    orb(1.64*s,1.54,0,.129,.274,.129,0xd0ffff,unlit);
    glow(1.64*s,1.54,0,2.48,mist,.58)
   }
   disc(0,-2.13,0,1.56,.13,copper);disc(0,-2,0,1.4,.14,peacock);
   disc(0,-1.91,0,1.32,.068,brass);
   plane(0,-1.01,.27,1.92,.433,0xffffff,brassSign('觀星露臺'));
   glow(0,.11,.36,4.22,mist,.44)
  })
 },scene,false);
 const gate=batch('傳送星圖',()=>{
  glint(0,0,.161,.83,mist);
  ring(0,0,.09,.56,.022,warm,unlit);
  for(let j=0;j<8;j++)at(0,0,0,0,()=>{
   glint(0,1.36,.133,j%2?.11:.204,warm);
   for(const s of sides){
    beam(0,.58,.12,s*.17,.86,.12,.024,brass);
    beam(s*.17,.86,.12,0,1.27,.12,.024,brass)
   }
  },1,0,j*TAU/8);
  for(let i=0;i<111;i++){
   const f=rand(0,TAU),r=rand(.55,1.53);
   glint(sin(f)*r,cos(f)*r,.09,rand(.013,.046),pick([warm,pearl,mist]))
  }
 },scene,false);
 gate.position.set(x,y,z);gate.rotation.order='YXZ';gate.rotation.y=a;
 api.tick(t=>gate.rotation.z=t*.18);
 obstacle(x,z,1.42,4.22);api.portal(x,z,'campus',3.61)
}
function dials(api,remaining){
 const names=['鶴尾','鶴翼','鶴首'],tints=[0xf7a7ff,0x71edea,0x9bbcff];
 const count=()=>remaining.filter(n=>!n).length;
 for(let k=0;k<3;k++){
  const a=(k+1)*turn,h=(k+1)*rise,[x,y,z]=polar(a,h+2.69,20.47);
  const target=[0,PI*2/3,-PI*2/3][k],c=tints[k],name=names[k];
  const points=[[-.26,-.44],[-.44,-.15],[-.39,.23],[.01,.32],[.23,.57],[.42,.17],[.3,-.24]];
  let aura;
  batch(name+'星儀',()=>{
   at(x,h,z,a+PI,()=>{
    shadow(0,.023,0,4.73,3.84);
    disc(0,.144,0,1.07,.288,peacock,base,12);
    disc(0,.335,0,1.11,.107,brass,base,12);
    cyl(0,.72,0,.32,.88,.71,ink,base,12);
    disc(0,1.13,0,.45,.168,brass,base,12);
    disc(0,1.52,0,.31,.84,peacock,base,12);
    for(const s of sides){
     beam(s*.25,.94,0,s*1.32,2.17,0,.1,peacock);
     disc(s*1.32,2.39,0,.1,.45,peacock);
     beam(s,2.69,0,s*1.53,2.69,0,.11,brass);
     orb(s*1.54,2.69,0,.15,.198,.198,brass);
     orb(s*1.54,2.69,.156,.088,.115,.054,c,unlit);
    }
    plane(0,.857,.754,1.62,.36,0xffffff,brassSign(name+'星儀'));
    pool(0,.032,.68,3.93,c);
    at(0,2.69,0,0,()=>{
     cyl(0,0,0,1.19,1.19,.27,deep,base,48,turn);
     for(const [r,w,d,col] of [[1.178,.094,0,brass],[1.06,.033,.137,brass],[.84,.022,.146,peacock],[.16,.047,.151,brass]])ring(0,0,d,r,w,col);
     ring(0,1.377,0,.223,.046,brass,base,0,0,0,24);
     for(let j=0;j<36;j++)at(0,0,0,0,()=>{
      const major=j%6===0;
      box(0,1.19,0,.086,.187,.117,brass);
      box(0,.96,.16,major?.067:.026,major?.24:.117,.04,major?c:brass,major?unlit:base);
      if(major)orb(0,.81,.16,.05,.05,.05,c,unlit)
     },1,0,j*TAU/36);
     at(0,0,.16,0,()=>{
      for(let i=0;i<points.length;i++){
       const [x,y]=points[i];glint(x,y,.004,.048,c);
       if(i>0)beam(...points[i-1],0,x,y,0,.012,peacock)
      }
     },1,0,k*2.31);
     at(0,0,.24,0,()=>{
      ring(0,1.05,0,.19,.026,warm,unlit,0,0,0,18);
      glint(0,1.05,.034,.278,warm);
      aura=glow(0,1.05,.17,1.82,amber,.84)
     },1,0,target)
    })
   })
  },scene,false);
  const hand=batch(name+'星針',()=>{
   face([[0,-.45],[.095,-.29],[.055,.51],[.131,.45],[0,.839],[-.131,.45],[-.055,.51],[-.095,-.29]],0,0xddffff,unlit);
   face([[0,.013],[0,.831],[-.127,.457],[-.052,.514],[-.061,.03]],.01,0x4cd4ff,unlit);
   orb(0,0,.038,.149,.149,.13,brass,base,1);
   orb(0,0,.122,.084,.084,.086,c,unlit,1)
  },scene,false);
  hand.position.set(x-.309*sin(a),y,z-.309*cos(a));
  hand.rotation.order='YXZ';hand.rotation.y=a+PI;
  hand.rotation.z=target-remaining[k]*PI/3;
  const seal=batch(name+'星環',()=>{
   ring(0,0,.138,1.157,.029,mist,unlit);
   for(let j=0;j<6;j++)at(0,0,.211,0,()=>glint(0,1.184,0,.136,c),1,0,j*PI/3)
  },scene,false);
  seal.position.set(x,y,z);seal.rotation.y=a+PI;
  const solved=()=>remaining[k]===0;
  const hint=()=>count()===3?'三處星儀都已對準。穿過最高處的玻璃橋，在星盤前召喚星鶴。':'沿旋梯尋找另外的星儀，讓三根指針都指向金星。';
  api.action({x,z,y:y+1.53,r:4.17,done:solved,
   label:()=>solved()?name+'星儀　·　已校準':'觸碰'+name+'星儀　·　把指針轉向金星',
   run(){
    if(solved()){api.say(hint());return}
    remaining[k]--;api.set('dials',remaining.slice());
    if(solved()){
     api.burst(x-.59*sin(a),y,z-.59*cos(a),c);
     api.say(name+'亮了！　'+count()+' / 3　'+hint(),5400)
    }else api.say('指針逆時針前進了一格。再轉 '+remaining[k]+' 格就能點亮'+name+'。',3100)
   }
  });
  obstacle(x,z,1.17,h+4.32,h-.36);
  api.tick((t,dt)=>{
   hand.rotation.z+=(target-remaining[k]*PI/3-hand.rotation.z)*(1-Math.exp(-12*dt));
   seal.visible=solved();
   aura.material.opacity=(solved()?.82:.66)+.16*sin(t*4);
   aura.material.color.set(solved()?mist:amber)
  })
 }
}

// Creased pinions, a folded train and a narrow neck share a single material.
// The primary feathers hinge independently of the shoulders during each stroke.
function makeCrane(){
 const crane=new T.Group(),snow=0xfff9e9,glaze=0xa2e2f6,cyan=0x5ec2ed,blue=0x405599;
 const geom=new T.BufferGeometry();
 function facet(p,q,r,col){
  geom.setAttribute('position',new T.Float32BufferAttribute([...p,...q,...r],3));
  geom.computeVertexNormals();
  b.emit(geom,matrix(0,0,0,1,1,1,0,0,0),col,unlit)
 }
 batch('星鶴',()=>{
  // The sagittal crease runs through the chest, beak and folded tail.
  const chest=[0,-.28,.24],keel=[0,.16,.23],tail=[0,.12,-.86],throat=[0,.21,.48];
  const neck=[[0,.14,.39,.135],[0,.29,.6,.104],[0,.66,.79,.081],[0,.89,1.04,.081],[0,.94,1.24,.107]];
  for(let j=1;j<neck.length;j++){
   const [x,y,z,r]=neck[j-1],[u,v,w,d]=neck[j];
   beam(x,y,z,u,v,w,r,j===2?0xfff3c1:snow,unlit,8,d);
   orb(u,v,w,d,d,d,snow,unlit)
  }
  orb(0,.952,1.254,.142,.128,.224,snow,unlit,1);
  orb(0,1.042,1.251,.126,.063,.156,0xe97952,unlit,1);
  beam(0,.955,1.389,0,.916,1.971,.083,0xffbb42,unlit,5,.001);
  for(const s of sides){
   const fold=[.281*s,.003,.094],edge=[.129*s,.007,-.719];
   facet(chest,fold,edge,glaze);facet(keel,fold,edge,snow);facet(edge,keel,tail,glaze);
   facet(throat,fold,chest,pearl);facet(throat,keel,fold,snow);
   facet(tail,chest,edge,blue);facet(tail,keel,chest,cyan);
   orb(.116*s,.979,1.293,.029,.032,.032,ink,unlit);
   beam(.093*s,.953,1.151,.064*s,.876,1.004,.057,blue,unlit,6,.018);
   beam(.093*s,1.018,1.21,.17*s,1.17,.798,.035,warm,unlit,5,.001);
   for(let i=0;i<3;i++){
    const tip=[s*(.24+i*.21),.183-i*.147,-2.32+i*.35];
    const mid=[s*(.19+i*.116),.12-i*.09,-1.192],root=[s*(.089+i*.055),.038,-.493];
    facet(root,mid,tip,i===0?blue:cyan);
    facet(root,tip,[mid[0]-.15*s,mid[1]-.048,mid[2]],i===0?cyan:glaze);
    beam(...root,...tip,.017,warm,unlit,4,.006)
   }
  }
 },crane,false);
 for(const s of sides){
  const shoulder=batch('鶴翼',()=>{
   const leading=[-.135*s,0,.32],elbow=[1.091*s,.181,.417],wrist=[1.132*s,.056,-.23],pocket=[-.141*s,-.041,-.431];
   facet(leading,elbow,wrist,snow);facet(wrist,pocket,leading,glaze);
   facet(wrist,pocket,[.98*s,.094,-.81],glaze);
   facet(wrist,[1.28*s,.092,-.49],[.98*s,.094,-.81],snow);
   beam(...leading,...elbow,.023,warm,unlit,5);
   for(let i=0;i<7;i++){
    const u=i/6;
    const root=[.88*s*u,.13*u,-.23+.17*u],tip=[s*(.26+1.42*u),-.064-.014*u,-1.11-.17*u];
    const fold=[s*(.08+1.21*u),.059*u,-.73];
    facet(root,[fold[0]-.252*s,fold[1]-.04,fold[2]],tip,i%2?glaze:cyan);
    facet(root,[fold[0]+.217*s,fold[1]+.032,fold[2]],tip,snow);
    beam(...root,...tip,.012,warm,unlit,4,.002)
   }
  },crane,false);
  shoulder.position.set(.13*s,.041,0);
  const primary=batch('鶴翎',()=>{
   const joint=[-.12*s,-.047,.032],sleeve=[-.132*s,-.135,-.68],point=[.821*s,.112,.01];
   facet(joint,sleeve,point,glaze);
   facet(sleeve,point,[.47*s,-.03,-.91],glaze);
   beam(...joint,...point,.022,warm,unlit,4,.014);
   orb(.07*s,.028,.015,.125,.095,.083,warm,unlit);
   for(let i=0;i<10;i++){
    const u=i/9,midY=.14-.22*u;
    const tail=[s*(1.814-1.206*u*u),.051+.036*u,-.23-1.61*u+.45*u*u];
    const start=[s*.032,-.412*u,-.57*u],root=[s*.062,-.19*u,-.54*u];
    const fold=[s*(.871-.63*u*u),midY,-.5*u-.17*u*u];
    const left=[fold[0]-.112*s,fold[1]-.033,fold[2]-.191];
    const right=[fold[0]+.114*s,fold[1]-.015,fold[2]+.176];
    facet(root,fold,right,snow);facet(fold,left,root,u<.4?glaze:snow);
    facet(fold,tail,right,i%2?glaze:cyan);facet(left,tail,fold,i%2?blue:0x759de3);
    if(i>7)facet(start,left,root,glaze);
    beam(...root,...fold,.018,0xffc15d,unlit,4,.009);beam(...fold,...tail,.013,warm,unlit,4,.0015);
    if(i%2===0)orb(fold[0],fold[1],fold[2],.043,.044,.068,warm,unlit)
   }
  },shoulder,false);
  primary.position.set(s*1.067,.14,.365)
 }
 geom.dispose();return crane
}
function flights(api,power){
 const birds=[],leader=makeCrane(),speeds=[.21,.28,.235,.26,.24,.238,.25,.229];
 for(let i=0;i<9;i++){
  const bird=i===0?leader:leader.clone();
  scene.add(bird);birds.push(bird)
 }
 const count=68,glitter=new T.BufferGeometry();
 glitter.setAttribute('position',new T.BufferAttribute(new Float32Array(3*birds.length*count),3));
 const trail=new T.Points(glitter,new T.PointsMaterial({color:0x98ffff,size:.497,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 trail.frustumCulled=false;scene.add(trail);
 let elapsed=api.get('found',false)?12:-1;
 const ease=n=>clamp(n,0,1)**2*(3-2*clamp(n,0,1));
 const borealis=glow(0,high+2,0,3.07,mist,.72);
 const point=V();let timeSinceUpdate=0,firstFrame=true;
 api.tick((t,dt)=>{
  const ready=elapsed>=0;
  if(ready)elapsed+=dt;
  const p=power.value=ease(elapsed/3);
  borealis.scale.setScalar(4+1.57*sin(t*2)+15*p*(1-p));
  trail.visible=ready;
  // Preserve about one second of wake per bird, independent of the frame rate.
  timeSinceUpdate+=dt*30;
  const updates=Math.floor(timeSinceUpdate);timeSinceUpdate-=updates;
  for(const [i,crane] of birds.entries()){
   const age=elapsed-i*.17;
   crane.visible=age>0;
   if(!crane.visible)continue;
   const s=ease(age/(i?4.6:2.4)),k=ease(age/.94);
   const distance=i?10.6+3.1*cos(i*.61):1.37;
   const theta=age*(i?speeds[i-1]:.32)+i*TAU/8;
   crane.scale.setScalar(k*(i?.42+.29*sin(i*1.81)**2:1.28+.08*p));
   const bob=.57*sin(age*.95+i*3.1);
   const target=i?28.31+2.32*cos(i*2.3)+bob*1.8:high+5.51+bob;
   crane.position.set(s*distance*sin(theta),high+2.18+s*(target-high-2.18),s*distance*cos(theta));
   crane.rotation.set(-.56*(1-s)+.044*sin(age*2.45),theta+turn*s,.22*sin(theta+.31),'YXZ');
   for(let j=0;j<2;j++){
    const wing=crane.children[j+1],flap=age*(i?3.55:2.36)+i*3.7+1.34;
    wing.rotation.z=sides[j]*(.22+.48*sin(flap));
    wing.children[1].rotation.z=sides[j]*(.13+.55*cos(flap-.22))
   }
   crane.updateMatrix();
   const position=glitter.attributes.position;
   for(let j=count-1;j>=0;j--){
    const n=i*count+j;
    if(j>=2*Math.max(1,updates)&&age>dt&&!firstFrame)position.copyAt(n,position,n-updates*2);
    else{
     point.set((j%2?1:-1)*.211,.06,-1.84).applyMatrix4(crane.matrix);
     position.setXYZ(n,point.x,point.y,point.z)
    }
   }
  }
  trail.material.opacity=.59+.26*sin(t*2.1);
  if(ready){glitter.attributes.position.needsUpdate=true;firstFrame=false}
 });
 return ()=>{elapsed=0;firstFrame=true;glitter.attributes.position.array.fill(0)}
}

function summit(api,remaining,power){
 const project=flights(api,power),complete=()=>remaining.every(n=>n===0);
 const starShape=[
  [[0,0],[-2.07,-.41],[-7.14,.08],[-3.17,-1.35],[-1.32,-1.09],[0,0]],
  [[0,0],[-.51,2.48],[-3.71,5.25],[-3.66,3.5],[-1.61,.52],[0,0],[2.92,-3.36],[1.81,-3.53],[-.27,-1.69],[-1.16,-.64]],
  [[0,0],[1.81,.36],[3.42,2.41],[5.3,2.53],[7.07,1.93],[5.09,1.94],[3.63,1.71],[2.11,-.45],[-.97,-1.05]]
 ];
 for(let i=0;i<3;i++){
  const sparks=[];
  const map=batch('星鶴座',()=>{
   at(13.7,31.04,0,-PI/2,()=>{
    for(const [j,[x,y]] of starShape[i].entries()){
     if(j)beam(...starShape[i][j-1],0,x,y,0,.033,i===1?mist:warm,unlit);
     const big=j===2||j===3||i===0&&j===0;
     glint(x,y,.067,big?.47:.23,big?pearl:mist);
     if(big){
      ring(x,y,.039,.273,.019,warm,unlit,0,0,0,20);
      sparks.push(glow(x,y,.22,2.86,i===1?mist:amber,.78))
     }
    }
   })
  },scene,false);
  api.tick(t=>{
   map.visible=remaining[i]===0;
   map.position.y=sin(t*.36)*.32;
   for(const obj of sparks){
    obj.visible=map.visible;
    obj.material.opacity=.73+.22*sin(t*2+i*.92);
   }
  })
 }
 const stones=[];
 batch('寫星臺',()=>{
  at(0,high+.054,0,0,()=>{
   for(const [y,r,h,c] of [[.12,1.59,.24,brass],[.28,1.41,.09,ink],[.37,1.36,.1,copper],[.61,.76,.56,peacock],[.82,1.29,.1,brass],[.92,1.48,.11,ink],[1,1.5,.069,brass],[1.073,1.38,.08,deep]])disc(0,y,0,r,h,c,base,48);
   for(const r of [1.327,1.16,.781,.526])hoop(0,1.128,0,r,.022,r<1?mist:brass,r<1?unlit:base);
   each(24,j=>{
    box(0,.58,1.07,.131,.441,.148,j%3?copper:brass);
    box(0,1.122,1.27,j%3?.034:.058,.037,j%3?.126:.23,warm,unlit);
    if(j%8===0){
     orb(0,1.19,1.27,.17,.142,.17,brass,base,1);
     disc(0,1.256,1.27,.114,.102,peacock,base,8)
    }
   });
   pool(0,1.129,0,3.42,0x4ee8ee);
   for(const r of [2.01,2.17])hoop(0,.034,0,r,.024,0x85ecf6,unlit);
   each(12,()=>{
    beam(.41,.033,2.08,0,.035,3.62,.036,brass);
    beam(-.41,.033,2.08,0,.035,3.62,.036,brass);
    box(0,.037,3.705,.202,.032,.202,0xffeed2,unlit,PI/4)
   })
  })
 },scene,false);
 for(let k=0;k<3;k++){
  const gem=batch('星石',()=>{
   orb(0,0,0,.143,.261,.143,[0xf7a7ff,0x71edea,0x9bbcff][k],unlit);
   hoop(0,0,0,.188,.021,warm,unlit,24)
  },scene,false);
  gem.position.set(...polar(k*TAU/3,high+1.56,1.27));
  stones.push(gem)
 }
 const spindle=batch('心願星盤',()=>{
  ring(0,0,0,.61,.053,brass);
  ring(0,0,0,.77,.039,warm,unlit,1.15);
  ring(0,0,0,.77,.031,0x86effd,unlit,-1.15);
  for(let i=0;i<8;i++)at(0,0,0,0,()=>orb(0,.624,0,.073,.116,.07,warm,unlit),1,0,i*PI/4);
  orb(0,0,0,.32,.539,.32,0x89edff,unlit);
  for(const s of sides)cyl(0,.39*s,0,s>0?.01:.23,s>0?.23:.01,.38,s>0?pearl:brass,base,5)
 },scene,false);
 obstacle(0,0,1.54,high+1.49,high-.5);
 api.tick(t=>{
  for(const [i,g] of stones.entries()){
   g.visible=remaining[i]===0;
   g.rotation.y=t*1.14;g.position.y=high+1.74+.093*sin(t*1.52+2.4*i)
  }
  spindle.position.y=high+2.27+.17*sin(t*1.38);
  spindle.rotation.set(.17*sin(t),t*.91,.22*sin(t*.8))
 });
 const found=()=>api.get('found',false);
 api.action({x:0,z:0,y:high+3.11,r:3.97,done:found,
  label:()=>found()?'再次放飛星鶴':complete()?'啟動星盤，喚醒星鶴':'查看星盤　·　校準 '+remaining.filter(n=>!n).length+' / 3',
  run(){
   if(!complete()){
    api.say('星盤還缺少'+['鶴尾','鶴翼','鶴首'].filter((_,i)=>remaining[i]).join('、')+'的星光。到旋梯的平臺，把指針轉向金星。',5300);return
   }
   if(!found())api.set('found',true);
   project();api.burst(0,high+2.48,0,0x9be9fc);
   api.say('抬頭看，星鶴展翅了。牠們會把你的心願帶過長夜。',4700)
  }
 })
}

function towerBuild(api){
 const power={value:0};heavens(api,power);dome();deck();mechanism(api,power);
 const remaining=api.get('found',false)?[0,0,0]:api.get('dials',[2,3,2]);
 returnGate(api);dials(api,remaining);summit(api,remaining,power);
}
registerZone({id:'orrery',name:'天穹星塔',paths:routes(),terrain:height,spawn:[.56,16.35,-.033,-.215],light:[0xb7cdfc,2.12,0xcbb1df,0xffce71,2.51],fog:[0x534672,.0089],build:towerBuild});
})();
