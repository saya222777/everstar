'use strict';
// Small scenes on the public side of the castle. All parts belong to the
// campus from startup, use no random numbers and cast no moving shadows.
const schoolLife=(()=>{
 const {sin,cos,abs}=Math,sides=[-1,1];
 const blue=0x193453,teal=0x1f697b,cream=0xffe9c0,ink=0x21182c,ochre=0xffae45;
 function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 // Each rigid part follows one bone. A skin keeps the whole articulated
 // figure in one draw, even during the owl's two-joint wing stroke.
 let rig=new Model(),bones=[],indices=[];
 function part(parent,name,x,y,z,build){
  const bone=new T.Bone();bone.name=name;bone.position.set(x,y,z);parent.add(bone);
  const p=bone.getWorldPosition(V()),old=b;
  b=rig;at(p.x,p.y,p.z,0,build);b=old;
  const count=rig.parts.get(base).p.length/3;
  while(indices.length<count*4)indices.push(bones.length,0,0,0);
  bones.push(bone);return bone
 }
 function bind(root,y,radius){
  const geo=rig.finish(root.name,new T.Group(),false).children[0].geometry;
  const weights=new Uint8Array(indices.length);
  for(let i=0;i<weights.length;i+=4)weights[i]=1;
  geo.setAttribute('skinIndex',new T.Uint8BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(geo,base);
  root.add(mesh);root.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=new T.Sphere(V(0,y,0),radius);
  rig=new Model();bones=[];indices=[]
 }
 function rounded(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
  const shape=cached('post-round',()=>new T.SphereGeometry(1,8,5));
  b.emit(Math.max(w,h,d)<.046?ico:shape,matrix(x,y,z,w,h,d,rx,ry,rz),c,base)
 }

 // The post owl banks on the bends and passes low over the letter box.
 const owl=group(scene,'信使夜梟');
 const brown=0x884530,rust=0xc47943,coffee=0x4b2935,wheat=0xf5cc8f;
 const flight=new T.CatmullRomCurve3([
  [-12,7.4,20],[-5,5.8,22],[-1.36,4.38,25.5],[.12,3.13,29.8],
  [1.46,2.47,33],[2.62,3.22,38.46],[7.4,4.62,43],[16,4.23,43.5],
  [24.4,3.8,37],[25,5.1,27],[20,6.3,19],[10,7.1,15.65],[0,8.31,15],
  [-12,8.4,14.7],[-23,8,16.1],[-30,5.36,24],[-27,2.9,33],[-18,5.26,28]
 ].map(v=>V(...v)),true);
 const ahead=V(),behind=V(),dir=V(),wings=[];
 part(owl,'栗羽與松綠圍巾',0,0,0,()=>{
  rounded(0,0,-.046,.207,.188,.343,brown);
  rounded(0,-.037,.036,.186,.165,.269,cream);
  for(const s of sides){
   for(let j=0;j<3;j++)rounded(.127*s,-.121,.091-j*.092,.024,.026,.039,rust);
   beam(.076*s,-.119,-.033,.073*s,-.217,.012,.032,ochre,base,6,.026);
   for(let j=-1;j<=1;j++)beam(.073*s+j*.025,-.213,.008,.073*s+j*.031,-.243,.065,.016,ochre,base,5,.008)
  }
  cyl(0,.022,.189,.215,.211,.083,teal,base,16,.75);
  cyl(0,.013,.2,.217,.217,.016,lightGold,base,16,.75);
  box(0,-.125,.318,.074,.074,.024,ochre,base,0,.42,.785)
 });
 const head=part(owl,'奶油色面盤',0,.109,.226,()=>{
  rounded(0,0,0,.235,.207,.198,rust);
  for(const s of sides){
   beam(.125*s,.117,-.025,.207*s,.233,-.097,.076,brown,base,6,.005);
   rounded(.089*s,-.012,.12,.133,.148,.087,cream);
   rounded(.093*s,.006,.19,.075,.082,.031,coffee);
   rounded(.093*s,.006,.206,.063,.069,.023,ochre);
   rounded(.089*s,.007,.222,.047,.053,.018,ink);
   rounded(.089*s-.014,.029,.238,.015,.016,.005,0xffffff);
   rounded(.156*s,-.056,.188,.033,.012,.01,0xeb8c67);
   beam(.011*s,.119,.179,.178*s,.152,.088,.023,brown,base,5,.004)
  }
  beam(0,-.01,.216,0,-.083,.246,.038,ochre,base,7,.003);
  rounded(0,.154,.1,.028,.026,.036,cream)
 });
 const post=part(owl,'緘印信封',0,-.222,.013,()=>{
  box(0,-.104,0,.363,.213,.022,cream);
  for(const s of sides)beam(s*.181,0,.013,0,-.112,.013,.007,0xb26543,base,4);
  cyl(0,-.113,.018,.04,.04,.022,0xaf2930,base,9,PI/2);
  box(0,-.112,.03,.029,.029,.005,lightGold,base,0,0,PI/4)
 });
 const tail=part(owl,'扇尾',0,.002,-.261,()=>{
  for(let i=-2;i<=2;i++){
   const a=i*.212;
   rounded(-.118*sin(a),0,-.118*cos(a),.061,.024,.192-abs(i)*.021,i%2?brown:coffee,a);
   rounded(-.197*sin(a),.003,-.197*cos(a),.046,.023,.028,wheat,a)
  }
 });
 // Two pivots per wing. Broader overlapping secondaries support the body,
 // while independently tapered primaries bend back in the recovery stroke.
 for(const s of sides){
  const arm=part(owl,'覆羽',s*.129,.055,.009,()=>{
   rounded(s*.204,0,0,.273,.061,.168,rust);
   for(let j=0;j<5;j++){
    const x=.034+j*.085;
    rounded(s*x,0,-.078,.075,.036,.221-j*.009,j%2?coffee:brown,-s*.19);
    rounded(s*x,.018,-.008,.082,.043,.164,j%2?rust:brown,-s*.19);
    rounded(s*(x+.014),.013,-.216+j*.01,.062,.025,.023,wheat,-s*.19)
   }
  });
  const hand=part(arm,'初級飛羽',s*.379,0,.032,()=>{
   for(let i=0;i<7;i++){
    const a=.034+.192*i,w=.609-.05*i;
    rounded(s*w*.42,0,-w*.42*sin(a),w*.564,.024,.065,i%2?brown:coffee,s*a);
    rounded(s*w*.42,.014,-w*.42*sin(a),w*.28,.023,.047,i%2?rust:brown,s*a);
    rounded(s*w*(.42+.443*cos(a)),.001,-.863*w*sin(a),w*.056,.016,.037,wheat,s*a)
   }
   rounded(s*.087,.02,-.039,.189,.045,.155,rust,s*.41)
  });
  wings.push({s,arm,hand})
 }
 bind(owl,0,1.4);
 function deliver(t){
  const u=(t/26+.019)%1;
  flight.getPointAt(u,owl.position);
  flight.getPointAt((u+.009)%1,ahead);
  flight.getPointAt((u+.991)%1,behind);
  const az=Math.atan2(ahead.x-owl.position.x,ahead.z-owl.position.z);
  const turn=az-Math.atan2(owl.position.x-behind.x,owl.position.z-behind.z);
  dir.subVectors(ahead,behind).normalize();
  const bank=-clamp(1.84*sin(turn),-.68,.68),pitch=-Math.asin(dir.y);
  const beat=16.4*t+.26*sin(2.1*t),lift=.5+.5*sin(1.18*t-.24);
  const flap=.09+.91*lift*lift*(3-2*lift);
  owl.position.y-=.043*flap*sin(beat-.45);
  owl.rotation.set(pitch,Math.atan2(dir.x,dir.z),bank,'YXZ');
  head.rotation.set(-.8*pitch+.038*sin(beat),.092*sin(t*1.57)+.21*sin(turn),-.8*bank);
  post.rotation.set(.58-pitch+.13*sin(t*7.6),.083*sin(t*6),-.78*bank+.078*sin(beat-.74));
  tail.rotation.set(.11+pitch*.46+.12*flap*sin(beat-1.03),.33*bank,0);
  for(const {s,arm,hand} of wings){
   arm.rotation.z=s*(.113+flap*.67*sin(beat));
   arm.rotation.x=.106*flap*cos(beat);
   hand.rotation.y=s*(.103+.24*flap*cos(beat));
   hand.rotation.z=s*(-.19+.37*flap*sin(beat-1.42))
  }
 }

 // A late reader carries a brass lamp across the eastern high gallery.
 const walker=group(scene,'迴廊夜讀生'),feet=[];
 const coat=part(walker,'翻領斗篷',0,0,0,()=>{
  cyl(0,.891,0,.218,.397,1.028,blue,base,10);
  cyl(0,.433,0,.384,.398,.048,lightGold,base,10);
  cyl(0,1.269,0,.186,.335,.308,teal,base,10);
  rounded(0,1.586,.037,.221,.247,.213,0xf3b984);
  rounded(0,1.649,-.06,.245,.281,.229,coffee);
  for(const s of sides){
   rounded(s*.082,1.613,.229,.016,.033,.019,ink);
   rounded(s*.184,1.606,.123,.053,.171,.083,coffee)
  }
  cyl(0,1.393,0,.249,.263,.122,0xb73939);
  beam(0,1.372,-.194,0,1.319,-.62,.056,0xb73939,base,5,.029);
  cyl(0,1.788,0,.456,.481,.052,ink,base,12,0,0,.067);
  cyl(0,1.959,0,.107,.297,.347,blue,base,10);
  cyl(0,1.852,0,.252,.297,.082,0xab3533,base,10);
  beam(0,2.084,0,0,2.143,-.229,.123,blue,base,9,.005);
  rounded(0,2.143,-.229,.033,.047,.035,lightGold);
  beam(.214,1.293,0,.298,1.222,.481,.106,blue,base,7,.124);
  rounded(.302,1.22,.513,.067,.066,.079,0xf3b984);
  beam(-.218,1.261,-.026,-.307,.918,.155,.09,blue,base,7,.107);
  box(-.299,1.03,.163,.11,.312,.274,0x8a3631,base,0,.2);
  box(-.299,1.042,.171,.081,.306,.239,cream,base,0,.2)
 });
 for(const s of sides){
  const boot=part(walker,'小皮靴',s*.133,.738,0,()=>{
   cyl(0,-.297,0,.094,.079,.615,ink,base,7);
   rounded(0,-.643,.056,.093,.097,.169,coffee)
  });
  feet.push({s,boot})
 }
 const lamp=part(coat,'晚歸提燈',.305,1.208,.51,()=>{
  ring(0,-.067,0,.07,.012,golden,base,0,PI/2,0,12);
  cyl(0,-.17,0,.031,.161,.089,golden,base,6);
  cyl(0,-.476,0,.134,.091,.047,golden,base,6)
 });
 bind(walker,1.08,1.42);
 batch('紙燈',()=>cyl(0,-.333,0,.127,.111,.241,0xfff5bc,unlit,6),lamp,false);
 const aura=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffb75a,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 lamp.add(aura);aura.position.y=-.322;aura.scale.setScalar(1.79);
 function walkGallery(t){
  const phase=t%48;
  walker.visible=phase<13||phase>=24&&phase<37;
  if(!walker.visible)return;
  const dir=phase<24?1:-1,sec=phase%24;
  walker.position.set(21+dir*14*(sec/13-.5),19.5,-16.5);
  walker.rotation.y=dir*PI/2;
  const step=sin(sec*5.53),swing=cos(sec*5.53);
  for(const {boot,s} of feet){
   const angle=.342*s*step;
   boot.rotation.x=angle;
   // Keep the planted sole level with the walk while the other foot rises.
   boot.position.y=.643*cos(angle)+.056*sin(angle)+.094+.084*Math.max(0,-s*swing)
  }
  coat.position.y=.037*swing*swing;
  lamp.rotation.x=-.218*sin(sec*5.53-.39);
  aura.material.opacity=.45+.13*sin(t*8.3)+.3*moonlight
 }

 // A single inharmonic strike on the local hour. Respect the existing music
 // switch and never play a missed strike when returning from another district.
 const score=document.getElementById('score');
 function nextHour(){
  const then=new Date();
  then.setHours(then.getHours()+1,0,0,0);return then.getTime()
 }
 let next=nextHour();
 function chime(){
  const now=Date.now();if(now<next)return;
  const late=now-next;next=nextHour();
  if(late>1500||score.paused||score.muted||!score.volume||document.hidden||!window.AudioContext)return;
  let audio;
  try{audio=new AudioContext()}catch{return}
  if(audio.state!=='running'){audio.close();return}
  const volume=audio.createGain();volume.connect(audio.destination);
  const start=audio.currentTime;
  const distance=Math.hypot(camera.position.x+22,camera.position.z+20);
  const level=.17/(1+distance/56);
  function sync(){
   volume.gain.value=score.paused||score.muted||document.hidden||active!==campus?0:level*score.volume
  }
  sync();
  score.addEventListener('volumechange',sync);
  score.addEventListener('pause',sync);
  score.addEventListener('timeupdate',sync);
  document.addEventListener('visibilitychange',sync);
  const partials=[[265,1,4.8],[527,.71,3.5],[639,.28,2.6],[1062,.33,1.48],[1383,.14,.68]];
  for(const [hz,amp,duration] of partials){
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.frequency.value=hz;osc.connect(gain);gain.connect(volume);
   gain.gain.setValueAtTime(0,start);
   gain.gain.linearRampToValueAtTime(amp,start+.014);
   gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   osc.start(start);osc.stop(start+duration)
  }
  setTimeout(()=>{
   score.removeEventListener('volumechange',sync);
   score.removeEventListener('pause',sync);
   score.removeEventListener('timeupdate',sync);
   document.removeEventListener('visibilitychange',sync);
   audio.close()
  },5100)
 }
 return function schoolLife(t){deliver(t);walkGallery(t);chime()}
})();
