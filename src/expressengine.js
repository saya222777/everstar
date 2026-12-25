'use strict';
function buildExpressEngine(api){
 // 黃銅星徽號. All geometry is in metres, +Z toward the buffer beam.
 const {sin,cos}=Math,S=[-1,1],half=PI/2,gauge=1.185,rail=-1.24;
 const peacock=0x087060,emerald=0x128878,pine=0x094348,petrol=0x122e39,marine=0x10324b;
 const cream=0xffefd2,lemon=0xffdd86,gold=0xe5a341,brass=0xbe762c,bronze=0x89482a,copper=0xd07540;
 const red=0xac2334,ruby=0xd3383e,wine=0x741c35,oxblood=0x461b2a,oak=0x864331;
 const steel=0x979aa6,silver=0xcecbba,soot=0x28283a,iron=0x393949,ink=0x151623,coal=0x191727;
 const ice=0x89ffef,ember=0xff9534;
 const lacquer=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:53,specular:0x55706d});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:43,specular:0xffdf92,emissive:0x2a1001});
 const alloy=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:21,specular:0x807f8a});
 const enamel=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:37,specular:0x6a484c});
 const lanterns=[];
 function lathe(x,y,z,r,w,c,m=metal,n=24){cyl(x,y,z,r,r,w,c,m,n)}
 function disk(x,y,z,r,w,c,m=metal,n=24){cyl(x,y,z,r,r,w,c,m,n,half)}
 function cross(x,y,z,r,w,c,m=metal,n=24){cyl(x,y,z,r,r,w,c,m,n,0,0,half)}
 function oval(x,y,z,w,h,d,c,m=metal,rx=0,ry=0,rz=0){
  const n=Math.max(w,h,d)>.285?23:12;
  const geo=cached('express-sphere'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.568)));
  b.emit(geo,matrix(x,y,z,w,h,d,rx,ry,rz),c,m)
 }
 function hoop(x,y,z,r,w,c,m=metal,n=23){ring(x,y,z,r,w,c,m,half,0,0,n)}
 function bolt(x,y,z,r=.042,c=gold,m=metal){disk(x,y,z,r,r*1.037,c,m,6)}
 function radial(n,fn,a=0){for(let j=0;j<n;j++)at(0,0,0,0,()=>fn(j),1,0,a+j*TAU/n)}
 function star(x,y,z,r,c=lemon,m=metal,n=8,d=0){
  const shape=[];
  for(let i=0;i<2*n;i++){
   const a=i*PI/n,h=i%2?.336:i%4?.731:1;
   shape.push([x+sin(a)*h*r,y+cos(a)*h*r])
  }
  face(shape,z,c,m,d)
 }
 function pipe(points,width,c,m=metal,n=15,k=7){
  const route=new T.CatmullRomCurve3(points.map(pt=>V(...pt)));
  route.arcLengthDivisions=54;
  const geo=new T.TubeGeometry(route,n,width,k,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,m);geo.dispose()
 }
 // Annular machined profiles retain open gaps between the spokes.
 function rim(x,y,z,r,R,t,c,m,n=46,start=0,arc=TAU){
  const profile=new T.Shape();
  profile.absarc(0,0,R,start,start+arc,false);
  profile.absarc(0,0,r,start+arc,start,true);
  profile.closePath();
  const g=new T.ExtrudeGeometry(profile,{depth:t,bevelEnabled:false,curveSegments:Math.floor(n/2)});
  b.emit(g,matrix(x,y,z-t*.5,1,1,1,0,0,0),c,m);g.dispose()
 }
 function plaque(w,h,fn){
  const map=paint(w,h,fn);map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  return mat({map,vertexColors:true})
 }
 function type(ctx,text,x,y,size,color='#ffe293',weight=700,font='"PMingLiU","Microsoft JhengHei",serif'){
  ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=color;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y)
 }
 function label(m,x,y,z,w,h){
  box(x,y,z,w+.127,h+.134,.067,bronze,metal);
  box(x,y,z+.034,w+.073,h+.079,.046,lemon,metal);
  plane(x,y,z+.063,w,h,0xffffff,m);
  for(const s of S)for(const p of S)bolt(x+s*(w*.5-.059),y+p*(h*.5-.054),z+.073,.019,lemon)
 }
 const number=plaque(640,224,(ctx,w,h)=>{
  ctx.fillStyle='#8a1725';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e7aa58';ctx.lineWidth=6;ctx.strokeRect(9,9,w-18,h-18);
  type(ctx,'01',320,122,197,'#fff2be',700,'Georgia,serif');
  for(const s of S)type(ctx,'✦',320+181*s,117,74)
 });
 const title=plaque(1024,256,(ctx,w,h)=>{
  ctx.fillStyle='#123a42';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#f7c66d';ctx.lineWidth=6;ctx.strokeRect(11,11,w-22,h-22);
  type(ctx,'暮 星 學 院',512,102,129);
  type(ctx,'星   海   列   車',512,199,39,'#fff2be')
 });
 function wheel(z,r,drive=false){
  const y=rail+r,ch=drive?.174:.124;
  cross(0,y,z,.119,2.675,iron,alloy,16);
  for(const s of S)at(gauge*s,y,z,s*half,()=>{
   rim(0,0,-ch*.487,r*.864,r,.082,ink,alloy,drive?52:32);
   rim(0,0,0,r*.849,r,ch,steel,alloy,drive?54:34);
   rim(0,0,ch*.513,r*.873,r*.968,.026,iron,alloy,drive?52:32);
   rim(0,0,ch*.559,r*.775,r*.872,.048,red,enamel,drive?50:30);
   ring(0,0,ch*.679,r*.819,.018,ruby,enamel,0,0,0,drive?48:26);
   const spokes=drive?18:12;
   radial(spokes,i=>{
    face([[-r*.081,r*.089],[r*.081,r*.089],[r*.034,r*.689],[r*.06,r*.793],[-r*.06,r*.793],[-r*.034,r*.689]],
     -.034,red,enamel,.108);
    if(drive){
     box(0,r*.489,.076,.031,r*.526,.011,ruby,enamel);
     bolt(0,r*.821,.138,.023,i%3===0?lemon:bronze)
    }
   });
   if(drive){
    rim(0,0,.089,r*.573,r*.79,.069,wine,enamel,40,PI*.282,PI*.641);
    for(let j=0;j<7;j++)bolt(.734*cos(.913+.315*j),.734*sin(.913+.315*j),.132,.028,steel,alloy)
   }
   disk(0,0,.033,r*.239,.213,wine,enamel,18);
   disk(0,0,.157,r*.199,.088,bronze,metal,20);
   disk(0,0,.217,r*.163,.057,steel,alloy,20);
   bolt(0,0,.266,r*.106,brass);
   if(drive){
    beam(0,0,.182,.176,-.398,.181,.127,red,enamel,8,.143);
    disk(.176,-.398,.207,.15,.19,iron,alloy,16)
   }
  })
 }
 const drivers=[-1.046,1.423,3.892];
 function linkage(s){
  // The two connecting rods are quartered on their driving axles.
  at(1.519*s,rail+1.145,0,s*half,()=>{
   const dir=-s,centers=drivers.map(z=>z*dir+.176);
   for(let j=0;j<2;j++){
    const x=(centers[j]+centers[j+1])*.5;
    box(x,-.398,0,2.489,.175,.102,silver,alloy);
    box(x,-.398,.055,1.952,.078,.017,oxblood,enamel);
    for(const p of S)box(x+p*.934,-.398,.045,.092,.2,.07,brass,metal)
   }
   for(const x of centers){
    disk(x,-.398,.04,.216,.153,steel,alloy,20);
    disk(x,-.398,.136,.151,.095,brass,metal,16);
    bolt(x,-.398,.207,.105,silver,alloy)
   }
   const middle=centers[1],tip=5.134*dir;
   box(tip,.468,.171,.507,.312,.301,iron,alloy);
   box(tip,.468,.344,.41,.177,.065,bronze,metal);
   beam(middle,-.398,.249,tip,.468,.249,.096,steel,alloy,8,.113);
   beam(middle,-.398,.331,tip,.468,.331,.036,wine,enamel,5);
   for(const [x,y] of [[middle,-.398],[tip,.468]]){
    disk(x,y,.308,.163,.128,silver,alloy,16);bolt(x,y,.409,.085,brass)
   }
   for(const p of S)box(5.376*dir,.471+p*.194,.189,1.682,.057,.091,silver,alloy);
   beam(tip,.472,.18,6.408*dir,.472,.18,.085,silver,alloy,10);
   beam(middle+.121*dir,-.182,.389,3.031*dir,.362,.389,.043,brass,metal,7);
   beam(3.031*dir,.362,.389,5.62*dir,.764,.389,.041,silver,alloy,7);
   for(const [x,y] of [[middle+.121*dir,-.182],[3.031*dir,.362],[5.62*dir,.764]])bolt(x,y,.414,.068,steel,alloy)
  });
  const x=s*1.614;
  disk(x,.424,6.583,.353,1.376,pine,lacquer,24);
  for(const [z,r,d,c] of [[5.871,.364,.106,iron],[5.941,.385,.083,brass],[6.178,.371,.041,lemon],[6.998,.363,.039,lemon],[7.188,.387,.11,gold],[7.286,.342,.105,soot]]){
   disk(x,.424,z,r,d,c,metal,26)
  }
  at(x,.424,7.351,0,()=>{
   radial(12,()=>bolt(0,.279,.013,.028));
   disk(0,0,.043,.166,.098,red,enamel,16);star(0,0,.096,.119,lemon)
  });
  pipe([[x,.722,6.226],[x,.931,6.226],[s*1.492,1.276,6.227],[s*1.244,1.461,6.246]],.109,copper);
  for(let i=0;i<2;i++)pipe([[x,.661,6.615+i*.201],[x,1.112,6.616+i*.201],[1.287*s,1.573,6.873+i*.131]],.044,lemon)
 }
 function platform(){
  box(0,.32,2.423,1.967,1.075,12.549,ink,alloy);
  box(0,.823,2.362,2.119,.388,13.201,soot,alloy);
  for(const z of drivers)wheel(z,1.145,true);
  for(const z of [6.029,7.622,-3.151])wheel(z,.689);
  for(const s of S){
   linkage(s);
   // Outside splashers, individually lined brass-edged arches.
   for(const z of drivers)at(1.482*s,rail+1.145,z,s*half,()=>{
    rim(0,0,-.191,1.17,1.332,.509,peacock,lacquer,38,.593,PI-1.186);
    rim(0,0,.077,1.292,1.342,.043,gold,metal,30,.593,PI-1.186);
    rim(0,0,.082,1.176,1.218,.03,lemon,metal,29,.593,PI-1.186);
    for(let j=0;j<9;j++)bolt(1.251*cos(.703+j*.217),1.251*sin(.703+j*.217),.085,.021)
   });
   for(const [z,d] of [[-2.946,2.222],[.187,.819],[2.667,.819],[6.692,3.983]]){
    box(1.381*s,.929,z,.867,.149,d,soot,alloy);
    box(1.789*s,.929,z,.141,.191,d,peacock,lacquer);
    box(1.796*s,1.021,z,.176,.051,d,gold,metal)
   }
   for(const z of [-3.158,6.033,7.633]){
    box(1.371*s,.293,z,.226,.237,.462,iron,alloy);
    for(let k=0;k<5;k++)box(1.421*s,.394+k*.06,z,.157,.046,1.202-.099*k,soot,alloy);
    for(const p of S)box(1.48*s,.513,z+.344*p,.173,.427,.083,brass,metal)
   }
  }
  box(0,.929,8.439,3.771,.149,.736,soot,alloy)
 }
 function lamp(x,y,z,size){
  at(x,y,z,0,()=>{
   disk(0,0,-.133,.394,.582,petrol,lacquer,26);
   disk(0,0,.128,.439,.152,brass,metal,30);
   disk(0,0,.218,.402,.071,soot,alloy,32);
   disk(0,0,.246,.374,.072,lemon,unlit,30);
   oval(0,0,.272,.316,.317,.116,0xffffda,unlit);
   ring(0,0,.286,.379,.034,gold,metal,0,0,0,34);
   for(const y of [-.139,.139])beam(-.334,y,.364,.334,y,.364,.011,brass,metal,5);
   for(const s of S){
    box(.434*s,-.089,-.083,.073,.384,.101,gold,metal);
    box(.311*s,-.265,-.082,.298,.076,.087,bronze,metal)
   }
   cyl(0,.432,-.068,.173,.261,.165,peacock,lacquer,16);
   lathe(0,.534,-.068,.217,.064,gold,metal,16);
   oval(0,.592,-.068,.166,.096,.157,peacock,lacquer);
   lathe(0,.666,-.068,.056,.106,gold);
   lanterns.push(glow(0,0,.423,2.872,0xffcb66,.747))
  },size)
 }
 function buffers(z,angle){
  at(0,0,z,angle,()=>{
   box(0,.387,0,4.036,.712,.373,red,enamel);
   for(const s of S){
    box(0,.387+s*.329,.191,4.063,.058,.044,gold,metal);
    box(s*1.969,.393,.192,.047,.623,.051,brass,metal);
    for(let i=0;i<6;i++)bolt(s*(.327+i*.287),.605,.212,.034,lemon);
    for(let i=0;i<6;i++)bolt(s*(.327+i*.287),.171,.212,.034,iron,alloy);
    at(s*1.344,.381,.16,0,()=>{
     box(0,0,0,.512,.507,.163,ink,alloy);
     for(const a of S)for(const p of S)bolt(.205*a,.203*p,.114,.039);
     cyl(0,0,.206,.176,.237,.271,iron,alloy,20,half);
     disk(0,0,.338,.203,.084,brass,metal,21);
     disk(0,0,.442,.143,.198,steel,alloy,20);
     disk(0,0,.567,.317,.093,ink,alloy,26);
     disk(0,0,.613,.311,.038,iron,alloy,26);
     oval(0,0,.634,.301,.301,.034,soot,alloy)
    });
    if(angle===0){
     pipe([[.784*s,.318,.164],[.789*s,.063,.351],[.722*s,-.117,.374],[.565*s,-.369,.511],[.391*s,-.321,.52]],.07,ink,alloy);
     disk(.794*s,.347,.227,.114,.07,brass,metal,16);
     cross(.424*s,-.331,.52,.116,.117,bronze,metal,12)
    }
   }
   box(0,.383,.231,.409,.396,.151,soot,alloy);
   disk(0,.326,.423,.132,.417,ink,alloy,13);
   ring(0,.203,.595,.163,.049,steel,alloy,0,half,0,16);
   cross(0,.167,.65,.049,.297,brass);
   ring(0,-.057,.658,.148,.039,soot,alloy,0,0,0,15)
  })
 }
 function pilot(){
  buffers(8.871,0);
  box(0,.868,8.723,3.992,.159,.728,petrol,lacquer);
  box(0,.967,8.723,4.049,.059,.777,gold,metal);
  for(const s of S){
   beam(0,-.839,9.867,1.793*s,-.839,9.174,.089,iron,alloy,7);
   beam(0,-.764,9.817,1.793*s,-.764,9.13,.043,gold,metal,7);
   for(let j=0;j<9;j++){
    const u=(j+.39)/9;
    beam(1.778*s*u,.056,8.857,1.786*s*u,-.824,9.87-.693*u,.052,j%4===0?red:soot,enamel,6)
   }
   box(1.604*s,1.14,8.619,.424,.32,.422,iron,alloy);
   lamp(1.604*s,1.448,8.683,.637);
   pipe([[1.936*s,.967,8.708],[1.936*s,1.794,8.647],[1.85*s,1.942,8.562],[1.591*s,1.913,8.333]],.03,lemon);
   lathe(1.939*s,1.064,8.69,.087,.16,bronze)
  }
  label(number,0,1.124,9.041,.869,.307)
 }
 // Inlaid compass and a pair of gilded wings on the smokebox door.
 function crest(){
  for(const s of S){
   const wing=(path,z,c,d=.028)=>face(path.map(([u,v])=>[s*u,v]),z,c,metal,d);
   for(let j=0;j<5;j++){
    const x=1.132-.063*j,y=.397-.156*j;
    wing([[.265,.129-.085*j],[.549,.19-.093*j],[x,y],[x-.102,y-.196],[.687,y-.235],[.371,.024-.096*j]],
     .081+.008*j,j%2===0?gold:brass);
    wing([[.518,.14-.089*j],[x-.053,y-.051],[x-.103,y-.118]],.139,lemon,.014)
   }
   pipe([[.339*s,.174,.172],[.618*s,.301,.169],[1.124*s,.493,.11]],.025,lemon);
   for(let j=0;j<3;j++){
    const x=.706+.141*j;
    star(s*x,.461+.068*j,.108,.044,lemon,unlit,4)
   }
  }
  for(const [r,z,d,c] of [[.703,.107,.071,bronze],[.644,.162,.07,gold],[.581,.201,.04,pine],[.51,.239,.048,marine]]){
   disk(0,0,z,r,d,c,c===marine||c===pine?lacquer:metal,44)
  }
  ring(0,0,.274,.547,.032,gold,metal,0,0,0,40);
  ring(0,0,.281,.462,.011,lemon,metal,0,0,0,36);
  radial(24,i=>bolt(0,.598,.211,.019,i%3===0?ice:lemon,unlit));
  radial(8,j=>{
   const l=j%2?.34:.498;
   face([[0,0],[0,l],[-.111,.129]],.294,lemon,metal,.027);
   face([[0,0],[0,l],[.111,.129]],.294,j%2?brass:gold,metal,.027)
  });
  disk(0,0,.34,.157,.051,bronze);disk(0,0,.381,.124,.044,gold);
  oval(0,0,.411,.099,.1,.071,ice,unlit);
  glow(0,0,.464,.583,ice,.506)
 }
 function smokebox(){
  at(0,2.554,8.371,0,()=>{
   disk(0,0,-.068,1.502,.316,petrol,lacquer,58);
   disk(0,0,.126,1.469,.133,brass,metal,58);
   disk(0,0,.17,1.396,.134,soot,alloy,58);
   disk(0,0,.251,1.248,.193,ink,alloy,54);
   oval(0,0,.316,1.217,1.215,.136,soot,alloy);
   for(const [r,z,d,c] of [[1.448,.177,.044,lemon],[1.396,.224,.023,pine],[1.254,.279,.048,brass],[1.168,.358,.024,gold]]){
    ring(0,0,z,r,d,c,metal,0,0,0,64)
   }
   radial(44,j=>bolt(0,1.334,.258,j%2?.037:.048,j%2?steel:gold));
   radial(12,j=>{
    box(0,1.257,.302,.112,.224,.098,iron,alloy);
    bolt(0,1.199,.381,.047,brass);
    if(j!==0&&j!==6)bolt(0,1.299,.381,.047,silver,alloy)
   },PI/12);
   for(const s of S){
    box(-1.146,s*.596,.384,.49,.109,.102,iron,alloy);
    lathe(-1.373,s*.596,.367,.084,.319,bronze);
    for(const p of S)lathe(-1.373,s*.596+.118*p,.373,.099,.061,gold)
   }
   at(0,.031,.42,0,crest);
   label(title,0,-.867,.427,1.112,.279);
   box(0,1.557,.141,.583,.386,.395,petrol,lacquer);
   lamp(0,1.892,.187,1.066)
  })
 }
 function stack(){
  // Flared smokestack and two differently profiled steam domes.
  at(0,0,7.174,0,()=>{
   for(const [y,h,r,q,c,m] of [[3.998,.232,.587,.756,ink,alloy],[4.127,.118,.663,.664,brass,metal],[4.207,.077,.633,.636,gold,metal],
    [4.662,.892,.584,.482,soot,alloy],[4.344,.081,.523,.531,brass,metal],[4.438,.032,.535,.532,gold,metal],
    [4.918,.073,.603,.589,brass,metal],[5.14,.293,.72,.574,petrol,lacquer],[5.278,.09,.754,.754,gold,metal],[5.38,.149,.77,.753,peacock,lacquer],
    [5.494,.11,.798,.78,brass,metal],[5.56,.055,.787,.792,lemon,metal],[5.596,.021,.679,.677,ink,alloy]]){
    cyl(0,y,0,r,q,h,c,m,38)
   }
   hoop(0,5.593,0,.713,.023,soot,alloy,40);
   for(let i=0;i<24;i++)at(0,0,0,i*TAU/24,()=>{
    box(0,5.391,.761,.08,.082,.024,gold,metal,0,0,.785);
    if(i%2===0)beam(0,4.457,.522,0,4.911,.575,.018,brass,metal,5)
   })
  });
  for(const [z,r,c] of [[4.126,.602,peacock],[1.184,.482,copper]]){
   const mat=c===copper?metal:lacquer;
   const y=4.136;
   cyl(0,3.983,z,r*1.09,r*1.498,.36,c,mat,26);
   lathe(0,y,z,r*1.254,.086,brass,metal,28);
   lathe(0,y+.299,z,r,.621,c,mat,28);
   for(const h of [.102,.484,.568])hoop(0,y+h,z,r*1.014,.029,gold,metal,32);
   oval(0,y+.58,z,r,r*.686,r,c,mat);
   lathe(0,y+.619+r*.581,z,.142,.078,gold);
   for(const s of S){
    pipe([[.157*s,4.728,z],[.569*s,4.707,z],[.662*s,4.29,z],[1.23*s,3.536,z],[1.419*s,3.167,z]],.051,brass);
    for(const h of [4.236,4.541])lathe(.669*s,h,z,.079,.058,lemon)
   }
  }
  for(let j=0;j<3;j++){
   const x=.267*(j-1),h=4.556+j*.158;
   lathe(x,4.154,.008,.087,.486,gold);
   lathe(x,h,.008,.126,.593,copper);
   for(const y of [h-.263,h+.255])lathe(x,y,.008,.166,.058,lemon);
   oval(x,h+.316,.008,.117,.059,.124,gold)
  }
 }
 function boiler(){
  const y=2.554;
  disk(0,y,2.665,1.486,7.65,peacock,lacquer,60);
  disk(0,y,7.391,1.461,1.911,soot,alloy,60);
  for(const z of [-.698,.436,1.957,3.493,5.021,6.423,7.953]){
   disk(0,y,z,1.522,.147,z>6?iron:pine,lacquer,60);
   disk(0,y,z,1.532,.103,brass,metal,60);
   for(const s of S)disk(0,y,z+.061*s,1.54,.025,lemon,metal,60);
   at(0,y,z,0,()=>radial(26,()=>lathe(0,1.54,0,.029,.031,lemon,metal,6)))
  }
  for(const s of S){
   pipe([[1.776*s,1.301,-.94],[1.735*s,1.378,.271],[1.699*s,1.426,4.981],[1.635*s,1.549,5.399],[1.41*s,1.983,5.679],[1.211*s,2.143,5.689]],.111,copper,metal,32,10);
   for(const [x,h,r,z0,z1,c] of [[1.57,1.786,.058,-.977,6.781,brass],[1.565,1.99,.044,-.978,6.661,gold],[1.621,2.805,.047,-.999,8.327,lemon],[1.404,3.347,.034,-1.062,6.323,gold]]){
    disk(x*s,h,(z0+z1)/2,r,z1-z0,c,metal,10);
    for(let j=0;j<7;j++){
     const z=z0+(z1-z0)*(j+.54)/7;
     cross((x-.195)*s,h,z,r*.61,.399,bronze,metal,7);
     disk(x*s,h,z,r*1.639,.085,gold,metal,10)
    }
   }
   for(let j=0;j<9;j++)disk((1.745-.011*j)*s,1.395,.63*j,.141,.071,gold,metal,13);
   for(let j=0;j<3;j++)pipe([[1.677*s,1.731,-.853],[1.692*s,2.006,-.292+.161*j],[1.718*s,2.916,-.106+.192*j],[1.331*s,3.418,.026+.201*j],[.681*s,3.824,.129+.171*j]],.042,j===1?lemon:copper);
   at(1.531*s,2.427,2.789,s*half,()=>label(title,0,0,0,1.649,.406));
   at(1.491*s,2.424,7.194,s*half,()=>label(number,0,0,0,.94,.331));
   for(let j=0;j<5;j++)pipe([[1.146*s,3.388,6.722+.21*j],[1.489*s,3.181,6.72+.209*j],[1.522*s,2.91,6.72+.211*j]],.038,copper)
  }
 }
 function steps(s,z){
  for(const p of S)box(1.814*s,.379,z+.346*p,.098,1.552,.071,iron,alloy);
  for(let j=0;j<4;j++){
   const y=-.328+j*.362;
   box(1.865*s,y,z,.387,.081,.783,ink,alloy);
   box(2.053*s,y,z,.045,.079,.806,gold,metal)
  }
 }
 function cab(){
  box(0,1.123,-2.524,3.764,.228,3.176,oak,enamel);
  box(0,2.282,-.977,3.716,2.415,.245,pine,lacquer);
  box(0,2.274,-4.024,3.633,2.215,.184,peacock,lacquer);
  const rear=new T.Shape();
  rear.moveTo(-1.85,3.331);rear.lineTo(1.85,3.331);rear.lineTo(1.85,4.699);
  rear.quadraticCurveTo(0,5.53,-1.85,4.699);rear.closePath();
  for(const s of S){
   const port=new T.Path();port.absarc(s*1.31,3.836,.392,0,TAU,true);rear.holes.push(port)
  }
  const sheet=new T.ExtrudeGeometry(rear,{depth:.163,bevelEnabled:false,curveSegments:20});
  for(const z of [-.958,-4.102])b.emit(sheet,matrix(0,0,z,1,1,1,0,0,0),peacock,lacquer);
  sheet.dispose();
  // Night-shift cab. A little star lamp hangs above a shelf of brass controls.
  at(0,4.299,-2.652,0,()=>{
   lathe(0,.477,0,.03,.698,brass,metal,7);
   cyl(0,.184,0,.057,.328,.182,gold,metal,13);
   lathe(0,.078,0,.339,.046,bronze,metal,13);
   oval(0,-.034,0,.183,.219,.181,0xffdb86,unlit);
   for(let j=0;j<6;j++)at(0,0,0,j*TAU/6,()=>beam(0,.092,.192,0,-.241,.116,.018,brass,metal,5));
   lathe(0,-.237,0,.144,.063,gold,metal,9);
   star(0,-.424,0,.157,lemon,metal,4,.037);
   glow(0,-.088,0,1.511,0xffad51,.782)
  });
  box(0,2.808,-3.777,3.168,.078,.367,oak,enamel);
  box(0,2.817,-3.58,3.254,.057,.062,gold,metal);
  for(let j=0;j<11;j++){
   const h=.37+.093*sin(14*j),x=-1.36+.112*j;
   box(x,2.843+h*.5,-3.772,.106,h,.292,[red,pine,marine,oak][j%4],enamel);
   for(const p of S)box(x,2.843+h*(.5+.328*p),-3.624,.111,.021,.019,gold,metal)
  }
  at(.753,3.119,-3.766,0,()=>{
   disk(0,0,0,.308,.209,brass,metal,26);
   disk(0,0,.114,.261,.027,cream,unlit,26);
   radial(12,j=>box(0,.218,.134,j%3?.023:.011,j%3?.041:.066,.012,ink,alloy));
   beam(0,0,.145,.11,.072,.145,.021,ink,alloy,5);beam(0,0,.145,-.049,.201,.145,.011,red,enamel,5);
   bolt(0,0,.15,.032,gold)
  });
  for(const s of S){
   pipe([[s*.747,2.574,-1.51],[s*1.081,2.708,-1.508],[s*1.354,2.954,-1.441],[s*1.426,3.251,-1.129]],.048,copper);
   at(s*.934,2.617,-1.628,PI,()=>{
    ring(0,0,.1,.207,.035,ruby,enamel,0,0,0,18);
    radial(5,()=>box(0,.106,.101,.033,.201,.041,red,enamel));
    disk(0,0,.049,.066,.203,brass,metal,8)
   });
   for(let j=0;j<3;j++){
    const x=s*(.926+j*.14);
    beam(x,2.387,-1.373,x,2.743+j*.131,-1.788,.021,brass,metal);
    oval(x,2.747+j*.131,-1.791,.062,.091,.063,j===2?ruby:oak,enamel)
   }
  }
  for(const s of S){
   steps(s,-3.512);
   box(1.839*s,1.74,-1.973,.186,1.376,2.18,peacock,lacquer);
   for(const z of [-3.962,-3.028,-1.012]){
    box(1.827*s,3.489,z,.187,2.488,.193,pine,lacquer);
    box(1.919*s,3.489,z,.046,2.361,.046,gold,metal);
    box(1.825*s,4.526,z,.254,.211,.319,brass,metal);
    box(1.825*s,2.511,z,.259,.151,.244,oak,enamel);
    box(1.825*s,2.423,z,.264,.081,.244,gold,metal)
   }
   for(const z of [-3.906,-3.076]){
    lathe(1.99*s,1.768,z,.037,1.913,gold,metal,9);
    for(const y of [.796,2.726])cross(1.883*s,y,z,.048,.27,brass,metal,8)
   }
   lathe(1.823*s,3.514,-1.846,.046,2.22,brass,metal,9);
   at(1.935*s,1.791,-1.977,s*half,()=>{
    label(number,0,0,.011,1.315,.47);
    for(const p of S){
     box(0,.485*p,0,1.948,.033,.029,lemon,metal);
     box(.964*p,0,0,.032,.978,.029,gold,metal);
     for(let j=0;j<11;j++)bolt(-.855+j*.171,.544*p,.019,.024,brass);
     for(const q of S)star(.82*p,.341*q,.025,.104,gold,metal,4)
    }
    box(0,.631,-.06,2.234,.082,.286,gold,metal);
    box(0,.714,-.06,2.12,.047,.272,oak,enamel);
    for(const q of S){
     const x=.928*q;
     face([[x,2.339],[x,2.827],[x-.515*q,2.827],[x-.243*q,2.718],[x-.127*q,2.612]],-.182,pine,lacquer,.138);
     pipe([[x,2.29,-.032],[x-.148*q,2.577,-.032],[x-.526*q,2.827,-.032]],.027,gold)
    }
   });
   for(const z of [-.841,-4.007]){
    at(1.31*s,3.836,z,0,()=>{
     rim(0,0,0,.389,.528,.221,pine,lacquer,36);
     ring(0,0,.116,.442,.049,gold,metal,0,0,0,32);
     ring(0,0,-.116,.442,.049,gold,metal,0,0,0,32);
     box(0,0,0,.031,.803,.062,lemon,metal)
    })
   }
   box(1.223*s,1.708,-2.128,.784,.918,.678,oak,enamel);
   box(1.223*s,2.225,-2.128,.794,.168,.696,wine,enamel);
   box(1.223*s,2.478,-2.481,.791,.621,.143,red,enamel);
   for(let j=0;j<4;j++)bolt(1.223*s-.268+j*.179,2.613,-2.396,.027)
  }
  disk(0,2.441,-1.161,1.137,.515,iron,alloy,36);
  disk(0,2.1,-1.437,.55,.153,brass,metal,22);
  disk(0,2.1,-1.534,.47,.061,ember,unlit,22);
  glow(0,2.099,-1.611,1.557,0xff8833,.676);
  for(let i=-3;i<=3;i++)box(i*.117,2.102,-1.592,.049,.919,.071,iron,alloy);
  for(let i=-2;i<=2;i++){
   const x=i*.354,y=3.089-i*i*.042;
   disk(x,y,-1.49,.161,.192,brass,metal,16);
   disk(x,y,-1.598,.125,.027,cream,unlit,16);
   beam(x,y,-1.622,x+.09*sin(i),y+.09*cos(i),-1.625,.012,red,enamel,5)
  }
  for(let i=-8;i<=8;i++){
   const a=i*.052,x=sin(a)*4.853,y=.297+4.853*cos(a);
   box(x,y,-2.457,.266,.137,3.905,petrol,lacquer,0,0,-a);
   for(const z of [-.501,-4.411])box(x,y,z,.267,.151,.044,gold,metal,0,0,-a);
   for(const z of [-1.14,-2.45,-3.86])box(x,y+.068,z,.258,.069,.054,brass,metal,0,0,-a)
  }
  for(const s of S){
   disk(s*2.053,4.685,-2.462,.066,3.962,gold,metal,12);
   box(s*1.903,4.582,-2.428,.121,.179,3.958,peacock,lacquer);
   for(let j=0;j<14;j++)cross(s*1.979,4.558,-4.238+j*.276,.042,.081,gold,metal,6)
  }
  box(0,5.202,-2.607,1.448,.182,1.25,pine,lacquer);
  box(0,5.321,-2.607,1.591,.071,1.331,gold,metal);
  box(0,5.38,-2.607,1.686,.115,1.374,soot,alloy)
 }
 function tender(){
  buffers(-9.314,PI);
  box(0,.453,-4.395,1.076,.528,1.184,iron,alloy);
  box(0,.226,-7.009,2.211,.482,4.409,ink,alloy);
  for(const z of [-8.689,-7.019,-5.349])wheel(z,.746);
  box(0,.588,-7.014,3.896,.309,4.936,soot,alloy);
  box(0,1.935,-7.014,3.651,2.39,4.823,peacock,lacquer);
  box(0,3.161,-7.014,3.821,.169,4.784,pine,lacquer);
  box(0,3.287,-7.014,3.866,.086,4.839,gold,metal);
  box(0,3.38,-7.014,3.633,.114,4.512,ink,alloy);
  for(const s of S){
   box(s*1.777,3.441,-6.979,.185,.424,4.591,pine,lacquer);
   box(s*1.787,3.668,-6.979,.227,.06,4.61,brass,metal);
   for(const z of [-8.689,-7.019,-5.349]){
    box(1.422*s,.07,z,.237,.444,.401,iron,alloy);
    for(let i=0;i<4;i++)box(1.489*s,.212+i*.054,z,.171,.046,1.2-.117*i,bronze,metal);
    for(const p of S)box(1.534*s,.207,z+.342*p,.135,.466,.096,gold,metal)
   }
   at(1.828*s,1.891,-7.014,s*half,()=>{
    box(0,0,0,4.215,1.768,.065,pine,lacquer);
    for(const p of S){
     for(const [a,h] of [[2.301,1.12],[2.13,.912],[2.026,.798]]){
      box(0,h*p,.063,a*2,.033,.041,a>2.1?gold:brass,metal);
      box(a*p,0,.063,.033,h*2,.041,a>2.1?gold:brass,metal)
     }
     for(let i=0;i<24;i++)bolt(-2.183+i*.19,p*1.017,.059,.029,brass);
     for(const q of S){
      star(1.791*p,.581*q,.089,.142,gold,metal,4);
      pipe([[1.039*p,.51*q,.079],[1.442*p,.369*q,.079],[1.813*p,.291*q,.079],[2.039*p,0,.079]],.022,gold)
     }
     star(1.595*p,0,.094,.211,lemon,metal,4)
    }
    // The tender carries a shallow relief of the full smokebox compass.
    at(0,0,.041,0,()=>{
     b.transform.multiply(new T.Matrix4().makeScale(1,1,.43));crest()
    },1.141)
   })
  }
  let state=824616;
  const rand=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
  for(let j=0;j<14;j++)for(let i=0;i<11;i++){
   const x=(i-5)*.299+rand()*.148-.074,z=(j-6.5)*.304+rand()*.181-.09;
   orb(x,3.468+rand()*.219+.481*Math.max(0,1-x*x*.301-z*z*.203),z-7.014,.208+rand()*.167,.244+rand()*.138,.321,[0x23253a,ink,coal,soot][i*j%4],flat,0,rand()*TAU)
  }
 }
 const root=batch('星海列車 01',()=>at(5,0,0,0,()=>{platform();pilot();boiler();stack();smokebox();cab();tender()}));
 // View-dependent falloff softens the edge of each expanding volume of steam.
 const steam=new T.MeshLambertMaterial({color:0xe7dbf2,transparent:true,opacity:.326,depthWrite:false});
 steam.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'diffuseColor.a *= smoothstep(0.015,0.975,max(dot(normalize(vViewPosition),normal),0.0));\n#include <opaque_fragment>')
 };
 const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),steam,54);
 const embers=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffde83}),71);
 smoke.frustumCulled=embers.frustumCulled=false;
 root.add(smoke,embers);
 const m=new T.Matrix4();
 function animate(t){
  for(let i=0;i<36;i++){
   const q=(t*.212+i*.618034)%1,a=i*4.414+t*1.54,r=(.479+q*1.393)*Math.min(1,3.58*(1-q));
   m.makeScale(r,r*(.82+.173*sin(a)),r*1.081);
   m.setPosition(5+sin(a)*(.134+q*.597),5.591+5.92*q+q*sin(a*.638)*.296,7.174-q*q*5.201+cos(a)*(.19+q*.478));
   smoke.setMatrixAt(i,m)
  }
  for(let i=36;i<54;i++){
   const s=i%2?1:-1,q=(t*.491+i*.618034)%1,a=i*4.82+t*1.76;
   const puff=.43+.53*Math.sin(2.071*t-2*q+s);
   const r=(.104+q*.418)*Math.min(1,2.671*(1-q))*Math.max(.063,puff);
   m.makeScale(r,r*1.371,r*1.213);
   m.setPosition(5+s*(1.764+q*.892),.321+q*q*1.372+.298*q*sin(a),6.847+q*cos(a)*.583);
   smoke.setMatrixAt(i,m)
  }
  for(let i=0;i<embers.count;i++){
   const q=(t*(.308+.096*sin(i))+i*.618034)%1,a=i*5.191+q*3.233,r=.026*Math.pow(1-q,.618)*(.687+.36*sin(11*t+i)),d=.318+1.671*q;
   m.makeScale(r,r*2.771,r);
   m.setPosition(5+d*sin(a),5.498+q*(4.027+1.186*sin(i)),7.174+d*cos(a)-q*q*2.764);
   embers.setMatrixAt(i,m)
  }
  smoke.instanceMatrix.needsUpdate=embers.instanceMatrix.needsUpdate=true;
  lanterns.forEach((sp,i)=>sp.material.opacity=.73+.051*sin(3.128*t+i));
 }
 animate(0);api.tick(animate);
 return root
}
