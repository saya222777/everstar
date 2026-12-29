'use strict';
// The crown is present in the traveller hierarchy from startup. The two
// wardrobe mirrors can then map joints without rebuilding any copies.
const hasSunCrown=()=>!!journal.state['solarium/feather'];
const sunCrown=(()=>{
 const gold=0xffbb42,glint=0xffe397,gem=0x86fff6,marine=0x0c5769;
 const c=batch('曙金冠',()=>{
  ring(0,1.998,0,.347,.018,gold,base,PI/2);
  ring(0,2.047,0,.343,.011,glint,unlit,PI/2);
  for(let i=0;i<12;i++)at(0,0,0,i*TAU/12,()=>{
   box(0,2.022,.339,.139,.053,.023,marine,base);
   box(0,2.044,.352,.064,.065,.03,gold,base,0,0,PI/4);
   orb(0,2.044,.373,.02,.034,.02,gem,unlit,1)
  });
  for(const s of [-1,1]){
   at(0,0,0,s>0?0:PI,()=>{
    ring(0,2.099,.379,.102,.012,glint,unlit,0,0,0,24);
    cyl(0,2.099,.379,.081,.083,.033,0xff8537,unlit,24,PI/2);
    for(let i=0;i<9;i++)at(0,2.099,.381,0,()=>beam(0,.122,0,0,i%2?.152:.184,0,.018,gold,base,5,.003),1,0,(i-4)*.347)
   });
   for(let j=0;j<6;j++){
    const px=.313+j*.016,y=2.119+.071*j;
    beam(.298*s,2.038,0,s*(.595-j*.032),y,.016,.032,glint,base,6,.007);
    beam(s*px,2.032+.027*j,.006,s*(.558-j*.031),y-.017,.016,.033,j%2?marine:gold,base,6,.006)
   }
  }
 },body,false);
 c.visible=hasSunCrown()&&journal.state.crown!==false;
 return c
})();
function toggleCrown(){
 if(!hasSunCrown()){tell('讓沉鐘安靜下來。金門的那端，有一隻太陽神鳥。');return}
 journal.state.crown=!sunCrown.visible;saveJournal();sunCrown.visible=!!journal.state.crown;
 tell(sunCrown.visible?'曙金冠亮起了。':'曙金冠收進了行囊。')
}
function buildSundancer(api,perch,open){
 const {cos,sin}=Math,{smoothstep}=T.MathUtils,bird=buildSunbird(scene),obj=bird.root;
 // Leave the sundial clear once the talons have lifted.
 const contactShade=aoMat.clone();
 const feet=batch('日羽・棲所',()=>{
  for(const s of [-1,1])plane(.744*s,.008,.162,1.54,1.554,0xffffff,contactShade,0,-PI/2);
  for(const [x,z] of [[-1.09,.437],[-.697,.601],[.49,.604],[.965,.564]])
   plane(x,.008,z-.071,.39,.45,0xffffff,contactShade,0,-PI/2)
 },scene,false);
 feet.position.copy(perch);
 function footfall(){
  const lift=obj.position.y-perch.y;
  feet.visible=lift<.92;feet.rotation.y=obj.rotation.y;
  contactShade.opacity=.82*(1-smoothstep(lift,0,.92))
 }
 const stream=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),294);
 scene.add(stream);stream.frustumCulled=false;stream.visible=false;
 const tailPoints=Array.from({length:100},()=>V());
 const crowns=new T.Group();crowns.name='金翎・翼尖光芒';scene.add(crowns);crowns.visible=false;
 const wisps=[];
 for(const s of [-1,1]){
  const flare=new T.Sprite(new T.SpriteMaterial({color:0xffc252,map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.73}));
  flare.scale.setScalar(4.378);crowns.add(flare);wisps.push(flare)
 }
 // Flight stations are in seconds. Cubic interpolation keeps the camera
 // independent of frame rate and slows the last descent onto the plinth.
 const frames=[
  [0,0,5.384,-25.697,.132,.743,12.74,42],
  [1.77,0,9.741,-22.62,-.667,1.157,15,46],
  [4.78,.146,11.851,-6.821,-1.416,1.578,17.416,48],
  [7.12,1.47,12.542,12.126,-2.762,4.468,17.339,53],
  [10.31,-12.85,14.056,34.66,-3.812,7.351,18.137,52],
  [13.82,-37.87,19.414,33.168,-4.812,4.509,16.163,53],
  [17.57,-45.144,26.224,2.163,-5.996,2.182,16.437,46],
  [21.94,-34.28,26.247,-37.671,-6.497,6.311,19.784,57],
  [25.32,-12.12,33.081,-63.206,-6.816,5.134,17.928,51],
  [28.64,18.683,39.273,-58.552,-7.832,4.53,19.179,53],
  [31.54,38.752,34.131,-37.26,-8.737,4.128,17.151,52],
  [34.88,41.4,24.863,-9.47,-9.896,6.448,17.32,53],
  [37.68,27.91,16.84,11.267,-10.516,2.895,16.643,46],
  [40.49,8.743,14.299,5.4,-11.888,-.76,17.49,53],
  [42.89,2.29,13.69,-13.15,-12.878,.719,16.54,54],
  [45.13,0,11.16,-24.73,-13.073,1.69,14.256,48],
  [47.47,0,5.384,-25.697,-12.84,.784,11.997,42]
 ];
 const duration=frames.at(-1)[0];
 function sample(t){
  let j=0;
  while(j<frames.length-2&&frames[j+1][0]<t)j++;
  const a=frames[Math.max(j-1,0)],b=frames[j],c=frames[j+1],d=frames[Math.min(j+2,frames.length-1)];
  const f=clamp((t-b[0])/(c[0]-b[0]),0,1);
  return b.map((v,i)=>v+.5*f*(c[i]-a[i]+f*(2*a[i]-5*v+4*c[i]-d[i]+f*(3*(v-c[i])+d[i]-a[i]))))
 }
 const skyPoint=t=>{const p=sample(t);return V(p[1],p[2],p[3])};
 const easing=f=>{const t=clamp(f,0,1);return t*t*(3-2*t)};
 let flight=false,trailIdx=0,head=0,restYaw=0,focus=0,turn=0,returnView=false;
 // The temple clock keeps running across takeoff and landing. Ride age
 // starts at zero on each departure, which would rewind the indices.
 let templeTime=0;
 const rest=(t)=>{
  const x=player.x,z=player.z-perch.z;
  // Stand still by the plinth and the falcon inclines its head to meet
  // your gaze. The wings stay clear of the sun gate throughout the turn.
  focus=(1-smoothstep(Math.hypot(x,z),4.2,9.28))*smoothstep(z,-.5,1.417);
  const angle=clamp(Math.atan2(x,Math.max(.1,z)),-1.053,1.053);
  restYaw=.091*sin(t*.52)*(1-.784*focus)+.196*focus*angle;
  turn=angle-restYaw;
  obj.position.copy(perch);obj.rotation.set(0,restYaw,0);bird.animate(t,0,turn,focus);footfall()
 };
 rest(0);
 function frame(age,dt,ride){
  actor.visible=contact.visible=false;
  const u=sample(age),k=easing(age/1.321)*easing((duration-age)/1.93);
  const pos=V(u[1],u[2],u[3]),ahead=skyPoint(age+.313).sub(skyPoint(age-.313));
  const a=Math.atan2(ahead.x,ahead.z);
  const dir=V(sin(a),0,cos(a)),right=V(cos(a),0,-sin(a));
  // Banking is derived from path curvature. Turn back to the player on landing.
  const y=skyPoint(age+.76).sub(pos).dot(right),roll=-clamp(y*.38,-.462,.462);
  const heading=age<=42.58?a:(a>0?a-TAU:a)*(1-easing((age-42.58)/2.59));
  obj.rotation.set(-Math.atan2(ahead.y,Math.max(1.937,Math.hypot(ahead.x,ahead.z)))*.443*k,heading+restYaw*(1-k),roll*k,'YXZ');
  obj.position.copy(pos);
  if(obj.userData.sunbird==='classic')obj.position.y+=.096*sin(age*4.451)*k;
  footfall();
  // Coast over the far bank and on the long descent after the high turn.
  // Use flight time so seeking and the two cameras see the same wing pose.
  const glide=smoothstep(age,17.46,18.82)-smoothstep(age,20.59,21.78)
             +smoothstep(age,28.73,30.42)-smoothstep(age,34.81,36.12);
  bird.animate(age,k,turn,focus*(1-k),glide,templeTime);obj.updateMatrixWorld();
  const view=u[4]-(yaw-ride.yaw);
  if(first){
   dir.set(sin(heading),0,cos(heading));
   camera.position.copy(pos).addScaledVector(dir,3.35).add(V(0,3.28,0));
   dir.applyAxisAngle(up,ride.yaw-yaw);
   camera.lookAt(camera.position.clone().addScaledVector(dir,25).add(V(0,clamp((ride.pitch-pitch)*25,-19,19)-4.67,0)))
  }else{
   const portrait=clamp((1.16-camera.aspect)/.72,0,1);
   // On a narrow screen the widest silhouette appears just before the
   // talons leave the plinth. Give that first and last stroke more room.
   const nearPerch=easing((3.417-Math.min(age,duration-age))/1.83);
   const reach=(u[6]*(1+(.63+.34*nearPerch)*portrait)+.773)*Math.max(1,.462/camera.aspect);
   const eye=V(sin(view)*reach,u[5]+clamp((pitch-ride.pitch)*8,-5.412,11.7),cos(view)*reach);
   const focus=pos.clone().add(V(0,2.821+.307*k,0));
   camera.position.copy(eye).add(focus);
   if(camera.position.z< -30&&camera.position.y<25&&Math.abs(camera.position.x)<25){
    camera.position.z=-29.981
   }
   camera.lookAt(focus)
  }
  camera.fov=first?72:u[7]+3.71+clamp((1.63-camera.aspect)*22,0,20);camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  crowns.visible=stream.visible=age>1.087&&age<duration-.96;
  if(!stream.visible)return;
  const a0=age*4.451;
  const p1=bird.tip(-1),p2=bird.tip(1);
  const size=k*(.72+.26*cos(a0));
  for(let i=0;i<2;i++){
   const f=wisps[i];f.position.copy(i?p2:p1);f.scale.setScalar(size*3.133)
  }
  tailPoints[head*2].copy(p1);tailPoints[head*2+1].copy(p2);
  head=(head+1)%50;trailIdx=Math.min(50,trailIdx+1);
  let count=0;
  for(let j=0;j<trailIdx;j++){
   const u=(head+49-j)%50,f=j/50;
   for(let i=0;i<2;i++){
    const v=tailPoints[u*2+i],r=.114*(1-f)*k;
    for(let m=0;m<3;m++){
     const q=16.49*u+4.67*m,w=r*(1-.23*m);
     stream.setMatrixAt(count,matrix(v.x+f*m*sin(q),v.y-f*.53+f*m*cos(q),v.z+f*m*cos(q*.733),w,w*1.65,w,age,q,i));
     stream.setColorAt(count++,tint([0xffe582,0xff994b,0xffefd2][m]));
     if(count===294)break
    }
    if(count===294)break
   }
   if(count===294)break
  }
  stream.count=count;stream.instanceMatrix.needsUpdate=stream.instanceColor.needsUpdate=true
 }
 api.action({x:0,z:perch.z,r:5.52,y:11.621,bird:true,enabled:open,done:hasSunCrown,
  label:()=>hasSunCrown()?'與金翎再飛一次':'和太陽神鳥金翎一起飛',run(){
   if(!open()||flight)return;
   flight=true;trailIdx=head=0;returnView=first;first=false;
   if(!hasSunCrown()){api.set('feather',true);sunCrown.visible=true;journal.state.crown=true;saveJournal()}
   api.ride({name:'金翎　·　掠過日蝕',title:'日輪之翼',duration,frame,
    controls:'拖曳環顧　·　V 鳥瞰　·　Q 明信片　·　Esc 降落',
    farewell:'金翎把曙金冠留給了你。按 U 可隨時戴上或收起。',
    end(){
     flight=false;first=returnView;stream.visible=crowns.visible=false;rest(templeTime);
     if(riding?.age<duration)tell('已回到神殿。按 U 可以戴上或收起曙金冠。')
    }
   })
  }
 });
 return t=>{templeTime=t;if(!flight)rest(t)}
}
