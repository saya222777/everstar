'use strict';
function buildAerie(api){
 const {sin,cos}=Math,sides=[-1,1],Y=1.5;
 const copper=0xbe7040,brass=0xf3b04c,cream=0xffe3a2,umber=0x613340,cedar=0x984744,
  indigo=0x253557,sea=0x317474,honey=0xffad38,leaf=[0x257467,0x586f44,0x779440,0x41765a];
 const court=new T.Group();court.name='曦羽獸舍';scene.add(court);
 function mesh(parent,name,fn,x=0,y=0,z=0){
  const obj=batch(name,fn,parent,false);obj.position.set(x,y,z);return obj
 }
 function star(x,y,z,s,c=cream,m=unlit){
  cyl(x,y+s*.816,z,.002,s,1.642*s,c,m,4);
  cyl(x,y-s*.816,z,s,.002,1.642*s,c,m,4)
 }
 function tube(path,r,c,m=base,n=5,k=9){
  const spline=new T.CatmullRomCurve3(path.map(v=>V(...v)));
  const g=new T.TubeGeometry(spline,k,r,n,false);
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function rail(x,z,u,v){
  const d=Math.hypot(u-x,v-z),n=Math.ceil(d/3.95);
  wall((x+u)/2,(z+v)/2,.197+Math.abs(u-x),.197+Math.abs(v-z),Y+1.28);
  for(const y of [.18,.52,.991])beam(x,Y+y,z,u,Y+y,v,y>.8?.082:.05,y>.8?copper:indigo,base,6);
  for(let j=0;j<=n;j++){
   const f=j/n,px=x+(u-x)*f,pz=z+(v-z)*f;
   box(px,2.038,pz,.272,1.147,.277,umber);
   box(px,2.617,pz,.362,.086,.355,brass);
   if(j%3===0){
    cyl(px,2.887,pz,.141,.11,.477,cream,unlit,6);
    cyl(px,3.199,pz,.022,.239,.198,indigo,base,6)
   }else star(px,2.761,pz,.102,brass,base);
   if(j===n)continue;
   for(let k=1;k<5;k++){
    const dx=px+(u-x)*k/(5*n),dz=pz+(v-z)*k/(5*n);
    box(dx,2.071,dz,.049,.85,.049,indigo);
    if(k%2===0)star(dx,2.303,dz,.073,brass,base)
   }
  }
 }
 function stones(){
  const paving=paint(1536,2560,(c,w,h)=>{
   c.scale(64,64);c.translate(-44,37);
   c.fillStyle='#a58a7d';c.fillRect(44,-37,24,40);
   for(let j=0;j<50;j++)for(let i=0;i<19;i++){
    const x=44+(i-j%2*.5)*1.34,z=-37+j*.8;
    const route=(x>=51.366&&x<=57.701)||(z>=-7.331&&z<-.673&&x<55);
    c.fillStyle=pick(route?['#efcd9f','#eec99c','#efcc9c','#dcb492']:['#b78970','#b28768','#c08e6d','#ba8e77']);
    c.beginPath();c.roundRect(x+.014,z+.014,1.312,.773,.046);c.fill();
    c.fillStyle='#ffe4ba5a';c.fillRect(x+.067,z+.037,1.209,.039);
    for(let k=0;k<7;k++){
     c.fillStyle='#7442501d';c.fillRect(x+rand(.084,1.062),z+rand(.07,.708),rand(.054,.24),.017)
    }
   }
   for(const [x,z,a,b] of [[52,-37,52,-7],[58,-37,58,3],[44,-7,52,-7],[44,-1,52,-1],[52,-1,52,3]]){
    for(const [r,col] of [[.529,'#634354'],[.471,'#f7c888'],[.381,'#3a6968']]){
     c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=r;c.stroke()
    }
    const n=Math.floor(Math.hypot(a-x,b-z)/1.36);
    for(let j=0;j<n;j++)compassStar(c,x+(a-x)*j/n,z+(b-z)*j/n,.175,4,'#ffdc8a',.44)
   }
   for(const z of [-4,-18,-32]){
    const x=55,r=z===-18?2.41:1.667;
    const disc=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()};
    disc(r,'#374f66');disc(.96*r,'#f4c479');disc(.916*r,'#356d70');
    strokeCircle(c,x,z,.743*r,'#f4c479',.027);
    for(let j=0;j<16;j++)compassStar(c,x+.828*r*sin(j*PI/8),z+.828*r*cos(j*PI/8),j%2?.077:.145,4,'#ffedb9',.351);
    for(const s of sides)for(let k=0;k<4;k++){
     c.save();c.translate(x+s*r*(.215+.077*k),z+r*(.216-.121*k));c.rotate(-s*.883);
     c.fillStyle=k%2?'#ffe2a0':'#efad5e';c.beginPath();c.ellipse(0,0,.078*r,(.169+.056*k)*r,0,0,TAU);c.fill();c.restore()
    }
    compassStar(c,x,z-.118*r,.392*r,4,'#ffdf88',.283)
   }
  });
  const material=mat({map:paving});
  box(56,1.235,-17,24,.477,40,0x915745,stone);
  plane(56,Y,-17,24,40,0xffffff,material,0,-PI/2);
  for(const args of [[44,-37,51.52,-37],[58.48,-37,68,-37],[68,-36.835,68,2.817],
   [44,3,68,3],[44,-36.825,44,-7.476],[44,-.524,44,2.817]])rail(...args)
 }
 function pennants(x,y,z,u,v,w,amount,dip){
  const path=[];
  for(let j=0;j<=amount;j++){
   const t=j/amount,px=x+t*(u-x),py=y+t*(v-y)-dip*sin(PI*t),pz=z+t*(w-z);
   path.push([px,py,pz]);
   if(j===0||j===amount)continue;
   if(j%2===0)at(px,py,pz,-Math.atan2(w-z,u-x),()=>{
    face([[-.318,0],[.318,0],[0,-.584]],0,j%4?0x3e8b86:0xc14c49,dark);
    star(0,-.203,.027,.081)
   });
   else star(px,py-.116,pz,.111,j%3?honey:cream)
  }
  tube(path,.019,umber,base,4,amount)
 }
 function lantern(x,y,z){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.21,.156,.589,0xffcd65,unlit,6);
   for(const s of sides){
    cyl(0,.291*s,0,.227,.269,.069,umber,base,6);
    cyl(0,.361*s,0,.151,.178,.128,brass,base,6)
   }
   for(let j=0;j<6;j++){
    const a=j*PI/3;beam(.143*sin(a),-.282,.143*cos(a),.217*sin(a),.299,.217*cos(a),.013,umber,base,4)
   }
   star(0,-.521,0,.102)
  })
 }
 function sprig(x,y,z,s,flower=false){
  at(x,y,z,rand(0,TAU),()=>{
   for(let j=0;j<6;j++)at(0,0,0,2.41*j,()=>{
    const h=.211+j*.035;
    at(0,h,.316,0,()=>orb(0,0,0,.182,.127,.49,pick(leaf)),1,-.411-.105*j)
   });
   if(flower){
    beam(0,.021,0,.127,.891,.138,.026,sea,base,4);
    for(let j=0;j<5;j++)orb(.129+.096*sin(j*1.257),.889+.09*cos(j*1.257),.14,.071,.079,.064,j%2?0xffd051:0xff9c33);
    orb(.129,.89,.176,.062,.062,.061,cream,unlit)
   }
  },s)
 }
 function shrub(x,z,s,tall=false){
  shadow(x,Y,z,s*4.128);
  cyl(x,1.733,z,1.317*s,1.087*s,.423,edge,stone,11);
  cyl(x,1.981,z,1.386*s,1.329*s,.178,stoneTrim,base,11);
  cyl(x,2.064,z,1.289*s,1.289*s,.076,0x657643,base,11);
  obstacle(x,z,1.35*s,2.26);
  if(tall){
   mapleTree(x,2.068,z,s*6.141,crimson);obstacle(x,z,.383,6.489)
  }
  for(let j=0;j<6;j++)sprig(x+.793*s*cos(j*1.049),2.112,z+.793*s*sin(j*1.049),rand(.724,1.052)*s,true)
 }
 function hay(x,y,z,s,a=0){
  at(x,y,z,a,()=>{
   box(0,.347,0,1.277,.685,.881,0xeeb75c);
   for(const side of sides)box(.419*side,.341,0,.067,.722,.923,umber);
   for(let j=0;j<15;j++){
    const f=j/15;box(rand(-.532,.53),.044+f*.6,.441,rand(.151,.267),.036,.011,j%2?0xd39540:0xffdc8a,base,0,0,rand(-.21,.26))
   }
  },s)
 }
 function nest(x,y,z,r){
  at(x,y,z,0,()=>{
   cyl(0,.156,0,.922,.747,.314,0x864538,base,15);
   cyl(0,.337,0,1,.891,.209,0xcb8142,base,15);
   cyl(0,.421,0,.886,.919,.111,0xffd277,base,15);
   for(let k=0;k<32;k++)at(0,0,0,k*TAU/32,()=>{
    const c=pick([0x9a5c33,0xbc7336,0xdd913c,0xeebf69]);
    const y=rand(.377,.522);
    beam(-.268,y-.054,.936,.297,y+.072,.936,.057,c,base,4);
    beam(-.096,y-.071,.949,.113,y+.153,.897,.031,cream,base,4)
   })
  },r)
 }

 function roof(x,y,z,w,h,d,c){
  at(x,y,z,0,()=>{
   const len=Math.hypot(w,h),tilt=Math.atan2(h,w);
   for(const s of sides){
    at(s*w*.5,h*.5,0,0,()=>{
     box(0,0,0,len,.19,d,c,slate);
     for(let j=0;j<=6;j++){
      const x=(j/6-.5)*len;
      box(x,.115,0,.08,.101,d+.103,j===0||j===6?copper:indigo)
     }
     for(const k of sides){
      box(0,0,k*d*.5,len+.123,.273,.218,umber);
      box(0,.046,k*(d*.5+.116),len+.163,.052,.032,brass)
     }
    },1,0,-s*tilt);
    box(s*w,-.087,0,.183,.326,d+.271,umber);
    for(let j=0;j<d;j++)star(s*w,-.349,j-d/2+.426,.104,brass,base)
   }
   box(0,h+.082,0,.292,.259,d+.33,copper);
   for(const dir of sides)star(0,h+.395,dir*d/2,.244,brass,base)
  })
 }
 function roundel(x,y,z,r){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.982,.982,.18,sea,base,26,PI/2);
   ring(0,0,.072,.951,.062,brass,base,0,0,0,28);
   ring(0,0,.082,.83,.031,cream,unlit,0,0,0,24);
   for(const dir of sides)for(let j=0;j<4;j++)at(dir*(.26+j*.096),-.346+j*.121,.133,0,()=>{
    orb(0,0,0,.103,.178+j*.039,.047,j%2?cream:brass,base,0)
   },1,0,-dir*.741);
   star(0,.222,.141,.204,cream);star(0,-.337,.133,.089,brass)
  },r)
 }
 function lodge(){
  const x=63.262,z=-18.219;
  at(x,Y,z,-PI/2,()=>{
   box(0,2.706,-3.649,15.976,5.41,.377,0xebc693,stone);
   box(0,.719,-3.387,15.98,1.428,.189,0x82423e);
   for(let j=-8;j<=8;j++){
    box(j*.956,2.687,-3.395,.086,5.314,.152,0xb05c3b);
    box(j*.956,.76,-3.284,.162,1.509,.13,umber)
   }
   for(const y of [.185,1.52,4.933])box(0,y,-3.177,16,.221,.211,umber);
   for(const s of sides){
    box(7.882*s,1.394,-.042,.309,2.792,7.255,0xb36849);
    for(const h of [.217,1.282,2.644])box(7.882*s,h,-.042,.49,.167,7.256,umber);
    beam(7.813*s,2.615,-3.406,7.813*s,4.854,3.376,.136,umber);
    for(const x of [3.198*s,7.87*s]){
     box(x,2.6,3.292,.358,5.199,.363,umber);
     for(const y of [.471,.844,2.31,4.59])box(x,y,3.292,.429,.108,.427,copper);
     cyl(x,.262,3.292,.414,.474,.516,stoneTrim,base,8);
     for(let i=0;i<3;i++)star(x,1.433+i*.195,3.485,.083,i%2?brass:cream);
     box(x,4.867,-.097,.264,.287,7.155,umber)
    }
    for(const p of [3.198,7.87])beam(p*s,3.627,3.294,(p+(p>6?-1.157:1.157))*s,4.872,3.294,.108,copper);
    box(s*5.483,4.941,3.313,4.783,.205,.391,umber);
    arch(5.544*s,1.129,-3.18,1.175,1.868,.088,umber);
    glass(5.544*s,1.209,-3.131,2.14,3.158,0xffb55d,true);
    for(const dx of [3.886,7.118]){
     const x=s*dx;
     beam(x,4.851,2.964,x,3.419,2.964,.012,umber,base,4);
     cyl(x,3.29,2.964,.282,.193,.348,sea,base,8);
     cyl(x,3.46,2.964,.294,.283,.051,brass,base,8);
     sprig(x,3.472,2.964,.697,true);
     for(let j=0;j<7;j++)orb(x+.123*cos(1.72*j),3.466-.18*j,3.206,.128,.207,.13,pick(leaf))
    }
    for(let j=-1;j<=1;j++)sprig(5.544*s+j*.643,.068,3.022,.729,false);
    at(s*4.743,2.413,-3.051,0,()=>star(0,0,0,.112));
    pennants(s*3.206,4.841,3.41,s*7.851,4.841,3.41,6,.722);
    for(const dx of [3.602,7.495]){
     beam(dx*s,4.983,3.409,dx*s,3.683,3.409,.027,brass);
     lantern(dx*s,3.512,3.409)
    }
    nest(s*5.391,.012,1.728,1.408);
    for(let k=0;k<3;k++)hay(s*(5.592+1.279*(k%2)),k===2?.759:.021,-1.913,1.093,.122*k);
    beam(s*3.18,3.682,3.33,0,7.241,3.33,.146,umber);
    beam(s*3.171,4.914,3.019,0,7.984,3.019,.163,copper);
    flag(s*2.427,4.856,-3.052,.992)
   }
   at(0,0,.107,PI/2,()=>roof(0,4.903,0,4.064,2.286,16.497,0x3f6380));
   roof(0,5.082,2.13,3.773,3.349,4.118,0x437f88);
   box(0,5.354,3.917,6.964,1.062,.188,0x76403c);
   face([[-3.298,5.604],[0,8.333],[3.298,5.604]],3.873,0x934c3e,dark);
   for(const s of sides){
    beam(s*3.607,5.061,4.019,0,8.189,4.019,.138,umber);
    for(let j=0;j<5;j++)at(s*(1.169+.31*j),5.277+.083*j,4.13,0,()=>{
     orb(0,0,0,.192,.53-.062*j,.067,j%2?0xffd578:0xe58a42,base)
    },1,0,-.781*s)
   }
   roundel(0,6.024,4.238,1.308);
   roundel(0,3.669,-3.052,1.161);
   pennants(-3.068,4.938,3.517,3.068,4.938,3.517,10,.425);
   nest(0,.052,.471,2.377);
   for(const s of sides)for(let i=0;i<4;i++)sprig((4.042+i)*s,.017,3.632,rand(.613,.93),true)
  });
  wall(66.921,z,.397,16.082,7.4);
  for(const s of sides){
   wall(x,z+s*7.875,7.647,.387,5.113);
   obstacle(59.963,z+s*3.198,.413,7);
   obstacle(x-1.728,z+s*5.391,1.396,4.273);
   wall(x+1.913,z+s*6.123,1.36,2.888,3.413)
  }
  obstacle(x-.471,z,2.431,5.573)
 }
 function incubator(){
  const x=48.113,z=-18.219;
  at(x,Y,z,PI/2,()=>{
   for(const [h,r,c] of [[.089,3.254,umber],[.244,3.162,copper],[.384,3.061,0x764442]]){
    cyl(0,h,0,r,r,.162,c,base,10)
   }
   for(let j=1;j<8;j++)at(0,0,0,(j+.476)*TAU/9,()=>{
    box(0,2.183,2.741,.19,4.483,.205,umber);
    for(const y of [.629,1.328,3.81,4.224])cyl(0,y,2.741,.181,.185,.131,brass,base,7);
    beam(0,3.081,2.741,0,4.247,1.571,.124,copper)
   });
   for(let j=0;j<18;j++)at(0,0,0,j*TAU/18,()=>{
    const c=j%2?0xc34949:0xffc376;
    at(0,0,0,PI/18,()=>{
     const a=PI/18,r=3.498;
     // A candy-striped bell roof with a different coloured underside.
     const g=cached('aerie-awning',()=>{
      const plane=new T.PlaneGeometry(1,1,1,6);
      const p=plane.attributes.position;
      for(let k=0;k<p.count;k++){
       const v=Math.floor(k/2)/6,t=k%2?a:-a;
       p.setXYZ(k,v*r*sin(t),4.211+3.145*(1-v)**1.79,v*r*cos(t))
      }
      plane.computeVertexNormals();return plane
     });
     b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,dark);
     orb(0,4.197,3.442,.666,.328,.138,c,base,1);
     star(0,3.814,3.441,.126);
     if(j%3===0){
      beam(0,4.016,2.914,0,3.52,2.914,.019,copper);
      lantern(0,3.201,2.914)
     }
    })
   });
   cyl(0,4.201,0,3.378,3.427,.189,umber,base,18);
   cyl(0,7.577,0,.033,.099,1.297,brass);
   star(0,8.261,0,.361);
   ring(0,2.328,-.291,1.646,.073,goldTint,base,0,0,0,36);
   ring(0,2.328,-.291,1.411,.036,cream,unlit,0,0,0,36);
   for(let j=0;j<18;j++)star(1.631*cos(j*.349),2.328+1.631*sin(j*.349),-.185,j%3?.071:.119);
   nest(0,.385,.924,1.493);
   for(const s of sides)for(let j=0;j<3;j++)sprig(s*(1.576+j*.33),.451,1.68-j*.462,.817,true)
  });
  obstacle(x,z,3.189,5.799)
 }
 const goldTint=0xfabe5f;

 function fruits(){
  const x=63.314,z=-4.114;
  shadow(x,Y,z,8);
  obstacle(x,z,2.586,3.261);obstacle(x,z,.424,8);
  cyl(x,1.783,z,2.67,2.422,.571,0xb98660,stone,17);
  cyl(x,2.078,z,2.744,2.735,.169,stoneTrim,base,17);
  cyl(x,2.18,z,2.571,2.611,.141,0x667b42,base,17);
  mapleTree(x,2.214,z,7.241,[0x305f4d,0x427c55,0x6f9947,0x9bb342,0xe8b536]);
  for(let j=0;j<21;j++){
   const a=j*2.399,d=rand(1.763,2.67),px=x+d*sin(a),pz=z+d*cos(a),h=rand(4.248,6.459);
   beam(px,h,pz,px,h+1.343,pz,.019,umber,base,4);
   apple(px,h,pz,rand(.159,.262));
   if(j<14)sprig(x+1.987*sin(a),2.236,z+1.987*cos(a),rand(.767,1.061),true)
  }
  const bx=x-2.452;
  cyl(bx,2.376,z,.962,.766,.663,0xc78840,base,12);
  for(const h of [2.14,2.516,2.667])cyl(bx,h,z,.813+(h-2.14)*.323,.813+(h-2.14)*.323,.057,umber,base,12);
  for(let i=0;i<13;i++){
   const d=i>7?.336:.617,a=i*2.399;
   apple(bx+d*cos(a),i>7?2.948:2.741,z+d*sin(a),.23)
  }
  apple(bx,3.214,z,.281);
  obstacle(bx,z,.879,3.213);
  pennants(61.219,4.389,-7.991,61.219,4.389,-.223,10,.959);
  for(const v of [-7.991,-.223]){
   box(61.219,3.029,v,.15,3.156,.149,umber);star(61.219,4.666,v,.206);obstacle(61.219,v,.126,4.672)
  }
 }
 function apple(x,y,z,r){
  at(x,y,z,0,()=>{
   orb(0,0,0,.936,1,.926,0xef5d31,base,1);
   orb(-.546,.522,.388,.23,.293,.217,0xffb766);
   orb(0,1.036,.328,.239,.073,.554,sea,base,0,1.141)
  },r)
 }
 function paddock(){
  for(const [x,z] of [[47.416,-31.13],[63.64,-31.176],[47.591,-10.636]]){
   shrub(x,z,1.229,true);
   for(const dir of sides){
    for(let j=0;j<3;j++)sprig(x+(j-1)*.77,Y,z+dir*2.017,.92,j%2===0)
   }
  }
  for(const x of [47.303,63.481]){
   for(let j=0;j<3;j++)hay(x+1.329*j-1.318,Y,-27.494,1.184,.11*j);
   hay(x,Y+.82,-27.431,1.213,.08);wall(x,-27.502,4.316,1.237,3.322);
   for(const s of sides){
    box(x+s*2.65,3.338,-34.096,.209,3.676,.206,umber);
    lantern(x+s*2.65,5.512,-34.096);obstacle(x+s*2.65,-34.096,.133,5.76)
   }
   pennants(x-2.65,4.752,-34.096,x+2.65,4.752,-34.096,7,.751)
  }
  for(const [x,z] of [[48.231,-24.219],[48.146,.973],[59.949,.967],[65.779,.606]])shrub(x,z,.957);
  for(const s of sides){
   const x=55.104+s*3.792,z=-32.788;
   box(x,4.47,z,.312,5.935,.333,umber);
   obstacle(x,z,.293,7.573);
   for(const h of [1.833,3.331,6.689])box(x,h,z,.438,.144,.43,copper);
   beam(x,5.413,z,x-s*1.741,7.176,z,.141,umber);
   lantern(x,7.772,z);flag(x,6.612,z+.283,1.025)
  }
  box(55.104,7.216,-32.788,7.996,.331,.376,umber);
  for(const s of sides)at(55.104,7.366,-32.788+.208*s,s===1?0:PI,()=>roundel(0,0,0,.901));
  pennants(51.41,7.087,-32.638,58.76,7.087,-32.638,11,.896)
 }
 const colours=[
  [0x278784,0x66ceb5,0xffefd0,0xf9854c,0x18405a],
  [0xe4763d,0xffb15c,0xffedbc,0xd34b4b,0x762f54],
  [0x53649f,0x92b7e3,0xe0fcff,0xf8ae65,0x353669],
  [0x994e7e,0xe495a0,0xffdfb6,0x5ab69a,0x472442]
 ];
 const round=(x,y,z,w,h,d,c,m=base,detail=0,a=0)=>orb(x,y,z,w,h,d,c,m,detail,a);
 // CloudCandy's inquisitive tilt is sculpted into the mesh. Level the face
 // once for the two siblings and fade the correction through the ruff.
 // Keep the tail, shoulder joints and the original hatchling untouched.
 let levelHead;
 function uprightBody(source){
  if(levelHead)return levelHead;
  const g=new T.BufferGeometry();
  g.setIndex(source.index);
  for(const [id,attr] of Object.entries(source.attributes))
   g.setAttribute(id,id==='position'||id==='normal'?attr.clone():attr);
  const {position,normal}=g.attributes,turn=new T.Quaternion().setFromEuler(new T.Euler(0,-.145,.36));
  const p=V(),target=V(),pivot=V(0,.439,.134),center=V(.072,.439,.134);
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i);
   const f=T.MathUtils.smoothstep(p.y+.4*p.x,.26,.58)*T.MathUtils.smoothstep(p.z,-.32,-.16);
   if(!f)continue;
   target.copy(p).sub(pivot).applyQuaternion(turn).add(center);
   p.lerp(target,f);position.setXYZ(i,p.x,p.y,p.z);
   p.fromBufferAttribute(normal,i);
   target.copy(p).applyQuaternion(turn);
   p.lerp(target,f).normalize();normal.setXYZ(i,p.x,p.y,p.z)
  }
  g.computeBoundingSphere();
  levelHead=g;return g
 }
 function dressSibling(model,index){
  // The body map and the vertex-painted wings share the same amber range.
  // Dye those feathers only, keeping dark eyes, blush and ivory highlights.
  const [shade,light]=index===2?[0x6559ad,0x89dafa]:[0x9f3c86,0xffa4bf];
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return;
   const source=o.material,mat=source.clone();
   if(source.map)o.geometry=uprightBody(o.geometry);
   mat.customProgramCacheKey=()=>'aerie-plumage';
   mat.onBeforeCompile=(shader,gl)=>{
    source.onBeforeCompile(shader,gl);
    shader.uniforms.quillShade={value:new T.Color(shade)};
    shader.uniforms.quillLight={value:new T.Color(light)};
    shader.vertexShader='varying vec3 quillPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nquillPoint=position;');
    shader.fragmentShader='varying vec3 quillPoint;uniform vec3 quillShade,quillLight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 coat=diffuseColor.rgb;
     float dye=smoothstep(.33,.61,coat.r)*(1.-smoothstep(.10,.35,coat.b/max(coat.r,.01)));
     float amber=coat.g/max(coat.r,.01);
     float tone=smoothstep(.065,.66,amber);
     // In the bind pose the eyes and the tongue are in front of the ruff.
     if(quillPoint.z>.27 && quillPoint.y>.43 && abs(quillPoint.x)<.21){
      dye*=smoothstep(.24,.39,amber);
      if(quillPoint.y>.736 && abs(quillPoint.x)<.089)
       dye*=1.-smoothstep(.49,.568,amber);
     }
     vec3 feather=mix(quillShade,quillLight,tone)*coat.r;
     diffuseColor.rgb=mix(coat,feather,dye);`)
   };
   o.material=mat
  })
 }
 function drake(name,index,x,y,z,size,a,little=false){
  const [hue,light,fur,edge,ink]=colours[index];
  const group=new T.Group();group.name=name;group.position.set(x,y,z);group.rotation.y=a;
  group.scale.setScalar(size);court.add(group);
  function wing(s){
   round(.224*s,.119,-.191,.371,.23,.386,hue,base,1);
   for(let j=0;j<8;j++){
    const scale=1-j*.057,angle=s*(.536-.136*j);
    at(.164*s,.12,-.087,s*.061*j,()=>{
     at(0,0,0,0,()=>{
      round(s*scale*.937,0,-.116,.893*scale,.151,.114,fur,base,1);
      round(s*scale*.723,0,-.04,.663*scale,.161,.136,light,base,1);
      round(s*scale*.426,0,.02,.459*scale,.166,.123,hue,base,1);
      if(j%2===0)round(.757*scale*s,.031,.143,.076,.056,.022,edge)
     },1,0,angle)
    })
   }
  }
  mesh(group,'絨毛圍巾',()=>{
   round(0,.673,-.186,.774,.711,1.047,hue,base,1);
   round(0,.614,.363,.582,.619,.621,fur,base,1);
   for(const s of sides){
    round(.493*s,.429,-.473,.466,.457,.478,hue,base,1);
    round(.593*s,.216,-.071,.374,.216,.466,light,base,1);
    for(let i=0;i<3;i++)round(s*(.437+i*.128),.177,.279,.071,.101,.133,fur);
    beam(.349*s,.839,.296,.477*s,.196,.768,.174,light,base,9,.204);
    round(s*.47,.148,.773,.226,.179,.267,fur,base,1);
    for(let i=0;i<3;i++)round(s*(.354+i*.116),.095,1.004,.053,.079,.106,cream);
    if(little)at(.539*s,.956,-.064,0,()=>wing(s),.722);
    for(let i=0;i<3;i++){
     beam(s*(.12+.103*i),1.097,.641,s*(.086+.154*i),.773+.061*i,.893,.113,fur,base,6,.013)
    }
   }
   for(let j=0;j<7;j++)pin(0,1.309-j*.071,-.201-j*.164,.147-j*.012,edge);
   cyl(0,1.181,.365,.509,.544,.134,0xd54449);
   pin(0,1.071,.886,.112,brass);pin(0,1.063,.936,.054,cream);
   for(let j=0;j<5;j++)round((j-2)*.102,.729-Math.abs(j-2)*.031,.941-Math.abs(j-2)*.02,.038,.048,.021,light)
  });
  function pin(x,y,z,r,c){star(x,y,z,r,c,base)}
  const head=mesh(group,'曦角和額羽',()=>{
   round(0,.023,.014,.792,.662,.698,light,base,1);
   round(0,-.194,.189,.741,.468,.609,fur,base,1);
   for(const s of sides){
    at(.633*s,.156,-.093,0,()=>{
     beam(0,0,0,.511*s,.473,-.121,.223,hue,base,8,.039);
     beam(.066*s,.029,.086,.472*s,.417,-.018,.151,edge,base,7,.021);
     for(let j=0;j<3;j++)beam(.167*s,-.049*j,-.137,(.463-j*.043)*s,.102-.156*j,-.229,.139,fur,base,6,.017)
    });
    for(let j=0;j<3;j++){
     beam(s*.586,-.038-j*.088,.122,s*(.902-.039*j),.043-j*.163,.158,.109,fur,base,6,.021)
    }
    // Split antlers curl back, leaving the broad ears free to catch the wind.
    tube([[.384*s,.362,-.095],[.526*s,.727,-.316],[.681*s,.942,-.236],[.621*s,1.059,-.107]],.078,brass,base,6);
    beam(.516*s,.68,-.291,.419*s,.946,-.473,.078,brass,base,7,.018);
    round(.622*s,1.043,-.102,.099,.094,.1,cream,base,1);
    arcBrow(s);
    round(s*.461,-.233,.603,.094,.049,.029,0xec8b68,base,1);
    for(let j=0;j<3;j++)round((.421+j*.066)*s,-.241+j%2*.027,.626-j*.027,.016,.017,.013,cream);
    tube([[0,-.293,.793],[.095*s,-.317,.771],[.182*s,-.271,.747]],.014,ink,base,4,5)
   }
   function arcBrow(s){
    tube([[.221*s,.176,.641],[.353*s,.211,.564],[.482*s,.184,.492]],.023,hue,base,4,6)
   }
   round(0,-.233,.777,.097,.064,.06,ink,base,1);
   round(-.021,-.207,.837,.037,.014,.01,cream);
   for(let j=-2;j<=2;j++)beam(j*.117,.431,.084,j*.201,.793-Math.abs(j)*.066,-.257,.122,j%2?fur:hue,base,7,.027);
   pin(0,.396,.553,.121,brass);pin(0,.402,.616,.052,cream)
  },0,1.654,.447);
  const eyes=mesh(head,'金色的眼睛',()=>{
   for(const s of sides){
    at(.326*s,0,.637,s*.278,()=>{
     round(0,0,0,.137,.173,.057,ink,base,1);
     round(0,-.019,.043,.109,.137,.032,edge,base,1);
     round(0,.006,.071,.078,.116,.029,0x221c34,base,1);
     round(-.031,.064,.093,.041,.04,.018,0xffffff,base,1);
     round(.039,-.056,.096,.022,.022,.014,0xfbd585);
     beam(.091*s,.116,0,.174*s,.162,-.017,.024,ink,base,5,.005)
    })
   }
  },0,-.059,0);
  const mouth=mesh(head,'討食',()=>{
   round(0,0,.781,.089,.065,.021,ink,base,1);
   round(0,-.027,.797,.067,.03,.011,0xee836c,base,1)
  },0,-.341,0);
  const wings=little?[]:sides.map(s=>mesh(group,'曦羽',()=>wing(s),.531*s,1.008,-.184));
  const tail=little?null:mesh(group,'尾巴',()=>{
   const path=[[0,0,0],[-.59,-.16,-.752],[-1.062,-.245,-.662],[-1.464,-.292,-.13],[-1.427,-.236,.458],[-1.253,-.183,.972]];
   for(let i=1;i<path.length;i++){
    const s=1-i*.123;
    beam(...path[i-1],...path[i],.291*s,hue,base,8,.257*s);round(...path[i],.264*s,.265*s,.264*s,hue,base,1);
    pin(path[i][0],path[i][1]+.274*s,path[i][2],.109*s,edge)
   }
   for(let j=-1;j<=1;j++)beam(...path.at(-1),-1.122+j*.16,-.097,1.428,.107,fur,base,7,.017)
  },0,.596,-.674);
  // All three chicks share one download, with independent animation clocks.
  const original=group.children.slice();
  if(usesCompanion(index?'CloudCandy':'DawnMother'))for(const o of original)o.visible=false;
  let portrait;
  function approach(){
   if(portrait||typeof mountCompanion!=='function')return;
   portrait=mountCompanion(index?'CloudCandy':'DawnMother',group,original,model=>{
    if(!index)installCompanionPortrait(model,'DawnMother');
    else if(little)dressSibling(model,index)
   });
   if(little)portrait.root.name='Companion:'+name;
   portrait.root.scale.setScalar(index?2.46:2.734)
  }
  function animatePlumes(t,mood,look,flight){
   const r=portrait.rig,v=t*9.871;
   portrait.pose(t);
   group.scale.setScalar(size);
   // Spread a bow over both joints. The bell and plumage follow the chest.
   const nod=mood*(.88+.12*cos(6.313*t));
   r.Neck.rotateX((index?.056:.141)*nod);
   r.Head.rotateX((index?.087:.173)*nod);
   if(little){
    r.Breath.rotation.z*=.3;r.Neck.rotation.z*=.18;r.Head.rotation.z*=.12;
    r.Head.rotateY(look);r.Head.rotateX(.169+.117*mood)
   }else{
    r.Head.rotateY(look+(index?.043:.108));
    r.Head.rotateZ(.039*mood)
   }
   if(!index)r.Chime.rotateZ(.132*mood*sin(6.4*t));
   if(index){
    r.Breath.position.y+=flight*(.018+.029*sin(v-1.1));
    r.Breath.rotateX(-flight*(.081+.038*sin(v-.54)));
    r.Tail.rotateX(flight*(.154+.111*sin(v-2.16)));
    r.Curl.rotateY(.22*flight*cos(t*2.393));
    for(const s of sides){
     const key=s<0?'L':'R';
     r['Paw'+key].rotateX(flight*(-.274+s*.11*sin(v-.92)));
     r['Heel'+key].rotateX(flight*(.491+.072*s*sin(v-.29)))
    }
   }
   for(const s of sides){
    const k=s<0?'Port':'Starboard';
    const amount=index?flight:mood*.52;
    const arm=r[k+'Arm'],bend=r[k+'Bend'],tip=r[k+'Quills'];
    if(index&&flight){
     // The downstroke leads, then bends through the elbow and feather tips.
     // Blend out the little idle flutter instead of doubling its amplitude.
     const z=arm.rotation.z;
     arm.rotation.z=z+(s*(.052+.523*sin(v))-z)*flight;
     arm.rotation.y+=(.109*s-arm.rotation.y)*flight
    }else{
     arm.rotateY(-s*.52*amount);
     arm.rotateZ(s*amount*(.27+.167*sin(4.436*t)))
    }
    bend.rotateZ(.163*s*amount*sin(v-.81));
    tip.rotateZ(.146*s*amount*sin(v-1.45))
   }
  }
  return {group,name,approach,snout(out){
   if(!portrait?.ready)return false;
   const head=portrait.rig.Head;
   out.set(-.064,-.057,.325);head.localToWorld(out);court.worldToLocal(out);
   return true
  },animate(t,mood,look=0,flight=0){
   if(portrait?.ready){animatePlumes(t,mood,look,flight);return}
   const v=t*1.417+index*2.661;
   head.rotation.y=.152*sin(v*.71)+look;
   head.rotation.x=.126+.073*cos(v)+mood*.156*cos(t*6.313);
   mouth.scale.y=.033+mood*(.341+.61*Math.abs(cos(6.274*t)));
   head.rotation.z=.057*sin(1.361*v)+.166*mood;
   head.position.y=1.678+.046*cos(v*1.561)+.117*mood;
   eyes.scale.y=1-.914*Math.max(Math.max(0,sin(v*1.29))**114,mood*.89);
   group.scale.set(size,size*(1+.024*sin(v)),size);
   for(const [i,obj] of wings.entries()){
    const side=sides[i],flap=sin(t*9.871);
    obj.rotation.z=side*(.089*sin(v)-.142+.196*mood+(.227*mood+.556*flight)*flap);
    obj.rotation.y=side*(.531-.389*mood-.433*flight)
   }
   if(tail){tail.rotation.z=.116*sin(v+2.41*mood);tail.rotation.y=.197*cos(v*.94)+.161*mood*sin(4.7*t)}
  }}
 }

 batch('翼紋石道與育幼棚',()=>{stones();lodge();fruits();incubator();paddock()},court);
 const mother=drake('曦羽媽媽',0,62.614,2.712,-18.219,1.337,-PI/2);
 const twins=[drake('朵栗',2,61.453,2.194,-23.545,.771,-1.102,true),
              drake('莓餅',3,61.462,2.194,-12.865,.769,-1.987,true)];
 const baby=drake('雲糖',1,49.219,2.584,-18.219,.699,PI/2);
 const egg=mesh(court,'曦羽龍的蛋',()=>{
  round(0,0,0,.756,1.027,.756,0xffeec4,base,1);
  for(let j=0;j<16;j++){
   const y=sin(j*1.33)*.473,r=.711*Math.sqrt(1-y*y);
   round(r*sin(j*2.399),y,r*cos(j*2.399),.099,.131,.103,j%2?0xe57949:0xf9ad42)
  }
  for(const y of [-.141,.087])ring(0,y,0,.737,.039,brass,base,PI/2,0,0,18);
  for(let j=0;j<8;j++)star(.772*sin(j*PI/4),-.027,.772*cos(j*PI/4),.131,0x22767a,base)
 },49.167,3.449,-18.219);
 // Several eggshell fragments spring from the nest at different angles.
 const fragments=Array.from({length:6},(_,i)=>mesh(court,'蛋殼碎片',()=>{
  const points=[[-.137,.192],[-.012,.281],[.197,.136],[.238,-.09],[.122,-.212],[-.062,-.113],[-.149,-.232]];
  face(points,-.021,0xffe6bd,base,.047);star(0,.021,.028,.073,i%2?copper:sea,base)
 }));
 const gift=mesh(court,'落日果',()=>apple(0,0,0,.283));
 const feather=mesh(court,'羽龍的絨羽',()=>{
  beam(0,-.711,0,0,.71,0,.023,goldTint);
  for(const s of sides)for(let k=0;k<12;k++){
   const w=.248*sin(.191*(k+2));
   beam(0,-.422+k*.084,0,s*w,-.292+k*.084,0,.061,k<7?0x52ac9c:cream,base,5,.011)
  }
 });
 const dots=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*103),3);
 dots.setAttribute('position',p);
 const shimmer=new T.Points(dots,new T.PointsMaterial({map:halo,color:0xffc360,size:.351,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 shimmer.frustumCulled=false;court.add(shimmer);
 let state=api.get('aerie',0),eat=0,grow=state===3?1:0,play=0,wobble=0;
 const advance=n=>{state=n;api.set('aerie',n)};
 const clue=()=>['去南邊的果樹下摘一顆落日果。','送到東邊的獸舍，餵給羽龍媽媽。','把絨羽帶到西邊的條紋育幼棚。','雲糖今天又長大了一點。'][state];
 api.action({x:59.806,z:-4.114,y:3.777,r:2.895,label:()=>state===0?'摘一顆落日果':'搖一搖果籃',done:()=>state!==0,run(){
  if(state===0)advance(1);
  api.burst(60.653,3.288,-4.114,0xffbe61);
  api.say('果皮還帶著太陽的溫度。'+clue(),4900)
 }});
 api.action({x:60.131,z:-18.219,y:4.351,r:3.089,label:()=>state===1?'餵羽龍媽媽吃果子':'摸摸羽龍媽媽',done:()=>state>=2,run(){
  eat=3.627;
  if(state===1&&!snack){follow.set(player.x,player.y+1.17,player.z);snack=true}
  if(state===1){advance(2);api.say('羽龍媽媽把最暖的絨羽放進你掌心。'+clue(),5800)}
  else api.say(state===3?'羽龍媽媽用鼻尖蹭了蹭你。兩隻小龍也跟著點頭。':'羽龍媽媽朝你眨了眨眼。'+clue(),4700);
  api.burst(60.723,3.984,-18.219,0x8bffe3)
 }});
 api.action({x:51.291,z:-18.219,y:3.742,r:2.918,label:()=>state===3?'陪雲糖練習飛翔':state===2?'用絨羽孵蛋':'聽聽龍蛋裡的聲音',done:()=>state===3,run(){
  wobble=2.162;
  if(state===3){play=8.118;api.say('雲糖正繞著你練習轉彎。牠快能收住尾巴了！')}
  else if(state===2){advance(3);api.burst(49.827,3.388,-18.219,0xffd36b);api.say('蛋殼裂開了！小羽龍像一團暖呼呼的雲，叫牠「雲糖」吧。',5900)}
  else api.say('蛋裡傳來輕輕的敲門聲。'+clue(),5100)
 }});
 const follow=V(),start=V(),target=V();
 let snack=false;
 api.tick((t,dt,player)=>{
  const inside=player.x>43&&player.x<69&&player.z<4&&player.z>-38;
  gift.visible=feather.visible=false;
  const carried=inside&&!first&&!showScene&&!riding;
  if(player.x<0||player.z>36)return;
  if(player.x>30&&player.z<10&&player.z>-45){
   mother.approach();
   for(const twin of twins)twin.approach();
   baby.approach()
  }
  eat=Math.max(0,eat-dt);play=Math.max(0,play-dt);wobble=Math.max(0,wobble-dt);
  const progress=clamp((3.627-eat)*.574,0,1),mood=clamp(Math.min(3.627-eat,eat)*1.823,0,1);
  mother.animate(t,mood,clamp((player.z+18.219)*.043,-.358,.358));
  twins.forEach((o,i)=>{
   const side=i===0?1:-1;
   const look=clamp((player.z-o.group.position.z)*.048-side*.26,-.32,.32);
   o.animate(i===0?t*.93:t*1.043+1.73,mood,look*(1-mood)+side*.22*mood)
  });
  gift.visible=(state===1&&carried)||(eat>1.841&&snack&&progress>.162);
  if(state===1){
   gift.position.set(player.x+.724*cos(yaw),player.y+1.421+sin(3*t)*.139,player.z+.724*sin(yaw));
   follow.copy(gift.position);snack=true
  }else if(snack&&eat>1.841){
   if(!mother.snout(target))target.set(60.719,4.512,-18.219);
   gift.position.lerpVectors(follow,target,progress);
   gift.position.y+=sin(progress*PI)*.631
  }else snack=false;
  feather.visible=state===2&&carried;
  if(feather.visible){
   feather.position.set(player.x+.813*cos(yaw),player.y+1.553+.171*sin(2.336*t),player.z+.813*sin(yaw));
   feather.rotation.set(.362,t*2.107,.69)
  }
  egg.visible=state<3||grow<.319;
  egg.rotation.x=.036*sin(2.67*t)+.129*wobble*cos(14*t);egg.scale.setScalar(Math.max(.026,1-grow*3.173));
  const last=grow;
  if(state===3)grow=Math.min(1,grow+dt*.561);
  if(grow>=.288&&last<.288)api.burst(49.192,3.233,-18.219,0xffdd6b);
  const s=clamp((grow-.184)*1.441,0,1);
  for(const [j,f] of fragments.entries()){
   f.visible=s>0&&s<1;
   if(!f.visible)continue;
   const a=TAU*j/6,d=.356+s*1.326;
   f.position.set(49.167+d*sin(a),3.268+sin(PI*s)*(1.631+.251*cos(j*2.431))-.789*s,-18.219+d*cos(a));
   f.rotation.set(8.734*s,a+s*TAU,j+s*6.317);
   f.scale.setScalar(1-s*s)
  }
  baby.group.visible=grow>.114;
  const airborne=T.MathUtils.smoothstep(Math.min(8.118-play,play),0,1.486),theta=(8.118-play)*1.349;
  baby.animate(t,.244*sin(2.516*t)+.232,0,airborne);
  baby.group.scale.multiplyScalar(clamp((grow-.114)*1.231,.01,1));
  start.set(49.257,2.576+.077*sin(2.977*t),-18.219);
  target.set(clamp(player.x,51.747,55.679)+1.951*sin(theta),4.798+.546*cos(theta*1.936),
    clamp(player.z,-20.25,-16.286)+2.136*cos(theta));
  baby.group.position.lerpVectors(start,target,airborne);
  // End on the closest full turn so the hatchling doesn't spin in reverse.
  const heading=play<1.486?TAU*2+(theta-TAU*2)*airborne:theta*airborne;
  baby.group.rotation.y=PI/2-.217*cos(.849*t)+heading;
  baby.group.rotation.z=airborne*(-.206+.071*cos(2*theta));
  shimmer.material.opacity=.611-.191*(state===3);
  const focus=state===0?[60.627,2.574,-4.114]:state===1?[60.631,3.511,-18.219]:[49.281,2.464,-18.219];
  for(let j=0;j<p.count;j++){
   const a=2.399*j+t*.716,h=(j*.77411+t*.273)%1,r=1.12+.458*sin(j*1.38);
   p.setXYZ(j,focus[0]+r*sin(a),focus[1]+h*2.411,focus[2]+r*cos(a))
  }
  p.needsUpdate=true
 })
}

