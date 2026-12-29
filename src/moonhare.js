'use strict';
function buildMoonHare(api){
 const rose=0xf68087,chestnut=0x98414d,brass=0xe8984e,amber=0xffda83;
 const navy=0x293353,ink=0x211a37,teal=0x126678,fir=0x499f75,russet=0x9d542e;
 const {sin,cos}=Math,sides=[-1,1],x=.062,z=-14.963;
 const bellX=-4.762,bellZ=-12.061,potX=4.781,potZ=-12.277;
 const gentle=(a,b,f)=>{const r=clamp((f-a)/(b-a),0,1);return r*r*(3-2*r)};
 const globe=cached('hareSmall',()=>new T.SphereGeometry(1,12,9));
 const round=cached('hareRound',()=>new T.SphereGeometry(1,22,15));
 function egg(x,y,z,w,h,d,color,m=base,rz=0,rx=0,ry=0){
  b.emit(Math.max(w,h,d)>.244?round:globe,matrix(x,y,z,w,h,d,rx,ry,rz),color,m)
 }
 function star(x,y,z,r,c){
  at(x,y,z,0,()=>face([[0,1],[.235,.224],[.871,0],[.235,-.224],[0,-1],[-.235,-.224],[-.871,0],[-.235,.224]],0,c,unlit,.124),r)
 }
 function gem(x,y,z,r){
  for(const s of sides)cyl(x,y+.61*r*s,z,s===1?0:r,s===1?r:0,1.22*r,0x99fff7,unlit,6)
 }
 function carrot(x,y,z,size,roll){
  at(x,y,z,0,()=>{
   cyl(0,.068,0,.175,.042,.513,0xff872b,base,11);
   egg(0,.327,0,.176,.116,.181,0xff9f34);
   beam(0,-.174,0,-.04,-.307,0,.031,0xf48430,base,8,.004);
   for(let j=0;j<4;j++){
    const s=j%2?1:-1;
    box(.032*s,-.031+j*.09,.087+.018*j,.091,.012,.022,0xb74b28,base,0,0,-s*.132)
   }
   for(let j=0;j<5;j++){
    const a=j*2.4;
    at(0,.353,0,a,()=>{
     beam(0,0,0,0,.294,.188,.026,0x6f9a46);
     egg(0,.299,.184,.093,.212,.042,j%2?0x7eba4b:0x3d9256,base,0,.626)
    })
   }
  },size,0,roll)
 }
 function floral(x,y,z,r){
  at(x,y,z,0,()=>{
   for(let i=0;i<5;i++)at(0,0,0,0,()=>egg(0,.639,0,.383,.532,.264,i%2?0xff8c9a:0xffacc4),1,0,i*TAU/5);
   egg(0,0,.22,.442,.442,.261,amber,unlit)
  },r)
 }
 batch('月兔的露臺',()=>{
  // Curved stand, laminated wood, double swing and brass clapper.
  at(bellX,0,bellZ,.548,()=>{
   shadow(0,.011,0,3.276,2.041);
   for(const s of sides){
    for(const [h,r,d,col] of [[.148,.327,.237,navy],[.311,.234,.107,amber],[1.32,.144,1.99,russet],[2.41,.206,.177,brass],[2.533,.264,.081,navy]]){
     cyl(.833*s,h,0,r,r,d,col,base,8)
    }
    cyl(.833*s,2.736,0,0,.256,.37,teal,base,8);
    gem(.833*s,2.963,0,.091);
    for(let i=0;i<16;i++){
     const a=i*.627,y=.382+i*.118,u=.833*s+.171*sin(a),v=.18*cos(a);
     beam(u,y,v,.833*s+.171*sin(a+.627),y+.121,.18*cos(a+.627),.027,fir);
     egg(u,y,v,.146,.055,.078,i%2?0x499665:0x7bbc71,base,s*.57);
     if(i%4===1)floral(u,y+.035,v+.088,.094)
    }
   }
   box(0,2.451,0,2.434,.185,.231,navy);
   box(0,2.491,0,2.518,.051,.269,amber);
   ring(0,2.341,0,.153,.039,brass,base,0,0,0,24);
   pool(0,.026,0,3.729,0xe79a5c)
  });
  at(potX,0,potZ,-.575,()=>{
   shadow(0,.012,0,3.42,2.49);
   for(const s of sides){
    for(const d of sides){
     cyl(.911*s,.367,.48*d,.097,.135,.675,navy,base,8);
     cyl(.911*s,.135,.48*d,.147,.143,.077,amber,base,8)
    }
    for(const h of [.413,.933])box(0,h,0,2.122,.089,1.267,brass);
    for(let i=0;i<3;i++)star(.53*(i-1),.672,.629*s,.126,amber)
   }
   box(0,.683,0,2.051,.521,1.218,teal);
   box(0,.941,0,1.977,.075,1.16,0x462437);
   for(let i=0;i<7;i++){
    const x=(i%4-1.5)*.481+(i>=4?.228:0),z=i>=4?-.243:.259;
    carrot(x,.809,z,.98+(i%3)*.112,sin(i*1.17)*.266)
   }
   for(const s of sides)for(const a of [-.46,0,.46])floral(.987*s,1.023,a,.085)
  });
  at(x,0,z,0,()=>{
   shadow(0,.017,0,3.768,2.646);
   for(let i=0;i<12;i++){
    const a=i*TAU/12;
    egg(.789*sin(a),.174,.638*cos(a),.385,.169,.346,i%2?0xa8b6ec:0xe1d6fb)
   }
   egg(0,.229,0,1.039,.179,.898,0xfdeffa);
   ring(0,.342,0,.669,.024,amber,base,PI/2);
   pool(0,.024,0,4.49,0x83deff)
  })
 });
 obstacle(bellX,bellZ,1.042,2.98);obstacle(potX,potZ,1.018,1.59);obstacle(x,z,.973,.356);
 const bell=batch('喚月鈴',()=>{
  cyl(0,-.358,0,.254,.421,.6,brass,base,24);
  egg(0,-.132,0,.269,.193,.27,brass);
  cyl(0,-.682,0,.396,.521,.188,amber,base,24);
  cyl(0,-.771,0,.522,.518,.046,brass,base,24);
  cyl(0,-.795,0,.462,.454,.023,russet,base,24);
  cyl(0,-.556,0,.382,.408,.073,teal,base,24);
  for(const h of [-.264,-.565,-.744])ring(0,h,0,.219+Math.abs(h)*.365,.025,amber,base,PI/2,0,0,24);
  for(let i=0;i<8;i++)at(0,0,0,TAU*i/8,()=>star(0,-.398,.372,.103,0xfff1af));
  beam(0,-.766,0,0,-1.457,0,.024,chestnut);
  egg(0,-.922,0,.147,.133,.141,brass);
  cyl(0,-1.413,0,.044,.113,.293,rose,base,10);
  cyl(0,-1.302,0,.076,.071,.066,amber,base,8);
  for(const s of sides)egg(.132*s,-1.237,.022,.143,.078,.044,chestnut,base,s*.467)
 },scene,false);
 bell.position.set(bellX,2.175,bellZ);bell.rotation.order='YXZ';bell.rotation.y=.548;
 const {root:hare,pose,head}=makeYue();scene.add(hare);
 // Pivot at the bite, so the last morsel stays at the mouth as it shrinks.
 const snack=batch('星糖蘿蔔',()=>{
  const profile=[[0,-.51],[.105,-.486],[.152,-.428],[.164,-.357],[.142,-.225],
   [.093,-.097],[.042,-.019],[0,0]].map(([r,y])=>new T.Vector2(r,y));
  const shape=new T.LatheGeometry(profile,18);
  b.emit(shape,matrix(0,0,0,1,1,1,0,0,0),0xff922d,base);shape.dispose();
  egg(.177,-.253,0,.067,.17,.055,0x82b957,base,-.896);
  egg(.203,-.373,.016,.068,.154,.053,0x579d49,base,-1.467)
 },head,false);
 snack.visible=false;
 const cloudShade=batch('棉月的影子',()=>shadow(0,0,0,1.926,1.344),scene,false);
 cloudShade.position.set(x,.403,z);
 // Paper lanterns share one geometry, including the ears and the gauze glow.
 const count=57,template=batch('月兔燈籠',()=>{
  egg(0,0,0,.349,.387,.349,0xffb456,unlit);
  for(const s of sides){
   egg(s*.113,.409,0,.072,.219,.073,0xffe59f,unlit,-s*.196);
   egg(s*.114,.404,.051,.039,.176,.028,0xffac79,unlit,-s*.196);
   egg(.129*s,.011,.32,.028,.033,.024,ink,unlit);
   egg(.205*s,-.029,.279,.043,.022,.018,0xe17151,unlit);
   beam(0,-.037,.349,.041*s,-.061,.341,.008,ink,unlit,5);
   cyl(0,s*.352,0,.176,.171,.047,0xee6c4c,unlit,10);
   for(let j=0;j<4;j++){
    const a=.414+j*.297;
    beam(s*.327*cos(a),.153,-.327*sin(a),s*.123,.343,-.107,.013,0xffe88f,unlit)
   }
  }
  beam(0,-.359,0,0,-.53,0,.013,0xf3a152,unlit,6);
  cyl(0,-.559,0,.023,.056,.154,0xff7256,unlit,7);
  plane(0,0,0,2.095,2.095,0xff9236,litMat)
 },scene,false);
 const flotilla=template.children.map(m=>{
  const inst=new T.InstancedMesh(m.geometry,m.material,count);
  inst.name='天燈・月兔';inst.frustumCulled=false;
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(inst);return inst
 });
 template.removeFromParent();
 const lamps=Array.from({length:count},(_,j)=>({
  x:(j%2===0?1:-1)*rand(1.238,17.24),z:rand(-39.249,-19.09),offset:rand(.15,15.91),size:rand(.448,1.25),speed:rand(.858,1.27)
 }));
 let carrotHeld=api.get('moonCarrot',false),home=api.get('moonRabbit',false),bond=api.get('moonWish',false);
 let switchAt=-50,bellAt=-50,supper=-50,wish=-50,turn=0;
 const approach=()=>campus!==active&&active.elapsed-switchAt<3.777;
 const remedy=()=>!home?'敲一下露臺西側的月鈴，棉月就會從雲層裡飛回來。':!carrotHeld&&!bond?'棉月肚子餓了。露臺東側花盆裡種著星糖蘿蔔。':'可以到中央的雲墊邊，找棉月一起放天燈。';
 api.action({x:potX,z:potZ,y:1.993,r:2.314,carrot:true,label:()=>carrotHeld?'看看星糖蘿蔔':'拔一根星糖蘿蔔',run(){
  if(carrotHeld){api.say('口袋裡還有一根。'+remedy());return}
  carrotHeld=true;api.set('moonCarrot',true);
  api.burst(potX,1.342,potZ,0xffb13c);api.say('蘿蔔尖沾著一點星光。'+(home?'拿去給棉月嚐嚐吧。':'在西側敲鈴，邀請棉月來吃點心。'),4820)
 }});
 api.action({x:bellX,z:bellZ,y:3.568,r:2.451,moonBell:true,label:()=>approach()?'等棉月飛過露臺':home?'敲月鈴，送棉月去散步':'敲月鈴，邀請棉月',run(){
  if(approach())return;
  home=!home;api.set('moonRabbit',home);
  switchAt=bellAt=active.elapsed;
  api.burst(bellX,1.772,bellZ,0xffda87);
  api.say(home?(carrotHeld?'棉月已經聞到星糖蘿蔔的香氣。快去雲墊旁迎接牠。':bond?'棉月回來了。帶牠一起放天燈吧。':'抬頭看看，月兔來了。到另一側花盆裡拔根星糖蘿蔔。'):'白色的翅膀掠過雲海。再敲一次月鈴，就能讓牠回來。',5120)
 }});
 api.action({x,z,y:3.936,r:2.966,moonHare:true,label:()=>!home?'看看雲墊上的腳印':approach()?'迎接棉月':carrotHeld?'餵棉月吃星糖蘿蔔':bond?'和棉月一起放天燈':'摸摸逐月兔棉月',
  run(){
   if(!home||approach()){api.say(approach()?'牠正拍著翅膀飛過來。':remedy());return}
   if(carrotHeld){
    carrotHeld=false;api.set('moonCarrot',false);supper=active.elapsed;
    bond=true;api.set('moonWish',true);api.say('棉月吃得耳朵都在晃。牠送你一盞小兔天燈，抬頭看看。',5630)
   }else if(!bond){api.say(remedy());return}
   else api.say(['願下一次重逢，我們還能認出彼此。','願長橋上的風，帶著今晚的月光來找你。','願每個找不到回家路的人，都有盞燈可以跟隨。'][turn++%3],4800);
   wish=active.elapsed;api.burst(x,1.32,z+.62,0xffdb7f)
  }
 });
 // A rabbit lantern marks a separate departure point. The tour borrows
 // the same hare, leaving the bell, snack and wish states untouched.
 const lantern=batch('棉月的引路燈',()=>{
  egg(0,0,0,.36,.386,.345,0xffc05a);
  for(const s of sides){
   egg(.146*s,.395,0,.095,.25,.089,0xffda87,base,-s*.241);
   egg(.146*s,.395,.053,.055,.196,.051,0xff9979,base,-s*.241);
   egg(s*.137,.011,.319,.032,.051,.029,ink,unlit);
   egg(s*.144,.028,.346,.01,.011,.009,0xfffcdb,unlit);
   egg(s*.208,-.048,.275,.049,.026,.021,rose,unlit);
   beam(0,-.063,.35,s*.038,-.042,.348,.009,chestnut,unlit);
   cyl(0,s*.348,0,.201,.201,.067,russet,base,16);
   cyl(0,s*.316,0,.218,.218,.018,amber,unlit,16)
  }
  for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>star(0,-.231,.284,.035,0xffe89e));
  gem(0,-.451,0,.089);
  glow(0,0,0,2.24,0xffab49,.63)
 },scene,false);
 const lx=-2.42,lz=-16.22;
 lantern.scale.setScalar(.94);
 lantern.rotation.y=.21;
 batch('繫在欄杆上的月兔燈',()=>{
  beam(lx,1.04,lz,lx,1.58,lz,.039,brass);
  for(const s of sides){
   beam(lx,1.06,lz,lx+s*.382,1.06,lz,.024,amber);
   star(lx+s*.297,1.048,lz+.042,.112,0xffde83)
  }
  pool(lx,.029,lz,2.012,amber)
 },scene,false);
 obstacle(lx,lz,.287,2.69);
 const tour=moonCircuit();
 api.action({x:lx,z:lz,y:2.95,r:2.17,moonflight:true,label:'跟著棉月飛越雲海',run:tour});
 function moonCircuit(){
  // Points on the near side of each island keep the cascade, moon
  // gallery, clock and windmill in view. The last dive turns toward
  // the moon, revealing the balcony in the foreground again.
  const keys=[
   // seconds, xyz at feet, camera azimuth, elevation, distance
   [0,-1,1.73,-19.2,-.23,.45,6.93],
   [2.2,-2.2,3.78,-24,.19,.65,7.34],
   [5,-11,6.89,-41,.33,1.84,9],
   [8,-28,1.13,-54,.41,1.19,9.4],
   [10.8,-46,-1.54,-61,.15,-1.33,9],
   [13.8,-62,6,-74,-.66,1.74,10.13],
   [16.6,-54,13,-95,-1.51,3.34,11.78],
   [20,-27,4.93,-99,-1.95,3.32,9.54],
   [23,-5,8.18,-98,-1.25,2.17,9.64],
   [26,18,11.94,-99,-.53,.75,9.47],
   [29.1,41,15.16,-94,-.23,2.85,11.9],
   [32.3,58,8.79,-74,1.24,3.02,11.32],
   [35.2,44,3.41,-52,2.12,1.32,9.82],
   [38.6,22,7.61,-35,1.22,.54,10],
   [41.3,5,4.48,-24,.31,-.79,8.65],
   [43.5,0,1.96,-19.72,.04,.163,6.38]
  ];
  const duration=keys.at(-1)[0];
  // Cubic Hermite tangents use seconds, so speed is continuous even
  // when two points are timed differently to linger above an island.
  function sample(time){
   let i=0;
   while(i<keys.length-2&&keys[i+1][0]<time)i++;
   const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];
   const len=c[0]-b[0],u=clamp((time-b[0])/len,0,1),v=1-u;
   return b.map((k,j)=>k+(c[j]-k)*u*u*(1+2*v)+len*u*v*(
    v*(c[j]-a[j])/(c[0]-a[0])-u*(d[j]-k)/(d[0]-b[0])))
  }
  const atTime=t=>{const p=sample(t);return V(p[1],p[2],p[3])};
  let trail,returnView;
  const dust=new T.Object3D();
  function stardust(t,k){
   if(!trail){
    const shape=new T.Shape();
    shape.moveTo(0,1);
    for(let i=1;i<=8;i++){
     const r=i%2?.251:1;
     shape.lineTo(r*sin(i*PI/4),r*cos(i*PI/4))
    }
    trail=new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({side:T.DoubleSide}),84);
    trail.name='棉月灑下的星砂';trail.frustumCulled=false;
    trail.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<trail.count;i++)trail.setColorAt(i,tint([0xffdd93,0xfff8da,0xffc2ae,0xc5edff][i%4]));
    scene.add(trail)
   }
   trail.visible=!first&&k>.001;
   if(!trail.visible)return;
   // Reconstruct the trail by age, with no history to clear.
   for(let j=0;j<28;j++){
    const u=(j/28+t*.57)%1,p=atTime(t-1.47*u),a=TAU*2*u+t*1.382;
    for(let i=0;i<3;i++){
     const l=3*j+i,s=i===0?-1:1,sz=(i===2?.032:.071)*k*(1-u)*(.67+.33*cos(l*7.4+t*4));
     dust.position.set(p.x+s*(.51+u)*cos(a+l),p.y+.74+.39*sin(t*3.68-u*4+l)-u*.62,p.z+.71*sin(a+l));
     dust.quaternion.copy(camera.quaternion);dust.rotateZ(l*.21+t*.6);
     dust.scale.set(sz,1.59*sz,sz);dust.updateMatrix();trail.setMatrixAt(l,dust.matrix)
    }
   }
   trail.instanceMatrix.needsUpdate=true
  }
  function frame(t,dt,ride){
   actor.visible=contact.visible=cloudShade.visible=snack.visible=false;
   const [,px,py,pz,pan,rise,dist]=sample(t);
   const p=V(px,py,pz),d=atTime(t+.39).sub(atTime(t-.39)).normalize();
   const k=gentle(0,2.13,t)*gentle(0,2.73,duration-t);
   const dir=V(d.x,0,d.z).normalize(),right=V(-dir.z,0,dir.x);
   const bank=clamp(atTime(t+.83).sub(p).dot(right)*.25,-.36,.36);
   const age=active.elapsed;
   p.y+=.134*sin(5.52*age)+.216*sin(t*2.29);
   // Two small glances back at the traveller, then face home.
   const turn=gentle(.57,3.8,t)-gentle(38,42.38,t);
   const glance=gentle(16.2,19.1,t)-gentle(20.3,23.6,t);
   const heading=Math.atan2(d.x,d.z);
   const bearing=t<19.6&&heading>0?heading-TAU:heading;
   hare.position.copy(p);
   hare.rotation.set(-.33*d.y*k,T.MathUtils.lerp(bearing*turn,pan,glance)+.13*cos(t*1.56),bank*k+.074*sin(t*2),'YXZ');
   hare.scale.setScalar(3.23+.58*k);pose(age,1,0,99);
   const portrait=clamp((1.03-camera.aspect)/.61,0,1);
   const fov=first?71+portrait*15:52+portrait*16;
   if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
   const swivel=ride.yaw-yaw,tilt=clamp(pitch-ride.pitch,-1.1,1.08);
   if(first){
    camera.position.copy(p).addScaledVector(dir,1.52);camera.position.y+=1.93;
    camera.rotation.set(clamp(d.y*.46-.139-tilt,-1.28,1.28),heading+PI+swivel,bank*.24,'YXZ')
   }else{
    const a=pan+swivel,r=dist*(1+.13*portrait),look=p.clone();
    look.y+=1.71;
    const high=clamp(Math.atan2(rise,dist)+tilt,-1.07,1.16);
    camera.position.set(r*sin(a)*cos(high),r*sin(high),r*cos(a)*cos(high)).add(look);
    camera.lookAt(look)
   }
   // Halfway home she turns to watch the wish lanterns floating
   // over the bridge. Reuse the balcony's instanced lanterns.
   const rising=gentle(13,17,t)-gentle(23,28,t);
   if(rising>0){
    for(const m of flotilla)m.visible=true;
    lamps.forEach(({x,offset,size,speed},j)=>{
     const u=(j+.5)/count;
     const a=(t-19.5)*speed;
     const r=rising*size;
     const mx=matrix(-36+38*u+sin(j*1.71+t),a+offset*1.18-2.69,
      -89.65-17*u+.17*x,r,r,r,.088*cos(j+t),-1.89,.081*sin(j+t));
     for(const m of flotilla)m.setMatrixAt(j,mx)
    });
    for(const m of flotilla)m.instanceMatrix.needsUpdate=true
   }
   stardust(t,k)
  }
  return ()=>{
   if(riding)return;
   returnView=first;first=false;
   api.ride({name:'棉月　·　月兔巡雲',title:'和棉月一起飛',duration,moonflight:true,frame,
    controls:'拖曳環顧　·　V 兔耳視角　·　Q 明信片　·　Esc 回露臺',
    farewell:'棉月把你送回了露臺。欄杆上那盞小兔燈，還在一晃一晃地等你。',
    end(){
     first=returnView;if(trail)trail.visible=false;
     hare.rotation.set(0,0,0);
     settle(active.elapsed,1);floatWishes(active.elapsed)
    }
   })
  }
 }
 function settle(t,dt){
  const f=gentle(0,3.777,t-switchAt),landed=home?f:1-f;
  const flap=1-landed,bounce=sin(PI*f);
  bell.rotation.x=sin((t-bellAt)*6.44)*.902*Math.exp(-1.02*(t-bellAt));
  const a=t*.278,dinner=t-supper,chew=gentle(0,.35,dinner)*(1-gentle(3.2,3.88,dinner))*landed;
  const drive=sin(t*5.52),motion=t-wish;
  hare.position.set(x+flap*(11.827*sin(a)),.397+flap*(4.294+1.133*cos(t*.774)+.229*drive)+bounce*2.533,z+flap*(-8.792+2.372*sin(t*.556)));
  const gaze=clamp(Math.atan2(player.x-x,Math.max(.2,player.z-z)),-.683,.683);
  const aim=gaze*landed+Math.sin(1.981*cos(a))*.975*flap;
  hare.rotation.y+=(aim-hare.rotation.y)*(1-Math.exp(-dt*4.437));
  hare.rotation.z=-.183*flap*sin(a);
  hare.scale.setScalar(3.18+1.25*flap);
  cloudShade.visible=landed>.84;
  pose(t,flap,chew,motion);
  snack.visible=chew>.006;
  if(snack.visible){
   const bite=chew*cos(motion*9.84),portion=clamp(1-dinner*.218,.065,1);
   snack.position.set(.008,.052-.121*(1-chew),.173+.051*(1-chew));
   snack.rotation.set(-.36-.067*bite,0,-.062+.041*bite);
   snack.scale.setScalar(.345*portion*chew)
  }
 }
 api.tick((t,dt)=>{
  lantern.position.set(lx,2.077+.084*sin(2.42*t),lz);
  lantern.rotation.z=.11*sin(t*1.754);
  if(!riding?.moonflight)settle(t,dt);
  floatWishes(t)
 });
 function floatWishes(t){
  const motion=t-wish;
  const lighting=motion<33;
  for(const m of flotilla)m.visible=lighting;
  if(lighting){
   lamps.forEach(({x,z,offset,size,speed},j)=>{
    const a=(motion-offset*.88)*speed;
    const scale=Math.max(.001,size*gentle(0,.88,a)*(1-gentle(15.54,19,a))*(1-gentle(30.77,33,motion)));
    const u=x+sin(t*.811+j*2.17)+a*.194,y=-1.922+a*1.057+.347*cos(t*.744+j);
    const mx=matrix(u,y,z+.791*sin(t+j),scale,scale,scale,.077*cos(j+t),-.045*u,.084*sin(t+j));
    for(const m of flotilla)m.setMatrixAt(j,mx)
   });
   for(const m of flotilla)m.instanceMatrix.needsUpdate=true
  }
 }
}

