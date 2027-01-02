'use strict';
(()=>{
const {sin,cos}=Math,sides=[-1,1];
const fir=0x523342,pine=0x975744,hazel=0xb2744f,coal=0x2b243d,copper=0xc7794e,gold=0xefb366,ivory=0xffedbd;
const papers=[0xebd090,0xe5c792,0xfde3aa,0xfff3d6];
const paints=[0xf6594c,0xff9854,0xffe18b,0x37bec0,0x4b75bf,0x644991,0xea6e90,0xf5e9b2];
const books=[0x9d4244,0xb47d46,0x426b74,0x393d6b,0x45466b,0x923e5a,0x2a656b,0x794667];
const titles=['櫻色初晴','仲夏浮雲','金楓夕照','初雪之夜'];
const scenery=[
 ['#6595cc','#ffdbbe','#c2889c','#735274','#533954','#de6d89','#ffbbbd','#aceddd'],
 ['#285ca1','#ffedac','#7ca8ac','#42798c','#274262','#418977','#81c95b','#6df4da'],
 ['#774c85','#ffc46e','#ce707d','#9e4762','#54304d','#c14932','#ffab3c','#8fdfdb'],
 ['#161742','#817abc','#615d92','#404273','#191a40','#8999e6','#e4faff','#408fc4']
];
const lit=map=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
const ellipse=(c,x,y,rx,ry,style,ang=0)=>{
 c.fillStyle=style;c.beginPath();c.ellipse(x,y,rx,ry,ang,0,TAU);c.fill()
};
function line(c,x,y,a,b,style,l=1){
 c.strokeStyle=style;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function poly(c,style,...pts){
 c.fillStyle=style;c.beginPath();
 for(const pt of pts)c.lineTo(...pt);
 c.closePath();c.fill()
}
function blend(c,x,y,m,n,colors){
 const grad=c.createLinearGradient(x,y,m,n);colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
 return grad
}
function star(x,y,z,s,c=ivory){
 cyl(x,y+.766*s,z,.002,s,s*1.557,c,unlit,4,0,.785);
 cyl(x,y-.766*s,z,s,.002,s*1.557,c,unlit,4,0,.785)
}
function swirl(points,r,c,m=base,n=5,seg=11){
 const curve=new T.CatmullRomCurve3(points.map(v=>V(...v)));
 const g=new T.TubeGeometry(curve,seg,r,n,false);
 b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
}
function finishGrain(c,w,h,amount=16){
 const image=c.getImageData(0,0,w,h);
 for(let j=0;j<image.data.length;j+=4){
  const k=rand(-amount,amount);
  for(let l=0;l<3;l++)image.data[j+l]+=k
 }
 c.putImageData(image,0,0)
}
// The same village is repainted four times. Fixed landmarks and brush seeds keep
// every window and tower aligned as a new coat of colour crosses the canvas.
function valleyArt(season){
 const prior=seed;seed=5391;
 const [high,low,far,mid,ink,leaf,bloom,lake]=scenery[season],frost=season===3;
 const tex=paint(1280,800,(c,w,h)=>{
  c.lineCap='round';c.lineJoin='round';
  c.fillStyle=blend(c,0,0,0,551,[high,low,low]);c.fillRect(0,0,w,h);
  const solar=c.createRadialGradient(841,232,33,841,232,333);
  solar.addColorStop(0,'#fffccecd');solar.addColorStop(.36,'#fff0aa45');solar.addColorStop(1,'#fff5bd00');
  c.fillStyle=solar;c.fillRect(0,0,w,h);
  ellipse(c,841,229,76,76,'#fffada');strokeCircle(c,841,229,92,'#fff5c988',2);
  for(let j=0;j<240;j++){
   const x=rand(0,w),y=rand(0,293),s=rand(1,6);
   compassStar(c,x,y,s,4,frost?'#fffbcd':'#fffac34d')
  }
  for(let j=0;j<30;j++){
   const x=rand(-250,1278),y=rand(31,356),r=rand(11,67);
   for(let i=0;i<9;i++){
    const t=i/8;ellipse(c,x+3.73*r*t,y+rand(-7,7),rand(.25,1.6)*r,.61*r*sin(t*PI)+.519,
     frost?'#cad9fa25':'#fffce942',-.041)
   }
   line(c,x-2.13*r,y+3,x+6.44*r,y-8,'#fff8cd52',rand(2,9))
  }
  for(let k=0;k<4;k++){
   c.fillStyle=[far+'83',far,mid,ink][k];c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w+16;x+=12){
    const y=438+k*74-147*(Math.abs(x-650)/653)+43*sin(x*.0181+k)+33*sin(x*.0361+k)+rand(-11,11);
    c.lineTo(x,y)
   }
   c.lineTo(w,h);c.fill();
   c.fillStyle=blend(c,0,290+81*k,0,511+72*k,['#d4d1ff00',frost?'#b5a2e97f':'#fff2a885']);
   c.fillRect(0,290+81*k,w,261)
  }
  const city=(x0,y0,d,n)=>{
   for(let j=0;j<n;j++){
    const x=x0+j*d/n,y=y0+24*sin(j*2.391),a=rand(18,43),b=rand(29,67),top=rand(19,52);
    poly(c,ink,[x,y-b],[x+a*.5,y-b-top],[x+a,y-b]);
    c.fillStyle=mid;c.fillRect(x,y-b,a,b);c.fillStyle=far;c.fillRect(x,y-b,a*.381,b);
    for(let i=0;i<3;i++){
     c.fillStyle=pick(['#ffef89','#ffedb4',ink]);c.fillRect(x+4+.268*i*a,y-b+7,3,6)
    }
   }
  };
  city(33,481,531,32);city(915,503,355,19);
  const tower=(x,y,s)=>{
   c.save();c.translate(x,y);c.scale(s,s);
   c.fillStyle=mid;c.fillRect(-55,-173,110,214);
   c.fillStyle=frost?'#8d87ac':'#eda676';c.fillRect(17,-173,38,214);
   for(const yy of [-170,-137,-49,-14]){
    c.fillStyle=ink;c.fillRect(-63,yy,126,9);c.fillStyle='#ffc572';c.fillRect(-62,yy,124,2)
   }
   for(let i=-2;i<=2;i++){
    c.fillStyle=ink;c.fillRect(19*i-5,-114,10,43);
    ellipse(c,19*i,-114,5,11,ink);c.fillStyle='#ffea89';c.fillRect(19*i-3,-114,6,41)
   }
   poly(c,ink,[-82,-170],[-32,-221],[0,-344],[29,-221],[79,-170]);
   poly(c,frost?'#cfd6ed':'#d4584d',[0,-344],[29,-221],[79,-170],[13,-170]);
   for(const yy of [-183,-194,-212])line(c,(yy+170)*.68-44,yy,44-(yy+170)*.68,yy,'#f7c073',2);
   line(c,0,-322,0,-403,ink,4);poly(c,bloom,[0,-392],[44,-380],[74,-388],[39,-357],[0,-363]);
   compassStar(c,0,-340,13,4,'#ffefa1');c.restore()
  };
  tower(331,466,.654);tower(592,484,.516);tower(452,451,.987);tower(1046,458,.349);
  // The aqueduct, its lit parapets and the broad glittering river below.
  c.fillStyle=blend(c,0,522,0,800,[lake,mid,ink]);c.fillRect(0,524,w,312);
  for(let i=0;i<871;i++){
   const x=rand(0,w),y=rand(526,803);
   line(c,x,y,x+rand(1,62),y-1,Math.abs(x-844)<rand(2,138)?'#fff8abbb':'#ffedda40',rand(.5,4.3))
  }
  c.fillStyle=ink;c.fillRect(0,442,w,27);c.fillStyle=bloom;c.fillRect(0,434,w,8);
  for(let x=16;x<1260;x+=109){
   c.fillStyle=ink;c.fillRect(x-8,447,24,131);c.fillStyle=mid;c.fillRect(x-6,472,9,98);
   c.beginPath();c.arc(x+58,527,54,PI,TAU);c.strokeStyle=ink;c.lineWidth=19;c.stroke();
   c.strokeStyle=far;c.lineWidth=3;c.stroke();
   line(c,x,435,x,415,ink,4);ellipse(c,x,413,4,6,'#fff494')
  }
  for(const x of [391,542]){
   const offset=x===391?92:34;
   for(let i=0;i<45;i++){
    const sx=x+rand(0,offset);line(c,sx,446,sx+rand(0,7),rand(611,689),i%4?'#9ee8e7a8':'#fffdf1af',rand(1,6));
    ellipse(c,sx+rand(-32,32),rand(632,709),rand(9,47),rand(2,14),'#e8fff289')
   }
  }
  for(const s of sides){
   const x=s<0?0:w;
   poly(c,ink,[x,471],[x-s*181,503],[x-s*248,666],[x-s*418,731],[x-s*626,827],[x,821]);
   for(let j=0;j<71;j++){
    const u=rand(0,1),tx=x-s*(u*427+rand(-93,16)),ty=509+285*u+rand(-13,34),r=rand(10,71);
    ellipse(c,tx,ty,r*1.24,r,ink);
    for(let k=0;k<16;k++){
     const a=rand(-PI,0),rx=tx+cos(a)*r,ry=ty+sin(a)*r;
     ellipse(c,rx,ry,rand(6,31),rand(4,16),k%4===0?bloom:leaf,rand(-1.3,.44))
    }
    for(let k=0;k<7;k++)line(c,tx+rand(-23,25),ty-r,tx+rand(-32,21),ty-r+rand(-8,9),bloom,4)
   }
  }
  // Two kites tethered to the picturesquely crooked bridge.
  for(const [x,y,s] of [[888,128,1],[1027,247,.664]]){
   c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+51,y+155,x-203,y+71,x-211,428);c.stroke();
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(.328);
   poly(c,'#fc5947',[0,-34],[34,0],[0,54],[-34,0]);poly(c,'#ffed9c',[0,-34],[34,0],[0,54]);
   compassStar(c,0,1,18,4,ink);c.restore()
  }
  for(let j=0;j<316;j++){
   const x=rand(1,1279),y=rand(0,781),s=rand(.7,5.9);
   ellipse(c,x,y,1.659*s,.633*s,bloom+(frost?'c1':'80'),rand(-3,3))
  }
  finishGrain(c,w,h,18)
 });
 seed=prior;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;return tex
}

function skyline(season,painted){
 // A single transparent cloud wash catches different-coloured light as
 // the brush crosses the easel. No need to retain four panoramic textures.
 const small=document.documentElement.classList.contains('touch');
 const tex=paint(small?1536:2048,small?576:768,(c,width)=>{
  const w=4096,h=1536;
  c.scale(width/w,width/w);
  for(let i=0;i<259;i++){
   const x=rand(0,w),y=rand(317,1249),r=rand(9,81);
   for(let j=0;j<8;j++){
    const u=j/7;
    ellipse(c,x+u*4.197*r,y+rand(-5,8),r*rand(.747,1.627),.921*r*sin(PI*u)+.363,
      j%3===0?'#88567616':'#ffe5ca24',-.098)
   }
   line(c,x-.376*r,y+7,x+5.092*r,y-8,'#ffedb161',rand(1,9))
  }
  for(let i=0;i<820;i++){
   const x=rand(0,w),y=rand(0,1062);compassStar(c,x,y,rand(1,6),4,'#fff6cdba')
  }
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(0,h);
   for(let j=0;j<=w;j+=8)c.lineTo(j,1113+i*98+63*sin(j*.013+2*i)+24*cos(j*.053+1.36*i)+rand(-14,14));
   c.lineTo(w,h);c.fillStyle=['#ad5877a6','#734d70b9','#544067'][i];c.fill()
  }
 });
 const shell=cached('loft-sky',()=>{
  const g=new T.PlaneGeometry(1,1,85,18),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=(i%86)/85*TAU-PI,v=Math.floor(i/86)/18,r=42.71*Math.min(1,3*v);
   p.setXYZ(i,r*sin(a),62.6-v*84.126,-r*cos(a))
  }
  g.computeVertexNormals();return g
 });
 const palette=[
  [0x613865,0xf8a591,0xffdbaf,0xfff4c9,0xff9944,.34,0xffa2a9],
  [0x39739f,0x86cbdc,0xffedbc,0xfffbd5,0xffd879,.24,0xdceb95],
  [0x492653,0xd66969,0xffbe7b,0xffe4a7,0xff9d57,.29,0xffc87d],
  [0x0b1744,0x474b8e,0x978bbd,0xe9faff,0xa2c3ff,.25,0xe5f8ff]
 ];
 const start=painted?season:2;
 const shades=palette[start].map((v,i)=>i===5?v:new T.Color(v));
 const mural=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{clouds:{value:tex},zenith:{value:shades[0]},mid:{value:shades[1]},edge:{value:shades[2]}},
  vertexShader:`varying vec2 p;
   void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D clouds;
   uniform vec3 zenith,mid,edge;varying vec2 p;
   void main(){
    vec4 cloudsAndStars=texture2D(clouds,p);
    vec3 c=mix(edge,mid,smoothstep(.264,.448,p.y));
    c=mix(c,zenith,smoothstep(.41,.73,p.y));
    gl_FragColor=vec4(mix(c,cloudsAndStars.rgb,cloudsAndStars.a),1.);
    #include <colorspace_fragment>
   }`
 });
 b.emit(shell,matrix(0,0,0,1,1,1,0,0,0),0xffffff,mural);
 const disk=new T.MeshBasicMaterial({fog:false});disk.color=shades[3];
 cyl(-4.8,12.322,-35.468,3.642,3.642,.172,0xffffff,disk,64,PI/2);
 const haze=glow(-4.8,12.32,-35.054,29.4,0xffac4c,.93);
 for(let j=0;j<45;j++){
  const a=(j+.5)*TAU/45,d=rand(19.2,30.5);
  at(0,0,0,a,()=>{
   const e=rand(-4.68,1.79),r=rand(1.228,2.166),h=rand(2.993,6.883),c=pick([0x583753,0x704064,0x755268,0x46315a]);
   cyl(0,e-7,d,r,r,14,c,unlit,9);
   for(const dy of [-3,-.2,.36])cyl(0,e+dy,d,r*1.134,r*1.087,.23,0x673957,unlit,9);
   cyl(0,e+.825,d,r*.946,r*1.201,1.014,0x482951,unlit,9);
   cyl(0,e+1.3+h*.5,d,.046,r,h,c,unlit,9);
   cyl(0,e+1.3+h*.483,d,r*.55,r*.58,.159,0xaa625e,unlit,9);
   cyl(0,e+1.45+h,d,.024,.061,.893,0x452846,unlit,5);
   if(j%3===0)orb(0,e+1.946+h,d,.117,.155,.117,0xffd99b,unlit);
   for(let i=-2;i<=2;i++){
    for(const dy of [-1.867,-4.917])box(.362*i*r,e+dy,d-r*Math.sqrt(1-.119*i*i),.173,.671,.182,
     pick([0xffb45e,0xffdd91,0x3d3254]),unlit,-i*.484)
   }
  })
 }
 let from=start;
 return (k,f,beam,sun,dust)=>{
  const u=f*f*(3-2*f);
  for(const i of [0,1,2,3,4,6])shades[i].lerpColors(tint(palette[from][i]),tint(palette[k][i]),u);
  shades[5]=palette[from][5]+(palette[k][5]-palette[from][5])*u;
  haze.material.color.copy(shades[4]);sun.color.copy(shades[4]);
  beam.material.color.copy(shades[4]);dust.material.color.copy(shades[6]);
  if(f===1)from=k;
  return shades[5]
 }
}
function floorMat(){
 const tiles=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#381f32';c.fillRect(0,0,w,h);
  for(let i=0;i<17;i++){
   const y=h/17*i;
   for(let k=-1;k<2;k++){
    const x=(k+(i%3)/3)*w;
    c.fillStyle=pick(['#9a634d','#ac694c','#b57458','#b47851','#a46651']);c.fillRect(x+2,y+2,w-4,h/17-4);
    c.fillStyle='#ffc76d73';c.fillRect(x+3,y+1,w-6,2);
    for(let j=0;j<19;j++){
     const yy=y+rand(3,51);
     c.strokeStyle=j%2?'#ffd38724':'#5a243327';c.lineWidth=rand(.46,2.8);c.beginPath();c.moveTo(x,yy);
     c.bezierCurveTo(x+w*.46,yy-9,x+w*.19,yy+11,x+w,yy);c.stroke()
    }
    for(const a of [0,1])ellipse(c,x+12,y+14+a*31,3,3,'#351e2f8a')
   }
  }
  finishGrain(c,w,h,11)
 });
 return mat({map:tiles})
}
// The two kites from the letter are sewn into the rug. The narrow gold
// thread follows their flight across a large, quiet expanse of blue wool.
function cloth(){
 const dim=document.documentElement.classList.contains('touch')?704:1024;
 const bg=paint(dim,dim,(c,w,h)=>{
  c.save();c.scale(w/1024,h/1024);
  c.fillStyle='#412734';c.fillRect(0,0,1024,1024);
  const field=blend(c,0,70,0,950,['#243852','#245362','#277477']);
  ellipse(c,512,512,477,477,field);
  for(const [r,l,t] of [[480,48,'#923545'],[498,6,'#d99459'],[460,6,'#ffd192'],[447,3,'#c48459']])strokeCircle(c,512,512,r,t,l);
  for(let i=0;i<48;i++){
   const a=i*TAU/48;
   compassStar(c,512+479*sin(a),512+479*cos(a),i%4?7:16,4,'#ffca86',.42)
  }
  c.save();c.beginPath();c.arc(512,512,439,0,TAU);c.clip();
  ellipse(c,519,492,281,281,blend(c,0,204,0,769,['#ef9362','#ffc47c','#ffe6aa']));
  const shape=(d,t)=>{c.fillStyle=t;c.fill(new Path2D(d))};
  shape('M0 576 Q184 473 277 562 Q487 395 668 563 Q903 440 1050 511 L1050 1024 H0Z','#c86a59');
  shape('M0 566 Q255 457 453 626 Q630 510 792 582 Q937 520 1050 548 L1050 1024 H0Z','#943f49');
  shape('M0 626 Q138 488 395 636 Q590 735 762 618 Q925 526 1024 633 V1024 H0Z','#173949');
  // The bridge is picked out in one thread, with the tide below it.
  c.lineCap='round';c.lineJoin='round';
  for(let u=0;u<5;u++){
   const x=237+110*u;
   c.strokeStyle='#ecc47e';c.lineWidth=10;c.beginPath();c.arc(x+55,725,55,PI,TAU);c.stroke()
  }
  line(c,239,659,786,659,'#edac68',6);
  for(let i=0;i<11;i++)line(c,512-142*cos(i*7)-71,751+i*11,483-142*cos(i*7)+i*1.26,751+i*11,i%3?'#41717b':'#e19a56',4);
  function toy(x,y,angle,s,panels,ribbon){
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);
   c.strokeStyle=panels[3];c.lineWidth=6;c.stroke(new Path2D(ribbon));
   const corners=[[0,-113],[89,-20],[0,157],[-89,-20]];
   for(let i=0;i<4;i++)poly(c,panels[i],[0,-20],corners[i],corners[(i+1)%4]);
   c.strokeStyle='#ffe4a9';c.lineWidth=5;c.stroke(new Path2D('M0 -113 L89 -20 L0 157 L-89 -20 Z M0 -113 V157 M-89 -20 H89'));
   compassStar(c,0,-20,24,4,'#fff0c7',.38);
   c.restore()
  }
  toy(384,349,-.34,1.03,['#dc4d3b','#fa8048','#a42b44','#fbcd78'],'M0 148 C31 270 -134 211 -156 303 C-166 345 -75 381 -65 339 C-57 288 -198 320 -250 385');
  toy(689,372,.45,.735,['#448f87','#1a6467','#163858','#5faaa0'],'M0 148 C-83 335 205 239 175 393 C160 451 86 414 130 374 Q170 350 262 364');
  for(const [x,y,r] of [[171,477,11],[256,350,17],[438,175,18],[648,205,14],[792,345,17],[842,458,11],[561,224,7]])compassStar(c,x,y,r,4,'#ffdfa1');
  c.restore();c.restore();
  const prior=seed;finishGrain(c,w,h,13);seed=prior
 });
 return mat({map:bg})
}
function structure(){
 box(0,-.197,0,18.364,.398,23.827,0xffffff,floorMat());
 b.emit(cached('loft-carpet',()=>new T.CircleGeometry(1,80)),matrix(0,.016,-.193,4.617,4.617,1,-PI/2,0,0),0xffffff,cloth());
 const angle=Math.atan2(7.979,9.132);
 for(const s of sides){
  box(9.169*s,1.627,0,.461,3.326,23.577,0x714250);
  wall(s*9.167,0,.514,23.694,9.741);
  // The rear window trim projects into the room behind the hatch. Stop
  // the chase camera in front of it, even when zoomed all the way out.
  if(s>0)wall(0,11.13,18.465,1.36,12.166);
  else wall(0,-11.679,18.465,.319,12.166);
  for(let i=-11;i<=11;i++){
   box(8.922*s,1.638,i,.176,3.106,.972,i%2?0x85494a:0x92504c);
   box(8.791*s,1.539,i,.064,2.733,.068,fir)
  }
  for(const y of [.175,2.773,3.302]){
   box(8.804*s,y,0,.313,.155,23.468,y>2?hazel:fir);
   box(8.615*s,y+.017,0,.047,.042,23.468,copper)
  }
  for(const x of [1.817,6.433,8.572]){
   box(s*x,11.32-x*.875,0,.179,.237,23.672,fir,base,0,0,-s*angle)
  }
  for(const z of [-11.389,-7.218,-2.464,2.464,7.218,11.389]){
   box(s*8.627,1.661,z,.461,3.374,.453,fir);
   beam(s*8.889,3.111,z,0,11.099,z,.271,fir,base,8);
   beam(s*8.939,2.686,z,0,10.604,z,.061,copper);
   beam(8.578*s,1.274,z,5.572*s,5.746,z,.174,hazel);
   beam(7.148*s,3.301,z,7.148*s,4.399,z,.141,coal);
   for(const y of [.414,2.425,3.172])box(s*8.624,y,z,.557,.113,.534,copper);
   if(Math.abs(z)<10)lamp(8.188*s,2.35,z,.723,false)
  }
  for(let j=-5;j<=5;j++){
   const z=j*2.336;
   // Exposed planks alternate with long inset glass strips.
   for(const x of [1.79,7.624]){
    const len=x<2?4.906:4.339;
    box(s*x,11.41-x*.866,z,len,.229,2.326,j%2?0x723a45:0x663445,base,0,0,-s*angle)
   }
   for(const x of [3.566,4.962,6.139]){
    box(s*x,11.267-x*.876,z,.164,.212,2.39,coal,base,0,0,-s*angle)
   }
   box(s*4.731,7.124,z,4.043,.17,.137,hazel,base,0,0,-s*angle)
  }
 }
 for(const s of sides){
  box(0,7.748,s*11.129,7.251,.215,.287,fir);
  box(0,.711,s*11.429,18.147,1.41,.378,0x77404d);
  box(0,1.466,s*11.187,18.126,.161,.647,hazel);
  box(0,1.527,s*11.132,18.135,.058,.671,gold);
  for(let i=-7;i<=7;i++){
   const h=11.09-1.031*Math.abs(i);
   box(i*1.186,h*.5,11.41*s,i===0?.213:.122,h,.133,coal);
   box(i*1.186,h*.5,11.224*s,.043,h,.051,copper)
  }
  for(const h of [3.576,5.818,8.614]){
   box(0,h,s*11.356,2*(11.089-h)/.878,.12,.219,fir)
  }
  for(const a of sides){
   box(a*4.237,3.73,11.298*s,.291,7.172,.312,fir);
   beam(a*8.891,3.208,11.132*s,a*4.267,6.869,11.132*s,.094,copper)
  }
 }
 box(0,11.093,0,.572,.587,23.27,coal);
 for(const z of [-7.218,-2.464,2.464,7.218]){
  box(0,7.684,z,7.487,.261,.311,fir);
  for(const s of sides){
   beam(s*2.928,7.667,z,0,10.973,z,.083,hazel);
   star(s*1.332,8.68,z,.191)
  }
  beam(0,7.631,z,0,10.988,z,.162,fir)
 }
 // A compass wheel cast into the window points towards the setting sun.
 for(const r of [2.813,3.369,3.537])ring(0,5.979,-11.028,r,r===3.369?.118:.067,r===2.813?copper:fir,base,0,0,0,72);
 for(let i=0;i<36;i++)at(0,5.979,-11.034,0,()=>{
  box(0,3.114,.086,.054,.598,.117,fir);
  if(i%3===0){
   star(0,2.892,.14,.163,gold);
   beam(0,2.76,0,0,2.226,0,.037,copper)
  }
 },1,0,i*TAU/36);
 for(const s of sides){
  beam(0,10.792,-11.049,s*3.687,7.691,-11.05,.068,copper);
  for(let j=0;j<5;j++){
   box(s*(j+4.458),1.552,10.98,.947,3.105,.228,fir)
  }
 }
}

