'use strict';
// 澄霄 • The rest spine extends down +Z. Four articulated limbs share the
// moving skin, so elbows, toes and gilded cuffs all follow the same wave.
function buildJadeBody(parent){
 const {sin,cos,pow,abs,max,min}=Math,sides=[-1,1];
 const night=0x214271,cobalt=0x206da4,lagoon=0x2fa6bc,jade=0x62c6c4;
 const mint=0xb4ece7,aqua=0x95e6ef,pearl=0xffefda,lemon=0xffe199,gold=0xe9ab53;
 const goldShade=0xb77149,rose=0xe699a4,shell=0xffc4b4,ivory=0xfff6dd;
 const root=new T.Group();root.name='澄霄・潮生';
 const mix=(a,b,k)=>tint(a).clone().lerp(tint(b),clamp(k,0,1));
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const tau={value:0},mood={value:0};
 const position=[],color=[],effect=[],indices=[],skinIndex=[],skinWeight=[];
 const bones=[],limbs=[];
 function addBone(name,origin,parent){
  const bone=new T.Bone();
  bone.name=name;bone.position.copy(origin);
  if(parent)parent.add(bone);
  bones.push(bone);return bone
 }
 for(let i=0;i<=44;i++)addBone('脊椎'+i,V(0,0,i));

 // Cubic spline skinning on the trunk. Skin weights at the shoulder,
 // elbow, wrist and base of the claws interpolate the adjoining bones.
 function point(p,c,shine=0,flutter=0,binding){
  const id=position.length/3,h=tint(c);
  position.push(p.x,p.y,p.z);color.push(h.r,h.g,h.b);effect.push(shine,flutter);
  if(binding){
   const [a,b,w]=binding;
   skinIndex.push(a,b,0,0);
   skinWeight.push(1-w,w,0,0)
  }else{
   const z=clamp(p.z,0,44),k=Math.floor(z),a=z-k,b=1-a;
   skinIndex.push(max(0,k-1),k,min(44,k+1),min(44,k+2));
   skinWeight.push(b*b*b/6,(4-6*a*a+3*a*a*a)/6,(4-6*b*b+3*b*b*b)/6,a*a*a/6)
  }
  return id
 }
 function connect(prev,row,closed=false){
  if(!prev)return;
  for(let i=closed?0:1;i<row.length;i++){
   const k=i?i-1:row.length-1;
   indices.push(prev[k],prev[i],row[i],row[i],row[k],prev[k])
  }
 }
 function radius(z){
  return (1.19+.168*smooth(z/3.8)-.101*smooth((z-9)/6)+.054*sin(.323*z)*smooth(z/3))*
   (1-.932*pow(smooth((z-22)/19.9),1.11))
 }
 function arc(z,a,lift=0){
  const r=radius(z),u=cos(a);
  return V(sin(a)*(r+lift),u*(r*(u>0?1:.961)+lift),z)
 }
 function throat(z){return 2.256+.051*sin(z*.437)-.21*smooth((z-33)/9)}
 function flank(a){
  return mix(mix(0x204883,0x1d73a6,smooth(a/1.23)),0x37acae,smooth((a-1.48)/.96))
 }
 function vessel(){
  let prev;
  for(let j=0;j<=110;j++){
   const z=-.309+43.691*j/110,row=[];
   for(let i=0;i<36;i++){
    const a=i*TAU/36,f=abs(i<18?a:a-TAU);
    row.push(point(arc(z,a),f>throat(z)?0xe2bac0:flank(f)))
   }
   connect(prev,row,true);prev=row
  }
  const end=point(V(0,0,43.677),jade);
  for(let i=0;i<prev.length;i++)indices.push(prev[i],end,prev[(i+1)%prev.length])
 }
 function scales(){
  // Broad ripples of colour. Keep the overlapping facets shallow and
  // vary the sheen along the spine like a brushstroke of turquoise.
  let z=-.041;
  for(let j=0;z<41;j++){
   const dz=.352+.494*min(1,radius(z)/1.13);
   for(const s of sides)for(let i=0;i<5;i++){
    const a0=(i+.505)*throat(z)/5,zc=z+(i%2)*dz*.5;
    const glow=.48+.33*sin(z*.939-1.812*i)+.19*sin(i*1.348+j*3.133);
    const base=mix(flank(a0),night,.15);
    const tip=mix(base,i<3?0x4bafd5:0x62cbc1,.12+.44*glow);
    let prev;
    for(const v of [0,.58,.91,1]){
     const row=[];
     for(let u=0;u<=6;u++){
      const q=u/3-1,f=abs(q),a=a0+q*.377;
      const from=-.792+.451*f,to=.775-.737*pow(f,1.71);
      const zz=max(-.267,zc+dz*(from+(to-from)*v));
      const raised=(.012+.044*(1-f*f)*sin(v*2.63))*radius(zz);
      const col=mix(base,tip,(1-f*.477)*v*(v===1?.52:1));
      row.push(point(arc(zz,a*s,raised),col,.018))
     }
     connect(prev,row);prev=row
    }
   }
   z+=dz
  }
 }
 function breast(){
  let z=-.294;
  for(let j=0;z<43.17;j++){
   const step=.21+.551*min(1,radius(z)/1.141);
   let prev;
   for(const v of [0,.39,.822,1]){
    const row=[];
    for(let i=0;i<=12;i++){
     const u=(i-6)/6,d=abs(u),zz=max(-.28,z+(v-.271*d*d)*step);
     const r=radius(zz),a=PI+(PI-throat(zz)+.027)*u;
     const lift=r*(.038+.035*sin(v*PI)+.013*(1-d));
     const c=mix(0xe5c8bf,ivory,.28+.67*sin(v*PI));
     row.push(point(arc(zz,a,lift),mix(c,0xe4bfd2,d*d*.21),.069))
    }
    connect(prev,row);prev=row
   }
   z+=step
  }
 }
 // Gold and raised cloisonné lines, wrapped around the body rather than
 // drawn on a flat decal. Stroke width is specified in local metres.
 function filigree(n,s,curve,width,h,colors=[goldShade,lemon,gold],shine=.245){
  const path=[];
  for(let j=0;j<=n;j++)path.push(curve(j/n));
  let prev=null;
  for(let j=0;j<=n;j++){
   const [z,a]=path[j],r=radius(z);
   const A=path[max(0,j-1)],B=path[min(n,j+1)];
   const dz=B[0]-A[0],da=(B[1]-A[1])*r;
   const w=width(j/n)/max(.0001,Math.hypot(dz,da)),row=[];
   for(let q=-1;q<=1;q++){
    const zz=z+q*da*w,angle=s*(a-q*dz*w/r);
    row.push(point(arc(zz,angle,(h+(q===0?.016:0))*r),colors[q+1],q===0?shine:.056))
   }
   connect(prev,row);prev=row
  }
 }
 function patterns(){
  for(const s of sides){
   for(const [z,length] of [[3.7,4.68],[16.8,5.12],[26.49,4.214]]){
    const finish=z+.886*length;
    filigree(34,s,u=>[z+.886*length*u,1.812+.431*cos(PI*u)+.078*sin(TAU*u)],
     u=>.011+.057*pow(u,.622),.057);
    filigree(36,s,u=>{
     const a=TAU*.885*u,r=.404-.329*u;
     return [finish+1.34*r*sin(a),1.785-r*cos(a)]
    },u=>.068*(1-.791*u),.057);
   }
  }
 }
 // Tapered solid strands with a wide coloured vane, a dark underside and
 // a vein that catches the moonlight. The leading end is anchored in the skin.
 function plume(n,curve,axis,w,t,base,mid,tip,wind=0,glow=.108,vein=0){
  const samples=Array.from({length:n+1},(_,i)=>curve(i/n));
  const profile=[[-1,0],[-.683,.745],[-.084,1],[.073,1.025],[.611,.745],[1,0],[.438,-.721],[-.477,-.717]];
  let prev=null;
  for(let j=0;j<=n;j++){
   const v=j/n,h=smooth(v),p=samples[j];
   const tangent=samples[min(n,j+1)].clone().sub(samples[max(j-1,0)]).normalize();
   const normal=V().crossVectors(tangent,axis).normalize();
   const span=V().crossVectors(normal,tangent).normalize();
   const width=.01+.985*pow(max(0,sin(PI*pow(.067+.933*v,.748))),.774);
   const main=v<.519?mix(base,mid,v/.519):mix(mid,tip,(v-.519)/.481);
   const row=[];
   for(let i=0;i<profile.length;i++){
    const [a,b]=profile[i],hi=i===2||i===3;
    const loc=p.clone().addScaledVector(span,w*width*a).addScaledVector(normal,t*width*b);
    const c=hi&&vein?mix(main,vein,.245):i===5?mix(main,tip,.379):
     i===0?mix(main,night,.379):i>=6?mix(main,base,.174):main;
    row.push(point(loc,c,glow*(.18+h*.82)+(hi&&vein?.218:0),wind*h))
   }
   connect(prev,row,true);prev=row
  }
 }
 function mane(){
  let z=.481;
  for(let j=0;z<39.35;j++){
   const r=radius(z),k=r*.736+.229;
   const h=k*(.827+.237*sin(j*.683)+.119*cos(j*.48));
   const length=k*(2.58+.19*sin(.72*j));
   const sweep=sin(.632*j)*.119;
   plume(12,u=>{
    const d=z+length*u;
    return V(k*(sweep*u+.085*sin(u*5+j)),radius(d)+h*(-.136+.951*u+.448*sin(4.37*u)+.438*u**5),d)
   },V(0,1,0),.341*k,.245*k,cobalt,lagoon,j%3?mint:ivory,.132*k,.175,aqua);
   for(const s of sides){
    plume(10,u=>{
     const d=z-.092+length*u;
     return V(s*k*(.148+u*.278+.133*sin(PI*u)),radius(d)+h*(-.208+u*.664+.305*sin(PI*u)+.149*u**4),d)
    },V(.348*s,1,0),.247*k,.153*k,night,0x3c94c1,j%3?aqua:pearl,.128*k,.146);
    if(j%2===0)plume(11,u=>{
     const d=z+.495+length*u*.879;
     return V(s*k*(.381+.244*u+.071*sin(PI*u)),radius(d)+h*(-.201+.622*u+.145*sin(6.427*u)),d)
    },V(.16*s,1,0),.14*k,.076*k,cobalt,j%4?jade:0xd5b4cd,ivory,.117*k,.157)
   }
   z+=1.149*k+.091
  }
 }
 function tail(){
  // Long curling silk lobes, brighter where the fan opens to the sky.
  for(const s of sides){
   for(let i=0;i<3;i++){
    const span=4.63-.31*i,angle=-.445+.624*i;
    const path=u=>{
     const r=(1.47+.401*i)*u*(1.326-.461*u)+.174;
     const a=angle+.327*sin(5.27*u+.414*i);
     return V(s*r*cos(a),r*sin(a)+.475*sin(u*6.02+.624*i)+u*.719,37.87+span*u+.417*i+u*.5)
    };
    plume(21,path,V(-s*sin(angle),cos(angle),0),.523+.098*sin(i),.162,
     cobalt,i===0?0xd6b4cb:i===1?jade:aqua,i===0?shell:i===2?ivory:mint,.409,.277,i?pearl:0)
   }
  }
  for(let i=-1;i<=1;i++)plume(22,u=>
   V(i*(.17+u*.841),.389*sin(u*5.58)+u**3*(2.318-1.598*abs(i)),38.42+u*(6.31-.353*abs(i))-.813*u**6),
   V(.14,1,0),.428,.247,cobalt,i?mint:aqua,i?pearl:0xf9dce0,.381,.282,ivory)
 }
 function limb(s,rear){
  const id=rear?26:5,r=radius(id),f=rear?-1:1,start=bones.length;
  const origin=V(0,0,id),side=(x,y,z)=>V(x*s,y,z+id);
  const shoulder=side(.749*r,-.318*r,0);
  const elbow=side(.753*r+.91,-1.38,.772*f);
  const wrist=side(.753*r+.893,-2.189,-.286*f);
  const tip=side(.753*r+.804,-2.411,-.286*f-.524);
  const upper=addBone(rear?'後肢':'前肢',shoulder.clone().sub(origin),bones[id]);
  const lower=addBone('肘',elbow.clone().sub(shoulder),upper);
  const hand=addBone('腕',wrist.clone().sub(elbow),lower);
  const digits=addBone('龍爪',tip.clone().sub(wrist),hand);
  limbs.push({upper,lower,hand,digits,s,f});
  function weight(u){
   if(u<.19)return [id,start,smooth(u/.19)];
   if(u<.588)return [start,start+1,smooth((u-.277)/.285)];
   if(u<.904)return [start+1,start+2,smooth((u-.643)/.222)];
   return [start+2,start+3,smooth((u-.904)/.096)]
  }
  // A single curved loft from the shoulder to the palm. Sweep a shared
  // frame across the elbow to avoid the seam of a pair of rigid tubes.
  function sweep(controls,radii,colors,bindings,n,k,flat=()=>1,shine=0){
   const path=new T.CatmullRomCurve3(controls);
   const across=V(s,0,0),normal=V();
   let prev;
   for(let j=0;j<=n;j++){
    const u=j/n,p=path.getPoint(u),dir=path.getTangent(u);
    normal.crossVectors(dir,across).normalize();
    across.crossVectors(normal,dir).normalize();
    const key=u*(radii.length-1),i=min(radii.length-2,Math.floor(key)),q=smooth(key-i);
    const w=T.MathUtils.lerp(radii[i],radii[i+1],q);
    const col=mix(colors[i],colors[i+1],q),row=[];
    for(let a=0;a<k;a++){
     const theta=TAU*a/k,x=cos(theta),y=sin(theta);
     const pos=p.clone().addScaledVector(across,w*x).addScaledVector(normal,w*y*flat(u));
     row.push(point(pos,mix(col,x<0?night:mint,x<0?-.21*x:.084*x),shine,0,bindings(u)))
    }
    connect(prev,row,true);prev=row
   }
  }
  const controls=[shoulder,shoulder.clone().add(V(s*.536,-.261,.373*f)),
    elbow.clone().add(V(-s*.13,.275,-.064*f)),elbow,
    elbow.clone().add(V(.004,-.253,-.411*f)),wrist.clone().add(V(.016,.209,.254*f)),
    wrist,wrist.clone().add(V(-.047*s,-.131,-.223)),tip];
  sweep(controls,[.569,.557,.419,.362,.327,.238,.216,.354,.129],
   [cobalt,lagoon,0x1986a3,cobalt,0x268dae,jade,jade,0x88dcd0,mint],
   weight,40,16,u=>1-.427*smooth((u-.753)/.138));
  const sleeve=new T.CatmullRomCurve3(controls);
  sweep([.612,.632,.674,.696].map(u=>sleeve.getPoint(u)),
   [.277,.296,.289,.256],[goldShade,gold,lemon,gold],u=>weight(.612+.084*u),8,20,()=>1,.214);
  for(let j=-1;j<=1;j++){
   const base=tip.clone().add(V(.209*s*j,.043,.311));
   const pad=tip.clone().add(V(.247*s*j,-.049,.038*abs(j)));
   const nail=pad.clone().add(V(.038*s*j,-.018,-.172));
   const digit=u=>[start+2,start+3,smooth(.14+u*1.126)];
   sweep([base,pad,nail,nail.clone().add(V(.007*s,-.038,-.067))],
    [.137,.157,.13,.052],[0x78c6bf,0x7ed9c9,mint,ivory],digit,12,10);
   sweep([nail,nail.clone().add(V(.025*s*j,-.133,-.132)),
     nail.clone().add(V(.058*s*j,-.296,-.199)),nail.clone().add(V(.061*s*j,-.419,-.168))],
    [.123,.108,.058,.002],[0xe2b78c,0xffddab,ivory,pearl],()=>[start+3,start+3,0],12,10,()=>1,.078)
  }
 }
 vessel();breast();scales();patterns();mane();tail();
 for(const s of sides){limb(s,false);limb(s,true)}
 const bodyGeometry=new T.BufferGeometry();
 bodyGeometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
 bodyGeometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
 bodyGeometry.setAttribute('tide',new T.Float32BufferAttribute(effect,2));
 bodyGeometry.setAttribute('skinIndex',new T.Uint8BufferAttribute(skinIndex,4));
 bodyGeometry.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));
 bodyGeometry.setIndex(indices);bodyGeometry.computeVertexNormals();
 for(const buffer of [position,color,effect,indices,skinIndex,skinWeight])buffer.length=0;
 const skin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x334459,shininess:27});
 // The luminous stripe travels from throat to tail; plume tips are displaced
 // in bind space, not screen space, so the breeze follows every bend.
 skin.onBeforeCompile=shader=>{
  shader.uniforms.jadeClock=tau;shader.uniforms.delight=mood;
  shader.vertexShader=`
   uniform float jadeClock;
   uniform float delight;
   attribute vec2 tide;
   varying float pearlLight;
   varying float tideLight;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float phase=position.z*.694-jadeClock*2.371;
   float crest=.5+.5*cos(phase*.424);
   float winds=tide.y*(.744+.314*delight);
   transformed.x+=winds*(sin(phase)+.18*sin(jadeClock*3.12-position.z*2.));
   transformed.y+=winds*(.43*cos(phase*1.253)+.26*delight);
   pearlLight=tide.x*(.743+crest*.366+delight*.629);
   tideLight=pow(crest,13.)*(.064+.256*delight);
  `);
  shader.fragmentShader=`
   varying float pearlLight;
   varying float tideLight;
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float glancing=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
   outgoingLight=.724*outgoingLight+diffuseColor.rgb*(pearlLight+vec3(.342,.361,.383));
   outgoingLight+=vec3(.268,.621,.679)*(tideLight+.319*glancing);
   #include <opaque_fragment>
  `)
 };
 const dragon=new T.SkinnedMesh(bodyGeometry,skin);
 dragon.name='澄霄・流光鱗';dragon.frustumCulled=false;
 root.add(dragon);
 for(let i=0;i<=44;i++)dragon.add(bones[i]);
 // Bind before attaching to parent. Three's attached bind mode then applies
 // any parent scaling exactly once, including after the model is shrunk.
 dragon.updateMatrixWorld(true);
 dragon.bind(new T.Skeleton(bones));
 parent.add(root);
 const fwd=V(),side=V(),vertical=V(),m=new T.Matrix4();
 function animate(t,points,joy=0){
  tau.value=t;mood.value=joy;
  for(let i=0;i<=44;i++){
   const bone=bones[i];
   bone.position.copy(points[i]);
   fwd.subVectors(points[min(i+1,44)],points[max(i-1,0)]).normalize();
   side.set(fwd.z,0,-fwd.x).normalize();
   vertical.crossVectors(fwd,side);
   m.makeBasis(side,vertical,fwd);
   bone.quaternion.setFromRotationMatrix(m)
  }
  for(const {upper,lower,hand,digits,s,f} of limbs){
   const a=t*1.624+.629*s+(f<0?PI:0),k=1+.348*joy;
   upper.rotation.set(-.134*k*cos(a),.168*s*sin(a)*k,s*(.031+.124*k*cos(a+.826)));
   lower.rotation.set(f*(.031+.219*sin(a+.664)*k),.107*s*sin(a*.731),-.078*s);
   hand.rotation.set(-.084+.219*sin(a+1.358)*k,-.134*s*cos(a),.119*s*sin(a-.422));
   digits.rotation.x=-.092+.133*sin(a+1.919)
  }
 }
 return {root,animate}
}
