'use strict';
(()=>{
const {sin,cos}=Math,sides=[-1,1];
const gold=0xffc766,cream=0xffecb1,mint=0x8bffdd,pearl=0xfffbee,ice=0xa6eaff;
const bark=0x493550,shadowWood=0x302742,oak=0x754559,cedar=0x9d665b;
const crowns=[0x164853,0x0d655d,0x266667,0x158271,0x2ca57b,0x459180];
const greens=[0x125054,0x1c7158,0x43885c,0x688d48,0x769f4c,0x70b265];
const field=[0xffc550,0xff8d93,0xe5a4ff,0xb9edf9,0xffffb4];
const glowGold=0xffad3e;
function disc(x,y,z,r,h,c,m=base,n=12){cyl(x,y,z,r,r,h,c,m,n)}
function spokes(n,fn){for(let i=0;i<n;i++)at(0,0,0,TAU*i/n,()=>fn(i))}
function star(x,y,z,r,c=cream){
 at(x,y,z,0,()=>face([[0,r],[-.12*r,.12*r],[-.61*r,0],[-.12*r,-.12*r],[0,-r],[.12*r,-.12*r],[.61*r,0],[.12*r,.12*r]],0,c,unlit))
}
// Parallel transport a changing elliptical cross-section down the branch.
// The same sweep is used for sinews, velvet, ears and slender candle flames.
function sweep(path,c,m=base,n=8,steps=0,axis=V(1,0,0),flute=0,adjustNormals){
 const line=new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.43);
 const count=steps||(path.length-1)*2,pts=line.getPoints(count);
 const uv=[],pos=[],tri=[];
 let lateral=axis.clone();
 for(let j=0;j<=count;j++){
  const t=j/count*(path.length-1),k=Math.min(path.length-2,Math.floor(t)),f=t-k;
  const a=path[k],d=path[k+1],w=a[3]+(d[3]-a[3])*f,h=(a[4]??a[3])*(1-f)+(d[4]??d[3])*f;
  const tangent=pts[Math.min(j+1,count)].clone().sub(pts[Math.max(0,j-1)]).normalize();
  if(Math.abs(lateral.dot(tangent))>.98)lateral=Math.abs(tangent.z)<.9?V(0,0,1):V(0,1,0);
  const normal=tangent.clone().cross(lateral).normalize();
  lateral=normal.clone().cross(tangent).normalize();
  for(let i=0;i<n;i++){
   const angle=i*TAU/n+flute*.5*sin(t*.97),ridge=i%2?1-flute:1;
   const p=pts[j].clone().addScaledVector(lateral,w*ridge*cos(angle)).addScaledVector(normal,h*ridge*sin(angle));
   pos.push(p.x,p.y,p.z);uv.push(i/n,j/count);
   if(j<count){
    const l=j*n+i,r=j*n+(i+1)%n;
    tri.push(l,r,l+n,l+n,r,r+n);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(tri);geo.computeVertexNormals();
 adjustNormals?.(geo.attributes);
 b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,m);geo.dispose()
}
// White hart, built in local space facing +Z. The shoulders stay planted while
// the head turns and dips on its own pivot, carrying all the branches of light.
function hart(){
 const stag=new T.Group(),pivot=new T.Group(),crown=new T.Group();
 scene.add(stag);stag.add(pivot);pivot.add(crown);
 const snow=mat({emissive:0x63644f}),antler=mat({emissive:0xa66426});
 const glove=0xc7edf2,hide=0xfff6df,hoof=0x382c4a;
 const flare=new T.MeshBasicMaterial({vertexColors:true,color:0xffd075,side:T.DoubleSide});
 // Blend the body, upper legs and neck into one continuous coat in the
 // resting pose. The neck keeps its own pivot when the hart bows.
 function coat(path,n=10,steps=0,origin=V()){
  sweep(path,hide,snow,n,steps,V(1,0,0),0,({position,normal})=>{
   const norm=V(),envelope=V();
   for(let k=0;k<position.count;k++){
    const x=position.getX(k)+origin.x,y=position.getY(k)+origin.y,z=position.getZ(k)+origin.z;
    const w=clamp((y-1.38)/.46,0,1)*clamp((3.3-y)/.47,0,1);
    envelope.set(x*1.77,(y-2.15)*1.06,(z-clamp(z,-1.07,.895))*1.55).normalize();
    norm.fromBufferAttribute(normal,k).lerp(envelope,w*.97).normalize();
    normal.setXYZ(k,norm.x,norm.y,norm.z)
   }
  })
 }
 batch('白鹿',()=>{
  coat([[0,2.17,-1.72,.01],[0,2.23,-1.55,.42,.48],[0,2.23,-1.15,.61,.68],[0,2.23,-.54,.55,.61],[0,2.17,.13,.62,.74],[0,2.12,.61,.69,.82],[0,2.15,1.12,.61,.79],[0,2.26,1.47,.37,.48],[0,2.42,1.62,.03]],22,30);
  sweep([[0,2.54,-1.41,.12],[0,2.39,-1.8,.181,.16],[0,2.13,-1.86,.154,.21],[0,1.85,-1.86,.005]],hide,snow);
  for(const s of sides){
   const x=s*.35,f=s>0?.27:-.21,h=s>0?-.19:.36;
   // Scapula, carpus, fetlock, cloven hoof.
   coat([[x,2.6,.85,.21],[x,2.12,1,.282,.385],[x,1.51,.9,.166,.249],[x,1.31,1,.125],[x,1.04,1+f*.48,.114,.141],[x,.56,1+f*.85,.084,.096],[x,.34,1+f,.106,.122],[x,.115,1.1+f,.068]]);
   coat([[x,2.57,-1.02,.18],[x,2.13,-1.1,.32,.52],[x,1.82,-1.03,.294,.423],[x,1.45,-.91,.18,.27],[x,1.13,-1.24+h*.55,.125,.188],[x,.94,-1.38+h*.66,.093,.147],[x,.41,-1.22+h,.079,.105],[x,.31,-1.21+h,.09,.123],[x,.1,-1.14+h,.077]]);
   for(const z of [1.1+f,-1.14+h]){
    for(const sign of sides)orb(x+.046*sign,.093,z+.046,.073,.103,.169,hoof,flat,1);
    shadow(x,.018,z+.06,.79,.89);
    shadow(x,.018,z+.06,.42,.55);
    disc(x,.191,z,.113,.054,gold,unlit,9);
   }
   for(let j=0;j<12;j++){
    const z=-1.42+.17*j,dx=.57+.028*sin(j*.82),y=2.32+.13*cos(j*.7);
    orb(dx*s,y,z,.041,.059,.048,gold,unlit);
   }
   for(let j=0;j<7;j++){
    const z=-1.15+.22*j;
    orb(s*(.55+.047*cos(j)),2.49+.12*sin(j*1.8),z,.055,.041,.051,glove,unlit);
   }
  }
 },stag,false);
 pivot.position.set(0,2.35,1);
 batch('白鹿鬃頸',()=>{
  coat([[0,-.23,-.16,.52,.69],[0,.12,.06,.55,.63],[0,.74,.37,.35,.47],[0,1.18,.51,.31,.37],[0,1.66,.64,.27,.34],[0,1.94,.7,.19]],20,24,pivot.position);
  for(let j=0;j<9;j++){
   const h=.41+j*.16,z=.31+j*.058;
   sweep([[0,h,z-.2,.13],[0,h-.13,z-.54,.14],[0,h-.38,z-.74,.01]],j%2?glove:hide,snow,6,5);
  }
  for(const h of [.5,.65])ring(0,h,.27,.5-(h-.5)*.48,.049,gold,unlit,PI/2+.39,0,0,24);
  ring(0,.28,.73,.171,.038,gold,unlit,0,0,0,18);
  orb(0,.28,.743,.128,.181,.108,mint,unlit);
  star(0,-.01,.74,.175);
 },pivot,false);
 crown.position.set(0,1.77,.65);
 const eyes=[],ears=[],lights=[],tassels=[];
 batch('霧鹿之冠',()=>{
  sweep([[0,.03,-.41,.006],[0,.055,-.19,.361,.38],[0,.027,.118,.39,.41],[0,-.098,.443,.292,.292],[0,-.276,.704,.209,.232],[0,-.34,.985,.188,.145],[0,-.34,1.045,.045]],hide,snow,20,22);
  orb(0,-.321,1.033,.151,.105,.104,hoof,base,1);
  sweep([[0,-.407,.49,.115],[0,-.498,.83,.167,.084],[0,-.47,1,.052]],glove,snow,9);
  for(const s of sides){
   // Tiered tines: broad, curled main beams and buds terminating in lights.
   const branch=path=>sweep(path.map(([x,y,z,r])=>[x*s,y,z,r]),gold,antler,9);
   branch([[.22,.25,-.06,.137],[.35,.61,-.16,.12],[.84,.94,-.31,.104],[1.68,1.19,-.62,.089],[2.14,1.63,-.72,.059],[2.42,2.22,-.79,.012]]);
   branch([[.38,.56,-.13,.092],[.54,.99,.25,.08],[.535,1.39,.53,.048],[.38,1.59,.66,.006]]);
   branch([[.96,1,-.36,.082],[1.17,1.42,-.46,.069],[1.02,1.97,-.53,.046],[1.28,2.54,-.59,.009]]);
   branch([[1.11,1.56,-.51,.058],[.85,1.84,-.62,.035],[.74,2.19,-.66,.005]]);
   branch([[1.36,1.11,-.49,.074],[1.75,1.67,-.31,.056],[1.65,2.28,-.23,.038],[1.86,2.62,-.08,.005]]);
   branch([[2.04,1.55,-.68,.058],[2.59,1.74,-.65,.029],[2.82,2.02,-.6,.004]]);
   for(const [x,y,z] of [[2.42,2.22,-.79],[1.28,2.54,-.59],[.38,1.59,.66],[1.86,2.62,-.08],[2.82,2.02,-.6]]){
    orb(x*s,y,z,.053,.081,.051,0xfff2b5,unlit);
    star(x*s,y,z+.027,.166,0xfffdce);
    lights.push([x*s,y,z])
   }
   for(const [x,y,z,h] of [[1.54,1.15,-.55,.61],[1.92,1.39,-.66,1.14],[2.22,1.71,-.66,.88]]){
    const tassel=batch('垂星',()=>{
     beam(0,0,0,0,-h,0,.009,gold,unlit,4);
     ring(0,-h,0,.065,.013,cream,unlit,0,0,0,12);
     orb(0,-h-.157,0,.061,.146,.061,0xffffff,flare)
    },crown,false);
    tassel.position.set(s*x,y,z);tassels.push(tassel)
   }
   for(let j=0;j<5;j++){
    const x=s*(.27+j*.032),y=.116-.056*j,z=.466-.065*j;
    orb(x,y,z,.026,.024,.025,gold,unlit)
   }
   beam(.28*s,.172,.413,.424*s,.163,.188,.021,0x5e394f,base,6,.009)
  }
  star(0,.159,.489,.183,0xffffff);
  orb(0,.373,.274,.071,.116,.063,gold,unlit)
 },crown,false);
 for(const s of sides){
  const eye=batch('林間之瞳',()=>{
   orb(0,0,0,.057,.092,.122,0x392338,base,1);
   orb(s*.044,0,.035,.025,.073,.064,0xb67228,unlit,1);
   orb(s*.055,.005,.036,.021,.071,.04,0x272039,unlit,1);
   orb(s*.068,.043,.042,.016,.021,.021,pearl,unlit)
  },crown,false);
  eye.position.set(.326*s,.036,.32);eye.rotation.y=-s*.48;eyes.push(eye);
  const ear=batch('耳尖',()=>{
   sweep([[0,0,0,.07],[s*.32,.097,-.16,.171,.123],[s*.63,.25,-.21,.154,.115],[s*.84,.36,-.28,.002]],hide,snow,9,9,V(0,1,0));
   sweep([[s*.11,.046,.015,.018],[s*.33,.11,-.052,.115,.038],[s*.64,.271,-.121,.073,.027],[s*.767,.353,-.221,.001]],0xfac484,snow,7,7,V(0,1,0))
  },crown,false);
  ear.position.set(s*.248,.193,-.15);ears.push(ear)
 }
 for(const [x,y,z] of lights){
  const lamp=glow(x,y,z,.92,0xffcf69,.66);crown.add(lamp)
 }
 stag.rotation.y=1.17;stag.position.set(-.95,0,-4.8);
 const eyeLine=new T.Euler(0,0,0,'YXZ'),orient=new T.Quaternion();
 let turn=-.97;
 function pose(t,p,feeding){
  const dx=p.x-.8,dz=p.z+4.29;
  const look=clamp(Math.atan2(dx,dz),-.46,1.34);
  const h=.5-.5*cos(TAU*clamp(feeding,0,1));
  pivot.rotation.x=.037*sin(t*1.67)+h*.93;
  turn+=(clamp(look-1.17,-1.08,.45)-turn)*.053;
  // Counter-rotate the tilted neck so paired antlers stay balanced.
  eyeLine.set(.02+.054*cos(t*.89)+.84*h,turn,-.053*sin(.67*t));
  crown.quaternion.copy(pivot.quaternion).invert().multiply(orient.setFromEuler(eyeLine));
  tassels.forEach((o,i)=>{
   o.quaternion.copy(orient).invert();
   o.rotateX(.048*sin(t*3+i)+.12*h*cos(8*t));o.rotateZ(.048*cos(t*2.8+i*.94))
  });
  ears.forEach((ear,i)=>ear.rotation.x=.047*sin(4*t+i)+.32*Math.pow(Math.max(0,sin(t*1.07+i*1.76)),24));
  for(const o of eyes)o.scale.y=.084+.916*Math.min(1,Math.abs((t+.86)%4.5-2.25)*8)
 }
 return {pose}
}


const pondRadius=(x,z)=>Math.hypot(x/9.7,(z+5)/7.32);
function groundAt(x,z){
 const d=pondRadius(x,z);
 const v=clamp(Math.min((d-.39)*10,(1-d)*10),0,1);
 return -.23*v*v*(3-2*v)
}
function land(api){
 // A shallow ring pool laps the central island, with both banks walkable.
 const floorPaint=paint(1536,1536,(ctx,w,h)=>{
  ctx.fillStyle='#204444';ctx.fillRect(0,0,w,h);
  ctx.translate(w*.5,h*.5);ctx.scale(w/62,h/62);
  function dab(x,z,r,c){
   const g=ctx.createRadialGradient(x,z,0,x,z,r);
   g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  for(let j=0;j<420;j++)dab(rand(-30,30),rand(-30,30),rand(1.2,5.28),pick(['#67965ab5','#4e7246ad','#273e61a9','#1b5942db']));
  for(let i=-20;i<=20;i++){
   dab(i,4+.8*sin(i*.43),3,'#b5926cad');
   dab(0,i,3,'#a08266ad');
   for(const s of sides)dab(s*14.7,i,2.65,'#987c63a4')
  }
  dab(-.41,-5,5,'#b5c55aef');
  for(let j=0;j<1350;j++)dab(rand(-30,30),rand(-30,30),rand(.23,1.13),pick(['#38645659','#8dcc833b','#f5ce8263','#281c403b']));
  for(let j=0;j<28700;j++){
   ctx.fillStyle=pick(['#0a414e4a','#77683863','#aed16b47','#1420374b']);
   ctx.fillRect(rand(-27,27),rand(-27,27),rand(.02,.121),rand(.02,.085))
  }
  // Shade under the old roots, with a light opening at the ford.
  for(const s of sides)for(const [x,z,d] of [[6,7,3.4],[8,9,5.8],[7,-10,5.9],[14,-12,6.4],[10,0,3.1],[5,-16,3.8]]){
   dab(s*x,z,d,'#132638ce')
  }
  dab(-.65,-4.53,1.84,'#352845c1')
 });
 const dirt=new T.PlaneGeometry(62,62,112,112);
 dirt.rotateX(-PI/2);
 const points=dirt.attributes.position;
 for(let j=0;j<points.count;j++)points.setY(j,groundAt(points.getX(j),points.getZ(j)));
 dirt.computeVertexNormals();
 const glade=new T.Mesh(dirt,new T.MeshLambertMaterial({map:floorPaint,emissive:0x091811}));
 glade.receiveShadow=true;scene.add(glade);
 const poolSurface=new T.Mesh(new T.PlaneGeometry(20,15),new T.ShaderMaterial({
  uniforms:{t:clockUniform},vertexShader:`
  varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:noiseGLSL+`
  varying vec3 p;uniform float t;
  void main(){
   vec2 v=p.xz+vec2(0.,5.);float d=length(v/vec2(9.7,7.32));
   float rip=noise(v*vec2(2.1,10.)+vec2(.0,t*.86))*.63+noise(v*vec2(3.4,17.)+vec2(.0,-t*1.23))*.37;
   float sw=noise(v*.79+t*.068);
   float rim=max(.0,1.-min(abs(d-.41),abs(d-.98))*8.);
   vec3 col=mix(vec3(.002,.033,.078),vec3(.004,.164,.199),sw);
   col+=vec3(.012,.055,.044)*sin(34.*d+2.5*t+3.*rip)*(.21+.79*rim);
   col+=vec3(.045,.372,.256)*(rim*rim+.17)*sw;
   col+=vec3(.12,.31,.27)*pow(rip,5.)*1.82;
   float path=exp(-abs(v.x+1.22*(sw-.5)+.46*(rip-.5))*.82);
   col+=vec3(.86,.49,.124)*path*(.064+1.71*pow(rip,4.));
   col+=vec3(.4,.819,.73)*smoothstep(.834,.925,rip);
   gl_FragColor=vec4(max(vec3(0.),col),1.);
   #include <colorspace_fragment>
  }`
 }));
 poolSurface.rotation.x=-PI/2;poolSurface.position.set(0,-.068,-5);scene.add(poolSurface);
 for(let i=0;i<7;i++){
  const phase=i*2.43;
  const fish=batch('燈鯉',()=>{
   orb(0,0,0,.121,.124,.37,i%2?0xffb238:0x8efdf1,unlit,1);
   orb(0,.081,.073,.092,.065,.153,pearl,unlit);
   for(const s of sides)at(.072*s,0,-.31,0,()=>orb(0,0,0,.072,.054,.144,cream,unlit,0,-.6*s))
  },scene,false);
  api.tick(t=>{
   const a=phase+t*.16;
   fish.position.set((6.41+.85*cos(t*.73+phase))*sin(a),-.16+.038*sin(t*3+phase),-5+5.11*cos(a));
   fish.rotation.y=PI/2+a+.167*cos(t*6+phase)
  })
 }
}
function lily(x,z,r,c,lit){
 at(x,-.055,z,rand(0,PI),()=>{
  disc(0,0,0,.53,.039,0x548b66,flat,10);
  orb(.31,.041,-.25,.26,.042,.32,0x397357,flat,1);
  spokes(7,()=>{
   at(0,.16,.16,0,()=>orb(0,0,0,.102,.078,.252,c,lit?unlit:flat),1,-.42);
   at(.026,.22,.091,0,()=>orb(0,0,0,.066,.079,.21,pearl,lit?unlit:flat),1,-.89)
  });
  orb(0,.295,0,.081,.137,.081,gold,unlit);
  if(lit)glow(0,.23,0,2.67,c,.71)
 },r)
}
function grove(){
 const leaf=cached('deerleaf',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.82,.42,.33,0,.32,.61,.82,.42,.33,0,1,.91],3));
  g.setIndex([0,1,2,0,2,3,2,1,4,2,4,3]);g.computeVertexNormals();return g
 });
 function sprig(x,y,z,s,c,n){
  for(let j=0;j<n;j++){
   const h=s*rand(.54,1.16);
   b.emit(leaf,matrix(x,y,z,h*.34,h,h,rand(-.39,.27),j*TAU/n+rand(-.11,.23),0),c,dark)
  }
 }
 batch('苔岸與水花',()=>{
  for(let j=0;j<123;j++){
   const a=j/123*TAU,d=rand(1,1.094);
   const x=9.7*sin(a)*d,z=7.32*cos(a)*d-5;
   if(Math.abs(x)<1.86)continue;
   const r=rand(.29,.86);
   orb(x,.02,z,r,r*.48,r,pick([0x394e5a,0x485054,0x56735f]),flat,0,rand(0,6));
   sprig(x,.08,z,r,pick(greens),6)
  }
  for(let j=0;j<41;j++){
   const a=j/41*TAU,d=rand(.51,.87);
   lily(9.7*sin(a)*d,7.32*cos(a)*d-5,rand(.38,1.09),pick(field),j%4===0)
  }
  for(let j=0;j<1310;j++){
   const x=rand(-23,23),z=rand(-22,22);
   if((Math.abs(x)<2.1||Math.abs(z-4)<1.8||Math.abs(Math.abs(x)-14.7)<1.9)||pondRadius(x,z)<1)continue;
   const h=rand(.126,.64);
   const c=pick(greens);sprig(x,0,z,h,c,9);
   if(j%4===0){
    const color=pick(field);
    for(let i=0;i<4;i++){
     const u=x+rand(-.32,.32),v=z+rand(-.3,.3),t=h*rand(1.02,1.56);
     beam(u,0,v,u,t,v,.013,c,base,4);
     orb(u,t,v,.081,.093,.081,color,i%3?flat:unlit)
    }
   }
  }
  for(let i=0;i<530;i++){
   const x=rand(-21,21),z=rand(-21,20);
   if(pondRadius(x,z)<1)continue;
   b.emit(leaf,matrix(x,.008,z,.061,.026,.22,0,rand(0,6),0),pick([0x686a32,0x839346,0x747350,0xbf7a3c]),dark)
  }
 },scene,false)
}
function canopy(x,y,z,r,far){
 const a=rand(-.5,.5);
 orb(x,y,z,r,r*.53,r*.85,pick(crowns.slice(0,3)),flat,far?0:1,a);
 if(far)return;
 for(let j=0;j<17;j++){
  const phase=TAU*j/17,l=rand(.52,1.01)*r,h=rand(.22,.49)*r;
  const v=y+rand(-.16,.21)*r,col=pick(crowns);
  if(j%4!==2)orb(x+l*sin(phase),v,z+l*cos(phase),h*1.084,h*.86,h*.99,col,flat,0,phase)
 }
}
function tree(x,z,s,yaw,ancient=false){
 const thickness=ancient?1.58:1.08;
 obstacle(x,z,thickness*s*1.02,12*s);
 at(x,0,z,yaw,()=>{
  shadow(0,0,0,7.36);
  for(let j=0;j<8;j++){
   const a=j*TAU/8,d=rand(2.3,4.98),u=sin(a),v=cos(a),r=rand(.32,.71);
   sweep([[u*.36,1.33,v*.36,r],[u*1.4,.68,v*1.4,r*.69],[u*d*.62,.14,v*d*.62,r*.43],[u*d,-.065,v*d,.043]],j%2?bark:shadowWood,flat,7,6);
   orb(u*1.91,.27,v*1.91,.81,.36,.86,pick(greens),flat)
  }
  const trunk=[[0,-.34,0,1.79],[.03,1.05,0,1.21],[-.19,2.9,.15,.97],[.21,5.48,.06,.88],[1.65,7.14,.23,.77],[3.48,8.21,.38,.54],[6.1,8.98,.78,.31],[8.13,10.25,.7,.038]];
  const profile=trunk.map(([a,h,d,r])=>[a,h,d,r*thickness]);
  sweep(profile,bark,flat,16,21,V(0,0,1),.14);
  if(ancient)for(let j=0;j<13;j++){
   const a=j*TAU/13;
   sweep(profile.map(([u,h,d,r],i)=>[u+.91*r*sin(a+i*.29),h,d+.91*r*cos(a+i*.29),r*.104]),j%3===1?oak:shadowWood,flat,6,17)
  }
  for(let j=0;j<6;j++){
   const a=j*TAU/6+.9,dx=sin(a),dz=cos(a),l=rand(3.41,6.08),h=rand(9.2,12.43);
   const path=[[.15,5.41,0,.64],[dx*2.11,7.2,dz*1.98,.46],[dx*l*.73,h-.71,dz*l*.79,.28],[dx*l,h,dz*l,.07]];
   sweep(path,j%3?bark:shadowWood,flat,7,7);
   sweep([path[2], [dx*l*.83,h+.49,dz*l*.63,.144],[dx*l*.67,h+.92,dz*l*.69,.016]],oak,flat,4,3);
   canopy(dx*l,h,dz*l,rand(1.8,3.48),false)
  }
  canopy(7.3,10.51,.78,2.71,false);
  for(let j=0;j<(ancient?22:6);j++){
   const u=rand(2.2,7.8),v=rand(-.47,1.21),h=7.27+.36*u,l=rand(1.48,3.95);
   sweep([[u,h,v,.049],[u-.23,h-.65*l,v+.2,.033],[u+.09,h-l,v+.11,.012]],0x225647,base,4,5);
   for(let k=0;k<7;k++){
    const a=k/7,d=u-.18*sin(a*PI)+.09*(k%2===0?1:-1);
    orb(d,h-a*l,v+.17,.078,.147,.099,pick(greens),flat)
   }
  }
 },s)
}
function woods(){
 batch('千年樹拱',()=>{
  tree(-7.63,-9.43,1.21,-.13,true);tree(8.76,-11.31,1.28,PI-.15,true);
  tree(-8.23,8.31,.97,-.2,true);tree(8.41,9.24,1.08,PI,true);
  for(const s of sides){
   for(const [x,z] of [[5.43,17.67],[16.13,12.8],[20,-1.61],[15.41,-12.59],[8.74,-18.8],[19.33,17.42]]){
    tree(s*x,z,rand(.69,1.04),rand(0,6))
   }
  }
 },scene,false);
 batch('翡翠樹海',()=>{
  for(let j=0;j<125;j++){
   const a=j/125*TAU,r=rand(26,46),x=r*sin(a),z=r*cos(a),h=rand(13,37);
   beam(x,-5,z,x+rand(-4,4),h,z+rand(-4,4),rand(1.1,2.6),j%3?shadowWood:bark,flat,7,.46);
   canopy(x,h,z,rand(5,9),true);
   canopy(x,h*.61,z,rand(3,6),true);
   orb(x,-.5,z,rand(3,6),rand(1.4,4.2),rand(3,6),pick(greens),flat)
  }
  for(let j=0;j<92;j++){
   const a=TAU*j/92,x=Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.52)*24.2,z=Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.52)*23.4;
   orb(x,-1.81,z,rand(1.53,4.2),rand(2.6,4.68),rand(1.71,4.6),pick([0x30465b,0x294657,0x355765]),flat,1,a);
   orb(x,1.19,z,rand(1.7,3.24),rand(.61,1.91),rand(1.41,2.8),pick(greens),flat,0,a)
  }
 },scene,false)
}


function wisps(api){
 // Soft bands of sunlight dusted with pollen break through the high canopy.
 const motes=[],tints=[],phases=[];
 for(let j=0;j<1740;j++){
  const angle=rand(0,TAU),r=j<680?rand(1,11):rand(10,27),y=j<680?rand(.13,9.2):rand(0,11.7);
  motes.push(r*sin(angle),y,r*cos(angle)-3);
  const c=new T.Color(pick([0xffbd38,0xf8be52,0xffecb3,0x9fffac,0x72e9cd]));
  tints.push(c.r,c.g,c.b);phases.push(rand(0,TAU))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(motes,3));
 g.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 const sparks=new T.Points(g,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:true,
  uniforms:{t:clockUniform},vertexShader:`
   uniform float t;attribute float phase;varying vec3 m;varying float f;
   void main(){
    float k=phase,v=t*(.54+.25*sin(k*3.))+k;
    vec3 p=position+.39*vec3(sin(v*1.1+position.z),cos(v*1.5)+.5*sin(v),sin(v*.7));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    f=.055+.68*pow(.5+.5*sin(v*2.47+position.x),3.);
    f*=smoothstep(.8,3.,-mv.z)*(1.-smoothstep(12.,29.,-mv.z));
    gl_Position=projectionMatrix*mv;gl_PointSize=clamp((96.+94.*f)/max(.35,-mv.z),1.,37.);
    m=color;
   }`,
  fragmentShader:`
   varying vec3 m;varying float f;
   void main(){
    float d=length(gl_PointCoord-.5)*2.;
    float core=1.-smoothstep(.04,.18,d);
    gl_FragColor=vec4(m+vec3(.36)*core,f*(core+.66*pow(max(0.,1.-d),4.)));
    #include <colorspace_fragment>
   }`
 }));
 scene.add(sparks);
 const shaft=new T.MeshBasicMaterial({
  vertexColors:true,side:T.DoubleSide,map:paint(128,256,(ctx,w,h)=>{
   for(let x=0;x<w;x++){
    const a=sin(PI*x/w)**2*(.85+.15*cos(x*.14));
    const g=ctx.createLinearGradient(0,0,0,h);
    for(const [p,o] of [[0,0],[.26,.18],[.87,.1],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a*o+')');
    ctx.fillStyle=g;ctx.fillRect(x,0,1,h)
   }
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending
 });
 const glints=batch('鹿徑晨曦',()=>{
  for(const [x,z,w,c] of [[2,-6,2.43,cream],[3.94,-7,1.13,cream],[6.3,-8,.48,gold],[-.15,-6.5,.45,cream],[-1,-8,.88,mint],[-8,5.1,3.1,mint],[18,4,3,gold],[-14,4,.91,gold],[5,-15,3.7,mint],[18,-8,3,mint]]){
   plane(x,8.43,z,w,22,c,shaft,0,-.07,-.43)
  }
  for(const [x,z,s,c] of [[0,-5,9,0xffc530],[-2,-5,6,0xe89c3e],[-5,6,8,0xffcd63],[3,4,8,0x9bf7cf],[4,11,7,0xa4ff9a],[-11,2,6,0xa6ffce],[9,-16,7,0xffdb83]]){
   pool(x,0,z,s,c)
  }
 },scene,false);
 batch('林蔭',()=>shadow(-.98,.013,-4.8,5.28,2.73),scene,false);
 api.tick(t=>glints.position.x=.089*sin(t*.42));
 const daylight=new T.PointLight(0xffe6a3,18,12);daylight.position.set(.6,5.4,-3.9);scene.add(daylight);
 const top=glow(.1,6.3,-10,21,0xffdf90,.42);
 glow(-4.2,2.22,-10.82,13,0x8cf6c7,.54);glow(4.7,3.2,-10.7,13,0x8cf6c7,.38);
 api.tick(t=>top.material.opacity=.36+.082*sin(t*.73))
}
function candle(x,y,z,s,c=cream){
 at(x,y,z,0,()=>{
  for(const v of [-1,1]){
   disc(0,.33*v,0,.27,.085,cedar);
   disc(0,.29*v,0,.31,.037,gold);
   cyl(0,.43*v,0,v>0?.06:.31,v>0?.31:.06,.15,oak,base,8)
  }
  orb(0,0,0,.28,.42,.28,c,unlit,1);
  spokes(6,()=>beam(0,.33,.26,0,-.33,.26,.018,cedar,base,5));
  beam(0,-.5,0,0,-.8,0,.018,gold,unlit);
  orb(0,-.81,0,.068,.149,.068,c,unlit);
  glow(0,0,.26,3.89,glowGold,.72)
 },s)
}
function lampPost(x,z,h=2.96){
 at(x,0,z,0,()=>{
  shadow(0,.01,0,1.67);
  cyl(0,h*.5,0,.086,.168,h,oak,base,8);
  for(const y of [.27,.37,h-.26,h])disc(0,y,0,.181,.081,gold);
  beam(.067,h,.052,-.06,h,.88,.096,cedar);
  beam(0,h-.5,0,0,h,.51,.047,cedar);
  candle(0,h-.55,.71,.87);
  pool(0,.011,0,4.68,0xdd803a)
 });
 obstacle(x,z,.22,h)
}
function mushroom(x,z,s,color){
 at(x,0,z,rand(0,TAU),()=>{
  for(let j=0;j<6;j++){
   const a=TAU*j/6,d=j===0?0:rand(.31,.91),r=j===0?.5:rand(.16,.26),h=2.44*r;
   at(d*sin(a),0,d*cos(a),a,()=>{
    sweep([[0,0,0,r*.32],[0,h*.65,.042,r*.22],[0,h,.114,r*.19]],0xb2d4bf,flat,6,5);
    orb(0,h,.114,r,r*.44,r,color,flat,1);
    orb(0,h-.11*r,.114,r*.92,r*.25,r*.92,0xffe9a3,unlit);
    for(let k=0;k<(j?3:7);k++)orb(r*.57*cos(k*2.45),h+r*.33,.114+r*.57*sin(k*2.45),r*.124,r*.081,r*.124,cream,unlit)
   });
  }
  glow(0,1.31,.32,2.76,color,.38);pool(0,0,0,3.61,color)
 },s)
}
function faerieGrove(){
 batch('樹梢燈市',()=>{
  for(const s of sides){
   for(const [x,z] of [[5.96,8.5],[8.71,6.49],[9.74,-8.26],[16,11.21],[20,7.46],[17,-8.3],[6.08,15.62],[4.94,-15.15],[3.91,2.71]]){
    mushroom(s*x,z,rand(.51,1.06),pick([0xff954d,0xd97990,0x57fff4]))
   }
   for(const [x,z] of [[3.51,12.67],[3.59,6.09],[10.9,4.86],[14.7,-10.4],[3.26,-14.76]]){
    lampPost(s*x,z)
   }
   for(let j=0;j<5;j++){
    const x=s*(3.72+j*.51),z=-8.82+rand(-.64,.82),y=rand(3.13,6.91);
    beam(x,y,z,x,10.8,z,.029,oak);
    if(j%2===0)candle(x,y,z,.7);
    else star(x,y,z,.31)
   }
   for(let j=0;j<14;j++){
    const a=-.1+PI*j/14;
    canopy(s*(7.11+2.64*sin(a)),8.67+rand(-.62,.67),-9.4+6.11*cos(a),rand(1.2,2.4),false)
   }
  }
  for(const z of [-10.51,9.3]){
   const rise=z>0?6.9:8.1;
   for(let j=0;j<22;j++){
    const a=j/22,d=(j+1)/22;
    const x=-8+16*a,y=rise+2.74*(1-sin(PI*a));
    beam(x,y,z,-8+16*d,rise+2.74*(1-sin(PI*d)),z,.027,cedar,base,5);
    orb(x,y-.12,z,.069,.078,.069,cream,unlit);
    if(j%4===0){
     beam(x,y,z,x,y-.43,z,.02,gold);
     star(x,y-.46,z,.24)
    }
   }
  }
  for(const s of sides){
   for(let j=0;j<6;j++){
    const x=s*(3.31+j*.88),z=9.34,y=5.77+rand(-1.97,.89);
    beam(x,y,z,x,8.52,z,.024,cedar,base,5);
    if(j%2===0)candle(x,y,z,.65);
    else star(x,y,z,.36)
   }
  }
 },scene,false)
}
function portal(api,x,z,id,c){
 batch('鏡門',()=>at(x,0,z,0,()=>{
  for(const s of sides){
   disc(1.74*s,.23,0,.5,.46,shadowWood,flat,7);
   sweep([[s*1.74,0,0,.25],[s*1.86,1.5,0,.17],[s*1.56,2.84,0,.131],[s*.79,3.49,0,.084],[0,3.7,0,.036]],oak,flat);
   orb(1.71*s,.46,0,.71,.39,.57,pick(greens),flat)
  }
  ring(0,1.77,0,1.68,.06,gold,base);
  ring(0,1.77,0,1.51,.034,c,unlit);
  star(0,1.77,0,.63);
  for(const s of sides)star(.41*s,1.91+.09*s,0,.19,c);
  glow(0,1.77,0,5.24,c,.77);pool(0,0,0,4.78,c)
 }));
 wall(x,z,3.6,.63,3.7);api.portal(x,z,id,2.89)
}
function shrine(x,z,side,c){
 const a=-side*PI/2;
 batch('鹿角蕨神龕',()=>at(x,0,z,a,()=>{
  shadow(0,.012,0,5.3,5.06);
  for(let i=0;i<3;i++)box(0,.102+i*.18,0,4.1-.42*i,.2,3.46-.44*i,i===1?0x684258:0x4c515a,stone);
  for(const s of sides)for(const d of sides){
   const u=s*1.35,v=d*.98;
   disc(u,2.11,v,.122,3.4,oak);
   for(const h of [.59,.84,3.38,3.7])disc(u,h,v,.169,.114,gold,base,8);
  }
  box(0,1.02,0,2.7,.89,1.86,0x763e3c);
  box(0,1.47,0,3.02,.13,2.046,cedar);
  box(0,1.18,1,.57,.57,.12,0xa26031,base,0,0,PI/4);
  star(0,1.17,1.08,.23);
  for(const s of sides){
   beam(1.34*s,2.82,1,.65*s,3.51,1,.068,gold);
   candle(1.65*s,2.76,1.34,.79);
   beam(1.65*s,3.12,1.34,1.65*s,3.8,1.34,.033,cedar);
   for(let j=0;j<4;j++)orb(s*rand(.38,1.09),1.69,rand(-.38,.54),.19,.2,.19,pick([0xf77a34,0xef9753,0xeabf6a]),flat,1);
  }
  box(0,3.68,0,3.84,.25,2.72,cedar);
  cyl(0,4.21,0,.86,2.99,1.16,side<0?0x356272:0x9d4d48,slate,4,0,PI/4);
  cyl(0,3.59,0,2.94,3.02,.087,gold,base,4,0,PI/4);
  cyl(0,4.91,0,.049,1.01,.79,shadowWood,base,4,0,PI/4);
  orb(0,5.43,0,.19,.31,.19,gold,unlit);
  ring(0,2.53,-.25,.87,.036,gold,unlit);
  ring(0,2.53,-.25,.74,.029,cream,unlit);
  glow(0,2.53,0,4.92,c,.6);pool(0,0,1.73,5.9,c)
 }));
 wall(x,z,3.38,4.12,4.93);
 const blessing=batch('日月之禮',()=>{
  if(side<0){
   orb(0,-.11,0,.24,.31,.24,mint,unlit,1);
   cyl(0,.27,0,.012,.217,.53,ice,unlit,9);
  }else{
   orb(0,0,0,.29,.31,.29,gold,unlit,1);
   for(let i=0;i<8;i++)orb(.43*cos(i*PI/4),.43*sin(i*PI/4),0,.068,.077,.069,cream,unlit)
  }
 },scene,false);
 blessing.position.set(x,2.51,z);
 return blessing
}
function fern(){
 return batch('鹿角蕨',()=>{
  disc(0,.19,0,.31,.31,0x563552,base,8);
  disc(0,.36,0,.36,.061,gold,base,8);
  for(let j=0;j<9;j++)at(0,0,0,TAU*j/9,()=>{
   const h=.79+.18*cos(j*2.31);
   sweep([[0,.37,0,.041],[0,h,.31,.079],[0,h+.21,.51,.08],[0,h+.52,.47,.018]],mint,unlit,5,6);
   for(const s of sides)sweep([[0,h,.31,.061],[.137*s,h+.21,.386,.04],[.167*s,h+.37,.48,.008]],0xc3ff99,unlit,5,6)
  })
 },scene,false)
}
function wishGrove(api){
 let flights=0;
 batch('遺願樹洞',()=>{
  for(const s of sides){
   const x=3.33*s,z=-17.31;
   disc(x,1.51,z,.39,3,cedar,flat,8);
   orb(x,3.77,z,2.46,1.14,2.42,0x913557,flat,1);
   orb(x,3.61,z,2.21,.84,2.34,0xf9dab0,flat,1);
   cyl(x,1.33,z,1.07,1.4,2.63,0xe4b980,flat,12);
   for(let j=0;j<16;j++){
    const a=j*TAU/16;
    orb(x+1.47*cos(a),4.51,z+1.46*sin(a),.21,.12,.19,cream,unlit)
   }
   at(x,0,z,0,()=>spokes(8,k=>{
    if(!k)return;
    box(0,1.35,1.27,.51,.72,.21,oak);
    box(0,1.38,1.4,.37,.55,.11,0xffc278,unlit);
    box(0,1.38,1.47,.046,.621,.036,cedar);
    box(0,1.38,1.47,.443,.044,.036,cedar)
   }));
   at(x,0,z,0,()=>{
    disc(0,.23,0,1.43,.42,oak,base,12);
    disc(0,2.5,0,1.3,.19,cedar,base,12);
    box(0,.58,1.37,.93,1.19,.21,oak);
    cyl(0,1.16,1.37,.47,.47,.21,oak,base,16,PI/2);
    box(0,.56,1.43,.78,1.15,.17,cedar);
    cyl(0,1.12,1.43,.39,.39,.17,cedar,base,16,PI/2);
    ring(0,1.12,1.54,.17,.03,gold,base,0,0,0,12);
    star(0,1.12,1.551,.17);
    orb(.27,.54,1.56,.062,.068,.062,gold,unlit);
    for(const u of [-.16,.16])box(u,.46,1.521,.019,.88,.021,oak);
    box(.97,4.75,-.08,.58,1.62,.55,oak,stone);
    box(.97,5.59,-.08,.72,.17,.66,cedar);
    ring(0,3.37,0,2.34,.054,gold,base,PI/2,0,0,24)
   });
   glow(x,1.32,z+1.36,5.73,glowGold,.74);
   pool(x,0,z,6.46,0xffbb47);obstacle(x,z,1.44,4.9)
  }
  for(let j=0;j<5;j++)disc(0,.11+j*.23,-16.81,j%2?1.39:1.45,.226,j%2?0x635066:0xa0918d,stone,12);
  disc(0,1.134,-16.81,1.31,.047,0x68fcfe,unlit,24);
  ring(0,1.13,-16.81,1.4,.087,gold,base,PI/2);
  star(0,1.69,-16.81,.46);
  glow(0,1.65,-16.81,3.69,cream,.59)
 });
 obstacle(0,-16.81,1.48,1.18);
 const wishes=[];
 for(let j=0;j<14;j++){
  const lantern=batch('願燈',()=>{
   cyl(0,0,0,.262,.181,.49,0xffc75f,unlit,8);
   for(const h of [-.25,.25])disc(0,h,0,h>0?.276:.191,.033,0xff9272,unlit,8)
  },scene,false);
  wishes.push(lantern)
 }
 api.action({x:0,z:-16.81,r:3.73,y:2.61,label:'向菇屋的許願井許願',run(){
  flights=.001;api.burst(0,1.34,-16.81,cream);api.say('井水裡漾起了燈影。你的心願乘著一盞燈，飄向枝葉深處。')
 }});
 api.tick((t,dt)=>{
  if(flights>0)flights+=dt;
  for(const [i,o] of wishes.entries()){
   const u=clamp((flights-i*.29)/8,0,1),a=i*2.39+2*u;
   o.visible=u>0&&u<1;
   o.position.set((.73+u*4)*sin(a),1.21+11.38*u,-16.81+(.64+u*3)*cos(a));
   o.scale.setScalar(Math.min(1,u*10,(1-u)*7));o.rotation.z=.14*cos(t+i)
  }
 })
}
// A raceme of bluebells tapers towards its tip. The same flared
// petals appear in miniature on the wildflowers by the water.
function bellwood(){
 const bell=cached('forestBell',()=>{
  const g=new T.BufferGeometry(),points=[],idx=[];
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const a=TAU*i/8,r=j===0?.14:j===1?.93:i%2?.93:1.21;
   points.push(sin(a)*r,j===0?0:j===1?-1.24:i%2?-1.63:-2.08,cos(a)*r);
   if(j>0){
    const l=j*8+i,k=j*8+(i+1)%8;
    idx.push(l-8,k-8,l,k-8,k,l)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(idx);g.computeVertexNormals();return g
 });
 const leaf=cached('willowLeaf',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.24,.19,.54,0,.29,.55,.24,.19,.54,0,-.09,1],3));
  g.setIndex([0,1,2,0,2,3,2,1,4,2,4,3]);g.computeVertexNormals();return g
 });
 const floret=(x,y,z,r,col,a)=>{
  b.emit(bell,matrix(x,y,z,r,r,r,-.33,a,.09),col,dark);
  if(r>.077)beam(x+.37*r*sin(a),y-1.4*r,z+.37*r*cos(a),x+.59*r*sin(a),y-1.98*r,z+.59*r*cos(a),.51*r,0xffebaa,unlit,4,.07*r,true)
 };
 batch('溪邊的風鈴草',()=>{
  for(const s of sides){
   // Existing hanging vines guide the cascades round the deer, leaving
   // the gap between the antlers clear for the moon after the offering.
   for(const [x,y,z,n] of [[5.56,8.95,-8.67,6],[10.17,7.92,-4.54,7],[8.17,7.37,2.22,6],[5.34,7.35,8.89,6],[12.36,7.12,10.42,4],[14.4,8.3,-8.11,5],[7.92,7.62,-17,5]]){
    const col=s===1?0x9682ca:0x6e76c3;
    // An actual broken branch carries the hanging stems.
    const h0=y+1.29;
    const rootX=x>11?15.3:8.2;
    const rootZ=z< -6?-9.59:z>4?8.8:z;
    const u0=s*(x-1.46),u1=s*(x+1.46);
    beam(s*rootX,h0+1.43,rootZ,s*x,h0,z,.236,bark,flat,6,.106);
    beam(u0,h0,z,u1,h0,z,.094,bark,flat,6,.111);
    for(let i=-3;i<=3;i++){
     orb(s*(x+.35*i),h0+.134*sin(i*4),z+.19*cos(i),.68,.46,.75,crowns[(i+7)%5],flat,0,i)
    }
    for(let j=0;j<n;j++){
     const u=s*(x+(j-n*.5)*.31),d=z+.156*cos(j*2),h=y+.45*sin(j*1.45);
     const len=(1.27+1.74*(.5+.5*cos(j*1.81+s)))*(.75+.22*j/n);
     const start=h-len;
     beam(u,h0,d,u+.22,start,d,.023,0x287061,base,4,.012,true);
     for(let k=0;k<8;k++){
      const a=k*2.39+j*.91,v=.75-.038*k;
      b.emit(leaf,matrix(u+.12*k/8,h-.14*k,d,v,v,v,.25,a,0),k%2?0x2b7a68:0x529764,dark)
     }
     const m=Math.ceil(2.42*len);
     for(let k=0;k<m;k++){
      const a=k*2.39+.72*j,f=k/m,r=.138*(1-.53*f),p=u+.14+.08*f+.81*r*sin(a);
      floret(p,start+(1-f)*.65*len,d+.87*r*cos(a),r,f>.62?0xdbcaf0:f>.31?0xab90e5:col,a)
     }
    }
   }
   for(const [x,z] of [[2.53,6.93],[4.42,5.94],[5.77,8.41],[3.5,1.62],[6.28,.69],[7.37,-2.03],[4.13,-13.04],[11,6],[12.63,1.01],[16.63,2.34],[18.25,5.67]]){
    for(let j=0;j<4;j++){
     const u=s*(x+.71*cos(j*2.39)),v=z+.53*sin(j*2.39),h=.981+.28*cos(j*1.94+v);
     beam(u,0,v,u+.12,h,v,.016,0x348c73,base,4,.011,true);
     for(let k=0;k<4;k++){
      const l=.64-.052*k;
      b.emit(leaf,matrix(u,.014,v,l,l,l,-.56+k*.1,k*1.77+j,0),k%2?0x3a926c:0x7ab381,dark);
      floret(u+.12+.054*cos(k*2.3),h-.117*k,v+.06*sin(k*2.3),.072+.014*k,j%2?0xa490ea:0xeab5db,k*2.3)
     }
    }
   }
  }
 },scene,false)
}
function forestMist(){
 // Layered light at the edge of the clearing. Keep the near banks dark.
 const mist=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,
  vertexColors:true,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.265});
 mist.forceSinglePass=true;
 batch('拂曉林靄',()=>{
  for(let i=0;i<17;i++){
   const a=i*TAU/17;
   plane(27.2*sin(a),5.86+3*sin(i*2.37),27.2*cos(a),21.5,21+6*cos(i*2),i%3===1?0x61dcc8:0x489db3,mist,a);
   plane(24.1*sin(a),2.04+.73*sin(i*2.37),24.1*cos(a),30,4.77,0x4ba7bc,mist,a)
  }
  plane(1,9,-18,24,22,0xd88257,mist);
  plane(3.4,10,-16,14,16,0xf8ce81,mist);
  for(const s of sides)plane(9*s,2.83,-13,18,7,0x4ba98c,mist)
 },scene,false)
}
function forest(api){
 land(api);grove();woods();wisps(api);faerieGrove();
 const deer=hart(),offering=fern(),shrines=[];
 let herbs=api.get('herbs',0),fed=api.get('fed',false),dipped=1,blessing=fed?1:0;
 portal(api,0,19.14,'campus',cream);
 portal(api,-16.98,-6.17,'village',mint);
 for(const s of sides){
  const x=14.89*s,z=3.6,c=s<0?mint:gold,bit=s<0?1:2;
  const orb=shrine(x,z,s,c);
  const name=s<0?'月露':'日光孢子';
  shrines.push({orb,bit});
  api.action({x,z,y:4.4,r:4.43,done:()=>!!(herbs&bit),label:()=>herbs&bit?name+'已收集 · 查看祝福':'收集'+name,run(){
   herbs|=bit;api.set('herbs',herbs);api.burst(x,2.5,z,c);
   if(herbs===3)api.say('月露潤濕孢子，鹿角蕨長出新葉。到淺水池中央找白鹿吧。');
   else api.say('收到了'+name+'。'+(s<0?'去池東的紅色神龕尋找日光孢子。':'去池西的藍色神龕採集月露。'))
  }})
 }
 obstacle(-1.41,-5,1.26,3.22);obstacle(.26,-4.31,1.03,4.2);
 api.action({x:.87,z:-3.77,y:5.32,r:4.1,done:()=>fed,label:()=>herbs===3?(fed?'輕撫守護白鹿':'獻上鹿角蕨'):'靠近白鹿，聽聽樹葉的低語',run(){
  if(herbs!==3){
   api.say(herbs===0?'白鹿輕輕抖動耳尖。到池畔東、西兩座神龕，為牠培育一株鹿角蕨。':herbs===1?'白鹿望向東方，還缺紅色神龕的日光孢子。':'白鹿望向西方，還缺藍色神龕的月露。');
   return
  }
  dipped=0;api.burst(1.19,3.41,-3.37,gold);
  if(!fed){
   fed=true;api.set('fed',true);api.stamp('森鹿之印');
   api.say('白鹿低下頭，叼走一片新葉。牠的角尖托起了一輪金色的月亮。')
  }else api.say('白鹿認得你。牠輕輕低下頭，讓你摸了摸眉心的星星。')
 }});
 wishGrove(api);bellwood();forestMist();
 const lunar=batch('鹿角之月',()=>{
  for(const r of [1.22,1.33])ring(0,0,0,r,.028,cream,unlit);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   star(1.58*sin(a),1.58*cos(a),0,i%3?.116:.26)
  }
  const pts=[];
  for(let i=0;i<=28;i++){const a=PI*(.3+1.4*i/28);pts.push([cos(a),sin(a)])}
  for(let i=0;i<=24;i++){const a=PI*(-.33-1.34*i/24);pts.push([.346+.841*cos(a),.84*sin(a)])}
  face(pts,0,gold,unlit);star(.29,0,.08,.38)
 },scene,false);
 const haze=glow(.71,7.38,-6.48,5,glowGold,.4);
 api.tick((t,dt,p)=>{
  dipped=Math.min(1,dipped+dt/3.58);
  blessing+=((fed?1:0)-blessing)*(1-Math.exp(-dt*1.6));
  deer.pose(t,p,dipped);
  lunar.visible=blessing>.01;lunar.position.set(.71,7.4+.16*sin(t*1.3),-6.48);
  lunar.rotation.z=.16*sin(t*.66);lunar.scale.setScalar(.77*blessing);
  haze.material.opacity=.54*blessing;
  for(const {orb,bit} of shrines){
   orb.position.y=2.52+.128*cos(t*1.3+bit);orb.rotation.y=t;
   orb.scale.setScalar(herbs&bit?.46:1)
  }
  offering.visible=herbs===3&&!fed;
  offering.position.set(1.26,.058,-2.96);offering.rotation.y=.31*t
 })
}
registerZone({id:'forest',name:'霧鹿森庭',spawn:[1.69,8.46,.026,-.144],viewpoints:{stag:[1.4,5.21,-.17,-.103]},
 paths:[[0,0,43,43]],terrain:groundAt,outdoor:false,fog:[0x28606b,.031],light:[0xb5e6ff,2.45,0xc796ac,0xffda83,1.96],build:forest});
})();