function brush(c,s=.738){
 at(0,0,0,0,()=>{
  cyl(0,.473,0,.036,.049,.759,pick([pine,0x294672,0x784659,0x294952]),base,8);
  cyl(0,.921,0,.069,.046,.221,gold,base,8);
  cyl(0,1.069,0,.084,.066,.102,ivory,base,8);
  cyl(0,1.184,0,.007,.085,.161,c,base,8);
  cyl(0,.071,0,.076,.043,.141,copper,base,8)
 },s)
}
function jar(x,y,z,s,withBrush=true){
 at(x,y,z,0,()=>{
  const hue=pick(books);
  cyl(0,.264,0,.238,.174,.518,hue,base,10);
  cyl(0,.513,0,.253,.25,.046,gold,base,10);
  cyl(0,.539,0,.206,.206,.018,coal,base,10);
  cyl(0,.147,0,.201,.195,.058,copper,base,10);
  for(let j=0;j<6;j++)at(0,0,0,j*TAU/6,()=>star(0,.348,.218,.051,ivory));
  if(withBrush)for(let k=0;k<7;k++){
   const c=pick(paints);
   at(0,.169,0,k*2.44,()=>brush(c,rand(.627,1.142)),1,rand(.119,.517))
  }
 },s)
}
function inkpots(x,y,z,c,r=.153){
 cyl(x,y+r*.806,z,r*.886,r,.264*r/.153,ivory,base,10);
 cyl(x,y+r*.814,z,r*1.027,r*1.027,r*.497,c,base,10);
 cyl(x,y+r*1.834,z,r*1.109,r, r*.327,gold,base,10);
 cyl(x,y+r*2.01,z,r*.909,r*.966,.038,c,base,10)
}
// Carved maple. The tilt of the finger hole follows the natural line of the grip.
function paletteBoard(dabs){
 const outline=new T.Shape();
 outline.moveTo(-.956,.465);
 outline.bezierCurveTo(-.871,.824,-.238,.886,.113,.841);
 outline.bezierCurveTo(.593,.805,1.025,.553,1.006,.081);
 outline.bezierCurveTo(.987,-.482,.532,-.777,-.11,-.783);
 outline.bezierCurveTo(-.523,-.789,-1.008,-.663,-.993,-.316);
 outline.bezierCurveTo(-.986,-.144,-.769,-.129,-.757,.016);
 outline.bezierCurveTo(-.74,.191,-1.015,.215,-.956,.465);
 const hole=new T.Path();
 hole.absellipse(-.443,.021,.239,.153,0,TAU,false,-.442);
 outline.holes.push(hole);
 const slab=new T.ExtrudeGeometry(outline,{curveSegments:14,depth:.058,bevelThickness:.025,bevelSize:.026,bevelSegments:3});
 const {uv,position,normal}=slab.attributes;
 // The unused edge of the maple wash gives the bevel and reverse clean wood.
 for(let i=0;i<uv.count;i++){
  const x=position.getX(i),y=position.getY(i);
  uv.setXY(i,normal.getZ(i)>.99 ? .5+x/2.16 : .019,.5+y/1.88)
 }
 const grain=paint(512,512,(c,w,h)=>{
  c.translate(w/2,h/2);c.scale(w/2.16,-h/1.88);
  c.fillStyle=blend(c,-.26,.909,.16,-.814,['#edb272','#daa062','#c4834f','#af6342']);
  c.fillRect(-1.09,-.95,2.18,1.9);
  for(let i=0;i<33;i++){
   const y=i*.054-.975+.023*sin(2.6*i);
   c.beginPath();c.moveTo(-1.12,y);
   c.bezierCurveTo(-.35,y-.239+.056*cos(i),-.07,y+.218*sin(y*4),1.12,y-.093);
   c.lineWidth=i%3?.004:.021;c.strokeStyle=i%2?'#ffe7a813':'#6520370c';c.stroke()
  }
  // A few curved, tapering brush marks blend warm and cool pigments in the well.
  function swipe(x,y,a,len,wide,colors){
   c.save();c.translate(x,y);c.rotate(a);c.scale(len,wide);
   c.fillStyle=blend(c,0,0,1,0,colors);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.112,.743,.38,.82,1,.15);
   c.bezierCurveTo(.691,.156,.301,-.59,.069,-.35);
   c.quadraticCurveTo(.01,-.315,0,0);c.fill();
   for(let j=0;j<8;j++){
    const v=j*.126-.39;
    c.strokeStyle=j%2?'#fff6d678':'#641c4425';c.lineWidth=.013+.019*(j%3);
    c.beginPath();c.moveTo(.078+.05*cos(j*5),v);
    c.bezierCurveTo(.33,v+.17,.56,.159+.649*v,.797+.228*sin(13*j),.184+v*.35);
    c.stroke()
   }
   c.restore()
  }
  swipe(.399,.166,2.924,.535,.232,['#d64c65','#fa7261','#ffe393']);
  swipe(.316,.246,3.097,.345,.098,['#ff9566','#ffe08b','#fff3c4']);
  swipe(-.053,-.237,.34,.559,.226,['#9f5095','#777bd1','#62e2dc']);
  swipe(.084,-.268,.271,.331,.103,['#e880af','#af8be6','#acf3e4']);
  for(const [x,y] of dabs){
   const wash=c.createRadialGradient(x,y-.023,.046,x,y-.023,.177);
   wash.addColorStop(0,'#712b3499');wash.addColorStop(.53,'#68234252');wash.addColorStop(1,'#7d313400');
   c.fillStyle=wash;c.fillRect(x-.209,y-.241,.418,.418)
  }
 });
 const maple=mat({map:grain});
 b.emit(slab,matrix(0,0,-.054,1,1,1,0,0,0),0xffffff,maple);
 const part=b.parts.get(maple),rim=[1.36,1.89,2.87],bevel=[1,.92,.72],edge=[.57,.36,.372];
 part.hdr=true;
 for(let i=0;i<position.count;i++){
  const k=Math.abs(normal.getZ(i));
  if(k>.99)continue;
  const light=k>.8?rim:k>.4?bevel:edge;
  for(let j=0;j<3;j++)part.color[3*i+j]=light[j]
 }
 slab.dispose()
}
// Sweep a palette knife inwards as it lifts. Each mound has an asymmetric
// footprint, a curled crest and a trailing point, lit as the palette turns.
function paintDab(x,y,a,hue,i,wet){
 const n=26,points=[],indices=[],shades=[],angle=2.26-a+.22*cos(i*2.38);
 const add=(u,v,z,k)=>{points.push(u,v,z);shades.push(k)};
 add(-.031,.022,.077,[1.14,0]);
 for(let j=1;j<=7;j++)for(let k=0;k<n;k++){
  const r=j/7,t=TAU*k/n,w=cos(t),s=sin(t),tail=Math.max(0,w)**6;
  const curl=sin(t*2+7*r+i*2);
  const d=.144*r*(1+.057*sin(3*t+i)+.036*cos(5*t-i));
  const u=d*w-.031*(1-r)+.058*tail*r*r;
  const v=.94*d*s+.022*(1-r)-.054*tail*r*r;
  const z=.077*(1-r**2.3)**.64*(1-.573*r*tail)+.008*curl*sin(PI*r);
  // A broad porcelain reflection on the shoulder, away from the point.
  const gleam=Math.exp(-((r-.48)**2)*65-23*(1-cos(t-angle)));
  add(u,v,z,[1.122-.446*r**3+.228*curl*sin(PI*r),gleam]);
  const p=1+(j-1)*n+k,q=1+(j-1)*n+(k+1)%n;
  if(j===1)indices.push(0,p,q);
  else indices.push(p-n,p,q,p-n,q,q-n)
 }
 const blob=new T.BufferGeometry();
 blob.setAttribute('position',new T.Float32BufferAttribute(points,3));blob.setIndex(indices);blob.computeVertexNormals();
 b.emit(blob,matrix(x,y,.053,1,1,1,0,0,a),hue,wet);
 const col=b.parts.get(wet).color,start=col.length-3*shades.length,shine=[.93,.87,.71];
 for(let j=0;j<shades.length;j++){
  const [shade,glint]=shades[j];
  for(let k=0;k<3;k++){
   const index=start+j*3+k;
   col[index]=col[index]*shade+glint*shine[k]
  }
 }
 blob.dispose()
}
function palette(x,y,z,a,s,rx=0,rz=0){
 at(x,y,z,a,()=>{
  const wet=new T.MeshPhongMaterial({vertexColors:true,specular:0x473e42,shininess:59});
  const dabs=paints.map((_,i)=>{
   const v=2.464-i*.685;
   return [.763*cos(v),.58*sin(v),v+PI+.274*cos(i*2.642)]
  });
  paletteBoard(dabs);
  dabs.forEach(([x,y,a],i)=>paintDab(x,y,a,paints[i],i,wet));
  // Keep the seeded colours of the other props and paper birds.
  for(let i=0;i<17;i++)rand()
 },s,rx,rz)
}
function page(x,y,z,a,s,sealed=true){
 at(x,y,z,a,()=>{
  box(0,.011,0,1.042,.023,.728,pick(papers));
  for(const dir of sides)beam(.501*dir,.031,-.336,0,.03,.129,.006,0x9f745a,base,4);
  if(sealed){
   cyl(0,.035,.127,.098,.083,.031,0x98363d,base,9);
   cyl(0,.066,.127,.055,.079,.033,0xdd4b41,base,8)
  }else for(let j=0;j<6;j++)box(-.107,.029,j*.061-.167,rand(.276,.621),.004,.011,0x7d4c55)
 },s)
}
function quill(length,c){
 at(0,0,0,0,()=>{
  const pts=[];
  for(let i=0;i<15;i++){
   const f=i/14,x=f*f*.173,y=.345+f*.651,w=.163*sin(PI*(.142+f*.858));
   beam(x-w,y+.094,0,x,y,0,.018,c,base,5);
   beam(x,y,0,x+w,y+.067,-.002,.021,c,base,5);
   pts.push([x,y,.008])
  }
  swirl([[0,0,0],...pts],.013,ivory,base,4,16);
  beam(0,0,0,0,.174,0,.031,gold,base,6)
 },length)
}
function folios(x,y,z,a,s,n){
 at(x,y,z,a,()=>{
  for(let i=0;i<n;i++)at(0,.144*i,0,rand(-.173,.167),()=>{
   const c=pick(books);
   box(0,.069,0,.933,.109,.609,pick(papers));
   for(const h of [.008,.128])box(0,h,0,.979,.031,.661,c);
   box(0,.07,.308,.959,.142,.066,c);
   for(const x of [-.37,-.311,.311,.37])box(x,.072,.349,.018,.129,.007,gold)
  })
 },s)
}
function drawers(x,z,a,n=3){
 at(x,0,z,a,()=>{
  box(0,.666,0,4.67,1.306,1.567,0x713942);
  box(0,1.357,0,4.956,.164,1.88,hazel);
  box(0,.11,0,4.789,.184,1.7,fir);
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   const x=(j+.5-n*.5)*4.597/n,y=.348+k*.256;
   box(x,y,.803,4.381/n,.224,.073,j%2?pine:0x935143);
   box(x,y,.851,.329,.131,.031,copper);
   orb(x,y,.891,.088,.059,.043,gold,base,1)
  }
  for(const s of sides)box(2.314*s,.736,.809,.103,1.118,.108,gold)
 });
 wall(x,z,1.737,4.882,1.441)
}
function shelf(x,z,a){
 at(x,0,z,a,()=>{
  box(0,1.712,-.361,3.959,3.416,.124,0x3e2534);
  for(const s of sides)box(1.943*s,1.692,0,.137,3.398,.887,fir);
  for(let j=0;j<5;j++){
   const y=.064+j*.781;
   box(0,y,0,4.125,.105,.886,hazel);box(0,y-.052,.473,4.079,.041,.053,copper);
   if(j===4)break;
   for(let i=0;i<19;i++){
    const x=(i-9)*.189;
    if((i+j)%9===5){jar(x,y+.069,.034,.389,false);continue}
    const h=rand(.379,.662),c=pick(books);
    box(x,y+h*.5+.06,0,.17,h,.541,c);box(x,y+h+.062,0,.127,.011,.502,pick(papers));
    for(const dy of [.219,h-.026])box(x,y+dy,.271,.168,.024,.021,gold);
    box(x,y+h*.649,.277,.109,.038,.038,pick(papers))
   }
  }
  for(const s of sides)folios(1.264*s,3.271,0,.04,.82,2);
  jar(0,3.247,0,.691)
 });
 wall(x,z,1.163,4.167,3.579)
}
function frame(x,y,z,w,h,m,a=0,r=0){
 at(x,y,z,a,()=>{
  box(0,0,-.086,w+.191,h+.191,.139,fir);
  plane(0,0,0,w,h,0xffffff,m);
  for(const s of sides){
   box((w*.5+.031)*s,0,0,.086,h+.151,.084,gold);
   box(0,(h*.5+.031)*s,0,w+.127,.086,.093,gold);
   for(const k of sides)star((w*.5+.03)*s,(h*.5+.035)*k,.087,.073)
  }
 },1,0,r)
}
function easel(x,z,angle,s,m,hero=false){
 at(x,0,z,angle,()=>{
  shadow(0,.025,.215,4.537,2.38);
  for(const k of sides){
   beam(.289*k,3.811,-.161,1.497*k,.084,.013,.093,hazel,base,6);
   box(1.497*k,.119,.013,.19,.212,.245,fir);
   box(.656*k,1.121,.131,.361,.278,.731,copper);
   orb(.656*k,1.121,.511,.104,.104,.056,gold)
  }
  beam(0,.036,-1.27,0,3.617,.044,.132,pine,base,7);
  box(0,2.333,-.124,.229,4.639,.237,hazel);
  box(0,2.333,-.064,.071,4.6,.214,copper);
  for(let j=0;j<8;j++)orb(0,3.371+j*.151,.063,.034,.034,.024,coal);
  box(0,.941,.349,4.479,.156,.911,hazel);
  box(0,.978,.744,4.513,.121,.126,copper);
  box(0,3.916,.113,.947,.166,.583,hazel);
  box(0,3.921,.411,.184,.188,.107,gold);
  frame(0,2.443,.171,4.345,2.716,m);
  jar(-1.87,1.021,.611,.672);
  for(let i=0;i<3;i++)inkpots(.953+i*.401,1.021,.561,paints[i],.137);
  for(let j=0;j<18;j++){
   const v=rand(-1.613,.623);
   box(v,1.023,rand(.389,.646),rand(.068,.27),.011,.072,pick(paints),base,rand(-1.359,1.024))
  }
  if(hero){
   glow(.111,4.273,-.136,3.772,0xffae66,.592);
   star(0,4.711,.057,.231);
   for(const k of sides)star(.384*k,4.519,.042,.084)
  }
 },s);
 if(hero)wall(x,z,4.667*s,1.37*s,4.671*s);
 else obstacle(x,z,1.846*s,4.01*s);
 obstacle(x-1.284*s*sin(angle),z-1.284*s*cos(angle),.232*s,1.658*s)
}
function sketchbook(x,y,z,a,s,mat){
 at(x,y,z,a,()=>{
  box(0,0,0,1.63,.074,1.181,fir);
  for(const k of sides)box(.372*k,.059,0,.71,.054,1.014,ivory);
  plane(.371,.093,0,.643,.399,0xffffff,mat,0,-PI/2);
  for(let i=0;i<10;i++)box(-.399,.091,(i-4.5)*.071,.517-.146*sin(i*2),.011,.015,0x59303c)
 },s)
}
function ceilingSwag(z,d,span,h){
 const chain=[];
 for(let i=0;i<=26;i++){
  const v=i/26,x=(v-.5)*span,y=h+1.416*(2*v-1)**2;
  chain.push([x,y,z+.142*sin(v*TAU)]);
  if(i%2===0){
   const s=i%4===0?.129:.077;
   beam(x,y,z,x,y-d,z,.011,copper);
   star(x,y-d,z,s,i%4===0?0xffac65:ivory);
   if(i%4===0)glow(x,y-d,z+.074,1.33,0xff9141,.63)
  }
 }
 swirl(chain,.021,gold,base,5,24)
}

