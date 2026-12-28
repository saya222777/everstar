'use strict';
// 焦糖，捧著一碗鮮奶油的小熊貓。All poses stay in the actor's own frame.
function buildSugarChef(parent){
 const {sin,cos,sqrt,abs,pow}=Math, sides=[-1,1];
 const milk=0xfff8df,white=0xfffdfa,peach=0xffc99b,flour=0xf4ddcc;
 const fur=0xed5d24,rust=0xb63a1b,apricot=0xff9a42,caramel=0x963522;
 const espresso=0x311829,choc=0x542630,coffee=0x723732,cocoa=0x8e4436;
 const blush=0xff7866,pink=0xff9c94,berry=0xd92b4d,rose=0xed4a51,wine=0x991332;
 const teal=0x127073,mint=0x59ceb5,foam=0xb9f2d5,lemon=0xffdf83,gold=0xf7a837;
 const coat=mat({side:T.DoubleSide});
 const gloss=new T.MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x633a28,side:T.DoubleSide});
 const eyeMat=new T.MeshPhongMaterial({vertexColors:true,shininess:71,specular:0x6d5d72});
 function group(p,name,x=0,y=0,z=0){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);p.add(node);return node
 }
 function part(p,name,fn,x=0,y=0,z=0){
  const o=batch(name,fn,p,false);o.position.set(x,y,z);return o
 }
 const root=group(parent,'焦糖'),bounce=group(root,'跳躍'),body=group(bounce,'烘焙師',0,.77,0);
 const head=group(body,'小熊貓',0,.822,.028);
 function ball(x,y,z,w,h,d,c,m=base,rz=0,ry=0,rx=0){
  const r=Math.max(w,h,d),n=r>.44?26:r>.146?17:r>.067?12:9;
  const g=cached('caramel'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.63)));
  b.emit(g,matrix(x,y,z,w,h,d,rx,ry,rz),c,m)
 }
 function curve(points,r,c,m=base,n=11,k=6){
  const spline=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const geo=new T.TubeGeometry(spline,n,r,k,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,m);geo.dispose()
 }
 function surface(n,k,fn,m=coat){
  const g=new T.PlaneGeometry(1,1,n,k),p=g.attributes.position,colors=[];
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c]=fn(i/n,j/k),col=tint(c);
   p.setXYZ(j*(n+1)+i,x,y,z);colors.push(col.r,col.g,col.b)
  }
  g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);
  const out=b.parts.get(m).color,start=out.length-colors.length;
  for(let i=0;i<colors.length;i++)out[start+i]=colors[i];
  g.dispose()
 }
 function petal(x,y,z,r,dir,c){
  ball(x-r*.62*sin(dir),y+r*.62*cos(dir),z,r*.36,r*.606,r*.219,c,base,dir)
 }
 function flower(x,y,z,r,c,offset=0){
  for(let i=0;i<5;i++)petal(x,y,z,r,offset+TAU*i/5,c);
  ball(x,y,z+.016,r*.387,r*.372,r*.272,gold,gloss);
  ball(x-.11*r,y+.14*r,z+.016+.219*r,r*.106,r*.094,r*.055,lemon,unlit)
 }
 function star(x,y,z,r,c,m=unlit,count=5,rot=0){
  face(Array.from({length:count*2},(_,i)=>{
   const a=i*PI/count+rot,w=i%2?r*.435:r;
   return [x-w*sin(a),y+w*cos(a)]
  }),z,c,m)
 }
 function straw(x,y,z,r){
  at(x,y,z,0,()=>{
   ball(0,0,0,.879,1,.832,rose,gloss);
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const a=.643*i+.237*(j===0),q=sqrt(1-.184*j*j);
    ball(q*.859*sin(a),.431*j,q*.82*cos(a),.066,.107,.059,lemon,base,0,a)
   }
   for(let i=-1;i<=1;i++)ball(i*.354,.803,.159,.224,.479,.208,i?teal:mint,base,-1.156*i)
  },r)
 }
 // A broad, low, slightly pear-shaped face. Patches follow its curvature.
 const radius=y=>sqrt(Math.max(0,1-(y/.548)**2));
 const hx=y=>.706*radius(y)*(1-.237*y);
 const hz=y=>.551*radius(y);
 const skin=(x,y)=>hz(y)*sqrt(Math.max(0,1-(x/hx(y))**2));
 function patch(s,centres,colour,loft=.02){
  const path=new T.CatmullRomCurve3(centres.map(c=>V(...c)));
  surface(11,14,(u,v)=>{
   const p=path.getPoint(v),x=s*(p.x+(u*2-1)*p.z),y=p.y;
   return [x,y,skin(x,y)+.008+loft*sin(PI*u)*sin(PI*v),colour]
  })
 }
 part(head,'赤絨毛與奶霜面頰',()=>{
  surface(52,28,(u,v)=>{
   const y=.548*cos(PI*v),a=TAU*u;
   const col=tint(fur).clone().lerp(tint(apricot),clamp(.32-y*.88,0,.611));
   col.lerp(tint(caramel),clamp(.3-.4*cos(a),0,.66));
   return [hx(y)*sin(a),y,hz(y)*cos(a),col]
  });
  for(const s of sides){
   // Dark tear markings framed by sweeping white cheeks.
   patch(s,[[.299,.158,.005],[.272,.095,.118],[.268,-.029,.165],[.298,-.192,.133],[.357,-.353,.023]],caramel);
   patch(s,[[.602,.179,.003],[.556,.092,.066],[.481,-.051,.143],[.461,-.215,.184],[.367,-.315,.172],[.287,-.389,.112],[.262,-.417,.008]],milk,.049);
   for(let i=0;i<3;i++){
    const x=.555-i*.043,y=-.096-i*.107,z=.155-.012*i;
    ball(s*x,y,z,.188,.093,.159,i===0?milk:flour,base,s*(.082-.132*i),s*.114);
    beam(s*(x+.058),y+.012,z,s*(x+.231),y+.081-i*.037,z-.078,.073,milk,base,9,.004)
   }
   at(.462*s,-.184,.443,.643*s,()=>{
    ball(0,0,0,.104,.048,.032,blush);
    for(let j=-1;j<=1;j++)ball(j*.031,0,.032-.002*abs(j),.007,.02,.004,peach,base,-.332)
   },1,.318,.097*s);
   // Three little forehead stripes.
   ball(s*.151,.31,.407,.046,.109,.027,apricot,base,-.437*s,.216*s,-.713)
  }
  ball(0,.323,.435,.057,.128,.033,apricot,base,0,0,-.68);
  ball(0,-.249,.422,.287,.168,.155,milk);
  for(const s of sides){
   ball(s*.11,-.145,.518,.158,.109,.105,milk,base,.114*s);
   for(let i=0;i<3;i++)ball(s*(.154+.032*(i%2)),-.131-.021*i,.621-(i%2)*.007,.01,.009,.006,cocoa)
  }
  ball(0,-.107,.609,.093,.053,.056,espresso,eyeMat);
  ball(0,-.131,.613,.057,.051,.043,espresso,eyeMat);
  ball(-.019,-.086,.659,.027,.011,.006,peach,gloss,.151)
 });
 const eyebrows=[],eyes=[],joyEyes=[],ears=[];
 for(const s of sides){
   // The fluffy rim and inner rose of the ear share a tapered silhouette.
   ears.push(part(head,'小耳朵',()=>{
    for(const [w,h,z,d,c] of [[.251,.411,0,.152,rust],[.232,.414,.041,.147,milk],
      [.174,.344,.099,.117,choc],[.131,.278,.136,.096,blush]]){
     surface(19,13,(u,v)=>{
      const a=u*TAU,f=1-v,r=pow(sin(PI*pow(f,.686)),.565)*(1.144-.314*f);
      return [w*r*sin(a),h*f-.079,z+d*r*cos(a),c]
     })
    }
    for(let i=-1;i<=1;i++)ball(.054*i,-.034,.208,.066,.121+(i===0?.039:0),.043,milk,base,-.41*i)
   },s*.509,.299,-.086));
  const brow=part(head,'奶霜白眉',()=>{
   ball(0,0,0,.114,.058,.035,milk,base,-.25*s);
   ball(-.057*s,.008,.002,.063,.044,.035,white)
  },.271*s,.184,.479);
  brow.rotation.set(-.337,s*.367,0,'YXZ');eyebrows.push(brow);
  const anchor=group(head,'眼窩',s*.264,-.034,.522);
  anchor.rotation.y=.33*s;
  eyes.push(part(anchor,'焦糖琉璃瞳',()=>{
   // A single polished dome with honey-coloured irises, cream sclera
   // and a dark outer lash. No intersecting shells on the cornea.
   const zones=[0,.239,.511,.586,.602,.682,.748,.802,.817,.866,.877,.945,.991,1];
   surface(32,zones.length-1,(u,v)=>{
    const r=zones[Math.round(v*(zones.length-1))],a=u*TAU,x=cos(a)*r,y=sin(a)*r;
    const c=tint(0x261526).clone(),light=clamp(.38-.84*sin(a),0,1);
    if(r>.59&&r<.81)c.lerp(tint(r>.77?0x783328:0xd36d2d),light);
    if(r>.81&&r<.87)c.copy(tint(flour));
    return [.144*x,.154*y,.006+.083*sqrt(1-r*r),c]
   },eyeMat);
   ball(-.026,-.093,.074,.029,.009,.006,lemon,unlit,.242);
   ball(-.038,.046,.084,.036,.037,.013,white,unlit);
   star(.04,-.036,.089,.021,lemon,unlit,4,.147);
   ball(.063,.042,.079,.012,.013,.005,white,unlit);
   curve([[.089*s,.089,.033],[.139*s,.096,.018],[.16*s,.115,0]],.012,espresso,base,5)
  }));
  joyEyes.push(part(anchor,'月牙笑眼',()=>{
   curve([[-.106,.005,.027],[-.061,.043,.043],[.019,.057,.049],[.093,.014,.038],[.111,-.015,.024]],.022,espresso);
   for(const i of sides)ball(.107*i,-.004-.008*i,.025,.022,.023,.021,espresso);
   curve([[.083*s,.026,.047],[.142*s,.056,.023]],.011,espresso,base,4)
  }))
 }
 const mouth=part(head,'小舌頭',()=>{
  ball(0,-.04,0,.083,.079,.023,espresso);
  ball(0,-.067,.013,.066,.047,.021,wine);
  ball(0,-.086,.028,.049,.031,.011,pink)
 },0,-.205,.586);
 part(head,'微笑',()=>{
  for(const s of sides){
   curve([[0,-.167,.636],[0,-.206,.626],[s*.042,-.232,.603],[s*.093,-.232,.59],
    [s*.137,-.209,.602]],.01,espresso);
   ball(s*.138,-.208,.602,.011,.011,.01,espresso)
  }
 });
 // Pleated toque with a scalloped, gathered crown and a fresh blossom.
 const hat=part(head,'糖霜花廚師帽',()=>{
  cyl(0,.099,0,.391,.352,.242,milk,base,39);
  for(let j=0;j<21;j++)at(0,0,0,j*TAU/21,()=>{
   ball(0,.149,.36,.044,.119,.045,white,base,0,0,.175)
  });
  cyl(0,.044,0,.384,.37,.093,teal,base,39);
  ring(0,.084,0,.382,.012,gold,gloss,PI/2,0,0,38);
  ring(0,.011,0,.371,.014,mint,base,PI/2,0,0,38);
  ball(0,.359,0,.444,.267,.449,white);
  for(let i=0;i<9;i++)at(0,0,0,i*TAU/9,()=>{
   const y=.343+.027*sin(i*1.735);
   ball(0,y,.334,.178,.19+.028*cos(i*1.316),.173,white);
   ball(0,y+.112,.228,.151,.139,.171,white)
  });
  at(.218,.129,.323,.341,()=>{
   for(const s of sides)petal(.031*s,.008,0,.113,-1.118*s,teal);
   flower(.027,.021,.028,.106,rose,.167);
   flower(-.078,-.076,.044,.059,pink,.83)
  });
  for(let i=-4;i<=4;i++)at(0,0,0,i*.167,()=>{
   orb(0,.046,.379,.011,.011,.011,lemon,base,1)
  })
 },-.063,.414,-.023);
 // The apron fits the round tummy, with a ribbon, scallop edge and pocket.
 function tummy(a,y,extra=0){
  const r=sqrt(Math.max(.001,1-((y+.041)/.564)**2))*(1-.195*y);
  return [sin(a)*(.522*r+extra),y,cos(a)*(.481*r+extra)]
 }
 part(body,'奶油圍裙',()=>{
  surface(36,19,(u,v)=>{
   const y=.519-v*1.121;
   return [...tummy(u*TAU,y),y>.196?rust:coffee]
  });
  ball(0,.271,0,.442,.246,.394,fur);
  for(const s of sides){
   // Epaulettes and piped shoulder straps.
   curve([[s*.183,.421,.162],[s*.242,.309,.294],[s*.312,.172,.339],
     [s*.355,.042,.352]],.048,foam);
   curve([[s*.182,.429,.171],[s*.235,.331,.327],[s*.306,.179,.38],
     [s*.341,.074,.363]],.012,mint);
   // Crossed, stitched braces run from the knot to the shoulders.
   const strap=(u,v,d=0)=>{
    const a=PI+s*(.513-1.213*v)+.211*(u-.5),y=-.013+v*.352;
    return tummy(a,y,.031+.011*s+d)
   };
   surface(6,15,(u,v)=>[...strap(u,v),u>.2&&u<.8?foam:mint]);
   for(const u of [0,1])curve(Array.from({length:8},(_,j)=>strap(u,j/7,.008)),.011,teal,base,9);
   for(let j=1;j<=9;j++){
    const [x,y,z]=strap(.5,j*.093,.006);
    ball(x,y,z,.011,.007,.009,white,base,s*.536)
   }
   at(.254*s,.013,-.469,-PI+.43*s,()=>{
    ball(0,0,0,.044,.044,.022,gold,gloss);
    ball(0,0,.018,.027,.027,.01,lemon,base);
    for(const q of sides)ball(.009*q,0,.028,.005,.005,.003,coffee)
   })
  }
  const apron=(u,v,d=.024)=>{
   const a=(u*2-1)*(.722+v*.871),y=.286-.722*v-.033*cos(u*TAU)*v;
   return tummy(a,y,d+.009*sin(15*a)*v*v)
  };
  surface(37,18,(u,v)=>[...apron(u,v),v>.945?mint:milk]);
  for(const v of [.01,.851,.92,1]){
   curve(Array.from({length:27},(_,i)=>apron(i/26,v,.031)),v===1?.021:.011,
    v===1?white:v===.851?gold:mint,base,33)
  }
  for(let j=-9;j<=9;j++){
   const a=j*.151,[x,y,z]=apron(.5+j*.048,1,.035);
   ball(x,y-.012,z,.039,.037,.013,white,base,0,a)
  }
  surface(44,4,(u,v)=>[...tummy(u*TAU,.036-.129*v,.046),v===.5?mint:teal]);
  for(let i=-15;i<=15;i++){
   const a=i*.206,[x,y,z]=tummy(a,-.027,.055);
   ball(x,y,z,.012,.012,.009,lemon,base,0,a)
  }
  // A little side pocket with an iced strawberry.
  at(.313,-.192,.407,.623,()=>{
   ball(0,0,0,.129,.133,.042,teal);
   ball(-.002,-.008,.007,.124,.115,.044,mint);
   curve([[-.122,.045,.026],[0,.024,.048],[.123,.045,.024]],.015,white);
   straw(-.009,.072,.049,.077);
   flower(.039,-.049,.051,.036,white)
  });
  for(const s of sides){
   at(s*.103,-.017,-.534,PI,()=>{
    ball(-s*.013,0,.032,.112,.076,.064,mint,base,-s*.291);
    ball(-s*.024,0,.063,.069,.034,.028,teal,base,-s*.237);
    ball(-s*.014,-.125,.018,.051,.143,.029,mint,base,-s*.382)
   })
  }
  ball(0,-.017,-.582,.073,.063,.061,teal);
  at(0,-.017,-.641,PI,()=>flower(0,0,0,.054,milk))
 });
 const scarf=part(body,'覆盆莓領巾',()=>{
  ball(0,.326,.008,.487,.141,.456,wine);
  ball(0,.347,.023,.48,.123,.468,rose);
  for(let j=-11;j<=10;j++)at(0,.302,.021,j*TAU/22,()=>{
   orb(0,.012*cos(j),.464,.014,.014,.013,white,base,1)
  });
  at(-.219,.279,.424,-.31,()=>{
   for(const s of sides){
    ball(.095*s,.006,.021,.109,.071,.074,berry,base,.252*s);
    ball(.121*s,.008,.073,.06,.039,.032,rose,base,.276*s);
    ball(.055*s,-.079,.023,.052,.112,.027,rose,base,.417*s)
   }
   ball(0,0,.084,.058,.059,.054,wine);
   flower(0,0,.136,.036,lemon)
  })
 });
 const feet=sides.map(s=>part(bounce,'巧克力短靴',()=>{
  ball(0,-.028,-.021,.178,.206,.181,choc);
  ball(0,-.173,.083,.187,.141,.23,choc);
  for(let i=-1;i<=1;i++){
   const z=.248-.032*abs(i);
   ball(i*.089,-.203,z,.073,.081,.097,coffee);
   ball(i*.096,-.231,z+.088,.026,.018,.029,cocoa)
  }
 },s*.233,.31402,.003));
 // A continuous, tapering, striped brush tail on a transported frame.
 const tail=part(bounce,'肉桂卷尾巴',()=>{
  const path=new T.CatmullRomCurve3([[0,0,0],[-.154,-.162,-.294],[-.491,-.163,-.724],
     [-.784,.061,-1.069],[-.902,.457,-1.197],[-.843,.809,-1.108],[-.723,1.009,-.914]].map(a=>V(...a)));
  const frames=path.computeFrenetFrames(60,false),sections=[];
  for(let j=0;j<=60;j++){
   const v=j/60,r=(.137+.123*sin(v*PI*.867))*(v>.881?sqrt(Math.max(0,1-((v-.881)/.119)**2)):1);
   sections.push({p:path.getPointAt(v),n:frames.normals[j],b:frames.binormals[j],r})
  }
  surface(19,60,(u,v)=>{
   const a=u*TAU,j=Math.round(60*v),s=sections[j];
   const tangent=frames.tangents[j];
   const p=s.p.clone().addScaledVector(s.n,s.r*sin(a)).addScaledVector(s.b,s.r*cos(a))
    .addScaledVector(tangent,.021*sin(PI*v)*sin(3*a+.101*j));
   const colors=[caramel,fur,rust,apricot,rust,apricot,rust,apricot,rust,fur,milk];
   return [p.x,p.y,p.z,colors[Math.min(10,Math.floor(j/5.54))]]
  })
 },.054,.564,-.267);
 // A copper-lined celadon bowl with a real rolled lip and little blossoms.
 const bowl=group(body,'奶油盆',-.107,.058,.725);
 part(bowl,'琺瑯碗與銅邊',()=>{
  const layers=[[.009,-.276,teal],[.188,-.259,teal],[.269,-.224,mint],[.337,-.141,mint],
   [.391,-.038,mint],[.396,.012,teal],[.386,.022,gold],[.366,.017,lemon],[.341,-.061,milk],[.008,-.074,milk]];
  surface(40,layers.length-1,(u,v)=>{
   const [r,y,c]=layers[Math.round(v*(layers.length-1))];
   return [r*sin(-u*TAU),y,r*cos(u*TAU),c]
  },gloss);
  for(const [r,y,d,c] of [[.389,.019,.014,gold],[.382,-.05,.01,milk],[.334,-.141,.009,teal],
      [.18,-.272,.021,gold]])ring(0,y,0,r,d,c,gloss,PI/2,0,0,34);
  for(let i=-4;i<=4;i++)at(0,0,0,i*.337,()=>{
   at(0,-.097,.367,0,()=>{
    if(i%2)flower(0,0,0,.031,white,.236);
    else star(0,0,.007,.039,lemon,unlit,5,.12)
   },1,.425)
  });
  ball(0,-.014,0,.374,.059,.374,flour);
  ball(0,-.009,0,.352,.073,.352,milk);
  for(let j=0;j<4;j++)at(0,0,0,.619+j*.121,()=>{
   const h=[.038,.126,.062,.027][j],r=.402-h*.266;
   curve([[0,.039,.324],[0,.04,.379],[0,.018,.401],[0,-.032,.395],[0,-h,r]],.023,white,base,9,8);
   ball(0,-h,r,.024,.026,.023,white)
  })
 });
 const custard=part(bowl,'香草鮮奶油',()=>{
  for(let j=0;j<3;j++){
   const pts=[];
   for(let k=0;k<=19;k++){
    const a=k*.27+TAU*j/3,r=.291-.003*k;
    pts.push([r*sin(a),.025+.021*cos(a+2.632)+.001*k,r*cos(a)])
   }
   curve(pts,.025+j*.005,white)
  }
  for(let i=0;i<11;i++)at(0,0,0,TAU*i/11,()=>{
   ball(0,.072,.247,.032,.012,.011,[rose,gold,mint][i%3],base,0,i*.672)
  })
 });
 part(body,'捧碗的手',()=>{
  ball(-.392,.119,.099,.184,.201,.186,milk);
  beam(-.435,.15,.153,-.526,-.05,.353,.175,milk,base,14,.131);
  ball(-.52,-.036,.333,.137,.144,.139,white);
  beam(-.528,-.061,.331,-.524,-.084,.426,.146,teal,base,14,.14);
  beam(-.527,-.076,.397,-.524,-.083,.421,.147,lemon,base,14);
  ball(-.517,-.097,.504,.127,.129,.201,choc);
  ball(-.492,-.114,.698,.14,.129,.142,choc);
  for(let i=0;i<3;i++)ball(-.483,-.044-i*.073,.789,.066,.053,.067,coffee);
  ball(-.422,-.018,.688,.071,.09,.063,choc)
 });
 // The elbow and the wrist follow the same spoon trajectory. Each segment
 // is stretched between anchors so that the handle stays inside the paw.
 const sleeve=part(body,'蓬袖',()=>{
  ball(0,.426,0,.172,.613,.176,milk);
  cyl(0,.792,0,.129,.151,.244,white,base,15);
  cyl(0,.863,0,.134,.156,.139,teal,base,15);
  cyl(0,.807,0,.158,.158,.031,lemon,base,15)
 });
 const arm=part(body,'手肘',()=>{
  ball(0,.404,0,.12,.678,.12,choc)
 });
 const wrist=group(body,'攪拌',.536,.265,.795);
 part(wrist,'櫻桃木匙',()=>{
  beam(0,-.236,0,0,.549,0,.046,0xac572a,base,13,.034);
  beam(-.024,-.19,.021,-.025,.516,.017,.011,0xefab5e,base,6,.006);
  ball(0,-.209,0,.049,.081,.049,0xc37739);
  for(const y of [-.174,-.149,.367,.394])cyl(0,y,0,.046,.046,.013,gold,gloss,14);
  ball(0,.582,0,.119,.167,.048,0xb96535);
  ball(0,.593,.007,.107,.148,.045,0xf2b164);
  ball(0,.608,.017,.092,.131,.039,0xca7641);
  ball(0,.656,.021,.096,.091,.044,white);
  ball(-.033,.597,.051,.023,.063,.014,milk);
  ball(.056,.651,.051,.039,.058,.019,milk);
  ball(.032,.681,.064,.018,.018,.012,rose)
 });
 part(wrist,'握匙的爪子',()=>{
  ball(0,0,-.045,.127,.131,.117,choc);
  for(let i=-1;i<=1;i++){
   ball(-.018,.065*i,.049,.091,.049,.063,coffee);
   ball(.046,.065*i,.075,.023,.021,.025,cocoa)
  }
  ball(.087,.059,.04,.052,.089,.067,choc,base,-.447)
 });
 const stars=Array.from({length:7},(_,i)=>part(bounce,'星糖',()=>{
  const n=i%3===1?4:5;
  star(0,0,0,.072,i%3===1?pink:i%3?milk:lemon,unlit,n);
  star(0,0,.003,.038,i%3===1?milk:i%3?lemon:white,unlit,n)
 }));
 const shoulder=V(.399,.136,.101),elbow=V(),dir=V(),tip=V(),grip=V(),upAxis=V(0,1,0);
 function stretch(o,a,b){
  o.position.copy(a);dir.subVectors(b,a);
  o.scale.y=dir.length();
  o.quaternion.setFromUnitVectors(upAxis,dir.normalize())
 }
 function original(t,f,jump,hop,stir){
  const idle=sin(t*2.371),tilt=sin(t*.967);
  body.position.y=.77+.012*idle+.039*jump-.027*f*Math.max(0,-sin(hop));
  body.rotation.set(-.021*jump,.061*sin(stir-.511)*(1-f),.043*sin(stir)*(.429+.913*f));
  head.rotation.set(.081+.064*cos(stir*.47)-.153*f,.209*tilt*(1-f)+.095*sin(hop)*f,
    -.072*tilt+.123*f*cos(hop));
  head.position.y=.822+.009*sin(t*2.767)+.014*f*sin(hop-.341);
  hat.rotation.set(-.054+.037*f*sin(hop-.553),.069,.167+.054*f*cos(hop-.714));
  hat.scale.y=1+f*.059*sin(hop-.633);
  tail.rotation.set(-.076*cos(t*2.217)+.132*jump,-.091*sin(t*1.911)+.044*f*sin(hop),.085*cos(t*2.331)-.163*jump);
  scarf.rotation.z=.032*sin(stir);
  for(let i=0;i<2;i++){
   const s=sides[i],blink=1-.971*pow(Math.max(0,sin(t*2.028+.614)),116);
   const twitch=Math.max(0,sin(2.482*t+s*.915))**26;
   ears[i].rotation.set(-.125+.091*f*cos(hop),s*(.192+.098*twitch),
     -s*(.641+.159*twitch+.116*f*cos(hop-.82)),'YXZ');
   const smile=clamp((f-.52)*2.1,0,1)*clamp(.483+1.773*sin(hop-.125),0,1);
   eyes[i].scale.y=blink*(1-.183*f)*(1-.962*clamp(smile*2,0,1));
   joyEyes[i].scale.y=clamp(2.1*smile-.97,.126,1);
   joyEyes[i].visible=smile>.47;
   eyes[i].visible=!joyEyes[i].visible;
   eyebrows[i].position.y=.181+.016*sin(t*1.853+.472*s)+f*.018;
   eyebrows[i].position.z=.476-(eyebrows[i].position.y-.181)*.46;
   feet[i].rotation.set(-.467*jump+.121*s*jump,s*.143,s*.291*jump);
   feet[i].position.y=.314+.034*jump
  }
  mouth.scale.y=.49+.199*cos(t*2.682)+.561*f;
  custard.rotation.y=stir*.787;
  custard.position.y=.012*sin(stir*1.986)+.035*jump;
  const stirX=.088*cos(stir),stirZ=.116*sin(stir);
  grip.set(.511+.037*cos(stir),.311+.028*sin(stir),.776+stirZ*.382);
  tip.set(-.079+stirX,.103+.025*sin(stir+.643),.735+stirZ);
  dir.subVectors(grip,tip).normalize();
  grip.copy(tip).addScaledVector(dir,.592);
  grip.x+=f*(.788+.049*sin(hop)-grip.x);
  grip.y+=f*(.55+.067*sin(hop)-grip.y);
  grip.z+=f*(.486+.052*cos(hop)-grip.z);
  wrist.position.copy(grip);
  dir.negate().multiplyScalar(1-f);
  dir.x+=f*(.314+.321*cos(hop));
  dir.y+=f*.916;
  dir.z+=f*.187+1.214*sin(PI*f);
  wrist.quaternion.setFromUnitVectors(upAxis,dir.normalize());
  elbow.set(.593+.021*cos(stir)+f*.112,.033+f*.137+.022*sin(stir),.388-.071*f);
  stretch(sleeve,shoulder,elbow);stretch(arm,elbow,grip);
 }
 const chef=typeof mountCompanion==='function'?mountCompanion('Caramel',bounce,[body,tail,...feet]):null;
 if(chef)chef.root.scale.setScalar(2.725);
 // The iris and lashes are painted on the head. Sample the original face
 // before skinning so the smile stays aligned as the head turns.
 let lids;
 function expression(model){
  const paint=model.getObjectByProperty('isSkinnedMesh',true).material;
  if(paint.userData.chefLids)return paint.userData.chefLids;
  const blink=paint.userData.chefLids={value:0},baseShader=paint.onBeforeCompile;
  paint.customProgramCacheKey=()=> 'caramel-smile';
  paint.onBeforeCompile=function(shader,...args){
   baseShader.call(this,shader,...args);
   shader.uniforms.chefLids=blink;
   shader.vertexShader='varying vec3 chefPoint;uniform float chefLids;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    vec2 lid=position.xy-vec2(sign(position.x)*.103+.004,.57);
    if(position.z>.108){
     float amount=chefLids*(1.-smoothstep(.055,.077,length(lid)));
     objectNormal=mix(objectNormal,normalize(vec3(position.x*1.7,lid.y*3.,1.)),amount);
    }`).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    chefPoint=position;`);
   shader.fragmentShader='varying vec3 chefPoint;uniform float chefLids;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(chefLids>.001 && chefPoint.z>.108){
     vec2 eye=vec2(abs(chefPoint.x-.004),chefPoint.y)-vec2(.103,.570);
     float area=length(eye/vec2(.061,.059));
     area=min(area,length((eye-vec2(.047,.035))/vec2(.025,.014)));
     float mask=1.-smoothstep(.95,1.095,area);
     float muzzle=.111-length(eye+vec2(.103,.115));
     float white=smoothstep(-.005,.005,max(muzzle,.94*eye.x-.82*eye.y-.062));
     vec3 fur=mix(vec3(.915,.129,.0035),vec3(.985,.764,.53),white);
     float arc=.011-12.*eye.x*eye.x;
     float opening=.066*(1.-chefLids);
     float edge=eye.y-arc*chefLids;
     float lid=smoothstep(-.004,0.,abs(edge)-opening)*smoothstep(.025,.18,chefLids);
     float lash=(1.-smoothstep(.003,.007,abs(edge-opening)))*(1.-smoothstep(.034,.044,abs(eye.x)));
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(fur,vec3(.119,.018,.009),lash),mask*lid);
    }`)
  };
  paint.needsUpdate=true;
  return blink
 }
 function animate(t,delight=0){
  const d=clamp(delight,0,1),f=d*d*(3-2*d),stir=t*3.789,hop=t*6.201;
  const jump=f*pow(Math.max(0,sin(hop)),1.24);
  bounce.position.y=.334*jump;
  if(chef?.ready){
   chef.pose(t);
   lids??=expression(chef.model);
   lids.value=Math.max(pow(Math.max(0,sin(t*2.028+.614)),116),f*clamp(1+sin(hop)*1.7,0,1));
   // The spoon and paw share a joint. Lift the entire stirring arm so
   // the handle stays between the fingers at every point in the loop.
   const r=chef.rig;
   r.Lift.rotation.set(-.396*f-.124*jump,.41*f+.06*f*sin(hop),.03*jump,'YXZ');
   r.Head.rotateX(-.098*f-.06*jump);
   r.Head.rotateZ(.11*f*cos(hop));
   r.Toque.rotateZ(.097*f*cos(hop-.714));
   r.Brush.rotateZ(-.12*jump);
   r.Plume.rotateX(.12*f*sin(hop-.625));
  }else original(t,f,jump,hop,stir);
  for(let i=0;i<stars.length;i++){
   const star=stars[i],phase=(.731*t+i*.376)%1,s=i%2?-1:1;
   star.visible=f>.01;
   star.position.set(s*(.733+.237*sin(phase*PI)+.058*(i%3)),1.074+phase*1.766,.366+.127*sin(i+stir));
   star.scale.setScalar(f*sin(PI*phase)*(.786+.114*(i%3)));
   star.rotation.z=s*t*2.167+i
  }
 }
 animate(0,0);
 return {root,animate}
}
