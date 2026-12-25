'use strict';
function buildClockgarden(api){
 const {sin,cos}=Math,sides=[-1,1],half=PI/2,Y=4,bowl=-72.12;
 const ink=0x223954,turquoise=0x237480,copper=0xb26e46,brass=0xe8ad4d,ivory=0xffdfae;
 const pearl=0xfff6d4,fire=0xffb440,sapphire=0x46e5ef,blue=0x256487;
 const moss=0x2b624c,deep=0x145153,wood=0x643a35;
 const green=[0x244b43,0x2f7358,0x5a9153,0x97b644,0xb2cd65];
 const blossom=[0x9245a7,0xbb62cb,0xef9ce8,0xf3bedf,0xffdfec];
 const flower=[0xee6094,0xf594b5,0xffebac,0xffcb51,0xd57bd2];
 function radial(n,fn){for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>fn(i))}
 function wheel(n,fn){for(let i=0;i<n;i++)at(0,0,0,0,()=>fn(i),1,0,i*TAU/n)}
 function disk(x,y,z,r,h,c,m=base,n=16){cyl(x,y,z,r,r,h,c,m,n)}
 function band(x,y,z,r,w,c,m=base,n=32){ring(x,y,z,r,w,c,m,half,0,0,n)}
 function gem(x,y,z,r,c,m=flat,ry=0,rx=0,rz=0,thick=r,long=r){
  const g=cached('garden-gem',()=>new T.OctahedronGeometry());
  b.emit(g,matrix(x,y,z,r,thick,long,rx,ry,rz),c,m)
 }
 function star(x,y,z,r,c=pearl){
  at(x,y,z,0,()=>face([[0,1],[-.17,.18],[-.76,0],[-.17,-.18],[0,-1],[.17,-.18],[.76,0],[.17,.18]],0,c,unlit),r)
 }
 function lamp(x,y,z,s=1){
  at(x,y,z,0,()=>{
   disk(0,.072,0,.31,.14,ink,base,6);
   disk(0,.156,0,.337,.046,brass,base,6);
   orb(0,.436,0,.278,.34,.278,0xffeab7,unlit);
   radial(6,()=>beam(0,.183,.23,0,.71,.23,.024,copper,base,4));
   disk(0,.708,0,.301,.083,brass,base,6);
   cyl(0,.883,0,0,.331,.312,turquoise,base,6);
   gem(0,1.068,0,.067,pearl,unlit,0,0,0,.116)
  },s)
 }
 function barrier(x,z,width,n,vertical=false){
  at(x,Y,z,vertical?half:0,()=>{
   box(0,.129,0,width,.259,.367,sand,stone);
   box(0,.292,0,width,.071,.441,stoneTrim);
   box(0,.907,0,width,.106,.19,ink);
   box(0,.976,0,width,.044,.222,brass);
   for(let i=0;i<=n;i++){
    const u=width*(i/n-.5);
    if(!(i%3)||i===n){
     box(u,.541,0,.393,1.079,.398,stoneTrim);
     box(u,1.051,0,.489,.113,.47,brass);
     box(u,1.149,0,.54,.109,.5,stoneTrim);
     if(!(i%6))lamp(u,1.214,0,.661)
    }else box(u,.602,0,.079,.651,.068,ink);
    if(i===n)continue;
    const m=u+width/n*.5;
    for(const s of sides)box(m+.155*s,.609,0,.073,.754,.082,turquoise,base,0,0,.535*s);
    box(m,.578,0,.173,.173,.116,brass,base,0,0,PI/4)
   }
  });
  wall(x,z,vertical?.366:width,vertical?width:.366,5.14,3.81)
 }
 function square(){
  box(0,3.889,-65,38,.222,24,0xe2c7ab,floor);
  box(0,4.005,-65,38,.023,5.439,0xd2c6b4,floor);
  for(const s of sides){
   barrier(0,-65+s*11.71,37.4,24);
   for(const k of sides)barrier(s*18.7,-65+k*7.665,8.04,6,true);
   for(const [w,c] of [[2.4,copper],[2.48,brass],[2.632,ink]])box(0,4.021,-65+s*w,38,.017,w===2.632?.142:.044,c);
   for(let j=0;j<12;j++){
    const u=4.208+j*1.25;
    for(const k of sides){
     const v=-65+k*2.217;
     box(s*u,4.027,v,.198,.011,.198,turquoise,base,PI/4);
     box(s*u,4.036,v,.113,.018,.113,brass,base,PI/4)
    }
   }
   for(const z of [-69.02,-60.99])for(const x of [8.99,13.12]){
    shadow(s*x,4.004,z,2.31);
   }
  }
  for(const [r,h,c] of [[4.181,.026,copper],[4.06,.036,brass],[3.971,.047,ink],[3.81,.062,turquoise]])
   disk(0,4+h*.5,-65,r,h,c,base,72);
  at(0,4.063,-65,0,()=>{
   plane(0,.004,0,7.542,7.542,0xffffff,rose,0,-half);
   radial(60,i=>box(0,.012,3.895,i%5?.044:.088,.019,i%5?.1:.29,i%5?ivory:brass))
  })
 }
 const sandTime={value:0},reversal={value:0},full={value:.39};
 let stopped=0,tilt=0,flip=0,receding=0;
 function hourglass(){
  const pivot=10.19;
  batch('時漏庭園・十二辰輪',()=>at(0,Y,bowl,0,()=>{
   shadow(0,.005,0,9.4);
   for(const [r,y,h,c] of [[3.621,.12,.24,copper],[3.57,.312,.188,ivory],[3.43,.547,.338,ink],[3.58,.739,.09,brass],[3.66,.833,.124,stoneTrim],[3.293,.914,.053,0x2f878d],[1.52,1.021,.412,ink],[1.671,1.271,.132,brass]])
    disk(0,y,0,r,h,c,c===0x2f878d?unlit:base,48);
   radial(32,j=>{
    box(0,.547,3.421,.192,.19,.069,brass,base,0,0,PI/4);
    if(j%4===2){
     cyl(0,.963,3.198,.161,.271,.353,turquoise,base,6);
     disk(0,1.161,3.194,.173,.089,brass,base,6)
    }
   });
   at(0,pivot-Y,0,0,()=>{
    for(const [r,t,c,m] of [[4.686,.071,brass,base],[4.538,.081,ink,base],[4.481,.029,sapphire,unlit]])
     ring(0,0,-.17,r,t,c,m,0,0,0,60);
    wheel(48,j=>{
     const large=!(j%4);
     box(0,4.584,-.069,large?.128:.041,large?.589:.226,.126,brass);
     if(large){
      box(0,4.873,-.049,.398,.398,.168,turquoise,base,0,0,PI/4);
      box(0,4.873,.067,.294,.294,.068,brass,base,0,0,PI/4);
      star(0,4.873,.145,.24);
      gem(0,4.169,-.101,.108,ivory,unlit,0,0,0,.198);
     }
    });
    for(const s of sides){
     beam(.061*s,0,0,3.41*s,0,0,.081,brass);
     beam(2.32*s,0,0,3.409*s,0,0,.177,ink);
     for(const r of [2.33,2.59,3.31])beam(s*r,0,0,s*(r+.109),0,0,.236,brass,base,10);
     ring(s*3.179,0,.09,.691,.116,brass,base,0,0,0,24);
     cyl(3.179*s,0,.011,.633,.633,.327,turquoise,base,16,half);
     star(3.179*s,0,.251,.482);
     for(const d of sides){
      beam(3.217*s,-.56,d*.1,2.816*s,-5.316,d*.454,.187,turquoise);
      beam(3.098*s,-.661,d*.324,2.818*s,-5.316,d*.618,.063,brass)
     }
     for(const h of [.769,1.113,4.42,4.99]){
      const x=s*(3.274-.087*h);
      box(x,-h,0,.676,.186,.182*h+.612,brass)
     }
     for(const h of [1.43,2.66,3.89]){
      const x=s*(3.245-.079*h),d=.266+.067*h;
      box(x,-h,d,.396,.396,.139,turquoise,base,0,0,.785);
      gem(x,-h,d+.074,.121,sapphire,unlit,0,0,0,.213)
     }
     disk(s*2.793,-5.219,0,.639,.486,ink,base,8);
     disk(s*2.793,-4.9,0,.69,.146,brass,base,8);
     beam(s*3.13,.598,-.076,3.72*s,2.624,-.162,.096,brass);
     beam(s*3.13,.598,-.076,s*2.34,2.937,-.16,.038,brass);
     ring(s*3.109,1.811,-.077,.339,.042,brass,base,0,0,0,18);
     star(s*3.109,1.811,0,.291)
    }
    star(0,5.61,-.097,.692);
    ring(0,5.61,-.103,.421,.046,brass,base,0,0,0,18);
    glow(0,5.59,.067,4.2,fire,.68);glow(0,0,.181,4.6,fire,.82)
   });
   plane(0,.557,3.516,1.393,.286,0xffffff,brassSign('時漏庭園'))
  }),scene,false);
  obstacle(0,bowl,3.647,5.13,3.76);
  for(const s of sides)obstacle(3*s,bowl,.611,10.52,4.7);
  const frame=batch('時漏庭園・鎏金漏刻',()=>{
   for(const s of sides){
    for(const [r,y,h,c] of [[1.896,3.541,.167,brass],[2.015,3.678,.149,ink],[2.084,3.816,.154,brass],[1.944,3.94,.136,turquoise],[1.672,4.029,.104,copper]])
     disk(0,s*y,0,r,h,c,base,32);
    band(0,s*3.342,0,1.762,.039,pearl,unlit);
    radial(24,j=>{
     box(0,s*3.666,2.033,.154,.155,.093,j%3===0?pearl:brass,j%3===0?unlit:base,0,0,.785);
     if(j%3===0){
      gem(0,s*3.289,1.794,.117,brass,base,0,0,0,.339);
      gem(0,s*3.299,1.872,.076,sapphire,unlit,0,0,0,.174)
     }
    })
   }
   for(const y of [-.209,.209])band(0,y,0,.245,.078,brass,base,16);
   for(const a of [0,PI])at(0,0,0,a,()=>{
    ring(0,0,.305,.411,.041,brass,base,0,0,0,16);
    star(0,0,.348,.338)
   })
  },scene,false);
  frame.position.set(0,pivot,bowl);
  const radius=y=>.161+1.609*(clamp(Math.abs(y)*.361,0,1)**2*(3-2*clamp(Math.abs(y)*.361,0,1)));
  const curve=[];for(let j=-18;j<=18;j++)curve.push(new T.Vector2(radius(j*.195),j*.195));
  const shell=new T.Mesh(new T.LatheGeometry(curve,48),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{reversal},
   vertexShader:`
    varying vec3 view,norm;varying vec2 p;
    void main(){
     p=uv;norm=normalize(normalMatrix*normal);
     vec4 loc=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*loc;view=-loc.xyz;
    }`,
   fragmentShader:`
    varying vec3 view,norm;varying vec2 p;uniform float reversal;
    void main(){
     vec3 n=normalize(norm),v=normalize(view);
     float edge=pow(max(0.,1.-abs(dot(n,v))),2.5);
     float streak=max(.0,sin(19.*p.x+2.06*p.y));
     float sheen=pow(streak,33.)*.54+pow(streak,128.)*.26;
     vec3 cyan=mix(vec3(.087,.568,.86),vec3(.633,.44,.93),reversal);
     vec3 col=mix(cyan,vec3(.88,.99,1.),max(edge,sheen));
     gl_FragColor=vec4(col,.141+.69*edge+.306*sheen);
     #include <colorspace_fragment>
    }`
  }));
  shell.renderOrder=3;frame.add(shell);
  const sandHeight={value:1},verts=[],faces=[];
  // The chamber profile follows the glass. At either end the last ring
  // narrows to one point and makes a small dune over the receiving pile.
  for(const s of sides){
   const offset=verts.length/3;
   for(let j=0;j<=17;j++){
    for(let k=0;k<36;k++){
     verts.push(k/36,j/17,s);
     if(j===17)continue;
     const a=offset+j*36+k,b=offset+j*36+(k+1)%36;
     faces.push(a,b,a+36,b,b+36,a+36)
    }
   }
  }
  const sandGeo=new T.BufferGeometry();sandGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));sandGeo.setIndex(faces);
  sandGeo.boundingSphere=new T.Sphere(V(0,0,0),4.27);
  const grains=new T.Mesh(sandGeo,new T.ShaderMaterial({
   uniforms:{sandTime,reversal,full,sandHeight},side:T.DoubleSide,
   vertexShader:`
    varying vec3 point;uniform float full,sandHeight;
    void main(){
     float a=position.x*6.283185307,j=position.y*17.,s=position.z;
     float upper=smoothstep(-.57,.57,sandHeight*s);
     float quantity=s>0.?1.-full:full;
     float lo=mix(3.411-.22-2.1*quantity,.057,upper);
     float hi=mix(3.494,1.21+2.247*quantity,upper);
     float h=mix(lo,hi,clamp((j-1.)/15.,0.,1.));
     float r=.12+1.604*smoothstep(0.,2.77,h);
     if(j<.5){r=0.;h-=(1.-upper)*.542;}
     if(j>16.5){r=0.;h-=upper*.224;}
     point=vec3(r*sin(a),s*h,r*cos(a));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
    }`,
   fragmentShader:noiseGLSL+`
    varying vec3 point;uniform float sandTime,reversal;
    void main(){
     float shimmer=hash(floor((point.xy+point.z*.412)*59.));
     float phase=.5+.5*sin(point.y*8.92+2.*point.x+.87*sandTime);
     vec3 color=mix(vec3(1.,.329,.022),vec3(1.,.817,.183),phase);
     color=mix(color,vec3(.128,.928,.952),reversal);
     float shade=.42+.56*smoothstep(-1.5,.9,point.z-.428*point.x);
     color*=shade*(.76+.48*shimmer);
     color+=vec3(1.,.82,.39)*smoothstep(.938,.991,shimmer)*(.63+.37*sin(sandTime*4.+point.x));
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
    }`
  }));
  frame.add(grains);
  const sandFlow=batch('時漏庭園・星沙',()=>{
   disk(0,0,0,.058,6.13,0xffdb72,unlit,7);
   for(let j=0;j<64;j++)gem(rand(-.087,.087),rand(-2.97,2.97),rand(-.087,.087),.024,pearl,unlit,0,0,0,.087)
  },frame,false);
  return (amount,angle)=>{
   frame.rotation.x=angle;sandHeight.value=cos(angle);
   full.value=clamp(amount,.063,.937);sandFlow.rotation.y=sandTime.value*5;
   sandFlow.scale.y=.455;
   sandFlow.position.y=-1.278*cos(angle)
  }
 }

 // A folded leaf is four triangles. Flowers use radial folds so each little
 // cinquefoil keeps a legible silhouette without many separate petals.
 function botany(){
  const leafMesh=new T.BufferGeometry(),petalMesh=new T.BufferGeometry();
  leafMesh.setAttribute('position',new T.Float32BufferAttribute([0,.14,-.53,-.284,0,0,.28,0,0,0,.16,0,0,.4,.77],3));
  leafMesh.setIndex([0,1,3,0,3,2,3,1,4,2,3,4]);leafMesh.computeVertexNormals();
  const bloom=[],faces=[];
  bloom.push(0,0,0);
  for(let i=0;i<5;i++){
   const a=TAU*i/5;
   for(const [d,r,h] of [[-.628,.48,.09],[-.287,.922,.36],[0,1.037,.247],[.287,.922,.36]])bloom.push(sin(a+d)*r,h,cos(a+d)*r);
   for(let j=0;j<4;j++){
    const k=i*4+j;
    faces.push(0,k+1,(k+1)%20+1)
   }
  }
  petalMesh.setAttribute('position',new T.Float32BufferAttribute(bloom,3));petalMesh.setIndex(faces);petalMesh.computeVertexNormals();
  function leaf(x,y,z,w,c,a,h=0){
   b.emit(leafMesh,matrix(x,y,z,w,w,w,h,a,rand(-.41,.41)),c,dark)
  }
  function rose(x,y,z,w,c){
   const a=rand(0,TAU);
   at(x,y,z,a,()=>{
    b.emit(petalMesh,matrix(0,0,0,w,w,w,0,0,0),c,dark);
    gem(0,w*.117,0,.312*w,0xffda67,unlit)
   },1,rand(.17,1.003))
  }
  function tassels(x,y,z,len,colors){
   const a=rand(0,TAU),dx=.079*sin(a),dz=.076*cos(a);
   plane(x,y-len*.399,z,.022,len*.971,0x506941,dark,a);
   for(let j=0;j<6;j++){
    const r=rand(.086,.153)*(1-j*.094);
    gem(x+dx*cos(j*3),y-j*len*.166,z+dz*sin(j*2.81),r*1.248,colors[Math.floor(j*.82)],flat,a,.157,j*.17,r*1.97,r*1.309)
   }
   leaf(x,y+.1,z,.45,pick(green),a,.442)
  }
  function shrub(x,y,z,w,c){
   for(let i=0;i<5;i++){
    const a=i*2.4,d=rand(.12,.42)*w,r=w*rand(.31,.47);
    const u=x+sin(a)*d,v=z+cos(a)*d,h=y+rand(.12,.29)*w;
    orb(u,h,v,r,r*.71,r*.81,c?c:pick(green),flat,0,a);
    leaf(u+.21*r,h+r*.38,v,.46*w,pick(green),a,rand(-.71,.27))
   }
  }
  function tree(x,z,s,winter){
   const petals=winter?[0xc53671,0xdc5993,0xeb8ac6,0xffc9cc,0xffecd7]:[0x5c418b,0x9055b4,0xb58ae3,0xefabe4,0xffc4ef];
   at(x,Y,z,rand(-.362,.362),()=>{
    shadow(0,.003,0,5.98);
    disk(0,.219,0,1.852,.446,copper,base,12);
    disk(0,.434,0,1.94,.14,stoneTrim,base,12);
    disk(0,.559,0,1.782,.136,moss,base,12);
    beam(0,.4,0,.29,2.806,.137,.397,wood,base,8,.271);
    beam(.29,2.806,.137,-.468,4.12,.033,.292,wood,base,7,.215);
    beam(-.468,4.12,.033,.127,6.33,.174,.213,wood,base,6,.075);
    for(let i=0;i<9;i++){
     const a=i*TAU/9,r=rand(1.47,2.342),h=rand(4.085,5.89),x=sin(a)*r,z=cos(a)*r;
     beam(0,.59,0,.77*sin(a),.61,.77*cos(a),.23,wood,base,5,.052);
     beam(-.042,2.504+rand(0,1.223),0,.569*x,h-.697,.56*z,.148,wood,base,6,.093);
     beam(.569*x,h-.697,.56*z,x,h,z,.105,wood,base,5,.019);
     for(let j=0;j<4;j++){
      const u=rand(.738,1.179),w=rand(.662,1.219);
      orb(x*u+rand(-.623,.562),h+j*.311,z*u,w,w*.635,w*.906,j===0?pick([moss,deep,0x487950]):petals[j],flat,0,a)
     }
     for(let j=0;j<3;j++)tassels(x+rand(-.821,.619),h+.162,z+rand(-.922,.721),rand(.924,2.391),petals);
     plane(x,h-.8,z,.017,1.72,brass,dark,a);
     gem(x,h-1.7,z,.081,0xffd78b,unlit,0,0,0,.197);
    }
    for(let j=0;j<16;j++){
     const a=rand(0,TAU),r=rand(.17,1.559);
     orb(sin(a)*r,rand(6.28,7.121),cos(a)*r,1.267,.918,1.128,pick(petals.slice(1)),flat,0,a)
    }
    radial(12,i=>{
     const h=rand(.89,1.19);
     orb(0,.786,1.314,.528,.411,.441,pick(green),flat,0,i);
     rose(0,h,1.49,.232,pick(flower));
     leaf(0,h,1.41,.652,pick(green),rand(.24,1.5))
    })
   },s);
   obstacle(x,z,s*1.86,5.018);obstacle(x,z,s*.444,10.4)
  }
  function flowerBed(x,z,s){
   at(x,Y,z,0,()=>{
    shadow(0,.034,0,4.71);
    disk(0,.211,0,1.352,.423,0xc4876c,base,10);
    disk(0,.434,0,1.421,.109,ivory,base,10);
    disk(0,.541,0,1.266,.154,deep,base,10);
    for(let i=0;i<10;i++){
     const a=TAU*i/10;
     shrub(sin(a)*.79,.633,cos(a)*.79,.743);
     for(let j=0;j<3;j++){
      const phi=a-.18*j,r=rand(.741,1.152);
      rose(sin(phi)*r,.93+rand(.028,.242),cos(phi)*r,rand(.136,.222),pick(flower));
      leaf(sin(phi),1.003,cos(phi),rand(.36,.51),pick(green),phi)
     }
    }
    for(let j=0;j<12;j++){
     const a=rand(0,TAU),r=rand(.253,.619),x=r*sin(a),z=r*cos(a),h=rand(1.42,2.068);
     beam(x,.54,z,x,h,z,.021,moss,base,4);
     for(let k=0;k<5;k++)gem(x,h-k*.157,z,.084+.021*k,blossom[4-k],flat,a,.171*k,.297,.148+.014*k);
     leaf(x,1.246,z,.742,pick(green),a,-.867)
    }
   },s);
   obstacle(x,z,1.392*s,Y+1.69*s)
  }
  function seat(x,z,a){
   at(x,Y,z,a,()=>{
    shadow(0,.003,0,4.914,2.079);
    for(const s of sides){
     for(const k of sides)box(s*1.176,.307,k*.272,.102,.614,.111,turquoise);
     box(s*1.176,.79,-.321,.133,1.12,.137,ink);
     gem(s*1.176,1.369,-.321,.113,brass,base,0,0,0,.12);
     box(s*1.176,.834,.05,.142,.071,.83,brass);
     beam(s*1.176,.44,.24,s*1.176,.81,.341,.061,turquoise)
    }
    for(let j=0;j<3;j++){
     box(0,.596,j*.233-.217,2.871,.08,.208,0x90523f);
     box(0,.771+j*.184,-.351,2.882,.151,.089,0x90523f)
    }
    for(let j=-2;j<=2;j++)star(j*.448,1.122,-.293,j?.085:.148)
   });
   wall(x,z,2.89,.876,5.387)
  }
  function canopy(x){
   const r=4.016;
   for(const s of sides){
    const z=-65+s*r;
    const xx=x;
    at(xx,Y,z,0,()=>{
     box(0,.292,0,.854,.584,.854,stoneTrim);
     disk(0,.635,0,.531,.151,brass,base,8);
     cyl(0,2.004,0,.227,.346,2.698,0x4c766b,base,8);
     for(const h of [.8,1.009,3.17,3.384])disk(0,h,0,.366,.117,brass,base,8);
     for(let i=0;i<13;i++){
      const a=.901*i,h=.792+.193*i;
      leaf(.297*sin(a),h,.297*cos(a),.52,pick(green),a,-.36);
      if(!(i%3))rose(.342*sin(a),h+.126,.342*cos(a),.168,pick(flower))
     }
    });
    obstacle(xx,z,.493,7.22)
   }
   at(x,Y,-65,half,()=>{
    for(let i=0;i<18;i++){
     const a=PI*i/18,b=PI*(i+1)/18;
     const point=(a,r)=>[r*cos(a),3.394+r*.707*sin(a),0];
     beam(...point(a,r),...point(b,r),.213,turquoise,base,6);
     beam(...point(a,r-.306),...point(b,r-.306),.053,brass,base,5);
     const xx=r*cos(a),h=3.506+r*.707*sin(a);
     for(let j=0;j<2;j++){
      orb(xx+rand(-.227,.281),h+rand(-.28,.26),rand(-.292,.317),.33,.367,.462,pick(green),flat,0,a);
      leaf(xx,h+.092,rand(-.42,.45),.559,pick(green),a);
      rose(xx+rand(-.138,.12),h+.267,rand(-.329,.338),rand(.174,.265),pick(flower));
      if(i>2&&i<16&&j===0)tassels(xx,h-.098,rand(-.57,.57),rand(.617,1.798),blossom)
     }
    }
    gem(0,5.531,0,.147,pearl,unlit,0,0,0,.396)
   })
  }
  for(const s of sides){
   tree(s*7.799,-73.301,1.086,false);
   tree(s*12.36,-57.106,.906,true);
   flowerBed(5.54*s,-69.79,.983);
   flowerBed(15.983*s,-70.62,1.186);
   flowerBed(16.069*s,-59.319,1.102);
   flowerBed(6.767*s,-59.111,1.166);
   seat(s*3.174,-55.742,0);
   seat(s*12.281,-75.342,0);
   for(const x of [8.99,13.12])canopy(x*s);
   for(let i=0;i<=10;i++){
    const a=PI*i/10,z=-65+4.018*cos(a),h=7.398+2.843*sin(a);
    beam(s*8.967,h,z,13.14*s,h,z,.073,brass,base,6);
    for(let k=0;k<4;k++){
     const xx=s*(9.13+k*1.114),c=pick([moss,deep,0x789141]);
     orb(xx,h+.076,z,.847,.353,.522,c,flat,0,a);
     leaf(xx,h+.157,z,.623,pick(green),a);
     if(i!==0&&i!==10)tassels(xx,h,z,rand(.41,1.45),blossom)
    }
   }
   for(let j=0;j<83;j++){
    const x=s*rand(4.23,18.17),z=-65+pick(sides)*rand(1.721,9.741);
    gem(x,4.061,z,.082,pick(flower),flat,rand(-1,2),0,0,.022,.039);
   }
  }
  leafMesh.dispose();petalMesh.dispose()
 }

 function tide(){
  const jets=8,steps=29,count=jets*steps;
  const drops=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),count);
  drops.name='時漏庭園・逆流泉';scene.add(drops);
  drops.boundingSphere=new T.Sphere(V(0,7,bowl),7);
  for(let i=0;i<count;i++)drops.setColorAt(i,tint(i%3===0?0xecffff:i%2?0x6cfaef:0x69ceff));
  const water=batch('時漏庭園・漣漪',()=>{
   for(let i=0;i<jets;i++)at(0,4.948,bowl,(i+.5)*TAU/jets,()=>{
    band(0,0,2.224,.28,.021,0x9bf9ff,unlit,14);
    band(0,.006,2.224,.389,.014,0x6ebad8,unlit,14);
    for(let j=0;j<9;j++){
     gem(rand(-.27,.27),rand(.019,.224),2.224+rand(-.22,.22),rand(.012,.043),0xeaffff,unlit)
    }
   })
  },scene,false);
  const petals=new T.BufferGeometry();
  petals.setAttribute('position',new T.Float32BufferAttribute([0,-.14,0,-.67,.12,0,-.333,.31,-.923,.433,.16,-.823,.728,.023,.263,.074,.227,.972],3));
  petals.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,1]);petals.computeVertexNormals();
  const leafCount=357;
  const leaves=new T.InstancedMesh(petals,new T.MeshBasicMaterial({side:T.DoubleSide}),leafCount);
  leaves.name='時漏庭園・洄游花雨';leaves.boundingSphere=new T.Sphere(V(0,10,-65),25);scene.add(leaves);
  const data=[];
  for(let i=0;i<leafCount;i++){
   const x=rand(-16.7,16.7),z=rand(-74.42,-55.17);
   leaves.setColorAt(i,tint(pick([0xf8c3e7,0xffd380,0xdd88e7,0xfff8d5,0xeb8ea0])));
   data.push([x,z,rand(0,1),rand(.084,.199),rand(.037,.105)])
  }
  const trails=[];
  for(let j=0;j<230;j++)trails.push(rand(-.17,.17),rand(-.11,.11),rand(-.22,.22));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(trails,3));
  geo.boundingSphere=new T.Sphere(V(0,10,bowl),8.46);
  const fireflies=new T.Points(geo,new T.PointsMaterial({map:halo,size:.477,color:0xffdc74,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  fireflies.name='時漏庭園・流金';scene.add(fireflies);
  const fract=x=>x-Math.floor(x);
  return t=>{
   const power=reversal.value;
   water.position.y=.012+.009*sin(t*5.27);
   for(let j=0;j<jets;j++){
    const a=(j+.5)*TAU/jets;
    for(let n=0;n<steps;n++){
     const u=fract(t*.72+n/steps+j*.417),r=3.196-.98*u;
     const h=Y+1.19-.229*u+4*u*(1-u)*(1.1+.251*(j%2)+1.96*power),w=.029+.024*sin(u*17.41+j)**2;
     const angle=-Math.atan2(.98,(4-8*u)*(1.1+.251*(j%2)+1.96*power)-.229);
     drops.setMatrixAt(j*steps+n,matrix(sin(a)*r,h,bowl+cos(a)*r,w,.074+.074*Math.abs(2*u-1),w,angle,a,0))
    }
   }
   drops.instanceMatrix.needsUpdate=true;
   for(let i=0;i<leafCount;i++){
    const [x,z,seed,v,size]=data[i],u=fract(seed+t*v),a=TAU*seed+.53*t;
    const w=clamp(Math.min(u,1-u)*5,0,1)*size*(1+.31*power);
    leaves.setMatrixAt(i,matrix(x+1.05*sin(a),4.1+(1-u)*(7.64+4.74*power),z+.99*cos(a),w,w,w,a*1.67,seed+t*1.73,a*1.433))
   }
   leaves.instanceMatrix.needsUpdate=true;
   const pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const u=fract(i*.89617-.11*t),a=u*TAU*2+i*2.91;
    const radius=2.132+.6*cos(9*i)+.671*sin(PI*u)+1.744*power;
    pos.setXYZ(i,radius*sin(a),4.914+u*10.89,bowl+radius*cos(a))
   }
   pos.needsUpdate=true;
   fireflies.material.opacity=.26+.67*power
  }
 }
 function dial(){
  const x=0,z=-55.784;
  batch('時漏庭園・日晷',()=>at(x,Y,z,PI,()=>{
   shadow(0,.012,0,4.77);
   disk(0,.097,0,1.096,.192,copper,base,12);
   disk(0,.219,0,1.009,.065,stoneTrim,base,12);
   cyl(0,.664,0,.331,.732,.871,turquoise,base,12);
   for(const [r,h,c] of [[.766,.313,brass],[.513,.954,brass],[.681,1.047,ink],[.767,1.191,brass]])disk(0,h,0,r,.093,c,base,12);
   radial(8,()=>{
    gem(0,.631,.553,.098,ivory,base,0,-.396,0,.29);
    gem(0,.633,.581,.051,sapphire,unlit,0,-.396,0,.139)
   });
   at(0,1.355,0,0,()=>{
    disk(0,0,0,1.037,.136,ink,base,32);
    band(0,.046,0,1.043,.057,brass);
    plane(0,.071,0,2.026,2.026,0xffffff,rose,0,-half);
    radial(24,j=>{
     box(0,.106,.926,.036,.04,j%3?.131:.242,pearl,unlit);
     if(!(j%3))gem(0,.138,.97,.061,brass)
    });
    for(const s of sides)at(0,.114,s*.036,0,()=>{
     face([[-.654,0],[0,.809],[.254,.146],[.727,0]],0,brass,dark);
     star(.003,.338,s*.011,.128)
    });
    gem(0,.982,0,.102,sapphire,unlit,0,0,0,.248);
    glow(0,1.007,0,1.88,sapphire,.56)
   },1,.261)
  }),scene,false);
  obstacle(x,z,1.081,5.921);
  api.action({x,z,y:6.6,r:3.21,label:()=>stopped>0?'讓時光繼續前行':'輕觸日晷，留住這一瞬',
   run(){
    if(stopped>0){stopped=0;api.say('沙漏開始流動了。');return}
    stopped=24;api.burst(x,6.07,z,0x7fffea);
    api.say('庭園的花雨和泉水會停留二十四秒。再碰一次日晷，就能讓時光繼續。',5800)
   }
  })
 }
 function flourish(){
  const wreath=batch('時漏庭園・星軌',()=>{
   wheel(6,j=>{
    const size=j%2?.19:.293;
    gem(0,5.13,0,size,brass,base,0,0,0,size*1.64);
    gem(0,5.13,.104,size*.779,sapphire,unlit,0,0,0,size*1.34);
    for(let i=1;i<=8;i++){
     const a=.041*i;
     gem(5.104*sin(a),5.104*cos(a),.073,.047*(1-i/11),pearl,unlit)
    }
   })
  },scene,false);
  wreath.position.set(0,10.19,bowl+.163);
  // Individual wings fold about the body. Each butterfly follows its own
  // orbit, all sharing the same reversible garden clock.
  const wings=new T.BufferGeometry();
  const p=[],idx=[];
  for(const s of sides){
   const j=p.length/3;
   p.push(0,0,.268,.428*s,.034,.552,.896*s,.027,.614,.748*s,.008,.064,.534*s,.018,-.069,.608*s,.048,-.553,.243*s,.084,-.417,0,0,-.25);
   idx.push(j,j+1,j+2,j,j+2,j+3,j,j+3,j+4,j,j+4,j+7,j+4,j+5,j+6,j+4,j+6,j+7)
  }
  wings.setAttribute('position',new T.Float32BufferAttribute(p,3));wings.setIndex(idx);
  const swarm=new T.InstancedMesh(wings,new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{sandTime,reversal},
   vertexShader:`
    uniform float sandTime,reversal;varying vec2 v;
    void main(){
     vec3 p=position;
     float flap=sin(sandTime*10.3+instanceMatrix[3].x*.61);
     float theta=flap*.81+.23;
     p.y+=abs(p.x)*sin(theta);
     p.x*=cos(theta);
     v=position.xz;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec2 v;uniform float reversal;
    void main(){
     float stripe=sin(13.*v.x+v.y*7.);
     float rim=smoothstep(.33,.88,length(v));
     vec3 c=mix(vec3(1.,.224,.043),vec3(.012,.88,.959),reversal);
     c=mix(c,vec3(1.,.85,.366),.17+.56*rim);
     if(length(v)>.43&&stripe>.91)c=vec3(1.);
     if(abs(v.x)<.056)c=vec3(.074,.063,.141);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`
  }),42);
  swarm.name='時漏庭園・琥珀蝶';swarm.boundingSphere=new T.Sphere(V(0,8,-65),22);scene.add(swarm);
  return t=>{
   const f=reversal.value;
   wreath.rotation.z=.17*t;wreath.visible=f>.01;wreath.scale.setScalar(.927+.163*f);
   for(let i=0;i<swarm.count;i++){
    const a=t*(.42+sin(i*1.33)*.163)+i*2.33,h=.28+.067*cos(i*.95);
    const r=3.417+.598*sin(i*1.87+t*.52);
    const u=Math.abs(i%7)/7;
    const x=i<14?sin(a)*r:(i%2?-1:1)*(8.67+4*cos(a));
    const z=i<14?bowl+r*cos(a):-65+6.298*sin(a+i);
    const y=5.207+.746*cos(1.983*t+i)+u*(i<14?5.18:3.281)+f*(i<14?4.62:2.23);
    swarm.setMatrixAt(i,matrix(x,y,z,h,h,h,.524*sin(a),a+half,.419*cos(a)))
   }
   swarm.instanceMatrix.needsUpdate=true
  }
 }

 function build(){
  batch('時漏庭園・花鐘臺',square,scene,false);
  batch('時漏庭園・紫藤小徑',botany,scene,false);
  const move=hourglass(),water=tide(),wings=flourish();
  let amount=.26;
  api.action({x:0,z:-68.525,y:6.03,r:4.77,
   label:()=>stopped>0?'喚醒沙漏':flip>0?'星沙正在翻轉':receding>0?'再翻轉一次沙漏':'翻轉沙漏，讓花雨倒流',
   run(){
    if(stopped>0){stopped=0;api.say('沙漏開始流動了。');return}
    if(flip>0)return;
    flip=2.22;receding=22;
    api.burst(0,8.223,bowl+2.754,sapphire);
    api.say('水珠向上飛，花瓣回到枝頭。走到城堡那側的日晷前，還能讓它們停在半空。',5700)
   }
  });
  dial();
  api.tick((t,dt)=>{
   if(stopped>0){stopped=Math.max(0,stopped-dt);return}
   const back=receding>0;
   receding=Math.max(0,receding-dt);
   reversal.value=clamp(reversal.value+(back?dt:-dt)*.846,0,1);
   sandTime.value+=dt*(back?-1.646:1);
   if(flip<=0){
    amount+=dt*(tilt?-1:1)/57;
    if(tilt?amount<.086:amount>.914)flip=2.22
   }
   let angle=tilt*PI;
   if(flip>0){
    flip=Math.max(0,flip-dt);
    const q=1-flip/2.22;angle+=PI*q*q*(3-2*q);
    if(flip===0)tilt=1-tilt
   }
   move(amount,angle);
   if(Math.abs(camera.position.z+65)<53||Math.abs(player.z+65)<42){
    water(sandTime.value);wings(sandTime.value)
   }
  });
  move(amount,0);water(0);wings(0)
 }
 build()
}

