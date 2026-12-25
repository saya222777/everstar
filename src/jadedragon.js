'use strict';
// 澄霄 • The head joint is the origin, the spine points along +Z.
// The caller controls the root and the long swimming body independently.
function buildJadeHead(parent){
 const {sin,cos,abs,pow,sqrt}=Math,S=[-1,1];
 const night=0x15345b,ink=0x131d43,deep=0x164276,blue=0x126494,jade=0x149f99;
 const turquoise=0x42d6b2,ice=0x95f1dd,foam=0xdffff2,ivory=0xfaf1d1;
 const coral=0xfd8876,peach=0xffb88d,rose=0xda556b,wine=0x651e47;
 const bronze=0xac6036,gold=0xeca745,lemon=0xffdf8c,pearl=0xfff8df;
 const skin=mat({side:T.DoubleSide});
 const enamel=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:52,specular:0x5a676a});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:62,specular:0xac6f23});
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
 function orbAt(x,y,z,w,h,d,c,m=base,rz=0,ry=0,rx=0){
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
 // Evergreen, lapis and moon-white locks, sculpted like ribbons with a
 // raised gold vein in the centre, tapering to a twisted point.
 const plumes=[[deep,blue,jade,turquoise,ice],[blue,jade,ice,foam,pearl],
   [night,deep,blue,jade,ice],[turquoise,foam,ivory,pearl,lemon],
   [wine,rose,coral,peach,lemon],[bronze,gold,lemon,ivory,pearl]];
 function lock(points,r,kind=0,front=[0,0,1],twist=.31,n=13,bulk=1){
  const path=spline(points),normal=V(...front).normalize(),k=14;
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
   const a=TAU*u,edge=sin(a),h=cos(a),ridge=h>.98?.156:h>.73?-.014:0;
   const p=center.clone().addScaledVector(x,w*edge)
    .addScaledVector(y,bulk*w*(h*.481+ridge+.233*edge*edge));
   let col=c;
   if(i===0||i===k)col=mix(c,kind===3?ice:lemon,.642);
   else if(i===1||i===k-1)col=mix(c,kind===3?turquoise:night,.367);
   else if(h>.44)col=mix(c,foam,.233);
   else if(h<0)col=mix(c,deep,.227);
   return [p.x,p.y,p.z,col]
  })
 }
 function facet(x,y,z,w,h,d,c,m=enamel){
  b.emit(cached('jadeDrop',()=>new T.OctahedronGeometry(1,1)),matrix(x,y,z,w,h,d,0,0,0),c,m)
 }
 function gem(x,y,z,w,h,d,c){
  facet(x,y,z,w,h,d,gold,metal);
  facet(x,y,z+.341*d,w*.753,h*.822,d*.879,c);
  facet(x-w*.023,y+.12*h,z+.722*d,w*.38,h*.441,d*.561,mix(c,pearl,.422),unlit)
 }
 // Head and muzzle are a single loft. The profile changes from a round
 // skull to a flatter, flared nose, with a softer pale underside.
 const sections=[
  [-.36,1.086,1.111,-1.055],[.063,1.316,1.387,-1.164],
  [.62,1.624,1.588,-1.224],[1.218,1.814,1.587,-1.217],
  [1.814,1.77,1.44,-1.132],[2.301,1.528,1.149,-.967],
  [2.743,1.193,.798,-.799],[3.218,.968,.576,-.764],
  [3.727,1.049,.522,-.821],[4.126,1.023,.469,-.847],
  [4.421,.761,.313,-.793],[4.559,.003,-.247,-.248]
 ];
 const shape=spline(sections.map(([z,w,hi,lo])=>[w,(hi+lo)*.5,z]));
 const thickness=spline(sections.map(([z,w,hi,lo])=>[0,(hi-lo)*.5,z]));
 function skullPoint(a,v){
  const p=shape.getPoint(v);let h=thickness.getPoint(v).y;
  if(v>10/11){const theta=(v*11-10)*PI*.5;p.x=.761*cos(theta);h=.553*cos(theta);p.y=-.24;p.z=4.421+.155*sin(theta)}
  const lateral=sin(a),vertical=cos(a),power=1-.226*clamp((v-.46)*3,0,1);
  return [p.x*Math.sign(lateral)*pow(abs(lateral),power),p.y+h*Math.sign(vertical)*pow(abs(vertical),power),p.z]
 }
 part(skull,'碧玉額與長吻',()=>{
  surface(64,77,(u,v)=>{
   const a=u*TAU,t=cos(a);
   let col=gradient([ice,ivory,ivory,ice,turquoise,jade,blue],(t+1)/2);
   if(t>-.3)col=mix(col,v>.667?turquoise:jade,.216+.244*cos(PI*v*2.64));
   if(t>.72)col=mix(col,deep,(t-.72)*1.078);
   if(v>.883&&t>-.4)col=mix(col,blue,(v-.883)*4.292);
   if(v>.837)col=mix(col,jade,clamp((v-.837)*5.51,0,.87));
   return [...skullPoint(a,v),col]
  });
  // Swept highlights follow the cheekbones and fold at the mouth.
  for(const s of S){
   for(let j=0;j<3;j++){
    const line=Array.from({length:12},(_,k)=>{
     const u=k/11,t=.066+.547*u;
     const [x,y,z]=skullPoint(1.572+j*.196+.114*sin(PI*u),t);
     return [s*(x+.025),y,z]
    });
    strand(line,[.012,.137,.16,.106,.003],[jade,turquoise,ice,ivory],skin,14,8)
   }
   // Reverse-comma nostrils with a coral inner ridge.
   at(.571*s,.294,4.156,.496*s,()=>{
    orbAt(0,0,-.09,.419,.322,.366,turquoise);
    orbAt(0,.05,.114,.326,.249,.204,ice);
    orbAt(0,.077,.207,.251,.175,.136,deep);
    orbAt(0,.098,.241,.221,.151,.108,night);
    orbAt(0,.089,.268,.173,.108,.082,ink);
    strand(side([[-.236,-.023,.247],[-.263,.106,.23],[-.117,.245,.222],[.139,.224,.199],[.274,.081,.166],[.242,-.057,.196]],s),
     [.013,.042,.047,.034,.006],[gold,lemon,ivory],metal,17,7);
    strand(side([[-.184,.069,.316],[-.107,.015,.324],[.053,.005,.328],[.152,.052,.31]],s),
      [.004,.029,.007],[coral,peach,rose],skin,10,6)
   },1,-.514,.325*s);
   // Two swept bands across the temples, inlaid directly in the jade.
   for(let j=0;j<2;j++){
    const mark=Array.from({length:13},(_,i)=>{
     const t=i/12,a=.231+.403*t+.121*j-.049*sin(PI*t);
     const [x,y,z]=skullPoint(a,.551-.226*t-.035*sin(PI*t));
     return [s*(x+.011),y+.023,z+.009]
    });
    strand(mark,[.002,.026,.037,.029,.002],j?[jade,ice,turquoise,blue]:[lemon,gold,lemon,ivory],skin,18,7);
    if(j===0)for(const i of [0,3,5]){
     const [x,y,z]=mark[i];
     orbAt(x,y+.011,z,.039,.042,.042,i?coral:lemon,unlit)
    }
   }
   // Subtle freckles along the bridge of the nose.
   for(let j=0;j<4;j++){
    const a=.658+.102*cos(j*1.423),v=.591+j*.031;
    const [x,y,z]=skullPoint(a,v),r=j%2?.029:.044;
    orbAt(s*x,y,z,r,r,r,j%2?pearl:lemon,unlit)
   }
  }
  // Fine gold and sea-glass scales down the forehead.
  for(let j=0;j<6;j++){
   const z=3.688-.203*j,y=.522+.026*j+.009*j*j;
   at(0,y,z,0,()=>{
    for(const s of S)strand(side([[0,.016,.147],[.135,.034,.048],[.206,.001,-.097]],s),
     [.026,.019,.003],j%2?ice:lemon,skin,7,5)
   },1,.185+j*.076)
  }
 });
 const chin=joint(skull,'下頜',0,-.447,1.875);
 part(skull,'含笑唇線',()=>{
  const half=[];
  for(let j=0;j<=32;j++){
   const v=j/32,a=1.713+.359*sin(v*PI*.752),t=.397+.511*v;
   const [x,y,z]=skullPoint(a,t);
   half.push([x+.018,y-.067,z+.011])
  }
  half.push([.576,-.501,4.518],[.443,-.519,4.546],[.294,-.526,4.557],[.146,-.53,4.569]);
  const seam=[...side(half,-1),[0,-.531,4.569],...side(half,1).reverse()];
  strand(seam,[.006,.038,.048,.052,.061,.056,.048,.038,.006],ink,skin,79,9);
  strand(seam.map(([x,y,z])=>[x,y+.071,z+.004]),[.014,.037,.041,.068,.042,.037,.014],
   [jade,ice,ice,ivory,ice,ice,jade],skin,74,7);
  strand(seam.map(([x,y,z])=>[x,y-.081,z-(z>4.42?.019:.001)]),[.008,.052,.062,.079,.062,.052,.008],
   [ice,ivory,pearl,ivory,ice],skin,74,8);
  for(const s of S){
   const p=half[28];
   strand(side([p,[p[0]+.009,p[1]-.197,p[2]-.042],[p[0]-.039,p[1]-.301,p[2]-.119]],s),
    [.093,.058,.004],[pearl,ivory,lemon],skin,8,8)
  }
 });
 part(chin,'龍頷',()=>{
  orbAt(0,-.322,.646,1.017,.397,1.000,ivory);
  orbAt(0,-.281,1.736,.914,.261,.831,ivory);
  for(const s of S)lock(side([[.177,-.31,2.303],[.496,-.554,1.893],[.624,-.573,1.424],[.345,-.666,.774]],s),
    .156,3,[0,-1,.237],s*.181,11)
 });
 // The beard drifts below the chin, held together with a golden clasp.
 const beard=part(chin,'流蘇頷鬚',()=>{
  lock([[0,0,0],[0,-.443,-.112],[.048,-.919,-.488],[.123,-1.356,-.814],[0,-1.747,-.663]],.262,3,[0,0,1],.491,21);
  for(const s of S){
   for(let j=0;j<3;j++){
    const x=.096+.094*j;
    lock(side([[x,.029,-.073],[x+.057,-.374,-.143],[x+.169,-.767+.05*j,-.393],
      [x+.151,-1.274+.187*j,-.749-.227*j],[x-.093,-1.431+.284*j,-.714-.271*j]],s),
      .145,j===0?1:j===1?3:0,[0,0,1],s*.361,16)
   }
  }
  orbAt(0,-.242,0,.381,.116,.162,gold,metal);
  gem(0,-.327,.147,.117,.21,.064,coral)
 },0,-.389,2.216);

 // A painted iris with a ring of gold and radiating jade stroma. The UVs
 // follow the dome so the highlights stay aligned as the eyelids close.
 const eyeTex=paint(512,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#827899');grad.addColorStop(.62,'#fff5cc');grad.addColorStop(1,'#ffa97f');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.translate(256,246);
  function ellipse(x,y,a,b,fill){
   c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=fill;c.fill()
  }
  ellipse(0,0,226,242,'#101636');
  const iris=c.createLinearGradient(0,-234,0,236);
  for(const [t,col] of [[0,'#0c1542'],[.27,'#174370'],[.57,'#027c91'],[.81,'#30e2bb'],[1,'#fff18f']])iris.addColorStop(t,col);
  ellipse(0,0,199,225,iris);
  for(let i=0;i<147;i++){
   const a=TAU*i/147,f=.233+.192*sin(24*a);
   c.beginPath();c.moveTo(74*sin(a),127*cos(a));
   c.lineTo((187-f*84)*sin(a),(212-f*74)*cos(a));
   c.lineWidth=2+i%4;c.strokeStyle=i%2?'#15245a91':'#68ede96c';c.stroke()
  }
  ellipse(0,0,116,193,'#142149');
  ellipse(0,5,98,181,'#ffb749');
  ellipse(0,-8,90,185,'#0a1236');
  ellipse(0,-34,71,139,'#080f29');
  for(let j=0;j<17;j++){
   const a=j*.154-1.23,w=j%2?2.4:4.8;
   ellipse(175*sin(a),199*cos(a),w,w,'#ffffb3')
  }
  ellipse(-72,-89,54,52,'#fffdf1');
  ellipse(54,-117,17,17,'#ffffff');
  ellipse(-109,21,12,12,'#dcfffe');
  c.save();c.translate(91,71);c.rotate(.218);c.beginPath();
  for(let j=0;j<8;j++){
   const a=j*PI/4,r=j%2?12:41;
   c.lineTo(sin(a)*r,cos(a)*r)
  }
  c.fillStyle='#f9ffff';c.fill();c.restore()
 });
 const eyes=[],arches=[],fins=[],sleep=[];
 const eyeMaterial=new T.MeshBasicMaterial({map:eyeTex,vertexColors:true,side:T.DoubleSide});
 for(const s of S){
  const temple=joint(skull,'碧波眼窩',1.292*s,.329,2.548);
  temple.rotation.set(-.148,.662*s,.141*s,'YXZ');
  part(temple,'翠青眼瞼與雲紋',()=>{
   orbAt(0,0,-.231,.706,.527,.309,deep);
   orbAt(0,.016,-.117,.634,.433,.22,jade);
   surface(27,12,(u,v)=>{
    const x=2*u-1,q=1-2*v,r=pow(Math.max(.00001,1-x*x),.676);
    return [.586*x,.396*q*r,.013+.106*r*sqrt(Math.max(0,1-q*q))-.061*x*x,
     gradient([turquoise,jade,blue,jade,turquoise,ice],v)]
   });
   for(let j=0;j<2;j++){
    strand(side([[-.551,-.041,-.043],[-.243,-.292-.101*j,.079],[.166,-.342-.118*j,.113],
      [.489,-.169-.126*j,.041],[.724,.052-.148*j,-.096],[.942,.124-.196*j,-.193]],s),
     [.005,.052,.058,.061,.034,.004],j?[deep,blue,turquoise,ice]:[bronze,gold,lemon,ivory],j?skin:metal,17,7)
   }
   for(let i=0;i<4;i++){
    const r=.031-.004*i;
    orbAt(s*(.326+.082*i),-.331+.033*i,.047-.025*i,r,r,r,lemon,unlit)
   }
   lock(side([[.31,-.082,.019],[.653,-.047,.072],[.936,.173,-.032],[1.183,.32,-.189]],s),.083,2,[0,0,1],s*.27,11)
  });
  const eye=part(temple,'星海龍瞳',()=>{
   surface(36,20,(u,v)=>{
    const t=(u-.5)*2,q=(1-v)*2-1,r=sqrt(Math.max(0,1-t*t));
    return [.522*t,.339*q*pow(r,1.44)+.048*t*t,
      .066+.169*r*sqrt(Math.max(0,1-q*q))-.066*t*t,
      0xffffff,.5+.671*t+.031*s,.488+.494*q*pow(r,1.44)]
   },eyeMaterial);
   for(const sign of S){
    const lash=[];
    for(let j=0;j<=20;j++){
     const a=(j-10)/10,r=sqrt(Math.max(0,1-a*a));
     lash.push([.522*a*s,.339*sign*pow(r,1.44)+.048*a*a,.066-.066*a*a])
    }
    strand(lash,sign>0?[.019,.052,.061,.074,.026]:[.014,.022,.032,.024],ink,skin,24,8)
   }
   strand(side([[.182,.367,.041],[.391,.264,.052],[.553,.174,.027],[.698,.231,-.036],[.817,.349,-.157]],s),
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
   strand(side([[-.57,.024,.089],[-.343,.161,.224],[.074,.21,.303],[.417,.197,.205],[.752,.254,.069]],s),
    [.011,.032,.034,.021,.001],lemon,metal,16,6);
   for(let j=0;j<4;j++){
    const x=.124+j*.091,r=.043-.006*j;
    orbAt(s*x,.206+j*.005,.317-.039*j,r,r,r,j?ice:coral,unlit)
   }
  },0,.346,.042);
  arches.push(brow)
 }
 // The coral-antlered crown grows in long arcs. Small gold collars and
 // polished turquoise cabochons mark the base of each tine.
 part(skull,'珊瑚角與額心月魄',()=>{
  at(0,1.219,2.262,0,()=>{
   facet(0,0,.063,.483,.717,.114,deep);
   facet(0,.018,.124,.359,.586,.103,night);
   for(const s of S){
    strand(side([[0,-.682,.024],[.137,-.444,.133],[.404,-.069,.104],[.401,.217,.064],[.273,.477,.014],[.002,.714,-.131]],s),
      [.026,.054,.062,.045,.014],[lemon,gold,bronze,gold,lemon],metal,18,7);
    strand(side([[.134,-.388,.147],[.278,-.131,.214],[.251,.161,.217],[.122,.326,.181],[.019,.461,.157]],s),
     [.012,.036,.033,.026,.009],lemon,metal,15,6);
    strand(side([[.291,.276,.097],[.512,.522,.051],[.716,.627,.009],[.839,.593,-.16]],s),
     [.013,.056,.048,.006],[gold,lemon,ivory],metal,10,7);
    orbAt(.379*s,.067,.164,.061,.069,.058,coral,enamel);
    orbAt(.378*s,.094,.211,.02,.024,.016,pearl,unlit)
   }
   gem(0,-.032,.227,.232,.414,.146,turquoise);
   orbAt(0,.486,.107,.082,.086,.078,lemon,unlit);
   orbAt(0,-.551,.137,.047,.059,.046,ice,unlit)
  },1,-1.015);
  for(const s of S){
   at(.956*s,1.245,.793,0,()=>{
    const horn=(p,w,c,n=23,k=11)=>strand(side(p,s),w,c,enamel,n,k);
    horn([[0,-.334,0],[-.007,.136,.006],[.183,.539,-.067],[.362,.904,-.282],
     [.517,1.29,-.304],[.49,1.716,-.441],[.679,2.149,-.739],[.824,2.408,-.817],[.813,2.791,-.808]],
     [.307,.281,.229,.199,.166,.141,.114,.083,.049,.003],
     [bronze,gold,lemon,ivory,lemon,coral,peach],34,13);
    horn([[.306,.834,-.25],[.692,1.117,-.374],[1.045,1.224,-.371],
      [1.385,1.588,-.421],[1.436,2.053,-.416]],
     [.168,.134,.098,.069,.005],[gold,lemon,ivory,peach,coral]);
    horn([[1.134,1.289,-.403],[1.477,1.453,-.524],[1.708,1.777,-.658]],
     [.094,.074,.004],[ivory,peach,coral],15,9);
    horn([[.122,.454,-.131],[-.114,.878,.109],[-.207,1.134,.233],
      [-.276,1.404,.272],[-.131,1.787,.239]],
     [.182,.138,.091,.061,.003],[gold,lemon,ivory,peach,coral]);
    horn([[-.171,1.061,.198],[-.386,1.304,.146],[-.521,1.659,.089]],
     [.092,.071,.004],[lemon,ivory,coral],15,9);
    horn([[.52,1.867,-.547],[.386,2.257,-.688],[.387,2.515,-.736]],
     [.105,.076,.004],[ivory,peach,coral],15,9);
    // Rings of etched brass at the antler roots.
    for(const [x,y,z,r,r2,c] of [[.04,.246,-.019,.268,.284,bronze],
     [.064,.309,-.019,.274,.27,lemon],[.098,.381,-.028,.257,.265,gold],
     [.121,.445,-.046,.249,.258,jade],[.148,.501,-.071,.249,.26,lemon]]){
     cyl(s*x,y,z,r,r2,.081,c,metal,21,-.165,0,-s*.469)
    }
    gem(.116*s,.381,.239,.084,.139,.043,coral);
    at(.513*s,1.574,-.412,0,()=>{
     cyl(0,0,0,.162,.17,.084,gold,metal,16,-.289);
     ring(0,.011,0,.168,.017,lemon,metal,1.318,0,0,17)
    });
    for(let j=0;j<7;j++){
     const a=1.53+j*.826;
     orbAt((.25+.192*cos(a))*s,.654+j*.023,-.184+.2*sin(a),.029,.041,.029,pearl,unlit)
    }
   });
   // Floating jewels inside the arch, hung by a tiny filigree chain.
   const arc=side([[1.493,2.828,.451],[1.716,2.434,.442],[1.941,2.349,.493],[2.164,2.551,.475]],s);
   strand(arc,.016,gold,metal,16,5);
   const path=spline(arc);
   for(let j=0;j<9;j++){
    const p=path.getPointAt((j+.5)/9);
    orbAt(p.x,p.y,p.z,.034,.036,.032,j%2?lemon:pearl,metal)
   }
   strand(side([[1.911,2.355,.487],[1.917,2.214,.482],[1.912,2.081,.496]],s),.022,gold,metal,5,6);
   gem(s*1.915,2.093,.483,.093,.174,.064,coral)
  }
 });
 // A crown of waved locks, turquoise on the underside, opal above.
 const crest=part(skull,'潮生冠鬃',()=>{
  lock([[0,1.279,2.045],[0,1.703,1.603],[.036,2.171,.862],[.03,2.114,.068],[-.086,2.424,-.491],
   [0,2.777,-1.074]],.427,1,[0,.837,.538],-.226,21);
  for(const s of S){
   for(let i=0;i<3;i++){
    const x=.254+i*.254;
    lock(side([[x*.717,1.167,2.163-.085*i],[x,1.602,1.78-.166*i],[x+.073,1.932-.105*i,1.183-.134*i],
     [x+.161,1.921-.115*i,.507-.187*i],[x+.038,2.223-.202*i,-.251-.062*i],[x+.004,2.321-.316*i,-1.078]],s),
     .284-i*.014,[0,3,2][i],[0,.784,.618],s*.681,17)
   }
   lock(side([[.222,1.296,2.14],[.374,1.676,1.68],[.388,1.862,1.141],[.252,2.086,.715]],s),
    .064,5,[0,.718,.689],s*.312,14)
  }
 });
 const mantles=part(skull,'碧海疊浪長鬃',()=>{
  for(const s of S){
   const forward=[.681*s,.045,.762];
   for(let i=0;i<7;i++){
    const q=i/6,x=1.268+.206*sin(PI*q),y=.941-.293*i;
    const w=1.11+.463*sin(.21+q*PI);
    lock(side([[x-.267,y,1.619],[x+.186,y+.243-.447*q,1.106],[x+.552,y+.331-.662*q,.398],
     [x+w*.591,y+.384-.859*q,-.187],[x+w*.842,y+.471-1.056*q,-.492],[x+w,y+.816-1.554*q,-1.146]],s),
     .392,[2,0,1,2,0,1,2][i],forward,s*(.687-i*.041),18);
    lock(side([[x-.079,y+.179,1.839],[x+.381,y+.196-.278*q,1.421],
      [x+.656,y+.396-.569*q,.816],[x+.919,y+.332-.85*q,.334],[x+w*.953,y+.575-1.056*q,-.201]],s),
     .258,[1,3,0,1,3,0,1][i],forward,s*.507,15);
    if(i===2||i===4||i===6){
     lock(side([[x+.117,y+.16,1.58],[x+.528,y+.317-.404*q,1.171],
      [x+.827,y+.551-.899*q,.797],[x+1.296,y+.457-.862*q,.283],[x+1.671,y+.776-1.241*q,-.126]],s),
      .102,i===4?4:5,forward,s*.412,16)
    }
   }
   // The pale cheek tufts sweep back from the jaw, curled like breaking foam.
   for(let j=0;j<4;j++){
    lock(side([[1.248-.161*j,-.439-.103*j,2.593+.128*j],
      [1.698-.111*j,-.366-.194*j,2.169+.061*j],
      [1.996-.065*j,-.467-.256*j,1.507+.043*j],
      [2.478-.102*j,-.312-.337*j,1.294-.126*j],
      [2.654-.179*j,.063-.446*j,.875-.182*j]],s),
     .207,j===1?1:3,[s*.595,-.256,.775],s*.468,16)
   }
  }
 });
 part(skull,'金線如意紋',()=>{
  for(const s of S){
   const scroll=[[1.694,-.158,2.006],[1.845,-.279,1.981],[2.021,-.208,1.687],
      [2.222,-.015,1.562],[2.447,.038,1.502],[2.52,-.098,1.374],[2.454,-.241,1.381],
      [2.338,-.243,1.451],[2.319,-.139,1.467]];
   strand(side(scroll,s),[.011,.042,.053,.049,.04,.017],[gold,lemon,lemon,gold],metal,24,7);
   orbAt(2.313*s,-.136,1.469,.051,.051,.054,pearl,unlit);
   for(let i=0;i<4;i++){
    const r=.051-.007*i;
    orbAt(s*(2.113+.121*i),-.357+.096*i,1.762-.082*i,r,r,r,ice,unlit)
   }
   at(1.877*s,.439,1.794,.743*s,()=>{
    orbAt(0,0,-.067,.264,.274,.116,night);
    ring(0,0,.017,.211,.034,gold,metal,0,0,0,23);
    gem(0,0,.051,.174,.184,.105,coral);
    for(let j=0;j<9;j++)orbAt(.229*sin(j*TAU/9),.229*cos(j*TAU/9),.057,.026,.028,.026,lemon,unlit)
   })
  }
 });
 for(const s of S){
  const ear=part(skull,'藍珊瑚耳鰭',()=>{
   // Fluted sea-shell shape, translucent colour in the recesses.
   surface(21,18,(u,v)=>{
    const f=2*u-1,r=pow(Math.max(.0001,sin(PI*v)),.708);
    const x=1.842*v+.049*r*f,y=.884*v+.182*sin(v*PI*2.108)+r*f*.394;
    const z=-.523*v-.116*r+.176*f*f*r+.025*cos(4*PI*u);
    return [s*x,y,z,gradient([night,rose,coral,peach,ivory],v)]
   });
   for(const dir of S){
    const pts=Array.from({length:10},(_,i)=>{
     const v=i/9,r=pow(Math.max(.0001,sin(PI*v)),.708);
     return [s*(1.842*v+.049*r*dir),.884*v+.182*sin(v*PI*2.108)+r*dir*.394,-.523*v+.079*r]
    });
    strand(pts,[.149,.091,.068,.017],[deep,blue,turquoise,lemon],skin,17,8)
   }
   for(let j=0;j<3;j++){
    lock(side([[0,0,-.117],[.512,.368-.25*j,-.336],[1.153,.541-.281*j,-.622],[1.647,.688-.351*j,-.824]],s),
     .197,j===1?2:1,[0,0,-1],s*.418,12);
    strand(side([[.04,0,.039],[.47,.318-.113*j,-.15],[.786,.424-.108*j,-.302],[1.324,.507-.152*j,-.335]],s),
     [.026,.034,.006],j===0?lemon:ivory,skin,9,5)
   }
  },s*1.458,.777,1.454);
  fins.push(ear)
 }
 // A line of sunlight in each waving whisker, and a second finer strand
 // which curves back under the cheek. Use two quadrature morph targets
 // for each mesh so highlights and ornaments travel with the strands.
 const whiskers=part(skull,'雙龍鬚',()=>{
  for(const s of S){
   const arc=side([[.766,-.152,4.029],[1.073,.123,4.223],[1.457,.087,4.319],[1.871,-.291,4.213],
    [2.427,-.978,3.709],[2.881,-1.203,2.812],[3.322,-.896,1.163],
    [3.659,-.028,-.674],[3.547,.284,-1.943],[2.978,.513,-3.833],[2.913,.923,-4.731]],s);
   strand(arc,[.142,.079,.061,.053,.046,.031,.026,.022,.016,.002],
    [gold,ivory,ivory,ice,ice,turquoise,jade,ice,foam],skin,68,10);
   const path=spline(arc);
   const light=[];
   for(let j=0;j<54;j++){
    const u=j/53,p=path.getPointAt(u);
    const r=.058*pow(1-u,.745);
    light.push([p.x+s*.412*r,p.y+r*.78,p.z+.637*r])
   }
   strand(light,[.025,.018,.012,.009,.002],[lemon,pearl,ice,turquoise,ice],unlit,57,5);
   strand(side([[.801,-.059,4.039],[1.169,.073,4.235],[1.632,-.371,4.077],
     [1.983,-.926,3.649],[2.386,-1.421,2.397],[2.872,-1.657,.885],
     [3.136,-1.493,-.416],[3.457,-.833,-1.453]],s),
    [.105,.062,.054,.037,.026,.007],[ice,ivory,ivory,gold,coral],skin,41,7);
   for(let j=0;j<4;j++){
    const p=path.getPointAt(.029+j*.007),r=.131-.009*j;
    orbAt(p.x,p.y,p.z,r*1.193,r*1.21,r*1.21,j===2?coral:gold,metal)
   }
   for(let j=0;j<8;j++){
    const p=path.getPointAt(.726+j*.031),r=.034-.002*j;
    orbAt(p.x,p.y,p.z,r,r,r,j%2?ice:lemon,unlit)
   }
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
      d.setXYZ(j,x+.294*s*f*sin(a),y+(.67*f+.172*sin(f*PI))*cos(a),z+.246*f*cos(a+.91))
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
  const breath=sin(t*1.641),sway=sin(t*.937),blink=pow(Math.max(0,sin(t*1.727+.721)),143);
  const closed=Math.max(q,blink);
  // Crop the iris as the lid moves. A blink must not flatten the pupil.
  eyeTex.repeat.y=1-.939*closed;
  eyeTex.offset.y=.472*(1-eyeTex.repeat.y);
  skull.rotation.set(.012*breath+.055*q+.019*q*sin(t*3.472),.014*sway,.012*cos(t*1.058)+.073*q*sway);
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
   arches[j].position.y=.346+.018*breath-.106*closed;
   arches[j].rotation.z=s*(.023*cos(t*.891+.201*s)+.056*closed);
   fins[j].rotation.set(-.144+.063*breath+.118*twitch,s*(.102+.064*sway+.131*twitch),
    s*(.091*cos(1.675*t+s*.162)-.217*q-.071*twitch),'YXZ')
  }
  ripple(mantles,1.972*t,.843+.113*q);
  ripple(crest,1.721*t+.541,.836+.103*q);
  ripple(whiskers,1.567*t,.927+.183*q)
 }
 animate(0,0);
 return {root,animate}
}
