'use strict';
// A second storey behind the village bonbon shop. The downstairs cauldron
// remains accessible through the original entrance.
function sugarFront(api){
 const cauldron=zones.get('village').events.find(e=>e.label==='攪動糖霜魔法鍋');
 const x=cauldron.x,z=cauldron.z-5.491;
 const rose=0xd84760,ivory=0xfff4d2,green=0x195256;
 batch('糖坊・車票',()=>{
  at(x,0,z,PI,()=>{
   box(0,.093,1.078,2.789,.057,2.36,green);
   for(const s of [-1,1]){
    box(s*1.196,.124,1.071,.051,.013,2.3,golden);
    box(s*1.278,.124,1.071,.021,.013,2.3,golden);
    const d=2.064*s;
    cyl(d,.184,.431,.352,.393,.332,green,base,10);
    for(let j=0;j<12;j++)cyl(d,.394+.179*j,.431,.113,.113,.186,j%2?ivory:rose,base,12);
    cyl(d,2.521,.431,.15,.096,.106,golden,base,8);
    orb(d,2.734,.431,.236,.236,.236,0xffec8f,unlit,1);
    glow(d,2.737,.431,2.696,0xff976e,.557)
   }
   plane(0,2.713,.455,2.83,.556,0xffffff,brassSign('星糖製菓室'));
   for(const r of [.757,.927])ring(0,.139,1.179,r,.028,0xffda77,unlit,PI/2)
  })
 },scene,false);
 const token=batch('會飛的金車票',()=>{
  box(0,0,0,.607,.336,.043,0xe9993a);
  for(let i=-1;i<=1;i++)box(.161*i,0,0,.042,.312,.057,ivory);
  box(0,0,0,.142,.142,.086,0xffeda3,unlit,0,0,PI/4);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   beam(.294*s,0,0,(.669-j*.069)*s,.312-j*.149,0,.062,0xfff5cd,unlit,6,.011)
  }
 },scene,false);
 api.tick(t=>{token.position.set(x,1.894+.165*Math.cos(t*2.763),z-1.179);token.rotation.set(0,.477*Math.sin(t*1.896),.104*Math.sin(2.485*t))});
 api.action({x,z:z-1.179,y:2.329,r:2.642,portal:'sugar',label:'拿金車票上樓做蛋糕',run(){
  transfer('sugar')
 }})
}
const sugarShop=(()=>{
 // Leave the shop floor, train and windows at their original level.
 const lift=1.5,ceiling=9+lift;
 const {sin,cos}=Math,sides=[-1,1],cocoa=0x482537,oak=0x763a35,caramel=0xb3663f,peach=0xffb493,berry=0xb5284c,cream=0xffe6b5;
 const mint=0x80d4c0,malachite=0x23736d,pine=0x133e46,cherry=0xe44455,ivory=0xfff1ce,gold=0xe9ac51,gleam=0xffda84;
 const hand=(v,a,r,c=gold)=>at(0,0,.021,0,()=>{box(0,r*.356,v,.062,r*.967,.05,c);box(0,r*.938,v,.131,.131,.062,c,base,0,0,PI/4)},1,0,a);
 function chamber(api){
  // Soft biscuit tiles and a green dado leave the confectionery as the
  // most colourful object in the room. Keep brass only on the leading edges.
  const tileMap=paint(512,512,(c,w,h)=>{
   c.fillStyle='#955f55';c.fillRect(0,0,w,h);
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=128*i,y=128*j,wash=c.createLinearGradient(x,y,x+90,y+97);
    wash.addColorStop(0,(i+j)%2?'#d9957d':'#ffe1ba');wash.addColorStop(1,(i+j)%2?'#c58276':'#eec5a4');
    c.fillStyle=wash;c.fillRect(x+1,y+1,126,126);
    c.fillStyle='#fff3dd80';c.fillRect(x+1,y+1,126,2)
   }
  });
  const silkMap=paint(256,256,(c,w,h)=>{
   c.fillStyle='#f1bc99';c.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
    const x=w*(i+.5)/4;c.fillStyle='#ffdbb270';c.fillRect(x-18,0,36,h);
    c.fillStyle='#ffe6ac89';c.fillRect(x+19,0,2,h)
   }
  });
  const tile=mat({map:tileMap}),silk=mat({map:silkMap});
  const rugMat=new T.MeshBasicMaterial({map:paint(1024,1024,(c,w,h)=>{
   c.clearRect(0,0,w,h);c.translate(512,512);
   const band=(r,s)=>{c.fillStyle=s;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()};
   for(let i=0;i<32;i++){
    c.save();c.rotate(TAU*i/32);c.translate(0,448);
    band(54,'#572439');band(51,'#c48651');band(47,'#8f344b');c.restore()
   }
   band(460,'#812946');band(454,'#f3b265');band(449,'#862e48');
   for(const r of [362,374,437])strokeCircle(c,0,0,r,'#e9a871',r===374?5:3);
   for(let i=0;i<24;i++){
    c.rotate(PI/12);c.fillStyle='#aa4851';c.beginPath();c.ellipse(0,406,22,27,0,0,TAU);c.fill();
    compassStar(c,0,406,21,4,'#ffc47a',.44);
    c.fillStyle='#eaa070';c.beginPath();c.arc(52,405,4,0,TAU);c.fill()
   }
   band(348,'#70263e')
  }),alphaTest:.5,vertexColors:true});
  // The upper windows are painted glass. Clear lower sections look through
  // a real opening onto lanterns, rooftops and the river outside.
  const vista=paint(2048,768,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [f,col] of [[0,'#302054'],[.32,'#8755a3'],[.55,'#ed8996'],[.75,'#ffcd99'],[1,'#cc707e']])g.addColorStop(f,col);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<218;i++)compassStar(c,rand(0,w),rand(0,438),rand(1,6),4,'#fff4bb');
   c.fillStyle='#fff4c6';c.beginPath();c.arc(1051,315,99,0,TAU);c.fill();strokeCircle(c,1051,315,123,'#fff3bc',2);
   for(let j=0;j<4;j++){
    c.fillStyle=['#85518a','#653b74','#513565','#302644'][j];
    c.beginPath();c.moveTo(0,h);
    for(let x=0;x<=w+68;x+=64)c.lineTo(x,411+66*j+51*cos(x/126+j)+rand(0,44));
    c.lineTo(w,h);c.fill()
   }
  });
  const dusk=new T.MeshBasicMaterial({map:vista,vertexColors:true});
  // The fanlight is frosted around a clear amber centre.
  const glass=paint(512,256,(c,w,h)=>{
   c.translate(w/2,h);
   c.beginPath();c.arc(0,0,256,PI,TAU);c.clip();
   const tint=c.createRadialGradient(0,0,22,0,0,266);
   for(const [v,col] of [[0,'#fff1b2'],[.4,'#ffd092'],[.74,'#db7b74'],[1,'#99516c']])tint.addColorStop(v,col);
   c.fillStyle=tint;c.fillRect(-256,-256,512,256);
   c.save();c.strokeStyle='#6c3642';c.lineWidth=5;
   for(let j=0;j<8;j++){
    c.rotate(PI/9);c.beginPath();c.moveTo(-86,0);c.lineTo(-259,0);c.stroke()
   }
   c.restore();
   for(const [r,col] of [[224,'#ae6254'],[217,'#fbc683'],[214,tint],[93,'#7e3941'],[84,'#e99b52'],[78,'#fff4ba']]){
    c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
   }
   for(let i=-4;i<=4;i++){
    c.save();c.rotate(i*PI/9);c.strokeStyle='#874455';c.lineWidth=4;c.beginPath();c.moveTo(0,-91);c.lineTo(0,-214);c.stroke();c.restore()
   }
  });
  const leaded=new T.MeshBasicMaterial({map:glass,alphaTest:.5,vertexColors:true});
  function rails(w){
   for(const [y,h,d,c] of [[.716,1.432,.202,malachite],[.153,.242,.327,pine],[1.348,.139,.278,oak],[1.416,.063,.318,gold],[4.568,.126,.243,berry],[4.656,.069,.269,gold],[8.32,.55,.264,malachite],[8.12,.069,.283,gold],[8.585,.157,.37,oak],[8.699,.147,.394,gold],[8.87,.237,.45,cocoa]]){
    box(0,y>8?y+lift:y,0,w,h,d,c)
   }
   const count=Math.floor(w/1.41),step=w/count;
   for(let i=0;i<count;i++){
    const x=(i+.5)*step-w/2;
    box(x,.773,.107,step-.126,.878,.053,pine);
    box(x,.773,.142,step-.224,.786,.031,malachite);
    box(x,8.345+lift,.142,.156,.156,.026,caramel,base,0,0,PI/4)
   }
  }
  function capital(x){
   box(x,ceiling/2,.066,.458,ceiling,.328,oak);
   box(x,ceiling/2,.185,.241,ceiling,.196,malachite);
   for(const v of sides)box(x+v*.139,ceiling/2,.263,.037,ceiling,.066,gold);
   for(const y of [.327,1.251,4.4,4.723,7.879+lift,8.082+lift]){
    box(x,y,.128,.617,.104,.437,gold);box(x,y+.119,.129,.546,.127,.38,pine)
   }
   for(const v of sides){
    box(x,4.09+v*.416,.321,.208,.208,.081,gleam,base,0,0,PI/4);
    beam(x+.218*v,7.104+lift,.169,x+v*1.232,8.101+lift,.169,.086,oak,base,6)
   }
   box(x,6.36+lift/2,.286,.232,2.024+lift,.048,berry);
   for(let i=0;i<4;i++)box(x,5.609+i*(.457+lift/3),.316,.09,.09,.021,cream,base,0,0,PI/4)
  }
  function city(){
   plane(0,7,-19,72,27,0xffffff,dusk);
   box(0,-2.23,-9,72,.071,20,0x3e7587);
   for(let i=0;i<20;i++){
    const x=3.28*(i-9.5),h=rand(2.3,5.846),z=rand(-14.9,-9.87),roof=pick([berry,malachite,pine,0x686491]);
    box(x,h/2-2,z,3.21,h,3.213,pick([0xf2bea3,0xd2876d,0xe9af8b,0xe38f79]));
    for(const d of sides){
     box(x+d*.851,h-.985,z,2.58,.228,3.49,roof,base,0,0,-d*.7854);
     box(x+1.43*d,h/2-2,z+1.623,.192,h,.137,oak);
     for(let j=0;j<Math.floor(h*.591);j++){
      const y=j*1.613-.927;
      box(x+.766*d,y,z+1.619,.869,1.173,.062,oak);
      box(x+.766*d,y,z+1.667,.72,1.031,.067,pick([0xffbc7a,0xffb87a,0xffebba]),unlit);
      box(x+.766*d,y,z+1.705,.06,.99,.035,oak);
      box(x+.766*d,y,z+1.705,.72,.056,.03,oak)
     }
    }
    face([[x-1.59,h-2],[x+1.59,h-2],[x,h-.324]],z+1.673,oak);
    cyl(x,h-1.438,z+1.689,.377,.377,.053,0xffdf86,unlit,12,PI/2);
    box(x+.842,h-.559,z, .418,2.431,.461,cocoa)
   }
   for(let j=0;j<2;j++){
    const x=j?-12:10,z=-15;
    box(x,2,z,3.71,10,3.716,0x875263);
    cyl(x,9.974,z,.18,3.086,6.086,malachite,base,4,0,PI/4);
    for(const a of [-1,0,1])box(x+.819*a,5.677,z+1.873,.354,1.513,.113,0xffc563,unlit);
    orb(x,13,z,.196,.252,.196,gold)
   }
   for(let i=0;i<55;i++){
    const x=rand(-18,18),y=rand(1.17,9.27),z=rand(-8.2,-3.1),r=rand(.119,.376);
    cyl(x,y,z,r,r,r*1.663,0xffbb5b,unlit,8);
    cyl(x,y-r*.856,z,r*.759,r*.724,.049,berry,base,8);
    beam(x,y-r*.763,z,x,y-r*2,z,.023,cherry,base,5)
   }
  }
  function bay(x){
   at(x,0,0,0,()=>{
    box(0,6.306+lift/2,-.125,5.5,3.637+lift,.26,0xffedd1,silk);
    for(const s of sides)box(s*2.392,2.963,-.116,.724,3.094,.24,cream);
    plane(0,5.673,.083,4.32,2.16,0xffffff,leaded);
    for(let i=0;i<20;i++){
     const a=i*PI/20,f=a+PI/20;
     beam(2.163*cos(a),4.593+2.163*sin(a),.138,2.163*cos(f),4.593+2.163*sin(f),.138,.128,pine,base,8);
     beam(2.278*cos(a),4.593+2.278*sin(a),.128,2.278*cos(f),4.593+2.278*sin(f),.128,.043,gold,base,6)
    }
    for(let j=-2;j<3;j++){
     box(j*1.043,2.957,.09,j%2===0?.137:.057,3.157,.179,pine);
     box(j*1.043,2.957,.183,.027,3.156,.037,gold)
    }
    for(const y of [1.536,3.887,4.519])box(0,y,.159,4.266,.077,.093,oak);
    box(0,1.477,.121,4.376,.119,.497,caramel);
    for(const side of sides)for(let i=0;i<4;i++){
     
     beam(side*(2.127-.032*i),1.515,.261,side*(2.07-.234*i),4.457,.248,.1,i%2?berry:cherry,base,8,.169);
     orb(side*(2.06-.24*i),4.415,.254,.217,.217,.183,berry,flat,1)
    }
    for(const s of sides)beam(s*1.843,2.661,.416,s*2.193,2.715,.429,.048,gold)
   })
  }
  batch('糖坊・鑲金木作與彩窗',()=>{
   box(0,-.143,0,24.33,.285,22.34,0xffffff,tile);
   box(0,ceiling+.159,0,24.5,.32,22.5,0xffd495,silk);
   plane(0,.017,0,9.01,9.01,0xffffff,rugMat,0,-PI/2);
   for(const s of sides){
    at(0,0,-11*s,s>0?0:PI,()=>{
     box(0,ceiling/2,-.203,24.25,ceiling,.394,0xffeacf,silk);
     rails(24);
     for(let i=-2;i<=2;i++)capital(i*5.853)
    });
    at(-12*s,0,0,s*PI/2,()=>{
     rails(22);
     for(let i=-2;i<=2;i++)capital(i*5.501);
     for(let j=-1.5;j<=1.5;j++)bay(j*5.5);
     city()
    });
    wall(0,-s*11.026,24.41,.563,ceiling);wall(-s*12.023,0,.551,22.549,ceiling);
    if(s===1)for(let i=-2;i<=2;i++){
     const x=5.33*i;
     box(x,8.844+lift,0,.23,.337,22.09,oak);
     box(x,8.664+lift,0,.113,.069,22.09,gold);
     box(0,8.863+lift,i*4.88,24.1,.246,.232,oak);
    }
    for(let j=0;j<4;j++){
     const z=(j-1.5)*5.5;
     plane(s*8.67,.023,z,6.04,7.7,0xbd7b52,litMat,s*PI/2,-PI/2)
    }
    for(const j of [1,2,3]){
     const x=5.846*s,z=5.239*j-10.492;
     box(11.053*s,.009,z,.152,.032,5.238,pine);
     box(11.181*s,.014,z,.069,.034,5.235,caramel)
    }
   }
   pool(0,.045,0,7.68,0xff943b);
   for(const r of [2.183,2.303,2.696,3.361])ring(0,8.589+lift,0,r,.073,gold,base,PI/2);
   cyl(0,8.753+lift,0,3.41,3.382,.235,berry,base,48);
   for(let i=0;i<32;i++)at(0,0,0,i*PI/16,()=>{
    box(0,8.568+lift,3.013,.264,.108,.264,i%2?cream:gold,base,PI/4)
   })
  },scene,false)
 }
 function fixtures(api){
  const roman=paint(768,768,(c,w,h)=>{
   c.translate(384,384);
   c.fillStyle='#ffefc9';c.fillRect(-384,-384,768,768);
   for(const [r,col,width] of [[372,'#924129',13],[335,'#af5e39',4],[244,'#bf8441',4],[223,'#693135',4]])strokeCircle(c,0,0,r,col,width);
   for(let i=0;i<60;i++){
    c.rotate(PI/30);c.fillStyle='#973b3e';c.fillRect(i%5?-2:-5,341,i%5?4:10,i%5?13:21)
   }
   c.font='600 49px Georgia';c.textAlign='center';c.fillStyle='#602c32';
   for(const ch of 'XII I II III IV V VI VII VIII IX X XI'.split(' ')){c.fillText(ch,0,-269);c.rotate(PI/6)}
   for(let j=0;j<12;j++){
    c.rotate(PI/6);c.fillStyle='#dc9766';c.beginPath();c.moveTo(-22,-196);c.lineTo(0,-59);c.lineTo(22,-196);c.lineTo(0,-217);c.fill()
   }
   compassStar(c,0,0,155,12,'#cf6364',.426);strokeCircle(c,0,0,84,'#902942',4)
  });
  const clockMat=new T.MeshBasicMaterial({map:roman,vertexColors:true});
  function clock(x,y,z){
   at(x,y,z,0,()=>{
    for(let i=0;i<26;i++)at(0,0,0,0,()=>{
     box(0,1.926,0,.239,.239,.191,berry,base,0,0,PI/4);
     beam(0,1.909,0,0,i%2?2.31:2.151,0,.127,gold,base,5,.007)
    },1,0,i*PI/13);
    for(const [r,d,c] of [[1.831,0,cocoa],[1.752,.074,gold],[1.641,.123,pine],[1.511,.151,gold]]){
     cyl(0,0,d,r,r,.256,c,base,48,PI/2)
    }
    const disk=new T.CircleGeometry(1.45,64);
    b.emit(disk,matrix(0,0,.287,1,1,1,0,0,0),0xffffff,clockMat);disk.dispose();
    for(let i=0;i<24;i++)at(0,0,0,0,()=>orb(0,1.59,.253,.054,.054,.051,gleam,unlit),1,0,PI*i/12);
    orb(0,0,.43,.138,.138,.102,gold,flat,1);
    for(const s of sides){
     for(let i=0;i<3;i++){
      const d=2.556+i*.334;
      beam(s*1.68,-.522,0,s*(d+.38),.319+.363*i,0,.281,i===1?berry:malachite,base,7,.034);
      beam(s*1.632,-.651,.098,s*(d+.414),.227+.374*i,.11,.121,gold,base,6,.031)
     }
     box(s*4.401,.827,.01,.127,1.862,.172,cocoa);
     for(let i=-3;i<=3;i++)at(s*4.401,0,.079,0,()=>box(0,1.073,-.031,.121,i%2?.532:.997,.086,gold),1,0,PI*i/8);
     cyl(s*4.401,0,.091,.625,.625,.207,malachite,base,16,PI/2);ring(s*4.401,0,.214,.611,.037,gold,base,0,0,0,24);
     orb(s*4.401,0,.261,.428,.428,.224,0xffdc87,unlit,1);glow(s*4.401,0,.522,3.051,0xffae49,.802)
    }
   })
  }
  const clockY=6.309+lift/2;
  const hands=[0,1].map(i=>{
   const part=batch('焦糖鐘・時針',()=>hand(.012+i*.071,0,i?.858:1.184,i?berry:pine),scene,false);
   part.position.set(0,clockY,-10.296);return part
  });
  const drops=[];
  function sweetLamp(x,y,z,s){
   at(x,y,z,0,()=>{
    cyl(0,.12,0,.296,.255,.152,oak,base,10);
    cyl(0,.243,0,.159,.199,.114,gold,base,12);
    cyl(0,.451,0,.052,.052,.451,oak,base,10);
    cyl(0,.798,0,.204,.381,.433,0xffcc69,unlit,12);
    for(const v of sides)ring(0,.791+.209*v,0,v>0?.208:.382,.024,berry,base,PI/2,0,0,16);
    orb(0,1.123,0,.051,.125,.051,gold);
    glow(0,.827,0,2.85,0xffae48,.55)
   },s)
  }
  function foliage(x,z,scale){
   shadow(x,0,z,2.55*scale);
   at(x,0,z,0,()=>{
    cyl(0,.428,0,.524,.362,.834,malachite,base,12);
    for(const [y,r] of [[.086,.439],[.711,.542],[.863,.592]])cyl(0,y,0,r,r,.079,gold,base,12);
    cyl(0,.832,0,.51,.509,.076,cocoa,base,12);
    for(let i=0;i<16;i++)at(0,0,0,i*2.399,()=>{
     const y=rand(1.185,2.411),z=rand(.451,.781);
     beam(0,.72,0,0,y,z,.032,0x385d38);
     for(const s of sides)at(0,y-.146,z,0,()=>{
      orb(0,0,0,.186,.452,.113,pick([0x3a8057,0x8eab49,0x26736a]),flat,0)
     },1,.543,s*.409);
     if(i%3===0)for(let j=0;j<6;j++)at(0,y+.247,z,j*PI/3,()=>{
      orb(0,0,.113,.114,.136,.1,i%2?0xffcf68:0xff718c,flat,0);
      orb(0,.051,0,.084,.118,.074,0xffb565,flat)
     })
    })
   },scale);obstacle(x,z,scale*.617,scale*2.68)
  }
  // A pair of tiny regulars sharing the last macarons by the window.
  const guests=[];
  function dormouse(parent,side){
   const coat=side>0?0x21615e:0xa24554,fur=side>0?0xd3967a:0x94524a,dot=0x3b2234;
   const ball=(x,y,z,w,h,d,col,a=0)=>b.emit(roundIco,matrix(x,y,z,w,h,d,0,0,a),col,base);
   const feet=batch('靠窗的常客',()=>{
    ball(0,.219,0,.217,.264,.196,coat);
    ball(0,.187,.133,.166,.19,.102,cream);
    for(const s of sides){
     ball(.119*s,.037,.126,.109,.061,.137,peach);
     ball(.174*s,.187,.159,.076,.081,.13,fur);
     ball(.157*s,.229,.281,.068,.067,.083,cream);
     ball(.082*s,.318,.19,.084,.047,.033,caramel,s*.416)
    }
    orb(0,.308,.217,.046,.046,.032,gold,base,1);
    cyl(0,.221,.261,.132,.132,.052,side>0?cherry:mint,base,16,PI/2);
    cyl(0,.221,.298,.121,.123,.037,cream,base,16,PI/2);
    cyl(0,.221,.335,.128,.125,.051,side>0?cherry:mint,base,16,PI/2);
    const points=[[0,.066,-.07],[.286*side,.066,-.264],[.412*side,.014,-.11],[.463*side,-.121,.17],[.509*side,-.293,.249],[.567*side,-.34,.15]];
    for(let k=1;k<points.length;k++){
     beam(...points[k-1],...points[k],.023,peach,base,6);
     orb(...points[k],.026,.026,.026,peach)
    }
   },parent,false);
   const head=batch('草莓醬與薄荷糖',()=>{
    ball(0,0,0,.301,.26,.256,fur);
    for(const s of sides){
     ball(.233*s,.177,-.042,.139,.149,.086,fur);
     ball(.233*s,.184,.013,.104,.11,.049,peach);
     ball(.067*s,-.091,.202,.137,.117,.105,cream);
     ball(.172*s,-.066,.197,.054,.027,.024,0xeb7f79);
     ball(.103*s,.01,.239,.03,.041,.025,dot);
     ball(.103*s-.007,.017,.263,.009,.009,.005,ivory);
     for(const k of sides)beam(.142*s,-.087,.266,.287*s,-.077+k*.041,.291,.005,cream,base,4)
    }
    ball(0,-.051,.304,.043,.031,.026,dot);
    at(-.06,.244,.057,0,()=>{
     ball(0,0,0,.218,.084,.207,coat);ball(0,.072,0,.111,.055,.139,coat);
     for(const s of sides)ball(.042*s,.132,0,.031,.076,.046,0x4f965e,-s*.79);
     orb(0,.126,.111,.047,.049,.042,gleam,base,1)
    },1,.06,.241)
   },feet,false);
   head.position.set(0,.553,.038);
   feet.position.set(side*1.175,.814,-.121);feet.rotation.y=-side*.735;
   feet.scale.setScalar(1.171);guests.push({head,side})
  }
  function booth(x,z,yaw,index){
   if(index===0){
    const table=new T.Group();table.position.set(x,0,z);table.rotation.y=yaw;scene.add(table);
    for(const s of sides)dormouse(table,s)
   }
   at(x,0,z,yaw,()=>{
    shadow(0,0,0,4.014,3.363);
    for(const s of sides){
     at(s*1.175,0,-.17,-s*.769,()=>{
      for(const d of sides)for(const u of sides)beam(.271*d,.012,.265*u,.233*d,.55,.194*u,.059,oak,base,7,.081);
      cyl(0,.551,0,.443,.439,.13,oak,base,16);
      cyl(0,.645,0,.409,.436,.095,gold,base,16);
      orb(0,.674,0,.477,.141,.476,berry,flat,1);
      for(const u of sides)beam(u*.294,.57,-.282,u*.338,1.299,-.48,.043,oak);
      orb(0,1.209,-.444,.477,.442,.099,gold,flat,1);
      orb(0,1.209,-.38,.412,.38,.094,berry,flat,1);
      box(0,1.24,-.291,.144,.144,.04,gold,base,0,0,PI/4)
     })
    }
    for(const [y,r,h,c] of [[.095,.458,.151,pine],[.191,.372,.09,gold],[.568,.143,.758,cocoa],[.822,.25,.079,gold],[.945,.881,.166,caramel],[1.012,.893,.056,gold],[1.058,.864,.052,ivory]])cyl(0,y,0,r,r,h,c,base,24);
    for(const s of sides){
     const tone=index%2?berry:malachite;
     cyl(s*.52,1.119,.122,.24,.194,.04,cream,base,12);
     cyl(s*.52,1.237,.122,.166,.119,.191,tone,base,16);
     cyl(s*.52,1.333,.122,.168,.167,.026,gold,base,16);
     cyl(s*.52,1.347,.122,.143,.144,.016,oak,base,16);
     ring(s*.694,1.249,.121,.069,.019,tone,base,0,0,0,12);
     beam(s*.371,1.116,.269,s*.562,1.116,.459,.014,gold)
    }
    sweetLamp(0,1.098,-.366,.773);
    if(!index){
     cyl(0,1.11,.263,.264,.228,.052,cream,base,22);
     for(let k=0;k<8;k++)orb(.161*cos(k*1.812),1.098,.578+.096*sin(k),.029,.024,.026,caramel)
    }
    for(let j=0;j<3;j++){
     const tone=[cherry,mint,caramel][(index+j)%3];
     const y=(index?1.181:1.21)+j*.141;
     cyl(0,y,.294,.157,.151,.144,tone,base,12);
     cyl(0,y,.294,.16,.159,.031,ivory,base,12)
    }
   });
   for(const d of [-1,1])obstacle(x+1.175*d*cos(yaw)-.17*sin(yaw),z-1.175*d*sin(yaw)-.17*cos(yaw),.434,1.611);
   obstacle(x,z,.87,1.834)
  }
  api.tick(t=>{
   for(const {head,side} of guests){
    const k=t+side*1.52;
    head.rotation.set(.068+.275*Math.max(0,sin(1.259*k))**8,.153*cos(k*.78)-.239*side,.074*sin(1.52*k));
    head.position.y=.553-.04*Math.max(0,sin(1.259*k))**8+.013*sin(k*2.34)
   }
  });
  function candyPole(s){
   const x=s*2.143;
   cyl(x,1.904,0,.156,.168,3.812,ivory,base,16);
   for(let j=0;j<84;j++){
    const a=j*PI/6;
    beam(x+.122*cos(a),.087+j*.043,.122*sin(a),x+.122*cos(a+.524),.13+j*.043,.122*sin(a+.524),.071,berry,base,6)
   }
   for(const y of [.215,3.538])cyl(x,y,0,.269,.259,.377,gold,base,12);
   orb(x,4.043,0,.316,.316,.316,0xffdb87,unlit,1);
   glow(x,4.213,-.141,3.97,0xffa65c,.649)
  }
  batch('製菓室・留座與售票口',()=>{
   clock(0,clockY,-10.626);
   for(const s of sides){
    for(const z of [-8.816,8.884])foliage(10.483*s,z,1.126);
    foliage(s*6.131,9.686,.895);
    booth(s*8.935,6.281,-s*.892,s+1);
    booth(s*9.183,-5.948,s*1.168,s+2);
    const z=-10.158;
    for(let j=0;j<3;j++){
     const x=s*(6.998+1.441*j);
     at(x,2.203,z,0,()=>{
      box(0,.279,0,1.353,3.972,.242,pine);
      box(0,.309,.14,1.228,3.791,.083,caramel);
      for(let h=0;h<6;h++){
       const y=-1.396+h*.618;
       box(0,y,.242,1.287,.077,.707,oak);
       box(0,y,.577,1.285,.033,.077,gold);
       for(let k=-1;k<=1;k++){
        const c=pick([mint,cherry,berry,cream,0xe6af69,0x8a658f]);
        const r=rand(.221,.405);
        const v=k*.352;
        cyl(v,y+.049+r*.5,.36,.147,.157,r,c,base,8);
        cyl(v,y+.052+r,.36,.111,.158,.079,gold,base,8);
        cyl(v,y+.104+r,.36,.121,.121,.062,berry,base,8);
        box(v,y+.065+r*.48,.51,.151,.109,.021,ivory)
       }
      }
     })
    }
    wall(8.482*s,-10.19,4.436,1.215,4.455);
    for(let j=0;j<3;j++){
     at((7.213+j*1.471)*s,0,10.636,PI,()=>{
      const k=j===1?berry:malachite;
      box(0,3.043,0,1.179,2.761,.127,pine);box(0,3.044,.111,1.061,2.623,.136,gold);
      box(0,3.044,.195,.964,2.528,.052,k);
      for(let i=0;i<3;i++){
       const y=2.111+i*.94;box(0,y,.24,.268,.268,.048,ivory,base,0,0,PI/4);box(0,y,.28,.124,.124,.051,gold,base,0,0,PI/4)
      }
      for(const u of sides)beam(.23*u,2.59,.243,.23*u,3.51,.243,.024,gleam)
     })
    }
   }
   at(0,0,10.509,PI,()=>{
    box(0,1.974,0,4.041,3.945,.469,cocoa);
    for(const s of sides){
     candyPole(s);box(.916*s,1.822,.245,1.772,3.642,.171,malachite);
     box(.913*s,1.022,.341,1.416,1.482,.088,pine);
     box(.913*s,1.022,.406,1.267,1.341,.057,malachite);
     const x=1.049*s;
     cyl(x,2.617,.389,.637,.637,.118,gold,base,24,PI/2);
     cyl(x,2.617,.469,.534,.534,.077,0xffc36e,unlit,24,PI/2);
     for(const a of [-1,1])box(x,2.618,.538,.049,1.085,.055,pine,base,0,0,PI/4*a);
     box(.208*s,1.462,.413,.111,.679,.128,gold);
     orb(.208*s,1.537,.527,.103,.102,.123,gleam,flat,1);
     for(let j=0;j<6;j++){
      box((.181+j*.344)*s,4.215,.24,.346,.119,.971,j%2?ivory:berry,base,0,.297);
      orb((.181+j*.344)*s,3.947,.692,.177,.261,.079,j%2?ivory:berry,flat,1)
     }
    }
    plane(0,3.623,.494,2.289,.508,0xffffff,brassSign('錦鱗水鎮'))
   });
   wall(0,10.559,4.729,1.218,4.719);
   // Carved ceiling frames for the distant music-box silhouettes.
   for(const d of [-1,1])for(const s of sides)at(d*8.763,6.302+lift/2,s*10.68,s===1?PI:0,()=>{
    box(0,0,0,4.747,2.743,.135,oak);box(0,0,.104,4.546,2.546,.126,malachite);
    for(let i=0;i<7;i++){
     const x=(i-3)*.574,h=.698+.581*cos(i*2.576);
     box(x,-.828+h*.5,.233,.492,h,.097,gold);
     cyl(x,h-.581,.239,.005,.391,.561,berry,base,4,0,PI/4);
     box(x,-.517,.302,.097,.307,.069,0xffdc7a,unlit)
    }
    for(const s of sides)box(0,s*1.098,.203,4.222,.058,.078,gold);
    for(let i=0;i<12;i++)orb(-1.937+i*.344,.681+.191*cos(i*2.478),.264,.052,.064,.047,gleam,unlit)
   })
  },scene,false);
  const pendant=batch('棉花糖吊燈',()=>{
   cyl(0,2.664,0,.101,.1,2.338,oak,base,12);
   for(let j=0;j<3;j++){
    const y=j*.792+.264,r=1.853-j*.542;
    cyl(0,y,0,r,r-.063,.282,j===1?berry:malachite,base,48);
    for(const d of sides)ring(0,y+.133*d,0,r,.055,gold,base,PI/2);
    const n=16-j*4;
    for(let k=0;k<n;k++)at(0,y,0,k*TAU/n,()=>{
     const a=.5+.5*sin(k*5.144);
     cyl(0,-.286,r-.143,.018,.018,.428+.217*a,gold,base,5);
     orb(0,-.512-.103*a,r-.143,.098,.184,.098,k%2?0xffb871:0xffefaa,unlit,1);
     for(const d of sides)beam(0,-.013,r-.175,d*.291,.676,r-.568,.028,caramel);
     box(0,.007,r,.117,.117,.086,ivory,base,0,0,PI/4);
     if(j===0&&k%2===0){
      beam(0,0,r,0,.078,r+.236,.049,caramel);
      cyl(0,.301,r+.236,.048,.058,.457,ivory,base,8);
      orb(0,.615,r+.236,.077,.154,.072,0xffdf91,unlit,1)
     }
    })
   }
   cyl(0,2.036,0,.386,.816,.515,berry,base,24);
   orb(0,-.218,0,.452,.64,.447,0xffcd6e,unlit,1);
   for(let i=0;i<12;i++)at(0,0,0,i*PI/6,()=>beam(0,2.039,.671,0,3.27,0,.041,gold))
  },scene,false);
  pendant.position.y=5.654+lift;
  const shine=glow(0,5.148+lift,0,5.867,0xff9746,.716);
  const starPendant=new T.PointLight(0xffc87c,24,12.13+lift,1.731);starPendant.position.set(0,4.3+lift,1.5);scene.add(starPendant);
  api.tick(t=>{
   hands[0].rotation.z=-t*.138;hands[1].rotation.z=-t*.0115-PI*.677;
   pendant.rotation.y=t*.146;shine.material.opacity=.584+.124*sin(t*2.117)
  })
 }
 function ticketBooth(api,rail){
  const x=7.164,z=.315;
  const ticket=batch('糖塔特快・售票處',()=>{
   at(x,0,z,-1.02,()=>{
    shadow(0,0,0,4.53,4.36);
    for(const [y,w,h,d,c] of [[.153,2.83,.279,1.991,cocoa],[.344,2.681,.112,1.887,gold],[.863,2.555,1.125,1.812,malachite],[1.346,2.949,.081,2.173,gold],[1.438,2.983,.117,2.201,oak]]){
     box(0,y,0,w,h,d,c)
    }
    for(const s of sides){
     cyl(s*1.19,2.32,-.088,.092,.09,2.567,oak,base,12);
     for(const y of [1.659,2.778,3.163])cyl(s*1.19,y,-.088,.139,.145,.127,gold,base,12);
     box(s*1.188,2.794,-.094,.097,.438,.137,oak,base,0,0,s*.618)
    }
    for(let i=0;i<11;i++){
     const u=(i-5)*.259;
     box(u,3.334,0,.263,.109,1.675,i%2?cherry:ivory,base,0,.342);
     orb(u,2.978,.772,.146,.219,.061,i%2?berry:ivory,flat,1)
    }
    box(0,2.696,0,2.138,.44,.159,oak);plane(0,2.694,.09,2.135,.438,0xffffff,brassSign('糖塔特快'));
    box(0,.853,.936,2.271,.738,.133,pine);
    for(const s of sides){
     for(let j=0;j<3;j++)box(s*(.651+j*.156),.871,1.028,.071,.546-j*.125,.066,gold,base,0,0,-s*.272)
    }
    for(const [y,c] of [[.933,gold],[1.042,gleam]])box(0,y,1.066,.873,.061,.067,c);
    for(const u of [-.261,.301]){
     ring(u,.706,1.103,.123,.027,gold,base,0,0,0,16);orb(u,.706,1.104,.067,.064,.057,berry)
    }
    for(let j=0;j<7;j++)box(-.593,1.538+.044*j,.347,.566,.045,.38,j%2?0xeeb771:cream,base,j*.041);
    cyl(.387,1.537,.564,.326,.347,.067,cocoa,base,16);
    orb(.387,1.602,.564,.291,.214,.287,gold,flat,1);
    cyl(.387,1.811,.564,.043,.042,.177,cocoa,base,8);
    orb(.387,1.893,.564,.067,.056,.068,berry,flat,1);
    glow(.387,1.826,.564,1.575,0xffbd54,.516)
   })
  },scene,false);
  obstacle(x,z,1.544,3.773);
  api.action({x,z,y:3.827,r:3.013,rail:true,label:'坐上糖塔特快',run(){
   if(!rail)return;
   rail.whistle();api.ride({title:'糖塔特快',name:'焦糖車站　·　繞行糖坊',duration:25,
    controls:'Q 留張明信片　·　Esc 回到售票口',farewell:'列車到站。桌上的蛋糕，也可以請小車長送到雲眠小築。',
    frame(age){
     actor.visible=contact.visible=false;rail.ride(age);
     camera.fov=60+clamp((1.65-camera.aspect)*28,0,21);camera.updateProjectionMatrix();
     sky.position.copy(camera.position)
    }
   })
  }})
 }
 function candySluice(api){
  // A copper siphon and 3 gumball bins, with an articulated pour.
  const x=-7.662,z=.754,angle=1.138;
  const shades=[0xec6483,0x68dbc1,0xf9b542],names=['覆盆莓氣泡茶','翡翠薄荷茶','蜂蜜橙花茶'];
  const gumball=[0xffcf89,0xfe8d83,0xc83455,0x42b3b4,0x775083,0xffe9d0];
  const glass=new T.MeshPhongMaterial({color:0xc7ffff,transparent:true,opacity:.165,depthWrite:false,shininess:71});
  let now=0,start=-7,flavour=api.get('tea',0);
  batch('糖坊・泡泡煮茶機',()=>{
   at(x,0,z,angle,()=>{
    shadow(0,0,0,4.86,4.27);
    for(const [y,r,h,c] of [[.109,1.687,.217,cocoa],[.282,1.581,.168,gold],[.705,1.528,.727,berry],[1.076,1.63,.088,gold],[1.177,1.686,.127,caramel]]){
     cyl(0,y,0,r,r,h,c,base,24)
    }
    for(let i=0;i<18;i++)at(0,0,0,i*PI/9,()=>{
     box(0,.696,1.523,.274,.267,.061,ivory,base,0,0,PI/4);
     box(0,.696,1.573,.151,.15,.034,gold,base,0,0,PI/4)
    });
    for(let i=0;i<3;i++)at((i-1)*.961,1.216,-.277,0,()=>{
     cyl(0,.158,0,.455,.437,.273,malachite,base,16);
     for(const y of [.316,.593,1.871,2.07])cyl(0,y,0,.472,.477,.096,gold,base,16);
     cyl(0,.462,0,.452,.45,.192,oak,base,16);
     cyl(0,1.235,0,.453,.456,1.398,0xffffff,glass,24);
     for(let k=0;k<32;k++){
      const r=rand(.063,.318),u=k*2.39;
      orb(r*cos(u),.669+k/32*1.018,r*sin(u),.118,.123,.117,k%3?shades[i]:pick(gumball),flat,1)
     }
     cyl(0,1.983,0,.428,.462,.21,malachite,base,16);
     cyl(0,2.223,0,.093,.47,.266,berry,base,12);
     orb(0,2.448,0,.129,.118,.131,shades[i],flat,1);
     beam(0,.77,0,0,1.892,0,.048,gold);
     for(const s of sides)beam(.422*s,.546,.146,.417*s,1.881,.146,.044,caramel);
     cyl(0,.465,.466,.098,.106,.103,shades[i],unlit,12,PI/2);
     beam(0,1.934,-.221,0,1.921,-.633,.068,gold);
     beam(0,1.921,-.633,0,1.045,-.633,.069,gold);
     beam(0,1.045,-.633,(1-i)*.961,1.045,.593,.069,gold)
    });
    beam(0,2.649,.459,0,2.649,1.017,.108,caramel);
    beam(0,2.649,1.017,0,2.376,1.017,.094,caramel);
    cyl(0,2.367,1.017,.104,.137,.133,gold,base,16);
    for(const [y,r,h,c] of [[1.283,.476,.073,ivory],[1.325,.432,.038,gold],[1.413,.181,.16,pine],[1.523,.275,.17,malachite],[1.666,.327,.165,malachite],[1.754,.341,.043,gold]]){
     cyl(0,y,1.017,r,r,h,c,base,24)
    }
    ring(.331,1.58,1.02,.121,.043,ivory,base,0,0,0,16);
    plane(0,1.007,1.665,1.518,.307,0xffffff,brassSign('泡泡煮茶機'))
   })
  },scene,false);obstacle(x,z,1.693,3.761);
  const liquid=new T.MeshBasicMaterial({color:shades[flavour]});
  const pos=V(1.017*sin(angle)+x,1.732,1.017*cos(angle)+z);
  const stream=batch('茶湯',()=>cyl(0,.301,0,.049,.064,.615,0xffffff,liquid,12),scene,false);stream.position.copy(pos);
  const cup=batch('杯中的光',()=>cyl(0,0,0,.317,.317,.044,0xffffff,liquid,24),scene,false);cup.position.copy(pos);
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,12,7),new T.MeshPhongMaterial({transparent:true,opacity:.63,depthWrite:false,shininess:56}),69);
  scene.add(bubbles);bubbles.frustumCulled=false;
  api.tick(t=>{
   now=t;const f=t-start;
   stream.visible=f<1.767;stream.scale.y=clamp(f*4,0,1);stream.position.y=pos.y+.608*(1-stream.scale.y);
   const stage=clamp(f-.306,0,1);cup.position.y=pos.y+.086*stage;cup.visible=f>.24;
   bubbles.visible=f<6.4;
   if(bubbles.visible){
    for(let j=0;j<69;j++){
     const k=clamp((f-.526-j*.038)/3.104,0,1),a=j*2.398+t*.621,w=.173*sin(PI*k)*(.693+.342*cos(5.626*j));
     bubbles.setMatrixAt(j,matrix(pos.x+k*1.48*cos(a),pos.y+k*(2.167+.928*(j%3)),pos.z+k*1.739*sin(a),w,w,w,0,0,0));
     bubbles.setColorAt(j,tint(j%4?shades[flavour]:0xffefb7))
    }
    bubbles.instanceMatrix.needsUpdate=bubbles.instanceColor.needsUpdate=true
   }
  });
  api.action({x,z,y:4.063,r:3.372,label:()=>'煮一杯'+names[(flavour+1)%3],run(){
   flavour=(flavour+1)%3;start=now;liquid.color.setHex(shades[flavour]);api.set('tea',flavour);
   api.say('今天的'+names[flavour]+'，少糖，多放一點會飛的泡泡。')
  }})
 }
 function build(api){
  chamber(api);fixtures(api);candySluice(api);
  const rail=typeof buildSugarRail==='function'?buildSugarRail(api,lift):null;
  const chef=typeof buildSugarChef==='function'?buildSugarChef(scene):null;
  ticketBooth(api,rail);
  if(typeof buildSugarCase==='function')buildSugarCase(api,0,-8.152,0);
  wall(0,-8.938,7.725,3.543,4.268);
  const x=-5.234,z=-5.565;
  batch('甜點師的踏板',()=>{
   shadow(x,0,z,3.316,3.176);
   for(const [y,r,h,c] of [[.11,1.488,.212,cocoa],[.22,1.373,.063,gold],[.286,1.317,.077,berry]])cyl(x,y,z,r,r,h,c,base,28);
   for(const r of [.896,1.037,1.266])ring(x,.321,z,r,.022,gold,base,PI/2)
  },scene,false);
  obstacle(x,z,1.358,3.254);
  if(chef){chef.root.position.set(x,.321,z);chef.root.rotation.y=.627}
  if(typeof cakeWorkshop!=='undefined')cakeWorkshop.install(api,chef,rail,x,z);
  api.portal(0,9.285,'village',2.338,[-21.07,13.417,0,-.052])
 }
 return registerZone({id:'sugar',name:'星糖製菓室',spawn:[2.726,5.725,-.114,-.031],paths:[[0,0,23.389,21.413]],
  fog:[0xc3837a,.009],light:[0xffedd3,1.567,0xa27698,0xffd48f,1.408],build})
})();

