'use strict';
(()=>{
const brass=0xba8250, rust=0x845254, ebony=0x292236, soot=0x3f364b, ash=0x675c74, gold=0xffc574;
const crystalBlue=0x67efff, ivory=0xffefd2, lilac=0xed95ff;
const sides=[-1,1];
const sin=Math.sin,cos=Math.cos;
function spokes(n,fn){
 for(let i=0;i<n;i++)at(0,0,0,TAU*i/n,()=>fn(i))
}
function around(n,fn){
 for(let i=0;i<n;i++)at(0,0,0,0,()=>fn(i),1,0,TAU*i/n)
}
function disk(x,y,z,r,h,c,m=base,n=24){cyl(x,y,z,r,r,h,c,m,n)}
function dustField(api,x,y,z,w,h,d,n,color,size){
 const specks=[];
 for(let i=0;i<n;i++)specks.push(rand(-w,w),rand(-h,h),rand(-d,d));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(specks,3));
 const mat=new T.PointsMaterial({size,opacity:.75,transparent:true,color,map:halo,blending:T.AdditiveBlending,depthWrite:false});
 const pts=new T.Points(geo,mat);
 scene.add(pts);
 api.tick(t=>pts.position.set(x+.46*cos(t*.57),y+.63*sin(t*.65),z+.35*sin(t*.52)));
}
function charm(x,y,z,r,c,m=unlit){
 const pts=[];
 for(let i=0;i<16;i++){
  const k=i%2?.23:i%4?.58:1;pts.push([r*k*cos(i*PI/8),r*k*sin(i*PI/8)]);
 }
 at(x,y,z,0,()=>face(pts,0,c,m))
}
function gateway(api,x,z,id,c,angle){
 const veil=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:halo});
 batch('銅環門',()=>at(x,0,z,angle,()=>{
  for(const s of sides){
   box(s*1.68,.42,0,.61,.84,.84,ash,stone);
   disk(s*1.68,.91,0,.43,.17,brass,base,8);
   beam(s*1.68,1,0,s*1.68,2,0,.24,soot);
   orb(s*1.68,2,0,.16,.37,.16,c,unlit);
  }
  for(const [r,w,col,m] of [[1.71,.14,brass,base],[1.47,.08,ebony,base],[1.42,.035,c,unlit]]){
   ring(0,1.72,0,r,w,col,m)
  }
  for(let j=-5;j<=5;j++)at(0,1.72,0,0,()=>{
   box(0,1.73,0,.19,.19,.34,gold,base,0,0,.79)
  },1,0,j*PI/10);
  shadow(0,0,0,5,3);pool(0,0,0,5,c);
  plane(0,1.7,0,3.52,3.52,c,veil);charm(0,1.7,.01,.67,ivory);
  glow(0,1.7,0,2.9,c,.51)
 }));
 wall(x,z,3.62,.72,3.5);
 api.portal(x,z,id,2.85)
}
function links(x1,y1,z1,x2,y2,z2,r,c){
 const len=Math.hypot(x1-x2,y1-y2,z1-z2),n=Math.max(1,Math.ceil(len/(r*2.01)));
 at(x1,y1,z1,Math.atan2(x2-x1,z2-z1),()=>{
  const geo=cached('undercable',()=>new T.TorusGeometry(1,.28,4,10));
  for(let k=0;k<=n;k++)b.emit(geo,matrix(0,k*len/n,0,r*.83,r*1.32,r,k%2*.19,(k%2)*PI/2+.27,0),c,base)
 },1,Math.acos((y2-y1)/len));
}
function sealArt(index){
 const map=paint(256,256,c=>{
  c.translate(128,128);
  c.lineWidth=4;c.strokeStyle=c.fillStyle='#fff';
  if(index===0){
   compassStar(c,0,0,92,8,'#fff',.31);
   strokeCircle(c,0,0,42,'#fff',3)
  }else if(index===1){
   c.beginPath();c.arc(0,0,71,Math.PI*.31,Math.PI*1.69);c.arc(32,-16,59,-1.41,1.42,true);c.fill();
   compassStar(c,28,-6,30,4,'#fff')
  }else{
   c.beginPath();c.arc(0,0,42,0,TAU);c.fill();
   for(let i=0;i<12;i++){
    c.rotate(TAU/12);c.beginPath();c.moveTo(-7,51);c.lineTo(0,82);c.lineTo(7,51);c.fill()
   }
  }
  strokeCircle(c,0,0,102,'#fff',3);
  strokeCircle(c,0,0,117,'#fff',2);
  for(let i=0;i<8;i++){c.rotate(PI/4);compassStar(c,0,109,10,4,'#fff',.48)}
 });
 return new T.MeshBasicMaterial({map,alphaTest:.39,vertexColors:true,side:T.DoubleSide})
}
function dungeon(api){
 const seals=[{name:'星',x:1.9,z:7.5,c:0xffc44b},{name:'月',x:-7,z:-1.2,c:0x9de8ff},{name:'日',x:7,z:-1.2,c:0xff7c54}];
 const icons=seals.map((_,i)=>sealArt(i));
 const motion=[],stamped=api.get('silent',false);
 let progress=stamped?3:clamp(api.get('partial',0),0,2),quiet=stamped?1:0;
 const red=0xf74d45,cyan=0x6dffe8;
 const aura=new T.MeshBasicMaterial({color:red,vertexColors:true,side:T.DoubleSide});
 const backlight=new T.PointLight(red,16,13);
 backlight.position.set(0,5,-7);scene.add(backlight);
 const pulse=glow(0,4,-10,17,red,.67);
 dustField(api,0,5,1,13,6,20,590,0xffbc6e,.18);
 function pillar(x,z){
  at(x,0,z,0,()=>{
   shadow(0,0,0,5,4.6);
   box(0,.28,0,2,.56,2,soot,stone);
   disk(0,.68,0,1.16,.24,brass,base,8);
   disk(0,4.6,0,.9,8,ash,stone,8);
   spokes(8,()=>{
    disk(0,4.7,.85,.165,7.31,soot,base,7);
    box(0,3.71,.98,.08,4.32,.071,brass)
   });
   for(const h of [1.14,1.45,6.54,6.76,8.2])disk(0,h,0,1.04,.12,brass,base,8);
   cyl(0,8.77,0,1.38,1.04,1,ash,stone,8);
   box(0,9.31,0,2.62,.26,2.62,soot,stone);
   box(0,9.56,0,2.41,.18,2.41,brass)
  });
  obstacle(x,z,1.12,10)
 }
 function flame(x,y,z,s){
  at(x,y,z,0,()=>{
   if(y<.2){
    shadow(0,0,0,2.4);
    disk(0,.16,0,.59,.32,soot,base,8);
    cyl(0,.75,0,.24,.38,1.06,ash,base,8);
    for(const j of [.38,1.22])disk(0,j,0,.41,.1,brass,base,8);
   }
   cyl(0,1.41,0,.6,.27,.32,ebony,base,10);
   disk(0,1.59,0,.62,.085,brass,base,10);
   disk(0,1.62,0,.55,.073,0xff9164,unlit,10);
   spokes(10,()=>beam(0,1.59,.57,0,1.94,.66,.063,brass,base,5,.012));
   glow(0,1.92,.06,5.2,0xff8028,.78);
   pool(0,0,0,7.4,0xff853b)
  },s);
  const fire=batch('燈焰',()=>{
   for(let j=0;j<8;j++){
    const h=rand(.39,1.1);
    cyl(rand(-.35,.35),h*.42,rand(-.32,.32),.009,.236,h,pick([0xff9c3d,0xffd466,0xf86c41]),unlit,5,rand(-.32,.32),0,rand(-.26,.26))
   }
   orb(0,.2,0,.36,.35,.36,0xfffbb1,unlit)
  },scene,false);
  fire.position.set(x,y+1.6*s,z);
  motion.push(t=>{
   fire.scale.set(s,s*(.84+.13*cos(t*6+x)+.15*sin(t*10+z)),s);
   fire.rotation.y=t*1.46+x;
  });
  if(y<.2)obstacle(x,z,s*.59,2.14*s)
 }
 function cell(x,z,a){
  at(x,0,z,a,()=>{
   box(0,4.8,-4,6.6,10,.5,ebony,stone);
   for(const s of sides)box(3.2*s,5,-2,.45,10,4.14,soot,stone);
   box(0,8.3,-1,6.45,3.5,2,ash,stone);
   face([...arc(2.4,3.55),[2.4,7.2],[-2.4,7.2]],-.74,soot,stone,.75);
   for(const [r,w,c] of [[2.45,.19,ash],[2.71,.086,brass]])arch(0,0,0,r,3.55,w,c);
   for(const s of sides)box(s*2.9,3.37,-.2,.85,6.75,.53,soot,stone);
   for(let j=-4;j<=4;j++) {
    const x=j*.53,y=6.98-Math.abs(j)*.54;
    beam(x,.05,0,x,y,0,.073,ebony,base,7);
    for(const h of [.48,2.44,3.91])orb(x,h,.093,.095,.095,.08,brass);
   }
   for(const h of [.48,2.44,3.91])box(0,h,0,4.72,.18,.15,iron);
   for(let j=-2;j<=2;j++)box(0,1.66,j*.1,1.15,2.25,.08,0x2b2140,base,PI/4*j);
   box(0,1.57,.23,.47,.47,.19,brass,base,0,0,PI/4);
   orb(0,1.57,.36,.117,.177,.13,red,unlit);
   for(const s of sides)links(s*2.4,3.67,.06,0,1.48,.38,.111,rust);
   for(let i=0;i<7;i++){
    const h=rand(.24,.89),x=rand(-1.92,1.91),z=rand(-3,-.8);
    disk(x,h/2,z,.086,h,0xc8a89b,base,7);
    orb(x,h+.086,z,.044,.115,.044,0xfed07a,unlit)
   }
   glow(1,.54,-1.86,3.4,0xff692b,.66);
   pool(0,0,-1,7,0xf67942)
  });
  wall(x,z,.72,6.6,12)
 }
 function cage(x,y,z){
  links(x,y+3,z,x,16.4,z,.133,brass);
  const obj=batch('鎖燈',()=>{
   for(const h of [0,.22,1.91,2.11])disk(0,h,0,1.1,.114,h===0||h>2?brass:soot,base,12);
   cyl(0,2.44,0,.17,1.27,.57,soot,base,12);
   spokes(12,()=>{
    disk(0,1,1,.044,2,ebony,base,6);
    beam(0,2.148,1.15,0,2.78,.1,.032,brass);
    cyl(0,-.18,1,.094,.01,.31,brass,base,5)
   });
   ring(0,2.89,0,.236,.057,brass,base,0,0,0,12);
   orb(0,1,0,.49,.81,.49,0xff9142,unlit,1);
   ring(0,1,0,.71,.062,0xfedd86,unlit,0,0,0,24)
  },scene,false);
  obj.position.set(x,y,z);
  const g=glow(x,y+1,z,6,0xff7b27,.65);
  motion.push(t=>{obj.rotation.y=t*.37+x;g.material.opacity=.61+.06*sin(t+x)})
 }


 batch('黑石迴廊',()=>{
  box(0,-.37,1,37,.74,40,ash,floor);
  box(0,17.62,1,38,.8,42,ebony,stone);
  for(const z of [-18.5,20.5]){
   box(0,8.5,z,38,18,.98,soot,stone);
   wall(0,z,37,.96,18)
  }
  for(const s of sides){
   box(14.5*s,13,1,3,9,39,ash,stone);
   for(let i=0;i<6;i++)cell(13.7*s,-14.75+6.4*i,-s*PI/2);
   for(let j=0;j<7;j++){
    const z=-17.95+6.4*j;
    pillar(s*12.55,z);
    if(j>0&&j!==6){
     cage(s*7.5,5.4+1.2*(j%2),z);
     links(s*13.13,10.4,z,s*7.5,7.97+1.2*(j%2),z,.153,brass);
     links(s*7.5,7.97+1.2*(j%2),z,s*3.4,14.57,z,.153,brass);
    }
    for(const [a,h,u,v] of [[12.54,9.4,9.16,13.07],[9.16,13.07,3.5,15.92],[3.5,15.92,0,16.8]]){
     beam(s*a,h,z,s*u,v,z,.68,soot,flat,8);
     beam(s*a,h-.6,z,s*u,v-.6,z,.102,brass);
    }
    if(j!==6){
     archStrut(s*12.76,z+3.2);
     for(const x of [3.45,9.41])box(s*x,x===3.45?16.04:13.45,z+3.2,.61,.82,6.42,soot);
    }
   }
   for(const z of [-12.31,-5.35,5.51,12.81])flame(s*(z>10?4.23:9.86),0,z,1.13);
   for(const x of [4.56,10.7]){
    box(s*x,0,2,.081,.036,37,brass);
    for(let j=0;j<19;j++)box(s*x,.012,19-j*1.92,.264,.076,.264,rust,base,PI/4);
   }
   for(let i=0;i<132;i++){
    const x=rand(8.38,13.33)*s,z=rand(-15,16.81);
    orb(x,.024,z,rand(.033,.23),rand(.022,.095),rand(.046,.15),pick([0x75535b,0x2a2035,0x40304b]),flat,0,rand(0,5))
   }
   for(const z of [19.77,-17.69]){
    box(8*s,8,z,2,16,.8,rust,stone);
    for(const y of [1,10,12,13])box(8*s,y,z,2.42,.22,1.26,brass);
    flag(s*8,11.9,z>0?18.9:-16.89,2.65,z>0?PI:0)
   }
  }
  function archStrut(x,z){
   at(x,0,z,PI/2,()=>arch(0,9.52,0,3.22,1.6,.53,soot,base,8))
  }
  for(const [r,c] of [[7.84,ebony],[7.61,brass],[4.91,brass],[4.71,ebony],[2.57,rust]])ring(0,.018,.91,r,.047,c,base,PI/2,0,0,72);
  at(0,0,.91,0,()=>spokes(32,i=>{
   box(0,.014,7.24,i%4===0?.28:.12,.06,.45,brass,base,PI/4);
   if(i%4===0){
    for(const s of sides)beam(0,.017,7.16,s*1.4,.017,4.71,.049,brass,base,5);
    box(0,.024,5.77,.46,.056,.46,ebony,base,PI/4);
    box(0,.052,5.77,.25,.029,.25,gold,base,PI/4);
   }
  }));
  for(const z of [11.51,14.78,18.03]){
   for(const s of sides)box(s*2.71,.02,z,.45,.067,.45,brass,base,PI/4)
  }
  box(0,.004,14.32,5.15,.036,11.27,0x642741);
  for(const s of sides){
   for(const x of [2.23,2.34,2.49])box(s*x,.026,14.32,.03,.029,11.27,brass);
   for(let j=0;j<20;j++)box(s*1.99,.026,8.97+j*.54,.14,.027,.14,brass,base,PI/4)
  }
  arch(0,.02,19.37,3.57,4.24,.61,ash,stone);
  arch(0,.02,19.12,3.14,4.24,.136,brass);
  at(0,0,-17.78,0,()=>{
   for(const r of [5.21,6.12,6.43,7])ring(0,7.61,0,r,.147,brass,base,0,0,0,72);
  });
  for(const s of sides)for(const [x,z] of [[3.2,-8],[4.21,18],[7.43,14],[10.58,2]]){
   for(let i=0;i<7;i++){
    const a=rand(-.45,.45)+x*s,h=rand(.2,.82),q=z+rand(-.45,.45);
    disk(a,h/2,q,.098,h,0xedd9bd,base,7);
    orb(a,h+.125,q,.059,.11,.059,0xffdd73,unlit)
   }
   glow(x*s,.55,z,3.1,0xff9918,.41);pool(x*s,.01,z,3,0xff8c21)
  }
 });
 gateway(api,0,18.34,'campus',0xffc980,PI);
 gateway(api,8,-14.58,'cave',crystalBlue,0);
 if(zones.has('forge'))gateway(api,-8,-14.58,'forge',0xff672a,0);
 const gear=batch('暮鐘輪軸',()=>{
  around(48,i=>{
   box(0,5.44,0,.36,.87,.56,brass);
   box(0,5.21,.33,.22,.22,.14,gold,base,0,0,PI/4);
   if(i%4===0){
    box(0,3.82,0,.28,2.86,.46,rust);
    box(0,4.5,.31,.55,.55,.14,brass,base,0,0,PI/4);
    box(0,4.5,.41,.27,.27,.065,0xffffff,aura,0,0,PI/4);
   }
  });
  for(const r of [5.14,4.89,3.27])ring(0,0,0,r,.196,brass,base,0,0,0,72);
  for(const r of [4.23,2.99])ring(0,0,0,r,.047,0xffffff,aura,0,0,0,72);
 },scene,false);
 gear.position.set(0,7.57,-16.2);
 const vortex=new T.Mesh(new T.CircleGeometry(5.12,72),new T.ShaderMaterial({
  uniforms:{t:clockUniform,quiet:{value:quiet}},
  vertexShader:`varying vec2 tc;
   void main(){tc=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+`
   varying vec2 tc;uniform float quiet,t;
   void main(){
    float r=length(tc),a=.23*t*(1.-.64*quiet)+r*4.;
    vec2 sw=mat2(cos(a),sin(a),-sin(a),cos(a))*tc;
    float glow=fbm(5.2*sw+t*.26);
    float value=pow(glow,2.)*1.9+.61*exp(-23.*abs(r-.77))+.81*exp(-14.*abs(r-.5));
    vec3 col=mix(vec3(.88,.10,.15),vec3(.062,.75,.94),quiet);
    gl_FragColor=vec4(vec3(.016,.013,.054)+col*value*.8,1.);
    #include <colorspace_fragment>
   }`
 }));
 vortex.position.set(0,7.57,-17.54);scene.add(vortex);
 const bell=batch('沉鐘',()=>{
  const profile=[[.13,-.28],[.58,-.38],[.6,-.77],[1.2,-.91],[1.64,-1.33],[1.79,-1.92],[2.05,-4.42],[2.51,-5.38],[2.93,-5.68],[2.91,-5.8],[2.63,-5.85],[2.18,-5.51],[1.81,-4.5],[1.5,-2.04],[.1,-1.6]];
  const body=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48);
  b.emit(body,matrix(0,0,0,1,1,1,0,0,0),0xaa6746,flat);
  for(const [r,h,w] of [[.72,-.84,.12],[1.79,-1.91,.082],[1.83,-2.19,.093],[2.02,-4.21,.102],[2.12,-4.54,.12],[2.61,-5.4,.12],[2.92,-5.71,.11]])ring(0,h,0,r,w,brass,base,PI/2);
  for(const [r,h] of [[1.82,-2.05],[2.08,-4.37],[2.49,-5.2]])ring(0,h,0,r,.048,0xffffff,aura,PI/2);
  spokes(12,()=>{
   box(0,-3.37,1.85,.93,.93,.27,ebony,base,0,0,PI/4);
   box(0,-3.37,2,.71,.71,.12,brass,base,0,0,PI/4);
   charm(0,-3.37,2.07,.43,0xffffff,aura);
   for(const s of sides)beam(0,-4.08,1.94,s*.5,-3.39,1.94,.037,gold);
  });
  ring(0,-.16,0,.57,.17,brass,base,0,0,0,26);
  disk(0,-3,0,.137,6.1,ebony);
  orb(0,-6.14,0,.53,.54,.53,brass,flat,1);
  ring(0,-6.14,0,.54,.048,0xffffff,aura,PI/2)
 },scene,false);
 bell.position.set(0,11,-11.24);
 obstacle(0,-11.24,2.75,11.3,3.86);
 batch('暮鐘神壇',()=>{
  for(const s of sides)links(0,11.22,-11.24,4.3*s,16.81,-11.24,.29,brass);
  links(0,11.22,-11.24,0,16.51,-11.24,.29,rust);
  for(const [r,h,c] of [[4.41,.14,soot],[4.21,.34,ash],[4.08,.53,brass],[3.84,.72,ebony],[3.58,.89,soot]])disk(0,h,-11.24,r,.226,c,base,32);
  for(const r of [2.9,3.13])ring(0,1,-11.24,r,.039,0xffffff,aura,PI/2);
  pool(0,1.01,-11.24,7.68,red);
  at(0,0,-11.24,0,()=>spokes(8,()=>{
   box(0,1.09,3.03,.41,.41,.26,brass,base,0,0,PI/4);
   box(0,1.09,3.21,.21,.21,.11,0xffffff,aura,0,0,PI/4)
  }));
 });
 obstacle(0,-11.24,4.15,1.3);
 const inscription=batch('鐘下三印',()=>{
  for(let i=0;i<3;i++){
   const x=(i-1)*1.97;
   cyl(x,2.48,0,.92,.92,.31,ebony,base,24,PI/2);
   plane(x,2.48,.164,1.84,1.84,seals[i].c,icons[i]);
   ring(x,2.48,0,.92,.104,brass,base,0,0,0,24);
  }
 },scene,false);
 inscription.position.z=-9.51;
 for(const [i,{x,z,name,c}] of seals.entries()){
  obstacle(x,z,1.02,2.75);
  batch('符臺',()=>{
   shadow(x,0,z,4.1);
   disk(x,.121,z,1.08,.23,ebony,base,8);
   disk(x,.267,z,.88,.11,brass,base,8);
   cyl(x,.723,z,.54,.78,.83,ash,stone,8);
   disk(x,1.2,z,.77,.21,brass,base,8);
   disk(x,1.34,z,.82,.11,ebony,base,8);
   at(x,.01,z,0,()=>spokes(8,()=>{
    beam(0,.33,.7,0,1.22,.55,.053,brass);
    box(0,.022,1.44,.22,.057,.22,c,unlit,PI/4)
   }));
   pool(x,.014,z,4.5,c);
  });
  const icon=batch(name+'印',()=>{
   ring(0,0,0,.774,.078,brass,base,0,0,0,28);
   cyl(0,0,0,.768,.768,.121,ebony,base,32,PI/2);
   for(const side of sides)plane(0,0,side*.071,1.55,1.55,c,icons[i],side>0?0:PI);
  },scene,false);
  const light=glow(x,2,z,3,c,.38);
  const bands=batch('鎮印',()=>{
   ring(x,.096,z,1.81,.046,cyan,unlit,PI/2,0,0,32);
   ring(x,.096,z,1.62,.026,cyan,unlit,PI/2,0,0,32);
   ring(x,1.26,z,.798,.048,cyan,unlit,PI/2,0,0,24);
   const path=new T.QuadraticBezierCurve3(V(x,.103,z),V(i===0?0:x*1.11,.103,-5),V((i===1?-1:i===2?1:0)*1.7,.103,-7.7)).getPoints(24);
   for(let j=1;j<path.length;j++)beam(...path[j-1].toArray(),...path[j].toArray(),.027,cyan,unlit,5)
  },scene,false);
  motion.push((t,p)=>{
   icon.position.set(x,2.42+.13*sin(t*1.4+i),z);
   const a=Math.atan2(p.x-x,p.z-z);
   icon.rotation.y=a;
   light.material.opacity=progress>i?.7:.32;
   light.material.color.setHex(progress>i?cyan:c);
   bands.visible=progress>i
  });
  api.action({x,z,y:3.53,r:3.65,done:()=>progress>i,label:()=>progress>i?name+'印已亮 · 查看銘文':'觸碰「'+name+'」印',run(){
   if(progress===3){api.say('鐘聲沉寂，三枚印記守住了洞窟。');return}
   if(i<progress){api.say('銘文刻著「星先行，月隨後，日將夜封入鐘底。」');return}
   if(i!==progress){
    api.burst(x,2,z,red);api.say('石臺在震動。銘文說「星先行，月隨後，日將夜封入鐘底。」');
    return
   }
   progress++;api.set('partial',progress%3);api.burst(x,2.4,z,c);
   if(progress===3){
    api.set('silent',true);api.stamp('無聲鐘印');api.burst(0,4,-9.4,cyan);
    api.say('三印合攏。大廳中央的金色地紋通往時砂遺庭，右前方的藍門通往晶潮洞窟。',6100)
   }else api.say(i===0?'星印亮了。銘文說「月隨後，日將夜封入鐘底。」':'月印亮了。再找東邊的日印，封住鐘聲。')
  }})
 }
 api.action({x:0,z:-8,y:2.65,r:3.82,label:()=>progress===3?'重啟三印':'讀取沉鐘銘文',run(){
  if(progress===3){progress=0;api.set('partial',0);api.set('silent',false);api.say('沉鐘再次躁動。重新點亮三座符臺，就能讓它安靜下來。')}
  else api.say('順著銘文點亮三座符臺。「星先行，月隨後，日將夜封入鐘底。」')
 }});
 const ember=new T.Color(red),sea=new T.Color(cyan);
 api.tick((t,dt,p)=>{
  quiet+=((progress===3?1:0)-quiet)*(1-Math.exp(-dt*1.9));
  gear.rotation.z=t*.097;inscription.position.y=.12*sin(t);
  bell.rotation.z=.142*sin(t*1.7)*(1-quiet);
  vortex.material.uniforms.quiet.value=quiet;
  aura.color.lerpColors(ember,sea,quiet);
  pulse.material.color.copy(aura.color);pulse.material.opacity=.42+.12*sin(t*3.4);
  backlight.color.copy(aura.color);backlight.intensity=22+6*sin(t*3.4);
  for(const tick of motion)tick(t,p)
 })
}
registerZone({id:'dungeon',name:'沉鐘地牢',spawn:[0,13.1,0,-.085],paths:[[0,1,27.52,38]],outdoor:false,fog:[0x251c37,.021],light:[0xb3c0ff,2.16,0xcc7f98,0xffbf88,1.2],build:dungeon});


/* The manta's leading and trailing edges are cut separately so the tips trail
   the shoulders as the fins flex. Texture and fin curves share the same UVs. */
function mantaRay(){
 const animal=new T.Group();scene.add(animal);
 const darkBlue=0x193368,skyBlue=0x58cffa;
 batch('晶潮鰩',()=>{
  orb(0,.04,-.09,1.52,.66,2.42,darkBlue,flat,1);
  orb(0,-.18,.19,1.46,.55,2.24,skyBlue,flat,1);
  orb(0,-.36,.33,1.33,.41,1.86,0x8bf5ff,unlit,1);
  orb(0,.01,1.58,1.28,.58,.87,0x245095,flat,1);
  orb(0,-.11,2.14,1,.28,.31,0x99fafa,unlit,1);
  orb(0,-.11,2.43,.42,.067,.048,0x213258,unlit,1);
  for(const s of sides){
   orb(s*.83,.083,2.21,.204,.212,.152,0x242259,unlit,1);
   orb(s*.83,.091,2.32,.122,.13,.074,gold,unlit,1);
   orb(s*.83,.089,2.367,.057,.095,.041,0x092d54,unlit,1);
   orb(s*.81,.131,2.401,.032,.026,.012,0xfffaff,unlit,1);
   for(let j=0;j<6;j++){
    const a=j*PI/8;
    orb(s*(.89-.079*j),-.665,-.11-.19*j,.089,.081,.078,0x2773ba,unlit);
    orb(s*(1.04+.27*sin(a)),.11+.28*sin(a),1.78-j*.32,.059,.061,.066,gold,unlit);
   }
   const horn=new T.CatmullRomCurve3([V(s*1.06,.02,1.52),V(s*1.36,-.15,2.12),V(s*1.33,-.22,2.79),V(s*1.23,.11,3.27),V(s*1.47,.34,3.54)]).getPoints(12);
   for(let j=0;j<12;j++)beam(...horn[j].toArray(),...horn[j+1].toArray(),.286-.021*j,
     [3,7].includes(j)?0xfbd27a:j<4?0x3664af:0x6ee2ee,unlit,9,.269-.021*j);
   for(let j=0;j<3;j++){
    const base=s*(.26+j*.24);
    beam(base,.48,1.12,base*1.36,1.42-j*.2,.44,.186,j===0?0xf1d89b:crystalBlue,unlit,5,.001)
   }
  }
  charm(0,.279,2.41,.294,0xffedb1);
  ring(0,1.64,0,1.45,.031,0xffdb88,unlit,PI/2);
  ring(0,1.64,0,1.29,.016,0xffdb88,unlit,PI/2);
  at(0,1.64,0,0,()=>spokes(12,()=>orb(0,0,1.48,.041,.095,.046,0xfffdad,unlit)));
 },animal,false);
 const pattern=paint(1024,512,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w,h);['#72f5f7','#144385','#41318b','#5c96f8','#8bfff6'].forEach((v,i)=>g.addColorStop(i/4,v));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<200;i++)compassStar(ctx,rand(0,w),rand(0,h),rand(1,6),4,'#affaff');
  for(let j=0;j<5;j++){
   ctx.beginPath();
   for(let x=0;x<=w;x+=3){
    const y=h*(.49+.23*sin(x*.008+j*.11)+j*.019+.014*sin(x*.037));
    ctx.lineTo(x,y)
   }
   ctx.strokeStyle=j%4?'#85fff47a':'#c0ffffe9';ctx.lineWidth=j%4?2:4;ctx.stroke();
  }
  for(let j=0;j<8;j++){
   const x=80+125*j,y=h*(.49+.23*sin(x*.008)+.025*sin(x*.037));
   compassStar(ctx,x,y,37,4,'#f7e391',.21);strokeCircle(ctx,x,y,23,'#d5fffc',3)
  }
  ctx.fillStyle='#96ffff';ctx.fillRect(0,0,w,14);ctx.fillRect(0,h-12,w,12);
  ctx.fillStyle='#f9c66d';ctx.fillRect(0,20,w,5);ctx.fillRect(0,h-23,w,5)
 });
 const wings=[];
 for(const s of sides){
  const wing=new T.Mesh(new T.PlaneGeometry(1,1,32,18),new T.MeshBasicMaterial({map:pattern,side:T.DoubleSide}));
  wing.frustumCulled=false;animal.add(wing);wings.push([s,wing.geometry.attributes.position])
 }
 const tails=[];
 for(const i of [-1,0,1]){
  const geo=new T.PlaneGeometry(1,1,1,38),obj=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:i===0?0x81f8fe:0xffcf90}));
  obj.frustumCulled=false;animal.add(obj);
  const gem=batch('引潮珠',()=>orb(0,0,0,.11,.13,.17,ivory,unlit),animal,false);
  tails.push([i,geo.attributes.position,gem])
 }
 function swim(t){
  for(const [s,attr] of wings){
   for(let i=0;i<attr.count;i++){
    const u=(i%33)/32,v=Math.floor(i/33)/18;
    const x=.64+u*5.57,z=1.95-2.57*u*u-4.05*v*Math.pow(1-u,.77);
    const y=.38*sin(PI*v)*(1-u)+1.86*Math.pow(u,1.38)*sin(t*1.74-u*2.17-v*.8)+.09*cos(z*2.8+t*3)*u;
    attr.setXYZ(i,x*s,y,z)
   }
   attr.needsUpdate=true
  }
  for(const [s,attr,gem] of tails){
   for(let j=0;j<=38;j++){
    const u=j/38,x=s*(.42+.67*u)+.82*u*sin(t*1.66-6*u+s*.19),y=.55*u*cos(t*1.55-9*u+s*.6),z=-1.16-u*(6.22-s*s*1.22);
    const r=(1-u*.87)*(s?.085:.216);
    attr.setXYZ(j*2,x-r,y,z);attr.setXYZ(j*2+1,x+r,y+.046,z);
    if(j===38)gem.position.set(x,y,z)
   }
   attr.needsUpdate=true
  }
 }
 return {animal,swim}
}
// Narrow prisms and their triangular caps share a gradient. Faceted normals,
// luminous seams and moving bands suggest light travelling inside the stone.
function crystalFactory(spectrum){
 const side=new T.CylinderGeometry(.69,1,1,6,1,true);
 const cap=new T.CylinderGeometry(.001,.69,1,6);
 const crystalMat=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms:{t:clockUniform,spectrum},
  vertexShader:`varying vec3 tint,n;varying vec2 v;varying vec3 p;
   void main(){
    tint=color;v=uv;n=normalize(normalMatrix*normal);
    vec4 loc=modelViewMatrix*vec4(position,1.);p=loc.xyz;
    gl_Position=projectionMatrix*loc;
   }`,
  fragmentShader:`
   varying vec3 tint,n,p;varying vec2 v;uniform float t,spectrum;
   void main(){
    vec3 cd=mix(tint,tint.bgr,spectrum);
    float f=1.-abs(dot(normalize(n),normalize(p)));
    float g=abs(fract(v.x*6.)-.5);
    float rim=smoothstep(.477,.502,g);
    float gleam=.08*sin(19.*v.y-2.*t+v.x*2.);
    float b=.45+.22*n.x-.12*n.z+.16*n.y;
    vec3 col=cd*(.08+v.y*.72)*(.47+f+b+gleam)+vec3(.30,.39,.55)*rim*(.21+v.y);
    col+=vec3(.66,.67,.74)*pow(v.y,7.)*.83;
    gl_FragColor=vec4(mix(vec3(.017,.015,.067),col,exp(-.00042*dot(p,p))),1.);
    #include <colorspace_fragment>
   }`
 });
 function shard(x,y,z,r,h,a,lean,c){
  at(x,y,z,a,()=>{
   b.emit(side,matrix(0,.385*h,0,r,.77*h,r,0,0,0),c,crystalMat,1,.77);
   const top=cached('prism-tip',()=>{
    const geo=cap.clone(),uv=geo.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setY(k,.77+.23*uv.getY(k));
    return geo
   });
   b.emit(top,matrix(0,.885*h,0,r,.23*h,r,0,0,0),c,crystalMat)
  },1,lean);
 }
 const colors=[0x53dcff,0x3561e4,0xb77efe,0x6affd2,0xfd87d7];
 function geode(x,y,z,s,i,lit=false){
  const c=colors[i];
  shard(x,y,z,s*.213,s,rand(0,6),rand(-.21,.21),c);
  for(let k=0;k<7;k++){
   const a=k*TAU/7;
   shard(x+.18*s*sin(a),y,z+.18*s*cos(a),s*rand(.054,.151),rand(.29,.83)*s,a,rand(.26,.72),k%4===3?colors[(i+1)%colors.length]:c)
  }
  if(lit)glow(x,y+s*.59,z,s*1.82,c,.39)
 }
 return {geode,shard}
}
function cavernWater(spectrum){
 const waterMat=new T.ShaderMaterial({
  uniforms:{t:clockUniform,spectrum},
  vertexShader:`
   varying vec3 p;
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:noiseGLSL+`
   varying vec3 p;uniform float t,spectrum;
   void main(){
    vec2 v=p.xz;
    float rip=noise(v*vec2(1.5,7.)+vec2(0.,t*.65))*.63+noise(v*vec2(3.,12.)+vec2(0.,-t*.4))*.37;
    float drift=noise(.86*v+t*.13)+.13*rip;
    vec3 col=mix(vec3(.002,.016,.052),vec3(.005,.138,.23),smoothstep(.27,.84,drift));
    col+=vec3(.012,.08,.09)*sin(v.y*.45+rip*5.);
    float fall=smoothstep(4.,20.,-v.y)*exp(-.014*v.x*v.x);
    float shine=pow(rip,4.)*fall*3.;
    col+=vec3(.21,.88,.91)*(shine+.25*fall);
    col+=vec3(.89,.97,.99)*pow(rip,14.)*1.68;
    col=mix(col,col.bgr,spectrum*.83);
    gl_FragColor=vec4(max(vec3(.0),col),1.);
    #include <colorspace_fragment>
   }`
 });
 const water=new T.Mesh(new T.PlaneGeometry(135,135),waterMat);
 water.rotation.x=-PI/2;water.position.y=-1.15;scene.add(water);
 const fallsMat=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:clockUniform,spectrum},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+`
   varying vec2 v;uniform float spectrum,t;
   void main(){
    float rib=noise(vec2(v.x*48.+.13*sin(t+v.y*8.),v.y*4.+t*2.4));
    float q=noise(vec2(v.x*85.,v.y*5.+t*3.3));
    float a=smoothstep(.0,.19,v.x)*smoothstep(.0,.15,1.-v.x)*smoothstep(.0,.15,1.-v.y);
    vec3 col=vec3(.035,.48,.83)+vec3(.34,.61,.71)*pow(q,3.);
    col=mix(col,col.bgr,spectrum*.73);
    gl_FragColor=vec4(col,a*(rib+.13)*.71);
    #include <colorspace_fragment>
   }`
 });
 for(const [x,z,h,w] of [[0,-22.6,21,10],[-17,-26,14,6],[17,-26,14,6],[-25,0,21,14],[25,0,21,14]]){
  const falls=new T.Mesh(new T.PlaneGeometry(w,h+1.4),fallsMat);
  falls.position.set(x,h/2-1,z);if(x>24||x< -24)falls.rotation.y=x>0?-PI/2:PI/2;
  scene.add(falls)
 }
}

