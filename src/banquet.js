'use strict';
// Six students share the existing seats. Coordinates below are relative to
// the stool centre, with local +Z pointing towards the table.
function buildBanquet(api){
 const {sin,cos}=Math, sides=[-1,1];
 const brass=0xeaa454,moon=0xffecb0,coffee=0x432539,pearl=0xffeccd;
 const guests=[
  ['榛糖',0xf4b68a,0x8c3928,0xd36f3b,0x80283e,0xe19443,0x327468],
  ['里奧',0x9e553e,0x271d34,0x432744,0x235259,0x57a7a0,0x734230],
  ['冬芷',0xffd2bc,0xdde6ee,0xa5a6d3,0x414073,0x9390db,0x385278],
  ['知秋',0xf1ac77,0x39263a,0x65364a,0x432644,0xc96264,0x5d3e2f],
  ['苔米',0xb5694a,0x462438,0x592e47,0x26565e,0xdf933e,0x815d42],
  ['淺麥',0xffc9a1,0xf1b551,0xc97745,0x484976,0x719dbf,0x417265]
 ];
 function node(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function piece(parent,name,fn,x=0,y=0,z=0){
  const mesh=batch(name,fn,parent,false);mesh.position.set(x,y,z);return mesh
 }
 function arc3d(path,r,c,n=5){
  const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)));
  const geom=new T.TubeGeometry(curve,n,r,4,false);
  b.emit(geom,matrix(0,0,0,1,1,1,0,0,0),c,base);geom.dispose()
 }
 function pin(x,y,z,s,c){
  cyl(x,y+.777*s,z,.001,s,s*1.568,c,base,4);
  cyl(x,y-.777*s,z,s,.001,s*1.568,c,base,4)
 }
 function uniform(index){
  const [,skin,,,coat,trim]=guests[index];
  cyl(0,.288,0,.253,.207,.538,coat,base,12);
  orb(0,.522,-.032,.309,.139,.226,coat,base,1);
  cyl(0,.078,0,.219,.249,.084,0x56323e);
  orb(0,.086,.225,.061,.051,.018,brass,base,1);
  for(let j=0;j<3;j++)orb(0,.169+.102*j,.244,.021,.021,.011,moon);
  for(const s of sides){
   beam(.182*s,.553,.119,.019*s,.321,.225,.064,trim,base,5,.016);
   beam(.144*s,.542,.178,.018*s,.352,.252,.033,pearl,base,4,.011);
   at(.121*s,.491,.232,0,()=>{
    orb(0,0,0,.109,.047,.038,trim,base,1)
   },1,0,.367*s);
   // Two short mantle tips overlap the back of the belt.
   beam(.169*s,.523,-.103,.161*s,.039,-.275,.127,coat,base,6,.151);
   beam(.252*s,.562,-.08,.303*s,.048,-.276,.014,trim,base,4);
   at(.149*s,.225,-.387,0,()=>pin(0,0,0,.045,brass));
   if(index%2===0){
    beam(.068*s,.453,.241,.123*s,.261,.239,.038,trim,base,4,.058);
    beam(.081*s,.326,.288,.135*s,.284,.289,.011,brass,base,4)
   }
  }
  cyl(0,.636,0,.111,.103,.192,skin);
  cyl(0,.586,0,.177,.218,.089,trim);
  cyl(0,.592,0,.188,.201,.016,brass);
  pin(0,.482,.269,.053,brass);pin(0,.482,.299,.021,moon);
  if(index===0||index===4){
   at(-.158,.432,-.292,0,()=>{
    box(0,0,0,.096,.373,.067,trim);for(let j=0;j<2;j++)box(0,.093*j-.147,-.033,.106,.027,.031,goldTint)
   },1,.24,-.259)
  }
 }
 const goldTint=0xffca65;
 function coiffure(i){
  const [name,skin,hair,sheen,coat,trim]=guests[i];
  orb(0,.074,-.072,.334,.339,.313,hair,base,1);
  for(const s of sides){
   orb(.283*s,-.018,.015,.055,.075,.061,skin,base,1);
   if(i%2===0||i===3)pin(.296*s,-.114,.061,.028,brass);
   for(let j=0;j<4;j++){
    const a=(j+.56)*.429;
    const len=i===2||i===0?.208:.131;
    orb(.284*s*sin(a),.026-.023*j,-.242*cos(a),.084,len,.091,hair,base,1)
   }
   if(i===0||i===2||i===4){
    beam(.268*s,.209,.123,.241*s,-.193,.146,.077,hair,base,6,.021);
    beam(.266*s,.218,.188,.258*s,-.091,.204,.011,sheen,base,5,.004)
   }
  }
  if(i===1||i===4){
   for(let j=0;j<16;j++){
    const a=j*TAU/16;
    orb(.275*cos(a),.217+.039*sin(4*a),.234*sin(a),.117,.123,.112,j%3?sheen:hair,base,1)
   }
   for(let j=0;j<11;j++)orb(.171*cos(j*2.4),.324+.041*cos(1.71*j),.171*sin(j*2.4),.144,.131,.136,hair,base,1)
  }else{
   for(let j=-3;j<=3;j++){
    const x=.0781*j,off=i===3?-.068:.08;
    at(x,.223+.038*sin(j*1.36),.246-.013*Math.abs(j),0,()=>{
     orb(0,0,0,.086,.123,.067,hair,base,1);
     beam(-.022,.066,.054,.012,-.079,.047,.008,sheen,base,4,.002)
    },1,-.06,-.316+off*j)
   }
  }
  if(i===0||i===2){
   for(const s of sides){
    for(let k=0;k<5;k++){
     const r=.089-k*.008;
     orb(s*(.232+.043*sin(k*1.68)),-.189-.087*k,-.179-.036*k,r,.109,r,k%2?sheen:hair,base,1)
    }
    orb(.214*s,-.563,-.352,.092,.046,.056,trim,base,1);
    pin(.214*s,-.592,-.388,.029,brass)
   }
  }
  if(i===0||i===5){
   at(.029,.328,0,.112,()=>{
    cyl(0,0,0,.326,.291,.093,coat,base,14);
    cyl(0,.011,0,.333,.339,.023,goldTint,base,14);
    orb(0,.094,-.054,.419,.143,.389,i===0?0xb53444:coat,base,1);
    cyl(0,.212,-.048,.031,.036,.114,brass,base,7);
    orb(.177,.079,.271,.06,.058,.04,brass,base,1);
    pin(.177,.079,.31,.037,moon);
    for(let j=0;j<7;j++){
     const v=j/6;
     beam(.199+v*.167,.084+v*.241,.239,.269+v*.167,.093+v*.244,.203,.023,i===0?0x83c6c1:0xe19f49,base,5)
    }
   },1,0,i===0?-.153:.137)
  }
  if(i===3){
   orb(.014,.611,0,.068,.066,.068,brass,base,1);
   cyl(0,.31,0,.483,.466,.061,coat,base,16);
   cyl(0,.34,0,.433,.449,.018,brass,base,16);
   cyl(0,.448,0,.211,.316,.226,coat,base,12);
   cyl(0,.423,0,.251,.298,.089,trim);
   beam(0,.523,0,-.146,.809,.041,.224,coat,base,10,.096);
   beam(-.113,.797,.021,-.351,.743,.067,.097,coat,base,9,.014);
   pin(-.362,.724,.064,.044,goldTint);pin(0,.447,.307,.061,goldTint);
   for(const s of sides)pin(s*.148,.43,.23,.027,moon)
  }
  if(i===4)for(const s of sides){
   orb(.293*s,.353,-.112,.211,.179,.187,hair,base,1);
   ring(.293*s,.351,-.112,.189,.019,trim,base,PI/2,0,.127*s,14);
   pin(.337*s,.267,.058,.043,brass)
  }
 }
 function expression(head,i){
  const [name,skin,hair,sheen,coat,trim,iris]=guests[i];
  piece(head,'眉眼與髮飾',()=>{
   orb(0,-.014,.018,.293,.287,.277,skin,base,1);
   coiffure(i);
   orb(0,-.062,.294,.021,.019,.017,skin);
   for(const s of sides){
    arc3d([[.07*s,.074,.276],[.116*s,.091,.262],[.168*s,.086,.229]],.011,hair);
    orb(.16*s,-.088,.232,.041,.021,.016,i===1||i===4?0xc66356:0xe67d71);
    if(i===0||i===5){
     for(let j=0;j<3;j++)orb((.123+.018*j)*s,-.072+.009*(j%2),.254-.009*j,.006,.005,.006,0x9a4b38)
    }
    if(i===1||i===2){
     ring(.111*s,-.01,.3,.086,.009,brass,base,0,.173*s,0,18);
     beam(.186*s,-.023,.288,.296*s,.016,.067,.008,brass,base,5);
     beam(0,.008,.304,.027*s,.004,.308,.009,brass,base,5)
    }
   }
   arc3d([[-.053,-.109,.26],[0,-.126,.264],[.053,-.109,.26]],.008,0x7a343a)
  });
  const eyes=piece(head,'眨眼',()=>{
   for(const s of sides){
    orb(.104*s,0,.274,.049,.062,.022,coffee,base,1);
    orb(.105*s,-.009,.29,.033,.043,.011,iris,base,1);
    orb(.103*s,.002,.298,.021,.034,.009,0x20192b,base,1);
    orb(.09*s,.019,.309,.014,.014,.008,0xfff6dc,base,1);
    beam(.121*s,.047,.294,.169*s,.065,.274,.009,coffee,base,5,.002)
   }
  },0,-.012,0);
  const smile=piece(head,'彎彎的眼睛',()=>{
   for(const s of sides)arc3d([[.061*s,-.028,.299],[.104*s,.008,.289],[.151*s,-.027,.264]],.009,coffee)
  });
  const laugh=piece(head,'笑起來',()=>{
   orb(0,.002,.267,.057,.047,.009,0x752b43,base,1);
   orb(0,-.019,.276,.041,.018,.007,0xeb7677,base,1)
  },0,-.125,0);
  return {eyes,laugh,smile}
 }

 function makeArm(parent,idx,s,drinking){
  const [name,skin,hair,sheen,coat,trim]=guests[idx];
  const upper=piece(parent,'燈籠袖',()=>{
   orb(0,.046,0,.116,.123,.12,coat,base,1);
   cyl(0,.178,0,.097,.094,.216,coat,base,10);
   cyl(0,.197,0,.101,.104,.049,trim,base,10);
   cyl(0,.237,0,.108,.103,.018,brass,base,10);
   orb(0,.298,0,.1,.088,.1,coat,base,1)
  },s*.231,.518,.015);
  const lower=piece(parent,'袖口',()=>{
   cyl(0,.134,0,.081,.102,.274,coat,base,10);
   cyl(0,.211,0,.092,.106,.077,trim,base,10);
   cyl(0,.24,0,.098,.111,.019,goldTint,base,10);
   cyl(0,.265,0,.072,.073,.058,pearl,base,10)
  });
  const hand=piece(parent,drinking?'杯中的星星':'麵包',()=>{
   orb(0,0,0,.066,.07,.079,skin,base,1);
   orb(s*.04,.041,.041,.033,.039,.054,skin,base,1);
   for(let k=-1;k<=1;k++)orb(-s*.031,k*.025,.048,.037,.018,.038,skin);
   if(drinking){
    const colour=[0xc3483f,0x22867a,0x6867a8,0xab4674,0x518f84,0xa45430][idx];
    cyl(0,-.056,.052,.023,.082,.043,brass,base,10);
    cyl(0,.047,.052,.018,.023,.164,brass,base,8);
    cyl(0,.161,.052,.111,.039,.146,colour,base,12);
    cyl(0,.234,.052,.121,.112,.031,goldTint,base,12);
    cyl(0,.25,.052,.101,.097,.008,0xf68342,base,12);
    for(let j=0;j<5;j++)at(0,.172,.052,TAU*j/5,()=>pin(0,0,.089,.018,brass))
   }else if(idx===4||idx===5){
    orb(0,.074,.052,.152,.096,.09,0xc7692f,base,1);
    for(let j=-1;j<=1;j++)orb(j*.062,.149,.052,.019,.017,.048,0xffcb7a,base,0,-.221)
   }
  });
  const delta=V(),perp=V(),elbow=V(),along=V(),upward=V(0,1,0);
  // Two-link arm solve. Bend both elbows down and out while reaching, so
  // fingers keep a firm grip on the cup through a toast or a sip.
  function orient(g,a,f,len){
   along.subVectors(f,a);g.position.copy(a);g.scale.y=along.length()/len;
   g.quaternion.setFromUnitVectors(upward,along.normalize())
  }
  function pose(x,y,z,tip){
   hand.position.set(x,y,z);hand.rotation.x=tip;
   const start=upper.position,dist=delta.subVectors(hand.position,start).length();
   delta.normalize();
   perp.set(s*.82,-1,-.369);perp.addScaledVector(delta,-perp.dot(delta)).normalize();
   const k=.5*(dist+(.303*.303-.29*.29)/dist),d=Math.sqrt(Math.max(.008,.303*.303-k*k));
   elbow.copy(start).addScaledVector(delta,k).addScaledVector(perp,d);
   orient(upper,start,elbow,.303);
   orient(lower,elbow,hand.position,.29)
  }
  return {pose}
 }
 function legs(coat){
  for(const s of sides){
   beam(.117*s,.742,.042,.131*s,.704,.436,.118,coat,base,9,.103);
   beam(.131*s,.723,.424,.135*s,.243,.342,.088,0x41334d,base,9,.069);
   cyl(.133*s,.346,.369,.103,.092,.113,coffee,base,9);
   cyl(.133*s,.393,.373,.106,.107,.025,brass,base,9);
   orb(.139*s,.205,.412,.109,.103,.196,0x382035,base,1);
   orb(.139*s,.165,.412,.116,.069,.204,0x271b32)
  }
  cyl(0,.731,0,.214,.276,.156,coat,base,12)
 }
 let elapsed=20;
 const seats=[[-1,1,3],[-1,-1,3],[-1,1,2],[-1,-1,2],[1,1,1],[1,-1,1]];
 const diners=[];
 const actors=seats.map(([table,side,j],i)=>{
  const [name,skin,hair,sheen,coat,trim]=guests[i];
  const x=table*5.287+side*1.958,z=7.137+(j-1.5)*1.52;
  const root=node(scene,x,0,z);
  diners.push(root);
  root.name=name;root.rotation.y=-side*PI/2;
  piece(root,'校袍和皮靴',()=>legs(coat));
  const body=node(root,0,.728,0);
  piece(body,'魔法班制服',()=>uniform(i));
  const head=node(body,0,.916,.033);
  const {eyes,laugh,smile}=expression(head,i);
  const armSide=i<4?-side:side;
  const cup=makeArm(body,i,armSide,true),other=makeArm(body,i,-armSide,false);
  // Existing cushioned seats block feet. This smaller upper volume also
  // shortens a third-person camera before it goes through a student's hat.
  obstacle(x,z,.34,i===3?2.588:2.193,.772);
  const speed=.817+i*.037,offset=i*1.73;
  let gaze=0;
  const smooth=t=>t*t*(3-2*t);
  const hold=(t,fall,pace)=>smooth(clamp(t/pace,0,1))*smooth(clamp((fall+pace-t)/pace,0,1));
  return (t,p,dt)=>{
   const u=t*speed+offset,time=elapsed-.161*i,greet=i<4?hold(time,4.213,.664):0;
   const toast=i<4?hold(time-.364,2.123,.483):0;
   const chat=(1-greet)*(.5+.5*cos(u*1.33))**3;
   const drink=hold((u+3.023)%10.452-4.745,1.618,.684)*(1-greet);
   const bite=i<4?0:hold((u+.044)%10.452-1.961,1.262,.551);
   const chewing=Math.max(0,sin(u*11.122))**2;
   const dist=Math.hypot(p.x-x,p.z-z);
   const target=clamp(Math.atan2((p.z-z)*side,-side*(p.x-x)),-1.53,1.53);
   const attention=Math.max(greet,.378*clamp((3.314-dist)/1.732,0,1));
   gaze+=(target-gaze)*(1-Math.exp(-dt*8.48));
   const yaw=attention*gaze+(1-attention)*(.114*sin(1.911*u)+(j===3?-1:1)*side*.463*chat);
   body.rotation.y=yaw*.48;
   body.rotation.x=.039+.052*cos(1.93*u)+.084*toast-.084*drink;
   body.rotation.z=.042*side*sin(1.577*u)+.061*toast*side;
   body.position.y=.733+.011*sin(2.823*u)+.014*chat*chewing;
   head.rotation.y=yaw*.558+.071*sin(2.854*u);
   head.rotation.z=.052*cos(2.288*u)+side*.133*toast;
   head.rotation.x=.066+.083*sin(1.973*u)+.091*chat*cos(6.633*u)-.167*drink-.116*toast;
   const shut=1-.967*Math.max(Math.max(0,cos(2.47*u))**98,.986*toast,.896*chat*chewing);
   eyes.scale.y=shut;eyes.visible=shut>.177;smile.visible=!eyes.visible;
   laugh.scale.y=.016+.825*toast+.684*chat*chewing+.256*bite*chewing;
   const a=.299-.237*drink-.056*toast;
   cup.pose(armSide*a,.575+.054*cos(2.413*u)+.165*drink+.494*toast,
    .392-.034*drink+.112*toast+.034*sin(u*2.634),-.094-.615*drink+.104*toast);
   const wave=i<4?hold(time-2.427,1.419,.354):0;
   other.pose(-armSide*(.314+.053*chat-.247*bite+.261*wave+.093*wave*cos(12*time)),
    .506+.05*sin(2.44*u)+.23*chat+.201*bite+.423*wave,.353+.053*chat+.015*bite-.296*wave,.134-.39*bite);
  }
 });
 const sparkles=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*122),3);
 sparkles.setAttribute('position',pos);
 // Keep the students' pose hierarchy, but submit the moving pieces of
 // all six outfits together. The original meshes also work on browsers
 // without multi-draw or vertex texture support.
 const poseBatches=[];
 if(renderer.capabilities.isWebGL2&&renderer.extensions.has('WEBGL_multi_draw')){
  const materials=new Map();
  for(const rig of diners)rig.traverse(o=>{
   if(!o.isMesh)return;
   if(!materials.has(o.material))materials.set(o.material,[]);
   materials.get(o.material).push(o)
  });
  for(const [material,meshes] of materials){
   const count=meshes.reduce((n,o)=>n+o.geometry.attributes.position.count,0);
   const indices=meshes.reduce((n,o)=>n+o.geometry.index.count,0);
   const group=new T.BatchedMesh(meshes.length,count,indices,material);
   group.name='晚餐同學';group.frustumCulled=false;group.sortObjects=false;
   const parts=meshes.map(o=>{
    const part=o.parent,index=group.addGeometry(o.geometry);
    o.removeFromParent();o.geometry.dispose();
    return {part,index}
   });
   scene.add(group);poseBatches.push({group,parts})
  }
 }
 const drops=new T.Points(sparkles,new T.PointsMaterial({color:0xffd168,size:.221,map:halo,
  blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 drops.frustumCulled=false;scene.add(drops);
 let round=0;
 api.action({x:-5.287,y:1.962,z:10.137,r:2.784,label:'和同學一起舉杯',run(){
  elapsed=0;
  const sayings=['榛糖笑著舉杯。「敬每一個沒趕上早課，卻準時赴宴的人！」',
    '里奧瞇眼笑了。「敬新朋友！這杯是會冒星星的蘋果汁。」',
    '冬芷和知秋向你揮手。「下次坐我們旁邊。最後一塊蛋糕留給你！」'];
  api.say(sayings[round++%sayings.length],4720)
 }});
 api.tick((t,dt,p)=>{
  const before=elapsed;elapsed+=dt;
  for(const animate of actors)animate(t,p,dt);
  if(poseBatches.length){
   for(const rig of diners)rig.updateMatrixWorld();
   for(const {group,parts} of poseBatches)for(const {part,index} of parts){
    group.setVisibleAt(index,part.visible);
    if(part.visible)group.setMatrixAt(index,part.matrixWorld)
   }
  }
  drops.visible=elapsed<4.892;
  if(!drops.visible)return;
  if(before<1.276&&elapsed>=1.276)api.burst(-5.287,2.097,9.363,0xffab4c);
  const f=Math.min(1,elapsed/1.138),x=-5.287,z=8.668;
  drops.material.opacity=clamp(f*(4.891-elapsed),0,1);
  for(let j=0;j<pos.count;j++){
   const a=j*2.399+elapsed*1.355,r=1.328+.754*cos(3*a+j),h=(j*.3589+elapsed*.572)%1;
   pos.setXYZ(j,x+r*sin(a),1.463+h*1.727,z+r*cos(a))
  }
  pos.needsUpdate=true
 })
}

