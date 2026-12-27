'use strict';
const actor=new T.Group(),body=new T.Group(),limbs=[];
const velvet=0x273352,teal=0x176375,band=0xb8403d,skin=0xffbc8d,hair=0x672f2e;
actor.add(body);scene.add(actor);
// Walking turns around Y only. XYZ can fold a half turn into two extra
// half turns on X and Z when a mounted pose is converted from a quaternion.
function faceTraveller(root,heading){
 root.rotation.set(0,heading,0,'YXZ')
}
const coat=batch('旅人',()=>{
 cyl(0,1.17,0,.238,.178,.49,teal,flat,12);
 cyl(0,.83,0,.18,.301,.42,velvet,flat);
 cyl(0,.98,0,.197,.197,.095,0x4e2832);
 box(0,.99,-.20,.12,.076,.02,golden);
 cyl(0,1.445,0,.11,.11,.22,skin);
 orb(0,1.636,-.018,.223,.246,.217,skin,flat,1);
 orb(0,1.74,.028,.247,.228,.234,hair,flat,1);
 for(let i=-5;i<=5;i++){
  const a=i*.38;
  orb(.201*Math.sin(a),1.575,.185*Math.cos(a)+.042,.073,rand(.17,.234),.081,hair,flat,1)
 }
 for(const s of [-1,1]){
  orb(s*.081,1.635,-.215,.024,.029,.016,0x321e2c);
  orb(s*.087,1.645,-.227,.007,.008,.005,0xffffe5,unlit);
  orb(s*.137,1.602,-.18,.033,.013,.015,0xe98163);
  orb(s*.214,1.614,0,.052,.061,.046,skin);
 }
 for(let i=0;i<5;i++)orb((i-2)*.071,1.792,-.15,.072,.12,.066,hair);
 orb(0,1.41,0,.324,.108,.307,band,flat,1);
 cyl(0,1.762,0,.51,.50,.048,velvet,flat,24);
 cyl(0,1.768,0,.52,.52,.016,lightGold,base,24);
 cyl(0,1.83,0,.311,.48,.112,velvet,flat,24);
 beam(0,1.84,0,-.012,2.08,0,.311,velvet,flat,16,.19);
 beam(-.012,2.08,0,.081,2.31,.023,.19,velvet,flat,16,.097);
 beam(.081,2.31,.023,.298,2.378,.063,.099,velvet,flat,14,.008);
 beam(.298,2.378,.063,.30,2.245,.063,.009,lightGold);
 orb(.3,2.23,.064,.044,.066,.044,lightGold,unlit);
 cyl(0,1.922,0,.286,.318,.098,band,flat,20);
 for(const y of [1.874,1.978])cyl(0,y,0,y>1.9?.285:.323,y>1.9?.285:.323,.014,golden,base,20);
 box(-.165,1.93,.263,.102,.102,.035,lightGold,base,-.48,0,.79);
 orb(-.163,1.93,.29,.042,.042,.022,0x66fdf2,unlit);
 beam(-.24,1.94,.09,-.46,2.26,.12,.038,0xe8ceaa,flat,5,.003);
 for(let i=0;i<8;i++)beam(-.26-i*.022,1.964+i*.033,.09,-.38-i*.012,2.017+i*.032,.1,.022,0xe8bb89,flat,4,.001)
},body,false);
const cloakMap=paint(512,512,c=>{
 const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#143f54');g.addColorStop(1,'#17203e');
 c.fillStyle=g;c.fillRect(0,0,512,512);
 for(const u of [9,24,488,503]){c.fillStyle='#ffcd72';c.fillRect(u,0,5,512)}
 for(const u of [474,490])c.fillRect(0,u,512,6);
 crest(c,256,216,139);
 for(let j=0;j<23;j++)compassStar(c,rand(43,470),rand(355,465),rand(4,12),4,'#ffdb80')
});
const capeGeo=new T.PlaneGeometry(1,1,18,14);
const cape=new T.Mesh(capeGeo,new T.MeshLambertMaterial({map:cloakMap,side:T.DoubleSide}));
body.add(cape);
for(const s of [-1,1]){
 const leg=batch('步伐',()=>{
  cyl(0,-.203,0,.105,.084,.426,0x373348);
 },actor,false);
 leg.position.set(s*.124,.785,0);
 const knee=batch('校靴',()=>{
  cyl(0,-.17,0,.101,.081,.364,redwood);
  cyl(0,-.014,0,.11,.106,.053,wood);
  cyl(0,-.04,0,.107,.107,.019,golden);
  orb(0,-.321,-.061,.102,.091,.178,redwood,flat,1);
 },leg,false);
 knee.position.y=-.39;
 const arm=batch('衣袖',()=>{
  beam(0,0,0,s*.078,-.395,0,.127,velvet,flat,10,.097);
  cyl(s*.08,-.417,0,.113,.113,.067,teal);
  cyl(s*.08,-.445,0,.115,.113,.024,lightGold);
  orb(s*.081,-.508,-.028,.074,.102,.076,skin);
  if(s===1){
   beam(.056,-.564,.067,.334,-.31,-.418,.024,wood,base,7,.012);
   orb(.334,-.31,-.418,.041,.041,.041,0xffefae,unlit);
  }
 },body,false);
 arm.position.set(.235*s,1.344,0);limbs.push({leg,knee,arm,s});
}
const contact=new T.Mesh(new T.PlaneGeometry(1.46,1.18),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}));
contact.rotation.x=-PI/2;scene.add(contact);
// Use the same hip and knee pose on this traveller and on a friend's avatar.
function benchPose(torso,pair,t,seated){
 if(seated){torso.position.y-=.09;torso.rotation.x=-.043}
 for(const {leg,knee,arm,s} of pair){
  leg.position.y=seated?.659:.785;
  knee.rotation.x=seated?-1.61+.094*Math.sin(t*2.42+s*1.3):0;
  if(seated){leg.rotation.x=1.454;arm.rotation.x+=.55}
 }
}
function walk(t,phase,intensity){
 const air=playerJump.air,step=Math.sin(phase)*intensity*(1-air);
 body.position.y=.043*Math.abs(step)+.012*Math.sin(t*2.7)-playerJump.compress;
 body.rotation.x=-.097*air;
 body.rotation.y=-step*.087;
 for(const {s,arm,leg} of limbs){
  leg.rotation.x=step*.69*s+air*(s<0?.43:-.62);
  arm.rotation.x=-step*.51*s+.055+s*air*.27;
  arm.rotation.z=s*air*.94;leg.rotation.z=s*air*.067;
 }
 benchPose(body,limbs,t,bridgeRest.seated);
 const afloat=riding?.tide,wind=afloat?.56+.085*Math.sin(t*2.3):0;
 if(afloat){
  // Sit with boots braced forward on the broad saddle. Rock with the
  // whale's stroke, keeping the seat fixed while the cape lifts in the wind.
  body.rotation.x=-.084+.035*Math.sin(t*1.47-.58);
  body.position.y=.006*Math.sin(t*1.47);
  for(const {s,arm,leg,knee} of limbs){
   leg.rotation.x=1.97;leg.rotation.z=s*.53;
   knee.rotation.x=-.85+.041*Math.sin(t*1.47+s);
   arm.rotation.x=.68+.05*Math.sin(t*1.47+s);arm.rotation.z=s*.14
  }
 }
 const attr=capeGeo.attributes.position;
 for(let j=0;j<=14;j++)for(let i=0;i<=18;i++){
  const v=j/14,u=i/9-1;
  const z=.244+.052*Math.cos(u*12+v*.8+t*1.1)+v*v*(.19+intensity*.275+air*.196+.047*Math.sin(t*3.7+u*4))-.183*u*u;
  const wave=afloat?wind+.081*Math.cos(t*4.3-5*v+u*2):0;
  attr.setXYZ(j*19+i,u*(.272+.133*v)+Math.sin(t*3.1+v)*v*.044,1.409-v*(1.126-.093*u*u-.076*intensity-.139*air-wave*v),z+wind*v);
 }
 attr.needsUpdate=true;capeGeo.computeVertexNormals()
}

