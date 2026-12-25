'use strict';
// 霜星舞會 • A fir assembled from individually swept boughs and pine sprays.
// This actor owns its lights and ornaments. The ballroom owns the floor,
// player collision, action and saved state.
function buildFrostTree(api){
 const {sin,cos,sqrt,pow,abs}=Math,S=[-1,1];
 const wine=0x780e32,ruby=0xdb133c,scarlet=0xff3236,rose=0xff6e75;
 const plum=0x771e61,lilac=0xba73dd,navy=0x132c61,blue=0x1568ac;
 const jade=0x00ab91,teal=0x09646b,aqua=0x56e5cc,ice=0xaff5fa,snow=0xf4ffff;
 const bronze=0x9a471c,brass=0xce7622,gold=0xffb322,honey=0xffd773,cream=0xfff1c5;
 let state=19562031;
 function rr(a=0,b=1){
  state=(Math.imul(1664525,state)+1013904223)>>>0;
  return a+(b-a)*state/4294967296
 }
 const choose=items=>items[Math.floor(rr(0,items.length))];
 const root=new T.Group();root.name='霜星聖誕樹';root.position.set(0,0,-21);scene.add(root);
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:55,specular:0xcd8c48,side:T.DoubleSide});
 const glaze=new T.MeshPhongMaterial({vertexColors:true,shininess:85,specular:0xc8deff,side:T.DoubleSide});
 const silk=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0xa85844,side:T.DoubleSide});
 const pine=mat({side:T.DoubleSide});
 const batchTree=(label,draw,p=root)=>batch(label,draw,p,false);
 const R=y=>.183+4.995*pow(clamp(1-(y-1.63)/14.66,0,1),.861);
 const point=(a,y,r=R(y))=>[sin(a)*r,y,cos(a)*r];
 function ball(x,y,z,w,h,d,c,m=glaze,n=11){
  b.emit(cached('frost'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.634))),matrix(x,y,z,w,h,d,0,0,0),c,m)
 }
 function sheet(n,k,fn,m=pine){
  const g=new T.PlaneGeometry(1,1,n,k),pos=g.attributes.position,uv=g.attributes.uv;
  const colors=[];
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,u,v]=fn(i/n,j/k,i,j),col=tint(c);
   pos.setXYZ(j*(n+1)+i,x,y,z);colors.push(col.r,col.g,col.b);
   if(u!==undefined)uv.setXY(j*(n+1)+i,u,v)
  }
  g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);
  const out=b.parts.get(m).color,start=out.length-colors.length;
  for(let i=0;i<colors.length;i++)out[start+i]=colors[i];
  g.dispose()
 }
 function thread(pts,r,c,m=metal,n=17,k=5){
  const path=new T.CatmullRomCurve3(pts.map(a=>V(...a))),g=new T.TubeGeometry(path,n,r,k,false);
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function glint(x,y,z,r,c=cream,m=unlit,n=4,rot=0){
  face(Array.from({length:2*n},(_,i)=>{
   const a=rot+i*PI/n,l=i%2?(n===4?.191:.429)*r:r;
   return [x+sin(a)*l,y+cos(a)*l]
  }),z,c,m)
 }
 // Needle clusters and snow loaded tips drawn at full resolution. Every
 // spray is an actual curved mesh, including those on the underside.
 function needles(frost){
  const map=paint(512,640,(c,w,h)=>{
   const twig=(x,y,u,v,r,color)=>{
    c.strokeStyle=color;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   };
   c.lineCap='round';
   twig(253,625,257,53,11,'#24423c');
   const greens=['#063d3c','#166255','#19856b','#31a280','#55bb8c','#85d1ab'];
   const hoarfrost=['#204c56','#38808c','#71b6bc','#92d6dc','#e0fbff','#fbffff'];
   function branch(x,y,dx,dy,k){
    const angle=Math.atan2(dy,dx),l=Math.hypot(dx,dy),a=Math.cos(angle),b=Math.sin(angle);
    twig(x,y,x+dx,y+dy,6,greens[1]);
    const count=Math.ceil(l*.193);
    for(let j=0;j<=count;j++)for(const s of S){
     const u=j/count,ex=x+u*dx,ey=y+u*dy;
     const q=angle+s*(.927-.497*u+rr(-.269,.269)),d=rr(29,59)*(1-.4*u);
     const col=frost&&u>.52+k*.13?hoarfrost:greens;
     twig(ex,ey,ex+d*cos(q),ey+d*sin(q),rr(6,11),col[1]);
     twig(ex+3*b,ey-3*a,ex+d*cos(q),ey+d*sin(q)-4,rr(3,7),col[Math.floor(rr(2,5))]);
     twig(ex+3*b,ey-3*a,ex+d*cos(q)*.873,ey+d*sin(q)*.873-4,2,col[5])
    }
    if(frost&&k>.078){
     c.fillStyle='#d9f2ff';c.beginPath();
     for(let j=0;j<12;j++){
      const u=.62+.034*j;
      c.ellipse(x+dx*u,y+dy*u-14,rr(11,23),rr(4,9),angle,0,TAU)
     }
     c.fill()
    }
   }
   for(let j=0;j<15;j++)for(const s of S){
    const u=j/15,y=612-u*514+rr(-8,8);
    branch(256,y,s*(48+139*sin(.713+u*2.319))*rr(.83,1.076),-rr(66,137)*(1-.63*u),rr())
   }
   branch(255,578,3,-532,0)
  });
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  return mat({map,alphaTest:.48,side:T.DoubleSide})
 }
 const sprays=[needles(false),needles(true)];
 function bough(len,drop,width,hoar,colour){
  const rise=rr(.113,.334);
  // A broad, shielded face over a darker lower whorl.
  sheet(6,5,(u,v)=>{
   const x=u*2-1,taper=.091+.971*pow(sin(.72+2.41*v),.639);
   const y=-drop*pow(v,.719)+rise*pow(v,7)-.251*x*x*taper;
   const c=tint(colour).clone().multiplyScalar(.368+.604*v+.218*(1-x*x));
   return [x*width*taper,y,v*len*.963,c]
  });
  function frond(x,y,z,w,l,a,pitch,twist,frost){
   at(x,y,z,a,()=>{
    const c=frost?0xf0fbff:choose([0xb6ebde,0x9be4ca,0xa7c5dd,0xd8ffe3,0xd0e3d9]);
    sheet(2,3,(u,v)=>{
     const q=2*u-1;
     return [w*q,.147*sin(v*PI)+.089*v*v-q*q*.114,l*v,c,u,v]
    },sprays[+frost])
   },1,pitch,twist)
  }
  frond(0,.037,0,width*1.1,sqrt(len*len+drop*drop)*1.055,0,Math.atan2(drop-rise,len),.062,hoar);
  for(let j=0;j<4;j++)for(const s of S){
   const q=.193+.192*j,l=len*(.472-.052*j),w=width*(.65-.071*j);
   const a=s*(.893-.083*j)*Math.min(1,.453+width/len);
   frond(s*width*.103,.07-drop*pow(q,.719),len*q,w,l,a,rr(-.053,.318)+.246*drop/len,s*rr(-.331,.483),hoar&&rr()<.689)
  }
  if(len>1.234)frond(0,.073-drop*.68,len*.572,width*.541,len*.411,.191,.057,1.466,false)
 }
 batchTree('藍杉與積雪松枝',()=>{
  cyl(0,8.131,0,.119,.696,16.212,0x452027,base,16);
  cyl(0,8.842,0,.093,3.846,14.245,0x043934,pine,30);
  for(let j=0;j<132;j++){
   const a=TAU*j/132,l=1.136+.316*cos(j*3.618),r=3.151+.224*sin(.9335*j);
   at(...point(a,1.781+.172*cos(j*.886),r),a,()=>{
    sheet(2,3,(u,v)=>{
     const q=2*u-1;
     return [.481*q,-.246*v-.145*q*q,v*l,0xd0f8de,u,v]
    },sprays[+(j%4===0)])
   },1,.157+.172*sin(j*1.92),.487*sin(2.516*j))
  }
  for(let j=0;j<16;j++){
   const h=1.612+j*.939,r=R(h),count=Math.round(5.044+3.373*r);
   const offset=j*2.396;
   for(let i=0;i<count;i++){
    const a=offset+TAU*i/count+rr(-.044,.044),reach=r*rr(.957,1.015);
    const start=reach*rr(.199,.322),length=reach-start;
    const depth=.351+.251*length+rr(.033,.236),width=reach*PI/count*rr(1.17,1.524);
    at(start*sin(a),h+depth-.174+rr(-.16,.133),start*cos(a),a,()=>{
     bough(length,depth,width,rr()<.456,choose([0x115a43,0x0b564f,0x084b4d,0x096352,0x1d6b53]));
     const xx=width*.447,top=rr(.161,.332),distance=.903*length;
     if(j<15)for(const s of S)at(s*xx,top-depth*.54,length*.559,s*rr(.13,.44),()=>{
      sheet(2,2,(u,v)=>[(u*2-1)*width*.821,-.131*(2*u-1)**2,distance*.439*v,0xc9e9de,u,v],sprays[+(rr()<.233)])
     },1,rr(-.303,.189),s*rr(.367,1.426))
    })
   }
  }
 });
 const shine=[],bulbs=[];
 for(let j=0;j<5;j++){
  shine.push(new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));
  bulbs.push(new T.MeshBasicMaterial({vertexColors:true,fog:false}))
 }
 function lamp(x,y,z,r,c,group=0,bright=false){
  orb(x,y,z,r,r,r,c,bulbs[group]);
  const a=Math.atan2(x,z);
  const d=bright?18:12;
  plane(x,y,z,r*d,r*d,c,shine[group],a);
  if(bright)at(x,y,z,a,()=>{
   glint(0,0,.036,r*2.66,c,unlit,4,.193);
   glint(0,0,.045,r*1.931,cream,unlit,4,.844)
  })
 }
 // Silken loops, pleated at the knot, with separate split tails.
 function bow(scale,c=ruby,trim=honey){
  at(0,0,0,0,()=>{
   for(const s of S){
    sheet(8,4,(u,v)=>{
     const a=TAU*u,w=sin(PI*u),h=(v-.5)*(.142+w*.492);
     const col=v===0||v===1?trim:cos(a)<-.17?c:0xaa1729;
     return [s*(.037+w*.599),h+w*.098+.092*sin(a)*w,
      .168*sin(a)*w-.06*(v-.5)**2,col]
    },silk);
    sheet(4,6,(u,v)=>{
     const swerve=.387*v+.078*sin(v*PI);
     return [s*(swerve+(u-.5)*(.186+.153*v)),-.777*v+.127*pow(v,9)*(1-abs(2*u-1)),.114*sin(PI*v)-.093*v,
      u===0||u===1?trim:c]
    },silk)
   }
   orb(0,0,.057,.162,.176,.139,c,silk,1);
   glint(0,0,.201,.104,trim,unlit,5)
  },scale)
 }
 // Meandering ribbon with two metallic welts, in woven shades of red.
 const ribbon=(u,v)=>{
  const a=u*TAU*4.592+.741,center=1.711+13.786*u+.241*sin(3*a)+.083*sin(7*a);
  const w=(.517-.274*u)*(1+.154*sin(5*a));
  const y=center+(v-.5)*w;
  const r=R(y)+.089+.116*cos(a*6)+.072*sin(PI*v);
  const c=v===0||v===1?gold:v<.155||v>.845?honey:v<.259||v>.741?ruby:v<.5?wine:scarlet;
  return [...point(a,y,r),c]
 };
 batchTree('赤緞金邊與蝴蝶結',()=>{
  sheet(436,10,ribbon,silk);
  for(const u of [0,1]){
   const [x,y,z]=ribbon(u,.5);
   at(x,y+.137,z,.741+u*TAU*4.592,()=>bow(u?.48:.931,wine,gold))
  }
  for(let j=0;j<162;j++){
   const u=(j+.5)/162,a=u*TAU*4.592+.741;
   const [x,y,z]=ribbon(u,.5);
   at(x,y,z,a,()=>{
    if(j%9===3)bow(1.286-u*.615);
    else glint(0,0,.037,.071-.024*u,honey,unlit,4,.248)
   },1,-.301)
  }
 });
 batchTree('雪松枝上的暖光珍珠',()=>{
  // The long descending string has scallops at every hanging point.
  for(let j=0;j<8;j++){
   const count=13-j,offset=j*.539;
   const y=2.326+j*1.847;
   const loc=(u)=>{
    const a=u*TAU+offset,h=y+.373*cos(a*count-.431*j)+.167*sin(3*a);
    return point(a,h,R(h)+.221+.045*cos(6*a))
   };
   thread(Array.from({length:12*count+1},(_,i)=>loc(i/(12*count))),.029,brass,metal,count*10,4);
   const k=Math.ceil(2*PI*R(y)/.283);
   for(let i=0;i<k;i++){
    const [x,y,z]=loc(i/k),c=choose([cream,cream,honey,gold,cream,aqua,0xff7444]);
    lamp(x,y,z,rr(.045,.081),c,i%5,i%6===1)
   }
  }
  // Stars deep in the greenery, at irregular heights between the wires.
  for(let i=0;i<233;i++){
   const y=rr(1.68,15.967),a=rr(0,TAU);
   lamp(...point(a,y,R(y)+rr(-.27,.158)),rr(.037,.078),choose([cream,cream,honey,rose,ice]),i%5,i%11===2)
  }
 });
 // Glass baubles. The painted reflections stay round even with indoor light.
 const glassMap=paint(384,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [t,k] of [[0,'#efefef'],[.239,'#ffffff'],[.47,'#c5bcce'],[.523,'#655467'],[.673,'#9b8296'],[.93,'#ffffff'],[1,'#e1e2e5']])g.addColorStop(t,k);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<5;j++){
   const x=j*w/4;
   c.beginPath();c.ellipse(x,h*.361,11,29,.275,0,TAU);c.fillStyle='#ffffff';c.fill();
   c.fillRect(x-42,h*.5,84,4)
  }
 });
 const glass=new T.MeshPhongMaterial({vertexColors:true,map:glassMap,shininess:36,specular:0xbfcfff});
 function bauble(type,c){
  beam(0,0,0,0,-.316,0,.021,brass,metal,5);
  cyl(0,-.331,0,.069,.083,.091,gold,metal,7);
  if(type===0){
   const y=-.568;
   ball(0,y,0,.239,.253,.239,c,glass,10);
   orb(-.081,y+.099,.201,.043,.052,.019,cream,unlit);
   orb(-.121,y+.064,.196,.021,.023,.024,cream,unlit);
   for(let i=-2;i<=2;i++)at(0,y,0,i*.562,()=>{
    glint(0,-.037,.249,i%2?.034:.073,i%2?gold:cream,unlit,4)
   })
  }else if(type===1){
   cyl(0,-.511,0,.096,.194,.293,gold,metal,11);
   cyl(0,-.644,0,.201,.239,.098,honey,metal,12);
   cyl(0,-.69,0,.226,.206,.028,bronze,metal,11);
   orb(0,-.713,0,.083,.079,.083,scarlet,glaze,1);
   for(let i=-2;i<=2;i++)at(0,-.591,0,i*.617,()=>glint(0,0,.173,.052,ruby,unlit,4))
  }else if(type===2){
   b.emit(cached('frostgem',()=>new T.OctahedronGeometry(1,1)),matrix(0,-.553,0,.165,.231,.165,0,0,0),c,glaze);
   cyl(0,-.834,0,.072,.005,.422,ice,glaze,6);
   glint(0,-.513,.167,.081,snow,unlit);
   orb(0,-1.044,0,.029,.029,.029,ice,unlit)
  }else{
   const m=type===3?honey:ice;
   for(let i=0;i<6;i++)at(0,-.631,0,0,()=>{
    box(0,.148,0,.031,.314,.036,m,unlit);
    for(const s of S)box(s*.046,.187,0,.024,.124,.024,m,unlit,0,0,-s*.814)
   },1,0,TAU*i/6);
   orb(0,-.631,0,.081,.081,.081,c,glaze,1)
  }
 }
 function chalet(col){
  box(0,-.431,0,.484,.411,.321,col,base);
  box(0,-.637,0,.561,.042,.39,gold,metal);
  face([[-.242,-.231],[.242,-.231],[0,-.046]],.159,col,base);
  face([[-.242,-.231],[.242,-.231],[0,-.046]],-.159,col,metal);
  box(-.161,-.108,-.034,.084,.168,.074,brass,metal);
  for(const s of S){
   box(s*.144,-.172,0,.429,.066,.414,wine,base,0,0,-s*.652);
   box(s*.144,-.132,0,.429,.05,.426,snow,base,0,0,-s*.652);
   box(s*.151,-.421,.172,.087,.102,.028,honey,unlit);
   box(s*.151,-.421,.189,.096,.014,.017,brass,metal)
  }
  box(0,-.501,.177,.138,.239,.02,teal,base);
  orb(.044,-.504,.193,.018,.016,.015,honey,unlit);
  glint(0,-.243,.17,.071,cream,unlit,5)
 }
 function candy(){
  const path=new T.CatmullRomCurve3([[.119,-.222,0],[.113,-.116,0],[.017,-.055,0],
    [-.091,-.077,0],[-.144,-.168,0],[-.139,-.357,0],[-.131,-.826,0]].map(a=>V(...a)));
  const frames=path.computeFrenetFrames(28,false);
  sheet(7,28,(u,v,i,j)=>{
   const a=u*TAU+v*8*PI,p=path.getPointAt(v).addScaledVector(frames.normals[j],.052*sin(a)).addScaledVector(frames.binormals[j],.052*cos(a));
   return [p.x,p.y,p.z,j%4<2?scarlet:snow]
  },glaze);
  orb(-.131,-.826,0,.049,.056,.047,snow,base)
 }
 batchTree('聖夜彩球與冰花',()=>{
  const hooks=[];
  for(let j=0;j<4;j++){
   const h=3.619+j*2.839,n=10-j*2;
   for(let i=0;i<n;i++){
    const a=(i+.219+j*.214)*TAU/n,y=h+.206*cos(i*7.819);
    hooks.push(point(a,y-.509,R(y)+.323));
    at(...point(a,y,R(y)+.323),a,()=>{
     beam(0,0,-.558,0,-.166,0,.013,brass,metal);
     if(i%2===0)at(0,-.164,0,0,()=>chalet(j%2?navy:ruby),.938);
     else at(0,-.136,0,0,()=>candy(),.874,0,.349)
    })
   }
  }
  for(let j=0;j<10;j++){
   const h=2.681+1.393*j,n=Math.round(R(h)*4.82);
   for(let i=0;i<n;i++){
    const a=(i+rr(-.18,.18))*TAU/n+.693*j,y=h+rr(-.296,.391);
    const r=R(y)+.353;
    const type=choose([0,0,0,0,0,1,2,3,4]),c=choose([ruby,scarlet,rose,jade,ice,gold,blue,lilac]);
    const sz=rr(.747,1.181)*(1-j*.019),p=point(a,y,r);
    if(hooks.some(([x,h,z])=>Math.abs(y-.541*sz-h)<.601 && Math.hypot(p[0]-x,p[2]-z)<.531))continue;
    at(...p,a,()=>{
     beam(0,0,-.373,0,0,0,.024,bronze,metal,4);
     bauble(type,c)
    },sz)
   }
  }
 });
 // The folded face of the star has 20 gilt facets, viewed from either side.
 const crown=new T.Group();crown.position.y=17.643;crown.name='霜星冠';root.add(crown);
 const starLight=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const starHalo=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,depthWrite:false,
  side:T.DoubleSide,blending:T.AdditiveBlending,fog:false});
 function starFace(radius,z,depth,colors,m){
  const p=[],c=[];
  for(let j=0;j<10;j++){
   const ang=j*PI/5,next=ang+PI/5,a=radius*(j%2?.438:1),d=radius*(j%2?1:.438);
   p.push(0,0,z+depth,-a*sin(ang),a*cos(ang),z,-d*sin(next),d*cos(next),z);
   for(const color of [colors[2],colors[j%2],colors[j%2]]){const t=tint(color);c.push(t.r,t.g,t.b)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);
  const out=b.parts.get(m).color,start=out.length-c.length;
  for(let j=0;j<c.length;j++)out[start+j]=c[j];g.dispose()
 }
 const star=batchTree('聖夜五芒星與雙面鑲金',()=>{
  ring(0,0,0,1.097,.041,gold,metal,0,0,0,53);
  ring(0,0,0,1.22,.025,honey,unlit,0,0,0,55);
  for(let i=0;i<40;i++)at(0,0,0,0,()=>{
   if(i%8===4){
    cyl(0,1.22,0,.063,.001,.416,ice,unlit,5);
    cyl(0,1.568,0,.001,.063,.308,honey,unlit,5);
    orb(0,1.349,0,.092,.131,.092,jade,glaze,1)
   }else orb(0,1.15,0,.034,.045,.034,cream,unlit)
  },1,0,TAU*i/40);
  for(const s of S)at(0,0,0,s<0?PI:0,()=>{
   starFace(1.56,0,.363,[gold,honey,cream],metal);
   starFace(1.372,.109,.337,[0xff9d32,0xffe568,cream],unlit);
   starFace(1.174,.211,.338,[0xc54114,0xff9c1f,0xffda75],starLight);
   starFace(.967,.284,.284,[0xffc94f,0xfff6b3,snow],starLight);
   for(let j=0;j<5;j++)at(0,0,0,0,()=>{
    orb(0,.834,.432,.073,.113,.062,cream,unlit);
    beam(0,.333,.523,0,1.168,.253,.024,honey,unlit,5,.004)
   },1,0,TAU*j/5);
   ring(0,0,.566,.299,.057,gold,metal,0,0,0,25);
   orb(0,0,.557,.264,.264,.174,aqua,starLight,1);
   glint(0,0,.722,.258,cream,unlit,5);
   plane(0,0,.721,3.763,3.763,gold,starHalo)
  });
 },crown);
 const rays=batchTree('星冠放光',()=>{
  for(let i=0;i<30;i++)at(0,0,0,0,()=>{
   const w=i%3?.034:.059,h=i%3?1.633:1.94;
   face([[0,.977],[w,1.259],[0,h],[-w,1.259]],0,i%2?honey:snow,starLight);
   if(i%3===0)glint(0,h,.013,.124,honey)
  },1,0,TAU*i/30);
  ring(0,0,-.011,1.706,.012,ice,starLight,0,0,0,67);
  plane(0,0,-.287,9,9,honey,starHalo)
 },crown);
 const orbit=batchTree('霜星塵軌',()=>{
  for(let k=0;k<3;k++)for(let i=0;i<64;i++){
   const a=TAU*(k/3-i*.00386),r=2.119+.228*cos(a*3),h=.712*sin(a*2);
   const d=.047*(1-i/65);
   orb(sin(a)*r,h,cos(a)*r,d,d,d,k===1?ice:honey,starLight);
   if(i===0)at(sin(a)*r,h,cos(a)*r,a,()=>{
    orb(0,0,0,.097,.097,.097,cream,unlit,1);
    glint(0,0,.013,.314,snow);plane(0,0,0,1.791,1.791,gold,starHalo)
   })
  }
 },crown);
 batchTree('繫星緞結',()=>{
  cyl(0,16.213,0,.067,.097,1.339,brass,metal,12);
  for(let i=0;i<2;i++)at(0,16.143,(i?-1:1)*.302,i*PI,()=>bow(.991));
 });
 // Screen-printed wrapping paper, with a tiny four-point star in every tile.
 const paper=mat({map:paint(256,256,(c,w,h)=>{
  c.fillStyle='#efefef';c.fillRect(0,0,w,h);
  for(let i=-4;i<5;i++)for(const s of S){
   c.strokeStyle='#ffffff';c.lineWidth=2.4;c.beginPath();c.moveTo(i*64,0);
   c.lineTo(i*64+s*256,256);c.stroke()
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.save();c.translate(i*64+32,j*64+32);c.fillStyle='#988a9e';c.beginPath();
   for(let k=0;k<8;k++){
    const r=k%2?3:13;c.lineTo(r*sin(k*PI/4),r*cos(k*PI/4))
   }
   c.fill();c.restore()
  }
 })});
 const wrappings=[ruby,ruby,teal,jade,blue,navy,lilac,rose,cream,honey,scarlet];
 function present(w,h,d,col,ribbon,pattern=false){
  const k=Math.min(w,d),r=.157*k;
  if(pattern)b.emit(unitBox,matrix(0,h/2,0,w,h,d,0,0,0),col,paper);
  else box(0,h/2,0,w,h,d,col,base);
  box(0,h*.918,0,w+.041,h*.144,d+.037,col,base);
  box(0,h*.843,0,w+.023,.016,d+.012,ribbon,metal);
  box(0,h*.51,0,w+.046,h*1.024,r,ribbon,metal);
  box(0,h*.51,0,r,h*1.031,d+.043,ribbon,metal);
  for(const s of S){
   sheet(7,1,(u,v)=>{
    const a=u*TAU,x=k*.149*(1-cos(a)),y=k*.098*sin(a);
    return [s*x,1.061*h+.442*x+y,(v-.5)*r,ribbon]
   },metal);
   if(k>.442)box(k*.131*s,h*1.041,-.016,k*.231,.019,.081,ribbon,metal,.472*s)
  }
  orb(0,h*1.047,0,.118*k,.118*k,.118*k,ribbon,metal);
  if(w>.442){
   box(-w*.217,h*.702,d*.5+.017,w*.179,h*.241,.028,cream,base,0,0,-.283);
   glint(-w*.216,h*.71,d*.5+.034,.061*k,scarlet,unlit,5)
  }
 }
 batchTree('金線天鵝絨樹裙與滿地禮物',()=>{
  cyl(0,.035,0,5.301,5.343,.07,wine,base,88);
  cyl(0,.091,0,4.205,4.302,.049,0xc51538,base,84);
  for(const r of [4.223,5.262])ring(0,.074,0,r,.024,gold,metal,PI/2,0,0,81);
  for(let j=0;j<3;j++){
   const n=[9,15,22][j],r=[1.341,2.413,3.596][j];
   for(let i=0;i<n;i++){
    const a=(i+.256*j)*TAU/n,y=.116;
    const w=(TAU*r/n)*rr(.698,.924),d=rr(.656,.959),h=rr(.664,1.195)+.243*(2-j);
    const stack=rr()<.367;
    at(...point(a,y,r),a+rr(-.139,.139),()=>{
     const col=choose(wrappings),trim=choose(col===ruby||col===scarlet?[gold,cream]:[gold,honey,ruby,cream]);
     present(w,h*(stack?.57:1),d,col,trim,(i+j)%3!==0);
     if(stack)at(0,.607*h,0,rr(-.293,.293),()=>{
      present(w*.698,h*.433,d*.832,choose(wrappings),choose([gold,ruby,cream]))
     })
    })
   }
  }
  for(let j=0;j<84;j++){
   const a=TAU*j/84;
   at(...point(a,.101,4.766),a,()=>{
    box(0,0,0,.148,.067,.724,0x5c3027,base);
    for(const s of S)box(0,.037,s*.32,.059,.015,.051,gold,metal)
   })
  }
  for(const r of [4.553,4.979])ring(0,.148,0,r,.034,brass,metal,PI/2,0,0,111)
 });
 // A tiny clockwork express runs on the outer hem. Every carriage and
 // coupling follows the same centreline, even when the tree lights up.
 const train=new T.Group();train.name='糖霜小火車';root.add(train);
 const radius=4.766,spacing=.323,wheels=[];
 function snowman(x,y,z,animal){
  at(x,y,z,0,()=>{
   const coat=animal?0xbc6d32:snow;
   orb(0,.126,0,.168,.164,.139,coat,base,1);
   orb(0,.301,0,.161,.157,.149,coat,base,1);
   cyl(0,.216,0,.163,.161,.067,ruby,base,10);
   box(.098,.171,.136,.061,.137,.041,wine,base,.283,0,.222);
   for(const s of S){
    if(animal){
     orb(.133*s,.418,0,.084,.079,.074,coat,base,1);
     orb(.133*s,.419,.052,.048,.047,.031,rose,base,1)
    }
    orb(.065*s,.332,.119,.024,.028,.027,0x210e1a,base,1);
    orb(.063*s,.344,.141,.008,.008,.008,cream,unlit);
    orb(.081*s,.288,.126,.028,.013,.011,rose,base,1);
    beam(.116*s,.176,0,.213*s,.273,.091,.041,animal?coat:bronze,base,6)
   }
   if(animal){
    orb(0,.274,.137,.073,.047,.031,cream,base,1);
    orb(0,.296,.166,.03,.023,.021,0x24132a,base,1)
   }else{
    cyl(0,.426,0,.164,.164,.033,navy,base,12);
    cyl(0,.508,0,.114,.091,.148,navy,base,12);
    cyl(0,.48,0,.114,.109,.051,gold,metal,12);
    beam(0,.302,.12,.017,.274,.242,.028,0xff8321,base,5,.002)
   }
  },.868)
 }
 function carriage(i){
  const red=[ruby,jade,blue,ruby,teal,ruby][i];
  box(0,.414,0,1.276,.161,.501,navy,base);
  box(0,.484,0,1.343,.042,.551,honey,metal);
  for(const s of S){
   box(0,.466,.252*s,1.299,.075,.031,red,base);
   for(const j of S){
    const x=.421*j,y=.331,z=.226*s;
    cyl(x,y,z,.161,.161,.104,navy,base,15,PI/2);
    cyl(x,y,z+.051*s,.141,.141,.031,gold,metal,15,PI/2);
    cyl(x,y,z+.071*s,.12,.12,.026,wine,base,13,PI/2);
    cyl(x,y,z+.096*s,.041,.041,.041,honey,metal,8,PI/2)
   }
  }
  if(i===0){
   // Boiler, cowcatcher, arched cab and the little brass whistle.
   cyl(.203,.746,0,.231,.231,.782,teal,metal,22,0,0,PI/2);
   cyl(.581,.746,0,.211,.212,.093,navy,base,18,0,0,PI/2);
   for(const x of [-.109,.061,.462,.559]){
    cyl(x,.746,0,.243,.243,.04,gold,metal,20,0,0,PI/2)
   }
   cyl(.646,.746,0,.116,.123,.073,gold,metal,13,0,0,PI/2);
   orb(.704,.746,0,.044,.094,.094,cream,unlit,1);
   cyl(.377,1.011,0,.068,.092,.173,navy,base,14);
   cyl(.377,1.137,0,.123,.086,.098,ruby,base,14);
   cyl(.377,1.189,0,.131,.131,.031,honey,metal,14);
   cyl(.377,1.205,0,.101,.101,.006,navy,base,14);
   cyl(.007,1.011,0,.064,.058,.103,brass,metal,12);
   orb(.007,1.062,0,.071,.041,.071,gold,metal,1);
   for(let j=-3;j<=3;j++)beam(.684,.559,.068*j,.786,.347,.082*j,.028,gold,metal,6);
   box(.702,.552,0,.094,.061,.553,ruby,base);
   box(.793,.341,0,.063,.047,.611,wine,base);
   box(-.369,.811,0,.494,.604,.547,ruby,base);
   box(-.369,.944,0,.519,.286,.556,honey,unlit);
   for(let j=-1;j<=1;j++)box(-.369+.219*j,.94,0,.051,.333,.581,wine,base);
   for(const s of S)box(-.369,.951,.253*s,.546,.031,.057,gold,metal);
   box(-.369,1.121,0,.613,.097,.646,navy,base);
   box(-.369,1.164,0,.639,.028,.656,honey,metal);
   box(-.369,1.198,0,.528,.057,.523,jade,base);
   glint(-.369,.644,.281,.106,cream,unlit,5);
   orb(-.3,1.228,.048,.093,.027,.129,snow,base,1)
  }else if(i===2||i===5){
   box(0,.739,0,1.231,.451,.508,red,base);
   box(0,.911,0,1.119,.287,.523,cream,unlit);
   for(let j=-2;j<=2;j++)box(j*.277,.899,0,.056,.38,.562,wine,base);
   for(const s of S){
    box(0,.931,s*.271,1.168,.023,.035,brass,metal);
    for(let j=-2;j<=2;j++)at(j*.221,.639,s*.27,s===1?0:PI,()=>glint(0,0,0,.069,honey,unlit,4));
    orb(s*.564,.678,s*.268,.039,.043,.038,scarlet,unlit)
   }
   box(0,1.049,0,1.297,.037,.583,honey,metal);
   box(0,1.119,0,1.358,.093,.646,navy,base);
   box(0,1.163,0,1.222,.068,.492,red,base);
   for(let j=0;j<6;j++)orb(rr(-.51,.51),1.186,rr(-.207,.207),rr(.113,.201),.039,.127,snow,base)
  }else{
   box(0,.572,0,1.204,.161,.516,red,base);
   box(0,.666,0,1.221,.028,.548,gold,metal);
   for(let j=-3;j<=3;j++)orb(j*.161,.581,.267,.026,.028,.021,honey,metal);
   if(i===1||i===4){
    snowman(.284,.69,.004,i===1);
    snowman(-.267,.69,.004,i===4)
   }else for(let j=-1;j<=1;j++)at(j*.371,.674,0,rr(-.088,.088),()=>{
    present(.331,j===0?.381:.266,.33,[jade,blue,ruby][j+1],gold)
   })
  }
  if(i!==5)beam(-.574,.416,0,-.947,.417,-.062,.047,bronze,metal,7)
 }
 batchTree('機關列車與雪人旅客',()=>{
  for(let i=0;i<6;i++){
   const a=-spacing*i;
   at(...point(a,0,radius),a,()=>carriage(i));
   for(const s of S)wheels.push([...point(a,0,radius+.09),a,s])
  }
 },train);
 // One mesh for all 12 visible sets of moving spokes. Morph positions are
 // measured about the individual axles, so the wheels turn without sliding.
 const spokes=batchTree('金色輪輻',()=>{
  for(const [x,y,z,a,s] of wheels)at(x,y,z,a,()=>{
   for(let i=0;i<3;i++)box(s*.421,.331,.221,.239,.021,.012,honey,metal,0,0,i*PI/3)
  })
 },train).children[0];
 const g=spokes.geometry,vertices=g.attributes.position;
 const rest=vertices.clone();
 g.morphAttributes.position=[0,PI/2].map(phase=>{
  const h=rest.clone();
  for(let i=0;i<h.count;i++){
   const [x,y,z,a,s]=wheels[Math.floor(i/(h.count/wheels.length))];
   const dx=rest.getX(i)-x,dz=rest.getZ(i)-z;
   const ax=cos(a)*dx-sin(a)*dz-s*.421,ay=rest.getY(i)-.331;
   const u=ax*cos(phase)+ay*sin(phase),v=ay*cos(phase)-ax*sin(phase);
   h.setXYZ(i,u*cos(a),v,-u*sin(a));
   if(!phase){
    vertices.setXYZ(i,rest.getX(i)-ax*cos(a),.331,rest.getZ(i)+ax*sin(a))
   }
  }
  return h
 });
 g.morphTargetsRelative=true;spokes.updateMorphTargets();
 const steam=[];
 for(let j=0;j<4;j++){
  const mesh=new T.Mesh(roundIco,steam[0]?.material||new T.MeshBasicMaterial({
    color:0xd8f8ff,transparent:true,opacity:.429,depthWrite:false}));
  train.add(mesh);steam.push(mesh)
 }
 // The crown calls up a spiral of motes, gradually warming the whole tree.
 const dustMap=paint(96,96,(c,w,h)=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  for(const [u,col] of [[0,'#ffffff'],[.085,'#fffefcf2'],[.27,'#fffbce66'],[1,'#fff3bd00']])g.addColorStop(u,col);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#fff9e3';c.beginPath();
  for(let i=0;i<8;i++){
   const r=i%2?4:45;c.lineTo(48+r*sin(i*PI/4),48+r*cos(i*PI/4))
  }
  c.fill()
 });
 const dustCount=243,dustGeo=new T.BufferGeometry(),seeds=[];
 for(let i=0;i<dustCount;i++)seeds.push([rr(),rr(-.53,.531),rr(-.361,.36),rr(0,TAU)]);
 const dustPos=new T.BufferAttribute(new Float32Array(3*dustCount),3);
 const dustColor=new T.BufferAttribute(new Float32Array(3*dustCount),3);
 dustGeo.setAttribute('position',dustPos);dustGeo.setAttribute('color',dustColor);
 const dust=new T.Points(dustGeo,new T.PointsMaterial({size:.391,vertexColors:true,map:dustMap,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
 dust.name='許願星軌';dust.frustumCulled=false;root.add(dust);
 return (t,joy=0)=>{
  const f=clamp(joy,0,1),q=f*f*(3-2*f);
  crown.position.y=17.643+.063*sin(t*2.164)+.056*q;
  star.rotation.y=.277*sin(t*.782);
  star.rotation.z=.046*sin(t*1.313);
  starLight.color.setScalar(.362+q*(.917+.147*sin(t*3.815)));
  starHalo.opacity=.269+q*(.635+.166*sin(t*3.744));
  orbit.visible=rays.visible=q>.018;
  orbit.scale.setScalar(.299+.738*q);orbit.rotation.y=t*.887;orbit.rotation.z=.273;
  rays.scale.setScalar(.554+.446*q);rays.rotation.z=t*.126;
  for(let j=0;j<5;j++){
   const wave=sin(t*2.427+j*2.516)+.396*sin(t*4.175-.941*j);
   bulbs[j].color.setScalar(.797+.198*wave+.223*q);
   shine[j].opacity=.591+.178*wave+.159*q
  }
  const trackAngle=.651*t-.427;
  train.rotation.y=trackAngle;
  spokes.morphTargetInfluences[0]=cos(trackAngle*radius/.16);
  spokes.morphTargetInfluences[1]=sin(trackAngle*radius/.16);
  for(let i=0;i<steam.length;i++){
   const u=(1.68*t+i*.25)%1,puff=steam[i];
   puff.position.set(.377-.606*u,1.191+.452*u,4.766+.147*u+.043*cos(t*4.73+i));
   puff.scale.setScalar(.088*(1+.474*u)*sin(PI*u))
  }
  dust.visible=q>.012;
  if(dust.visible){
   dust.material.opacity=q;
   for(let j=0;j<dustCount;j++){
    const [u,off,dr,phase]=seeds[j],v=(u+t*.087)%1,y=1.274+16.729*v;
    const a=11.161*v+.826*t+off+.096*sin(phase+t)+PI*(j%2);
    const r=R(y)+.679+dr+.124*cos(phase+1.28*t);
    const light=pow(sin(v*PI),.43)*(.629+.448*cos(t*3.841+phase));
    dustPos.setXYZ(j,r*sin(a),y,r*cos(a));
    dustColor.setXYZ(j,light*(j%4?1:.567),light*.846,light*(j%4?.439:1))
   }
   dustPos.needsUpdate=true;dustColor.needsUpdate=true
  }
 }
}
