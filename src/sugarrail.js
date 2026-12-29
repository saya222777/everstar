'use strict';
function buildSugarRail(api,ceilingLift=0){
 const {sin,cos}=Math,sides=[-1,1],half=PI/2,level=5.1;
 const cream=0xffefc8,pearl=0xfff8ea,lemon=0xffe08a,apricot=0xf4a94e,gold=0xe99e37,brass=0xb36a2c;
 const red=0xd82a39,jam=0x941f36,raspberry=0xf5617f,rose=0xff9db0,pink=0xffcac6,plum=0x681b38;
 const mint=0x55d8b4,ice=0xaffff0,teal=0x13716b,green=0x318565,choco=0x532937,cocoa=0x793e3e;
 const fudge=0x341d30,coffee=0x27172a,biscuit=0xd88446,syrup=0xffc777,lilac=0xad7ec6;
 const train=new T.Group();train.name='雲糖環遊號';scene.add(train);
 const track=new T.EllipseCurve(0,0,8.4,7.6,0,TAU,true,0);
 track.arcLengthDivisions=720;track.updateArcLengths();
 const length=track.getLength();
 // Local +X points forward, +Z is the outside of the bend. Distances are metres.
 function station(d){
  const t=track.getUtoTmapping(((d%length)+length)%length/length);
  const p=track.getPoint(t),a=TAU*t;
  const tx=-8.4*sin(a),tz=-7.6*cos(a),l=Math.hypot(tx,tz);
  return {x:p.x,z:p.y,yaw:Math.atan2(-tz,tx),u:tx/l,v:tz/l}
 }
 function spot(d,y=0,w=0){
  const p=station(d);
  return V(p.x-w*p.v,y+level,p.z+w*p.u)
 }
 function group(name,parent=train){
  const g=new T.Group();g.name=name;parent.add(g);return g
 }
 const starpoints=[];
 for(let i=0;i<10;i++){
  const a=i*PI/5,r=i%2?.45:1;
  starpoints.push([sin(a)*r,cos(a)*r])
 }
 function star(x,y,z,r,c=lemon,m=unlit){
  face(starpoints.map(([u,v])=>[x+u*r,y+v*r]),z,c,m)
 }
 function disk(x,y,z,r,d,c,m=base,n=16){cyl(x,y,z,r,r,d,c,m,n,half)}
 function drum(x,y,z,r,d,c,m=base,n=16){cyl(x,y,z,r,r,d,c,m,n,0,0,half)}
 function loop(x,y,z,r,w,c,m=base,n=24){ring(x,y,z,r,w,c,m,half,0,0,n)}
 function marble(x,y,z,r,c,m=flat){orb(x,y,z,r,r,r,c,m,1)}
 function sparkle(parent,x,y,z,w,hue,opacity){
  const sp=new T.Sprite(new T.SpriteMaterial({map:halo,color:hue,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
  sp.scale.setScalar(w);sp.position.set(x,y,z);parent.add(sp);return sp
 }
 function beads(n,fn){for(let j=0;j<n;j++)at(0,0,0,0,()=>fn(j),1,0,TAU*j/n)}
 // Slim outside brackets keep the view toward the chandelier unobstructed.
 function rails(){
  const n=144,d=length/n;
  for(let j=0;j<n;j++){
   const st=station(d*j);
   for(const s of sides){
    const a=spot(d*j,-.049,s*.477),b=spot(d*(j+1),-.049,s*.477);
    beam(...a.toArray(),...b.toArray(),.05,lemon,base,6);
    const lo=spot(d*j,-.133,s*.477),hi=spot(d*(j+1),-.133,s*.477);
    beam(...lo.toArray(),...hi.toArray(),.059,choco,base,6)
   }
   at(st.x,level,st.z,st.yaw,()=>{
    if(j%2===0){
     box(0,-.204,0,.131,.091,1.434,j%4?teal:red);
     for(const s of sides){
      box(0,-.203,s*.681,.149,.104,.17,gold);
      orb(0,-.204,.767*s,.07,.069,.042,j%4?lemon:ice,unlit);
      box(0,-.131,.482*s,.095,.139,.128,brass)
     }
     box(0,-.262,0,.142,.039,.146,cream,base,PI/4);
     for(const s of sides){
      orb(0,-.263,.672*s,.053,.049,.053,lemon,unlit);
      box(0,-.253,.314*s,.058,.019,.184,gold)
     }
     if(j%12)at(0,-.284,0,0,()=>{
      star(0,0,0,.135,j%4?ice:lemon)
     },1,half)
    }
    if(j%12)return;
    box(0,-.289,.214,.183,.112,1.527,brass);
    for(const s of sides){
     box(0,-.346,.415*s,.142,.027,.142,lemon,base,PI/4);
     orb(0,-.358,.415*s,.052,.031,.056,ice,unlit)
    }
    beam(0,-.309,.733,0,.206,1.048,.043,gold,base,6);
    // Lengthen the suspension rods without moving the train or stopping platform.
    const top=3.824+ceilingLift,depth=v=>.943+.175*(v+.284)/(top+.284);
    beam(0,-.284,.943,0,top,1.118,.039,brass,base,8);
    for(const v of [.221,.414,2.87+ceilingLift,3.452+ceilingLift,3.72+ceilingLift]){
     cyl(0,v,depth(v),.088,.094,.121,v>top-.394?teal:gold,base,10)
    }
    for(const s of sides){
     beam(0,top-.921,depth(top-.921),.693*s,top+.017,1.124,.031,gold,base,6);
     orb(.639*s,top-.036,1.134,.081,.076,.092,brass)
    }
    cyl(0,top+.008,1.121,.314,.133,.134,brass,base,10);
    cyl(0,top-.121,1.121,.161,.129,.134,cream,unlit,10);
    at(0,top-.577,depth(top-.577),PI,()=>{
     disk(0,0,0,.212,.08,j%24?red:teal);
     ring(0,0,.044,.198,.023,lemon,base,0,0,0,18);
     star(0,0,.053,.144);
     for(const s of sides){
      beam(.175*s,0,0,.316*s,.07,0,.023,gold);
      beam(.218*s,-.062,0,.398*s,.148,0,.019,gold)
     }
    })
   })
  }
 }
 batch('太妃糖吊軌',rails,train,false);
 const cars=[],wheels=[],rods=[],couplers=[],paws=[],heads=[];
 const offsets=[0,-3.207,-5.968,-8.729],coupling=[1.553,1.143,1.143,1.143];
 function axle(car,x,r,drive){
  const ax=batch('曲奇車輪',()=>{
   disk(0,0,0,.072,1.102,brass,base,10);
   for(const s of sides)at(0,0,.462*s,s===1?0:PI,()=>{
    disk(0,0,0,r,.101,fudge,base,22);
    disk(0,0,.059,r*.914,.031,gold,base,20);
    disk(0,0,.082,r*.811,.026,drive?red:teal,base,20);
    disk(0,0,.096,r*.664,.012,jam,base,18);
    beads(8,j=>{
     box(0,r*.361,.11,r*.124,r*.641,.026,j%2?cream:gold);
     orb(0,r*.732,.112,.014,.014,.013,lemon,unlit)
    });
    disk(0,0,.118,r*.307,.056,brass,base,12);
    disk(0,0,.15,r*.199,.022,lemon,base,12);
    if(drive){
     box(0,.094,.167,.086,.251,.044,gold);
     disk(0,.191,.196,.047,.059,brass,base,12)
    }
   })
  },car,false);
  ax.position.set(x,r+.002,0);wheels.push({ax,r})
 }
 function piston(car,s){
  const rod=batch('連桿',()=>at(0,0,0,s===1?0:PI,()=>{
   box(-.482*s,0,0,1.051,.078,.032,lemon);
   box(-.482*s,0,.019,.742,.029,.012,cocoa);
   for(const x of [0,-.965*s]){
    disk(x,0,.021,.082,.047,gold,base,12);
    disk(x,0,.054,.046,.033,red,base,10)
   }
  }),car,false);
  const link=batch('活塞推桿',()=>{
   box(.348,0,0,.697,.055,.027,cream);
   disk(.69,0,0,.051,.036,brass,base,12)
  },car,false);
  const slide=batch('滑塊',()=>{
   drum(.122,0,0,.03,.293,gold);box(0,0,0,.113,.119,.079,jam)
  },car,false);
  rods.push({s,rod,link,slide})
 }
 function chassis(i){
  const car=group(['草莓蒸汽機關車','紅茶乘客席','千層點心車','棉花糖花籃'][i]);
  cars.push(car);
  const engine=i===0,size=engine?3.037:2.287,y=engine?.665:.516,col=[red,mint,raspberry,teal][i];
  batch('焦糖底盤',()=>{
   box(0,y-.099,0,size-.126,.151,.817,choco);
   box(0,y+.032,0,size,.146,1.328,col);
   box(0,y+.118,0,size+.039,.043,1.378,lemon);
   box(0,y-.032,0,size+.017,.037,1.354,brass);
   for(const s of sides){
    for(let j=0;j<9;j++)orb((j-4)*size*.106,y+.04,.671*s,.031,.027,.02,lemon);
    box((size/2-.022)*s,y-.093,0,.099,.339,1.433,jam);
    for(const z of sides)drum((size/2+.019)*s,y-.105,.439*z,.086,.137,gold);
    box(0,y-.246,.372*s,size*.869,.087,.085,teal)
   }
   at(0,y-.197,0,0,()=>{
    disk(0,0,0,.323,.044,brass,base,18);
    disk(0,0,.031,.275,.034,teal,base,18);star(0,0,.053,.229);
    for(const s of sides){
     disk(.435*s,0,.001,.126,.041,gold,base,12);
     disk(.435*s,0,.032,.093,.031,jam,base,12);
     star(.435*s,0,.051,.074);
     for(const v of sides){
      box(0,v*.571,-.005,size*.932,.047,.033,brass);
      for(let j=-3;j<=3;j++)orb(j*.133*size,v*.571,.022,.043,.044,.028,j%2?lemon:ice,unlit)
     }
    }
   },1,half)
  },car,false);
  if(engine){
   for(const x of [-.949,.016])axle(car,x,.336,true);
   axle(car,1.119,.244,false);
   for(const s of sides)piston(car,s)
  }else{
   for(const x of [-.676,.676])axle(car,x,.264,false);
   const bar=batch('榫頭',()=>disk(0,0,0,.054,1,brass,base,9),train,false);
   couplers.push(bar)
  }
  return car
 }
 function stripe(x,y,z,h,c){
  const n=Math.round(h/.074);
  for(let i=0;i<n;i++)cyl(x,y+h*(i+.5)/n,z,.044,.044,h/n+.0006,i%2?cream:c,base,9)
 }
 function mintSweet(x,y,z,r,angle=0,c=red){
  at(x,y,z,angle,()=>{
   disk(0,0,0,.97,.258,cream,base,24);
   for(const s of sides)at(0,0,.134*s,s<0?PI:0,()=>{
    beads(7,()=>{
     face([[0,0],[.012,.318],[.148,.624],[.378,.838],[.652,.633],[.348,.497],[.129,.263]],.001,c)
    });
    ring(0,0,0,.921,.044,lemon,base,0,0,0,21)
   })
  },r)
 }
 function engineDetails(){
  // Cylindrical boiler, bands, pipework, brass pressure dome, sandwich chimney.
  drum(.388,1.239,0,.501,1.832,red,base,32);
  for(const [x,r,d,c] of [[-.503,.535,.124,jam],[-.376,.518,.057,lemon],[.099,.517,.053,gold],[.72,.52,.079,gold],[1.192,.518,.053,lemon],[1.312,.54,.134,teal],[1.421,.481,.104,gold],[1.465,.423,.099,jam]]){
   drum(x,1.239,0,r,d,c,base,32)
  }
  at(1.526,1.239,0,half,()=>{
   disk(0,0,0,.389,.042,teal,base,24);
   ring(0,0,.037,.361,.023,lemon,base,0,0,0,24);
   beads(12,i=>orb(0,.324,.041,.022,.022,.024,i%2?apricot:cream));
   disk(0,0,.044,.274,.027,brass,base,21);
   disk(0,0,.071,.236,.054,red,base,21);
   star(0,0,.101,.211,cream);
  });
  for(const s of sides){
   drum(.389,1.363,.529*s,.028,1.751,lemon,base,9);
   for(const x of [-.37,.076,.732,1.181])disk(x,1.365,.531*s,.044,.114,gold,base,8);
   drum(.382,1.046,.539*s,.064,1.84,teal);
   for(const x of [-.347,.667,1.19])drum(x,1.046,.539*s,.079,.079,gold);
   drum(1.063,.407,.697*s,.117,.468,teal);
   for(const x of [.842,1.241])drum(x,.408,.697*s,.132,.071,gold);
   mintSweet(.401,1.246,.587*s,.212,0);
   beam(1.529,.162,.629*s,1.53,.562,.629*s,.031,lemon);
   for(const y of [.206,.604])beam(1.498,y,.676*s,1.826,y-.028,0,.036,brass);
   for(let i=0;i<5;i++){
    const u=i/5;beam(1.551,.595,.638*s*u,1.877-.309*u,.172,.671*s*u,.043,i%2?gold:red,base,6)
   }
   beam(1.379,.722,.631*s,1.379,1.123,.631*s,.029,gold);
   orb(1.379,1.147,.631*s,.086,.121,.086,lemon,unlit,1);
   cyl(1.379,1.255,.631*s,.041,.111,.094,teal)
  }
  for(const [h,rt,rb,y,c] of [[.186,.166,.23,1.753,brass],[.103,.185,.182,1.862,lemon],[.195,.189,.142,2.003,jam],[.143,.284,.188,2.152,red],[.049,.305,.302,2.239,lemon],[.083,.314,.308,2.302,teal],[.039,.282,.281,2.35,gold],[.019,.221,.22,2.377,fudge]]){
   cyl(.976,y,0,rt,rb,h,c,base,22)
  }
  cyl(.181,1.79,0,.18,.196,.183,teal);
  loop(.181,1.781,0,.191,.021,gold);
  orb(.181,1.89,0,.183,.15,.183,apricot,flat,1);
  cyl(.181,2.053,0,.062,.066,.11,brass);
  for(let j=0;j<2;j++){
   const h=.309+.144*j;
   cyl(-.234,1.689+h/2,.197*j,.043,.043,h,gold);
   cyl(-.234,1.712+h,.197*j,.091,.039,.132,lemon)
  }
  box(1.378,1.72,0,.228,.22,.192,brass);
  drum(1.403,1.857,0,.158,.245,teal);
  drum(1.543,1.857,0,.144,.036,gold);
  drum(1.576,1.857,0,.112,.041,lemon,unlit);
  // Window frames, striped awning, curved twin roof.
  box(-1.016,1.035,0,1.038,.461,1.319,teal);
  for(const s of sides){
   box(-1.022,1.249,.673*s,1.114,.106,.127,lemon);
   box(-1.022,1.026,.67*s,.942,.295,.065,jam);
   for(const x of [-1.476,-.542]){
    stripe(x,1.261,.619*s,.828,red);
    box(x,1.689,.619*s,.103,.83,.076,gold)
   }
   at(-1.013,1.039,.713*s,s<0?PI:0,()=>{
    box(0,0,0,.804,.227,.023,gold);
    box(0,0,.013,.753,.17,.026,teal);
    star(0,0,.029,.082);
    for(const k of sides)for(let j=0;j<3;j++)box(k*(.168+.036*j),.046-.046*j,.034,.183-.038*j,.017,.012,cream)
   });
   box(-1.011,2.067,.661*s,1.257,.133,.124,gold);
   for(let j=0;j<9;j++){
    const x=-1.58+j*.143;
    disk(x,2.036,.692*s,.084,.079,j%2?cream:red,base,11)
   }
  }
  for(const x of [-1.525,-.504])box(x,1.604,0,.067,.722,.064,gold);
  for(let j=-6;j<=6;j++){
   const z=j*.115,y=2.255-.277*z*z;
   box(-1.013,y,z,1.369,.097,.128,j%3===0?jam:red,base,0,.512*z);
   for(const x of [-1.708,-.322])box(x,y,z,.06,.139,.134,gold,base,0,.512*z)
  }
  for(const s of sides)drum(-1.012,2.131,s*.734,.053,1.439,mint,base,9);
  for(const x of [-1.49,-.511])for(const s of sides)marble(x,2.196,.691*s,.059,gold)
 }
 function passenger(parent,x,y,z,angle,scale,species,coat){
  const bear=species===0,bunny=species===1,cat=species===2,kit=species===3;
  const fur=[biscuit,pearl,syrup,0xb87658][species],light=bunny?pink:cream;
  const pal=group(['焦糖熊','棉糖兔','杏仁貓','榛果車長'][species],parent);
  pal.position.set(x,y,z);pal.rotation.y=angle;pal.scale.setScalar(scale);
  const head=batch('乘客的臉',()=>{
   orb(0,0,0,.369,.324,.309,fur,flat,1);
   for(const s of sides){
    if(bear||kit){
     orb(s*.249,.229,0,.144,.142,.113,fur,flat,1);
     orb(s*.249,.232,.072,.088,.084,.063,light,flat,1)
    }else if(bunny){
     at(s*.149,.262,0,0,()=>{
      orb(0,.179,0,.113,.309,.113,pearl,flat,1);
      orb(0,.18,.071,.066,.235,.072,rose,flat,1)
     },1,-.16,-s*.271);
    }else{
     face([[s*.051,.183],[s*.284,.468],[s*.336,.108]],-.061,fur,base,.19);
     face([[s*.112,.218],[s*.258,.383],[s*.289,.161]],.135,rose);
     for(let j=0;j<2;j++)beam(.217*s,-.071-.041*j,.219,.41*s,-.051-.081*j,.196,.008,cocoa,base,4)
    }
    orb(.134*s,.014,.269,.038,.055,.037,coffee,flat,1);
    orb(.14*s,.034,.301,.013,.018,.012,pearl,unlit);
    orb(.198*s,-.061,.232,.063,.033,.036,rose,flat,1);
    orb(.053*s,-.081,.28,.092,.082,.064,bunny?pearl:cream,flat,1);
    beam(0,-.081,.344,0,-.099,.345,.008,coffee,base,5);
    beam(0,-.099,.345,.029*s,-.113,.344,.009,coffee,base,6);
    beam(.029*s,-.113,.344,.061*s,-.099,.343,.008,coffee,base,6)
   }
   orb(0,-.047,.336,.042,.029,.035,bunny?raspberry:coffee,flat,1);
   if(kit){
    cyl(0,.324,.034,.297,.245,.128,teal,base,18);
    cyl(0,.393,.034,.315,.307,.042,gold,base,18);
    orb(0,.287,.243,.251,.031,.161,choco,flat,1);
    box(0,.319,.292,.089,.089,.019,lemon,base,0,0,.778)
   }else if(cat){
    for(let j=-1;j<=1;j++)orb(.094*j,.221,.204,.028,.065,.037,biscuit);
   }else{
    for(const s of sides)orb(.139+.069*s,.249,.193,.087,.076,.069,red,flat,1);
    marble(.139,.249,.257,.051,lemon)
   }
  },pal,false);
  head.position.y=.591;heads.push(head);
  batch('小禮服',()=>{
   orb(0,.216,0,.271,.303,.218,coat,flat,1);
   cyl(0,.365,0,.234,.221,.078,cream);
   for(const s of sides){
    orb(s*.076,.316,.224,.064,.049,.041,red);
    orb(s*.163,.036,.164,.107,.121,.121,fur);
    if(s===1)orb(.234,.215,.144,.104,.164,.104,fur,flat,1)
   }
   marble(0,.313,.254,.037,lemon);
   for(const h of [.139,.201])marble(0,h,.217,.019,gold)
  },pal,false);
  const wave=batch('招手',()=>{
   beam(0,0,0,-.088,.116,.069,.087,coat,base,8,.093);
   orb(-.111,.158,.099,.101,.107,.1,fur,flat,1)
  },pal,false);
  wave.position.set(-.202,.221,.091);paws.push(wave)
 }
 function cake(x,y,z,size,c,flavour){
  at(x,y,z,0,()=>{
   cyl(0,.181,0,.331,.244,.362,c,base,16);
   for(let i=0;i<14;i++)at(0,0,0,i*TAU/14,()=>beam(0,.007,.239,0,.369,.334,.021,i%2?gold:cream,base,5));
   loop(0,.368,0,.327,.027,lemon);
   orb(0,.421,0,.397,.269,.397,biscuit,flat,1);
   for(let i=0;i<9;i++){
    const a=i*TAU/9;
    orb(.253*sin(a),.521,.253*cos(a),.157,.143,.157,flavour,flat,1)
   }
   for(let i=0;i<3;i++)orb(-.043+i*.033,.614+i*.108,.019,.337-.071*i,.146,.331-.075*i,flavour,flat,1);
   for(let j=0;j<12;j++){
    const a=2.399*j,r=.296-.059*(j%3),h=.643+.073*(j%3);
    orb(r*cos(a),h,r*sin(a),.041,.019,.022,[apricot,mint,red,rose][j%4],unlit,0,a)
   }
   marble(.07,.961,0,.118,red);
   beam(.071,1.069,0,.147,1.187,0,.013,green)
  },size)
 }
 function macaron(x,y,z,r,c){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.97,.97,.19,cream);
   for(const s of sides){
    orb(0,s*.278,0,1,.344,1,c,flat,1);
    cyl(0,s*.166,0,.956,.956,.119,c,base,15)
   }
  },r)
 }
 function cane(x,y,z,angle,r){
  at(x,y,z,angle,()=>{
   stripe(0,0,0,.799,red);
   for(let i=0;i<10;i++){
    const u=i*PI/10,v=(i+1)*PI/10;
    beam(.16-.16*cos(u),.799+.16*sin(u),0,.16-.16*cos(v),.799+.16*sin(v),0,.045,i%2?red:cream,base,9)
   }
  },r)
 }
 function passengerDeck(){
  for(const s of sides){
   box(s*.504,.711,0,.626,.146,1.121,choco);
   box(s*.504,.79,0,.613,.101,1.102,jam);
   box(s*.891,.922,0,.146,.521,1.126,red);
   box(s*.894,1.197,0,.184,.069,1.147,cream);
   for(const p of sides){
    stripe(s*.976,.661,p*.594,1.586,teal);
    marble(s*.976,2.277,p*.594,.094,gold);
    beam(s*.971,.994,p*.581,s*.958,2.223,p*.589,.016,gold)
   }
   box(0,.812,s*.625,2.091,.313,.105,teal);
   box(0,1.001,s*.628,2.172,.087,.134,gold);
   for(let j=-4;j<=4;j++){
    disk(j*.216,.829,s*.686,.077,.032,j%2?cream:raspberry,base,10)
   }
   mintSweet(s*.887,1.128,s*.716,.171);
   for(let j=-5;j<=5;j++){
    const a=.193*j,h=2.178-.121*cos(a*1.71);
    if(j<5)beam(a,h,s*.605,a+.193,2.178-.121*cos((a+.193)*1.71),s*.605,.014,gold);
    orb(a,h-.051,s*.605,.043,.062,.046,j%2?pearl:lemon,unlit,1)
   }
  }
  cyl(0,.92,0,.139,.126,.535,mint);
  cyl(0,1.203,0,.31,.32,.051,cream);
  loop(0,1.213,0,.309,.017,gold);
  cake(0,1.235,0,.241,red,cream)
 }
 function dessertCart(){
  for(const s of sides){
   box(0,.822,s*.613,2.203,.348,.159,raspberry);
   box(0,.998,s*.627,2.282,.067,.177,lemon);
   box(s*1.014,.827,0,.13,.371,1.113,choco);
   for(let j=-5;j<=5;j++){
    disk(.178*j,.906,s*.696,.109,.042,cream,base,11);
    orb(.178*j,.807,s*.716,.027,.041,.023,j%2?red:mint)
   }
   for(const z of sides)marble(s*1.048,1.026,z*.605,.092,mint);
   cane(.743*s,.875,.459*s,.585*s,1.166);
   for(let j=0;j<3;j++)macaron(.772*s,.777+.267*j,-.312*s,.232,[mint,rose,lemon][j])
  }
  cake(-.237,.734,.067,1.307,teal,cream);cake(.427,.707,-.136,.939,lemon,rose);
  cake(.444,.774,.371,.692,red,choco);
  beam(.506,.766,.112,.68,1.859,.028,.034,cream);
  mintSweet(.68,1.849,.037,.35,.391,red);
  for(const s of sides){
   beam(-.867,.722,s*.109,-.912,1.572,s*.264,.024,lemon);
   mintSweet(-.912,1.63,.257*s,.261,.429*s,s===1?teal:raspberry)
  }
 }
 function tail(){
  for(const s of sides){
   box(s*.956,.877,0,.139,.451,1.257,red);
   box(0,.877,s*.589,2.06,.451,.129,red);
   for(const y of [.708,.947,1.123])box(0,y,s*.648,2.127,.052,.059,y===.947?mint:gold);
   for(let i=-3;i<=3;i++)star(i*.257,.842,s*.666,.082,cream);
   for(const z of sides){
    cyl(.947*s,1.095,.573*z,.059,.059,.954,teal);
    marble(.947*s,1.592,.573*z,.068,lemon)
   }
   drum(-1.074,.884,.451*s,.136,.127,brass);
   drum(-1.149,.884,.451*s,.097,.039,raspberry,unlit)
  }
  for(let j=0;j<13;j++){
   const a=2.399*j;
   orb(.421+.364*sin(a),1.173+.127*(j%3),.419*cos(a),.189,.258,.207,[pearl,cream,pink,mint][j%4],flat,1)
  }
  for(const z of sides){
   box(-.449,1.759,.497*z,.96,.082,.091,gold);
   beam(-.056,1.108,.526*z,-.056,1.771,.498*z,.044,brass);
   beam(-.948,1.177,.524*z,-.947,1.768,.498*z,.042,gold)
  }
  for(let j=-4;j<=4;j++){
   const x=-.508+.119*j;
   for(let k=-4;k<=4;k++){
    const z=k*.136;
    box(x,2.172-.836*z*z,z,.124,.069,.197,j%2?mint:cream,base,0,1.182*z)
   }
   for(const s of sides)disk(x,1.883,s*.591,.071,.06,j%2?teal:red,base,10)
  }
  at(-1.087,1.293,0,-half,()=>mintSweet(0,0,0,.307));
  cyl(.524,1.383,0,.22,.309,.19,brass);
  cyl(.524,1.513,0,.143,.234,.096,lemon);
  cyl(.524,1.601,0,.128,.128,.167,teal)
 }
 const engine=chassis(0);
 batch('草莓奶油鍋爐',engineDetails,engine,false);
 const headlamp=sparkle(engine,1.622,1.86,0,.962,lemon,.73);
 for(const s of sides)sparkle(engine,1.409,1.118,.654*s,.639,apricot,.52);
 passenger(engine,-1.033,1.237,-.189,2.531,.871,3,mint);
 const lounge=chassis(1);
 batch('紅茶雅座',passengerDeck,lounge,false);
 passenger(lounge,-.546,.841,-.123,3.033,1.043,0,teal);
 passenger(lounge,.543,.841,.042,-2.871,.978,1,raspberry);
 const dessert=chassis(2);
 batch('草莓與糖霜',dessertCart,dessert,false);
 const caboose=chassis(3);
 batch('薄荷小篷車',tail,caboose,false);
 passenger(caboose,-.437,1.051,-.148,-2.998,.886,2,mint);
 const winder=batch('金鑰發條',()=>{
  cyl(0,-.216,0,.071,.071,.411,gold,base,12);
  cyl(0,-.327,0,.103,.105,.063,lemon,base,12);
  for(const s of sides){
   ring(s*.217,.024,0,.221,.052,gold,base,0,0,0,26);
   ring(s*.217,.024,0,.178,.017,lemon,base,0,0,0,26);
   orb(.44*s,.034,0,.071,.071,.072,lemon)
  }
  disk(0,.024,0,.104,.109,brass);disk(0,.024,0,.065,.132,mint,unlit)
 },caboose,false);
 winder.position.set(.524,2.012,0);
 // The three couplings meet on the centreline even across the tighter bends.
 function align(d){
  for(const [j,car] of cars.entries()){
   const st=station(d+offsets[j]),sag=j===0?.039:.029;
   car.position.set(st.x+sag*st.v,level,st.z-sag*st.u);
   car.rotation.y=st.yaw
  }
  for(const [i,joint] of couplers.entries()){
   const A=station(d+offsets[i]),B=station(d+offsets[i+1]);
   const p=cars[i].position.clone().add(V(-A.u*coupling[i],i===0?.536:.411,-A.v*coupling[i]));
   const q=cars[i+1].position.clone().add(V(B.u*coupling[i+1],.411,B.v*coupling[i+1]));
   joint.position.copy(p).lerp(q,.5);joint.lookAt(p);joint.scale.z=p.distanceTo(q)+.051
  }
  for(const {ax,r} of wheels)ax.rotation.z=-d/r;
  const a=-d/.336,x=.016-.191*sin(a),y=.338+.191*cos(a),delta=.407-y;
  for(const {s,rod,link,slide} of rods){
   rod.position.set(x,y,.707*s);
   link.position.set(x,y,.745*s);
   link.rotation.z=Math.asin(delta/.697);
   slide.position.set(x+Math.sqrt(.697**2-delta**2),.407,.731*s)
  }
 }
 let meter=length*.37,speed=2.216,age=20;
 const cloudCount=13,starCount=113,dummy=new T.Object3D();
 const clouds=new T.InstancedMesh(roundIco,new T.MeshLambertMaterial({transparent:true,opacity:.779,depthWrite:false}),cloudCount*4);
 const glyph=new T.Shape(starpoints.map(([x,y])=>new T.Vector2(x,y)));
 const sparks=new T.InstancedMesh(new T.ExtrudeGeometry(glyph,{depth:.151,bevelEnabled:false}),new T.MeshBasicMaterial(),starCount);
 train.add(clouds,sparks);clouds.name='棉花糖蒸汽';sparks.name='砂糖星芒';
 for(const mesh of [clouds,sparks]){
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 for(let j=0;j<cloudCount*4;j++)clouds.setColorAt(j,tint([pearl,pink,cream,pearl][j%4]));
 for(let j=0;j<starCount;j++)sparks.setColorAt(j,tint([lemon,ice,rose,pearl,apricot][j%5]));
 function exhaust(t,boost){
  // Emission is anchored in world space along the curved track.
  for(let j=0;j<cloudCount;j++){
   const u=(t*.632+j/cloudCount)%1;
   const k=station(meter+.968-u*(1.713+.755*boost));
   const drift=.073+(.138-.176*cos(u*6.21+j)+.067*u)*Math.min(1,u*5);
   const r=(.208+.098*boost)*(.464+u)*Math.min(1,(1-u)*4);
   for(let i=0;i<4;i++){
    const a=i*TAU/4+u*3;
    dummy.position.set(k.x-(drift+r*sin(a)*.716)*k.v+r*.535*k.u*cos(a),
     level+2.388+1.172*u+r*.423*sin(a),k.z+(drift+r*sin(a)*.716)*k.u+r*.535*k.v*cos(a));
    dummy.scale.setScalar(r*(i===0?.949:.739));dummy.rotation.set(u,j,a);
    dummy.updateMatrix();clouds.setMatrixAt(j*4+i,dummy.matrix)
   }
  }
  for(let i=0;i<starCount;i++){
   const burst=i>=32;
   if(burst&&age>3.7)break;
   const u=burst?clamp((age-i%9*.127)/2.52,0,1):(t*.421+i/32)%1;
   const phi=2.39996*i,a=sin(phi),b=cos(phi);
   const trail=burst?1.156-u*(2.492+(i%19)*.283):.935-3.676*u;
   const drift=burst?u*(1.511+1.765*a):.495*a+.342*u;
   const h=burst?2.533+u*(2.606*b+.266)-1.744*u*u:2.302+1.26*u+.298*b;
   const p=spot(meter+trail,h,drift);
   dummy.position.copy(p);
   const r=(burst?.138:.074)*sin(PI*u)*(.679+.287*cos(t*6+i));
   dummy.scale.setScalar(h<-.25||h>3.834?0:r);dummy.rotation.set(t*1.27+i,t*2+phi,t*2.334-i);
   dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix)
  }
  sparks.count=age>3.7?32:starCount;
  clouds.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true
 }
 function update(t,dt){
  age+=dt;
  const boost=clamp(age/.62,0,1)*clamp((7.24-age)/3.28,0,1);
  speed=2.216+boost*1.341;
  meter+=speed*dt;
  align(meter);
  winder.rotation.y=meter*.616+.034*sin(13*t);
  headlamp.material.opacity=.729+.064*sin(t*5)+boost*.23;
  for(const [i,paw] of paws.entries()){
   paw.rotation.z=.451*cos(t*(5.249+.26*i)+i)+.022+boost*.155;
   heads[i].rotation.set(.066*cos(t*3.31+i),.283*sin(t*1.886+i*1.961),.073*cos(t*2.856+i));
   heads[i].position.y=.591+.019*sin(t*3.742+i)
  }
  exhaust(t,boost)
 }
 update(0,0);api.tick(update);
 function whistle(){age=0}
 // Distances relative to the first carriage keep the moving camera inside
 // the track and clear of both the chandelier and suspension brackets.
 function ride(age){
  function shot(start,duration,first,last){
   const s=clamp((age-start)/duration,0,1);
   const u=.42*s+.58*s*s*(3-2*s);
   const [a,h,w,b,k,v]=first.map((n,i)=>n+u*(last[i]-n));
   camera.position.copy(spot(meter+a,h,w));
   camera.lookAt(spot(meter+b,k,v))
  }
  if(age<5.2){
   shot(0,5.2,[5.537,.294,-2.914,-.672,1.27,0],[2.651,1.916,-2.387,-.251,1.277,0])
  }else if(age<11.9){
   shot(5.2,6.7,[-.047,1.316,-2.39,-.67,1.187,0],[-8.688,1.615,-2.207,-8.486,1.258,0])
  }else if(age<16.8){
   // Alongside the driver, looking ahead over the brass handrail.
   shot(11.9,4.9,[-.173,1.978,-.748,3.63,1.247,0],[.423,2.183,-.793,4.398,.787,-1.447])
  }else if(age<21.4){
   shot(16.8,4.6,[-5.346,2.784,-2.567,-4.13,1.061,0],[-2.486,1.707,-1.693,-3.352,1.367,0])
  }else{
   shot(21.4,3.6,[1.726,.194,-2.813,-.076,1.2,0],[4.727,3.129,-4.638,-2.68,1.194,-.809])
  }
 }
 return {whistle,ride}
}
