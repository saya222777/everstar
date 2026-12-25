'use strict';
const wood=0x683e36,redwood=0x4d2a2b;
const paths=[[0,0,76,24],[0,27,9,30],[0,47,22,10],[0,-25.5,22,27]];
// Three lakeside landings and a connected walk behind the castle.
for(const side of [-1,1]){
 paths.push([41*side,-4,6.02,6],[56*side,-17,24,40],
 [55*side,-52.5,6,31],[38.5*side,-65,39,6])
}
paths.push([0,-65,38,24]);
function quayLevel(s){return s>0?1.5:-2.5}
// The ramps used by the controller follow the tops of the stone steps.
function campusHeight(x,z) {
 if(Math.abs(x)>=38&&z<4){
  const y=quayLevel(x);
  if(z< -37)return y+(4-y)*clamp((-37-z)/25,0,1);
  return y*clamp((Math.abs(x)-38)/6,0,1)
 }
 if(z<=-53)return 4;
 if(z>=12)return -clamp((z-12)*.20,0,1.6);
 if(z<=-9 && Math.abs(x)<=5.4)return clamp((-9-z)*.25,0,.75);
 return z<=-12?.75:0;
}
function parapet(x,y,z,length,a=0){
 at(x,y,z,a,()=>{
  box(0,.37,0,length,.82,.46,0xb49a85,stone);
  box(0,.84,0,length,.15,.59,stoneTrim);
  box(0,.69,0,length,.083,.48,edge);
  box(0,.096,0,length,.17,.56,edge);
  const num=Math.ceil(length/4.5);
  for(let i=0;i<=num;i++){
   const u=-length/2+i*length/num;
   box(u,.55,0,.65,1.12,.65,sand,stone);
   box(u,1.14,0,.78,.155,.78,stoneTrim);
   box(u,.99,0,.72,.082,.72,golden);
  }
 })
}
function foundation(x,z,w,d,level=0) {
 box(x,level*.5-4.7,z,w-.26,9+level,d-.26,0x8d7464,stone);
 box(x,level-.49,z,w+.29,.36,d+.29,edge);
 box(x,level-.17,z,w,.34,d,0xd4c0ab,floor);
}
// Wind is shared by all four standards. Only the free edge moves.
const bridgeSilk=new T.PlaneGeometry(1,1,9,18);
const bridgeStandards=new T.InstancedMesh(bridgeSilk,new T.MeshLambertMaterial({map:bannerTex,side:T.DoubleSide,alphaTest:.5}),4);
bridgeStandards.name='風中的院旗';bridgeStandards.receiveShadow=true;
bridgeStandards.count=0;scene.add(bridgeStandards);
function bridgeBreeze(t){
 const p=bridgeSilk.attributes.position,uv=bridgeSilk.attributes.uv;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i)-.5,v=1-uv.getY(i),q=t*1.45-5.1*v+u;
  p.setXYZ(i,u+.088*v*v*Math.sin(q),.5-v+.024*v*v*Math.cos(q+3*u),
   .052*Math.cos(10*u+v)*(.42+v)+.143*v*Math.sin(q+3.3*u))
 }
 p.needsUpdate=true;bridgeSilk.computeVertexNormals()
}
bridgeBreeze(0);
function bridgeStandard(x,y,z){
 bridgeStandards.setMatrixAt(bridgeStandards.count++,matrix(x,y-1.609,z,1.27,3.175,1.27,0,0,0));
 beam(x-.855,y,z,x+.855,y,z,.041,golden);
 for(const s of [-1,1]){
  orb(x+.859*s,y,z,.084,.106,.084,lightGold);
  ring(x+s*.519,y-.056,z,.064,.019,golden,base,0,PI/2,0,10)
 }
}
function ivyBox(x,y,z,s){
 at(x,y,z,0,()=>{
  box(0,-.058,0,.538,.267,2.896,0x365255);
  for(const v of [-.184,.055])box(0,v,0,.582,.056,2.956,v>0?0xb77a4e:0x66443a);
  for(let j=0;j<15;j++){
   const a=j*2.399,w=.199+.049*Math.cos(a),u=.071*Math.cos(a),v=j*.194-1.365;
   orb(u,.131,v,w,.209,w,j%2?0x40715a:0x275044,flat,0,a);
   if(j%3===0){
    for(let i=0;i<4+j%4;i++)orb(-s*(.285+.039*Math.sin(i+j)),.176-i*.101,v+.064*Math.sin(a+i),.124,.116,.144,i%2?0x224940:0x629257,flat,0,i)
   }
   for(let i=0;i<2;i++){
    const h=.219+.082*Math.sin(i+a),dx=.105*s*(i?1:-1);
    if((i+j)%4!==0)orb(u+dx,h,v,.089,.093,.091,j<6?0xffd78b:j>9?0xe98269:0xe8e4bd,flat,0,a)
   }
  }
 })
}
function bridge(){
 foundation(0,0,76,24);foundation(0,47,22,10,-1.6);
 foundation(0,31,9,22,-1.6);
 for(let i=0;i<16;i++){
  const h=-i*.1;box(0,h-.16,12.25+.5*i,9,.31,.51,0xddbea0,floor);
  box(0,h-.052,12.5+.5*i,9,.091,.076,0xf0d6aa)
 }
 box(0,-5.3,16,8.5,6.83,8,0x8e7764,stone);
 for(const s of [-1,1]){
  parapet(21.25*s,0,11.82,33.5);parapet(37.8*s,0,5.5,13,PI/2);parapet(37.8*s,0,-9.5,5,PI/2);
  parapet(24.45*s,0,-11.85,26.9);
  wall(24.45*s,-12.6,26.9,.9,14);
  wall(21.25*s,11.9,33.5,.52,.95);
  wall(37.86*s,5.5,.54,13,.98);wall(37.86*s,-9.5,.54,5,.98);
  wall(4.3*s,31,.49,22,-.67);
  parapet(10.8*s,-1.6,47,10,PI/2);parapet(7.6*s,-1.6,42.22,6.3);
  parapet(4.26*s,-1.6,31,22,PI/2);
  at(s*4.26,-.8,16,0,()=>parapet(0,0,0,8.16,PI/2),1,Math.atan(.2));
  for(const x of [2.68,2.84,3.41]){
   box(x*s,-1.594,31,x===2.84?.21:.06,.015,22,x===2.84?0x806675:golden);
  }
  for(const z of [12,20,27.33,34.67,42]){
   const x=s*4.125,y=campusHeight(x,z);
   box(x,(y-7.2)/2,z,1.1,7.2+y,1.2,0x9e806b,stone);
   box(x,y+.56,z,.93,1.18,.96,sand,stone);
   box(x,y+.2,z,1.07,.4,1.07,edge);
   box(x,y+1.16,z,1.11,.22,1.11,stoneTrim);
   box(x,y+1.01,z,1,.08,1,golden);
   obstacle(x,z,.59,y+3.7);
   if(z===27.33 || z===12){
    cyl(x,y+3.8,z,.055,.112,5.5,iron);
    cyl(x,y+1.6,z,.16,.28,.68,golden);
    orb(x,y+6.61,z,.12,.31,.12,lightGold);
    bridgeStandard(x-s*.79,y+6.3,z);
    lamp(x,y+1.42,z+.26,.9,false)
   }else{
    lamp(x,y+1.29,z,.89);
    // The brass brace curves into the socket of the old carriage lamp.
    for(const q of [-1,1]){
     const points=[[.078,2.347],[.295,2.585],[.263,2.853],[.114,2.954],[.082,3.1]];
     for(let i=1;i<points.length;i++){
      const [v,h]=points[i-1],[w,k]=points[i];
      beam(x+q*v,y+h,z,x+q*w,y+k,z,.031,golden,base,5)
     }
    }
    cyl(x,y+2.434,z,.127,.168,.106,lightGold,base,8)
   }
   if(z>=20){shadow(x,y,z,2.8);pool(x,y,z,5,0xfa8e32)}
  }
  for(const z of [23.66,31,38.33]){
   ivyBox(4.238*s,-.664,z,s);
   box(2.84*s,-1.582,z,.33,.014,.33,lightGold,base,PI/4);
   box(2.84*s,-1.571,z,.18,.012,.18,iron,base,PI/4)
  }
 }
 parapet(0,-1.6,51.8,21.5);
}
// Exterior & walkable library
function libraryShell(){
 foundation(0,-25.5,22,27,.75);
 for(let i=0;i<6;i++){
  const h=.125*(i+1);
  box(0,h*.5,-9.25-i*.5,10.8,h,.51,stoneTrim,floor);
  box(0,h-.053,-9-i*.5,10.86,.092,.075,golden)
 }
 for(const s of [-1,1]){
  box(6.825*s,8.5,-12.25,8.35,17,.75,sand,stone);
  wall(6.825*s,-12.25,8.35,.75);
  box(s*10.7,8.5,-25.5,.67,17,27,sand,stone);
  wall(s*10.7,-25.5,.67,27);
  for(const x of [4.04,9.3]){
   box(s*x,8.38,-11.62,.91,17,1.08,0xe4c79c,stone);
   box(s*x,2.4,-11.43,1.3,5.2,1.26,edge,stone);
   for(const h of [1.1,4.9,10,16.77])box(s*x,h,-11.43,1.45,.32,1.32,stoneTrim)
   pinnacle(s*x,x>5?17:19,-11.63,.93,3.86)
  }
  glass(s*6.65,1.3,-11.83,2.4,6.5,0xffb96b);
  flag(s*6.65,16.22,-11.38,2.36);
  column(s*2.98,.66,-11.63,4.53,.4);
  lamp(s*4.12,3.88,-10.55,1.33,false);
  box(s*4.12,3.66,-10.78,.65,.25,.9,iron);
  box(s*5.36,.42,-10.56,.42,.92,3.16,edge,stone);
  box(s*5.36,.925,-10.56,.5,.14,3.24,stoneTrim);
  wall(s*4.08,-11.47,1.52,1.52);
  wall(s*2.94,-11.74,.92,1.32);
  shadow(s*6.8,0,-11.9,11,5);
  const a=Math.atan(11/11);
  box(s*5.94,22.07,-25.39,16.93,.59,29.45,slateBlue,slate,0,0,-s*a);
  for(const z of [-10.7,-40.1])box(s*5.97,22.01,z,17,.46,.36,golden,base,0,0,-s*a);
  for(let i=0;i<6;i++){
   const z=-14.9-4.1*i;
   box(10.92*s,8.9,z,.9,17.4,.76,stoneTrim);
   glassOnSide(s,z);
  }
 }
 box(0,8.5,-38.69,22,17,.72,sand,stone);wall(0,-38.69,22,.72);
 box(0,13.05,-12.25,5.3,7.9,.75,sand,stone);
 face([...arc(2.65,5.18),[2.65,9.11],[-2.65,9.11]],-12.625,sand,stone,.75);
 wall(0,-12.22,5.3,.8,18,5.18);
 for(const z of [-11.76,-12.77]){
  arch(0,.75,z,2.64,4.43,.21,iron);
  arch(0,.75,z,2.92,4.43,.135,golden);
  arch(0,.75,z,3.26,4.43,.22,stoneTrim)
 }
 box(0,17,-25.5,22,.31,27,0x343451);
 for(const z of [-12.6,-39])face([[-11.5,16.8],[11.5,16.8],[0,28]],z,0xb59273,stone,.75);
 box(0,28.07,-25.5,.51,.53,30,iron);
 for(const z of [-11.12,-25,-39.42])pinnacle(0,28.27,z,.52,3.4);
 for(const s of [-1,1]){
  beam(s*8.9,17,-11.44,0,26.4,-11.44,.19,stoneTrim);
  box(s*8.39,16.98,-11.51,5.3,.5,.8,stoneTrim);
 }
 rosette(0,15.39,-11.44,4.42);
 for(let j=-1;j<=1;j++)glass(j*1.25,21.16,-11.72,.68,3.5-Math.abs(j)*1.28,0xffdb81,false);
}
function glassOnSide(s,z){
 at(s*10.34,0,z,-s*PI/2,()=>glass(0,7.33,0,2.52,7.55,0xffad63))
}
function wings(){
 for(const s of [-1,1]){
  box(s*21.58,3.6,-17,21,17.8,9.4,0xbe997b,stone);
  for(const h of [1,6.1,11.78,12.5])box(s*22,h,-17,21.4,.36,10,stoneTrim);
  for(let i=0;i<7;i++){
   const x=(12+i*3.06)*s;
   box(x,5.96,-12.14,.46,12.1,.54,stoneTrim);
   for(const h of [1.35,6.68])glass(x+1.48*s,h,-12.22,1.39,4.28,i%3?0xffc779:0x554664);
  }
  for(const a of [-1,1])box(s*21.7,14.87,-17+2.7*a,22,.44,7.78,slateBlue,slate,0,PI/4*a);
  box(s*21.7,17.73,-17,22,.38,.44,golden);
  for(let i=0;i<3;i++){
   const x=(18.4+i*4.4)*s;
   box(x,14.4,-13.62,1.71,2.4,1.4,sand,stone);
   glass(x,13.65,-12.87,.77,1.63,0xffc779,false);pinnacle(x,15.63,-13.62,1.37,2.5,slateBlue,4)
  }
  tower(s*33.02,-16.35,3.74,s<0?15:20,s<0?10:13);
  tower(s*13.2,-16.85,3.26,s<0?20:17.5,10.4,0x305969);
  tower(s*10.26,-12.87,1.74,17.1,7.4);
  obstacle(s*10.26,-12.87,1.84,24);
  for(let i=0;i<4;i++)tower(s*rand(16,35),-30-rand(0,13),rand(2.1,3.9),rand(16,27),rand(9,17),pick([0x473d62,0x33506e,0x356270]));
 }
 tower(-20.56,-24.2,4.88,30.6,14.1,0x294966,true);
 tower(-24.6,-23.1,1.95,25,9.8);
 tower(7.7,-45.5,4.8,33.6,16.35,0x345379);
 const x=22,z=-22;
 cyl(x,8,z,5.2,5.91,24,sand,stone,16);
 for(const h of [17.3,19,20])cyl(x,h,z,5.68,5.68,.41,golden,base,16);
 for(let j=0;j<16;j++)at(x,0,z,j*PI/8,()=>column(0,16.1,5.18,3.9,.24));
 const dome=cached('dome',()=>new T.SphereGeometry(1,32,12,0,TAU,0,PI/2));
 b.emit(dome,matrix(x,20.3,z,5.6,6.43,5.6,0,0,0),0x367479,slate,5,2);
 for(let j=0;j<8;j++)ring(x,20.3,z,5.69,.059,golden,base,0,PI*j/8);
 pinnacle(x,26.42,z,1.1,4);
}
// Campus masonry is built at startup, before the lazy district builders.
function campusBatch(name,build){
 const previous=compactScenery;
 try{compactScenery=true;return batch(name,build)}
 finally{compactScenery=previous}
}
campusBatch('暮星石橋',bridge);
campusBatch('藏書大廳・建築',libraryShell);
campusBatch('鐘樓與東西翼',wings);

