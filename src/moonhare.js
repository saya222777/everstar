'use strict';
function buildMoonHare(api){
 const ivory=0xffe9cf,white=0xfff4df,rose=0xf68087,chestnut=0x98414d,brass=0xe8984e,amber=0xffda83,lavender=0x998adb;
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
 const hare=new T.Group();hare.name='逐月兔・棉月';scene.add(hare);
 const part=(owner,name,x,y,z,fn)=>{
  const g=batch(name,fn,owner,false);g.position.set(x,y,z);return g
 };
 const body=part(hare,'月白絨毛',0,.661,0,()=>{
  egg(0,.086,-.092,.658,.774,.644,ivory);
  egg(0,.086,.154,.607,.662,.522,white);
  egg(0,.076,-.796,.342,.319,.35,white);
  for(const s of sides){
   egg(.511*s,-.159,-.136,.321,.359,.437,ivory);
   egg(.424*s,-.501,.246,.251,.156,.447,white);
   for(const j of [-1,0,1])egg(.424*s+j*.084,-.473,.607,.07,.084,.081,ivory)
  }
  // Travelling scarf with a star clasp.
  ring(0,.525,.026,.588,.121,teal,base,PI/2);
  ring(0,.474,.028,.663,.032,amber,base,PI/2);
  for(const s of sides)egg(.229*s,.461,.726,.267,.158,.112,teal,base,s*.345);
  egg(0,.467,.812,.122,.127,.059,brass);
  star(0,.463,.867,.098,0xffefa3)
 });
 const head=part(body,'棉月',0,.986,.136,()=>{
  egg(0,.076,0,.839,.712,.744,white);
  for(const s of sides){
   egg(.39*s,-.152,.168,.471,.321,.499,white);
   egg(.19*s,-.152,.578,.26,.214,.219,0xffebd6);
   egg(.511*s,-.127,.608,.113,.062,.026,0xf69295,base,-s*.18,0,s*.37);
   for(let j=0;j<2;j++)egg(.493*s+s*.057*j,-.116,.64,.016,.016,.015,0xffd1b1,unlit);
   for(let j=0;j<2;j++)beam(.435*s,-.163-j*.056,.658,.927*s,-.132-j*.146,.474,.009,0xffe6b6,base,5,.003);
   beam(0,-.146,.8,.069*s,-.182,.798,.014,chestnut);
   beam(.069*s,-.182,.798,.152*s,-.132,.791,.014,chestnut)
  }
  egg(0,-.076,.778,.088,.058,.058,0xcb5e67);egg(-.021,-.061,.831,.022,.012,.009,0xffdfb9,unlit);
  beam(0,-.1,.795,0,-.162,.803,.013,chestnut);
  for(let j=0;j<3;j++)egg(.153*(j-1),.655+.043*sin(j*3),.232,.156,.207,.167,white,base,.373);
  star(0,.443,.651,.127,0xffba58);
  for(const s of sides)star(.151*s,.432,.632,.053,0xffcb63)
 });
 const eyes=part(head,'琥珀眼',0,.097,.663,()=>{
  for(const s of sides){
   egg(.358*s,0,0,.123,.163,.077,ink,base,-s*.097,0,s*.35);
   egg(.366*s,-.048,.047,.106,.105,.061,0x984437,base,0,0,s*.35);
   egg(.357*s,.021,.072,.086,.115,.043,0x26162e);
   egg(.33*s,.076,.112,.043,.049,.032,0xffffff,unlit);
   egg(.399*s,-.041,.094,.018,.021,.017,0xffeb98,unlit);
   beam(.422*s,.071,.024,.532*s,.148,-.042,.022,ink,base,7,.005)
  }
 });
 const closed=part(head,'彎月笑眼',0,.09,.69,()=>{
  for(const s of sides){
   beam(.243*s,-.016,.057,.352*s,.064,.023,.024,ink);
   beam(.352*s,.064,.023,.493*s,-.023,-.044,.021,ink)
  }
 });
 const wings=[],ears=[],arms=[];
 for(const s of sides){
  ears.push(part(head,'星緞長耳',s*.337,.558,-.079,()=>{
   egg(0,.531,0,.211,.716,.17,ivory);
   egg(0,.568,.108,.143,.569,.081,0xff9198);
   egg(0,.476,.166,.062,.441,.033,0xffb8bb);
   ring(0,.162,0,.176,.032,amber,base,PI/2,0,0,18);
   if(s<0){
    for(let j=0;j<4;j++)floral((j-1.5)*.129,.066+.032*sin(j*3),.179,j%2?.098:.118)
   }else{
    ring(.143,.688,0,.106,.022,brass,base,PI/2,0,0,18);
    beam(.244,.692,0,.294,.387,.009,.009,amber);gem(.293,.379,.011,.062)
   }
  }));
  arms.push(part(body,'小兔抱抱',.467*s,.299,.348,()=>{
   egg(0,-.159,.094,.152,.294,.166,ivory,base,0,-.373);
   egg(0,-.341,.166,.156,.168,.192,white)
  }));
  wings.push(part(body,'銀羽',.467*s,.24,-.376,()=>{
   for(let j=0;j<7;j++){
    const w=.835-j*.049,a=.879-.18*j;
    const u=s*(.152+.079*j),v=.076-.045*j;
    egg(u+s*w*cos(a),v+w*sin(a),-.031*j,w,.174,.097,j%2?0xd2d3fb:0xfff2ee,base,s*a);
    egg(u+s*w*cos(a)*.632,v+w*sin(a)*.632,.091,.57*w,.142,.099,j%2?0xffe1b1:0xfff6dc,base,s*a)
   }
   egg(.197*s,-.037,.139,.412,.283,.173,white);
   star(.307*s,.051,.309,.132,amber)
  }))
 }
 const snack=part(body,'星糖蘿蔔',0,.061,.843,()=>carrot(0,0,0,1,.165));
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
 api.tick((t,dt)=>{
  const f=gentle(0,3.777,t-switchAt),landed=home?f:1-f;
  const flap=1-landed,bounce=sin(PI*f);
  bell.rotation.x=sin((t-bellAt)*6.44)*.902*Math.exp(-1.02*(t-bellAt));
  const a=t*.278,dinner=t-supper,chew=gentle(0,.35,dinner)*(1-gentle(3.2,3.88,dinner))*landed;
  const drive=sin(t*5.52),motion=t-wish;
  hare.position.set(x+flap*(11.827*sin(a)),.427+flap*(4.294+1.133*cos(t*.774)+.229*drive)+bounce*2.533,z+flap*(-8.792+2.372*sin(t*.556)));
  const gaze=clamp(Math.atan2(player.x-x,Math.max(.2,player.z-z)),-.683,.683);
  const aim=gaze*landed+Math.sin(1.981*cos(a))*.975*flap;
  hare.rotation.y+=(aim-hare.rotation.y)*(1-Math.exp(-dt*4.437));
  hare.rotation.z=-.183*flap*sin(a);
  hare.scale.setScalar(.917+.36*flap);
  cloudShade.visible=landed>.84;
  body.position.y=.661+.018*sin(t*2.51)+.042*chew*sin(t*9.821);
  body.rotation.x=.321*flap;
  head.rotation.x=-.028+sin(t*2.1)*.034+chew*(.182+.115*cos(t*9.84))-.285*flap;
  head.rotation.z=.061*sin(t*1.8)+.067*cos(t*1.355);
  const blink=cos(t*2.63)>.986||chew>.55;
  eyes.visible=!blink;closed.visible=blink;
  for(let i=0;i<2;i++){
   const s=sides[i];
   wings[i].rotation.set(.152*flap,s*(.831*landed+.133),s*(-.512*landed+drive*(.592*flap+.067)));
   ears[i].rotation.z=-s*(.216+.066*sin(t*2.4+i)+chew*.128*cos(t*11.24));
   ears[i].rotation.x=-.087-.467*flap+.153*Math.max(0,cos(t*2.68+i))**15;
   arms[i].rotation.z=-s*(.121+.699*chew+.427*flap);
   arms[i].rotation.x=-.733*chew+.077*drive
  }
  snack.visible=chew>.006;
  snack.position.y=.058+.063*chew*cos(t*9.84);
  snack.scale.setScalar(clamp(1-dinner*.218,.065,1)*chew+.001);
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
 })
}

