'use strict';
// The moon door in the dormitory and the door in the apartment are a matched pair.
function cloudDoor(api,inside=false){
 const deep=0x1a2844,blue=0x2c5266,rose=0x9c5766,wood=0x512e3f;
 const x=inside?0:-7.595,z=inside?7.608:0,a=inside?PI:PI/2,sc=inside?1.28:1;
 const name=inside?'星絨宿舍':'雲眠小築';
 const map=paint(512,512,(c,w,h)=>{
  const g=c.createRadialGradient(243,220,15,256,256,262);
  g.addColorStop(0,'#ab8abe');g.addColorStop(.48,'#55467a');g.addColorStop(1,'#243a5d');
  c.beginPath();c.arc(256,256,254,0,TAU);c.fillStyle=g;c.fill();
  for(let i=0;i<92;i++){const t=i*9.35,r=rand(64,224);compassStar(c,256+r*Math.cos(t),256+r*Math.sin(t),rand(1,7),4,'#ffe8ad')}
  crest(c,256,256,231);strokeCircle(c,256,256,232,'#ffbb6e',5)
 });
 const pane=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.5});
 batch('雲帷之門',()=>at(x,0,z,a,()=>{
  box(0,1.54,-.164,1.878,3.075,.22,deep);
  cyl(0,3.063,-.149,.944,.944,.237,deep,base,36,PI/2);
  for(let j=0;j<10;j++){
   const u=(j-4.5)*.171,top=2.962+Math.sqrt(.87*.87-u*u);
   box(u,top*.5,-.055,.165,top,.145,j%2?blue:0x274961)
  }
  for(const s of [-1,1]){
   box(s*.947,1.471,0,.143,2.958,.28,wood);
   box(s*.934,1.494,.149,.064,2.976,.047,golden);
   for(const y of [.133,.341,2.814,2.977]){
    box(s*.947,y,0,.224,.089,.329,golden)
   }
   for(const h of [.54,1.81]){
    box(s*.49,h,.034,.777,.074,.05,wood);
    for(let j=1;j<5;j++)orb(s*j*.189,h,.062,.026,.03,.019,lightGold)
   }
   box(s*.154,1.255,.036,.138,.138,.052,golden,base,0,0,PI/4);
   ring(s*.154,1.183,.095,.071,.015,lightGold,base,0,0,0,18);
   for(let j=0;j<11;j++){
    const u=s*(.77+.126*Math.cos(j*.83)),y=.152+j*.238;
    orb(u,y,.163,.074,.107,.075,j%2?0x4b967b:0x267069,flat,1);
    if(!(j%3))orb(u,y+.06,.221,.079,.074,.071,rose,flat,1)
   }
  }
  for(const [r,t,m] of [[.939,.103,wood],[.992,.021,lightGold],[.877,.031,golden]]){
   for(let i=0;i<32;i++){
    const u=PI*i/32,v=PI*(i+1)/32;
    beam(r*Math.cos(u),3+r*Math.sin(u),.088,r*Math.cos(v),3+r*Math.sin(v),.088,t,m)
   }
  }
  plane(0,2.677,.111,1.33,1.33,0xffffff,pane);
  ring(0,2.677,.114,.668,.044,golden);
  box(0,3.697,.164,1.56,.402,.088,deep);
  plane(0,3.697,.224,1.522,.366,0xffffff,brassSign(name));
  glow(0,2.718,.238,2.04,0x9ea6ff,.57);
  pool(0,.009,.272,3.4,0xffc26c)
 },sc));
 if(inside){
  wall(0,7.721,2.65,.55,5.1);
  api.portal(0,7.034,'dorm',2.11,[-4.881,0,-PI/2,.043])
 }else{
  wall(x,0,.397,2.074,4.083);
  api.portal(-6.742,0,'haven',2.21)
 }
}
function buildCloudHome(api){
 const wine=0x562942,walnut=0x3b2438,cocoa=0x733946,amber=0xd5904c,bronze=0x97534b,glint=0xffcb79;
 const blue=0x233253,teal=0x196679,cream=0xffebbe,sides=[-1,1];
 const textile=(map,extra={})=>new T.MeshBasicMaterial({map,vertexColors:true,...extra});
 // Build a seamless herringbone floor and embroidered rug for the reading nook.
 const parquet=mat({map:paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#472735';c.fillRect(0,0,w,h);
  for(let j=0;j<2;j++){
   for(let i=0;i<16;i++){
    const x=(i+4*j)%16*64,y=(i-4*j+16)%16*64;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
     const sx=x+w*u,sy=y+h*v;
     if(sx<-380||sx>w||sy<-320||sy>h+192)continue;
     for(let step=0;step<2;step++){
      c.save();c.translate(sx+step*320,sy-step*192);c.rotate(step*PI/2);
      c.fillStyle=pick(['#9c5a40','#a26049','#935244','#8c4b41','#995840','#8f5046']);
      c.fillRect(1,1,254,62);c.fillStyle='#f6b8694d';c.fillRect(2,2,252,2);
      for(let k=0;k<14;k++){
       const yy=rand(5,59);
       c.strokeStyle=pick(['#44122930','#ffb77721']);c.lineWidth=rand(.8,2.7);
       c.beginPath();c.moveTo(3,yy);c.quadraticCurveTo(rand(32,218),yy+rand(-9,9),254,yy);c.stroke()
      }
      c.restore()
     }
    }
   }
  }
 })});
 // A single woven picture for the balcony room. Cotton sits on a cloud
 // fishing for the star which will light the little lamp on the sill.
 const carpet=paint(1024,1024,(c,w,h)=>{
  c.translate(w/2,h/2);
  const oval=(x,y,u,v,a,col)=>{c.beginPath();c.ellipse(x,y,u,v,a,0,TAU);c.fillStyle=col;c.fill()};
  const patch=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};
  const sky=c.createLinearGradient(0,-405,0,413);
  for(const [y,col] of [[0,'#192343'],[.51,'#284862'],[1,'#90455e']])sky.addColorStop(y,col);
  oval(0,0,503,503,0,'#362338');oval(0,0,491,491,0,'#752740');oval(0,0,420,420,0,'#142841');oval(0,0,392,392,0,sky);
  for(const [r,width] of [[488,4],[479,2],[423,5],[405,2]])strokeCircle(c,0,0,r,'#e6a160',width);
  for(let k=0;k<40;k++){
   c.rotate(PI/20);
   compassStar(c,0,452,k%2?11:22,k%2?4:8,k%2?'#d97059':'#f2b76c',.41);
   for(const side of sides)oval(side*24,452,7,4,0,'#f9b468')
  }
  for(const [x,y,r] of [[-293,-128,23],[-258,-202,8],[-40,-282,28],[56,-313,9],[238,-191,20],[293,-125,7],[131,-233,7],[93,-127,14],[324,53,15],[103,242,17],[-69,268,11],[-148,288,14]])compassStar(c,x,y,r,4,'#f8ce89',.318);
  patch('M-319 133 Q-319 65 -243 92 C-209 -23 -79 -11 -55 43 C24 16 79 66 73 115 Q128 125 133 156 Q95 241 -108 224 C-245 217 -323 192 -319 133','#696799');
  patch('M-319 133 Q-319 65 -243 92 C-209 -23 -79 -11 -55 43 C24 16 79 66 73 115 Q128 125 133 156 Q82 182 0 152 Q-81 219 -174 153 Q-279 184 -319 133','#f2b69a');
  for(const [x,y] of [[-130,124],[-34,125]])oval(x,y,41,22,0,'#f9dfb8');
  oval(-102,56,78,83,-.114,'#e4a585');oval(-81,47,62,76,0,'#fae5be');oval(-181,90,32,32,0,'#fff2d7');
  for(const [x,y,r] of [[-168,-159,-.57],[-92,-177,-.07]]){
   oval(x,y,29,93,r,'#ffe6b9');oval(x+4,y+2,13,69,r,'#d98581')
  }
  oval(-95,-56,100,82,0,'#ffe7bd');oval(-35,-57,9,14,0,'#35253b');
  oval(-37,-61,3,4,0,'#fffef7');oval(1,-44,7,6,0,'#995050');oval(-64,-32,16,10,0,'#dc8670');
  c.lineWidth=3;c.strokeStyle='#854449';c.stroke(new Path2D('M0 -42 Q -8 -16 -23 -32'));
  patch('M-174 -2 Q-108 27 -33 0 Q-26 18 -46 33 Q-109 63 -174 32 L-171 96 L-206 78 L-192 26 Z','#b63950');
  c.lineCap='round';c.strokeStyle='#d1985a';c.lineWidth=10;c.beginPath();c.moveTo(-68,101);c.quadraticCurveTo(153,-128,236,-60);c.stroke();
  c.lineWidth=3;c.strokeStyle='#f2ba72';c.beginPath();c.moveTo(236,-60);c.quadraticCurveTo(251,17,213,115);c.stroke();
  oval(-23,60,28,21,-.54,'#ffe2b1');compassStar(c,210,146,67,5,'#ffbc67',.52);compassStar(c,210,146,42,5,'#fff4bc',.62);
  c.strokeStyle='#cd8171';c.lineWidth=2;c.stroke(new Path2D('M-45 81 Q -24 82 -10 61 M-4 61 L -12 53 M-1 53 L-8 46'));
  for(const [x,y,r] of [[144,87,10],[277,163,14],[230,212,8]])compassStar(c,x,y,r,4,'#ffe593');
  for(let k=0;k<29000;k++){
   const x=Math.sin(k*732)*504,y=Math.cos(k*373)*504;
   if(x*x+y*y<249000){c.fillStyle=k%2?'#330c342d':'#ffd78430';c.fillRect(x,y,1.44,2.06)}
  }
 });
 const matRug=textile(carpet,{alphaTest:.55});
 const wallpaper=mat({map:paint(512,512,c=>{
  c.fillStyle='#29475e';c.fillRect(0,0,512,512);
  for(let i=0;i<8;i++){
   c.fillStyle='#cc9a6d14';c.fillRect(i*64,0,19,512);
   c.fillStyle='#6984a13d';c.fillRect(i*64+20,0,2,512)
  }
 })});
 const fabric=mat({side:T.DoubleSide});
 function fabricPanel(side,r,h,x,z,light){
  const width=.94,geom=new T.PlaneGeometry(1,1,42,32),pos=geom.attributes.position;
  for(let k=0;k<pos.count;k++){
   const u=pos.getX(k)+.5,v=pos.getY(k)+.5,sin=Math.sin(u*PI*12);
   const tied=Math.min(1,(v-.31)**2*4.18);
   const w=width*(.49+tied*1.5);
   pos.setXYZ(k,x+side*(r+.193-u*w),.046+v*h+.058*sin*(1-v),z+Math.cos(u*PI*12)*(.043+.099*tied)+.27*tied+.063*Math.sin(v*6.18))
  }
  geom.computeVertexNormals();
  b.emit(geom,matrix(0,0,0,1,1,1,0,0,0),light,fabric);geom.dispose();
  const u=x+side*(r-.057),y=.31*h;
  ring(u,y,z+.057,.295,.053,amber,base,PI/2);
  beam(u,y,z+.314,u+side*.101,y-.447,z+.411,.021,glint);
  cyl(u+side*.101,y-.484,z+.411,.029,.111,.224,amber,base,9);
  orb(u,y,z+.354,.089,.137,.089,0xff8180,unlit,1)
 }
 function chain(x0,y0,z0,x1,y1,z1,depth,n){
  let prev;
  for(let i=0;i<=n;i++){
   const f=i/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f-depth*4*f*(1-f),z=z0+(z1-z0)*f;
   if(prev)beam(...prev,x,y,z,.014,amber,base,5);
   prev=[x,y,z];
   if(i%2){
    const dy=i%4===1?.14:.24;
    beam(x,y,z,x,y-dy,z,.011,glint);
    orb(x,y-dy,z,.056,.094,.056,i%4===1?0xffdc81:0xffa678,unlit,1);
    plane(x,y-dy,z,.67,.67,0xff9e4e,litMat)
   }
  }
 }
 function windowBay(x,r,y,h,door=false,offset=0){
  const pts=arc(r,h);
  // Arched spandrel with a clear opening through to the cloud garden.
  const ceiling=a=>11.65-Math.abs(x+a-offset)*.568;
  at(x,y,-8.12,0,()=>{
   for(let i=1;i<pts.length;i++){
    const [l,u]=pts[i-1],[p,v]=pts[i];
    face([[l,u],[p,v],[p,ceiling(p)-y],[l,ceiling(l)-y]],-.041,blue,base,.183)
   }
   if(y)box(0,-y*.5,0,r*2,y,.415,blue);
   for(const [w,t,col,d] of [[r,.16,walnut,.143],[r+.182,.063,amber,.176],[r-.132,.046,glint,.181],[r-.093,.037,bronze,-.063]])arch(0,0,d,w,h,t,col);
   for(const s of sides){
    const u=s*(r-.071);
    for(const yy of [.116,.279,h-.057])box(u,yy,.188,.444,.098,.442,amber);
    beam(0,h+r*1.25,.073,s*r,h,.073,.032,glint);
    if(!door){
     box(s*r*.36,h*.499,.12,.079,h,.119,walnut);
     box(s*r*.36,h*.499,.186,.024,h,.025,amber)
    }
   }
   if(!door){
    box(0,0,.034,2*r+.231,.206,.655,walnut);
    for(const dy of [.541,h])box(0,dy,.114,2*r,.078,.09,amber)
   }
   ring(0,h+.74*r,.12,r*.316,.048,amber,base,0,0,0,36);
   ring(0,h+.74*r,.127,r*.29,.016,glint,unlit,0,0,0,36);
   for(let j=0;j<8;j++){
    const t=j*TAU/8;orb(.307*r*Math.sin(t),h+.74*r+.307*r*Math.cos(t),.142,.052,.081,.05,cream,unlit)
   }
  });
  if(!door&&!offset)wall(x,-8,2*r,.32,8)
 }
 function lantern(x,y,z,h,s){
  at(x,y,z,0,()=>{
   beam(0,.91,0,0,h/s,0,.025,amber);
   for(const d of [-1,1]){
    cyl(0,.459*d,0,.318,.316,.071,walnut,base,8);
    cyl(0,.52*d,0,.261,.258,.057,glint,base,8);
    cyl(0,.657*d,0,d===1?.059:.301,d===1?.301:.059,.236,amber,base,8);
    orb(0,d*.842,0,.093,.109,.091,amber,base,1)
   }
   cyl(0,0,0,.286,.286,.853,0xffde8f,unlit,8);
   for(let i=0;i<8;i++)at(0,0,0,TAU*i/8,()=>{
    box(0,0,.285,.033,.877,.04,walnut);
    box(0,0,.309,.113,.113,.025,amber,base,0,0,PI/4)
   });
   glow(0,0,0,2.646,0xffad52,.67)
  },s)
 }
 function bouquet(x,y,z,s,wide=false){
  at(x,y,z,0,()=>{
   cyl(0,.33,0,.441,.31,.577,0x9d5950,base,12);
   for(const h of [.086,.47,.638])cyl(0,h,0,.34+h*.23,.33+h*.23,.052,amber,base,12);
   cyl(0,.639,0,.438,.444,.044,walnut);
   for(let i=0;i<19;i++){
    const a=i*2.4+rand(-.26,.26),r=rand(.25,.75)*(wide?1.149:1),h=rand(.821,1.561)+(.75-r)*.56;
    const u=Math.sin(a)*r,v=Math.cos(a)*r;
    beam(0,.609,0,u,h,v,.023,0x386342,base,5,.011);
    for(let j=0;j<2;j++){
     const f=.6+j*.21;
     at(u*f,.6+(h-.6)*f,v*f,a+j*.37,()=>orb(0,0,.057,.133,.068,.259,pick([0x409270,0x315e64,0x699962,0x4d837d]),flat,1),1,-.45)
    }
    if(i%2)continue;
    const flower=pick([0xff957a,0xe55d76,0xffb5a0,0xda889d,0xe8bd86]);
    at(u,h,v,a,()=>{
     for(let j=0;j<6;j++)at(0,0,0,j*TAU/6,()=>orb(0,0,.096,.098,.056,.116,flower,flat),1,-.39);
     orb(0,.081,0,.082,.072,.084,0xffd58c,unlit,1)
    },rand(.68,1.04),.55)
   }
  },s)
 }
 // A window seat, a book left face up and the reader's woollen throw.
 function windowSeat(){
  const berry=0x952f4c,lagoon=0x23706c;
  const pillow=(x,y,z,w,h,d,col,a=0,r=0)=>b.emit(roundIco,matrix(x,y,z,w,h,d,r,0,a),col,base);
  shadow(0,.013,0,4.12,2.19);
  for(const s of sides){
   for(const v of sides)cyl(1.29*s,.25,.377*v,.117,.072,.482,walnut,base,7);
   box(1.505*s,.732,0,.121,.661,1.144,cocoa);
   box(1.505*s,1.071,0,.203,.103,1.225,amber)
  }
  box(0,.438,0,3.163,.209,1.17,walnut);
  box(0,.512,0,3.26,.057,1.194,amber);
  box(0,.645,0,2.924,.209,1.133,lagoon);
  pillow(0,.718,0,1.569,.146,.617,lagoon);
  pillow(-.96,1.091,-.125,.508,.476,.286,0xe78068,.41,-.24);
  pillow(-.436,.993,-.271,.486,.328,.22,0xffca85,-.14,-.217);
  for(const s of sides)orb(-.961+s*.205,1.111,.117,.037,.037,.034,0xffc788,base,1);
  at(-.96,1.111,.179,0,()=>{
   face([[0,-.154],[.026,-.031],[.104,0],[.026,.031],[0,.154],[-.026,.031],[-.104,0],[-.026,-.031]],0,cream)
  },1,-.212);
  box(.903,.827,.052,.73,.097,1.113,berry);
  box(.903,.539,.603,.734,.668,.054,berry);
  for(let i=-4;i<=4;i++){
   beam(.903+i*.079,.224,.61,.903+i*.082,.111,.64,.017,cream,base,4)
  }
  for(const x of [.597,.661,1.146,1.21]){
   box(x,.879,.052,.029,.01,1.112,amber);
   box(x,.546,.633,.029,.662,.008,amber)
  }
  for(const y of [.282,.357])box(.903,y,.64,.734,.037,.011,cream);
  at(.057,.869,.202,.339,()=>{
   for(const s of sides)at(0,0,0,0,()=>{
    box(s*.207,0,0,.421,.036,.555,blue);box(s*.204,.048,0,.393,.081,.521,cream);
    for(let j=0;j<6;j++)box(s*.207,.091,j*.047-.077,.296,.005,.009,0xbd8260);
    box(s*.197,.092,-.171,.183,.006,.016,berry)
   },1,0,.133*s);
   box(.036,.095,.216,.043,.012,.305,berry);box(.036,-.042,.367,.043,.276,.02,berry)
  });
  for(const side of sides)at(-.276+side*.194,0,.933,.211+side*.251,()=>{
   pillow(0,.064,0,.16,.068,.31,walnut);
   pillow(0,.114,.008,.163,.072,.306,0xf6bc94);
   pillow(0,.17,-.101,.177,.126,.241,berry);
   pillow(0,.155,.117,.103,.033,.134,wine);
   orb(0,.29,-.089,.084,.077,.081,cream,base,1)
  })
 }
 batch('雲眠小築・雙坡木屋',()=>{
  at(-5.46,0,-6.844,-.074,windowSeat);
  wall(-5.46,-6.844,3.28,1.267,1.183);
  box(0,-.253,0,18.32,.49,16.35,0xffffff,parquet);
  plane(0,.018,-.17,7.62,7.62,0xffffff,matRug,0,-PI/2);
  for(const s of sides){
   box(s*9.17,3.493,0,.332,7,16.471,0xffffff,wallpaper);
   wall(s*9.17,0,.334,16.556,12);
   for(let i=0;i<19;i++)box(s*8.993,.762,-7.65+i*.85,.111,1.521,.828,i%2?walnut:wine);
   for(const y of [.124,1.557,5.98,6.245]){
    box(s*8.941,y,0,.196,.174,16.34,walnut);
    box(s*8.827,y+.01,0,.044,.049,16.32,amber)
   }
   box(s*4.759,9.041,0,10.963,.412,16.959,0x20324c,base,0,0,s*-.517);
   for(let k=0;k<21;k++){
    const dx=.21+k*.434;
    box(s*dx,11.481-dx*.568,0,.448,.16,16.704,k%2?0x314568:0x293f5f,base,0,0,-.517*s);
    if(k%5===2)box(s*dx,11.35-dx*.568,0,.067,.06,16.54,amber,base,0,0,-.517*s)
   }
   for(const z of [-7.82,-4.547,0,4.312,7.82]){
    beam(0,11.292,z,s*9.037,6.159,z,.23,walnut,base,8);
    beam(0,11.066,z,s*9.019,5.942,z,.054,glint);
    beam(s*8.854,4.996,z,s*5.022,8.266,z,.156,walnut,base,8);
    beam(s*6.538,7.024,z,s*6.538,7.652,z,.088,amber);
    beam(s*2.86,9.469,z,s*2.86,9.832,z,.111,amber);
    if(z!==0){
     box(s*8.809,3.147,z,.358,6.293,.349,walnut);
     for(const h of [.335,1.48,5.747])box(s*8.821,h,z,.41,.085,.431,amber);
     if(Math.abs(z)<7)lantern(s*7.007,4.672,z,2.608,.619)
    }
   }
   for(const x of [3.386,8.874]){
    const top=11.659-x*.563;
    box(s*x,top*.5,-8.097,x>8?.62:.322,top,.526,blue)
   }
   column(3.511*s,0,-7.891,6.94,.241);
   for(const y of [.53,3.47,5.47]){
    cyl(3.511*s,y,-7.891,.318,.318,.069,glint,base,10)
   }
   windowBay(s*6.101,2.481,.744,2.646);
   fabricPanel(s,3.594,5.811,0,-7.451,s===1?0xcc7385:0xc97284);
   chain(0,8.882,-7.46,s*3.705,5.916,-7.46,.342,14);
   chain(s*3.703,5.92,-7.46,s*8.456,5.503,-7.46,.777,14);
   chain(s*4.314,8.72,-7.883,s*4.314,8.72,.04,1.973,20);
   chain(s*4.314,8.72,.04,s*4.314,8.72,7.827,1.973,20);
   lantern(s*3.657,4.493,-7.076,1.891,.689);
   bouquet(7.637*s,0,-6.609,1.119);
   obstacle(7.637*s,-6.609,.617,2.17);
   pool(3.573*s,.012,-7.351,3.175,0xffb85e)
  }
  box(0,11.229,0,.549,.557,16.989,walnut);
  box(0,10.947,0,.213,.071,16.981,glint);
  windowBay(0,3.511,0,4.015,true);
  for(const s of sides){
   obstacle(3.48*s,-7.715,.464,6.88);
   wall(s*3.655,-7.434,1.298,.671,6.107);
   at(5.871*s,0,0,PI,()=>{
    windowBay(0,2.044,1.659,2.418,false,5.871*s);
   });
   for(const [x,w] of [[1.954,3.897],[8.528,1.219]]){
    const hh=11.748-x*.568;
    box(s*x,hh*.5,8.178,w,hh,.376,0xffffff,wallpaper);
    face([[x-w*.5,hh],[x-w*.5,hh+.568*w*.5],[x+w*.5,hh]].map(([a,b])=>[s*a,b]),7.944,blue,base,.29)
   }
   
   for(const x of [3.729,8.197]){
    column(s*x,.02,7.682,6.55,.227)
   }
   for(const y of [.097,1.047,6.237]){
    box(4.52*s,y,7.794,9.02,.184,.249,walnut);
    box(4.52*s,y,7.641,9.02,.045,.035,glint)
   }
   lantern(2.779*s,3.662,7.18,5.876,.693);
   bouquet(2.416*s,0,6.873,1.074);obstacle(s*2.416,6.873,.536,1.991);
   chain(0,7.221,7.38,8.042*s,6.31,7.38,.939,22)
  }
  wall(0,8.123,18.28,.382,12);
  ring(0,7.818,7.665,1.31,.064,amber);
  plane(0,7.818,7.625,2.51,2.51,0xffffff,rose,PI);
  for(const x of [-3.03,3.03]){
   chain(x,8.792,-7.034,x,8.791,7.32,1.326,36)
  }
 });
 // A moving chandelier of filigreed astrolabe rings.
 const lanternWheel=batch('七盞小行星',()=>{
  for(let i=0;i<7;i++){
   const a=i*TAU/7,x=1.678*Math.cos(a),z=1.678*Math.sin(a),y=i%2?.39:-.11;
   beam(x,.36,z,0,2.61,0,.021,amber);
   beam(x,.33,z,x,y-.446,z,.016,glint);
   orb(x,y-.551,z,.106,.172,.106,0xffce81,unlit,1);
   ring(x,y-.55,z,.226,.017,glint,base,0,-a+PI/2,0,24);
   beam(x,y-.711,z,x,y-.933,z,.011,amber);
   orb(x,y-.97,z,.055,.097,.055,0xffe4a3,unlit)
  }
  ring(0,.369,0,1.685,.046,amber,base,PI/2);
  for(const s of sides)ring(0,.119,0,1.21,.029,glint,base,1.05,s*.94);
  beam(0,.117,0,0,4.651,0,.053,amber);
  orb(0,0,0,.497,.492,.49,0xffebae,unlit,1)
 },scene,false);
 lanternWheel.position.set(0,6.5,.47);
 api.tick(t=>lanternWheel.rotation.y=t*.133);
 glow(0,6.497,.47,5.449,0xffb047,.82);
 const warm=new T.PointLight(0xffba83,12.32,15,1.73);warm.position.set(-.36,4.145,1.57);scene.add(warm);
 const ice=new T.PointLight(0x91baff,11.23,14,1.65);ice.position.set(0,3.652,-8.752);scene.add(ice);
 cloudDoor(api,true);
 buildBalcony();
 function buildBalcony(){
  function railing(ax,az,bx,bz,count){
   const len=Math.hypot(bx-ax,bz-az),theta=Math.atan2(az-bz,bx-ax);
   at(ax,0,az,theta,()=>{
    for(const h of [.107,1.036,1.126]){
     box(len*.5,h,0,len,.095,.168,h>1.07?glint:walnut)
    }
    for(let j=0;j<=count;j++){
     const x=j*len/count;
     box(x,.562,0,.051,1.104,.056,walnut);
     box(x,.576,0,.133,.133,.071,amber,base,0,0,PI/4);
     if(j<count){
      const u=.5*len/count;
      for(const s of [-1,1]){
       beam(x+u,.544,0,x+u+s*u,.179,0,.021,amber);
       beam(x+u,.544,0,x+u+s*u,.957,0,.021,amber)
      }
     }
    }
   })
  }
  batch('垂月露臺與玫瑰花欄',()=>{
   box(0,-.412,-12.539,13.659,.763,9.112,0x35465d);
   for(let i=0;i<14;i++)for(let j=0;j<10;j++){
    box((i-6.5)*.964,-.055,-8.506-j*.891,.958,.099,.888,(i+j)%2?0x65769a:0x7389a4)
   }
   for(const r of [1.994,2.083,2.336,3.935,4.003])ring(0,.013,-12.292,r,.014,0xfdd897,unlit,PI/2,0,0,72);
   for(let i=0;i<12;i++)at(0,0,-12.292,i*PI/6,()=>{
    box(0,.016,2.196,.194,.018,.194,0xfdd48d,unlit,PI/4);
    beam(0,.014,2.521,0,.014,3.713,.012,0xe3ae62);
    for(const s of sides)beam(0,.014,3.713,s*.154,.014,3.282,.015,0xe3ae62)
   });
   for(const s of sides){
    wall(s*6.688,-12.499,.219,9.153,1.216);
    railing(6.689*s,-8.025,6.689*s,-16.864,14);
    for(const z of [-11.364,-16.872]){
     const x=s*6.634;
     column(x,0,z,1.354,.164);lamp(x,1.331,z,.615,false);
     pool(x,.014,z,3.016,0xe69c89);obstacle(x,z,.256,2.114)
    }
    for(const z of [-9.387,-10.673,-14.646,-15.862]){
     bouquet(s*6.045,0,z,.822);obstacle(s*6.045,z,.442,1.58)
    }
    for(const x of [4.314,5.405]){
     bouquet(s*x,0,-16.201,.713);obstacle(s*x,-16.201,.427,1.392)
    }
    for(const x of [3.42]){
     column(x*s,0,-16.859,1.463,.185);
     lamp(x*s,1.392,-16.859,.651,false);
     obstacle(x*s,-16.859,.265,2.322)
    }
   }
   wall(0,-16.879,13.789,.241,1.198);
   railing(-6.699,-16.869,6.699,-16.869,22)
  })
 }
 if(typeof buildCloudSky==='function')buildCloudSky(api);
 if(typeof buildCloudBed==='function')buildCloudBed(api);
 if(typeof buildCloudDesk==='function')buildCloudDesk(api);
 if(typeof cloudKeepsakes==='function')cloudKeepsakes(api);
 if(typeof buildMoonHare==='function')buildMoonHare(api)
}
registerZone({id:'haven',name:'雲眠小築',spawn:[0,4.36,0,-.084],
 viewpoints:{
  moonflight:[-2.297,-14.332,-.061,-.175],
  get cotton(){return camera.aspect<.88?[-2.904,.283,-1.442,-.125]:[-3.338,.227,-1.441,-.14]},
  // Meet the rabbit at the bell on a first visit, or at the cushion if invited.
  get yue(){return journal.state['haven/moonRabbit']?[.26,-12.03,-.068,-.092]:[-2.72,-11.06,camera.aspect<.88?.61:.42,-.10]}
 },
 paths:[[0,0,17.93,16.23],[0,-12.423,13.58,9.231]],
 fog:[0x373158,.0037],light:[0xffede6,1.814,0xcdacf3,0xffdda9,1.36],build:buildCloudHome
});

