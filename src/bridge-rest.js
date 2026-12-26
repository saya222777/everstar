'use strict';
// Each bench has three places. Dismount on the dry side of the seat before
// collision or a jump is evaluated. A saved copy also resumes in this aisle.
const bridgeRest=(()=>{
 let seated=false,occupied=()=>false;
 const aisle=()=>Math.sign(player.x)*5.235;
 function stand(){
  if(!seated)return;
  seated=false;player.x=aisle();speed.setScalar(0);run=0
 }
 function sit(s){
  if(playerJump.height||riding)return;
  if(elixirClass.isCat()){tell('變回旅人，就能坐上湖畔長椅。');return}
  const x=6.05*s;
  const z=[31,29.86,32.14].sort((a,b)=>Math.abs(a-player.z)-Math.abs(b-player.z))
   .find(v=>!occupied(x,v));
  if(z===undefined){tell('這邊坐滿了，橋的另一側還有一張長椅。');return}
  stop();clearTrail();first=false;seated=true;run=phase=0;
  player.set(x,terrain(x,z),z);faceTraveller(actor,-s*PI/2);
  yaw=s*1.108;pitch=.145;lastMap=-1
 }
 function mount(api){
  for(const s of [-1,1])api.action({x:s*5.36,z:31,r:2.15,y:-.24,rest:true,
   label:()=>seated&&s*player.x>0?'起身':s<0?'坐下看湖畔郵舟':'坐下聽東岸的風',
   run(){if(seated)stand();else sit(s)}
  })
 }
 return {mount,stand,aisle,get seated(){return seated},setOccupancy(fn){occupied=fn},
  moveAside(){const s=Math.sign(player.x);stand();sit(s)}}
})();
