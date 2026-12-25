'use strict';
const bookColors=[0x24404b,0x23656b,0x224851,0x444571,0xbd6640,0xab773e,0xb33d35,0x792f3f,0x68364b,0x976249,0x643742,0x48544a,0xcd8d41,0xb3664c];
function stacks(width,height,rows){
 box(0,height*.5,-.25,width,height,.22,0x2b1d29);
 for(let j=0;j<=rows;j++){
  const y=j*height/rows;
  box(0,y,0,width+.05,.104,.79,wood);
  if(j===rows)break;
  for(let x=-width*.5+.12;x<width*.5-.19;){
   const w=rand(.089,.235),h=(height/rows-.12)*rand(.58,.99);
   const z=rand(.086,.158),col=pick(bookColors);
   box(x+w*.5,y+h*.5+.057,z,w-.009,h,.397,col);
   if(rand()>.52)box(x+w*.5,y+h-.042,z+.201,w*.96,.033,.012,golden);
   x+=w;
  }
 }
 for(const s of [-1,1]){
  box(s*width*.5,height*.5,.03,.18,height+.27,.83,redwood);
  box(s*width*.5,height*.5,.446,.048,height,.03,golden)
 }
 box(0,height+.08,0,width+.36,.215,.956,wood);
 box(0,height+.17,.02,width+.39,.064,.99,golden);
 box(0,.04,.07,width+.38,.326,.94,redwood)
}
function openBook(x,y,z,s,angle) {
 at(x,y,z,angle,()=>{
  for(const side of [-1,1]){
   box(side*.222,.046,0,.46,.04,.63,0x972d2c,base,0,0,side*.22);
   box(side*.221,.115,0,.435,.11,.591,0xffe0a5,base,0,0,side*.22);
   for(let i=0;i<6;i++)box(side*.211,.171,.19-i*.076,.292,.01,.013,0x664241,base,0,0,side*.22)
  }
 },s)
}
function readingLamp(x,z){
 at(x,1.861,z,0,()=>{
  const metal=0xb97b41;
  for(const [h,r,t,c] of [[.046,.275,.083,redwood],[.107,.263,.046,metal],[.158,.175,.068,iron],[.362,.043,.421,golden],[.499,.106,.07,metal]])
   cyl(0,h,0,r,r*1.067,t,c,base,14);
  for(const s of [-1,1]){
   beam(0,.506,0,0,.514,.47*s,.034,metal,base,7);
   beam(0,.514,.47*s,0,.721,.47*s,.028,golden,base,7);
   cyl(0,.714,.469*s,.058,.063,.11,metal,base,10,PI/2);
   orb(0,.536,.47*s,.056,.071,.068,metal)
  }
  for(let j=0;j<12;j++){
   const a=PI*(j+.5)/12;
   const c=[0x164842,0x236051,0x23745b,0x539b74,0x54967c,0x2b7864];
   box(.259*Math.cos(a),.626+.218*Math.sin(a),0,.032,.074,.866,c[Math.min(j,11-j)],base,0,0,a)
  }
  cyl(0,.65,0,.17,.169,.763,0xffe398,unlit,10,PI/2);
  for(const s of [-1,1])box(.259*s,.623,0,.046,.041,.903,golden);
  beam(.173,.661,.32,.173,.317,.32,.009,golden,base,4);
  orb(.173,.298,.32,.028,.046,.028,lightGold);
  glow(0,.531,0,1.68,0xffc15b,.466);pool(0,.005,0,2.116,0xffae48)
 })
}
function revisionNotes(x,z,s){
 at(x,1.87,z,-s*PI/2+.095,()=>{
  // Last night's hand-in. Two folded sheets, an ink bottle and a nib.
  box(0,.011,0,.639,.019,.84,0xebbb7a,base,.16);
  box(0,.033,0,.61,.016,.824,0xffe3aa);
  for(let j=0;j<7;j++){
   box(-.049,.047,j*.078-.282,.318+.101*Math.cos(j*4),.003,.014,0x644252)
  }
  cyl(.173,.046,.226,.072,.072,.013,0x953742,base,11);
  box(.173,.062,.226,.054,.014,.054,0xedb458,base,.78);
  at(.481,0,-.24,0,()=>{
   cyl(0,.093,0,.086,.132,.178,0x1b3643,base,7);
   cyl(0,.184,0,.087,.083,.042,golden);
   cyl(0,.21,0,.062,.069,.025,0x201c38);
   beam(0,.219,0,.194,.88,-.184,.011,lightGold,base,5);
   at(.06,.426,-.054,.71,()=>{
    face([[0,0],[-.087,.171],[-.069,.238],[-.027,.247],[-.078,.273],[0,.514],[.085,.239],[.056,.215],[.094,.209],[.043,.066]],0,0x336565,dark);
    beam(0,0,.006,0,.488,.006,.008,0xffd982,base,4)
   },1,0,-.367)
  })
 })
}
function table(x,z){
 shadow(x,.75,z,3.73,8.25);
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   box(x+.81*s,1.21,z+2.33*f,.176,.935,.176,wood);
   box(x+.81*s,.831,z+2.33*f,.265,.183,.265,golden)
  }
  for(let j=-1;j<=1;j++){
   const u=x+s*1.51,v=z+1.83*j;
   cyl(u,1.01,v,.098,.22,.48,redwood,base,8);
   cyl(u,1.218,v,.395,.384,.086,golden);cyl(u,1.316,v,.341,.39,.13,0x77303a);
   shadow(u,.75,v,1.31);
   obstacle(u,v,.39,1.35);
  }
  openBook(x+.53*s,1.837,z+1.85*s,.98,-s*PI/2+.18);
  for(let j=0;j<4;j++)box(x-.5*s,1.906+j*.111,z+1.64*s,.71,.108,.49,pick(bookColors),base,rand(-.28,.24));
 }
 box(x,1.7,z,2,.23,5.43,redwood);
 box(x,1.805,z,2.12,.11,5.57,wood);
 box(x,1.73,z,2.057,.034,5.46,golden);
 wall(x,z,2.1,5.52,1.87);
 readingLamp(x,z);
 revisionNotes(x+.487, z+.951,1);
 if(z>-25){
  at(x-.504,2.31,z+1.63,.18,()=>{
   for(const s of [-1,1]){
    ring(.132*s,.057,0,.106,.014,0xd59856,base,PI/2,0,0,18);
    beam(s*.24,.062,0,-s*.047,.062,-.201,.012,iron,base,5)
   }
   beam(-.038,.056,0,.038,.056,0,.012,golden)
  })
 }
 for(const dz of [-1.19,1.19])pool(x,1.851,z+dz,2.67,0xde6e21);
}
const runnerMap=paint(512,2048,(ctx,w,h)=>{
 ctx.fillStyle='#823147';ctx.fillRect(0,0,w,h);
 for(let j=0;j<2048;j+=128){
  for(let i=0;i<5;i++){
   ctx.strokeStyle='#9b4444';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(i*128,j-64);ctx.lineTo(i*128+64,j);ctx.lineTo(i*128,j+64);ctx.lineTo(i*128-64,j);ctx.closePath();ctx.stroke()
  }
 }
 for(const x of [7,13,39,48,464,473,499,505]){
  ctx.fillStyle='#d89952';ctx.fillRect(x,0,3,2048)
 }
 for(let j=0;j<2048;j+=36)for(const x of [27,487])compassStar(ctx,x,j,13,4,'#fdc16a',.48);
 for(const j of [256,1792])crest(ctx,256,j,106);
});
const carpet=new T.MeshBasicMaterial({map:runnerMap,vertexColors:true});
function library(){
 plane(0,.783,-24.7,4.43,25.3,0xece1de,carpet,0,-PI/2);
 for(const s of [-1,1]){
  for(const z of [-20.5,-29.2])table(s*5.4,z);
  for(const z of [-15.02,-19.19,-23.36,-27.53,-31.7,-35.87]){
   at(9.88*s,.86,z,-PI*s/2,()=>stacks(3.64,5.37,8));
   shadow(9.64*s,.75,z,4.86,5.8)
  }
  wall(9.9*s,-25.5,1.13,25.8,6.55);
  for(const y of [6.71,7.19,15.02])box(9.91*s,y,-25.41,1.35,.27,25.77,wood);
  for(const z of [-13,-17.1,-21.3,-25.47,-29.64,-33.8,-37.94]){
   if(s===1&&z===-25.47){
    // Recessed pier behind the book theatre. The usual sconce crosses its sky.
    column(9.914,.75,z,10.26,.386);
    beam(9.91,8.67,z,9.41,10.6,z,.182,golden);
    continue
   }
   column(s*9.41,.75,z,10.26,.386);
   obstacle(s*9.41,z,.535,10.99);
   lamp(s*8.84,3.71,z,.74,false);
   box(s*9.21,3.6,z,.85,.125,.28,iron)
  }
  for(const x of [4.76,8.32])at(x*s,.86,-37.64,0,()=>stacks(3.32,5.37,8));
  wall(6.65*s,-37.71,7.25,1.3,6.61);
  for(const x of [6.76,8.81])glass(s*x,7.1,-38.24,1.4,7.36,0xffc177);
  flag(5.13*s,15.86,-37.85,1.92);
  at(s*6.86,0,-12.66,PI,()=>glass(0,1.79,0,3.07,6.52,0xdb744e));
  box(s*6.96,10.04,-12.85,7.1,.32,.49,wood)
 }
 rosette(0,10.78,-38.07,4.16);
 rosette(0,12.68,-12.86,2.83);
 for(const z of [-13,-17.1,-21.3,-25.47,-29.64,-33.8,-37.94]){
  box(0,16.42,z,21,.7,.73,wood);
  for(const s of [-1,1]){
   beam(s*9.51,9.8,z,s*7,13.42,z,.28,wood);
   beam(s*7,13.42,z,s*1.8,16.58,z,.28,wood);
   beam(s*9.51,11.7,z,s*4.49,16.59,z,.18,golden);
   beam(s*7,13.42,z,s*7,16.58,z,.16,redwood);
   beam(s*4.5,14.85,z,s*4.5,16.58,z,.13,golden)
  }
 }
 for(const z of [-17.1,-25.47,-33.8]){
  beam(0,16.42,z,0,9.21,z,.06,golden);
  for(const r of [2.37,1.44]){
   const y=6.28+r*.84;
   ring(0,y,z,r,.086,golden,base,PI/2);
   ring(0,y-.15,z,r,.051,iron,base,PI/2);
   for(let j=0;j<10;j++){
    const a=TAU*j/10,px=Math.sin(a)*r,pz=z+Math.cos(a)*r;
    if(!(j%2))beam(px,y,pz,0,11.66,z,.034,iron);
    cyl(px,y+.19,pz,.085,.095,.39,0xffde91,unlit,8);
    orb(px,y+.51,pz,.074,.179,.074,0xffeba1,unlit);
    glow(px,y+.52,pz,1.48,0xff9931,.77)
   }
  }
  orb(0,7.81,z,.53,1.49,.53,0xffd582,unlit);
  glow(0,7.81,z,4.83,0xffaf57,.79);
  pool(0,.781,z,8,0xc76022);
 }
 for(const s of [-1,1]){
  for(const z of [-35.31,-14.25]){
   lamp(s*3.25,.75,z,1.36);obstacle(3.25*s,z,.28,4.5);
   pool(3.25*s,.75,z,4,0xf4772e)
  }
 }
 cyl(0,.95,-36.22,1.46,1.79,.391,redwood,base,10);
 cyl(0,1.53,-36.22,.55,.91,.9,wood,base,10);
 cyl(0,2.01,-36.22,1.18,1.11,.145,golden,base,10);
 obstacle(0,-36.22,1.47,2.27);openBook(0,2.08,-36.22,2,0);
 glow(0,2.66,-36.22,4.64,0xffc36e,.58);
}
campusBatch('書庫與閱覽區',library);
const flyingBooks=[];
for(let i=0;i<14;i++){
 const obj=batch('浮書',()=>openBook(0,0,0,rand(.82,1.32),0),scene,false);
 obj.position.set(rand(2.24,7.9)*(i%2?1:-1),rand(4.14,7.3),rand(-36,-15));
 flyingBooks.push([obj,obj.position.y]);
}
function floatBooks(t){
 flyingBooks.forEach(([o,y],i)=>{
  o.position.y=y+.33*Math.cos(t*.79+i*8);
  o.rotation.set(.22*Math.sin(t+i),t*.31+i,.38*Math.sin(t*.77+i*4))
 })
}
