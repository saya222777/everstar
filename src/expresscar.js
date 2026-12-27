'use strict';
// 霜金色觀景車廂。All five bays in each side wall face the aisle along their local +Z.
function buildExpressCar(api){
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
 const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const cloud=new T.MeshBasicMaterial({map:halo,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.66});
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
   const geo=cached('星穹列車'+n+'/'+k,()=>new T.SphereGeometry(1,n,k));
   b.emit(geo,matrix(x,y,z,w,h,d,0,0,0),col,m)
 }
 function turning(profile,col,m=plush,n=20){
   const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }

 const bays=[-10.24,-5.12,0,5.12,10.24],claret=0x8f2340,bottle=0x0f544e,peacock=0x143e51;
 const pane=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`
     varying vec3 n;varying vec3 eye;varying vec2 point;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       n=normalMatrix*normal;eye=-p.xyz;point=uv;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
     varying vec3 n;varying vec3 eye;varying vec2 point;
     void main(){
       vec3 v=normalize(eye),normal=normalize(n);
       float f=pow(max(0.,1.-abs(dot(v,normal))),3.);
       float d=fract(point.x*1.76+.419*point.y-.145*v.x-.242*v.z);
       float line=smoothstep(.01,.04,d)*(1.-smoothstep(.148,.184,d));
       line+=smoothstep(.19,.197,d)*(1.-smoothstep(.213,.222,d));
       float edge=1.-smoothstep(.002,.047,min(min(point.x,1.-point.x),min(point.y,1.-point.y)));
       vec3 rgb=mix(vec3(.48,.76,.86),vec3(1.,.811,.603),line*.361+f*.458);
       gl_FragColor=vec4(rgb,.016+.077*line+.211*f+.182*edge);
       #include <colorspace_fragment>
     }`
 });
 pane.forceSinglePass=true;
 const timber=mat({map:paint(512,512,(ctx,w,h)=>{
   ctx.fillStyle='#ffefd9';ctx.fillRect(0,0,w,h);
   for(let i=0;i<432;i++){
     const u=roll(-36,w+36),v=roll(-15,h+26);
     ctx.beginPath();ctx.moveTo(0,v);ctx.bezierCurveTo(u,v+roll(-11,11),u+36,v+roll(-11,11),w,v);
     ctx.strokeStyle=i%7?'#7e3a1d19':'#4b241a2f';ctx.lineWidth=roll(.32,2.52);ctx.stroke()
   }
 })});
 timber.map.repeat.set(2,4);
 function batten(x0,y0,x1,y1,z,w,d,col,m=base){
   box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),w,d,col,m,0,0,Math.atan2(y1-y0,x1-x0))
 }
 function compass(ctx,r,points=8){
   ctx.beginPath();
   for(let i=0;i<points*2;i++){
     const a=PI*i/points,q=i%2?r*.352:i%4?r*.682:r;
     ctx.lineTo(q*s(a),q*c(a))
   }
   ctx.closePath();ctx.fill()
 }
 function circle(ctx,r){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}
 const carpet=new T.MeshBasicMaterial({map:paint(768,1024,(ctx,w,h)=>{
   ctx.fillStyle='#741d39';ctx.fillRect(0,0,w,h);
   for(let i=0;i<13200;i++){
     ctx.fillStyle=i%2?'#ffb8781f':'#180a2544';
     ctx.fillRect(roll(0,w),roll(0,h),roll(1,7),roll(1,6))
   }
   for(let j=0;j<7;j++)for(let i=0;i<9;i++){
     ctx.save();ctx.translate((j+.5)*w/7,(i+.5)*h/9);ctx.fillStyle='#eb836539';compass(ctx,19,4);ctx.restore()
   }
   for(const d of both){
     const x=w*.5+d*(w*.5-62);
     ctx.fillStyle='#213543';ctx.fillRect(x-41,0,82,h);
     for(const k of both)for(const off of [31,44,57]){
       ctx.fillStyle='#dfa061';ctx.fillRect(x+k*off-2,0,5,h)
     }
     for(let j=0;j<12;j++){
       ctx.save();ctx.translate(x,h*(j+.5)/12);ctx.fillStyle='#f7c883';compass(ctx,24,4);ctx.restore()
     }
   }
   ctx.translate(w/2,h/2);ctx.strokeStyle='#b86b55';ctx.fillStyle='#c07d52';ctx.lineWidth=5;
   circle(ctx,129);circle(ctx,149);circle(ctx,168);
   for(let j=0;j<4;j++){
     ctx.rotate(half);ctx.beginPath();ctx.moveTo(-48,-57);ctx.lineTo(0,-216);ctx.lineTo(48,-57);ctx.stroke()
   }
   compass(ctx,106,8)
 })});
 function floorBoards(){
   box(0,-.137,0,5.517,.242,26.318,walnut);
   for(let j=-9;j<=9;j++){
     for(let i=0;i<7;i++){
       const l=26/7;
       box(j*.283,-.036,-13+(i+.5)*l,.28,.065,l-.009,choose([0x9f5337,0x844632,0xb46a4c,0xac6647]),timber)
     }
   }
   for(let i=0;i<10;i++)plane(0,.011,-11.52+i*2.56,1.936,2.561,ivory,carpet,0,-half);
   for(const d of both)box(.976*d,.002,0,.031,.022,25.71,gold,metal)
 }

 // Under the centre dial is the observation bay. On the way there the
 // constellations on the other four panels trace the path of the train.
 const routeArt=new T.MeshBasicMaterial({side:T.DoubleSide,map:paint(512,512,(ctx,w,h)=>{
   const dusk=ctx.createLinearGradient(0,0,w,0);
   for(const [t,col] of [[0,'#432941'],[.17,'#302347'],[.51,'#183354'],[.83,'#302347'],[1,'#432941']])dusk.addColorStop(t,col);
   ctx.fillStyle=dusk;ctx.fillRect(0,0,w,h);
   for(let i=0;i<284;i++){
    const x=(.5+.499*s(3.778*i))*w,y=(.5+.499*s(12.036*i))*h;
    ctx.fillStyle=i%3?'#afdadaba':'#ffe8ba94';ctx.fillRect(x,y,1.36,1.36)
   }
   for(const k of both){
    ctx.save();if(k<0){ctx.translate(w,h);ctx.rotate(PI)}
    const points=[[138,0],[168,102],[124,161],[145,222],[114,301],[162,412],[138,512]];
    ctx.beginPath();for(const p of points)ctx.lineTo(...p);
    ctx.strokeStyle='#fec7737d';ctx.lineWidth=1.42;ctx.stroke();
    for(const [x,y] of points){
     ctx.save();ctx.translate(x,y);ctx.fillStyle='#ffd28c';compass(ctx,y===301?14:7,4);ctx.restore()
    }
    ctx.restore()
   }
 })});
 const vaultArt=new T.MeshBasicMaterial({side:T.DoubleSide,map:paint(1024,1024,(ctx,w,h)=>{
   const bg=ctx.createRadialGradient(512,512,0,512,512,727);
   bg.addColorStop(0,'#346783');bg.addColorStop(.65,'#222345');bg.addColorStop(1,'#482440');
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   for(let i=0;i<714;i++){
     ctx.save();ctx.translate(roll(0,w),roll(0,h));
     ctx.fillStyle=choose(['#ffedbb','#7cb0cb','#fff9cc','#7f729e']);
     compass(ctx,i%6?roll(1,4):roll(5,12),4);ctx.restore()
   }
   ctx.save();ctx.translate(512,512);
   for(const r of [127,136,181,213,305,313,371]){
     ctx.strokeStyle=r===313?'#b86f43':'#fbc680';ctx.lineWidth=r%2?2.5:5;circle(ctx,r)
   }
   ctx.fillStyle='#e1aa67';compass(ctx,281);
   for(let i=0;i<24;i++){
     ctx.rotate(PI/12);
     ctx.fillStyle=i%2?'#86cbce':'#ffda96';
     ctx.beginPath();ctx.moveTo(-11,-278);ctx.lineTo(0,-329);ctx.lineTo(11,-278);ctx.fill();
     if(i%3===0){
       ctx.strokeStyle='#e6b07a';ctx.beginPath();ctx.moveTo(0,-114);
       ctx.bezierCurveTo(137,-183,87,-341,0,-416);
       ctx.bezierCurveTo(-87,-341,-137,-183,0,-114);ctx.stroke();
       ctx.save();ctx.translate(0,-395);ctx.fillStyle='#fff5b1';compass(ctx,46,4);ctx.restore()
     }
   }
   for(let i=0;i<4;i++){
     ctx.rotate(half);
     for(const d of both){
       ctx.beginPath();ctx.moveTo(0,-462);ctx.bezierCurveTo(d*223,-384,d*366,-507,d*447,-282);
       ctx.bezierCurveTo(d*523,-81,d*237,-263,d*381,-305);ctx.stroke();
       ctx.beginPath();ctx.moveTo(d*319,-477);ctx.bezierCurveTo(d*451,-454,d*476,-441,d*461,-318);ctx.stroke()
     }
     ctx.save();ctx.translate(405,-411);ctx.fillStyle='#eab080';compass(ctx,69);ctx.restore()
   }
   ctx.restore();ctx.strokeStyle='#efb467';
   for(const r of [19,42,51]){
     ctx.lineWidth=r===42?9:3;ctx.strokeRect(r,r,w-2*r,h-2*r)
   }
 })});
 function arch(x){return 4.832-.121*x*x-.004*x**4}
 function chandelier(){
   cyl(0,-.036,0,.283,.191,.133,brass,metal,20);
   cyl(0,-.26,0,.035,.034,.401,gold,metal,8);
   orb(0,-.433,0,.097,.113,.094,gold,metal,1);
   cyl(0,-.591,0,.111,.196,.231,brass,metal,14);
   oval(0,-.818,0,.244,.32,.241,vanilla,bright,20,12);
   ring(0,-.784,0,.599,.027,gold,metal,half,0,0,32);
   ring(0,-.86,0,.598,.022,brass,metal,half,0,0,32);
   for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
     curve(6,t=>[0,-.488-.296*t-.062*s(t*PI),.6*t],.014,gold,metal);
     orb(0,-.815,.604,.071,.082,.071,gold,metal,1);
     sparklePendant();
     if(j%2===0){
       cyl(0,-.721,.602,.053,.081,.171,gold,metal,9);
       oval(0,-.586,.601,.078,.12,.079,gilt,bright,12,8);
       haze(0,-.606,.619,.981,amber)
     }
   });
   function sparklePendant(){
     cyl(0,-.957,.598,.038,.021,.161,brass,metal,6);
     star(0,-1.095,.6,.129,gilt,bright,5);
     orb(0,-1.087,.603,.047,.067,.047,gold,metal)
   }
   cyl(0,-1.126,0,.122,.076,.109,brass,metal,16);
   orb(0,-1.231,0,.079,.121,.079,mint,bright,1);
   for(const a of [0,half,PI,-half])at(0,0,0,a,()=>haze(0,-.77,.117,2.696,gold))
 }
 function vault(){
   for(const z of bays){
     grid(34,2,(u,v)=>{
       const x=(u-.5)*5.452;
       return [x,arch(x),z+(v-.5)*5.13]
     },ivory,z?routeArt:vaultArt);
     at(0,4.786,z,0,chandelier)
   }
   for(let j=0;j<=5;j++){
     const z=(j-2.5)*5.12;
     for(let k=0;k<26;k++){
       const x=(k-13)*.211,u=x+.211;
       batten(x,arch(x)-.054,u,arch(u)-.054,z,.182,.283,oak,timber);
       batten(x,arch(x)-.148,u,arch(u)-.148,z,.04,.136,gold,metal)
     }
     for(const d of both)for(let k=1;k<5;k++){
       const x=k*d*.489;
       orb(x,arch(x)-.171,z,.051,.056,.054,honey,bright,1)
     }
   }
   for(const d of both){
     box(d*2.503,3.816,0,.312,.147,25.981,mahogany,timber);
     box(d*2.405,3.943,0,.228,.147,25.981,cedar,timber);
     box(d*2.29,3.959,0,.031,.048,25.987,gold,metal);
     box(d*2.348,3.831,0,.031,.068,25.972,vanilla,bright);
     for(const x of [1.726,1.79])box(d*x,arch(x)-.041,0,.048,.053,25.753,gold,metal)
   }
 }

 function curtain(d){
   at(2.068*d,3.599,.157,0,()=>{
     grid(25,14,(u,v)=>{
       const w=.308+.64*(1-v)**4+.38*v**6;
       const x=(.249-w*u+.041*s(v*PI*2))*d;
       return [x,-v*(2.697-.091*c(u*5*TAU)),.035+.056*s(5*u*TAU)+.058*c(PI*v)]
     },claret,silk);
     curve(17,v=>{
       const w=.308+.64*(1-v)**4+.38*v**6;
       return [(.249-w+.041*s(v*PI*2))*d,-2.606*v,.043+.058*c(PI*v)]
     },.017,gold,metal);
     box(.072*d,-1.667,.071,.412,.092,.162,gold,metal,0,0,.175*d);
     orb(-.108*d,-1.709,.139,.059,.068,.064,honey,metal,1);
     cyl(-.121*d,-1.887,.154,.028,.083,.277,brass,metal,9)
   })
 }
 function sconce(){
   box(0,2.493,.133,.249,1.423,.117,mahogany,timber);
   box(0,2.494,.209,.171,1.337,.041,teal);
   for(const h of [1.945,3.011])star(0,h,.243,.092,gilt);
   beam(0,2.241,.17,0,2.219,.397,.046,brass,metal);
   cyl(0,2.271,.411,.143,.097,.091,gold,metal,10);
   cyl(0,2.51,.411,.108,.129,.411,vanilla,bright,10);
   cyl(0,2.733,.411,.081,.147,.071,brass,metal,10);
   orb(0,2.807,.411,.055,.077,.055,gold,metal,1);
   for(const q of both)for(const p of both)beam(q*.087,2.318,.41+.087*p,q*.074,2.721,.411+.074*p,.012,brass,metal,4);
   for(const a of [0,half,-half])at(0,2.49,.426,a,()=>haze(0,0,.093,1.794,amber))
 }
 function bay(clear){
   box(0,.417,-.03,5.124,.875,.21,oak,timber);
   box(0,3.771,-.033,5.13,.483,.205,mahogany,timber);
   box(0,.116,.097,5.111,.192,.183,mahogany,timber);
   box(0,.851,.151,5.121,.119,.316,cedar,timber);
   box(0,.888,.302,5.128,.026,.025,gold,metal);
   for(let i=-2;i<=2;i++){
     const x=i*.977;
     box(x,.491,.121,.931,.527,.084,cedar,timber);
     box(x,.489,.176,.852,.464,.047,mahogany,timber);
     box(x,.491,.195,.716,.369,.025,oak,timber);
     if(clear)star(x,.498,.218,.126,gold,metal)
   }
   plane(0,2.184,-.051,4.743,2.736,light,pane);
   if(!clear){
    box(0,3.012,.061,4.586,.049,.037,oak,timber);
    for(const d of both){
     box(d*1.29,3.267,.043,.047,.523,.046,brass,metal);
     box(d*.612,3.267,.043,.026,.523,.046,mahogany,timber)
    }
   }
   for(const d of both){
     box(2.451*d,1.811,-.007,.294,3.657,.229,oak,timber);
     box(2.325*d,2.147,.076,.079,2.779,.077,gold,metal);
     curtain(d);
     const corner=[[1.698*d,3.562],[2.367*d,3.562],[2.367*d,2.932]];
     for(let j=0;j<13;j++){
       const a=j*half/12;corner.push([d*(1.726+.603*c(a)),2.935+.603*s(a)])
     }
     face(corner,.04,oak,plush);
     curve(12,v=>[d*(1.726+.606*c(v*half)),2.936+.606*s(v*half),.063],.027,gold,metal)
   }
   box(0,3.566,.074,4.635,.042,.084,gold,metal);
   box(0,3.664,.164,4.966,.148,.286,cedar,timber);
   for(const k of [-1,0,1])star(k*.738,3.656,.32,k?.057:.099,gilt,metal)
 }
 function sides(){
   for(const d of both){
     const x=2.678*d,angle=-d*half;
     wall(d*2.752,0,.276,26,6,-1);
     for(const z of bays)at(x,0,z,angle,()=>bay(!z));
     for(let i=0;i<=5;i++)at(x,0,(i-2.5)*5.12,angle,()=>{
       box(0,1.988,.02,.315,4.034,.217,mahogany,timber);
       for(const q of both)box(q*.146,1.822,.141,.039,3.631,.041,gold,metal);
       if(i>0&&i<5)sconce()
     })
   }
 }

 const crest=new T.MeshBasicMaterial({map:paint(1024,1024,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);
   ctx.fillStyle='#172844';ctx.fillRect(-512,-512,w,h);
   ctx.lineWidth=7;ctx.strokeStyle='#f6b465';
   for(const r of [477,444,309,222,198])circle(ctx,r);
   for(let i=0;i<24;i++){
     ctx.rotate(PI/12);ctx.fillStyle=i%2?'#ad535e':'#439e9b';
     ctx.beginPath();ctx.moveTo(-31,-436);ctx.lineTo(29,-436);ctx.lineTo(1,-318);ctx.closePath();ctx.fill();
     if(i%3===1){
       ctx.beginPath();ctx.arc(0,-316,59,0,TAU);ctx.fillStyle='#202941';ctx.fill();ctx.stroke();
       ctx.save();ctx.translate(0,-316);ctx.fillStyle='#ffeda2';compass(ctx,46,4);ctx.restore()
     }
   }
   ctx.fillStyle='#ffdd81';compass(ctx,252);
   ctx.fillStyle='#a3414a';compass(ctx,167);
   ctx.fillStyle='#fffac4';compass(ctx,109)
 })});
 const carriageSign=new T.MeshBasicMaterial({map:paint(1024,224,(ctx,w,h)=>{
   ctx.fillStyle='#164044';ctx.fillRect(0,0,w,h);
   ctx.lineWidth=4;ctx.strokeStyle='#e8bb74';
   for(const d of [8,16]){
     ctx.beginPath();ctx.roundRect(d,d,w-d*2,h-d*2,36);ctx.stroke()
   }
   ctx.font='bold 142px "DFKai-SB","PMingLiU",serif';ctx.textAlign='center';ctx.textBaseline='middle';
   for(let i=0;i<4;i++){
     const x=w/2+(i-1.5)*162;
     ctx.fillStyle='#311e37';ctx.fillText('觀景車廂'[i],x+5,121);
     ctx.fillStyle='#ffe6a7';ctx.fillText('觀景車廂'[i],x,115)
   }
   for(const u of [111,913]){ctx.save();ctx.translate(u,112);compass(ctx,49);ctx.restore()}
 })});
 function bulkhead(){
   box(0,2.446,0,5.484,4.942,.249,mahogany,timber);
   for(const d of both){
     box(d*1.793,1.969,.128,1.278,3.828,.187,cedar,timber);
     box(d*1.793,1.972,.227,1.147,3.619,.077,oak,timber);
     box(d*1.793,1.971,.259,.954,3.434,.053,peacock,silk);
     for(const k of both){
       box(d*1.793+k*.437,1.956,.298,.03,3.31,.037,gold,metal);
       star(d*1.791,.781+(1+k)*1.196,.315,.181,gilt,metal,8)
     }
     at(1.795*d,-.536,.117,0,sconce);
     box(1.127*d,1.611,.151,.178,3.27,.262,walnut,timber);
     box(1.111*d,1.638,.283,.071,3.261,.044,gold,metal)
   }
   box(0,1.969,.146,2.161,3.941,.128,oak,timber);
   box(0,1.816,.209,1.912,3.491,.143,teal,silk);
   for(const d of both){
     box(0,.833+d*.518,.287,1.661,.067,.042,gold,metal);
     box(d*.814,.833,.287,.069,1.103,.058,gold,metal);
     box(d*.874,1.858,.299,.029,3.358,.048,brass,metal)
   }
   star(0,.847,.306,.336,gold,metal,8);
   cyl(0,2.427,.314,.811,.813,.092,brass,metal,32,half);
   const medallion=new T.CircleGeometry(.751,52);
   b.emit(medallion,matrix(0,2.427,.37,1,1,1,0,0,0),ivory,crest);medallion.dispose();
   ring(0,2.427,.374,.769,.046,gold,metal,0,0,0,36);
   box(.677,1.524,.328,.118,.422,.069,brass,metal);
   beam(.679,1.548,.367,.464,1.548,.52,.048,gold,metal);
   box(0,3.746,.201,2.366,.284,.262,walnut,timber);
   box(0,3.731,.341,1.762,.39,.068,gold,metal);
   plane(0,3.731,.381,1.72,.366,cream,carriageSign);
   curve(25,t=>[1.154*c(PI*t),3.812+.679*s(PI*t),.319],.071,gold,metal);
   star(0,4.11,.349,.284,gilt,bright,8);haze(0,4.11,.356,1.534,gold)
 }

 function rounded(x,y,z,w,h,d,col,m=silk,n=16,q=10){
   const expo=v=>Math.sign(v)*Math.abs(v)**.424;
   grid(n,q,(u,v)=>{
     const a=u*TAU,t=v*PI-half,r=expo(c(t));
     return [x+w*.5*r*expo(s(a)),y+h*.5*expo(s(t)),z+d*.5*r*expo(c(a))]
   },col,m)
 }
 const stub=new T.MeshBasicMaterial({map:paint(384,256,(ctx,w,h)=>{
   ctx.fillStyle='#ffedca';ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#773347';ctx.lineWidth=5;ctx.strokeRect(7,6,w-14,h-12);
   ctx.fillStyle='#773347';ctx.fillRect(26,22,332,31);
   ctx.font='bold 46px "DFKai-SB","PMingLiU",serif';ctx.textAlign='center';
   ctx.fillText('星 夜 車 票',191,107);
   ctx.strokeStyle='#275765';ctx.beginPath();ctx.moveTo(27,136);ctx.lineTo(331,136);ctx.stroke()
 })});
 function chair(col,trim){
   box(0,.222,0,1.313,.303,.764,walnut,timber);
   box(0,.313,0,1.34,.079,.821,brass,metal);
   box(0,.178,.389,1.199,.131,.029,cedar,timber);
   rounded(0,.501,.046,1.356,.311,.868,col,silk);
   box(0,.426,.472,1.224,.019,.014,trim);
   at(0,1.117,-.371,0,()=>{
     // Deep buttoned velvet and a curved wooden shell with a monogram on the reverse.
     rounded(0,0,0,1.397,1.536,.184,oak,timber);
     rounded(0,.009,.123,1.336,1.513,.275,col,silk,20,12);
     for(const h of [-.021,.279])for(const k of [-1,0,1])orb(k*.338,h,.258,.034,.037,.017,trim,metal,1);
     for(const k of both){
       box(k*.596,-.022,-.092,.024,1.244,.026,brass,metal);
       box(0,k*.606,-.094,1.216,.026,.022,brass,metal);
       box(k*.539,-.022,-.098,.013,1.134,.018,gold,metal);
       box(0,k*.552,-.099,1.099,.012,.016,gold,metal)
     }
     box(0,.011,-.092,.991,.991,.054,mahogany,timber);
     cyl(0,.139,-.123,.194,.194,.021,brass,metal,20,half);
     cyl(0,.139,-.137,.169,.169,.018,col,silk,20,half);
     star(0,.139,-.151,.153,gold,metal,8);
     box(0,-.344,-.144,.857,.269,.087,col,silk);
     box(0,-.219,-.184,.864,.028,.034,brass,metal);
     for(const k of both)at(k*.158,-.153,-.146,PI,()=>{
       box(0,0,0,.222,.163,.019,k===1?ivory:vanilla);
       plane(0,0,.011,.219,.158,ivory,stub)
     },1,0,k*.126);
     rounded(0,.742,.043,1.354,.16,.207,col,silk,14,8);
     box(0,.725,-.059,1.226,.034,.029,gold,metal);
     rounded(0,.526,.243,.892,.371,.126,trim,silk,14,8);
     box(0,.461,.312,.584,.013,.013,brass,metal);
     star(0,.549,.314,.078,gold,metal)
   },1,-.079);
   for(const k of both)at(.632*k,0,0,0,()=>{
     box(0,.561,.021,.121,.683,.848,mahogany,timber);
     box(0,.873,0,.146,.067,.89,gold,metal);
     rounded(0,.933,.012,.172,.141,.944,col,silk,12,8);
     for(const h of [.429,.794])box(.063*k,h,.064,.018,.028,.572,brass,metal);
     box(.068*k,.621,.064,.017,.287,.549,oak,timber);
     at(.084*k,.621,.062,k*half,()=>star(0,0,0,.106,gold,metal));
     cyl(0,.578,.416,.061,.069,.586,cedar,base,10);
     for(const h of [.357,.782])cyl(0,h,.417,.084,.084,.067,brass,metal,10)
   });
   shadow(0,0,0,1.558,1.451)
 }
 function table(){
   shadow(0,0,0,1.318,1.293);
   turning([[.313,.019],[.337,.064],[.294,.114],[.146,.153],[.099,.287],[.073,.653],[.186,.786]],mahogany,silk,14);
   for(const h of [.193,.607])cyl(0,h,0,.141,.133,.046,gold,metal,14);
   box(0,.814,0,1.225,.115,1.054,walnut,timber);
   box(0,.847,0,1.279,.071,1.087,brass,metal);
   box(0,.893,0,1.277,.061,1.082,cedar,timber);
   box(0,.929,0,1.257,.016,.727,cream);
   for(const d of both){
     box(0,.937,d*.318,1.26,.012,.021,claret);
     box(d*.642,.736,0,.012,.42,.73,cream);
     for(const h of [.56,.608])box(d*.651,h,0,.01,.022,.722,claret);
     at(d*.651,.748,0,d*half,()=>star(0,0,0,.102,brass,metal,8))
   }
 }
 function seating(){
   let id=0;
   for(const d of both)for(const z of bays){
     if(!z)continue;
     const x=d*1.752,col=(z<0)===(d===1)?claret:bottle;
     for(const k of both){
       at(x,0,z+k*1.469,k===1?PI:0,()=>chair(col,cream));
       wall(x,z+k*1.469,1.423,1.058,2.046,-.251)
     }
     at(1.799*d,0,z,0,table);
     wall(1.799*d,z,1.352,1.136,1.047,-.233);
     service(d,z,id++)
   }
 }

 function pot(col){
   turning([[.117,.014],[.123,.048],[.176,.071],[.223,.182],[.194,.298],[.143,.348],[.123,.356],[.158,.389],[.058,.432],[0,.432]],col,silk,20);
   for(const [r,y] of [[.129,.024],[.224,.183],[.16,.39]])cyl(0,y,0,r,r,.016,gold,metal,20);
   orb(0,.46,0,.044,.045,.044,gold,metal,1);
   curve(10,t=>[.151+.158*s(t*PI),.218+.113*c(t*PI),0],.021,gold,metal,6);
   beam(-.146,.121,0,-.286,.242,0,.092,col,silk,10,.052);
   beam(-.284,.238,0,-.369,.363,0,.054,col,silk,10,.027);
   beam(-.36,.354,0,-.39,.381,0,.031,gold,metal,10,.051);
   for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>star(0,.253,.213,.053,brass,metal))
 }
 function cup(col){
   turning([[0,.005],[.157,.011],[.159,.028],[.061,.035],[.091,.051],[.125,.156],[.12,.175],[.113,.156]],col,silk,16);
   cyl(0,.158,0,.117,.117,.014,umber,silk,16);
   ring(0,.17,0,.122,.007,gold,metal,half,0,0,14);
   ring(.119,.101,0,.048,.012,gold,metal,0,0,0,12);
   star(0,.104,.114,.042,brass,metal)
 }
 function volume(col,angle,baseY){
   at(0,baseY,0,angle,()=>{
     box(0,.052,0,.333,.086,.459,vanilla);
     for(const y of [.012,.107])box(0,y,0,.355,.022,.475,col,silk);
     box(-.175,.061,0,.027,.117,.463,col,silk);
     for(const d of both){
       box(-.179,.059,d*.174,.03,.118,.018,brass,metal);
       box(d*.143,.12,0,.009,.007,.414,gold,metal);
       box(0,.12,d*.207,.292,.007,.008,gold,metal)
     }
     at(0,.129,0,0,()=>star(0,0,0,.122,gold,metal,8),1,-half)
   })
 }
 function cake(){
   cyl(0,.015,0,.192,.176,.024,cream,silk,18);
   cyl(0,.031,0,.133,.153,.011,gold,metal,16);
   cyl(0,.107,0,.127,.124,.152,sand,base,16);
   for(const [y,col] of [[.078,ivory],[.147,rose],[.181,ivory]])cyl(0,y,0,.129,.13,.021,col,base,16);
   for(let j=0;j<6;j++){
     const a=j*TAU/6;
     orb(.088*s(a),.207,.088*c(a),.041,.031,.04,j%2?coral:light,silk,1)
   }
   orb(0,.237,0,.044,.066,.045,berry,silk,1)
 }
 // A little Victoria sponge and the star china beside the blue scarf.
 // Only this window table gets the close-up geometry.
 function teaForTwo(){
   at(-.322,.003,-.388,.366,()=>{
     shadow(0,-.014,0,.428,.373);
     turning([[0,.007],[.101,.007],[.171,.027],[.17,.034],[.133,.029],[.068,.029],
              [.065,.038],[.068,.049],[.092,.069],[.119,.146],[.121,.178],
              [.114,.179],[.111,.145],[.082,.076],[0,.059]],ivory,silk,28);
     for(const [r,y] of [[.169,.033],[.067,.045],[.119,.179]])ring(0,y,0,r,.0038,gold,metal,half,0,0,28);
     cyl(0,.158,0,.114,.112,.005,0x9e4621,silk,28);
     curve(15,t=>[.107+.069*s(PI*t),.112+.044*c(PI*t)+.017*s(PI*t),0],.009,gold,metal);
     at(0,.111,.11,0,()=>star(0,0,.001,.037,brass,metal),1,-.33);
     for(const d of both)curve(8,t=>[d*(.041+.033*t),.111,.098-.02*t],.0024,brass,metal,4)
   });
   at(-.276,.002,.272,-.377,()=>{
     shadow(0,-.012,0,.517,.467);
     turning([[0,.003],[.096,.003],[.193,.018],[.196,.024],[.19,.028],[.142,.018],[0,.015]],ivory,silk,28);
     for(const [r,y] of [[.192,.027],[.17,.023]])ring(0,y,0,r,.003,gold,metal,half,0,0,24);
     for(const y of [.016,.101]){
       at(0,y,0,0,()=>turning([[0,0],[.118,0],[.125,.008],[.125,.046],[.117,.057],[0,.058]],0xdf893c,plush,26));
       cyl(0,y+.029,0,.126,.127,.029,0xf9b75d,plush,26)
     }
     cyl(0,.083,0,.121,.123,.029,ivory,silk,24);
     cyl(0,.097,0,.121,.123,.012,berry,silk,24);
     cyl(0,.159,0,.113,.12,.018,ivory,plush,22);
     for(let i=0;i<14;i++){
       const a=i*TAU/14;
       oval(.098*s(a),.17+.002*s(i*4),.098*c(a),.032,.021,.032,light,plush,9,6)
     }
     for(const [x,z,r] of [[-.051,.037,.043],[.043,.043,.046],[.016,-.047,.05]]){
       oval(x,.192,z,r*.83,r,r*.83,berry,plush,9,6);
       for(let row=0;row<3;row++)for(let i=0;i<6-row;i++){
         const a=TAU*i/(6-row)+row*1.48,f=r*(.676-.15*row);
         orb(x+f*s(a),.184+r*row*.463,z+f*c(a),.016,.016,.016,i%2?0xe43a44:0xc51f40,silk,1)
       }
     }
     for(const [x,z] of [[.08,-.014],[-.052,-.043],[-.009,.072]])
       oval(x,.19,z,.022,.023,.022,0x3d3d75,silk,10,7)
   })
 }
 function lamp(col){
   turning([[.138,.009],[.144,.036],[.082,.051],[.042,.109],[.021,.184],[.015,.377],[.051,.433]],brass,metal,14);
   cyl(0,.527,0,.105,.225,.232,vanilla,bright,12);
   for(const [r,h] of [[.108,.639],[.232,.409]])cyl(0,h,0,r,r,.02,gold,metal,14);
   for(let j=0;j<10;j++)at(0,0,0,j*TAU/10,()=>{
     beam(0,.637,.11,0,.416,.228,.007,brass,metal,4);
     face([[-.074,.421],[0,.472],[.074,.421],[0,.373]],.217,col,plush)
   });
   orb(0,.677,0,.036,.051,.036,gold,metal,1);
   for(const a of [0,half,PI,-half])at(0,.524,0,a,()=>haze(0,0,.071,1.034,amber))
 }
 function trunk(col){
   box(0,.244,0,.839,.483,.499,col,silk);
   box(0,.377,0,.855,.143,.516,col,silk);
   box(0,.321,0,.859,.027,.519,brass,metal);
   for(const d of both){
     box(.247*d,.241,0,.072,.503,.538,mahogany,timber);
     box(.247*d,.31,.284,.102,.126,.037,brass,metal);
     box(.247*d,.314,.307,.054,.068,.022,walnut);
     for(const h of [.042,.441])box(.391*d,h,.238,.081,.091,.089,gold,metal)
   }
   curve(8,t=>[(t-.5)*.221,.366-.069*s(t*PI),.294],.016,gold,metal);
   at(-.097,.159,.261,0,()=>star(0,0,0,.069,gold,metal,5));
   box(.081,.197,.263,.102,.146,.018,cream,base,0,0,.253)
 }
 function luggage(){
   for(const q of both)at(1.454*q,3.018,.138,0,()=>{
     box(0,.011,.26,1.518,.081,.687,oak,timber);
     box(0,.029,.592,1.536,.047,.061,gold,metal);
     for(const k of both){
       const u=.736*k;
       curve(11,t=>[u,-.318*c(t*half),.134+.379*s(t*half)],.024,gold,metal);
       beam(u,-.318,.134,u,.023,.134,.021,brass,metal,6);
       orb(u,-.318,.134,.037,.044,.042,gold,metal,1);
       box(u,.288,.542,.053,.601,.047,brass,metal);
       beam(u,.563,.562,u,.563,-.11,.026,gold,metal,6)
     }
     at(.122*q,.052,.251,q*.041,()=>trunk(choose([bottle,claret,cedar,navy])));
     at(-.514*q,.046,.217,0,()=>{
       cyl(0,.156,0,.177,.179,.297,bottle,silk,18);
       cyl(0,.307,0,.192,.193,.064,gold,metal,18);
       cyl(0,.35,0,.19,.189,.028,garnet,silk,18)
     });
     beam(-.731,.249,.561,.731,.249,.561,.017,gold,metal)
   })
 }
 function service(d,z,id){
   at(1.799*d,.94,z,-d*half,()=>{
     const china=id%3===0?0xcaf0d4:cream,stowaway=d>0&&z===bays[1];
     at(.313,.001,.378,-.318,()=>cup(china));
     if(stowaway)teaForTwo();else at(-.289,.001,-.395,.141,()=>cup(china));
     if(id%2){
       at(.181,.001,-.016,.463,()=>{volume(claret,.277,0);volume(teal,-.037,.118)});
       if(!stowaway)at(-.232,.002,.314,-.377,()=>cake())
     }else{
       at(.181,.001,-.016,.613,()=>pot(china),.937);
       at(-.233,.002,.341,-.157,()=>cake())
     }
     at(.184,.001,-.453,0,()=>lamp(id%2?teal:claret),.886)
   });
   if(Math.abs(z)>8)at(2.651*d,0,z,-d*half,luggage)
 }

 // Passengers sit inside their own seat's collision area.
 const company=[];
 function passenger(x,z,yaw,kind){
   const bunny=kind===1,guard=kind===0;
   const fur=bunny?ivory:guard?0x3e3650:0xea9259;
   const coat=bunny?teal:guard?navy:claret;
   const paws=place(),head=place(),ears=place(),eyes=place();
   function place(){return new T.Group()}
   scene.add(paws);paws.add(head);head.add(eyes,ears);
   paws.position.set(x,.641,z);paws.rotation.y=yaw;
   head.position.set(0,.788,.073);
   batch('星穹號 • 乘客',()=>{
     oval(0,.346,.019,.3,.396,.252,coat,silk,22,14);
     oval(0,.347,.191,.164,.262,.097,cream,plush,18,12);
     for(const d of both){
       oval(.127*d,.101,.201,.136,.102,.144,ivory,plush,16,10);
       at(.212*d,.397,.161,0,()=>{
         oval(0,0,0,.101,.144,.112,coat,silk,16,8);
         oval(0,-.069,.049,.089,.081,.096,cream,plush,14,9)
       },1,-.416,d*.285);
       oval(.077*d,.508,.278,.083,.063,.037,bunny?rose:claret,silk,14,8);
       if(guard)for(let i=0;i<3;i++)orb(d*.171,.231+i*.094,.198,.021,.023,.017,gold,metal)
     }
     orb(0,.496,.318,.046,.047,.034,honey,metal,1);
     if(guard){
       curve(12,t=>[.081+.133*t,.435-.16*s(1.913*t),.261-.081*t],.009,gold,metal,4);
       cyl(.181,.231,.216,.071,.071,.033,gold,metal,18,half);
       cyl(.181,.231,.239,.058,.058,.013,cream,plush,18,half);
       beam(.181,.231,.25,.181,.268,.25,.005,navy);
       beam(.181,.231,.25,.202,.249,.25,.005,navy)
     }
     if(bunny){
       box(0,.314,.312,.301,.187,.026,claret,silk,0,-.226);
       star(0,.31,.336,.076,honey,metal)
     }else{
       curve(14,t=>[-.288-.102*s(t*PI),.36-.244*s(t*PI*.864),-.037+.321*t],.057,fur,plush,7);
       oval(-.291,.236,.28,.066,.094,.068,ivory,plush,12,8)
     }
   },paws,false);
   batch('星穹號 • 笑顏',()=>{
     oval(0,0,0,.363,.309,.289,fur,plush,28,16);
     for(const d of both){
       oval(d*.071,-.059,.267,.094,.074,.041,ivory,plush,16,10);
       oval(d*.231,-.044,.224,.051,.027,.021,pink,plush,12,8);
       curve(6,t=>[t*d*.073,-.061-.021*s(t*PI),.311],.007,midnight,plush);
       if(!bunny){
         for(const q of both)beam(.197*d,-.077,.253,.386*d,-.078+q*.049,.249,.005,vanilla,plush,4);
         if(!guard){
           ring(.129*d,.029,.278,.117,.01,brass,metal,0,0,0,16);
           box(0,.027,.28,.052,.014,.017,gold,metal)
         }
       }
     }
     oval(0,-.028,.307,.038,.023,.019,bunny?rose:pink,plush,15,8);
     if(guard)at(0,.258,.006,0,()=>{
       cyl(0,.027,0,.239,.221,.099,navy,silk,20);
       cyl(0,.102,0,.282,.221,.095,teal,silk,20);
       cyl(0,.158,0,.263,.284,.024,gold,metal,20);
       cyl(0,.028,0,.23,.23,.028,gold,metal,20);
       oval(0,-.021,.214,.242,.027,.162,midnight,silk,18,8);
       star(0,.086,.261,.068,honey,metal,5)
     },1,.124,-.076)
   },head,false);
   batch('星穹號 • 耳尖',()=>{
     for(const d of both){
       if(bunny)at(.122*d,.376,0,0,()=>{
         oval(0,0,0,.094,.268,.092,fur,plush,18,12);
         oval(0,.014,.039,.066,.209,.067,pink,plush,16,10)
       },1,-.087,-.293*d);
       else at(.237*d,.239,0,0,()=>{
         cyl(0,0,0,.016,.129,.234,fur,plush,10);
         face([[-.085,-.096],[0,.084],[.083,-.096]],.071,pink,plush)
       },1,.251,-.349*d)
     }
     if(bunny){
       for(let j=0;j<5;j++){
         const a=j*TAU/5;
         orb(-.192+.057*s(a),.217+.057*c(a),.198,.054,.053,.044,rose,silk,1)
       }
       orb(-.192,.217,.235,.043,.041,.039,honey,metal,1)
     }
   },ears,false);
   batch('星穹號 • 眨眼',()=>{
     for(const d of both){
       oval(.127*d,0,.267,.041,.061,.028,midnight,silk,14,8);
       orb(d*.126-.011,.018,.292,.014,.016,.009,light,bright,1)
     }
   },eyes,false);
   eyes.position.y=.028;
   company.push({paws,head,ears,eyes,kind})
 }
 function companions(){
   passenger(-1.738,3.663,.528,0);
   passenger(1.742,3.661,-.383,1);
   passenger(-1.731,-6.592,.739,2);
   batch('星穹號 • 旅人的皮箱',()=>{
     at(1.738,.648,-11.683,-.215,()=>trunk(cedar));
     at(1.752,1.143,-11.683,.126,()=>trunk(bottle),.78);
     at(-1.736,.661,11.708,PI+.19,()=>trunk(garnet))
   },scene,false);
   api.tick((t,dt,player)=>{
     for(const {paws,head,ears,eyes,kind} of company){
       const phase=t+kind*1.851;
       const dx=player.x-paws.position.x,dz=player.z-paws.position.z;
       const angle=Math.atan2(dx,dz)-paws.rotation.y;
       const curious=dx*dx+dz*dz<19;
       const target=curious?clamp(angle,-.674,.674):.146*s(phase*.827);
       head.rotation.y+=(target-head.rotation.y)*(1-Math.exp(-dt*4.41));
       head.rotation.x=-.107+.043*s(2.163*phase);
       head.rotation.z=.061*c(phase*2.12);
       head.position.y=.788+.013*s(2.742*phase);
       ears.rotation.z=.047*s(phase*3.41);
       eyes.scale.y=Math.max(.049,1-Math.pow(Math.max(0,s(phase*2.36)),164))
     }
   })
 }

 function teaMist(){
   const steam=[];
   for(let j=0;j<3;j++){
     const mist=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.118,blending:T.AdditiveBlending,side:T.DoubleSide});
     const g=batch('茶香',()=>{
       at(2.187,1.119,-5.442,0,()=>{
         for(let i=0;i<4;i++)plane(.027*s(i*1.78),.037*i,0,.094,.164,cream,mist,i*.84)
       });
       for(const d of both)for(const z of bays){
         if(!z)continue;
         at(1.421*d,1.117,z+d*.313,0,()=>{
           for(let i=0;i<3;i++)plane(.031*s(i*2.41),.042*i,0,.119,.179,cream,mist,i*.91)
         })
       }
     },scene,false);
     steam.push({g,mist})
   }
   api.tick(t=>{
     for(let i=0;i<steam.length;i++){
       const u=(.629*t+i/3)%1;
       const {g,mist}=steam[i];
       g.position.set(.053*s(t*3.141+i*1.983)*u,.306*u,.022*c(6.2*u));
       mist.opacity=.169*s(u*PI)
     }
   })
 }

 batch('星穹列車 • 觀景車廂',()=>{
   floorBoards();vault();sides();seating();
   for(const d of both)at(0,0,d*13,d===1?PI:0,bulkhead)
 },scene,false);
 companions();teaMist()
}

