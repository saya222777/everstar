'use strict';
// The eyes relax a little more slowly than the ears when tea arrives.
// The second sniff is shorter; a glance back toward the traveller follows.
function makeTrainFox(parent){
 const root=new T.Group(),wake={value:0};
 const star=companionStar(root,0,.46,0,.54);
 const openness=new T.Vector2(0,0);
 const passenger=mountCompanion('BlueFox',root,star,model=>{
  installCompanionPortrait(model,'BlueFox',{foxOpen:{value:openness},foxWake:wake})
 });
 passenger.root.userData.eyes=openness;
 passenger.root.scale.setScalar(1.025);
 if(parent)parent.add(root);
 const {exp}=Math,{smoothstep,lerp}=T.MathUtils;
 // Sample the independent six-second loop first. Tea, sleep and the
 // traveller's position then steer the ears, head and tail in local space.
 function ride(t,awake,tea,gaze,platform){
  passenger.root.position.set(platform?0:.071,0,platform?0:.106);
  passenger.pose(t);wake.value=awake;
  const r=passenger.rig;
  const bell=(center,width)=>exp(-(((tea-center)/width)**2));
  const sniff=smoothstep(tea,.09,.916)*(1-smoothstep(tea,1.93,2.82));
  const inhale=bell(1.08,.207)+.76*bell(1.72,.137);
  const glance=bell(3.02,.573),sleep=1-awake;
  r.Chest.scale.y+=.015*inhale;
  r.Neck.position.y+=.012*inhale-.029*sleep;
  r.Neck.rotateX(.05-.08*awake);
  const turn=lerp(gaze*.779,.284,sniff)*awake;
  const tilt=lerp(platform?.311:.153,-.143,awake)-.04*inhale;
  const roll=.034-.078*sleep-.093*glance;
  const authored=r.Head.rotation;
  r.Head.rotation.set(tilt+authored.x*(.4+.6*awake),turn+.46*awake*authored.y,
    roll+.68*authored.z,'YXZ');
  r.Nose.scale.multiplyScalar(1+.052*inhale);
  r.Smile.scale.y*=1-.27*sleep;
  r.Tail.rotateX(-.027*sniff);
  r.Tip.rotateZ(-.101*bell(.615,.277)-.123*glance);
  for(let i=0;i<2;i++){
   const tag=i?'R':'L',side=i?1:-1;
   const ear=r['Ear.'+tag],eye=r['Eye.'+tag],lid=r['Lid.'+tag];
   ear.rotateX(.066*sleep-.065*inhale);
   ear.rotateZ(side*(.084*sleep-.196*bell(.37+i*.22,.164)));
   const blink=clamp((1-eye.scale.y)/.635,0,1)*(1-.93*sniff);
   const open=smoothstep(awake,.18+.069*i,.946)*(1-Math.max(blink,.86*bell(2.13,.115)));
   openness.setComponent(i,open);
   // The sampled scale sets the blink timing. Let the surface close the
   // lids once, without also compressing the eye sockets and white cheeks.
   eye.scale.y=lid.scale.y=1
  }
 }
 function pose(t,awake=0,tea=10,gaze=0,platform=false){
  if(passenger.ready)return ride(t,awake,tea,gaze,platform);
  star.position.y=.46+.038*Math.sin(t*2)+.07*awake
 }
 return {root,pose}
}
