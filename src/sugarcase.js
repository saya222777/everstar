'use strict';
// 雲朵糖坊 • All measurements are relative to the centre of the display case.
// Its long front faces local +Z. Collisions and interactions belong to the shop.
function buildSugarCase(api,x,z,yaw=0){
 const c=Math.cos,s=Math.sin,both=[-1,1];
 const milk=0xfff3d4,cream=0xffdd9f,butter=0xfac86c,honey=0xe38a34,toast=0xbb5721,
   cocoa=0x6b291e,truffle=0x401b23,coffee=0x8f4024,rose=0xff7294,blush=0xffb0be,
   berry=0xef1d37,ruby=0xba1830,merlot=0x7c1933,mulberry=0x52203d,plum=0x7f477f,
   blue=0x403566,lavender=0xbe8ccf,lemon=0xffdb42,kiwi=0x92c433,leaf=0x428139,
   pistachio=0xb6d665,malachite=0x19716a,lagoon=0x388c7f,mint=0x84d5b5,
   ice=0xcff4d2,gold=0xf3ae45,gilt=0xffdf8a,teak=0x713523,walnut=0x371923,cedar=0x984f34;
 const satin=mat({side:T.DoubleSide}),glaze=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x5e4138,shininess:41});
 const china=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x574a32,shininess:34});
 const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffda7d,shininess:48});
 // Thin glass with grazing reflections. The centre remains nearly clear.
 // Depth writes are disabled so layers never erase the sweets behind them.
 const glass=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
     varying vec3 viewRay;
     varying vec3 paneNormal;

     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       paneNormal=normalize(normalMatrix*normal);
       viewRay=-p.xyz;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
     varying vec3 viewRay;varying vec3 paneNormal;
     void main(){
       vec3 v=normalize(viewRay),n=normalize(paneNormal);
       float f=pow(1.-min(1.,abs(dot(n,v))),2.9);
       vec3 r=reflect(-v,n);
       float bands=fract((r.x+.293*r.y)*1.764+.173);
       float window=smoothstep(.037,.057,bands)*(1.-smoothstep(.119,.146,bands));
       float edge=smoothstep(.168,.179,bands)*(1.-smoothstep(.191,.199,bands));
       float celestial=pow(max(0.,dot(r,normalize(vec3(.32,.728,.69)))),32.);
       float opacity=.037+.213*f+.052*window+.061*edge+.116*celestial;
       gl_FragColor=vec4(mix(vec3(.44,.87,.914),vec3(.999,.943,.837),.48*window+celestial*.48),opacity);
       #include <colorspace_fragment>
     }`
 });
 glass.forceSinglePass=true;
 const marbleMap=paint(384,384,(ctx,w,h)=>{
   ctx.fillStyle='#fff4dc';ctx.fillRect(0,0,w,h);
   for(let i=0;i<96;i++){
     const u=rand(-76,466),v=rand(-55,432),a=rand(-92,77);
     ctx.beginPath();ctx.moveTo(u,v);ctx.bezierCurveTo(u+32,v+75,u-48,v+46,u+a,v+162);
     ctx.lineWidth=rand(.4,2.31);ctx.strokeStyle=i%3?'#f9ca8c37':'#944b3932';ctx.stroke()
   }
 });
 const marble=mat({map:marbleMap});
 function surface(nx,ny,fn,color,m=satin){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
     const u=i/nx,v=j/ny;
     pos.push(...fn(u,v));uv.push(u,v);
     if(i<nx&&j<ny){
       const k=i*(ny+1)+j;
       idx.push(k,k+ny+1,k+1,k+1,k+ny+1,k+ny+2)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),color,m);g.dispose()
 }
 function revolve(x,y,z,profile,col,m=satin,n=12,wave=0){
   surface(n,profile.length-1,(u,v)=>{
     const a=u*TAU,[r,h]=profile[Math.round(v*(profile.length-1))];
     const k=r*(1+wave*c(a*n*.5));
     return [x+s(a)*k,y+h,z+c(a)*k]
   },col,m)
 }
 function arc(n,fn,w,col,m=base){
   let a=fn(0);
   for(let i=1;i<=n;i++){
     const p=fn(i/n);beam(...a,...p,w,col,m,4);a=p
   }
 }
 function star(x,y,z,r,col,m=metal,n=4){
   const path=[];
   for(let i=0;i<n*2;i++){
     const a=i*PI/n,d=r*(i%2?.318:1);
     path.push([s(a)*d,c(a)*d])
   }
   at(x,y,z,0,()=>face(path,0,col,m))
 }
 function board(x,y,z,w,h,col,frame,detail=true){
   box(x,y,z,w,h,.051,frame);
   box(x,y,z+.024,w-.051,h-.049,.033,col);
   if(detail)for(const d of both){
     box(x+d*(w*.5-.051),y,z+.044,.011,h-.083,.011,gold,metal);
     box(x,y+d*(h*.5-.048),z+.044,w-.083,.011,.012,gold,metal)
   }
 }
 function stripe(x,y,z,l,w,h,col,m=metal){box(x,y,z,l,h,w,col,m)}
 // An atlas for all fourteen cards keeps their lettering to one draw call.
 const menu=['草莓千層','繽紛馬卡龍','花園鮮果塔','巧克力泡芙','星環甜甜圈','提拉米蘇','檸檬小塔',
             '藍莓雪丘','奶油可頌','櫻桃生乳捲','雲朵鮮奶油','焦糖布丁','薄荷雙色塔','紅絲絨蛋糕'];
 const cardMat=new T.MeshBasicMaterial({map:paint(1024,1024,(ctx,w,h)=>{
   for(let j=0;j<menu.length;j++){
     const x=j%2*512,y=Math.floor(j/2)*128;
     ctx.fillStyle='#fff2cf';ctx.fillRect(x,y,512,128);
     ctx.strokeStyle='#a66231';ctx.lineWidth=5;ctx.strokeRect(x+8,y+7,496,114);
     ctx.font='bold 64px "Microsoft JhengHei","PMingLiU",serif';
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#642333';
     ctx.fillText(menu[j],x+256,y+68,398);
     ctx.fillStyle='#a4373e';
     for(const u of [33,479]){
       ctx.beginPath();ctx.moveTo(x+u,y+51);ctx.lineTo(x+u+9,y+64);ctx.lineTo(x+u,y+77);ctx.lineTo(x+u-9,y+64);ctx.fill()
     }
   }
 })});
 function card(x,y,z,i){
   const g=new T.PlaneGeometry(.564,.137);
   const uv=g.attributes.uv;
   for(let j=0;j<4;j++)uv.setXY(j,(i%2+.004+.992*uv.getX(j))*.5,1-(Math.floor(i*.5)+.996-.992*uv.getY(j))/8);
   b.emit(g,matrix(x,y,z,1,1,1,-.184,0,0),milk,cardMat);g.dispose();
   box(x,y,z-.012,.59,.15,.013,gold,metal,0,-.184)
 }
 function counter(){
   box(0,.138,0,7.521,.255,1.976,walnut);
   box(0,.283,0,7.513,.227,2.016,lagoon);
   stripe(0,.045,0,7.578,2.023,.068,gold);
   stripe(0,.098,0,7.577,2.033,.047,malachite,base);
   stripe(0,.329,0,7.593,2.044,.036,gilt);
   stripe(0,.377,0,7.595,2.042,.063,walnut,base);
   for(let i=0;i<7;i++){
     const x=(i-3)*1.034;
     board(x,.223,.984,1.008,.186,malachite,gold,false);
     star(x,.223,1.031,.079,gilt);
     for(const q of both)box(x+q*.267,.221,1.032,.236,.012,.009,gold,metal)
   }
   box(0,.408,0,7.483,.053,1.973,0xffffff,marble);
   box(0,.64,-.458,7.415,.416,.995,teak);
   box(0,.862,-.438,7.49,.063,1.042,0xffffff,marble);
   stripe(0,.817,.092,7.491,.049,.083,lagoon,base);
   stripe(0,.871,.098,7.495,.045,.021,gilt);
   box(0,1.212,-.976,7.451,.804,.076,malachite);
   for(let i=0;i<7;i++){
     const x=(i-3)*1.036;
     board(x,1.238,-.933,.988,.637,0x7db99c,teak);
     for(const d of both)star(x+.229*d,1.431,-.878,.047,gilt,unlit)
   }
   for(const d of both){
     box(0,1.635,.979*d,7.58,.041,.064,gold,metal);
     box(3.741*d,1.631,0,.097,.054,1.982,gilt,metal);
     for(const q of both){
       box(3.738*d,.984,.964*q,.09,1.231,.09,walnut);
       cyl(3.738*d,1.143,.964*q,.046,.049,.935,gold,metal,8);
       for(const y of [.451,.551,1.521])cyl(3.738*d,y,.964*q,.071,.072,.084,gold,metal,8)
     }
     box(3.736*d,.869,0,.072,.064,1.987,gold,metal);
     at(3.738*d,1.032,0,PI/2,()=>plane(0,0,0,1.94,1.227,milk,glass))
   }
   box(0,1.592,-.522,7.559,.106,.978,0xffffff,marble);
   stripe(0,1.553,-.056,7.58,.075,.037,gold);
   stripe(0,1.536,-.069,7.317,.053,.021,0xffdc87,unlit);
   plane(0,1.004,.993,7.457,1.228,milk,glass);
   plane(0,1.622,.471,7.469,1.018,milk,glass,0,-PI/2);
   for(const d of both){
     stripe(0,d===1?1.583:.452,.997,7.512,.029,.021,gold);
     for(const q of both){
       const u=3.748*d,v=q>0?1.561:.484;
       arc(8,t=>[u-.226*d*s(t*PI/2),v-.226*q*c(t*PI/2),1.001],.014,gold,metal);
       star(u-.108*d,v-.113*q,1.006,.042,gilt)
     }
   }
   for(const row of [0,1])for(let i=0;i<7;i++){
     const u=(i-3)*1.028,v=row?.901:.444,w=row?-.416:.519;
     box(u,v,w,.974,.019,.824,row?ice:milk,china);
     box(u,v+.015,w,.943,.014,.784,row?0xf8efcf:0xfddfb6);
     for(const d of both){
       box(u+d*.479,v+.017,w,.022,.041,.811,gold,metal);
       box(u,v+.017,w+d*.4,.968,.041,.022,gold,metal)
     }
     card(u,v+.054,row?.081:.948,row*7+i)
   }
 }

 function creamPeak(x,y,z,r,col=milk){
   surface(12,4,(u,v)=>{
     const a=u*TAU+v*1.7,k=(1-v*v)*r*(1+.18*c(u*TAU*6));
     return [x+s(a)*k+r*v*v*.41,y+v*r*1.65,z+c(a)*k]
   },col)
 }
 function strawberry(x,y,z,r){
   revolve(x,y,z,[[.6*r,0],[r,.64*r],[.72*r,1.44*r],[.23*r,1.95*r],[0,1.98*r]],berry,glaze,9);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     orb(x+s(a)*r*.69,y+r*.23,z+c(a)*r*.69,.34*r,.21*r,.69*r,leaf,base,0,a);
     orb(x+s(a)*r*.858,y+r*1.05,z+c(a)*r*.858,.085*r,.15*r,.085*r,gilt)
   }
 }
 function iced(r,h,col,icing,filling){
   cyl(0,h*.5,0,r,r,h,col,satin,28);
   for(const v of [.26,.62]){
     cyl(0,h*v,0,r+.002,r+.002,h*.153,filling,satin,28);
     cyl(0,h*(v+.089),0,r+.003,r+.003,h*.061,milk,satin,28)
   }
   surface(60,3,(u,v)=>{
     const a=u*TAU,k=v===1?0:r+[.005,.009,-.007][Math.round(v*3)];
     return [k*s(a),v===0?h*(.788+.139*Math.abs(s(a*8))+.052*c(a*5)):h+.015*v,k*c(a)]
   },icing,glaze)
 }
 function decorated(r,h,type){
   shadow(0,.009,0,r*2.83);
   iced(r,h,type===13?ruby:type===7?lavender:cream,type===7?blue:milk,type===7?plum:type===10?butter:ruby);
   for(let j=0;j<12;j++){
     const a=j*TAU/12,u=r*.761*s(a),v=r*.761*c(a);
     if(j%2 || type===10)creamPeak(u,h+.006,v,r*.208,type===10&&j%2?blush:milk);
     else if(type===7){
       orb(u,h+.039,v,.055,.053,.055,blue,glaze,1);
       orb(u,h+.083,v,.021,.008,.021,lavender)
     }else strawberry(u,h+.009,v,r*.186)
   }
   if(type===10)star(0,h+.117,.01,.122,gold,metal,5);
   else for(let j=0;j<3;j++)orb(.055*s(j*2.09),h+.046,.055*c(j*2.09),.052,.046,.052,type===7?blue:ruby,glaze,1)
 }
 function macaron(x,y,z,r,col){
   for(const d of both){
     const t=y+r*(.61+d*.205);
     revolve(x,t,z,[[r*.942,-.065*r],[r,.044*r],[r*.932,.089*r]],col,satin,24,.027)
   }
   cyl(x,y+r*.61,z,r*.899,r*.912,r*.319,milk,satin,12);
   for(const d of both)revolve(x,y+r*.61,z,[[0,r*.622*d],[r*.616,r*.622*d],[r*.94,r*.472*d],[r,r*.221*d],[0,r*.131*d]],col,satin,13)
 }
 function tart(type){
   shadow(0,.003,0,.873);
   revolve(0,0,0,[[.272,0],[.341,.141],[.343,.172],[.309,.183],[0,.157]],honey,satin,36,.05);
   const col=type===12?mint:type===6?lemon:cream;
   cyl(0,.157,0,.305,.31,.056,col,glaze,24);
   for(let j=0;j<12;j++){
     const a=j*TAU/12,u=.237*s(a),v=.237*c(a);
     if(j%2)creamPeak(u,.182,v,.055);
     else if(type===2)strawberry(u,.181,v,.062);
     else if(type===6)at(u,.236,v,a,()=>{
       cyl(0,0,0,.076,.076,.026,lemon,glaze,14,PI/2);
       for(let k=0;k<4;k++)box(0,0,.014,.133,.004,.004,milk,base,0,0,k*PI/4)
     },1,-.45);
     else macaron(u,.186,v,.058,cocoa)
   }
   for(let j=0;j<10;j++){
     const a=j*2.4,r=Math.sqrt(j)*.041;
     orb(s(a)*r,.246-.004*j,c(a)*r,.047,.049,.046,type===2?pick([blue,kiwi,rose,berry,lemon]):type===12?truffle:milk,glaze,1)
   }
   creamPeak(0,.27,0,.061)
 }
 function donut(col){
   shadow(0,.002,0,.484);
   for(const k of [0,1])surface(16,8,(u,v)=>{
     const a=u*TAU,b=k?v*3.33-.22-.203*s(9*a):v*TAU,r=k?.06:.058;
     return [s(a)*(.114+r*c(b)),.062+r*s(b),c(a)*(.114+r*c(b))]
   },k?col:honey,k?glaze:satin);
   for(let i=0;i<13;i++){
     const a=i*2.399,r=rand(.089,.134);
     box(s(a)*r,.122,c(a)*r,.011,.008,.037,pick([milk,lemon,mint,berry,lavender]),base,a*2)
   }
 }
 function wafer(u,h,v,a){
   at(u,h,v,a,()=>{
     box(0,.054,0,.083,.169,.017,truffle);
     for(let j=-1;j<=2;j++)box(0,.036+j*.032,.009,.088,.009,.004,cream,base,0,0,.46)
   },1,-.174,-.45)
 }
 function pastries(){
   for(let id=0;id<14;id++)at((id%7-3)*1.028,id<7?.47:.929,id<7?.519:-.416,0,()=>{
     if([0,7,10,13].includes(id))decorated(.342,.269,id);
     if([2,6,12].includes(id))tart(id);
     if(id===1)for(let i=0;i<6;i++)for(let j=0;j<(i<3?3:2);j++)
       {
         const u=(i%3-1)*.29,v=i<3?-.167:.167;
         if(!j)shadow(u,.003,v,.356);
         at(u+j*.011,j*.151,v,0,()=>macaron(0,0,0,.127,[rose,pistachio,lavender,honey,mint,blush][(i+2*j)%6]),1,0,(i%2?-.031:.031)*j)
       }
     if(id===8)for(let i=0;i<3;i++)at((i-1)*.297,.051,-.022,-.22,()=>{
       shadow(0,-.046,0,.366,.944);
       // Each turn of laminated dough follows a curved spine.
       for(let j=-4;j<=4;j++){
         const a=.274*j,r=.126-.018*Math.abs(j),u=.314*(1-c(a))-.086;
         at(u,.49*r,.354*s(a),a,()=>{
           for(const [d,col] of [[0,honey],[.032,butter]]){
             revolve(0,0,0,[[.748*r,-.049+d],[.98*r,-.023+d],[r,.012+d],[.673*r,.062+d],[0,.07+d]],col,satin,11)
           }
         },1,PI*.5)
       }
     });
     if(![3,4,5,9,11].includes(id))return;
     let k=0;
     for(const u of both)for(const v of both)at(.221*u,0,.186*v,.08*u,()=>{
       if(id===4)donut([rose,mint,lavender,cocoa][k++]);
       if(id!==4)shadow(0,.003,0,.497,.456);
       if(id===3){
         orb(0,.112,0,.183,.133,.159,honey,satin,1);
         orb(0,.144,0,.191,.064,.17,milk,satin,1);
         orb(0,.203,0,.163,.091,.158,cocoa,glaze,1);
         creamPeak(0,.286,0,.046);orb(.045,.338,0,.036,.034,.036,berry,glaze,1);
         for(let j=-1;j<=1;j++)arc(9,t=>{
           const u=.126*s(PI*(t-.5)),v=j*.048+.004*c(5*t);
           return [u,.202+.091*Math.sqrt(1-(u/.163)**2-(v/.158)**2),v]
         },.0058,cream)
       }
       if(id===5){
         for(let i=0;i<5;i++)box(0,.029+i*.053,0,.354,.054,.308,[coffee,milk,cocoa,cream,truffle][i]);
         for(let j=-1;j<=1;j++)creamPeak(.079*j,.267,-.043,.046);
         wafer(.082,.304,-.071,.047);
         for(let j=0;j<11;j++)box(rand(-.136,.136),.27,rand(.034,.11),.022,.007,.012,honey,base,j)
       }
       if(id===9){
         cyl(0,.149,0,.15,.15,.315,blush,satin,16,PI/2);
         cyl(0,.149,.006,.131,.131,.308,milk,satin,16,PI/2);
         arc(21,t=>[.117*t*s(11*t),.149+.117*t*c(11*t),.161],.012,rose);
         creamPeak(0,.283,0,.059);orb(.028,.368,0,.046,.046,.046,ruby,glaze,1);
         beam(.028,.386,0,.068,.454,.02,.005,leaf);
         orb(.068,.425,0,.038,.011,.015,leaf,flat,0,.45)
       }
       if(id===11){
         cyl(0,.113,0,.116,.159,.225,butter,glaze,16);
         cyl(0,.228,0,.116,.12,.025,toast,glaze,16);
         cyl(0,.006,0,.181,.182,.01,toast,glaze,16);
         for(let j=0;j<4;j++){const a=j*1.571-.29;orb(.127*s(a),.181,.127*c(a),.016,.059,.017,toast,glaze,1)}
         creamPeak(0,.239,0,.059);orb(.044,.306,0,.044,.044,.044,berry,glaze,1)
       }
     })
   })
 }

 function gift(w,h,col,ribbon){
   box(0,h*.5,0,w,h,w*.883,col);
   box(0,h*.91,0,w*1.06,h*.192,w*.935,col);
   box(0,h*.808,0,w*1.061,.014,w*.938,gilt,metal);
   for(const a of [0,PI*.5])at(0,0,0,a,()=>box(0,h*.5,0,w*.154,h+.01,w*(a?1.065:.94),ribbon,satin));
   for(const d of both){
     surface(10,1,(u,v)=>{
       const a=u*TAU;
       return [d*w*.133*(1-c(a)),h+.012+w*(.108*s(a)+.043*(1-c(a))),w*(v-.5)*.134]
     },ribbon,satin);
     box(w*.145*d,h+.008,w*.124,.048,.012,w*.335,ribbon,base,.738*d)
   }
   orb(0,h+.044,0,.064,.062,.047,ribbon,satin)
 }
 function jar(col,col2){
   const h=rand(.379,.461);
   revolve(0,0,0,[[.133,.012],[.18,.054],[.18,h-.067],[.124,h],[.124,h+.031]],ice,glass,16);
   cyl(0,.018,0,.157,.169,.033,gold,metal,14);
   cyl(0,h+.046,0,.144,.144,.053,gold,metal,14);
   cyl(0,h+.084,0,.086,.126,.033,col,china,14);
   orb(0,h+.136,0,.047,.055,.047,gilt,metal,1);
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
     const a=i*TAU/6+j*.464;
     orb(.108*s(a),.082+j*(h-.167)/3,.108*c(a),.066,.056,.064,pick([col,col,col2,milk]),glaze)
   }
   cyl(0,h*.446,.179,.079,.079,.009,gilt,metal,10,PI/2);
   cyl(0,h*.446,.186,.064,.064,.008,merlot,base,10,PI/2);
   star(0,h*.446,.193,.044,gilt)
 }
 function tea(col,cup=false){
   if(cup){
     revolve(0,0,0,[[0,.012],[.213,.022],[.089,.039],[.146,.186],[.148,.211],[.136,.211],[.129,.185]],col,china);
     cyl(0,.188,0,.133,.132,.004,coffee,glaze);
     cyl(0,.21,0,.149,.149,.008,gold,metal);
     arc(8,t=>[.122+.088*s(t*PI),.136+.062*c(t*PI),0],.016,gold,metal)
   }else{
     revolve(0,0,0,[[.15,0],[.114,.055],[.211,.099],[.253,.237],[.18,.351],[.159,.371],[.189,.412],[.053,.465],[0,.465]],col,china,18);
     for(const [r,y] of [[.153,.016],[.254,.231],[.19,.407]])cyl(0,y,0,r,r,.019,gold,metal,18);
     orb(0,.489,0,.049,.05,.049,gold,metal,1);
     arc(9,t=>[.178+.166*s(t*PI),.239+.115*c(t*PI),0],.022,gold,metal);
     beam(-.149,.127,0,-.324,.243,0,.105,col,china,9,.052);
     beam(-.316,.24,0,-.417,.39,0,.056,col,china,9,.033);
     beam(-.417,.39,0,-.439,.41,0,.035,gold,metal,9,.059);
     for(let j=-2;j<=2;j++)star(.238*s(j*.471),.165,.238*c(j*.471),.042,gold)
   }
 }
 const plaque=new T.MeshBasicMaterial({map:paint(1024,356,(ctx,w,h)=>{
   ctx.fillStyle='#511829';ctx.fillRect(0,0,w,h);
   const gold=ctx.createLinearGradient(0,85,0,278);
   gold.addColorStop(0,'#ffda80');gold.addColorStop(.46,'#fff9d2');gold.addColorStop(.87,'#ffb959');gold.addColorStop(1,'#fff6aa');
   ctx.strokeStyle=gold;
   for(const d of [7,16]){
     ctx.lineWidth=d===7?4:2;
     ctx.beginPath();ctx.roundRect(d,d,w-2*d,h-2*d,34);ctx.stroke()
   }
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold 150px "DFKai-SB","PMingLiU",serif';ctx.fillStyle='#381625';
   for(let i=0;i<4;i++){
     const x=512+(i-1.5)*172;
     ctx.fillStyle='#220d19';ctx.fillText('雲朵糖坊'[i],x+4,179);
     ctx.fillStyle=gold;ctx.fillText('雲朵糖坊'[i],x,174)
   }
   for(const d of both){
     ctx.save();ctx.translate(512+d*409,171);ctx.scale(d,1);
     for(const y of [-42,42]){
       ctx.beginPath();ctx.moveTo(-31,0);ctx.bezierCurveTo(30,0,43,y*1.41,-2,y);ctx.bezierCurveTo(-20,y*.8,-13,y*.315,4,y*.64);ctx.stroke()
     }
     ctx.beginPath();ctx.moveTo(-26,12);ctx.lineTo(-33,0);ctx.lineTo(-26,-12);ctx.lineTo(-18,0);ctx.fill();ctx.restore()
   }
   for(const y of [62,282]){
     for(const d of both){
       ctx.beginPath();ctx.moveTo(512+26*d,y);ctx.lineTo(512+320*d,y);ctx.lineTo(512+26*d,y+4);ctx.fill()
     }
     ctx.beginPath();ctx.moveTo(512,y-18);ctx.lineTo(527,y);ctx.lineTo(512,y+18);ctx.lineTo(497,y);ctx.fill()
   }
 })});
 function backWall(){
   box(0,2.062,-2.634,7.576,4.122,.106,walnut);
   for(let i=0;i<44;i++)box((i-21.5)*.169,2.698,-2.568,.159,2.72,.051,i%2?teak:0x62312a);
   box(0,.746,-2.368,7.539,1.474,.626,malachite);
   for(let i=0;i<8;i++){
     const u=(i-3.5)*.927;
     board(u,.788,-2.039,.902,1.157,lagoon,gold);
     orb(u,1.14,-1.964,.055,.055,.05,gold,metal,1)
   }
   for(const y of [.112,1.407,4.098]){
     box(0,y,-2.348,7.594,.154,.695,teak);stripe(0,y-.065,-2.346,7.599,.713,.031,gold)
   }
   for(const d of both)for(const x of [1.59,3.693]){
     box(d*x,2.722,-2.326,.153,2.696,.547,malachite);
     cyl(d*x,2.73,-2.047,.063,.064,2.433,mint,china);
     box(d*x,2.729,-1.986,.016,2.414,.014,gold,metal);
     for(const y of [1.53,3.925]){
       box(d*x,y,-2.071,.209,.15,.188,lagoon);
       for(const h of both)box(d*x,y+h*.065,-2.07,.226,.026,.192,gold,metal)
     }
   }
   for(const y of [1.526,2.341,3.156]){
     const span=y<3;
     for(const x of span?[0]:[-2.635,2.635]){
       const w=span?7.301:1.968;
       box(x,y,-2.339,w,.104,.581,cedar);
       stripe(x,y+.047,-2.324,w,.629,.026,gilt);
       stripe(x,y-.027,-2.037,w,.038,.035,malachite,base);
       stripe(x,y-.052,-2.143,w-.133,.033,.022,0xffd878,unlit)
     }
   }
   for(const d of both){
     const center=2.641*d;
     for(const y of [3.989,3.065,2.25]){
       for(const u of both){
         arc(9,t=>[center+u*(.972-.232*s(t*PI/2)),y-.249*c(t*PI/2),-2.008],.019,gold,metal);
         star(center+u*.846,y-.124,-2,.047,gilt)
       }
       stripe(center,y,-2.011,1.961,.05,.036,gold)
     }
     for(let j=0;j<4;j++){
       const u=d*(1.92+j*.478);
       at(u,3.215,-2.306,0,()=>jar([mint,berry,lemon,lavender,rose,pistachio][j+(d>0?2:0)],j%2?blush:rose));
       at(u,1.586,-2.33,rand(-.19,.19),()=>gift(.377,rand(.326,.544),[mint,rose,cream,merlot][j],j%2?gilt:berry))
     }
     for(const j of [-1,0,1])at(d*2.639+j*.597,2.405,-2.337,.162*d,()=>tea(d>0?ice:blush,j!==0),1.09)
   }
   for(let i=0;i<6;i++)at((i-2.5)*.48,2.402,-2.348,0,()=>jar([rose,lemon,lavender,mint,berry,ice][i],i%2?berry:plum));
   for(let i=0;i<5;i++)at((i-2)*.556,1.586,-2.34,.062,()=>gift(.454,.425,i%2?mint:berry,gilt));
   board(0,3.575,-2.162,3.028,1.051,merlot,gold,false);
   plane(0,3.571,-2.11,2.974,1.002,milk,plaque)
 }

 function pedestal(radius){
   revolve(0,0,0,[[radius*.556,0],[radius*.518,.035],[.098,.092],[.074,.183],[radius*.831,.213],[radius,.259],[radius,.273],[0,.273]],ice,china,24);
   cyl(0,.254,0,radius+.007,radius+.007,.023,gold,metal,24);
   cyl(0,.026,0,radius*.559,radius*.559,.017,gold,metal,24);
   cyl(0,.141,0,.119,.119,.035,gold,metal,16)
 }
 function lollyPot(){
   revolve(0,0,0,[[.114,0],[.143,.257],[.154,.291],[.126,.296],[.119,.274]],rose,china,16);
   for(const h of [.038,.27])cyl(0,h,0,.119+h*.123,.119+h*.126,.02,gold,metal,16);
   for(let j=0;j<6;j++)star(.143*s(j*TAU/6),.162,.143*c(j*TAU/6),.047,milk,unlit);
   cyl(0,.238,0,.131,.129,.023,merlot,base);
   for(let j=-1;j<=1;j++){
     const u=j*.208,h=.762-j*j*.128,v=.116*s(j*3.14*.5);
     beam(0,.073,0,u,h,v,.014,milk);
     at(u,h,v,-.099,()=>{
       const col=[mint,rose,lavender][j+1];
       cyl(0,0,0,.129,.128,.054,col,glaze,23,PI/2);
       for(const d of both)arc(26,t=>[t*.115*s(t*15),t*.115*c(t*15),d*.027],.013,milk,glaze);
       ring(0,0,0,.121,.026,col,glaze,0,0,0,23);
       for(const d of both)orb(.049*d,-.179,.004,.059,.032,.023,ruby,satin,1);
       orb(0,-.18,.014,.029,.027,.027,gold,metal)
     },1,.018,-j*.314)
   }
 }
 function cakeStand(){
   at(0,1.646,-.432,0,()=>pedestal(.509));
   at(-1.529,1.646,-.426,-.155,()=>{
     pedestal(.391);
     for(let i=0;i<3;i++)for(let j=0;j<6-2*i;j++){
       const a=TAU*j/(6-2*i),r=.235-i*.067;
       macaron(r*s(a),.278+i*.134,r*c(a),.112,[mint,blush,lavender,rose,lemon,pistachio][(i+j)%6])
     }
     revolve(0,.276,0,[[.384,0],[.374,.348],[.341,.463],[.254,.548],[.087,.601],[0,.612]],milk,glass,26);
     ring(0,.291,0,.38,.011,gold,metal,PI*.5,0,0,20);
     orb(0,.931,0,.074,.083,.074,gold,metal,1)
   });
   at(1.774,1.646,-.481,-.211,()=>tea(mint),1.418);
   at(1.143,1.646,-.224,.33,()=>tea(milk,true),1.371);
   at(2.296,1.646,-.208,-.31,()=>tea(milk,true),1.168);
   for(const d of both){
     at(d*3.247,1.646,-.509,d*.174,()=>gift(.654,.476,d>0?merlot:mint,gilt));
     at(d*3.258,2.122,-.489,-.092,()=>gift(.462,.312,d>0?blush:milk,d>0?rose:berry))
   }
   at(-2.41,1.646,-.362,-.212,()=>lollyPot(),1.349);
   at(2.565,1.646,-.699,.164,()=>lollyPot(),.988)
 }
 batch('雲朵糖坊',()=>at(x,0,z,yaw,()=>{counter();pastries();backWall();cakeStand()}),scene,false);
 const pivot=new T.Group();
 pivot.position.set(x-.432*s(yaw),1.919,z-.432*c(yaw));pivot.rotation.y=yaw;scene.add(pivot);
 const cake=batch('星糖奶霜塔',()=>{
   iced(.422,.247,blush,milk,rose);
   at(0,.254,0,0,()=>decorated(.281,.249,0));
   for(let i=0;i<18;i++){
     const u=.351*s(i*TAU/18),v=.351*c(i*TAU/18);
     if(i%2)creamPeak(u,.247,v,.067);
     else strawberry(u,.25,v,.056)
   }
   for(let i=0;i<3;i++){
     const a=TAU*i/3;
     beam(.051*s(a),.504,.051*c(a),.081*s(a),.722,.081*c(a),.007,gold,metal,6);
     at(.081*s(a),.72,.081*c(a),a,()=>star(0,0,0,.107,gilt,metal,5))
   }
 },pivot,false);
 const stardust=batch('糖霜星屑',()=>{
   for(let i=0;i<14;i++){
     const a=i*2.399;
     at(.504*s(a),.48+.172*s(3.1*a),.504*c(a),a,()=>star(0,0,0,rand(.017,.054),gilt,unlit))
   }
 },pivot,false);
 api.tick(t=>{
   cake.rotation.y=t*.296;
   stardust.rotation.y=-t*.323;
   stardust.position.y=.048*s(t*2.1)
 })
}

