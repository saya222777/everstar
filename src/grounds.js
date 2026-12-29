'use strict';
const maple=[0xb53a30,0xd4552a,0xf3832d,0xffac35,0xfccc69],crimson=[0x692139,0x91253c,0xc63a37,0xeb5333,0xfb7950];
function mapleTree(x,y,z,h,colors) {
 at(x,y,z,rand(0,6),()=>{
  const trunk=0x573334;
  beam(0,0,0,.24,3.5,0,.39,trunk,base,8,.27);
  beam(.24,3.5,0,-.28,6.6,.3,.27,trunk,base,7,.12);
  for(let i=0;i<9;i++){
   const a=TAU*i/9,s=Math.sin(a),c=Math.cos(a);
   beam(s*.83,0,c*.83,0,.69,0,.08,trunk,base,5,.2);
   const dy=rand(3.5,5.4),l=rand(1.5,2.69);
   beam(.1,rand(1.9,3.96),0,s*l,dy,c*l,.171,trunk,base,6,.075);
   beam(s*l,dy,c*l,s*l*1.09,dy+.97,c*l*1.09,.08,trunk,base,6,.03);
   for(let j=0;j<6;j++){
    const size=rand(.76,1.63);
    orb(s*l+rand(-.84,.84),dy+.77+j*.29,c*l+rand(-.86,.86),size,size*.83,size,colors[Math.floor(j*.68)],flat,j===0?1:0,rand(0,6));
   }
  }
  for(let j=0;j<17;j++){
   const a=j/17*TAU,r=rand(.18,1.7);
   orb(Math.sin(a)*r,7.3+rand(-.44,1),Math.cos(a)*r,1.57,1.39,1.36,pick(colors.slice(2)),flat,0,rand(0,5));
  }
 },h/9);
}
function planter(x,z,h,colors,y=0){
 const r=h>8?2.17:1.64;
 shadow(x,y,z,r*4.1);shadow(x,y+.007,z,r*2.99);
 cyl(x,y+.25,z,r,r,.53,edge,stone,16);
 cyl(x,y+.52,z,r+.1,r+.1,.193,stoneTrim,base,16);
 cyl(x,y+.63,z,r-.14,r-.14,.071,0x536539,base,16);
 cyl(x,y+.38,z,r+.05,r+.05,.064,golden,base,16);
 mapleTree(x,y+.65,z,h,colors);
 for(let i=0;i<36;i++){
  const a=TAU*i/36,px=x+Math.sin(a)*(r-.36),pz=z+Math.cos(a)*(r-.36);
  const size=rand(.25,.53);
  orb(px,y+.74,pz,size,size,size,pick([0x305646,0x668548,0x749341,0x28514a]),flat,0,a);
  for(let j=0;j<3;j++)orb(px+rand(-.17,.17),y+.74+size*rand(.66,1.2),pz+rand(-.21,.21),.095,.112,.091,pick([0xea6354,0xffd274,0xfff9ce,0xc076aa]));
 }
 for(let j=0;j<72;j++){
  const a=rand(0,TAU),d=rand(r,5.8),px=x+d*Math.sin(a),pz=z+d*Math.cos(a);
  if(Math.abs(pz)<11.44&&Math.abs(px)<37&&!(pz< -8.8&&Math.abs(px)<5.8))
   orb(px,y+.023,pz,.12,.013,.058,pick(colors),flat,0,rand(0,6))
 }
 obstacle(x,z,r+.04,1.3+y);obstacle(x,z,.4,5+y)
}
function bench(x,z,a) {
 at(x,0,z,a,()=>{
  shadow(0,0,0,4.79,2.05);
  for(let j=0;j<4;j++)box(0,.55,j*.183-.28,2.89,.095,.16,wood);
  for(let j=0;j<3;j++)box(0,.74+.19*j,-.32,2.9,.17,.085,wood);
  for(const s of [-1,1]){
   box(s*1.12,.6,-.35,.12,1.2,.12,iron);
   box(s*1.12,.39,.26,.12,.76,.12,iron);
   box(s*1.12,.78,0,.14,.051,.81,golden);
   orb(s*1.12,1.23,-.35,.092,.092,.092,golden)
  }
 });
 wall(x,z,a===0||a===PI?2.86:.82,a===0||a===PI?.82:2.86,1.24)
}
// Two rose bowers along the sunny edge of the courtyard. The curved ribs
// stand directly behind the benches and keep the route to the portals free.
function roseBower(x,z){
 const jade=0x285350,leaves=[0x225046,0x3e6947,0x668554];
 at(x,0,z,PI,()=>{
  for(const d of [-1,1]){
   for(let j=0;j<2;j++){
    const y=j?1.61:.57;
    beam(d*1.33,y,-.365,d*1.33,y+1.082,-.365,.056,j?golden:jade,base,7);
    if(j)for(const v of [1.61,2.64])cyl(d*1.33,v,-.365,.114,.114,.087,jade,base,8)
   }
   for(let i=0;i<3;i++){
    const u=d*(1.285-.185*i);
    beam(u,1.13,-.384,u,2.664,-.384,.026,jade);
   }
   beam(d*1.33,1.14,-.367,d*.905,2.621,-.367,.022,golden);
   for(let j=0;j<12;j++){
    const y=1.21+j*.146,u=d*(1.311+.109*Math.cos(j*1.4+d));
    orb(u,y,-.398,.193,.149,.19,leaves[j%3],flat,0,j);
    if(j%4===0)orb(u,y+.075,-.206,.091,.081,.074,j%3?0xe48c77:0xffdaad,flat,1)
   }
  }
  for(let i=0;i<21;i++){
   const a=i*PI/20,u=1.33*Math.cos(a),y=2.593+.798*Math.sin(a),v=1.33*Math.cos(a+PI/20),h=2.593+.798*Math.sin(a+PI/20);
   if(i<20)for(const z of [-.401,.048])beam(u,y,z,v,h,z,.036,jade,base,5);
   if(i%4===0)beam(u,y,-.457,u,y,.136,.048,golden,base,6);
   if(i<9||i>11){
    orb(u,y+.073,-.186,.235,.198,.312,leaves[(i*7)%3],flat,0,i*.14);
    orb(u+.044,y-.053,.098,.134,.11,.177,leaves[(i+1)%3],flat,0,i*.14);
    if(i%2===0)orb(u+.061,y+.068,.13,.101,.106,.073,i%3?0xffcc89:0xff8b7d,flat,1);
    if(i%3===1)for(let j=1;j<4;j++)orb(u-.078,y-.093*j,-.047,.088,.103,.081,leaves[j%3],flat,0,j)
   }
  }
  beam(0,3.397,.078,0,3.073,.078,.027,golden);
  cyl(0,3.046,.078,.124,.242,.126,jade,base,6);
  cyl(0,2.857,.078,.169,.096,.283,0xffda8b,unlit,6);
  orb(0,2.689,.078,.123,.068,.123,golden);
  glow(0,2.844,.178,2.047,0xffbc68,.49);
  pool(0,.007,.311,4.688,0xf49a5b)
 })
}
function courtyardStones(){
 const blue=0x395160,brass=0xd3a363;
 for(const s of [-1,1]){
  roseBower(14.6*s,7.4);
  for(const d of [-1,1]){
   const z=d*2.854;
   box(13.239*s,.007,z,18.497,.014,.25,blue);
   box(13.226*s,.017,z,18.475,.008,.062,brass);
   for(let i=0;i<4;i++)at(s*(7.346+i*4.359),.023,z,.785,()=>{
    box(0,0,0,.328,.012,.328,blue);
    box(0,.007,0,.182,.011,.182,lightGold)
   })
  }
  for(const z of [-5.731,5.707]){
   const d=Math.sign(z);
   box(2.88*s,.008,z*1.39,.292,.019,8.067,blue);
   box(2.88*s,.022,z*1.39,.052,.012,8.077,brass);
   box(2.88*s,.032,d*8.053,.324,.018,.324,blue,base,PI/4);
   box(2.88*s,.042,d*8.053,.193,.015,.193,lightGold,base,PI/4)
  }
 }
 // Continue the old bridge's twin brass lines through the round plaza.
 for(const [r,w,c] of [[4.819,.036,0x9e6c52],[4.974,.063,brass],[5.106,.036,0xb37e51]]){
  ring(0,0,0,r,w,c,base,PI/2,0,0,96)
 }
 for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
  box(0,.059,4.952,.479,.039,.479,blue,base,.785);
  box(0,.089,4.952,.273,.028,.273,lightGold,base,.785)
 });
 pool(0,.059,0,8.466,0xd47b35)
}
function gardens(){
 courtyardStones();
 for(const s of [-1,1]){
  for(const [x,z,h,col] of [[9.53,7.4,9.8,maple],[19.5,7.3,7.4,crimson],[32,7.2,10.1,maple],[19.2,-7.3,8,maple],[32.15,-7.0,7.5,crimson]]){
   planter(x*s,z,h*rand(.91,1.18),col);
  }
  if(s>0)planter(8.781,49.819,7.347,crimson,-1.6);
  else planter(8*s,46.7,10.6,crimson,-1.6);
  bench(14.6*s,7.4,PI);bench(14.6*s,-7.45,0);bench(s*35.9,0,-PI*s/2);
  for(const z of [-5,5])for(const x of [6.6,15,35]){
   lamp(s*x,0,z,1.18);obstacle(s*x,z,.23,3.42);
   shadow(s*x,0,z,1.7);pool(s*x,0,z,4.8,0xec7630)
  }
  for(let j=0;j<17;j++){
   // Re-space the same ivy clusters beside the open stair. Keep the seed
   // sequence intact for the rest of the gardens.
   const x=s>0?6.8+1.79*j:j<7?-6.8-1.52*j:-22.05-1.49*(j-7),z=12.27,d=rand(1.3,4.88);
   for(let k=0;k<14;k++){
    const size=rand(.22,.82)*(1-k/23);
    orb(x+rand(-.71,.71),.33-k/14*d,z+rand(-.22,.23),size,size,.51,pick([0x284742,0x34604c,0x557848,0x899346]),flat,0,rand(0,3))
   }
   if(j%2===0)orb(x,-5.5,13.1,rand(1.23,3),rand(1.2,3),rand(1.1,3.1),0x595565,flat,1,rand(0,3));
  }
 }
}
function inlay(x,y,z,r){
 cyl(x,y+.009,z,r,r,.028,0x374254,base,64);
 for(const [f,c] of [[.97,lightGold],[.93,golden],[.71,golden],[.33,lightGold],[.29,golden]])
  ring(x,y+.033,z,r*f,.021,c,base,PI/2,0,0,72);
 for(let i=0;i<32;i++)at(x,y+.035,z,i*TAU/32,()=>{
  box(0,0,r*.865,i%4===0?.075:.039,.012,i%4===0?.61:.27,lightGold);
  if(i%4===0){
   box(0,.003,r*.52,.172,.012,.172,golden,base,PI/4);
   for(const s of [-1,1])beam(0,0,r*.74,r*.16*s,0,r*.23,.034,lightGold,base,5)
  }
 });
}
function fountains(){
 const x=-26;
 shadow(x,0,0,9.55);
 const poolGlass=new T.ShaderMaterial({
  uniforms:{clock:clockUniform,moon:nightUniform},
  vertexShader:`varying vec2 p;
   void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform float clock,moon;
   void main(){
    float r=length(p);
    float wave=sin(p.x*31.+clock)*.012+cos(p.y*19.-clock*1.6)*.015;
    float beam=pow(.5+.5*cos(34.*r+clock*1.34+4.*wave),9.);
    vec3 c=mix(vec3(.011,.128,.171),vec3(.089,.554,.535),smoothstep(.17,.75,r));
    c*=1.-.72*smoothstep(.83,1.,r);
    c+=vec3(.27,.32,.27)*beam*(.25+.75*max(0.,cos(p.x*16.+clock+4.*p.y)));
    gl_FragColor=vec4(c*(1.-moon*.46),1.);
    #include <colorspace_fragment>
   }`
 });
 b.emit(cached('lily-pool',()=>new T.CircleGeometry(1,56)),matrix(x,.901,0,3.033,3.033,1,-PI/2,0,0),0xffffff,poolGlass);
 for(let i=0;i<10;i++)at(x,0,0,TAU*(i+.5)/10,()=>{
  const r=2.428+.25*Math.sin(i*3.844);
  cyl(0,.917,r,.314,.273,.042,i%2?0x287365:0x539065,base,10);
  if(i%3===0)return;
  at(0,.936,r,0,()=>{
   for(let j=0;j<7;j++)at(0,0,0,TAU*j/7,()=>{
    cyl(0,.083,.083,.011,.069,.192,j%2?0xfff4d9:0xfca99a,base,5,.627);
    orb(0,.042,.136,.073,.055,.122,0xffc9b1)
   });
   orb(0,.122,0,.081,.084,.081,0xffbc46,unlit)
  })
 });
 for(const [r,y,h,c] of [[3.6,.1,.21,edge],[3.4,.26,.24,stoneTrim],[3.17,.54,.47,sand],[3.29,.79,.17,stoneTrim],[3.26,.66,.06,golden],[3.05,.87,.04,0x51a9b3]])
  cyl(x,y,0,r,r,h,c,base,32);
 cyl(x,1.78,0,.31,.71,1.88,stoneTrim);
 for(const [y,r] of [[2.4,1.68],[3.52,.99]]){
  cyl(x,y,0,r,r*.3,.58,0xc7a679,base,20);
  cyl(x,y+.29,0,r*1.04,r*1.04,.095,golden,base,20);
  cyl(x,y+.35,0,r*.96,r*.96,.07,0x69cee1,base,20);
  cyl(x,y+.69,0,.24,.38,.64,stoneTrim);
  for(let i=0;i<10;i++)at(x,y+.36,0,TAU*i/10,()=>{
   for(let j=0;j<10;j++){
    const p=j/10,q=(j+1)/10,h=r>1?1.84:1.18;
    beam(0,-p*p*h,r+p*.68,0,-q*q*h,r+q*.68,.046-p*.024,0x88dae0,unlit,5,.046-q*.024,true);
   }
   if(r>1){
    ring(0,-1.84,2.36,.18,.013,0xabfbf4,unlit,PI/2,0,0,18);
    for(const u of [-.067,.071])orb(u,-1.823,2.36,.064,.047,.087,0xc2fcf0,unlit)
   }
  })
 }
 for(let i=0;i<16;i++)at(x,0,0,TAU*i/16,()=>{
  box(0,.521,3.15,.108,.33,.106,stoneTrim);
  box(0,.521,3.222,.119,.119,.04,i%2?golden:0x2b6969,base,0,0,.785)
 });
 obstacle(x,0,3.47,.92);obstacle(x,0,1.47,4.54);
}
function observatory() {
 const x=26;inlay(x,0,0,5.8);
 for(let i=0;i<8;i++){
  const a=(i+.5)*TAU/8,px=x+Math.sin(a)*5.24,pz=Math.cos(a)*5.24;
  column(px,0,pz,5.65,.314);obstacle(px,pz,.4,7);
  shadow(px,.044,pz,2.42);pinnacle(px,5.92,pz,.64,1.67);
  at(x,0,0,a+PI/8,()=>{
   box(0,5.83,4.86,4.44,.45,.5,0x476465);
  })
 }
 for(const r of [4.94,5.37])ring(x,5.77,0,r,.169,golden,base,PI/2,0,0,64);
 for(let i=0;i<4;i++){
  at(x,5.81,0,PI*i/4,()=>{
   for(let j=0;j<24;j++){
    const a=j*PI/24,b=a+PI/24;
    beam(Math.cos(a)*5.24,Math.sin(a)*3.5,0,Math.cos(b)*5.24,Math.sin(b)*3.5,0,.089,golden)
   }
  })
 }
 pinnacle(x,9.39,0,.44,1.83);shadow(x,.05,0,4.2);
 for(let i=0;i<3;i++){
  const a=TAU*i/3;
  beam(x,1.89,0,x+Math.sin(a)*1.15,.06,Math.cos(a)*1.15,.097,wood,base,8,.163)
 }
 cyl(x,1.91,0,.35,.35,.41,golden);
 at(x,2.32,0,.42,()=>{
  cyl(0,0,0,.46,.2,3.34,0x2e495a,base,20);
  for(const y of [-1.62,-1.38,-.41,.3,1.14,1.56]){
   const r=.407+.077*y;cyl(0,y,0,r,r,.13,golden,base,20)
  }
  cyl(0,1.7,0,.427,.437,.056,0x80c6d4,unlit,20);
  cyl(0,-1.88,0,.17,.11,.44,iron);
 },1,0,-1.0);
 obstacle(x,0,1.21,3.1)
}
campusBatch('庭院與花園',gardens);
campusBatch('流泉',fountains);
campusBatch('觀星露臺',observatory);
batch('星盤',()=>inlay(0,0,0,4.55));

