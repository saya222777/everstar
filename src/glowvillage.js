'use strict';
// 螢海龍庭 • 西岸菌落。Each home and its porch face along their own local +Z.
// All positions returned to the caller are world coordinates, including the two greeters.
function buildGlowVillage(api){
 let villageSeed=23874;
 const rand=(lo=0,hi=1)=>{
   villageSeed=(Math.imul(villageSeed,1664525)+1013904223)>>>0;
   return lo+(hi-lo)*(villageSeed/4294967296)
 };
 const pick=items=>items[Math.floor(rand(0,items.length))];
 const ground=2.8,s=Math.sin,c=Math.cos,both=[-1,1],east=PI*.5;
 const peach=0xff9778,verm=0xd73748,coral=0xfa4871,rouge=0x922850,melon=0xffb5ac,
  amber=0xf5a544,citrine=0xffc647,honey=0xffe483,ivory=0xfff6ca,silk=0xffd497,
  bark=0x59283c,oak=0x8f4543,bamboo=0xbb774e,indigo=0x282045,ink=0x211635,
  gold=0xffbc64,brass=0xd9914b,jade=0x186360,teal=0x0ea49c,leaf=0x409572,
  mint=0x65f9d7,lagoon=0x34d3d4,aqua=0x80ecfe,blue=0x4363ac,iris=0x8068ff,
  violet=0xad5bf3,lilac=0xdfb7ff,mauve=0x675275,fern=0x287768,olive=0xaed86b;
 const timber=mat({side:T.DoubleSide}),gloss=new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x824f77,side:T.DoubleSide});
 const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const clock={value:0};
 const spotMap=paint(1024,512,(ctx,w,h)=>{
   ctx.fillStyle='black';ctx.fillRect(0,0,w,h);
   // The latitude bands get wider toward the top of the dome.
   function dot(x,y,r,sx=1){
     ctx.save();ctx.translate(x,y);ctx.scale(sx,1);
     const g=ctx.createRadialGradient(0,0,0,0,0,r*1.85);
     g.addColorStop(0,'white');g.addColorStop(.45,'#eeeeee');g.addColorStop(.52,'#b2b2b2');
     g.addColorStop(.56,'#313131');g.addColorStop(1,'#000');
     ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.85,0,TAU);ctx.fill();ctx.restore()
   }
   ctx.globalCompositeOperation='lighter';
   for(const [count,y,r] of [[7,127,33],[10,235,46],[14,358,33],[26,438,11]]){
     const step=w/count;
     for(let j=0;j<count;j++){
       const x=(j+.5)*step,yy=y+rand(-22,22),a=rand(.65,1.22);
       dot(x,yy,r*a,y<185?.813:.585);
       dot(x-.255*step,yy+23,rand(6,11),.6);
       if(j%3!==1)dot(x+.235*step,yy-26,rand(5,10),.6)
     }
   }
   for(let i=0;i<260;i++)dot(rand(5,w-5),rand(44,478),rand(1,4))
 });
 const enamel=new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,
   uniforms:{dots:{value:spotMap},pulse:clock},
   vertexShader:`
     varying vec3 tint;varying vec2 st;varying vec3 N;varying vec3 V;
     void main(){
       st=uv;tint=color;
       vec4 mv=modelViewMatrix*vec4(position,1.);
       N=normalMatrix*normal;V=-mv.xyz;
       gl_Position=projectionMatrix*mv;
     }`,
   fragmentShader:`
     varying vec3 tint;varying vec2 st;varying vec3 N;varying vec3 V;
     uniform sampler2D dots;uniform float pulse;
     void main(){
       vec3 n=normalize(N),v=normalize(V);
       float a=st.x*6.2831853,h=st.y;
       float fleck=texture2D(dots,st).r;
       float w=h+.013*sin(a*8.+1.)+.009*cos(a*16.);
       float rim=pow(max(0.,1.-abs(dot(n,v))),2.4);
       vec3 light=normalize(vec3(-.47,.82,.74));
       float diffuse=.49+.49*max(0.,dot(n,light));
       float veins=smoothstep(.7,1.,sin(a*48.+w*3.));
       vec3 col=tint*(diffuse+.18*sin(w*3.14))+.033*veins*tint;
       col=mix(col,vec3(.1,.019,.154),.34*smoothstep(.18,.67,w));
       float cadence=.87+.13*sin(2.1*pulse+a*3.+h*8.);
       col+=tint*(.114+.132*cadence)*pow(1.-h,2.);
       col+=vec3(.24,.16,.045)*pow(h,3.);
       col+=mix(vec3(1.,.83,.394),tint,.28)*fleck*cadence*1.28;
       col+=vec3(.65,.32,.18)*exp(-18.*w);
       col+=mix(vec3(1.,.62,.4),tint,.54)*(.44*rim);
       col+=vec3(1.,.71,.345)*(.55+.14*sin(pulse+a*5.))*(1.-smoothstep(.006,.014,abs(w-.052)));
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`
 });
 function grid(nx,ny,fn,col,m=timber){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
     const a=i/nx,v=j/ny;
     pos.push(...fn(a,v));uv.push(a,v);
     if(i<nx&&j<ny){
       const k=i*(ny+1)+j;
       idx.push(k,k+ny+1,k+1,k+1,k+ny+1,k+ny+2)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }
 function lathe(profile,col,m=timber,n=20,rib=0){
   grid(n,profile.length-1,(u,v)=>{
     const [r,y]=profile[Math.round(v*(profile.length-1))],a=u*TAU,w=r*(1+rib*c(a*n*.5));
     return [w*s(a),y,w*c(a)]
   },col,m)
 }
 function curve(n,fn,width,col,m=base,nr=4){
   let p=fn(0);
   for(let j=1;j<=n;j++){
     const u=fn(j/n);beam(...p,...u,width,col,m,nr);p=u
   }
 }
 function star(x,y,z,r,col=ivory,m=lamp,n=4){
   const path=[];
   for(let j=0;j<2*n;j++){
     const a=PI*j/n,d=r*(j%2?.354:1);
     path.push([d*s(a),d*c(a)])
   }
   at(x,y,z,0,()=>face(path,0,col,m))
 }
 function around(r,a,fn,h=0){at(s(a)*r,h,c(a)*r,a,fn)}
 // Wavy, overhanging caps. Thin, translucent-looking lamellae catch the light underneath.
 function cap(R,H,col,gill,detail=1,skew=0){
   const n=detail===2?64:detail?40:16;
   function edge(a){return .013*s(3*a)+.023*s(5*a+.41)+.009*c(9*a)}
   grid(n,detail===2?15:detail?10:6,(u,v)=>{
     const a=u*TAU,q=(v*1.717-.146),y=(s(q)+.145)/1.145;
     const r=R*c(q)*(1+.018*s(4*a+v)+.009*c(7*a))*(.99+.036*s(a*3.)*(1-v));
     return [s(a)*r+skew*y,H*y+R*edge(a)*(1-v*v),c(a)*r]
   },col,enamel);
   grid(n,3,(u,v)=>{
     const a=u*TAU,r=R*(.174+.824*v)*(1+.018*s(4*a)+.009*c(7*a))*(.99+.036*s(a*3.));
     return [s(a)*r,R*(.219-.304*v+.085*v**5+edge(a)*v),c(a)*r]
   },gill,lamp);
   if(detail){
     const count=detail===2?40:28;
     for(let i=0;i<count;i++){
       const a=i*TAU/count;
       const l=.98*(1+.018*s(4*a)+.009*c(7*a))*(.99+.036*s(a*3.));
       grid(3,1,(u,v)=>{
         const t=.236+.764*u,r=R*l*t;
         return [s(a)*r,R*(.219-.304*u+.085*u**5+edge(a)*u-.063*v*s(PI*u)-.004),c(a)*r]
       },i%2?peach:amber,lamp)
     }
   }
 }
 function haloAt(x,y,z,r,col){plane(x,y,z,r,r,col,litMat)}

 function tassel(h,col){
   cyl(0,-h*.46,0,.014,.014,h*.92,gold,base,5);
   orb(0,-h*.722,0,.048,.057,.048,citrine,lamp);
   cyl(0,-h,0,.028,.071,h*.416,col,base,7);
   cyl(0,-h*.842,0,.039,.039,.038,gold,lamp,6)
 }
 function lantern(r,col,d=.24,trim=verm){
   cyl(0,-d*.5,0,.014,.014,d,gold,base,5);
   at(0,-d-r*1.36,0,0,()=>{
     lathe([[.37*r,-r*1.3],[.883*r,-r*.96],[r,-r*.51],[r,r*.51],[.883*r,.96*r],[.37*r,1.3*r]],col,lamp,14,.066);
     for(const k of both){
       cyl(0,k*1.268*r,0,.581*r,.581*r,.242*r,trim,gloss,10);
       cyl(0,k*1.153*r,0,.713*r,.713*r,.081*r,gold,lamp,10);
       cyl(0,k*.561*r,0,r*.991,r*.991,.056*r,amber,base,12)
     }
     at(0,-1.348*r,0,0,()=>tassel(1.65*r,trim));
     star(0,.018,r*1.057,r*.535,ivory);
     haloAt(0,0,r*.728,r*8.23,col)
   })
 }
 function flower(x,y,z,r,col,detailed=true){
   at(x,y,z,0,()=>{
     for(let j=0;j<5;j++){
       const a=j*TAU/5;
       orb(s(a)*.57*r,c(a)*.57*r,.011,r*.458,r*.429,r*.276,col,lamp)
     }
     orb(0,0,r*.308,.341*r,.336*r,.29*r,honey,lamp);
     if(detailed){
       for(const k of both)orb(k*r*.86,-r*.6,-r*.16,.653*r,.351*r,.275*r,olive,base,0,.312*k)
     }
   })
 }
 function spray(x,y,z,r,n=4,col=leaf){
   for(let j=0;j<n;j++){
     const a=j*2.4;
     at(x,y,z,a,()=>{
       const h=rand(.415,.67)*r;
       at(0,h*.72,r*.243,0,()=>orb(0,0,0,h*.32,h,h*.188,j%2?col:fern,base),1,.594)
     })
   }
 }
 function flowerBox(w,col){
   box(0,0,0,w,.197,.328,bamboo);
   for(let i=0;i<9;i++)box(w*(i-4)*.109,.022,.162,w*.091,.245,.041,i%2?oak:bark);
   for(const k of both)box(0,.027+k*.083,.18,w*1.042,.028,.031,gold);
   for(let j=-2;j<=2;j++){
     const x=j*w*.196,y=.198+rand(-.034,.044);
     spray(x,.041,.058,.241,3,olive);
     if(j%2===0)flower(x,y,.127,.139,j===0?honey:col)
   }
 }
 function moonWindow(r,col,flowers=false){
   cyl(0,0,-.013,r*1.126,r*1.126,.249,bark,base,20,east);
   cyl(0,0,.125,r,r,.033,silk,lamp,24,east);
   ring(0,0,.153,r,.066,oak,gloss,0,0,0,22);
   ring(0,0,.162,.919*r,.019,honey,lamp,0,0,0,20);
   for(const k of both){
     box(k*.447*r,0,.151,.043,r*1.64,.041,bark);
     box(0,k*.422*r,.155,r*1.693,.044,.042,bark);
     for(const l of both){
       box(k*.594*r,l*.616*r,.161,.33*r,.031,.038,bark);
       box(k*.603*r,l*.569*r,.161,.034,.333*r,.038,bark)
     }
   }
   box(0,0,.172,.624*r,.624*r,.019,bark,base,0,0,PI/4);
   box(0,0,.187,.432*r,.432*r,.019,col,lamp,0,0,PI/4);
   star(0,0,.206,r*.261);
   haloAt(0,0,.212,3.482*r,peach);
   if(flowers)at(0,-r-.075,.133,0,()=>flowerBox(r*2.071,col))
 }
 const signs=new T.MeshBasicMaterial({map:paint(1024,1024,(ctx,w,h)=>{
   const names=['螢燈閣','桂雨茶寮','月露藥鋪','花糖','福籤'];
   for(let j=0;j<5;j++){
     const y=204*j;
     ctx.fillStyle=['#562139','#103539','#2c2556','#702240','#392758'][j];
     ctx.fillRect(0,y,w,203);ctx.strokeStyle='#ffd391';ctx.lineWidth=4;
     for(let d of [12,21]){
       ctx.beginPath();ctx.roundRect(d,y+d,w-d*2,204-2*d,31);ctx.stroke()
     }
     const text=names[j],k=text.length;
     ctx.font='bold 138px "DFKai-SB","PMingLiU",serif';
     ctx.textAlign='center';ctx.textBaseline='middle';
     for(let i=0;i<k;i++){
       const x=w*.5+(i-(k-1)*.5)*Math.min(181,647/k);
       ctx.fillStyle='#23172e';ctx.fillText(text[i],x+4,y+111);
       ctx.fillStyle='#ffecae';ctx.fillText(text[i],x,y+107)
     }
     for(const v of [109,915]){
       ctx.beginPath();ctx.moveTo(v-36,y+102);ctx.lineTo(v,y+64);ctx.lineTo(v+36,y+102);ctx.lineTo(v,y+140);ctx.closePath();ctx.stroke();
       ctx.fillStyle='#ffad75';ctx.beginPath();ctx.arc(v,y+102,13,0,TAU);ctx.fill()
     }
   }
 })});
 function plaque(id,w,h){
   box(0,0,-.071,w+.081,h+.068,.118,bark);
   box(0,0,-.034,w+.026,h+.021,.065,brass);
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
   for(let j=0;j<4;j++)uv.setXY(j,.004+uv.getX(j)*.992,1-(id*204+201-199*uv.getY(j))/1024);
   b.emit(g,matrix(0,0,.001,1,1,1,0,0,0),ivory,signs);g.dispose()
 }
 function entry(kind,col,capTint){
   // Nested moon gate, lattice fanlight, and a pair of brass door pulls.
   cyl(0,1.371,.036,1.078,1.078,.156,bark,base,36,east);
   cyl(0,1.371,.118,.955,.955,.052,kind?jade:rouge,base,30,east);
   ring(0,1.371,.125,1.07,.102,oak,gloss,0,0,0,32);
   ring(0,1.371,.169,.97,.031,honey,lamp,0,0,0,32);
   for(let i=-5;i<=5;i++){
     const x=i*.157,h=Math.sqrt(.936*.936-x*x);
     box(x,1.371,.154,.143,h*2,.038,i%2?oak:bamboo)
   }
   for(const d of both){
     const x=d*.411;
     box(x,1.59,.191,.622,.781,.045,bark);
     box(x,1.59,.221,.53,.703,.033,peach,lamp);
     for(let j=-1;j<2;j++){
       box(x+j*.167,1.59,.244,.026,.707,.022,bark);
       box(x,1.59+j*.21,.245,.549,.029,.028,bark)
     }
     for(const h of [.747,1.136,2.04])box(x,h,.197,.725,.055,.048,bark);
     ring(d*.144,1.048,.27,.075,.014,gold,gloss,0,0,0,10);
     orb(d*.144,1.123,.239,.049,.046,.048,honey,gloss);
     box(d*1.057,1.485,.39,.132,2.18,.132,kind===2?mauve:verm);
     for(const h of [.532,.71,2.328,2.407])box(d*1.057,h,.39,.184,.054,.18,gold);
     beam(d*.732,2.509,.447,d*1.052,2.13,.446,.049,oak);
     at(d*.959,2.614,.782,0,()=>lantern(.175,kind===0?0xff774e:silk,.125));
     at(d*1.19,.432,.442,0,()=>spray(0,0,0,.338))
   }
   box(0,1.351,.197,.061,1.829,.077,bark);
   box(0,.411,.37,2.492,.151,1.199,bamboo);
   for(let j=0;j<3;j++){
     const w=2.348-j*.209;
     box(0,.073+j*.122,1.371-j*.236,w,.143,.343,[mauve,0xa88d9d,0xdeb7a6][j]);
     box(0,.122+j*.122,1.528-j*.236,w+.02,.031,.041,silk)
   }
   box(0,2.504,.373,2.352,.179,.821,bark);
   // Upswept Chinese eaves with individual rolled tiles at the lip.
   function p(t,v){
     const x=t*2-1;
     return [x*1.414,2.903+Math.pow(x,4)*.348-.366*v+.119*v*v,.011+v*.919]
   }
   grid(18,5,p,capTint,timber);
   for(let j=0;j<=16;j++){
     const u=j/16;
     curve(4,v=>p(u,v),.036,j%2?jade:col,base,6);
     const [x,y,z]=p(u,1);
     orb(x,y,z,.039,.041,.039,gold,gloss)
   }
   curve(20,u=>p(u,1),.042,brass);
   at(0,2.438,.881,0,()=>plaque(kind,1.496,.389));
   haloAt(0,1.47,.301,2.604,amber)
 }

 function home(o){
   const {id,x,z,yaw,r,h,R,H,col,trim,petal}=o,grand=!id;
   const timberCol=[0xffd1ab,0xffebbd,0xead7ff][id];
   const step=(u,v,w)=>obstacle(x+u*c(yaw)+v*s(yaw),z-u*s(yaw)+v*c(yaw),w,ground+4,ground-.4);
   obstacle(x,z,r+.03,ground+h+H,ground-.48);
   step(0,r+.672,.903);
   for(const k of both)step(k*.803,r+.475,.764);
   at(x,ground,z,yaw,()=>{
     shadow(0,0,0,r*2.505);
     lathe([[r+.04,0],[r+.017,.36],[r,.439],[r-.115,1.18],[r-.149,h*.67],[r-.031,h-.191],[r+.203,h+.273]],timberCol,timber,36,.004);
     cyl(0,.223,0,r+.087,r+.15,.429,mauve,base,24);
     for(let j=0;j<24;j++)around(r,j*TAU/24,()=>{
       box(0,.247,0,r*.243,.271,.219,j%2?0xad7582:0x986479)
     });
     for(const [level,raise,w,t] of [[.423,.074,.121,bark],[.521,.061,.059,brass],[2.693,-.018,.144,oak],[2.784,-.013,.032,gold],[h-.337,.086,.151,bark],[h-.216,.125,.083,trim],[h-.125,.19,.087,bamboo]]){
       cyl(0,level,0,r+raise,r+raise,w,t,base,32)
     }
     for(let i=0;i<10;i++){
       const a=(i+.5)*TAU/10;
       around(r-.119,a,()=>{
         box(0,h*.525,.054,.119,h-.438,.151,oak);
         for(const y of [.681,2.431,h-.647])box(0,y,.078,.161,.061,.193,gold);
         beam(0,h-.776,.075,0,h-.183,.476,.067,bark);
         box(0,h-.255,.365,.11,.094,.49,bamboo)
       });
       around(r+.23,a,()=>box(0,h-.39,.091,.246,.183,.222,trim))
     }
     for(const d of both){
       around(r-.099,d*1.088,()=>moonWindow(.504,petal,true),1.654);
       around(r-.116,d*2.118,()=>moonWindow(.485,petal),1.619);
       around(r-.086,d*.637,()=>{
         const cloth=d===1?trim:verm;
         box(0,1.589,.061,.249,1.417,.063,bark);
         box(0,1.589,.102,.186,1.365,.024,cloth);
         for(let j=-2;j<=2;j++)star(0,1.59+j*.266,.121,.074,gold)
       });
       around(r-.125,d*1.633,()=>{
         at(0,3.026,.181,0,()=>lantern(.137,honey,.284));
         spray(0,.073,.217,.561,5)
       })
     }
     at(0,0,r-.066,0,()=>entry(id,trim,jade));
     if(grand){
       // A walk-around balcony silhouettes the paper screens on the second floor.
       cyl(0,3.458,0,r+.412,r+.36,.142,bark,base,40);
       cyl(0,3.557,0,r+.434,r+.426,.069,bamboo,base,40);
       for(const h of [3.744,4.122])ring(0,h,0,r+.315,.041,h===4.122?gold:oak,base,east,0,0,36);
       for(let i=0;i<32;i++)around(r+.314,i*TAU/32,()=>{
         box(0,3.851,0,.073,.642,.079,bark);
         orb(0,4.177,0,.07,.071,.07,i%2?amber:honey,lamp);
         box(.266,3.915,0,.031,.316,.041,oak);
         if(i%2===0)beam(0,3.411,.008,0,3.063,-.386,.071,oak)
       });
       for(let i=-3;i<=3;i++)around(r-.121,i*.784,()=>{
         moonWindow(i?.607:.716,i%2?coral:lagoon,i===0)
       },4.889);
       for(let i=-2;i<=2;i++)around(r+.119,i*PI*.248+.402,()=>{
         at(0,h-.149,.413,0,()=>lantern(.148,id?mint:peach,.209))
       })
     }else{
       for(let j=-4;j<=4;j++)around(r-.061,j*PI*.206,()=>{
         const h0=(h+2.898)*.5;
         box(0,h0,.011,.885,.29,.093,bark);
         box(0,h0,.061,.813,.216,.057,silk,lamp);
         for(let i=-2;i<=2;i++)box(i*.145,h0,.096,.036,.226,.032,bamboo)
       })
     }
     at(0,h,0,0,()=>cap(R,H,col,id===1?0xaffbce:id===2?0xffc5e1:0xffd685,2,id===1?-.241:.209));
     for(let i=0;i<12;i++){
       const a=(i+.51)*TAU/12;
       around(R*.899,a,()=>{
         const start=h-.012+R*(.014*s(3*a)+.02*s(5*a+.41));
         at(0,start,0,0,()=>{
           if(i%3===1)tassel(.54,verm);
           else if(i<4||i>7){
             const d=.32+.106*c(i*TAU/4);
             cyl(0,-d*.475,0,.013,.013,d*.949,bamboo,base,4);
             orb(0,-d,0,.074,.128,.074,ivory,lamp,1);
             haloAt(0,-d,0,.997,id===2?lilac:peach)
           }
         })
       })
     }
     // A miniature lookout grows through the crown of the largest cap.
     if(grand){
       at(.227,h+H-.13,.046,.197,()=>{
         cyl(0,.338,0,.569,.631,.789,trim,gloss,14);
         for(let i=0;i<8;i++)around(.569,i*PI/4,()=>{
           box(0,.423,0,.338,.38,.067,bark);
           box(0,.423,.038,.282,.315,.039,silk,lamp);
           box(0,.423,.06,.042,.337,.028,bamboo)
         });
         cyl(0,.752,0,.788,.668,.134,gold,base,18);
         at(0,.776,0,0,()=>cap(1.272,.846,0xff6955,honey,1,.089));
         beam(.089,1.55,0,.089,2.293,0,.043,gold);
         orb(.089,1.763,0,.151,.161,.151,amber,gloss,1);
         ring(.089,2.12,0,.281,.024,honey,lamp,0,0,0,18);
         star(.089,2.119,.028,.342);
         haloAt(.089,2.12,.021,1.078,gold)
       })
     }else{
       const u=id===1?-.241:.209;
       at(u,h+H-.072,0,0,()=>{
         for(let i=0;i<4;i++)around(.096,i*TAU/4,()=>{
           at(0,.142,.171,0,()=>orb(0,0,0,.144,.075,.416,i%2?leaf:olive,gloss,1),1,-.471)
         });
         beam(0,0,0,.033,.613,0,.046,jade);
         orb(.033,.631,0,.155,.218,.155,petal,lamp,1);
         haloAt(0,.637,.046,1.431,petal)
       });
       // A dormer peeps out below its tiny matching cap.
       around(R*.842,id===1?.164:-.158,()=>{
         at(0,h+H*.461,0,0,()=>{
           box(0,.126,0,.912,.808,.614,bark);
           at(0,.087,.418,0,()=>moonWindow(.296,petal));
           at(0,.531,.129,0,()=>cap(.796,.567,trim,silk))
         })
       })
     }
   })
 }
 const homes=[
   {id:0,x:-25.187,z:.21,yaw:east+.05,r:2.474,h:6.171,R:3.654,H:2.416,col:0xff325e,trim:verm,petal:peach},
   {id:1,x:-21.651,z:5.648,yaw:east+.536,r:1.898,h:3.732,R:2.913,H:2.063,col:0x05d0ac,trim:teal,petal:coral},
   {id:2,x:-21.899,z:-5.567,yaw:east-.584,r:1.956,h:4.112,R:3.029,H:2.236,col:iris,trim:violet,petal:melon}
 ];

 function booth(x,z,a,sweets){
   obstacle(x,z,1.177,ground+3.01,2.639);
   const col=sweets?0xff832c:0x198dde,cloth=sweets?rouge:jade;
   at(x,ground,z,a,()=>{
     shadow(0,0,0,3.35);
     cyl(0,.091,0,1.161,1.213,.182,mauve,base,16);
     cyl(0,.21,0,1.123,1.14,.084,bamboo,base,16);
     lathe([[.912,.246],[.846,.839],[.918,.952]],cloth,timber,20);
     for(let i=0;i<12;i++)around(.861,TAU*i/12,()=>{
       box(0,.592,0,.057,.689,.067,oak);
       star(.166,.613,.021,.092,gold)
     });
     cyl(0,.963,0,.96,.951,.133,oak,base,20);
     cyl(0,1.037,0,.974,.968,.054,silk,base,20);
     for(const d of both){
       for(const e of both){
         cyl(.744*d,1.298,.504*e,.063,.072,2.232,bamboo,base,9);
         for(const h of [.328,1.311,1.868,2.233])cyl(.744*d,h,.504*e,.079,.079,.039,brass,base,9)
       }
       beam(.741*d,1.782,.505,.383*d,2.214,.505,.045,bamboo);
       at(.995*d,2.38,.492,0,()=>lantern(.148,honey,.147,cloth));
       box(.658*d,2.127,.784,.332,.348,.036,cloth);
       star(.658*d,2.133,.818,.101,gold)
     }
     box(0,1.71,-.561,1.58,1.43,.074,cloth);
     for(let i=-4;i<=4;i++)box(.169*i,1.739,-.515,.134,1.395,.027,i%2?oak:bark);
     at(0,1.714,-.417,0,()=>moonWindow(.337,col));
     cyl(0,2.32,0,1.161,1.014,.131,oak,base,16);
     cyl(0,2.39,0,1.217,1.203,.042,gold,base,16);
     at(0,2.439,0,0,()=>cap(1.582,sweets?1.026:1.264,col,honey,1,.108));
     at(0,2.122,.879,0,()=>plaque(sweets?3:4,.973,.344));
     for(const k of [-1,0,1])at(k*.424,1.076,.468,0,()=>{
       cyl(0,.092,0,.201,.149,.174,bamboo,base,12);
       for(const y of [.049,.137])cyl(0,y,0,.165+y*.322,.165+y*.322,.024,cloth,base,12);
       if(sweets){
         for(let j=0;j<5;j++){
           const a=j*2.4,u=s(a)*.102,v=c(a)*.102;
           beam(u,.141,v,u*1.332,.563,v*1.397,.009,silk,base,4);
           for(let h=0;h<3;h++)orb(u*(1+.106*h),.222+h*.116,v*(1+.11*h),.061,.059,.061,[honey,coral,ivory,olive][h+(k+1)%2],gloss,1)
         }
       }else{
         for(let j=0;j<8;j++){
           const a=j*2.4,u=s(a)*.092,v=c(a)*.085,H=rand(.426,.581);
           beam(u,.111,v,u*1.51,H,v*1.358,.024,silk,base,4);
           orb(u*1.51,H,v*1.358,.032,.06,.026,j%2?verm:jade,base)
         }
       }
     });
     for(let j=0;j<3;j++)around(1.179,(j-1)*1.631+PI,()=>{
       at(0,2.413,0,0,()=>lantern(.124,melon,.209))
     });
     at(.103,sweets?3.451:3.716,0,0,()=>{
       cyl(0,.181,0,.028,.048,.462,bamboo,base,7);
       orb(0,.329,0,.134,.164,.134,honey,lamp,1);
       ring(0,.339,0,.192,.018,gold,lamp,0,0,0,16)
     })
   })
 }
 function bunting(x1,y1,z1,x2,y2,z2,count,sag){
   const f=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t-sag*4*t*(1-t),z1+(z2-z1)*t];
   curve(count*2,f,.016,bamboo);
   for(let i=1;i<count;i++){
     const [x,y,z]=f(i/count);
     at(x,y,z,east,()=>{
       if(i%3===1)lantern(.133,i%2?coral:peach,.128);
       else {
         const col=[lagoon,coral,silk,lilac][i%4];
         face([[-.148,0],[.148,0],[.116,-.263],[0,-.337],[-.114,-.262]],0,col,lamp);
         star(0,-.141,.009,.079,ivory)
       }
     })
   }
 }

 // Bamboo screens and softly lit mushroom beds frame the square without closing its centre.
 function grove(x,z,ht,count){
   at(x,ground,z,east,()=>{
     shadow(0,0,0,2.431);
     for(let j=0;j<count;j++){
       const t=j*2.4,h=ht*rand(.588,1),u=.364*c(t),v=.412*s(t),r=rand(.071,.127);
       function stalk(q){return [u*(1+1.412*q),h*q,v*(1+.758*q)]}
       beam(...stalk(0),...stalk(1),r,rand()>.37?fern:jade,base,7,r*.526);
       for(let i=1;i<=7;i++){
         const [xx,y,zz]=stalk(i/7);
         cyl(xx,y,zz,r*(1.212-.062*i),r*(1.212-.062*i),.076,leaf,base,7);
         if(i>3){
           const a=i*2.4+j;
           const q=rand(.641,1.109);
           at(xx,y,zz,a,()=>{
             beam(0,0,0,0,.481,q,.034,jade,base,5,.012);
             for(let k=0;k<4;k++){
               const l=.46+.128*k;
               at(0,.429*l,l*q,rand(-1.241,1.241),()=>{
                 grid(3,1,(f,g)=>[
                   (g-.5)*.24*s(PI*f),.123*s(PI*f)-f*f*.191,.63*f
                 ],pick([teal,leaf,fern,0x63ae92]),timber)
               })
             }
           })
         }
       }
     }
     for(let j=0;j<7;j++){
       const t=j*2.4,u=.721*s(t),v=.653*c(t);
       orb(u,.12,v,.519,.46,.504,pick([jade,fern,mauve]),flat);
       spray(u,.213,v,.568,4)
     }
   });
   obstacle(x,z,.744,ground+ht,ground-.26)
 }
 function fairyRing(x,z,r,col){
   at(x,ground,z,east,()=>{
     shadow(0,0,0,2.23*r);
     for(let j=0;j<5;j++){
       const a=j*2.411,h=(j===0?.744:rand(.222,.447))*r;
       const u=j===0?0:.564*r*s(a),v=j===0?0:.526*r*c(a);
       at(u,0,v,0,()=>{
         cyl(0,.511*h,0,.106*h,.187*h,h,silk,base,8);
         at(0,h,0,0,()=>cap(h*.515,h*.446,j%2===0?col:mint,honey,0));
         haloAt(0,h*.968,.094,h*1.722,j%2?lagoon:col)
       },1,.041,rand(-.32,.318));
       spray(u,0,v,.355*r,4,leaf);
       orb(u+.122,.058,v-.047,.231*r,.153*r,.219*r,fern,base)
     }
     for(let k=0;k<3;k++){
       const u=(k-1)*.278,v=.341*r+.042*s(k);
       const h=.212*r+.109*s(k*2.81);
       beam(u,.031,v,u,h,v,.018,jade,base,4);
       flower(u,h,v,.111*r,k%2?melon:honey,false)
     }
   })
 }
 function wayLight(x,z,col){
   at(x,ground,z,east,()=>{
     shadow(0,0,0,1.72);
     cyl(0,.088,0,.38,.43,.177,indigo,base,8);
     cyl(0,.385,0,.153,.253,.43,mauve,base,8);
     cyl(0,.649,0,.338,.172,.124,jade,base,8);
     cyl(0,.721,0,.329,.339,.07,brass,base,8);
     cyl(0,.978,0,.25,.25,.514,honey,lamp,8);
     for(let i=0;i<6;i++)around(.246,i*TAU/6+.523,()=>{
       box(0,.979,0,.037,.538,.041,bark)
     });
     star(0,.969,.262,.109,verm);
     haloAt(0,.931,.29,1.92,amber);
     at(0,1.236,0,0,()=>cap(.532,.436,col,honey,0));
     orb(0,1.726,0,.082,.083,.082,ivory,lamp);
     spray(.305,0,.154,.476,5);
     spray(-.224,0,.246,.328,5)
   });
   obstacle(x,z,.316,ground+1.71,ground-.21)
 }
 function courtyard(){
   // Flat, irregular stone paths meet on a brass-inlaid lunar medallion.
   function flag(u,z,r){
     at(u,ground,z,rand(-.3,.3),()=>{
       cyl(0,.005,0,r*.989,r,.039,pick([0x698199,0x727f97,0x8d8599,0x696e89]),base,7)
     })
   }
   const cx=-17.97;
   for(let j=-3;j<3;j++)for(let i=-1;i<=1;i++){
     const x=-15.547+j*.788,z=i*.771+.095*c(j*1.891);
     if(Math.hypot(x-cx,z)>1.722)flag(x,z,rand(.386,.446))
   }
   for(const d of both)for(let j=0;j<5;j++){
     flag(-19.116+.643*j,d*(1.354+j*.749),.424);
     flag(-18.463+.662*j,d*(1.102+j*.758),.432)
   }
   for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)flag(-20.111-j*.631,.104+i*.712,.392);
   at(cx,ground,0,east,()=>{
     cyl(0,.008,0,1.787,1.798,.054,0x4d6985,base,36);
     for(const r of [.401,1.123,1.593,1.722])ring(0,.036,0,r,r<1.7?.017:.023,r===1.593?mint:brass,r===1.593?lamp:base,east,0,0,36);
     for(let i=0;i<12;i++)around(0,i*PI/6,()=>{
       at(0,.039,.728,0,()=>{
         face([[0,.329],[.181,-.048],[0,-.302],[-.181,-.048]],0,i%2?0x679598:0x526891,base);
         star(0,0,.002,.081,brass,base)
       },1,-east);
       at(0,.039,1.36,0,()=>star(0,0,0,.135,i%2?gold:mint),1,-east)
     });
     at(0,.043,0,0,()=>star(0,0,0,.32,gold,base,8),1,-east)
   });
   for(const d of both){
     grove(-26.119,4.834*d,d===1?8.823:9.622,8);
     grove(-24.283,6.664*d,6.514,5);
     grove(-19.107,6.621*d,5.724,5);
     wayLight(-14.396,d*2.935,d===1?coral:teal);
     wayLight(-21.656,d*1.78,d===1?iris:verm);
     fairyRing(-15.254,d*3.474,1.264,d===1?iris:coral);
     fairyRing(-14.031,d*3.914,.803,d===1?coral:iris);
     fairyRing(-22.774,d*2.661,.843,coral);
     fairyRing(-20.337,d*2.49,.711,lagoon);
     fairyRing(-19.308,d*5.892,1.094,iris);
     fairyRing(-23.975,d*6.048,1.399,lagoon);
     fairyRing(-25.066,d*3.669,1.394,coral);
     shadow(d===1?-18.12:-18.6,ground+.061,d===1?2.53:-2.64,1.277);
     for(let j=0;j<19;j++){
       const a=j*2.417,x=-24.6+rand(-1.4,2.019),z=(4.857+s(a)*1.342)*d;
       orb(x,ground+.121,z,.961,.649,.874,j%2?jade:fern,flat);
       if(j%3===1)at(x,ground+.62,z,east,()=>flower(0,0,0,.166,j%2?lilac:peach,false))
     }
   }
 }

 // Two little couriers. Their scarves, cap pins and hand-held items identify their shop.
 function greeter(x,z,tea){
   const phase=tea?0:3.243,coat=tea?jade:blue,accent=tea?coral:aqua;
   const root=new T.Group();root.position.set(x,ground,z);root.rotation.y=east+(tea?.386:-.484);scene.add(root);
   const pivot=new T.Group();root.add(pivot);
   const phi=tea?1:-1;
   obstacle(x,z,.294,4.252,2.742);
   batch(tea?'桂雨 • 阿桂':'月露 • 抱月',()=>{
     lathe([[.179,.119],[.273,.155],[.298,.287],[.25,.451],[.19,.594],[.329,.712],[.321,1.044],[.158,1.124]],ivory,timber,24);
     for(const k of both){
       orb(k*.136,.086,.069,.117,.099,.158,bark,gloss,1);
       orb(k*.136,.109,.069,.123,.089,.159,coat,gloss,1)
     }
     // An embroidered vest, crossed collar, and a clover knot.
     lathe([[.292,.198],[.319,.256],[.283,.44],[.23,.558],[.167,.587]],coat,timber,20);
     cyl(0,.198,0,.301,.296,.043,gold,base,18);
     ring(0,.539,0,.231,.056,accent,gloss,east,0,0,20);
     for(const k of both){
       beam(.216*k,.517,.125,.006*k,.306,.298,.023,gold,base,6);
       star(k*.14,.281,.286,.048)
     }
     flower(0,.414,.291,.071,accent,false);
     orb(0,.825,0,.414,.333,.391,ivory,timber,1);
     for(const k of both){
       orb(.242*k,.754,.31,.076,.032,.02,0xff9094,lamp,1,.45*k);
       orb(.263*k,.759,.306,.012,.009,.008,ivory,lamp,0)
     }
     curve(8,t=>[(t-.5)*.104,.782-.031*s(PI*t),.385],.012,bark);
     at(0,1.018,0,0,()=>{
       cap(tea?.551:.598,tea?.476:.424,tea?coral:iris,tea?0xffe49b:0x95e4f3,1,phi*.058);
       // A sprout and a blossom pin sit on opposite sides of the brim.
       for(const d of both)at(phi*.048,.44,.042,0,()=>{
         at(d*.077,.088,0,0,()=>orb(0,0,0,.057,.13,.039,d===1?mint:olive,gloss,1),1,0,-d*.839)
       });
       if(tea)flower(-.312,.201,.408,.136,ivory);
       else{
         ring(.323,.183,.433,.099,.017,gold,lamp,0,0,0,12);
         star(.323,.185,.443,.115);
         at(.409,.161,.383,0,()=>tassel(.203,mint))
       }
     },1,.072,-phi*.103);
     // The left hand holds a tiny cup of tea or a round bottle of moon dew.
     at(-phi*.327,.481,.16,0,()=>{
       orb(0,-.047,0,.108,.105,.118,coat,gloss,1);
       orb(.004,0,.099,.092,.088,.098,ivory,timber,1);
       if(tea){
         cyl(0,.125,.123,.094,.059,.117,melon,gloss);
         cyl(0,.178,.123,.096,.098,.023,honey,base);
         cyl(0,.19,.123,.079,.079,.009,oak,base);
         ring(-.086,.137,.119,.043,.012,honey,base,0,0,0,10)
       }else{
         orb(0,.144,.123,.103,.104,.096,mint,lamp,1);
         cyl(0,.251,.124,.052,.048,.082,blue,gloss);
         cyl(0,.309,.124,.063,.058,.049,citrine,base);
         star(0,.133,.218,.053);haloAt(0,.151,.196,.582,mint)
       }
     })
   },pivot,false);
   const eyes=batch('向你眨眼',()=>{
     for(const k of both){
       orb(k*.142,0,.365,.044,.069,.026,ink,base,1,k*.38);
       orb(k*.143-.008,.022,.387,.016,.019,.009,ivory,lamp,1)
     }
   },pivot,false);
   eyes.position.y=.846;
   const arm=batch('招招手',()=>{
     cyl(0,-.086,0,.078,.109,.186,coat,base,12);
     cyl(0,-.166,0,.109,.109,.045,gold,base,12);
     orb(0,-.235,.013,.081,.092,.088,ivory,timber,1);
     orb(-.061*phi,-.226,.056,.039,.053,.041,ivory,timber,1)
   },pivot,false);
   arm.position.set(.235*phi,.487,.103);
   const petals=batch('回禮 • 星屑',()=>{
     for(let i=0;i<9;i++){
       const a=2.4*i;
       star(.613*s(a),.996+.641*c(a),s(4*a)*.251,.059+.018*s(i),i%2?accent:ivory)
     }
   },pivot,false);petals.visible=false;
   let elapsed=99;
   api.tick((t,dt,visitor)=>{
     elapsed+=dt;
     const wave=clamp(1-elapsed/2.76,0,1),jump=clamp(1-elapsed/.921,0,1);
     const moving=wave>0,reach=moving?Math.min(1,elapsed*7,wave*6):0;
     const dx=visitor.x-x,dz=visitor.z-z;
     const goal=dx*dx+dz*dz<26?Math.atan2(dx,dz):east+phi*.389;
     const a=goal-root.rotation.y;
     root.rotation.y+=Math.atan2(s(a),c(a))*(1-Math.exp(-dt*7.2));
     pivot.rotation.z=phi*(.037*s(t*2.46+phase)+reach*.086*s(10.16*elapsed));
     pivot.position.y=.018+.017*s(3.15*t+phase)+.226*Math.abs(s(2*PI*jump))*jump;
     pivot.scale.y=1+.03*s(3.15*t+phase);
     arm.rotation.z=phi*(.56+.115*s(t*3.01+phase)+reach*(1.816+.397*s(elapsed*16.12)));
     arm.rotation.x=-.198;
     eyes.scale.y=Math.max(.09,1-Math.pow(Math.max(0,s(t*1.995+phase)),166));
     petals.visible=moving;
     if(moving){
       petals.position.y=.492*(1-wave);petals.rotation.y=phi*2.11*(1-wave);petals.scale.setScalar(.731+.313*reach)
     }
   });
   return {x,z,y:ground+.9,greet(){elapsed=0}}
 }
 batch('螢海 • 傘下人家',()=>{
   homes.forEach(home);courtyard();
   booth(-16.899,6.161,east+1.478,true);
   booth(-17.62,-6.768,east-1.311,false);
   for(const d of both){
     bunting(-22.713,ground+5.545,d*1.41,-20.533,ground+3.894,d*4.861,9,1.017);
     bunting(-20.451,ground+3.682,d*5.334,-17.34,ground+2.72,d*6.474,6,.55)
   }
 },scene,false);
 // Pearls of pollen rise through the canopy and glimmer among the leaves.
 const pollen=[];
 for(let i=0;i<123;i++){
   const d=rand()>.5?1:-1;
   pollen.push([rand(-26.6,-14.23),rand(.36,6.64),d*rand(2.274,7.214),rand(0,TAU),rand(.012,.031)])
 }
 const sparks=batch('霧中花粉',()=>{
   pollen.forEach(([x,y,z,a,r],i)=>at(x,ground+y,z,east,()=>{
     const col=[mint,lilac,ivory,honey][i%4];
     star(0,0,0,r*1.273,col);haloAt(0,0,0,r*10.22,col)
   }))
 },scene,false);
 api.tick(t=>{
   clock.value=t;
   sparks.position.set(.137*c(.579*t),.144*s(1.239*t),.184*s(.547*t));
   sparks.rotation.y=.009*s(.72*t)
 });
 return [greeter(-18.12,2.53,true),greeter(-18.6,-2.64,false)]
}

