'use strict';
// The eyes relax a little more slowly than the ears when tea arrives.
// The second sniff is shorter; a glance back toward the traveller follows.
function makeTrainFox(parent){
 const {root,mesh,rig}=creatureSkin(foxData,'藍圍巾小狐狸','fox');
 if(parent)parent.add(root);
 const {Chest,Neck,Head,Nose,Tail,Tip}=rig;
 const {sin,cos,exp}=Math,{smoothstep,lerp}=T.MathUtils;
 const poseY=Neck.position.y;
 const ears=[rig['Ear.L'],rig['Ear.R']],eyes=[rig['Eye.L'],rig['Eye.R']];
 const lids=[rig['Lid.L'],rig['Lid.R']],lidY=lids.map(lid=>lid.position.y);
 function pose(t,awake=0,tea=10,gaze=0,platform=false){
  const bell=(center,width)=>exp(-(((tea-center)/width)**2));
  const breath=sin(2.06*t+.19*sin(.63*t)),inhale=bell(1.08,.207)+.76*bell(1.72,.137);
  const sniff=smoothstep(tea,.09,.916)*(1-smoothstep(tea,1.93,2.82));
  const glance=bell(3.02,.573),settle=.5+.5*cos(t*.811-.72);
  Chest.scale.set(1+.009*breath,1+.017*breath+.018*inhale,1+.011*breath);
  Neck.position.y=poseY-.046*(1-awake)+.006*breath+.012*inhale;
  Neck.rotation.x=lerp(.082,-.053,awake);
  const turn=lerp(gaze,.343,sniff)*awake;
  Head.rotation.set(
   lerp(platform?.52:.11,-.19,awake)-.082*inhale-.041*settle+.018*breath,
   turn+.036*sin(1.17*t)*awake,
   -.173+.132*awake-.11*glance+.038*cos(t*1.31),'YXZ');
  const slowBlink=Math.max(0,cos(1.49*t-.832+.19*sin(t*.535)))**86;
  const blink=Math.max(slowBlink,.81*bell(2.13,.115));
  for(let i=0;i<2;i++){
   const side=i?1:-1;
   const twitch=Math.max(0,cos((i?1.09:.72)*t+i*1.6))**28;
   ears[i].rotation.set(.11*(1-awake)-.16*twitch-.103*inhale,
    side*(.158*twitch+.071*sniff),side*(.167*twitch-.195*bell(.37+i*.22,.164)+.066*(1-awake)));
   const open=smoothstep(awake,.193+.071*i,.958)*(.886+.091*settle)*(1-blink);
   eyes[i].scale.y=lids[i].scale.y=.137+.863*open;
   lids[i].position.y=lidY[i]-.017*(1-open)
  }
  Nose.scale.set(1+.081*inhale,1+.049*inhale,1+.045*inhale);
  Tail.rotation.x=-.031*breath-.039*sniff;
  Tip.rotation.z=-.038-.042*sin(1.87*t-.653)-.129*bell(.615,.277)-.173*glance
 }
 return {root,mesh,pose}
}
