'use strict';
// 星釀魔藥課 • 栗博士。All moving parts are children of the desk, in metres.
// The caller owns elapsed time and the mood envelope. No global tick or hidden timers.
function buildElixirTutor(api){
 const s=Math.sin,c=Math.cos,both=[-1,1],half=PI*.5;
 let seedLocal=31156;
 const roll=(a=0,b=1)=>{seedLocal=(Math.imul(seedLocal,1664525)+1013904223)>>>0;return a+(b-a)*seedLocal/4294967296};
 const choose=a=>a[Math.floor(roll(0,a.length))];
 const ivory=0xfff0cf,vanilla=0xffdfa1,cream=0xffecc3,sand=0xfcb774,caramel=0xcc6b37,toast=0xa45134,
   bark=0x673239,umber=0x72312b,chestnut=0x9e4931,cinnamon=0xde8041,honey=0xffd579,gilt=0xffecaa,
   gold=0xffb949,brass=0xc0782b,lemon=0xffeb82,amber=0xf99529,mandarin=0xde6023,pink=0xff9292,
   coral=0xff685d,berry=0xbf2256,garnet=0x811e42,wine=0x5b1639,velvet=0x441632,plum=0x5d244d,
   rose=0xe75273,midnight=0x211632,navy=0x242141,blue=0x41457c,iris=0x7b67d4,lilac=0xc7afff,
   spruce=0x184551,teal=0x166366,lagoon=0x1fa693,mint=0x78f6cb,cyan=0x73efff,light=0xfffbed,
   walnut=0x482035,oak=0x79333b,cedar=0xa45339,mahogany=0x592435;
 const plush=mat({side:T.DoubleSide}),silk=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x36212d,shininess:14});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffd787,shininess:38});
 const glass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xfff6cd,shininess:43,transparent:true,opacity:.204,depthWrite:false});
 glass.forceSinglePass=true;
 const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const cloud=new T.MeshBasicMaterial({map:halo,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.66});
 const place=(parent,x=0,y=0,z=0)=>{
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 };
 const desk=place(scene,0,0,-9.266),tutor=place(desk,0,1.25,-.206),body=place(tutor),head=place(body,0,2.208,0);
 function star(x,y,z,r,col=gilt,m=bright,n=4){
   const path=[];
   for(let j=0;j<2*n;j++){
     const a=j*PI/n,w=j%2?r*.382:r;
     path.push([s(a)*w,c(a)*w])
   }
   at(x,y,z,0,()=>face(path,0,col,m))
 }
 function haze(x,y,z,r,col){plane(x,y,z,r,r,col,cloud)}
 function curve(n,fn,r,col,m=plush,k=5){
   let a=fn(0);
   for(let j=1;j<=n;j++){
     const p=fn(j/n);beam(...a,...p,r,col,m,k);a=p
   }
 }
 function grid(n,q,fn,col,m=plush,tex=(u,v)=>[u,v]){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){
     const u=i/n,v=j/q;
     pos.push(...fn(u,v));uv.push(...tex(u,v));
     if(i<n&&j<q){
       const k=i*(q+1)+j;
       idx.push(k,k+q+1,k+1,k+1,k+q+1,k+q+2)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }
 function oval(x,y,z,w,h,d,col,m=plush,n=20,k=12){
   const geo=cached('栗博士'+n+'/'+k,()=>new T.SphereGeometry(1,n,k));
   b.emit(geo,matrix(x,y,z,w,h,d,0,0,0),col,m)
 }
 function turning(profile,col,m=plush,n=20){
   const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }
 // The rachis follows the curve of the vane. Rotation zero points down.
 function feather(x,y,z,w,l,a,col,bend=.041,vein=false,ry=0,rx=0){
   at(x,y,z,ry,()=>{
     grid(8,8,(u,v)=>{
       const q=u*TAU,t=Math.pow(v,.8),r=Math.pow(Math.max(0,s(PI*t)),.634);
       return [r*w*s(q)+bend*.19*v*v,-l*v,r*w*.376*c(q)+bend*v*v]
     },col);
     if(vein)curve(4,u=>{
       const v=.088+u*.65;
       return [bend*.19*v*v,-l*v,w*.38*Math.pow(s(PI*v**.8),.634)+bend*v*v]
     },.0056,vanilla,plush,4)
   },1,rx,a)
 }

 const irisMat=new T.MeshBasicMaterial({map:paint(512,512,(ctx,w,h)=>{
   ctx.translate(256,256);
   function circle(x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
   const dawn=ctx.createLinearGradient(0,-213,34,226);
   dawn.addColorStop(0,'#32192d');dawn.addColorStop(.42,'#78332c');dawn.addColorStop(.81,'#de7228');dawn.addColorStop(1,'#fff388');
   circle(0,0,260,'#351626');circle(0,0,232,dawn);
   for(let j=0;j<88;j++){
     ctx.save();ctx.rotate(j*TAU/88);ctx.fillStyle=j%3?'#ffb33d50':'#60213a90';ctx.fillRect(-3,149,6,roll(32,77));ctx.restore()
   }
   const dusk=ctx.createLinearGradient(0,-238,48,192);
   dusk.addColorStop(0,'#372443');dusk.addColorStop(.62,'#140c23');dusk.addColorStop(1,'#371632');
   circle(0,-22,176,dusk);
   for(const [u,v,r] of [[-97,-124,99],[85,91,62]]){
     const g=ctx.createRadialGradient(u,v,0,u,v,r);
     g.addColorStop(0,'#fff6eeaa');g.addColorStop(1,'#ffe1af00');circle(u,v,r,g)
   }
   circle(-83,-109,47,'#fffdf6');circle(-7,-147,14,'#fff6d7');
   circle(107,91,21,'#fffbd2');circle(128,56,8,'#fff9ca');
   for(let i=0;i<8;i++){
     const a=(i-4)*.225;
     circle(s(a)*208,c(a)*208,i%2?5:8,'#fff985ba')
   }
 })});
 const pupils=place(head,0,.023,.714);
 batch('栗博士 • 琥珀色眼睛',()=>{
   for(const d of both){
     oval(.379*d,0,-.016,.244,.282,.061,umber,plush,24,12);
     grid(40,7,(u,v)=>{
       const r=v,a=TAU*u;
       return [.379*d+r*.229*s(a),r*.259*c(a),.012+.046*Math.sqrt(1-r*r)]
     },ivory,irisMat,(u,v)=>[.5+v*.498*s(TAU*u),.5+v*.498*c(TAU*u)]);
     oval(.379*d-.052,.111,.055,.036,.027,.011,light,bright,12,8)
   }
 },pupils,false);
 const brow=place(head);
 batch('眉羽',()=>{
   for(const d of both){
     feather(.139*d,.329,.628,.071,.365,d*1.691,vanilla,.008);
     curve(9,t=>[d*(.204+.263*t),.283+.049*s(t*PI)+.017*c(t*PI),.701-.061*t*t],.023,toast,plush,6)
   }
 },brow,false);
 batch('栗博士 • 杏色面盤',()=>{
   oval(0,0,0,.947,.767,.661,chestnut,plush,44,26);
   oval(0,-.304,.426,.542,.324,.233,cream,plush,30,18);
   for(const d of both){
     for(let j=0;j<5;j++){
       const x=.539+.045*j;
       feather(d*x,.303-j*.07,.122,.152,.569-j*.038,d*(2.51-j*.121),
         [chestnut,umber,cinnamon,caramel,toast][j],.071)
     }
     // Two concentric fans of feathers keep the cheeks soft even in profile.
     for(let j=0;j<18;j++){
       const a=j*TAU/18,rad=.337,u=.379+rad*s(a),v=.011-rad*c(a);
       const depth=.536-.097*Math.max(0,s(a));
       feather(d*u,v,depth,.103,.175+.071*Math.max(0,c(a)),d*a,choose([vanilla,sand,cream]),-.091)
     }
     oval(.378*d,.012,.508,.456,.474,.209,cream,plush,32,18);
     oval(.378*d,.028,.554,.377,.393,.161,ivory,plush,28,16);
     for(let j=0;j<6;j++){
       const k=j*.356;
       feather((.722-.03*j)*d,-.124-j*.053,.433+.041*s(k),
        .104,.304-.011*j,d*(1.42-.165*j),j%2?cream:vanilla,.014)
     }
     oval(d*.647,-.284,.621,.121,.057,.021,pink,plush,18,10);
     for(let j=-1;j<=1;j++)oval(d*(.647+.041*j),-.275-.008*c(j*2),.643,.011,.017,.006,ivory,bright,8,6);
     for(let j=0;j<4;j++){
       const a=j*.139;
       feather(d*(.84-.102*j),-.214-.112*j,.274,.092,.247,d*(1.047-a),j%2?toast:caramel,-.03)
     }
     for(let i=0;i<4;i++){
       feather(d*(.261+.126*i),.599-i*.032,.431,.092,.164+.032*i,d*(.633+.048*i),
        i%2?toast:caramel,.016)
     }
   }
   for(let j=-2;j<=2;j++){
     const x=.085*j;
     feather(x,.489-Math.abs(j)*.019,.587-.021*Math.abs(j),.064,.302-.063*Math.abs(j),-.282*j,
       j%2===0?caramel:vanilla,.181-.021*Math.abs(j))
   }
   for(let k=0;k<3;k++)for(let j=-4;j<=4;j++){
     const t=Math.abs(j);
     feather(.077*j,-.464+.078*k+.021*t,.614+.047*k-.013*t,.096,.214-.011*t,.136*j,j%2===0?cream:ivory,-.096)
   }
   for(const d of both)for(let i=0;i<5;i++){
     const t=i*.259;
     feather(d*(.509+.188*s(t)),.594-.179*i,.412,.053,.133,.156*d,caramel,.032)
   }
   // Upper beak bends down at the tip. The lower half is hinged separately.
   grid(24,14,(u,v)=>{
     const a=u*PI,r=(1-v**2)*(.109+v*.091);
     return [r*c(a),-.134+r*s(a)*.871-.111*v**4,.69+.24*v]
   },gold,silk);
   for(const d of both)oval(.059*d,-.059,.805,.011,.019,.018,caramel,plush,10,6)
 },head,false);
 const jaw=place(head,0,-.128,.696);
 batch('栗博士 • 說話',()=>{
   oval(0,-.014,.077,.108,.054,.133,mandarin,silk,20,10);
   oval(0,.004,.087,.088,.025,.103,bark,plush,18,10)
 },jaw,false);
 batch('栗博士 • 黃銅圓鏡',()=>{
   for(const d of both){
     const x=d*.398,y=.016,z=.781;
     ring(x,y,z,.359,.033,brass,metal,0,0,0,48);
     ring(x,y,z+.031,.361,.016,gilt,metal,0,0,0,48);
     ring(x,y,z+.022,.338,.01,gold,metal,0,0,0,42);
     // Pair of short reflections on each rim; the pupil stays completely clear.
     curve(11,t=>{
       const a=.842+t*.682;return [x-.301*s(a),y+.301*c(a),z+.034]
     },.0082,light,bright,5);
     curve(9,t=>{
       const a=.714+t*.581;return [x+.302*s(a),y-.302*c(a),z+.034]
     },.0053,gilt,bright,4);
     orb(d*.782,.019,.752,.059,.059,.066,gold,metal,1);
     curve(10,t=>[d*(.773+.146*s(t*1.842)),.029+.083*s(PI*t),.757-.687*t],.028,brass,metal);
     for(const j of [-1,1])orb(d*(.783+j*.027),.024,.814,.013,.016,.012,light,bright)
   }
   curve(10,t=>[(t-.5)*.123,.038+.05*s(PI*t),.792+.019*s(PI*t)],.023,gold,metal,7);
   // A short spectacle chain, tucked into the cheek fan.
   curve(12,t=>[.786+.139*t,-.012-.307*s(PI*t),.736-.418*t],.009,gold,metal);
   for(let j=0;j<9;j++){
     const t=(j+.5)/9;
     orb(.786+.139*t,-.012-.307*s(PI*t),.736-.418*t,.021,.023,.022,j%3?gold:mint,metal)
   }
 },head,false);
 const hat=place(head,-.037,.638,-.041);
 hat.rotation.set(.038,.244,-.114,'YXZ');
 batch('栗博士 • 星院方帽',()=>{
   cyl(0,.061,0,.534,.597,.264,navy,silk,32);
   cyl(0,-.033,0,.61,.61,.046,brass,metal,32);
   cyl(0,.019,0,.598,.599,.054,berry,silk,32);
   box(0,.226,0,1.306,.091,1.306,midnight,silk,PI/4);
   box(0,.247,0,1.322,.021,1.322,gold,metal,PI/4);
   box(0,.283,0,1.313,.056,1.313,navy,silk,PI/4);
   for(let i=0;i<4;i++)at(0,.312,0,i*half+PI/4,()=>{
     box(0,.003,.555,1.134,.009,.014,brass,metal);
     for(const d of both)at(d*.449,.019,.452,0,()=>star(0,0,0,.067,gold,metal),1,-half)
   });
   cyl(0,.331,0,.099,.105,.061,gold,metal,18);
   curve(10,t=>[-.861*t,.355+.094*s(PI*t),.183*t],.021,brass,metal);
   sparklePin();
   function sparklePin(){
     at(0,.022,.607,0,()=>{
       ring(0,0,0,.11,.017,gold,metal,0,0,0,20);
       star(0,0,.018,.113,gilt,metal,5)
     })
   }
 },hat,false);
 const tassel=place(hat,-.861,.355,.183);
 batch('栗博士 • 帽穗',()=>{
   cyl(0,-.204,0,.013,.015,.424,gold,metal,8);
   orb(0,-.424,0,.067,.076,.065,amber,metal,1);
   cyl(0,-.495,0,.053,.057,.058,gilt,metal,12);
   for(let j=0;j<10;j++){
     const a=j*TAU/10;
     beam(s(a)*.026,-.512,c(a)*.026,s(a)*.079,-.796-.023*c(4*a),c(a)*.079,.019,j%3?gold:honey,plush,5,.031)
   }
 },tassel,false);

 const feet=batch('栗博士 • 栗色小爪',()=>{
   for(const d of both){
     oval(.311*d,.124,.131,.199,.121,.269,amber,silk,18,10);
     for(let j=-1;j<=1;j++)at(.311*d+.092*j,.102,.247,j*.19,()=>{
       oval(0,0,.099,.074,.079,.161,gold,plush,16,10);
       beam(0,.005,.217,0,-.072,.331,.046,umber,plush,7,.009)
     });
     shadow(.311*d,0,.116,.673,.793)
   }
 },tutor,false);
 const coat=place(body);
 batch('栗博士 • 絲絨學院袍',()=>{
   for(let j=-3;j<=3;j++)feather(.091*j,.763,-.39,.135,.782,.076*j,j%2?toast:bark,-.391);
   turning([[.42,.196],[.633,.25],[.699,.338],[.706,.708],[.668,1.052],[.629,1.291],
     [.484,1.542],[.311,1.64],[.026,1.69]],velvet,silk,40);
   for(const h of [.318,.367])ring(0,h,0,.743,.017,gold,metal,half,0,0,42);
   grid(40,10,(u,v)=>{
     const a=u*TAU,r=.73+.016*s(4.14*v)+.011*c(13*a)-.02*v;
     return [r*s(a),.319+.925*v,r*c(a)]
   },wine,silk);
   for(let j=-4;j<=4;j++){
     const a=j*.452;
     at(.761*s(a),.486,.761*c(a),a,()=>{
       star(0,0,0,j%2?.038:.06,gold,metal)
     })
   }
   for(let j=0;j<4;j++){
     for(let i=-j;i<=j;i++){
       const x=i*.079,y=.788+j*.201;
       feather(x,y,.758-.004*i*i,.087,.182,.09*i,j%2?ivory:cream,.014)
     }
   }
   for(const d of both){
     // A broad stitched lapel with a narrow raised gold edge.
     grid(6,11,(u,v)=>{
       const x=.037+.362*v+u*(.113+.112*v);
       return [d*x,.613+.787*v+.126*u,.757-.243*v*v-.116*u+.036*s(u*PI)]
     },garnet,silk);
     for(const u of [0,.161,1])curve(10,t=>{
       const x=.041+.362*t+u*(.113+.112*t);
       return [d*x,.612+.787*t+.126*u,.761-.243*t*t-.116*u+.036*s(u*PI)]
     },u===.161?.005:.013,gold,metal);
     for(let j=0;j<4;j++){
       const t=.16+.194*j;
       star(d*(.117+.402*t),.67+.828*t,.766-.241*t*t,.039,gilt,metal)
     }
     oval(.466*d,1.283,.024,.277,.211,.471,navy,silk,18,10);
     // Folded teal bow tie fastened with a five-pointed brooch.
     at(.154*d,1.193,.741,0,()=>{
       oval(0,0,0,.169,.124,.068,teal,silk,20,12);
       oval(.046*d,.037,.041,.097,.039,.031,lagoon,silk,16,8)
     },1,0,.163*d)
   }
   // A small engraved timepiece clipped to the right lapel.
   curve(16,t=>[.214+.232*t,.873-.117*s(PI*t)+.088*t,.749-.173*t*t],.009,gold,metal,5);
   at(.439,.817,.633,.498,()=>{
     cyl(0,0,0,.099,.099,.034,brass,metal,20,half);
     cyl(0,0,.021,.081,.081,.015,cream,plush,20,half);
     ring(0,.118,0,.024,.008,gold,metal,0,0,0,12);
     beam(0,0,.034,.056,.028,.034,.006,midnight);
     beam(0,0,.034,0,.048,.034,.006,midnight);
     orb(0,0,.039,.011,.011,.006,berry,plush)
   });
   for(const y of [.422,.566,.71]){
     oval(0,y,.766,.043,.043,.019,gold,metal,12,8)
   }
   cyl(0,1.179,.841,.122,.119,.064,brass,metal,20,half);
   cyl(0,1.179,.875,.102,.102,.029,navy,plush,20,half);
   star(0,1.179,.892,.104,honey,bright,5);
   orb(0,1.179,.906,.037,.037,.019,mint,metal,1)
 },coat,false);
 const arms=[];
 for(const d of both){
   const pivot=place(body,.556*d,1.214,.085);pivot.scale.x=d;
   const wing=place(pivot);arms.push(wing);
   batch('栗博士 • 絨羽與袖口',()=>{
     oval(.177,0,0,.343,.303,.357,garnet,silk,24,14);
     cyl(.332,.004,0,.269,.294,.216,navy,silk,28,0,0,-half);
     for(const x of [.254,.377,.428])cyl(x,0,0,.312-x*.073,.316-x*.073,.024,gold,metal,20,0,0,-half);
     for(let j=0;j<4;j++){
       const a=TAU*j/4;
       at(.339,0,0,0,()=>star(0,0,.306,.029,gilt,metal),1,a)
     }
     for(let j=0;j<5;j++){
       feather(.409,.168-.084*j,-.015+.061*j,.126,.487+.081*s(j*.783),1.843-.168*j,
         [umber,toast,cinnamon,toast,bark][j],.097,true)
     }
     for(let j=0;j<4;j++){
       feather(.397,.138-.087*j,.208,.079,.356+.037*s(j*1.19),1.801-.119*j,
         j%2?caramel:cinnamon,.112,true)
     }
     if(d===1){
       for(let j=0;j<3;j++)oval(.758,-.088+.065*j,.321,.079,.046,.055,j%2?sand:vanilla,plush,14,8)
     }
   },wing,false)
 }
 const wand=place(arms[1],.773,-.021,.32);
 batch('栗博士 • 引星杖',()=>{
   cyl(0,.432,0,.027,.046,1.548,umber,plush,12);
   cyl(0,-.076,0,.046,.052,.541,navy,plush,12);
   for(const [r,y] of [[.066,-.302],[.056,.08],[.053,.179],[.061,1.156],[.078,1.236]]){
     cyl(0,y,0,r,r,.054,gold,metal,12)
   }
   orb(0,-.349,0,.07,.085,.069,gold,metal,1);
   ring(0,1.432,0,.167,.024,gold,metal,0,0,0,23);
   star(0,1.429,.021,.229,honey,bright,5);
   star(0,1.429,.029,.147,ivory,bright,5);
   orb(0,1.429,.047,.071,.074,.053,mint,metal,1);
   haze(0,1.434,.089,.913,honey)
 },wand,false);
 const sparks=place(wand,0,1.432,0);
 batch('栗博士 • 星火',()=>{
   for(let i=0;i<13;i++){
     const a=i*2.411,r=.269+.155*s(a*4.73),x=r*s(a),y=r*c(a);
     star(x,y,0,i%2?.026:.044,[mint,ivory,gold][i%3]);
     haze(x,y,.01,.206,i%2?cyan:honey)
   }
 },sparks,false);

 const tablet=new T.MeshBasicMaterial({map:paint(1024,320,(ctx,w,h)=>{
   const bg=ctx.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#603028');bg.addColorStop(.61,'#40212f');bg.addColorStop(1,'#652438');
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   const fg=ctx.createLinearGradient(0,0,0,h);
   fg.addColorStop(0,'#ffb950');fg.addColorStop(.548,'#fff7cb');fg.addColorStop(1,'#ffaf4b');
   ctx.lineWidth=6;ctx.strokeStyle=fg;
   for(let d of [14,27]){
     ctx.beginPath();ctx.roundRect(d,d,w-d*2,h-d*2,46);ctx.stroke()
   }
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 194px "DFKai-SB","PMingLiU",serif';
   for(let j=0;j<3;j++){
     const x=w*.5+(j-1)*197;
     ctx.fillStyle='#291729';ctx.fillText('栗博士'[j],x+6,h*.562);
     ctx.fillStyle=fg;ctx.fillText('栗博士'[j],x,h*.544)
   }
   for(const d of both){
     ctx.save();ctx.translate(w*.5+d*376,h*.5);
     ctx.beginPath();ctx.arc(0,0,43,0,TAU);ctx.stroke();
     for(let j=0;j<8;j++){
       ctx.rotate(PI/4);ctx.beginPath();ctx.moveTo(-12,29);ctx.lineTo(0,81);ctx.lineTo(12,29);ctx.fill()
     }
     ctx.beginPath();ctx.arc(0,0,14,0,TAU);ctx.fill();ctx.restore()
   }
 })});
 function medallion(x,y,z,r){
   cyl(x,y,z,r,r,.037,brass,metal,24,half);
   cyl(x,y,z+.026,r*.9,r*.9,.037,navy,silk,24,half);
   ring(x,y,z+.051,r*.732,.012,gilt,metal,0,0,0,18);
   star(x,y,z+.056,r*.737,gold,metal,8);
   orb(x,y,z+.071,r*.258,r*.258,.034,lagoon,metal,1)
 }
 function deskFrame(){
   box(0,1.141,0,5.799,.187,2.593,oak);
   box(0,1.219,0,5.782,.062,2.571,cedar);
   box(0,1.168,0,5.814,.027,2.609,gold,metal);
   box(0,1.054,0,5.673,.111,2.423,walnut);
   box(0,1.005,0,5.693,.059,2.451,brass,metal);
   box(0,.573,0,5.343,1.017,2.174,walnut);
   for(const d of both){
     box(d*1.774,.542,1.087,1.277,.791,.074,mahogany);
     box(d*1.774,.542,1.131,1.122,.678,.031,cedar);
     box(d*1.774,.542,1.152,1.051,.599,.017,mahogany);
     medallion(d*1.774,.542,1.198,.227);
     for(const k of both){
       for(const q of both){
         const x=d*1.774+k*.41;
         star(x,.542+q*.178,1.174,.049,gold,metal);
         box(x-.116*k,.542+q*.212,1.176,.123,.013,.022,brass,metal)
       }
       curve(13,t=>[d*1.774+k*(.218+.166*s(PI*t)),.542+.131*c(PI*2*t),1.183],.012,brass,metal,4)
     }
     for(const k of both){
       const x=d*2.593,z=k*1.011;
       box(x,.511,z,.289,.997,.273,mahogany);
       cyl(x,.534,z,.161,.184,.746,oak,base,10);
       for(let j=0;j<8;j++)cyl(x+.164*s(j*PI*.25),.561,z+.164*c(j*PI*.25),.023,.023,.567,brass,base,6);
       for(const y of [.082,.227,.905]){
         box(x,y,z,.367,.153,.345,cedar);
         box(x,y-.038,z,.383,.032,.367,gold,metal)
       }
       at(d*2.694,.542,k*.474,d*half,()=>{
         box(0,0,0,.768,.722,.041,cedar);box(0,0,.019,.697,.654,.034,mahogany);
         medallion(0,0,.044,.211)
       })
     }
   }
   box(0,.13,0,5.343,.197,2.273,mahogany);
   box(0,.192,0,5.388,.029,2.296,brass,metal);
   // Embroidered runner, wrapped over the front edge and cut to a point.
   box(0,1.256,.077,2.154,.013,2.426,spruce);
   for(const d of both){
     box(1.025*d,1.264,.077,.033,.009,2.423,gold,metal);
     box(.982*d,1.264,.077,.012,.009,2.423,gold,metal)
   }
   for(const [r,col,z] of [[1.073,brass,1.307],[1.024,spruce,1.321],[.961,teal,1.326]]){
     face([[-r,1.26],[r,1.26],[r,.399],[0,.13+.48*(1.073-r)],[-r,.399]],z,col,plush)
   }
   box(0,.795,1.346,1.763,.566,.072,mahogany);
   box(0,.795,1.382,1.677,.538,.033,brass,metal);
   plane(0,.795,1.404,1.641,.516,gilt,tablet);
   for(let j=-6;j<=6;j++){
     const x=j*.137;
     star(x,.348+Math.abs(x)*.192,1.337,j%2?.029:.047,gold,metal)
   }
   star(0,.36,1.346,.134,gilt,metal,8);
   for(const d of both)for(let j=0;j<4;j++){
     const x=d*(.068+j*.251),y=.168+.248*Math.abs(x);
     cyl(x,y-.061,1.316,.013,.029,.091,gold,metal,6);
     orb(x,y-.011,1.318,.023,.031,.023,honey,metal)
   }
   shadow(0,1.256,-.163,2.311,1.593)
 }

 const journalTexture=paint(1536,832,(ctx,w,h)=>{
   const ink='#673647',foil='#b3732f',ink2='#91523f';
   ctx.fillStyle='#ffeab9';ctx.fillRect(0,0,w,h);
   for(let j=0;j<2390;j++){
     ctx.fillStyle=j%2?'#a5713934':'#ffffff79';ctx.fillRect(roll(0,w),roll(0,h),roll(1,9),roll(1,4))
   }
   for(const x of [0,768]){
     const gradient=ctx.createLinearGradient(x,0,x+768,0);
     gradient.addColorStop(0,'#55201463');gradient.addColorStop(.09,'#fff3e326');
     gradient.addColorStop(.93,'#fff4e311');gradient.addColorStop(1,'#7b351b77');
     ctx.fillStyle=gradient;ctx.fillRect(x,0,768,h);
     ctx.strokeStyle=foil;
     for(const d of [24,37]){
       ctx.lineWidth=d===24?5:2;
       ctx.strokeRect(x+d,d,768-2*d,h-2*d)
     }
     ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='bold 62px "DFKai-SB","PMingLiU",serif';
     ctx.fillText(x?'觀 察 筆 記':'星 釀 魔 藥',x+384,102);
     ctx.fillRect(x+183,149,402,3)
   }
   ctx.save();ctx.translate(386,411);ctx.strokeStyle=ink2;
   function circle(r){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}
   for(const r of [216,199,163,81])circle(r);
   for(let i=0;i<3;i++){
     ctx.rotate(TAU/3);
     ctx.beginPath();ctx.moveTo(0,-163);ctx.lineTo(141,82);ctx.lineTo(-141,82);ctx.closePath();ctx.stroke();
     ctx.beginPath();ctx.arc(0,-132,44,0,TAU);ctx.stroke()
   }
   for(let j=0;j<24;j++){
     ctx.rotate(TAU/24);ctx.fillRect(-2,-205,5,17);
     if(j%4===0){ctx.beginPath();ctx.arc(0,-184,9,0,TAU);ctx.stroke()}
   }
   ctx.lineWidth=6;ctx.fillStyle='#498f79';ctx.beginPath();ctx.moveTo(-22,-53);ctx.lineTo(-21,-12);
   ctx.bezierCurveTo(-102,72,98,72,21,-12);ctx.lineTo(24,-54);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.restore();
   for(let i=0;i<13;i++){
     let x=i<3?109:877;
     const y=i<3?677+i*39:209+(i-3)*45;
     ctx.lineWidth=3;ctx.strokeStyle=i<3?ink2:ink;
     for(let j=0;j<7;j++){
       ctx.beginPath();ctx.moveTo(x,y);
       for(let k=0;k<6;k++){
         const h=roll(1,3);
         ctx.bezierCurveTo(x+roll(4,12),y-11*h,x-3,y+7*h,x+11,y);x+=11
       }
       ctx.stroke();x+=roll(10,19)
     }
   }
   ctx.strokeStyle='#96634a';ctx.lineWidth=2;
   for(let j=0;j<3;j++){
     ctx.beginPath();ctx.moveTo(872,669+j*42);ctx.lineTo(1431,669+j*42);ctx.stroke()
   }
 });
 // A three-line incantation appears at the actual position of the nib.
 // The ink fades as the pen returns to the page instead of redrawing a canvas.
 const write={value:0};
 const paper=new T.ShaderMaterial({
   uniforms:{page:{value:journalTexture},writing:write},side:T.DoubleSide,
   vertexShader:`
     varying vec2 sheet;
     void main(){
       sheet=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 sheet;
     uniform sampler2D page;
     uniform float writing;
     void main(){
       vec3 parchment=texture2D(page,sheet).rgb;
       float u=(sheet.x-.571)/.327;
       float v=(.212-sheet.y)/.053;
       float row=floor(v+.5);
       float curl=u*88.+row*1.971;
       float y=v-row+.171*sin(curl)+.07*sin(curl*2.);
       float ink=1.-smoothstep(.034,.094,abs(y));
       ink*=step(0.,row)*step(row,2.)*step(0.,u)*step(u,1.);
       ink*=step(row+.832*u,writing)*(1.-smoothstep(2.846,3.,writing));
       gl_FragColor=vec4(mix(parchment,vec3(.118,.049,.079),ink),1.);
       #include <colorspace_fragment>
     }`
 });
 const pageY=(u,v)=>1.339+.157*v+.042*s(Math.abs(2*u-1)*PI);
 function journal(){
   box(0,1.348,.844,1.819,.044,.805,mahogany,plush,0,.174);
   for(const d of both){
     box(.431*d,1.368,.833,.845,.071,.734,sand,base,0,.19);
     box(.438*d,1.375,.833,.845,.059,.742,cream,base,0,.19)
   }
   grid(52,6,(u,v)=>[(u-.5)*1.762,pageY(u,v),1.224-.754*v],cream,paper);
   for(const d of both){
     grid(26,4,(u,v)=>[.882*u*d,1.288+v*(.051+.042*s(u*PI)),1.225],vanilla);
     grid(24,4,(u,v)=>[.882*u*d,1.444+v*(.052+.042*s(u*PI)),.467],vanilla)
   }
   box(-.122,1.224,1.291,.064,.183,.022,berry,plush,0,-.64);
   star(-.121,1.141,1.348,.046,gold,metal,5)
 }
 const pen=place(desk);
 batch('栗博士 • 自動書寫的翠羽',()=>{
   cyl(0,.133,0,.026,.002,.266,gold,metal,10);
   cyl(0,.319,0,.011,.029,.127,brass,metal,10);
   for(const y of [.191,.259,.363])cyl(0,y,0,.037,.038,.023,navy,silk,10);
   curve(14,t=>[.122*t*t,.301+.946*t,-.068*t*t],.014,brass,metal);
   for(const d of both){
     // Each barb grows from the central shaft. Short cuts break up the trailing edge.
     for(let i=0;i<25;i++){
       const t=i/25,v=.346+t*.776,q=Math.sin((t+.03)*PI);
       const width=(d===1?.118:.142)*Math.sqrt(Math.max(q,0))*(i%9===3?.71:1);
       const col=i%5?d===1?teal:lagoon:mint;
       grid(5,2,(u,k)=>[
         .092*t*t+d*width*u+.018*u*u,
         v+(.192-.102*t)*u+.052*k-.057*s(u*PI),
         -.058*t*t+.024*s(u*PI)
       ],col,silk)
     }
   }
   star(0,.355,.037,.073,honey,metal,5);
   star(0,.028,.018,.041,ivory);
   haze(0,.028,.021,.229,honey)
 },pen,false);

 function tome(w,h,d,col){
   box(0,h*.499,0,w-.062,h-.023,d-.041,vanilla);
   for(const v of [.017,h-.017])box(0,v,0,w,.035,d,col,silk);
   box(0,h*.497,d*.5,w-.012,h,.073,col,silk);
   for(const k of both){
     for(const v of [.321,.366])box(k*v*w,h*.494,d*.5+.043,.019,h*.942,.017,brass,metal);
     box(0,h+.003,k*(d*.5-.042),w-.099,.008,.012,gold,metal);
     box(k*(w*.5-.051),h+.003,0,.012,.008,d-.082,gold,metal)
   }
   for(let j=-2;j<=2;j++)star(j*.111,h*.512,d*.5+.044,j===0?.057:.027,gilt,metal);
   for(let i=0;i<8;i++)box((i%2?.5:-.5)*(w-.062),h*(i+1)/10,0,.003,.006,d-.051,sand)
 }
 function phial(col,stopper=true,label=true){
   turning([[.119,.015],[.186,.055],[.211,.169],[.19,.284],[.092,.391],[.067,.433],[.067,.561],[.08,.566]],0xb6f6ff,glass,20);
   turning([[0,.021],[.111,.021],[.177,.062],[.201,.169],[.18,.284],[.153,.311],[0,.311]],col,silk,22);
   cyl(0,.311,0,.155,.155,.007,col,bright,20);
   ring(0,.562,0,.076,.015,gilt,metal,half,0,0,16);
   cyl(0,.45,0,.076,.077,.032,gold,metal,18);
   if(stopper){
     cyl(0,.59,0,.067,.058,.121,cedar,base,14);
     cyl(0,.643,0,.07,.069,.021,brass,metal,14)
   }
   if(label){
     cyl(0,.177,.202,.082,.082,.023,vanilla,plush,8,half);
     cyl(0,.177,.218,.068,.068,.015,spruce,plush,8,half);
     star(0,.177,.228,.043,gilt,metal)
   }
   for(let j=0;j<14;j++){
     const a=j*2.4,k=.165;
     orb(k*s(a),roll(.098,.303),k*c(a),.014,.017,.014,ivory,bright)
   }
   curve(7,t=>[-.088,.13+.166*t,.187-.019*(2*t-1)**2],.007,light,bright);
   haze(0,.268,.099,.691,col)
 }
 function still(){
   // The retort sits on a three-foot copper trivet over a blue spirit flame.
   shadow(0,0,.072,1.096,1.222);
   cyl(0,.031,0,.459,.476,.061,mahogany,base,22);
   cyl(0,.073,0,.454,.452,.033,gold,metal,22);
   cyl(0,.121,0,.184,.241,.111,navy,silk,18);
   cyl(0,.197,0,.11,.136,.058,brass,metal,18);
   oval(0,.283,0,.059,.116,.061,mint,bright,14,9);
   haze(0,.292,.017,.653,cyan);
   for(let j=0;j<3;j++)at(0,0,0,j*TAU/3+PI,()=>{
     beam(0,.068,.433,0,.414,.303,.028,brass,metal);
     orb(0,.126,.422,.043,.058,.043,gold,metal,1)
   });
   ring(0,.399,0,.343,.041,brass,metal,half,0,0,28);
   // The transparent neck and the bright solution are separate meshes.
   turning([[.088,.333],[.298,.347],[.344,.412],[.386,.637],[.353,.828],[.277,.986],
      [.153,1.074],[.089,1.157],[.089,1.437],[.127,1.467]],cyan,glass,32);
   turning([[0,.352],[.283,.352],[.332,.416],[.37,.632],[.346,.777],[0,.777]],lagoon,silk,28);
   cyl(0,.782,0,.347,.347,.011,mint,bright,28);
   ring(0,.571,0,.395,.024,brass,metal,half,0,0,28);
   for(let i=0;i<19;i++){
     const a=i*2.4;
     orb(.365*s(a),.636+.109*s(i*1.34),.365*c(a),.018,.019,.018,i%2?mint:cyan,bright)
   }
   curve(12,t=>[-.127,.531+.438*t,.369-.093*(t-.326)**2-.144*t**4],.013,light,bright);
   for(const y of [1.139,1.306,1.414,1.453])cyl(0,y,0,.124,.126,.039,gold,metal,18);
   cyl(0,1.533,0,.069,.111,.144,brass,metal,16);
   curve(16,t=>[.355*(1-c(PI*t)),1.562+.326*s(PI*t),0],.028,brass,metal,8);
   curve(42,t=>[.868-.158*c(t*TAU*3.5),1.562-.646*t,.158*s(t*TAU*3.5)],.02,gold,metal,8);
   beam(1.026,.923,0,1.026,.594,-.101,.023,brass,metal);
   at(1.026,0,-.101,0,()=>phial(lilac,false,true),1.109);
   haze(0,.792,.251,1.027,mint);
   ring(0,.351,0,.28,.018,gold,metal,half,0,0,20)
 }
 function props(){
   at(-2.342,1.253,-.593,0,still);
   for(let i=0;i<3;i++)at(-2.098,1.256+i*.163,.441,.121-.14*i,()=>tome(1.149-i*.046,.164,.812,[wine,spruce,navy][i]));
   at(-2.324,1.748,.447,-.283,()=>phial(coral),.939);
   at(-1.873,1.748,.393,.223,()=>phial(mint),.792);
   // A hand mortar with its pestle and a few curled leaves of star anise.
   at(-1.375,1.256,.903,0,()=>{
     turning([[.132,.017],[.19,.05],[.102,.106],[.188,.147],[.267,.302],[.265,.366],[.227,.365],[.198,.251],[0,.196]],navy,silk,24);
     ring(0,.341,0,.268,.016,gold,metal,half,0,0,20);
     ring(0,.072,0,.176,.013,gold,metal,half,0,0,18);
     star(0,.26,.252,.067,lemon,metal);
     beam(.038,.19,0,-.344,.649,0,.053,cedar,plush,12,.039);
     oval(-.337,.651,0,.071,.084,.068,brass,metal,16,8);
     for(let i=0;i<8;i++)feather(.097,.296,0,.041,.162+roll(0,.138),PI*.581+i*.243,i%2?teal:lagoon,.03)
   });
   for(let i=0;i<4;i++)at(2.224,1.253+i*.175,-.333,-.118+.126*i,()=>tome(1.221-i*.059,.175,1.12,[spruce,garnet,navy,teal][i]));
   at(2.201,1.954,-.25,0,()=>{
     shadow(0,0,0,.891);
     turning([[.358,.016],[.371,.065],[.284,.092],[.124,.126],[.114,.181],[.049,.227],[.046,.322]],brass,metal,24);
     cyl(0,.114,0,.214,.239,.037,navy,silk,24);
     beam(0,.183,0,0,.921,0,.031,brass,metal);
     orb(0,.231,0,.076,.087,.076,gold,metal,1)
   });
   for(let j=0;j<3;j++)at(1.532+.478*j,1.249,.594+.181*(j%2),.192*j,()=>phial([iris,rose,mint][j]),[.855,1.092,.931][j]);
   // Rolled notes, tied with narrow ribbons.
   for(let i=0;i<2;i++)at(-2.313,1.34,1.041+.157*i,-.039,()=>{
     cyl(0,0,0,.084,.084,.836,ivory,base,22,0,0,half);
     for(const d of both){
       cyl(d*.422,0,0,.051,.051,.019,sand,base,16,0,0,half);
       cyl(d*.434,0,0,.038,.038,.013,toast,base,16,0,0,half)
     }
     cyl(0,0,0,.088,.088,.099,i?berry:teal,base,16,0,0,half);
     orb(0,.089,0,.055,.036,.058,gold,metal,1)
   });
   for(let i=0;i<5;i++)at(2.04+i*.116,1.258,.998+roll(-.103,.109),i*.529,()=>{
     cyl(0,.072,0,.001,.059,.124,[teal,iris,amber,lilac,cyan][i],silk,5)
   });
   at(1.161,1.259,1.026,0,()=>{
     cyl(0,.098,0,.132,.154,.197,navy,silk,8);
     cyl(0,.214,0,.086,.14,.059,brass,metal,8);
     cyl(0,.249,0,.075,.074,.021,midnight,plush,12);
     star(0,.097,.149,.061,gold,metal)
   })
 }
 batch('栗博士 • 調製台',()=>{deskFrame();props();journal()},desk,false);
 const orbit=place(desk,2.201,2.718,-.244);
 batch('栗博士 • 黃道儀',()=>{
   for(let j=0;j<3;j++)ring(0,0,0,.409+j*.067,.021,j===1?brass:gold,metal,.54*j,.61*j,-.418,32);
   oval(0,0,0,.172,.171,.172,honey,bright,20,12);
   for(let j=0;j<3;j++)at(0,0,0,.61*j,()=>{
     const a=.976+j*2.339,u=(.407+.067*j)*s(a),v=(.407+.067*j)*c(a);
     oval(u,v,0,.091,.091,.091,[berry,lagoon,iris][j],metal,18,8)
   },1,.54*j,-.418);
   haze(0,0,.146,.908,gold)
 },orbit,false);
 const bubbles=batch('栗博士 • 星砂蒸氣',()=>{
   for(let i=0;i<18;i++){
     const a=i*2.4;
     orb(.121*s(a),i*.023,.125*c(a),.018,.018,.018,i%2?cyan:cream,bright,1)
   }
 },desk,false);

 // The offline teacher also works if the rig fails to load. The book,
 // orrery, quill and board scripts all keep their original timing.
 const professor=typeof mountCompanion==='function'?mountCompanion('Chestnut',tutor,[body,feet]):null;
 const height=3.47;
 let lesson=0,lastPose=0,prepared=false;
 function lecture(t,active){
   if(!prepared){
     professor.root.scale.setScalar(height);
     const tip=place(professor.rig.StarCore);
     tip.scale.setScalar(1/height);
     sparks.position.set(0,0,0);tip.add(sparks);
     batch('引星杖 • 星光',()=>haze(0,0,.119,.785,honey),tip,false);
     prepared=true
   }
   // Re-sample the authored clip each frame before layering the animated
   // explanation. The wand counter-rotates as the right wing rises.
   professor.pose(t);
   const r=professor.rig,dt=clamp(t-lastPose,0,.1);lastPose=t;
   lesson+=(active-lesson)*(1-Math.exp(-dt*8));
   const beat=lesson*s(5.13*t),point=.169*lesson+.09*beat;
   r.Head.rotateX(.237+.035*beat);r.Head.rotateZ(.037*lesson*c(3.11*t));
   r.Cord.rotateX(-.206);r.Cord.rotateZ(.062*beat);
   r.Jaw.rotateX(.137*lesson*s(13.61*t));
   r.LeftWing.rotateZ(-.218*lesson+.078*beat);
   r.RightWing.rotateZ(point);
   r.Wand.rotateZ(-point+.136*lesson*c(t*4.172))
 }
 return function update(t,joy=0){
   const active=clamp(joy,0,1),chatter=Math.abs(s(t*9.17)*c(t*3.213));
   if(professor?.ready)lecture(t,active);
   else{
     body.position.y=.012+.012*s(t*2.339)+active*.062*Math.abs(s(t*4.616));
     coat.scale.y=1+.009*s(t*2.339);
     head.position.y=2.208+.025*s(2.339*t)+active*.031*s(6.83*t);
     head.rotation.set(.322+.037*s(t*2.413)+active*.047*s(t*10.173),.091*s(t*.868),.054*c(t*1.502)+active*.048*s(t*5.269),'YXZ');
     const blink=Math.max(0,Math.cos(t*2.16+.837))**126;
     pupils.scale.y=Math.max(.026,1-.975*blink);
     pupils.position.x=.02*s(t*1.268);pupils.position.y=.003+.009*s(t*1.832)+active*.007;
     brow.position.y=.009*s(t*3.896)+active*.047;
     jaw.rotation.x=.143+chatter*(.188+.464*active);
     tassel.rotation.z=-.109+.096*s(t*2.241)+.161*s(t*5.271)*active;
     arms[0].rotation.z=-.858+.135*s(t*2.136)+active*(.881+.397*s(t*6.274));
     arms[1].rotation.z=-.394+.119*c(t*2.722)+active*(.815+.207*s(t*6.313));
     wand.rotation.z=-arms[1].rotation.z-.192+.102*s(t*2.116)-active*.167*s(t*6.012);
   }
   orbit.rotation.set(.356+.128*s(.779*t),t*.361,-.543);
   bubbles.position.set(-2.342,1.911+.093*s(3.201*t),-.593);bubbles.rotation.y=t*.738;
   const line=(t*.541)%3,progress=line%1,returning=Math.max(0,(progress-.832)/.168);
   write.value=line;
   const row=Math.floor(line),dist=Math.min(1,progress/.832)-returning,swirl=dist*88+row*1.971;
   const u=.571+.327*dist,v=.212-.053*row+.0091*s(swirl)+.0037*s(2*swirl);
   pen.position.set((u-.5)*1.762,pageY(u,v)+.011+.112*s(returning*PI),1.224-.754*v);
   pen.rotation.set(-.068+.053*s(t*11.328),.149*c(t*3.917),-.486+.044*s(t*16.221),'YXZ');
   sparks.rotation.z=t*.611;sparks.scale.setScalar(.751+.114*s(t*2.153)+active*.671)
 }
}

