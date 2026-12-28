'use strict';
// Only the pink fabric, paw pads and ear linings take the quilt colour.
// Mask in bind space so a head tilt never moves the dye onto the cheeks.
function makeCotton(x,z,thread){
 const {root,mesh,rig}=creatureSkin(cottonData,'星縫玩偶・小棉球','plush');
 scene.add(root);
 const mat=mesh.material,finish=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>'plush-embroidery';
 mat.onBeforeCompile=(shader,renderer)=>{
  finish.call(mat,shader,renderer);
  shader.uniforms.cottonThread={value:thread};
  shader.vertexShader='varying float cottonBand;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   cottonBand=1.-smoothstep(.421,.452,position.y)+smoothstep(.61,.647,position.y);`);
  shader.fragmentShader='varying float cottonBand;\nuniform vec3 cottonThread;\n'+
   shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 wool=diffuseColor.rgb;
    float saturation=1.-wool.g/max(.01,wool.r);
    float pink=smoothstep(.32,.50,saturation)*smoothstep(.33,.62,wool.b/max(.01,wool.g));
    vec3 dyed=mix(cottonThread,vec3(1.),.36*(1.-smoothstep(.49,.81,saturation)))*wool.r;
    diffuseColor.rgb=mix(wool,dyed,cottonBand*pink);`)
 };
 const {Chest,Head}=rig,{sin,cos,max}=Math;
 const sides=['L','R'].map(s=>({
  ear:rig['Ear.'+s],tip:rig['Tip.'+s],eye:rig['Eye.'+s],lid:rig['Lid.'+s],
  hand:rig['Hand.'+s],foot:rig['Foot.'+s],lidY:rig['Lid.'+s].position.y
 }));
 root.rotation.y=PI/2-.196;
 return (t,pulse)=>{
  // Tuck into the quilt, lift, then land. The ear tips follow the base a
  // fraction of a beat later, like loose stuffing in a hand-sewn toy.
  const u=clamp((pulse-.174)/.47,0,1),jump=4*u*(1-u);
  const tuck=max(0,1-((pulse-.14)/.14)**2)**2;
  const squash=max(0,1-((pulse-.696)/.125)**2)**2;
  const rebound=max(0,1-((pulse-.846)/.127)**2)**2;
  const press=.074*tuck+.083*squash-.024*rebound;
  const breath=sin(2.13*t+.21*sin(.716*t));
  const tilt=sin(t*1.58+.37*cos(.602*t)),nod=sin(u*TAU)*jump;
  root.position.set(x,1.181+.299*jump,z);
  root.rotation.z=-.01+.07*nod;
  root.scale.set(1+.37*press,1-press,1+.37*press).multiplyScalar(1.527);
  Chest.scale.set(1+.004*breath,1+.011*breath,1+.008*breath);
  Head.rotation.set(.028*breath+.08*squash-.048*jump,.083*cos(.983*t),
   .056*tilt+.104*jump,'YXZ');
  const blink=max(max(0,cos(1.93*t+1.1+.22*sin(.77*t)))**87,.89*squash);
  for(let i=0;i<2;i++){
   const s=i?1:-1,{ear,tip,eye,lid,lidY,hand,foot}=sides[i];
   const twitch=max(0,cos((i?1.54:1.063)*t+1.862*i))**27;
   const sway=sin(t*2.04+i)*.036+.086*twitch;
   ear.rotation.set(.063*cos(1.72*t+i)+.154*nod,0,s*(sway+.142*jump-.117*squash));
   tip.rotation.set(.051*breath-.132*jump,.071*s*twitch,s*(.059*twitch-.107*nod+.077*rebound));
   eye.scale.y=lid.scale.y=1-.872*blink;
   lid.position.y=lidY-.009*blink;
   hand.rotation.z=s*(.016*breath+.246*jump-.051*tuck);
   foot.rotation.x=-.133*jump+.062*nod
  }
  return jump
 }
}
