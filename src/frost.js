'use strict';
// The lake of the winter fair. The mirrored camera is a separate low-resolution
// render, keeping all moving lanterns, characters and the actual skyline on ice.
function winterSky(api){
 const aurora=new T.Mesh(new T.SphereGeometry(330,52,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{time:clockUniform},
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:noiseGLSL+`varying vec3 v;uniform float time;
  void main(){
   vec3 d=normalize(v);float t=time*.072;
   float h=max(d.y,0.);vec2 u=d.xz/max(h+.23,.23);
   vec3 sky=mix(vec3(.686,.405,.577),vec3(.132,.185,.404),smoothstep(.041,.502,h));
   sky=mix(sky,vec3(.027,.069,.212),smoothstep(.391,.816,h));
   float clouds=noise(u*1.64+t*.16);
   sky+=vec3(.185,.113,.198)*smoothstep(.278,.83,clouds)*(1.-smoothstep(.12,.446,h));
   float m=distance(d,normalize(vec3(-.459,.478,-1.)));
   sky+=vec3(.98,.81,.57)*(.853*exp(-m*16.)+.192*exp(-m*3.5));
   sky=mix(sky,mix(vec3(1.,.876,.66),vec3(1.,.99,.846),smoothstep(.32,.51,h)),1.-smoothstep(.067,.069,m));
   vec2 st=u*172.;float star=hash(floor(st));float dotD=length(fract(st)-.5);
   sky+=vec3(.8,.97,1.)*smoothstep(.939,1.,star)*exp(-20.*dotD)*(1.3+sin(star*510.+t*29.));
   // Two long, translucent curtains flow behind the lit tower roofs.
   for(int i=0;i<2;i++){
    float s=float(i)*1.996;
    float a=d.x+.68*d.z+.118*sin(d.x*3.64+t+s);
    float band=d.y-.439-.087*float(i)+.083*sin(a*3.6+t+s)+.016*sin(13.*a+s-t)+.076*d.z;
    float glow=smoothstep(-.047,.013,band)*exp(-max(band,0.)*10.);
    float streak=.616+.289*noise(vec2(a*81.+.773*t,s))+noise(vec2(a*16.+t,s))*.244;
    sky+=mix(vec3(.206,.854,.819),vec3(.464,.269,.849),smoothstep(0.,.132,band))*glow*streak*(.447+.224*sin(5.*a+s))*smoothstep(.069,.181,m);
   }
   gl_FragColor=vec4(pow(sky,vec3(2.2)),1.);
   #include <colorspace_fragment>
  }`
 }));
 aurora.renderOrder=996;scene.add(aurora);
 api.tick(()=>aurora.position.copy(camera.position));
 const snow=[];
 for(let i=0;i<7400;i++)snow.push(rand(-46,46),rand(0,43),rand(-46,46));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(snow,3));
 const flakes=new T.Points(g,new T.ShaderMaterial({
  uniforms:{time:clockUniform},transparent:true,depthWrite:false,
  vertexShader:`varying float intensity;uniform float time;
  void main(){
   vec3 p=position;float n=fract(p.x*37.+p.z*91.);float t=time*(.31+n*.27);
   p.y=mod(p.y-t*2.47,43.);
   p.x+=1.12*sin(p.z+t);p.z+=cos(1.49*t+p.x);
   vec4 mv=modelViewMatrix*vec4(p,1.);
   intensity=(.3+n*.7)*smoothstep(.76,3.,-mv.z)*(1.-smoothstep(25.,48.,-mv.z));
   gl_PointSize=clamp((21.+29.*n)/max(.5,-mv.z),1.2,13.);
   gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`varying float intensity;
  void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.91,.99,1.,intensity*(1.-smoothstep(.12,.5,r)));}`
 }));
 flakes.frustumCulled=false;scene.add(flakes);
 batch('雪線與峭峰',()=>{
  for(let i=0;i<49;i++){
   const a=TAU*i/49,d=rand(76,109),x=Math.sin(a)*d,z=Math.cos(a)*d;
   const h=rand(19,39),r=rand(17,29),off=rand(-9,9),n=15;
   // Broken ridgelines, bare rock and a different snow line on each slope.
   const levels=Array.from({length:5},()=>[]);
   for(let j=0;j<n;j++){
    const q=TAU*j/n+a,foot=r*rand(.68,1.12),snow=rand(.55,.79);
    for(const [k,f] of [0,.32,snow,.871,1].entries()){
     const size=foot*Math.pow(1-f,.834)*rand(.76,1.16);
     levels[k].push([x+off*f+Math.cos(q)*size,h*f-(1-f)*6,z+Math.sin(q)*size])
    }
   }
   const rock=[0x3e4685,0x364376,0x484987,0x4c5091],snow=[0x879ad9,0xa2b7ed,0xc8daff,0xdee4ff];
   const tri=new T.BufferGeometry();
   for(let k=0;k<4;k++)for(let j=0;j<n;j++){
    const m=(j+1)%n,l=levels[k],u=levels[k+1];
    const pts=[...l[j],...u[j],...l[m]];if(k<3)pts.push(...u[j],...u[m],...l[m]);
    tri.setAttribute('position',new T.Float32BufferAttribute(pts,3));tri.deleteAttribute('normal');tri.computeVertexNormals();
    b.emit(tri,new T.Matrix4(),pick(k>=2?snow:rock),flat)
   }
   tri.dispose()
  }
 },scene,false)
}
function mirrorRink(api){
 const small=document.documentElement.classList.contains('touch');
 const texels=small?768:1024;
 const surface=paint(texels,texels,(c,w,h)=>{
  c.translate(w/2,h/2);c.scale(w/1536,h/1536);
  c.fillStyle='#000';c.fillRect(-768,-768,1536,1536);
  function circle(x,y,r,color,line=1,s=0,e=TAU){c.lineWidth=line;c.strokeStyle=color;c.beginPath();c.arc(x,y,r,s,e);c.stroke()}
  for(let i=0;i<740;i++){
   const r=rand(40,620),a=rand(0,TAU);
   circle(rand(-730,730),rand(-730,730),r,'#def6ff15',rand(.63,1.62),a,a+rand(.11,.85))
  }
  for(const r of [86,94,686,695,735])circle(0,0,r,'#95cbe373',r===695?5:2);
  for(let i=0;i<48;i++){
   c.rotate(PI/24);compassStar(c,0,716,i%6?8:19,4,'#ffc978');
  }
  compassStar(c,0,0,86,8,'#e1ffffad')
 });
 const target=new T.WebGLRenderTarget(832,512,{type:T.UnsignedByteType});
 const mirror=new T.PerspectiveCamera(),matrixPV=new T.Matrix4();
 const rink=new T.Mesh(new T.CircleGeometry(15.48,144),new T.ShaderMaterial({
  uniforms:{frost:{value:surface},reflection:{value:target.texture},pv:{value:matrixPV}},
  vertexShader:`uniform mat4 pv; varying vec4 ref;varying vec3 p;varying vec2 v;
  void main(){v=uv;p=(modelMatrix*vec4(position,1.)).xyz;ref=pv*vec4(p,1.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+`uniform sampler2D reflection; uniform sampler2D frost;varying vec4 ref;varying vec3 p;varying vec2 v;
  void main(){
   vec2 u=p.xz;vec2 st=ref.xy/ref.w*.5+.5;
   float n=noise(u*1.34)*.67+noise(12.*u)*.33;
   st+=.00178*(vec2(n,noise(19.*u))-.5);
   vec3 refl=texture2D(reflection,st).rgb;
   float f=normalize(cameraPosition-p).y;
   float edge=smoothstep(14.4,15.6,length(u)+.66*n);
   float distanceToEdge=length(u)*.0646;
   vec3 col=mix(vec3(.031,.146,.257),vec3(.191,.411,.648),.119*n+edge*.45+f*.23+distanceToEdge*.396);
   col+=vec3(.64,.88,.94)*texture2D(frost,v).rgb*.534;
   col+=.013*noise(44.*u);
   col=mix(col,refl*vec3(.817,.947,1.),clamp(.526-.304*f-edge*.154,.16,.55))+.008+edge*vec3(.065,.118,.18);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }));
 rink.rotation.x=-PI/2;rink.position.y=.003;scene.add(rink);
 const zone=zones.get('frost');
 zone.beforeDraw=()=>{
  const dir=camera.getWorldDirection(V());dir.y*=-1;
  mirror.position.copy(camera.position);mirror.position.y*=-1;
  mirror.up.set(0,-1,0);
  mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld();
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  mirror.projectionMatrix.elements[0]*=.965;mirror.projectionMatrix.elements[5]*=.965;
  matrixPV.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const old=renderer.getRenderTarget();
  rink.visible=false;track.visible=false;
  try{renderer.setRenderTarget(target);renderer.render(scene,mirror)}
  finally{renderer.setRenderTarget(old);rink.visible=track.visible=true}
 };
 const track=batch('新雪與金線',()=>{
  cyl(0,-.21,0,126,126,.408,0xcbd7fa,flat,112);
  for(const [r,color,size] of [[15.54,0xccedff,.047],[15.73,0x5e81ad,.056],[15.83,0xffdb8b,.023],[26.95,0x7194b5,.09]])ring(0,.014,0,r,size,color,unlit,PI/2,0,0,144);
  for(let i=0;i<140;i++){
   const a=TAU*i/140,r=rand(27.22,28.72);
   orb(Math.sin(a)*r,.02,r*Math.cos(a),rand(1.1,2.2),rand(.43,1.33),rand(.97,2.39),pick([0xdcebff,0xf4ffff,0xb5c9eb]),flat,1)
  }
 },scene,false)
}
function openWinter(api){
 const x=6.526,z=16.23;
 const label=brassSign('霜星舞會');
 batch('十二月的玻璃球',()=>at(x,0,z,PI,()=>{
  shadow(0,.02,0,4);
  cyl(0,.52,0,.985,1.184,1.04,0x76273a,flat,24);
  for(const [h,r] of [[.109,1.192],[.247,1.162],[.92,1.043],[1.041,1.074],[1.174,1.011]])cyl(0,h,0,r,r,.084,golden,base,32);
  for(let i=0;i<12;i++)at(0,0,0,TAU*i/12,()=>{
   box(0,.589,1.087,.17,.17,.024,lightGold,base,0,-.16,PI/4);
   orb(0,.588,1.12,.049,.049,.039,0xffefd5,unlit)
  });
  box(0,.62,1.152,1.78,.587,.129,0x5a412e);
  plane(0,.62,1.229,1.73,.544,0xffffff,label);
  cyl(0,1.211,0,.946,.974,.144,0xfafdff,base,34);
  for(const i of [-1,0,1]){
   at(i*.495,1.254,i?.22:-.22,i*.49,()=>{
    if(i===0){
     for(let j=0;j<6;j++){
      const r=.516-j*.071; cyl(0,.35+j*.247,0,.015,r,.65,0x1d7167,flat,11);
      for(let k=0;k<8;k++){
       const a=k*PI/4+j*.35;orb(Math.cos(a)*r,.074+.247*j,Math.sin(a)*r,.041,.04,.04,pick([0xffe58d,0xff6443,0x83fffa]),unlit)
      }
     }
     orb(0,1.962,0,.12,.19,.12,0xffde6c,unlit);glow(0,1.962,0,1.38,0xffce72)
    }else{
     box(0,.232,0,.414,.46,.51,0xb65533);
     for(const s of [-1,1]){
      box(.125*s,.535,0,.432,.062,.565,0xffffff,base,0,0,-s*.843);
      box(.109*s,.26,.265,.085,.122,.023,0xffffb3,unlit)
     }
     box(0,.098,.268,.1,.196,.04,0x433049)
    }
   })
  }
  for(let j=0;j<203;j++){
   const h=rand(-.75,1.147),a=rand(0,TAU),r=Math.sqrt(1.37-h*h)*rand(.62,.98),s=rand(.008,.029);
   orb(Math.cos(a)*r,2.063+h,Math.sin(a)*r,s,s,s,0xe9ffff,unlit)
  }
  const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.138});
  b.emit(new T.SphereGeometry(1,48,24),matrix(0,2.063,0,1.21,1.21,1.21,0,0,0),0x97d6ff,glass);
  for(const h of [0,.19]){
   const p=i=>V(Math.cos(i)*1.187,2.063+Math.sin(i)*1.187,.287).applyAxisAngle(up,h-.118);
   for(let j=0;j<10;j++){const f=1.86+h*2+j*.048;beam(...p(f).toArray(),...p(f+.048).toArray(),.021-.058*h,0xf8ffff,unlit,5)}
  }
  for(let i=0;i<3;i++)ring(0,2.063,0,1.217+i*.067,.014,lightGold,unlit,0,0,0,84);
  pool(0,.008,0,6.8,0xff984d)
 }));
 obstacle(x,z,1.24,3.37);
 api.portal(x,z,'frost',2.89)
}
function winterMarket(api){
 const ink=0x233055,teal=0x18695f,gold=0xf2b452,red=0xbf2945,snow=0xfffaff;
 const name=brassSign('燭宴餐廳');
 const star=(x,y,z,r,c=0xffeb9c)=>{
  at(x,y,z,0,()=>{
   const pts=[];for(let i=0;i<10;i++){const a=i*PI/5,d=r*(i%2?.47:1);pts.push([d*Math.sin(a),d*Math.cos(a)])}
   face(pts,-.049,c,unlit,.097)
  })
 };
 function lampPost(x,z,h){
  at(x,0,z,Math.atan2(-x,-z),()=>{
   shadow(0,0,0,2.5);pool(0,0,0,5.4,0xfa8321);
   cyl(0,h*.5,0,.077,.111,h,ink,base,9);
   cyl(0,.24,0,.224,.389,.48,ink);
   for(const y of [.149,.459,.595,h-1.06,h-.21,h+.05]){
    const r=y<.2?.371:y<.47?.243:y>h-.39?.239:.14;
    cyl(0,y,0,r,r,.081,gold)
   }
   cyl(0,h+.404,0,.345,.265,.719,0xffda83,unlit,6);
   cyl(0,h+.94,0,.105,.489,.38,ink,flat,6);
   cyl(0,h+.986,0,.079,.439,.34,snow,flat,6);
   for(let i=0;i<6;i++){
    const a=PI*i/3;
    beam(.277*Math.sin(a),h,.277*Math.cos(a),.37*Math.sin(a),h+.763,.37*Math.cos(a),.03,ink)
   }
   orb(0,h+1.222,0,.102,.149,.102,gold);
   glow(0,h+.39,.033,3.16,0xff9725,.89);
   ring(0,h-.62,.029,.46,.115,teal,flat,0,0,0,21);
   for(let j=0;j<18;j++){
    const a=TAU*j/18;
    orb(.476*Math.cos(a),h-.62+.476*Math.sin(a),.139,.066,.072,.068,j%2?red:0xffca52,j%2?base:unlit)
   }
   for(const s of [-1,1]){
    box(s*.114,h-1.188,.199,.112,.445,.058,red,base,0,0,s*.254);
    beam(0,h-1.001,.2,.359*s,h-.947,.192,.062,red,flat,6,.146)
   }
   star(0,h-.624,.198,.205);
  });obstacle(x,z,.344,h+1.31)
 }
 function wire(a,d,drop){
  const p=t=>V(a[0]+t*(d[0]-a[0]),a[1]+t*(d[1]-a[1])-4*t*(1-t)*drop,a[2]+t*(d[2]-a[2]));
 const n=Math.round(p(0).distanceTo(p(1))/.663);
  for(let i=1;i<=n;i++){
   const l=p((i-1)/n),f=p(i/n);
   beam(...l.toArray(),...f.toArray(),.016,ink,flat,4);
   if(i===n)break;
   const color=[0xffcf74,0xffa171,0xffd997,0xffe9b6][i%4],h=i%6===3?.418:.09;
   beam(f.x,f.y,f.z,f.x,f.y-h,f.z,.021,gold,base,4);
   if(h>.1)star(f.x,f.y-h-.139,f.z,.183);
   else orb(f.x,f.y-.135,f.z,.067,.093,.069,color,unlit);
   plane(f.x,f.y-h-.076,f.z,.86,.86,color,litMat)
  }
 }
 batch('繫在街燈上的星星',()=>{
  for(const s of [-1,1]){
   const list=[[6.155*s,5.78,19.18],[13.08*s,4.21,14.795],[17.694*s,4.47,8.975],[17.435*s,4.66,-9.469],[12.326*s,4.79,-15.258],[8.02*s,6.44,-20.706]];
   list.forEach(([x,h,z],i)=>{lampPost(x,z,h);if(i&&i!==3)wire(list[i-1],[x,h,z],1.03)});
   wire(list[0],[s*2.533,6.109,23.48],.836);
   for(const j of [0,1,2,3,4,5,6,7]){
    const a=(j+.52)*PI*.125*s,r=rand(24.32,25.85),x=r*Math.sin(a),z=r*Math.cos(a);
    if(s>0&&j===4)continue;
    const h=rand(3.04,6.67);
    shadow(x,0,z,h*.91);obstacle(x,z,.91,h);
    at(x,0,z,a,()=>{
     cyl(0,.491,0,.16,.225,.982,0x80515b);
     for(let k=0;k<5;k++){
      const r=(1-.136*k)*h*.26,y=(.282+.143*k)*h;
      cyl(0,y,0,.038,r,h*.394,0x175053,flat,9,0,.683*k);
      cyl(0,y+.055*h,0,.017,r*.887,h*.328,0xe1f8ff,flat,9,0,.683*k);
      for(let m=0;m<5;m++){
       const p=TAU*m/5+.684*k;
       orb(Math.sin(p)*r,y-h*.188,Math.cos(p)*r,.049,.072,.049,k%2?0xffca59:0xfff5c4,unlit)
      }
     }
    })
   }
  }
  at(0,0,23.48,PI,()=>{
   shadow(0,0,0,9.5);
   for(const s of [-1,1]){
    cyl(2.548*s,2.654,0,.341,.412,5.31,red,base,18);
    for(let i=0;i<=63;i++){
     const pt=j=>[s*2.548+.374*Math.sin(j*.42),j*.077+.25,.371*Math.cos(j*.42)];
     beam(...pt(i),...pt(i+1),.096,snow,base,6)
    }
    for(const [y,r] of [[.33,.701],[.634,.547],[4.74,.454],[5.16,.654],[5.54,.477],[5.69,.367]])cyl(s*2.548,y,0,r*.876,r,r*.582,gold);
    orb(s*2.548,6.095,0,.328,.475,.326,0xffcca3,unlit,1);glow(s*2.548,6.098,0,3.215,0xff9e36,.97)
   }
   const arch=i=>[2.561*Math.sin(i*PI/32),4.474+2.81*Math.cos(i*PI/32),0];
   for(let i=-16;i<=16;i++){
    const p=arch(i);
    orb(...p,.55,.498,.461,i%2?0x1d8561:teal,flat,1,i*.42);
    orb(p[0],p[1]+.313,.012,.438,.286,.431,snow,flat,1);
    orb(p[0],p[1],.421,.119,.155,.114,i%2?red:0xffc74c,i%2?base:unlit,1)
   }
   box(0,4.985,.377,3.71,1.106,.178,0x382542);
   plane(0,4.985,.471,3.583,.984,0xffffff,name);
   for(const s of [-1,1])beam(s*1.233,4.96,.343,s*1.233,6.777,.303,.044,gold);
   star(0,7.403,.666,.947);glow(0,7.403,.72,3.84,0xffb034);
   box(0,.013,0,4.14,.015,4.53,0x922649);
   for(const s of [-1,1])box(1.89*s,.022,0,.073,.011,4.49,lightGold);
   pool(0,.021,0,7,0xffbc61);
   for(let j=0;j<66;j++){
    const a=rand(0,TAU),r=Math.sqrt(rand())*2;
    orb(Math.sin(a)*r,rand(.12,4.417),rand(-.25,.25),.019,.095,.021,0xffefad,unlit)
   }
  })
 },scene,false);
 wall(0,23.65,5.694,.888,7.88);
 api.portal(0,22.48,'feast',2.661,[6.526,13.96,0,-.046])
}
// Someone has left three tiny choristers on the bank. The middle one
// conducts with a holly twig. The two rabbits look up from their books.
function snowChoir(api){
 const white=0xfff4e2,plum=0x50293f,gold=0xf3b253,leaf=0x287063,navy=0x1b2542,red=0xc53243;
 const center=V(9.38,0,-16.94),angle=-.523,heads=[];
 const singers=[[-1.026,.769,.09,leaf],[0,1.019,-.12,red],[1.074,.823,.106,0x455795]];
 const ball=(x,y,z,r,c)=>orb(x,y,z,r,r,r,c,base,1);
 function holly(x,y,z){
  for(const s of [-1,1]){
   orb(x+s*.077,y+.061,z,.058,.116,.029,leaf,base,0,s*.59);
   ball(x+s*.043,y,z+.041,.052,red)
  }
  ball(x,y+.046,z+.076,.043,red)
 }
 function booklet(col){
  for(const s of [-1,1])at(0,.671,.557,s*.416,()=>{
   box(.227*s,0,0,.451,.473,.068,col);
   box(.232*s,.012,-.046,.427,.472,.061,white);
   box(.228*s,-.183,.036,.432,.015,.012,gold);
   if(s>0){
    box(.223,.024,.042,.104,.104,.014,gold,base,0,0,.785);
    box(.223,.024,.054,.035,.247,.012,gold);
    box(.223,.024,.054,.229,.03,.012,gold)
   }
   ball(.444*s,-.077,.016,.115,white)
  },1,-.283)
 }
 batch('雪兔的合唱本',()=>at(center.x,0,center.z,angle,()=>{
  orb(0,.041,0,1.995,.28,.965,white,base,1);
  for(const [i,[x,size,z,col]] of singers.entries()){
   const p=V(x,0,z).applyMatrix4(b.transform);
   obstacle(p.x,p.z,.512*size,1.91*size);
   at(x,.176,z,-.296*x,()=>{
    ball(0,.506,0,.567,white);
    cyl(0,.932,0,.406,.473,.173,col,base,14);
    cyl(0,.903,0,.47,.47,.025,gold,base,14);
    if(i===1){
     for(const s of [-1,1]){
      const x=s>0?.614:-.779,h=s>0?1.022:.527,d=s>0?.306:.126;
      beam(.413*s,.674,0,x,h,d,.054,plum,base,6);
      ball(x,h,d,.103,red)
     }
     for(let j=0;j<3;j++)ball(0,.725-j*.21,j===2?.522:.551,.052,plum);
     box(-.243,.663,.489,.203,.523,.089,col,base,-.386,0,-.176);
     for(let j=0;j<3;j++)box(-.306+j*.061,.344,.47,.029,.157,.044,gold)
    }else booklet(i?leaf:red)
   },size)
  }
  for(const s of [-1,1]){
   const x=s*1.734;
   cyl(x,.223,.574,.174,.211,.167,navy,base,6);
   cyl(x,.472,.574,.163,.151,.393,0xffcf76,unlit,6);
   cyl(x,.741,.574,.074,.24,.21,navy,base,6);
   for(let j=0;j<6;j++){
    const a=j*PI/3;
    cyl(x+.162*Math.sin(a),.469,.574+.162*Math.cos(a),.014,.014,.384,navy,base,5)
   }
   plane(x,.483,.773,1.416,1.416,0xf39442,litMat);
   pool(x,.052,.639,1.643,0xce6623)
  }
  shadow(0,.009,0,5.268,2.491)
 }),scene,false);
 for(const [i,[x,size,z,col]] of singers.entries()){
  const solo=i===1;
  const head=batch(solo?'指揮小雪人':'練唱的雪兔',()=>{
   ball(0,.364,0,.44,white);
   for(const s of [-1,1]){
    if(!solo)at(s*.193,.586,0,0,()=>{
     orb(0,.273,0,.138,.39,.139,white,base,1);
     orb(0,.324,.079,.087,.282,.079,0xf59a81,base,1)
    },1,0,-s*.261);
    orb(.143*s,.412,.409,.041,.067,.037,navy,base,1);
    ball(.134*s,.438,.437,.014,white);
    orb(.242*s,.314,.359,.067,.038,.023,0xef9177,base,1)
   }
   if(solo){
    beam(0,.367,.399,.043,.392,.837,.084,0xff7d2e,base,7,.011);
    at(0,.701,0,0,()=>{
     cyl(0,0,0,.529,.529,.065,navy,base,20);
     cyl(0,.236,0,.367,.314,.476,navy,base,16);
     cyl(0,.126,0,.342,.335,.113,red,base,16);
     orb(0,.48,0,.39,.069,.388,white,base,1);
     holly(.147,.159,.309)
    },1,0,-.149)
   }else{
    ball(0,.342,.443,.039,plum);
    for(const s of [-1,1])ball(.415*s,.419,0,.131,col);
    ring(0,.419,-.059,.392,.027,col,base,0,0,0,16)
   }
   orb(0,.217,.416,.054,solo?.043:.069,.029,plum,base,1)
  },scene,false);
  head.position.set(x,.176+.959*size,z).applyAxisAngle(up,angle).add(center);
  head.scale.setScalar(size);heads.push(head)
 }
 const baton=batch('冬青指揮棒',()=>{
  beam(0,0,0,0,.949,.076,.027,gold,base,5,.017);
  holly(0,.956,.076)
 },scene,false);
 baton.position.set(.625,1.215,.193).applyAxisAngle(up,angle).add(center);
 api.tick(t=>{
  baton.rotation.set(.31+.147*Math.sin(2.784*t),angle,-.026+.121*Math.cos(2.784*t),'YXZ');
  for(let i=0;i<3;i++){
   const beat=2.784*t+i*.394;
   heads[i].rotation.set(.061+.139*Math.sin(beat),angle-.296*singers[i][0]+.104*Math.sin(beat*.5),.082*Math.cos(beat*.5),'YXZ')
  }
 })
}
function frostSkating(api){
 const runes=[[0,9.21,'月白',0xfffbb3],[-9.638,2.47,'蜜橘',0xff9159],[-5.945,-7.039,'桃紅',0xff5686],[5.945,-7.039,'靛青',0x65d8ff],[9.638,2.47,'薄荷',0x52ffb7]];
 let mask=api.get('ice',0),crown=api.get('crown',false),joy=crown?1:0,fire=0,lapStart=null;
 const record=()=>api.get('record',0);
 const count=()=>runes.reduce((n,_,i)=>n+Number(!!(mask&1<<i)),0);
 const jewels=runes.map(([x,z,s,c],i)=>{
  const star=batch('冰花 • '+s,()=>{
   const starFace=(r,h,color)=>{
    const pts=[];
    for(let j=0;j<10;j++){
     const a=j*PI/5,d=r*(j%2?.458:1);pts.push([d*Math.sin(a),d*Math.cos(a)])
    }
    face(pts,-h,color,unlit,h*2)
   };
   starFace(.656,.055,0xffd571);starFace(.532,.067,c);starFace(.276,.089,0xfff7ce);
   for(const k of [-1,1]){
    for(let j=0;j<3;j++){
     const x=k*(.352-j*.014),y=.096-j*.12;
     beam(x,y,0,k*(.946-.106*j),y+.251-.115*j,0,.101,0xffffee,unlit,6,.019)
    }
   }
   ring(0,0,0,.758,.014,0xfff49b,unlit);
   plane(0,0,0,3.31,3.31,c,litMat)
  },scene,false);
  const seal=batch(s+'冰痕',()=>{
   ring(x,.034,z,1.42,.026,c,unlit,PI/2);
   ring(x,.034,z,1.34,.009,lightGold,unlit,PI/2);
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    box(x+1.39*Math.sin(a),.043,z+1.39*Math.cos(a),.127,.016,.127,0xfff5c8,unlit,.785+a)
   }
   pool(x,.029,z,5.105,c)
  },scene,false);
  const done=()=>!!(mask&1<<i);
  function run(){
   if(done())return;
   if(!mask)lapStart=active.elapsed;
   mask|=1<<i;api.set('ice',mask);api.burst(x,1.24,z,c);
   if(mask===31&&lapStart!==null){
    const sec=Number((active.elapsed-lapStart).toFixed(2));
    const best=!record()||record()>sec;
    if(best)api.set('record',sec);
    if(crown){
     api.say('五顆冰星　'+sec.toFixed(2)+' 秒　'+(best?'✦ 新紀錄！':'最快 '+record().toFixed(2)+' 秒')+'　到留聲盒前能再滑一圈。',5640);return
    }
   }
   api.say(mask===31?'五顆星星到齊了！去大樹前，點亮樹頂的金星。':'接住「'+s+'」　✦　'+count()+' / 5　滑過剩下的冰星，幫冬青樹點燈。',mask===31?5200:2780)
  }
  api.action({x,z,y:1.876,r:1.87,ice:i,done,enabled:()=>!done(),label:'接住'+s+'冰星',run});
  return (t,p)=>{
   if(!riding&&!showScene&&!done()&&Math.hypot(x-p.x,z-p.z)<=1.474)run();
   star.visible=!done();star.position.set(x,1.244+.187*Math.sin(t*2.86+i),z);
   star.rotation.set(.11*Math.cos(t*2+i),Math.atan2(camera.position.x-x,camera.position.z-z),.152*Math.sin(t*1.863+i));
   seal.visible=!done()
  }
 });
 const blades=limbs.map(({s})=>batch('霜星冰刀',()=>{
  beam(0,-.821,.168,0,-.821,-.264,.025,0xb0fdf8,unlit,5);
  for(const d of [.083,-.168])box(0,-.797,d,.042,.105,.064,lightGold);
  for(const h of [-.54,-.611])cyl(0,h,0,.117,.114,.041,0xb42f43);
  beam(0,-.811,-.256,0,-.763,-.311,.023,0xf7c161,unlit,6);
  beam(0,-.777,-.276,0,-.651,-.23,.031,0xffb846,unlit,6)
 },scene,false));
 const trailG=new T.BufferGeometry(),steps=96,buf=new T.Float32BufferAttribute(new Float32Array(steps*6),3);
 trailG.setAttribute('position',buf);
 const trailHue=new T.Float32BufferAttribute(new Float32Array(steps*6),3);
 for(let j=0;j<steps*2;j++){const a=(1-Math.floor(j*.5)/steps)**2;trailHue.setXYZ(j,.39*a,.9*a,a)}
 trailG.setAttribute('color',trailHue);
 const dust=new T.Points(trailG,new T.PointsMaterial({vertexColors:true,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.361}));
 dust.frustumCulled=false;scene.add(dust);
 const tree=buildFrostTree(api);
 obstacle(0,-21,5.535,19.84);
 api.action({x:0,z:-15.325,y:2.66,r:3.151,label:()=>mask!==31?'看看樹上的心願卡　'+count()+' / 5':crown?'再放一次冬日煙火':'點亮冬青樹的金星',tree:true,done:()=>crown,run(){
  if(mask!==31){api.say('小熊的願望　「想再看一次滿天煙火！」　滑過五顆冰星後，回來點亮樹頂吧。',5250);return}
  fire=34;crown=true;api.set('crown',true);api.burst(0,3.88,-15.42,0xffd566);
  api.ride({name:'一夜星雪',title:'霜星舞會',duration:15.2,controls:'Q 留下明信片　·　Esc 回到樹前',farewell:'金星會一直亮著。到東岸坐雪橇，從天上看煙火吧。',
   frame(t){
    actor.visible=contact.visible=false;
    const h=1-Math.exp(-t*.47);
    camera.position.set(16*Math.sin(.236*t-.44)*h,1.863+5.798*h,-10.523+24.4*h);
    camera.lookAt(0,5+6.16*h,-19.45);
    camera.fov=59-7*h;camera.updateProjectionMatrix()
   }
  })
 }});
 let last=null;
 api.tick((t,dt,p)=>{
  joy=clamp(joy+(crown?.48:-1)*dt,0,1);tree(t,joy);fire=Math.max(0,fire-dt);
  for(const f of jewels)f(t,p);
  const onIce=!riding&&!showScene&&Math.hypot(p.x,p.z)<15.42;
  const inAir=playerJump.height>0;
  let reset=!onIce||inAir||!last||p.distanceToSquared(last)>2.25;
  const stride=Math.sin(phase*.371),v=run;
  if(onIce){
   actor.position.y=.063+playerJump.height;
   if(!inAir)body.rotation.y=stride*.29*v;
   for(const {arm,leg,s} of limbs){
    if(inAir)continue;
    arm.rotation.x=.142-.25*s*stride*v;arm.rotation.z=s*(.39+.85*v);
    leg.rotation.x=-(.248+.317*s*stride)*v;
    leg.rotation.z=s*(.068+.186*v*(1+stride*s))
   }
   actor.updateMatrixWorld();
  }
  if(!reset)buf.array.copyWithin(6,0,-6);
  for(let j=0;j<2;j++){
   const blade=blades[j],leg=limbs[j].leg;
   blade.visible=actor.visible&&onIce;
   if(onIce){
    leg.matrixWorld.decompose(blade.position,blade.quaternion,blade.scale);
    if(inAir)continue;
    const a=V(0,-.821,.043).applyMatrix4(leg.matrixWorld);
    if(reset)for(let i=0;i<steps;i++)buf.setXYZ(i*2+j,a.x,.047,a.z);
    else buf.setXYZ(j,a.x,.041+rand(0,.07),a.z)
   }
  }
  buf.needsUpdate=true;last=onIce&&!inAir?p.clone():null;dust.visible=onIce&&!inAir&&actor.visible&&run>.025
 });
 return {record,glitter:()=>fire>0||!!riding?.sleigh,joy:()=>joy,repeat(){
  mask=0;lapStart=null;api.set('ice',0);api.say('滑過第一顆星開始計時。'+(record()?'目前最快 '+record().toFixed(2)+' 秒。':'')+'途中隨時都能回來重試。',5590)
 }}
}
// Firework trails use ballistic arcs, grouped into coloured chrysanthemums
// and five-point shells. Each vertex remembers its own radial velocity.
function winterFireworks(api,game){
 const shells=[];
 for(let i=0;i<7;i++){
  const c=pick([0xff8c47,0xff568c,0x72fcff,0xffdb5d,0xd68cff,0x86ffe6]);
  const velocities=[],offset=[],colors=[];
  for(let j=0;j<162;j++){
   const a=TAU*j/162,r=i%3===0?(.55+.45*Math.pow(Math.cos(a*2.5),10)):rand(.63,1.06);
   const h=rand(-1,1),u=Math.sqrt(1-h*h);
   const x=Math.sin(a)*r*(i%3?u:1),y=Math.cos(a)*r*(i%3?u:1),z=i%3?h*r:.114*h;
   const color=new T.Color(j%9?c:0xffefad);
   for(let k=0;k<11;k++){
    velocities.push(x,y,z);offset.push(k*.024);
    colors.push(...color.toArray())
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(velocities,3));
  g.setAttribute('offset',new T.Float32BufferAttribute(offset,1));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const age={value:0};
  const obj=new T.Points(g,new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{age},
   vertexShader:`uniform float age;attribute float offset;attribute vec3 color;varying vec3 lightC;
   void main(){float a=max(0.,age-offset);
    vec3 p=position*(1.-exp(-a*1.6))*7.7;p.y-=1.33*a*a;
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((offset>.0?138.:267.)/max(-mv.z,.1),1.,19.);
    lightC=(.094+color*1.89)*(1.-offset*4.04)*(1.-smoothstep(1.,2.2,a))*(.8+.2*sin(position.x*100.+41.*a));
   }`,fragmentShader:`varying vec3 lightC;void main(){float d=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(lightC,1.-smoothstep(.086,.5,d));}`
  }));
  obj.frustumCulled=false;scene.add(obj);obj.visible=false;
  shells.push({obj,age,phase:i*.619})
 }
 api.tick(t=>{
  for(const [i,shell] of shells.entries()){
   const {obj,age,phase}=shell,a=(t+phase)%4.33;
   age.value=a;
   obj.visible=(game.glitter()||game.joy()>.98&&i<2)&&a<2.28;
   if(obj.visible){
    const n=Math.floor((t+phase)/4.33);
    const angle=(i<2?(i?.52:-.52):((n*.5+i*1.19)%TAU))+.115*Math.sin(n*2.95+i);
    obj.position.set(39*Math.sin(angle),22+5*Math.sin(n*19+i*2.225),-39*Math.cos(angle));
    obj.rotation.y=-angle
   }
  }
 })
}
function winterFlight(api){
 const {root,animate,greet}=buildFrostSleigh(api),x=21.175,z=3.711;
 const home=()=>{root.position.set(x,0,z);root.rotation.set(0,0,0)};
 home();
 const route=new T.CatmullRomCurve3([
  [x,0,z],[x,.418,1.95],[20.22,3.6,-2.33],[17,9.44,-9.226],[11,14.947,-12.536],
  [0,16.7,-10.62],[-13.5,15.9,-11.91],[-18,14.62,-2],[-16.4,11.93,8.763],
  [-7,8.29,13.1],[4,8.616,12.713],[14,14.911,6],[20.8,21,-9.68],
  [16.52,27,-21.862],[7.256,29.6,-27.089],[-8,30,-27.48],[-19.06,25.18,-21.87],
  [-21.65,21.69,-10.457],[-18.8,18.07,4.47],[-11.42,15.64,13.975],[1.412,13.33,17.923],
  [12.557,10.147,16.14],[19.105,7.44,12.063],[x,2.25,7.879],[x,.412,5.072],[x,0,z]
 ].map(a=>V(...a)));
 route.arcLengthDivisions=630;
 const shadowGroup=batch('鹿蹄踏雪',()=>{
  shadow(x,.016,z,4.59,6.61);for(const s of [-1,1])shadow(x+s*1.18,.016,z-5.53,2.11,3.817)
 },scene,false);
 const lights=batch('沿途灑下的金粉',()=>{
  for(let i=0;i<227;i++){
   const f=rand(),w=rand(.013,.061)*(1-f*.65);
   orb(pick([1,-1])*(.859+rand(-1,1)*f),rand(.091,.943)+f*rand(-1.7,.86),1.684+f*6.6,w,w,w*1.872,pick([0xffdb6f,0xfff3c2,0x99fbff]),unlit)
  }
 },root,false);lights.visible=false;
 wall(x,z,2.739,4.166,2.32);wall(x,z-4.56,4.14,5.586,3.652);
 const duration=37.6;
 api.tick((t,dt)=>{
  if(!riding?.sleigh)animate(t,0)
 });
 const board=()=>{
  api.set('flight',true);
  api.ride({name:'鈴鹿飛車',title:'沿著極光飛行',duration,sleigh:true,farewell:'雪橇在原地停穩了。小熊在廣場另一頭等你去喝熱可可。',
   frame(t,dt,ride){
    const progress=t/duration,rate=progress-.43*Math.sin(TAU*progress)/TAU;
    const p=route.getPointAt(rate),d=route.getTangentAt(rate);
    const a=clamp(Math.min(t,duration-t)*.724,0,1),f=a*a*(3-2*a);
    const spin=Math.atan2(-d.x,-d.z);
    // Level the team progressively near the ice. The lead hooves are
    // more than six units forward of the runners' pivot.
    const bank=-.178*f*(.64+.36*Math.sin(.806*t))*clamp(p.y,0,1);
    root.position.copy(p);root.rotation.set(clamp(d.y*.665,-Math.min(.154,p.y*.092),.311)*f,spin,bank,'YXZ');
    root.updateMatrixWorld();animate(active.elapsed,f);shadowGroup.visible=false;
    lights.visible=f>.13;lights.scale.z=.627+.48*f+.102*Math.sin(t*5.1);
    actor.visible=!showScene&&!first;contact.visible=false;
    actor.position.set(0,.78,-.48).applyMatrix4(root.matrixWorld);actor.quaternion.copy(root.quaternion);
    const heading=yaw-ride.yaw,tilt=pitch-ride.pitch;
    const portrait=clamp((.93-camera.aspect)/.5,0,1);
    const fov=first?62+portrait*14:58+portrait*36;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    if(first){
     camera.position.set(0,2.51,-.757).applyMatrix4(root.matrixWorld);
     camera.rotation.set(-.18-tilt+.164*d.y,spin-heading,0,'YXZ')
    }else{
     const land=clamp((t-duration+3.67)/2.623,0,1);
     const bearing=T.MathUtils.lerp(-.871-.951*Math.sin(.486*t),-1.338,land*land*(3-2*land))-heading;
     const offset=V(10.35*Math.sin(bearing),3.54+f*(1.707+2.252*Math.cos(t*.466))+clamp(tilt*7,-2.6,10.6),9.69*Math.cos(bearing)).applyAxisAngle(up,spin);
     camera.position.copy(p).add(offset);
     // Keep the chase camera inside the ring of facades during low turns.
     const r=Math.hypot(camera.position.x,camera.position.z);
     if(r>28&&camera.position.y<17){
      camera.position.x*=28/r;camera.position.z*=28/r
     }
     camera.lookAt(p.clone().add(V(0,1.735,-2.456).applyAxisAngle(up,spin)));
    }
   },end(){home();lights.visible=false;shadowGroup.visible=true;animate(active.elapsed,0)}
  })
 };
 api.action({x:x-1.484,z,y:2.15,r:3.121,label:'搭上鈴鹿飛車',sleigh:true,run:board});
 api.action({x:x-.64,z:z-6.85,y:2.416,r:4.7,label:'向鈴鹿打招呼',run(){
  greet(active.elapsed);
  api.burst(x-1.18,1.86,z-6.57,0xffc56a);api.say('鈴鹿紅栗和杏糖一前一後向你點頭。想飛一圈的話，到後面的紅雪橇旁和牠們互動吧。')
 }})
}
function penguinParade(api,game){
 const scarf=[0xf45043,0x1b977c,0x7563c7],darkBlue=0x142445,milk=0xfff6de,feet=0xff933d;
 let fed=api.get('cocoa',false),warm=0;
 const flock=scarf.map((c,i)=>{
  const bird=new T.Group();bird.name=['阿糰','布丁','小苺'][i];scene.add(bird);
  const fluff=(x,y,z,w,h,d,color)=>orb(x,y,z,w,h,d,color,base,1);
  const belly=batch('來自極地的客人',()=>{
   fluff(0,.626,.042,.496,.551,.409,darkBlue);
   fluff(0,.527,-.159,.408,.439,.312,milk);
   fluff(0,1.221,0,.547,.482,.486,darkBlue);
   for(const s of [-1,1]){
    fluff(s*.161,1.16,-.262,.315,.335,.253,milk);
    fluff(s*.149,1.234,-.504,.039,.071,.03,0x262238);
    orb(s*.139,1.256,-.531,.014,.017,.013,0xffffef,unlit,1);
    fluff(s*.274,1.13,-.493,.072,.034,.027,0xe77a78);
    fluff(s*.217,.136,-.101,.174,.083,.236,feet);
    beam(s*.217,.057,-.316,s*.217,.057,.108,.024,lightGold,unlit);
    fluff(s*.254,.255,.31,.077,.073,.11,darkBlue)
   }
   beam(0,1.095,-.499,0,1.064,-.669,.092,feet,flat,9,.019);
   cyl(0,.918,0,.447,.461,.169,c,base,26);
   for(const h of [.844,.973])cyl(0,h,0,.465,.465,.018,lightGold,base,26);
   at(-.182,.788,-.414,0,()=>{
    box(0,-.114,0,.152,.452,.063,c);for(const h of [-.271,-.225])box(0,h,-.039,.142,.032,.02,milk)
   },1,.03,-.344);
   at(0,1.507,0,0,()=>{
    cyl(0,.036,0,.483,.512,.166,milk,flat,20);
    cyl(0,.21,0,.29,.491,.296,c,base,20);
    beam(0,.317,0,.283,.476,.112,.306,c,flat,14,.106);
    for(let j=0;j<18;j++){const a=TAU*j/18;fluff(.469*Math.cos(a),.036,.47*Math.sin(a),.091,.09,.079,milk)}
    fluff(.371,.479,.102,.184,.16,.166,milk);
    for(let j=0;j<15;j++){const a=TAU*j/15;orb(.425*Math.cos(a),.201,.425*Math.sin(a),.037,.039,.036,lightGold,unlit)}
   },1,.057,.247)
  },bird,false);
  const arms=[-1,1].map(s=>{
   const wing=batch('平衡',()=>{fluff(.256*s,-.062,.059,.341,.094,.176,darkBlue)},belly,false);
   wing.position.set(.343*s,.713,0);return wing
  });
  batch('薄冰上的影子',()=>shadow(0,.016,0,1.743),bird,false);
  return (t,dt)=>{
   const a=t*(fed?.318:.227)+i*.51;
   const x=12.457*Math.sin(a),z=5.481*Math.sin(2*a)-.43;
   bird.position.set(x,.011,z);
   bird.rotation.y=Math.atan2(-12.457*Math.cos(a),-10.962*Math.cos(2*a));
   bird.scale.setScalar([.809,.542,.617][i]);
   belly.rotation.z=.17*Math.cos(a)+Math.sin(t*4.1+i)*.106;belly.position.y=.049*Math.abs(Math.cos(t*4.1+i));
   arms[0].rotation.z=-.329+.211*Math.cos(5*t+i);arms[1].rotation.z=.329-.211*Math.cos(5*t+i)
  }
 });
 wall(-22,0,4.13,8.097,5.36);
 api.action({x:-19.855,z:0,r:3.358,y:2.014,label:()=>fed?'再來一杯熱可可':'請冰場上的企鵝喝可可',done:()=>fed,run(){
  fed=true;api.set('cocoa',true);warm=7.62;
  api.burst(-19.625,1.584,0,0xfeaa47);
  api.say('小熊把杯子暖在掌心。「阿糰、布丁、小苺，快來喝一口！」企鵝們開心得滑得更快了。',5480)
 }});
 const cocoa=batch('暖手的可可',()=>{
  cyl(0,0,0,.184,.13,.304,0xbf2936,base,19);
  cyl(0,.152,0,.192,.189,.024,lightGold,base,19);
  cyl(0,.166,0,.168,.165,.017,0x632c25,flat,19);
  ring(.154,.025,0,.103,.026,lightGold,base,0,0,0,14);
  for(let j=0;j<5;j++)orb(rand(-.1,.1),.182,rand(-.086,.092),.041,.039,.037,milk,flat,1)
 },scene,false);
 api.tick((t,dt,p)=>{
  flock.forEach(fn=>fn(t,dt));warm=Math.max(0,warm-dt);cocoa.visible=warm>0&&!riding&&!showScene;
  if(cocoa.visible){
   cocoa.position.set(-.715,1.413+.107*Math.sin(t*3.86),-.46).applyAxisAngle(up,-yaw).add(p);
   cocoa.rotation.y=-yaw;cocoa.scale.setScalar(clamp(warm,0,1))
  }
 });
 const post=batch('冰場邊的留聲盒',()=>{
  shadow(0,0,0,2.46);
  cyl(0,.603,0,.257,.441,1.206,0x2d3751);
  for(const y of [.194,1.23])cyl(0,y,0,.48,.484,.15,golden);
  cyl(0,1.461,0,.61,.612,.381,0xa63449);
  cyl(0,1.668,0,.651,.63,.087,lightGold);
  cyl(0,1.713,0,.498,.498,.049,0x252333);
  for(let i=0;i<4;i++)ring(0,1.741,0,.197+.082*i,.011,golden,base,PI/2);
  beam(.03,1.754,.461,.019,2.493,.42,.111,golden);
  beam(.019,2.493,.42,0,2.7,.24,.126,golden);
  beam(0,2.7,.28,0,2.992,-.3,.134,golden,flat,12,.585);
  beam(0,2.992,-.306,0,2.995,-.32,.446,0x823f1e,flat,12);
  ring(0,2.99,-.303,.589,.041,lightGold,base,.465)
 },scene,false);
 post.position.set(-12.051,0,18.43);post.rotation.y=-.499;obstacle(-12.051,18.43,.632,3.61);
 api.action({x:-12.051,z:18.43,y:2.49,r:2.72,label:()=>game.joy()>.03?'冰星計時賽'+(game.record()?'　最佳 '+game.record().toFixed(2)+' 秒':''):'聽小熊的留言',run(){
  if(game.joy()>.03){game.repeat();return}
  api.say('「從冰面上的五顆星滑過去，再到冬青樹前點亮金星。如果想再玩一次，記得來找這臺留聲盒！」',6600)
 }})
}
registerZone({
 id:'frost',name:'霜星舞會',spawn:[0,16.11,0,-.089],paths:[[0,0,53.52,53.52,true]],
 viewpoints:{sleigh:[18.1,3.71,1.571,.06]},
 light:[0xc2d7ff,1.976,0x997ebc,0x9ec9ff,1.164],fog:[0x363c72,.0168],
 skating:(x,z)=>Math.hypot(x,z)<15.42,
 build(api){
  winterSky(api);mirrorRink(api);winterMarket(api);buildFrostTown(api);snowChoir(api);
  const game=frostSkating(api);penguinParade(api,game);winterFireworks(api,game);winterFlight(api)
 }
});

