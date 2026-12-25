'use strict';
// 暮星驛 | Botanical glass roof over two Victorian platforms.
// The hall is decorative. Interaction, furniture and collision live in the zone.
function buildExpressHall(api){
 const {sin,cos,sqrt,abs,pow}=Math,S=[-1,1];
 const walnut=0x482333,wood=0x723930,amber=0xa95936,cherry=0x853331,ebony=0x25192c;
 const jade=0x165556,teal=0x227571,sea=0x429a8b,rail=0x15323e,cream=0xffe2ad,stucco=0xe3ad7c,stoneBlue=0x4f7073;
 const dark=0x17152b,ink=0x202247,indigo=0x243563,sage=0x245955,green=0x164444;
 const wine=0x821539,ruby=0xc02b38,pink=0xea7580,violet=0x74449b,mint=0x3bd1ad;
 const copper=0xb55e33,bronze=0x984925,brass=0xd38436,gold=0xffbd55,honey=0xffdc87,milk=0xffedc1;
 let seed=520062;
 const rnd=(a=0,b=1)=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0,a+(b-a)*seed/4294967296);
 const sample=a=>a[Math.floor(rnd(0,a.length))];
 const hall=new T.Group();hall.name='暮星驛';scene.add(hall);
 const brassMat=new T.MeshPhongMaterial({vertexColors:true,shininess:41,specular:0xbb7a39,side:T.DoubleSide});
 const glassMat=new T.MeshPhongMaterial({vertexColors:true,shininess:81,specular:0xeec5aa,side:T.DoubleSide});
 const both=mat({side:T.DoubleSide});
 const flatMap=(map,o={})=>new T.MeshBasicMaterial({vertexColors:true,map,...o});
 const group=(name,fn)=>batch(name,fn,hall,false);
 function stroke(path,r,c,m=brassMat,n=15,k=6){
  const curve=new T.CatmullRomCurve3(path.map(a=>V(...a))),g=new T.TubeGeometry(curve,n,r,k,false);
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function poly(points,c,m=both){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function star(x,y,z,r,c=milk,m=unlit,n=4,angle=0,neck=.296){
  face(Array.from({length:n*2},(_,j)=>{
   const a=angle+PI*j/n,w=j%2?r*neck:r;
   return [x+sin(a)*w,y+cos(a)*w]
  }),z,c,m)
 }
 function arc(y,w,h=w,n=34){
  return Array.from({length:n+1},(_,i)=>[-w*cos(PI*i/n),y+h*sin(PI*i/n)])
 }
 function frame(y,w,h,z,r,c,m=brassMat,n=34){
  stroke(arc(y,w,h,n).map(q=>[...q,z]),r,c,m,n,8)
 }
 function hoop(x,y,z,r,c=gold,m=brassMat,t=.026,k=25){ring(x,y,z,r,t,c,m,0,0,0,k)}
 const soft=new T.MeshBasicMaterial({map:halo,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.426});
 const stations=[-24,-18,-12,-6,0,6,12,18,24],clockwork=[];
 const font='"Microsoft JhengHei","Noto Sans TC",serif';
 function outline(c,fill,w=4,line='#123849'){
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=w;c.lineJoin='round';c.strokeStyle=line;c.stroke()
 }
 function spark(c,x,y,r,fill='#ffe2a0',n=4,t=.3){
  c.beginPath();
  for(let i=0;i<2*n;i++){
   const a=i*PI/n,k=r*(i%2?t:1);c.lineTo(x+k*sin(a),y-k*cos(a))
  }
  c.closePath();outline(c,fill,Math.max(.8,r*.048))
 }
 function flower(c,x,y,r,palette){
  c.save();c.translate(x,y);
  for(let i=0;i<6;i++){
   c.rotate(PI/3);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.439,-r*.469,-r*.376,-r*.781,0,-r);
   c.bezierCurveTo(r*.376,-r*.781,r*.439,-r*.469,0,0);
   outline(c,palette[i%palette.length],r*.059)
  }
  c.beginPath();c.arc(0,0,r*.261,0,TAU);outline(c,'#ffda78',r*.061);c.restore()
 }
 const flowers=['#dc455d','#ffad7c','#ff6982','#df4564','#ffb894','#ff8d70'];
 const leaves=['#51b5a1','#338792','#65c088','#346877'];
 const stoneTiles=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#6e4c48';c.fillRect(0,0,w,h);const r=128;
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   c.save();c.translate(i*r+64,j*r+64);
   c.fillStyle=sample(['#bda49b','#d4c1a7','#ceaf9d','#c4afa3']);
   c.fillRect(-62,-62,124,124);c.strokeStyle='#fff4c680';c.lineWidth=2;c.strokeRect(-61,-61,122,122);
   for(let k=0;k<10;k++){
    c.beginPath();c.moveTo(-60,rnd(-63,63));c.lineTo(rnd(-41,48),rnd(-61,61));
    c.strokeStyle='#ffffff12';c.stroke()
   }
   c.restore()
  }
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
   c.save();c.translate(i*r,j*r);c.rotate(.25*PI);c.fillStyle='#3d6065';c.fillRect(-16,-16,32,32);
   c.fillStyle='#efc275';c.fillRect(-7,-7,14,14);c.restore()
  }
  const img=c.getImageData(0,0,w,h);
  for(let k=0;k<img.data.length;k+=4){
   const q=rnd(-11,11);for(let j=k;j<k+3;j++)img.data[j]+=q
  }
  c.putImageData(img,0,0)
 });
 const tile=mat({map:stoneTiles});
 const band=mat({map:paint(192,512,(c,w,h)=>{
  c.fillStyle='#163b4c';c.fillRect(0,0,w,h);
  for(const x of [7,21,40,148,167,181]){
   c.fillStyle='#febe71';c.fillRect(x,0,x===40||x===148?7:4,h)
  }
  for(let i=0;i<6;i++){
   const x=w*.5,y=h*(i+.5)/6;
   c.save();c.translate(x,y);c.rotate(.25*PI);c.fillStyle='#397774';c.fillRect(-29,-29,58,58);
   c.strokeStyle='#eabe6a';c.lineWidth=3;c.strokeRect(-29,-29,58,58);c.restore();
   spark(c,x,y,33,'#ffcc7b',i%2?8:4)
  }
 })});
 const brick=mat({map:paint(512,512,(c,w,h)=>{
  c.fillStyle='#6b4141';c.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const x=64*i+(j%2?32:0),y=j*32;
   c.fillStyle=sample(['#844841','#a15949','#975944','#865347','#ad6044']);c.fillRect(x+2,y+2,62,30);
   c.fillStyle='#ffefc344';c.fillRect(x+2,y+2,62,2)
  }
 })});
 function floorStrip(x,z,w,d,y,m,u,v,col=0xffffff){
  b.emit(unitPlane,matrix(x,y,z,w,d,1,-PI/2,0,0),col,m,u,v)
 }
 group('石磚月台與安全邊線',()=>{
  for(const [a,d,s] of [[-13.09,2.45,1],[7.55,17.04,-1]]){
   const mid=(a+d)/2,w=d-a,edge=s===1?d:a;
   box(mid,-.713,0,w,1.39,50.127,0xd49976,brick);
   floorStrip(mid,0,w,50.124,0,tile,w/5.55,50/5.55);
   for(const x of [edge-s*2.01,s===1?-10.012:15.815]){
    floorStrip(x,0,.621,50.05,.006,band,1,24)
   }
   for(let j=-25;j<25;j++){
    box(edge-.252*s,-.128,j+.5,.502,.263,.978,0xb59983);
    box(edge-.047*s,-.453,j+.5,.089,.123,1,rail);
    box(edge-s*1.053,.005,j+.5,.378,.016,.981,0xd99423);
    for(let i=0;i<6;i++)for(const k of S){
     box(edge-s*1.053+.076*k,.019,j+.081+.166*i,.075,.018,.091,0xffcd48)
    }
   }
   for(const v of [.777,1.324])box(edge-v*s,.008,0,.057,.017,50,0xffe08e,unlit);
   box(edge-.102*s,.009,0,.083,.021,50,0xf6d48e);
   box(s===1?-13.315:17.314,5,0,.659,10.1,50.174,0xe29881,brick)
  }
 });
 // Floriated leaded glass lit from outside, with clear sky panes in
 // the centre and painted climbing roses at each tracery intersection.
 const blossom=paint(768,768,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h);
  for(const [u,k] of [[0,'#ffd38b'],[.2,'#eeffff'],[.44,'#8ee3eb'],[.77,'#cdeafa'],[1,'#ffdb94']]){
   bg.addColorStop(u,k)
  }
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   c.fillStyle=sample(['#ffd08647','#fcfcff47','#799ce344','#d2deec44']);c.fillRect(i*96,j*96,96,96);
   c.strokeStyle='#495761bd';c.lineWidth=2;c.strokeRect(i*96,j*96,96,96)
  }
  for(let j=0;j<4;j++){
   c.save();c.translate(384,384);c.rotate(j*PI*.5);c.translate(-384,-384);
   c.fillStyle='#205365';c.fillRect(0,0,768,28);
   for(const y of [16,32,69]){c.fillStyle='#d4a44c';c.fillRect(0,y,768,7)}
   for(let k=0;k<10;k++){
    const x=48+k*71;
    c.save();c.translate(x,46);c.rotate(PI/4);c.fillStyle=k%2?'#33879a':'#ef946b';c.fillRect(-21,-21,42,42);c.restore()
   }
   c.beginPath();c.moveTo(43,331);c.bezierCurveTo(82,74,221,48,384,94);c.bezierCurveTo(304,148,168,167,43,331);
   outline(c,'#278987cc',7);
   for(let k=0;k<4;k++){
    c.beginPath();c.ellipse(88+42*k,201-33*k,23,55,.672,0,TAU);outline(c,leaves[k])
   }
   flower(c,112,112,91,flowers);
   spark(c,384,99,55,'#ffd88b');
   c.restore()
  }
  c.strokeStyle='#1e5b6783';c.lineWidth=4;
  for(const r of [216,235]){c.beginPath();c.arc(384,384,r,0,TAU);c.stroke()}
  for(let j=0;j<8;j++){
   const a=TAU*j/8;spark(c,384+226*cos(a),384+226*sin(a),32)
  }
  spark(c,384,384,73,'#ffc460',8);spark(c,384,384,43,'#fffce2')
 });
 const glazing=flatMap(blossom,{side:T.DoubleSide,fog:false});
 const Y=8.779;
 function roof(u,z,d=0){return [2-(15.016-d)*cos(u*PI),Y+(9.662-d)*sin(u*PI),z]}
 group('玫瑰花玻璃拱頂與鑄鐵花樑',()=>{
  for(let j=-1;j<=8;j++){
   const z=-24+6*j,g=new T.PlaneGeometry(1,1,56,1);
   for(let i=0;i<=56;i++)for(let k=0;k<2;k++){
    g.attributes.position.setXYZ(k*57+i,...roof(i/56,z+6*k));g.attributes.uv.setXY(k*57+i,i/8,k)
   }
   g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,glazing);g.dispose()
  }
  for(let i=0;i<=7;i++){
   const [x,y]=roof(i/7,0,.135);
   box(x,y,0,.267,.334,50.52,jade);
   box(x,y-.202,0,.068,.061,50.52,brass,brassMat)
  }
  for(const z of stations){
   for(let i=0;i<36;i++){
    const a=i/36,h=(i+1)/36;
    for(const s of S)poly([roof(a,z+s*.211,.074),roof(a,z+s*.211,.457),roof(h,z+s*.211,.457),roof(h,z+s*.211,.074)],teal);
    poly([roof(a,z-.211,.457),roof(h,z-.211,.457),roof(h,z+.211,.457),roof(a,z+.211,.457)],rail)
   }
   for(const d of [.484,1.314]){
    stroke(Array.from({length:37},(_,i)=>roof(i/36,z,d)),d<1?.118:.136,jade,base,45,8);
    for(const s of S)stroke(Array.from({length:37},(_,i)=>roof(i/36,z+s*.165,d)),.035,gold,brassMat,42,5)
   }
   for(let j=0;j<32;j++){
    const u=j/32,v=(j+.5)/32;
    const p=roof(u,z,.443),q=roof(v,z,1.331),r=roof((j+1)/32,z,.443);
    beam(...p,...q,.053,teal,base,5);beam(...q,...r,.053,teal,base,5);
    if(j%2)orb(q[0],q[1],z,.116,.132,.167,brass,brassMat)
   }
   for(const s of S){
    const x=2+13.384*s;
    cyl(x,4.611,z,.313,.327,9.222,jade,base,12);
    for(let j=0;j<8;j++)at(x,0,z,j*PI/4,()=>cyl(0,4.118,.303,.031,.031,6.674,sea,base,5));
    for(const [y,r,h,c] of [[.361,.573,.722,rail],[.732,.548,.101,brass],[.884,.452,.211,teal],[1.015,.401,.086,gold],
      [5.891,.38,.109,brass],[7.665,.426,.224,teal],[7.871,.486,.134,gold],[8.055,.611,.246,jade],[8.584,.521,.078,brass]]){
     cyl(x,y,z,r,r*1.038,h,c,base,8)
    }
    const pts=[[13.377,5.51],[12.317,8.717],[10.327,11.79],[7.707,14.167],[4.686,16.137],[2.974,16.969]];
    const path=pts.map(([w,y])=>[2+w*s,y,z]);
    stroke(path,.146,rail,base,22,8);
    for(const k of S)stroke(path.map(([x,y,z])=>[x,y,z+k*.153]),.037,brass,brassMat,22,5);
    for(const [a,y,r] of [[12.834,8.786,.473],[12.342,9.994,.662],[11.388,11.245,.754],[10.153,12.407,.496]]){
     hoop(2+a*s,y,z,r,teal,base,.079,17);
     star(2+a*s,y,z,r*.771,gold,brassMat,6)
    }
    box(x,8.216,z,.606,.289,.734,jade);
   }
  }
  for(const x of [-11.384,15.384]){
   box(x,8.252,0,.561,.334,50.28,jade);
   box(x,8.044,0,.613,.113,50.19,brass,brassMat)
  }
 });
 // A dawn mural beyond the glazing. The station lamps and the tall fan
 // at the gable are visible from either direction along the platform.
 function skyline(w,h){
  return paint(w,h,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [p,col] of [[0,'#449ccc'],[.253,'#79d7e2'],[.5,'#fff5da'],[.766,'#ffbf77'],[1,'#cc6879']])g.addColorStop(p,col);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<31;i++){
    const x=rnd(0,w),y=rnd(h*.153,h*.763);
    for(let j=0;j<9;j++){
     c.fillStyle='#fffff35a';c.beginPath();c.ellipse(x+rnd(-w*.103,w*.103),y+rnd(-h*.029,h*.029),w*rnd(.013,.097),h*rnd(.005,.041),0,0,TAU);c.fill()
    }
   }
   for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(0,h);let y=h*(.639+.083*j);
    for(let i=0;i<=71;i++){
     const x=w*i/71;
     c.lineTo(x,y+h*(.052*cos(i*.381+j)+.088*cos(i*.108+j*1.211)+rnd(-.015,.015)))
    }
    c.lineTo(w,h);c.closePath();c.fillStyle=['#cf8c876e','#a3728979','#855584b9','#535989cc'][j];c.fill()
   }
   for(let i=0;i<25;i++){
    const x=rnd(0,w),y=rnd(h*.768,h*.944),r=rnd(.011,.033)*h;
    c.fillStyle='#444674';c.fillRect(x-r,y,r*2,h-y);c.beginPath();c.moveTo(x-r*1.21,y);
    c.lineTo(x,y-r*rnd(2,4));c.lineTo(x+1.21*r,y);c.fill();
    c.fillStyle='#ffd987';c.fillRect(x-r*.221,y+r*.367,r*.422,r*.695)
   }
   const orb=c.createRadialGradient(w*.5,h*.572,0,w*.5,h*.572,h*.411);
   for(const [p,col] of [[0,'#ffffff'],[.293,'#fffbe9'],[.368,'#fffad1bb'],[1,'#ffdd8500']])orb.addColorStop(p,col);
   c.fillStyle=orb;c.fillRect(0,0,w,h)
  })
 }
 const dawn=skyline(1536,768);
 const outer=flatMap(dawn,{side:T.DoubleSide,fog:false});
 const fan=paint(1536,512,(c,w,h)=>{
  c.drawImage(dawn.image,0,0,w,h);
  c.save();c.translate(w*.5,h);c.scale(1,.666);
  for(let j=0;j<32;j++){
   c.save();c.rotate((j+.5)*PI/32-PI*.5);
   c.beginPath();c.moveTo(-29,-731);c.lineTo(0,-623);c.lineTo(29,-731);
   c.lineTo(0,-782);c.closePath();outline(c,j%2?'#ffbe65':'#d34e62',6);
   spark(c,0,-699,25,'#fff5c5');c.restore()
  }
  for(const r of [763,727,627,604,581,327,302]){
   c.beginPath();c.arc(0,0,r,PI,TAU);c.strokeStyle='#275261';c.lineWidth=14;c.stroke();
   c.strokeStyle='#ffcb65';c.lineWidth=6;c.stroke()
  }
  c.restore()
 });
 const fanMat=flatMap(fan,{fog:false,side:T.DoubleSide});
 const signs=new Map();
 function panel(text,w,h,bg='#163f4a',fg='#ffdf98',emblem=true){
  const key=text+bg+w;
  if(signs.has(key))return signs.get(key);
  const width=768,height=Math.max(108,Math.round(width*h/w));
  const texture=paint(width,height,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(const k of [4,13]){c.lineWidth=k===4?6:2;c.strokeStyle='#db9143';c.strokeRect(k,k,w-k*2,h-k*2)}
   if(emblem)for(const x of [49,w-49]){spark(c,x,h/2,25,'#ffd981',8);spark(c,x,h/2,13,'#ffab62')}
   c.font='bold '+Math.min(h*.613,w*.706/Array.from(text).length)+'px '+font;
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;
   c.fillText(text,w/2,h*.522,w*.778)
  });
  const m=flatMap(texture);signs.set(key,m);return m
 }
 function sign(x,y,z,w,h,text,bg){
  box(x,y,z,w+.122,h+.124,.14,brass,brassMat);
  plane(x,y,z+.081,w,h,0xffffff,panel(text,w,h,bg))
 }
 function skyWindow(x,y,z,w,h){
  at(x,y,z,0,()=>{
   plane(0,h*.499,.111,w,h,0xffffff,outer);
   for(const s of S){
    box(w*.5*s,h*.5,.113,.186,h,.247,cream);
    box(0,h*(s+1)*.5,.175,w+.43,.183,.396,stucco);
    box(w*.161*s,h*.5,.147,.057,h,.121,jade);
    box(0,h*(.5+s*.168),.147,w,.063,.124,jade)
   }
   box(0,h-.314,.159,w,.056,.123,jade);
   for(let i=-2;i<=2;i++)box(i*w*.167,h-.168,.161,.154,.154,.098,brass,brassMat,0,0,.786)
  })
 }
 function entrance(){
  const r=2.361,h=3.554;
  face([[-r,0],...arc(h,r),[r,0]],.113,jade,both,.113);
  for(const [d,t,c] of [[.213,.194,cream],[.124,.111,green],[.01,.094,gold]]){
   const z=.296+(.21-d)*1.041;
   frame(h,r+d,r+d,z,t,c,brassMat);
   for(const s of S)box(s*(r+d),h*.5,z,2*t,h,2*t,c)
  }
  for(const s of S){
   const x=s*(r/2-.019);
   box(x,1.748,.271,2.184,3.499,.124,rail);
   for(const y of [.749,2.486]){
    box(x,y,.352,1.943,y<1?1.227:1.69,.104,bronze,brassMat);
    box(x,y,.417,1.817,y<1?1.083:1.543,.073,teal);
    box(x,y,.479,.684,.684,.075,brass,brassMat,0,0,.786);
    box(x,y,.527,.557,.557,.069,rail,base,0,0,.786);
    star(x,y,.573,.316,honey,brassMat,8)
   }
   hoop(s*.331,1.563,.578,.146,brass,brassMat,.041,16);
   orb(s*.331,1.717,.551,.083,.081,.106,gold,brassMat);
   box(s*.064,1.771,.467,.058,3.54,.096,gold,brassMat);
   for(const y of [.103,1.504,3.541])box(x,y,.472,2.23,.1,.14,gold,brassMat)
  }
  for(let j=-6;j<=6;j++){
   const a=j*PI/13;beam(0,3.576,.294,2.286*sin(a),3.576+2.286*cos(a),.294,.031,gold,brassMat,6)
  }
  hoop(0,4.432,.542,.712,gold,brassMat,.062,29);
  cyl(0,4.432,.516,.654,.654,.106,ink,base,29,PI/2);
  star(0,4.432,.601,.541,gold,brassMat,8);
  star(0,4.432,.614,.306,milk,unlit,4);
  star(0,5.494,.426,.214,honey,unlit,8)
 }
 group('月台扇窗、古隧道與學院門',()=>{
  for(const s of S){
   const a=s===-1?0:PI;
   // A genuine opening with 5.1 m clear width up to 7 m.
   at(5,0,25.242*s,a,()=>{
    const L=s===-1?-18.284:-12.284,R=s===-1?12.284:18.284;
    for(const [x1,x2] of [[L,-2.55],[2.55,R]]){
     box((x1+x2)/2,3.749,0,x2-x1,10.231,.583,0xe89a87,brick);
     for(const y of [.44,5.902,8.681])box((x1+x2)/2,y,.326,x2-x1,.24,.281,cream)
    }
    face([...arc(7,2.55,1.427),[2.55,8.824],[-2.55,8.824]],.293,rail,both);
    for(const [r,t,c] of [[2.993,.334,stucco],[2.917,.191,jade],[2.682,.123,brass]]){
     const z=.517+(2.99-r)*.869;
     frame(7,r,1.427+(r-2.55),z,t,c,brassMat);
     for(const d of S)box(r*d,2.862,z,t*2,8.276,t*2,c)
    }
    for(const d of S)box(d*2.623,3,-18.873,.133,9.11,38.421,0x221d31);
    const path=arc(7,2.55,1.427,18);
    for(let j=1;j<path.length;j++)poly([[...path[j-1],.3],[...path[j],.3],[...path[j],-38],[...path[j-1],-38]],0x231725);
    for(const d of [2,5,9,14,22,33]){
     frame(7,2.602,1.469,-d,.033,0x503543,base,17);
     for(const side of S){
      box(2.574*side,3,-d,.046,8,.297,walnut);
      orb(2.527*side,5.608,-d,.066,.107,.094,0xff9e42,unlit)
     }
    }
    box(0,3.614,-38.148,5.396,10,.291,0x0a0817);
    for(const x of [-5.321,-9.344,5.321,9.344]){
     const positive=x*-s;
     if(positive<0&&s===1&&x>6.4)continue;
     skyWindow(x,1.208,.326,3.134,4.441)
    }
    if(s===1)at(10,0,.321,0,entrance);
    else skyWindow(-14.376,1.208,.326,4.117,4.441);
    sign(s*10,7.206,.503,7.711,1.386,s===1?'暮星學院　正門':'願星光照亮歸途');
    sign(-s*7.668,7.206,.503,5.481,1.009,'星海列車','#711733')
   });
   at(2,0,s*24.841,a,()=>{
    const g=new T.PlaneGeometry(1,1,60,1);
    for(let j=0;j<=60;j++)for(let i=0;i<=1;i++){
     const angle=PI*j/60,x=15.083*cos(angle),y=i?0:9.691*sin(angle);
     g.attributes.position.setXYZ(j+i*61,x,8.77+y,0);
     g.attributes.uv.setXY(j+i*61,.5+x/30.178,y/9.691)
    }
    g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,fanMat);g.dispose();
    for(let j=0;j<=16;j++){
     const p=j*PI/16;
     beam(0,8.779,.148,15.015*cos(p),8.779+9.668*sin(p),.148,.057,jade,base,6)
    }
    for(const k of [.244,.447,.773,.964])frame(8.779,k*15,k*9.662,.139,.114,teal,base,34);
    box(0,8.863,.172,30.259,.316,.327,jade);box(0,9.044,.288,30.296,.06,.216,gold)
   })
  }
 });
 function lantern(x,y,z,k){
  at(x,y,z,0,()=>{
   cyl(0,.586,0,.097,.389,.259,rail,base,8);
   cyl(0,.459,0,.387,.397,.061,gold,brassMat,8);
   cyl(0,.009,0,.317,.223,.856,0xffd07b,unlit,8);
   for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
    beam(0,-.452,.221,0,.439,.318,.024,rail,base,4);
    box(0,.021,.291,.119,.119,.048,brass,brassMat,0,0,PI/4)
   });
   cyl(0,-.5,0,.289,.199,.189,jade,base,8);
   cyl(0,-.441,0,.302,.289,.056,gold,brassMat,8);
   orb(0,-.647,0,.091,.157,.095,brass,brassMat,1);
   plane(0,0,.303,3.586,3.586,0xffb139,soft)
  },k)
 }
 function bouquet(x,y,z,r){
  at(x,y,z,0,()=>{
   cyl(0,.351,0,.367,.261,.702,green,base,10);
   cyl(0,.677,0,.426,.431,.164,brass,brassMat,10);
   cyl(0,.093,0,.341,.354,.061,gold,brassMat,10);
   for(let j=0;j<13;j++){
    const a=j*2.398,q=rnd(.143,.639),x=sin(a)*q,y=rnd(1.067,1.568),z=cos(a)*q;
    beam(0,.691,0,x*.613,y*.913,z*.613,.069,sage,base,4,.134);
    beam(x*.613,y*.913,z*.613,x,y,z,.139,sample([0x347b41,0x256553,0x80a34b]),base,4,.004);
    if(j%2===0){
     const c=sample([pink,ruby,0xff9397,0xff8136,milk]);
     for(let i=0;i<5;i++)orb(x+.098*sin(i*TAU/5),y+.098*cos(i*TAU/5),z,.098,.102,.072,c);
     orb(x,y,z+.061,.059,.059,.045,gold)
    }
   }
  },r)
 }
 function shop(code){
  const title=['旅客服務處','月台花房','暮星郵局','微光書店'][code];
  const body=[green,wine,indigo,jade][code],trim=[teal,ruby,copper,sea][code];
  box(0,2.638,.198,4.714,5.276,.412,body);
  box(0,2.341,.431,4.213,2.667,.079,ebony);
  box(0,.538,.591,4.589,1.076,1.067,body);
  for(let j=-2;j<=2;j++){
   box(j*.861,.537,1.132,.763,.771,.069,trim);
   box(j*.861,.537,1.184,.362,.362,.071,brass,brassMat,0,0,PI/4);
   star(j*.861,.537,1.229,.212,honey,brassMat,4)
  }
  if(code===0||code===2){
   for(let j=-4;j<=4;j++)for(let k=0;k<5;k++){
    const x=j*.416,y=1.487+k*.4;
    box(x,y,.527,.387,.361,.126,sample([cherry,wood,walnut]));
    box(x,y+.052,.612,.213,.089,.048,cream);
    orb(x,y-.081,.616,.044,.039,.061,gold,brassMat)
   }
   for(const x of [-1.323,1.323]){
    box(x,2.132,1.027,.083,2.071,.139,brass,brassMat);
    if(x>0)frame(2,1,1,1,.044,gold,brassMat,13);
    orb(x,1.383,1.21,.134,.124,.131,gold,brassMat,1);
    cyl(x,1.327,1.21,.171,.176,.047,rail,base,10)
   }
   for(let j=-7;j<=7;j++){
    const x=.262*j,low=abs(x)<1?2+sqrt(1-x*x):1.221;
    box(x,(3.501+low)*.5,1.027,.041,3.501-low,.041,brass,brassMat)
   }
   for(const x of [-1,1])box(x,1.627,1,.081,.806,.087,gold,brassMat)
  }else if(code===1){
   for(let j=-2;j<=2;j++)bouquet(j*.81,1.204,.981,j%2?1.052:.744)
  }else{
   for(let j=0;j<3;j++){
    box(0,1.366+j*.719,.69,4.04,.073,.501,wood);
    for(let i=0;i<20;i++){
     const h=rnd(.367,.634),x=-1.881+.198*i,y=1.404+j*.719;
     box(x,y+h*.5,.651,.18,h,.366,sample([ruby,teal,indigo,wine,amber]));
     for(const k of [.18,.77])box(x,y+h*k,.836,.177,.029,.026,gold,brassMat)
    }
   }
  }
  for(const y of [1.171,3.518]){
   box(0,y,.864,4.871,.17,1.219,wood);
   box(0,y+.052,1.493,4.872,.061,.053,honey,brassMat)
  }
  for(const s of S){
   box(s*2.106,2.417,.797,.188,2.542,.388,trim);
   box(s*2.106,2.417,1.012,.062,2.635,.037,brass,brassMat)
  }
  sign(0,4.818,.621,4.271,.866,title,code===1?'#781834':code===2?'#243053':'#134845');
  for(let j=-6;j<=6;j++){
   const x=.377*j,c=j%2?trim:cream;
   box(x,4.001,1.251,.379,.104,1.616,c,base,0,.365);
   box(x,3.633,1.997,.376,.203,.102,c);
   cyl(x,3.54,1.998,.187,.187,.091,c,base,12,PI/2)
  }
 }
 group('旅客服務處與鮮花亭',()=>{
  for(const s of S){
   const origin=s<0?-12.946:16.946;
   for(let j=0;j<8;j++){
    const z=-21+6*j;
    at(origin,0,z,-s*PI/2,()=>{
     skyWindow(0,5.713,-.022,4.912,1.933);
     for(const side of S){
      box(side*2.771,3.763,.216,.396,7.526,.634,stucco);
      box(side*2.771,4.766,.548,.079,5.619,.046,cream)
     }
     if((j+(s>0?1:0))%2===1){
      shop(Math.floor(j/2))
     }else{
      skyWindow(0,.813,.115,4.233,4.267);
      box(0,.436,.393,5.317,.801,.647,jade);
      box(0,.896,.431,5.346,.149,.859,gold,brassMat);
      for(const side of S)bouquet(side*1.599,.969,.617,.634)
     }
    });
    if(s===1){
     for(const k of S)bouquet(10.417,0,z+k*1.823,.917);
     at(10.283,0,z,-PI/2,()=>{
      for(let i=0;i<4;i++){
       box(0,.522,.199*i-.306,2.72,.087,.176,wood);
       box(0,.743+i*.156,-.396,2.71,.122,.067,cherry)
      }
      for(const s of S){
       for(const k of S)box(s*1.109,.234,.261*k,.094,.529,.093,rail);
       box(s*1.086,.897,-.444,.087,.932,.086,jade)
      }
     })
    }
   }
   for(const z of [-18,-12,-6,0,6,12,18]){
    const x=s<0?-11.382:15.382;
    box(x,6.797,z,3.109,.142,.162,jade);
    beam(x,6.031,z,x-1.417*s,6.789,z,.061,brass,brassMat,7);
    lantern(x-1.467*s,5.951,z,.977)
   }
  }
 });
 // A two-sided enamel dial, gilded frame, moving hands and armillary
 // sphere. The mechanism advances in station time.
 const dial=paint(1024,1024,(c,w,h)=>{
  const r=512;c.translate(r,r);
  const g=c.createRadialGradient(0,0,0,0,0,512);
  for(const [v,k] of [[0,'#ffdd94'],[.492,'#ffedbe'],[.807,'#fff8d3'],[.864,'#ffe5a1'],[1,'#dda364']])g.addColorStop(v,k);
  c.fillStyle=g;c.fillRect(-512,-512,1024,1024);
  const circles=(a,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,a,0,TAU);c.stroke()};
  for(const a of [489,468,428,302,286,254,87])circles(a,'#633746',a===489?9:4);
  for(let j=0;j<60;j++){
   c.rotate(TAU/60);c.fillStyle='#392138';c.fillRect(j%5?-2:-6,-467,j%5?4:12,j%5?20:35)
  }
  c.textAlign='center';c.textBaseline='middle';c.font='bold 79px Georgia,serif';
  const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let j=0;j<12;j++){
   c.fillStyle='#34263a';c.fillText(numerals[j],0,-365);
   spark(c,0,-271,18,'#b15630');c.rotate(PI/6)
  }
  for(let j=0;j<16;j++){
   c.beginPath();c.moveTo(0,-77);c.bezierCurveTo(-72,-151,-27,-206,0,-251);
   c.bezierCurveTo(49,-196,63,-135,0,-77);outline(c,j%2?'#f7b95a':'#ed9862',3,'#a35640');
   c.rotate(PI/8)
  }
  spark(c,0,0,179,'#ffe194',8,.433);spark(c,0,0,137,'#2b7070',8,.372);
  flower(c,0,0,74,flowers)
 });
 const clockMat=flatMap(dial);
 const cx=-4.611,cy=9.467,cz=-6.022;
 group('暮星驛站雙面天文大鐘',()=>{
  for(const s of S){
   cyl(cx+2.028*s,12.641,cz,.078,.078,6.338,brass,brassMat,9);
   for(let j=0;j<5;j++)orb(cx+2.028*s,11.948+j*.734,cz,.136,.183,.131,gold,brassMat,1)
  }
  at(cx,cy,cz,0,()=>{
   cyl(0,0,0,2.748,2.748,.576,rail,base,65,PI/2);
   for(const s of S)at(0,0,0,s===1?0:PI,()=>{
    b.emit(cached('expressdial',()=>new T.CircleGeometry(1,76)),matrix(0,0,.348,2.286,2.286,1,0,0,0),0xffffff,clockMat);
    for(const [r,t,c] of [[2.278,.074,gold],[2.387,.046,bronze],[2.642,.079,brass],[2.743,.033,honey]]){
     hoop(0,0,.364,r,c,brassMat,t,63)
    }
    for(let j=0;j<48;j++)at(0,0,0,0,()=>star(0,2.491,.327,j%4?.069:.128,j%4?brass:honey,brassMat,4),1,0,j*TAU/48);
    for(const d of S){
     for(let j=0;j<4;j++){
      const a=2.47,y=.731-j*.343,l=1.333-.274*j;
      const arc=[[a*d,y-.348],[d*(a+.535*l),y-.241],[(a+l)*d,y+.433],
       [d*(a+l*1.131),y+.781],[d*(a+.547*l),y+.546],[d*a,y+.352]];
      face(arc,.019,j%2?brass:jade,both,.119);
      stroke(arc.map(([x,y])=>[x,y,.149]),.031,gold,brassMat,14,5)
     }
    }
    orb(0,0,.567,.156,.156,.098,ruby,brassMat,1);
    sign(0,-3.075,.082,4.207,.798,'暮星驛站')
   });
   for(const s of S)box(s*1.207,-2.615,0,.088,.715,.099,brass,brassMat)
  })
 });
 for(const s of S)for(const [length,rate] of [[2.139,.139],[1.466,.139/12]]){
  const hand=group('鍛金時針',()=>{
   box(0,length*.306,0,.104,length*1.163,.041,rail);
   face([[0,length],[.139,length*.807],[0,length*.531],[-.139,length*.807]],.031,rail,both);
   star(0,length*.769,.041,.087,honey,brassMat,4);
   hoop(0,-length*.267,0,.167,rail,base,.051,15)
  });
  hand.position.set(cx,cy,cz+s*(length>2?.435:.492));
  hand.rotation.y=s<0?PI:0;hand.rotation.order='YXZ';clockwork.push([hand,rate,length>2?.94:-.943])
 }
 const skyPivot=new T.Group();skyPivot.position.set(cx,13.837,cz);hall.add(skyPivot);
 const centre=batch('星象儀日輪',()=>{
  orb(0,0,0,.478,.472,.469,0xffd371,unlit,1);
  plane(0,0,.344,3.44,3.44,0xffaa36,soft);
  plane(0,0,-.344,3.44,3.44,0xffaa36,soft);
  cyl(0,-1.261,0,.067,.217,1.126,brass,brassMat,10);
  hoop(0,0,0,1.586,brass,brassMat,.08,47)
 },skyPivot,false);
 const bands=[];
 for(let j=0;j<3;j++){
  const r=1.431-.184*j,a=PI*(.193+j*.234);
  const orbit=batch('星象儀行星環',()=>{
   hoop(0,0,0,r,gold,brassMat,.041,36);
   orb(0,r,0,.189,.189,.189,[mint,ruby,indigo][j],glassMat,1);
   if(j===0)hoop(0,r,0,.235,gold,brassMat,.024,18);
   for(let k=0;k<12;k++)orb(r*cos(k*PI/6),r*sin(k*PI/6),0,.048,.046,.048,milk,unlit)
  },skyPivot,false);
  orbit.rotation.order='YXZ';orbit.rotation.x=a;bands.push(orbit)
 }
 // The shadows of the vault are projected in the same local coordinates as
 // the tiles. Colour and shade both taper off at the platform edges.
 const overlay=(map,opacity,add=true)=>flatMap(map,{side:T.DoubleSide,transparent:true,opacity,depthWrite:false,
  blending:add?T.AdditiveBlending:T.NormalBlending,fog:false});
 const sunmap=paint(768,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(const [stop,strength] of [[0,.01],[.22,.321],[.52,.754],[.89,.579],[1,.292]])g.addColorStop(stop,'rgba(255,185,83,'+strength+')');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.filter='blur(7px)';
  for(let i=-1;i<5;i++)for(let j=0;j<4;j++){
   c.save();c.translate(42+j*213+i*33,i*293-j*81);
   c.globalAlpha=.343;c.transform(1,.108,.193,1,0,0);c.drawImage(blossom.image,0,0,258,318);c.restore()
  }
  c.filter='blur(3px)';c.globalCompositeOperation='destination-out';
  for(let i=-1;i<21;i++){
   const x=i*46;c.strokeStyle=i%4?'#33194161':'#331941e8';
   c.lineWidth=i%4?5:18;c.beginPath();c.moveTo(x-61,0);c.lineTo(x+78,h);c.stroke()
  }
  for(let i=0;i<25;i++){
   const y=i*h/16;c.strokeStyle=i%4?'#33194182':'#331941f1';c.lineWidth=i%4?5:23;
   c.beginPath();c.moveTo(0,y);c.lineTo(w,y-418);c.stroke()
  }
 });
 const shadeMap=paint(768,1024,(c,w,h)=>{
  const shadow=c.createLinearGradient(0,0,w,0);
  shadow.addColorStop(0,'#161228ea');shadow.addColorStop(.25,'#1d133533');
  shadow.addColorStop(.561,'#1d134500');shadow.addColorStop(.923,'#21103125');shadow.addColorStop(1,'#21103100');
  c.fillStyle=shadow;c.fillRect(0,0,w,h);
  c.filter='blur(6px)';
  for(let i=0;i<8;i++){
   const y=i*256;
   c.strokeStyle='#25193749';c.lineWidth=18;c.beginPath();c.moveTo(0,y);c.lineTo(w,y-418);c.stroke()
  }
 });
 const poolMat=overlay(sunmap,.471),shadeMat=overlay(shadeMap,.556,false);
 const mist=paint(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(const [u,v] of [[0,0],[.153,.133],[.337,.451],[.492,.667],[.739,.316],[1,0]]){
   g.addColorStop(u,'rgba(255,234,175,'+v+')')
  }
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<42;j++){
   const x=rnd(31,463),r=rnd(4,37),b=c.createLinearGradient(x-r,0,x+r,0);
   b.addColorStop(0,'#ffffff00');b.addColorStop(.5,'#ffe8b934');b.addColorStop(1,'#ffffff00');
   c.fillStyle=b;c.fillRect(x-r,0,2*r,h)
  }
  const v=c.createLinearGradient(0,0,0,h);
  v.addColorStop(0,'#fffffffa');v.addColorStop(.23,'#ffffffac');v.addColorStop(1,'#ffffff00');
  c.globalCompositeOperation='destination-in';c.fillStyle=v;c.fillRect(0,0,w,h)
 });
 const shafts=overlay(mist,.173);
 function daylight(x,z){
  for(const rise of [0,1]){
   const w=rise?0:3.068,q=rise?2.547:0;
   const g=new T.PlaneGeometry(1,1),p=g.attributes.position;
   p.setXYZ(0,x-w,14.824-q,z-q);p.setXYZ(1,x+w,14.824+q,z+q);
   p.setXYZ(2,x-w*1.677+9.987,-1.812-2*q,z+4.712-q*1.377);
   p.setXYZ(3,x+w*1.677+9.987,-1.812+2*q,z+4.712+q*1.377);g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffc982,shafts);g.dispose()
  }
 }
 group('玫瑰玻璃光影',()=>{
  floorStrip(-5.248,0,15.322,49.921,.024,shadeMat,1,2);
  floorStrip(-5.248,0,15.322,49.921,.025,poolMat,1,2);
  floorStrip(12.269,0,9.281,49.921,.024,poolMat,1,2);
  for(const z of [-21,-15,-9,-3,3,9,15]){
   daylight(-7.139,z);
   plane(-9.253,10.921,z,8.223,9.217,0xff9d36,soft,PI/2)
  }
  for(const s of S){
   plane(1.432,10.724,23.294*s,18,17,0xffad51,soft);
   for(const z of [-18,-12,-6,0,6,12,18]){
    shadow(s===-1?-11.359:15.392,0,z,2.323,2.239)
   }
  }
 });
 const num=481,dustGeo=new T.BufferGeometry();
 const motes=Array.from({length:num},()=>[rnd(-10.62,9.382),rnd(),rnd(-23,23),rnd(0,TAU)]);
 const pos=new T.BufferAttribute(new Float32Array(num*3),3),tinting=new T.BufferAttribute(new Float32Array(num*3),3);
 dustGeo.setAttribute('position',pos);dustGeo.setAttribute('color',tinting);
 const dust=new T.Points(dustGeo,new T.PointsMaterial({map:halo,size:.222,vertexColors:true,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 dust.frustumCulled=false;hall.add(dust);
 function animate(t){
  for(const [obj,rate,angle] of clockwork)obj.rotation.z=angle-rate*t;
  for(let i=0;i<bands.length;i++){
   bands[i].rotation.y=t*.316+PI*i/3;bands[i].rotation.z=t*(.374+.21*i)+i*.884
  }
  for(let i=0;i<num;i++){
   const [x,y,z,phase]=motes[i],v=(y+.011*t)%1,k=pow(.567+.431*sin(t*1.491+phase),3)*sin(v*PI);
   pos.setXYZ(i,x+.617*sin(phase+t*.371),v*13.776,z+.389*cos(t*.694+phase));
   tinting.setXYZ(i,k,.84*k,.437*k)
  }
  pos.needsUpdate=tinting.needsUpdate=true
 }
 animate(0);api.tick(animate)
}

