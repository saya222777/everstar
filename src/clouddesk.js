'use strict';
function buildCloudDesk(api){
 // Local x follows the east wall from north to south. Local z faces the aisle.
 const half=PI/2,{sin,cos}=Math,X=8.73,Z=-.4,sides=[-1,1];
 const walnut=0x512c35,cherry=0x834437,oak=0xa76543,bronze=0xb87a45,gold=0xf0bf63;
 const teal=0x16606a,night=0x172942,slateInk=0x243455,iris=0x906ab3,cream=0xffe2b6,pearl=0xfff7d9;
 const pink=0xff86b4,leaf=0x377953,amber=0xffb639,ice=0x84efff;
 const covers=[teal,0x9a3845,0xbe7041,0x68385f,0x244a6d,0x387261,iris,0xd8855d];
 const records=[
  ['campus','暮星學院',0xffcd65,'第一次轉動星儀時，星光居然落在我的袖口。'],
  ['dorm','星絨宿舍',0xa49aff,'睡前把星系放在枕旁，醒來時枕頭上多了一顆小星星。'],
  ['feast','燭宴餐廳',pink,'用餐巾包起最後一片花瓣，它還帶著蜂蜜的香氣。'],
  ['village','錦鱗水鎮',0xff8755,'鐘聲落進水裡，那尾金魚便游到了屋頂上。'],
  ['dungeon','沉鐘地牢',0xf3ad7b,'沉鐘安靜下來以後，我終於聽見自己的心跳。'],
  ['cave','晶潮洞窟',ice,'水晶亮了，鰩魚在我腳下展開一整片星空。'],
  ['forest','霧鹿森庭',0xb3efad,'白鹿低下頭，讓我替牠摘去鹿角上的落葉。']
 ];
 const earned=i=>!!journal.stamps[records[i][0]],have=()=>records.filter(([id])=>journal.stamps[id]).length;
 const pos=i=>(i-3)*1.009;
 function local(fn){at(X,0,Z,-half,fn)}
 function disk(x,y,z,r,h,c,m=base,n=12){cyl(x,y,z,r,r,h,c,m,n)}
 function hoop(x,y,z,r,w,c,m=base,n=24){ring(x,y,z,r,w,c,m,half,0,0,n)}
 function spokes(n,fn){for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>fn(i))}
 function star(x,y,z,r,c=cream){
  at(x,y,z,0,()=>face([[0,1],[-.16,.173],[-.77,0],[-.16,-.173],[0,-1],[.16,-.173],[.77,0],[.16,.173]],0,c,unlit),r)
 }
 function tome(x,y,z,w,h,d,c,angle=0){
  at(x,y,z,angle,()=>{
   box(0,h*.5,0,w*.9,h*.96,d*.89,cream);
   for(const s of sides)box(w*.465*s,h*.5,0,.071*w,h,d,c);
   box(0,h*.5,.471*d,w,h,.09*d,c);
   for(const u of [.087,.178,.814,.91])box(0,h*u,.522*d,w*.959,.021*h,.016,gold);
   box(0,h*.534,.535*d,w*.62,.319*h,.015,night);
   box(0,h*.512,.555*d,w*.427,w*.427,.017,gold,base,0,0,PI/4)
  })
 }
 function stack(x,y,z,count,w=.627){
  for(let j=0;j<count;j++){
   at(x,y+j*.112,z,rand(-.16,.16),()=>{
    const c=pick(covers);
    box(0,.056,0,w,.081,.401,cream);
    box(0,.056,-.193,w,.108,.034,c);
    for(const h of [.011,.103])box(0,h,0,w+.042,.019,.442,c);
    box(.17,.044,.271,.051,.012,.158,j%2?teal:0xe75241)
   })
  }
 }
 function candle(x,y,z,h){
  disk(x,y+.036,z,.116,.064,bronze);disk(x,y+.072,z,.143,.021,gold);
  disk(x,y+.083+h*.5,z,.076,h,cream);
  for(let i=0;i<3;i++)orb(x+.044*(i-1),y+.041+h,z+.062,.019,.037*(i+1),.019,pearl);
  orb(x,y+h+.17,z,.045,.099,.044,0xffce66,unlit);
  orb(x,y+h+.137,z,.035,.055,.035,pearl,unlit);
  glow(x,y+h+.171,z,1.078,amber,.65)
 }
 function bottle(x,y,z,h,c){
  at(x,y,z,0,()=>{
   orb(0,.331,0,.303,.351,.303,c,flat,1);
   disk(0,.689,0,.116,.36,c);
   disk(0,.818,0,.141,.073,gold);
   disk(0,.907,0,.099,.122,oak);
   hoop(0,.25,0,.287,.016,gold,base,16);
   box(0,.388,.301,.232,.265,.036,cream,base,0,0,.34);
   star(0,.397,.326,.081,c);
   orb(-.119,.501,.241,.027,.078,.022,pearl,unlit)
  },h)
 }
 function lavender(x,y,z,s){
  at(x,y,z,0,()=>{
   cyl(0,.197,0,.263,.17,.391,teal);
   disk(0,.384,0,.285,.073,gold);disk(0,.425,0,.229,.025,walnut);
   spokes(13,j=>{
    const a=rand(.077,.431),h=rand(.839,1.217);
    beam(0,.425,0,0,h,a,.013,leaf,base,4);
    orb(0,.618,a,.048,.219,.093,0x65904b,flat,0,j);
    for(let i=0;i<4;i++)orb(.02*sin(i*3),h-.065*i,a-.015*i,.039+.009*i,.072,.047,[0xffcded,0xc18be0,0x8559ba,0x7945a1][i])
   })
  },s)
 }
 function cabinet(){
  box(0,2.581,-.034,7.532,5.15,.172,walnut);
  box(0,2.863,.07,7.248,3.782,.076,0x153a45);
  for(const s of sides){
   const u=s*3.614;
   box(u,2.55,.352,.202,5.09,.781,cherry);
   for(const q of sides)box(u+.082*q,2.917,.765,.021,4.31,.022,bronze);
   for(const h of [.091,.892,1.947,3.009,4.098,5.019])box(u,h,.391,.264,.106,.86,bronze);
   for(const h of [1.451,2.517,3.583,4.579])star(u,h,.789,.111,gold)
  }
  for(const [h,d] of [[.099,.884],[.931,.892],[2.013,.8],[3.021,.776],[4.106,.732],[5.038,.821],[5.174,.958]]){
   box(0,h,d*.46,7.587,.111,d,cherry);
   box(0,h-.027,d*.959,7.611,.043,.035,bronze);
   box(0,h+.052,d*.942,7.612,.018,.045,gold);
  }
  box(0,.507,.424,7.215,.733,.745,walnut);
  for(let i=0;i<7;i++){
   const x=pos(i);
   box(x,.481,.831,.931,.692,.079,cherry);
   box(x,.489,.879,.818,.572,.029,bronze);
   box(x,.486,.906,.756,.512,.038,walnut);
   box(x,.493,.935,.251,.251,.037,bronze,base,0,0,PI/4);
   orb(x,.527,.993,.054,.058,.062,gold);
   ring(x,.457,1.03,.082,.015,gold,base,0,0,0,14);
   if(i<6){
    const u=x+.504;
    box(u,3.069,.397,.077,1.997,.64,walnut);
    box(u,3.057,.732,.052,1.99,.047,bronze)
   }
   // A dark recess remains visible until the corresponding journey is complete.
   cyl(x,3.572,.159,.384,.384,.069,night,base,32,half);
   ring(x,3.572,.204,.376,.027,bronze,base,0,0,0,28);
   ring(x,3.572,.211,.291,.009,0x476174,base,0,0,0,24);
   for(let j=0;j<8;j++)box(x+.365*sin(j*PI/4),3.572+.365*cos(j*PI/4),.237,.061,.061,.031,gold,base,0,0,PI/4);
   star(x,3.572,.236,.112,0x627e86);
   disk(x,2.114,.46,.314,.069,bronze,base,16);
   disk(x,2.173,.46,.281,.062,teal,base,16);
   hoop(x,2.199,.46,.258,.013,gold,base,20);
   for(let k=0;k<9;k++)star(x+rand(-.372,.371),rand(2.244,2.879),.123,rand(.013,.034),pick([0x649799,0xa88753,0x766396]));
  }
  for(const h of [.999,4.171]){
   for(let i=0;i<6;i++){
    const x=-2.948+i*1.171;
    if(h<2&&i===0){lavender(x,h,.441,.678);continue}
    if(i===1||i===4){
     stack(x,h,.406,3,.852);
     if(i===1)bottle(x-.141,h+.335,.388,.426,iris);
     else{bottle(x+.16,h+.336,.403,.427,teal);bottle(x-.152,h+.336,.414,.312,0xb76357)}
     continue
    }
    let u=x-.502;
    for(let j=0;j<6;j++){
     const w=rand(.108,.19);
     tome(u+w/2,h,.41,w,rand(.44,.791),rand(.372,.481),pick(covers));u+=w+.021
    }
   }
  }
  for(const s of sides)for(let i=0;i<9;i++){
   const x=s*(.491+i*.358),h=5.219+Math.abs(cos(i*.781))*.116;
   box(x,h,.442,.242,.144,.583,walnut);
   box(x,h+.077,.69,.132,.132,.073,bronze,base,0,0,.786)
  }
  ring(0,5.373,.545,.297,.04,gold,base,0,0,0,28);
  star(0,5.411,.691,.293);
  for(const s of sides){
   for(let j=0;j<13;j++){
    const t=j/12,px=s*(.34+t*3.32),py=5.264-.31*sin(t*PI);
    if(j>0)beam(s*(.34+(t-1/12)*3.32),5.264-.31*sin((t-1/12)*PI),.969,px,py,.969,.014,bronze,base,5);
    if(j%2===1){
     beam(px,py,.966,px,py-.147,.966,.009,gold,base,4);
     star(px,py-.238,.967,j%4===1?.093:.136,0xffdd87)
    }
   }
  }
 }
 function miniature(i,c){
  if(i===0){
   orb(0,.374,0,.167,.167,.167,0xffb630,unlit,1);
   for(let k=0;k<3;k++)ring(0,.374,0,.26+.031*k,.017,gold,base,.762*k,k*.947,0,32);
   for(const s of sides)orb(.248*s,.374+s*.135,-.024,.058,.057,.061,s>0?ice:pink,unlit,1);
   for(let j=0;j<12;j++)at(0,.374,0,0,()=>cyl(0,.178,0,0,.033,.072,cream,unlit,5),1,0,j*PI/6)
  }else if(i===1){
   // A spindle, a dream planet and the brass cradle of the little mobile.
   for(const s of sides){
    beam(.208*s,.026,0,.283*s,.562,0,.022,gold);
    orb(.281*s,.581,0,.041,.056,.041,gold)
   }
   ring(0,.341,0,.29,.018,bronze,base,0,0,-.43,28);
   orb(0,.354,0,.201,.193,.19,0x836ed3,flat,1);
   ring(0,.35,0,.271,.014,0xffe497,unlit,half,.07,.535,28);
   ring(0,.353,0,.232,.012,0xff91d2,unlit,half,.07,.535,28);
   orb(-.131,.472,.151,.048,.051,.052,0xddd7ff,unlit);
   orb(.171,.652,0,.059,.062,.06,cream,unlit)
  }else if(i===2){
   cyl(0,.063,0,.139,.102,.126,teal,base,10);
   disk(0,.121,0,.152,.027,gold);
   beam(0,.117,0,-.043,.402,.037,.039,oak,base,6,.019);
   for(let j=0;j<11;j++){
    const a=j*2.399,r=.078+.208*(j%3)/2,u=r*sin(a),v=.741-r-.034*(j%2),w=r*cos(a);
    beam(-.021,.283,0,u,v,w,.014,bronze,base,5);
    orb(u,v,w,.102,.092,.109,[0xd85561,0xff8daa,0xffcd9c][j%3],flat,1);
    orb(u,v+.071,w+.029,.041,.039,.042,pearl,unlit)
   }
   star(.234,.302,.112,.072)
  }else if(i===3){
   // An enamel carp, including mottled scales, a forked tail and whiskers.
   orb(.051,.352,0,.262,.128,.126,0xeb6d32,flat,1);
   orb(.188,.37,.002,.132,.111,.118,cream,flat,1);
   orb(.172,.454,0,.095,.048,.079,0xe54f3f);
   for(const s of sides){
    orb(.226,.385,.113*s,.028,.031,.021,night,unlit);
    orb(.234,.4,.127*s,.011,.013,.008,pearl,unlit);
    beam(.277,.339,.034*s,.358,.269,.046*s,.009,gold,base,4);
    beam(.116,.328,.054*s,.016,.252,.219*s,.069,c,flat,5,.004);
    face([[-.141,.373],[-.308,.358+s*.19],[-.359,.352+s*.221],[-.312,.355+s*.036],[-.186,.339]],0,0xef6c36,base,.021)
   }
   for(let j=0;j<5;j++)orb(.091-j*.056,.369+.031*sin(j*1.631),.112,.032,.032,.021,j%2?cream:gold);
   for(const h of [.081,.135])hoop(0,h,0,h*1.72,.011,ice,unlit,20);
   for(let j=0;j<3;j++)orb(.224+j*.048,.497+j*.076,.039,.032,.032,.032,ice,unlit)
  }else if(i===4){
   ring(0,.371,-.047,.312,.032,bronze,base,0,0,0,22);
   for(let j=0;j<16;j++)at(0,.371,-.047,0,()=>box(0,.317,0,.043,.077,.06,gold),1,0,j*PI/8);
   cyl(0,.381,.044,.104,.163,.26,bronze,base,16);
   cyl(0,.225,.044,.162,.209,.082,gold,base,16);
   for(const y of [.184,.286,.482])hoop(0,y,.044,y===.184?.203:y===.286?.16:.115,.014,cream);
   orb(0,.163,.044,.054,.057,.052,gold);
   ring(0,.562,.037,.068,.012,gold,base,0,0,0,16);
   star(0,.372,.204,.073,ice)
  }else if(i===5){
   for(let j=0;j<10;j++){
    const a=j*2.44,u=.147*sin(a),v=.163*cos(a),h=.171+.118*cos(j*.72)**2;
    beam(u*.28,.037,v*.28,u,h,v,.041,j%2?iris:0x36baca,flat,5,.056);
    beam(u,h,v,u*1.24,h+.078,v*1.24,.056,j%2?0xd88eff:ice,unlit,5,.001)
   }
   orb(0,.464,0,.167,.076,.173,0x2e87ac,flat,1);
   for(const s of sides){
    beam(s*.053,.437,0,.349*s,.591,-.046,.128,0x3f9dba,flat,5,.002);
    beam(s*.111,.511,.089,s*.348,.596,-.048,.013,ice,unlit,4,.002);
    orb(s*.073,.495,.146,.021,.024,.022,ice,unlit)
   }
   beam(0,.437,-.107,-.14,.327,-.268,.019,teal,base,5,.006)
  }else{
   orb(0,.332,0,.172,.213,.128,pearl,flat,1);
   orb(0,.259,.084,.081,.119,.103,cream,flat,1);
   orb(0,.231,.18,.047,.031,.023,night);
   for(const s of sides){
    orb(.087*s,.356,.104,.023,.043,.026,0x13353e);
    beam(.133*s,.401,0,.282*s,.502,-.034,.062,cream,flat,5,.008);
    const points=[[.075,.453],[.126,.561],[.271,.628],[.314,.742]];
    for(let k=1;k<points.length;k++)beam(points[k-1][0]*s,points[k-1][1],-.04,s*points[k][0],points[k][1],-.04,.018,gold);
    for(const [x,y] of [[.153,.58],[.244,.621]]){
     beam(x*s,y,-.036,(x-.017)*s,y+.126,-.064,.015,gold,base,5,.005);
     orb((x-.017)*s,y+.134,-.064,.028,.034,.027,c,unlit)
    }
    orb(.147*s,.111,.03,.082,.064,.098,leaf);
    star(.171*s,.141,.126,.069,cream)
   }
  }
 }
 function parchment(){
  const map=paint(1536,936,(ctx,w,h)=>{
   const g=ctx.createLinearGradient(0,0,w,0);
   for(const [d,col] of [[0,'#d8b478'],[.063,'#fff2c9'],[.4,'#ffefca'],[.5,'#c39260'],[.585,'#f7e6bc'],[.91,'#fff4d9'],[1,'#e1be88']])g.addColorStop(d,col);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  });
  const ctx=map.image.getContext('2d'),paper=ctx.getImageData(0,0,1536,936);
  const surf=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
  const height=u=>.013+.043*sin(PI*((u*2)%1))**.78;
  batch('雲眠小築・行旅筆記',()=>local(()=>{
   at(1.011,1.267,2.382,0,()=>{
    box(0,-.045,0,1.614,.055,1.029,0x833740);
    box(0,-.017,0,1.566,.031,.972,cream);
    for(const s of sides)box(s*.687,-.083,0,.053,.056,1.012,bronze);
    box(.327,-.027,.523,.066,.015,.226,teal);
    const verts=[],tex=[],indices=[];
    for(let i=0;i<=32;i++){
     const u=i/32;
     for(let j=0;j<=1;j++){
      verts.push((u-.5)*1.562,height(u),(.5-j)*.968);tex.push(u,j)
     }
     const k=i*2;
     if(i<32)indices.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setIndex(indices);g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,surf);g.dispose();
   },1,.278)
  }),scene,false);
  const quill=batch('雲眠小築・自書翎',()=>{
   beam(0,0,0,.074,.366,-.057,.004,gold,base,6,.019);
   beam(.05,.274,-.041,.172,.915,-.163,.018,cream,base,6,.003);
   for(let j=0;j<23;j++){
    const u=j/23,x=.065+.104*u,h=.353+.548*u,z=-.056-.097*u;
    const size=.084*sin(PI*(.11+u*.87))**.666;
    for(const s of sides){
     beam(x,h,z,x+size*s,h+.127*(1-u*.42),z-.032,.021,j>16?gold:j%4?iris:0xc7a7ef,flat,5,.002)
    }
   }
   ring(.047,.218,-.034,.044,.008,gold,base,0,0,0,12);
   orb(.047,.219,-.034,.028,.038,.029,ice,unlit)
  },scene,false);
  quill.rotation.y=-half;
  let key='';
  function ink(i,amount,t){
   const stamp=journal.stamps[records[i][0]],r=records[i];
   const rows=stamp?[stamp+'。',...r[3].match(/.{1,8}/gu)]:['還想去的地方',r[1]+'。','留一頁給明天，','把遇見的星光','慢慢寫進來。'];
   const steps=rows.length*8,unit=clamp(Math.floor(amount*steps),0,steps),signature=[i,stamp,unit,have()].join();
   if(key!==signature){
    key=signature;ctx.putImageData(paper,0,0);
    ctx.save();
    for(const x of [48,808]){
     ctx.strokeStyle='#a37349';ctx.lineWidth=4;ctx.strokeRect(x,42,674,844);
     ctx.strokeStyle='#d1a56e';ctx.strokeRect(x+12,54,650,820);
     for(const u of [x,x+674])for(const v of [42,886])compassStar(ctx,u,v,24,4,'#7e4143')
    }
    ctx.textAlign='center';ctx.font='700 71px "DFKai-SB","PMingLiU",serif';
    ctx.fillStyle='#472f49';ctx.fillText('暮星手記',385,176);
    ctx.fillStyle='#63415a';ctx.font='46px "DFKai-SB","PMingLiU",serif';
    ctx.fillText('第 '+(i+1)+' 頁　·　'+r[1],1142,153);
    for(let m=0;m<6;m++){
     ctx.beginPath();ctx.strokeStyle='#b98b6d';ctx.lineWidth=1.68;
     ctx.moveTo(872,303+m*91);ctx.lineTo(1417,303+m*91);ctx.stroke()
    }
    ctx.textAlign='left';ctx.fillStyle='#234152';ctx.font='italic 57px "DFKai-SB","PMingLiU",serif';
    for(let j=0;j<rows.length;j++)ctx.fillText(rows[j].slice(0,clamp(unit-j*8,0,8)),886,288+j*91);
    ctx.textAlign='center';ctx.fillStyle='#8b3648';ctx.font='38px "DFKai-SB","PMingLiU",serif';
    ctx.fillText('七曜收藏　'+have()+' / 7',384,809);
    ctx.beginPath();ctx.fillStyle='#213b59';ctx.arc(383,484,219,0,TAU);ctx.fill();
    strokeCircle(ctx,383,484,227,'#9a6931',5);
    crest(ctx,383,484,201);
    for(let j=0;j<7;j++){
     const a=j*TAU/7;
     compassStar(ctx,383+258*sin(a),484-258*cos(a),j===i?39:27,4,earned(j)?'#ca452b':'#b18b68')
    }
    if(stamp){
     ctx.beginPath();ctx.fillStyle='#a33b43';ctx.arc(1328,774,55,0,TAU);ctx.fill();
     strokeCircle(ctx,1328,774,46,'#ffdea7',3);compassStar(ctx,1328,774,37,8,'#ffeac7')
    }
    ctx.restore();map.needsUpdate=true
   }
   const row=amount===1?rows.length-1:Math.floor(amount*rows.length);
   const k=amount===1?rows[row].length:Math.min(rows[row].length,(amount*rows.length-row)*8);
   const u=(889+57*k)/1536,v=((281+91*row)/936-.5)*.968;
   const h=height(u)+.034+(amount===1?.12+.032*cos(t*1.94):.01*cos(t*32));
   quill.position.set(X-2.382-v*cos(.278)-h*sin(.278),1.267-v*sin(.278)+h*cos(.278),Z+1.011+(u-.5)*1.562);
   quill.rotation.z=-.113-.051*cos(t*(amount===1?.94:18))
   return quill.position
  }
  return ink
 }

 function desk(){
  const rug=paint(1024,1024,(c,w)=>{
   c.fillStyle='#183747';c.fillRect(0,0,w,w);
   for(const [r,d,col] of [[7,9,'#9f6550'],[24,6,'#deb665'],[69,4,'#c99355'],[80,8,'#6f575f'],[101,3,'#dbb274']]){
    c.lineWidth=d;c.strokeStyle=col;c.strokeRect(r,r,w-2*r,w-2*r)
   }
   c.translate(512,512);
   for(let i=0;i<4;i++){
    c.rotate(half);
    for(let j=-7;j<=7;j++)compassStar(c,j*59,465,j%2?18:12,4,j%2?'#c99764':'#f7c795');
    compassStar(c,463,463,37,8,'#e8b367');
    c.beginPath();c.moveTo(-402,401);c.lineTo(-401,263);c.lineTo(-262,401);c.closePath();c.fillStyle='#73525c';c.fill();
    compassStar(c,-348,350,32,8,'#edbd77')
   }
   for(let j=0;j<12;j++){
    c.rotate(PI/6);c.strokeStyle='#966a63';c.lineWidth=6;c.beginPath();c.ellipse(0,185,83,193,0,0,TAU);c.stroke();
    compassStar(c,0,321,24,4,'#dbb573')
   }
   crest(c,0,0,239)
  });
  plane(1.067,.013,2.851,4.967,3.722,0xffffff,new T.MeshBasicMaterial({map:rug,vertexColors:true}),0,-half);
  for(let i=-21;i<=21;i++)box(1.047+i*.113,.018,4.747,.048,.018,.121,i%2?gold:cream);
  shadow(1.094,.014,2.266,5.56,3.138);
  for(const s of sides){
   const u=1.117+s*1.744;
   for(const d of sides){
    const v=2.225+d*.631;
    box(u,.171,v,.211,.29,.221,walnut);
    cyl(u,.56,v,.112,.069,.699,cherry,base,8);
    for(const [r,h] of [[.109,.119],[.142,.28],[.108,.383],[.139,.739],[.161,.846]])disk(u,h,v,r,.047,r>.139?gold:bronze,base,8);
    box(u,.876,v,.236,.179,.247,cherry)
   }
   box(u,.327,2.253,.123,.108,1.307,cherry);
   box(u,.329,2.252,.129,.021,1.301,bronze)
  }
  box(1.133,.897,2.223,3.854,.214,1.444,walnut);
  for(let k=-1;k<=1;k++){
   const u=1.122+k*1.245;
   box(u,.891,2.973,1.139,.174,.055,cherry);
   for(const s of sides)box(u,.892+s*.069,3.01,1.111,.011,.018,gold);
   box(u,.911,3.025,.192,.103,.021,bronze);
   orb(u,.902,3.064,.056,.039,.046,gold);
   ring(u,.857,3.077,.053,.011,gold,base,0,0,0,12)
  }
  box(1.127,1.018,2.23,4.054,.131,1.774,cherry);
  box(1.127,1.015,2.23,4.099,.029,1.813,bronze);
  box(1.127,1.086,2.23,3.932,.019,1.654,oak);
  for(let j=0;j<7;j++)box(1.127,1.096,1.422+j*.264,3.913,.003,.013,walnut);
  box(1.051,1.101,2.303,2.493,.021,1.434,gold);
  box(1.051,1.117,2.303,2.456,.019,1.398,teal);
  for(const s of sides)for(const p of sides)box(1.049+s*1.131,1.133,2.301+p*.611,.102,.014,.102,gold,base,.786);
  box(1.012,1.182,2.132,1.457,.118,.527,walnut);
  box(1.011,1.275,1.946,1.496,.171,.294,cherry);
  // A fluted glass reading lamp and beaded pull chain.
  at(-.434,1.113,1.824,0,()=>{
   disk(0,.043,0,.294,.083,walnut,base,20);
   disk(0,.093,0,.252,.034,gold,base,20);
   cyl(0,.171,0,.093,.232,.146,bronze);
   disk(0,.537,0,.042,.658,gold);
   for(const y of [.259,.359,.728,.81])disk(0,y,0,.077,.034,bronze);
   for(const s of sides)ring(s*.094,.543,0,.147,.019,bronze,base,0,0,0,22);
   const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   cyl(0,.962,0,.145,.424,.344,0x5dbe9e,lampMat,16);
   hoop(0,.79,0,.422,.031,bronze,base,32);
   hoop(0,1.137,0,.162,.023,gold);
   orb(0,.832,0,.172,.167,.172,0xffdd89,unlit,1);
   spokes(16,j=>{
    beam(0,.801,.416,0,1.13,.147,.011,gold,base,4);
    orb(0,.754,.417,.041,.066,.04,j%2?cream:ice,unlit)
   });
   disk(0,1.171,0,.123,.088,bronze);
   orb(0,1.268,0,.045,.091,.046,cream);
   for(let j=0;j<11;j++)orb(.177,.797-j*.024,.15,.011,.015,.011,gold);
   orb(.177,.496,.15,.036,.059,.036,gold);
   glow(0,.758,.061,2.258,amber,.716);
   pool(0,.013,0,1.742,amber)
  });
  at(-.436,1.099,2.667,-.324,()=>{
   box(0,.029,0,.632,.052,.386,cream);
   box(0,.067,0,.568,.019,.352,pearl,base,.122);
   for(const s of sides)beam(.234*s,.081,-.161,0,.081,.043,.007,bronze);
   disk(0,.084,.048,.076,.023,0x9f2944);
   box(0,.106,.049,.048,.009,.048,gold,base,PI/4)
  });
  bottle(.111,1.132,2.847,.283,night);
  for(let i=0;i<3;i++){
   at(.278+i*.163,1.139,1.729,.06*i,()=>cyl(0,.044,0,.064,.064,.688,cream,base,10,0,0,half))
  }
  for(const x of [.223,.641])cyl(x,1.19,1.723,.071,.071,.052,0xad3f4a,base,10,0,0,half);
  stack(2.544,1.095,1.757,4,.83);
  candle(2.553,1.543,1.782,.227);
  bottle(2.877,1.095,2.397,.517,teal);
  bottle(2.583,1.095,2.142,.321,iris);
  // Tea, a saucer, and two shortbread biscuits.
  at(2.551,1.106,2.683,-.28,()=>{
   disk(0,.023,0,.226,.032,cream,base,24);
   hoop(0,.043,0,.221,.012,gold);
   cyl(0,.137,0,.128,.073,.187,pearl,base,18);
   ring(.122,.151,0,.066,.021,gold,base,0,0,0,16);
   hoop(0,.227,0,.13,.011,gold);
   disk(0,.218,0,.121,.016,0x753122,base,20);
   for(const j of [0,1]){
    disk(.261+j*.063,.03+j*.024,.171,.087,.037,0xc98445,base,9);
    for(let i=-1;i<=1;i++)orb(.261+j*.063+.046*i,.049+j*.024,.171+.037*(i%2),.013,.012,.016,walnut)
   }
  });
  // A small velvet chair is left at an angle, with space in front of the diary.
  at(2.489,0,3.761,-2.627,()=>{
   shadow(0,.029,0,1.41);
   for(const s of sides)for(const p of sides){
    beam(.366*s,.056,.348*p,.287*s,.591,.284*p,.049,cherry);
    disk(.366*s,.111,.348*p,.057,.051,gold,base,8)
   }
   box(0,.548,0,.847,.114,.781,walnut);
   orb(0,.662,0,.493,.127,.471,iris,flat,1);
   for(const s of sides){
    beam(.348*s,.541,-.317,.352*s,1.297,-.398,.038,cherry);
    orb(.349*s,1.352,-.392,.067,.091,.066,gold)
   }
   box(0,1.133,-.371,.681,.291,.084,cherry);
   box(0,1.142,-.377,.541,.226,.101,teal);
   star(0,1.144,-.436,.099);
   for(const s of sides)orb(.23*s,1.123,-.428,.039,.037,.047,gold)
  })
 }
 function souvenirs(){
  const pieces=[];
  for(const [i,[id,title,c]] of records.entries()){
   const badge=paint(384,384,(ctx,w,h)=>{
    ctx.translate(192,192);ctx.fillStyle='#1e2a4a';
    ctx.beginPath();ctx.arc(0,0,174,0,TAU);ctx.fill();
    strokeCircle(ctx,0,0,168,'#f8dd8d',11);
    strokeCircle(ctx,0,0,143,'#db8c49',4);
    const color='#'+c.toString(16).padStart(6,'0');
    for(let j=0;j<12;j++){
     ctx.rotate(PI/6);compassStar(ctx,0,-155,8,4,color)
    }
    ctx.fillStyle=color;ctx.font='bold 59px "PMingLiU","Microsoft JhengHei",serif';ctx.textAlign='center';
    ctx.fillText(title.slice(0,2),0,-9);ctx.fillText(title.slice(2),0,59);
    compassStar(ctx,0,-101,28,4,'#fff5d6');compassStar(ctx,0,101,25,4,'#ffdd82')
   });
   const glass=new T.MeshBasicMaterial({map:badge,alphaTest:.5,vertexColors:true});
   const medal=batch('收藏章・'+title,()=>local(()=>{
    plane(pos(i),3.572,.245,.748,.748,0xffffff,glass)
   }),scene,false);
   const treasure=batch('紀念物・'+title,()=>miniature(i,c),scene,false);
   treasure.position.set(X-.483,2.212,Z+pos(i));
   pieces.push({medal,treasure})
  }
  return pieces
 }

 function compose(){
  batch('雲眠小築・七曜珍藏',()=>local(()=>{cabinet();desk()}),scene,false);
  wall(8.271,-.4,1.18,7.617,5.342);
  wall(6.5,.736,1.814,4.09,1.311);
  obstacle(4.965,2.089,.541,1.396);
  const ink=parchment(),pieces=souvenirs();
  const light=new T.PointLight(0xffc169,4.31,5.1);
  light.position.set(6.592,1.876,-.932);scene.add(light);
  const focus=glow(8.021,2.578,0,1.47,amber,.77);
  const quillGlow=glow(6.4,1.43,.821,.483,amber,.721);
  const stars=batch('雲眠小築・微光',()=>{
   for(let j=0;j<32;j++){
    const a=j*2.442,h=.278*cos(j*.453),r=.36+.08*sin(j*.98);
    orb(r*sin(a),h,r*cos(a),.008,.017,.011,j%2?pearl:ice,unlit)
   }
  },scene,false);
  let displayed=-1,signal=0,age=7,page=clamp(Math.floor(Number(api.get('diaryPage',0))||0),0,6);
  let prev='',listed=0;
  function sync(){
   const data=records.map(([id])=>journal.stamps[id]||'').join('|');
   if(prev===data)return;
   listed=have();
   for(let i=0;i<7;i++){
    pieces[i].medal.visible=earned(i);pieces[i].treasure.visible=earned(i)
   }
   if(displayed>=0&&!earned(displayed))displayed=-1;
   prev=data
  }
  function show(i){
   displayed=i;signal=5.2;
   focus.position.z=stars.position.z=Z+pos(i);
   focus.material.color.set(records[i][2]);
   api.burst(X-.863,2.484,Z+pos(i),records[i][2])
  }
  function next(start){
   for(let j=1;j<=7;j++)if(earned((start+j)%7))return (start+j)%7;
   return (start+1)%7
  }
  api.action({x:7.502,z:-2.547,y:2.558,r:2.441,label:()=>'欣賞七曜收藏　·　'+have()+' / 7',
   run(){
    sync();
    if(!listed){api.say('櫃裡留了七個位置。回到學院中庭轉動星儀，就能帶回第一件紀念品。',5400);return}
    show(next(displayed));
    const [id,name,,line]=records[displayed];
    api.say(name+'　·　'+journal.stamps[id]+'　'+line,5400)
   }
  });
  api.action({x:5.674,z:.501,y:1.556,r:2.123,label:()=>age<4.3?'吹乾墨水':'翻開旅行手記',
   run(){
    if(age<4.3){age=5;api.say('墨水乾了。再次翻頁，看看下一段旅程。');return}
    sync();page=displayed>=0&&displayed!==page?displayed:next(page);
    if(listed===1)page=next(-1);
    api.set('diaryPage',page);age=0;
    const [id,name,,line]=records[page];
    if(earned(page)){show(page);api.say('羽筆寫下了「'+name+'」。'+line,6200)}
    else api.say('羽筆替你在手記裡留下一頁，等你從'+name+'帶回故事。',5100)
   }
  });
  function pose(t,dt){
   sync();age=Math.min(8,age+dt);signal=Math.max(0,signal-dt);
   light.intensity=4.27+.23*sin(t*3.127)+.11*sin(t*8.63);
   const amount=clamp(age/4.3,0,1);
   const nib=ink(page,amount,t);
   quillGlow.visible=amount<1;
   if(quillGlow.visible)quillGlow.position.copy(nib);
   focus.visible=stars.visible=signal>0;
   if(signal>0){
    focus.material.opacity=clamp(signal,0,1)*(.572+.217*sin(t*4.441));
    stars.position.set(X-.558,2.612,focus.position.z);stars.rotation.y=t*1.677
   }
   for(const [i,{treasure}] of pieces.entries()){
    if(!treasure.visible)continue;
    const f=displayed===i?clamp(signal,0,1):0;
    treasure.position.x=X-.476-.449*f;
    treasure.position.y=2.239+.034*sin(t*1.39+i)+.068*f;
    treasure.rotation.y=-half+.326*sin(t*.687+i)+f*.682*sin(t*2.613)
   }
  }
  pose(0,0);api.tick(pose)
 }
 compose()
}

