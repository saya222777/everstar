'use strict';
// 白鷺船塢 • Moorings on the west bank. Deck props are drawn in local
// heights from the pier, while ships and waterbirds use the lake surface.
function buildLakeside(api){
 const deck=-2.5,water=-6,both=[-1,1],s=Math.sin,c=Math.cos;
 const teak=0x965133,oak=0x603532,cedar=0xb97647,burgundy=0x953648,
   parchment=0xffe3ae,ivory=0xfff2d6,navy=0x202b49,teal=0x186c71,lagoon=0x3f9393,
   mint=0x7ffff0,coral=0xda4841,sage=0x668340,flame=0xffbe56,peony=0xe06e88;
 let now=0,feed=-99,launch=-99;
 const planks=mat({map:paint(768,768,(ctx,w,h)=>{
   ctx.fillStyle='#472d34';ctx.fillRect(0,0,w,h);
   const row=h/13;
   for(let j=0;j<13;j++){
     const y=j*row,x0=rand(-w,0);
     for(let k=0;k<2;k++){
       const x=x0+w*k;
       ctx.fillStyle=pick(['#bd7755','#bc744d','#9f6146','#c68057','#a76648','#b37b5d','#aa674a']);
       ctx.fillRect(x+1,y+1,w-2,row-2);
       ctx.fillStyle='#ffe3a378';ctx.fillRect(x+2,y+1,w-4,2);
       for(let a=0;a<20;a++){
         const xx=x+rand(12,w-79);
         ctx.fillStyle=a%2?'#6b312f52':'#f9c88a44';
         ctx.fillRect(xx,y+rand(4,row-3),rand(17,126),rand(.6,2.1))
       }
       for(const t of both)for(const d of both){
         ctx.fillStyle='#482f30';ctx.beginPath();ctx.arc(x+w*(.5+.478*t),y+row*(.5+d*.266),2.7,0,TAU);ctx.fill()
       }
     }
   }
 })});
 const roof=mat({map:slate.map,side:T.DoubleSide});
 const plaque=new T.MeshBasicMaterial({map:paint(768,160,(ctx,w,h)=>{
   ctx.fillStyle='#173e49';ctx.fillRect(0,0,w,h);
   for(const d of [7,17]){
     ctx.strokeStyle=d===7?'#ffc464':'#d19e62';ctx.lineWidth=d===7?5:2;ctx.strokeRect(d,d,w-2*d,h-2*d)
   }
   ctx.fillStyle='#ffe8b6';ctx.font='bold 92px "PMingLiU",serif';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.fillText('白 鷺 船 塢',384,86);
   for(const x of [76,692])compassStar(ctx,x,80,31,8,'#f8bd56')
 })});
 // A custom crest stitched onto the sails.
 const sailArt=paint(512,512,(ctx,w,h)=>{
   ctx.fillStyle='#fff1cd';ctx.fillRect(0,0,w,h);
   for(let i=0;i<=12;i++){
     ctx.fillStyle='#d5a86365';ctx.fillRect(w*i/12,0,1.6,h)
   }
   for(const r of [5,16,23]){
     ctx.strokeStyle=r===5?'#9a2e38':'#cc873d';ctx.lineWidth=r===5?13:4;ctx.strokeRect(r,r,w-r*2,h-r*2)
   }
   const arc=(x,y,r,a,b,col,t)=>{
     ctx.strokeStyle=col;ctx.lineWidth=t;ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()
   };
   for(const r of [147,158,168])arc(256,256,r,.024,TAU,'#bc8536',r===158?4:2);
   for(let i=0;i<16;i++)compassStar(ctx,256+158*c(i*PI/8),256+158*s(i*PI/8),i%4?7:21,4,'#b8753e');
   for(const d of both){
     ctx.save();ctx.translate(256,257);ctx.scale(d,1);
     ctx.fillStyle='#12646b';
     ctx.beginPath();ctx.moveTo(0,63);
     ctx.bezierCurveTo(24,-3,95,-57,139,-91);
     ctx.bezierCurveTo(98,44,65,85,0,97);ctx.closePath();ctx.fill();
     for(let j=0;j<4;j++){
       ctx.strokeStyle='#ffdfa0';ctx.lineWidth=4;
       ctx.beginPath();ctx.moveTo(31+j*7,29+j*14);ctx.quadraticCurveTo(79,0+j*18,106,-58+j*24);ctx.stroke()
     }
     ctx.restore()
   }
   ctx.lineCap='round';ctx.strokeStyle='#ae4041';ctx.lineWidth=19;
   ctx.beginPath();ctx.moveTo(256,323);ctx.bezierCurveTo(296,244,197,244,232,182);ctx.stroke();
   ctx.fillStyle='#ae4041';ctx.beginPath();ctx.ellipse(252,178,28,16,-.076,0,TAU);ctx.fill();
   ctx.beginPath();ctx.moveTo(265,168);ctx.lineTo(314,188);ctx.lineTo(262,190);ctx.closePath();ctx.fill();
   compassStar(ctx,335,141,27,4,'#ce8940')
 });
 const cloth=mat({map:sailArt,side:T.DoubleSide});
 const otherSide=mat({side:T.DoubleSide});
 function curve(n,sample,r,col,m=base,taper=r){
   let from=sample(0);
   for(let i=1;i<=n;i++){
     const p=sample(i/n);
     beam(...from,...p,r+(i-1)/n*(taper-r),col,m,5,r+i/n*(taper-r));from=p
   }
 }
 function skinGrid(nx,ny,f,col,m=otherSide){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
     const u=i/nx,v=j/ny;
     pos.push(...f(u,v));uv.push(u,v);
     if(i<nx&&j<ny){
       const k=i*(ny+1)+j;
       idx.push(k,k+ny+1,k+1,k+ny+1,k+ny+2,k+1)
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(idx);geo.computeVertexNormals();
   b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),col,m);geo.dispose()
 }
 function cabinLamp(x,y,z,k=1,lit=false){
   at(x,y,z,0,()=>{
     cyl(0,0,0,.176,.13,.413,flame,unlit,6);
     for(const d of both){
       cyl(0,.229*d,0,.208,.185,.048,oak,base,6);
       for(const t of both)beam(d*.098,-.21,t*.109,d*.126,.22,t*.125,.015,wood,base,4)
     }
     cyl(0,.324,0,.069,.237,.162,teal,base,6);
     orb(0,.437,0,.069,.094,.079,golden);
     if(lit)glow(0,.061,0,2.936,0xffac45,.686)
   },k)
 }
 function lifeRing(x,y,z,a,r=.486){
   at(x,y,z,a,()=>{
     ring(0,0,0,r,.116,coral,base,0,0,0,24);
     ring(0,0,0,r*1.367,.019,parchment,base,0,0,0,24);
     for(let i=0;i<4;i++)at(0,0,0,0,()=>{
       cyl(r,0,0,.124,.124,.206,ivory,base,8);
       beam(r-.123,0,-.097,r*1.381,0,-.009,.028,parchment,base,5)
     },1,0,i*PI/2+.457)
   })
 }
 function coil(x,y,z,r=.42){
   for(let i=0;i<3;i++)ring(x,y+.052+.069*i,z,r-i*.061,.052,i===2?0xffce82:0xd8995d,base,PI/2,0,0,18);
   curve(7,t=>[x+r*c(t*1.66)+t*.35,y+.051,z+r*s(t*1.66)+.527*t],.046,0xd8995d)
 }
 function railing(x,z,length,angle){
   const count=Math.ceil(length/3.461);
   at(x,0,z,angle,()=>{
     for(let k=0;k<=count;k++){
       const a=(k/count-.5)*length;
       cyl(a,-1.343,0,.151,.189,5.121,oak,base,8);
       cyl(a,1.231,0,.182,.187,.103,golden,base,8);
       cyl(a,1.363,0,.026,.173,.18,teal,base,8);
       cyl(a,.559,0,.159,.158,.113,golden,base,8);
       if(k<count)for(const h of [1.086,.659])
         curve(5,t=>[a+t*length/count,h-.294*s(t*PI),0],.039,0xe3b475)
     }
     box(0,.068,0,length,.155,.197,cedar);
   });
   wall(x,z,angle?.164:length,angle?length:.164,deck+.856)
 }
 function platform(){
   box(-56,-.589,-17,23.774,.67,39.833,wood);
   box(-56,-.149,-17,24,.297,40,0xfff6e6,planks);
   for(const d of both){
     for(const u of [5.76,11.653])box(-56+u*d,.008,-17,.073,.027,39.757,oak);
     box(-56,.006,-17+19.689*d,23.634,.017,.116,oak);
     for(const z of [-36.63,-29.948,-23.194,-16.625,-10.646,-4.69,2.474]){
       const x=-56+d*11.503;
       cyl(x,-2.022,z,.402,.44,4.016,teak,base,8);
       cyl(x,-1.093,z,.438,.436,.188,wood,base,8)
     }
   }
   for(const z of [-33.2,-28,-22.8,-17.6,-12.4,-7.2,-2]){
     box(-56,.013,z,23.548,.023,.069,teak)
   }
   railing(-67.866,-17,39.742,PI/2);
   railing(-56,2.866,23.72,0);
   railing(-44.134,.998,3.736,PI/2);railing(-44.134,-22.07,29.583,PI/2);
   railing(-63.048,-36.866,9.57,0);railing(-48,-36.866,7.762,0);
   for(const [x,z] of [[-66.482,.881],[-66.484,-11.909],[-66.488,-27.832],[-66.487,-34.889],[-46.576,-33.488],[-45.342,-8.31],[-45.447,.795]]){
     cyl(x,1.131,z,.057,.117,2.193,teal);
     cyl(x,.371,z,.147,.307,.737,oak);
     for(const h of [.133,.753,2.182])cyl(x,h,z,.171,.171,.083,golden,base,8);
     cabinLamp(x,2.493,z,1.32,true);shadow(x,.024,z,1.838);
     pool(x,.027,z,5.964,0xffaa55);obstacle(x,z,.237,deck+2.915)
   }
   for(const z of [-2.129,-14.776,-28.907,-34.55])lifeRing(-67.642,.651,z,PI/2,.376);
   for(const x of [-62.612,-52.624,-46.782])lifeRing(x,.621,2.727,PI,.357)
 }
 function barrel(x,z,scale=1){
   at(x,0,z,0,()=>{
     cyl(0,.314,0,.538,.432,.613,teak,base,10);
     cyl(0,.891,0,.427,.537,.56,cedar,base,10);
     for(const k of [.187,.574,.991]){
       const d=k===.574?.558:.481;
       cyl(0,k,0,d,d,.075,navy,base,10)
     }
     cyl(0,1.174,0,.436,.447,.046,teak,base,10);
     shadow(0,.018,0,2.194)
   },scale);
   obstacle(x,z,.491*scale,deck+1.207*scale)
 }
 function paddle(x,y,z,angle,tilt,colour){
   at(x,y,z,angle,()=>{
     beam(0,0,0,0,2.222,0,.063,cedar,base,7,.043);
     cyl(0,.643,0,.067,.067,.139,golden,base,8);
     for(const k of [.784,1.919])cyl(0,k,0,.071,.071,.051,teal,base,7);
     face([[-.124,.096],[0,0],[.126,.091],[.123,.511],[0,.844],[-.121,.513]],-.022,colour,base,.044);
     box(0,.197,.011,.226,.071,.061,ivory);
     box(0,.329,.011,.213,.061,.061,golden);
     box(0,2.188,0,.267,.069,.103,oak)
   },1,0,tilt)
 }
 function pennants(x1,y1,z1,x2,y2,z2,count,sag){
   const p=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t-sag*s(t*PI),z1+(z2-z1)*t];
   curve(count,p,.024,wood);
   for(let i=0;i<count;i++){
     const f=(i+.5)/count;
     const [x,y,z]=p(f),a=-Math.atan2(z2-z1,x2-x1);
     at(x,y,z,a,()=>{
       face([[-.237,.021],[.24,.021],[0,-.541]],0,[coral,parchment,lagoon,flame,burgundy][i%5],otherSide);
       box(0,-.121,.012,.086,.087,.037,lightGold,unlit,0,0,PI/4)
     })
   }
 }
 function workshop(){
   const x=-48.091,z=-19.813;
   at(x,0,z,0,()=>{
     box(3.227,1.936,0,.238,3.889,15.996,0xffce8e,stone);
     for(let k=0;k<8;k++){
       const v=k*2-7;
       box(3.081,2.294,v,.102,1.752,1.534,wood);
       box(3.008,2.29,v,.086,1.522,1.354,0xffc36c,unlit);
       box(2.947,2.296,v,.121,1.525,.073,oak);
       box(2.947,2.294,v,.119,.084,1.395,oak)
     }
     for(let k=0;k<5;k++){
       const v=-7.85+k*3.925;
       box(3.032,2.121,v,.319,4.274,.312,oak);
       box(-3.083,2.131,v,.341,4.293,.339,oak);
       for(const u of [3.032,-3.083]){
         for(const h of [.24,.493,3.686,3.985]){
           box(u,h,v,.437,.174,.455,h===.493||h===3.985?golden:cedar)
         }
         beam(u,2.657,v,u*.467,4.016,v,.166,teak,base,6)
       }
       box(0,4.065,v,6.447,.266,.298,wood);
       for(const d of both){
         if(k+d<0||k+d>4)continue;
         beam(-3.079,2.795,v,-3.079,3.938,v+1.089*d,.124,teak,base,6)
       }
       if(k%2===1){
         beam(0,3.968,v,0,3.283,v,.024,golden);
         cabinLamp(0,3.26,v,1.417,true);pool(0,.026,v,6.83,0xffba64)
       }
     }
     for(const d of both){
       const v=7.826*d;
       box(0,1.944,v,6.427,3.884,.231,teak,planks);
       for(let j=0;j<10;j++)box(0,.178+j*.366,v+d*.144,6.29,.317,.114,j%2?0xc68b63:0xd2a17a);
       face([[-3.244,3.728],[0,7.452],[3.246,3.728]],v-.153,parchment,base,.305);
       for(let k=-1;k<=1;k++){
         const u=k*1.889;
         box(u,1.95,v+.248*d,1.49,2.312,.19,oak);
         box(u,2.029,v+.35*d,1.224,1.847,.089,0xffbc54,unlit);
         box(u,2.029,v+.391*d,.081,1.918,.137,oak);
         for(const h of [1.667,2.221,2.884])box(u,h,v+.418*d,1.287,.078,.12,oak);
         box(u,.914,v+.343*d,1.687,.186,.531,teal);
         for(let m=0;m<9;m++){
           orb(u-.614+m*.153,1.067,v+.521*d,.162,.141,.124,sage);
           orb(u-.614+m*.153,1.151+.074*s(m),v+.581*d,.076,.085,.067,m%3?peony:parchment)
         }
       }
       for(const h of [.264,.625,3.46,3.895])box(0,h,v+.254*d,6.458,.176,.21,oak);
       for(const q of both){
         beam(0,7.383,v+.223*d,3.427*q,3.791,v+.223*d,.197,teal,base,5);
         beam(2.863*q,3.9,v+.261*d,.316*q,4.741,v+.26*d,.098,oak,base,6)
       }
       cyl(0,5.08,v+.21*d,.801,.801,.11,navy,base,18,PI/2);
       ring(0,5.08,v+.318*d,.81,.092,golden,base,0,0,0,24);
       for(let i=0;i<8;i++)at(0,5.08,v+.342*d,0,()=>{
         face([[-.126,0],[0,i%2?.479:.737],[.126,0]],0,i%2?lagoon:ivory,unlit)
       },1,0,i*PI*.25);
       box(0,7.452,v,.207,.881,.194,teal);
       orb(0,7.912,v,.148,.327,.156,lightGold,base,1);
       box(3.22*d,4.021,0,.294,.327,16.294,teal);
       box(3.296*d,3.857,0,.335,.072,16.289,golden);
       box(1.844*d,5.58,0,5.475,.241,17.549,0x28576a,roof,0,0,-d*.791);
       for(const q of both)box(1.844*d,5.581,8.716*q,5.61,.369,.217,0x1d3b4d,base,0,0,-d*.791);
       for(const r of [.326,1.991,3.604])box(r*d,7.611-r,0,.121,.147,17.616,teal);
       for(let i=0;i<14;i++)box(3.612*d,3.562,i*1.264-8.229,.857,.161,.124,oak,base,0,0,-d*.778);
     }
     box(0,7.529,0,.33,.293,17.879,teal);
     cyl(0,8.974,0,.068,.116,3.491,golden,base,7);
     face([[0,10.573],[2.391,10.068],[1.63,9.931],[2.254,9.511],[0,9.454]],0,coral,otherSide);
     for(let i=0;i<8;i++)at(.641,10.012,.006,0,()=>{
       face([[-.076,0],[0,i%2?.223:.411],[.076,0]],0,ivory,unlit)
     },1,0,i*PI/4);
     box(-3.327,3.213,-1.914,.113,.679,2.981,wood);
     plane(-3.409,3.211,-1.914,2.906,.607,ivory,plaque,-PI/2);
     for(const v of [-3.075,-.742])beam(-3.346,3.172,v,-3.346,3.981,v,.038,golden);
     for(let i=0;i<5;i++)paddle(-2.172+i*.706,.038,7.604,PI,-.211,i%2?coral:teal);
     for(const k of [-1,1])lifeRing(-3.319,1.719,k*3.93,-PI/2,.392);
     // Open racks for the long paddles, sailcloth and spare spars.
     for(const s of [-1,1]){
       const v=s*5.784;
       for(let j=0;j<3;j++){
         const y=.426+j*.887;
         box(2.419,y,v,1.187,.135,3.619,wood);
         if(j===2){lifeRing(2.129,y+.52,v,-PI/2,.423);continue}
         for(let k=0;k<3;k++){
           cyl(2.083+k*.327,y+.218,v,.152,.152,3.224,k%2?0xb4774c:ivory,base,8,PI/2);
           for(const p of both)cyl(2.083+k*.327,y+.218,v+p*1.076,.163,.163,.114,burgundy,base,8,PI/2)
         }
       }
       for(const q of both)box(1.882,1.596,v+q*1.696,.173,3.199,.161,oak)
     }
     // A hand-built cutter resting on two trestles.
     at(-.512,0,-5.419,.093,()=>{
       for(const q of both){
         box(0,.499,q*1.146,1.718,.148,.227,wood);
         for(const v of both)beam(v*.802,0,q*1.143,v*.334,.927,q*1.143,.082,teak);
         const edge=(u,v)=>[q*(.29+.514*v)*s(PI*u),.619+.761*v+.297*c(PI*u)**4,(u-.5)*4.271];
         skinGrid(18,3,edge,q>0?lagoon:teal);
         curve(16,t=>edge(t,1),.077,golden);
         for(let j=2;j<10;j++)beam(...edge(j/12,0),...edge(j/12,1),.041,cedar)
       }
       box(0,.652,0,.579,.094,3.636,wood);
       for(const k of [-1,0,1])box(0,1.113,k*.717,1.208,.084,.316,cedar);
       shadow(0,.003,0,3.376,6.671)
     });
     // The chart desk is visible between the middle posts.
     at(.517,0,-.907,-PI/2,()=>{
       box(0,.934,0,3.886,.227,1.298,teak);
       box(0,.813,0,3.843,.061,1.276,golden);
       for(const u of both)for(const v of both)box(1.684*u,.469,.46*v,.181,.88,.181,oak);
       box(-.164,1.069,.064,1.723,.042,1.063,parchment,base,.066);
       for(const u of both)cyl(.819*u-.126,1.13,.067,.093,.093,1.086,ivory,base,9,PI/2,.066);
       ring(-.393,1.106,.172,.267,.023,cedar,base,PI/2,0,0,18);
       for(let i=0;i<8;i++)at(-.393,1.117,.172,i*PI/4,()=>{
         beam(0,0,0,0,0,.262,.041,i===0?coral:teal,base,4,.004)
       });
       cabinLamp(-1.581,1.343,-.224,.916);
       cyl(1.451,1.18,.225,.133,.117,.236,navy);
       beam(1.411,1.124,.231,1.756,1.775,-.181,.053,ivory,base,5,.021);
       shadow(0,.021,0,5.292,2.311)
     })
   });
   wall(x+3.173,z,.517,16.218,deck+4.279);
   for(const d of both){
     wall(x,z+7.849*d,6.472,.646,deck+5.641);
     wall(x+2.334,z+5.784*d,1.278,3.666,deck+3.234)
   }
   for(let j=0;j<5;j++)obstacle(x-3.083,z-7.85+j*3.925,.259,deck+4.121);
   wall(x,z,6.483,16.161,deck+7.589,deck+3.576);
   wall(x-.493,z-5.491,1.734,4.177,deck+1.693);
   wall(x+.517,z-.907,1.312,3.941,deck+1.244);
   for(const [u,v,w] of [[-48.962,-13.321,.915],[-49.788,-14.041,1.06],[-50.675,-13.217,.82],[-45.524,-9.571,1.083],[-46.685,-9.505,.842]]){
     barrel(u,v,w)
   }
   coil(-49.788,1.256,-14.041,.369);
   coil(-48.513,.017,-14.717);
   pennants(x-3.59,4.028,z-7.833,x-3.59,4.028,z-3.72,6,.34);
   pennants(x-3.59,4.028,z+.245,x-3.59,4.028,z+7.81,11,.379)
 }
 function cutter(){
   const ship=batch('白帆號',()=>{
     // The beam narrows towards the keel. Curved strakes turn up at the bow.
     const point=(u,v,d=1)=>{
       const p=2*u-1,w=1-Math.abs(p)**2.291;
       return [d*(.097+Math.max(0,w)*(1.326+1.147*v)),v*3.927-1.388+1.188*p**4,(u-.5)*(13.424+3.255*v)]
     };
     for(const d of both){
       for(let j=0;j<11;j++){
         const col=[navy,navy,navy,teak,burgundy,golden,teal,lagoon,navy,navy,cedar][j];
         skinGrid(26,1,(u,v)=>point(u,(j+v)/11,d),col)
       }
       for(const h of [.636,.739,.938,1])curve(21,t=>point(t,h,d),h===1?.124:.062,h===1?oak:golden);
       for(let j=0;j<14;j++){
         const a=j/14;
         const [x,y,z]=point(a,1,d),[u,v,w]=point(a+1/14,1,d);
         beam(x,y,z,x,y+.824,z,.071,oak);
         beam(x,y+.816,z,u,v+.816,w,.083,teak);
         beam(x,y+.426,z,u,v+.426,w,.029,parchment,base,4)
       }
       for(let j=-4;j<=4;j++){
         const [x,y,z]=point(.5+j*.079,.836,d);
         at(x+.068*d,y,z,d*(PI/2-j*.152),()=>{
           ring(0,0,0,.251,.057,golden,base,0,0,0,12);
           cyl(0,0,0,.223,.223,.052,flame,unlit,12,PI/2);
           box(0,0,.046,.447,.04,.046,oak)
         })
       }
       beam(0,2.884,7.896,0,4.112,10.322,.13,teak,base,8,.078);
       curve(8,t=>[0,4.112+t*4.647-.436*s(t*PI),10.322-7.3*t],.029,parchment);
       for(const u of [.136,.729])cabinLamp(...point(u,1.291,d),1.236)
     }
     skinGrid(27,2,(u,v)=>point(u,1,2*v-1),cedar);
     box(0,3.482,-5.212,2.392,1.462,2.447,oak);
     box(0,4.219,-5.212,2.818,.197,2.844,teal);
     for(let j=0;j<3;j++)for(const d of both)box(1.216*d,3.572,-4.533-j*.665,.089,.718,.463,flame,unlit);
     for(const [z,h,w] of [[2.56,13.733,7.031],[-3.761,10.911,5.528]]){
       cyl(0,(h+2.521)*.5,z,.109,.171,h-2.521,oak);
       cyl(0,h-.991,z,.679,.291,.489,teak);
       cyl(0,h-.752,z,.706,.716,.092,golden);
       orb(0,h+.324,z,.183,.332,.177,lightGold,unlit,1);
       // Two billowing panels are offset in depth, sewn onto tilted spars.
       const main=z>0;
       const high=h-1.559,low=4.018;
       const sample=(u,v)=>[.167+.286*(u-.5)*s(v*PI)+1.097*s(u*PI)*s(v*PI)+.096*s(7*u),low+(high-low)*v-.463*s(PI*u)*(1-v),z+(u-.431)*w*(1-v*.163)];
       skinGrid(22,16,sample,main?0xfff7df:0xffcfba,cloth);
       for(const v of [0,1])curve(11,t=>sample(t,v),.086,oak);
       for(const u of [0,1])curve(8,t=>sample(u,t),.047,golden);
       for(const d of both){
         curve(8,t=>[2.228*d*t,h-.573-(h-3.348)*t,z-.716*t],.031,parchment);
         beam(0,h-.188,z,0,high,z+d*w*.448,.034,parchment,base,5)
       }
       skinGrid(12,2,(u,v)=>[.197*s(u*8.141),h+.096-v*.688*(1-u*.477)-.231*u,z-2.387*u],main?coral:lagoon)
     }
     curve(9,t=>[.021,13.081-2.575*t-.687*s(t*PI),2.56-6.321*t],.03,lightGold);
     for(let i=0;i<9;i++){
       const t=(i+.5)/9,y=13.081-2.575*t-.687*s(t*PI);
       at(.014,y,2.56-6.321*t,PI/2,()=>{
         face([[-.227,.111],[.22,-.097],[0,-.546]],0,i%3===0?coral:i%3===1?ivory:teal,otherSide)
       })
     }
     // Shadow of the hull on the lake.
     shadow(0,.026,0,7.55,21.754)
   },scene,false);
   api.tick(t=>{
     ship.position.set(-74.253+.081*s(.683*t),water+.081*s(t*1.041),-7.677+.156*c(t*.453));
     ship.rotation.set(.017*s(t*1.111),.038+.024*c(t*.289),.024*c(1.371*t),'YXZ')
   })
 }
 function cache(x,z,yaw){
   at(x,0,z,yaw,()=>{
     shadow(0,.024,0,5.817,4.451);
     function crate(x,y,z,a,k){
       at(x,y,z,a,()=>{
         box(0,.633,0,1.418,1.194,1.34,cedar);
         for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
           box(0,.654,.716,.156,1.725,.093,oak,base,0,0,.817);
           for(const d of both){
             box(0,.647+d*.547,.704,1.528,.137,.105,teak);
             box(.641*d,.629,.737,.132,1.112,.077,oak)
           }
           box(.089,.71,.791,.317,.229,.037,parchment);
           box(.101,.71,.818,.139,.042,.019,coral)
         })
       },k)
     }
     crate(-.64,.009,-.039,-.201,1);crate(.893,.009,.084,.063,.889);
     crate(-.199,1.238,-.011,.119,.739);
     coil(.957,1.144,.239,.381)
   });
   wall(x,z,3.489,2.252,deck+2.21)
 }
 function stand(x,z,rot){
   at(x,0,z,rot,()=>{
     shadow(0,.028,0,4.923,2.193);
     for(const d of both){
       box(d*1.113,.548,-.37,.127,1.109,.144,navy);
       box(d*1.113,.309,.253,.121,.658,.143,navy);
       box(d*1.113,.81,0,.189,.093,.951,oak);
       orb(d*1.11,1.223,-.382,.096,.124,.104,golden)
     }
     for(let i=0;i<4;i++)box(0,.554,.18*i-.268,2.777,.119,.162,cedar);
     for(let i=0;i<3;i++)box(0,.728+i*.177,-.332,2.78,.147,.136,i===1?teal:lagoon)
   });
   wall(x,z,rot?.89:2.883,rot?2.821:.89,deck+1.18)
 }
 function hydrangea(x,z,k=1){
   at(x,0,z,0,()=>{
     cyl(0,.249,0,.717,.549,.432,teak,base,10);
     cyl(0,.472,0,.741,.742,.079,golden,base,10);
     shadow(0,.018,0,3.591);
     for(let i=0;i<12;i++){
       const a=i*PI/6;
       orb(.525*c(a),.671,.525*s(a),.307,.316,.299,pick([sage,0x40694a,0x2d5541]));
       for(let j=0;j<3;j++)orb(.584*c(a+.147*j),.81+.131*s(j+.616*i),.547*s(a+.128*j),.124,.157,.129,pick([0x8291af,peony,parchment,0xe48c79]));
     }
     orb(0,.912,0,.565,.544,.638,0x3a6b49,flat,1)
   },k);
   obstacle(x,z,.69*k,deck+1.341*k)
 }
 function seamanship(){
   // Brass wind rose set flush with the east–west crossing.
   at(-55,.047,-4,0,()=>{
     cyl(0,.001,0,2.667,2.687,.026,teal,base,32);
     for(const r of [.527,1.988,2.353,2.618])ring(0,.016,0,r,.047,golden,base,PI/2,0,0,36);
     for(let i=0;i<16;i++)at(0,.052,0,i*PI/8,()=>{
       const l=i%4===0?2.281:i%2?1.07:1.651;
       for(const d of both)beam(d*.168,0,.257,0,0,l,.105,d<0?lightGold:parchment,base,4,.008);
       box(0,.011,2.493,.132,.03,.132,lightGold,base,PI/4)
     });
     cyl(0,.036,0,.319,.319,.114,golden,base,12)
   });
   for(const d of both){
     box(-55+d*2.652,.029,-21.679,.059,.018,30.551,golden);
     box(-55+d*2.837,.03,-21.679,.054,.021,30.551,teal);
     for(let j=0;j<14;j++)box(-55+d*2.741,.042,-36.61+j*2.211,.213,.023,.213,teal,base,PI/4);
     box(-49.491,.029,-4+d*2.756,10.989,.023,.09,golden);
     box(-49.491,.031,-4+d*2.894,10.989,.023,.068,teal)
   }
   cache(-63.282,-31.826,-.106);cache(-49.286,-32.715,-.136);cache(-62.346,-10.518,.124);
   for(const [x,z,a] of [[-66.208,-31.656,1.28],[-60.726,-31.361,1.014],[-61.46,-33.753,.903],[-64.849,-10.59,1.016],[-47.26,-33.874,.819]]){
     barrel(x,z,a)
   }
   for(const [x,z] of [[-64.164,-9.115],[-63.927,-33.737],[-46.868,-33.108],[-50.42,-31.271]])coil(x,.036,z);
   stand(-62.822,-17.63,-PI/2);stand(-61.927,-25.232,-PI/2);stand(-49.133,.792,0);
   for(const [x,z] of [[-62.822,-19.996],[-62.822,-15.187],[-61.927,-27.59],[-61.927,-22.857],[-46.763,.992],[-51.591,.992]]){
     hydrangea(x,z,1.093)
   }
   at(-64.594,0,-30.341,-.223,()=>{
     // A wrought iron anchor leans against the stacked cargo.
     at(0,.091,0,.06,()=>{
       cyl(0,1.257,0,.098,.124,2.169,navy);
       box(0,1.792,0,1.522,.162,.216,cedar);
       ring(0,2.571,0,.254,.081,golden,base,0,0,0,16);
       for(const d of both){
         curve(8,t=>[d*1.051*t,.213+.682*t*t,0],.139,navy,base,.076);
         face([[d*.535,.716],[d*.96,1.287],[d*1.351,.526]],-.092,navy,base,.196);
         cyl(0,1.788+d*.242,0,.121,.118,.083,golden)
       }
     },1,-.298,.421)
   });obstacle(-64.719,-30.473,.606,deck+2);
   // Maples shade the benches and the landing behind the workshop.
   for(const [x,z,palette] of [[-60.622,-13.619,maple],[-49.044,-29.718,crimson]]){
     hydrangea(x,z,1.769);mapleTree(x,.664,z,8.26,palette);
     obstacle(x,z,.327,deck+5.74);
     for(let j=0;j<27;j++){
       const a=rand(0,TAU),r=rand(1.14,3.39);
       orb(x+r*c(a),.061,z+r*s(a),.116,.014,.051,pick(palette),flat,0,a)
     }
   }
   for(const z of [-11.946,-27.853]){
     box(-61.031,2.534,z,.129,5.028,.128,oak);
     cyl(-61.031,4.964,z,.111,.172,.227,golden);
     obstacle(-61.031,z,.156,deck+5.128)
   }
   pennants(-61.031,4.962,-11.946,-61.031,4.962,-27.853,18,1.332);
   for(const z of [-11.946,-27.853])pennants(-61.031,4.949,z,-51.372,4.395,z,11,.663);
   // A low lantern marks the grain feeder beside the water lilies.
   at(-67.152,0,-23.278,PI/2,()=>{
     shadow(0,.026,0,2.671);
     cyl(0,.557,0,.224,.381,1.114,teal);
     cyl(0,.167,0,.369,.384,.115,golden);
     cyl(0,1.002,0,.391,.296,.167,cedar);
     box(0,1.241,0,1.376,.49,.638,teak);
     box(0,1.515,0,1.449,.136,.666,golden);
     for(let k=0;k<7;k++){
       box(-.599+.2*k,1.223,.331,.151,.31,.067,k%2?teal:lagoon);
       orb(-.599+.2*k,1.257,.372,.044,.046,.032,lightGold,unlit)
     }
     for(let k=0;k<17;k++)orb(rand(-.606,.609),1.607,rand(-.266,.252),.097,.087,.073,parchment);
   },.793);
   obstacle(-67.15,-23.278,.491,deck+1.386)
 }
 function lakeGarden(){
   for(const [x,z] of [[-70,-31.499],[-71.322,-35.141],[-78.943,-31.941],[-73.843,-17.691],[-80.47,-20.593],[-70.491,-18.2]]){
     for(let i=0;i<8;i++){
       const a=i*2.469,r=rand(.478,1.734);
       const u=x+c(a)*r,v=z+s(a)*r;
       cyl(u,.026,v,.382,.382,.042,pick([0x27654f,0x4f965a,0x1d665d]),base,8);
       if(i%3===0){
         for(let k=0;k<6;k++){
           const q=k*PI/3;
           beam(u,.059,v,u+.221*c(q),.234,v+.229*s(q),.083,i===0?peony:ivory,base,5,.021)
         }
         orb(u,.184,v,.12,.117,.121,lightGold,unlit)
       }
     }
     for(let j=0;j<6;j++){
       const px=x+rand(-.71,.678),pz=z+rand(-.63,.578),h=rand(.621,1.75);
       beam(px,-.26,pz,px+.109,h,pz,.03,sage,base,4);
       beam(px+.094,h-.172,pz,px+.131,h+.212,pz,.059,teak,base,6)
     }
   }
   for(let j=0;j<16;j++){
     const a=j*.72;
     orb(-80.998+c(a)*2.373,-.568,-29.461+s(a)*4.701,rand(.82,2.31),rand(.64,1.949),rand(.87,1.99),pick([0x665668,0x644658,0x474e5a]),flat,1,a)
   }
 }
 function swans(){
   // Mirror the necks into a heart when the birds answer the feeding bell.
   const birds=both.map(d=>{
     const bird=batch('白天鵝',()=>{
       orb(0,.423,0,.764,.476,1.166,ivory,base,1);
       orb(0,.511,.567,.647,.53,.724,ivory,base,1);
       for(const side of both)beam(.183*side,.533,-.469,.224*side,.789,-1.388,.286,ivory,base,6,.04);
       const neck=new T.CatmullRomCurve3([
         V(0,.681,.659),V(0,.923,.794),V(0,1.357,.619),V(0,1.744,.508),V(0,2.051,.751),V(0,2.077,1.096)
       ]);
       skinGrid(28,12,(u,v)=>{
         const p=neck.getPoint(u),n=neck.getTangent(u),r=.233-.109*u;
         return [r*c(v*TAU),p.y-r*s(v*TAU)*n.z,p.z+r*s(v*TAU)*n.y]
       },ivory);
       orb(0,2.029,1.122,.237,.224,.293,ivory,base,1);
       orb(0,1.982,1.286,.203,.123,.21,navy,flat,1);
       beam(0,1.948,1.348,0,1.863,1.687,.123,coral,base,6,.031);
       for(const side of both){
         orb(.187*side,2.066,1.231,.051,.054,.05,navy,unlit);
         orb(.215*side,2.083,1.247,.011,.012,.011,ivory,unlit)
       }
       cyl(0,2.256,1.011,.176,.134,.134,golden,base,9);
       for(let i=0;i<5;i++){
         const a=i*TAU/5;
         cyl(.126*c(a),2.368,1.011+.125*s(a),.009,.062,.166,lightGold,base,5);
         orb(.126*c(a),2.452,1.011+.125*s(a),.03,.042,.03,d>0?mint:peony,unlit)
       }
     },scene,false);
     const ripples=batch('微光漣漪',()=>{
       for(let j=0;j<2;j++)ring(0,.036,0,1.031+j*.271,.016,0x99d9d3,unlit,PI/2,0,0,21)
     },scene,false);
     const wings=both.map(side=>{
       const wing=batch('羽翼',()=>{
         orb(.081*side,.027,-.198,.362,.339,.993,0xffecda,base,1);
         for(let j=0;j<7;j++){
           const v=j*.117;
           beam(side*(.023+v*.243),.013+.127*s(v*4),.467-v,side*(.156+v*.511),.223+.446*v,-.853-.939*v,.202,j%2?0xfffaff:0xffead7,base,5,.048)
         }
       },bird,false);
       wing.position.set(.397*side,.544,0);return {side,wing}
     });
     return {d,bird,ripples,wings}
   });
   const stars=batch('水岸浮光',()=>{
     for(let i=0;i<48;i++){
       const a=i*TAU/48;
       orb(0,1.766*c(a)-.632*c(2*a)-.136*c(3*a)-.073*c(4*a),2.227*s(a)**3,.038,.067,.045,i%2?peony:lightGold,unlit)
     }
   },scene,false);
   const z=-21.482;
   api.action({x:-66.676,z,y:deck+2.124,r:3.124,label:'灑下星穀，喚來天鵝',run(){
     feed=now;api.burst(-67.26,deck+1.396,z,0xffd956);
     api.say('兩隻湖鳥乘著一陣暖風飛起來了。朝西看，牠們正把星光圍成一顆心。',5600)
   }});
   api.tick(t=>{
     const age=t-feed;
     const v=clamp(Math.min(age/4.452,(19.426-age)/4.221),0,1),q=v*v*(3-2*v);
     for(const {d,bird,ripples,wings} of birds){
       const a=t*.233+d*1.634;
       const x=-73.361+1.135*s(a),pz=z+d*2.518+.812*c(a);
       const px=x+(-71.651-x)*q,py=water+.047*s(t*1.676+d)+4.979*q;
       bird.position.set(px,py,pz+(z+d*1.619-pz)*q);
       bird.rotation.set(.046*c(t*1.746+d),.561+.807*c(a)+((d>0?PI:0)-.561-.807*c(a))*q,.023*s(t*.83),'YXZ');
       for(const {side,wing} of wings){
         wing.rotation.order='YXZ';wing.rotation.y=-side*.423*q;
         wing.rotation.x=.062*s(3.541*t)+q*(.202+.225*s(t*4.377));
         wing.rotation.z=side*q*(.553+.447*s(t*4.377))
       }
       ripples.position.set(px,water,bird.position.z);
       const r=1+.093*c(2*t+d)+.332*q;
       ripples.scale.set(r,1,r*1.127)
     }
     stars.visible=q>.509;stars.position.set(-72.16,water+2.581+4.84*q,z);
     stars.scale.setScalar(Math.max(.001,(q-.509)*2.036));stars.rotation.x=.046*s(t*2.52)
   })
 }
 function origami(){
   const x=-47.627,z=-21.072;
   const model=batch('星紙船',()=>{
     for(const d of both){
       at(0,0,0,d===1?0:PI,()=>{
         face([[-.73,.328],[-.371,0],[.371,0],[.73,.328]],.223,0xffce77,unlit);
         face([[-.64,.288],[0,.055],[.649,.288]],.231,ivory,unlit);
         face([[0,.252],[0,.831],[.527,.271]],.009,0xffdd73,unlit);
         face([[-.076,.236],[-.076,.702],[-.441,.266]],.01,0xf97468,unlit);
       });
       face([[-.726,.322],[-.387,.026],[.387,.026],[.726,.322]],.011,parchment,unlit);
       at(d*.482,.012,0,0,()=>{
         skinGrid(1,1,(u,v)=>[d*(v*.361-.104),v*.309,(u-.5)*.446],0xffca65,unlit)
       })
     }
     box(0,.041,0,.762,.063,.465,parchment,unlit);
     beam(0,.032,0,0,1.016,0,.023,parchment,unlit,4);
     orb(0,1.067,0,.062,.071,.065,lightGold,unlit);
   },scene,false);
   const fleet=new T.InstancedMesh(model.children[0].geometry,unlit,21);
   fleet.name='小船隊';fleet.frustumCulled=false;scene.add(fleet);fleet.visible=false;
   for(let i=0;i<fleet.count;i++)fleet.setColorAt(i,tint(pick([0x92faff,0xffffff,0xfdb3de,0xffdc89])));
   const spark=glow(x,deck+1.983,z,2.766,0xffaa3e,.626);
   api.action({x:x-.302,z,y:deck+2.37,r:2.804,label:'在工坊放飛紙船',run(){
     launch=now;api.burst(x,deck+1.742,z,0xffb14e);
     api.say('紙船隊出航了！轉身朝湖面看，船上的燈火一路飄到白帆號旁。',5100)
   }});
   api.tick(t=>{
     model.position.set(x,deck+1.381+.086*s(t*1.461),z);model.rotation.y=1.451+.267*c(.87*t);model.scale.setScalar(.61);
     spark.position.y=model.position.y+.274;
     const age=t-launch;
     fleet.visible=age>0&&age<29;
     if(!fleet.visible)return;
     for(let i=0;i<fleet.count;i++){
       const a=clamp((age-i*.446)/19,0,1),r=(.423+.334*s(.922*i)**2)*clamp(Math.min(a*13,(1-a)*7),.001,1);
       const spread=clamp(2.317*a-.294,0,1);
       const u=x-a*(29.55+4.793*c(i*2.371)),v=deck+1.557+clamp(20*a,0,1)*.988+.996*s(PI*a)+.217*s(t*1.541+i)+spread*(1.693+1.118*c(a*7.18+i));
       const w=z-.785*s(PI*a)+spread*(7.613*s(a*2.848+i*1.873));
       fleet.setMatrixAt(i,matrix(u,v,w,r,r,r,.143*c(t*2.037+i),.277*s(t*.377+i),.146*c(t*1.133+i)))
     }
     fleet.instanceMatrix.needsUpdate=true
   })
 }
 batch('白鷺船塢',()=>at(0,deck,0,0,()=>{platform();workshop();seamanship();at(0,water-deck,0,0,lakeGarden)}));
 cutter();origami();swans();
 api.tick(t=>{now=t})
}

