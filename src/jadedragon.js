'use strict';
// 澄霄 • The head joint is the origin, the spine points along +Z.
// The caller controls the root and the long swimming body independently.
function buildJadeHead(parent){
 const {sin,cos,abs,pow,sqrt}=Math,S=[-1,1];
 const night=0x214271,ink=0x25264a,deep=0x224779,blue=0x2475ad,jade=0x219eb0;
 const turquoise=0x54cebe,ice=0x95e7e2,foam=0xdbf8ed,ivory=0xffecd3;
 const coral=0xea849a,peach=0xffc3b6,rose=0xc77899,wine=0x894665;
 const bronze=0xa36239,gold=0xe4aa57,lemon=0xffdd8c,pearl=0xfff8e1;
 const skin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:21,specular:0x353a52});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:40,specular:0xa07738});
 // Reflect the cool ridges and warm underpainting even in companion form.
 for(const m of [skin,metal])m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float silk=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
   float crest=smoothstep(-.85,.93,dot(normal,vec3(-.461,.829,.313)));
   vec3 bounce=mix(vec3(.27,.179,.266),vec3(.356,.422,.386),crest);
   outgoingLight=.674*outgoingLight+diffuseColor.rgb*bounce+silk*vec3(.047,.092,.142);
   #include <opaque_fragment>`)
 };
 function joint(p,name,x=0,y=0,z=0){
  const o=new T.Group();o.name=name;p.add(o);o.position.set(x,y,z);return o
 }
 function part(p,name,fn,x=0,y=0,z=0){
  const o=batch(name,fn,p,false);o.position.set(x,y,z);return o
 }
 const root=joint(parent,'澄霄'),skull=joint(root,'玉龍首');
 const mix=(a,b,t)=>tint(a).clone().lerp(tint(b),clamp(t,0,1));
 const gradient=(swatches,t)=>{
  const v=clamp(t,0,1)*(swatches.length-1),i=Math.min(swatches.length-2,Math.floor(v));
  return mix(swatches[i],swatches[i+1],v-i)
 };
 function orbAt(x,y,z,w,h,d,c,m=skin,rz=0,ry=0,rx=0){
  const r=Math.max(w,h,d),n=r>.42?19:r>.17?14:r>.087?10:8;
  b.emit(cached('jadePearl'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.642))),
   matrix(x,y,z,w,h,d,rx,ry,rz),c,m)
 }
 function surface(n,k,fn,m=skin){
  const g=new T.PlaneGeometry(1,1,n,k),p=g.attributes.position,uv=g.attributes.uv,colors=[];
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,u,v]=fn(i/n,j/k,i,j),col=tint(c);
   p.setXYZ(j*(n+1)+i,x,y,z);colors.push(col.r,col.g,col.b);
   if(u!==undefined)uv.setXY(j*(n+1)+i,u,v)
  }
  g.computeVertexNormals();
  // Weld the normals on the seam of each closed loft. Open eye and ear
  // patches retain separate edge normals.
  const normal=g.attributes.normal;
  for(let j=0;j<=k;j++){
   const a=j*(n+1),d=a+n;
   if(V().fromBufferAttribute(p,a).distanceToSquared(V().fromBufferAttribute(p,d))<.0000001){
    const sum=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,d)).normalize();
    normal.setXYZ(a,sum.x,sum.y,sum.z);normal.setXYZ(d,sum.x,sum.y,sum.z)
   }
  }
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);
  const out=b.parts.get(m).color,start=out.length-colors.length;
  for(let k=0;k<colors.length;k++)out[start+k]=colors[k];
  g.dispose()
 }
 const spline=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)));
 function strand(points,width,swatches,m=skin,n=15,k=8,thick=1,twist=0){
  const path=spline(points),frames=path.computeFrenetFrames(n,false);
  let center,r;
  surface(k,n,(u,v,i,j)=>{
   if(i===0){
    center=path.getPointAt(v);
    if(typeof width==='number')r=width;
    else{
     const w=v*(width.length-1),l=Math.min(width.length-2,Math.floor(w));
     r=width[l]+(width[l+1]-width[l])*(w-l)
    }
   }
   const a=u*TAU+twist*v,z=cos(a);
   const p=center.clone().addScaledVector(frames.normals[j],sin(a)*r)
    .addScaledVector(frames.binormals[j],z*r*thick);
   const c=Array.isArray(swatches)?gradient(swatches,v):swatches;
   return [p.x,p.y,p.z,c]
  },m)
 }
 function side(points,s){return points.map(([x,y,z])=>[s*x,y,z])}
 // Each broad lock catches a single stroke of milky light on its crest.
 const plumes=[[deep,blue,0x46a9c5,0x7ddacd,0xbce8e4],[blue,0x5db9cf,ice,foam,pearl],
   [night,deep,blue,0x4faeca,ice],[0x57a5c1,0xb2deda,foam,0xffebe6,pearl],
   [wine,rose,coral,peach,ivory],[bronze,gold,lemon,ivory,pearl]];
 function lock(points,r,kind=0,front=[0,0,1],twist=.31,n=13,bulk=1){
  const path=spline(points),normal=V(...front).normalize(),k=12;
  let center,x,y,w,c;
  surface(k,n,(u,v,i,j)=>{
   if(!i){
    const t=path.getTangentAt(v);
    center=path.getPointAt(v);
    x=normal.clone().cross(t).normalize().applyAxisAngle(t,twist*(v-.166));
    y=t.clone().cross(x).normalize();
    w=r*pow(Math.max(.00014,sin(PI*pow(v,.753))),.733)*(1.12-.368*v);
    c=gradient(plumes[kind],v)
   }
   const a=TAU*u,edge=sin(a),h=cos(a),ridge=h>.98?.066:0;
   const p=center.clone().addScaledVector(x,w*edge)
    .addScaledVector(y,bulk*w*(h*.481+ridge+.233*edge*edge));
   const col=h<0?mix(c,deep,-h*.488):h>.547?mix(c,kind===3?pearl:foam,.144*h*h):mix(c,deep,.164-.289*h);
   return [p.x,p.y,p.z,col]
  })
 }
 // Skull, flared nose and underside are a single loft. The snout rises
 // towards the nostrils before curling into the shallow dip of a smile.
 const sections=[
  [-.47,1.134,1.139,-1.053],[.026,1.436,1.365,-1.141],
  [.62,1.649,1.551,-1.232],[1.218,1.787,1.586,-1.226],
  [1.814,1.737,1.426,-1.124],[2.301,1.522,1.097,-.989],
  [2.743,1.217,.788,-.869],[3.229,.996,.584,-.843],
  [3.716,1.036,.548,-.875],[4.094,1.024,.569,-.873],
  [4.397,.872,.422,-.821],[4.578,.538,.089,-.731],[4.683,.003,-.469,-.475]
 ];
 const shape=spline(sections.map(([z,w,hi,lo])=>[w,(hi+lo)*.5,z]));
 const thickness=spline(sections.map(([z,w,hi,lo])=>[0,(hi-lo)*.5,z]));
 function skullPoint(a,v){
  const p=shape.getPoint(v),h=thickness.getPoint(v).y;
  const x=sin(a),y=cos(a),power=1-.104*clamp((v-.46)*2.84,0,1);
  const lateral=p.x*Math.sign(x)*pow(abs(x),power);
  const nose=.114*Math.exp(-((abs(lateral)-.595)**2+(.925*(p.z-4.092))**2)/.139);
  const smile=.036*sin(abs(x)*4.79)*clamp((v-.832)*13,0,1)*p.x;
  return [lateral,p.y+h*Math.sign(y)*pow(abs(y),power)+nose*Math.max(0,y)+smile,p.z]
 }
 const chin=joint(skull,'下頜',0,-.447,1.875);
 part(skull,'碧玉額與長吻',()=>{
  surface(56,72,(u,v)=>{
   const a=u*TAU,t=cos(a);
   let c=gradient([0xf2ceb7,ivory,0xfff4e3,0xa3ded2,0x57c7b8,0x2c9aaa,blue,deep],(t+1)/2);
   c=mix(c,jade,.143+.094*cos(PI*v*3.1));
   if(v>.489){
    const snout=gradient([0xf3cdbb,ivory,0xffeddd,0xace1d2,0x63d5bc,jade,0x2f9faa],(t+1)/2);
    c=mix(c,snout,.99*clamp((v-.489)*3.4,0,1))
   }
   return [...skullPoint(a,v),c]
  });
  for(const s of S){
   // The raised rim rolls inward into a dark comma-shaped opening.
   at(.611*s,.445,4.164,.588*s,()=>{
    surface(30,12,(u,v)=>{
     const a=TAU*u,w=.016+.359*v;
     const x=w*cos(a),y=.72*w*sin(a)+.105*x*s;
     return [x,y,.112*sin(v*PI)-.192*v**4+.05,
      gradient([ink,ink,0x30496b,0x3892a6,0xbdeed8,0x9ce1c9,turquoise],v)]
    })
   },1,-.764,.207*s);
   for(let j=0;j<3;j++){
    const a=.676+.085*cos(j*1.132),v=.509+j*.024;
    const [x,y,z]=skullPoint(a,v),r=j===1?.021:.032;
    orbAt(s*x,y,z,r,r,r,lemon)
   }
  }
  // The forehead star and gold-edged jade sit flush on the brow ridge.
  at(0,.785,2.843,0,()=>{
   for(const s of S){
    const edge=[[0,.231,.015],[.061,.064,.033],[.193,0,.021],[.047,-.052,.023],[0,-.212,.012]];
    surface(1,4,(u,v,i,j)=>[s*u*edge[j][0],edge[j][1],edge[j][2]+(1-u)*.053,
     i?gold:lemon],metal)
   }
  },1,-.92);
  at(0,1.266,2.156,0,()=>{
   orbAt(0,0,0,.372,.611,.132,bronze,metal);
   orbAt(0,0,.04,.356,.59,.131,gold,metal);
   orbAt(0,0,.089,.272,.476,.185,0x48d3ac);
   orbAt(-.056,.083,.199,.143,.285,.078,0x92efc9);
   orbAt(-.122,.172,.258,.067,.103,.025,0xfffce7,unlit);
   for(const s of S){
    strand(side([[0,-.731,.036],[.237,-.481,.082],[.338,-.147,.049],[.391,.175,.012],[.27,.46,-.039],[0,.668,-.023]],s),
      [.022,.057,.053,.035,.004],[lemon,gold,bronze,lemon],metal,16,7)
   }
  },1,-1.017)
 });
 part(skull,'含笑唇線',()=>{
  const half=[];
  for(let j=0;j<=36;j++){
   const v=j/36,a=1.667+.449*sin(v*PI*.923),t=.479+.521*v;
   const [x,y,z]=skullPoint(a,t);
   half.push([x+.012*(1-v**9),y-.011,z+.011*v])
  }
  const seam=[...side(half,-1),...side(half,1).slice(0,-1).reverse()];
  strand(seam,[.003,.039,.041,.032,.026,.032,.041,.039,.003],ink,skin,79,8);
  strand(seam.map(([x,y,z])=>[x,y-.053,z]),[.001,.042,.059,.033,.042,.001],ivory,skin,62,7)
 });
 part(chin,'龍頷',()=>{
  orbAt(0,-.329,.722,1.026,.361,1.019,ivory);
  orbAt(0,-.279,1.813,.893,.276,.857,ivory)
 });
 const beard=part(chin,'流蘇頷鬚',()=>{
  orbAt(0,-.126,0,.144,.178,.149,gold,metal);
  orbAt(-.025,-.083,.086,.057,.062,.07,lemon,unlit);
  for(const s of S)lock(side([[0,-.182,0],[.097,-.482,-.147],[.131,-.647,-.346],
    [.112,-.853,-.756],[.028,-1.263,-1.159]],s),.167,s>0?1:3,[0,0,1],s*.347,16)
 },0,-.478,2.117);
 // A painted iris with a ring of gold and radiating jade stroma. The UVs
 // follow the dome so the highlights stay aligned as the eyelids close.
 const eyeTex=paint(512,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#827899');grad.addColorStop(.62,'#fff5cc');grad.addColorStop(1,'#ffcb91');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.translate(256,246);
  function ellipse(x,y,a,b,fill){
   c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=fill;c.fill()
  }
  ellipse(0,0,216,231,'#122944');
  const iris=c.createLinearGradient(0,-234,0,236);
  for(const [t,col] of [[0,'#0c1542'],[.27,'#174370'],[.57,'#027c91'],[.81,'#30e2bb'],[1,'#fff18f']])iris.addColorStop(t,col);
  ellipse(0,0,203,221,iris);
  const rim=c.createRadialGradient(0,0,103,0,0,199);
  rim.addColorStop(0,'#15778100');rim.addColorStop(.83,'#74cd9f22');rim.addColorStop(1,'#fff8bd38');
  ellipse(0,0,205,218,rim);
  ellipse(0,-3,117,139,'#122942');
  ellipse(0,-11,108,131,'#0c213d');
  for(let i=0;i<7;i++){
   const a=.386*i-1.2,rr=i%2?4:8;
   ellipse(162*sin(a),184*cos(a),rr,rr,'#d1ffdc57')
  }
  ellipse(-98,-106,49,49,'#fffbed');
  ellipse(98,-114,14,14,'#d7ffed');
  ellipse(82,84,16,23,'#ccfff64a')
 });
 eyeTex.wrapS=eyeTex.wrapT=T.ClampToEdgeWrapping;
 const eyes=[],arches=[],fins=[],sleep=[];
 const eyeMaterial=new T.MeshBasicMaterial({map:eyeTex,vertexColors:true,side:T.DoubleSide});
 for(const s of S){
  const temple=joint(skull,'碧波眼窩',1.249*s,.34,2.586);
  temple.rotation.set(-.102,.711*s,.067*s,'YXZ');
  part(temple,'翠青眼瞼與雲紋',()=>{
   orbAt(0,0,-.243,.646,.491,.344,blue);
   orbAt(0,.016,-.122,.633,.461,.204,jade);
   surface(27,12,(u,v)=>{
    const x=2*u-1,q=1-2*v,r=pow(Math.max(.00001,1-x*x),.676);
    return [.586*x,.449*q*r,.013+.106*r*sqrt(Math.max(0,1-q*q))-.061*x*x,
     gradient([turquoise,jade,blue,jade,turquoise,ice],v)]
   });
   strand(side([[-.561,-.041,-.039],[-.238,-.366,.061],[.151,-.399,.067],
    [.476,-.211,.043],[.66,.012,-.067]],s),[.002,.028,.036,.021,.003],[bronze,gold,lemon],metal,17,7)
  });
  const eye=part(temple,'星海龍瞳',()=>{
   surface(36,20,(u,v)=>{
    const t=(u-.5)*2,q=(1-v)*2-1,r=sqrt(Math.max(0,1-t*t));
    return [.57*t,.406*q*pow(r,1.3)+.016*t*t,
      .066+.169*r*sqrt(Math.max(0,1-q*q))-.066*t*t,
      0xffffff,.5+.728*t+.023*s,.49+.497*q*pow(r,1.3)]
   },eyeMaterial);
   for(const sign of S){
    const lash=[];
    for(let j=0;j<=20;j++){
     const a=(j-10)/10,r=sqrt(Math.max(0,1-a*a));
     lash.push([.57*a*s,.406*sign*pow(r,1.3)+.016*a*a,.066-.066*a*a])
    }
    strand(lash,sign>0?[.019,.052,.061,.074,.026]:[.014,.022,.032,.024],ink,skin,24,8)
   }
   strand(side([[.184,.411,.034],[.383,.293,.041],[.546,.153,.026],[.692,.201,-.018],[.817,.329,-.151]],s),
     [.052,.077,.061,.043,.004],ink,skin,14,7)
  },0,0,.047);
  eyes.push(eye);
  sleep.push(part(temple,'笑瞇眼',()=>{
   strand(side([[-.517,-.025,.081],[-.329,.041,.137],[-.117,.087,.179],[.177,.119,.173],
    [.417,.089,.123],[.571,.066,.059],[.727,.147,-.066]],s),
    [.008,.036,.043,.055,.043,.004],ink,skin,16,8);
   strand(side([[-.401,-.039,.109],[-.163,.015,.164],[.14,.037,.167],[.446,.005,.091]],s),
    [.004,.024,.019,.003],lemon,skin,14,6)
  }));
  const brow=part(temple,'捲雲眉',()=>{
   lock(side([[-.612,-.044,.014],[-.329,.121,.172],[.171,.189,.197],[.581,.182,.061],
     [.834,.289,-.069],[.977,.476,-.146]],s),.164,3,[0,0,1],-.5*s,20);
   lock(side([[-.446,.088,.018],[.015,.237,.112],[.377,.39,-.085],[.773,.448,-.29]],s),.137,1,[0,0,1],s*.34,15);
  },0,.419,.042);
  arches.push(brow)
 }

 // Pale, broad coral branches rise out of small double gold cuffs.
 part(skull,'晨霞珊瑚角',()=>{
  for(const s of S){
   at(.893*s,1.293,.935,0,()=>{
    const horn=(pts,radii,tones,n=19)=>strand(side(pts,s),radii,tones,skin,n,12);
    horn([[0,-.331,0],[.045,.127,-.017],[.19,.524,-.127],[.332,.958,-.268],
     [.644,1.462,-.54],[.976,1.86,-.896],[1.179,2.227,-1.212],
     [1.216,2.711,-1.456],[1.105,3.178,-1.618]],
     [.389,.342,.259,.248,.213,.184,.138,.081,.003],
     [jade,jade,0xeec097,pearl,0xffdeba,peach,coral],34);
    horn([[.234,.76,-.22],[.565,1.044,-.262],[.974,1.156,-.285],
     [1.285,1.351,-.277],[1.52,1.685,-.276]],
     [.221,.162,.127,.091,.003],[0xf4d2ab,ivory,peach,coral]);
    horn([[.825,1.661,-.722],[.873,1.937,-.927],[.679,2.354,-1.137],[.637,2.695,-1.217]],
     [.14,.143,.087,.004],[0xffdeba,ivory,peach,coral]);
    horn([[.348,1.092,-.327],[.164,1.392,-.263],[.034,1.735,-.298],[.082,2.057,-.354]],
     [.194,.139,.109,.003],[0xffdeba,ivory,peach,coral]);
    for(const [u,w,c] of [[.468,.335,bronze],[.543,.357,gold],[.617,.333,gold],[.698,.339,lemon]]){
     cyl(s*(.051+.365*(u-.154)),u,-.019-.291*(u-.154),w,w+.011,.094,c,metal,24,-.295,0,-s*.361)
    }
   })
  }
 });
 // A point of starlight actually lands on the antler while it is stroked.
 const fallen=joint(skull,'落星');
 const light=new T.Sprite(new T.SpriteMaterial({
  map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffce69
 }));
 light.scale.setScalar(1.427);fallen.add(light);
 part(fallen,'角上的星星',()=>{
  for(const s of S){
   const edge=[[0,.294,0],[.05,.063,.012],[.227,0,0],[.051,-.052,.012],[0,-.294,0]];
   surface(1,4,(u,v,i,j)=>[s*u*edge[j][0],edge[j][1],edge[j][2]+(1-u)*.041,i?lemon:pearl],unlit)
  }
 });
 // The crest, cheek ruffs and long mane have separate wave phases.
 const crest=part(skull,'潮生冠鬃',()=>{
  lock([[0,1.458,1.984],[0,1.79,1.314],[0,2.241,.535],[0,2.114,-.22],[-.046,2.427,-.949],
   [0,2.926,-1.682]],.487,1,[0,.914,.427],-.227,21);
  for(const s of S){
   for(let i=0;i<2;i++){
    const x=.287+i*.394;
    lock(side([[x*.746,1.266,2.255-.092*i],[x,1.608,1.74-.169*i],[x+.114,1.918-.119*i,1.086-.16*i],
     [x+.263,1.896-.119*i,.128-.192*i],[x+.113,2.24-.161*i,-.71],[x+.109,2.614-.239*i,-1.41]],s),
     .361-i*.028,i?0:1,[0,.831,.562],s*.572,18);
    lock(side([[x*.81,1.176,2.287],[x+.179,1.497,1.947],[x+.413,1.756,1.631],[x+.427,2.001,1.464]],s),
     .141,3,[0,.618,.761],s*.612,14)
   }
  }
 });
 const mantles=part(skull,'澄碧雲鬃',()=>{
  for(const s of S){
   const forward=[.662*s,.011,.764];
   for(let i=0;i<6;i++){
    const q=i/5,x=1.214+.271*sin(PI*q),y=1.181-.412*i;
    const w=1.257+.439*sin(.215+q*PI),rise=1.216-1.86*q;
    lock(side([[x-.428,y*.935,1.594],[x+.124,y+.281-.496*q,1.117],[x+.599,y+.37-.641*q,.321],
     [x+w*.61,y+rise*.45,-.26],[x+w*.771,y+rise*.589,-.843],
     [x+w*.878,y+rise-.11,-1.287],[x+w*1.247,y+rise+.441+.194*sin(i*2.1),-1.665]],s),
     .421,[1,0,2,1,0,3][i],forward,s*(.575-i*.062),21,1.137);
    if(i!==1)lock(side([[x-.143,y+.205,1.841],[x+.324,y+.213-.313*q,1.533],
      [x+.729,y+.426-.643*q,.788],[x+.971,y+rise*.562,.212],
      [x+w*.913,y+rise*.714-.134,-.122],[x+w*1.119,y+rise*.787+.174,-.451]],s),
     .236,i%2?1:3,forward,s*.386,16)
   }
   for(let j=0;j<4;j++){
    lock(side([[1.286-.157*j,-.374-.134*j,2.638+.136*j],
      [1.689-.11*j,-.264-.152*j,2.156+.139*j],[1.991-.073*j,-.389-.214*j,1.481+.146*j],
      [2.37-.113*j,-.332-.327*j,1.138+.116*j],[2.749-.1*j,-.23-.323*j,1.066+.071*j],
      [3.083-.084*j,.23-.572*j,.804+.132*j]],s),
      .22,j===1?1:3,[s*.594,-.196,.775],s*.271,17)
   }
  }
 });
 for(const s of S){
  const ear=part(skull,'桃色耳鰭',()=>{
   function edge(v,f){
    const r=pow(Math.max(.0001,sin(PI*v)),.746);
    return [s*(1.711*v+.059*r*f),.694*v+.092*sin(v*TAU)+r*f*.392,
     -.433*v-.109*r+.207*f*f*r]
   }
   surface(18,16,(u,v)=>{
    const f=2*u-1;
    return [...edge(v,f),mix(gradient([wine,rose,coral,peach,ivory],v),pearl,.213*f*f)]
   });
   for(const dir of S){
    strand(Array.from({length:12},(_,i)=>edge(i/11,dir)),
     [.116,.087,.067,.011],[deep,0x54b4c8,ice,ivory],skin,17,8)
   }
   lock(side([[0,.147,-.132],[.351,.44,-.354],[.926,.719,-.662],[1.559,.939,-1.1]],s),
     .316,1,[0,.54,-.85],s*.441,13)
  },s*1.398,.806,1.463);
  fins.push(ear)
 }
 const whiskers=part(skull,'雙龍鬚',()=>{
  for(const s of S){
   const arc=side([[.716,-.09,4.147],[1.069,-.019,4.355],[1.563,-.147,4.295],
    [2.013,-.622,4.091],[2.662,-1.204,3.695],[3.365,-1.357,2.904],[3.956,-1.016,1.548],
    [4.067,-.344,.157],[3.915,.471,-.752],[3.647,.776,-1.593],[3.343,1.037,-2.973]],s);
   strand(arc,[.087,.064,.048,.044,.037,.026,.022,.014,.003],
    [0xe5b08e,ivory,pearl,ivory,pearl,ivory,0xffe4bd],skin,63,9)
  }
 });
 function wave(locks,mode){
  for(const mesh of locks.children){
   const g=mesh.geometry,p=g.attributes.position;
   g.morphAttributes.position=[0,PI/2].map(offset=>{
    const d=p.clone();
    for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j),s=x<0?-1:1;
     if(mode===0){
      const f=clamp((abs(x)-.993)*.084+(4.21-z)*.096,0,1);
      const a=offset+s*.447-7.261*f;
      d.setXYZ(j,x+.213*s*f*sin(a),y+(.67*f+.172*sin(f*PI))*cos(a),z+.246*f*cos(a+.91))
     }else{
      const f=clamp((mode===1?1.609:2.109)-z,0,3.4)/3.4;
      const a=offset+.091*s+2.621*f+y*.438;
      d.setXYZ(j,x+s*.131*f*f*sin(a),y+.261*f*f*cos(a),z+.079*f*sin(a+.982))
     }
    }
    return d
   });
   mesh.updateMorphTargets()
  }
 }
 wave(whiskers,0);wave(mantles,1);wave(crest,2);
 function ripple(o,t,w){
  const a=w*sin(t),b=w*cos(t);
  for(const m of o.children){
   m.morphTargetInfluences[0]=a;m.morphTargetInfluences[1]=b
  }
 }
 function animate(t,joy=0){
  const f=clamp(joy,0,1),q=f*f*(3-2*f);
  const breath=sin(t*1.641),sway=sin(t*.937),blink=pow(Math.max(0,sin(t*1.32-.87)),154);
  const closed=Math.max(q,blink);
  // Crop the iris as the lid moves. A blink must not flatten the pupil.
  eyeTex.repeat.y=1-.939*closed;
  eyeTex.offset.x=.037*sin(t*.736+.473)*sin(t*1.19);
  eyeTex.offset.y=.472*(1-eyeTex.repeat.y);
  skull.rotation.set(.012*breath+.055*q+.019*q*sin(t*3.472),.014*sway,.012*cos(t*1.058)+.068*q*sway);
  skull.scale.y=1+.005*breath;
  chin.rotation.x=.005+.009*cos(t*1.641)+q*.023;
  beard.rotation.set(.083*sin(t*2.044)+.151*q,.097*sway,.114*sin(t*1.424)+.086*q);
  for(let j=0;j<2;j++){
   const s=S[j],twitch=pow(Math.max(0,cos(t*1.731+s*.543)),24);
   eyes[j].visible=closed<.913;
   eyes[j].scale.y=Math.max(.023,1-closed);
   eyes[j].position.y=.056*closed+.008*breath;
   eyes[j].rotation.y=s*.031*sin(t*.779+s*.482);
   sleep[j].visible=closed>=.913;
   arches[j].position.y=.413+.018*breath-.13*closed;
   arches[j].rotation.z=s*(.023*cos(t*.891+.201*s)+.056*closed);
   fins[j].rotation.set(-.144+.063*breath+.118*twitch,s*(.102+.064*sway+.131*twitch),
    s*(.091*cos(1.675*t+s*.162)-.217*q-.071*twitch),'YXZ')
  }
  const gleam=T.MathUtils.smoothstep(f,.357,.856);
  fallen.visible=gleam>0;
  if(fallen.visible){
   fallen.position.set(-1.998+.044*sin(3*t),4.729+1.392*(1-gleam)+.073*sin(t*3.649),-.671);
   fallen.scale.setScalar(gleam*(.934+.128*sin(t*3.873)));
   fallen.rotation.y=-.514+.327*sin(t*1.63);light.material.opacity=.73*gleam
  }
  ripple(mantles,1.972*t,.843+.113*q);
  ripple(crest,1.721*t+.541,.836+.103*q);
  ripple(whiskers,1.567*t,.927+.183*q)
 }
 animate(0,0);
 return {root,animate}
}