function tapers(x,y,z,s=1){
 at(x,y,z,0,()=>{
  for(const [x,z,h] of [[-.187,.064,.321],[.196,.031,.476],[0,-.218,.768]]){
   cyl(x,.033,z,.129,.181,.062,gold,base,8);
   cyl(x,h*.5+.079,z,.074,.095,h,ivory,base,8);
   orb(x,h+.173,z,.057,.121,.065,0xffe16e,unlit,1)
  }
  glow(0,.572,.277,3.73,0xff902e,.627)
 },s)
}
function hatch(){
 at(0,0,10.668,PI,()=>{
  box(0,.037,0,3.618,.081,2.187,fir);
  for(let j=-6;j<=6;j++)box(j*.246,.107,.013,.237,.084,1.893,j%2?pine:hazel);
  for(const s of sides){
   box(s*1.647,.121,0,.136,.087,1.964,gold);
   box(0,.123,s*.982,3.43,.086,.121,gold);
   for(const a of sides){
    cyl(s*1.706,.862,.892*a,.056,.09,1.624,coal);
    orb(s*1.706,1.692,.892*a,.127,.127,.126,gold)
   }
   for(const h of [.803,1.51])beam(1.706*s,h,-.912,1.706*s,h,.912,.072,copper);
   lamp(1.693*s,1.688,.879,.734,false);
   for(const h of [.616,1.053])beam(1.664*s,h,-.912,0,h,-.912,.046,coal)
  }
  ring(0,.298,.568,.198,.041,gold);
  for(const s of sides)beam(s*.341,.191,.367,0,.191,.741,.068,ivory,unlit);
  for(let i=0;i<4;i++)beam(.492,.182,.20-i*.191,-.492,.182,.20-i*.191,.042,copper)
 });
 for(const s of sides)wall(1.704*s,10.631,.14,1.958,1.883)
}
function lantern(x,y,z,h,s){
 at(x,y,z,0,()=>{
  beam(0,.613,0,0,h/s,0,.026,coal);
  for(const [yy,r,c] of [[.692,.177,gold],[.522,.327,copper],[-.48,.359,coal],[-.583,.221,copper]])cyl(0,yy,0,r,.904*r,.119,c);
  cyl(0,.244,0,.284,.426,.436,0xffdb82,unlit,8);
  cyl(0,-.201,0,.426,.277,.471,0xffae54,unlit,8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   for(const dir of sides)beam(.493*sin(a),0,.493*cos(a),.248*sin(a),.51*dir,.248*cos(a),.019,fir)
  }
  star(0,-.851,0,.136);glow(0,0,.427,4.677,0xffab3d,.811)
 },s)
}

