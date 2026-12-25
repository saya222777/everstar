'use strict';
// The reward controller owns placement, facing, visibility and the trajectory.
// Everything in this rig is local to the fox, including the ink at the tail tip.
function buildInkFox(parent){
 const {sin,cos}=Math,sides=[-1,1];
 const parchment=0xffedc9,white=0xfff7e6,shadowFur=0xe9cda9,blush=0xed9b7e;
 const teal=0x17868a,jade=0x48c3b6,deep=0x163761,ink=0x11233e,black=0x17172d;
 const gold=0xfbb64a,lemon=0xffeb9d,leather=0x894537,cognac=0xbf6543;
 const root=new T.Group();root.name='墨尾書狐';parent.add(root);
 const globe=cached('inkfox-globe',()=>new T.SphereGeometry(1,18,12));
 const bead=cached('inkfox-bead',()=>new T.SphereGeometry(1,10,8));
 function ball(x,y,z,w,h,d,c,az=0,tilt=0,roll=0){
  b.emit(Math.max(w,h,d)<.108?bead:globe,matrix(x,y,z,w,h,d,tilt,az,roll),c,base)
 }
 function part(p,name,x,y,z,make){
  const group=batch(name,make,p,false);group.position.set(x,y,z);return group
 }
 function star(x,y,z,r,c=gold){
  const pts=[];
  for(let j=0;j<8;j++){
   const a=j*PI/4,f=j%2?.286:1;pts.push([r*.788*f*sin(a),r*f*cos(a)])
  }
  at(x,y,z,0,()=>face(pts,0,c,base,r*.127))
 }
 // Sweep a tapered lock along its own curved spine. A ring of colour
 // travels with each cross section, so even the long brush has no seams.
 function lock(path,radii,shades,res=12,n=8,tuft=0){
  const curve=new T.CatmullRomCurve3(path.map(pt=>V(...pt)));
  const geo=new T.TubeGeometry(curve,res,1,n,false),p=geo.attributes.position;
  const colors=[],tmp=V(),v=V(),mix=new T.Color();
  for(let k=0;k<=res;k++){
   const u=k/res,dist=u*(radii.length-1),j=Math.min(radii.length-2,Math.floor(dist)),t=dist-j;
   const r=radii[j]*(1-t)+radii[j+1]*t;
   curve.getPointAt(u,tmp);
   for(let l=0;l<=n;l++){
    const i=k*(n+1)+l,angle=l*TAU/n;
    const ridge=1+tuft*.047*cos(angle*6+2.7*u)*sin(Math.PI*u);
    v.fromBufferAttribute(p,i).sub(tmp).multiplyScalar(r*ridge).add(tmp);p.setXYZ(i,v.x,v.y,v.z);
    if(Array.isArray(shades)){
     const f=clamp(u+tuft*.024*cos(angle*7+u*4),0,1)*(shades.length-1);
     const a=Math.min(shades.length-2,Math.floor(f));
     mix.copy(tint(shades[a])).lerp(tint(shades[a+1]),f-a);
     colors.push(mix.r,mix.g,mix.b)
    }
   }
  }
  geo.computeVertexNormals();
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),colors.length?white:shades,base);
  if(colors.length){
   const data=b.parts.get(base).color,start=data.length-colors.length;
   for(let j=0;j<colors.length;j++)data[start+j]=colors[j]
  }
  geo.dispose()
 }
 function line(path,r,c){lock(path,[r,r],c,7,5)}
 const torso=part(root,'披肩與絨毛',0,.436,-.068,()=>{
  ball(0,.012,-.052,.267,.252,.391,parchment);
  ball(0,.076,-.128,.247,.198,.293,teal);
  ball(0,.049,.242,.251,.274,.244,white);
  for(const s of sides){
   ball(.158*s,-.046,-.221,.138,.188,.153,parchment);
   for(let j=0;j<3;j++){
    beam(.091*s,.165,.338,(.209+.039*j)*s,.074-.037*j,.404,.081,white,base,7,.008)
   }
   line([[0,.219,.166],[.186*s,.186,.083],[.254*s,.078,.031],[.256*s,-.022,.021]],.024,cognac);
   line([[0,.218,-.274],[.171*s,.196,-.254],[.252*s,.141,-.218]],.019,leather)
  }
  ball(0,.156,.239,.286,.104,.264,deep);
  ball(0,.161,.268,.276,.081,.255,teal);
  for(const s of sides){
   line([[0,.107,.515],[.131*s,.113,.481],[.228*s,.137,.399]],.01,gold);
   beam(.068*s,.097,.438,.102*s,-.061,.476,.041,teal,base,4,.055)
  }
  ring(0,.096,.526,.081,.014,gold,base,0,0,0,22);
  cyl(0,.095,.52,.078,.078,.019,deep,base,18,PI/2);
  star(0,.094,.539,.072,lemon);
  orb(0,.012,.518,.028,.033,.026,gold,base,1)
 });
 const satchel=part(torso,'借書袋',.237,.121,-.086,()=>{
  at(.042,-.077,0,PI/2,()=>{
   box(0,-.047,0,.262,.166,.106,leather);
   for(const s of sides){
    box(.136*s,-.026,.021,.023,.204,.143,cognac);
    box(.136*s,-.094,.031,.029,.025,.154,gold)
   }
   for(let j=0;j<2;j++)at(.003,.056+.037*j,-.024+.055*j,0,()=>{
    const c=j===0?deep:0xb43542;
    box(0,0,0,.183,.16,.038,white);
    for(const s of sides)box(0,.001,.021*s,.197,.177,.008,c);
    box(-.091,0,0,.017,.176,.054,c);
    box(-.09,.057,0,.019,.012,.057,gold);
    box(.041,.049,.026,.034,.089,.009,lemon)
   },1,0,j===0?-.167:.078);
   face([[-.132,.035],[.132,.035],[.132,-.033],[0,-.107],[-.132,-.033]],.062,cognac,base,.031);
   beam(-.128,-.025,.098,0,-.093,.098,.006,lemon,base,4);
   beam(.128,-.025,.098,0,-.093,.098,.006,lemon,base,4);
   star(0,-.071,.101,.046,gold);
   at(.101,.032,0,0,()=>{
    beam(0,0,0,0,.275,0,.007,gold,base,6);
    for(const s of sides)for(let j=0;j<8;j++){
     const y=.082+.021*j;
     beam(0,y,0,s*.044*sin((j+1)*.355),y+.037,0,.012,j<5?teal:jade,base,6,.004)
    }
   },1,0,-.381)
  })
 });
 const head=part(torso,'墨尖與頰毛',0,.391,.393,()=>{
  ball(0,.021,0,.363,.289,.286,parchment);
  ball(0,.078,-.047,.346,.246,.264,0x207581);
  ball(0,-.084,.097,.316,.18,.229,white);
  for(const s of sides){
   ball(.221*s,-.049,.062,.147,.134,.171,white);
   for(let j=0;j<3;j++){
    const y=.05-.074*j;
    lock([[.191*s,y,.027],[.347*s,y-.042,.093],[(.451-j*.019)*s,y+.014-j*.014,.058]],
     [.071,.073,.001],j===0?[teal,jade,white]:white,7,7)
   }
   ball(.115*s,-.093,.238,.131,.088,.076,white);
   ball(.227*s,-.095,.243,.043,.018,.017,blush,s*.437);
   for(let j=0;j<3;j++)orb((.204+j*.021)*s,-.08-j%2*.009,.271-j*.009,.006,.006,.006,cognac,base);
   line([[.104*s,.102,.267],[.153*s,.117,.246],[.211*s,.112,.205]],.01,deep)
  }
  ball(0,-.093,.304,.122,.088,.094,white);
  for(const s of sides){
   line([[0,-.13,.39],[.039*s,-.146,.374],[.074*s,-.12,.367]],.0065,ink)
  }
  ball(0,-.088,.397,.045,.027,.03,black);
  ball(-.01,-.079,.425,.012,.005,.004,white);
  ball(0,-.154,.35,.026,.017,.01,blush);
  // The forelock forms a single dipping point above the little gilded star.
  lock([[-.039,.214,-.156],[-.113,.292,.053],[-.096,.221,.198],[0,.145,.279]],
   [.047,.078,.066,.002],[deep,teal,teal,jade],15,10);
  lock([[.021,.276,-.036],[.064,.308,.107],[.11,.207,.217],[.165,.164,.229]],
   [.056,.065,.042,.001],[deep,teal,jade],12,9);
  star(0,.106,.277,.055,gold);star(0,.107,.287,.031,lemon)
 });
 const ears=sides.map(s=>part(head,'聆聽',s*.226,.176,-.013,()=>{
  function shell(w,h,z,d,c){
   const profile=new T.Shape();
   profile.moveTo(-w,.02);
   profile.bezierCurveTo(-1.137*w,.398*h,-.468*w,.882*h,-.059*w,h);
   profile.quadraticCurveTo(0,h+.014,.079*w,h);
   profile.bezierCurveTo(.593*w,.886*h,1.123*w,.425*h,w,.027);
   profile.quadraticCurveTo(0,-.133*h,-w,.02);
   const g=new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:true,
    bevelSegments:2,bevelSize:.009,bevelThickness:.011,curveSegments:7});
   b.emit(g,matrix(0,0,z,1,1,1,0,0,0),c,base);g.dispose()
  }
  shell(.14,.396,-.091,.139,deep);
  shell(.121,.356,.051,.014,teal);
  shell(.096,.321,.067,.014,white);
  shell(.068,.268,.081,.013,blush);
  for(let j=-1;j<=1;j++){
   beam(0,.027,.108,.066*j,.134-.042*Math.abs(j),.109,.039,white,base,6,.003)
  }
  if(s===-1){
   ring(-.132,.083,.069,.047,.009,gold,base,0,0,0,16);
   star(-.132,.003,.071,.043,gold)
  }else star(.071,.203,.095,.032,lemon)
 }));
 const eyes=part(head,'湖藍的眼睛',0,.02,0,()=>{
  for(const s of sides)at(s*.154,0,.257,s*.329,()=>{
   ball(0,0,.008,.067,.082,.023,ink);
   ball(0,-.006,.027,.058,.069,.016,teal);
   ball(0,-.041,.039,.04,.031,.008,jade);
   ball(-.006*s,.011,.043,.042,.056,.013,black);
   ball(-.018,.039,.054,.017,.018,.006,white);
   ball(.019,-.027,.056,.008,.008,.004,lemon);
   beam(.037*s,.048,.021,.091*s,.079,.008,.014,ink,base,6,.001);
   beam(.048*s,.038,.021,.09*s,.048,.011,.009,ink,base,6,.001)
  })
 });
 const closed=part(head,'笑眼',0,.018,0,()=>{
  for(const s of sides)line([[.098*s,-.011,.302],[.158*s,.019,.287],[.219*s,-.008,.25]],.009,ink)
 });

 const paws=[];
 for(const front of [false,true])for(const s of sides){
  const x=s*(front?.129:.159),z=front?.198:-.262;
  const paw=part(root,front?'前掌':'後掌',x,.343,z,()=>{
   ball(0,-.026,.001,front?.083:.109,.129,.099,parchment);
   const heel=front?.009:-.066;
   beam(0,.011,.018,0,-.143,heel,.084,parchment,base,10,.058);
   beam(0,-.13,heel,0,-.263,.021,.067,teal,base,10,.059);
   ball(0,-.145,heel,.068,.068,.069,teal);
   cyl(0,-.159,heel+.008,.069,.069,.021,gold,base,12,front?-.104:-.453);
   ball(0,-.27,.043,.083,.073,.104,deep);
   for(let j=-1;j<=1;j++){
    ball(.044*j,-.289,.114-.017*Math.abs(j),.04,.049,.052,front?white:jade)
   }
   if(front)star(0,-.213,.083,.022,lemon)
  });
  paws.push({paw,s,front})
 }
 const tail=part(torso,'蘸了墨水的筆尾',-.036,.026,-.332,()=>{
  // Ink spreads into the ivory undercoat in a jagged, feathered edge.
  lock([[0,0,0],[-.116,-.037,-.132],[-.323,.016,-.244],[-.516,.167,-.292],
        [-.606,.341,-.264],[-.655,.518,-.173],[-.67,.677,-.039],[-.64,.786,.11]],
    [.109,.149,.211,.259,.273,.253,.213,.148,.084,.029,.001],
    [deep,teal,teal,jade,white,parchment,parchment,white,teal,deep,ink,ink],43,22,1);
  for(const s of sides){
   lock([[-.479,.215,-.273],[-.624+s*.169,.404,-.207],[-.68+s*.238,.576,-.095]],
     [.068,.091,.001],[white,white,teal],10,8);
   lock([[-.499,.097,-.204],[-.582+s*.209,.237,-.149],[-.642+s*.297,.386,-.185]],
     [.096,.071,.001],[white,white,parchment],9,7)
  }
  at(-.692,.386,-.021,0,()=>{
   star(0,0,0,.089,gold);star(0,0,.014,.046,lemon);
   for(const s of sides)star(.082*s,.063*s,0,.026,gold)
  },1,-.425,.262);
  at(-.665,.683,.019,0,()=>{
   ring(0,0,0,.078,.01,gold,base,PI/2,0,0,18)
  },1,.827);
  lock([[-.626,.56,-.008],[-.641,.662,.07],[-.633,.747,.106]],
   [.009,.011,.001],gold,8,5)
 });
 const nib=part(tail,'尾尖墨滴',-.652,.739,.121,()=>{
  orb(0,0,0,.036,.052,.037,deep,base,1);
  beam(0,.027,0,0,.086,0,.026,ink,base,7,.001);
  star(-.005,.009,.036,.015,lemon)
 });
 function animate(t,leap=0,stride=0,trot=0){
  const jump=clamp(leap,0,1),rest=1-jump;
  const breath=sin(t*2.374),lift=sin(t*3.724);
  torso.position.y=.436+.009*breath+.039*jump+.036*trot*sin(stride*2);
  torso.rotation.x=-.131*jump+.011*breath;
  torso.scale.y=1+.016*breath;
  satchel.rotation.z=.068*lift+.257*jump;
  head.rotation.set(.025*cos(1.66*t)-.026*jump,.143*sin(t*1.62)*rest,
   .053*sin(t*1.579)+.064*sin(t*.736)*rest);
  head.position.y=.391+.008*sin(t*2.374+.813);
  const blink=Math.max(0,cos(t*1.91+.934))**143;
  eyes.scale.y=1-blink;eyes.visible=blink<.847;closed.visible=!eyes.visible;
  for(let i=0;i<2;i++){
   const s=sides[i],flick=Math.max(0,cos(t*1.529+i*1.846))**22;
   ears[i].rotation.set(-.116-.363*jump-.17*flick,s*.122,
    -s*(.394+.041*sin(t*2.74+i)+.142*flick))
  }
  tail.rotation.set(.087*sin(t*2.169)+.108*jump,.136*sin(t*2.183)+.039*lift+.131*trot*sin(stride),
   .029*cos(t*2.713)+.081*jump);
  nib.position.y=.717-.027*sin(t*2.58);
  nib.scale.setScalar(.692+.229*cos(t*2.58));
  for(const leg of paws){
   const foot=stride+((leg.s===1)===leg.front?0:PI);
   leg.paw.rotation.x=jump*(leg.front?-.997-.119*leg.s:.679+.121*leg.s)+trot*.81*sin(foot);
   leg.paw.rotation.z=jump*leg.s*.173;
   leg.paw.position.y=.343+jump*((leg.front?.092:.021)+.061*rest)+trot*(.116*Math.max(0,cos(foot))-.057*sin(foot)**2)
  }
 }
 animate(0,0);
 return {root,animate}
}

