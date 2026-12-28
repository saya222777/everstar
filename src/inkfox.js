'use strict';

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
  inkFriend.walk=0;inkFriend.side=1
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
  pet.zone=active;pet.joined=t;pet.walk=0;pet.leapt=-1;pet.airborne=false;o.visible=true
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
 pet.walk+=(clamp(step/(Math.max(dt,.001)*2.87),0,1)-pet.walk)*(1-Math.exp(-dt*13));
 const face=pet.walk>.15&&step>.00001?Math.atan2(tx-px,tz-pz):Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
 const angle=face-o.rotation.y;
 const turn=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*7.63));
 o.rotation.y+=turn;
 // Watch for takeoff once. The fox crouches for a beat before copying the
 // reader, so its short arc still fits between consecutive player jumps.
 const age=t-pet.joined,appear=clamp(age/.47,0,1),airborne=playerJump.height>0;
 if(airborne&&!pet.airborne&&age>=.47)pet.leapt=t;
 pet.airborne=airborne;
 const joining=appear<1,elapsed=t-pet.leapt;
 const phase=joining?appear:clamp((elapsed-.075)/.523,0,1);
 const jump=4*phase*(1-phase),height=(joining?.417:.683)*jump;
 const dip=joining?0:Math.sin(PI*clamp(elapsed/.075,0,1));
 const settle=Math.sin(PI*clamp(Math.min(age-.47,elapsed-.598)/.131,0,1));
 o.scale.setScalar(Math.max(.001,.796*(1-(1-appear)**3)+(joining?.094*jump:0)));
 p.y+=height;
 pet.footprint.position.y=-height/o.scale.y+.019;
 pet.footprint.scale.setScalar(1-.38*jump);
 pet.animate(t,jump,tx-px,tz-pz,turn,dt,phase,dip+.85*settle)
}