function plant(scale,petals=false){
 at(0,0,0,0,()=>{
  cyl(0,.286,0,.324,.224,.531,0x225568,base,10);
  cyl(0,.538,0,.363,.345,.089,0xc78b50,base,10);
  cyl(0,.134,0,.254,.237,.041,gold,base,10);
  cyl(0,.589,0,.316,.307,.066,0x392337,base,10);
  for(let i=0;i<10;i++)at(0,.564,0,i*2.398,()=>{
   const h=rand(.41,.961);
   const c=pick([0x245e58,0x4e865c,0x7c9e55,0x2d776a]);
   swirl([[0,0,0],[.137,h*.571,.237],[.071,h*.683,.467],[0,h*.454,.699]],.017,c,base,4,6);
   for(let j=0;j<3;j++){
    at(.075,h*(.38+.119*j),.126+j*.19,rand(-.58,.41),()=>{
     orb(0,0,.077,.124,.074,.277,c,base,1);
     beam(0,.064,-.137,0,.055,.303,.008,0xb3bc68,base,4)
    },1,rand(-.84,.518))
   }
  });
  if(petals)for(let i=0;i<4;i++){
   const x=rand(-.316,.487),y=rand(1.282,1.936),z=rand(-.34,.281);
   beam(0,.592,0,x,y,z,.026,0x438966,base,4);
   const c=pick([0xffb72f,0xffd579,0xe2543a,0xf26a46]);
   at(x,y,z,i*.732,()=>{
    for(let j=0;j<12;j++)at(0,0,0,0,()=>orb(0,.164,.031,.059,.118,.031,c,unlit),1,-.142,TAU*j/12);
    orb(0,0,.044,.126,.123,.068,0x632c3a,base,1);
    for(let j=0;j<7;j++)orb(.077*cos(j*TAU/7),.077*sin(j*TAU/7),.101,.017,.017,.013,gold)
   },i%2?.759:1,rand(-.717,.027))
  }
 },scale)
}
function hangingGarden(s,z){
 const x=5.42*s;
 at(x,4.484,z,0,()=>{
  plant(.918,true);
  for(let j=0;j<3;j++)beam(.306*sin(j*TAU/3),.421,.306*cos(j*TAU/3),0,2.174,0,.012,coal);
  for(let j=0;j<4;j++){
   const a=j*PI*.5,v=rand(.944,2.397);
   const pts=[];
   for(let i=0;i<=10;i++){
    const f=i*.1,x=.489*sin(a)+.084*cos(5.871*f),y=.588-v*f,z=.441*cos(a)+.069*sin(f*9.51);
    pts.push([x,y,z]);orb(x,y,z,.112,.182,.087,pick([0x277f64,0x328560,0x6f9b5b,0x366846]),base,0,i*.864);
   }
   swirl(pts,.019,0x3b7448,base,4,11)
  }
 })
}
function curtains(){
 const g=cached('loft-velvet',()=>{
  const geo=new T.PlaneGeometry(1,1,64,32),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const u=i%65/64,v=Math.floor(i/65)/32,k=sin(PI*v*.954);
   const width=3.26-2.053*k,y=7.082-v*6.788+.131*cos(31.415*u),
    x=3.658+2.128*k+(u-.5)*width,
    z=.263*sin(u*TAU*6.27+v*.355)*width-1.28*width+.138*cos(v*6.28);
   p.setXYZ(i,x,y,z*.241+.323)
  }
  geo.computeVertexNormals();return geo
 });
 const velvet=mat({side:T.DoubleSide,map:paint(256,512,(c,w,h)=>{
  c.fillStyle=blend(c,0,0,w,0,['#5eaaba','#346594','#347481','#4b7ea6']);c.fillRect(0,0,w,h);
  for(let j=0;j<10;j++)for(let i=0;i<4;i++)compassStar(c,27+i*54+(j%2)*19,13+j*52,8,4,'#ebba67');
  for(const d of [3,11]){line(c,d,0,d,h,'#f6cf71',3);line(c,w-d,0,w-d,h,'#f6cf71',3)}
  for(const d of [5,14,33])line(c,0,h-d,w,h-d,'#f9d978',3)
 })});
 for(const s of sides){
  b.emit(g,matrix(0,0,-10.213,s,1,1,0,0,0),0xffffff,velvet);
  b.emit(g,matrix(-1.28*s,0,10.263,.8*s,1,-1,0,0,0),0xffffff,velvet);
  for(const side of [-1]){
   beam(2.012*s,7.168,side*10.681,6.034*s,7.168,side*10.681,.065,copper);
   orb(2.021*s,7.163,side*10.681,.178,.178,.173,gold);
   beam(5.012*s,3.666,side*10.027,6.448*s,3.465,side*10.027,.067,gold);
   for(let j=0;j<3;j++){
    beam(5.113*s,3.611,side*10.094,4.843*s,3.131-j*.193,side*10.092,.028,copper);
    star(4.84*s,3.122-j*.193,side*10.092,.087)
   }
  }
 }
}
function furniture(art){
 for(const s of sides){
  for(const z of [-3.847,2.887,6.833])hangingGarden(s,z);
  at(7.869*s,0,1.557,-s*1.371,()=>plant(1.198,true));obstacle(7.869*s,1.557,.538,1.473);
  at(3.602*s,0,9.553,-s*1.161,()=>plant(1.413,true));obstacle(3.602*s,9.553,.623,1.656);
  at(6.241*s,0,5.68,-s*1.234,()=>{
   shadow(0,.017,0,2.864);
   for(const k of sides)for(const l of sides)cyl(.822*k,.26,.558*l,.097,.068,.496,pine);
   box(0,.416,0,1.878,.349,1.379,0x642b3e);
   box(0,1.114,-.588,1.861,1.424,.322,0x8e3848);
   box(0,.674,.021,1.698,.192,1.183,0xb24c52);
   for(const k of sides){
    box(k*.871,.837,0,.237,.517,1.296,0x893448);
    cyl(.891*k,1.099,-.009,.167,.167,1.419,0xb94751,base,10,PI/2);
    cyl(.891*k,1.099,.716,.135,.143,.057,copper,base,10,PI/2)
   }
   for(let i=0;i<12;i++)orb((i%4-1.5)*.397,1.013+Math.floor(i/4)*.271,-.408,.034,.036,.019,gold);
   box(-.263,.982,-.207,.673,.673,.184,0x1b605d,base,0,-.21,.394);
   ring(-.257,1.012,-.115,.221,.019,gold);
   sketchbook(.231,.796,.149,.147,.627,art[s<0?3:2])
  });
  obstacle(6.24*s,5.682,1.044,1.927);
  at(4.179*s,0,6.583,s*.116,()=>{
   shadow(0,.027,0,2.487);
   cyl(0,.082,0,.451,.534,.167,fir);
   cyl(0,.461,0,.099,.179,.693,hazel);
   cyl(0,.837,0,.683,.612,.171,pine,base,16);
   cyl(0,.896,0,.687,.691,.043,gold,base,16);
   if(s<0)at(0,.952,0,.286,()=>plant(.543,true));
   else{folios(-.044,.931,.016,.169,.708,2);tapers(.109,1.137,.029,.611)}
  });
  obstacle(4.179*s,6.583,.689,1.279);
  at(5.84*s,0,2.901,.288*s,()=>plant(.847,true));obstacle(5.84*s,2.901,.413,1.302)
 }
 // The sky's colour warms a set of oblique panes across the planks.
 const fall=paint(512,512,(c,w,h)=>{
  const g=blend(c,0,36,0,h,['#ff982000','#ffb14969','#ffce6e8f','#ff9a3f01']);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=g;c.fillRect(i*123+9,j*123+8,113,111)}
 });
 const glint=new T.MeshBasicMaterial({map:fall,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 for(const s of sides)plane(s*5.861,.039,.671,4.682,10.224,0xffffff,glint,.611,-PI/2)
}

// Drying colour studies and two small kites in the younger sister's hand.
function studies(s,art){
 const side=s<0?-1:1;
 const path=[];
 for(let i=0;i<=14;i++){
  const t=i/14;path.push([(t-.5)*4.81,2.49+1.6*(t-.5)**2,-.48])
 }
 swirl(path,.014,0x71454a,base,4,14);
 for(const u of sides){
  cyl(u*2.405,1.44,-.48,.034,.061,2.9,fir,base,7);
  orb(u*2.405,2.936,-.48,.078,.097,.078,gold)
 }
 for(const j of [-1,0,1]){
  const cx=j*1.426,y=2.506+.124*j*j;
  at(cx,y,-.46,0,()=>{
   box(0,-.414,0,1.102,.831,.026,ivory);
   if(side*j===-1){
    plane(0,-.403,.016,.961,.605,0xffffff,art[s>0?0:2])
   }else if(j===0){
    for(let k=0;k<5;k++){
     const col=paints[(k+(s<0?1:4))%8];
     box((k-2)*.18,-.422,.016,.153,.388+(k%3)*.074,.008,col,base,0,0,-.061);
     cyl((k-2)*.18,-.599,.021,.078,.078,.009,col,base,8,PI/2)
    }
   }else{
    for(const t of sides){
     const x=t*.276,r=t>0?.171:.142;
     face([[x,-.156],[x-r,-.288],[x,-.526],[x+r,-.288]],.02,t===1?0xe15636:0x23787c);
     face([[x,-.156],[x,-.526],[x+r,-.288]],.023,t===1?0xfeab42:0x53bdb7);
     swirl([[x,-.521,.021],[x-.059,-.619,.021],[x+.035,-.725,.021]],.009,fir,base,4,6)
    }
   }
   for(const u of sides)box(u*.291,.001,.036,.061,.186,.066,0xcb8350,base,0,0,.086*u)
  },1,.062,(j===0?.04:-.091)*s)
 }
}
function atelier(art,canvas,season,painted){
 let tone;
 batch('屋脊上的畫室',()=>{structure();hatch()});
 batch('窗外的暖風',()=>{tone=skyline(season,painted)},scene,false);
 batch('收藏四季的畫架',()=>{
  easel(0,-5.896,0,1.171,canvas,true);
  for(const s of sides){
   easel(s*4.713,1.763,-s*.657,.562,art[s<0?0:3]);
   drawers(s*7.401,-3.161,-s*PI/2,s<0?3:4);
   shelf(s*7.821,5.791,-s*PI/2);
   shelf(s*7.821,-8.783,-s*PI/2);
   at(s*7.401,1.447,-3.161,-s*PI/2,()=>{
    studies(s,art);
    folios(1.939,0,-.081,.441,.719,5);
    jar(-2.149,.005,.289,.88);
    folios(-1.718,0,-.267,-.412,.73,2);
    for(let i=0;i<8;i++){
     const x=1.26*rand(.521,1.111)*pick(sides);
     page(x,.013*i,rand(-.291,.673),rand(-.943,.467),.713,i%2===0);
     if(s>0)inkpots(.331*i-1.077,.021,.622,paints[i],.141)
    }
    if(s>0)sketchbook(-1.156,.468,-.196,-.311,.619,art[1]);
    else{
     inkpots(-1.183,0,.387,coal,.166);
     at(-1.181,.236,.439,.557,()=>quill(1.107,0x5d91c1),1,0,.362)
    }
    tapers(1.914,.523,-.071,.718)
   });
   at(4.883*s,0,-9.748,-s*.292,()=>{
    folios(-1.077,0,.337,.159,1.257,7);
    folios(1.04,0,.162,-.384,1.44,5);
    jar(1.262,1.037,.104,.987);
    for(let i=-1;i<=1;i++)frame(.328*i,1.169,.213*i,2.553,1.612,art[(i+(s<0?1:2))%4],i*.317,i*.083);
    tapers(-1.277,1.268,.364,.808)
   });
   wall(4.933*s,-9.684,3.964,1.771,2.355);
   for(const z of [-6.538,-.813,4.21])lantern(5.57*s,4.653,z,1.831,.82);
   lantern(2.918*s,5.991,-5.877,2.843,.684);
   frame(s*5.916,2.232,10.817,3.012,1.882,art[s<0?2:1],PI);
   for(let j=0;j<3;j++)folios(s*(4.675+j*.771),.022,10.306,.226*j,.751,rand(3,10));
   obstacle(s*5.49,10.386,1.314,1.353);
   for(const x of [1.981,6.197])tapers(s*x,1.589,-10.941,.84);
   swirl([[s*3.836,4,10.697],[s*5.821,3.728,10.697],[s*7.886,4,10.697]],.021,copper);
   for(let j=0;j<6;j++){
    const x=(j-2.5)*.668+s*5.82;
    at(x,3.541+.024*(j-2.5)**2,10.715,0,()=>page(0,0,0,rand(-.263,.227),.599,true),1,-PI/2);
    box(x,3.774+.024*(j-2.5)**2,10.673,.048,.129,.073,gold)
   }
  }
  for(const z of [-7.192,-2.477,2.416,7.223])ceilingSwag(z,.178,9.068,5.945);
  for(const s of sides){
   at(1.841*s,0,-4.806,s*.317,()=>{
    folios(0,0,0,.247,.716,3);jar(.147,.32,.146,.651)
   });
   obstacle(1.841*s,-4.806,.482,1.053)
  }
 });
 return tone
}
function postOwl(){return storyResidents.post(scene,true)}

function magicPaint(map,painted){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
  old:{value:map},next:{value:map},amount:{value:painted?1:0},sketch:{value:painted?0:1}
 },vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
  'varying vec2 st;uniform sampler2D old,next;uniform float amount,sketch;',
  'void main(){',
  'vec3 a=texture2D(old,st).rgb;vec3 b=texture2D(next,st).rgb;',
  'float v=dot(a,vec3(.22,.59,.19));',
  'float g=fract(117.67*sin(dot(st,vec2(318.33,519.7))));',
  'float k=(sin(st.y*38.4)+sin(st.y*113.)+.49*sin(st.y*272.)+g*.37)*.0092;',
  'vec3 paper=vec3(.96,.70,.51)*(.77+.34*v-.83*min(.89,length(fwidth(a)))+.08*g);',
  'vec3 start=mix(a,mix(paper,a,smoothstep(.54,.64,1.-st.x+k)),sketch);',
  'float f=amount*1.18-.091-st.x+k;',
  'vec3 col=mix(start,b,smoothstep(-.021,.021,f));',
  'col+=vec3(1.,.663,.275)*exp(-114.*abs(f));gl_FragColor=vec4(col,1.);',
  '#include <colorspace_fragment>', '}'
 ].join('\n')})
}

