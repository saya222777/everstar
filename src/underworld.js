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
 const red=0xff6641,cyan=0x6dffe8;
 const aura=new T.MeshBasicMaterial({color:red,vertexColors:true,side:T.DoubleSide});
 const backlight=new T.PointLight(red,16,13);
 backlight.position.set(0,5,-7);scene.add(backlight);
 const pulse=glow(0,4,-10,12,red,.42);
 dustField(api,0,5,1,13,6,20,590,0xbadeff,.131);
 // The cells sit deep below the school. Their narrow water gates carry
 // slivers of blue light down to the old stones between the braziers.
 const tideGlass=new T.MeshBasicMaterial({vertexColors:true,alphaTest:.45,map:paint(192,384,(c,w,h)=>{
  c.beginPath();c.moveTo(6,h);c.lineTo(6,118);c.quadraticCurveTo(6,54,96,3);
  c.quadraticCurveTo(186,54,186,118);c.lineTo(186,h);c.closePath();c.clip();
  const wash=c.createLinearGradient(0,0,0,h);
  for(const [f,col] of [[0,'#9addf4'],[.31,'#468fbe'],[.65,'#204476'],[1,'#1d203c']])wash.addColorStop(f,col);
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(let i=0;i<22;i++){
   const x=92+91*sin(3.64*i),y=34+(i*97)%302;
   c.fillStyle='#baf3ff9a';c.beginPath();c.arc(x,y,1.4+sin(i)*.8,0,TAU);c.fill()
  }
  for(let i=0;i<16;i++){
   const x=8+i*13;
   c.fillStyle=i%2?'#23375a':'#212949';c.beginPath();c.moveTo(x-11,h);
   c.lineTo(x,217+32*sin(i*1.64));c.lineTo(x+14,h);c.fill()
  }
 })});
 const moonbeams=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,
  opacity:.49,blending:T.AdditiveBlending,map:paint(256,256,c=>{
   const g=c.createLinearGradient(0,0,0,256);
   g.addColorStop(0,'#a6ebff00');g.addColorStop(.23,'#98ddffb8');g.addColorStop(.67,'#579cff73');g.addColorStop(1,'#5979ff00');
   for(let j=0;j<9;j++){c.fillStyle=g;c.globalAlpha=.57+.27*sin(j);c.fillRect(12+26*j,0,20,256)}
  })});
 function sluice(x,z,a,idx){
  at(x,0,z,a,()=>{
   plane(0,3.75,-3.701,2.61,4.96,0xffffff,tideGlass);
   arch(0,1.26,-3.61,1.29,3.13,.104,ash,base,5);
   box(0,1.238,-3.48,3.069,.174,.49,ash);
   box(0,3.713,-3.58,.103,4.921,.098,ebony);
   box(0,4.237,-3.57,2.478,.089,.123,soot);
   plane(0,3.44,-3.322,5.841,7.327,0x54aaff,litMat);
   // Separate rays from a single notched shaft, crossing the bars.
   if(idx>0&&idx<5){
    plane(0,2.88,.326,3.986,9.272,0xb2edff,moonbeams,0,-.933);
    plane(0,.034,3.221,3.835,6.419,0x779edf,moonbeams,0,-PI*.5)
   }
  })
 }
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
  beam(x,y+2.44,z,x,14.45,z,.063,ebony,base,6);
  links(x,y+2.36,z,x,y+3.42,z,.133,brass);
  at(x,y,z,0,()=>{
   for(const h of [.147,.249,1.863,1.96])disk(0,h,0,.69,.085,h<.2||h>1.91?brass:soot,base,8);
   cyl(0,2.229,0,.11,.792,.519,soot,base,8);
   cyl(0,-.069,0,.653,.113,.472,ebony,base,8);
   cyl(0,-.36,0,.162,.071,.148,gold,base,8);
   spokes(8,()=>{
    disk(0,1.041,.633,.041,1.679,ebony,base,5);
    beam(0,1.94,.78,0,2.473,.115,.032,brass,base,5)
   });
   orb(0,1,0,.368,.678,.368,0xffb564,unlit,1);
   orb(0,-.491,0,.078,.17,.078,gold,unlit)
  });
  const g=glow(x,y+1,z,4.46,0xff923c,.52);
  motion.push(t=>{g.material.opacity=.51+.06*sin(t+x)})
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
   for(let i=0;i<6;i++){
    cell(13.7*s,-14.75+6.4*i,-s*PI/2);
    sluice(13.7*s,-14.75+6.4*i,-s*PI/2,i)
   }
   for(let j=0;j<7;j++){
    const z=-17.95+6.4*j;
    pillar(s*12.55,z);
    if(j>0&&j!==6){
     cage(s*7.5,5.5+.91*(j%2),z);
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
   for(const z of [-12.31,-5.35,5.51,12.81])flame(s*(z>10?4.91:9.86),0,z,.949);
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
  box(0,.004,14.32,5.15,.036,11.27,0x36486c);
  for(const s of sides){
   for(const x of [2.23,2.39])box(s*x,.026,14.32,.038,.029,11.27,brass);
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
    float value=pow(glow,2.)*.38+.38*exp(-18.*abs(r-.77))+.55*exp(-8.*abs(r-.5));
    vec3 col=mix(vec3(.77,.23,.13),vec3(.052,.72,.88),quiet);
    gl_FragColor=vec4(vec3(.009,.019,.055)+col*value,1.);
    #include <colorspace_fragment>
   }`
 }));
 vortex.position.set(0,7.57,-17.54);scene.add(vortex);
 const bell=batch('沉鐘',()=>{
  const profile=[[.13,-.28],[.58,-.38],[.6,-.77],[1.2,-.91],[1.64,-1.33],[1.79,-1.92],[2.05,-4.42],[2.51,-5.38],[2.93,-5.68],[2.91,-5.8],[2.63,-5.85],[2.18,-5.51],[1.81,-4.5],[1.5,-2.04],[.1,-1.6]];
  const body=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48);
  b.emit(body,matrix(0,0,0,1,1,1,0,0,0),0x497779,base);
  for(const [r,h,w] of [[.72,-.84,.12],[1.79,-1.91,.082],[1.83,-2.19,.093],[2.02,-4.21,.102],[2.12,-4.54,.12],[2.61,-5.4,.12],[2.92,-5.71,.11]])ring(0,h,0,r,w,brass,base,PI/2);
  for(const [r,h] of [[1.82,-2.05],[2.08,-4.37],[2.49,-5.2]])ring(0,h,0,r,.048,0xffffff,aura,PI/2);
  spokes(4,()=>{
   cyl(0,-3.337,1.93,.743,.743,.128,brass,base,24,PI/2);
   cyl(0,-3.337,2.006,.651,.651,.067,ebony,base,24,PI/2);
   charm(0,-3.337,2.054,.542,0xffffff,aura);
   for(const s of sides)orb(s*.923,-3.337,1.674,.086,.101,.091,gold)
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
  pulse.material.color.copy(aura.color);pulse.material.opacity=.22+.06*sin(t*3.4);
  backlight.color.copy(aura.color);backlight.intensity=14+4*sin(t*3.4);
  for(const tick of motion)tick(t,p)
 })
}
registerZone({id:'dungeon',name:'沉鐘地牢',spawn:[0,13.1,0,-.085],paths:[[0,1,27.52,38]],outdoor:false,fog:[0x16213d,.022],light:[0xabbcff,2.18,0x8197b9,0xffcb87,1.09],build:dungeon});


/* The manta's leading and trailing edges are cut separately so the tips trail
   the shoulders as the fins flex. Texture and fin curves share the same UVs. */
function mantaRay(small){
 const animal=new T.Group();scene.add(animal);
 const darkBlue=0x193368,skyBlue=0x58cffa;
 const satin=new T.MeshPhongMaterial({vertexColors:true,shininess:31,specular:0x92b8e6,emissive:0x06102a});
 function detail(points,r,c,m=satin){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  path.arcLengthDivisions=36;
  const geo=new T.TubeGeometry(path,small?7:12,r,small?4:6,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,m);geo.dispose()
 }
 batch('晶潮鰩',()=>{
  orb(0,.04,-.09,1.52,.66,2.42,darkBlue,satin,1);
  orb(0,-.18,.19,1.46,.55,2.24,skyBlue,satin,1);
  orb(0,-.38,.33,1.33,.41,1.86,0xa9f7f8,satin,1);
  orb(0,.013,1.58,1.28,.621,.87,0x245095,satin,1);
  orb(0,-.21,2.11,1.1,.328,.396,0xacfefa,satin,1);
  detail([[-.41,-.145,2.456],[-.24,-.204,2.49],[0,-.223,2.506],[.24,-.204,2.49],[.41,-.145,2.456]],.03,0x20224d,unlit);
  for(const s of sides){
   orb(s*.804,.046,2.203,.259,.26,.211,0x242259,satin,1);
   orb(s*.804,.037,2.341,.197,.197,.113,0xffaf48,unlit,1);
   orb(s*.794,.033,2.407,.162,.161,.087,0x071533,unlit,1);
   orb(s*.74,.101,2.477,.047,.051,.022,0xfffaff,unlit,1);
   orb(s*.847,-.027,2.486,.025,.026,.012,0x99ffff,unlit,1);
   for(let j=0;j<3;j++){
    orb(s*(.483+.062*j),-.132,2.448-j*.017,.024,.026,.017,ivory,unlit);
    const z=1.01-j*.397;
    detail([[s*.474,-.781,z-.065],[s*.7,-.727,z],[s*.878,-.662,z+.188]],.031,0x3282b4);
    detail([[s*.474,-.784,z-.099],[s*.7,-.728,z-.036],[s*.878,-.662,z+.15]],.012,ivory,unlit)
   }
   detail([[s*.107,.377,2.255],[s*.337,.311,2.29],[s*.631,.358,2.17],[s*.986,.313,1.98]],.022,gold,unlit);
   for(let j=0;j<6;j++){
    const a=j*PI/8;
    orb(s*(.89-.079*j),-.665,-.11-.19*j,.089,.081,.078,0x2773ba,unlit);
    orb(s*(1.04+.27*sin(a)),.11+.28*sin(a),1.78-j*.32,.059,.061,.066,gold,unlit);
   }
   const horn=new T.CatmullRomCurve3([V(s*1.06,.02,1.52),V(s*1.36,-.15,2.12),V(s*1.33,-.22,2.79),V(s*1.23,.11,3.27),V(s*1.47,.34,3.54)]).getPoints(12);
   for(let j=0;j<12;j++)beam(...horn[j].toArray(),...horn[j+1].toArray(),.286-.021*j,
     [3,7].includes(j)?0xfbd27a:j<4?0x3664af:0x6ee2ee,[3,7].includes(j)?unlit:satin,9,.269-.021*j,true);
   for(let j=1;j<=12;j++){
    const r=.295-.021*j;
    orb(...horn[j].toArray(),r,r,r,j<4?0x3664af:0x6ee2ee,satin)
   }
   for(let j=0;j<3;j++){
    const v=horn[4+j];
    orb(v.x-s*.14,v.y-.083,v.z,.041,.044,.057,ivory,unlit)
   }
   for(let j=0;j<3;j++){
    const base=s*(.26+j*.24);
    beam(base,.48,1.12,base*1.36,1.42-j*.2,.44,.186,j===0?0xf1d89b:crystalBlue,unlit,5,.001)
   }
  }
  charm(0,.315,2.412,.214,0xffedb1);
  at(0,-.809,.59,0,()=>{
   ring(0,0,0,.267,.017,0x426cb9,unlit,0,0,0,22);
   charm(0,0,.02,.318,0x2e5aba);charm(0,0,.025,.196,ivory)
  },1,PI/2);
  ring(0,1.64,0,1.45,.031,0xffdb88,unlit,PI/2);
  ring(0,1.64,0,1.29,.016,0xffdb88,unlit,PI/2);
  at(0,1.64,0,0,()=>spokes(12,()=>orb(0,0,1.48,.041,.095,.046,0xfffdad,unlit)));
 },animal,false);
 const pattern=paint(small?512:1024,small?256:512,ctx=>{
  const w=1024,h=512;if(small)ctx.scale(.5,.5);
  const g=ctx.createLinearGradient(0,0,w,h);['#38c4e4','#144385','#303188','#8956c2','#69fded'].forEach((v,i)=>g.addColorStop(i/4,v));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let j=0;j<14;j++){
   const x=50+j*71,y=rand(68,188);
   ctx.beginPath();ctx.moveTo(x-67,510);ctx.quadraticCurveTo(x,477,x+89,512-y);
   ctx.quadraticCurveTo(x+13,489,x+29,510);
   ctx.fillStyle=j%2?'#7cf9ff73':'#d79bfa77';ctx.fill();
   ctx.strokeStyle='#80fcfc';ctx.lineWidth=2;ctx.stroke();
   compassStar(ctx,x+58,514-y*.56,13,4,'#dfffff')
  }
  for(const [x,y] of [[308,155],[534,384],[866,132]]){
   const glow=ctx.createRadialGradient(x,y,0,x,y,126);
   glow.addColorStop(0,'#2198fe');glow.addColorStop(1,'#bf58ff00');
   ctx.fillStyle=glow;ctx.fillRect(x-128,y-128,256,256)
  }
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
   compassStar(ctx,x,y,50,4,'#ffe69c',.21);strokeCircle(ctx,x,y,26,'#d5fffc',3)
  }
  ctx.save();ctx.translate(304,144);
  strokeCircle(ctx,0,0,87,'#ffe9ae',3);strokeCircle(ctx,0,0,74,'#8ef4ff',2);
  ctx.beginPath();ctx.arc(0,0,60,PI*.31,PI*1.69);ctx.arc(30,-12,53,-1.41,1.42,true);ctx.fillStyle='#ffeb99';ctx.fill();
  compassStar(ctx,29,0,33,4,'#d5ffff');ctx.restore();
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
function crystalFactory(uniforms,small,glimmer){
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
 const crystalMat=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms,
  vertexShader:`varying vec3 tint,n,p;varying vec2 v,h;
   uniform vec2 feet;
   void main(){
    tint=color;v=uv;n=normal;
    p=position-cameraPosition;
    h=vec2(1.-smoothstep(1.4,6.3,distance(feet,position.xz)),normal.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:chordGLSL+`
   varying vec3 tint,n,p;varying vec2 v,h;uniform float t,spectrum;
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
    gl_FragColor=vec4(mix(haze,col,exp(-.00072*dot(p,p))),1.);
    #include <colorspace_fragment>
   }`
 });
 function shard(x,y,z,r,h,a,lean,c){
  b.emit(prism,matrix(x,y,z,r,h,r,lean,a,0),c,crystalMat)
 }
 const colors=[0x20d3fb,0x465de9,0xb668f7,0x2edcb7,0xff79be];
 function geode(x,y,z,s,i,lit=false){
  const c=colors[i];
  shard(x,y,z,s*.213,s,rand(0,6),rand(-.21,.21),c);
  for(let k=0;k<7;k++){
   const a=k*TAU/7;
   const r=s*rand(.054,.151),h=rand(.29,.83)*s,lean=rand(.26,.72);
   const spread=Math.min(.163*s,1.1);
   if(!small||k%3!==1)shard(x+spread*sin(a),y-.024*s,z+spread*cos(a),r,h,a,lean,k%4===3?colors[(i+1)%colors.length]:c)
  }
  if(lit)glimmer(x,y+s*.59,z,s*1.68,c,.32)
 }
 return {geode,shard}
}
// All fixed glows, including those reflected off the stone, share one draw.
function caveLamps(uniforms){
 const lamps=[];
 function glimmer(x,y,z,size,col,alpha){
  const center=V(x,y,z).applyMatrix4(b.transform);
  lamps.push({center,size:size*b.transform.getMaxScaleOnAxis(),col,alpha})
 }
 function mount(){
  const material=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:chordGLSL+`
    varying vec2 v;varying vec4 c;
    uniform float t;
    void main(){
     vec4 q=modelViewMatrix*instanceMatrix[3];
     float pulse=wave(instanceMatrix[3].xz);
     float dim=1.-smoothstep(8.,39.,-q.z)*.71;
     float spark=.94+.06*sin(t*2.7+instanceMatrix[3].z);
     q.xy+=position.xy*instanceMatrix[0].x*(spark+.23*pulse);
     v=uv;c=vec4(instanceColor,dim*instanceMatrix[1].y*(spark+.76*pulse));
     gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:`
    varying vec2 v;varying vec4 c;uniform sampler2D bloomTex;
    void main(){
     gl_FragColor=texture2D(bloomTex,v)*c;
     #include <colorspace_fragment>
    }`
  });
  const obj=new T.InstancedMesh(unitPlane,material,lamps.length);
  obj.name='燈影';obj.frustumCulled=false;scene.add(obj);
  lamps.forEach(({center:p,size,col,alpha},i)=>{
   obj.setMatrixAt(i,matrix(p.x,p.y,p.z,size,alpha,1,0,0,0));
   obj.setColorAt(i,tint(col))
  });
  lamps.length=0
 }
 return {glimmer,mount}
}
function cavernWater(uniforms){
 const wake={value:new T.Vector2()};
 const waterMat=new T.ShaderMaterial({
  uniforms:{...uniforms,wake},
  vertexShader:`
   varying vec3 p;
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:noiseGLSL+chordGLSL+`
   varying vec3 p;uniform float t,spectrum;uniform vec2 wake;
   void main(){
    vec2 v=p.xz;
    float rip=noise(v*vec2(1.5,7.)+vec2(0.,t*.65))*.63+noise(v*vec2(3.,12.)+vec2(0.,-t*.4))*.37;
    float drift=noise(.61*v+t*.13)+.13*rip;
    vec3 col=mix(vec3(.003,.009,.057),vec3(.008,.112,.19),smoothstep(.26,.94,drift));
    vec2 st=abs(v+vec2(rip,.55-rip));
    float lattice=abs(.42-drift+.052*sin(4.72*v.y+t));
    col+=vec3(.0,.072,.09)*(1.-smoothstep(.0,.068,lattice));
    float nearPrism=smoothstep(1.,5.,st.x)*(1.-smoothstep(7.,16.,st.y));
    float bar=noise(vec2(v.x+v.y*.083+rip*.95,drift*.17));
    vec3 reflected=mix(vec3(.04,.45,.69),vec3(.53,.126,.66),bar);
    col+=reflected*rip*rip*(nearPrism+.34)*(.31+bar);
    float fall=smoothstep(4.,20.,-v.y)*exp(-.014*v.x*v.x);
    float shore=exp(-.4*abs(25.-st.x))*(1.-smoothstep(5.,9.,st.y));
    float shine=pow(rip,4.)*(fall+shore)*2.;
    col+=vec3(.11,.79,.88)*(shine+.21*fall+.11*shore);
    col+=vec3(.89,.97,.99)*pow(rip,14.)*1.21;
    // Reflected light from the ray is broken up by the same current as
    // the crystals. Keep the wake at water level, including from above.
    float radius=length((v-wake)*vec2(.89,1.14))+.34*(rip-.53);
    float crest=abs(radius-3.13-.46*sin(1.83*t));
    float ring=min(crest,abs(crest-.38)*1.52);
    float glitter=.15+smoothstep(.29,.71,rip);
    col+=vec3(.14,.56,.6)*glitter*(.32*(1.-smoothstep(.4,4.1,radius))+.68*(1.-smoothstep(.0,.13,ring)));
    col+=vec3(.55,.87,.96)*wave(v)*(.14+smoothstep(.48,.62,rip));
    col=mix(col,col.bgr*vec3(1.,.66,1.)+col.b*vec3(.0,.0,.42),spectrum*.83);
    gl_FragColor=vec4(mix(vec3(.024,.022,.085),col,1.-smoothstep(22.,42.,length(v))),1.);
    #include <colorspace_fragment>
   }`
 });
 const water=new T.Mesh(new T.PlaneGeometry(135,135),waterMat);
 water.rotation.x=-PI/2;water.position.y=-1.15;scene.add(water);
 const fallsMat=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:`varying vec2 v;varying vec3 p;void main(){v=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+chordGLSL+`
   varying vec2 v;varying vec3 p;uniform float spectrum,t;
   void main(){
    float rib=noise(vec2(v.x*46.+.28*sin(t+v.y*8.),v.y*4.+t*2.4));
    float q=noise(vec2(v.x*85.,v.y*5.+t*3.3));
    float ribbons=noise(vec2(v.x*15.+.07*sin(t*.69+v.y*4.),.29*t));
    float mist=1.-smoothstep(.02,.16,v.y-.045*rib-.035*ribbons);
    float side=min(v.x,1.-v.x)+.028*(rib-.5);
    float a=smoothstep(.0,.21,side)*smoothstep(.0,.16,1.-v.y);
    vec3 col=mix(vec3(.047,.52,.64),vec3(.118,.127,.51),v.y);
    col+=vec3(.44,.72,.92)*(pow(q,3.)+.8*mist+wave(p.xz)*.44);
    col=mix(col,col.bgr*vec3(1.,.65,1.)+col.b*vec3(.0,.0,.4),spectrum*.73);
    gl_FragColor=vec4(col,a*(rib*.32+q*.29+.108)*(ribbons+.34+mist*.23));
    #include <colorspace_fragment>
   }`
 });
 fallsMat.forceSinglePass=true;
 batch('星瀑',()=>{
  for(const [x,z,h,w] of [[0,-22.6,18,10],[-17,-26,14,6],[17,-26,14,6],[-25,0,21,14],[25,0,21,14]])
   plane(x,h/2-1,z,w,h+1.4,0xffffff,fallsMat,x>24?-PI/2:x< -24?PI/2:0)
 },scene,false);
 return wake.value
}

// Grain bends around a knot instead of reading as stripes painted across the
// bridge. A single strip atlas is shared by the three decks and their posts.
function driftwood(small){
 const tex=paint(small?512:1024,small?256:512,c=>{
  if(small)c.scale(.5,.5);
  for(let j=0;j<8;j++){
   c.save();c.translate(0,j*64);
   c.beginPath();c.rect(0,0,1024,64);c.clip();
   const x0=rand(69,963),y0=rand(12,52);
   c.fillStyle=pick(['#895f4e','#885749','#916455','#845248']);c.fillRect(0,0,1024,64);
   for(let k=0;k<158;k++){
    const y=rand(-2,66),x=rand(-336,998),d=rand(21,817),q=rand(0,6.28);
    c.beginPath();
    for(let u=x;u<=x+d;u+=12){
     const h=y+1.21*sin(u*.017+q)+.66*sin(u*.046+q);
     const v=h+Math.sign(h-y0)*Math.exp(-((u-x0)**2/6700+(h-y0)**2/193))*7.33;
     c.lineTo(u,v)
    }
    c.strokeStyle=k%3?'#30192230':'#dfa4893c';c.lineWidth=rand(.45,2.14);c.stroke()
   }
   for(let k=0;k<2+j%3;k++){
    const stretch=.77+.16*(j%4);
    c.beginPath();c.ellipse(x0-1.76*k,y0+.17*k,stretch*(9+8.8*k),2.3+1.91*k,-.02,0,TAU);
    c.strokeStyle='#341a2488';c.lineWidth=1.58;c.stroke();
    if(!k){c.fillStyle='#432227af';c.fill()}
   }
   for(let k=0;k<26;k++){
    const x=k%2?1024:0,l=(k%2?-1:1)*rand(20,203),y=rand(0,64);
    c.beginPath();c.moveTo(x,y-2.6);c.lineTo(x+l*.41,y);c.lineTo(x+l*.78,y-.62);
    c.lineTo(x+l,y+.6);c.lineTo(x,y+1.36);c.fillStyle='#2e1e23a1';c.fill()
   }
   for(let k=0;k<298;k++){
    const x=rand(0,1024),y=rand(0,64);
    c.fillStyle=k%3?'#33212951':'#ffc99253';c.fillRect(x,y,rand(.7,3.8),rand(.62,1.95))
   }
   for(let k=0;k<6;k++){
    const x=rand(0,1024),y=rand(15,54),dx=rand(24,179),dy=rand(-5,5);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.33,y-1.48);c.lineTo(x+dx*.4,y-2.64);
    c.lineTo(x+dx*.78,y+dy);c.lineTo(x+dx,y+dy-.8);c.lineTo(x+dx*.51,y+dy);c.fillStyle='#3f273597';c.fill()
   }
   const g=c.createLinearGradient(0,0,1024,0);
   for(const [p,col] of [[0,'#131120d5'],[.19,'#1d122355'],[.48,'#ffdb9f16'],[.78,'#16132939'],[1,'#15101dc7']])g.addColorStop(p,col);
   c.fillStyle=g;c.fillRect(0,0,1024,64);
   c.fillStyle='#2012207d';c.fillRect(0,0,1024,3);c.fillRect(0,61,1024,3);
   c.fillStyle='#efc19190';c.fillRect(0,3,1024,1.4);
   c.restore()
  }
 });
 return new T.MeshPhongMaterial({map:tex,vertexColors:true,shininess:18,specular:0x674b46,emissive:0x170e11})
}
// The vein map is projected over the chiseled facets, including the broken
// foot of the stone. A picked note lights the incisions from the gem outward.
function shoreStone(uniforms,small){
 const veins=paint(small?128:256,small?128:256,c=>{
  if(small)c.scale(.5,.5);
  c.fillStyle='#000';c.fillRect(0,0,256,256);
  c.strokeStyle='#fff';c.lineJoin='round';
  for(const [width,path] of [
   [2.4,[[128,84],[123,109],[127,116],[108,136],[107,156],[92,161],[82,188],[65,201],[62,236]]],
   [1.3,[[107,155],[127,167],[122,180],[134,188],[127,220]]],
   [1.1,[[126,115],[102,102],[85,112],[58,97],[49,106]]],
   [2.3,[[128,83],[146,94],[151,108],[168,113],[169,132],[185,158],[181,166],[211,177]]],
   [1.3,[[168,115],[180,110],[193,114],[216,99]]],
   [1.2,[[141,93],[159,76],[165,53],[180,42]]],
   [1.4,[[117,86],[96,69],[73,74],[49,58]]]
  ]){
   c.lineWidth=width;c.beginPath();for(const p of path)c.lineTo(...p);c.stroke()
  }
 });
 veins.colorSpace=T.NoColorSpace;veins.wrapS=veins.wrapT=T.ClampToEdgeWrapping;
 return new T.ShaderMaterial({
  uniforms:{...uniforms,veins:{value:veins}},vertexColors:true,
  vertexShader:`
   varying vec3 p,tint;
   void main(){
    p=position;
    tint=color*(.71+.226*normal.y+.24*normal.z-.13*normal.x);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 p,tint;
   uniform sampler2D ore,veins;
   uniform float chord,t,spectrum;
   void main(){
    vec2 v=vec2(p.x+.58*p.y,p.z-.87*p.y);
    vec3 grain=texture2D(ore,v*.197).rgb;
    vec3 layer=texture2D(ore,v.yx*.039+grain.r*.006).rgb;
    float wet=.29*grain.r+.51*layer.r+.1*grain.g;
    vec3 col=tint*(.69+wet*.68)+vec3(.009,.015,.022)*(grain.g+.48*layer.g+grain.b);
    col*=.83+.17*smoothstep(.0,.61,p.y);
    float reflection=max(.0,dot(normalize(cameraPosition-p),vec3(.0,.45,.89)));
    col+=vec3(.059,.183,.249)*wet*wet*reflection*reflection;
    vec3 d=p-vec3(.0,1.075,-3.134);
    if(abs(d.x)<1.01&&abs(d.z)<.36&&p.y<1.49){
     vec2 uv=vec2(d.x*.5+.5,d.y*.5+.668);
     float line=texture2D(veins,uv).r;
     float r=length(d.xy);
     float front=chord-r*2.14;
     float lit=smoothstep(.0,.47,front)*(1.-smoothstep(1.,7.,front));
     vec3 gem=mix(vec3(.13,.85,.98),vec3(.99,.38,.58),spectrum);
     col*=1.-.34*line;
     col+=gem*lit*(line*2.4+.74*exp(-3.9*r));
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
}
// Strata are projected in world space so seams pass continuously between
// adjacent outcrops. The lower bands carry light reflected from the water.
function caveStone(uniforms){
 return new T.ShaderMaterial({
  vertexColors:true,uniforms,
  vertexShader:`
   varying vec3 p,c;
   void main(){
    p=position;
    float key=dot(normal,vec3(-.51,.73,.45));
    float bounce=dot(normal,vec3(.58,-.64,-.46));
    c=color*(.56+.35*key)+vec3(.016,.036,.067)*max(0.,bounce);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:chordGLSL+`
   varying vec3 p,c;uniform float t,spectrum;uniform vec2 feet;
   uniform sampler2D ore;
   void main(){
    vec2 v=vec2(p.x+p.z*.745,p.y-.126*p.x+.15*p.z);
    v.y+=.53*sin(.67*v.x+.283*p.y)+.24*sin(1.4*p.x-.71*p.z);
    vec3 map=texture2D(ore,v*vec2(.045,.162)).rgb;
    vec3 cuts=texture2D(ore,v.yx*vec2(.072,-.089)).rgb;
    float dust=.54*map.r+.28*cuts.r;
    float ridge=fract(dust*.64+v.y*.63+.075*sin(v.x*3.));
    float lip=smoothstep(.69,.98,ridge),crack=smoothstep(.0,.19,ridge);
    float flecks=map.b*(.54+.44*sin(t*1.7+p.x+p.y*4.));
    float wavelet=.5+.5*cos(p.y*8.7-t*1.82+v.x*2.+4.71*dust);
    float swell=max(0.,1.-abs(p.y+.24)*.364);
    float nearStone=1.-smoothstep(1.3,4.,distance(feet,p.xz));
    vec3 lit=mix(vec3(.018,.399,.54),vec3(.61,.124,.295),spectrum);
    vec3 col=c*(.41+.91*dust+.29*crack+.31*lip);
    col+=vec3(.019,.051,.113)*(map.g+cuts.g*.37+flecks+.1*lip);
    col+=lit*((.037+.16*wavelet*wavelet)*swell+map.g*(.083+nearStone*.3+wave(p.xz)));
    vec3 d=p-cameraPosition;
    gl_FragColor=vec4(mix(vec3(.017,.017,.079),col,exp(-.00076*dot(d,d))),1.);
    #include <colorspace_fragment>
   }`
 })
}
// Drawn in spray as the leading note reaches the falls, then washed away.
// Its time comes from the travelling chord so even a quick replay starts
// at the strings. A release lets the current image dissolve where it was.
function tideDial(small){
 const map=paint(small?512:1024,small?512:1024,c=>{
  if(small)c.scale(.5,.5);
  c.translate(512,512);
  const gold='#ffe1a2',mint='#b8fffd';
  function band(r,w,col){strokeCircle(c,0,0,r,col,w)}
  band(364,3,mint);band(442,4,gold);
  for(let j=0;j<24;j++){
   c.rotate(TAU/24);
   c.save();c.translate(0,404);
   if(j%2===0)compassStar(c,0,0,j%6?16:33,4,mint,.24);
   else{
    c.beginPath();c.arc(0,0,16,0,TAU);c.fillStyle=gold;c.fill();
    c.globalCompositeOperation='destination-out';
    c.beginPath();c.arc(7,-4,14,0,TAU);c.fill()
   }
   c.restore();
   if(j%3)continue;
   c.beginPath();c.arc(0,0,462,PI*.405,PI*.595);
   c.strokeStyle='#baffffcd';c.lineWidth=2.4;c.stroke();
   c.beginPath();c.moveTo(0,360);c.quadraticCurveTo(3,316,46,288);c.quadraticCurveTo(13,331,0,360);
   c.fillStyle='#ffe6a7b5';c.fill();
   c.beginPath();c.moveTo(0,360);c.quadraticCurveTo(-3,316,-46,288);c.quadraticCurveTo(-13,331,0,360);c.fill();
   compassStar(c,0,275,22,4,'#b7fffa',.12)
  }
  for(let j=0;j<8;j++){
   c.rotate(PI/4);
   c.beginPath();c.arc(0,322,117,PI,TAU);
   c.strokeStyle='#9ceeffaf';c.lineWidth=1.8;c.stroke()
  }
 });
 const uniforms={face:{value:map},age:{value:0},strength:{value:0},rose:{value:0}};
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform sampler2D face;
   uniform float age,strength,rose;
   varying vec2 v;
   void main(){
    vec2 uv=v;
    float fringe=sin(86.*v.y+age*8.)+.52*sin(132.*v.y-18.*age+v.x*30.);
    uv.x+=fringe*(.0015+.011*(1.-strength));
    vec4 ink=texture2D(face,uv);
    float y=v.y+.018*fringe;
    float front=(age-1.94)*.87-y;
    float glow=1.-smoothstep(.0,.19,abs(front));
    float appear=smoothstep(-.064,.06,front);
    float dissolve=smoothstep(5.6,7.45,age+.85*y+.18*fringe);
    float arc=abs(length(uv-.5)-.431);
    vec3 ice=mix(vec3(.3,.95,1.),vec3(.97,.65,.99),rose);
    vec3 light=mix(ink.rgb,ice,.19)+.45*glow;
    float aura=(1.-smoothstep(.0,.051,arc))*(.09+.36*glow);
    gl_FragColor=vec4(mix(ice,light,ink.a),strength*appear*(1.-dissolve)*min(1.,ink.a*.91+aura));
    #include <colorspace_fragment>
   }`
 });
 const dial=new T.Mesh(new T.PlaneGeometry(12.13,12.13),material);
 dial.name='月汐星軌';dial.position.set(0,7.34,-21.04);
 dial.visible=false;dial.renderOrder=1;scene.add(dial);
 let age=0,release=0;
 return (dt,called,spectrum,chord)=>{
  if(called){
   age=chord<48?chord/8.2:age+dt;
   release=1
  }else release=Math.max(0,release-dt*1.86);
  dial.visible=age>1.91&&age<7.64&&release>0;
  if(!dial.visible)return;
  uniforms.age.value=age;
  uniforms.strength.value=release;
  uniforms.rose.value=spectrum;
  dial.rotation.z=.036*(age-3.27);
  dial.position.y=7.27+.15*sin(age*1.19)
 }
}
function lampCaps(uniforms,small){
 const cap=new T.LatheGeometry([[.002,.58],[.39,.527],[.78,.36],[.988,.078],[1,-.041],[.91,-.157],[.189,-.063],[.001,-.066]].map(a=>new T.Vector2(...a)),small?7:10);
 const material=new T.ShaderMaterial({
  uniforms,vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   varying vec3 p,c;varying vec2 v;
   void main(){
    p=position;c=color*(.81+.22*normal.y+.165*normal.z);
    v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:chordGLSL+`
   varying vec3 p,c;varying vec2 v;
   uniform vec2 feet;uniform float t;
   void main(){
    float pulse=wave(p.xz);
    float nearCap=1.-smoothstep(.52,3.34,distance(feet,p.xz));
    float dots=length(vec2(fract(9.*v.x)-.5,(v.y-.3)*6.));
    float stars=length(vec2(fract(15.*v.x+.25)-.5,(v.y-.424)*10.));
    float glow=1.-smoothstep(.091,.19,min(dots,stars));
    float ribs=.5+.5*sin(v.x*144.);
    float y=v.y+.013*sin(v.x*44.);
    float rim=1.-smoothstep(.012,.053,abs(y-.621));
    float shimmer=(.57+.43*cos(4.2*t+9.8*p.x+p.z*6.3))*nearCap;
    vec3 col=c*(.19+.67*y+.147*ribs);
    col+=vec3(.79,.92,.98)*(.7*glow+rim+.136*(1.-y));
    col+=vec3(.63,.47,.59)*(shimmer+.75*pulse)*(.25+glow+.3*rim);
    if(y>.7)col=mix(c,vec3(.91,.78,.38),.38+.51*ribs);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 return (x,y,z,r,color)=>b.emit(cap,matrix(x,y,z,r,r,r,.099*sin(x*2.),x,.16*cos(z*4.)),color,material)
}
// One flexible bell and its trailing ribbons are shared by the whole shoal.
function lanternJellies(uniforms,small){
 const mat=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`
   varying vec3 q,c;
   uniform float t;
   void main(){
    q=position;c=instanceColor;
    vec3 p=position;
    float delay=max(.0,-p.y-.13);
    float beat=t*3.45+instanceMatrix[3].z;
    p.x+=delay*.135*sin(beat+q.x*2.-delay*4.4);
    p.z+=delay*.104*cos(beat+q.z*3.-delay*4.8);
    p.y+=.056*length(p.xz)*sin(7.*atan(p.x,p.z)+beat);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 q,c;
   uniform float t;
   void main(){
    float d=max(.0,-q.y-.15);
    float turn=atan(q.x,q.z);
    float curl=.5+.5*sin(t*2.61+turn*6.+q.y*4.);
    vec3 col=c*(.55+.21*curl)+.19*vec3(.71,.86,.93);
    if(d>.0){
     col*=.72+.21*sin(d*17.-t*6.);
     col+=c*.63*max(.0,d-.71);
    }else{
     float edge=1.-smoothstep(.0,.04,abs(q.y+.09));
     float spokes=pow(.5+.5*cos(turn*8.),6.);
     float dots=1.-smoothstep(.021,.043,length(vec2(.28*fract(turn*2.54648)-.14,q.y-.052)));
     col+=(.55*spokes+.61*dots+edge)*vec3(.99,.93,.84);
     col+=max(.0,q.y)*vec3(.73,.8,.89);
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const template=batch('浮燈水母',()=>{
  const shape=[[.001,.43],[.29,.357],[.471,.219],[.561,.011],[.551,-.14],[.354,-.066],[.001,-.111]];
  const shell=new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),small?12:20);
  b.emit(shell,matrix(0,0,0,1,1,1,0,0,0),ivory,mat);
  const ribbon=new T.CylinderGeometry(.009,.037,1,small?3:4,small?4:7,true);
  spokes(small?6:8,i=>{
   const length=1.09+(i%3)*.248;
   b.emit(ribbon,matrix(0,-.1-length*.5,.38,1,length,1,PI,0,0),ivory,mat);
   orb(0,-.1-length,.38,.037,.087,.037,ivory,mat)
  })
 },new T.Group(),false);
 const obj=new T.InstancedMesh(template.children[0].geometry,mat,12);
 obj.name='浮燈水母';obj.frustumCulled=false;
 for(let i=0;i<12;i++)obj.setColorAt(i,tint(pick([0xff9ed6,0x79fcea,0x9be1ff,0xffccb0])));
 scene.add(obj);
 return (t,lift)=>{
  obj.visible=lift>.023;
  if(!obj.visible)return;
  for(let i=0;i<obj.count;i++){
   const a=i*.78+t*.23,h=lift*(4.8+4.4*sin(i*4.31)*.68+2.2)-2;
   const s=.71+sin(t*2+i)*.13;
   obj.setMatrixAt(i,matrix(18.5+4.21*sin(a),h+sin(t*1.26+i)*.72,-4.82+3.28*cos(a),
    s*lift,(1.3-s*.5)*lift,s*lift,0,a,.23*cos(t+i)))
  }
  obj.instanceMatrix.needsUpdate=true
 }
}
function cave(api){
 const small=document.documentElement.classList.contains('touch');
 const spectrum={value:api.get('rose',false)?1:0};
 const prior=seed,ore=mineralMap(small);seed=prior;
 const uniforms={t:clockUniform,spectrum,ore:{value:ore},bloomTex:{value:halo},feet:{value:new T.Vector2()},chord:{value:48}};
 const {glimmer,mount}=caveLamps(uniforms);
 const {geode,shard}=crystalFactory(uniforms,small,glimmer);
 const wood=driftwood(small),shore=shoreStone(uniforms,small);seed=prior;
 const brasswork=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:41,specular:0xffdfa2,emissive:0x351604});
 const gilt=0xe69e47,lemon=0xffdd8e,navy=0x132a48,lagoon=0x237b90,foam=0x89fff0;
 function curve(points,r,c,m=brasswork,n=12,k=5){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  path.arcLengthDivisions=48;
  const geo=new T.TubeGeometry(path,small?Math.max(4,Math.round(n*.65)):n,r,small?Math.max(3,k-1):k,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,m);geo.dispose()
 }
 function crescent(x,y,z,size){
  const outline=[];
  for(let i=0;i<=24;i++){
   const a=-.43+((PI+.86)*i)/24;
   outline.push([x+size*cos(a),y-size*sin(a)])
  }
  for(let i=1;i<24;i++){
   const a=i*PI/24;
   outline.push([x-size*cos(a)*.909,y+size*(.417-.943*sin(a))])
  }
  face(outline,z-.05,lemon,brasswork,.087);
  charm(x,y+.155*size,z+.058,.496*size,ivory);
  glimmer(x,y+.155*size,z+.091,2.45*size,0xffc96f,.48)
 }
 const basalt=0x293553,glacier=0x42618b;
 const crag=caveStone(uniforms),dial=tideDial(small),cap=lampCaps(uniforms,small);
 let tuned=spectrum.value,called=false,distance=0,twinkle=false;
 const wake=cavernWater(uniforms);
 dustField(api,0,7,0,27,10,25,1500,0x9fe6ff,.192);
 dustField(api,0,3,2,17,5,19,320,0xffd5a3,.174);
 const animalLight=new T.PointLight(crystalBlue,19,18);scene.add(animalLight);
 function shelf(x,y,z,r){
  cyl(x,(y-4)/2,z,r,r*1.13,y+4,basalt,crag,6);
  cyl(x,y-.13,z,r*1.03,r,.26,pick([glacier,0x324b6a,0x413672,0x385e77]),crag,6);
 }
 function fungi(x,y,z,s,c){
  at(x,y,z,rand(0,TAU),()=>{
   for(let i=0;i<7;i++){
    const a=TAU*i/7,w=rand(.21,.55),h=rand(.47,1.64),u=.71*sin(a),v=.71*cos(a);
    if(small&&i%3===1)continue;
    beam(u*.78,0,v*.78,u,h,v,.094,0x9dcddd,base,6,.044,true);
    cap(u,h,v,w,c);
    if(i===0||i===4)glimmer(u,h-.041,v,w*4,c,.34)
   }
   pool(0,0,0,5,c);
  },s);
 }
 batch('萬年晶脈',()=>{
  for(let j=0;j<110;j++){
   const a=TAU*j/110,r=rand(40,46),x=r*sin(a),z=r*cos(a);
   orb(x,10,z,rand(5,11),rand(15,30),rand(6,13),pick([0x26254d,0x21244a,0x202b4e]),crag,0,a);
   const k=rand(.74,.93),h=rand(5,21);
   shelf(x*k,h,z*k,rand(1.5,3.5));
   if(j%2===0)geode(x*k,h-.7,z*k,rand(5.5,12),j%5);
  }
  for(let i=0;i<240;i++){
   const x=rand(-34,34),z=rand(-39,33),h=rand(4,18);
   const r=rand(1,4),c=pick([basalt,0x3b294e,0x303965]),a=rand(-.12,.12),q=rand(-.17,.17);
   if(small&&i%2)continue;
   cyl(x,28-.5*h,z,r,.033,h,c,crag,6,a,0,q);
   if(i%4===0){
    const u=x+q*h/2,v=z-a*h/2;
    shard(u,28.9-h,v,.118*r,1.1+.91*r,q,PI+a*.34,i%3?0x4eaecc:0xb067ef);
    glimmer(u,27.8-h,v,1.72,crystalBlue,.37)
   }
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
    orb(x,y,z,2.24,2.38,1.58,basalt,crag,0,a*1.41);
    if(i%3===0)shard(x,y,z,.82,rand(2.5,5.61),s*PI/2,.8,crystalBlue)
   }
  }
  for(let i=0;i<17;i++)orb(rand(-4,4),rand(14.2,16.7),-23.6,2.84,2.38,2,basalt,crag,0,rand(-.6,.6));
  // Deep, unbroken recesses behind the curtains of water keep distant
  // geodes from appearing to grow out of the falls.
  box(0,8,-24.3,18,22,2.6,0x192545,crag);
  for(const s of sides)box(s*26.91,8.7,0,2.9,23,14,0x192041,crag);
  const bankSeed=seed;
  for(const s of sides){
   for(let i=0;i<14;i++){
    const x=s*rand(5.2,14.7),h=rand(6.7,11.74)-Math.abs(x)*.12,r=rand(.66,1.79);
    const z=-23+rand(-1.1,.31);
    cyl(x,h*.5-1,z,r,r*1.187,h+2,0x263550,crag,7);
    if(i%2===1)shard(x,h-.73,z,r*.724,r*3.68,s*PI/2,.29,i%3?0x53bbdc:0x826adb)
   }
   for(const [x,z,rot] of [[24.84*s,0,-s*PI/2],[0,25,PI]])at(x,0,z,rot,()=>{
    for(let i=0;i<8;i++){
     const x=s*(i+.5)*.896,y=11.06-.52*Math.abs(x)+rand(-1.21,1.286);
     const r=rand(.763,1.39);
     orb(x,y+5,.36,r*1.81,5.94,r,basalt,crag);
     shard(x,y+.62,.55,r*.46,r*2.2,0,PI-.1,i%3?crystalBlue:0xb580ff);
    }
   });
   for(let i=0;i<13;i++){
    const x=s*rand(.4,9.6),z=rand(25.41,27.9),h=rand(.71,2.1)+.24*x*s;
    shelf(x,h,z,1.24);
    if(i%2===0)geode(x,h-.34,z,rand(2.15,3.87),i%4,true)
   }
   for(let i=0;i<5;i++){
    const x=s*rand(1.3,4.8);
    pool(x,-1.094,-21.1,6.4,0x22dbfa);
    glimmer(x,-.5,-21.1,5.69,0x60f6ff,.62)
   }
  }
  seed=bankSeed;
  for(const [x,z,sz] of [[-4.5,14,4.74],[4.7,10,4.7],[7.2,-5.98,5.91],[-7.63,-6,6.32],[10.1,-3.82,3.62],[-11.8,-3.21,3.18]]){
   shelf(x,.36,z,1.51);geode(x,.16,z,sz,x<0?2:0,true);
  }
 },scene,false);
 // Local variation is independent of the surrounding crystal placements.
 let local=15341;
 function vary(lo,hi){
  local=(Math.imul(local,1664525)+1013904223)>>>0;
  return lo+(hi-lo)*local/4294967296
 }
 function sprig(x,y,z,size){
  at(x,y,z,vary(0,TAU),()=>{
   for(let i=0;i<6;i++)at(0,0,0,i*2.417,()=>{
    const h=vary(.155,.39),w=vary(.035,.071);
    const v=[[-.004,0],[-w,.39*h],[-w*.74,.73*h],[.018,h],[w,.53*h]];
    face(v,0,i%2?0x497e76:0x709987,dark);
    if(!small)beam(0,0,.001,.004,h*.75,.002,.005,0x9ba774,base,3,.001,true)
   },1,vary(.275,1.05))
  },size)
 }
 function platform(x,z,w,d){
  // Bedrock remains flat along the walking path, with fractured shelves
  // sloping away into the water beyond its edge.
  box(x,-.647,z,w,1.294,d,0x425274,shore);
  const space=small?1.62:1.08;
  function rim(x,z,a){
   const r=vary(.85,1.52),h=vary(.39,1.03);
   orb(x,-h-.035,z,r,h,r*.651,0x455477,shore,0,a+vary(-.34,.34));
   if(vary(0,1)<.38)return;
   orb(x+vary(-.22,.24),-.216,z+vary(-.27,.27),r*.47,.209,r*.352,0x506481,shore,0,vary(0,TAU))
  }
  for(const s of sides){
   for(let k=-w/2;k<=w/2;k+=space)rim(x+k,z+s*d/2,0);
   for(let k=-d/2;k<=d/2;k+=space)rim(x+s*w/2,z+k,PI/2)
  }
 }
 const postWood=0x624335,hemp=0xb7956c;
 function lantern(u,y,v){
  at(u,y,v,vary(-.72,.72),()=>{
   const metal=0x573e36;
   disk(0,.028,0,.154,.071,metal,base,6);
   cyl(0,.197,0,.103,.125,.259,0xffdaa0,unlit,6);
   cyl(0,.361,0,.055,.163,.084,metal,base,6);
   disk(0,.412,0,.036,.028,metal,base,6);
   spokes(3,()=>beam(0,.041,.127,0,.329,.117,.014,metal,base,4,.012,true));
   glimmer(0,.22,0,1.83,0xffbc6f,.61);
   glimmer(0,.24,0,.719,0xffd397,.48)
  });
  pool(u,.013,v,2.32,0x8e4925)
 }
 // Each plank gets a slightly different bevel, width, knot and nail heads.
 // Independent strips leave thin gaps with the darker bearers visible below.
 function plank(w,d,z){
  const x=vary(-.058,.054),height=vary(-.004,.009);
  const l=-w*.5+vary(-.113,.014),r=w*.5+vary(-.024,.119);
  const y1=height+vary(-.011,.009),y2=height+vary(-.011,.007);
  const a=vary(.011,.039),b1=vary(.012,.041);
  const p=[[l+a,d/2],[r-b1,d/2],[r,d*.29],[r,-d*.27],[r-.062,-d/2],[l+.053,-d/2],[l,-d*.38],[l,d*.29]];
  const pos=[],uv=[],indices=[],j=Math.floor(vary(0,8)),sign=vary(0,1)>.5?1:-1;
  for(let k=0;k<3;k++)for(let i=0;i<8;i++){
   const [u,v]=p[i],h=u<0?y1:y2;
   pos.push(u*(k?1:.996),k===2?-.188:k===1?h-.021:h,v*(k?1:.932));
   uv.push(.5+sign*.977*u/(r-l),(j+.5-.96*v/d)*.125)
  }
  for(let k=1;k<7;k++)indices.push(0,k,k+1);
  for(let i=0;i<16;i++){
   const next=8*Math.floor(i/8)+(i+1)%8;
   indices.push(i,i+8,next,next,i+8,next+8)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  for(let i=0;i<8;i++)geo.attributes.normal.setXYZ(i,(y1-y2)/w,1,.031*sin(5.72*z));
  const c=[0xd5bdb4,0xffe7d4,0xfff5ef,0xe9d9cd,0xdbdce5][Math.floor(vary(0,5))];
  b.emit(geo,matrix(x,0,z,1,1,1,0,vary(-.0019,.0019),0),c,wood);geo.dispose();
  for(const s of sides){
   const u=s*(w*.5-vary(.379,.485)),v=z+vary(-.073,.075);
   const y=(y1+y2)*.5+(y2-y1)*u/w;
   disk(u,y+.002,v,.029,.009,0x807574,base,6);
   if(!small)shadow(u,y-.006,v,.158)
  }
 }
 function post(u,z,h,light,green){
  const r=vary(.135,.164);
  at(u,0,z,vary(-.39,.39),()=>{
   cyl(0,h*.5-.58,0,r*.932,r*1.154,h+1.16,postWood,base,7);
   disk(0,h+.003,0,r*.909,.008,0x9a785c,base,7);
   for(let j=0;j<3;j++)cyl(0,h-.11-.037*j,0,r*.974,r*.98,.034,j%2?0x896847:hemp,base,8,0,0,.088-j*.067);
   if(!small){
    for(let j=0;j<5;j++)at(0,0,0,j*TAU/7+PI/7,()=>{
     const a=vary(.045,.51);
     beam(.004,a,r*.895,.003,h-.179,r*.848,.008,0x583b31,base,4,.004,true)
    });
    beam(.034,h-.17,.128,-.043,h-.363,.184,.019,hemp,base,5,.025)
   }
  });
  shadow(u,.014,z,.85);
  if(light)lantern(u,h,z);
  if(green)sprig(u*.946,.005,z+.077,vary(.481,.85))
 }
 function runway(w,d){
  const n=Math.round(d/.49),posts=Math.ceil(d/3.05);
  box(0,-.335,0,w-.128,.183,d,0x221b29);
  for(let i=0;i<n;i++){
   const z=-d*.5+d*(i+.5)/n;
   plank(w,d/n-vary(.014,.026),z)
  }
  for(const s of sides){
   const u=s*(w/2-.161);
   box(u,-.301,0,.267,.35,d+.18,0x312236);
   let lastU,lastV,lastH;
   for(let i=0;i<=posts;i++){
    const x=u+vary(-.048,.048),v=-d*.5+d*i/posts,h=vary(.887,1.058);
    const light=posts===4?i%2===0:i===1+(s>0?1:0);
    post(x,v,h,light,(i===0&&s<0)||(i===3&&s>0));
    if(i){
     const mid=[(x+lastU)*.5+vary(-.061,.059),(h+lastH)*.5-vary(.351,.466),(v+lastV)*.5];
     const path=[[lastU,lastH-.138,lastV],mid,[x,h-.138,v]];
     curve(path,.043,hemp,base,15,6);
     if(!small){
      const pts=[],center=new T.CatmullRomCurve3(path.map(p=>V(...p)));
      for(let k=0;k<=54;k++){
       const t=k/54,phase=t*TAU*9,p=center.getPoint(t);
       pts.push([p.x+.039*cos(phase),p.y+.039*sin(phase),p.z])
      }
      curve(pts,.008,0x927151,base,61,3)
     }
    }
    lastU=x;lastV=v;lastH=h
   }
  }
 }
 // The inlaid cut has a pale crown and a dark inset lip. Only the harp's
 // crystal receives the moving flash. The side stones stay unlit.
 const inlay=new T.ShaderMaterial({
  uniforms,vertexColors:true,
  vertexShader:`
   uniform float chord,spectrum;varying vec3 c;
   void main(){
    float key=.81+dot(vec3(-.46,.64,.18),normal)*.48;
    float flash=(1.-smoothstep(1.,6.4,chord))*(1.-step(2.,abs(position.x)));
    vec3 light=mix(vec3(.07,.81,.98),vec3(.92,.14,.44),spectrum);
    c=color*key+flash*(.38+light*1.41);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 c;void main(){
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 });
 function plinth(x,z,gem){
  const a=x>0?-1.32:x<0?2.297:0;
  at(x,0,z,a,()=>{
   shadow(0,.01,0,3.416);
   // Individual rings of weathered basalt. Keep the upper face flat
   // where the instrument rests, with an inset for its faceted crystal.
   const edge=[[-.62,.64],[.41,.64],[.766,.31],[.731,-.38],[.451,-.674],[-.28,-.711],[-.734,-.436],[-.817,.185]];
   const pts=[],idx=[];
   for(const [j,[y,r,dx]] of [[-.134,1.26,-.024],[.474,1.146,.025],[.694,1.035,.068],[1.257,.958,.021],[1.44,.809,-.069]].entries()){
    edge.forEach(([u,v],i)=>{
     let px=u*r+dx+vary(-.076,.079),py=y+(j===4?0:vary(-.042,.052)),pz=v*r+vary(-.081,.081);
     if(i<2&&j===3){py=1.317;pz=.61}
     if(i<2&&j===2){py=.702;pz=.61}
     pts.push(px,py,pz);
     if(j){
      const p=(j-1)*8+i,q=(j-1)*8+(i+1)%8;
      if((i+j)%2)idx.push(p,q,p+8,q,q+8,p+8);
      else idx.push(p,q,q+8,p,q+8,p+8)
     }
    })
   }
   for(let j=1;j<7;j++)idx.push(32,32+j,33+j);
   const raw=new T.BufferGeometry();
   raw.setAttribute('position',new T.Float32BufferAttribute(pts,3));raw.setIndex(idx);
   const slab=raw.toNonIndexed();slab.computeVertexNormals();
   b.emit(slab,matrix(0,0,0,1,1,1,0,0,0),0x69798e,shore);
   slab.dispose();raw.dispose();
   for(let i=0;i<11;i++){
    const q=i*TAU/11+.12,r=vary(.201,.383),h=vary(.134,.294);
    orb(.903*sin(q),h*.29,.879*cos(q),r,h,r*.79,i%2?0x617389:0x485c78,shore,0,vary(0,TAU))
   }
   for(const s of sides){
    orb(s*.758,.26,.108,.337,s<0?.49:.583,.536,0x536684,shore,0,s*.19);
    sprig(s*.912,.103,.455,s<0?.84:.49)
   }
   const rim=[[-.104,1.084],[-.047,1.245],[.049,1.233],[.111,1.087],[.021,.841],[-.004,.813]];
   const contour=n=>rim.map(([u,v])=>[u*n,1.077+(v-1.077)*n]);
   face(contour(1.135),.611,0x2a354b,base,.008);
   face(contour(1.036),.619,0xbca77e,base,.009);
   const chip=new T.BufferGeometry(),cut=[];
   // Triangles run counter-clockwise when seen from the walkway.
   for(let i=0;i<6;i++){
    const u=rim[i],v=rim[(i+1)%6];
    cut.push(...v,.63,...u,.63,.019,1.07,.713)
   }
   chip.setAttribute('position',new T.Float32BufferAttribute(cut,3));chip.computeVertexNormals();
   b.emit(chip,matrix(0,0,0,.88,.899,1,0,0,0).setPosition(0,.106,0),gem,inlay);chip.dispose()
  });
  obstacle(x,z,.89,2.73)
 }
 function moonLyre(){
  const stringMat=new T.ShaderMaterial({
   uniforms,vertexColors:true,side:T.DoubleSide,
   vertexShader:`
    uniform float chord,t;
    varying vec3 c;
    void main(){
     vec3 p=position;
     float key=floor(p.x*8.+.5);
     float delay=chord-.39*(key+4.);
     float strike=smoothstep(.0,.28,delay)*(1.-smoothstep(.15,6.7,delay));
     float f=max(.0,sin((p.y-1.51)*2.88));
     p.x+=f*strike*sin(53.*t+key*.8)*.044;
     float halo=1.-smoothstep(.0,.19,abs(p.y-1.68-.31*delay));
     c=color+vec3(.93,.66,.49)*(halo+strike*.56);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec3 c;
    void main(){
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`
  });
  at(0,0,-3.75,0,()=>{
   const cross=[[-.861,2.768,0],[-.607,2.901,0],[-.312,2.767,0],[0,2.663,0],[.312,2.767,0],[.607,2.901,0],[.861,2.768,0]];
   curve(cross,.078,navy,base,28,7);
   for(const s of sides){
    const line=[[.194,1.521],[.534,1.67],[.793,1.91],[.895,2.17],[.844,2.528],[.774,2.746],[.91,2.916],[1.071,2.811],[.973,2.728]];
    const f=(dx,z)=>line.map(([x,y])=>[s*(x+dx),y,z]);
    curve(f(0,0),.098,navy,base,28,8);
    curve(f(-.082,.024),.033,gilt,brasswork,26);
    curve(f(.09,.018),.028,lemon,brasswork,26);
    curve(f(.019,.097),.026,gilt,brasswork,26);
    curve(cross.map(([x,y,z])=>[x,y+s*.061,z+.029]),.027,lemon,brasswork,28);
    orb(.951*s,2.786,.044,.089,.101,.091,foam,unlit);
    glimmer(.951*s,2.786,.145,.582,foam,.61);
    // The lower sound box opens into matching fan-shaped fins.
    for(let i=0;i<5;i++){
     const x=.478+.094*i,y=1.57+.122*i,w=.427-.042*i,h=.21+.067*i;
     const fin=[[x,y-.07],[x+w*.51,y+.024],[x+w*.93,y+.442*h],[x+w,y+h],[x+.069,y+.109]];
     face(fin.map(([a,b])=>[a*s,b]),-.07,lemon,brasswork,.135);
     face(fin.map(([a,b])=>[(x+(a-x)*.866)*s,y+(b-y)*.811]),.073,i%2?lagoon:navy,brasswork);
     orb((x+w*.63)*s,y+.33*h,.081,.045,.037,.018,i%2?foam:ivory,unlit)
    }
    for(const [x,y,r] of [[.894,2.177,.129],[.84,2.491,.073],[.784,2.644,.062]]){
     orb(x*s,y,.079,r,r*1.42,r*.53,gilt,brasswork,1);
     orb(x*s,y,.137,r*.64,r*1.02,r*.28,foam,unlit)
    }
   }
   const string=new T.CylinderGeometry(.012,.012,1,5,8,true);
   for(let i=-4;i<=4;i++){
    const x=i*.126,h=2.659+.23*Math.sin(Math.abs(x)*2.9)**2;
    b.emit(string,matrix(x,.792+h*.5,0,1,h-1.584,1,0,0,0),i%2?0xafffff:lemon,stringMat);
    orb(x,h,.068,.047,.054,.061,gilt,brasswork);
    orb(x,h,.126,.024,.028,.016,i%2?foam:ivory,unlit)
   }
   curve([[-.684,1.789,0],[-.409,1.616,0],[0,1.562,0],[.409,1.616,0],[.684,1.789,0]],.123,lagoon,base,16,6);
   curve([[-.707,1.846,.067],[-.363,1.704,.078],[0,1.672,.077],[.363,1.704,.078],[.707,1.846,.067]],.037,lemon,brasswork,16);
   ring(0,1.631,.123,.181,.034,gilt,brasswork,0,0,0,20);
   orb(0,1.631,.117,.167,.167,.049,navy,base,1);
   charm(0,1.631,.171,.141,foam);
   crescent(0,2.961,.04,.233);
   glimmer(0,1.638,.227,.926,crystalBlue,.46);
   glimmer(0,2.15,0,2.11,crystalBlue,.19)
  })
 }
 function prismLens(){
  at(-18.43,2.322,2.23,2.297,()=>{
   const top=0xff8eba,bottom=0x86d7ff;
   ring(0,0,0,.831,.076,navy,base);
   for(const s of sides){
    ring(0,0,s*.069,.817,.029,gilt,brasswork,0,0,0,36);
    ring(0,0,0,.911,.019,s>0?foam:lemon,unlit,.51*s,0,.633,36);
    orb(.848*s,0,0,.101,.14,.125,gilt,brasswork,1)
   }
   around(16,i=>{
    box(0,.828,.095,.09,.09,.033,i%4?lemon:ivory,unlit,0,0,PI/4);
    if(i%2===0)orb(0,.683,.032,.057,.111,.064,i<8?top:bottom,unlit)
   });
   shard(0,-.034,0,.31,.614,0,0,top);
   shard(0,.034,0,.31,.614,0,PI,bottom);
   ring(0,0,0,.337,.031,lemon,brasswork,PI/2,0,0,24);
   orb(0,0,.284,.114,.114,.062,navy,base,1);
   charm(0,0,.364,.109,ivory);
   glimmer(0,.28,.12,1.56,top,.56);
   glimmer(0,-.28,.12,1.56,bottom,.56)
  })
 }
 batch('汐光棧道',()=>{
  platform(0,.47,14,10.94);platform(0,21,10,6);
  at(0,0,12,0,()=>runway(5.6,12.16));
  for(const s of sides){
   platform(s*18.5,0,9.1,10);
   at(s*10.5,0,.5,PI/2,()=>runway(3.8,7.11));
   for(const [x,z,h,c] of [[4.8,-3.68,3.24,2],[5.82,4.92,2.98,0],[21.4,-3.73,5.43,1],[15.42,-4,3.61,3],[21.16,3.87,4.7,0],[17.54,4.2,2.66,4],[4,21.6,3.66,3]]){
    geode(s*x,-.13,z,h,c,true);obstacle(s*x,z,.42*h,h);
    pool(s*x,.01,z,h*1.87,0x379cfe);shadow(s*x,.01,z,h)
   }
   for(const [x,z] of [[3.71,4.86],[5.8,3.56],[5.96,-2.13],[3.28,-4.4],[21.58,1.68],[17,-4.12],[15.26,3.71],[3.67,19.64]]){
    const size=rand(.47,.89),color=pick([lilac,crystalBlue,0xffb76d]);
    fungi(s*x,.01,z,size,x<6&&z<0?(s<0?lilac:0xff9abb):color);
    obstacle(s*x,z,.38,.78)
   }
  }
  plinth(18.54,-.66,0xff92c6);plinth(0,-3.75,foam);plinth(-18.43,2.23,lilac);
  moonLyre();prismLens();
  fungi(18.54,1.46,-.66,.71,0xff95ea)
 });
 gateway(api,0,22.41,'campus',0xffcb85,PI);
 gateway(api,-18.47,-3.37,'dungeon',0xfa7647,0);
 const {animal,swim}=mantaRay(small);
 const jellies=lanternJellies(uniforms,small);
 const aura=glow(0,4,-12,11,crystalBlue,.28);
 mount();
 tideMinnows(api,uniforms.chord,spectrum);
 let lift=0;
 api.action({x:0,z:-3.75,y:3.1,r:3.41,done:()=>called,label:()=>called?'放飛晶潮鰩':'撥動潮汐琴，呼喚晶潮鰩',run(){
  called=!called;uniforms.chord.value=0;api.burst(0,2.31,-3.75,crystalBlue);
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
 api.tick((t,dt,p)=>{
  uniforms.feet.value.set(p.x,p.z);
  uniforms.chord.value=Math.min(48,uniforms.chord.value+dt*8.2);
  dial(dt,called,spectrum.value,uniforms.chord.value);
  const ease=1-Math.exp(-dt*1.42);
  spectrum.value+=(tuned-spectrum.value)*ease;
  distance+=((called?1:0)-distance)*(1-Math.exp(-dt*.91));
  const orbit=t*.195,cruise=1-distance;
  animal.position.set(7.1*sin(orbit)*cruise,6.35+.73*sin(t*.86)-1.26*distance,-14.82+3.3*cos(orbit)*cruise+4.16*distance);
  animal.rotation.set(.157+.068*cos(t*.77),.58*cos(orbit)*cruise,-.29*sin(t*.89)*cruise);
  animalLight.position.copy(animal.position);animalLight.position.y-=2.1;
  aura.position.copy(animal.position);swim(t);
  wake.set(animal.position.x,animal.position.z);
  lift+=((twinkle?1:0)-lift)*(1-Math.exp(-dt*1.02));
  jellies(t,lift)
 })
}
registerZone({id:'cave',name:'晶潮洞窟',spawn:[0,15.32,0,-.094],
 paths:[[0,12,5.34,12.24],[0,.47,14,10.94],[0,21,10,6],[-10.5,.5,7.13,3.57],[10.5,.5,7.13,3.57],[-18.5,0,9.1,10],[18.5,0,9.1,10]],
 outdoor:false,fog:[0x242554,.025],light:[0xafcfff,2.7,0xa687ea,0x759dfa,1.12],build:cave});

})();
