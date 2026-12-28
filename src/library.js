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
// The upper gallery uses a single painted row of books on each shelf.
// Nobbly spines and brass foils are painted in close-up palette colours.
function folioGallery(){
 const saved=seed;
 const volumes=paint(768,512,(c,w,h)=>{
  c.fillStyle='#231728';c.fillRect(0,0,w,h);
  for(let row=0;row<4;row++){
   const y=(row+1)*128-2;
   for(let x=2;x<w-18;){
    const dx=rand(17,44),dy=rand(79,119);
    const col='#'+pick(bookColors).toString(16),g=c.createLinearGradient(x,0,x+dx,0);
    g.addColorStop(0,'#291b28');g.addColorStop(.33,col);g.addColorStop(.81,col);g.addColorStop(1,'#382129');
    c.fillStyle=g;c.fillRect(x,y-dy,dx-1,dy);
    c.fillStyle='#ffe5b42a';c.fillRect(x+5,y-dy,3,dy);
    if(rand()>.28){
     c.fillStyle='#e8bb79';c.fillRect(x+2,y-dy+15,dx-5,3);
     c.fillRect(x+2,y-12,dx-5,2)
    }
    x+=dx
   }
  }
 });
 seed=saved;
 const bound=mat({map:volumes});
 const glassMap=paint(256,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  ['#2b396b','#69aeb4','#ffda9f','#fff0b9','#e08e65'].forEach((a,i)=>g.addColorStop(i/4,a));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(const x of [12,244]){c.fillStyle='#88295870';c.fillRect(x-6,0,12,h)}
  const ink='#703844a0';
  c.strokeStyle=ink;c.lineWidth=3;
  c.beginPath();c.arc(128,143,67,0,TAU);c.moveTo(128,207);c.lineTo(128,377);c.stroke();
  compassStar(c,128,143,64,8,'#ffedb2',.34);
  for(const x of [51,205]){
   c.beginPath();c.moveTo(x,179);c.lineTo(x,356);c.stroke();
   compassStar(c,x,363,15,4,'#f7b867');
  }
  compassStar(c,128,366,27,4,'#ffe599');
  c.fillStyle='#462f44';for(const x of [29,227])c.fillRect(x-3,0,6,512);
  for(const y of [269,428])c.fillRect(0,y,256,6)
 });
 const panes=new T.MeshBasicMaterial({map:glassMap,vertexColors:true});
 // An arched pane sits immediately inside the original lancet.
 const outline=[[-1.26,0],...arc(1.26,3.672),[1.26,0]];
 const lancet=new T.ShapeGeometry(new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y))));
 const {uv,position}=lancet.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/2.52,position.getY(i)/5.5);
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-14.9-4.1*i;
   at(s*9.86,0,z,-s*PI/2,()=>{
    // Recessed shelves behind the rail, ending below the clerestory.
    box(0,8.04,.02,3.86,2.61,.58,redwood);
    plane(0,8.05,.317,3.62,2.56,0xffece1,bound);
    for(let j=0;j<=4;j++)box(0,6.775+.64*j,.174,3.81,.08,.669,wood);
    for(const d of [-1,1]){
     box(d*1.837,8.07,.281,.123,2.63,.331,redwood);
     box(d*1.837,8.07,.451,.034,2.63,.013,golden)
    }
    box(0,9.402,.21,3.89,.14,.82,wood);
    box(0,9.478,.21,3.9,.041,.77,golden);
    b.emit(lancet,matrix(0,9.51,-.261,1,1,1,0,0,0),0xffffff,panes);
    arch(0,9.51,-.25,1.26,3.672,.079,iron,base,5);
    glow(0,11.96,.12,5.18,0xffae71,.23);
    for(const d of [-1,1]){
     const u=d*2.02;
     box(u,7.234,1.83,.11,1.21,.131,redwood);
     box(u,7.704,1.83,.172,.165,.182,golden);
     beam(u,5.53,.42,u,6.5,1.82,.078,wood,base,5);
     beam(u,5.907,.41,u,6.5,1.62,.038,golden,base,5)
    }
    for(let j=-5;j<=5;j++)box(j*.336,7.193,1.829,.047,.922,.049,iron);
    box(0,7.253,1.832,.427,.427,.067,0x2e736d,base,0,0,PI*.25);
    box(0,7.253,1.877,.179,.179,.047,lightGold,base,0,0,PI*.25)
   })
  }
  for(const [y,x,w,h,col] of [[6.584,9.138,2.78,.228,redwood],[6.73,7.83,.24,.078,golden],[6.454,7.968,.288,.079,wood],[7.69,8.026,.185,.122,wood],[7.578,8.026,.08,.039,golden],[6.947,8.026,.12,.066,wood]]){
   box(x*s,y,-25.38,w,h,25.1,col)
  }
  for(const z of s>0?[-15.43,-31.48]:[-23.1,-35.8]){
   // Rolling ladders occupy the narrow strip along the wall.
   const x=8.552*s;
   at(x,0,z,-s*PI/2,()=>{
    for(const d of [-1,1]){
     beam(d*.425,.864,.404,d*.425,6.69,-.748,.062,0x89523d,base,7);
     beam(d*.425,.82,.42,d*.425,1.4,.3,.067,golden,base,7);
     cyl(d*.425,.858,.41,.112,.112,.143,iron,base,10,0,0,PI/2);
     cyl(d*.425,6.55,-.763,.144,.144,.147,golden,base,10,PI/2)
    }
    for(let j=0;j<13;j++)box(0,1.179+j*.41,.341-.081*j,.82,.082,.14,j===0?golden:wood);
    shadow(0,.753,.28,1.55,.925)
   });
   wall(8.723*s,z,1.36,.922,6.64)
  }
 }
 lancet.dispose()
}