function kite(size,hue){
 const obj=batch('雙箏橋的紙鳶',()=>{
  at(0,0,0,0,()=>{
   face([[-.833,.072],[0,1.05],[0,-1.146]],0,hue,unlit);
   face([[0,1.05],[.833,.072],[0,-1.146]],0,ivory,unlit);
   beam(0,-1.151,.037,0,1.048,.037,.017,coal,base,4);
   beam(-.836,.072,.037,.834,.072,.037,.016,copper,base,4);
   star(0,.033,.112,.163,gold);
   const path=[[0,-1.103,0],[.121,-1.848,.044],[-.435,-2.624,.083],[-.083,-3.728,.037]];
   swirl(path,.023,copper);
   for(const [x,y,z] of path.slice(1))for(const s of sides){
    face([[x,y],[x+.282*s,y+.112],[x+.163*s,y-.145]],z,hue,unlit)
   }
  },size)
 },scene,false);
 return obj
}
function gildedRear(){
 beam(-4.037,7.241,10.649,4.037,7.241,10.649,.06,copper);
 for(const s of sides){
  for(let j=0;j<=6;j++){
   const x=s*(.417+j*.453);
   ring(x,7.051,10.648,.166,.024,gold,base,0,PI*.5,0,12);
   beam(x,6.893,10.648,x,6.689,10.749,.021,gold,base,5)
  }
  beam(2.669*s,3.567,10.193,3.955*s,3.611,10.201,.079,gold);
  swirl([[3.592*s,3.559,10.24],[3.492*s,3.298,10.176],[3.212*s,2.96,10.111]],.044,copper);
  star(3.212*s,2.864,10.111,.133,ivory);
  for(const a of sides)box(7.998*s,1.632,10.92+a*.046,.223,3.383,.454,hazel)
 }
 at(0,5.263,10.672,PI,()=>rosette(0,0,0,1.555,true))
}

