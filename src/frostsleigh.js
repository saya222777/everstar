'use strict';
function buildFrostSleigh(api){
 const {sin,cos}=Math,both=[-1,1],half=PI/2;
 const red=0xe12835,berry=0xb41532,wine=0x72192c,plum=0x401c36,wood=0x773637;
 const gold=0xf4b446,lemon=0xffdf86,brass=0xb96a2d,cream=0xffedc5,snow=0xfff7e8;
 const teal=0x097975,pine=0x104b53,green=0x228455,aqua=0x93ffdc,ice=0xc3f5ff;
 const pink=0xff9d9c,amber=0xffb633,ginger=0xc67342,espresso=0x381e32,leaf=0x46b28a;
 const lacquer=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:32,specular:0x663333,emissive:0x190108});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:41,specular:0xffda86,emissive:0x4a2300});
 const coat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:18,specular:0x32252b,emissive:0x1c0a04});
 const root=new T.Group();root.name='星鈴雪橇';scene.add(root);
 function group(name,parent,x,y,z){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function light(parent,x,y,z,size,hue,intensity){
  const lamp=new T.Sprite(new T.SpriteMaterial({map:halo,color:hue,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:intensity}));
  lamp.position.set(x,y,z);lamp.scale.setScalar(size);parent.add(lamp);return lamp
 }
 const mix=(c,h,k)=>tint(c).clone().lerp(tint(h),clamp(k,0,1));
 function oval(x,y,z,w,h,d,c,m=coat,ry=0,rx=0,rz=0){
  const k=Math.max(w,h,d)>.269?14:Math.max(w,h,d)>.086?10:7;
  const geo=cached('sleigh-oval'+k,()=>new T.SphereGeometry(1,k,Math.ceil(k*.636)));
  b.emit(geo,matrix(x,y,z,w,h,d,rx,ry,rz),c,m)
 }
 function disk(x,y,z,r,h,c,m=metal,n=18){cyl(x,y,z,r,r,h,c,m,n,half)}
 function bead(x,y,z,r,c,m=metal){orb(x,y,z,r,r,r,c,m,1)}
 function hoop(x,y,z,r,t,c,m=metal,n=16){ring(x,y,z,r,t,c,m,half,0,0,n)}
 function spokes(n,fn){
  for(let i=0;i<n;i++)at(0,0,0,0,()=>fn(i),1,0,TAU*i/n)
 }
 function star(x,y,z,r,c=cream){
  const p=[];for(let i=0;i<10;i++){const a=i*TAU/10,d=i%2?.465:1;p.push([x+r*d*sin(a),y+r*d*cos(a)])}
  face(p,z,c,unlit)
 }
 function flake(x,y,z,r,c){
  at(x,y,z,0,()=>{
   spokes(6,()=>{
    face([[-.079,.046],[-.046,.937],[0,1],[.046,.937],[.079,.046]],0,c,unlit);
    for(const s of both)face([[0,.438],[s*.281,.701],[s*.29,.826],[0,.571]],0,c,unlit);
    face([[0,.784],[-.079,.938],[0,1.106],[.079,.938]],0,c,unlit)
   });
   ring(0,0,.009,.242,.039,c,unlit,0,0,0,14);star(0,0,.04,.183)
  },r)
 }
 // Swept, variably tapered sections are used for the carved gilt runners,
 // the velvet bodywork trim, and the animal silhouettes.
 function curve(path){return new T.CatmullRomCurve3(path.map(([x,y,z])=>V(x,y,z)))}
 function mesh(coords,idx,c,m,colors){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(idx);g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);
  if(colors){
   const attr=b.parts.get(m).color,base=attr.length-colors.length;
   for(let i=0;i<colors.length;i++)attr[base+i]=colors[i]
  }
  g.dispose()
 }
 function line(path,r,c,m=metal,n=6,k=0,axis=null,shade=null){
  const route=curve(path),verts=[],idx=[],colors=shade?[]:null;
  k=k||Math.max(4,(path.length-1)*3);
  const frames=axis?null:route.computeFrenetFrames(k,false);
  const weights=Array.isArray(r)?r:null;
  const widths=weights?weights:[r,r];
  for(let j=0;j<=k;j++){
   const u=j/k,f=u*(widths.length-1),i=Math.min(widths.length-2,Math.floor(f));
   const q=f-i,w=widths[i]*(1-q)+widths[i+1]*q;
   const p=route.getPoint(u),t=route.getTangent(u);
   const normal=axis?V().crossVectors(axis,t).normalize():frames.binormals[j];
   const lateral=V().crossVectors(t,normal).normalize();
   const interp=(a,b)=>a*(1-q)+b*q;
   const h=(path[i]?.[4]&&path[i+1]?.[4])?interp(path[i][4],path[i+1][4]):w;
   for(let v=0;v<n;v++){
    const a=TAU*v/n;
    const pt=p.clone().addScaledVector(lateral,w*cos(a)).addScaledVector(normal,h*sin(a));
    verts.push(pt.x,pt.y,pt.z);
    if(shade){const tone=tint(shade(u,cos(a),sin(a)));colors.push(tone.r,tone.g,tone.b)}
    if(j){
     const l=j*n+v,o=j*n+(v+1)%n;
     idx.push(l-n,o-n,l,l,o-n,o)
    }
   }
  }
  mesh(verts,idx,c,m,colors)
 }
 function patch(left,right,n,c,m){
  const a=curve(left),d=curve(right),coords=[],idx=[];
  for(let j=0;j<=n;j++){
   const v=j/n,k=j*2;
   coords.push(...a.getPoint(v).toArray(),...d.getPoint(v).toArray());
   if(j<n)idx.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  mesh(coords,idx,c,m)
 }
 function bell(x,y,z,r){
  at(x,y,z,0,()=>{
   cyl(0,.016,0,.114,.175,.274,gold,metal,12);
   hoop(0,-.106,0,.174,.027,lemon);
   oval(0,.132,0,.116,.102,.116,gold,metal);
   hoop(0,.106,0,.121,.013,brass);
   bead(0,-.158,0,.071,lemon,unlit)
  },r)
 }
 function holly(x,y,z,scale=1,angle=0){
  at(x,y,z,0,()=>{
   for(const s of both)at(0,0,0,0,()=>{
    face([[0,0],[.152,.127],[.126,.296],[.306,.341],[.311,.501],[.551,.661],[.552,.399],[.469,.298],[.489,.159],[.289,.15],[.247,.038]],0,s>0?green:teal,lacquer,.027);
    beam(.023,.03,.034,.462,.586,.034,.016,leaf,lacquer,5,.003)
   },1,0,s>0?-.368:1.818);
   for(const [a,h] of [[-.092,.042],[.082,.073],[.007,-.084]]){
    bead(a,h,.091,.098,red,lacquer);orb(a+.028,h+.037,.174,.019,.015,.013,snow,unlit)
   }
  },scale,0,angle)
 }
 function bow(x,y,z,r,c){
  at(x,y,z,0,()=>{
   for(const s of both){
    line([[0,0,0],[.228*s,.22,.061],[.384*s,.12,.016],[.313*s,.014,-.054],[.031*s,0,-.027]],.059,c,lacquer,7,13);
    face([[.029*s,0],[.118*s,-.427],[.2*s,-.282],[.362*s,-.297],[.132*s,.045]],-.048,c,lacquer,.042)
   }
   oval(0,0,.054,.108,.095,.093,lemon,metal)
  },r)
 }
 function present(x,y,z,w,h,d,angle,c,bowColor){
  at(x,y,z,angle,()=>{
   box(0,h*.471,0,w,h*.934,d,c,lacquer);
   box(0,h*.913,0,w+.034,h*.169,d+.034,c,lacquer);
   box(0,h*.827,0,w+.042,.021,d+.042,lemon,metal);
   box(0,h*.501,0,w*.117,h+.018,d+.054,bowColor,lacquer);
   box(0,h*.503,0,w+.054,h+.019,d*.123,bowColor,lacquer);
   bow(0,h+.059,0,.484,bowColor);
   for(const s of both)flake(.261*w*s,.481*h,.505*d,.139*h,cream)
  })
 }
 function lantern(x,y,z){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.154,.113,.349,lemon,unlit,6);
   cyl(0,.237,0,.043,.216,.133,teal,metal,6);
   cyl(0,-.222,0,.171,.069,.105,brass,metal,6);
   cyl(0,.174,0,.219,.213,.037,gold,metal,6);
   for(let i=0;i<6;i++){
    const a=i*TAU/6;
    beam(.167*sin(a),.17,.167*cos(a),.124*sin(a),-.185,.124*cos(a),.018,brass,metal,6)
   }
   bead(0,.339,0,.071,gold)
  })
 }
 function runners(){
  for(const s of both){
   const x=1.053*s;
   const rail=[[1.587,.79],[2.062,.786],[2.254,.544],[2.162,.306],[1.583,.116],[.149,.089],[-1.429,.124],[-1.987,.267],[-2.267,.579],[-2.265,.974],[-2.057,1.166],[-1.844,1.114],[-1.807,.926],[-1.961,.862],[-2.016,.949]];
   line(rail.map(([z,y])=>[x,y,z]),[.043,.069,.079,.083,.089,.089,.091,.1,.11,.111,.098,.084,.069,.048,.014],gold,metal,10,64);
   line(rail.slice(1,12).map(([z,y])=>[x+s*.086,y,z]),.021,lemon,unlit,5,42);
   line([[x,.138,1.542],[x,.112,.628],[x,.11,-.627],[x,.157,-1.58]],.058,brass,metal,7);
   for(const p of both){
    const v=p*.914;
    line([[x,.151,v+p*.462],[x,.269,v+p*.143],[x,.622,v],[x,.773,v+p*.185]],.069,brass);
    line([[x,.123,v-p*.642],[x,.16,v-p*.262],[x,.473,v-p*.246],[x,.377,v-p*.435]],.038,gold);
    box(x,.294,v,.181,.082,.184,gold,metal,0,.224*p);
    beam(x,.552,v,.658*s,.66,v,.057,gold,metal)
   }
   at(x+s*.085,.338,0,s*half,()=>{
    ring(0,0,0,.201,.023,brass,metal,0,0,0,20);
    star(0,0,.018,.163);
    for(const p of both){
     line([[.146*p,.136,0],[.369*p,.188,0],[.489*p,.115,0],[.481*p,.027,0],[.407*p,.043,0]],.021,gold);
     bead(.308*p,.113,0,.028,cream,unlit)
    }
   });
   line([[x,.636,-2.259],[.577*s,.697,-2.011],[.332*s,.809,-1.691]],.043,lemon);
   line([[x,1.113,-2.139],[1.039*s,1.341,-1.949],[.827*s,1.409,-1.766]],.042,gold)
  }
  for(const z of [-1.166,.92])beam(-1.026,.406,z,1.026,.406,z,.064,brass,metal,8)
 }
 function plate(s){
  const x=1.146*s,wall=(coords,d=0)=>coords.map(([z,y])=>[x+d*s,y,z]);
  const top=[[-1.928,1.573],[-1.511,1.602],[-1.063,1.357],[-.488,1.124],[.009,1.201],[.594,1.609],[1.039,1.814],[1.524,1.844],[1.852,1.688]];
  const bottom=[[-1.928,1.573],[-1.766,1.163],[-1.527,.762],[-.836,.624],[0,.602],[.872,.628],[1.476,.733],[1.779,1.054],[1.852,1.688]];
  for(const d of [.047,-.064])patch(wall(bottom,d),wall(top,d),46,d>0?red:wine,lacquer);
  for(const path of [bottom,top]){
   line(wall(path),.084,gold,metal,9,39);
   line(wall(path,.071),.022,lemon,metal,6,39)
  }
  line(wall(top.map(([z,y])=>[z,y-.091]),.071),.021,cream,unlit,5,35);
  line(wall([[-1.479,.881],[-.932,.741],[.214,.728],[1.298,.831],[1.698,1.104]],.063),.026,lemon,metal,6,23);
  const scroll=(coords,r,c=gold)=>line(wall(coords,.085),r,c,metal,7,coords.length*3);
  scroll([[-1.618,1.265],[-1.542,1.376],[-1.379,1.34],[-1.351,1.178],[-1.538,1.076],[-1.273,.944],[-.811,.985],[-.438,.889],[.166,.963],[.594,1.237]],.031);
  scroll([[.624,1.174],[.352,1.117],[.227,.926],[.383,.812],[.539,.881],[.491,.99],[.415,.95]],.026);
  scroll([[1.093,1.153],[1.373,1.257],[1.578,1.493],[1.478,1.597],[1.367,1.491],[1.477,1.39],[1.638,1.422]],.03);
  for(let j=0;j<15;j++){
   const z=-1.204+j*.164;
   bead(x+.061*s,.807-.074*cos(PI*z/1.472),z,.019,lemon,unlit)
  }
  at(x+.084*s,1.227,.866,s*half,()=>{
   disk(0,0,0,.396,.061,brass);
   disk(0,0,.04,.352,.047,pine,lacquer);
   ring(0,0,.063,.314,.017,lemon,metal,0,0,0,28);
   flake(0,0,.078,.241,ice);holly(.059,.334,.067,.281)
  });
  at(x+.094*s,1.094,-1.054,s*half,()=>{
   ring(0,0,0,.137,.018,lemon,metal,0,0,0,15);
   star(0,0,.021,.122)
  });
  for(const [y,z] of [[1.585,-1.912],[1.701,1.831]]){
   oval(x,y,z,.11,.139,.115,gold,metal);
   bead(x+.089*s,y,z,.068,ice,unlit)
  }
 }
 function coach(){
  runners();
  box(0,.665,0,2.314,.153,3.174,wood,lacquer);
  for(let j=-7;j<=7;j++)box(j*.149,.754,0,.145,.036,3.071,j%2?wood:wine,lacquer);
  box(0,.779,-.419,1.736,.017,1.561,berry,lacquer);
  for(const s of both){
   plate(s);
   box(.815*s,.792,-.419,.017,.012,1.493,lemon,metal);
   box(.454*s,.792,-.419,.865,.012,.016,gold,metal);
   for(let j=0;j<6;j++)box(.738*s,.792,-1.062+.258*j,.049,.01,.049,lemon,metal,PI/4);
   line([[1.03*s,.775,-1.477],[1.03*s,.602,-1.266],[.981*s,.511,-.413],[.981*s,.649,.848]],.077,brass);
   line([[1.134*s,1.49,-1.689],[1.199*s,1.689,-1.541],[1.219*s,1.754,-1.487]],.049,gold);
   lantern(1.212*s,1.979,-1.481);
   line([[1.123*s,1.222,1.791],[1.188*s,1.367,1.973],[1.202*s,1.447,2.015]],.041,gold);
   lantern(1.204*s,1.664,2.017)
  }
  // Curved prow with a central guiding star.
  const prow=x=>[[x,.669,-1.456],[x,.763,-1.593],[x,1.119,-1.796],[x,1.578,-1.927]];
  patch(prow(-1.137),prow(1.137),20,berry,lacquer);
  line([[-1.14,1.583,-1.927],[-.713,1.612,-1.991],[0,1.79,-2.081],[.713,1.612,-1.991],[1.14,1.583,-1.927]],.066,gold);
  beam(-1.162,1.546,-1.934,1.162,1.546,-1.934,.071,brass,metal);
  // Small celestial compass visible from the driver's seat.
  at(0,1.736,-1.841,0,()=>{
   disk(0,0,0,.278,.12,gold,metal,22);
   disk(0,0,.077,.245,.051,pine,lacquer,22);
   ring(0,0,.107,.221,.012,lemon,metal,0,0,0,22);
   spokes(12,i=>box(0,.177,.109,.013,i%3?.038:.067,.021,cream,unlit));
   face([[0,.168],[-.055,0],[0,-.169],[.055,0]],.132,cream,unlit);
   face([[0,.168],[-.055,0],[.055,0]],.138,red,unlit);
   bead(0,0,.138,.033,gold);
   for(const s of both){
    line([[s*.259,0,.02],[s*.451,-.068,.027],[s*.74,.026,.041],[s*.962,-.023,.019],[s*.873,-.161,.01]],.027,lemon);
    star(s*.71,-.086,.049,.079)
   }
  },.864,-.634);
  at(0,1.417,-1.998,PI,()=>{
   disk(0,0,0,.374,.12,gold);disk(0,0,.076,.321,.091,teal,lacquer);
   star(0,0,.127,.268);
   for(const s of both){
    line([[.259*s,0,.012],[.542*s,.004,.009],[.681*s,-.135,-.026],[.857*s,-.109,-.107],[.89*s,.014,-.091]],.032,lemon);
    holly(.78*s,.17,.031,.381,s*.314)
   }
  },1,-.314);
  // Quilted bench. The front half of the footwell is clear for the rider.
  box(0,.914,.773,2.127,.283,1.014,wood,lacquer);
  box(0,1.028,.721,2.132,.099,1.037,brass,metal);
  oval(0,1.074,.68,1.131,.099,.536,teal,lacquer);
  box(0,1.323,1.256,2.156,.813,.263,pine,lacquer,0,.149);
  for(let i=-3;i<=3;i++){
   oval(i*.294,1.425,1.127,.177,.34,.122,teal,lacquer,0,.175);
   bead(i*.294,1.421,1,.034,gold)
  }
  for(let i=-10;i<=10;i++)oval(i*.105,1.748-.044*(i/10)**2,1.265,.122,.104,.12,snow,coat);
  // Raised parcel rack, gilded fan, and illuminated rear star.
  box(0,1.164,1.49,2.209,.877,.486,wine,lacquer);
  box(0,1.587,1.664,2.318,.099,.697,gold,metal);
  box(0,1.65,1.653,2.262,.089,.682,berry,lacquer);
  const stern=x=>[[x,.703,1.476],[x,.769,1.622],[x,1.068,1.788],[x,1.623,1.836]];
  patch(stern(-1.168),stern(1.168),19,berry,lacquer);
  for(const s of both){
   line([[0,.712,1.524],[.537*s,.756,1.524],[.983*s,.766,1.59],[1.146*s,1.022,1.79]],.046,gold);
   for(let j=0;j<3;j++){
    const h=1.257-.139*j;
    const a=.963-.101*j;
    line([[.261*s,h,1.857],[.544*s,h+.004,1.86],[a*s,h+.204,1.859]],[.068,.061,.016],j===1?lemon:gold,metal,7,9);
    bead(a*s,h+.194,1.86,.037,cream,unlit)
   }
   line([[.317*s,1.012,1.835],[.599*s,.923,1.824],[.946*s,1.002,1.812],[1.027*s,1.191,1.858],[.88*s,1.216,1.863],[.891*s,1.118,1.864]],.024,gold);
   for(let j=0;j<9;j++){
    const x=.227+j*.092,y=1.601-.141*sin(j*.376);
    for(const q of both){
     oval(x*s,y+.026*q,2.009,.111,.041,.039,j%2?teal:green,coat,0,0,.703*q*s)
    }
    if(j%2===0)bead(s*x,y,2.055,.047,j%4?lemon:red,metal)
   }
   holly(.733*s,1.552,2.049,.438,-s*.357);
   bell(.931*s,.774,1.873,.492)
  }
  disk(0,1.192,1.847,.467,.164,brass,metal,30);
  disk(0,1.192,1.959,.405,.089,teal,lacquer,28);
  ring(0,1.192,2.006,.396,.042,lemon,metal,0,0,0,34);
  flake(0,1.192,2.014,.304,ice);
  bead(0,1.192,2.042,.066,lemon,unlit);
  for(let j=-7;j<=7;j++){
   oval(.148*j,1.673,1.94,.128,.076,.103,snow);
   if(j%2===0)bead(.148*j,1.618,2.011,.034,lemon,unlit)
  }
  bow(0,1.626,2.017,.721,red);
  present(-.676,1.734,1.631,.581,.678,.501,-.192,teal,lemon);
  present(.062,1.731,1.596,.637,.405,.476,.138,red,lemon);
  present(.694,1.729,1.636,.533,.534,.494,-.067,cream,red);
  present(.288,2.137,1.608,.367,.281,.372,-.336,0x598ec5,cream);
  for(let i=0;i<2;i++){
   const x=-.352+.134*i,z=1.572-.105*i,h=2.398-.119*i;
   for(let j=0;j<9;j++)cyl(x,h-.051*j,z,.037,.037,.053,j%2?red:snow,lacquer,9);
   for(let j=0;j<8;j++){
    const a=j*PI/8,b=(j+1)*PI/8;
    beam(x+.112-.112*cos(a),h+.112*sin(a),z,x+.112-.112*cos(b),h+.112*sin(b),z,.038,j%2?red:snow,lacquer,8)
   }
  }
  // A paired curved draw pole meets a gold transverse evener.
  for(const s of both){
   line([[.766*s,.794,-1.562],[.857*s,.796,-2.291],[.64*s,.947,-2.987],[.461*s,1.066,-3.414]],.055,brass);
   line([[.766*s,.853,-1.562],[.857*s,.855,-2.291],[.64*s,1.006,-2.987],[.461*s,1.125,-3.414]],.018,gold);
   bead(.467*s,1.066,-3.42,.103,lemon);
   beam(.889*s,1.063,-3.419,1.539*s,1.063,-3.419,.063,teal,metal);
   for(const x of [.6,1.736])bead(x*s,1.063,-3.419,.077,gold)
  }
  beam(-1.7,1.062,-3.419,1.7,1.062,-3.419,.046,brass,metal);
  oval(0,1.062,-3.419,.123,.123,.123,red,lacquer);
  bell(0,.844,-3.419,.591)
 }
 const sled=batch('金線與紅絲絨雪車',coach,root,false);
 const lamps=[];
 for(const s of both){
  lamps.push(light(sled,1.201*s,1.983,-1.582,1.15,amber,.65));
  lamps.push(light(sled,1.218*s,1.69,2.141,1.387,amber,.659))
 }
 light(sled,0,1.191,2.09,.877,ice,.332);
 light(sled,0,1.427,-2.179,1.133,lemon,.387);
 const X=V(1,0,0),Y=V(0,1,0);
 // Bell motion begin
 function dressBellDeer(model,russet){
  // The atlas and geometry are shared. Dye only the red velvet and
  // chestnut fur in bind space so the colour follows all five shells.
  model.traverse(o=>{
   // Restrict the ribbon dye to the painted coat. The bell has its
   // own gold and amber colours, including its recessed star.
   if(!o.isSkinnedMesh||!o.material.map)return;
   const source=o.material,mat=source.clone();
   mat.customProgramCacheKey=()=>'bell-deer';
   mat.onBeforeCompile=(shader,gl)=>{
    source.onBeforeCompile(shader,gl);
    shader.uniforms.bellHoney={value:russet?0:1};
    shader.vertexShader='varying vec3 velvet;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nvelvet=position;');
    shader.fragmentShader='varying vec3 velvet;uniform float bellHoney;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 v=velvet;
     vec3 c=diffuseColor.rgb;
     float amber=c.g/max(.01,c.r);
     float red=(1.-smoothstep(.085,.205,amber))*smoothstep(.04,.19,c.r);
     float warm=smoothstep(.17,.45,c.r)*smoothstep(.135,.255,amber)*(1.-smoothstep(.43,.65,amber));
     float coat=warm*(1.-smoothstep(.79,.87,v.y));
     c=mix(c,c*mix(vec3(.87,.64,.68),vec3(1.16,1.31,1.49),bellHoney),coat);
     if(v.y<.555){
      vec3 pine=vec3(.021,.52,.47)*c.r+vec3(.003,.012,.017);
      c=mix(c,pine,red*bellHoney);
     }else if(v.z>.285 && v.y<.665 && abs(v.x)<.071){
      c=mix(c,c*vec3(.27,.83,.48)+vec3(.016,.011,.007),red*bellHoney);
     }
     diffuseColor.rgb=c;`)
   };
   o.material=mat
  })
 }
 // A stride starts in full extension. After the two front catches the
 // fetlocks fold, then the hocks gather and drive the next leap. Angles
 // are joint-local degrees in the deer's +Z-forward bind pose.
 const strideKeys=[
  // shoulder, carpus, hoof, thigh, stifle, hock, hoof
  [-56,12,13, 31,10,  5,12],
  [-39, 3,19, 10,39,  5,19],
  [-13, 1, 9,-23,67,-10,22],
  [ 12, 3,-6,-41,63,-36,24],
  [ 14,26, 9,-39,36,-27,16],
  [ -7,62,10,-29,13, -6,14],
  [-33,84,10,-22, 6, -3,10],
  [-55,89,19, -7, 3,  1, 1],
  [-69,77,23,  9, 1, -1, 3],
  [-76,62,25, 26, 3,  0, 8],
  [-74,36,28, 39, 6,  0,11],
  [-68,19,22, 41, 7,  5,11]
 ];
 // A periodic cubic gives each hoof continuous velocity through the seam.
 function strideAt(p,i){
  const n=strideKeys.length,x=n*(p-Math.floor(p)),j=Math.floor(x)%n,u=x-Math.floor(x);
  const a=strideKeys[(j+n-1)%n][i],b=strideKeys[j][i],c=strideKeys[(j+1)%n][i],d=strideKeys[(j+2)%n][i];
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 }
 function gallop(r,t,side,run){
  // Opposite leads and a small cadence drift keep the team together
  // without making them march in lockstep. Sample absolute time so
  // pausing or resuming on a slower device cannot desynchronise the rig.
  const p=t*1.36+.091*side+.038*sin(t*1.51+.88*side);
  const a=TAU*p,k=run*PI/180;
  for(const s of both){
   const key=s<0?'L':'R',f=p-s*side*.074,h=p-s*side*.061;
   const gather=.5-.5*cos(TAU*(h+.13));
   const pass=gather*gather;
   r['Front'+key].rotation.set(k*strideAt(f,0),0,s*k*(2.6-6*pass));
   r['Carpus'+key].rotation.set(k*strideAt(f,1),0,0);
   r['ForeHoof'+key].rotation.set(k*strideAt(f,2),0,0);
   r['Thigh'+key].rotation.set(k*strideAt(h,3),0,s*k*(2.5+13*pass));
   r['Shin'+key].rotation.set(k*strideAt(h,4),0,0);
   r['Hock'+key].rotation.set(k*strideAt(h,5),0,0);
   r['HindHoof'+key].rotation.set(k*strideAt(h,6),0,0);
   r['Ear'+key].rotateX(k*(-13+5*sin(a-.9+s*.21)))
  }
  // The shoulder drops on the catch. The head counterbalances the
  // spine; the ears, tail and suspended bell follow a fraction later.
  r.Torso.rotateY(k*side*1.8*sin(a-.2));
  r.Chest.rotateX(k*2.9*sin(a+.04));
  r.Neck.rotateX(k*(4.5+3.2*sin(a-.28)));
  r.Head.rotateX(k*(-3.7-5.2*sin(a-1.08)));
  r.Tail.rotateX(k*(9.3+8.4*sin(a-.71)));
  r.Tail.rotateY(k*side*5.7*cos(a-.45));
  r.Bell.rotateX(k*(8+7.8*sin(a-1.43)+3.2*cos(2*a-1.9)));
  r.Bell.rotateZ(k*side*4.7*sin(a-.62));
  // These axes are in the -Z-forward sleigh frame, in world units.
  return {
   lift:run*(.24+.086*cos(a+.16)+.052*cos(2*a+.21)),
   pitch:run*(.045-.086*sin(a+.18)+.019*cos(2*a-.41)),
   roll:run*side*.032*sin(a-.42)
  }
 }
 // Bell motion end
 const mounts=[],traces=[];
 function reindeer(side){
  const russet=side<0,fur=russet?0xae573e:0xd49457,back=russet?0x894134:0xa56549;
  const honey=russet?0xed9e57:0xffcc7e,scarf=russet?red:teal;
  const body=group(russet?'紅栗':'杏糖',root,1.18*side,0,-5.53),legs=[],ears=[];
  const chest=(p,c=fur,n=12,k=12,axis=X,gradient=null)=>line(p,p.map(v=>v[3]),c,coat,n,k,axis,gradient);
  batch('馴鹿・絨毛與轡飾',()=>{
   chest([[0,1.218,-.937,.057,.12],[0,1.277,-.738,.293,.382],[0,1.257,-.423,.392,.464],
    [0,1.241,-.029,.367,.411],[0,1.274,.382,.385,.434],[0,1.267,.676,.344,.373],[0,1.23,.875,.145,.218],[0,1.25,.923,.009,.017]],
    fur,20,23,X,(u,x,h)=>mix(mix(back,fur,.794+.5*h),cream,(h-.383)*1.68));
   chest([[0,1.245,-.483,.366,.463],[0,1.478,-.636,.368,.371],[0,1.784,-.787,.288,.289],
    [0,2.094,-.918,.244,.267],[0,2.216,-.97,.194,.184]],fur,16,15,X,(u,x,h)=>mix(fur,cream,(-h-.202)*2.326));
   for(let i=-3;i<=3;i++){
    const x=i*.068;
    oval(x,1.357,-.899+.569*x*x,.076,.294-.027*Math.abs(i),.112,cream,coat,0,-.224,.154*i)
   }
   for(let j=0;j<6;j++)oval(0,1.626+.081*j,-.351-.061*j,.116,.139,.096,back,coat,0,.209);
   for(const s of both){
    for(let j=0;j<9;j++){
     const z=-.43+j*.123;
     oval(s*(.343-.032*sin(j*.85)),1.469+.058*sin(j*1.997),z,.034,.039-.007*(j%2),.043,cream)
    }
    const band=[[s*.289,1.488,-.887],[s*.391,1.314,-.533],[s*.386,1.272,-.087],[s*.401,1.204,.413],[s*.316,1.229,.692]];
    line(band,.053,berry,lacquer,8,16);
    for(const j of [-1,1])line(band.map(([x,y,z])=>[x+.031*s,y+.041*j,z]),.012,gold,metal,5,12);
    for(let j=0;j<6;j++)bead(s*.437,1.33-.029*j,-.536+.177*j,.027,lemon);
    at(s*.419,1.243,-.205,half*s,()=>{
     disk(0,0,0,.149,.074,gold,metal,18);disk(0,0,.054,.117,.057,scarf,lacquer,16);
     star(0,0,.086,.092);
    });
    beam(.416*s,1.267,.447,.47*s,1.205,.458,.053,gold,metal,7);
    ring(.468*s,1.204,.492,.078,.018,lemon,metal,0,half,0,13)
   }
   for(const [z,d,c] of [[-.248,.016,lemon],[-.191,.059,scarf],[-.136,.016,lemon]]){
    line([[-.337,1.044,z],[-.375,1.329,z],[-.284,1.585,z],[0,1.69,z],[.284,1.585,z],[.375,1.329,z],[.343,1.044,z]],
     d,c,metal,7,23)
   }
   // Embroidered silk saddlecloth and a strand of little travelling stars.
   const cloth=(z,h)=>[[-.341,h-.221,z],[-.231,h-.068,z],[0,h,z],[.231,h-.068,z],[.341,h-.221,z]];
   patch(cloth(-.177,1.713),cloth(.297,1.743),19,scarf,lacquer);
   for(const [z,h] of [[-.182,1.716],[.298,1.742]])line(cloth(z,h),.024,gold,metal,7,17);
   at(0,1.736,.051,0,()=>flake(0,0,.009,.168,lemon),1,-half);
   for(const s of both){
    line([[.321*s,1.494,.297],[.359*s,1.374,.56],[.261*s,1.341,.768],[0,1.353,.876]],.018,lemon,metal,6,15);
    for(let j=0;j<4;j++){
     const a=.312+j*.283;bead(.355*s*sin(a),1.338+.019*sin(2*a),.51+.381*cos(a),.031,j%2?lemon:scarf,metal)
    }
   }
   // Velvet collar, bell, and ribbon.
   at(0,1.682,-.738,0,()=>{
    cyl(0,0,0,.329,.362,.212,scarf,metal,20);
    hoop(0,.099,0,.334,.021,gold);hoop(0,-.099,0,.362,.021,gold);
    for(let j=0;j<10;j++){
     const a=j*TAU/10;
     bead(.346*sin(a),0,.346*cos(a),.046,lemon,unlit)
    }
   },1,-.457);
   bow(0,1.634,-1.122,.586,scarf);bell(0,1.419,-1.156,.566);
   bow(0,1.846,-.401,.694,scarf)
  },body,false);
  const tail=batch('白尾',()=>{
   chest([[0,0,0,.049,.061],[0,.018,.118,.144,.124],[0,.12,.233,.133,.131],[0,.217,.286,.012,.022]],
    cream,11,12,X,(u,x,h)=>mix(honey,snow,u+.37*h))
  },body,false);
  tail.position.set(0,1.412,.706);
  const head=group('鹿首',body,0,2.082,-.931);
  batch('星斑角冠',()=>{
   chest([[0,-.023,.261,.048,.103],[0,.018,.179,.271,.289],[0,.063,-.073,.35,.362],
    [0,.009,-.296,.312,.292],[0,-.087,-.474,.198,.174],[0,-.125,-.611,.174,.116],[0,-.137,-.682,.022,.054]],
    fur,20,24,X,(u,x,h)=>mix(mix(honey,fur,.611+.315*h),cream,(u-.562)*2.62+(-h-.392)*1.611));
   const nose=russet?0xfc3041:0x49263a;
   oval(0,-.088,-.646,.119,.085,.085,nose,russet?unlit:coat);
   oval(.033,-.064,-.719,.026,.013,.016,snow,unlit);
   line([[-.107,-.163,-.613],[0,-.193,-.647],[.107,-.163,-.613]],.009,espresso,coat,6,9);
   for(const s of both){
    // Oversized warm eyes, lashes and two tiny highlights.
    at(.236*s,.049,-.328,2.28*s,()=>{
     oval(0,0,0,.122,.144,.052,cream);
     oval(0,.001,.029,.103,.126,.057,espresso);
     oval(0,-.023,.054,.087,.094,.042,0x98513b);
     oval(.012,.005,.079,.068,.089,.031,0x251628);
     bead(-.019,.056,.103,.022,snow,unlit);bead(.043,-.028,.107,.011,snow,unlit);
     line([[-.094,.061,.057],[-.047,.127,.03],[.054,.118,.027],[.107,.083,.018]],.012,espresso,coat,5,9);
     oval(0,-.13,.01,.076,.043,.027,pink)
    });
    for(let j=0;j<3;j++)oval(s*(.129+j*.046),.259-.025*j,-.319+.027*j,.029,.022,.029,cream);
    const tine=p=>line(p.map(([x,y,z])=>[s*x,y,z]),p.map(v=>v[3]),gold,metal,9,3*p.length,null,
      u=>u<.661?mix(brass,lemon,u*1.511):mix(lemon,cream,(u-.661)*2.948));
    tine([[.16,.246,.032,.081],[.233,.491,.083,.068],[.487,.709,.226,.061],[.696,.824,.311,.061],[.817,1.02,.29,.039],[.803,1.125,.186,.017]]);
    tine([[.262,.506,.097,.058],[.318,.689,-.081,.046],[.277,.804,-.13,.031],[.198,.871,-.112,.006]]);
    tine([[.427,.639,.201,.052],[.519,.848,.112,.046],[.482,1.031,.017,.039],[.39,1.108,-.028,.021]]);
    tine([[.479,.986,.033,.039],[.564,1.108,.047,.031],[.568,1.238,.029,.016]]);
    tine([[.693,.828,.299,.037],[.894,.845,.311,.026],[.984,.941,.3,.009]]);
    for(const [x,y,z] of [[.803,1.125,.186],[.198,.871,-.112],[.39,1.108,-.028],[.568,1.238,.029],[.984,.941,.3]]){
     bead(s*x,y,z,.036,lemon,unlit)
    }
    beam(s*.676,.771,.311,s*.676,.564,.311,.008,gold,metal,5);
    ring(s*.676,.532,.311,.037,.009,gold,metal,0,0,0,10);
    oval(s*.676,.445,.311,.055,.081,.059,russet?red:aqua,unlit);
    holly(.17*s,.386,.128,.253,.238*s)
   }
   for(let i=-2;i<=2;i++)oval(.063*i,.376,-.128,.073,.077,.13,i%2?honey:cream,coat,0,-.813,.246*i);
   at(0,.334,-.263,PI,()=>holly(0,0,0,.298));
  },head,false);
  if(russet)light(head,0,-.086,-.742,.471,0xff493b,.771);
  for(const s of both){
   const ear=batch('耳尖',()=>{
    oval(.187*s,.099,.04,.252,.116,.072,fur,coat,-s*.232,0,s*.455);
    oval(.221*s,.108,-.017,.199,.073,.031,pink,coat,-s*.23,0,s*.455)
   },head,false);
   ear.position.set(.216*s,.228,.019);ears.push({ear,s});
   for(const f of both){
    const rear=f>0;
    const upper=batch('起躍',()=>{
     chest([[0,.165,0,.042,.063],[0,.041,0,.196,rear?.293:.231],[0,-.187,.061*f,.173,.212],
      [0,-.365,-.065*f,.114,.15],[0,-.574,0,.079,.09],[0,-.626,.017*f,.102,.122]],
      fur,12,12,X,(u,x,h)=>mix(fur,honey,u*.887));
     oval(0,-.622,0,.107,.132,.134,honey)
    },body,false);
    upper.position.set(.24*s,1.236,.527*f);
    const lower=batch('踏雪',()=>{
     chest([[0,.008,0,.089,.09],[0,-.103,.053*f,.079,.087],[0,-.308,.071*f,.063,.066],
      [0,-.437,.03*f,.089,.098],[0,-.495,0,.068,.075]],fur,10,11,X,u=>mix(honey,snow,(u-.36)*2.078));
     for(const p of both)oval(p*.039,-.527,-.044,.068,.087,.137,espresso);
     cyl(0,-.371,.054*f,.084,.093,.103,scarf,coat,12);
     hoop(0,-.327,.061*f,.086,.015,lemon,coat,12);
     hoop(0,-.417,.047*f,.092,.015,lemon,coat,12)
    },upper,false);
    lower.position.y=-.622;legs.push({s,f,upper,lower})
   }
  }
  const pet=typeof mountCompanion==='function'&&mountCompanion('BellDeer',body,body.children.slice(),
   model=>dressBellDeer(model,russet));
  if(pet){
   pet.root.rotation.y=PI;pet.root.scale.setScalar(3.04)
  }
  mounts.push({body,tail,head,ears,legs,side,pet})
 }
 // Build the bridle in bind coordinates and parent it to the chest.
 // The local rings then drive the six endpoints, even during a bank.
 function hitch(m){
  const {pet,side}=m,r=pet.rig;
  const bridle=group('流星胸帶',r.Chest,0,-.347,-.047);
  const scarf=side<0?berry:teal;
  m.rings=[];
  batch('繫韁星扣',()=>{
   for(const s of both){
    const k=-s;
    const path=[[k*.137,.426,.118],[k*.168,.387,.047],[k*.156,.366,-.018],[k*.159,.348,-.084]];
    line(path,.018,scarf,lacquer,8,16);
    for(const j of both)line(path.map(([x,y,z])=>[x+k*.007,y+.015*j,z]),.004,gold,metal,5,14);
    at(.164*k,.373,.008,half*k,()=>{
     disk(0,0,0,.047,.019,lemon);disk(0,0,.01,.039,.014,scarf,lacquer);
     star(0,0,.018,.029)
    });
    ring(.168*k,.348,-.096,.024,.006,gold,metal,0,half,0,15);
    m.rings.push(group('後扣',bridle,.168*k,.348,-.096))
   }
   ring(-side*.153,.422,.08,.023,.005,lemon,metal,0,half,0,15)
  },bridle,false);
  m.rings.push(group('前扣',bridle,-side*.153,.422,.08));
  const crown=group('星鈴',r.Head,0,-.516,-.132);
  for(const [x,y,z] of [[-.126,.969,.158],[-.207,.895,.158],[-.059,.905,.148],[.167,.972,.139],[.104,.908,.147],[.246,.91,.128]]){
   light(crown,x,y,z,.17,lemon,.42)
  }
  m.glow=light(crown,.014,.603,.357,.215,side<0?0xff5533:lemon,0)
 }
 for(const s of both)reindeer(s)
 // The traces are joined to the animated harness rings in local space,
 // so they stay taut through a climb, bank or turn of the whole sleigh.
 for(const m of mounts){
  const {side}=m;
  for(const s of both)traces.push({m,anchor:V(side*1.177+s*.478,1.065,-3.423),hook:V(.468*s,1.204,.492),r:.024});
  traces.push({m,anchor:V(side*1.112,1.627,-1.818),hook:V(.334*side,1.71,-.716),r:.016})
 }
 const cords=9,facets=6;
 const ropeGeo=new T.BufferGeometry(),ropePositions=new T.Float32BufferAttribute(new Float32Array(traces.length*(cords+1)*facets*3),3);
 const ropeIndices=[],ropeColors=[];
 for(let i=0;i<traces.length;i++){
  for(let j=0;j<=cords;j++)for(let k=0;k<facets;k++){
   const base=(i*(cords+1)+j)*facets,left=base+k,right=base+(k+1)%facets;
   if(j<cords)ropeIndices.push(left,right,left+facets,right,right+facets,left+facets);
   ropeColors.push(...tint(i%3===2?gold:k<2?gold:wood).toArray())
  }
 }
 ropeGeo.setAttribute('position',ropePositions);ropeGeo.setAttribute('color',new T.Float32BufferAttribute(ropeColors,3));
 ropeGeo.setIndex(ropeIndices);
 const reins=new T.Mesh(ropeGeo,metal);reins.frustumCulled=false;root.add(reins);reins.name='雙股金韁';
 const target=V();
 function harness(t,speed){
  for(const [id,{m,anchor,hook,r}] of traces.entries()){
   if(m.rings)root.worldToLocal(m.rings[id%3].getWorldPosition(target));
   else target.copy(hook).applyQuaternion(m.body.quaternion).add(m.body.position);
   const sag=(id%3===2?.216:.098)*(1-.557*speed);
   for(let j=0;j<=cords;j++){
    const u=j/cords,x=anchor.x+(target.x-anchor.x)*u,z=anchor.z+(target.z-anchor.z)*u;
    const y=anchor.y+(target.y-anchor.y)*u-sag*sin(u*PI)+speed*.023*sin(t*8.04+4*u)*sin(PI*u);
    for(let k=0;k<facets;k++){
     const a=TAU*k/facets;
     const arch=id%3===2?.329*Math.sign(anchor.x)*sin(u*PI):0;
     ropePositions.setXYZ((id*(cords+1)+j)*facets+k,x+arch+r*cos(a),y+r*sin(a),z)
    }
   }
  }
  ropePositions.needsUpdate=true;ropeGeo.computeVertexNormals()
 }
 // Tiny points of frost and sparks in the slipstream. No world-space history
 // is kept, which also makes instant transfers safe.
 const points=[];
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i%2?.225:1;points.push(new T.Vector2(sin(a)*r,cos(a)*r))
 }
 const starGeo=new T.ExtrudeGeometry(new T.Shape(points),{depth:.083,bevelEnabled:false});
 const twinkle=new T.InstancedMesh(starGeo,new T.MeshBasicMaterial(),128),dummy=new T.Object3D();
 twinkle.name='星霜';twinkle.frustumCulled=false;
 for(let j=0;j<128;j++)twinkle.setColorAt(j,tint([ice,lemon,cream,aqua][j%4]));
 twinkle.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(twinkle);
 function sparks(t,speed){
  twinkle.visible=speed>.014;
  if(!twinkle.visible)return;
  for(let j=0;j<128;j++){
   const s=j%2?1:-1,u=(t*(.753+.04*(j%8))+.61803398*j)%1;
   const a=j*2.399+u*2.234;
   const h=j<68?.095:mounts[j%2===1?1:0].body.position.y+.216;
   dummy.position.set(s*(1.073+u*.39)+(.184+.443*u)*sin(a),h+.163*cos(a)+u*(.442+.361*cos(j)),j<68?1.218+u*5.774:-5.483+u*3.391);
   dummy.scale.setScalar((j%6===0?.092:.044)*sin(PI*u)*speed);
   dummy.rotation.set(.733*cos(a),a+t*1.66,t+j);
   dummy.updateMatrix();twinkle.setMatrixAt(j,dummy.matrix)
  }
  twinkle.instanceMatrix.needsUpdate=true
 }
 let greeting=-10;
 function animate(t,speed=0){
  const run=clamp(speed,0,1);
  for(const m of mounts){
   const {body,head,tail,side,ears,legs,pet}=m;
   if(pet?.ready){
    if(!m.rings)hitch(m);
    pet.pose(t+side*.85);
    const r=pet.rig,{pitch,roll,lift}=gallop(r,t,side,run);
    // Rotate about the chest, not the ground under the hooves.
    body.position.set(1.18*side+sin(roll),.004+lift,-5.53-sin(pitch));
    body.rotation.set(pitch,0,roll);
    const hello=clamp((t-greeting-(side>0?.18:0))/1.52,0,1);
    const nod=(1-run)*sin(PI*hello)**2;
    r.Neck.rotateX(.145*nod);
    r.Head.rotateX(.166*nod);
    r.Head.rotateY(side*(.11+.23*nod)*(1-run));
    r.EarL.rotateZ(-.24*nod);r.EarR.rotateZ(.24*nod);
    r.Bell.rotateZ(.21*nod*sin(hello*TAU));
    m.glow.material.opacity=(side<0?.27:0)+nod*.51+.08*run;
    continue
   }
   const p=8.49*t+.617*side;
   body.position.y=.004+run*(.238+.162*sin(p*2-.641));
   body.rotation.x=run*(.062+.09*sin(p*2));
   body.rotation.z=run*.031*sin(p);
   head.rotation.x=.044*cos(t*2.73+side)+.107*run*cos(p*2+.459);
   head.rotation.y=(1-run)*(.119*sin(t*1.112+side)-side*.173)+.024*run*sin(p);
   head.rotation.z=.071*cos(t*1.556+side);
   tail.rotation.set(.184+.191*sin(t*4.179+side),.349*sin(t*5.161+side),0);
   for(const {s,ear} of ears){
    ear.rotation.y=s*(.17+.154*cos(3*t+side)+.292*run);
    ear.rotation.z=s*(.129*cos(4*t+side)+.186*sin(t*2.217+s))
   }
   for(const {s,f,upper,lower} of legs){
    const phase=p+(s===side?0:1.246)+(f>0?PI:0);
    upper.rotation.x=run*(.716*cos(phase)-.197*f);
    lower.rotation.x=run*(.121+.928*Math.pow(.5+.5*sin(phase),1.692))*f;
    upper.rotation.z=.025*s+.056*s*run*cos(phase)
   }
  }
  for(const [j,lamp] of lamps.entries())lamp.material.opacity=.661+.092*sin(t*4.081+j)+.133*run;
  harness(t,run);sparks(t,run)
 }
 animate(0,0);
 return {root,animate,greet(t){greeting=t}}
}