// The fox can leave the picture book. The travelling rig is created lazily
// outside the district graph so a portal never leaves a companion behind.
const hasInkFox=()=>!!journal.state['campus/moonstory'];
const inkFoxAway=()=>hasInkFox()&&!!journal.state.inkFox;
let inkFriend=null;
function toggleInkFox(){
 if(!hasInkFox()){
  tell('在藏書大廳蓋齊三枚印章，翻開《借月小城》。按 I 可以去找第一枚印章。',5200);
  return
 }
 journal.state.inkFox=!inkFoxAway();saveJournal();
 if(!inkFoxAway()&&inkFriend?.root.visible){
  const p=inkFriend.root.position;sparks(p.x,p.y+.58,p.z,0x83f7de)
 }
 tell(inkFoxAway()?'墨尾從書頁間探出頭來。再按 O 可以送牠回家。':'墨尾鑽進了書裡，在月下守著最後一頁。',4300)
}
function followInkFox(t,dt){
 if(!inkFoxAway()||showScene||riding){
  if(inkFriend)inkFriend.root.visible=false;
  return
 }
 if(!inkFriend){
  inkFriend=buildInkFox(scene);
  inkFriend.root.name='散步的墨尾';inkFriend.root.visible=false;
  inkFriend.footprint=batch('小狐狸的影子',()=>shadow(0,0,0,1.26,1.51),inkFriend.root,false);
  inkFriend.stride=inkFriend.walk=0;inkFriend.side=1
 }
 const pet=inkFriend,o=pet.root,p=o.position,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const canStand=(x,z)=>!blocked(x,z,terrain(x,z)+.33,.302);
 const clear=(x,z,toX,toZ)=>{
  const n=Math.ceil(Math.hypot(toX-x,toZ-z)/.185);
  for(let k=1;k<=n;k++)if(!canStand(x+(toX-x)*k/n,z+(toZ-z)*k/n))return false;
  return true
 };
 const far=pet.zone!==active||!o.visible||Math.hypot(p.x-player.x,p.z-player.z)>5.06;
 let x=player.x,z=player.z,found=false;
 // Prefer a place just to one side, with a clear line to the reader. Fall
 // behind on narrow stairs and lead slightly in first person.
 for(const [side,behind] of [[1.225*pet.side,-.358],[-1.225*pet.side,-.358],[.87*pet.side,-.83],[0,1.25],[0,-1.28],[.76*pet.side,0]]){
  const rear=first?-1.754:behind;
  const tx=player.x+cs*side-sn*rear,tz=player.z+sn*side+cs*rear;
  if(!clear(player.x,player.z,tx,tz))continue;
  x=tx;z=tz;found=true;
  if(side)pet.side=Math.sign(side);
  break
 }
 if(!found){o.visible=false;return}
 if(far){
  p.set(x,terrain(x,z),z);
  o.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
  pet.zone=active;pet.joined=t;pet.walk=0;o.visible=true
 }
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),amount=Math.min(1-Math.exp(-dt*6.6),10.24*dt/(d||1));
 const px=p.x,pz=p.z;
 let tx=px+dx*amount,tz=pz+dz*amount;
 if(!clear(px,pz,tx,tz)){
  // Aim for the player's last safe point when a desk or pillar gets between us.
  tx=px+(player.x-px)*amount;tz=pz+(player.z-pz)*amount;
  if(!clear(px,pz,tx,tz)){
   tx=px;tz=pz;
   if(d>2.42){
    p.set(x,terrain(x,z),z);pet.joined=t;o.scale.setScalar(.001);return
   }
  }
 }
 p.x=tx;p.z=tz;p.y=terrain(tx,tz);
 const step=Math.hypot(tx-px,tz-pz);
 pet.stride+=step*5.41;pet.walk+=(clamp(step/(Math.max(dt,.001)*2.87),0,1)-pet.walk)*(1-Math.exp(-dt*13));
 const face=pet.walk>.15?Math.atan2(tx-px,tz-pz):Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
 const angle=face-o.rotation.y;
 o.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*7.63));
 const appear=clamp((t-pet.joined)/.47,0,1);
 const landing=Math.sin(appear*PI);
 o.scale.setScalar(Math.max(.001,.796*(1-(1-appear)**3)+.094*landing));
 p.y+=.417*landing;
 pet.footprint.position.y=-.417*landing/o.scale.y+.019;
 pet.animate(t,landing,pet.stride,pet.walk)
}