const orrery=batch('浮空星儀',()=>{
 // Wide outer dial and four brass pivots. Mount each planet in the
 // same local space as its orbit so it never floats off the ring.
 ring(0,0,0,1.94,.132,0x23445b,base,0,0,0,64);
 for(const d of [-1,1])ring(0,0,.11*d,1.94,.041,lightGold,base,0,0,0,64);
 for(let i=0;i<36;i++)at(0,0,0,0,()=>{
  for(const d of [-1,1])box(0,1.94,.132*d,.035,.117,.027,golden);
  if(i%9===0){
   cyl(0,1.921,0,.112,.11,.438,golden,base,10,PI/2);
   orb(0,2.108,0,.152,.217,.144,lightGold,base,1)
  }
 },1,0,i*TAU/36);
 for(const [r,rx,ry,rz,c] of [[1.691,.56,.87,.71,0x78dfcf],[1.395,PI/2,.5,-1.24,0xe8916c],[1.086,.85,-.67,.23,0xffd087]]){
  at(0,0,0,ry,()=>{
   ring(0,0,0,r,.041,golden);
   orb(0,r,0,.167,.167,.167,c,unlit,1);
   ring(0,r,0,.227,.023,lightGold,base,PI/2,.262,0,15);
   orb(0,-r,0,.083,.083,.083,golden)
  },1,rx,rz)
 }
 orb(0,0,0,.49,.52,.49,0xffec9a,unlit,1);
 for(let j=0;j<8;j++)at(0,0,0,0,()=>{
  cyl(0,.62,0,.007,.181,.57,lightGold,unlit,5)
 },1,0,j*PI/4);
});
const starGlow=glow(0,5,0,6.4,0xffbf59,.8);
const jewel=batch('泉心',()=>{
 cyl(0,.36,0,.01,.44,.72,0xa2ffec,unlit,5);cyl(0,-.36,0,.44,.01,.72,0x4dc3d2,unlit,5);
 ring(0,0,0,.87,.064,golden);ring(0,0,0,.76,.055,golden,base,0,PI/2)
});
glow(-26,5.13,0,4,0x91ffff,.72);
const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({side:T.DoubleSide}),125);
const leafData=[];
for(let i=0;i<leaves.count;i++){
 leafData.push([rand(-35,35),rand(0,10),rand(-9,10),rand(.63,1.3)]);
 leaves.setColorAt(i,new T.Color(pick(maple)))
}
leaves.frustumCulled=false;scene.add(leaves);
function animateCampus(t) {
 bridgeBreeze(t);
 orrery.position.set(0,5.49+Math.sin(t*1.13)*.19,0);
 orrery.rotation.set(Math.sin(t*.38)*.48,t*.27,.36);
 starGlow.position.copy(orrery.position);
 jewel.position.set(-26,5.23+Math.sin(t*1.6)*.18,0);jewel.rotation.y=t*.82;
 for(const [i,[x,y,z,f]] of leafData.entries()){
  const l=10-(t*f+y)%10;
  leaves.setMatrixAt(i,matrix(x+1.6*Math.sin(t*f+i),l,z+.91*Math.cos(t*f*1.8+i),.088,.013,.05,t*1.8+i,t*f,t*f+.5))
 }
 leaves.instanceMatrix.needsUpdate=true;
}