function paperFleet(art){
 const fleet=[];
 for(let i=0;i<10;i++){
  const obj=batch('小畫布',()=>{
   frame(0,0,0,1.062,.663,art[i%4]);
   plane(0,0,-.163,1.062,.663,0xffffff,art[(i+2)%4],PI);
   for(const s of sides){
    for(let j=0;j<3;j++){
     const y=.307-.129*j;
     beam(.601*s,y-.114,0,s*(1.037-.091*j),y+.164,0,.076,ivory,base,6,.015)
    }
   }
  },scene,false);
  obj.scale.setScalar(.538+.227*sin(3.781*i));
  fleet.push(obj)
 }
 return fleet
}
function handletter(){
 const note=batch('寫給遠方的明信片',()=>{
  box(0,0,0,1.732,1.104,.069,0xf9dc9e);
  for(const s of sides)beam(.81*s,.503,.063,0,-.166,.061,.014,0xb27654,base,5);
  cyl(0,-.134,.094,.156,.156,.067,0xad263c,base,12,PI/2);
  star(0,-.134,.162,.071,gold);
  for(const s of sides)for(let j=0;j<4;j++)beam(.791*s,.259-.166*j,.021,s*(1.379-.112*j),.635-.214*j,.021,.093,ivory,base,6,.012)
 },scene,false);
 return note
}
function point(x,y,z,c,intensity,range){
 const l=new T.PointLight(c,intensity,range,1.73);l.position.set(x,y,z);scene.add(l);return l
}
registerZone({id:'loft',name:'風笛閣樓',spawn:[0,4.28,0,-.072],outdoor:false,
 paths:[[0,0,17.81,22.962]],fog:[0x753c54,.0117],light:[0xffdfdd,1.589,0xc4b0fb,0xffca91,1.477],
 build(api){
  const art=[0,1,2,3].map(k=>lit(valleyArt(k)));
  let season=api.get('season',2),painted=api.get('painted',false),chosen=painted?(season+1)%4:season;
  const paintedCanvas=magicPaint(art[season].map,painted);
  const tone=atelier(art,paintedCanvas,season,painted);
  batch('藍絨簾與靠窗的座位',()=>{curtains();furniture(art);gildedRear()});
  const owl=postOwl(),fleet=paperFleet(art),message=handletter(),kites=[kite(.968,0xe1403b),kite(.668,0x26777d)];
  const postcard=new T.Mesh(new T.PlaneGeometry(1.529,.937),new T.MeshBasicMaterial({map:art[season].map}));
  postcard.position.z=.044;message.add(postcard);
  const display=batch('四季調色盤',()=>palette(0,0,0,1.322,1.157,0,.138),scene,false);
  display.position.set(6.716,2.758,-3.583);display.rotation.y=-2.64;
  const wand=batch('魔法畫筆',()=>brush(0xffae4a,1.123),scene,false);
  const gem=glow(0,0,0,1.487,0xffd96a,.781);
  const sunbeam=glow(-1.675,6.127,-10.456,12.17,0xffb763,.265);
  const sun=point(-1.347,6.917,-7.066,0xff973e,57.83,14.21);
  for(const s of sides){
   point(s*5.131,3.683,-1.862,0xffcc91,18,9.623);
   point(s*4.118,3.419,5.483,0xffa863,19.664,11.576)
  }
  const dust=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*241),3);
  dust.setAttribute('position',p);
  const motes=new T.Points(dust,new T.PointsMaterial({size:.236,color:0xffcd7d,transparent:true,map:halo,blending:T.AdditiveBlending,depthWrite:false}));
  motes.frustumCulled=false;scene.add(motes);
  let stroke=1,bob=0,flight=0,spin=0,read=api.get('read',false);
  const progress=paintedCanvas.uniforms;
  const postRoute=new T.CatmullRomCurve3([V(-6.919,2.471,-3.494),V(-4.616,3.172,-2.837),V(-3.577,4.263,-4.467),V(.083,5.871,-6.334),V(-1.836,6.833,-9.457),V(-1.918,7.156,-23.162)]);
  api.action({x:0,z:-4.635,y:3.051,r:3.529,label:()=>stroke<1?'看畫筆飛舞':painted?'換一季風景・'+titles[chosen]:'完成畫作・'+titles[chosen],
   done:()=>painted,run(){
    if(stroke<1){api.say('小畫筆正來回趕工，等顏料乾一乾。');return}
    progress.old.value=art[season].map;progress.next.value=art[chosen].map;
    progress.sketch.value=painted?0:1;
    painted=true;season=chosen;chosen=(season+1)%4;
    api.set('season',season);api.set('painted',true);
    stroke=0;api.burst(-2.634,2.943,-5.264,0xffb453);
    api.say('《'+titles[season]+'》・橋上的兩隻風箏，一隻留給故鄉，一隻帶去遠方。',5280)
   }});
  api.action({x:6.122,z:-3.163,y:2.094,r:2.981,label:()=> '調色盤・換成'+titles[(chosen+1)%4],run(){
   chosen=(chosen+1)%4;spin=1;api.burst(6.539,2.836,-3.159,paints[chosen+2]);
   api.say('調好「'+titles[chosen]+'」的顏色了，去中央的畫架試試。')
  }});
  api.action({x:-6.143,z:-3.169,y:2.68,r:2.947,label:()=>painted?'讓斑斑寄出明信片':read?'再讀一次來信':'拆開斑斑的信',run(){
   read=true;api.set('read',true);bob=2.4;
   if(painted){flight=5.7;postcard.material.map=art[season].map;api.burst(-6.629,2.589,-3.153,ivory);api.say('斑斑把「'+titles[season]+'」印成明信片，寄往雙箏橋。')}
   else api.say('「姐姐，還記得我們在橋上放的風箏嗎？想看看你記憶裡的那一天。」到中央畫架補完風景吧。',6720)
  }});
  api.portal(0,9.963,'dorm',3,[4.78,0,-PI/2,.02]);
  api.tick((t,dt,player)=>{
   spin=Math.max(0,spin-dt*.91);flight=Math.max(0,flight-dt);bob=Math.max(0,bob-dt);
   const previous=stroke;stroke=Math.min(1,stroke+dt*.283);
   if(stroke===1&&previous<1)api.burst(2.411,3.704,-5.218,0xffdf99);
   if(previous<1)progress.amount.value=stroke;
   const traveling=stroke<1,a=traveling?stroke*TAU*6.25:t;
   const x=traveling?5.089*clamp(stroke*1.18-.091,0,1)-2.544:2.636+.191*sin(t*.87);
   const y=traveling?2.851-1.409*cos(a):2.869+.31*cos(t*1.6),z=-5.449;
   const tilt=traveling?1.374+.31*cos(a):2.732+.153*sin(t*1.4);
   wand.rotation.z=tilt;
   wand.position.set(x+1.402*sin(tilt),y-1.402*cos(tilt),z+.146);
   gem.position.set(x,y,z+.111);
   gem.material.opacity=(traveling?.827:.367)+.129*cos(4*t);
   display.position.y=2.793+.13*cos(t*1.99);display.rotation.y=-2.64+.246*cos(.83*t)+TAU*spin;
   sunbeam.material.opacity=tone(season,stroke,sunbeam,sun,motes)+.027*cos(.853*t);
   owl.root.position.set(-6.908,1.48+.227*bob*Math.abs(sin(6.337*(2.4-bob))),-3.474);
   owl.root.rotation.y=Math.atan2(player.x+6.908,player.z+3.474);
   owl.pose(t,2.4-bob);
   message.visible=flight>0;
   if(flight>0){
    postRoute.getPoint(1-flight/5.7,message.position);
    message.rotation.y=.131+.296*flight;message.rotation.z=.177*sin(3.71*flight)
   }
   for(const [i,obj] of kites.entries()){
    obj.visible=painted;obj.rotation.z=.273*sin(t*1.321+i*2.421);
    obj.position.set((i?-1:1)*(2.513+1.062*sin(t*.716)),5.723+.436*cos(t*1.654+i*2.38)+i*.592,-8.395+.721*sin(.531*t+i))
   }
   for(let i=0;i<fleet.length;i++){
    const obj=fleet[i],u=t*.463+i*1.57,s=i%2?1:-1;
    obj.position.set(s*(3.893+.969*cos(u)),4.278+.521*sin(t*.723+i)+.597*(i%3),
      -8.396+i*1.863+1.116*sin(u));
    obj.rotation.y=.55*sin(u)-s*.838;obj.rotation.z=.214*cos(2.37*t+3.06*i)
   }
   for(let i=0;i<p.count;i++)p.setXYZ(i,7.514*sin(i*2.143+t*.037),.319+(i*.427136+t*.131)%5.989,9.814*cos(i*1.732+t*.042));
   p.needsUpdate=true
  })
 }
});
})();

