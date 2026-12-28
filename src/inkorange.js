'use strict';
// The moon book and the travelling companion can pose independently.
// They share one geometry and one decoded texture even on a touch device.
let moweiSource=null;
function buildInkFox(parent){
 const root=new T.Group();
 root.name='墨尾書狐';parent.add(root);
 const skin=moweiSource?bindCreatureSkin(moweiData,'墨尾',moweiSource.geometry,moweiSource.material,true)
   :creatureSkin(moweiData,'墨尾','plush');
 if(!moweiSource)moweiSource=skin.mesh;
 const {rig}=skin;
 const {Root,Chest,Head,Tail,Brush,Tip,Drop,Scarf}=rig;
 const {sin,cos,abs,min,max,hypot}=Math,{smoothstep}=T.MathUtils;
 const size=1.44;
 skin.root.scale.setScalar(size);root.add(skin.root);
 const restY=Chest.position.y,dropY=Drop.position.y;
 const sides=['L','R'].map(s=>({ear:rig['Ear.'+s],eye:rig['Eye.'+s]}));
 const paws=['Front.L','Front.R','Back.L','Back.R'].map((name,i)=>{
  const paw=rig[name],rest=paw.position.clone();
  // The illustration's raised left forepaw reaches out in front.
  // Bring it back under the shoulder when the other three paws land.
  rest.z+=i===0?-.061:i===1?.021:0;
  return {paw,rest}
 });
 let cycle=0;
 function animate(t,leap=0,dx=0,dz=0,turn=0,dt=0,phase=0,dip=0){
  const jump=clamp(leap,0,1),scale=size*max(.55,root.scale.x);
  const heading=root.rotation.y-.5*turn,c=cos(heading),s=sin(heading);
  const x=(dx*c-dz*s)/scale,z=(dz*c+dx*s)/scale;
  const travel=hypot(x,z,.21*turn),speed=travel/max(dt,.001);
  // A fixed reach gives a planted foot the same speed as the ground.
  // Lengthen the airborne part of each bound when catching up on a sprint.
  const stride=max(.55,speed/min(3.58,2.35+.22*speed));
  cycle=(cycle+travel/stride)%1;
  const gait=smoothstep(speed,0,.64)*(1-jump)*(1-.62*dip),run=smoothstep(speed,1.55,3.18);
  const pace=gait*(1-run),bound=gait*run,angle=cycle*TAU;
  const air=bound*max(0,cos(angle-TAU*.65))**2;
  Root.position.y=.119*air;
  const breath=sin(t*2.32+.18*sin(t*.897)),rock=sin(angle)*pace;
  // Carry the shoulders up first and let the head, ears and brush tip follow.
  const beat=TAU*phase,nod=sin(beat)*jump,trail=sin(beat-.73)*jump;
  Chest.position.y=restY+.006*breath+.014*pace*sin(angle*2)-.014*bound*cos(angle-1.1)+.018*jump-.042*dip;
  Chest.scale.set(1-.004*breath+.031*dip,1+.013*breath-.059*dip,1+.019*dip);
  Chest.rotation.set(.012*breath-.206*nod+.079*bound*sin(angle-.903)+.045*dip,0,.045*rock+.038*trail);
  Head.rotation.set(.029*cos(t*1.73)-.092*trail-.043*bound*cos(angle)+.05*dip,
   .124*sin(t*1.26)*(1-gait),.061*sin(t*1.41)+.052*cos(t*.73)-.032*rock,'YXZ');
  const blink=max(0,cos(t*1.83+.46+.26*sin(t*.8)))**103;
  for(let i=0;i<2;i++){
   const twitch=max(0,cos(t*(i?1.42:1.08)+i*1.85))**33;
   sides[i].ear.rotation.set(-.196*jump-.146*trail-.176*twitch+.046*bound*sin(angle-.51)+.143*dip,0,
    (i?1:-1)*(.129*twitch+.068*jump+.028*sin(t*2.63+i)));
   sides[i].eye.scale.y=1-.867*blink
  }
  Scarf.rotation.set(.135*jump+.174*trail+.074*bound*cos(angle),.087*sin(t*2.63),.074*rock);
  Tail.rotation.set(.047*sin(t*1.86)-.136*trail,.106*sin(t*2.07)+.069*rock,.037*breath);
  Brush.rotation.set(.062*sin(t*1.86-.57)-.068*bound*sin(angle-.76)-.114*jump*sin(beat-1.33),.127*sin(t*2.07-.64),.062*jump);
  Tip.rotation.set(.047*sin(t*1.86-1.15)-.118*jump*sin(beat-1.96),.086*sin(t*2.07-1.11),.081*cos(t*1.641));
  const ink=.5+.5*sin(t*2.37);
  Drop.position.y=dropY-.016*ink;
  Drop.scale.setScalar(.66+.34*ink);
  for(let i=0;i<4;i++){
   const {paw,rest}=paws[i],front=i<2;
   // Diagonal pairs at a walk, front pair then back pair in a bound.
   const diagonal=i===1||i===2;
   const offset=(diagonal?.5:0)*(1-run)+(i%2*.062+(front?0:.259))*run;
   const f=(cycle-offset+1.5)%1-.5,flight=smoothstep(abs(f),.096/stride,.5);
   const drag=-clamp(f*stride,-.096,.096)*(1-flight)*gait/max(travel,1e-6);
   const lift=.076*flight*gait;
   // The rig pivots at the soles. Sweep those pivots in arcs around virtual
   // shoulders and hips. Hind feet kick back, then tuck as the forefeet reach
   // for the ground. The left paw leads its partner by a fraction of a beat.
   const side=i%2?1:-1,legBeat=beat-side*.31;
   const swing=jump*(front?.34+.66*cos(legBeat):-.16-.86*sin(legBeat))+(front?.42:-.47)*air;
   const reach=front?.156:.14;
   const tuck=jump*(front?.048+.048*sin(legBeat):.011-.028*sin(legBeat));
   paw.position.set(rest.x+drag*(x+turn*rest.z)+side*.023*jump,
    lift+tuck+reach*(1-cos(swing)),rest.z+drag*(z-turn*rest.x)+reach*sin(swing));
   paw.rotation.set(.28*flight*gait*sin(TAU*f)-.71*swing+.21*tuck,0,side*.114*jump)
  }
 }
 animate(0);
 return {root,animate}
}

