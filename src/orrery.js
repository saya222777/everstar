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
function segment(a,b,y1,y2,r,t,c,m=base,n=6){beam(...polar(a,y1,r),...polar(b,y2,r),t,c,m,n,t,true)}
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
 const night=new T.Mesh(new T.SphereGeometry(233,portable?36:60,portable?22:36),new T.ShaderMaterial({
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
    col+=vec3(.49,.215,.155)*sunset;
    vec2 st=vec2(d.x*3.+d.y,d.z*3.+d.y);
    float lanes=exp(-4.9*abs(dot(d,normalize(vec3(.42,1.,-.36)))));
    float wisps=fbm(st*1.6+time*.003);
    col+=vec3(.37,.31,.54)*lanes*wisps;
    col=mix(col,vec3(.085,.098,.28),smoothstep(.49,.69,wisps)*.71);
    float curtain=d.y-.21-.096*sin(angle*5.+time*.14)-.072*cos(angle*11.-time*.27);
    float ripple=noise(vec2(angle*42.+time*.23,d.y*1.8));
    col+=vec3(.11,.83,.57)*exp(-abs(curtain)*6.1)*(.41+.59*ripple)*(.55+.33*power);
    col+=vec3(.21,.08,.44)*exp(-abs(curtain-.14)*7.)*ripple;
    col+=vec3(.048,.29,.28)*exp(-abs(curtain+.043)*28.)*(.35+.65*ripple);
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
   const a=TAU*i/42,h=rand(-10,15.4),r=rand(38,97);
   at(r*sin(a),h,r*cos(a),a,()=>{
    const w=rand(1.19,3.32),n=rand(5,15.7),c=pick([0x232543,0x192347,0x282143]);
    cyl(0,-30,0,w,w*1.46,60,c,base,9);
    for(const h of [-.1,-1.3,-6,-13])disc(0,h,0,w*1.12,.3,0x766384,base,9);
    cyl(0,n*.49,0,.016,w*1.19,n,0x1d1942,base,9);
    orb(0,n+.23,0,.15,.41,.15,0xffc05c,spaceMaterial);
    // Echo the observatory in the turrets beyond the glass.
    if(!portable||i%2===0){
     const trim=i%3?0x59476a:0x956474;
     disc(0,.07,0,w*1.26,.14,trim,base,9);
     disc(0,n*.68,0,w*.45,.14,trim,base,9);
     cyl(0,n-.17,0,.064,.269,1.32,0xa87570,base,6);
     each(3,()=>{
      box(0,-.739,w*1.074,w*.52,.68,.07,0x292742);
      for(const s of sides)box(.133*w*s,-.707,w*1.091,.09*w,.574,.11,warm,spaceMaterial)
     })
    }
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
// Widen the three bays behind the dials, moving the stair braces with them.
function ribOffset(j){
 return j<=0||j>=23?0:j%6===5?-PI/48:j%6===0?PI/48:0
}
function dome(){
 const pane=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide});
 pane.forceSinglePass=true;
 batch('琉璃星穹',()=>{
  const glass=new T.SphereGeometry(1,72,18,0,TAU,0,PI/2);
  b.emit(glass,matrix(0,24,0,25.1,20.2,25.1,0,0,0),0x6193e4,pane);
  const tube=new T.CylinderGeometry(25,25,62,72,1,true);
  b.emit(tube,matrix(0,-7,0,1,1,1,0,0,0),0x84aefa,pane);
  // Leave a taller bay in the ribs behind each dial. The glass itself
  // continues across the opening so the aurora can fill the entire arch.
  const half=PI/16,offset=PI/24;
  function lintel(y,r,w,c,bay){
   if(!bay){hoop(0,y,0,r,w,c,base,96);return}
   const arc=TAU-2*half;
   const geo=new T.TorusGeometry(r,w,6,90,arc);
   at(0,0,0,bay*turn-offset-half-turn,()=>{
    b.emit(geo,matrix(0,y,0,1,1,1,turn,0,0),c,base)
   });
   geo.dispose()
  }
  for(const row of [[-1.3,24.8,.24,ink],[6.1,24.8,.18,brass],[13.3,24.8,.18,brass,1],[20,24.8,.23,ink,2],[20.25,24.7,.061,brass,2],[23.52,24.82,.36,peacock,3],[24,24.74,.14,brass,3],[24.47,24.84,.21,copper,3]])
   lintel(...row);
  // Spring each pair of arches from the collars of the regular hoops.
  for(const [bay,sill,crown] of [[1,13.3,19.93],[2,20,23.63],[3,24,33.23]]){
   const a=bay*turn-offset;
   const point=(s,t)=>{
    const y=sill+(crown-sill)*sin(t*1.29)/sin(1.29);
    const r=y<=24?24.7:24.87*Math.sqrt(1-((y-24)/20.1)**2);
    return polar(a+s*half*(1-t*t),y,r)
   };
   for(const s of sides)for(let j=0;j<10;j++)
    beam(...point(s,j/10),...point(s,(j+1)/10),.105,brass,base,6,.105,true);
   const [x,y,z]=point(1,1);
   orb(x,y,z,.211,.32,.211,amber,unlit)
  }
  each(24,j=>{
   const left=ribOffset(j),right=ribOffset(j+1);
   const major=!left&&j%3===0;
   const color=major?brass:ink;
   at(0,0,0,left,()=>{
    disc(0,-5,24.7,major?.285:.16,59,color,base,8);
    if(major)for(const s of sides)disc(.23*s,-5,24.59,.066,59,brass,base,6);
    for(const y of [-1.2,6.1,13.3,20,23.7]){
     disc(0,y,24.7,.46,.38,peacock,base,8);
     disc(0,y+.22,24.7,.48,.11,brass,base,8);
     box(0,y,24.27,.46,.46,.17,brass,base,0,0,PI/4);
     box(0,y,24.14,.28,.28,.08,0xffd68a,unlit,0,0,PI/4);
    }
    const xyz=t=>[0,24+20.1*sin(t),24.9*cos(t)];
    for(let i=0;i<14;i++){
     const a=i*PI/30,v=(i+1)*PI/30;
     const gauge=major?.206:.107;
     beam(...xyz(a),...xyz(v),gauge,color,base,portable?5:7,gauge,true);
     if(major){
      for(const s of sides)beam(s*.29,xyz(a)[1],xyz(a)[2],s*.29,xyz(v)[1],xyz(v)[2],.053,ink,base,5,.053,true)
     }
    }
   });
   if(j===11||j===17)return;
   at(0,0,0,offset+(left+right)/2,()=>{
    const width=1+(right-left)/(2*offset);
    for(const s of sides){
     beam(s*3.26*width,19.9,24.43,s*2.31*width,21.56,24.43,.087,brass);
     beam(s*2.31*width,21.56,24.43,0,23.48,24.51,.087,brass);
     beam(s*3.26*width,19.9,24.43,s*.04,21.42,24.43,.042,peacock);
    }
    ring(0,22,24.43,.84,.069,0xca8f4e,base,0,0,0,16);
    glint(0,22,24.34,.52);
   })
  });
  for(const angle of [12,28,42,53,66,75,84]){
   const a=angle*deg;lintel(24+19.96*sin(a),24.76*cos(a),.114,brass,angle===12?3:0)
  }
  disc(0,44,0,3,.37,peacock,base,32);
  hoop(0,43.8,0,2.87,.14,brass);hoop(0,43.71,0,2.36,.034,warm,unlit);
  orb(0,43.28,0,1.61,1.49,1.61,0xffdf93,unlit,1);
  each(12,j=>{
   const y=34.52+(j%2?1.04:-.32);
   beam(0,41.24,10.21,0,y+.55,10.21,.037,brass,base,5);
   orb(0,y,10.21,.21,.5,.21,j%2?0xffe096:mist,unlit);
   ring(0,y,10.21,.66,.063,brass,base,0,0,0,portable?12:18);
   at(0,y,10.21,0,()=>{
    for(const s of sides){
     face([[0,1.56],[s*.81,.18],[s*.21,-.945],[0,-1.541],[s*.094,-.54],[s*.571,.123]],0,0x327487,unlit);
     face([[0,1.56],[s*.66,.27],[s*.81,.18]],-.04,warm,unlit);
     if(!portable)glint(s*.91,0,0,.256,warm)
    }
    cyl(0,-1.26,0,.147,.043,.771,brass,base,6);
    glint(0,-1.73,0,.341,j%2?mist:warm)
   })
  });
  glow(0,42.36,0,10,amber,.7)
 },scene,false).rotation.y=PI/24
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
    orb(0,1.52,0,.274,.33,.274,0xffe8a4,unlit,1);
    each(6,()=>{
     beam(0,1.23,.294,0,1.8,.294,.023,copper,base,4,.023,true);
     at(0,0,0,PI/6,()=>{
      for(const s of sides){
       face([[0,1.417],[s*.151,1.216],[s*.15,1.318]],.256,brass,unlit);
       face([[0,1.668],[s*.15,1.826],[s*.15,1.74]],.256,copper,unlit)
      }
      glint(0,1.52,.282,.086,0xffbb59)
     })
    });
    cyl(0,1.93,0,.031,.34,.27,ink,base,6);
    disc(0,1.8,0,.345,.06,brass,base,6);
    disc(0,1.126,0,.23,.035,mist,unlit,6);
    disc(0,2.045,0,.104,.082,brass,base,6);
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
   wedge(m,step*.995,14,22,h-.18,h-.01,i%2?0x34415b:0x394562);
   wedge(m,step*.985,15.87,20.1,h-.046,h+.005,i%2?0x1b2e4c:0x203451);
   for(const r of [15.72,20.24])wedge(m,step,r-.029,r+.029,h-.043,h+.016,0xd5a062);
   for(const r of [14.1,21.96]){
    segment(a,v,y-.62,top-.62,r,.092,brass);
    if(r<16&&window(m))continue;
    segment(a,v,y+1,top+1,r,.068,brass);
    segment(a,v,y+.29,top+.29,r,.031,peacock);
   }
   if(climb){
    at(0,h,0,a,()=>{
     box(0,.006,18,.025,.021,8.05,0xbb8b5b);
     if(i%10===0)for(const r of [15.32,20.68])box(.135,.021,r,.153,.024,.153,0xe9ce8e,unlit,PI/4)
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
     if(i<185&&!(r<16&&window(a+step*2.5))){
      // Fold the brass ribbons along the exact slope of the two rails.
      const end=a+step*5,dy=level(end)-y;
      const ribbon=(f,h)=>polar(a+f*step*5,y+dy*f+h,r);
      for(const s of sides){
       const ends=[[.5,.387],[.5+s*.186,.61],[.5+s*.426,.976]];
       strip(ends.map(([u,v])=>[ribbon(u,v),ribbon(u,v+.047)]),0xeab460,unlit,false);
      }
      if(i%20===0)at(...ribbon(.5,.635),a+step*2.5,()=>glint(0,0,0,.174,lamp?mist:warm))
     }
     if(lamp)obstacle(r*sin(a),r*cos(a),.28,y+2.2,y+.93)
    }
   }
   if(i%10===0){
    at(0,h,0,a,()=>{
     // The dome's mullions sit half a bay to either side of each dial.
     const post=polar(PI/24+ribOffset(i/10),0,24.7);
     beam(0,-.49,14.11,post[0],-.49,post[2],.242,brass);
     beam(0,-.6,14.71,post[0],-5.37,post[2],.26,peacock);
     beam(0,-.7,17,post[0],-5.4,post[2],.102,brass);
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
 const coreSphere=new T.SphereGeometry(1,portable?32:56,portable?20:34);
 function planet(kind,r,parent,x){
  const p=new T.Mesh(coreSphere,planetMaterial(kind));p.scale.setScalar(r);p.position.x=x;parent.add(p);return p
 }
 const hub=new T.Group();hub.position.y=7.84;scene.add(hub);
 const sunSphere=planet(0,2.68,hub,0);
 const corona=batch('日冕',()=>{
  ring(0,0,0,3.22,.16,brass);ring(0,0,0,3.53,.048,0xffea93,unlit);
  for(let j=0;j<48;j++)at(0,0,0,0,()=>{
   const size=j%4===0?.88:j%2===0?.58:.33;
   cyl(0,3.24+size/2,0,.005,size*.34,size,j%4===0?warm:0xffb94a,unlit,5);
   if(j%4===0){
    for(const s of sides){
     face([[0,4.27],[s*.403,3.627],[s*.266,3.652],[0,4.132]],.027,0xffbe56,unlit);
     face([[s*.268,3.662],[s*.397,3.647],[s*.177,3.31]],.027,0xffec9f,unlit)
    }
    box(0,3.342,.123,.245,.245,.074,peacock,base,0,0,PI/4);
    glint(0,3.342,.17,.154,warm)
   }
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
    for(let i=0;i<11;i++)rim(0,2.21+i*.105,i===6?.027:.052,
      [0xc06352,0xd38d5b,0xeca45f,0xffcb88,0xffe3ac][Math.floor(4.95-i*.45)],unlit,portable?52:84)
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
   at(0,1.915,0,0,()=>{
    for(const s of sides)pinion(s,1.68,warm);
    glint(0,.058,.2,.417,mist);
    orb(0,0,0,.232,.206,.174,brass,base)
   });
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

// The three paintings stay intact on the shared atlas. Only the live
// apparition samples them. A radial dissolve takes the stone edge off the
// image and holds the bird, sun and crown for the last beat of the flight.
function apparition(api,k,name,x,y,z,yaw,sheet,solved){
 const c=dialColors[k],root=new T.Group();
 root.position.set(x,y,z);root.rotation.y=yaw;root.name=name+'星影';scene.add(root);
 const phase={value:0};
 const image=new T.Mesh(new T.PlaneGeometry(9.8,9.8),new T.ShaderMaterial({
  uniforms:{sheet:{value:sheet},phase,cell:{value:k},tint:{value:new T.Color(c)}},
  depthWrite:false,transparent:true,
  vertexShader:`varying vec2 q;
   void main(){
    q=(uv-.5)*2.8;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 q;
   uniform float phase,cell;
   uniform sampler2D sheet;
   uniform vec3 tint;
   float flare(vec2 d){
    float s=min(abs(d.x),abs(d.y));
    return exp(-32.*length(d))+exp(-220.*s-12.*length(d));
   }
   void main(){
    vec2 v=q-vec2(0.,.155);
    float a=abs(atan(v.x,-v.y)),r=length(v);
    float crest=smoothstep(.51,1.96,phase)*3.23;
    float travel=1.-smoothstep(crest-.22,crest+.03,a);
    float open=smoothstep(.46,1.02,phase)*(1.-smoothstep(4.72,6.03,phase));
    float spread=smoothstep(4.39,6.03,phase);
    float rail=.856+.16*spread;
    float line=abs(r-rail);
    float arc=travel*(.69*exp(-line*243.)+.27*exp(-line*38.)
     +.32*exp(-abs(line-.046)*312.))*(1.-smoothstep(2.08,3.45,phase)*.76);
    float comet=flare(vec2(abs(v.x),v.y)-vec2(sin(crest),-cos(crest))*rail)
     *(1.-smoothstep(1.94,2.43,phase));
    float dots=pow(.5+.5*cos(18.*a),117.)*exp(-abs(line-.077)*221.)*travel;
    vec2 bird=q-vec2(0.,.337);
    float core=1.-smoothstep(.372,.619,length(bird));
    vec2 p=q/(1.+.149*spread*(1.-core));
    vec4 pane=texture2D(sheet,vec2((cell+.5+.492*clamp(p.x,-1.,1.))*.25,(.5+.492*clamp(p.y,-1.,1.))*.5));
    float rise=smoothstep(.94,2.04,phase);
    float mist=sin(p.x*12.+p.y*5.+phase*2.7)*.033+sin(p.x*25.-phase*1.7)*.016;
    float fade=smoothstep(-.63,.068,p.y+mist)*(1.-smoothstep(.889,1.,abs(p.x)))*(1.-smoothstep(.958,.993,p.y));
    float shell=1.-smoothstep(4.22,5.29,phase);
    float reveal=1.-smoothstep(1.41*rise-.19,1.41*rise+.12,length(bird)+mist);
    float cover=pane.a*fade*reveal*rise*mix(.64*shell,.995,core);
    float gleam=exp(-abs(length(bird)-rise*1.37)*41.)*rise*(1.-smoothstep(.61,.93,rise));
    float light=open*(arc+comet*1.6+.84*dots+.31*gleam+.118*exp(-2.94*r*r));
    float alpha=max(cover*open,min(1.,light));
    if(alpha<.003)discard;
    vec3 color=pane.rgb*cover*open+(mix(tint,vec3(1.,.86,.49),.43)+comet)*light;
    gl_FragColor=vec4(color/max(.001,alpha),alpha);
    #include <colorspace_fragment>
   }`
 }));
 image.name='星鶴投影-'+name;image.renderOrder=3;root.add(image);
 const wash=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
 wash.forceSinglePass=true;
 const wings=batch(name+'光翼',()=>{
  for(const s of sides)at(1.51*s,.025,-.074,0,()=>{
   pinion(s,1.48,c,true);glint(.94*s,.375,.044,.115,pearl)
  })
 },root,false);
 wings.children[0].material=wash;wings.renderOrder=4;
 // The small residual asterism is deliberately independent of the painting.
 const nodes=[
  [[-2.13,.76],[-.77,.43],[-.2,.04],[.84,.32],[1.91,.93]],
  [[-2.21,.74],[-1.27,.56],[0,-.04],[1.16,.46],[2.23,.66]],
  [[-1.63,-.17],[-.53,.01],[.13,.9],[.78,1.17],[1.51,.87]]
 ][k];
 const memory=batch(name+'餘星',()=>{
  for(const [j,[u,v]] of nodes.entries()){
   glint(u,v,0,j===2?.147:.096,c);
   if(j)beam(...nodes[j-1],0,u,v,0,.008,c,unlit,3,.008,true)
  }
 },root,false);
 const trace=wash.clone();trace.opacity=.23;memory.children[0].material=trace;memory.position.set(0,3.42,-2.17);
 const n=portable?58:112,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3);
 geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
 const motes=new T.Points(geo,new T.PointsMaterial({color:c,size:.39,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 motes.name=name+'流光';motes.renderOrder=5;motes.frustumCulled=false;root.add(motes);
 const ease=(v,a,b)=>{const f=clamp((v-a)/(b-a),0,1);return f*f*(3-2*f)};
 function rest(){
  image.visible=wings.visible=motes.visible=false;
  memory.visible=solved();phase.value=0
 }
 rest();
 let last=0;
 api.tick((t,dt,player)=>{
  if(!image.visible)return;
  const age=phase.value+=dt,now=clockUniform.value;
  // The world clock keeps advancing in other districts. A discontinuity,
  // or returning to the distant entrance, cancels an unfinished replay.
  if(age>=6.05||Math.hypot(player.x-x,player.z-z)>11||Math.abs(now-last)>dt+.18){rest();return}
  last=now;
  const rise=ease(age,.22,1.26),drift=ease(age,4.29,6.03),spread=ease(age,.35,1.18);
  image.position.set(0,.48+1.79*rise+.08*sin(age*1.92)+drift*.415,-2.17);
  wash.opacity=spread*(1-ease(age,4.34,5.36));
  wings.scale.set(.574+.426*spread,.02+.98*spread,1);
  wings.position.y=spread*.065*sin(age*3.2);
  motes.material.opacity=(1-ease(age,4.95,6.05))*(1-.39*ease(age,1.2,2.32)+.32*drift);
  for(let j=0;j<n;j++){
   const s=j%2?1:-1,f=(j+.5)/n;
   const fly=clamp(age*1.47-f*.79,0,1);
   const a=f*TAU*2.4+age*.47,burst=ease(age,4.27+f*.65,6.12);
   const r=(1.32+2.15*f)*fly*fly+1.45*burst;
   pos.setXYZ(j,s*(1.04*sin(fly*TAU)*sin(PI*fly)+r*cos(a)),
    fly*(2.8+r*.737*sin(a))+burst*(.56+2.51*f),.357-2.27*fly+.33*sin(a*4.1))
  }
  pos.needsUpdate=true
 });
 return ()=>{
  last=clockUniform.value;phase.value=0;
  memory.visible=false;image.visible=wings.visible=motes.visible=true;
  wash.opacity=motes.material.opacity=0
 }
}

function dials(api,remaining,sheet){
 const names=['鶴尾','鶴翼','鶴首'],tints=dialColors;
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
   for(let j=0;j<6;j++)at(0,0,.211,0,()=>glint(0,1.184,0,.136,c),1,0,j*PI/3);
  },scene,false);
  seal.position.set(x,y,z);seal.rotation.y=a+PI;
  const solved=()=>remaining[k]===0;
  const project=apparition(api,k,name,x,y,z,a+PI,sheet,solved);
  const hint=()=>count()===3?'三處星儀都已對準。穿過最高處的玻璃橋，在星盤前召喚星鶴。':'沿旋梯尋找另外的星儀，讓三根指針都指向金星。';
  api.action({x,z,y:y+1.53,r:4.17,done:solved,
   label:()=>solved()?name+'星儀　·　已校準　·　重播星鶴':'觸碰'+name+'星儀　·　把指針轉向金星',
   run(){
    if(solved()){project();api.say(hint(),1930);return}
    remaining[k]--;api.set('dials',remaining.slice());
    if(solved()){
     project();api.burst(x-.59*sin(a),y,z-.59*cos(a),c);
     api.say(name+'亮了！　'+count()+' / 3　'+hint(),2260)
    }else api.say('指針逆時針前進了一格。再轉 '+remaining[k]+' 格就能點亮'+name+'。',3100)
   }
  });
  obstacle(x,z,1.17,h+4.32,h-.36);
  let bloom=solved()?1:0;
  api.tick((t,dt)=>{
   hand.rotation.z+=(target-remaining[k]*PI/3-hand.rotation.z)*(1-Math.exp(-12*dt));
   seal.visible=solved();
   if(solved()&&bloom<1){
    bloom=Math.min(1,bloom+dt*1.75);
    const size=1-(1-bloom)**3;
    seal.scale.set(size,size,1)
   }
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
 batchCraneFlight(birds,zones.get('orrery'));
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

// The small floating stones share the cave's inclusions. One outward shell
// gives the four moving cuts a clear waist without a full-screen refraction pass.
function starQuartz(power){
 const shape=new T.BufferGeometry(),points=[],coords=[],triangles=[];
 const point=(j,r,y)=>[r*sin((j+.5)*PI/4),y,r*cos((j+.5)*PI/4)];
 for(let i=0;i<8;i++){
  for(const s of sides){
   // Reverse the lower half to keep the facets facing out. Alternate
   // the shoulder height as on a tide crystal.
   const j=s>0?i:i+1,h=j%2?.257:.321,g=.578-h;
   const k=points.length/3,l=i+.5-.499*s,r=i+.5+.499*s;
   const a=point(j,.297,0),b=point(j+s,.297,0);
   const c=point(j+s,.237,g*s),d=point(j,.237,h*s);
   points.push(...a,...b,...c,...d,...d,...c,0,.542*s,0);
   const u=.5+h*s/1.084,v=.5+g*s/1.084;
   coords.push(l,.5,r,.5,r,v,l,u,l,u,r,v,i+.5,.5+.5*s);
   triangles.push(k,k+1,k+2,k,k+2,k+3,k+4,k+5,k+6)
  }
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(points,3));
 shape.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
 shape.setIndex(triangles);shape.computeVertexNormals();
 const material=new T.ShaderMaterial({
  uniforms:{ore:{value:tideQuartz.inclusions(portable)},t:clockUniform,power},transparent:true,
  vertexShader:`
   varying vec2 v; varying vec3 ray,n,pigment;
   void main(){
    vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
    n=normalize(mat3(modelMatrix*instanceMatrix)*normal);
    ray=world.xyz-cameraPosition; v=uv; pigment=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   uniform sampler2D ore;
   uniform float t,power;
   varying vec2 v; varying vec3 ray,n,pigment;
   void main(){
    vec3 eye=normalize(ray),normalDir=normalize(n);
    float fresnel=1.-abs(dot(eye,normalDir));
    float light=dot(reflect(eye,normalDir),vec3(.45,.79,-.41));
    float rim=smoothstep(.474,.5,abs(fract(v.x)-.5));
    float tip=abs(2.*v.y-1.);
    float flare=4.*power*(1.-power);
    vec3 grain=texture2D(ore,vec2(v.x*.25,v.y)).rgb;
    vec2 slide=vec2(dot(eye.xz,normalDir.zx*vec2(.1,-.1)),.07*eye.y);
    vec3 inner=texture2D(ore,vec2(.5-v.x*.25,.94*v.y)+slide).rgb;
    vec3 edge=mix(vec3(.22,.32,.99),vec3(.72,1.,1.),v.y);
    float flash=pow(max(0.,light),14.);
    float facet=.5+.5*normalDir.y+.35*light+.33*fresnel;
    float strike=max(.0,1.-abs(fract(.96*v.y+.18*light+.17*grain.r+.09*sin(.65*t))-.68)*6.);
    float fire=(facet+grain.r)*(.23+v.y*.64)+.25*strike;
    vec3 col=vec3(.012,.017,.097)+pigment*fire;
    col+=edge*(.42*rim+.21*grain.g+.13*inner.g+.21*fresnel*fresnel+.46*flash);
    col+=vec3(1.,.77,.43)*grain.b*(.66+.39*sin(t*2.2));
    col+=pow(tip,4.)*vec3(.63,.86,.91)+(.22+pigment)*flare*.67;
    float alpha=.76+.23*clamp(rim+grain.g+tip+flash+flare,.0,1.);
    gl_FragColor=vec4(col,alpha);
    #include <colorspace_fragment>
   }`
 });
 const gems=new T.InstancedMesh(shape,material,4);
 gems.name='星鶴・雙尖晶';gems.instanceMatrix.setUsage(T.DynamicDrawUsage);
 gems.boundingSphere=new T.Sphere(V(0,high+2,0),1.95);
 gems.setColorAt(0,tint(0x2ebeff));gems.count=0;
 scene.add(gems);
 const small=V(.49,.49,.49),pose=new T.Matrix4();
 return (spindle,stones)=>{
  spindle.updateMatrix();gems.setMatrixAt(0,spindle.matrix);
  let next=1;
  for(let i=0;i<stones.length;i++)if(stones[i].visible){
   stones[i].updateMatrix();
   gems.setColorAt(next,tint(dialColors[i]));
   gems.setMatrixAt(next++,pose.copy(stones[i].matrix).scale(small))
  }
  if(next!==gems.count)gems.instanceColor.needsUpdate=true;
  gems.count=next;gems.instanceMatrix.needsUpdate=true
 }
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
 const stones=[],placeCrystals=starQuartz(power);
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
   hoop(0,0,0,.182,.013,warm,unlit,24);
   for(const s of sides)at(0,.291*s,0,0,()=>glint(0,0,0,.079,warm))
  },scene,false);
  gem.position.set(...polar(k*TAU/3,high+1.56,1.27));
  stones.push(gem)
 }
 const spindle=batch('心願星盤',()=>{
  ring(0,0,0,.61,.053,brass);
  ring(0,0,0,.77,.028,warm,unlit,1.15);
  ring(0,0,0,.77,.024,0x86effd,unlit,-1.15);
  for(let i=0;i<8;i++)at(0,0,0,0,()=>orb(0,.624,0,.073,.116,.07,warm,unlit),1,0,i*PI/4);
  for(const s of sides){
   disc(0,.498*s,0,.072,.031,brass,base,8);
   at(s*.539,0,0,0,()=>pinion(s,.891,mist,true))
  }
 },scene,false);
 obstacle(0,0,1.54,high+1.49,high-.5);
 api.tick(t=>{
  for(const [i,g] of stones.entries()){
   g.visible=remaining[i]===0;
   g.rotation.y=t*1.14;g.position.y=high+1.74+.093*sin(t*1.52+2.4*i)
  }
  spindle.position.y=high+2.27+.17*sin(t*1.38);
  spindle.rotation.set(.17*sin(t),t*.91,.22*sin(t*.8));
  placeCrystals(spindle,stones)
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


// Eight etched panels share one texture. The upper row holds the lunar wheel,
// small instrument, compass and projection. Beneath them are three lancets
// in the colours of the crane's train, wings and crown, and a silk stair runner.
const dialColors=[0xf7a7ff,0x71edea,0x9bbcff];
let portable=false;
function workshop(){
 const unit=portable?256:512;
 const sheet=paint(unit*4,unit*2,(ctx,w)=>{
  ctx.scale(w/2048,w/2048);
  const gold='#ffdc93',ivory='#fff4c2',bronze='#bc7948',aqua='#84ffff',pale='#d3f4ff',sky='#102346';
  const brush=(fill,line,width)=>{
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
  };
  const circle=(x,y,r,fill,line,t=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);brush(fill,line,t)};
  const path=(points,fill,line,t=1)=>{
   ctx.beginPath();for(const a of points)ctx.lineTo(...a);
   if(fill)ctx.closePath();brush(fill,line,t)
  };
  const star=(x,y,r,col=ivory)=>{
   path([[x,y-r],[x+r*.18,y-r*.18],[x+.73*r,y],[x+.18*r,y+.18*r],
    [x,y+r],[x-r*.18,y+r*.18],[x-.73*r,y],[x-r*.18,y-r*.18]],col)
  };
  const rotate=(n,fn)=>{
   ctx.save();
   for(let j=0;j<n;j++){ctx.save();fn(j);ctx.restore();ctx.rotate(TAU/n)}
   ctx.restore()
  };
  const field=(n,extent=231)=>{
   // A local, repeatable star catalogue need not touch the world's RNG.
   for(let j=1;j<n;j++){
    const r=extent*Math.sqrt(j/n),x=r*sin(j*2.39996),y=r*cos(j*2.39996),s=(j*41%17)/10;
    if(j%23)circle(x,y,.42+s*.79,j%3?pale:gold);
    else star(x,y,3+j%7)
   }
  };
  const moon=(x,y,r,f)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(sin(f)<0?-1:1,1);
   circle(0,0,r,'#253b68',gold,1.6);
   ctx.beginPath();ctx.arc(0,0,r-1,-turn,turn);
   ctx.ellipse(0,0,Math.max(.01,Math.abs(cos(f)))*(r-1),r-1,0,turn,-turn,cos(f)>0);
   brush(ivory);ctx.restore()
  };
  const shade=(x,y,r,a,b)=>{
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g
  };
  const ticks=(r,n,big,major,minor,color)=>{
   rotate(n,j=>{
    ctx.fillStyle=color;const m=j%big===0;
    ctx.fillRect(m?-1.7:-.75,-r,m?3.4:1.5,m?major:minor)
   })
  };
  const tile=(i,draw)=>{
   ctx.save();ctx.translate(256+512*(i%4),256+512*Math.floor(i/4));
   ctx.beginPath();ctx.rect(-254,-254,508,508);ctx.clip();draw();ctx.restore()
  };
  tile(0,()=>{
   circle(0,0,249,shade(0,0,244,'#115675',sky),bronze,7);
   for(const r of [242,221,216,153,146,107,68])circle(0,0,r,null,gold,2.5);
   ticks(240,180,5,17,8,gold);
   rotate(12,j=>{
    path([[0,-215],[33,-184],[0,-154],[-33,-184]],'#233661',bronze,2);
    moon(0,-185,18,j*TAU/12);star(47,-177,11,aqua);
    path([[0,-141],[17,-113],[0,-59],[-17,-113]],'#438ba2',gold,2);
    path([[0,-126],[8,-105],[0,-69]],'#ffd079');
    star(0,-105,7)
   });
   ticks(62,48,4,22,12,aqua);circle(0,0,31,gold)
  });
  tile(1,()=>{
   circle(0,0,250,shade(0,-33,251,'#264968','#111735'),bronze,5);
   field(156,188);
   for(const r of [240,217,189,184,142,99,54])circle(0,0,r,null,r>184?gold:'#6392b6',1.6);
   rotate(6,j=>{
    path([[0,-178],[22,-154],[0,-53],[-22,-154]],'#203756',bronze,1.5);
    path([[0,-175],[8,-153],[0,-115]],'#865344');
    ctx.rotate(PI/6);moon(0,-162,13,j*PI/3)
   });
   ticks(237,108,3,13,6,gold);
   for(const a of [-.47,.47]){
    ctx.beginPath();ctx.ellipse(0,0,180,78,a,0,TAU);brush(null,'#89c5d690',1.4)
   }
  });
  tile(2,()=>{
   circle(0,0,249,shade(0,0,225,'#326677','#111a3b'),bronze,3);
   circle(0,0,230,'#294663',gold,2);circle(0,0,196,sky,bronze,4);
   ticks(246,120,5,15,7,gold);
   field(90,173);
   rotate(24,j=>{
    path([[0,-228],[21,-211],[0,-198],[-21,-211]],j%2?'#172845':'#316678',bronze,2);
    if(j%2)circle(0,-212,4,ivory);else star(0,-212,13);
    ctx.beginPath();ctx.arc(0,-149,38,0,TAU);brush(null,'#b2784b',1)
   });
   for(const r of [193,176,149,87,82,66])circle(0,0,r,null,gold,1.8);
   rotate(16,j=>{
    const r=j%2?123:j%4?162:190;
    path([[0,-r],[15,-74],[0,-23],[-15,-74]],'#b96d4f',gold,1.7);
    path([[0,-r],[0,-28],[-14,-74]],j%2?'#56d5d7':ivory)
   });
   circle(0,0,47,'#17294b',gold,4);star(0,0,39,aqua)
  });
  tile(3,()=>{
   circle(0,0,249,'#0b153853',gold,2);
   circle(0,0,225,null,'#1a275bda',39);
   for(const r of [246,239,209,205,189,173])circle(0,0,r,null,r===173?'#7cddef9a':gold,r===205?2.7:1.3);
   ticks(203,120,5,14,6,ivory);
   rotate(12,j=>{
    const a=PI/12;
    ctx.beginPath();ctx.arc(0,0,234,-turn-a+.028,-turn+a-.028);brush(null,bronze,1.25);
    moon(0,-223,12,j*TAU/12);
    star(32,-223,7,aqua);star(-32,-223,7,aqua);star(0,-181,8);
    ctx.rotate(a);path([[0,-244],[6,-226],[0,-202],[-6,-226]],gold);
    path([[0,-196],[7,-178],[0,-161],[-7,-178]],'#2d5281',aqua,1.5)
   });
  });
  for(let k=0;k<3;k++)tile(4+k,()=>{
   const light=['#ffb7df','#94ffed','#c5beff'][k],mid=['#a6519c','#15798a','#4746b4'][k];
   const edge=[[-244,230],[-244,-69],[-197,-60],[-179,-143],[-126,-114],
    [-113,-162],[-71,-175],[0,-247],[71,-175],[113,-162],[126,-114],[179,-143],[197,-60],[244,-69],[244,230]];
   path(edge,shade(0,-84,291,mid,'#121e46'),bronze,11);path(edge,null,gold,3);
   ctx.save();ctx.clip();
   for(let j=0;j<24;j++){
    const a=j*TAU/24;
    path([[0,-93],[518*cos(a),-93+518*sin(a)],[518*cos(a+.262),-93+518*sin(a+.262)]],
     j%2?'#ffffff0d':'#08163742','#ffdf9659',1.6)
   }
   ctx.save();ctx.translate(0,10);field(206,247);ctx.restore();
   for(const r of [172,155,108,88,76])circle(0,-80,r,null,r===88?light:gold,2.5);
   ctx.save();ctx.translate(0,-80);ticks(153,72,6,13,6,gold);ctx.restore();
   circle(0,-88,67,shade(0,-112,75,ivory,'#ffa861'),gold,2);
   for(const s of sides){
    ctx.save();ctx.scale(s,1);
    for(let j=0;j<7;j++){
     const u=239-j*19,v=-53+j*24;
     path([[31,209],[u-35,v+31],[u,v],[u+2,v+96],[171-j*17,165],[40,226]],
      j%2?mid:'#276185',gold,2);
     path([[36,209],[u-35,v+31],[u,v]],light);
     path([[u-5,v+16],[u-6,v+70],[u-20,v+91]],'#f5d78c');
     star(u-15,v+40,8)
    }
    path([[0,92],[101,53],[232,194],[232,251],[0,251]],sky,gold,3);
    ctx.restore()
   }
   ctx.restore();
   // Individually posed, leaded-glass crane silhouettes.
   ctx.save();ctx.translate(0,-89);
   if(k===1){
    for(const s of sides){
     ctx.save();ctx.scale(s,1);
     path([[0,35],[54,-17],[92,-23],[157,-5],[66,11],[6,49]],pale,sky,3);
     for(let j=0;j<7;j++){
      const x=166-11*j,v=-67+j*14;
      path([[8,38],[64,-19+j*4],[x,v],[67,6+j*5]],j%2?light:ivory,sky,2)
     }
     ctx.restore()
    }
    path([[-17,21],[-9,-34],[0,-54],[9,-43],[0,43]],ivory,sky,3);
    path([[-9,-34],[-3,-57],[6,-61],[12,-45]],'#da4247',sky,2);
    path([[8,-53],[44,-41],[8,-41]],gold,sky,2)
   }else{
    ctx.scale(k===0?-1:1,1);ctx.rotate(k===0?-.265:-.425);
    path([[-107,49],[-38,-7],[-22,-67],[-36,-81],[3,-50],[11,0]],'#334268',sky,2);
    path([[-131,46],[-48,0],[-3,12],[36,4],[69,-35],[100,-41],[128,-33],[85,-27],[50,24],[-10,36]],ivory,sky,3);
    if(k===0)for(let i=0;i<3;i++)path([[-20,17],[-120+i*21,92-i*11],[-52,24]],light,sky,2);
    for(let j=0;j<7;j++){
     const x=-106+22*j,v=-74+3*Math.abs(j-2)+j*5;
     path([[-29+j*4,25],[x,v],[x+19,v+21],[5+j*3,11]],j%2?light:pale,'#274266',1.9)
    }
    path([[67,-35],[80,-47],[96,-43],[105,-37]],'#d64850',sky,2);
    circle(87,-33,2.6,sky)
   }
   ctx.restore();
   for(const s of sides){
    ctx.save();ctx.scale(s,1);
    for(let j=0;j<4;j++){
     path([[0,162+j*9],[112,58+j*12],[241,193+j*11]],null,j%2?bronze:gold,1.6)
    }
    ctx.restore();
    path([[s*134,198],[s*237,198],[s*237,218],[s*134,218]],'#144267',gold,3);
    for(let j=0;j<4;j++)star(s*(152+j*23),208,6)
   }
   path([[0,-233],[19,-208],[0,-184],[-19,-208]],mid,gold,2);star(0,-208,18)
  });
  tile(7,()=>{
   const silk=ctx.createLinearGradient(-255,0,255,0);
   for(const [v,c] of [[0,'#14233e'],[.075,'#233655'],[.36,'#29466a'],[.5,'#2b486e'],[.64,'#29466a'],[.925,'#233655'],[1,'#14233e']])silk.addColorStop(v,c);
   ctx.fillStyle=silk;ctx.fillRect(-256,-256,512,512);
   for(const s of sides){
    for(const x of [231,242])path([[s*x,-255],[s*x,255]],null,x===231?'#997452':gold,x===231?1:2.2);
    path([[s*237,-15],[s*245,0],[s*237,15],[s*229,0]],gold);
   }
  });
 });
 const inked=new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide,alphaTest:.4,vertexColors:true});
 const charts=Array.from({length:8},(_,k)=>{
  const g=new T.PlaneGeometry(),uv=g.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,(k%4+.008+.984*uv.getX(i))/4,(1-Math.floor(k/4)+.008+.984*uv.getY(i))/2);
  return g
 });
 function plate(k,x,y,z,w,h=w,angle=0,tilt=0,c=0xffffff){
  b.emit(charts[k],matrix(x,y,z,w,h,1,tilt,angle,0),c,inked)
 }
 return {sheet,charts,plate,inked}
}

// Faceted metal ribbons and wheel rims are flat stock, not hundreds of
// miniature tubes. The two edges can travel on different radii and levels.
function strip(pairs,c,m=base,closed=true){
 const g=new T.BufferGeometry(),p=[],idx=[];
 for(let i=0;i<pairs.length;i++){
  p.push(...pairs[i][0],...pairs[i][1]);
  if(!closed&&i===pairs.length-1)break;
  const j=i*2,k=(i+1)%pairs.length*2;
  idx.push(j,k,j+1,k,k+1,j+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
}
function rim(y,r,w,c,m=unlit,n=64){
 strip(Array.from({length:n},(_,i)=>[polar(i*TAU/n,y,r-w),polar(i*TAU/n,y,r+w)]),c,m)
}
function wheel(r,teeth,t,reverse=false){
 const out=[],inner=[],pitch=TAU/teeth;
 for(let j=0;j<teeth;j++){
  for(const [f,q] of [[0,.932],[.16,1],[.58,1],[.74,.932]]){
   const angle=(j+f)*pitch;
   out.push([polar(angle,-t,r*q),polar(angle,t,r*q)]);
   inner.push([polar(angle,t,r*.814),polar(angle,-t,r*.814)])
  }
 }
 strip(out,brass);strip(inner,copper);
 for(const k of [0,1])strip(out.map((p,j)=>k?[p[k],inner[j][1-k]]:[inner[j][1-k],p[k]]),k?0xffcf75:0xc98341);
 for(const s of sides){
  rim(s*(t+.005),r*.85,r*.017,s>0?warm:0xffc46b);
  rim(s*(t+.005),r*.89,r*.012,peacock)
 }
 const n=teeth/3;
 each(n,j=>{
  box(0,0,r*.644,.19,t*1.61,r*.546,j%2?0xd79745:copper,base,reverse?.25:-.25);
  if(!portable){
   const s=reverse?1:-1;
   box(s*.14,0,r*.804,.25,t*2.35,.25,peacock,base,PI/4);
   box(s*.14,0,r*.804,.12,t*2.43,.12,mist,unlit,PI/4)
  }
 })
}
// Fluted mechanical feathers folded around a central gold spine.
function pinion(dir,length,c,lit=false){
 for(let j=0;j<7;j++){
  const f=j/6,x=length*(1-.44*f*f),h=length*(.45-.79*f),w=length*.052;
  const root=[dir*length*(.04+.09*f),-length*f*.08,0];
  const tip=[dir*x,h,0],bend=[dir*x*.61,h*.47+length*.043,.055*length];
  const outer=[bend[0],bend[1]+w,.013],inner=[bend[0],bend[1]-w,.013];
  strip([[root,bend],[outer,tip]],j%2?0xf6ce81:0xe29454,unlit,false);
  strip([[root,inner],[bend,tip]],lit?c:j%2?0x38aaac:0x266487,unlit,false)
 }
}
function instruments(api,remaining,power,{sheet,charts,plate,inked}){
 batch('鶴羽琺瑯與黃道織帶',()=>{
  // Chronometer faces sit between the pins and raised metal bezels.
  for(let i=0;i<3;i++){
   const a=(i+1)*turn,h=(i+1)*rise;
   at(...polar(a,h,20.47),a+PI,()=>{
    plate(1,0,2.69,.139,2.156,2.156,0,0,0xc7d9e8);
    plate(0,0,2.69,-.143,2.287);
    plate(2,0,.029,.36,3.18,3.18,0,-turn)
   })
  }
  // The return gate opens over an inlaid compass on the first landing.
  plate(2,.47,.024,18.04,4.06,4.06,0,-turn);
  plate(1,-5.445,2.17,17.269,3.248,3.248,turn-.31);
  plate(2,0,high+.038,0,10.74,10.74,0,-turn);
  plate(0,0,high+1.174,0,2.718,2.718,0,-turn);
  // Individual top faces follow the exact tread elevations. On the brass
  // risers the same silk is wrapped down to the step below.
  const step=1.5*deg,cloth=new T.BufferGeometry(),p=[],uv=[],idx=[];
  function stitch(points,j,v=.74){
   const o=p.length/3;
   for(let i=0;i<4;i++){
    p.push(...points[i]);
    uv.push((3.01+.98*(i%2))/4,(.016+.968*((j+(i>1?v:0))/10))/2)
   }
   idx.push(o,o+1,o+2,o+1,o+3,o+2)
  }
  for(let j=0;j<3;j++){
   for(let i=0;i<40;i++){
    const a=turn*j+deg*15+step*i,y=level(a)+rise/80+.022;
    const across=(theta,y)=>[polar(theta,y,15.9),polar(theta,y,20.066)];
    stitch([...across(a,y),...across(a+step,y)],i%10);
    stitch([...across(a-.00049,y-(i===0?.097:rise/40)),...across(a-.00049,y)],i%10+.74,.26)
   }
  }
  cloth.setAttribute('position',new T.Float32BufferAttribute(p,3));cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  cloth.setIndex(idx);cloth.computeVertexNormals();
  // Use the same atlas material as the windows.
  b.emit(cloth,matrix(0,0,0,1,1,1,0,0,0),0xe5e8f3,inked);
  cloth.dispose();
  for(const s of sides){
   for(let j=0;j<4;j++){
    const x=-7.21-j*1.92;
    at(x,high+.09,s*2.007,turn,()=>pinion(s,.724,pearl),1,-turn);
    glint(x,high+.628,s*2.873,.158,mist)
   }
   // Flanking brass wings at the two docking collars.
   for(const [x,len] of [[-13.67,1.47],[-6.571,1.046]]){
    at(x,high+1.095,s*2.95,-turn,()=>pinion(s,len,mist,true));
    orb(x,high+1.21,s*2.95,.124,.232,.124,warm,unlit)
   }
  }
  // Inset moon phase wheels in the entry piers without raising the rail.
  for(const s of sides){
   at(s*2.7,.461,13.67,s*.193,()=>{
    plate(0,0,0,.07,1.137);
    ring(0,0,0,.563,.064,brass,base,0,0,0,portable?14:24)
   })
  }
 },scene,false);
 const trains=batch('雙層日月擒縱輪',()=>{
  at(0,2.369,0,0,()=>{
   wheel(5.12,portable?24:36,.157);
   plate(0,0,.179,0,9.29,9.29,0,-turn)
  });
  at(0,high-2.088,0,0,()=>{
   wheel(5.77,portable?24:36,.173,true);
   plate(0,0,-.181,0,10.438,10.438,0,turn);
   each(12,j=>{
    const x=4.79;
    cyl(0,-.327,x,.244,.128,.302,peacock,base,6);
    orb(0,-.514,x,.108,.157,.108,j%3?warm:mist,unlit)
   })
  })
 },scene,false);
 const vault=new T.Mesh(charts[3],new T.MeshBasicMaterial({map:sheet,transparent:true,depthWrite:false,side:T.DoubleSide}));
 vault.material.forceSinglePass=true;
 vault.name='天鶴月相圖';vault.rotation.order='YXZ';vault.rotation.y=-turn;
 vault.position.set(14.91,31.04,0);vault.scale.setScalar(18.13);scene.add(vault);
 for(const [i,g] of charts.entries())if(i!==3)g.dispose();
 api.tick((t,dt)=>{
  const p=power.value;
  trains.rotation.y+=dt*(.083+p*.112);
  vault.rotation.z-=dt*(.021+p*.034);
  vault.material.opacity=.52+remaining.reduce((a,v)=>a+(v?0:.084),0)+.174*p;
  vault.position.y=31.04+sin(t*.36)*.32
 })
}

// When looking up from a landing, the chase camera can drop behind the
// handrail. Raise the lens while preserving the aim point on the dial.
// The input angles and the traveller's heading stay unchanged.
function frameView(camera,p,yaw,pitch){
 const eye=camera.position,dx=sin(yaw),dz=-cos(yaw);
 const lift=p.y-playerJump.height+2.42-eye.y;
 if(lift<=0||pitch< -1.1)return;
 for(let k=1;k<=3;k++){
  const [x,,z]=polar(k*turn,0,20.47);
  const dist=Math.hypot(x-p.x,z-p.z);
  if(dist>=7.8||dist<.01)continue;
  const facing=((x-p.x)*dx+(z-p.z)*dz)/dist;
  const smooth=v=>{const t=clamp(v,0,1);return t*t*(3-2*t)};
  const weight=smooth((7.8-dist)/3.5)*smooth((facing-.38)/.52)*smooth((pitch+1.1)/.45);
  if(!weight)return;
  const depth=(x-eye.x)*dx+(z-eye.z)*dz;
  const up=Math.min(lift,2.35)*weight;
  eye.y+=up;
  camera.rotation.x=Math.atan2(-Math.tan(pitch)*depth-up,depth);
  return
 }
}

function towerBuild(api){
 portable=document.documentElement.classList.contains('touch');
 const power={value:0};heavens(api,power);dome();deck();mechanism(api,power);
 const remaining=api.get('found',false)?[0,0,0]:api.get('dials',[2,3,2]);
 const atlas=workshop();
 returnGate(api);dials(api,remaining,atlas.sheet);summit(api,remaining,power);
 instruments(api,remaining,power,atlas);
 stairFinches(api,remaining,level);
}
registerZone({id:'orrery',name:'天穹星塔',paths:routes(),terrain:height,frameView,spawn:[.56,16.35,-.033,-.215],light:[0xb7cdfc,2.12,0xcbb1df,0xffce71,2.51],fog:[0x534672,.0089],build:towerBuild});
})();
