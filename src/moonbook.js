'use strict';
// A little mechanical theatre in the east stacks. Its hinge line sits at the
// gutter of a real book, and all dimensions here are in metres in book space.
function buildMoonBook(api){
 const indigo=0x162943,blue=0x126278,navy=0x203559,rose=0xaa4245;
 const gold=0xe1a04e,ivory=0xffe3ae,honey=0xffd180;
 const X=8.20,Y=1.92,Z=-24.87;
 const root=new T.Group();root.name='借月小城';scene.add(root);
 const stage=new T.Group();stage.name='借月小城・書中劇場';root.add(stage);
 stage.position.set(X,Y,Z);stage.rotation.y=-PI/2;
 const inWorld=(x,y,z)=>V(X-z,Y+y,Z+x);
 const visibleHere=()=>Math.abs(player.x)<13&&player.z< -8&&player.z> -42;
 const page=(name,fn)=>batch(name,fn,stage,false);
 const ink=[0x88f8ff,0xa7f593,0xffde83];
 const titles=['雨','芽','月'],coords=[[5.31,-18.32],[-5.31,-18.32],[-5.82,-26.92]];
 const hint=['一滴水從雲裡落下。試試門邊右手的藍色印章。','雨停後，土裡冒出了什麼？去門邊左手找找。','樹梢掛起了夜裡的彎鉤。到司書身後的書桌看看。','三枚印章都亮了。到東側兩張書桌之間，翻開《借月小城》。'];
 const grade=()=>api.get('moonprint',0),finished=()=>api.get('moonstory',false);
 function star(x,y,z,r,c=honey){
  at(x,y,z,0,()=>face([[0,1],[.19,.18],[.74,0],[.19,-.18],[0,-1],[-.19,-.18],[-.74,0],[-.19,.18]],0,c,unlit,.057),r)
 }
 function stamp(i,r,c){
  if(i===0){
   face([[0,.87],[.27,.33],[.47,-.078],[.5,-.35],[.34,-.65],[0,-.77],[-.34,-.65],[-.5,-.35],[-.47,-.078],[-.27,.33]].map(([a,b])=>[a*r,b*r]),0,c,unlit,.04);
   orb(-r*.277,-.29*r,.042,.058*r,.15*r,.012,0xffffff,unlit,1)
  }else if(i===1){
   beam(0,-.74*r,0,0,.16*r,0,.07*r,c,unlit);
   for(const side of [-1,1])at(0,side*r*.17,0,0,()=>face([[0,0],[.011,.34],[.21,.58],[.74,.71],[.69,.31],[.45,.066],[.18,0]].map(([a,b])=>[a*side*r,b*r]),0,c,unlit,.035))
  }else{
   const shape=[];
   for(let k=0;k<=27;k++){const a=.255*PI+1.5*PI*k/27;shape.push([.78*r*Math.cos(a),.78*r*Math.sin(a)])}
   for(let k=0;k<=25;k++){const a=-1.41-3.46*k/25;shape.push([r*(.45+.556*Math.cos(a)),r*.556*Math.sin(a)])}
   face(shape,0,c,unlit,r*.115);star(r*.55,r*.22,.03,r*.33,0xfff8d9)
  }
 }
 const beacons=[],tokens=[];
 for(let i=0;i<3;i++){
  const [x,z]=coords[i],col=ink[i],heading=x>0?-.56:.64;
  const obj=new T.Group();obj.name=titles[i]+'之印';obj.position.set(x,1.865,z);root.add(obj);
  batch('黃銅印座',()=>{
   cyl(0,.04,0,.305,.364,.092,indigo,base,8);
   cyl(0,.093,0,.33,.32,.025,gold,base,8);
   cyl(0,.144,0,.224,.281,.081,rose,base,12);
   cyl(0,.214,0,.147,.215,.095,navy,base,10);
   cyl(0,.286,0,.205,.15,.075,gold,base,10);
   cyl(0,.341,0,.229,.214,.04,col,unlit,10);
   for(let j=0;j<8;j++)at(0,0,0,j*TAU/8,()=>box(0,.156,.239,.058,.058,.019,col,unlit,0,0,PI/4));
   plane(0,.017,0,1.51,1.51,col,litMat,0,-PI/2)
  },obj,false);
  const disc=batch('懸浮篆印',()=>{
   cyl(0,0,0,.335,.335,.083,indigo,base,32,PI/2);
   for(const s of [-1,1])at(0,0,.055*s,s===1?0:PI,()=>{
    ring(0,0,0,.293,.009,col,unlit,0,0,0,32);stamp(i,.277,col)
   });
   ring(0,0,0,.34,.028,gold,base,0,0,0,36);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    if(j%3)orb(.413*Math.sin(a),.413*Math.cos(a),0,.026,.026,.03,gold);
    else star(.416*Math.sin(a),.416*Math.cos(a),0,.062,col)
   }
   plane(0,0,-.062,1.71,1.71,col,litMat)
  },obj,false);
  const tick=batch('蓋印金環',()=>{
   ring(0,0,0,.527,.017,lightGold,unlit,0,0,0,40);
   for(const s of [-1,1])star(s*.525,0,.01,.104,0xffffb6)
  },disc,false);
  const target=api.action({x,z,y:3.54,r:i===2?2.09:2.3,moonbook:i,done:()=>grade()>i,
   label:()=>grade()>i?'已蓋上「'+titles[i]+'」印':'蓋上「'+titles[i]+'」印',
   run(){
    if(grade()===i){
     api.set('moonprint',i+1);api.burst(x,2.69,z,col);
     api.say(['第一枚印，雨落在紙上。','第二枚印，樹長出了書頁。',''][i]+hint[i+1],6000);
     beacons[i].strike=campus.elapsed
    }else if(finished())api.say(['那場雨變成了書裡的河。','還記得嗎？那棵樹從你指尖長了出來。','狐狸從書裡借走了月亮，天黑以前就會還。'][i]);
    else api.say((grade()>i?'已經印好了。':'墨水還沒乾。')+hint[grade()],5700)
   }
  });
  beacons.push({disc,tick,heading,target,strike:-100});
  tokens.push(page('書脊上的印記',()=>at((i-1)*.527,-.216,1.12,0,()=>stamp(i,.138,col))))
 }
 // A gold-leaf frame around a painted night sky, deliberately free of text.
 const backdrop=paint(1024,768,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,5,0,h);
  ['#101838','#1b3260','#295487','#9e6e9a','#ffb774'].forEach((v,i)=>g.addColorStop(i/4,v));
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let k=0;k<260;k++)compassStar(ctx,rand(0,w),rand(20,h),rand(1,4.6),4,pick(['#ffe5b7','#8de4ff','#fff9e4']));
  ctx.strokeStyle='#fbe2a354';ctx.lineWidth=1.7;
  for(const belt of [[[132,417],[267,289],[317,310],[406,180],[507,229],[672,149]],[[589,344],[683,298],[806,336],[901,310],[944,390]]]){
   ctx.beginPath();for(const [x,y] of belt)ctx.lineTo(x,y);ctx.stroke();
   for(const [x,y] of belt){compassStar(ctx,x,y,9,4,'#ffeab2');strokeCircle(ctx,x,y,13,'#ffdd8775',1)}
  }
  for(let k=0;k<4;k++){
   ctx.beginPath();ctx.moveTo(0,h);
   for(let j=0;j<=22;j++)ctx.lineTo(w*j/22,rand(.5,.78)*h+k*49);
   ctx.lineTo(w,h);ctx.fillStyle=['#805d88','#584a7e','#2b4271','#20335c'][k];ctx.fill()
  }
  ctx.globalCompositeOperation='destination-in';
  ctx.beginPath();ctx.arc(w/2,512,511,PI,TAU);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill()
 });
 const skyMat=new T.MeshBasicMaterial({map:backdrop,vertexColors:true,alphaTest:.4});
 const titlePanel=brassSign('借月小城');
 page('金線舞臺與漆木書架',()=>{
  shadow(0,-1.169,0,6.36,3.44);
  for(const s of [-1,1]){
   box(1.73*s,-.695,0,.293,.917,1.59,redwood);
   box(1.73*s,-1.069,0,.447,.144,1.75,indigo);
   box(1.73*s,-.996,0,.453,.043,1.765,gold);
   box(1.73*s,-.666,.8,.085,.621,.025,gold);
   star(1.73*s,-.687,.818,.159);
   beam(s*1.68,-.913,0,s*.814,-.31,0,.112,wood)
  }
  box(0,-.335,0,4.63,.149,1.853,indigo);
  box(0,-.267,0,4.69,.04,1.91,gold);
  for(const s of [-1,1]){
   box(s*1.147,-.194,0,2.289,.126,2.024,0x813441);
   for(let j=0;j<5;j++)box(1.142*s,-.127+j*.028,0,2.205-j*.01,.025,1.95-j*.013,j%2?0xf4b875:ivory);
   box(s*1.128,.007,0,2.217,.018,1.90,0xffedcb);
   for(const u of [-1,1]){
    box(s*1.194,.02,.883*u,2.011,.012,.021,gold);
    box(s*(1.13+.96*u),.021,0,.018,.014,1.76,gold);
    box(s*2.174,-.174,.967*u,.202,.145,.12,gold);
    orb(s*2.178,-.17,1.038*u,.048,.054,.02,0x72f4fa,unlit,1)
   }
   box(s*2.253,.57,-1.018,.156,1.268,.16,indigo);
   box(s*2.253,.57,-.933,.055,1.268,.017,gold);
   for(const y of [.135,.997,1.126])cyl(s*2.253,y,-1.018,.176,.174,.07,gold,base,8)
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*.527;
   cyl(x,-.216,1.034,.219,.219,.07,gold,base,24,PI/2);
   cyl(x,-.216,1.078,.183,.183,.05,navy,base,24,PI/2)
  }
  box(0,-.775,.837,2.12,.511,.118,indigo);
  for(const s of [-1,1])beam(.86*s,-.548,.837,.86*s,-.34,.837,.027,gold);
  plane(0,-.775,.901,2.08,.465,0xffffff,titlePanel);
  plane(0,1.681,-1.038,4.5,3.375,0xffffff,skyMat);
  for(let i=0;i<48;i++){
   const a=i*PI/48,b=a+PI/48;
   for(const [r,w,c] of [[2.26,.078,indigo],[2.334,.024,gold],[2.19,.018,gold]]){
    beam(r*Math.cos(a),1.12+r*Math.sin(a),-1.01,r*Math.cos(b),1.12+r*Math.sin(b),-1.01,w,c,base,7)
   }
   if(i%2===0)orb(2.258*Math.cos(a),1.12+2.258*Math.sin(a),-.938,.029,.029,.018,honey,unlit);
   if(i%6===0)star(2.261*Math.cos(a),1.12+2.261*Math.sin(a),-.909,.122,lightGold)
  }
  for(const s of [-1,1]){
   for(const [x,len] of [[1.985,.36],[1.63,.63],[1.34,.29]]){
    const y=1.12+Math.sqrt(2.18**2-x*x);
    beam(s*x,y,-.986,s*x,y-len,-.986,.008,gold);
    star(s*x,y-len-.08,-.975,.112,0xffdf84)
   }
  }
  star(0,3.476,-.95,.252)
 });
 wall(X,Z,1.86,4.63,2.035);
 wall(X+1.03,Z,.14,4.67,5.36);
 const back=page('第一幕・紙上川流',()=>{
  for(let i=0;i<12;i++){
   const x=-1.798+i*.327,h=.58+rand(.1,.86),w=rand(.28,.436);
   const color=pick([0x435389,0x554583,0x2e7292,0x47437a]);
   face([[x-w,0],[x,h],[x+w,0]],-.883,color,base,.035);
   face([[x,h],[x+.27*w,h*.722],[x+.084*w,h*.79],[x-.057*w,h*.704],[x-.347*w,h*.646]],-.842,0xffdec4,unlit)
  }
  for(let i=0;i<12;i++){
   const x=-1.99+i*.368;
   orb(x,.031,-.178,.3,rand(.10,.21),.403,0x2e796b,flat,1)
  }
  for(let i=0;i<=23;i++){
   const f=i/23,x=(f-.5)*4.078,z=.484+.131*Math.cos(f*TAU*2);
   cyl(x,.029,z,.264,.266,.029,0x47b5cb,base,12);
   box(x,.051,z+Math.sin(i*12.86)*.18,.159,.014,.019,0xbdfaff,unlit,Math.sin(i)*.24)
  }
 });
 const woods=page('第二幕・松林與鐘樓',()=>{
  for(let i=0;i<36;i++){
   const x=i%2===0?rand(-2.06,-1.05):rand(.986,2.08),z=rand(-.77,.235),s=rand(.37,.78)+.25*(-z);
   cyl(x,s*.25,z,.026,.049,s*.41,0x6d3a41,base,6);
   for(let j=0;j<3;j++){
    const w=s*(.24-.041*j),y=s*(.42+.195*j);
    cyl(x,y,z,0,w,.47*s,[0x105165,0x218379,0x4db695][j],base,7);
    cyl(x,y+.112*s,z,0,w*.59,.282*s,ivory,base,7)
   }
  }
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const x=d*(.83+.316*i),z=-.21+i*.112,h=.372+.156*((i+d)%2+1);
   box(x,h/2,z,.317,h,.266,i%2?rose:0xe49754);
   for(const s of [-1,1]){
    box(x+.094*s,h+.061,z,.258,.046,.312,indigo,base,0,0,-s*.697);
    box(x+.075*s,h*.53,z+.139,.062,.111,.016,honey,unlit)
   }
   box(x,h+.128,z,.065,.046,.34,gold)
  }
 });
 const castle=page('第三幕・山城與遊星列車',()=>{
  // Filigreed viaduct and separate parapets, keeping the arches open.
  for(let i=-5;i<=5;i++){
   const x=i*.396;
   box(x,.155,.14,.071,.248,.124,0xffbf86);
   box(x,.106,.14,.114,.085,.153,ivory);
   if(i<5)for(let j=0;j<8;j++){
    const a=PI*j/8,b=PI*(j+1)/8,c=x+.198;
    beam(c+.18*Math.cos(a),.195+.14*Math.sin(a),.135,c+.18*Math.cos(b),.195+.14*Math.sin(b),.135,.041,ivory,base,7)
   }
  }
  box(0,.352,.14,4.092,.052,.195,ivory);
  box(0,.384,.14,4.128,.024,.209,gold);
  for(let j=0;j<2;j++)box(0,.402,.09+j*.1,4.09,.017,.018,navy);
  for(const s of [-1,1]){
   box(1.993*s,.377,.13,.304,.671,.424,blue);
   cyl(1.993*s,.871,.128,.012,.337,.461,navy,base,6);
   star(1.993*s,1.149,.132,.071);
   box(1.993*s,.515,.349,.129,.18,.022,honey,unlit)
   plane(1.993*s,.515,.373,.902,.882,0xff9b36,litMat)
  }
  const tower=(x,z,h,r,tone)=>{
   const n=8;
   cyl(x,h*.5,z,r,r*1.126,h,0xffc795,base,n);
   for(const y of [.31,.738,.96]){
    cyl(x,h*y,z,r*1.102,r*1.12,.055,tone,base,n);
    cyl(x,h*y+.033,z,r*1.142,r*1.12,.013,honey,base,n)
   }
   for(let i=0;i<n;i++)at(x,0,z,TAU*(i+.5)/n,()=>{
    for(const [dy,wide] of [[.49,.354],[.852,.288]]){
     box(0,dy*h,r*1.003,r*wide,h*.125,.021,indigo);
     box(0,dy*h,r*1.018,r*wide*.61,h*.101,.023,honey,unlit)
    }
   });
   cyl(x,h+r*1.192,z,.021,1.374*r,2.454*r,tone,base,n);
   for(let k=0;k<3;k++)cyl(x,h+.065+r*k*.76,z,r*(1.345-.408*k),r*(1.407-.409*k),r*.168,gold,base,n);
   const top=h+2.438*r;
   orb(x,top,z,.044,.044,.044,honey,unlit);
   beam(x,top,z,x,top+.178,z,.011,gold);
   at(x,top+.18,z,0,()=>face([[0,0],[.192,-.046],[.121,-.076],[.189,-.121],[0,-.095]],0,rose,base,.01))
  };
  box(0,.559,-.398,1.57,1.001,.471,ivory);
  box(0,1.001,-.398,1.65,.056,.514,gold);
  for(let j=-3;j<=3;j++)box(j*.183,.812,-.155,.07,.201,.025,0xfe9146,unlit);
  tower(-.303,-.667,1.796,.259,indigo);
  tower(.338,-.696,1.349,.199,0x93415a);
  for(const s of [-1,1]){
   tower(.712*s,-.285,1.01-s*.055,.189,blue);
   tower(.429*s,-.156,1.141-s*.128,.152,indigo)
  }
  tower(0,-.249,1.328,.216,blue);
  cyl(0,1.082,.013,.183,.183,.058,navy,base,24,PI/2);
  ring(0,1.082,.052,.169,.014,gold,base,0,0,0,24);
   star(0,1.082,.063,.137,0xffe6a7);
   plane(0,1.082,.08,.824,.824,0xffad55,litMat)
 });
 const moon=page('半輪新月',()=>{
  stamp(2,.56,0xffefbe);
  for(let j=0;j<20;j++){const a=j*TAU/20;at(0,0,0,0,()=>beam(.49,0,0,j%2?.529:.587,0,0,.006,honey,unlit),1,0,a)}
  plane(0,0,-.083,2.41,2.41,0xffbc53,litMat)
 });
 const train=page('遊星號',()=>{
  for(let j=0;j<4;j++){
   const x=(1.5-j)*.296;
   box(x,.048,0,.258,.047,.147,navy);
   for(const s of [-1,1]){
    cyl(x+s*.081,.034,0,.038,.039,.155,iron,base,10,PI/2);
    cyl(x+s*.081,.034,.084,.019,.019,.021,gold,base,8,PI/2)
   }
   if(j===0){
    beam(x-.047,.131,0,x+.133,.131,0,.07,0xaa263c,base,9);
    box(x-.077,.141,0,.104,.172,.136,0xc64933);
    box(x-.077,.235,0,.134,.031,.179,navy);
    box(x-.077,.164,.071,.062,.068,.012,honey,unlit);
    cyl(x+.08,.219,0,.039,.032,.087,indigo);
    cyl(x+.08,.261,0,.047,.038,.026,gold);
    orb(x+.14,.132,0,.032,.047,.047,0xffe490,unlit)
   }else{
    box(x,.136,0,.25,.144,.135,[0,0xb63e39,0x126976,0x9c384a][j]);
    box(x,.221,0,.273,.038,.155,navy);
    for(let v=-1;v<=1;v++)box(x+.076*v,.144,.071,.052,.077,.013,0xffdf85,unlit)
   }
  }
 });
 const splashes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),265);
 stage.add(splashes);splashes.frustumCulled=false;
 const fox=buildInkFox(stage);
 const pawShadow=page('墨尾的腳印',()=>shadow(0,0,0,.76,.574));
 const waterMark=page('河面月光',()=>{
  for(let i=0;i<64;i++){
   const x=rand(-1.916,1.916),z=.47+Math.cos(2*TAU*(x/4.078+.5))*.131;
   box(x,0,z+rand(-.147,.141),rand(.012,.082),.006,.011,0xd7fffe,unlit)
  }
 });
 const stepping=page('折頁石',()=>{
  for(const x of [-1.226,-.486,.37,1.21]){
   cyl(x,.056,.692,.268,.297,.092,blue,base,8);
   cyl(x,.106,.692,.263,.269,.02,gold,base,8);
   cyl(x,.131,.692,.249,.256,.038,0xffddae,base,8)
  }
 });
 const easing=(a,b,t)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)};
 const rise=(part,p)=>{part.visible=p>.001;part.scale.y=Math.max(.001,p)};
 let movie=false;
 function pose(t,age){
  const screening=age!==null,u=screening?age:t;
  const water=screening?easing(.45,2.43,u):1;
  const grove=screening?easing(4.13,6.39,u):grade()>=2?1:0;
  const city=screening?easing(6.19,8.29,u):finished()?1:0;
  const moonScale=screening?easing(10.26,13.31,u):finished()?1:0;
  const companion=screening?easing(9.82,10.69,u):finished()?1:0;
  rise(back,water);rise(woods,grove);rise(castle,city);
  moon.visible=moonScale>.01;moon.scale.setScalar(.001+moonScale);
  moon.position.set(.73,1.82+.433*moonScale+.057*Math.cos(u*1.56),-.524);
  moon.rotation.z=.164*Math.sin(u*1.4);
  const rail=screening?clamp((u-7.96)/6.4,0,1):(u*.104)%1;
  const trainSize=easing(0,.126,rail)*(1-easing(.874,1,rail));
  train.visible=city>.925&&trainSize>.003;train.position.set((rail-.5)*3.225,.419,.148);
  train.scale.setScalar(.001+trainSize);
  stepping.visible=city>.01;stepping.scale.y=.001+city;
  fox.root.visible=companion>.001&&(screening||!inkFoxAway());
  pawShadow.visible=fox.root.visible;
  if(fox.root.visible){
   const hop=screening?clamp((u-10.46)/4.39,0,1):1,stepN=Math.min(2,Math.floor(hop*3)),f=hop*3-stepN;
   const pts=[-1.226,-.486,.37,1.21],k=easing(0,1,f),jump=Math.sin(f*PI);
   const x=pts[stepN]*(1-k)+pts[stepN+1]*k;
   fox.root.position.set(x,.152+jump*.53,.69);
   pawShadow.position.set(x,.144,.69);pawShadow.scale.setScalar(companion*(1-.92*jump));
   fox.root.rotation.y=.964-1.072*easing(.88,1,hop);
   fox.root.scale.setScalar(.67*companion);fox.animate(t,jump,0,0,0,0,f)
  }
  waterMark.position.set(.091*Math.cos(t*1.22),.056,.037*Math.sin(t*1.669));
  waterMark.visible=water>.879;
  let ix=0;
  // Drops wet the page, followed by a golden pen-stroke that traces the leaps.
  if(screening&&u<4.87){
   for(let i=0;i<110;i++){
    const f=(u*.849+i*.347)%1,x=1.976*Math.cos(i*2.387),y=2.424*(1-f)+.084;
    const r=.016*easing(.74,1.47,u)*(1-easing(3.19,4.87,u));
    splashes.setMatrixAt(ix,matrix(x+.076*f,y,.28+.279*Math.sin(i),r,r*5,r,0,0,.07));
    splashes.setColorAt(ix++,tint(0x88e9ff))
   }
  }
  if(screening&&u>10.46&&u<16.23){
   for(let i=0;i<126;i++){
    const trail=i/126,dt=u-10.46-trail*1.326;if(dt<0||dt>4.39)continue;
    const hop=Math.min(2.999,dt/4.39*3),j=Math.floor(hop),f=hop-j;
    const pts=[-1.226,-.486,.37,1.21],k=easing(0,1,f);
    const x=pts[j]*(1-k)+pts[j+1]*k-.389+.06*trail*Math.cos(i*8.661);
    const y=.698+.494*Math.sin(f*PI)+trail*(.267*Math.cos(i*12.77)-.388);
    const r=.035*(1-trail)*(.772+.228*Math.cos(i*6.51));
    splashes.setMatrixAt(ix,matrix(x,y,.833+.073*Math.cos(i),r,r*1.3,r,u,i,0));
    splashes.setColorAt(ix++,tint(i%2?0xffbf64:0xfff1a9))
   }
  }
  for(let i=0;i<87;i++){
   const a=i*2.78,f=(u*.193+i*.376)%1,x=Math.cos(a)*(1.59+Math.sin(i*4.55)*.467),y=.134+f*2.032;
   const z=.26+.449*Math.cos(i*2.715+u*.436);
   const r=.019*Math.sin(f*PI)*(.69+.31*Math.sin(i+u*5));
   splashes.setMatrixAt(ix,matrix(x+.076*Math.sin(u+i),y,z,r,r*1.69,r,0,u,0));
   splashes.setColorAt(ix++,tint(ink[i%3]))
  }
  if(train.visible)for(let j=0;j<16;j++){
   const f=(u*.88+j*.0625)%1,r=.053*(1-f*f)*trainSize*(.74+.31*Math.sin(j*12.71));
   splashes.setMatrixAt(ix,matrix(train.position.x+.521*trainSize-f*.537+.061*f*Math.sin(j*11),.665+f*.396+.033*Math.cos(f*17+j),.173,r,r*.94,r,0,u,0));
   splashes.setColorAt(ix++,tint(ivory))
  }
  splashes.count=ix;splashes.instanceMatrix.needsUpdate=splashes.instanceColor.needsUpdate=true
 }
 function story(){
  const frames=[
   [0,0,2.28,5.1,0,1.145,0,52,'從前，有座小城睡在一本書裡。'],
   [2.01,-.646,1.45,3.85,.124,.692,0,47,'雨落下來，紙上多了一條河。'],
   [4.75,-1.08,1.454,3.062,-.426,.787,-.194,47,'小小的種子們，長成了一整片松林。'],
   [8.35,.167,1.66,4.707,0,1.495,-.273,46,'城裡的燈都亮了，只有天空還暗著。'],
   [10.35,-.274,1.71,4.48,-.118,1.353,-.44,45,'墨尾說「今晚，向我借一彎月亮吧。」'],
   [12.3,-.65,1.489,4.436,-.3,1.204,.31,45,'牠用尾巴蘸了點金色的墨，跳過河。'],
   [15.01,1.236,1.21,3.134,1.082,.817,.62,49,'月光跟著牠的腳印，一路照回家。'],
   [16.83,1.044,.858,2.548,1.163,.653,.617,49,'明晚，換你來寫下一頁。'],
   [19.65,-.288,1.742,4.914,.107,1.441,-.035,46,'明晚，換你來寫下一頁。']
  ];
  movie=true;
  api.ride({name:'借月小城',indoors:true,title:'借月小城',duration:19.65,controls:'Q 製作明信片　·　Esc 闔上故事書',farewell:'墨尾把最後一頁留給了你。按 O，讓牠跳出書來陪你散步。',
   frame(s,dt,ride){
    const j=Math.max(0,frames.findIndex(v=>v[0]>s)-1);
    if(j!==ride.line){el('rideNote').textContent=frames[j][8];ride.line=j}
    const f=(s-frames[j][0])/(frames[j+1][0]-frames[j][0]);
    const smooth=i=>{
     const a=frames[Math.max(0,j-1)][i],b=frames[j][i],c=frames[j+1][i],d=frames[Math.min(frames.length-1,j+2)][i];
     return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    };
    actor.visible=contact.visible=false;
    camera.position.copy(inWorld(smooth(1),smooth(2),smooth(3)));
    camera.lookAt(inWorld(smooth(4),smooth(5),smooth(6)));
    camera.fov=smooth(7)+clamp(1.58-camera.aspect,0,.8)*36;
    camera.updateProjectionMatrix();sky.position.copy(camera.position);
    pose(campus.elapsed,s)
   },
   end(){movie=false;pose(campus.elapsed,null)}
  })
 }
 api.action({x:7.047,z:Z,y:4.889,r:3.157,moonbook:3,done:finished,
  label:()=>finished()?'再讀一次《借月小城》':grade()===3?'翻開《借月小城》':'查看《借月小城》　·　'+grade()+' / 3',
  run(){
   if(grade()<3){api.say('書城的三枚印章落在閱覽桌上。'+hint[grade()],6100);return}
   if(!finished())api.set('moonstory',true);
   story()
  }
 });
 api.tick(t=>{
  root.visible=visibleHere();if(!root.visible)return;
  beacons.forEach(({disc,tick,heading,strike},i)=>{
   const age=t-strike,pressed=grade()>i;
   tick.visible=pressed;tick.rotation.z=t*.65;
   const lift=clamp(1-Math.abs(age-.294)/.294,0,1);
   disc.position.y=(pressed?1.172:.899)+.078*Math.sin(i+2*t)-lift*.71;
   const aim=Math.atan2(player.x-coords[i][0],player.z-coords[i][1]);
   disc.rotation.y=(Math.hypot(player.x-coords[i][0],player.z-coords[i][1])<3.7?aim:heading)+Math.sin(t*1.28+i)*.269;
   disc.rotation.x=lift*PI/2;
   tokens[i].visible=pressed
  });
  if(!movie)pose(t,null)
 })
}

