'use strict';
function buildSunGate(api){
 const {sin,cos}=Math,half=PI/2,both=[-1,1];
 const sand=0xe0a569,red=0xad6244,ochre=0xbf774c,limestone=0xffcf87,ivory=0xffedbf;
 const navy=0x162947,blue=0x1b4f85,lapis=0x113561,violet=0x362442,ink=0x211932;
 const bronze=0xaa5f32,gold=0xf8b341,foil=0xffdc79,turq=0x22b9b6,cobalt=0x297791;
 const amber=0xffac2a,fire=0xffefa4,mint=0x7dfff0;
 const torches=[],eyes=[],sources=[];
 function spokes(n,fn,phase=0){
  for(let i=0;i<n;i++)at(0,0,0,0,()=>fn(i),1,0,phase+i*TAU/n)
 }
 function coin(x,y,z,r,d,c,m=base,n=40){cyl(x,y,z,r,r,d,c,m,n,half)}
 function gem(x,y,z,w,h,c,m=base){
  face([[x,y+h],[x+w,y],[x,y-h],[x-w,y]],z,c,m)
 }
 // Original cartouches. The four variants share one repeating painted relief.
 const inscription=new T.MeshLambertMaterial({map:paint(256,2048,(p,w,h)=>{
  const path=(d,c)=>{const shape=new Path2D(d);if(c){p.fillStyle=c;p.fill(shape)}else p.stroke(shape)};
  const disc=(x,y,r,c)=>{p.beginPath();p.arc(x,y,r,0,TAU);p.fillStyle=c;p.fill()};
  const paper='#ffe191',jade='#4addc3',ruby='#fc7242';
  for(const a of [13,27,229,243]){p.fillStyle=paper;p.fillRect(a,0,a%2?5:3,h)}
  p.strokeStyle=paper;p.lineWidth=10;p.lineJoin='round';p.lineCap='round';
  for(let i=0;i<8;i++){
   p.save();p.translate(128,i*256+124);
   path('M-75 118 H75');
   if(i===0||i===6){
    path('M0 -2 C-94 -106 94 -106 0 -2 M0 -3 V84 M-60 0 H60 M-32 84 H32');
    disc(0,-43,12,ruby)
   }else if(i===1){
    disc(0,-27,45,paper);disc(0,-27,36,ruby);
    path('M-76 -28 Q-64 37 0 29 Q64 37 76 -28 M0 35 V77 M-43 77 H43');
   }else if(i===2||i===5){
    path('M-78 -16 Q-4 -85 76 -25 Q-18 29 -78 -16 M-76 -60 Q-35 -96 71 -62 M-41 3 V62 L-25 48 M34 2 Q-36 93 53 71 Q79 51 46 43');
    disc(-5,-25,24,jade);disc(-5,-25,12,'#112749')
   }else if(i===4){
    path('M-75 15 L-23 6 L30 -68 L75 -44 L46 -38 L20 28 L-57 29 Z',paper);
    path('M-20 13 L-57 32 L-5 -14 L18 -19 Z',jade);
    path('M-9 25 L-18 62 H7 M18 26 L11 62 H37');disc(38,-49,6,ruby)
   }else{
    path('M-70 -76 Q-70 6 0 16 Q70 6 70 -76 L0 -19 Z',paper);
    path('M0 -99 Q59 -40 0 6 Q-59 -40 0 -99',jade);
    path('M-33 31 H33 M0 35 V76 M-45 76 H45')
   }
   p.restore()
  }
 }),vertexColors:true,alphaTest:.4});
 function panel(x,y,z,w,h,c){
  box(x,y,z,w+.119,h+.122,.094,gold);
  plane(x,y,z+.052,w,h,c,base);
  plane(x,y,z+.059,w,h,0xffffff,inscription)
 }
 function column(x,y,z,h,r){
  at(x,y,z,0,()=>{
   const f=(a,b,rt,rb,c,m=base)=>cyl(0,h*(a+b)/2,0,rt*r,rb*r,h*(b-a),c,m,24);
   f(0,.038,1.43,1.44,ochre);f(.038,.06,1.32,1.44,limestone);
   f(.06,.093,1.12,1.28,blue);f(.093,.84,.85,1,lapis);
   for(const u of [.094,.127,.184,.213,.658,.688,.732,.78,.814])f(u,u+.013,1.068-u*.22,1.073-u*.22,u===.688?turq:gold);
   for(let i=0;i<16;i++)at(0,0,0,i*TAU/16,()=>{
    beam(0,.226*h,.97*r,0,.653*h,.895*r,.025*r,i%2?cobalt:gold,base,5);
    face([[-.177*r,.219*h],[0,.35*h],[.177*r,.219*h]],.994*r,i%2?turq:gold);
    face([[-.156*r,.654*h],[0,.552*h],[.156*r,.654*h]],.919*r,i%2?gold:turq);
    gem(0,.716*h,.929*r,.088*r,.018*h,foil)
   });
   f(.833,.894,1.22,.849,gold);f(.887,.949,1.53,1.13,blue);
   for(let j=0;j<16;j++)at(0,0,0,j*TAU/16,()=>{
    beam(0,.853*h,.937*r,0,.95*h,1.52*r,.073*r,gold,base,5,.125*r);
    orb(0,.898*h,1.259*r,.126*r,.031*h,.148*r,j%2?turq:foil,flat)
   });
   f(.944,.964,1.59,1.55,foil);f(.964,.979,1.44,1.45,bronze);
   box(0,h*.99,0,3.129*r,.023*h,3.129*r,limestone)
  })
 }
 function brazier(x,y,z,r){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.72,.27,.403,bronze);
   cyl(0,.21,0,.745,.726,.11,foil);
   cyl(0,-.566,0,.158,0,.889,gold,base,7);
   orb(0,.491,0,.505,.504,.505,amber,unlit,1);
   for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    beam(0,.343,.26,.107,.879+.429*sin(5*j),.321,.213,j%2?fire:amber,unlit,5,.001)
   });
   torches.push(glow(0,.738,.23,4.871,amber,.787))
  },r)
 }
 function sentinel(x,z){
  at(x,0,z,-.12*Math.sign(x),()=>{
   // Inlaid jackal guardians, wearing a striped ceremonial headdress.
   for(const [y,h,w,d,c] of [[.19,.38,4.86,3.81,ochre],[.415,.114,4.74,3.69,foil],[.869,.805,4.5,3.41,navy],[1.311,.118,4.68,3.55,gold],[1.49,.24,4.389,3.39,bronze]]){
    box(0,y,-.04,w,h,d,c)
   }
   for(let j=-6;j<=6;j++)gem(j*.328,.859,1.678,.12,.247,j%2?gold:turq);
   box(0,3.28,-.984,3.61,3.31,1.31,lapis);
   for(const s of both){
    const a=.91*s;
    orb(a,3.082,-.701,.885,1.632,.993,ink,flat,1);
    beam(a,1.799,.667,a,4.119,.254,.418,ink,base,12,.601);
    orb(a,1.922,.96,.615,.459,.655,ink,flat,1);
    for(let j=-1;j<=1;j++)orb(a+j*.293,1.804,1.396,.176,.213,.287,navy,flat,1);
    for(const h of [2.319,2.507,2.71])cyl(a,h,.571,.518,.511,.121,h===2.507?turq:gold);
   }
   cyl(0,5.68,-.4,1.625,1.023,3.37,ink,base,16);
   cyl(0,4.477,-.4,1.135,1.303,.813,lapis,base,16);
   for(const u of [4.16,4.327,4.584,4.795])cyl(0,u,-.4,1.289-(u-4.285)*.189,1.312-(u-4.285)*.189,.111,gold);
   for(const s of both){
    const a=1.632*s;
    orb(a,6.868,-.347,.601,.721,.671,navy,flat,1);
    beam(a,6.819,.011,a*1.062,4.568,.691,.467,ink,base,12,.349);
    beam(a*1.062,4.568,.49,a*.556,4.387,1.178,.379,navy,base,12,.266);
    beam(a,6.419,.125,a,6.117,.214,.503,gold,base,12,.49);
    beam(a*.888,4.535,.736,a*.726,4.451,.954,.379,gold,base,12,.355);
    orb(a*.534,4.38,1.155,.391,.388,.39,ink,flat,1);
    for(let j=0;j<3;j++)orb(a*.546,4.18+j*.163,1.438,.253,.084,.115,navy);
   }
   for(let i=0;i<6;i++)cyl(0,6.446+i*.18,-.388,1.481+i*.065,1.398+i*.065,.194,[gold,turq,foil,lapis,gold,bronze][i],base,20);
   gem(0,6.276,1.173,.319,.679,foil);gem(0,6.276,1.192,.208,.47,turq);
   for(const s of both){
    const side=(coords,c,d,z=.129)=>face(coords.map(([x,y])=>[x*s,y]),z,c,base,d);
    side([[.63,9.707],[1.473,9.605],[2.052,7.778],[1.418,7.336],[1.579,5.443],[.863,5.688],[.881,7.548]],blue,.864,-.185);
    for(let j=0;j<7;j++){
     const a=5.748+j*.283;
     side([[.901,a],[1.546-j*.022,a-.163],[1.533-j*.022,a-.05],[.901,a+.111]],gold,.015,.699)
    }
    side([[.442,9.229],[.802,10.889],[1.32,11.907],[1.427,10.134],[1.145,9.04]],navy,.654,-.154);
    side([[.682,9.382],[1.25,11.458],[1.194,9.569]],gold,.043,.515);
    side([[.834,9.512],[1.187,11.01],[1.112,9.624]],bronze,.028,.565);
    for(let j=0;j<4;j++)side([[1.248+j*.107,9.433-j*.355],[1.453+j*.123,9.741-j*.382],[1.579+j*.119,9.497-j*.381],[1.33+j*.108,9.127-j*.352]],j%2?gold:turq,.037,.693)
   }
   orb(0,8.555,-.018,1.382,1.548,1.162,ink,flat,1);
   beam(0,8.422,.442,0,7.863,1.932,.767,navy,flat,8,.449);
   orb(0,7.982,1.976,.449,.299,.29,0x161428,flat,1);
   beam(0,8.862,.916,0,8.17,2.07,.078,bronze,base,5,.036);
   for(const s of both){
    beam(.126*s,8.807,1.069,1.122*s,9.097,.703,.163,bronze,base,7,.035);
    beam(.357*s,8.628,1.117,.943*s,8.816,.874,.117,mint,unlit,7,.022);
    eyes.push(glow(.598*s,8.701,1.256,1.074,mint,.38));
    beam(.609*s,8.647,1.07,.831*s,8.269,.869,.047,gold,base,6,.021);
    beam(.098*s,7.697,2.08,.689*s,7.953,.922,.049,gold,base,7,.019);
    ring(1.531*s,7.837,.748,.304,.049,foil,base,0,0,0,20);
    orb(1.531*s,7.522,.799,.118,.178,.128,turq)
   }
   cyl(0,9.312,.022,1.287,1.342,.22,gold,base,20);
   coin(0,10.194,.492,.693,.183,gold);coin(0,10.194,.598,.599,.034,0xe66527);
   ring(0,10.194,.624,.527,.028,foil,base,0,0,0,24);
   gem(0,9.326,1.391,.23,.373,turq);
   ring(0,4.892,1.579,.539,.09,foil,base,0,0,0,25);
   box(0,3.47,1.59,.181,1.87,.162,gold);box(0,4.334,1.59,1.579,.17,.174,foil);
   for(const y of [2.661,3.627,4.152])box(0,y,1.637,.233,.093,.136,foil);
   sources.push(glow(0,4.885,1.837,4.947,amber,.021))
  })
 }
 function pylon(s){
  at(s*14.79,0,-5.76,0,()=>{
   for(let j=0;j<16;j++){
    const w=16.04-j*.156,d=6.651-j*.113;
    box(0,.453+j*.903,-.331,w,.906,d,j%3===0?0xd6935f:sand,stone);
    for(const p of both)box(p*(w/2-.18),.454+j*.903,d/2-.331,.353,.908,.369,limestone)
   }
   for(const [y,h,w,d,c] of [[.334,.65,16.212,7.65,ochre],[.738,.16,16.24,7.671,limestone],[14.431,.173,13.981,5.99,red],[14.602,.18,14.179,6.12,gold],[14.965,.57,14.346,6.466,blue],[15.353,.267,14.668,6.79,bronze],[15.634,.309,15.223,7.037,limestone],[15.942,.306,15.682,7.405,ochre],[16.163,.158,15.784,7.464,foil]]){
    box(0,y,0,w,h,d,c)
   }
   for(let j=-16;j<=16;j++){
    gem(j*.426,14.978,3.247,.167,.234,j%2?gold:turq);
    box(j*.431,15.776,3.593,.293,.53,.126,limestone,base,0,.481)
   }
   for(const p of both){
    const x=p*5.873;
    box(x,7.649,2.775,1.316,12.03,1.523,ochre);
    panel(x,7.66,3.603,1.126,11.647,0xa6513c);
    for(const h of [1.708,13.669])box(x,h,3.631,1.618,.193,.398,gold);
    column(p*3.898,0,4.428,13.932,.782);
    box(p*3.898,14.205,3.992,2.681,.522,3.003,sand);
    box(p*3.898,14.589,3.845,2.829,.27,3.445,limestone);
    for(const k of both)beam(p*2.478+.521*k,14.051,4.767,p*2.478+.237*k,10.674,4.825,.035,bronze);
    brazier(p*2.478,10.671,4.825,.633)
   }
   box(0,7.057,2.307,5.329,13.781,.494,navy);
   for(const p of both)panel(p*2.219,9.714,2.642,.539,7.643,blue);
   at(0,10.157,2.652,0,()=>{
    for(const r of [1.5,1.68,1.81])ring(0,0,0,r,.041,r===1.68?turq:gold);
    spokes(22,i=>gem(0,1.648,.071,.119,.323,i%2?turq:foil));
    for(let i=-3;i<=3;i++)gem(i*.447,2.773-Math.abs(i)*.112,.04,.215,.65-Math.abs(i)*.094,i%2?turq:gold)
   });
   sentinel(0,3.312);
   // A stepped roof crest catches the last sunlight above the cornice.
   for(let i=-6;i<=6;i++){
    const x=i*.704,h=1.714-.176*Math.abs(i);
    box(x,16.184+h*.5,3.042,.693,h,.985,ochre);
    box(x,16.22+h*.5,3.543,.528,h-.108,.102,i%2?red:lapis);
    gem(x,16.231+h*.5,3.609,.168,.39*h,foil);
    box(x,16.184+h,3.123,.728,.189,1.237,limestone);
    box(x,16.263+h,3.123,.724,.081,1.253,gold)
   }
   ring(0,16.873,3.715,1.266,.093,foil);
   coin(0,16.863,3.791,1.196,.137,lapis);
   coin(0,16.873,3.912,.928,.117,bronze);
   coin(0,16.873,3.989,.738,.089,0xff9234,unlit);
   gem(0,16.843,4.064,.298,.627,fire,unlit);
   sources.push(glow(0,16.881,4.084,4.124,amber,.435));
   for(const p of both){
    box(p*6.525,16.43,2.889,1.658,.44,1.637,red);
    box(p*6.525,16.723,2.889,1.398,.209,1.408,gold);
    cyl(p*6.525,17.519,2.889,0,.92,1.392,lapis,base,4,0,PI/4);
    cyl(p*6.525,18.051,2.889,0,.304,.467,gold,base,4,0,PI/4)
   }
  })
 }
 function arch(){
  box(0,5.897,-6.871,16.008,11.79,4.815,red,stone);
  box(0,5.924,-4.233,14.54,11.763,.673,navy);
  box(0,5.924,-3.82,11.9,11.731,.423,violet);
  for(const s of both){
   box(s*6.78,5.849,-2.977,1.898,11.655,3.401,sand,stone);
   column(s*5.962,0,-1.571,11.719,.873);
   panel(s*7.297,5.89,-1.049,.591,10.999,lapis);
   box(s*6.764,11.721,-2.014,2.307,.361,3.423,limestone);
   for(const p of both){
    box(s*5.947+p*.829,5.816,-2.355,.207,11.479,.223,gold)
   }
  }
  for(const [h,d,w,y,c] of [[.432,5.81,15.125,11.892,red],[.149,6.13,15.487,12.171,foil],[1.456,5.912,15.291,12.961,lapis],[.178,6.123,15.487,13.752,bronze],[.286,6.318,15.655,13.971,limestone],[.195,6.648,15.716,14.194,foil]]){
   box(0,y,-3.514,w,h,d,c)
  }
  for(let i=-16;i<=16;i++)gem(i*.441,12.978,-.547,.177,.587,blue);
  for(let i=-21;i<=21;i++)box(i*.333,14.234,-.196,.169,.201,.102,i%2?gold:bronze);
  // Winged sun with lapis flight feathers and turquoise coverts.
  for(const s of both){
   const wing=(arr,z,c,d)=>face(arr.map(([x,y])=>[s*x,12.984+y]),z,c,base,d);
   wing([[.346,.266],[2.141,.37],[6.867,1.246],[6.066,.236],[3.284,-.399],[1.021,-.529]],-.53,gold,.122);
   for(let j=0;j<14;j++){
    const t=j/14,x=1.244+4.774*t,h=.046+.754*t*t,u=.427+.728*t;
    wing([[x,h],[x+.356,h+.068],[x+u+.284,h-.44],[x+u-.002,h-.533]],-.405,j%2?cobalt:blue,.054);
    wing([[x+.03,h-.072],[x+.123,h-.142],[x+u+.154,h-.49],[x+u-.004,h-.548]],-.346,j%2?turq:foil,.013)
   }
   for(let j=0;j<13;j++){
    const t=j/13,x=1.076+4.883*t,h=.26+.739*t*t;
    wing([[x,h],[x+.513,h+.051],[x+.267,h-.214],[x+.038,h-.241]],-.328,j%2?bronze:0xd97931,.047)
   }
   beam(.645*s,13.209,-.225,6.635*s,14.13,-.225,.088,foil,base,8,.049);
   ring(6.832*s,12.99,-.379,.48,.055,gold,base,0,0,0,24);
   gem(6.832*s,13,-.287,.225,.39,turq)
  }
  coin(0,13.019,-.516,1.273,.174,bronze);coin(0,13.019,-.389,1.184,.095,blue);
  ring(0,13.019,-.317,1.135,.071,foil);ring(0,13.019,-.309,.877,.041,bronze);
  coin(0,13.019,-.253,.831,.073,0xe34c27);
  coin(0,13.019,-.19,.678,.064,amber,unlit);
  gem(0,13.019,-.146,.341,.55,fire,unlit);
  glow(0,13.019,-.09,2.471,amber,.528);
  for(let j=-5;j<=5;j++){
   box(j*1.054,.33,-1.679,1.04,.651,3.107,ochre);
   box(j*1.054,.723,-1.749,1.042,.139,2.951,limestone)
  }
 }
 function banners(){
  for(const s of both){
   at(s*8.907,0,-.531,0,()=>{
    beam(0,13.21,-1.659,0,13.653,0,.13,bronze);
    beam(-1.085,13.641,0,1.085,13.641,0,.079,gold);
    for(const p of both){
     orb(p*1.089,13.64,0,.129,.223,.122,foil);
     box(p*.49,13.43,0,.222,.543,.081,navy);
     beam(p*.831,13.622,0,p*.831,12.416,0,.023,gold);
     cyl(p*.831,12.161,0,.025,.112,.467,amber,base,7)
    }
    face([[-.776,13.247],[.776,13.247],[.738,4.978],[0,3.761],[-.738,4.978]],0,navy,base,.041);
    panel(0,9.391,.031,1.219,7.202,blue);
    for(const p of both){
     box(p*.717,9.485,.069,.037,7.66,.048,foil);
     beam(p*.722,5.01,.064,0,3.789,.064,.037,foil);
     beam(p*.681,5.426,.069,0,4.272,.069,.041,turq)
    }
    gem(0,5.281,.112,.311,.531,amber,unlit);
    beam(0,3.87,0,0,3.153,0,.035,gold);cyl(0,3.122,0,.079,.155,.377,foil);
    for(let i=-2;i<=2;i++)cyl(i*.047,2.808,0,.028,.01,.394,amber,base,5)
   })
  }
 }
 // The sky vault lies behind a twelve-leaf diaphragm.
 function band(a,b,r,R,z,c,m=base,n=10){
  const arr=[],back=[];
  for(let i=0;i<=n;i++){
   const u=a+(b-a)*i/n;
   arr.push([sin(u)*r,cos(u)*r]);back.push([sin(u)*R,cos(u)*R])
  }
  face(arr.concat(back.reverse()),z,c,m)
 }
 function frame(){
  coin(0,0,-3.231,5.476,.542,ink,base,72);
  coin(0,0,-2.917,4.044,.123,navy,base,72);
  coin(0,0,-2.795,3.975,.087,violet,base,72);
  for(let j=0;j<11;j++)ring(0,0,-2.681+.189*j,3.912,.12,j%2?navy:gold,base,0,0,0,80);
  for(const [r,z,d,c] of [[5.242,-1.725,.322,navy],[5.239,-1.259,.234,bronze],[5.224,-.989,.207,gold],[4.827,-.847,.243,lapis],[4.854,-.557,.143,bronze],[4.37,-.423,.115,gold]]){
   ring(0,0,z,r,d,c,base,0,0,0,96)
  }
  for(let j=0;j<5;j++)band(j*TAU/5,(j+1)*TAU/5,3.72,5.165,-.392,navy,base,26);
  for(const [r,w,c] of [[5.117,.082,foil],[4.904,.039,bronze],[4.612,.061,gold],[4.467,.045,foil],[3.83,.074,gold],[3.748,.033,fire]]){
   ring(0,0,-.297,r,w,c,c===fire?unlit:base,0,0,0,96)
  }
  spokes(72,i=>{
   box(0,4.975,-.361,.065,.202,.129,i%2?gold:bronze);
   gem(0,4.747,-.328,.088,.104,i%3?gold:turq);
   if(i%3===0){
    box(0,5.342,-.739,.329,.379,.372,bronze);
    box(0,5.311,-.472,.209,.348,.184,foil)
   }
  });
  spokes(12,i=>{
   face([[-.128,4.147],[-.327,4.761],[0,5.462],[.327,4.761],[.128,4.147]],-.275,bronze,base,.119);
   gem(0,4.769,-.139,.282,.554,foil);
   gem(0,4.769,-.127,.201,.376,i%3?blue:turq);
   gem(0,4.769,-.118,.11,.221,i%3?turq:mint,unlit)
  })
 }
 function shutter(){
  const w=PI/12;
  face([[0,-.002],[-1.038,3.847],[1.038,3.847]],-.662,lapis,base,.081);
  face([[0,.31],[-.851,3.421],[0,3.681],[.851,3.421]],-.576,blue);
  face([[0,.739],[-.672,3.162],[0,2.691],[.672,3.162]],-.566,navy);
  face([[0,.188],[-.232,1.424],[0,2.81],[.232,1.424]],-.554,bronze);
  gem(0,1.477,-.547,.192,1.239,foil);
  gem(0,1.577,-.541,.116,.632,turq);
  for(const s of both){
   face([[s*.847,3.327],[s*.196,2.636],[s*.362,1.549]],-.562,cobalt);
   face([[s*.808,3.2],[s*.268,2.595],[s*.295,2.285]],-.551,turq);
  }
  beam(0,0,-.521,.993,3.726,-.521,.029,gold,base,5,.078);
  for(const [a,b,c] of [[3.626,3.715,foil],[3.41,3.471,gold],[2.668,2.715,gold],[1.394,1.434,bronze],[.809,.894,foil]])band(-w,w,a,b,-.447,c);
  gem(0,3.028,-.418,.238,.332,gold);
  gem(0,3.028,-.409,.171,.227,turq);
  for(const s of both){
   gem(s*.387,2.992,-.419,.085,.167,foil);
   gem(s*.587,2.96,-.422,.054,.102,foil)
  }
 }
 function clasp(){
  coin(0,0,-.389,.942,.162,bronze);
  coin(0,0,-.279,.797,.081,navy);
  ring(0,0,-.206,.781,.047,foil);
  spokes(8,i=>{
   gem(0,.928,-.18,i%2?.104:.157,i%2?.284:.42,gold);
   gem(0,.937,-.167,.064,.183,turq,unlit)
  });
  orb(0,0,-.344,.592,.592,.331,turq,flat,1);
  gem(0,0,-.008,.265,.554,mint,unlit);
  gem(0,0,-.004,.14,.289,ivory,unlit)
 }
 function coronagraph(){
  spokes(60,j=>{
   const h=3.032+.491*cos(5.31*j);
   face([[-.067,1.172],[0,h],[.067,1.172]],0,j%3?0xf39a30:0xffdc82,unlit);
   if(j%3===0)gem(0,h+.114,.043,.032,.066,fire,unlit)
  });
  for(const [r,w,c] of [[1.94,.023,amber],[2.028,.018,fire],[2.432,.008,fire],[3.289,.015,amber],[3.574,.022,foil]]){
   ring(0,0,.033,r,w,c,unlit,0,0,0,80)
  }
 }
 function solarMaterial(clock){
  // Advected solar granulation on the actual curved surface.
  return new T.ShaderMaterial({uniforms:{time:clock},
   vertexShader:`
   varying vec3 sphere;
   varying vec3 gaze;
   varying vec3 viewNormal;
   void main() {
    sphere=normal;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    gaze=-mv.xyz;
    viewNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*mv;
   }`,
   fragmentShader:`
   uniform float time;
   varying vec3 sphere;
   varying vec3 gaze;
   varying vec3 viewNormal;
   float rand3(vec3 p){
    p=fract(p*vec3(.119,.126,.137));
    p+=dot(p,p.yzx+23.347);
    return fract((p.x+p.y)*p.z);
   }
   float clouds(vec3 p){
    vec3 i=floor(p),v=fract(p);
    v=v*v*(3.-2.*v);
    return mix(mix(mix(rand3(i),rand3(i+vec3(1,0,0)),v.x),
                   mix(rand3(i+vec3(0,1,0)),rand3(i+vec3(1,1,0)),v.x),v.y),
               mix(mix(rand3(i+vec3(0,0,1)),rand3(i+vec3(1,0,1)),v.x),
                   mix(rand3(i+vec3(0,1,1)),rand3(i+vec3(1,1,1)),v.x),v.y),v.z);
   }
   void main(){
    vec3 p=normalize(sphere)*4.3;
    p.x+=sin(p.y*2.3+time*.21)*.24;
    float u=clouds(p+time*.14);
    vec3 s=p*2.4+u*1.98;
    float a=.5*u+.26*clouds(s)+.15*clouds(s*2.4-time*.23)+.09*clouds(s*6.8);
    vec3 c=mix(vec3(.8,.053,.002),vec3(1.,.46,.021),smoothstep(.21,.53,a));
    c=mix(c,vec3(1.,1.,.69),smoothstep(.51,.72,a));
    float rim=pow(1.-max(dot(normalize(gaze),normalize(viewNormal)),0.),2.);
    gl_FragColor=vec4(mix(c,vec3(1.,.96,.62),rim),1.);
    #include <colorspace_fragment>
   }`
  })
 }
 const origin=new T.Group();origin.name='時砂遺庭・日輪聖殿';scene.add(origin);
 origin.position.set(0,10,-31.4);
 // Glow sprites inherit the batch transform when created.
 batch('雙守神的塔門',()=>at(0,4.2,-31.4,0,()=>{
  for(const s of both)pylon(s);
  arch();banners()
 }));
 batch('太陽聖壇',frame,origin);
 const dial=batch('黃道環',()=>{
  spokes(48,i=>{
   const a=i%4;
   box(0,4.148,0,a?.049:.094,a?.238:.46,.039,a?foil:gold);
   if(a===2){
    gem(0,4.119,.039,.152,.261,bronze);
    gem(0,4.119,.046,.113,.184,mint,unlit)
   }
  });
  for(const r of [3.927,4.357])ring(0,0,0,r,.019,gold,base,0,0,0,88)
 },origin,false);
 dial.position.z=-.278;
 const rotor=new T.Group();origin.add(rotor);
 const templ=batch('日蝕鍵',shutter,rotor,false);
 const petals=[];
 for(let i=0;i<12;i++){
  const petal=i===0?templ:templ.clone();
  if(i)rotor.add(petal);
  petal.rotation.z=i*TAU/12;
  petals.push(petal)
 }
 const seal=batch('光束之心',clasp,origin,false);
 const corona=batch('旭日芒',coronagraph,origin,false);
 const clock={value:0};
 const star=new T.Mesh(new T.SphereGeometry(1.78,52,32),solarMaterial(clock));
 star.name='不落太陽';star.position.z=-2.46;origin.add(star);
 corona.position.z=-2.57;
 const satellites=[];
 const cosmos=new T.Group();origin.add(cosmos);
 cosmos.scale.z=.472;
 cosmos.position.z=-1.119;
 for(let i=0;i<3;i++){
  const r=2.478+i*.427;
  const plane=batch('鐫金天軌',()=>{
   ring(0,0,0,r,.016,i===1?turq:foil,unlit,0,0,0,88);
   spokes(24,j=>{orb(0,r,0,.036,.036,.036,j%6===0?fire:gold,unlit)});
  },cosmos,false);
  plane.position.z=-2.281;
  plane.rotation.set(.473+i*.162,0,i*TAU/3,'ZXY');
  const world=batch('日晷行星',()=>{
   const size=[.227,.161,.274][i];
   orb(r,0,0,size,size,size,[turq,0xff9963,blue][i],flat,1);
   ring(r,0,0,size*1.052,.017,foil,unlit,0,0,0,24);
   if(i===2)ring(r,0,0,size*1.55,.028,fire,unlit,1.039,.251,.387,32)
  },plane,false);
  satellites.push(world)
 }
 const lens=glow(0,10,-31.4,3.349,mint,.54);
 const radiance=glow(0,10,-31.47,12.678,amber,0);
 const stardust=batch('星砂',()=>{
  for(let i=0;i<156;i++){
   const a=i*2.39996,r=1.883+1.716*((.618033*i*3.117)%1);
   const u=i%9===0?.039:.012;
   orb(r*sin(a),r*cos(a),-.933+.264*sin(i),u,u,u,i%4?fire:mint,unlit)
  }
 },origin,false);
 const talismans=batch('甦醒的聖甲',()=>{
  for(const s of both)at(s*14.79,4.2,-33.848,-.12*s,()=>{
   for(const p of both)beam(p*.072,4.892,1.581,p*.372,4.892,1.581,.133,amber,unlit,6,.009);
   gem(0,4.892,1.709,.193,.38,fire,unlit);
   ring(0,4.892,1.743,.474,.016,fire,unlit,0,0,0,24);
   box(0,3.51,1.721,.068,1.877,.033,fire,unlit);
   box(0,4.335,1.721,1.506,.059,.033,fire,unlit);
   for(let j=-6;j<=6;j++)gem(j*.328,.859,1.69,.053,.172,fire,unlit)
  })
 },scene,false);
 const aureole=batch('日珥',()=>{
  for(let i=0;i<7;i++)at(0,0,0,0,()=>{
   ring(0,1.557,0,.342+.347*sin(i*1.751)**2,.036,i%2?amber:fire,unlit,0,0,0,32)
  },1,0,i*2.414)
 },origin,false);
 aureole.position.z=-2.121;
 function animate(t,open){
  const u=clamp(open,0,1),k=u*u*(3-2*u);
  clock.value=t;
  for(let i=0;i<torches.length;i++)torches[i].material.opacity=.784+.087*sin(8.47*t+i)+.046*cos(17.11*t+3*i);
  for(const eye of eyes)eye.material.opacity=.334+.086*sin(1.756*t)+k*.532;
  for(let i=0;i<sources.length;i++)sources[i].material.opacity=(i%2?.415:.037)+k*(.632+.116*cos(1.889*t));
  talismans.visible=k>.57;
  stardust.visible=k>.12;stardust.rotation.z=t*.149;
  const a=clamp(k*4,0,1),b=clamp((k-.129)/.871,0,1);
  seal.visible=a<1;seal.scale.set(1-a,1-a,1);seal.rotation.z=t*.165+2.7*a;
  lens.visible=a<1;lens.material.opacity=(.472+.098*sin(3*t))*(1-a);
  dial.rotation.z=t*.053-k*2.77;
  rotor.rotation.z=.041*t+.881*k;
  rotor.visible=b<1;
  for(const petal of petals){
   const phase=petal.rotation.z,d=3.883*b;
   petal.position.set(-d*sin(phase),d*cos(phase),0);
   petal.scale.set(1,1-.792*b,1)
  }
  star.visible=corona.visible=aureole.visible=k>.12;
  for(let i=0;i<3;i++){
   satellites[i].parent.visible=star.visible;
   satellites[i].rotation.z=t*(.479-.084*i)+2.093*i
  }
  star.rotation.y=.114*t;corona.rotation.z=-.069*t;
  aureole.rotation.z=.127*t;
  aureole.scale.setScalar(1+.068*sin(2*t));
  radiance.visible=b>0;radiance.material.opacity=b*(.579+.033*sin(1.727*t));
 }
 animate(0,0);
 return {animate}
}
