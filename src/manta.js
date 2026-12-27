'use strict';
// 晶潮鰩 · A travelling wave moves out through the leading spars. A second,
// delayed wave lets each trailing edge cup on the downstroke and unfurl again.
function makeCrystalRay(){
 const {root,mesh,rig}=creatureSkin(mantaData,'晶潮鰩','manta');
 const tail=Array.from({length:12},(_,i)=>rig['Tail.'+i]);
 const fins=['L','R'].map((id,i)=>({
  s:i?1:-1,curl:rig['Curl.'+id],tip:rig['Tip.'+id],eye:rig['Lid.'+id],
  ribs:Array.from({length:7},(_,j)=>[rig['Wing.'+id+'.'+j],rig['Silk.'+id+'.'+j]])
 }));
 function pose(t,near=0,response=0,turn=0){
  const stroke=t*1.67+.22*Math.sin(.81*t),breath=Math.sin(t*1.52-.64);
  const pulse=Math.max(0,Math.cos(t*.975+.39*Math.sin(t*.66)));
  const blink=Math.max(Math.pow(pulse,152),Math.pow(response,9));
  rig.Keel.rotation.set(.032*breath,turn*.15,.017*Math.sin(t*.93));
  rig.Crown.rotation.set(.014*breath+.055*near+.163*response,.28*turn,-.084*response);
  rig.Gill.scale.y=1+.041*breath;
  for(const {s,curl,tip,eye,ribs} of fins){
   const phase=stroke-s*.108;
   // The eye sits on a sloped cheek. Keep the brow and gold lower rim
   // separated during the greeting rather than folding them into the head.
   eye.scale.y=1-.60*blink;
   eye.rotation.x=-.28*blink;
   curl.rotation.set(.069*Math.cos(phase)+.184*response,.046*s*Math.sin(phase),s*(.065*breath+.162*response));
   tip.rotation.z=s*(.12*Math.cos(phase-1.21)-.24*response);
   for(let i=0;i<ribs.length;i++){
    const [spar,silk]=ribs[i],u=i/6,a=phase-2.54*u;
    const bend=(.158-.043*near)*Math.sin(a)-.048-.038*u+.063*response;
    spar.rotation.set(.029*Math.sin(a-.89),s*.026*Math.cos(a),s*bend+turn*.046);
    silk.rotation.x=.335*Math.sin(a-1.37)+.09;
    silk.rotation.z=s*.079*Math.cos(a-1.1)
   }
  }
  for(let i=0;i<tail.length;i++){
   const q=stroke*.89-i*.51-.7;
   tail[i].rotation.set(.088*Math.sin(q)-.004,.112*Math.cos(q)-turn*.056+.043,.036*Math.sin(q-.83))
  }
 }
 return {root,mesh,pose,tail}
}
