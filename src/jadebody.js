'use strict';
// 澄霄. Bind pose runs down +Z from the throat. All ornaments live in
// the same bind space as the skin, including on the miniature travelling form.
function buildJadeBody(parent){
 const {sin,cos,pow,abs,max,min}=Math,half=PI/2,sides=[-1,1];
 const night=0x15345b,cobalt=0x126494,lagoon=0x149f99,jade=0x42d6b2;
 const mint=0x95f1dd,aqua=0x48dedc,pearl=0xfaf1d1,lemon=0xffdf8c,gold=0xeca745;
 const goldShade=0xb46130,coral=0xfd8876,rose=0xc95070,shell=0xffb797,ivory=0xfff8de;
 const root=new T.Group();root.name='澄霄・潮生';
 const mix=(a,b,k)=>tint(a).clone().lerp(tint(b),clamp(k,0,1));
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const tau={value:0},mood={value:0};
 const position=[],color=[],effect=[],indices=[],skinIndex=[],skinWeight=[];
 // The CPU updates only 45 frames. Uniform cubic weights give continuous
 // normals when the long body folds into a tight loop.
 function point(p,c,shine=0,flutter=0){
  const id=position.length/3,h=tint(c),z=clamp(p.z,0,44),k=Math.floor(z),a=z-k,b=1-a;
  position.push(p.x,p.y,p.z);color.push(h.r,h.g,h.b);effect.push(shine,flutter);
  skinIndex.push(max(0,k-1),k,min(44,k+1),min(44,k+2));
  skinWeight.push(b*b*b/6,(4-6*a*a+3*a*a*a)/6,(4-6*b*b+3*b*b*b)/6,a*a*a/6);
  return id
 }
 function quad(a,b,c,d){indices.push(a,b,c,c,d,a)}
 // Rows can be open ribbons or tubular sections with a shared seam.
 function connect(prev,row,closed=false){
  if(!prev)return;
  for(let i=closed?0:1;i<row.length;i++){
   const k=i?i-1:row.length-1;
   quad(prev[k],prev[i],row[i],row[k])
  }
 }
 function radius(z){
  return (1.15+.128*smooth(z/3.7)-.077*smooth((z-8)/6)+.044*sin(.323*z)*smooth(z/3))*
   (1-.921*pow(smooth((z-22)/21.2),1.161))
 }
 function arc(z,a,lift=0){
  const r=radius(z),u=cos(a);
  return V(sin(a)*(r+lift),u*(r*(u>0?1:.942)+lift),z)
 }
 function throat(z){return 2.365+.064*sin(z*.437)-.3*smooth((z-34)/9)}
 function vessel(){
  let prev=null;
  for(let j=0;j<=100;j++){
   const z=-.203+43.509*j/100,row=[];
   for(let i=0;i<32;i++){
    const a=i*TAU/32,f=abs(i<16?a:a-TAU);
    const c=f>throat(z)?0xd6b080:mix(0x103765,0x196579,smooth((f-.481)/1.68));
    row.push(point(arc(z,a),c))
   }
   connect(prev,row,true);prev=row
  }
  const end=point(V(0,0,43.677),jade);
  for(let i=0;i<prev.length;i++)indices.push(prev[i],end,prev[(i+1)%prev.length])
 }
 function scales(){
  // Individually convex, overlapping lacquer scales. Each row has a dark
  // incised trailing edge and a narrower reflective band just inside it.
  const baseCols=[cobalt,0x186da1,0x167e9c,0x12969e,lagoon,0x21b8a6,jade];
  const accents=[0x3383b5,0x239eb4,0x3fcdc7,aqua,mint,0xa3ffe0,0xadffe3];
  let z=-.032;
  for(let j=0;z<42;j++){
   const dz=.193+.331*min(1,radius(z)/1.08);
   for(const s of sides)for(let i=0;i<7;i++){
    const a0=(i+.485)*throat(z)/7,zc=z+(i%2)*dz*.5;
    const glint=sin(z*.856-1.461*i+sin(j*.643)*.337);
    const brightness=.071+.12*glint+.052*sin(i*1.348+j*2.72);
    const rootColor=mix(baseCols[i],brightness<0?night:accents[i],abs(brightness));
    const tip=mix(rootColor,accents[i],.262+.116*glint);
    const star=i>1&&i<6&&(j+3*i)%14===1;
    let prev=null;
    for(let k=0;k<5;k++){
     const v=[0,.52,.856,.955,1][k],row=[];
     for(let u=0;u<=5;u++){
      const q=u*.4-1,f=abs(q),a=a0+q*.297;
      const from=-.688+.491*f,to=.776-.831*pow(f,1.493);
      const zz=max(-.194,zc+dz*(from+(to-from)*v));
      const raised=(.092*(1-f*f)*sin(v*2.093)+[.001,.036,.043,.035,.009][k])*radius(zz)/1.29;
      const p=arc(zz,a*s,raised);
      const c=k===4?mix(night,rootColor,.334):k===3?(star?lemon:tip):
       mix(night,rootColor,(1-f*.303)*(.54+.762*v));
      row.push(point(p,c,star&&k===3?.527:k===3?.065:0))
     }
     connect(prev,row);prev=row
    }
   }
   z+=dz
  }
 }
 function breast(){
  // Scutes are broad at the shoulders and taper down the whip of the tail.
  let z=-.219;
  for(let j=0;z<42.9;j++){
   const step=.165+.429*min(1,radius(z)/1.199);
   let prev=null;
   for(let k=0;k<5;k++){
    const v=[0,.398,.806,.935,1][k],row=[];
    for(let i=0;i<=10;i++){
     const u=(i-5)*.2,d=abs(u),zz=max(-.216,z+(v-.271*d*d)*step);
     const r=radius(zz),a=PI+(PI-throat(zz)+.037)*u;
     const lift=r*(.016+.035*sin(v*PI)+.013*(1-d));
     const c=[0xc79971,pearl,ivory,pearl,0xc98f67][k];
     row.push(point(arc(zz,a,lift),mix(c,shell,d*d*.291),.069))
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
 function jewels(z,a,w,h,c,glint){
  const center=point(arc(z,a,.182*radius(z)),c,glint);
  let prev=null;
  for(let j=0;j<3;j++){
   const row=[],size=[1,.874,.631][j];
   for(let i=0;i<4;i++){
    const ang=i*half;
    row.push(point(arc(z+cos(ang)*h*size,a+sin(ang)*w*size,[.079,.123,.134][j]*radius(z)),
     j===0?goldShade:j===1?lemon:gold,j===1?.489:.114))
   }
   connect(prev,row,true);prev=row
  }
  for(let i=0;i<4;i++)indices.push(center,prev[i],prev[(i+1)%4])
 }
 function patterns(){
  for(const s of sides){
   filigree(144,s,u=>[42.95*u,throat(42.95*u)],u=>.048*radius(42.95*u),.074);
   filigree(144,s,u=>[42.635*u,throat(42.635*u)+.094],u=>.017*radius(42.635*u),.049,[gold,pearl,lemon],.338);
   for(let j=0;j<8;j++){
    const z=.315+4.756*j,r=radius(z),len=4.34*min(1,r/.87),finish=z+.817*len;
    const a=1.877-.043*sin(j);
    // The line rises from the gills, then curls back into a cloud.
    filigree(27,s,u=>[z+.819*len*u,a+.382*cos(PI*u)+.076*sin(TAU*u)],
     u=>.009+.035*r*pow(u,.585),.116);
    filigree(27,s,u=>{
     const f=u*2.247*PI,R=.413-.347*u;
     return [finish+R*r*sin(f),a+.03-R*cos(f)]
    },u=>.045*r*(1-.489*u),.116);
    filigree(20,s,u=>[z+.224*len+.438*len*u,a+.353*cos(PI*(u*.863+.079))+.199],
     u=>.031*r*sin(u*PI)+.002,.114,[0x28b29d,ivory,mint],.595);
    filigree(20,s,u=>[z+.061*len+.523*len*u,a+.244*cos(PI*u)-.422],
     u=>.026*r*sin(u*PI)+.002,.109,[gold,lemon,gold],.342);
    jewels(z+.441*len,1.181*s,.101,.224*r,j%3?mint:coral,.749);
    jewels(z+.289*len,1.297*s,.039,.104*r,pearl,.757);
    jewels(z+.551*len,1.046*s,.049,.118*r,lemon,.65)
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
   const width=.01+.985*pow(max(0,sin(PI*pow(.107+.893*v,.748))),.774);
   const main=v<.519?mix(base,mid,v/.519):mix(mid,tip,(v-.519)/.481);
   const row=[];
   for(let i=0;i<profile.length;i++){
    const [a,b]=profile[i],hi=i===2||i===3;
    const loc=p.clone().addScaledVector(span,w*width*a).addScaledVector(normal,t*width*b);
    const c=hi&&vein?mix(main,vein,.718):i===5?mix(main,tip,.379):
     i===0?mix(main,night,.379):i>=6?mix(main,base,.174):main;
    row.push(point(loc,c,glow*(.18+h*.82)+(hi&&vein?.218:0),wind*h))
   }
   connect(prev,row,true);prev=row
  }
 }
 function mane(){
  let z=.623;
  for(let j=0;z<39.95;j++){
   const r=radius(z),k=r*.786+.196;
   const h=k*(.887+.263*sin(j*.769)+.126*cos(j*.473));
   const length=k*(1.718+.326*sin(.773*j));
   const sweep=sin(.621*j)*.151;
   // Recurved crests suggest the tips of breaking waves.
   plume(8,u=>{
    const d=z+length*(.551*u+.448*u*u);
    return V(k*(sweep*u+.067*sin(u*5+j)),radius(d)+h*(-.091+.816*u+.405*sin(u*3.523)+.395*u**4),d)
   },V(.022,1,.031),.284*k,.164*k,night,cobalt,j%4?mint:lemon,.147*k,.295,j%3===0?mint:0);
   for(const s of sides){
    const offset=.022+.071*sin(j*.673);
    plume(7,u=>{
     const d=z+.136+length*u*.919;
     return V(s*k*(.134+u*.312+offset+.134*sin(PI*u)),radius(d)+h*(-.164+u*.45+.337*sin(PI*u)+.149*u**4),d)
    },V(.244*s,1,0),.224*k,.125*k,night,lagoon,j%3?aqua:mint,.113*k,.331,0);
    // Narrow curls comb outwards along each side of the main crest.
    plume(7,u=>{
     const d=z+.174+length*u;
     const y=-.099+u*.701+.224*sin(PI*u)+.109*sin(TAU*u+.191*j);
     return V(s*k*(.149+.297*u+.093*sin(PI*u)),radius(d)+h*y,d)
    },V(.224*s,1,.171),.099*k,.068*k,cobalt,j%4?jade:mint,j%4?ivory:lemon,.14*k,.223,0);
    if(j%2===0)plume(6,u=>{
     const d=z+.484+length*u*.628;
     return V(s*k*(.312+.422*u),radius(d)+h*(-.237+.562*u+.057*sin(6*u)),d)
    },V(.321*s,1,0),.114*k,.056*k,rose,coral,shell,.082*k,.288,0);
    if(j%3===0)plume(7,u=>{
     const d=z+.553+length*u;
     return V(s*k*(.497+.166*u+.086*sin(u*6.18)),radius(d)+h*(-.242+.919*u+.119*sin(u*7.69)),d)
    },V(-.113*s,1,0),.036*k,.034*k,goldShade,gold,ivory,.138*k,.542,0)
   }
   z+=.784*k+.172
  }
 }
 function tail(){
  // Two lobes spread either side of a long, folded flame at the end.
  for(const s of sides){
   for(let i=0;i<5;i++){
    const start=36.78+i*.688,span=4.085+.309*sin(i*1.115);
    const angle=-.796+.449*i,width=1.832+.815*sin(i*.957);
    const path=u=>{
     const z=start+span*u;
     const spread=width*pow(u,.967)*(.855+.175*sin(6.621*u))+radius(z)*.774;
     const a=angle+.167*sin(5.37*u+.24*i);
     return V(s*spread*cos(a),(spread+.316)*sin(a)+u*.413*sin(u*5.25+i*.699),z)
    };
    plume(15,path,V(-s*sin(angle),cos(angle),0),.39+.127*sin(i),.119,
     i===0?rose:cobalt,i===0?coral:i===2?lagoon:jade,i===0?shell:i===4?lemon:mint,.497,.463,i%2?lemon:0);
    if(i%2===0)plume(13,u=>{
     const pt=path(u);return pt.add(V(s*.109+.132*u,.195+.174*sin(PI*u),.049))
    },V(1,1,0),.046,.043,goldShade,gold,ivory,.497,.641,0);
   }
   for(let i=0;i<2;i++){
    const a=i?1:-1;
    plume(17,u=>V(s*(.118+1.741*u+.649*sin(5*u)*u),a*u*(.93+.427*cos(PI*u))+.24,39.419+4.617*u),
     V(0,1,0),.254,.098,cobalt,i?cobalt:lagoon,i?aqua:pearl,.564,.444,i?0:lemon)
   }
  }
  for(let i=-1;i<=1;i++){
   plume(15,u=>V(i*u*.518,.136+.314*sin(u*5.94)+u*(1.263-.536*abs(i)),39.31+u*(4.99-.184*abs(i))),
    V(0,1,0),.366,.211,night,i?jade:lagoon,i?mint:coral,.551,.449,i?0:lemon)
  }
 }
 // Limbs are articulated independently from the deformation of the torso.
 // A positive local Z is aft, so forelimbs and hind legs bend oppositely.
 const limbs=[];
 const luminous=new T.MeshBasicMaterial({vertexColors:true});
 const silk=new T.MeshPhongMaterial({vertexColors:true,specular:0x69afa4,shininess:23});
 const gilt=new T.MeshPhongMaterial({vertexColors:true,specular:0xffe7a1,shininess:29});
 function lock(s,knots,r,tones){
  const curve=new T.CatmullRomCurve3(knots.map(([x,y,z])=>V(x*s,y,z)));
  const n=10,k=7,g=new T.BufferGeometry(),positions=[],tri=[],tonesRgb=[];
  for(let j=0;j<=n;j++){
   const u=j/n,p=curve.getPoint(u),tangent=curve.getTangent(u);
   const span=V().crossVectors(tangent,V(s,0,0)).normalize();
   const normal=V().crossVectors(span,tangent).normalize();
   const w=r*(.008+pow(max(0,sin(PI*(.194+.806*u))),.918));
   const hue=u<.488?mix(tones[0],tones[1],u/.488):mix(tones[1],tones[2],(u-.488)/.512);
   for(let i=0;i<k;i++){
    const a=TAU*i/k+u*.458;
    const pt=p.clone().addScaledVector(span,w*sin(a)).addScaledVector(normal,w*cos(a)*.533);
    const c=i===0?mix(hue,pearl,.331):i===k-2?mix(hue,night,.143):hue;
    positions.push(pt.x,pt.y,pt.z);tonesRgb.push(c.r,c.g,c.b);
    if(j>0){
     const a=j*k+i,b=j*k+(i+1)%k;
     tri.push(a-k,b-k,b,b,a,a-k)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(tri);g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,silk);
  const out=b.parts.get(silk).color,start=out.length-tonesRgb.length;
  for(let i=0;i<tonesRgb.length;i++)out[start+i]=tonesRgb[i];g.dispose()
 }
 function collar(x,y,z,x2,y2,z2,r,c,h=.041){
  const u=V(x2-x,y2-y,z2-z).normalize().multiplyScalar(.5*h);
  beam(x-u.x,y-u.y,z-u.z,x+u.x,y+u.y,z+u.z,r,c,gilt,14)
 }
 function joint(name,parent,at){
  const g=new T.Group();g.name=name;g.position.copy(at);parent.add(g);return g
 }
 function limb(s,rear){
  const f=rear?-1:1,id=rear?26:5,r=radius(id);
  const frame=joint(rear?'後爪':'前爪',root,V(0,0,0));
  const shoulder=joint('肩',frame,V(s*.738*r,-.268*r,0));
  const upper=V(s*(rear?.987:.942),rear?-1.062:-.994,.829*f);
  const lower=V(.062*s,-.852,-1.151*f);
  const elbow=joint('肘',shoulder,upper);
  const wrist=joint('腕',elbow,lower);
  batch('翠鱗肩甲',()=>{
   const [dx,dy,dz]=upper.toArray();
   orb(0,0,0,.603,.641,.642,cobalt,silk,1);
   beam(0,0,0,dx,dy,dz,.588,lagoon,silk,14,.387);
   orb(dx,dy,dz,.421,.428,.441,lagoon,silk,1);
   for(let j=0;j<3;j++){
    const k=.343+.188*j;
    collar(dx*k,dy*k,dz*k,dx,dy,dz,.604-.179*k,j===1?gold:cobalt,j===1?.066:.094)
   }
   for(let j=0;j<4;j++){
    const a=.25+j*.188;
    orb(dx*a+s*.336,dy*a+.165,dz*a,.254,.246,.349,j%2?lagoon:jade,silk,1,.259*s);
    orb(dx*a+s*.571,dy*a+.196,dz*a,.042,.071,.061,j%2?mint:lemon,luminous)
   }
   // A filigree disc around a coral cabochon.
   at(dx*.446+s*.608,dy*.446+.119,dz*.446,half*s,()=>{
    cyl(0,0,0,.312,.342,.107,night,gilt,14,half);
    ring(0,0,.069,.32,.035,gold,gilt,0,0,0,16);
    for(let j=0;j<7;j++){
     const a=j*TAU/7;
     orb(.235*sin(a),.235*cos(a),.087,.053,.049,.058,lemon,luminous)
    }
    orb(0,0,.128,.164,.168,.112,coral,silk,1);orb(.042,.048,.216,.039,.044,.041,ivory,luminous)
    for(const t of sides){
     beam(t*.308,.08,.051,t*.483,.008,.067,.028,gold,gilt,6,.033);
     beam(t*.483,.008,.067,t*.556,.074,.038,.033,lemon,gilt,6,.009);
     orb(t*.427,-.048,.082,.025,.026,.022,pearl,luminous)
    }
   })
  },shoulder,false);
  batch('踏浪臂環',()=>{
   const [dx,dy,dz]=lower.toArray();
   beam(0,0,0,dx,dy,dz,.379,jade,silk,12,.219);
   for(const [k,r,c,h] of [[.278,.357,lagoon,.138],[.495,.327,cobalt,.211],[.533,.35,gold,.071],[.646,.32,night,.239],[.661,.329,coral,.05],[.747,.321,lemon,.056],[.799,.311,gold,.079]]){
    collar(dx*k,dy*k,dz*k,dx,dy,dz,r,c,h)
   }
   // Swept tufts at the elbow.
   for(let i=0;i<4;i++){
    const y=.136*i-.22;
    const tones=[[night,cobalt,mint],[cobalt,jade,ivory],[night,lagoon,mint],[lagoon,jade,lemon]][i];
    lock(s,[[.151,y,-.13],[.303,y+.081,.244],[.354,y-.042+.093*i,.517],
     [.419,y+.011+.074*i,.913],[.483,y+.312+.089*i,1.229+.117*i]],.147,tones)
   }
   lock(s,[[.299,-.176,.022],[.36,-.152,.369],[.491,-.108,.627],[.602,.247,1.186]],.077,[rose,coral,lemon]);
   lock(s,[[.252,.166,.023],[.415,.114,.393],[.449,.266,.602],[.506,.177,.836],[.558,.441,1.315]],.032,[goldShade,gold,lemon]);
   for(let i=0;i<4;i++){
    const u=.367-.105*i;
    orb(.338*s,dy*u,dz*u,.053,.051,.055,i===0?lemon:mint,luminous)
   }
  },elbow,false);
  batch('月白龍爪',()=>{
   orb(0,0,0,.313,.301,.316,jade,silk,1);
   orb(-.074*s,-.126,-.241,.459,.212,.419,mint,silk,1);
   collar(0,-.042,-.144,0,-.237,-.576,.321,lemon,.057);
   orb(.002,-.302,-.211,.203,.047,.191,0x36b6af,silk,1);
   for(let i=-1;i<=1;i++){
    orb(s*(.15*i-.061),.108,-.302,.082,.063,.169,gold,gilt,1);
    orb(s*(.15*i-.061),.151,-.289,.055,.04,.099,i?mint:coral,silk)
   }
   for(let j=-1;j<=1;j++){
    const x=s*(.297*j-.088),u=.148*j*s,z=-.614+.099*abs(j);
    orb(x,-.146,z+.16,.163,.166,.258,jade,silk,1,.202*s);
    beam(x,-.142,z+.13,x+u*.74,-.259,z-.162,.157,jade,silk,10,.13);
    orb(x+u*.74,-.259,z-.162,.139,.141,.148,mint,silk,1);
    beam(x+u*.74,-.256,z-.156,x+u,-.372,z-.355,.117,pearl,gilt,9,.079);
    beam(x+u,-.372,z-.355,x+u,-.563,z-.437,.079,lemon,gilt,9,.004);
    orb(x+u*.225,-.022,z+.074,.068,.034,.081,gold,gilt,1)
   }
   beam(-.171*s,-.055,0,-.533*s,-.123,-.012,.151,lagoon,silk,9,.116);
   beam(-.533*s,-.123,-.012,-.748*s,-.265,-.171,.115,pearl,gilt,9,.061);
   beam(-.748*s,-.265,-.171,-.763*s,-.423,-.283,.061,lemon,gilt,9,.004)
  },wrist,false);
  limbs.push({frame,shoulder,elbow,wrist,id,s,f})
 }
 vessel();breast();scales();patterns();mane();tail();
 const bodyGeometry=new T.BufferGeometry();
 bodyGeometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
 bodyGeometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
 bodyGeometry.setAttribute('tide',new T.Float32BufferAttribute(effect,2));
 bodyGeometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4));
 bodyGeometry.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));
 bodyGeometry.setIndex(indices);bodyGeometry.computeVertexNormals();
 for(const buffer of [position,color,effect,indices,skinIndex,skinWeight])buffer.length=0;
 const skin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x4d887a,shininess:32});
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
   outgoingLight+=diffuseColor.rgb*(pearlLight+vec3(.104,.183,.185));
   outgoingLight+=vec3(.106,.599,.652)*(tideLight+.288*glancing);
   #include <opaque_fragment>
  `)
 };
 const bones=[],dragon=new T.SkinnedMesh(bodyGeometry,skin);
 dragon.name='澄霄・流光鱗';dragon.frustumCulled=false;
 root.add(dragon);
 for(let i=0;i<=44;i++){
  const bone=new T.Bone();bone.position.z=i;bones.push(bone);dragon.add(bone)
 }
 // Bind before attaching to parent. Three's attached bind mode then applies
 // any parent scaling exactly once, including after the model is shrunk.
 dragon.updateMatrixWorld(true);
 dragon.bind(new T.Skeleton(bones));
 for(const s of sides){limb(s,false);limb(s,true)}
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
  for(const {frame,shoulder,elbow,wrist,id,s,f} of limbs){
   frame.position.copy(points[id]);frame.quaternion.copy(bones[id].quaternion);
   const a=t*1.852+.829*s+(f<0?PI:0),k=1+.558*joy;
   shoulder.rotation.set(-.131*k*cos(a),.206*s*sin(a)*k,s*(.044+.103*k*cos(a+.749)));
   elbow.rotation.set(f*(.179+.217*sin(a+.733)*k),.127*s*sin(a*.73),-.119*s);
   wrist.rotation.set(-.243+.214*sin(a+1.44)*k,-.178*s*cos(a),.146*s*sin(a-.317))
  }
 }
 return {root,animate}
}