// A small reading nook. Animate just the cat's sleeping flank, leaving
// the face and curled tail tucked against the cushions.
let readingCat;
function windowSeat(){
 at(6.3,.75,-35.71,0,()=>{
  shadow(0,0,0,5.55,3.45);
  for(const x of [-1.37,1.37])for(const z of [-.412,.412])box(x,.21,z,.143,.42,.149,wood);
  box(0,.396,0,3.13,.316,1.204,redwood);
  box(0,.552,0,3.14,.043,1.221,golden);
  box(0,.991,-.488,3.17,1.115,.226,wood,base,0,-.12);
  box(0,1.083,-.436,3.047,.87,.234,0x255151,base,0,-.12);
  for(const d of [-1,1]){
   box(.737*d,.662,0,1.445,.223,1.026,0x23615e);
   box(1.572*d,.784,0,.167,.731,1.19,redwood);
   orb(1.57*d,1.136,0,.132,.083,.701,wood);
   orb(1.57*d,1.126,.557,.087,.089,.087,golden)
  }
  // A quilt thrown over the far arm.
  for(const x of [-1.31,-1.11,-.91]){
   box(x,.796,.17,.214,.072,.808,0xaf4748);
   box(x,.516,.563,.219,.563,.081,0xb14b45);
   box(x,.365,.611,.22,.045,.013,lightGold)
  }
  at(1.047,1.076,-.066,0,()=>{
   box(0,0,0,.653,.653,.26,0xdd963d);
   box(0,0,.135,.291,.291,.023,0xffd488,base,0,0,PI/4);
   box(0,0,.153,.162,.162,.012,0x913f3e,base,0,0,PI/4)
  },1,-.186,-.218);
  const fur=0xc66b3d,cream=0xffe0ac;
  readingCat=batch('睡在書庫裡的橘貓',()=>{
   orb(0,0,0,.478,.238,.361,fur,base,1);
   for(let j=0;j<3;j++)orb(-.19+.112*j,.187,-.024,.031,.021,.132,0x9b4a31,base,1)
  },scene,false);
  readingCat.position.set(6.107,1.682,-35.64);
  orb(.162,.933,.177,.248,.212,.224,fur,base,1);
  for(const d of [-1,1]){
   cyl(.16+d*.153,1.113,.183,.012,.094,.219,fur,base,6,0,0,-d*.32);
   orb(.168+d*.086,.886,.374,.092,.081,.049,cream,base,1);
   beam(.167+d*.032,.969,.388,.159+d*.129,.952,.365,.013,0x372536);
   orb(.115+d*.128,.829,.347,.112,.065,.105,cream,base,1)
  }
  orb(.164,.904,.411,.026,.024,.021,0x562d38);
  for(let i=0;i<11;i++){
   const a=1.3+.208*i;
   orb(-.25+.412*Math.cos(a),.862,.109+.291*Math.sin(a),.125,.079,.111,i<2?cream:i%3?0xdb8144:0x8b432d,base,1)
  }
 });
 wall(6.3,-35.71,3.351,1.247,2.33)
}
// Seven bent oak frames below the celestial vault. Both edges of the
// brass inlay, the ribs and the lamp chains follow the same spring line.
const hallRibs=[-13,-17.1,-21.3,-25.47,-29.64,-33.8,-37.94];
const ribY=x=>10.958+8.828*Math.sqrt(Math.max(0,1-(x/9.41)**2));
const crownY=x=>14.97+6.39*Math.sqrt(Math.max(0,1-(x/10.46)**2));
function hallRoof(){
 const arch=(z,w,h,y,r,c,n=8)=>{
  const line=Array.from({length:25},(_,i)=>{
   const a=i*PI/24;
   return V(w*Math.cos(a),y+h*Math.sin(a),z)
  });
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(line),36,r,n,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,base);geo.dispose()
 };
 for(const z of hallRibs){
  arch(z,10.292,6.238,14.955,.268,wood);
  arch(z,9.41,8.828,10.958,.321,wood);
  arch(z,9.145,8.563,10.958,.112,0xb56740,6);
  arch(z,9.051,8.468,10.958,.048,golden,5);
  for(const s of [-1,1]){
   for(const x of [3.49,6.451,8.178]){
    const lo=ribY(x),hi=crownY(x);
    box(s*x,(lo+hi)*.5,z,.215,hi-lo,.247,redwood);
    box(s*x,lo+.383,z,.26,.09,.29,golden);
    beam(s*x,lo,z,s*(x-1.29),crownY(x-1.29)-.17,z,.083,wood)
   }
   box(9.41*s,11.009,z,.849,.171,.862,redwood);
   box(9.41*s,11.116,z,.777,.081,.771,golden)
  }
  box(0,20.52,z,.269,1.52,.293,wood);
  box(0,19.768,z,.617,.617,.723,redwood,base,0,0,PI/4);
  box(0,19.768,z,.341,.341,.76,golden,base,0,0,PI/4)
 }
 for(const x of [-8.178,-6.451,-3.49,0,3.49,6.451,8.178])
  box(x,crownY(x)-.124,-25.437,.161,.212,25.78,wood)
}
function hallLantern(x,z,s){
 beam(x,ribY(x),z,x,8.19+3.44*s,z,.042,iron);
 cyl(x,ribY(x)-.42,z,.149,.096,.232,golden,base,8);
 at(x,8.191,z,0,()=>{
  const r=1.48;
  ring(0,0,0,r,.077,redwood,base,PI/2);
  ring(0,.114,0,r,.037,golden,base,PI/2);
  ring(0,-.611,0,.686,.044,golden,base,PI/2);
  for(let j=0;j<10;j++){
   const a=TAU*j/10,px=Math.sin(a)*r,pz=Math.cos(a)*r;
   if(!(j%2)){
    beam(px,0,pz,0,3.441,0,.029,iron);
    beam(px,0,pz,px*.46,-.612,pz*.46,.029,golden)
   }
   cyl(px,.195,pz,.069,.076,.389,0xffdda1,unlit,7);
   orb(px,.506,pz,.074,.182,.074,0xfff0b4,unlit);
   glow(px,.531,pz,1.386,0xff9d41,.69)
  }
  for(const y of [-.698,.704])cyl(0,y,0,.128,.257,.199,golden);
  cyl(0,1.951,0,.039,.055,3.077,golden,base,6);
  orb(0,0,0,.413,.886,.413,0xffe0a1,unlit,1);
  orb(0,-1.063,0,.143,.284,.143,0xffeba7,unlit);
  glow(0,0,0,4.25,0xffae61,.56)
 },s);
 pool(x,.788,z,6,0xf1a346)
}
function hallDetails(){
 folioGallery();windowSeat();
 for(const z of [-17.1,-25.47,-33.8])for(const s of [-1,1])hallLantern(4.417*s,z,.846);
 // A warm brass reading lamp and a cup on a folded paper coaster.
 for(const x of [-5.4,5.4]){
  at(x,1.861,-29.2+.906,0,()=>{
   box(0,.008,0,.424,.012,.411,0xebc485,base,-.19);
   cyl(0,.029,0,.191,.164,.034,0xffeaca,base,14);
   cyl(0,.115,0,.131,.087,.167,0xb65539,base,14);
   cyl(0,.201,0,.136,.136,.019,lightGold,base,14);
   cyl(0,.212,0,.117,.117,.012,0x642637,base,14);
   ring(.143,.127,0,.067,.018,0xc87839,base,0,0,0,10)
  })
 }
 for(const d of [-1,1]){
  // Gold book corners, curving masonry and slim carved upright mouldings.
  for(const z of hallRibs){
   const x=d*9.41;
   box(x,13.536,z,.302,5.83,.367,wood);
   box(x-.155*d,13.531,z,.052,5.631,.088,golden);
   for(const h of [6.131,6.346,9.759,10.009])cyl(x,h,z,.46,.46,.093,golden,base,10)
  }
 }
}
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
  for(const z of hallRibs){
   if(s===1&&z===-25.47){
    // Recessed pier behind the book theatre. The usual sconce crosses its sky.
    column(9.914,.75,z,10.26,.386);
    beam(9.91,8.67,z,9.41,10.88,z,.182,golden);
    box(9.68,10.912,z,1.063,.213,.727,edge);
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
 at(0,12.68,-12.86,PI,()=>rosette(0,0,0,2.83));
 hallRoof();
 hallDetails();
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
// Shafts are single feathered planes aligned to the tall west windows.
// Clip the lower glow with the actual floor and reading tables. Confine
// this draw and the motes to cameras that can see into the hall.
const readingLight=(()=>{
 const rays=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{moon:nightUniform,dawn:dawnUniform},
  vertexShader:`
   varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec2 v;uniform float moon,dawn;
   void main(){
    float u=abs(v.x-.5)*2.;
    float band=smoothstep(.0,.7,v.y)*(1.-smoothstep(.38,1.,v.y));
    float w=u/(1.09-.28*v.y);
    float shade=1.-smoothstep(.39,1.,w);
    float split=1.-.56*(1.-smoothstep(.01,.15,abs(w-.39)));
    vec3 hue=mix(vec3(1.,.711,.444),vec3(.79,.876,1.),dawn);
    hue=mix(hue,vec3(.422,.561,1.),moon);
    gl_FragColor=vec4(hue,.217*band*shade*split);
   }`
 });
 const shafts=batch('高窗斜照',()=>{
  for(const z of [-17.09,-25.55,-33.78]){
   plane(-4.45,6.19,z,5.29,19.116,0xffffff,rays,PI/2,-.719);
   plane(-2.18,.81,z,11.63,3.827,0xffba6d,litMat,0,-PI/2)
  }
 },scene,false);
 const dust=[],phase=[];
 for(let j=0;j<136;j++){
  const q=j*.6180339887%1,r=j*.41421356%1,a=j*2.399963;
  dust.push(-1.1-6.61*q+Math.sin(a),1.7+q*8.6,-17.09-8.345*(j%3)+1.95*Math.cos(a));
  phase.push(r*TAU)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 geo.setAttribute('phase',new T.Float32BufferAttribute(phase,1));
 const glints=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{t:clockUniform,moon:nightUniform},
  vertexShader:`
   attribute float phase;uniform float t;varying float blink;
   void main(){
    float a=t*.37+phase;
    vec3 p=position+vec3(.3*sin(a*1.09),.35*cos(a),.14*sin(a*.78));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(41./max(.12,-mv.z),1.,9.);
    blink=(.58+.42*sin(3.4*a))*smoothstep(.36,2.,-mv.z);
   }`,
  fragmentShader:`
   uniform float moon;varying float blink;
   void main(){
    float d=length(gl_PointCoord-.5);
    vec3 tone=mix(vec3(1.,.82,.52),vec3(.72,.89,1.),moon);
    gl_FragColor=vec4(tone,(1.-smoothstep(.0,.5,d))*blink);
   }`
 });
 shafts.add(new T.Points(geo,glints));
 return shafts
})();
function hallLife(t){
 const {x,y,z}=camera.position;
 readingLight.visible=Math.abs(x)<12&&z<1&&z>-39&&y<16.85;
 readingCat.visible=z<2&&y<17&&Math.abs(x)<13;
 if(readingCat.visible){
  const breath=.5-.5*Math.cos(t*1.957);
  readingCat.scale.y=1+.062*breath;
  readingCat.position.y=1.682+.012*breath
 }
}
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
