'use strict';
// A solar clockwork falcon. The caller owns the outer transform. All the
// movement, including the shifting centre of mass, stays below that node.
function buildSunbird(parent){
 const {sin,cos,abs,pow}=Math,sides=[-1,1];
 const bronze=0x9b4723,brass=0xcf7124,gold=0xffb736,lemon=0xffe08c,ivory=0xfff4c7;
 const darkblue=0x121b3a,navy=0x142b48,lapis=0x17517a,turquoise=0x029894,sea=0x11c5b1,ice=0x79f4da;
 const red=0xba252b,orange=0xf25721,flame=0xff9032,black=0x151123;
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:56,specular:0xa37136});
 const stonework=new T.MeshPhongMaterial({vertexColors:true,shininess:84,specular:0x90b8c4});
 const etched=paint(256,512,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  for(let j=-4;j<52;j++)for(const dir of sides){
   c.beginPath();c.moveTo(128,11*j);
   c.quadraticCurveTo(128+dir*67,j*11-34,128+dir*145,j*11-99);
   c.strokeStyle=j%4?'#41506e22':'#7d40283e';c.lineWidth=j%4?1.7:3.4;c.stroke()
  }
  c.fillStyle='#fff';c.fillRect(125,0,6,h);
  for(const x of [122,132]){c.fillStyle='#35224a69';c.fillRect(x,0,2,h)}
 });
 const featherMat=new T.MeshPhongMaterial({vertexColors:true,shininess:37,specular:0x755238,
  side:T.DoubleSide,map:etched});
 function group(parent,name,x=0,y=0,z=0){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);parent.add(node);return node
 }
 function part(parent,name,fn,x=0,y=0,z=0){
  const node=batch(name,fn,parent,false);node.position.set(x,y,z);return node
 }
 const root=group(parent,'太陽神鳥'),chest=group(root,'日輪胸甲',0,2.236,0);
 const globe=cached('sunbird-globe',()=>new T.SphereGeometry(1,20,13));
 const bead=cached('sunbird-bead',()=>new T.SphereGeometry(1,10,7));
 function ball(x,y,z,w,h,d,c,m=metal,a=0,rx=0,rz=0){
  b.emit(Math.max(w,h,d)>.24?globe:bead,matrix(x,y,z,w,h,d,rx,a,rz),c,m)
 }
 function spur(x,y,z,r,c=lemon,m=metal){
  cyl(x,y+.932*r,z,.001,r,1.881*r,c,m,5);
  cyl(x,y-.932*r,z,r,.001,1.881*r,c,m,5)
 }
 function trim(path,r,c,m=metal,k=12,n=5){
  const curve=new T.CatmullRomCurve3(path.map(v=>V(...v))),geom=new T.TubeGeometry(curve,k,r,n,false);
  b.emit(geom,matrix(0,0,0,1,1,1,0,0,0),c,m);geom.dispose()
 }
 function fill(g,m,colors){
  g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);
  const out=b.parts.get(m).color,offset=out.length-colors.length;
  for(let i=0;i<colors.length;i++)out[offset+i]=colors[i];
  g.dispose()
 }
 // A plume is a cambered vane, with a raised rachis and two strips of gold
 // on the outside edge. Each feather has a different bend and taper.
 const pigments=[
  [navy,lapis,turquoise,sea,ice], [darkblue,red,orange,flame,lemon],
  [bronze,brass,gold,lemon,ivory], [navy,darkblue,lapis,0x085f80,turquoise],
  [0x731c32,red,orange,gold,ivory], [lapis,turquoise,ice,ivory,lemon]
 ];
 function plume(path,r,kind=0,fine=false,curve=.09){
  const xs=fine?[-1,-.944,-.87,-.42,-.057,0,.057,.42,.87,.944,1]:[-1,-.833,-.086,0,.086,.833,1];
  const n=fine?19:10;
  const g=new T.PlaneGeometry(1,1,xs.length-1,n),pos=g.attributes.position,uv=g.attributes.uv;
  const spline=new T.CatmullRomCurve3(path.map(p=>V(...p)));
  const colors=[],c=new T.Color(),gradient=pigments[kind];
  for(let j=0;j<=n;j++){
   const v=j/n,p=spline.getPoint(v),t=spline.getTangent(v);
   const q=Math.hypot(t.x,t.y)||1,nx=-t.y/q,ny=t.x/q;
   const w=r*(.005+pow(Math.max(0,sin(PI*v)),.59)*(1.225-.462*v));
   for(let k=0;k<xs.length;k++){
    const x=xs[k],u=abs(x),idx=j*xs.length+k;
    const notch=fine&&u>.93&&(j===11||j===15&&x>0)?.19:0;
    const d=x*w*(1-notch),z=(1-u*u)*curve*sin(PI*v)+w*(u===0?.088:0);
    pos.setXYZ(idx,p.x+d*nx,p.y+d*ny,p.z+z);
    uv.setXY(idx,x*.5+.5,1-v);
    const a=clamp(4*v-.287*u,0,4),l=Math.min(3,Math.floor(a));
    c.copy(tint(gradient[l])).lerp(tint(gradient[l+1]),a-l);
    if(u===1)c.copy(tint(brass));
    else if(u>.9)c.copy(tint(lemon));
    else if(u===0)c.copy(tint(gold));
    else if(u>.79)c.multiplyScalar(.628);
    if(fine&&(j===13&&u<=.42||j===12&&u>.42&&u<.9))c.lerp(tint(lemon),.778);
    if(x<0)c.multiplyScalar(.847);
    colors.push(c.r,c.g,c.b)
   }
  }
  fill(g,featherMat,colors)
 }
 function gear(r,c,n,centre=sea){
  cyl(0,0,0,r,r,.183,c,metal,24,PI/2);
  cyl(0,0,.098,r*.846,r*.846,.034,navy,metal,24,PI/2);
  ring(0,0,.122,.706*r,.041*r,lemon,metal,0,0,0,24);
  for(let i=0;i<n;i++)at(0,0,0,0,()=>{
   box(0,r*.935,.063,r*.164,r*.271,.121,c,metal);
   box(0,r*.643,.141,r*.056,r*.242,.05,gold,metal)
  },1,0,i*TAU/n);
  orb(0,0,.17,r*.482,r*.472,r*.285,centre,metal,1);
  orb(-r*.122,r*.144,.169+r*.248,r*.117,r*.089,r*.036,ivory,metal)
 }
 function jewel(x,y,z,w,h,d,c){
  // The two octahedra form a stepped bezel around a faceted cabochon.
  at(x,y,z,0,()=>{
   b.emit(cached('sunbird-bezel',()=>new T.OctahedronGeometry(1)),matrix(0,0,0,w,h,d,0,0,0),gold,metal);
   b.emit(cached('sunbird-cut',()=>new T.OctahedronGeometry(1,1)),matrix(0,0,.44*d,w*.683,h*.714,d*.864,0,0,0),c,metal);
   orb(-w*.106,h*.314,d*1.142,w*.102,h*.067,d*.069,ivory,metal)
  })
 }
 part(chest,'綠松石胸羽與赤金覆甲',()=>{
  ball(0,-.048,-.084,.866,1.084,.841,navy);
  ball(0,.181,.037,.918,.954,.793,lapis);
  ball(0,.438,.041,.792,.768,.741,turquoise);
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
   const a=.384*i,level=.185-j*.338;
   at(0,level,0,a,()=>{
    const r=.84-.073*j*j;
    plume([[-.034,0,r-.156],[0,-.253,r+.074],[.033,-.493,r+.12],[.052,-.787,r-.021]],.257,(j+Math.abs(i))%2?0:3,false,.083)
   })
  }
  for(const s of sides){
   for(let i=0;i<4;i++)at(0,.521,0,s*(.677+i*.286),()=>{
    plume([[0,.069,.613],[0,-.34,.926],[.042*s,-.724,.944],[.154*s,-1.193,.659]],.204,i%2?2:1,false,.054)
   });
   for(let i=0;i<4;i++)at(0,.426,0,PI+s*i*.371,()=>{
    plume([[0,.349,.402],[0,-.162,.912],[0,-.888,.953],[0,-1.373,.63]],.242,i%2?0:2)
   })
  }
  // The broad collar follows the throat and flares towards the breastbone.
  for(const [h,rt,rb,c] of [[1.099,.449,.518,gold],[.983,.489,.629,lapis],[.86,.602,.697,turquoise],
    [.754,.694,.759,red],[.638,.764,.829,gold],[.571,.832,.879,navy]]){
   cyl(0,h,.135,rt,rb,.146,c,metal,24);
   cyl(0,h+.057,.135,rt+.014,rt+.021,.033,lemon,metal,24)
  }
  for(let i=-8;i<=8;i++)at(0,0,.138,i*.193,()=>{
   box(0,.961,.582,.051,.102,.041,gold,metal,0,.528);
   orb(0,.76,.723,.041,.061,.029,i%2?lemon:orange,metal);
   const h=.362+.217*(abs(i)/8);
   jewel(0,h,.796,.084,.158,.074,i%2?turquoise:red);
   beam(0,.597,.807,0,h+.113,.826,.017,gold,metal,5)
  });

  for(const s of sides){
   trim([[.667*s,.494,.623],[.571*s,.122,.762],[.277*s,-.095,.934],[0,-.146,.972]],.036,brass);
   for(let i=0;i<4;i++)orb((.288+.081*i)*s,.017+.037*i*i,.922-.086*i,.041,.048,.043,lemon,metal)
  }
  jewel(0,-.331,.947,.13,.253,.079,turquoise)
 });
 // The clock on the breastplate marks every wingbeat. Its star stays
 // fixed while the ring of hour markers indexes forward one tooth at a time.
 const clock=part(chest,'日晷時針',()=>{
  gear(.337,gold,14,orange);
  for(let i=0;i<7;i++)at(0,0,0,0,()=>{
   ball(0,.294,.173,.022,.034,.019,i?turquoise:lemon);
   if(!i){
    beam(0,.145,.219,0,.274,.206,.011,lemon,metal,6);
    spur(0,.302,.211,.032,lemon)
   }
  },1,0,(i*2+1)*PI/7)
 },0,.179,.948);
 const heart=part(chest,'赤金琥珀',()=>{
  ring(0,0,0,.106,.012,lemon,metal,0,0,0,19);
  for(let j=0;j<8;j++)at(0,0,0,0,()=>{
   cyl(0,.055,.029,.002,j%2?.016:.023,j%2?.061:.106,lemon,unlit,5)
  },1,0,j*PI/4);
  ball(0,0,.03,.047,.047,.026,ivory,unlit)
 },0,.179,1.197);
 const facePivot=group(chest,'隼首',0,1.508,.24);
 part(facePivot,'琺瑯面頰',()=>{
  ball(0,.008,.014,.594,.548,.556,navy);
  ball(0,.081,.126,.542,.504,.517,turquoise);
  ball(0,.157,.162,.538,.406,.453,0x155d76);
  ball(0,-.191,.211,.452,.317,.401,ivory);
  for(const s of sides){
   for(let i=0;i<5;i++)at(0,0,0,s*(1.01+.292*i),()=>{
    plume([[0,.291,.372],[.047*s,.122,.579],[.084*s,-.224,.615],[.192*s,-.616+.041*i,.534]],
      .142,i%2?2:0,false,.035)
   });
   for(let j=0;j<4;j++){
    plume([[s*.248,.147-j*.068,.451],[s*.431,.145-j*.079,.348],[s*.599,.187-j*.122,.096],
     [s*(.842-.041*j),.375-j*.192,-.143]],.098,j%2===0?2:1,false,.031)
   }
   // Curled kohl inlay sweeping towards the ears.
   trim([[.173*s,-.027,.605],[.308*s,-.097,.544],[.453*s,-.083,.408],[.606*s,.063,.223]],
    .047,darkblue,metal,10,6);
   trim([[.314*s,-.097,.561],[.359*s,-.224,.491],[.414*s,-.261,.415],[.449*s,-.214,.373]],
    .023,bronze,metal,9);
   beam(.382*s,-.126,.455,.465*s,-.437,.274,.065,gold,metal,6,.006);
   for(let j=0;j<3;j++)orb(s*(.402+j*.042),-.206-j*.023,.399-j*.056,.027,.033,.023,lemon,metal);
   // Angular brow above each gem, with a high swept-back temple.
   trim([[.067*s,.053,.634],[.225*s,.179,.607],[.382*s,.242,.489],[.518*s,.285,.279],[.637*s,.339,.018]],
    .044,gold,metal,12,7);
   trim([[.134*s,.136,.617],[.241*s,.197,.59],[.417*s,.263,.443],[.527*s,.309,.272]],.016,ivory,metal,11);
   beam(.196*s,.408,.24,.465*s,.774,-.197,.092,brass,metal,8,.014);
   for(let j=0;j<3;j++)plume([[s*.014,.004,.191],[s*.304,.452,.013],[s*(.49+j*.077),.637,-.241],
      [s*(.63+.121*j),.951-j*.194,-.541]],.091,j%2?2:4,true,.042)
  }
  for(let j=-2;j<=2;j++)at(0,0,0,j*.414,()=>{
   plume([[0,.324,-.224],[0,.512,.062],[0,.489,.378],[0,.182,.633]],.119,j%2?2:0,false,.062)
  });
  jewel(0,.312,.579,.124,.222,.071,red);
  // A continuous hooked upper mandible with ridged gold sides.
  const pts=[[.49,.027,.178,.107],[.626,.014,.204,.13],[.768,-.055,.163,.107],
   [.876,-.14,.108,.094],[.914,-.232,.061,.067],[.89,-.316,.007,.011]];
  const beak=new T.PlaneGeometry(1,1,14,pts.length-1),colors=[];
  for(let j=0;j<pts.length;j++)for(let i=0;i<=14;i++){
   const a=TAU*i/14,[z,y,w,h]=pts[j];
   beak.attributes.position.setXYZ(j*15+i,sin(a)*w,y+cos(a)*h,z);
   const c=tint(j===5?bronze:cos(a)>.92?lemon:cos(a)<-.25?brass:gold);
   colors.push(c.r,c.g,c.b)
  }
  fill(beak,featherMat,colors);
  for(const s of sides){
   ball(.15*s,.043,.701,.03,.019,.042,bronze,metal,s*.891,.121,.169);
   trim([[s*.205,-.113,.461],[s*.143,-.166,.731],[s*.108,-.192,.81]],.018,black)
  }
 });
 const jaw=part(facePivot,'下喙',()=>{
  ball(0,-.037,.139,.165,.084,.191,bronze);
  beam(0,-.043,.103,0,-.134,.336,.123,brass,metal,9,.013)
 },0,-.131,.489);
 const eyes=sides.map(s=>part(facePivot,'日光石瞳仁',()=>{
  ball(0,0,0,.169,.14,.071,darkblue);
  ball(0,-.003,.046,.132,.122,.058,ivory);
  ball(0,-.006,.069,.112,.107,.059,orange,stonework);
  ring(0,-.006,.108,.087,.014,lemon,metal,0,0,0,20);
  for(let j=0;j<15;j++){
   const a=j*TAU/15;
   beam(.047*sin(a),-.006+.046*cos(a),.126,.091*sin(a),-.006+.087*cos(a),.119,.006,lemon,metal,3)
  }
  ball(-.009*s,-.006,.127,.047,.076,.019,black,stonework);
  ball(-.029,.029,.146,.023,.024,.009,ivory,unlit);
  orb(.021,-.038,.15,.008,.008,.004,ivory,unlit)
 },s*.295,.038,.516));
 for(const [i,eye] of eyes.entries())eye.rotation.y=sides[i]*.492;
 const crown=group(facePivot,'冠冕',0,1.069,-.092);
 part(crown,'雙日輪冠',()=>{
  for(const s of sides){
   trim([[0,-.673,.146],[.276*s,-.578,.096],[.506*s,-.303,.02],[.523*s,.067,0],[.402*s,.315,0]],.041,gold);
   orb(.492*s,.168,0,.061,.078,.059,lemon,metal,1)
  }
  cyl(0,0,0,.458,.458,.073,bronze,metal,44,PI/2);
  cyl(0,0,0,.436,.436,.084,orange,unlit,44,PI/2);
  ring(0,0,0,.461,.044,gold,metal,0,0,0,42);
  for(const s of sides){
   ring(0,0,s*.044,.35,.019,lemon,unlit,0,0,0,36);
   ball(0,0,s*.041,.274,.274,.089,gold,unlit);
   ball(0,0,s*.074,.216,.216,.103,0xffea92,unlit)
  }
 });
 const rays=part(crown,'日輪刻度',()=>{
  for(let i=0;i<24;i++)at(0,0,0,0,()=>{
   const r=i%3===0?.093:.043;
   spur(0,.506,0,r,i%3?brass:gold);
   if(i%3===0)orb(0,.538,.069,.031,.038,.019,red,stonework)
  },1,0,i*TAU/24)
 });

 const shoulders=sides.map(s=>{
  const shoulder=group(root,'翼根',s*.716,2.64,-.091);
  const wrist=group(shoulder,'翼腕',s*2.241,.498,.027);
  part(shoulder,'赤金覆羽與副飛羽',()=>{
   // Long secondaries, then two overlapping layers of enamel coverts.
   for(let i=0;i<11;i++){
    const u=i/10,w=.162+.192*i,h=.337*sin(u*1.941);
    const reach=.423+.668*u,drop=1.387+.774*u+.074*cos(16*u);
    plume([[s*w,h,-.093],[s*(w+.174),h-.537,-.011],
      [s*(w+.427),h-drop*.742,-.12],[s*(w+reach),h-drop,-.261]],
     .216,[1,4,4,1,2,4,1,4,2,4,1][i],true,.056)
   }
   for(let j=0;j<2;j++)for(let i=0;i<10;i++){
    const x=.062+.223*i,h=.266+.241*sin(i*.167),d=(j?.861:1.431)+.044*i,z=.21+j*.182;
    plume([[s*x,h,z],[s*(x+.123),h-.237,z+.063],
      [s*(x+.23),h-d*.673,z-.037],[s*(x+.51+j*.079),h-d,z-.081]],
     j?.172:.202,j?(i%3===0?0:3):i%4===0?2:0,false,.054)
   }
   trim([[0,.085,.008],[s*.492,.459,-.012],[s*1.593,.597,-.041],[s*2.269,.504,0]],.157,bronze,metal,13,9);
   trim([[0,.179,.182],[s*.489,.538,.197],[s*1.658,.653,.174],[s*2.24,.562,.169]],.062,lemon,metal,13,7);
   for(let i=0;i<9;i++){
    const x=.182+.249*i,y=.42+.194*sin(i*.286);
    beam(s*x,y,.194,s*(x+.117),y-.37,.327,.121,gold,metal,6,.069);
    orb(s*(x+.121),y-.379,.337,.076,.072,.051,i%2?turquoise:red,stonework)
   }
   for(const z of [-.272,.476])at(s*.093,.017,z,z<0?PI:0,()=>gear(.366,brass,12,sea));
   for(const z of [-.185,.307])at(s*2.237,.512,z,z<0?PI:0,()=>gear(.244,gold,10,orange))
  });
  part(wrist,'焰色主飛羽',()=>{
   // Each finger of the wing has its own hooked tip. The leading edge
   // is upturned and the inner primaries sweep into the secondaries.
   for(let j=0;j<12;j++){
    const f=j/11,theta=.132-f*1.239;
    const reach=4.591-1.664*pow(f,1.212),x=cos(theta)*reach,y=sin(theta)*reach;
    const a=.131+.861*(1-f),z=-j*.037;
    plume([[s*.072,.224-.513*f,z],[s*(x*.334+.307),y*.503+.042,z+.072],
       [s*(x*.819+.034),y*.832-.164,z-.034],[s*x,y+.223*a,z-.154]],
      .307-.048*f,j===0?2:(j%3===0?1:4),true,.069)
   }
   for(let j=0;j<12;j++){
    const f=j/11,a=.114-f*1.321,len=3.326-1.388*f,x=len*cos(a),y=len*sin(a);
    const z=.15-j*.016;
    plume([[0,.061-.142*f,z],[s*(x*.284+.201),y*.34+.096,z+.036],
      [s*x*.735,y*.887-.051,z],[s*x,y,z-.119]],
     .234,j===0||j===11?2:j%3===0?5:0,true,.062)
   }
   for(let j=0;j<9;j++){
    const f=j/8,a=.121-f*1.293,len=2.264-.827*f,x=len*cos(a),y=len*sin(a);
    const z=.294-j*.013;
    plume([[0,.077-.131*f,z],[s*(x*.243+.153),y*.416+.02,z+.031],
      [s*x*.782,y*.903-.078,z],[s*x,y,z-.049]],
     .172,j%2?3:2,false,.036)
   }
   trim([[0,.05,.219],[s*.616,.214,.223],[s*1.342,.158,.192],[s*2.224,.171,.114],[s*3.081,.305,.022]],
    .079,gold,metal,18,6);
   for(let j=1;j<=7;j++)orb(s*.314*j,.173+.044*cos(j),.261,.057,.059,.044,j%2?lemon:turquoise,metal,1);
   for(const z of [.371,-.226])at(s*.83,-.483,z,z<0?PI:0,()=>{
    ball(0,0,0,.393,.217,.084,brass,metal,0,0,-s*.574);
    ball(0,0,.056,.292,.154,.063,navy,metal,0,0,-s*.574);
    jewel(0,0,.124,.103,.192,.069,sea)
   })
  });
  return {shoulder,wrist,s}
 });
 const legs=sides.map(s=>{
  const hip=group(root,'髖關節',s*.38,1.66,.019);
  const shin=group(hip,'脛甲',s*.131,-.691,.134);
  const foot=group(shin,'鷹爪',0,-.779,-.127);
  part(hip,'翼紋腿甲',()=>{
   ball(.061*s,-.243,0,.271,.504,.316,navy);
   for(let j=-2;j<=2;j++)at(.081*s,-.033,0,j*.613,()=>{
    plume([[0,0,.137],[.027*s,-.201,.341],[.051*s,-.479,.267],[.072*s,-.673,.279]],.115,j%2?0:2,false,.073)
   });
   ball(s*.13,-.624,.097,.161,.168,.148,brass);
   at(s*.136,-.612,.241,0,()=>gear(.121,gold,8,red))
  });
  part(shin,'青金石脛甲',()=>{
   beam(0,.019,.015,0,-.771,-.122,.131,brass,metal,10,.096);
   for(let j=0;j<6;j++){
    cyl(0,-.168-j*.089,-.021-j*.015,.135-j*.005,.124-j*.003,.081,j%2?turquoise:lapis,metal,9,.169)
   }
   beam(0,-.104,.119,0,-.61,.009,.024,gold,metal,5);
   cyl(0,-.658,-.119,.099,.158,.107,gold,metal,12,.101);
   ball(0,-.771,-.121,.126,.127,.133,bronze)
  });
  part(foot,'三趾與後鉤',()=>{
   ball(0,-.063,.113,.166,.111,.224,gold);
   for(const a of [-.537,.017,.473,PI-.219])at(0,-.025,.077,a,()=>{
    const q=a>1?.611:a>.1?.896:1;
    beam(0,0,0,0,-.058,.238*q,.086,brass,metal,8,.067);
    ball(0,-.06,.246*q,.077,.067,.092,gold);
    beam(0,-.067,.274*q,0,-.026,.408*q,.067,gold,metal,8,.056);
    ball(0,-.035,.418*q,.069,.066,.071,bronze);
    beam(0,-.028,.418*q,0,-.081,.534*q,.059,darkblue,metal,7,.036);
    beam(0,-.074,.527*q,0,-.163,.568*q,.038,black,metal,7,.004)
   })
  });
  return {s,hip,shin,foot}
 });
 const streamers=[];
 // A separate travelling bend down every train lets the tips lag behind the
 // breast. This also moves the enamel eyes and their settings with the plume.
 for(let i=-4;i<=4;i++){
  const j=abs(i),length=[5.163,4.23,4.891,3.423,3.87][j],width=[.418,.286,.224,.331,.126][j];
  const plumage=part(root,'流霞尾翎',()=>{
   const u=Math.sign(i),l=length;
   plume([[0,0,.062],[.126*u,-l*.29,.316],[.371*u,-l*.673,.016],[.034*u,-l*.938,-.163],[.024*u,-l,.013]],
    width,[2,4,0,1,2][j],true,.117);
   plume([[0,.013,.121],[.084*u,-1.118,.436],[.204*u,-1.896,.416],[.316*u,-2.541,.235]],
    width*1.119,j%2?2:0,true,.091);
   if(j<4){
    const s=[1,.767,.641,.716][j];
    for(const dir of sides)at(.161*u,-l*.79,dir*.072-.023,dir>0?0:PI,()=>{
     ball(0,0,0,.244,.431,.089,gold);
     ball(0,0,.053,.208,.349,.082,lapis);
     ball(0,0,.109,.162,.268,.06,turquoise);
     jewel(0,.012,.148,.121,.227,.086,j===2?orange:sea)
    },s)
   }
   spur(.024*u,-l,.017,.089,lemon);
   if(j===4||j===2)spur(.017*u,-l-.177,.017,.057,orange,metal)
  },i*.093,1.731,-.528);
  for(const mesh of plumage.children){
   const g=mesh.geometry,p=g.attributes.position;
   g.morphAttributes.position=[false,true].map(phase=>{
    const a=p.clone();
    for(let k=0;k<a.count;k++){
     const x=p.getX(k),y=p.getY(k),z=p.getZ(k),t=clamp(-y/length,0,1);
     const angle=TAU*t+(phase?PI/2:0);
     a.setXYZ(k,x+.176*t*sin(angle),y+.097*t*t*cos(angle),z+.34*t*cos(angle))
    }
    return a
   });
   mesh.updateMorphTargets()
  }
  streamers.push({plumage,i})
 }
 function animate(t,flight=0){
  const f=clamp(flight,0,1),q=f*f*(3-2*f),soar=sin(t*4.451),idle=sin(t*1.817);
  const pitch=.073+.924*q+.018*idle+.057*q*soar;
  chest.position.y=2.236+.021*idle+.112*q-.104*q*soar;
  chest.rotation.x=pitch;
  facePivot.rotation.set(-pitch+.048*idle+.072*q,.187*sin(t*.937)*(1-.561*q),.041*sin(t*1.311));
  facePivot.position.z=.241+.032*cos(1.714*t);
  facePivot.position.y=1.509+.029*sin(2.201*t);
  jaw.rotation.x=.112+.213*Math.max(0,sin(t*2.14))**7;
  const blink=1-.949*Math.max(0,sin(2.173*t))**138;
  for(const eye of eyes)eye.scale.y=blink;
  rays.rotation.z=.182*t+.416*q;
  const tick=t*4.451/TAU,tickPhase=clamp((tick-Math.floor(tick))*3.1,0,1);
  clock.rotation.z=-(Math.floor(tick)+tickPhase*tickPhase*(3-2*tickPhase))*PI/7;
  heart.scale.setScalar(1+.098*sin(t*4.451)+.124*q);
  for(const {shoulder,wrist,s} of shoulders){
   const lift=.076+.036*idle+(.153+.581*soar)*q;
   shoulder.position.y=2.64+.022*idle-.104*q*soar;
   shoulder.position.z=-.091+.373*q;
   shoulder.rotation.set(.059+1.198*q,s*(1.012-1.038*q),s*lift,'ZYX');
   wrist.rotation.set(.286-.242*q,s*(.392-.314*q+.119*q*cos(4.451*t)),
    s*(-.276+.213*q+.138*q*sin(4.451*t-.721)),'YXZ')
  }
  for(const {s,hip,shin,foot} of legs){
   hip.position.y=1.66+.173*q;
   hip.rotation.x=q*(1.197+.049*s+.028*idle);
   hip.rotation.z=s*.089*q;
   shin.rotation.x=.548*q;
   foot.rotation.x=q*(-1.747+2.861*q*q)
  }
  for(const {plumage,i} of streamers){
   const a=2.071*t+.241*i;
   plumage.position.y=1.731+.412*q+.021*cos(a);
   plumage.position.z=-.532-.384*q;
   plumage.rotation.set(1.327+.086*q+.022*cos(a),-i*(.093+.051*q)+.043*cos(a-.42),.023*sin(a),'YXZ');
   for(const mesh of plumage.children){
    mesh.morphTargetInfluences[0]=sin(a)*(.259+.712*q);
    mesh.morphTargetInfluences[1]=cos(a)*(.259+.712*q)
   }
  }
 }
 animate(0,0);
 function tip(sign){
  const joint=shoulders.find(j=>j.s===sign).wrist;
  return V(sign*4.591*cos(.132),4.591*sin(.132)+.223*.992,-.154).applyMatrix4(joint.matrixWorld)
 }
 return {root,animate,tip}
}

