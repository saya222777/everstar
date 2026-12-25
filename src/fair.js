'use strict';
// 西橋小集 • The painter and umbrella maker face one another across a clear
// lane between the footbridge and the orange cart.
function buildFair(api){
 const ink=0x24213d,navy=0x283152,ivory=0xffedc8,coral=0xd94254,amber=0xffaf3a,
   teal=0x147c85,fern=0x3c8265,plum=0x9b4065,orchid=0xd9678e,lake=0x69dbd1,
   brandy=0xa56037,wood=0x6d3c2e,rose=0xf68e7e,peach=0xffc078;
 const s=Math.sin,c=Math.cos,both=[-1,1];
 let now=0;
 const group=(x,z,yaw)=>{
   const node=new T.Group();node.rotation.y=yaw;node.position.set(x,0,z);
   scene.add(node);return node
 };
 function sign(words,w,h,colour){
   const card=paint(512,139,(ctx,W,H)=>{
     ctx.fillStyle=colour;ctx.fillRect(0,0,W,H);ctx.lineWidth=5;
     for(const i of [9,18]){
       ctx.strokeStyle=i===9?'#ffd780':'#b17a59';ctx.strokeRect(i,i,W-2*i,H-2*i)
     }
     ctx.font='bold 73px "PMingLiU",serif';ctx.fillStyle='#fff5ce';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(words,256,75,365);
     for(const x of [48,464])compassStar(ctx,x,69,19,4,'#ffc85d')
   });
   box(0,0,0,w+.047,h+.045,.103,wood);
   plane(0,0,.057,w,h,ivory,new T.MeshBasicMaterial({map:card}))
 }
 function blossom(x,y,z,r,colour){
   for(let i=0;i<5;i++){
     const a=i*TAU/5;
     orb(x+r*.54*c(a),y+r*.54*s(a),z,.399*r,.466*r,.221*r,colour)
   }
   orb(x,y,z+.021,.354*r,.354*r,.281*r,amber,unlit)
 }
 function resident(x,z,yaw,kind,scale=1){
   const isArtist=kind===1,isBuyer=kind===2;
   const coat=[teal,0x653958,0x475676][kind],scarf=[amber,orchid,0xc55932][kind],
     lining=[ivory,lake,peach][kind],skin=[0xffc494,0xba6d4b,0xf7b38a][kind],hair=[0x196166,0x371b30,0xcb885b][kind];
   const torso=group(x,z,yaw);torso.scale.setScalar(scale);
   const state={start:-99};
   batch('西橋街坊',()=>{
     for(const d of both){
       const q=d*.131;
       cyl(q,.526,0,.111,.078,.571,isBuyer?0x562e34:navy,base,8);
       cyl(q,.219,0,.127,.106,.319,wood,base,8);
       orb(q,.102,.065,.118,.094,.187,wood,base,1);
       cyl(q,.386,0,.137,.14,.068,scarf);
       box(q,.298,.112,.072,.061,.037,golden)
     }
     cyl(0,.814,0,.204,isBuyer?.319:.407,isBuyer?.326:.597,coat,flat,14);
     cyl(0,isBuyer?.661:.532,0,isBuyer?.314:.392,isBuyer?.321:.413,.055,lining,flat,14);
     cyl(0,1.194,0,.277,.216,.491,coat,base,12);
     cyl(0,1.014,0,.231,.235,.088,wood,base,12);
     box(0,1.023,.249,.116,.087,.034,golden);
     cyl(0,1.443,0,.111,.112,.179,skin);
     cyl(0,1.332,0,.257,.36,.175,scarf);
     orb(0,1.409,.011,.327,.093,.324,scarf,flat,1);
     for(const h of [1.111,1.208,1.297,1.383])orb(0,h,h>1.259?.313:.261,.029,.029,.023,lightGold,unlit);
     if(isArtist){
       box(0,.917,.333,.342,.729,.049,ivory,base,0,-.242);
       for(let i=0;i<11;i++){
         const h=rand(.626,1.219);
         orb(rand(-.137,.141),h,.365+(.932-h)*.245,.039,.046,.024,pick([coral,orchid,teal,brandy,amber]))
       }
       for(const d of both)beam(d*.143,1.224,.267,d*.113,1.418,.19,.032,ivory)
     }else if(!isBuyer){
       for(let k=0;k<12;k++)at(0,0,0,k*TAU/12,()=>{
         box(0,.621,.385,.071,.071,.029,golden,base,0,0,.785)
       })
     }else{
       beam(.246,1.373,.222,-.261,.881,.273,.039,brandy);
       box(-.237,.769,.251,.17,.264,.154,0x703a30);
       orb(-.25,.812,.336,.032,.032,.022,amber,unlit)
     }
   },torso,false);
   const head=batch('街坊的帽子',()=>{
     orb(0,0,0,.243,.253,.233,skin,base,1);
     orb(0,.091,-.041,.266,.246,.234,hair,flat,1);
     for(let i=-4;i<=4;i++){
       const a=i*.457;
       orb(.213*s(a),-.003,-.185*c(a)-.044,.091,.151+.038*c(i*2.19),.091,hair);
       if(!isBuyer&&!isArtist&&Math.abs(i)>2)orb(.266*s(a),-.162,-.209*c(a)-.07,.079,.168,.077,0x258582)
     }
     for(let i=-2;i<=2;i++)orb(i*.079,.163-.031*Math.abs(i),.153,.081,.075+.029*c(i),.066,hair);
     for(const d of both){
       orb(d*.087,.007,.211,.029,.038,.016,ink,flat,1);
       orb(d*.086+.007,.014,.229,.008,.009,.007,ivory,unlit);
       orb(d*.136,-.031,.194,.038,.018,.022,rose);
       beam(d*.041,.063,.215,d*.106,.058,.207,.009,hair,base,4);
       orb(d*.228,-.011,.006,.048,.058,.049,skin);
       if(isBuyer){
         ring(d*.091,.008,.249,.081,.009,brandy,base,0,0,0,14);
         beam(d*.169,.008,.247,d*.246,.016,.028,.01,brandy)
       }
       if(!isArtist&&!isBuyer){
         at(d*.198,.244,-.044,0,()=>{
           cyl(0,.111,0,.007,.136,.331,hair,flat,5);
           face([[-.079,-.018],[.013,.21],[.07,-.011]],.05,rose,dark)
         },1,0,-d*.315);
         orb(d*.264,-.121,.023,.032,.057,.03,amber,unlit)
       }
     }
     beam(-.036,-.079,.218,0,-.087,.222,.008,0x87383a);
     beam(.036,-.079,.218,0,-.087,.222,.008,0x87383a);
     if(isArtist){
       at(-.044,.244,-.067,0,()=>{
         cyl(0,0,0,.281,.277,.061,teal);
         orb(0,.062,0,.343,.126,.342,0xa3334e,flat,1);
         cyl(0,.194,0,.036,.034,.086,teal,base,8);
         blossom(.178,.053,.274,.099,peach)
       },1,0,.151);
       orb(-.197,.117,-.219,.154,.162,.166,hair,flat,1)
     }else if(isBuyer){
       at(0,.214,0,0,()=>{
         cyl(0,0,0,.249,.263,.083,scarf,base,10);
         orb(0,.067,0,.304,.127,.279,coat,flat,1);
         orb(0,-.03,.159,.24,.032,.209,coat,flat,1)
       },1,0,-.11);
       for(const d of both)orb(d*.051,-.064,.206,.071,.034,.038,hair)
     }else{
       blossom(.188,.118,.167,.111,orchid);
       blossom(.231,.053,.126,.077,ivory);
       cyl(0,.253,-.064,.152,.276,.087,teal);
       cyl(0,.327,-.061,.024,.169,.111,amber);
       orb(0,.418,-.061,.043,.052,.041,lake,unlit)
     }
   },torso,false);
   const arms=both.map(d=>{
     const arm=batch('街坊的衣袖',()=>{
       beam(0,0,0,.061*d,-.272,.019,.122,coat,base,8,.092);
       beam(.061*d,-.272,.019,.074*d,-.344,.213,.103,coat,base,8,.081);
       beam(.074*d,-.331,.17,.074*d,-.356,.237,.097,lining,base,8,.099);
       orb(.074*d,-.364,.282,.071,.073,.092,skin,base,1);
       if(isArtist&&d>0){
         beam(.077,-.531,.226,.183,.112,.427,.018,wood);
         beam(.171,.053,.402,.194,.146,.434,.029,golden);
         beam(.201,.146,.436,.221,.226,.461,.04,orchid,base,6,.004)
       }
       if(isArtist&&d<0){
         orb(-.139,-.337,.353,.212,.044,.152,brandy,flat,1);
         for(let j=0;j<5;j++)orb(-.25+j*.066,-.292,.341,.029,.028,.033,[teal,coral,lake,ivory,amber][j])
       }
     },torso,false);
     arm.position.set(.238*d,1.337,.012);return arm
   });
   obstacle(x,z,.327*scale,2.162*scale);
   batch('街坊腳影',()=>shadow(x,.019,z,1.672*scale),scene,false);
   api.tick((t,dt,p)=>{
     const dx=p.x-x,dz=p.z-z;
     const turn=Math.atan2(dx,dz)-yaw;
     const amount=clamp((6.738-Math.hypot(dx,dz))/3.677,0,1);
     const phase=clamp(1-(t-state.start)*.239,0,1);
     head.position.y=1.662+.009*s(t*2.34+x);
     const aim=clamp(Math.atan2(s(turn),c(turn)),-.917,.917)*amount;
     head.rotation.y+=(aim-head.rotation.y)*(1-Math.exp(-dt*3.11));
     head.rotation.x=.052*s(t*1.514+x)+.091*phase*c(t*5.911);
     head.rotation.z=.022*s(t*.77+z);
     arms[1].rotation.x=isBuyer?.056:isArtist?-.19-.21*s(t*1.476)-phase*.713:-.119-phase*1.644;
     arms[1].rotation.z=.047+.066*s(t*1.213)+phase*(.33+.337*s(t*7.434));
     arms[0].rotation.x=isArtist?-.281:.11+.069*c(t*2.183);
     arms[0].rotation.z=-.133
   });
   return state
 }
 function parasol(col1,col2){
   return batch('晴雨傘',()=>{
     const edge=(a,u)=>[s(a)*u,.513*c(u*1.477)+.086*s(a*5)**2*u**4,c(a)*u];
     function triangle(p0,p1,p2,tone){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute([...p0,...p1,...p2],3));
       g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),tone,dark);g.dispose()
     }
     for(let i=0;i<10;i++){
       const q=i*TAU/10;
       for(let k=0;k<3;k++){
         const u=q+k*TAU/30,v=u+TAU/30;
         for(let j=0;j<4;j++){
           const r=j/4,h=r+.25,col=i%2?col2:col1;
           triangle(edge(u,r),edge(v,h),edge(u,h),col);
           if(j>0)triangle(edge(u,r),edge(v,r),edge(v,h),col)
         }
         beam(...edge(u,1),...edge(v,1),.014,lightGold,base,4)
       }
       for(let j=0;j<3;j++)beam(...edge(q,j/3),...edge(q,(j+1)/3),.016,golden,base,4);
       const [x,y,z]=edge(q,1);
       beam(x,y,z,x,y-.127,z,.009,wood,base,4);
       orb(x,y-.156,z,.026,.06,.027,amber,unlit)
     }
     cyl(0,-.283,0,.027,.026,1.631,wood,base,7);
     for(let i=0;i<7;i++){
       const a=i*PI/7;
       beam(.103-.103*c(a),-1.089-.103*s(a),0,.103-.103*c(a+PI/7),-1.089-.103*s(a+PI/7),0,.027,golden,base,5)
     }
     cyl(0,.596,0,.037,.116,.195,golden,base,8);
     orb(0,.704,0,.068,.088,.067,col2,unlit,1)
   },scene,false)
 }
 function shadeShop(){
   const x=-14.641,z=15.352;
   const tailor=resident(x,z+.364,PI-.128,0,1.056);
   batch('雲傘舖',()=>at(x,0,z,PI,()=>{
     shadow(0,.013,0,5.971,3.044);
     for(const d of both){
       const a=1.438*d;
       cyl(a,.348,0,.45,.387,.666,wood,base,10);
       for(const h of [.148,.566,.671])cyl(a,h,0,.465,.459,.057,golden,base,10);
       for(let j=0;j<5;j++){
         at(a+.251*s(j*1.258),.36,.25*c(j*1.258),1.258*j,()=>{
           beam(0,0,0,0,.821,0,.036,[plum,teal,coral,lake,amber][j],flat,7,.176);
           cyl(0,.918,0,.022,.022,.367,wood,base,6);
           ring(.048,1.119,0,.059,.026,golden,base,0,0,0,10)
         },rand(.772,1.13),.303)
       }
       cyl(1.858*d,.654,-.497,.046,.071,1.307,wood);
       orb(1.858*d,1.356,-.497,.092,.096,.099,lightGold,unlit,1);
     }
     box(0,.368,.752,1.831,.633,.412,teal);
     box(0,.713,.752,1.942,.109,.507,brandy);
     box(0,.653,.755,1.912,.059,.488,golden);
     at(0,.372,.954,0,()=>sign('雲傘舖',1.404,.416,'#21505c'));
     for(const d of both){
       box(.638*d,.827,.731,.298,.137,.311,coral);
       box(.638*d,.892,.731,.072,.039,.319,amber)
     }
     for(let j=0;j<5;j++){
       const h=.782+.038*j;
       box(-.066,h,.804,.371,.039,.256,j%2?amber:ivory,base,.132*j)
     }
   }),scene,false);
   wall(x,z-.745,1.933,.559,.861);
   for(const d of both)obstacle(x+1.518*d,z,.587,1.95);
   const shades=[
     [-1.533,2.168,.031,.912,0x9c2953,0xf57e70],
     [1.57,2.294,.131,.953,0x075864,0x21afa6],
     [.47,3.008,-.373,.868,0x642d80,0xdf6e93],
     [-.641,3.53,-.431,.677,0xefa13c,0xffdd8e]
   ].map(([dx,y,dz,scale,a,b])=>({obj:parasol(a,b),dx,y,dz,scale}));
   let lift=-99;
   api.action({x,z:z-.899,r:2.583,y:2.16,label:'請晴露放飛雲傘',run(){
     lift=tailor.start=now;api.burst(x,1.921,z,0xffcb6a);
     api.say('「抓穩傘柄呀！這幾把傘昨晚剛學會跳圓舞曲。」')
   }});
   api.tick(t=>{
     for(let i=0;i<shades.length;i++){
       const {obj,dx,y,dz,scale}=shades[i],q=t-lift-i*.222;
       const k=clamp(Math.min(q*.412,(13-q)*.356),0,1),amount=k*k*(3-2*k);
       const a=.897*q+i*PI*.5;
       obj.position.set(x+dx+(2.729*s(a)-dx)*amount,y+.061*s(t*1.251+i)+amount*(4.011+.347*i-y+.287*s(a*2.357)),z+dz+amount*(1.017*c(a)-1.731-dz));
       obj.rotation.set(.143+.224*amount*s(a),.17*t+q*.717*amount,-.098*dx+.187*amount*c(a),'YXZ');
       obj.scale.setScalar(scale*(1+.171*amount))
     }
   })
 }
 function postcardArt(index){
   const night=index===1,whale=index===2;
   return paint(480,360,(ctx,w,h)=>{
     const grad=ctx.createLinearGradient(0,0,0,h);
     for(const [t,col] of (night?[[0,'#1e1640'],[.4,'#5b5690'],[.72,'#e79980'],[1,'#735788']]:whale?[[0,'#2599b8'],[.6,'#fed3a9'],[1,'#8a9993']]:[[0,'#9f628a'],[.47,'#fead83'],[.8,'#ffe695'],[1,'#c96068']]))grad.addColorStop(t,col);
     ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
     const disc=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
     const poly=(pts,col)=>{ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=col;ctx.fill()};
     for(let i=0;i<40;i++){
       const x=rand(0,w),y=rand(0,h*.413);
       if(night)compassStar(ctx,x,y,rand(1.48,5.628),4,'#ffdcb7');
       else {ctx.fillStyle='#ffe3ae55';ctx.fillRect(x,y,rand(18,51),rand(1,4))}
     }
     disc(301,97,night?40:57,night?'#fff6c3':'#ffe695');
     if(night)disc(316,82,37,'#62568c');
     for(let i=0;i<8;i++){
       const x=i*77-48;
       poly([[x-51,244],[x,rand(119,184)],[x+106,244]],i%2?'#785679':'#66476a')
     }
     for(let j=0;j<2;j++)for(let i=0;i<6;i++){
       const x=j?338+i*36:i*39-31,y=rand(141,186);
       ctx.fillStyle=j?'#613456':'#46294e';ctx.fillRect(x,y,39,248-y);
       poly([[x-5,y],[x+18,y-rand(31,63)],[x+44,y]],j?'#aa445f':'#a55258');
       for(let k=0;k<2;k++)for(let m=0;m<3;m++){
         ctx.fillStyle=night?'#fff5cb':'#ffd890';ctx.fillRect(x+8+k*15,y+14+m*23,7,12)
       }
     }
     if(!whale){
       poly([[129,223],[182,223],[171,82],[140,82]],'#fff7cf');
       for(let j=0;j<3;j++){
         const y=103+j*39;
         poly([[139-j*3,y],[173+j*3,y],[175+j*3,y+15],[137-j*3,y+15]],'#c14c4a')
       }
       ctx.fillStyle='#362545';ctx.fillRect(133,55,48,36);
       ctx.fillStyle='#ffe069';ctx.fillRect(142,61,30,22);
       poly([[126,55],[157,22],[186,55]],'#ac3a52');
       poly([[169,65],[384,39],[409,86],[169,74]],'#ffdc944f')
     }else{
       ctx.save();ctx.translate(227,102);ctx.rotate(.11);
       poly([[-101,12],[-169,-1],[-132,19],[-171,49],[-98,26]],'#bf5260');
       ctx.fillStyle='#ff9441';ctx.beginPath();ctx.ellipse(-2,9,101,45,0,0,TAU);ctx.fill();
       poly([[-66,-19],[-34,-54],[25,-34]],'#bf5260');
       poly([[-28,17],[22,15],[-60,83]],'#ce4547');
       for(let i=0;i<4;i++)disc(-59+i*22,-8+i%2*13,6,'#f35543');
       disc(61,-1,10,'#482240');disc(64,-4,4,'#ffedbb');ctx.restore()
     }
     ctx.fillStyle=night?'#37345c':'#4f7784';ctx.fillRect(0,236,480,124);
     for(let i=0;i<98;i++){
       ctx.fillStyle=pick(['#e3beda99','#f7bb8695','#ffc674af']);
       ctx.fillRect(rand(0,w),rand(237,h),rand(2,48),rand(1,3))
     }
     poly([[195,300],[214,319],[284,319],[310,299]],'#402744');
     poly([[250,292],[301,282],[250,217]],'#fff2c9');
     poly([[244,290],[239,248],[211,284]],'#dc534c');
     ctx.fillStyle='#ffdcaf';ctx.fillRect(245,209,3,90);
     for(let i=0;i<6;i++)compassStar(ctx,rand(29,444),rand(21,304),rand(4,10),4,'#ffdc9c');
     ctx.strokeStyle='#ffefbf';ctx.lineWidth=3;ctx.strokeRect(10,10,460,340)
   }).image
 }
 function painter(){
   const x=-12.73,z=8.287;
   const art=[0,1,2].map(postcardArt);
   let choice=api.get('print',0),painted=choice,lastDraw=-1,finished=true;
   const paintSurface=paint(480,360,ctx=>ctx.drawImage(art[choice],0,0));
   const brush=paintSurface.image.getContext('2d');
   const picture=new T.MeshBasicMaterial({map:paintSurface});
   const artist=resident(x+1.278,z+.514,-.631,1,.982);
   batch('畫家的木架',()=>at(x,0,z,.183,()=>{
     shadow(0,.014,0,3.051,2.017);
     for(const d of both){
       beam(d*.628,.043,.216,d*.067,2.328,-.17,.053,brandy,base,5);
       box(d*.701,1.45,.172,.071,1.191,.094,golden)
     }
     beam(0,.063,-.657,0,2.315,-.151,.069,wood);
     box(0,.857,.216,1.647,.078,.433,brandy);
     box(0,1.459,.102,1.428,1.168,.129,wood);
     plane(0,1.471,.182,1.334,1.021,0xffffff,picture);
     for(const d of both)box(0,1.47+.551*d,.174,1.45,.063,.098,golden);
     for(let i=0;i<6;i++)cyl(-.572+.214*i,.953,.324,.061,.057,.119,[ink,coral,teal,amber,ivory,orchid][i],base,7);
     at(0,2.266,-.084,0,()=>sign('拾光畫室',1.144,.303,'#6e375a'));
     at(-.817,0,.233,-.39,()=>{
       box(0,.283,0,.596,.521,.544,wood);
       box(0,.542,0,.648,.062,.578,brandy);
       cyl(0,.711,0,.16,.128,.31,teal);
       for(let i=0;i<7;i++){
         const a=i*TAU/7,h=rand(.989,1.308);
         beam(0,.59,0,s(a)*.224,h,c(a)*.224,.022,lightGold);
         orb(s(a)*.224,h,c(a)*.224,.053,.075,.04,pick([coral,amber,lake,ivory]))
       }
     })
   }),scene,false);
   wall(x-.094,z,1.994,.897,2.354);
   api.action({x:x+.371,z:z+.591,r:2.338,y:2.496,label:()=>['請暮葵畫一幅月夜','請暮葵畫雲錦鯉','請暮葵畫落日燈塔'][choice],run(){
     painted=choice;choice=(choice+1)%3;artist.start=now;finished=false;
     api.set('print',choice);api.burst(x,1.724,z+.241,0xffd58a);
     api.say(['畫裡的燈剛亮起，晚班的花燈號快要開了。','紙上的月亮，在水面留下了一道回家的路。','「這條魚可難畫了。每次我畫到尾巴，牠就游出了畫框。」'][choice])
   }});
   api.tick(t=>{
     if(finished||t-lastDraw<.054)return;
     lastDraw=t;const q=clamp((t-artist.start)/2.342,0,1),reach=670*q-64;
     brush.drawImage(art[painted],0,0);
     brush.save();brush.beginPath();brush.moveTo(0,-1);
     for(let j=0;j<=38;j++)brush.lineTo(reach-j*1.43+13*s(j*.9+q*9)+8*c(j*2.364),j*10);
     brush.lineTo(0,380);brush.closePath();brush.clip();
     brush.drawImage(art[choice],0,0);brush.restore();
     for(let k=0;k<10;k++)compassStar(brush,reach-52+31*c(k+q*17),k*36+17,5+3*c(q*42+k),4,'#ffe7a8');
     if(q===1){brush.drawImage(art[choice],0,0);finished=true}
     paintSurface.needsUpdate=true
   })
 }
 function groceryRun(){
   const x=-23.128,z=11.676,pupil=resident(x,z,-.703,2,1.081);
   const pupX=x+.132,pupZ=z+1.363;
   let toss=-99;
   batch('菜籃與鮮蔬',()=>at(x,0,z,-.703,()=>{
     at(-.477,.546,.308,0,()=>{
       cyl(0,.181,0,.316,.251,.342,brandy,base,12);
       for(let j=0;j<6;j++){
         const r=.261+.011*j;
         cyl(0,.076+.054*j,0,r,r,.024,j%2?wood:peach,base,12)
       }
       for(let j=0;j<14;j++){
         const a=j*PI/14;
         beam(0,.357+.244*s(a),.279*c(a),0,.357+.244*s(a+PI/14),.279*c(a+PI/14),.027,wood,base,5)
       }
       for(let j=0;j<6;j++){
         const a=j*TAU/6;
         orb(.198*c(a),.347,.192*s(a),.109,.12,.107,j%2?coral:amber,flat,1);
         orb(.189*c(a),.442,.185*s(a),.064,.044,.058,fern)
       }
       for(const d of both){
         beam(.141*d,.318,-.102,.284*d,.784,-.188,.063,0xf48a33,flat,7,.088);
         for(let k=0;k<3;k++)beam(.284*d,.724,-.188,d*(.334+.046*k),.842+.063*k,-.263+.084*k,.054,k%2?0x80a652:fern,flat,5,.014)
       }
     })
   },1.081),scene,false);
   batch('麵包犬腳影',()=>shadow(pupX,.016,pupZ,1.711),scene,false);
   const fur=0xef9839,toast=0xaa512e;
   const pup=batch('奶油麵包犬',()=>{
     orb(0,.409,.011,.307,.297,.51,fur,flat,1);
     orb(0,.421,.252,.299,.296,.267,ivory,flat,1);
     for(const d of both)for(const v of both){
       cyl(.19*d,.213,.273*v,.104,.074,.236,fur,base,6);
       orb(.19*d,.122,.271*v+.053,.091,.078,.147,ivory,flat,1)
     }
     cyl(0,.599,.267,.332,.294,.137,teal);
     orb(0,.584,.581,.066,.087,.066,golden,base,1);
     orb(0,.783,.293,.359,.321,.319,fur,flat,1);
     for(const d of both){
       at(.198*d,.989,.18,.221*d,()=>{
         cyl(0,.103,0,.029,.198,.379,toast,flat,5);
         face([[-.108,-.021],[.014,.233],[.108,-.021]],.113,rose,dark)
       },1,0,-.343*d);
       orb(.141*d,.809,.563,.051,.061,.038,ink,flat,1);
       orb(.144*d,.824,.591,.015,.021,.013,ivory,unlit);
       orb(.074*d,.703,.581,.121,.081,.083,ivory,base,1);
       for(let i=0;i<3;i++)orb(.276*d,.433,.044-.104*i,.043,.096,.039,toast)
     }
     orb(0,.747,.659,.067,.056,.046,ink,flat,1);
     orb(0,.639,.643,.057,.077,.036,rose,flat,1);
     orb(0,.96,.536,.081,.123,.056,ivory,flat,1);
   },scene,false);
   const tail=batch('奶油尾巴',()=>{
     beam(0,0,0,0,.179,-.294,.059,toast,base,6,.108);
     orb(0,.192,-.307,.113,.111,.128,ivory,flat,1)
   },pup,false);
   tail.position.set(0,.452,-.416);
   const ball=batch('玩具麵包',()=>{
     orb(0,0,0,.184,.118,.117,0xe08e3f,flat,1);
     for(const q of [-1,0,1])box(q*.082,.101,0,.027,.029,.135,ivory,base,-.283)
   },scene,false);
   obstacle(pupX,pupZ,.422,1.211);
   api.action({x:pupX,z:pupZ,y:1.529,r:2.215,label:'陪奶油玩拋接麵包',run(){
     pupil.start=toss=now;
     api.burst(pupX,.742,pupZ,0xff9a4d);
     api.say('奶油一躍而起，叼住了麵包玩偶。牠的尾巴搖得像一支攪拌匙。')
   }});
   api.tick((t,dt,player)=>{
     const age=t-toss,arc=clamp(age/.94,0,1),jump=clamp((age-.584)/.742,0,1);
     const pulse=s(jump*PI),excite=clamp(1-age*.246,0,1);
     const dx=player.x-pupX,dz=player.z-pupZ;
     const a=Math.atan2(dx,dz),blend=clamp((5.67-Math.hypot(dx,dz))*.398,0,1);
     const aim=-.591+blend*Math.atan2(s(a+.591),c(a+.591));
     pup.position.set(pupX,.019+.564*pulse+.014*s(t*3.173),pupZ);
     const error=aim-pup.rotation.y;
     pup.rotation.y+=Math.atan2(s(error),c(error))*(1-Math.exp(-dt*3.69));
     pup.rotation.x=-.217*pulse-.024*s(t*3.17);
     pup.rotation.z=.018*s(t*1.788)+excite*.061*c(t*6.242);
     tail.rotation.y=(.611+.597*excite)*s(6.13*t-9.17*excite*excite);
     ball.visible=age<4.3;
     if(ball.visible){
       pup.updateMatrixWorld();
       const catchAt=V(0,.658,.68).applyMatrix4(pup.matrixWorld);
       ball.position.set(x-.387,1.213,z-.211).lerp(catchAt,arc);
       ball.position.y+=1.224*s(PI*arc);
       ball.rotation.set(.088,pup.rotation.y,(1-arc)*TAU,'YXZ');
       ball.scale.setScalar(.93*clamp((4.3-age)*1.817,0,1))
     }
   })
 }
 api.tick(t=>{now=t});
 shadeShop();painter();groceryRun()
}