function cave(api){
 const spectrum={value:api.get('rose',false)?1:0};
 const {geode,shard}=crystalFactory(spectrum);
 const basalt=0x223351,glacier=0x42618b,surface=0x6385a1;
 let tuned=spectrum.value,called=false,distance=0,twinkle=false;
 cavernWater(spectrum);
 dustField(api,0,7,0,27,10,25,1500,0x81e7ff,.31);
 dustField(api,0,3,2,17,5,19,320,0xffc981,.24);
 const animalLight=new T.PointLight(crystalBlue,19,18);scene.add(animalLight);
 function shelf(x,y,z,r){
  cyl(x,(y-4)/2,z,r,r*1.13,y+4,basalt,flat,6);
  cyl(x,y-.13,z,r*1.03,r,.26,pick([glacier,0x324b6a,0x413672,0x385e77]),flat,6);
 }
 function fungi(x,y,z,s,c){
  at(x,y,z,rand(0,TAU),()=>{
   for(let i=0;i<7;i++){
    const a=TAU*i/7,w=rand(.21,.55),h=rand(.47,1.64),u=.71*sin(a),v=.71*cos(a);
    beam(u*.78,0,v*.78,u,h,v,.094,0x9dcddd,base,6,.044);
    orb(u,h,v,w,.48*w,w,c,unlit,1);
    orb(u,h-.02,v,w,.28*w,w,ivory,unlit);
    for(let k=0;k<4;k++)orb(u+w*.51*sin(k*1.57),h+w*.38,v+w*.51*cos(k*1.57),w*.12,w*.09,w*.12,ivory,unlit)
   }
   pool(0,0,0,5,c);
  },s);
 }
 batch('萬年晶脈',()=>{
  for(let j=0;j<110;j++){
   const a=TAU*j/110,r=rand(40,46),x=r*sin(a),z=r*cos(a);
   orb(x,10,z,rand(5,11),rand(15,30),rand(6,13),pick([0x26254d,0x21244a,0x202b4e]),flat,1,a);
   const k=rand(.74,.93),h=rand(5,21);
   shelf(x*k,h,z*k,rand(1.5,3.5));
   if(j%2===0)geode(x*k,h-.7,z*k,rand(5.5,12),j%5);
  }
  for(let i=0;i<240;i++){
   const x=rand(-34,34),z=rand(-39,33),h=rand(4,18);
   cyl(x,28-.5*h,z,rand(1,4),.033,h,pick([basalt,0x3b294e,0x303965]),flat,6,rand(-.12,.12),0,rand(-.17,.17))
  }
  box(0,29,0,120,3,120,0x171632);
  for(const s of sides){
   for(let j=0;j<24;j++){
    const a=TAU*j/24;
    const x=s*(17.4+7*cos(a)),z=-18.2+5*sin(a),h=rand(-.9,4.5),r=rand(1.14,2.7);
    shelf(x,h,z,r);if(j%3===0)geode(x,h-.33,z,rand(3.4,11.8),j%5)
   }
   for(let j=0;j<40;j++){
    const x=s*rand(4.6,25.4),z=rand(6.6,23),h=rand(-1,2.35);
    shelf(x,h,z,rand(.91,2.47));
    if(j%3===0)geode(x,h-.21,z,rand(2,8.5),j%5,j%6===0)
   }
   for(let j=0;j<7;j++){
    const x=s*(7.2+j*.82),z=-18.8-j*.37,h=rand(-.77,1.71);
    shelf(x,h,z,1.51);geode(x,h-.27,z,rand(2.4,7.84),j%3,j%2===0)
   }
   for(let i=0;i<17;i++){
    const a=i/16,x=(9-6*a*a)*s,y=14.7*a,z=-23.5;
    orb(x,y,z,2.24,2.38,1.58,basalt,flat,0,a*1.41);
    if(i%3===0)shard(x,y,z,.82,rand(2.5,5.61),s*PI/2,.8,crystalBlue)
   }
  }
  for(let i=0;i<17;i++)orb(rand(-4,4),rand(14.2,16.7),-23.6,2.84,2.38,2,basalt,flat,0,rand(-.6,.6));
  for(const r of [4.71,5.09])ring(0,7.5,-22,r,.026,0xb5f5ff,unlit,0,0,0,72);
  at(0,7.5,-22,0,()=>around(24,i=>{
   const size=i%3===0?.34:.14;
   box(0,4.91,0,size,size,.12,0xffdba2,unlit,0,0,PI/4)
  }));
  for(const [x,z,sz] of [[-4.5,14,4.74],[4.7,10,4.7],[7.2,-5.98,5.91],[-7.63,-6,6.32],[10.1,-3.82,3.62],[-11.8,-3.21,3.18]]){
   shelf(x,.36,z,1.51);geode(x,.16,z,sz,x<0?2:0,true);
  }
 },scene,false);
 function platform(x,z,w,d){
  box(x,-1.23,z,w,2.41,d,basalt,stone);
  box(x,-.087,z,w,.174,d,surface,floor);
  for(const s of sides)for(let k=-w/2;k<=w/2;k+=1.2)shelf(x+k,-.12,z+s*d/2,.75);
  for(const s of sides)for(let k=-d/2;k<=d/2;k+=1.2)shelf(x+s*w/2,-.12,z+k,.75);
 }
 function runway(x,z,w,d){
  const count=Math.round(d/.48);
  for(let j=0;j<count;j++){
   const q=-d/2+d*(j+.5)/count;
   box(0,-.11,q,w+rand(-.08,.12),.224,d/count-.022,pick([0x604762,0x493650,0x674658,0x513e5a]));
   for(const s of sides)disk(s*(w/2-.37),.019,q,.034,.021,brass,base,6);
  }
  const countPosts=Math.ceil(d/3.05);
  for(const s of sides){
   const u=s*(w/2-.21);
   box(u,-.32,0,.34,.46,d+.21,basalt);
   for(let j=0;j<=countPosts;j++){
    const v=-d/2+d*j/countPosts;
    disk(u,.03,v,.14,2.36,0x55394e,base,8);
    disk(u,1.08,v,.23,.09,brass,base,8);
    orb(u,1.29,v,.114,.21,.114,ivory,unlit);
    if(j%2===0)glow(u,1.32,v,2,0xffb767,.81);
    if(j<countPosts){
     const step=d/countPosts;
     for(let k=0;k<8;k++){
      const f=k/8,l=(k+1)/8;
      beam(u,.93-.25*sin(f*PI),v+step*f,u,.93-.25*sin(l*PI),v+step*l,.043,brass,base,5)
     }
    }
   }
  }
 }
 batch('汐光棧道',()=>{
  platform(0,.47,14,10.94);platform(0,21,10,6);
  at(0,0,12,0,()=>runway(0,0,5.6,12.16));
  for(const s of sides){
   platform(s*18.5,0,9.1,10);
   at(s*10.5,0,.5,PI/2,()=>runway(0,0,3.8,7.11));
   for(const [x,z,h,c] of [[4.8,-3.68,3.24,2],[5.82,4.92,2.98,0],[21.4,-3.73,5.43,1],[15.42,-4,3.61,3],[21.16,3.87,4.7,0],[17.54,4.2,2.66,4],[4,21.6,3.66,3]]){
    geode(s*x,-.13,z,h,c,true);obstacle(s*x,z,.42*h,h);
    pool(s*x,.01,z,h*1.87,0x379cfe);shadow(s*x,.01,z,h)
   }
   for(const [x,z] of [[3.71,4.86],[5.8,3.56],[5.96,-2.13],[3.28,-4.4],[21.58,1.68],[17,-4.12],[15.26,3.71],[3.67,19.64]]){
    fungi(s*x,.01,z,rand(.47,.89),pick([lilac,crystalBlue,0xffb76d]));
    obstacle(s*x,z,.38,.78)
   }
  }
  for(const r of [2.75,3.1,3.19])ring(0,.02,0,r,.031,r===3.1?brass:0x7bf3ff,unlit,PI/2);
  spokes(24,i=>{
   box(0,.013,2.93,.124,.039,.124,ivory,unlit,PI/4);
   if(i%3===0)for(const s of sides)beam(0,.024,2.62,.63*s,.024,1.25,.027,gold,unlit,5)
  });
  for(const [x,z] of [[18.54,-.66],[0,-3.75],[-18.43,2.23]]){
   shadow(x,.01,z,3.39);
   disk(x,.14,z,.91,.28,basalt,base,8);
   disk(x,.29,z,.81,.11,gold,base,8);
   cyl(x,.83,z,.36,.76,1.09,glacier,stone,8);
   disk(x,1.35,z,.74,.14,brass,base,8);
   disk(x,1.43,z,.69,.046,crystalBlue,unlit,8);
   obstacle(x,z,.89,2.73)
  }
  // The prongs of the tide harp frame the swimming creature.
  for(const s of sides){
   beam(.51*s,1.43,-3.75,.78*s,2.32,-3.75,.102,brass,base,9,.045);
   beam(.78*s,2.32,-3.75,.5*s,2.72,-3.75,.052,gold);
   orb(.5*s,2.72,-3.75,.085,.115,.085,ivory,unlit);
   for(let j=0;j<3;j++)beam((.1+j*.16)*s,1.42,-3.75,(.1+j*.16)*s,2.62,-3.75,.013,crystalBlue,unlit,4);
  }
  beam(-.59,2.62,-3.75,.59,2.62,-3.75,.057,gold);
  glow(0,2,-3.75,3.1,crystalBlue,.58);
  shard(-18.43,1.51,2.23,.39,1.42,0,0,lilac);
  ring(-18.43,2.15,2.23,.84,.074,brass);
  fungi(18.54,1.46,-.66,.71,0xff95ea)
 });
 gateway(api,0,22.41,'campus',0xffcb85,PI);
 gateway(api,-18.47,-3.37,'dungeon',0xfa7647,0);
 const {animal,swim}=mantaRay();
 const tide=batch('潮汐回音',()=>{
  for(const r of [3,3.28,3.42])ring(0,0,0,r,.041,crystalBlue,unlit,PI/2,0,0,72);
  spokes(8,()=>orb(0,0,3.26,.09,.11,.24,gold,unlit))
 },scene,false);
 const jellies=[];
 for(let j=0;j<12;j++){
  const c=pick([0xff9ed6,0x79fcea,0x9be1ff,0xffccb0]);
  const obj=batch('浮燈水母',()=>{
   orb(0,0,0,.57,.39,.57,c,unlit,1);
   ring(0,-.15,0,.54,.043,ivory,unlit,PI/2,0,0,14);
   spokes(6,i=>{
    beam(0,-.13,.35,.1,-.73,.37,.02,c,unlit,5);
    beam(.1,-.73,.37,0,-1.13-(i%3)*.21,.31,.027,c,unlit,5,.004)
   })
  },scene,false);
  jellies.push(obj)
 }
 const aura=glow(0,4,-12,11,crystalBlue,.28);
 let lift=0;
 api.action({x:0,z:-3.75,y:3.1,r:3.41,done:()=>called,label:()=>called?'放飛晶潮鰩':'撥動潮汐琴，呼喚晶潮鰩',run(){
  called=!called;api.burst(0,2.31,-3.75,crystalBlue);
  if(called){
   api.stamp('晶潮鰩印');api.say('晶潮鰩正朝琴聲游來。抬頭看看牠翅膀上的星圖。')
  }else api.say('晶潮鰩向瀑布游去，尾端的星光在水面散開。')
 }});
 api.action({x:-18.43,z:2.23,y:3.22,r:3.06,label:()=>tuned?'喚回靛藍潮':'喚起玫瑰潮',run(){
  tuned=1-tuned;api.set('rose',!!tuned);
  api.burst(-18.43,2.2,2.23,lilac);
  api.say(tuned?'礦脈染上了玫瑰色，連水面都跟著換了顏色。':'靛藍色的潮水重新漫過晶脈。')
 }});
 api.action({x:18.54,z:-.66,y:3.14,r:3.42,label:()=>twinkle?'送浮燈水母回水裡':'輕碰菇傘，喚醒浮燈水母',run(){
  twinkle=!twinkle;api.burst(18.54,2.2,-.66,lilac);
  api.say(twinkle?'水母從湖底浮上來了。牠們在洞頂尋找星光。':'浮燈水母收起觸手，沉回湖中。')
 }});
 api.tick((t,dt)=>{
  const ease=1-Math.exp(-dt*1.42);
  spectrum.value+=(tuned-spectrum.value)*ease;
  distance+=((called?1:0)-distance)*(1-Math.exp(-dt*.91));
  const orbit=t*.195,cruise=1-distance;
  animal.position.set(7.1*sin(orbit)*cruise,6.35+.73*sin(t*.86)-1.26*distance,-14.82+3.3*cos(orbit)*cruise+4.16*distance);
  animal.rotation.set(.157+.068*cos(t*.77),.58*cos(orbit)*cruise,-.29*sin(t*.89)*cruise);
  animalLight.position.copy(animal.position);animalLight.position.y-=2.1;
  aura.position.copy(animal.position);swim(t);
  tide.position.set(animal.position.x,-1.08,animal.position.z);tide.rotation.y=t*.38;
  const f=1.14+.17*sin(t*1.97);
  tide.scale.set(f,1,f);
  lift+=((twinkle?1:0)-lift)*(1-Math.exp(-dt*1.02));
  for(const [i,o] of jellies.entries()){
   o.visible=lift>.023;
   const a=i*.78+t*.23,h=lift*(4.8+4.4*sin(i*4.31)*.68+2.2)-2;
   o.position.set(18.5+4.21*sin(a),h+sin(t*1.26+i)*.72,-4.82+3.28*cos(a));
   const s=.71+sin(t*2+i)*.13;
   o.scale.set(s*lift,(1.3-s*.5)*lift,s*lift);o.rotation.z=.23*cos(t+i)
  }
 })
}
registerZone({id:'cave',name:'晶潮洞窟',spawn:[0,15.32,0,-.094],
 paths:[[0,12,5.34,12.24],[0,.47,14,10.94],[0,21,10,6],[-10.5,.5,7.13,3.57],[10.5,.5,7.13,3.57],[-18.5,0,9.1,10],[18.5,0,9.1,10]],
 outdoor:false,fog:[0x242554,.025],light:[0xafcfff,2.7,0xa687ea,0x759dfa,1.12],build:cave});

})();
