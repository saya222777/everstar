'use strict';
// A walkable sleeper and its open-air flyby share the same moving world.
// The solid exterior is shown only while the camera travels outside the car.
const academyExpress=(()=>{
 const roof=0x21304a,copper=0xb86434,ink=0x231e35,gold=0xd99b42,glint=0xffdb77,cream=0xffe9b4,
  green=0x115554,emerald=0x107165,wine=0x8c2d46,wood=0x633436,red=0xba3443,teal=0x159795;
 const metal=new T.MeshPhongMaterial({vertexColors:true,specular:0xbf8a56,shininess:42});
 const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.211,side:T.DoubleSide});
 const normal=new T.MeshPhongMaterial({vertexColors:true,specular:0x69503a,shininess:19});
 const star=(x,y,z,r,c=glint,n=4)=>{
  const shape=[];
  for(let i=0;i<2*n;i++){const a=i*PI/n;shape.push([x+Math.sin(a)*(i%2?.31:1)*r,y+Math.cos(a)*(i%2?.31:1)*r])}
  face(shape,z,c,unlit)
 };
 const signs=new Map();
 function plaque(title){
  if(!signs.has(title))signs.set(title,brassSign(title));
  return signs.get(title)
 }
 function curved(path,r,c,m=metal,n=12,s=6){
  const curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),geo=new T.TubeGeometry(curve,n,r,s,false);
  b.emit(geo,new T.Matrix4(),c,m);geo.dispose()
 }
 function windowMap(){
  const tex=paint(512,512,(ctx,w,h)=>{
   const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffc171');grad.addColorStop(.74,'#ffe4a4');grad.addColorStop(1,'#ffd183');
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
   for(let i=0;i<12;i++){
    ctx.fillStyle='#ffecc17a';ctx.fillRect(43*i,0,16,291)
   }
   for(let j=0;j<2;j++){
    ctx.save();
    if(j){ctx.translate(w,0);ctx.scale(-1,1)}
    for(let k=0;k<5;k++){
     ctx.fillStyle=['#802942','#ce4a42','#ab3642','#812034','#db6750'][k];
     ctx.beginPath();ctx.moveTo(231-26*k,0);ctx.quadraticCurveTo(187-26*k,147,91-14*k,305);
     ctx.lineTo(134-21*k,512);ctx.lineTo(0,512);ctx.lineTo(0,0);ctx.fill()
    }
    ctx.strokeStyle='#ffcb6b';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(0,319);ctx.lineTo(101,306);ctx.stroke();
    ctx.restore()
   }
   for(let j=0;j<5;j++)compassStar(ctx,126+j*65,50,j===2?28:14,4,'#fffbdc');
   ctx.fillStyle='#67404b';
   ctx.fillRect(253,0,7,128);ctx.fillRect(0,126,512,12);
   for(const x of [106,389]){ctx.beginPath();ctx.roundRect(x-74,421,148,148,48);ctx.fill()}
   ctx.fillStyle='#93534b';ctx.fillRect(156,467,179,45);
   ctx.fillStyle='#ffe48f';ctx.fillRect(213,435,44,31);
   ctx.fillStyle='#382538';ctx.fillRect(0,493,w,19)
  });
  return new T.MeshBasicMaterial({map:tex,vertexColors:true})
 }
 let curtain;
 function rollingStock(count,door=false){
  if(!curtain)curtain=windowMap();
  for(let k=0;k<count;k++){
   const z=-23.711-26.538*k;
   at(5,0,z,0,()=>{
    const color=k%2?0x125156:green;
    box(0,-.354,0,4.323,.288,26.345,ink);
    box(0,1.793,0,4.083,3.987,26.067,color,normal);
    box(0,.621,0,4.179,1.517,26.115,color,normal);
    for(const d of [-1,1]){
     for(const [y,w,h,c] of [[-.016,4.31,.146,copper],[.109,4.323,.058,glint],[1.179,4.291,.097,gold],[1.305,4.263,.036,glint],[3.719,4.349,.073,glint],[3.855,4.427,.161,copper],[4.059,4.694,.183,ink]]){
      if(d===1)box(0,y,0,w,h,26.267,c,metal)
     }
     for(const h of [1.18,3.68])box(d*2.187,h,0,.081,.073,26.061,glint);
     for(const u of [-11.556,11.556]){
      box(2.092*d,1.88,u,.196,3.719,2.172,wood);
      box(2.175*d,1.842,u,.082,3.566,1.996,wine);
      box(2.241*d,2.418,u,.051,1.965,1.612,gold,metal);
      box(2.291*d,2.407,u,.054,1.769,1.471,0xffd779,unlit);
      for(const l of [-1,1]){
       box(2.342*d,1.788,u+l*.937,.088,3.816,.074,gold,metal);
       beam(2.34*d,.223,u+l*.833,2.342*d,1.669,u+l*.833,.049,glint,metal);
       orb(2.334*d,.858,u+l*.416,.163,.079,.083,gold,metal)
      }
      at(2.344*d,.839,u,d*PI/2,()=>{
       ring(0,0,0,.321,.026,gold,metal,0,0,0,20);star(0,0,.045,.277,glint,8)
      })
     }
     for(let j=-4;j<=4;j++){
      at(2.13*d,0,j*2.274,d*PI/2,()=>{
       box(0,2.478,0,1.991,2.142,.113,gold,metal);
       box(0,2.478,.06,1.916,2.059,.092,ink);
       plane(0,2.478,.116,1.771,1.921,0xffffff,curtain);
       for(const s of [-1,1]){
        box(s*1.034,2.499,.038,.061,2.317,.091,glint);
        box(s*.956,.634,.031,.024,.787,.072,gold,metal)
       }
       for(const h of [.23,1.014])box(0,h,.043,1.956,.031,.084,gold);
       if(j%3===0)plane(0,.654,.091,1.884,.476,0xffffff,plaque('星海列車'));
       else{
        for(const s of [-1,1])beam(.162*s,.65,.105,.813*s,.65,.105,.013,gold);
        star(0,.642,.122,.204)
       }
      })
     }
     for(const u of [-10.672,-9.178,-7.711,7.711,9.178,10.672]){
      const x=d*1.197;
      cyl(x,-.581,u,.655,.655,.341,ink,normal,22,0,0,PI/2);
      cyl(x+d*.197,-.581,u,.581,.581,.084,wine,normal,18,0,0,PI/2);
      ring(x+d*.269,-.581,u,.593,.047,copper,metal,0,PI/2,0,26);
      orb(x+d*.269,-.581,u,.149,.181,.181,gold,metal)
     }
     box(d*1.766,-.45,0,.174,.434,25.842,0x352338)
    }
    for(let j=0;j<14;j++){
     const a=(j-7)*PI/19,d=a+PI/19;
     const x=2.476*(Math.sin(a)+Math.sin(d))*.5,y=3.683+1.194*(Math.cos(a)+Math.cos(d))*.5;
     const w=2.476*(Math.sin(d)-Math.sin(a)),h=1.194*(Math.cos(d)-Math.cos(a));
     box(x,y,0,Math.hypot(w,h)+.019,.114,26.641,roof,normal,0,0,Math.atan2(h,w));
     for(let i=-4;i<=4;i++)box(x,y+.072,3.201*i,Math.hypot(w,h)+.018,.084,.081,copper,metal,0,0,Math.atan2(h,w))
    }
    if(door&&k===0)at(-2.421,0,11.56,-PI/2,()=>{
     box(0,.071,.051,2.317,.153,.443,gold);
     plane(0,2.321,.043,1.87,.508,0xffffff,plaque('搭乘列車'));
     for(const s of [-1,1]){
      orb(s*.748,3.332,.057,.127,.164,.148,0xffe580,unlit,1);
      glow(s*.748,3.367,.157,1.886,0xffad32,.767)
     }
     pool(0,.139,.029,4.517,0xffbb64)
    })
   })
  }
 }
 function tracks(){
  const g=batch('雙股鋼軌',()=>{
   for(const s of [-1,1]){
    box(5+s*1.185,-1.341,0,.178,.202,160,0x645266,metal);
    box(5+s*1.185,-1.26,0,.229,.05,160,0xa28485,metal);
    box(5+s*1.185,-1.445,0,.289,.081,160,ink)
   }
   for(let j=-76;j<=76;j++){
    box(5,-1.587,j,3.895,.244,.369,wood);
    for(const s of [-1,1])cyl(5+1.379*s,-1.459,j,.072,.087,.149,gold,metal,6)
   }
  },scene,false);
  return g
 }
 function caseBox(x,y,z,angle,width,color,h=.743,d=.747,blanket=false){
  at(x,y,z,angle,()=>{
   const w=width;
   shadow(0,.009,0,w*1.706,d*2.234);
   box(0,h*.5,0,w,h,d,color);
   box(0,h*.764,0,w+.025,.053,d+.023,ink);
   for(const s of [-1,1]){
    box(s*.328*w,h*.5,0,.128,h+.033,d+.029,wood);
    box(s*.328*w,h*.71,d*.531,.168,.142,.052,gold,metal);
    box(s*.328*w,h*.714,d*.572,.117,.092,.03,0x543145);
    for(const k of [-1,1])for(const dir of [-1,1])box(s*(w*.5-.061),h*.5+k*(h*.5-.068),dir*(d*.5-.034),.142,.157,.104,gold,metal)
   }
   box(0,h*.693,d*.521,.231,.207,.057,gold);jewelLock();
   if(!blanket)curved([[-.171,h,0],[-.147,h+.132,0],[.14,h+.132,0],[.179,h,0]],.048,0x332439,normal,8);
   if(width>1.28){
    at(-.179,h*.394,d*.5+.017,0,()=>{
     box(0,0,0,.207,.236,.02,cream);
     star(0,.036,.021,.081,wine)
    },1,0,-.213)
   }
   function jewelLock(){orb(0,h*.688,d*.581,.038,.042,.026,ink)}
   
  })
 }
 // The stowaway travels with a folded wool blanket. Its corner hangs over
 // the top suitcase and the handle is folded flat underneath it.
 function foxBlanket(nest){
  const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  batch('月台上的小毛毯',()=>{
   const edge=(x,z)=>z+.007*Math.cos(16*x)+.003*Math.sin(28*x);
   const fold=(x,v)=>{
    const a=clamp((v-.77)/.105,0,1)*PI*.5;
    const y=.046+.016*(1-x*x)+.055*(Math.cos(a)-1)-.196*clamp((v-.875)/.125,0,1);
    return [x*.618,y,edge(x,-.409+.781*Math.min(1,v/.77)+.057*Math.sin(a))]
   };
   const pos=[],idx=[],n=32,m=34;
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    pos.push(...fold(2*i/n-1,j/m));
    if(i<n&&j<m){
     const k=i*(m+1)+j;
     idx.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
   g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0x1c5163,cloth);g.dispose();
   for(const v of [.976,.989,1])curved(Array.from({length:19},(_,i)=>fold(i/9-1,v)),v===1?.01:.004,v===.976?0xe3b673:0x72b6a5,cloth,26,4);
   for(let j=0;j<26;j++){
    const [x,y,z]=fold(j/12.5-1,1);
    beam(x,y,z,x+.009*Math.sin(j*2.1),y-.039-.012*Math.sin(j*1.14),z+.004,.006,0x4c8a89,cloth,4,.004)
   }
   for(const s of [-1,1])for(const a of [.875,.92,1]){
    curved(Array.from({length:41},(_,j)=>fold(a*s,j/40)),a===1?.013:.005,a===.875?0xe3b673:0x72b6a5,cloth,36,4)
   }
  },nest,false)
 }
 // The platform and carriage are mutually exclusive. Move the same
 // texture, geometry and skeleton between their two local transforms.
 let trainFox;
 function stowaway(api,onBoard){
  const nest=new T.Group();scene.add(nest);
  const {root,pose}=trainFox??=makeTrainFox();
  nest.name=onBoard?'小乘客的窗邊座位':'小乘客的行李車';
  const rest=new T.Group();nest.add(rest);
  if(onBoard){
   nest.position.set(1.755,.653,-6.386);nest.rotation.y=-.894;
   rest.scale.setScalar(1.021)
  }else{
   nest.position.set(-8.326,2.804,16.002);nest.rotation.y=.577;
   foxBlanket(nest);rest.position.y=.057;rest.rotation.y=.156;rest.scale.setScalar(1.129)
  }
  batch('小乘客的影子',()=>{
   shadow(0,-.006,0,1.18,.93);
   shadow(-.178,-.004,.193,.68,.472);
   shadow(.187,-.004,.245,.722,.502)
  },rest,false);
  let awake=onBoard&&api.get('tea',false)?1:0,gaze=0,tea=10;
  function tick(t,dt,p){
   if(root.parent!==rest)rest.add(root);
   tea+=dt;
   if(onBoard){
    awake+=((api.get('tea',false)?1:0)-awake)*(1-Math.exp(-2.06*dt));
    const dx=p.x-nest.position.x,dz=p.z-nest.position.z;
    const look=Math.hypot(dx,dz)<3.5?clamp(Math.atan2(dx,dz)-nest.rotation.y-.161,-.321,.321):0;
    gaze+=(look-gaze)*(1-Math.exp(-dt*3.8))
   }
   pose(t,awake,tea,gaze,!onBoard)
  }
  tick(0,0,nest.position);api.tick(tick);
  return ()=>{tea=0}
 }
 function trunkCart(x,z,a,blanket=false){
  at(x,0,z,a,()=>{
   for(const s of [-1,1]){
    beam(s*.756,.365,-.897,s*.756,2.331,-.897,.068,gold,metal);
    for(const k of [-1,1])cyl(s*.69,.282,k*.675,.278,.278,.143,roof,base,13,0,0,PI/2);
    curved([[s*.757,2.283,-.897],[s*.701,2.516,-.897],[0,2.568,-.897]],.068,0xf3ae45)
   }
   box(0,.495,0,1.833,.136,2.061,ink);box(0,.58,0,1.903,.045,2.161,gold,metal);
   caseBox(0,.581,.358,.056,1.747,wine);
   caseBox(-.124,1.347,.273,-.116,1.485,teal,.585);
   caseBox(0,.589,-.546,.041,1.683,wood,1.086);
   caseBox(.083,1.685,-.516,-.126,1.408,red,.424,.612);
   caseBox(-.045,2.094,-.167,.158,1.327,green,.71,.736,blanket);
   
  })
 }
 function kiosk(){
  const cap=0x2c4154;
  shadow(0,.01,0,5.87,3.81);
  // The brass sill wraps around a lower, recessed spot for the clerk.
  box(0,.55,0,3.31,1.086,1.893,green);
  box(0,1.103,0,2.094,.02,1.371,ink);
  shadow(0,1.103,.19,1.31,.76);
  box(0,.146,0,3.623,.149,2.174,gold,metal);
  for(const s of [-1,1])box(0,1.214,s*.816,2.094,.242,.261,green);
  for(const h of [1.334,1.473]){
   const color=h===1.334?wood:gold,height=color===wood?.129:.149;
   box(0,h,.887,3.623,height,.4,color,metal);
   box(0,h,-.854,3.623,height,.466,color,metal);
   for(const s of [-1,1])box(1.4115*s,h,.033,.8,height,1.308,color,metal)
  }
  for(const s of [-1,1]){
   box(s*1.351,1.214,0,.608,.242,1.893,green);
   box(s*1.437,2.616,0,.159,2.409,1.541,wood);
   for(const k of [-1,1]){
    const x=1.591*s,z=.871*k;
    cyl(x,2.571,z,.139,.148,2.272,copper,metal);
    for(const y of [1.629,1.88,3.241,3.58])cyl(x,y,z,.189,.207,.097,gold,metal);
    orb(x,4.033,z,.156,.29,.146,glint,unlit,1)
   }
   box(1.308*s,.745,.967,.284,.92,.043,wine);
   for(let j=0;j<4;j++)star(1.308*s,.425+.209*j,1.023,.077,glint)
  }
  box(0,2.538,-.712,2.974,2.128,.27,cap);
  for(let i=-7;i<=7;i++)box(.179*i,2.57,-.526,.115,2.023,.063,ink);
  box(0,3.626,0,3.969,.276,2.316,wood);
  box(0,3.741,0,4.013,.115,2.38,gold,metal);
  for(let i=-6;i<=6;i++){
   const c=i%2?cream:wine;
   box(i*.302,3.671,1.346,.312,.089,.933,c,base,0,.216);
   box(i*.302,3.48,1.79,.31,.19,.081,c);
   cyl(i*.302,3.401,1.795,.159,.158,.089,c,base,12,PI/2)
  }
  for(const s of [-1,1]){
   box(0,4.13,.56*s,4.093,.144,1.669,cap,base,0,s*.523);
   box(0,4.523,0,4.281,.106,.109,gold);
   ring(.831*s,4.284,1.239,.378,.052,gold,metal);
   curved([[.675*s,4.251,1.233],[1.079*s,4.712,1.235],[1.906*s,4.138,1.236]],.044,gold)
  }
  for(const [r,c,h] of [[.832,wood,1.314],[.783,gold,1.369],[.714,green,1.42]])cyl(0,4.371,h,r,r,.082,c,metal,48,PI/2);
  star(0,4.371,1.48,.587,glint,8);
  for(let i=0;i<12;i++){const a=i*PI/6;orb(.621*Math.sin(a),4.371+.621*Math.cos(a),1.484,.041,.04,.032,cream,unlit)}
  plane(0,.766,1.018,2.227,.542,0xffffff,plaque('暮星驛站'));
  const tag=plaque('星海列車');
  box(0,3.211,.317,2.21,.5,.072,ink);plane(0,3.211,.361,2.115,.47,0xffffff,tag);
  for(const x of [-.851,.851])beam(x,3.093,.316,x,3.667,.316,.014,gold);
  for(const s of [-1,1]){
   cyl(1.249*s,1.737,.806,.122,.179,.331,gold,metal);
   orb(1.249*s,2.069,.806,.158,.288,.169,0xffdd79,unlit,1);
   glow(1.249*s,2.068,.881,1.62,0xff902e,.73)
  }
  for(let i=0;i<4;i++){
   box(-.864,1.574+.054*i,.891,.38,.054,.25,i%2?cream:0xfaaf65,base,i*.055)
  }
 }
 function clerk(parent){
  const ivory=0xffedc9,patch=0x543543,blush=0xf58c76,russet=0xc67248;
  const body=batch('站務員 • 桃子',()=>{
   orb(0,.171,.151,.405,.471,.326,green,base,1);
   for(const s of [-1,1]){
    box(s*.124,.349,.441,.151,.144,.044,red,base,0,0,s*.447);
    orb(s*.345,.125,.397,.11,.14,.122,russet,base,1);
    orb(s*.34,.08,.478,.114,.084,.109,patch,base,1)
   }
   orb(0,.356,.474,.071,.07,.061,glint,metal)
  },parent,false);
  const head=batch('蓬鬆的狸貓帽',()=>{
   orb(0,0,0,.567,.451,.473,russet,base,1);
   for(const s of [-1,1]){
    orb(s*.391,.286,.036,.194,.202,.124,patch,base,1);
    orb(s*.388,.29,.111,.129,.136,.077,blush,base,1);
    orb(s*.301,-.073,.143,.282,.289,.292,ivory,base,1);
    orb(s*.199,.007,.345,.217,.171,.143,patch,base,1);
    orb(s*.178,.019,.457,.081,.116,.061,0x190f25,base,1);
    orb(s*.185,.056,.505,.024,.024,.018,0xfffffc,unlit,1);
    orb(s*.305,-.112,.416,.073,.039,.04,blush,base,1);
    curved([[0,-.173,.572],[s*.052,-.207,.569],[s*.105,-.183,.557]],.012,patch,base,7)
   }
   orb(0,-.145,.412,.236,.157,.177,ivory,base,1);orb(0,-.099,.554,.097,.061,.062,patch,base,1);
   at(-.103,.341,-.043,0,()=>{
    cyl(0,.129,0,.377,.282,.211,roof,base,22);
    cyl(0,.044,0,.312,.31,.066,red,base,22);
    cyl(0,.249,0,.393,.394,.029,gold,metal,22);
    orb(0,.014,.249,.288,.042,.225,ink,base,1);
    star(0,.163,.364,.114,glint,6)
   },1,-.038,.136)
  },body,false);head.position.set(0,.663,.169);
  const ticket=batch('金色車票',()=>{
   box(0,0,0,.534,.271,.038,glint);
   box(0,0,.021,.451,.224,.014,wine);
   star(-.106,0,.033,.086,0xfff6bc,6);
   for(const y of [-.049,0,.049])box(.098,y,.037,.146,.014,.011,cream);
   
  },body,false);
  if(usesCompanion('Peach'))body.visible=false;
  let peach,clock=0,turn=0,nod=0;
  return (t,dt,distance,side,front)=>{
   // Both booths point out from the platform. Defer the clerk until a
   // visitor approaches so the main bridge spawn needs no extra download.
   if(!peach&&distance<10&&typeof mountCompanion==='function'){
    peach=mountCompanion('Peach',parent,body);
    peach.root.position.set(0,-.454,.19);
    peach.root.scale.setScalar(1.74)
   }
   const near=distance<3.54;
   if(peach?.ready){
    if(distance>16)return;
    const attention=front>0?1-T.MathUtils.smoothstep(distance,2.6,5.8):0;
    const ease=1-Math.exp(-dt*5.3);
    turn+=(clamp(Math.atan2(side,front),-.356,.356)*attention-turn)*ease;
    nod+=(.075*attention-nod)*ease;
    clock+=dt*(.668+.332*attention);
    peach.pose(clock);
    // Pivot with the shoulders so the bow tie stays put under the chin.
    peach.root.rotation.y=turn*.64;
    peach.rig.Head.rotateY(turn*.36);
    peach.rig.Head.rotateX(nod);
    return
   }
   body.position.y=.046*Math.sin(t*2.81);
   head.rotation.set(-.118+.076*Math.cos(t*3.2),near?.157*Math.sin(t):.32*Math.sin(t*.874),.124*Math.cos(t*1.771));
   ticket.position.set(.609,.395+.168*Math.sin(t*2.684),.577);ticket.rotation.set(.166,.273*Math.cos(t*1.99),.218*Math.sin(t*3.1))
  }
 }
 function booth(api,x,y,z,yaw,inStation){
  batch('星海列車 • 售票處',()=>at(x,y,z,yaw,kiosk),scene,false);
  const attendant=new T.Group();scene.add(attendant);
  attendant.position.set(x,y+1.567,z);attendant.rotation.y=yaw;
  const anim=clerk(attendant);
  wall(x,z,2.158,3.76,y+4.34);
  const dx=x+Math.sin(yaw)*1.083;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  api.tick((t,dt,p)=>{
   const u=p.x-x,v=p.z-z;
   anim(t,dt,Math.hypot(dx-p.x,v),c*u-s*v,s*u+c*v)
  });
  if(inStation){
   api.action({x:dx,z,r:3.126,y:y+2.987,tickets:true,label:'向桃子選購車票',run(){atlas('rail')}})
  }else{
   api.portal(dx,z,'station',2.677);
   batch('寄往遠方的衣箱',()=>{
    caseBox(x,y,z+2.836,-.568,1.611,green);caseBox(x-.103,y+.764,z+2.776,-.894,1.462,wine);
    caseBox(x,y,z-2.629,-1.073,1.463,wood)
   },scene,false);
   for(const side of [-1,1])obstacle(x,z+side*2.763,.84,y+1.57)
  }
 }
 function campusGate(api){booth(api,9.218,-1.6,45.243,-PI/2,false)}
 function depot(api){
  buildExpressHall(api);buildExpressEngine(api);
  stowaway(api,false);
  tracks();
  batch('驛站 • 等候發車',()=>{
   box(5,-1.866,0,5.338,.354,155,0x3b2e3a,flat);
   rollingStock(2,true);
   for(const [x,z,a,blanket] of [[-8.217,16.136,.419,true],[-7.126,-10.223,2.228],[-1.287,-19.298,-.747]]){
    trunkCart(x,z,a,blanket);obstacle(x,z,1.351,2.971)
   }
   for(const z of [-18.626,-2.778,4.648,11.826]){
    const x=-9.269;
    at(x,.002,z,PI/2,()=>{
     shadow(0,0,0,7.191,2.675);
     for(const s of [-1,1]){
      for(const k of [-1,1])cyl(s*1.931,.363,.369*k,.076,.108,.729,ink);
      curved([[s*2.114,.596,.416],[s*2.114,1.039,.358],[s*2.114,1.014,-.404],[s*2.114,1.67,-.573]],.059,gold);
      orb(s*2.114,1.66,-.576,.089,.161,.101,glint,metal)
     }
     for(let i=-2;i<=2;i++){
      box(0,.668,.225*i,4.703,.099,.205,wood);
      box(0,1.211+.185*i,-.533-.035*i,4.523,.156,.094,wood,base,0,-.158)
     }
     for(const k of [-1,1])beam(k*1.926,.598,-.371,k*1.926,1.675,-.611,.074,ink)
    });
    wall(x,z,1.311,4.796,1.722)
   }
   for(const s of [-1,1])at(-4.766+s*2.334,0,-5.782,0,()=>{
    if(s<0)return;
    shadow(0,0,0,3.364);
    cyl(0,1.391,0,.114,.161,2.773,green);
    cyl(0,.211,0,.353,.536,.421,ink);
    for(const y of [.428,.576,2.291,2.635,4.162])cyl(0,y,0,.21,.22,.109,gold,metal);
    box(0,3.376,0,2.878,1.586,.214,green);
    box(0,3.376,0,2.784,1.484,.226,gold,metal);
    for(const f of [-1,1])at(0,3.38,0,f<0?PI:0,()=>{
     box(0,0,.113,2.715,1.404,.041,roof);
     plane(0,.276,.148,2.546,.59,0xffffff,plaque('星海列車'));
     plane(0,-.318,.163,1.978,.469,0xffffff,plaque('第一月台'))
    });
    orb(0,4.472,0,.218,.369,.217,0xffdb75,unlit,1);glow(0,4.46,.035,2.193,0xffa83c,.831)
   });
   obstacle(-2.432,-5.782,.427,4.66);
   caseBox(-1.726,0,-6.383,-.356,1.391,teal);
   obstacle(-1.726,-6.383,.696,.796);
   for(const z of [13.387,6.334,-.625,-7.773,-15.265,-22.681]){
    shadow(1.671,.002,z,1.556);
    cyl(1.671,.456,z,.061,.076,.909,ink);
    cyl(1.671,.103,z,.145,.291,.206,gold,metal);
    orb(1.671,.976,z,.109,.133,.11,0xfcc362,metal,1);
    obstacle(1.671,z,.236,1.131)
   }
   
  },scene,false);
  for(const z of [-25.13,25.13])wall(-4.991,z,15.6,1.883,22);
  wall(-11.93,0,1.946,50.72,22);
  wall(2.972,0,1.411,50.78,6.26);
  booth(api,-9.18,0,-5.948,PI/2,true);
  api.portal(-5,23.713,'campus',2.395,[5.357,45.233,-1.571,-.052]);
  const getOn=api.portal(1.649,-12.151,'express',3.289);getOn.label='登上星海列車';getOn.board=true;
  api.action({x:.842,z:9.291,r:3.36,y:3.15,label:'看星海一號的整備',engine:true,run(){
   api.ride({name:'星海一號',title:'列車即將啟程',duration:15.996,controls:'Q 留下明信片　·　Esc 回到月台',
    farewell:'沿著安全線走到第一節車廂，按 E 就能上車。',
    frame(t){
     actor.visible=contact.visible=false;
     const k=t/16,phase=clamp((t-1.28)/11.35,0,1),s=phase*phase*(3-2*phase);
     camera.position.set(5.167-10.571*Math.sin(k*PI*.747),3.181+2.385*Math.sin(k*TAU+1.71),18.15-29.863*s);
     camera.lookAt(4.618,2.572,7.871-19.95*s);
     camera.fov=59;camera.updateProjectionMatrix()
    }
   })
  }});
 }
 function horizon(api,clock){
  const skyMesh=new T.Mesh(new T.SphereGeometry(370,48,28),new T.ShaderMaterial({
   depthWrite:false,side:T.BackSide,uniforms:{time:clockUniform,dusk:clock},
   vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:noiseGLSL+`varying vec3 p;uniform float time;uniform float dusk;
   void main(){
    vec3 d=normalize(p);
    float h=max(0.,d.y);float s=distance(d,normalize(vec3(-1.,.218,.322)));
    float m=distance(d,normalize(vec3(.992,.314,.143)));
    vec3 day=mix(vec3(1.,.659,.556),vec3(.883,.459,.572),smoothstep(.0,.32,h));
    day=mix(day,vec3(.271,.306,.724),smoothstep(.147,.673,h));
    vec3 night=mix(vec3(.554,.332,.584),vec3(.093,.151,.412),smoothstep(.0,.393,h));
    night=mix(night,vec3(.04,.034,.148),smoothstep(.251,.911,h));
    vec3 c=mix(day,night,dusk);
    vec2 st=d.xz/(h+.15);float t=time*.013;
    float v=fbm(st*.91+t);
    c+=vec3(.156,.111,.278)*smoothstep(.42,.78,v);
    vec2 u=st*84.;float k=hash(floor(u));
    c+=vec3(.91,.947,1.)*exp(-17.*length(fract(u)-.5))*smoothstep(.927,1.,k)*(.41+dusk)*(.962+.58*sin(time*2.+k*435.));
    c+=vec3(1.,.761,.311)*(.692*exp(-3.*s)+.817*exp(-17.*s))*(1.-dusk);
    c+=vec3(.516,.65,1.)*(.276*exp(-4.*m)+.37*exp(-15.*m))*dusk;
    c=mix(c,vec3(1.,.993,.83),(1.-smoothstep(.091,.094,s))*(1.-dusk));
    c=mix(c,vec3(1.,.982,.861),(1.-smoothstep(.079,.082,m))*dusk);
    float w=fbm(st*2.13+vec2(.21,-1.)*t);
    vec3 rim=mix(vec3(1.,.902,.713),vec3(.445,.56,.91),dusk);
    c=mix(c,rim,smoothstep(.514,.65,w)*.84*smoothstep(.035,.22,h));
    float b=clamp(-d.y*9.,0.,1.);
    c=mix(c,mix(vec3(.948,.54,.644),vec3(.2,.29,.573),dusk),b);
    gl_FragColor=vec4(pow(max(vec3(0.),c),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`
  }));skyMesh.renderOrder=990;scene.add(skyMesh);
  const mist=new T.Mesh(new T.PlaneGeometry(544,544),new T.ShaderMaterial({
   uniforms:{time:clockUniform,dusk:clock},vertexShader:`varying vec3 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:noiseGLSL+`varying vec3 p;uniform float time;uniform float dusk;
    void main(){
     vec2 q=(p.xz+vec2(0.,time*8.73))*.041;
     float h=fbm(q*.68+vec2(.011*time,.22));
     float snow=fbm(q*1.81+vec2(.51,h));
     vec3 sky=mix(vec3(.966,.565,.517),vec3(.31,.25,.51),dusk);
     vec3 lo=mix(vec3(.644,.383,.622),vec3(.14,.105,.338),dusk);
     vec3 hi=mix(vec3(1.,.92,.763),vec3(.472,.554,.844),dusk);
     vec3 color=mix(lo,hi,smoothstep(.28,.734,h*.823+snow*.33));
     color+=smoothstep(.042,.073,snow-h)*vec3(.101,.091,.078);
     color=mix(color,sky,smoothstep(63.,224.,distance(cameraPosition,p)));
     gl_FragColor=vec4(pow(color,vec3(2.2)),1.);
     #include <colorspace_fragment>
    }`
  }));mist.position.y=-23.96;mist.rotation.x=-PI/2;scene.add(mist);
  const far=[];
  for(const side of [-1,1]){
   const ridge=batch('晚霞 • 破雲山脊',()=>{
    for(let i=0;i<26;i++){
     const x=side*rand(131,174),y=rand(8,45),z=-212+i*16.43,r=rand(21,32);
     const off=rand(-12,12),shade=pick([0x343661,0x513158,0x343975,0x45427e]);
     beam(x,-36,z,x+off,y,z,r,shade,flat,7,1.3);
     for(const shift of [-1,1]){
      beam(x+shift*7,-21,z+12*shift,x+off+shift*4,y-8,z+shift*8,r*.655,0x5b4475,flat,6,.093);
      beam(x+off*.7+shift*5,y*.64-8,z+shift*9.5,x+off+shift*4,y-7.998,z+shift*8,r*.162,0xdda6b2,flat,6,.11)
     }
     beam(x+off*.824,y*.783,z,x+off,y+.191,z,r*.226,0xffced2,flat,7,1.4)
    }
   },scene,false);far.push(ridge)
  }
  api.tick(t=>{
   skyMesh.position.copy(camera.position);
   for(const ridge of far)ridge.position.z=8.433*Math.sin(t*.079);
   scene.fog.color.copy(tint(0xf0a792)).lerp(tint(0x393157),clock.value);
   scene.fog.density=.00648;
  })
 }
 function mill(x,y,z,a,wind){
  const body=batch('雲田風車',()=>{
   cyl(0,4.416,0,1.828,2.764,8.831,0xffdca5,stone,14);
   for(let k=0;k<10;k++)at(0,0,0,k*TAU/10,()=>{
    box(0,5.819,2.161,.625,1.528,.166,wood);
    box(0,5.817,2.254,.459,1.299,.103,0xffc85c,unlit);
    box(0,5.611,2.321,.52,.068,.04,copper)
   });
   for(const h of [1.466,3.879,4.327,8.319])cyl(0,h,0,2.911-h*.098,2.937-h*.098,.227,copper,base,14);
   cyl(0,10.219,0,.18,2.986,3.571,wine,flat,14);cyl(0,12.33,0,.049,.354,1.53,gold);
   beam(0,8.179,1.444,0,8.179,3.023,.374,gold,metal);
   orb(0,8.179,3.177,.723,.7,.572,glint,metal,1)
  },wind,false);
  body.position.set(x,y,z);body.rotation.y=a;
  const blades=batch('迎風白帆',()=>{
   for(let k=0;k<4;k++)at(0,0,0,0,()=>{
    box(0,3.531,0,.245,7.213,.131,wood);
    box(-.757,4.469,0,1.352,5.107,.082,0xffead0);
    for(const x of [-1.431,-.661])box(x,4.492,.062,.086,5.237,.071,copper);
    for(let j=0;j<7;j++)box(-.711,2.116+j*.793,.086,1.579,.094,.087,gold);
    for(const h of [5.817,6.65])box(-.736,h,.054,1.255,.298,.102,red)
   },1,0,k*PI/2)
  },body,false);blades.position.set(0,8.179,2.867);blades.userData.wind=true
 }
 function skyIsland(x,h,z,a,style){
  const grass=pick([0x459279,0x818946,0x2a8171]);
  at(x,h,z,a,()=>{
   const r=rand(10.36,14.51);
   cyl(0,-2.045,0,r,r*.671,4.55,0x563959,flat,10);
   cyl(0,-6.752,0,r*.689,r*.333,5.915,0x3a3557,flat,10);
   cyl(0,-11.589,0,r*.363,.561,4.251,0x3a2b50,flat,10);
   cyl(0,0,0,r*.97,r*1.049,1.274,grass,flat,10);
   for(let j=0;j<24;j++){
    const u=j*TAU/24;
    at(Math.cos(u)*r*.914,0,Math.sin(u)*r*.914,u,()=>{
     orb(0,-1.83,0,2.41,rand(1.866,4.871),2.393,pick([0x644667,0x795371,0x6e4d57]),flat);
     orb(0,.15,0,2.251,rand(.682,1.583),1.91,grass,flat);
     if(j%3===0){
      for(let m=0;m<4;m++)beam(m*.31,-.767,0,m*.31,rand(-7.16,-2.88),.76,.122,0x246050,base,4,.017)
     }
    })
   }
   for(let i=0;i<34;i++){
    const u=rand(0,TAU),d=rand(7,r*.941),px=Math.sin(u)*d,pz=Math.cos(u)*d;
    const c=pick(style===1?[0xaa4254,0xf78b53,0xe9a341]:[0x157460,0x297559,0xe97779,0x542f58]);
    if(Math.abs(px)<6.8&&pz>0)continue;
    const height=rand(2.176,6.161);
    cyl(px,height*.382,pz,.17,.246,height*.793,wood,flat,6);
    for(let j=0;j<3;j++)orb(px+Math.sin(j*2.1),height+(j===1?.79:0),pz+Math.cos(j*2.01),rand(1.71,2.216),1.782,1.742,c,flat)
   }
   if(style===1){
    for(let i=0;i<3;i++){
     const x=i===0?0:(i===1?-4.7:4.7),y=i?4.173:7.276;
     cyl(x,y,-1.73,2.112,2.387,2*y,0xd4997e,stone,10);
     cyl(x,y*2.521+1.265,-1.73,.087,2.99,y*1.047+2.553,i?0x274569:0x83445c,flat,10);
     for(let j=0;j<8;j++)at(x,0,-1.73,j*PI/4,()=>{
      for(let k=0;k<(i?2:4);k++)box(0,2.283+k*3.314,2.187,.548,1.489,.244,0xffcd68,unlit)
     });
     for(const e of [-1,1])cyl(x,2*y+e*.461,-1.73,2.517,2.49,.39,gold,base,10);
     orb(x,3.047*y+2.696,-1.73,.29,.592,.29,glint,unlit)
    }
   }
   for(let j=0;j<3;j++){
    const x=j*4.94-4.8,y=rand(2.751,4.289),z=rand(3.21,6.13);
    at(x,.423,z,rand(-.341,.343),()=>{
     box(0,y/2,0,3.84,y,4.617,pick([0xffc87c,0xffe0b3,0xdb8f83]),stone);
     for(const s of [-1,1]){
      box(1.183*s,y+.882,0,3.526,.219,5.09,j===1?teal:red,base,0,0,-s*.809);
      for(let i=0;i<2;i++)box(1.011*s,1.542+i*1.342,2.336,.492,.71,.052,0xffdf84,unlit)
     }
     face([[-2.16,y],[0,y+2.131],[2.16,y]],2.311,0xb05b3a,flat);box(0,1.04,2.317,.96,2.08,.061,wood)
    })
   }
   for(const k of [-1,1])for(let j=0;j<5;j++){
    const x=k*6.742+j*.257,u=Math.sqrt(Math.max(0,r*r-x*x))+.146;
    beam(x,.29,u,x+.25,-31,u+1.616,.189,j%2?0x88d8fa:0x52b1cb,unlit,5,.121)
   }
   for(let j=0;j<35;j++){
    const x=rand(-7.531,7.531),u=Math.sqrt(Math.max(.01,r*r-x*x));
    orb(x,.654,u-.363,.418,.282,.51,pick([0xff9ca1,0xea6a51,0xfbc84e]),flat)
   }
  })
 }
 function airships(api){
  const balloonTex=paint(1024,512,(c,w,h)=>{
   for(let j=0;j<20;j++){
    c.fillStyle=j%2?'#e5a464':'#fff0bb';c.fillRect(j*w/20,0,w/20+1,h);
    c.fillStyle='#dc7841';c.fillRect(j*w/20,0,3,h)
   }
   for(const y of [81,122,244,375,422]){
    c.fillStyle='#92333e';c.fillRect(0,y,w,37);c.fillStyle='#ffba4a';c.fillRect(0,y,w,5)
   }
   for(let j=0;j<36;j++)compassStar(c,j*w/36,262,14,4,'#ffeda1')
  });
  const cloth=mat({map:balloonTex});
  const envelope=new T.SphereGeometry(1,52,36),ships=[];
  for(let j=0;j<4;j++){
   const ship=batch('星鯉號飛空船',()=>{
    b.emit(envelope,matrix(0,0,0,2.742,7.325,2.947,PI/2,0,0),0xffffff,cloth);
    for(const s of [-1,1]){
     for(let k=-2;k<=2;k++)beam(1.041*s,-4.871,1.377*k,2.79*s,-.31,1.981*k,.051,ink,base,4);
     box(s*1.03,-4.566,0,.166,1.233,5.89,wood);
     for(let k=-4;k<=4;k++){
      box(s*1.134,-4.573,k*.619,.102,.754,.473,0xffe997,unlit);
      box(s*1.197,-4.573,k*.619,.097,.751,.046,gold)
     }
     for(let i=0;i<2;i++)at(0,0,-5.841,0,()=>{
      face([[-1.567,-1.49],[-1.978,-4.79],[1.325,-4.073],[2.395,-1.482]],0,0xb3414b,dark,.146)
     },1,0,s*(i?.786:2.355))
    }
    box(0,-5.414,0,2.553,.52,6.19,green);
    box(0,-3.798,0,2.479,.387,6.281,gold);
    for(const z of [-5.87,-5.31,-2.48,2.48,5.31,5.87]){
     const r=Math.sqrt(1-(z/7.32)**2);ring(0,0,z,2.96*r,.081,gold,metal)
    }
    orb(0,0,7.314,.34,.371,.773,glint,unlit,1);
    for(const s of [-1,1])at(2.685*s,0,0,s*PI/2,()=>{
     ring(0,0,.188,1.276,.083,gold,metal);
     cyl(0,0,.178,1.237,1.237,.066,green,base,24,PI/2);star(0,0,.245,1.104,glint,8)
    })
   },scene,false);ships.push(ship)
  }
  api.tick(t=>ships.forEach((o,i)=>{
   const s=i%2?1:-1,a=t*(i<2?.117:.051)+i*1.53;
   o.position.set(s*((i<2?33:61)+3.61*Math.cos(a)),(i<2?6.269:14.671)+3.126*Math.cos(a*1.873),25*Math.sin(a)+7*Math.sin(t*.13));
   o.rotation.set(.071*Math.cos(a),s*.169*Math.cos(a),.093*Math.sin(a*1.349));
   o.scale.setScalar(i<2?.932:1.482)
  }))
 }
 function panorama(api,switcher){
  horizon(api,switcher);airships(api);
  const template=new T.Group(),clones=[];
  batch('群島 • 雲河兩岸',()=>{
   for(let i=0;i<4;i++)for(const d of [-1,1]){
    const x=d*rand(55,75),z=(i-1.5)*79+d*15.77,y=rand(-8,5.1);
    skyIsland(x,y,z,-d*1.539,(i+(d>0?1:0))%2);
    if((i+(d>0?1:0))%2===0)mill(x,y,z,-d*1.273,template);
    skyIsland(d*rand(91,122),rand(-12,9),z-33,-d*1.741,1)
   }
  },template,false);
  const wind=[];
  for(let i=-1;i<=1;i++){
   const g=i===0?template:template.clone();scene.add(g);clones.push([i,g]);
   g.traverse(o=>{if(o.userData.wind)wind.push(o)})
  }
  const vapour=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.61}),313);
  vapour.frustumCulled=false;scene.add(vapour);
  const spots=[];
  for(let j=0;j<313;j++){
   spots.push([rand(20,142)*pick([-1,1]),rand(-25,-9.62),rand(-155,155),rand(13.352,46.638)]);
   vapour.setColorAt(j,tint(pick([0xffb7b6,0xffdabc,0xffefd5])))
  }
  api.tick(t=>{
   const travel=t*8.73;
   for(const [i,g] of clones){g.position.z=316*i+158-((travel+158)%316);g.visible=Math.abs(g.position.z)<361}
   for(const obj of wind)obj.rotation.z=t*.749;
   for(const [j,[x,y,z,r]] of spots.entries())vapour.setMatrixAt(j,matrix(x,y,155-((travel+z+155)%310),r*1.79,r*.573,1,-.383,Math.atan2(-x,-z),0));vapour.instanceMatrix.needsUpdate=true
  })
 }
 function grouped(name,make){
  const before=new Set(scene.children);make();
  const group=new T.Group();group.name=name;
  group.add(...scene.children.filter(o=>!before.has(o)));scene.add(group);
  return group
 }
 function cabin(api){
  let offerTea;
  const inside=grouped('觀景車廂',()=>{buildExpressCar(api);offerTea=stowaway(api,true)});
  const outside=grouped('暮星鐵道 • 星海一號',()=>{
   buildExpressEngine(api);
   batch('星海號 • 四節車廂',()=>rollingStock(4),scene,false)
  });
  outside.position.set(-5,0,23.711);outside.visible=false;
  const rails=tracks();rails.position.x=-5;
  for(const s of [-1,1])for(const j of [1,2]){const extra=rails.clone();extra.position.set(0,0,s*154*j);rails.add(extra)}
  const struts=batch('流星鐵橋',()=>{
   for(const s of [-1,1]){
    for(const y of [-1.782,-3.713]){
     box(2.113*s,y,0,.222,.201,194,green);
     box(2.23*s,y,0,.051,.052,194,0xffc669,unlit)
    }
    for(let j=-24;j<24;j++){
     const z=j*4;
     for(const k of [-1,1])beam(2.12*s,-1.79,z+2+2*k,2.12*s,-3.714,z+2,.121,copper,metal,5);
     box(0,-1.834,z,4.433,.319,.334,ink);orb(2.324*s,-1.788,z,.094,.181,.123,0x82ffff,unlit)
    }
   }
  },scene,false);
  for(const s of [-1,1]){const extra=struts.clone();extra.position.set(0,0,s*192);struts.add(extra)}
  let dusk=api.get('moon',false);
  const clock={value:Number(dusk)};
  panorama(api,clock);
  wall(0,-13.012,6,.571,5);wall(0,13.012,6,.571,5);
  api.portal(0,12.325,'station',1.981,[.075,-12.146,PI,-.026]).label='回到月台';
  api.action({x:0,z:-12.251,y:2.552,r:2.265,tickets:true,label:'選擇下一站',run(){atlas('rail')}});
  api.action({x:0,z:5.018,y:2.374,r:1.842,label:()=>dusk?'把月色換成夕陽':'讓窗外升起滿月',run(){
   dusk=!dusk;api.set('moon',dusk);api.burst(-1.67,1.14,5.073,0xffdf6c);api.say(dusk?'窗上的晚霞慢慢褪去。左邊是晚星，右邊有一輪滿月。':'桃色的晚霞又漫進了車廂。')
  }});
  api.action({x:0,z:-5.125,y:2.416,r:1.893,label:'與小乘客分享下午茶',run(){
   api.burst(2.178,1.158,-5.443,0xffc662);
   const firstTea=!api.get('tea',false);
   api.set('tea',true);offerTea();
   api.say(firstTea?'「這杯是你的。」聞見茶香，月台上那隻繫藍圍巾的小狐狸也醒了。牠居然跟著上了車！':'小狐狸又嗅了嗅茶香，歪著頭望向你。想繼續旅行的話，走到車廂盡頭就能選下一站。',5200)
  }});
  for(const s of [-1,1]){
   api.action({x:2.037*s,z:0,y:1.948,r:2.574,excursion:s,label:s<0?'從左窗飛出去　·　追晚霞':'從右窗飛出去　·　追月亮',
    run(){
     const prev=dusk;dusk=s>0;api.set('seen',true);
     const curve=new T.CatmullRomCurve3([
      [2.584,1.772,0],[7.63,2.782,3.277],[18.42,6.733,9.391],[29.4,9.388,17.158],
      [24.91,5.246,29.816],[15.381,3.625,40.657],[2.692,3.042,47.452],[-12.282,5.726,41.627],
      [-22.876,11.532,29.681],[-30.983,16.217,5.271],[-20.635,8.41,-6.312],[-8.635,2.944,-3.018],[-2.716,1.839,0]
     ].map(([x,y,z])=>V(x*s,y,z)));
     const target=new T.CatmullRomCurve3([
      [26,4,-1],[20,5,18],[8,5,37],[1,4,32],[0,2,22],[0,2,25],[0,3.374,27],
      [0,2,27],[0,1.637,28],[0,2.061,24],[1,2,17],[3.481,3.237,21],[24.349,5.652,5.832]
     ].map(([x,y,z])=>V(x*s,y,z)));
     const duration=35.6;
     inside.visible=false;outside.visible=true;
     api.ride({name:'雲河巡遊',title:s<0?'晚霞航線':'月光航線',duration,controls:'拖曳環顧　·　Q 留下明信片　·　Esc 回到座位',
      farewell:'回到車上了。走到前門可以選擇下一站，後門通往月台。',
      frame(age,dt,ride){
       actor.visible=contact.visible=false;
       const f=age/duration;
       camera.position.copy(curve.getPoint(f));camera.lookAt(target.getPoint(f));
       camera.rotation.reorder('YXZ');
       camera.rotateY(ride.yaw-yaw);camera.rotateX(clamp(ride.pitch-pitch,-1.1,1.15));
       camera.fov=61-9*Math.sin(PI*f);camera.updateProjectionMatrix()
      },end(){dusk=prev;inside.visible=true;outside.visible=false}
     })
    }
   })
  }
  api.tick((t,dt)=>{
   clock.value=clamp(clock.value+dt*(dusk?.676:-.676),0,1);
   rails.position.z=-(t*8.73%1);struts.position.z=-(t*8.73%4);
   sun.color.copy(tint(0xffd08f)).lerp(tint(0xa2aaff),clock.value);
   hemi.color.copy(tint(0xfff0df)).lerp(tint(0xbccaff),clock.value);
   hemi.intensity=2.353-clock.value*.336;
   if(!riding)camera.rotateZ(.0034*Math.sin(t*2.045))
  })
 }
 registerZone({id:'station',name:'暮星驛站',spawn:[-4.185,18.691,.395,-.116],viewpoints:{luggage:[-6.662,17.16,-1.013,-.695]},paths:[[-4.682,0,14.81,49.539]],
  light:[0xffecd3,2.17,0xa293cd,0xffd195,1.987],fog:[0x9c7391,.009],build:depot});
 registerZone({id:'express',name:'星海列車',spawn:[0,9.042,0,-.024],viewpoints:{tea:[.446,-5.114,.788,.296]},paths:[[0,0,5.51,26.186]],
  light:[0xfff0df,2.353,0xbe99b1,0xffd08f,1.931],fog:[0x9c7391,.009],build:cabin});
 return {campusGate}
})();

