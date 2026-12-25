'use strict';
// 霜星舞會 • 山城與小熊熱可可。Each terrace faces the rink from its own local +Z.
function buildFrostTown(api){
 const s=Math.sin,c=Math.cos,both=[-1,1],half=PI*.5;
 const pine=0x195449,spruce=0x32805e,ivy=0x359c7c,jade=0x086470,scarlet=0xca2747,
       garnet=0x8e2346,cranberry=0xff4860,peach=0xff9b7e,rose=0xff99b0,lilac=0xd7abff,
       fir=0x113954,navy=0x1b2140,indigo=0x403355,slate=0x485881,teal=0x376275,
       timber=0x683447,wood=0x995446,cedar=0xbe7450,ginger=0xe6a55c,choc=0x4e2029,
       brass=0xce7848,gold=0xffbf6c,honey=0xffdf85,cream=0xffeed1,ivory=0xfff5d3,
       frost=0xeff9ff,snow=0xffffff,ice=0xbadcf8,aqua=0x8efaff;
 const colours=[0xde8884,0xffd88d,0x75adb6,0xad6885,0x76a4cf,0xbea1c1,0xe8ad7a,0xd38b94];
 const flues=[];
 let state=6248623;
 function rand(lo=0,hi=1){state=(Math.imul(state,1664525)+1013904223)>>>0;return lo+(hi-lo)*state/4294967296}
 const choose=a=>a[Math.floor(rand(0,a.length))];
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0xffbf74});
 const glaze=new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x83555d,side:T.DoubleSide});
 const wisp=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.614});
 const warm=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function sparkle(x,y,z,r,col=ivory,m=warm,points=4){
   const path=[];
   for(let j=0;j<points*2;j++){
     const a=j*PI/points,l=j%2?r*.374:r;
     path.push([l*s(a),l*c(a)])
   }
   at(x,y,z,0,()=>face(path,0,col,m))
 }
 function shine(x,y,z,w,col,h=w){plane(x,y,z,w,h,col,wisp)}
 function radialAt(a,r,h,fn,scale=1){at(-r*s(a),h,-r*c(a),a,fn,scale)}
 function line(n,fn,r,col,m=base,k=4){
   let a=fn(0);
   for(let j=1;j<=n;j++){
     const p=fn(j/n);beam(...a,...p,r,col,m,k);a=p
   }
 }
 function batten(x0,y0,x1,y1,z,w,d,col,m=base){
   box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),w,d,col,m,0,0,Math.atan2(y1-y0,x1-x0))
 }
 const bulbs=[honey,peach,cream,rose,aqua,ivory];
 // The lights pulse out of phase without creating a draw call for each bulb.
 const glint=[0,1,2,3].map(()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 const windowPaint=paint(512,768,(ctx,w,h)=>{
   const bg=ctx.createRadialGradient(248,515,23,219,489,515);
   bg.addColorStop(0,'#fff8dd');bg.addColorStop(.67,'#ffe7a5');bg.addColorStop(1,'#fa915a');
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#e3aa693c';ctx.lineWidth=6;
   for(let i=-8;i<8;i++){
     ctx.beginPath();ctx.moveTo(0,i*106);ctx.lineTo(512,i*106+512);ctx.moveTo(0,i*106);ctx.lineTo(512,i*106-512);ctx.stroke()
   }
   ctx.fillStyle='#a2344d';ctx.beginPath();ctx.moveTo(0,55);ctx.bezierCurveTo(121,140,124,301,51,396);
   ctx.lineTo(117,768);ctx.lineTo(0,768);ctx.fill();
   ctx.beginPath();ctx.moveTo(512,55);ctx.bezierCurveTo(391,140,388,301,461,396);
   ctx.lineTo(395,768);ctx.lineTo(512,768);ctx.fill();
   ctx.fillStyle='#703649';ctx.fillRect(0,0,w,92);ctx.fillRect(0,0,38,h);ctx.fillRect(w-38,0,38,h);
   ctx.fillStyle='#4e2b3e';ctx.fillRect(243,0,26,h);ctx.fillRect(0,258,w,24);ctx.fillRect(0,511,w,21);
   ctx.strokeStyle='#4d3148';ctx.lineWidth=34;ctx.strokeRect(0,0,w,h);
   ctx.strokeStyle='#f6be86';ctx.lineWidth=9;ctx.strokeRect(32,32,w-64,h-64);
   for(let j=0;j<5;j++){
     ctx.beginPath();ctx.arc(79+89*j,77,47,0,PI);ctx.stroke()
   }
 });
 const panes=new T.MeshBasicMaterial({map:windowPaint,vertexColors:true});
 const shutters=[0x1c5862,0xa23453,0x3d456b,0x44775d];
 function windowBox(x,y,z,w,h,woodCol,rich=false){
   box(x,y,z,w+.18,h+.183,.184,woodCol);
   const unlitRoom=rand()<.169;
   const tint=unlitRoom?0x8177b9:choose([0xffab72,0xffe386,0xffe8b3,0xffb566,0xffdae6]);
   plane(x,y,z+.096,w,h,tint,panes);
   if(!unlitRoom)shine(x,y,z+.151,w*2.119,0xff9147,h*1.811);
   box(x,y-h*.5-.11,z+.066,w+.364,.116,.377,rich?woodCol:snow);
   if(rich){
     box(x,y-h*.5-.034,z+.126,w+.311,.085,.282,snow);
     box(x,y+h*.5+.109,z+.063,w+.302,.151,.241,cream);
     for(const d of both){
       box(x+d*w*.706,y,z+.012,w*.221,h-.084,.113,woodCol);
       for(const q of both)box(x+d*w*.706,y+q*h*.302,z+.085,w*.234,.067,.034,ginger)
     }
   }
 }
 function gable(w,h,d,a,col,roof,rich){
   for(const q of both)face([[-w*.5,h],[0,h+a],[w*.5,h]],q*d*.5,col,dark);
   const x=w*.5+.324,y=h-.149;
   for(const k of both){
     batten(k*x,y,0,h+a+.061,0,.324,d+.682,roof);
     batten(k*x,y+.168,0,h+a+.231,0,.244,d+.731,snow);
     if(rich){
       batten(k*x,y,0,h+a+.061,d*.5+.349,.198,.077,wood);
       batten(k*x,y-.018,0,h+a+.048,d*.5+.397,.046,.035,cream);
       for(let j=0;j<9;j++){
         const u=(j+.367)/9;
         orb(x*k*u,(h+a)*(1-u)+y*u-.107,d*.5+.438,.077,.078,.078,choose(bulbs),glint[j%4]);
         if(j%2===0)cyl(x*k*u,(h+a)*(1-u)+y*u-.298,d*.5+.417,.046,.004,rand(.161,.332),ice,base,4)
       }
     }
   }
   if(rich){
     box(0,h+d*.02,d*.5+.052,w,.182,.166,wood);
     box(0,h+a*.502,d*.5+.068,.178,a,.219,wood);
     for(const k of both)batten(k*w*.291,h+.074,k*.421,h+a*.611,d*.5+.092,.109,.151,wood)
   }
 }

 function ridge(w,h,d,rise,col){
   const k=Math.atan2(rise,d*.5),b=Math.hypot(d*.5,rise);
   for(const q of both){
     box(0,h+rise*.5,q*d*.253,w+.43,.224,b+.453,col,base,0,q*k);
     box(0,h+rise*.5+.186,q*d*.253,w+.475,.233,b+.478,snow,base,0,q*k)
   }
   for(const q of both)at(q*w*.5,0,0,q*half,()=>face([[-d*.5,h],[0,h+rise],[d*.5,h]],0,col,dark))
 }
 function house(w,d,floors,idx,row){
   const col=colours[(idx*5+row)%colours.length],shut=choose(shutters),rich=row===0;
   const beamCol=idx%2?timber:indigo,h=2.821*floors+.273,side=d*.5;
   const tall=idx%3!==1,rise=tall?rand(3.38,4.991):rand(2.18,3.432);
   const roof=choose([garnet,teal,slate,indigo]);
   box(0,h*.5,0,w,h,d,col);
   box(0,.314,0,w+.077,.648,d+.083,beamCol);
   if(tall){
     gable(w,h,d,rise,col,roof,rich);
     windowBox(0,h+rise*.341,side+.172,.956,1.252,beamCol,false);
     if(rich)sparkle(0,h+rise*.629,side+.238,.331,honey)
   }else{
     ridge(w,h,d,rise,roof);
     for(const k of both)at(k*w*.218,h+rise*.224,d*.316,0,()=>{
       box(0,.634,0,1.441,1.32,1.662,beamCol);
       gable(1.441,1.267,1.662,.837,col,roof,false);
       windowBox(0,.692,.818,.839,1.041,beamCol)
     })
   }
   if(idx%4!==2){
     const x=w*rand(.18,.291)*(idx%2?1:-1),y=h+rise*(tall?.812:.994);
     box(x,y-.815,-.778,.716,2.921,.717,timber);
     box(x,y+.517,-.778,.968,.246,.966,cedar);
     box(x,y+.694,-.778,.995,.145,.985,frost);
     if(row===0||idx%3===0)flues.push(V(x,y+.759,-.778).applyMatrix4(b.transform))
   }
   if(rich){
     for(const q of both){
       box(q*(w*.5-.146),h*.5,side+.011,.234,h,.123,beamCol);
       if(idx%3!==0)for(let j=1;j<floors;j++){
         const y=j*2.821+.133;
         batten(q*(w*.5-.161),y+.679,q*(w*.5-.831),y+.161,side+.077,.148,.096,beamCol);
         batten(q*(w*.5-.161),y+2.167,q*(w*.5-.831),y+2.779,side+.077,.148,.096,beamCol)
       }
     }
     // A painted door under a striped canopy.
     box(0,1.331,side+.077,1.631,2.628,.239,beamCol);
     box(0,1.23,side+.216,1.226,2.449,.084,shut);
     box(0,.64,side+.269,.966,.732,.055,wood);
     plane(0,1.758,side+.264,.965,1.114,cream,panes);
     orb(.498,1.076,side+.33,.072,.073,.077,gold,metal,1);
     box(0,.111,side+.31,2.071,.21,.891,slate);
     box(0,.211,side+.343,1.802,.129,.573,ice);
     box(0,2.844,side+.523,2.379,.178,1.318,shut,base,0,.267);
     box(0,2.921,side+.525,2.398,.164,1.311,snow,base,0,.267);
     for(let j=-4;j<=4;j++)box(j*.242,2.511,side+1.11,.248,.309,.068,j%2?cream:shut);
     for(const q of both){
       box(q*1.162,2.04,side+.268,.147,.524,.192,beamCol);
       box(q*1.162,2.041,side+.343,.188,.399,.181,honey,warm);
       shine(q*1.162,2.038,side+.448,1.187,gold)
     }
   }
   for(let j=0;j<floors;j++){
     if(row===2&&j===0)continue;
     const y=1.536+j*2.821;
     for(let i=-1;i<=1;i++){
       if(i===0&&j===0&&rich)continue;
       windowBox(i*w*.311,y,side+.038,j===0&&rich?1.311:1.041,j===0?1.688:1.462,shut,rich&&j===1&&w>6.24)
     }
     if(j){
       box(0,y-1.413,side+.053,w,.162,.195,beamCol);
       box(0,y-1.308,side+.115,w,.086,.217,cream)
     }
     if(rich)for(const q of both)at(q*w*.5,0,0,q*half,()=>{
       for(const k of both)windowBox(k*d*.217,y,.042,.916,1.433,beamCol)
     })
   }
   if(rich&&idx%3!==2){
     const y=4.099;
     box(0,y-.461,side+.397,w*.818,.189,.993,beamCol);
     box(0,y+.168,side+.871,w*.824,.106,.131,wood);
     box(0,y+.241,side+.869,w*.82,.076,.147,snow);
     for(let i=-8;i<=8;i++)box(i*w*.049,y-.172,side+.863,.071,.646,.078,beamCol);
     const chain=t=>[(t-.5)*w*.786,y+.219-.432*Math.abs(s(PI*t*2)),side+.986];
     for(let j=0;j<8;j++){
       const [x1,y1,z]=chain(j/8),[x2,y2]=chain((j+1)/8);
       batten(x1,y1,x2,y2,z,.184,.138,pine)
     }
     for(let j=0;j<=16;j++){
       const [x,y,z]=chain(j/16);
       orb(x,y,z+.082,.083,.092,.077,j%2?choose(bulbs):scarlet,j%2?glint[j%4]:glaze);
       if(j%4===1)shine(x,y,z+.092,.627,gold)
     }
   }
   if(rich&&idx%3!==1)for(const d of both)at(d*w*.311,2.529,side+.309,0,()=>{
     const col=idx%2?garnet:jade;
     for(let i=-3;i<=3;i++){
       box(i*.248,-.031,0,.25,.089,.812,i%2?col:ivory,base,0,.291);
       box(i*.248,-.196,.378,.25,.154,.064,i%2?col:ivory)
     }
     box(0,.114,-.149,1.831,.102,.489,snow,base,0,.192)
   });
   if(rich&&idx%4===1){
     at(0,2.882*floors+.154,0,0,()=>{
       const u=w*.271;
       for(let j=-10;j<=10;j++)orb(j*u/10,.048,d*.5+.349,.105,.105,.105,choose(bulbs),glint[Math.abs(j%4)])
     })
   }
 }

 function turning(profile,col,m=base,n=16){
   const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }
 const dial=new T.MeshBasicMaterial({transparent:true,alphaTest:.41,map:paint(640,640,(ctx,w,h)=>{
   ctx.translate(320,320);ctx.textAlign='center';ctx.textBaseline='middle';
   const bg=ctx.createRadialGradient(0,0,5,0,0,312);
   bg.addColorStop(0,'#fffde3');bg.addColorStop(.72,'#ffe28a');bg.addColorStop(1,'#fc8841');
   function disk(r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill()}
   disk(318,'#361d40');disk(302,bg);
   for(let i=0;i<60;i++){
     const major=i%5===0;ctx.fillStyle='#5b2844';ctx.fillRect(major?-6:-2,-292,major?12:5,major?22:13);
     ctx.rotate(TAU/60)
   }
   ctx.font='bold 53px Georgia,serif';ctx.fillStyle='#3a1e3b';
   for(const t of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
     ctx.fillText(t,0,-229);ctx.rotate(PI/6)
   }
   ctx.lineWidth=5;ctx.strokeStyle='#853d31';ctx.beginPath();ctx.arc(0,0,181,0,TAU);ctx.stroke();
   for(let i=0;i<24;i++){
     ctx.fillStyle=i%2?'#f5a54c':'#ffca63';
     ctx.beginPath();ctx.moveTo(-13,-71);ctx.lineTo(0,i%2?-129:-175);ctx.lineTo(13,-71);ctx.lineTo(0,-24);ctx.fill();
     ctx.rotate(TAU/24)
   }
   for(const [a,h] of [[-.63,221],[.672,153]]){
     ctx.save();ctx.rotate(a);ctx.fillStyle='#321c3c';
     ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(-18,41-h);ctx.lineTo(-9,54-h);
     ctx.lineTo(-10,42);ctx.lineTo(10,42);ctx.lineTo(10,54-h);ctx.lineTo(18,41-h);ctx.closePath();ctx.fill();ctx.restore()
   }
   disk(26,'#583449');disk(15,'#ffcf6e')
 })});
 function finial(y,scale=1){
   at(0,y,0,0,()=>{
     cyl(0,.568,0,.031,.082,1.426,brass,base,8);
     orb(0,.329,0,.21,.245,.21,honey,metal,1);
     for(const a of [0,half])at(0,1.208,0,a,()=>{
       sparkle(0,0,0,.785,honey,warm,8);
       sparkle(0,0,.016,.442,ivory);
       shine(0,0,.061,3.69,peach)
     })
   },scale)
 }
 function pinnacle(x,y,z,r,H,col){
   cyl(x,y+.351,z,r*.72,r*.646,.967,col,base,8);
   cyl(x,y+.809,z,r,r*.92,.229,cream,base,8);
   cyl(x,y+.799+H*.5,z,.024,r,H,col,base,8);
   cyl(x,y+1.061+H*.5,z,.051,r*.955,H,frost,base,8);
   orb(x,y+1.09+H,z,r*.217,r*.251,r*.217,honey,warm)
 }
 function spire(col,onion){
   if(onion){
     turning([[1.2,0],[1.994,.427],[2.151,1.297],[1.925,2.158],[1.117,2.785],[.426,3.28],[.221,3.924],[.06,5.466]],col,metal,20);
     turning([[2.098,1.743],[1.934,2.211],[1.128,2.863],[.429,3.377],[.259,3.97],[.035,5.583]],snow,base,20);
     for(let i=0;i<10;i++)at(0,0,0,i*PI/5,()=>{
       line(8,u=>[0,.243+u*2.579,1.345+.864*s(PI*u)],.042,gold,base,4)
     });
     cyl(0,.585,0,2.098,2.039,.143,gold,metal,24);
     cyl(0,3.677,0,.393,.431,.165,gold,metal,14);
     finial(5.301,.846)
   }else{
     cyl(0,2.947,0,.321,2.216,6.392,col,base,8);
     cyl(0,.381,0,2.092,2.172,.144,gold,metal,8);
     for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
       beam(0,.233,2.133,0,6.13,.323,.054,frost,base,5);
       for(let j=1;j<6;j++){
         const u=j/6;
         orb(0,.233+5.891*u,2.165-1.846*u,.09,.09,.09,j%2?ivory:rose,glint[j%4])
       }
     });
     cyl(0,5.461,0,.091,.822,2.552,snow,base,8);
     cyl(0,4.164,0,.949,.987,.151,gold,metal,8);
     finial(6.428,1.082)
   }
 }
 function clockTower(idx){
   const H=idx===26?14.727:idx===4?11.749:12.231;
   const col=idx===26?0xebae88:idx===4?0xad9bcb:0xf9cfaa;
   const top=idx===4?garnet:idx===26?jade:slate;
   box(0,H*.5,0,5.623,H,5.623,col);
   for(const [y,h,w,m] of [[H-6.173,.403,5.972,timber],[H-5.739,.393,6.281,cream],[H-5.257,.593,6.041,top],
       [H-.218,.395,6.052,top],[H+.106,.241,6.318,gold],[H+.302,.269,6.416,snow],[H+.521,.282,5.935,timber]]){
     box(0,y,0,w,h,w,m)
   }
   for(const d of both)for(const e of both){
     box(2.767*d,H*.5,2.767*e,.386,H,.386,cream);
     pinnacle(d*2.697,H+.51,e*2.697,.524,2.199,top);
     cyl(d*1.249,H+1.844,e*1.249,.193,.221,2.49,cream,base,8)
   }
   for(let i=0;i<4;i++)at(0,0,0,i*half,()=>{
     for(const k of both){
       windowBox(1.074*k,H-8.624,2.881,.772,2.748,timber);
       box(k*2.429,H-2.626,2.819,.173,4.619,.184,brass)
     }
     if(i!==2){
       cyl(0,H-2.707,2.872,2.154,2.154,.171,indigo,base,32,half);
       plane(0,H-2.707,2.969,4.151,4.151,cream,dial);
       ring(0,H-2.707,2.984,2.046,.082,gold,metal,0,0,0,30);
       shine(0,H-2.707,3.153,7.716,peach);
       for(const d of both)for(const q of both)sparkle(1.847*d,H-2.705+q*1.687,2.929,.327,gold)
     }
     box(0,H+2.786,1.347,2.61,.491,.215,top);
     for(const d of both)batten(.658*d,H+2.642,1.134*d,H+2.122,1.384,.15,.191,cream)
   });
   cyl(0,H+3.141,0,2.38,2.02,.389,timber,base,8);
   cyl(0,H+3.379,0,2.343,2.414,.21,gold,metal,8);
   at(0,H+1.041,0,0,()=>{
     turning([[.03,1.685],[.324,1.466],[.559,1.241],[.621,.481],[.816,.251],[.829,.132],[.576,.108]],gold,metal,16);
     orb(0,.069,0,.186,.173,.186,honey,warm);
     shine(0,.711,.74,3.328,gold)
   });
   at(0,H+3.422,0,0,()=>spire(top,idx===4))
 }

 function town(){
   for(let row=0;row<3;row++){
     const n=[24,30,37][row];
     for(let j=0;j<n;j++){
       const a=(j+row*.381)*TAU/n,r=[34.158,43.737,51.625][row]+rand(-.412,.443);
       // Break the skyline in the valley just behind the Christmas tree.
       const dip=Math.pow(Math.max(0,c(a)),14);
       const y=row===0?0:row===1?4.239+1.326*s(4*a)-dip*2.77:8.9+2.028*s(4*a+.279)-dip*6.966;
       const w=rand(6.194,7.663),d=rand(5.072,5.692),floors=row?2+(j%3===0?1:0):2+(j%5===0?1:0);
       radialAt(a,r,y,()=>{
         if(row){
           box(0,-.5*y,0,9.516,y+.033,8.944,row===1?slate:indigo);
           box(0,-.101,0,9.716,.239,9.043,snow)
         }
         if(row===1&&[4,17,26].includes(j))clockTower(j);
         else{
           house(w,d,floors,j,row);
           if(row===2&&j%5===2)at(1.861,floors*2.821-1.63,-.98,0,()=>{
             cyl(0,3.19,0,1.544,1.641,6.389,colours[j%8],base,12);
             cyl(0,6.29,0,1.999,1.888,.418,gold,base,12);
             at(0,6.45,0,0,()=>spire(j%2?teal:garnet,j%3===1))
           })
         }
       })
     }
   }
 }

 function snowyFir(height,lit=false){
   const w=height*rand(.187,.226);
   cyl(0,height*.325,0,w*.091,w*.179,height*.652,timber,base,7);
   for(let k=0;k<5;k++){
     const f=1-k*.143,topY=height*(.493+.127*k),r=w*f,h=height*(.354-k*.021);
     cyl(0,topY-h*.5,0,.031,r,h,k%2?pine:fir,base,height>7?6:9,0,k*1.337);
     cyl(0,topY-h*.352,0,.021,r*.846,h*.838,snow,base,height>7?6:9,0,k*1.337);
     if(lit)for(let j=0;j<7;j++){
       const a=(j+.05)*.471-1.411,u=r*.913*s(a),v=r*.913*c(a),y=topY-h*.902-.065*c(a*5);
       orb(u,y,v,.068,.073,.068,bulbs[(k+j)%6],glint[j%4]);
       if(j%2===0)shine(u,y,v+.019,.523,peach)
     }
   }
   if(lit){
     sparkle(0,height*1.021,.026,.256,ivory,warm,5);
     shine(0,height*1.021,.061,1.336,0xffbb61)
   }
 }
 function lamppost(){
   cyl(0,1.197,0,.074,.106,2.383,navy,base,8);
   cyl(0,.346,0,.146,.224,.673,indigo,base,8);
   for(const [r,y] of [[.266,.081],[.183,.676],[.159,1.956],[.213,2.221]])cyl(0,y,0,r,r,.093,brass,metal,8);
   cyl(0,2.328,0,.273,.114,.173,navy,base,8);
   cyl(0,2.732,0,.29,.204,.689,honey,warm,8);
   for(let i=0;i<6;i++){
     const a=(i+.5)*TAU/6,x=s(a),z=c(a);
     beam(x*.202,2.391,z*.202,x*.311,3.076,z*.311,.022,navy,base,5)
   }
   cyl(0,3.107,0,.313,.338,.123,navy,base,8);
   cyl(0,3.242,0,.131,.434,.246,indigo,base,8);
   cyl(0,3.316,0,.092,.412,.261,snow,base,8);
   orb(0,3.511,0,.081,.127,.081,gold,metal,1);
   shine(0,2.731,.262,2.64,peach);shine(0,2.731,.253,1.311,honey);
   bow(0,1.997,.132,1.151);
   for(const k of both)at(0,1.799,.112,0,()=>{
     orb(k*.149,.026,-.012,.235,.107,.089,pine,base);
     orb(k*.252,.102,.011,.061,.061,.063,scarlet,glaze)
   });
   pool(0,.068,0,1.393,0x804717)
 }
 function snowChild(tint){
   orb(0,.471,0,.529,.571,.534,snow,base,1);
   orb(0,1.174,0,.408,.411,.406,snow,base,1);
   ring(0,.91,0,.364,.097,tint,base,half,0,0,16);
   batten(.183,.934,.271,.511,.441,.173,.078,tint);
   for(const k of both){
     beam(.313*k,.724,0,.851*k,1.084,0,.038,timber);
     beam(.637*k,.949,0,.685*k,1.161,0,.031,timber);
     orb(.144*k,1.232,.38,.038,.051,.034,navy);
     orb(.089*k,1.063,.379,.022,.022,.023,navy)
   }
   orb(0,1.032,.388,.022,.022,.02,navy);
   for(const y of [.468,.651])orb(0,y,.518,.051,.051,.049,navy);
   cyl(0,1.165,.533,.005,.063,.313,0xff812d,base,8,half);
   at(0,1.523,0,0,()=>{
     cyl(0,0,0,.442,.449,.074,navy);
     cyl(0,.184,0,.304,.259,.39,navy);
     cyl(0,.097,0,.288,.281,.085,tint);
     cyl(0,.409,0,.288,.314,.067,snow)
   },1,0,.168)
 }
 function parkBench(){
   for(const d of both){
     batten(1.012*d,.056,.751*d,.428,0,.086,.472,navy);
     box(.941*d,.694,-.231,.085,.864,.085,indigo,base,0,-.186)
   }
   box(0,.397,0,2.267,.115,.583,wood);
   box(0,.483,0,2.279,.093,.61,frost);
   for(const h of [.741,.968])box(0,h,-.277,2.242,.163,.092,wood);
   box(0,1.076,-.266,2.259,.069,.117,snow)
 }
 function streets(){
   for(let j=0;j<24;j++){
     const a=j*TAU/24,offset=TAU/48;
     
     radialAt(a+offset,31.462,0,()=>{
       snowyFir(rand(3.281,6.627),j%3!==1);
       for(let i=-3;i<=3;i++){
         const x=i*.316;
         orb(x,.092,rand(-.244,.448),rand(.424,.73),rand(.259,.483),rand(.497,.761),frost,base,0)
       }
     });
     radialAt(a+offset*.523,29.751,0,lamppost);
     if(j%2)radialAt(a-offset*.509,29.966,0,()=>snowChild(j%4===1?scarlet:jade),rand(.773,1.02));
     else radialAt(a-offset*.561,29.89,0,parkBench);
     if(j%2===0)radialAt(a,37.841,1.52,()=>snowyFir(rand(7.419,11.624)));
     for(let k=0;k<(j%3===0?2:1);k++)radialAt(a+k*offset+.029,47.317,6.766,()=>snowyFir(rand(7.422,15.101)));
     // The swags sit between two timber brackets, entirely outside the rink.
     const radius=30.122,span=radius*s(offset),inset=radius*c(offset);
     radialAt(a,inset,0,()=>{
       const pos=t=>[(t-.5)*2*span,5.661-1.411*s(PI*t),0];
       for(let i=0;i<12;i++){
         const [x,y]=pos(i/12),[u,v]=pos((i+1)/12);
         batten(x,y,u,v,0,.027,.041,timber)
       }
       for(let i=1;i<20;i++){
         const [x,y]=pos(i/20),w=i%5?.087:.212;
         if(i%5){
           orb(x,y-.051,.007,w*.675,w,w*.675,bulbs[(i+j)%6],glint[i%4])
         }else{
           box(x,y-.14,0,.015,.281,.019,gold);
           sparkle(x,y-.38,.019,w,honey,warm,5)
         }
         if(i%5===0||i%3===1)shine(x,y-(i%5===0?.38:.064),.048,w*6.131,peach)
       }
     });
     radialAt(a+offset,radius,0,()=>{
       cyl(0,2.889,0,.04,.067,5.779,indigo,base,6);
       orb(0,5.853,0,.114,.14,.115,ivory,warm)
     });
     for(let k=0;k<5;k++){
       const ang=a+(k-2)*TAU/120;
       radialAt(ang,30.936,0,()=>{
         box(0,-.041,0,1.563,.163,3.121,k%3===2?0xb4cded:0xc0d6f4);
         box(0,.013,1.526,1.568,.171,.216,cream)
       })
     }
   }
 }

 function accents(){
   for(let j=0;j<24;j++){
     const a=j*TAU/24;
     radialAt(a+PI/24,30.122,0,()=>{
       if(j%2===0){
         ring(0,2.719,.112,.226,.046,pine,base,0,0,0,10);
         sparkle(0,2.712,.182,.194,honey,warm,5)
       }
       if(j%3===1){
         box(-.403,3.497,.025,.866,.074,.069,navy);
         for(const u of [-.667,-.239])box(u,3.287,.026,.033,.456,.036,brass);
         box(-.452,3.094,.041,.782,.52,.072,timber);
         box(-.452,3.094,.091,.684,.462,.038,jade);
         sparkle(-.452,3.094,.129,.161,honey,warm,6)
       }
     });
     if(j%3===0)radialAt(a-.061,30.177,0,()=>{
       for(const [u,v,h,col] of [[-.322,.01,.428,scarlet],[.29,.081,.617,jade],[.127,.153,.43,rose]]){
         const w=h*.888;
         at(u,v,0,.141+u,()=>{
           box(0,h*.5,0,w,h,w,col);
           box(0,h*.92,0,w+.047,h*.179,w+.042,col);
           box(0,h*.5,0,.097,h+.019,w+.056,gold);
           box(0,h*.5,0,w+.06,h+.022,.081,gold);
           orb(0,h+.025,0,.094,.073,.094,gold,metal)
         })
       }
     });
     if(j%6===1)radialAt(a,30.298,0,()=>{
       for(const d of both){
         const w=.326,k=d*1.414;
         cyl(k,.267,0,w,.239,.473,timber,base,8);
         cyl(k,.461,0,w+.042,w+.038,.147,brass,base,8);
         for(let i=0;i<4;i++){
           const r=.389-i*.068;
           cyl(k,.664+.236*i,0,.041,r,.453,i%2?pine:spruce,base,6);
           cyl(k,.767+.236*i,0,.034,r*.794,.334,snow,base,6)
         }
       }
     })
   }
 }

 // A hand-painted booth. The timber frame is 7.65 × 3.77 m; the snow cover overhangs it.
 const marque=new T.MeshBasicMaterial({map:paint(1024,252,(ctx,w,h)=>{
   const bg=ctx.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#943043');bg.addColorStop(1,'#641f34');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#ffd47c';ctx.lineWidth=5;
   for(const d of [11,22]){
     ctx.beginPath();ctx.roundRect(d,d,w-2*d,h-2*d,34);ctx.stroke()
   }
   ctx.font='bold 138px "DFKai-SB","PMingLiU",serif';ctx.textAlign='center';ctx.textBaseline='middle';
   for(let j=0;j<5;j++){
     const x=w*.5+(j-2)*146;
     ctx.fillStyle='#5b1029';ctx.fillText('小熊熱可可'[j],x+4,137);
     ctx.fillStyle='#ffedc8';ctx.fillText('小熊熱可可'[j],x,131)
   }
   for(const x of [94,930])for(let i=0;i<6;i++){
     ctx.save();ctx.translate(x,126);ctx.rotate(i*PI/3);
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,48);ctx.moveTo(-13,21);ctx.lineTo(0,35);ctx.lineTo(13,21);ctx.stroke();ctx.restore()
   }
 })});
 function bow(x,y,z,r=1){
   at(x,y,z,0,()=>{
     for(const k of both){
       orb(k*.153,.029,0,.166,.138,.089,scarlet,glaze,1);
       batten(k*.009,0,k*.145,-.286,.022,.114,.039,garnet);
       batten(k*.061,0,k*.173,-.253,.045,.071,.039,scarlet)
     }
     orb(0,0,.078,.099,.097,.092,cranberry,glaze,1)
   },r)
 }
 function wreath(x,y,z,r){
   at(x,y,z,0,()=>{
     ring(0,0,0,r*.776,.124*r,pine,base,0,0,0,18);
     for(let j=0;j<27;j++){
       const a=TAU*j/27,u=r*s(a),v=r*c(a);
       orb(u*.776,v*.776,.035,.21*r,.208*r,.191*r,j%2?ivy:spruce,base);
       if(j%2===0)orb(u*.754,v*.754,.117,.101*r,.105*r,.093*r,j%4?scarlet:honey,j%4?glaze:warm)
     }
     bow(0,-.657*r,.164,r*1.29)
   })
 }
 function fringe(w,y,z,count,dip){
   for(let j=0;j<=count;j++){
     const t=j/count,v=y-dip*Math.abs(s(PI*t*(count>27?4:2))),x=(t-.5)*w;
     orb(x,v,z,w/count*.879,.125,.14,j%2?pine:spruce,base);
     orb(x,v,z+.121,.052,.064,.055,bulbs[j%6],glint[j%4]);
     if(j%3===0)shine(x,v,z+.142,.567,j%2?peach:honey)
   }
 }
 function oldLamp(y,col){
   cyl(0,y-.162,0,.024,.024,.346,indigo,base,6);
   const h=y-.643;
   cyl(0,h,0,.192,.159,.618,col,warm,8);
   for(const d of both)for(const k of both)beam(.109*d,h-.321,.109*k,.137*d,h+.328,.137*k,.016,timber,base,6);
   cyl(0,h+.365,0,.084,.254,.148,indigo,base,8);
   cyl(0,h-.325,0,.217,.115,.129,indigo,base,8);
   orb(0,h-.435,0,.059,.089,.059,gold,metal,1);
   shine(0,h,.23,1.874,peach)
 }
 function stall(){
   box(0,.116,0,7.861,.227,3.821,timber);
   box(0,1.715,-1.752,7.618,3.29,.197,wood);
   for(let j=-11;j<=11;j++)box(j*.322,1.724,-1.64,.299,3.112,.124,j%2?wood:timber);
   for(const d of both){
     box(3.673*d,.746,0,.209,1.357,3.511,jade);
     box(3.673*d,2,-.121,.159,2.981,2.891,timber);
     for(const k of both)at(3.643*d,0,1.489*k,0,()=>{
       box(0,1.694,0,.191,3.232,.191,timber);
       cyl(0,1.876,0,.148,.151,2.701,scarlet,base,10);
       for(let j=0;j<11;j++)cyl(0,.626+j*.234,0,.177,.173,.103,ivory,base,10,.309);
       for(const y of [.274,1.133,2.975])box(0,y,0,.344,.098,.353,brass)
     });
     at(d*3.792,1.967,-.144,d*half,()=>{
       plaqueWall();wreath(0,.084,.086,.587)
     });
     windowBox(d*2.617,1.897,-1.499,1.271,1.618,pine,true);
     at(d*3.142,0,1.603,0,()=>oldLamp(3.112,honey));
     batten(2.787*d,3.138,3.588*d,2.384,1.49,.154,.151,wood)
   }
   function plaqueWall(){
     box(0,0,0,2.282,1.702,.159,jade);
     for(const k of both){
       box(0,.797*k,.084,2.277,.053,.061,brass);
       box(1.089*k,0,.084,.064,1.651,.057,brass)
     }
   }
   box(0,.612,1.352,7.539,1.006,.781,pine);
   for(let j=-11;j<=11;j++)box(.31*j,.579,1.743,.291,.891,.069,j%2?jade:pine);
   box(0,.189,1.667,7.592,.142,.343,timber);
   box(0,.278,1.793,7.586,.072,.111,gold,metal);
   box(0,1.089,1.345,7.74,.212,1.048,wood);
   box(0,1.126,1.362,7.771,.071,1.065,gold,metal);
   box(0,1.199,1.361,7.814,.093,1.106,cedar);
   fringe(6.796,.937,1.819,52,.232);
   for(let i=-2;i<=2;i++){
     const u=i*1.693;
     if(!i)wreath(u,.665,1.878,.418);
     else bow(u,.891,1.938,.876);
     if(Math.abs(i)<2)sparkle(u+.85,.503,1.801,.144,honey,warm,6);
     else if(i<0)sparkle(u+.86,.498,1.803,.144,honey,warm,6)
   }
   box(0,3.074,0,7.744,.349,3.596,timber);
   for(let i=-13;i<=13;i++){
     const col=i%2?scarlet:cream;
     box(i*.277,2.971,1.751,.278,.414,.091,col);
     cyl(i*.277,2.786,1.751,.139,.139,.093,col,base,10,half)
   }
   gable(7.46,3.188,3.244,1.753,garnet,timber,true);
   box(0,3.338,1.699,3.581,.907,.217,wood);
   box(0,3.338,1.788,3.475,.848,.117,gold,metal);
   plane(0,3.338,1.854,3.412,.796,ivory,marque);
   for(const d of both){
     fringeSide(d);
     sparkle(2.178*d,3.541,1.762,.203,honey,warm,5);
     shine(2.178*d,3.557,1.787,.931,peach)
   }
   function fringeSide(d){
     for(let j=0;j<17;j++){
       const x=(.151+j*.216)*d,y=4.968-.48*Math.abs(x);
       orb(x,y,2.018,.185,.141,.143,j%2?pine:spruce,base);
       orb(x,y-.046,2.131,.069,.066,.064,j%2?honey:cranberry,j%2?warm:glaze)
     }
   }
   wreath(0,4.25,1.823,.483);
   sparkle(0,5.042,2.129,.35,honey,warm,5);shine(0,5.042,2.151,1.553,peach);
   for(let j=-1;j<=1;j++){
     box(j*1.188,1.771,-1.48,1.204,2.244,.229,indigo);
     for(const y of [1.289,1.963,2.589]){
       box(j*1.188,y,-1.33,1.219,.073,.542,cedar);
       box(j*1.188,y,-1.058,1.219,.038,.024,brass)
     }
   }
 }

 function mug(col,stick=true){
   cyl(0,.137,0,.157,.144,.269,col,glaze,16);
   for(const h of [.038,.255])cyl(0,h,0,.146+h*.068,.146+h*.068,.017,gold,metal,16);
   cyl(0,.277,0,.142,.142,.014,choc,glaze,16);
   ring(.166,.148,0,.078,.022,col,glaze,0,0,0,14);
   sparkle(0,.148,.156,.083,cream,warm,5);
   for(let j=0;j<5;j++){
     const a=2.4*j;
     cyl(.071*s(a),.295,.071*c(a),.035,.035,.063,j%3?ivory:rose,base,8,a*.141,a,.087)
   }
   if(stick)at(-.088,.282,-.052,.187,()=>{
     for(let i=0;i<8;i++)cyl(0,i*.037,0,.021,.022,.039,i%2?scarlet:cream,base,7);
     for(let i=0;i<7;i++){
       const u=i*PI/7,v=(i+1)*PI/7;
       beam(.066*(c(u)-1),.261+.069*s(u),0,.066*(c(v)-1),.261+.069*s(v),0,.021,i%2?scarlet:cream,base,7)
     }
   },1,-.129,.282)
 }
 function tin(col,large=false){
   cyl(0,.22,0,.158,.169,.406,col,glaze,12);
   cyl(0,.413,0,.168,.171,.053,brass,metal,12);
   orb(0,.458,0,.057,.053,.059,gold,metal);
   cyl(0,.233,.167,.104,.104,.021,cream,base,10,half);
   sparkle(0,.232,.181,.081,scarlet,base,5);
   if(large)for(const h of [.078,.347])cyl(0,h,0,.172,.171,.021,gold,metal,12)
 }
 function biscuit(col){
   orb(0,.148,0,.11,.11,.035,col,base,1);
   orb(0,-.02,0,.098,.124,.035,col,base,1);
   for(const k of both){
     beam(0,0,0,k*.143,.058,0,.046,col);
     beam(k*.034,-.073,0,k*.091,-.159,0,.051,col);
     orb(k*.141,.055,0,.046,.051,.043,col);
     orb(k*.094,-.159,0,.055,.05,.044,col);
     orb(k*.038,.171,.036,.013,.015,.009,choc,base)
   }
   line(6,t=>[(t-.5)*.079,.133-.022*s(PI*t),.036],.006,ivory);
   for(let j=0;j<3;j++)orb(0,.023-j*.045,.031,.015,.014,.013,j%2?ivory:scarlet,warm);
   bow(0,.072,.031,.264)
 }
 function sweets(){
   for(let i=-4;i<=4;i++)for(let j=0;j<=1;j++){
     at(i*.388,1.332+j*.677,-1.257,.08*s(i*1.716),()=>tin([pine,scarlet,ginger,slate][(i+4+3*j)%4]),rand(.841,1.047))
   }
   const y=1.246;
   for(let i=-1;i<=1;i++)at(i*.488,y,1.578,.061*i,()=>mug([scarlet,jade,scarlet][i+1]));
   for(let j=0;j<2;j++)at(.968+j*.679,y,1.392,0,()=>{
     cyl(0,.023,0,.337,.317,.046,cream,base,16);
     cyl(0,.042,0,.291,.296,.014,gold,metal,16);
     for(let i=0;i<3;i++)at(.144*s(i*2.094),.244,.139*c(i*2.094),i*.121-.313,()=>biscuit(ginger),.962,-.281)
   });
   // A copper urn, its little brass tap and twin handles.
   at(2.668,y,1.317,-.081,()=>{
     turning([[.397,0],[.397,.098],[.312,.14],[.186,.225],[.314,.29],[.428,.387],[.466,.843],[.41,1.006],[.299,1.095]],brass,metal,24);
     for(const [r,h] of [[.433,.397],[.469,.832],[.352,1.064]])cyl(0,h,0,r,r,.059,gold,metal,24);
     cyl(0,1.131,0,.121,.363,.171,wood,glaze,20);
     orb(0,1.271,0,.108,.089,.097,gold,metal,1);
     for(const d of both)ring(.474*d,.704,0,.176,.038,gold,metal,0,0,0,16);
     cyl(0,.618,.458,.162,.162,.019,garnet,base,16,half);
     sparkle(0,.618,.471,.128,gold,warm,6);
     beam(0,.407,.34,0,.407,.612,.048,gold,metal);
     beam(0,.434,.567,0,.291,.567,.042,gold,metal);
     beam(-.092,.512,.538,.092,.512,.538,.024,choc);
     beam(0,.412,.548,0,.511,.548,.024,gold)
   });
   for(let j=0;j<2;j++)at(-1.009-j*.414,y,1.486,0,()=>tin(j?jade:garnet,true));
   at(-2.521,y,1.369,0,()=>{
     cyl(0,.078,0,.461,.462,.113,pine,base,20);
     cyl(0,.163,0,.461,.462,.045,gold,metal,20);
     for(let j=0;j<4;j++){
       const n=7-j*2;
       for(let i=0;i<n;i++)at(.091*(3-j)*s(i*TAU/n),.211+.181*j,.091*(3-j)*c(i*TAU/n),i*TAU/n,()=>{
         cyl(0,.042,0,.114,.097,.104,j%2?cream:rose,glaze,10);
         orb(0,.111,0,.124,.076,.114,j%2?choc:scarlet,glaze,1);
         orb(0,.163,0,.063,.061,.058,cream,glaze,1)
       })
     }
     sparkle(0,.982,0,.192,gold,warm,5);
     shine(0,.982,.022,.631,gold)
   })
 }

 function cocoaBear(){
   const booth=new T.Group();booth.position.set(-22,0,0);booth.rotation.y=half;scene.add(booth);
   const bear=new T.Group();bear.position.set(0,1.655,.661);booth.add(bear);
   batch('可可師傅 • 雪糰',()=>{
     orb(0,-.417,0,.414,.483,.317,jade,base,1);
     for(const d of both){
       beam(.244*d,-.13,.136,.129*d,-.53,.331,.051,ginger);
       orb(.173*d,-.316,.289,.047,.048,.033,honey,metal,1)
     }
     for(const [r,h,col] of [[.331,-.111,scarlet],[.349,-.056,cream],[.331,-.002,scarlet]])ring(0,h,0,r,.063,col,base,half,0,0,21);
     box(.221,-.281,.319,.171,.376,.057,scarlet,base,0,0,.221);
     for(const y of [-.369,-.426])box(.244,y,.355,.173,.027,.023,cream,base,0,0,.221);
     beam(-.307,-.24,0,-.516,-.084,.159,.136,snow,base,10);
     orb(-.53,-.031,.219,.164,.135,.142,scarlet,base,1);
     at(-.504,.027,.309,-.559,()=>mug(jade,false),.739)
   },bear,false);
   const faceRoot=batch('可可師傅 • 冬帽',()=>{
     orb(0,0,0,.501,.447,.418,snow,base,1);
     for(const k of both){
       orb(k*.373,.264,-.046,.183,.192,.136,snow,base,1);
       orb(k*.381,.273,.049,.114,.114,.054,rose,base,1);
       orb(k*.279,-.079,.319,.081,.047,.021,rose,warm,1,k*.55)
     }
     orb(0,-.083,.383,.184,.139,.118,cream,base,1);
     orb(0,-.039,.494,.07,.05,.041,choc,glaze,1);
     orb(-.014,-.022,.532,.019,.012,.011,snow,warm);
     for(const k of both)line(7,t=>[t*k*.083,-.086-.041*s(t*PI),.504-.013*t],.01,choc);
     at(0,.216,.006,0,()=>{
       turning([[.406,0],[.396,.063],[.331,.192],[.228,.307],[.092,.374],[.002,.387]],scarlet,base,20);
       ring(0,.066,0,.377,.073,cream,base,half,0,0,22);
       for(let i=0;i<23;i++)orb(.376*s(TAU*i/23),.041,.376*c(TAU*i/23),.079,.084,.076,snow,base);
       orb(.023,.438,.024,.126,.133,.121,snow,base,1);
       sparkle(0,.217,.341,.104,ivory,warm,6)
     },1,.07,-.141)
   },bear,false);
   faceRoot.position.set(0,.34,.011);
   const eyes=batch('雪糰眨眼',()=>{
     for(const k of both){
       orb(k*.188,0,.382,.041,.063,.033,navy,glaze,1);
       orb(k*.183-.007,.024,.412,.012,.015,.009,ivory,warm)
     }
   },faceRoot,false);eyes.position.y=.037;
   const arm=batch('雪糰 • 招手',()=>{
     cyl(0,.181,0,.107,.129,.387,snow,base,12);
     cyl(0,.299,0,.142,.147,.121,jade,base,12);
     cyl(0,.324,0,.148,.148,.041,honey,base,12);
     orb(0,.431,.021,.136,.162,.129,scarlet,base,1);
     orb(-.113,.391,.042,.062,.082,.071,scarlet,base,1);
     sparkle(0,.446,.152,.066,ivory,warm,6)
   },bear,false);arm.position.set(.331,-.217,.153);
   const steam=[];
   for(let j=0;j<3;j++){
     const puff=batch('暖霧',()=>{
       for(let i=0;i<4;i++)shine(.03*s(i*2.17),.071*i,0,.192,0x9a7868,.266)
     },booth,false);
     steam.push(puff)
   }
   api.tick((t,dt,guest)=>{
     const near=guest.x<-14&&Math.abs(guest.z)<7;
     arm.rotation.z=-.748+(near?.413:.151)*s(t*(near?7.4:2.419));
     faceRoot.rotation.y+=(clamp(Math.atan2(-guest.z,guest.x+22),-.628,.628)-faceRoot.rotation.y)*(1-Math.exp(-dt*5.96));
     faceRoot.rotation.z=.058*s(t*1.784);
     bear.position.y=1.655+.031*s(3.04*t);
     eyes.scale.y=Math.max(.089,1-Math.pow(Math.max(0,c(t*2.13)),159));
     for(let j=0;j<3;j++){
       const p=(t*.741+j*.381)%1;
       steam[j].position.set((j-1)*.488+.041*s(5*t+j),1.563+.294*p,1.584);
       steam[j].scale.setScalar(.316+.574*s(PI*p))
     }
   })
 }

 batch('霜星 • 雪夜山城',()=>{town();streets();accents()},scene,false);
 // A shared field of fine chimney smoke softens the distant roofline.
 const chimneyGeo=new T.BufferGeometry(),n=flues.length*9;
 const drift=new T.BufferAttribute(new Float32Array(n*3),3),shade=new T.BufferAttribute(new Float32Array(n*4),4);
 for(let i=0;i<n;i++)shade.setXYZW(i,.768,.81,1,.189*(1-(i%9)/9));
 chimneyGeo.setAttribute('position',drift);chimneyGeo.setAttribute('color',shade);
 const winterAir=new T.Points(chimneyGeo,new T.PointsMaterial({size:2.918,map:halo,transparent:true,depthWrite:false,vertexColors:true}));
 winterAir.frustumCulled=false;winterAir.name='小鎮的炊煙';scene.add(winterAir);
 api.tick(t=>{
  for(let i=0;i<n;i++){
   const j=Math.floor(i/9),u=(i%9+(t*1.9+j*.334)%1)/9,p=flues[j];
   drift.setXYZ(i,p.x+u*(u*3.2+s(j+u*6-t*.49)),p.y+u*5.76,p.z+u*.686*c(j+t*.31+u*4))
  }
  drift.needsUpdate=true
 });
 batch('小熊熱可可',()=>at(-22,0,0,half,()=>{stall();sweets()}),scene,false);
 cocoaBear();
 api.tick(t=>{glint.forEach((mat,i)=>mat.color.setScalar(.743+.249*s(t*2.55+i*1.61)))})
}

