'use strict';
// The feet follow the local terrain. Only the vertical offset is shared with
// companions, so a jump cannot move a player through a railing or a locked gate.
const playerJump=(()=>{
 const gravity=18.4,launch=6.2;
 let height=0,velocity=0,landing=0,ring=null,age=0;
 function pulse(x,y,z,down){
  if(!ring){
   const map=paint(256,256,c=>{
    c.lineWidth=2;c.strokeStyle='#ffde91';
    for(const r of [88,99]){
     c.beginPath();c.arc(128,128,r,0,TAU);c.stroke();c.setLineDash([2,6])
    }
    for(let i=0;i<12;i++){
     const a=i*TAU/12;
     compassStar(c,128+99*Math.cos(a),128+99*Math.sin(a),i%3?6:15,4,'#ffefc2',.25)
    }
   });
   ring=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
   ring.rotation.x=-PI/2;ring.name='起落星環';scene.add(ring)
  }
  age=down?.09:0;ring.visible=!first;ring.position.set(x,y+.052,z);
  ring.scale.setScalar(.65);ring.material.opacity=.9
 }
 function start(){
  if(velocity||height||riding||showScene||!el('atlas').hidden||document.querySelector('dialog[open]'))return;
  bridgeRest.stand();velocity=launch;landing=0;
  pulse(player.x,terrain(player.x,player.z),player.z,false)
 }
 function reset(){
  player.y-=height;velocity=height=landing=0;
  contact.material.opacity=1;contact.scale.setScalar(1);
  if(ring)ring.visible=false
 }
 function tick(dt,ground){
  if(ring?.visible){
   age+=dt;
   const u=Math.min(1,age/.46);
   ring.visible=!first&&u<1;ring.scale.setScalar(.65+1.47*(1-(1-u)**2));
   ring.material.opacity=.9*(1-u)
  }
  landing=Math.max(0,landing-dt);
  if(!velocity&&!height)return;
  let next=height+(velocity-gravity*dt*.5)*dt;
  velocity-=gravity*dt;
  // Keep the head underneath low ceilings without disabling ground blockers.
  const head=ground+(elixirClass.isCat()?1.07:2.06);
  if(next>height&&blocked(player.x,player.z,head+next,.17,true)){
   next=height;velocity=0
  }
  height=Math.max(0,next);
  if(!height&&velocity<=0){
   velocity=0;landing=.16;
   pulse(player.x,ground,player.z,true)
  }
  contact.material.opacity=1-height*.55;
  contact.scale.setScalar(1-height*.19)
 }
 return {start,reset,tick,get height(){return height},get air(){return Math.sqrt(height/1.1)},
  get compress(){return .083*Math.sin(PI*landing/.16)}}
})();