// Both mittens, leaf and orange share a pivot so the fruit stays
// between the paws even as the baker jumps to offer the tart.
function makeJinju(parent){
 const {root,rig}=creatureSkin(jinjuData,'金橘師傅','plush');
 root.name='烘焙師金橘';parent.add(root);
 const {Root,Chest,Head,Hat,Paws,Tail,Tip}=rig;
 const {sin,cos,exp,max}=Math;
 const baseY=Chest.position.y,holdY=Paws.position.y;
 const feet=[rig['Foot.L'],rig['Foot.R']];
 const orange=batch('金橘的蜜橘',()=>{
  const peel=new T.SphereGeometry(1,24,16),p=peel.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i);
   p.setY(i,y-.12*max(0,y)**28)
  }
  peel.computeVertexNormals();
  b.emit(peel,matrix(0,0,0,.082,.076,.077,0,0,0),0xff8d17,base);
  peel.dispose();
  beam(0,.061,0,-.003,.099,.004,.006,0x6a842e,base,8,.008);
  const leaf=new T.Shape();
  leaf.moveTo(0,0);leaf.bezierCurveTo(.039,.024,.076,.009,.119,-.048);
  leaf.bezierCurveTo(.058,-.041,.026,-.05,0,0);
  const blade=new T.ExtrudeGeometry(leaf,{depth:.006,curveSegments:8,bevelSegments:2,bevelSize:.002,bevelThickness:.002});
  b.emit(blade,matrix(0,.085,.003,1,1,1,-.29,-.37,0),0x609731,base);
  blade.dispose()
 },Paws,false);
 orange.position.set(.003,.023,.146);
 root.scale.setScalar(1.48);
 function animate(t,age,fruit,look,sinceFruit){
  const pulse=(at,width)=>exp(-(((age-at)/width)**2));
  const tuck=pulse(.123,.064),land=pulse(.65,.082),joy=pulse(.985,.34);
  const u=clamp((age-.158)/.448,0,1),hop=4*u*(1-u),squash=.052*tuck+.042*land;
  const breath=sin(2.71*t+.22*sin(.774*t)),proud=fruit?pulse(.916,.343):0;
  const nuzzle=fruit?0:pulse(.82,.273)-.68*pulse(1.362,.34);
  Root.position.y=.195*hop;
  Chest.position.y=baseY+.005*breath-squash;
  Chest.scale.set(1+.47*squash,1+.013*breath-.43*squash,1+.004*breath);
  Chest.rotation.set(.041*tuck-.043*hop+.048*land,look*.34,.062*nuzzle);
  Head.rotation.set(.027*breath+.163*tuck-.134*hop+.108*land+.069*proud,
   .07*sin(1.74*t)+look*.66,.042*sin(2.3*t)+.162*nuzzle+.083*joy,'YXZ');
  Hat.rotation.set(.022*cos(t*2.71)-.087*pulse(.413,.168)+.093*pulse(.723,.122),
   0,.048*nuzzle-.095*pulse(.68,.117)+.061*pulse(.92,.14));
  Paws.position.y=holdY+.009*breath+.043*proud+.019*hop;
  Paws.rotation.set(-.098*proud+.137*tuck-.071*hop,0,.05*nuzzle);
  const ripe=1-T.MathUtils.smoothstep(sinceFruit,.411,.761)+T.MathUtils.smoothstep(sinceFruit,7.86,8.59);
  orange.visible=ripe>.002;orange.scale.setScalar(max(.001,ripe));
  for(let i=0;i<2;i++){
   const s=i?1:-1;
   rig[i?'Ear.R':'Ear.L'].rotation.z=s*(.047*sin(t*2.383+i)+.089*hop-.102*land);
   feet[i].rotation.x=s*(.47*hop);
   feet[i].rotation.z=s*.16*hop
  }
  Tail.rotation.set(.067*breath,.179*sin(2.45*t)+.131*nuzzle,.104*cos(1.78*t)+.18*joy);
  Tip.rotation.set(.132*hop,.166*sin(2.45*t-.79),.236*cos(1.78*t-.62)+.147*proud)
 }
 animate(0,30,false,0,30);
 return {root,animate}
}
