'use strict';
(()=>{
const {sin,cos}=Math, sides=[-1,1];
const gold=0xf7b465,pearl=0xffefbd,ironwork=0x264253,verdigris=0x39766c,brass=0xbc7552;
const moss=[0x1c7664,0x429565,0x256f63,0x279374,0x3a9f83,0x60b459];
const mango=[0xb52e40,0xff6c32,0xffdd73],teardrop=[0x273889,0x249ddd,0x98ffe9],plum=[0x782689,0xec62ab,0xffb0ba];
const dimmer=(c,n)=>tint(c).clone().multiplyScalar(n);
const terrain=(x,z)=>clamp((-z-9.9)*.6,0,2.88);
const steps=[
 [0,0,41.34,13.8],[0,1.875,38.34,22.95],[0,4.973,32,19.39],
 [0,15.43,25.42,3.862],[0,17.634,19.49,3.627],
 [0,19.414,14.081,2.117],[0,20.559,7.633,1.81],
 [0,-8.203,31.281,3.401],[0,-12.373,7.86,5.34],
 [0,-16.551,20.628,3.846],[0,-18.746,14.826,2.708],[0,-20.389,8.419,1.478]
];
const veinsTexture=()=>paint(256,512,(ctx,w,h)=>{
 ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
 for(let j=0;j<70;j++){
  const x=rand(0,w);
  ctx.beginPath();ctx.moveTo(128,-2);ctx.quadraticCurveTo(x*1.35-42,110,x,512);
  ctx.strokeStyle=j%3?'#97265e1a':'#59456245';ctx.lineWidth=j%4===0?2:1;ctx.stroke()
 }
 for(let i=0;i<115;i++){
  const x=rand(.1,.9),v=rand(.04,.73),r=rand(1.1,4.1);
  ctx.fillStyle=i%2?'#ab346f52':'#ffda907c';
  ctx.beginPath();ctx.ellipse(x*w,v*h,r,r*1.5,0,0,TAU);ctx.fill()
 }
});
function form(nx,ny,key,fn){
 return cached('glasshouse'+key,()=>{
  const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(i%(nx+1)/nx,Math.floor(i/(nx+1))/ny));
  g.computeVertexNormals();return g
 })
}
// The radial colours and veins stay attached to the petal when a bud opens.
function gradient(geom,m,material,colors,factor) {
 b.emit(geom,m,0xffffff,material);
 const a=b.parts.get(material).color,uv=geom.attributes.uv,start=a.length-uv.count*3;
 const tmp=new T.Color();
 for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i),s=clamp(v*2+(u-.5)**2*.68,0,2),k=Math.min(Math.floor(s),1);
  tmp.copy(tint(colors[k])).lerp(tint(colors[k+1]),s-k).multiplyScalar(factor(u,v));
  const j=start+i*3;a[j]=tmp.r;a[j+1]=tmp.g;a[j+2]=tmp.b
 }
}
function filament(path,r,c,m=base,n=5,segments=11){
 const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)));
 const tube=new T.TubeGeometry(curve,segments,r,n,false);
 b.emit(tube,matrix(0,0,0,1,1,1,0,0,0),c,m);tube.dispose()
}
function band(x,y,z,r,t,c,m=base,n=48){
 ring(x,y,z,r,t,c,m,PI/2,0,0,n)
}
function pin(x,y,z,r,c,m=unlit){
 cyl(x,y+r*.846,z,.003,r,r*1.713,c,m,5);
 cyl(x,y-r*.846,z,r,.003,r*1.713,c,m,5)
}
function poolGlow(x,y,z,c,amount,range){
 const source=new T.PointLight(c,amount,range,1.62);source.position.set(x,y,z);scene.add(source);
 return source
}
function specks(count,c,size){
 const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*count),3);
 geo.setAttribute('position',points);
 const obj=new T.Points(geo,new T.PointsMaterial({color:c,map:halo,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 obj.frustumCulled=false;scene.add(obj);
 return {obj,points}
}
function botany(){
 const satin=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:veinsTexture()});
 const frond=mat({side:T.DoubleSide});
 const templates={};
 function blade(w,h,angle,color,kind='leaf',roll=0){
  const geo=templates[kind]??=kind==='fern'?form(2,4,'fern',(u,v)=>[
   (u-.5)*Math.pow(sin(PI*v),.731),-.163*Math.sin(v*PI)-.053*Math.abs(u-.5),v
  ]):form(4,9,kind,(u,v)=>{
   const a=u-.5,w=kind==='leaf'?1+Math.sin(v*34)*.067:1;
   return [a*w*sin(PI*v)**.716,.123*sin(PI*v)-.16*Math.abs(a)*sin(PI*v)+.071*sin(v*5.45),v]
  });
  gradient(geo,matrix(0,0,0,w,h,h,-angle,0,roll),frond,
   [dimmer(color,.39),color,dimmer(color,1.57)],(u,v)=>.826+.21*Math.cos(PI*u)+.23*(u===.5))
 }
 function petal(w,h,pitch,colors,style='lotus',roll=0,big=true){
  const key=style+(big?'big':'small');
  const geo=templates[key]??=form(big?10:5,big?15:6,key,(u,v)=>{
   const x=u*2-1,t=v*PI,edge=x*x;
   const lip=style==='lip',orchid=style==='orchid',bell=style==='bell';
   const width=lip?.78*v+.33*sin(t*2)*sin(t):orchid?(1.36*v+.23)*sin(t)**.434:
       bell?(v+.22)*sin(.9*t)**.582:sin(t)**.776;
   const fluting=(lip?.101:orchid?.046:.013)*Math.cos(7*x*PI+v*8)*v*v;
   const y=lip?-.315*sin(t)+.35*v*v:orchid?-.119*sin(t*1.73):bell?-.441*sin(t):-.157*sin(t)+.079*v*v;
   return [.5*x*width,y+edge*width*.116+fluting,v+.014*sin(x*9)*v]
  });
  gradient(geo,matrix(0,0,0,w,h,h,-pitch,0,roll),satin,colors,
   (u,v)=>.486+.543*Math.pow(cos(PI*(u-.5)),2)+.04*cos(u*TAU*4+v*6.4)+.134*(u===.5))
 }
 function rosette(x,y,z,s,n=8){
  at(x,y,z,rand(0,TAU),()=>{
   for(let i=0;i<n;i++)at(0,0,0,i*2.4,()=>blade(rand(.347,.69),rand(.71,1.264),.167+.894*i/n,pick(moss),'leaf',rand(-.4,.4)))
  },s)
 }
 function fern(x,y,z,s,a){
  at(x,y,z,a,()=>{
   const pos=f=>[.082*sin(f*TAU),1.714*f-1.142*f*f,f];
   filament([0,.25,.5,.75,1].map(pos),.011,0x75b750,base,4,7);
   for(let i=0;i<9;i++){
    const f=(i+1)/10;
    for(const side of sides)at(...pos(f),side*(1.21-f*.411),()=>blade(.129,.334-.187*f,.049,pick(moss),'fern'))
   }
  },s)
 }
 function orchid(x,y,z,a,size,colors){
  at(x,y,z,a,()=>{
   // Three sepals, two broad wings and a fluted lip surround the column.
   for(let i=0;i<3;i++)at(0,0,0,PI+i*TAU/3,()=>petal(.543,1.12,.087,colors,'lotus'));
   for(const s of sides)at(0,.064,0,1.804*s,()=>petal(1.246,1.157,.267,colors,'orchid',-.119*s));
   at(0,.142,0,0,()=>petal(1.112,.871,.657,[0xffeff1,colors[2],colors[1]],'lip'));
   for(let i=-2;i<=2;i++){
    beam(i*.04,.09,0,i*.069,.41,-.035,.015,pearl,unlit,5);
    orb(i*.069,.412,-.035,.044,.067,.055,0xffc742,unlit)
   }
   orb(0,.173,0,.151,.176,.127,honey,unlit,1)
  },size,1.139,rand(-.179,.179))
 }
 function lotus(x,y,z,s,colors){
  at(x,y,z,rand(0,TAU),()=>{
   for(let i=0;i<10;i++)at(0,0,0,2.399*i,()=>petal(.536,.911-.026*i,.046+.115*i,colors,'lotus',0,false));
   orb(0,.188,0,.187,.164,.178,0xffed8e,unlit,1)
  },s)
 }
 function bell(x,y,z,s,shade){
  at(x,y,z,0,()=>{
   for(let i=0;i<6;i++)at(0,0,0,i*TAU/6,()=>petal(.493,.676,-1.056,shade,'bell',0,false));
   for(const d of [-.098,.052,.146]){
    beam(d*.366,0,0,d,-.738,.03,.012,pearl,unlit,4);
    pin(d,-.743,.03,.037,0xffe279)
   }
  },s)
 }
 return {blade,petal,fern,rosette,orchid,lotus,bell}
}
const honey=0xffbc45;
function mural(){
 // A single 360° painting behind the radial panes; RGB gradients through the night mist.
 const phone=document.documentElement.classList.contains('touch');
 const tex=paint(phone?2048:3072,phone?384:576,c=>{
  const w=4096,h=768,f=phone?.5:.75;c.scale(f,f);
  const sky=c.createLinearGradient(0,0,0,h);
  ['#090f36','#111b50','#182354','#254481','#6276b8','#da96ac','#4f6096'].forEach((a,i)=>sky.addColorStop(i/6,a));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=3){
   const u=j*TAU/w,y=123+97*sin(3.32*u)+41*sin(8*u)+14*sin(u*24),d=rand(113,241);
   const g=c.createLinearGradient(0,y-d*.225,0,y+d);
   g.addColorStop(0,'#5b63d500');g.addColorStop(.57,'#8dcaff29');g.addColorStop(.79,'#5deed445');g.addColorStop(1,'#8bfabb00');
   c.fillStyle=g;c.fillRect(j,0,3,h)
  }
  for(let j=0;j<1479;j++)compassStar(c,rand(0,w),rand(0,h*.731),rand(.54,3.44),4,'#d6f9ffad');
  for(let j=0;j<53;j++){
   const x=rand(0,w),y=rand(340,642);
   c.fillStyle='#c6f1ff1d';
   c.beginPath();c.ellipse(x,y,rand(23,132),rand(1,6),0,0,TAU);c.fill()
  }
 });
 return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:tex,fog:false})
}
function moonGarden(){
 // Outside the panes, four ridges and their pines move past one another as
 // the player walks around the pond. Only the sky stays on the distant dome.
 const dusk=new T.MeshBasicMaterial({fog:false,side:T.DoubleSide,vertexColors:true});
 batch('月露山影',()=>{
  for(let j=0;j<4;j++){
   const r=[86,67,46,34][j],h=[15,10,5.3,2.8][j];
   const color=[0x696396,0x455283,0x263f68,0x14334c][j];
   const lo=[0xb595c7,0x7486b3,0x5780a1,0x1f6771][j];
   const top=a=>h+(6.4-j*1.56)*(.71*sin(a*4+j)+.41*cos(a*8-j*1.1)+.31*sin(a*13+j*.5));
   const ridge=form(144,1,'ridge'+j,(u,v)=>{
    const a=u*TAU,d=r+2.32*sin(a*7);
    return [d*sin(a),v?top(a):-4,d*cos(a)]
   });
   gradient(ridge,matrix(0,0,0,1,1,1,0,0,0),dusk,[lo,lo,color],()=>1);
   if(j!==1&&j!==3)continue;
   for(let i=0;i<92;i++){
    const a=TAU*i/92+.024*sin(i*2.46),d=r+2.32*sin(a*7),x=d*sin(a),z=d*cos(a),y=top(a)-.61;
    const b=.71+.62*sin(i*5.12)**2,H=(j===1?5.11:3.08)*b,R=H*.197;
    for(let k=0;k<3;k++)cyl(x,y+H*(.22+.21*k),z,0,R*(1-k*.19),H*.62,color,dusk,5)
   }
  }
  const disc=cached('houseMoon',()=>new T.CircleGeometry(1,72));
  b.emit(disc,matrix(0,30.92,-86,3.525,3.525,1,.314,0,0),0xfff6cd,dusk)
 },scene,false);
 const shafts=paint(128,256,(ctx,w,h)=>{
  for(let x=0;x<w;x++){
   const f=sin(PI*x/w)**2*(.71+.14*cos(x*.25)+.14*cos(x*.096));
   const g=ctx.createLinearGradient(0,0,0,h);
   for(const [p,y] of [[0,0],[.32,.39],[.67,.24],[1,0]])g.addColorStop(p,'rgba(213,235,255,'+f*y+')');
   ctx.fillStyle=g;ctx.fillRect(x,0,1,h)
  }
 });
 const glowMap=map=>new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide,map,transparent:true,
  depthWrite:false,blending:T.AdditiveBlending});
 const light=glowMap(halo),mist=glowMap(shafts);
 light.forceSinglePass=mist.forceSinglePass=true;
 batch('月下雙瀑',()=>{
  plane(0,30.92,-85.6,45,45,0x70424c,light,0,.32);
  plane(0,30.92,-85.5,18,18,0x89623c,light,0,.32);
  for(const s of sides){
   plane(s*8.46,2.86,-10.96,11,9.6,0x60b2b9,light);
   plane(s*8.49,7.86,-10,6.44,23.31,0x82c6fb,mist,0,.31,.316*s);
   plane(s*6.51,8.4,-9.86,1.39,24.36,0xa1ccf4,mist,0,.31,.332*s);
   plane(s*11.5,.78,2.26,8.3,1.69,s===1?0x49dbca:0xffb346,light)
  }
 },scene,false)
}
const ribs=24,radius=22.291,spring=10.33,rise=14.156;
const domeArc=t=>[0,spring+rise*sin(t),radius*cos(t)];
function brasshouse(plants){
 const graphic=mural(),n=ribs;
 const shell=cached('glasshouse-shell',()=>{
  const g=new T.PlaneGeometry(1,1,96,24);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=i%97*TAU/96,v=Math.floor(i/97)/24,theta=Math.min(PI/2,v*2.614);
   const r=23.376*sin(theta),y=v<=.601?10.41+14.95*cos(theta):10.41-28.56*(v-.601);
   p.setXYZ(i,r*sin(a),y,-r*cos(a))
  }
  g.computeVertexNormals();return g
 });
 b.emit(shell,matrix(0,-3,0,5.94,5.94,5.94,0,0,0),0xffffff,graphic);
 cyl(0,-.281,0,22.817,22.817,.554,0x828a8c,floor,64);
 for(const [y,r,t,c] of [[.3,22.205,.368,verdigris],[1.243,22.194,.148,gold],[1.489,22.181,.071,brass],[5.81,22.23,.101,ironwork],
 [9.812,22.29,.169,ironwork],[10.38,22.291,.239,gold],[14.86,21.217,.169,ironwork],[18.733,18.144,.284,ironwork],
 [21.327,14.078,.142,brass],[23.471,8.045,.14,verdigris],[24.253,4.057,.214,gold]])band(0,y,0,r,t,c,base,96);
 for(let j=0;j<n;j++)at(0,0,0,TAU*(j+.5)/n,()=>{
  const arc=Array.from({length:9},(_,k)=>domeArc(k*PI/16));
  filament(arc,j%3===0?.211:.125,ironwork,base,6,16);
  if(j%3===0)filament(arc.map(([x,y,z])=>[x,y-.164,z-.116]),.069,gold,base,5,15);
  column(0,0,radius,10.382,.25);
  for(const y of [2.23,4.04,6.05,8.168])cyl(0,y,radius,.276,.276,.216,brass,base,8);
  at(0,0,0,PI/n,()=>{
   for(const s of sides){
    box(1.091*s,5.769,22.24,.073,8.982,.076,ironwork);
    beam(2.903*s,6.302,22.08,0,9.854,22.08,.061,brass);
    if(j%3===0)ring(1.744*s,7.813,22.08,.841,.055,verdigris,base,0,0,0,20)
   }
   box(0,.762,22.163,5.974,1.506,.492,0x285863,stone);
   if(j%3===0){
    ring(0,8.552,22.118,.968,.069,brass,base,0,0,0,24);
    pin(0,8.525,22.014,.201,0xffdd91)
   }
  });
  const end=rand(4.599,7.701);
  for(let i=0;i<14;i++){
   const v=i/14,a=v*6.27,x=.711*sin(a),y=10.357-v*(10.357-end),z=21.343+.344*cos(a);
   beam(x,y,z,.711*sin(a+.45),y-(10.357-end)/14,21.343+.344*cos(a+.45),.041,verdigris,base,4);
   orb(x,y,z,.241,.292,.163,pick(moss),flat,0,a);
   if(i%4===3)plants.bell(x,y-.027,z-.213,.662,teardrop)
  }
 });
 // Pendant pods suspended from the brass gallery, with lights trailing like rain.
 for(const [y,r] of [[15.437,12.342],[18.349,7.337]]){
  band(0,y,0,r,.082,gold,base,64);
  for(let i=0;i<12;i++)at(0,0,0,TAU*(i+.5)/12,()=>{
   const h=y-rand(1.824,5.606);
   beam(0,h,r,0,y,r,.018,gold,base,5);
   if(i%4===0)beam(0,y,r,0,y+4.914,r,.046,brass);
   pin(0,h,r,.203,pearl);pin(0,h-.643,r,.112,i%2?0x77d8ff:0xff9ed3)
  })
 }
}


// Each diagonal bay has two panes. The moth and lotus meet at the iron
// transom, leaving the mountains and aurora visible through the colours.
function tracery(){
 const tex=paint(512,768,(ctx,w,h)=>{
  ctx.translate(256,0);ctx.lineJoin='round';ctx.lineCap='round';
  const draw=(path,fill,edge='#152749',lw=5)=>{
   const trace=new Path2D(path);
   if(fill){ctx.fillStyle=fill;ctx.fill(trace)}
   ctx.strokeStyle=edge;ctx.lineWidth=lw;ctx.stroke(trace)
  };
  const circ=(x,y,r,fill,edge,lw=4)=>{
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);
   ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=lw;ctx.stroke()
  };
  const g=ctx.createLinearGradient(0,0,0,h);
  ['#25357558','#86baf625','#45dfda17','#8d85ea2a','#318e9859'].forEach((c,i)=>g.addColorStop(i/4,c));
  ctx.fillStyle=g;ctx.fillRect(-w/2,0,w,h);
  for(const s of sides){
   ctx.save();ctx.scale(s,1);
   draw('M0 0 Q220 72 256 288 V0 Z','#665bbc48','#ffdc95',4);
   draw('M230 384 Q250 553 126 632 M256 541 Q160 490 202 384',null,'#f5cd8b',4);
   for(let j=0;j<54;j++){
    const x=rand(5,196),y=rand(53,685);
    if(y<36+1.438*x)continue;
    compassStar(ctx,x,y,rand(1,9),4,j%3?'#f8e9bb':'#87f3ff')
   }
   ctx.restore()
  }
  const wash=(y0,y1,c0,c1)=>{
   const pane=ctx.createLinearGradient(0,y0,0,y1);
   pane.addColorStop(0,c0);pane.addColorStop(1,c1);return pane
  };
  ctx.save();ctx.translate(0,-29);ctx.scale(.942,.736);
  circ(0,230,112,'#cc8f8b52','#f5cf8e',6);
  circ(0,230,94,'#ffe2aa84','#60437d',6);circ(0,230,81,'#fff0af','#ffcb79',4);
  compassStar(ctx,0,96,26,4,'#ffeba1');
  for(const s of sides){
   ctx.save();ctx.scale(s,1);
   draw('M0 296 Q133 202 200 233 Q201 342 112 348 L8 350 Z','#136495','#1c294a',9);
   draw('M18 306 Q134 221 189 241 Q184 310 129 331 Q70 347 18 306',wash(235,344,'#54eed1','#238aad'));
   draw('M7 346 Q117 309 127 363 Q135 406 90 466 L90 541 Q16 499 51 418 L15 397 Z',wash(346,537,'#9165c7','#dfadff'));
   draw('M12 334 L204 259 M19 341 L179 313 M11 354 L86 479 M21 343 L127 380',null,'#efecba',4);
   for(const [x,y,r] of [[137,275,24],[79,374,18]]){
    circ(x,y,r,'#ffc05a','#211f40');circ(x,y,r*.71,'#293675','#211f40');
    compassStar(ctx,x,y,r*.629,4,'#ffe9ab')
   }
   draw('M4 273 Q10 226 43 222 Q60 236 39 239',null,'#6a333d',5);
   ctx.restore()
  }
  draw('M0 266 Q36 316 0 427 Q-36 316 0 266','#f2b15b');
  circ(0,278,23,'#ffcc78','#292249');
  compassStar(ctx,0,461,22,4,'#ffeca2');
  ctx.restore();
  ctx.save();ctx.translate(0,-125);ctx.scale(1.065,1.22);
  for(const s of sides){
   ctx.save();ctx.scale(s,1);
   draw('M0 742 Q206 718 242 507 M0 742 C128 716 84 462 242 423',null,'#ffda93',5);
   draw('M51 654 Q120 574 210 585 Q179 691 20 680',wash(585,683,'#68efd1','#279ba9'));
   draw('M0 657 Q60 556 147 547 Q147 640 0 673','#ae5199');
   draw('M0 657 Q23 553 114 521 Q103 614 0 664',wash(520,660,'#ffaecb','#e46291'));
   draw('M0 670 Q77 641 193 682 Q124 721 0 670','#f6aa91');
   ctx.restore()
  }
  draw('M0 472 Q63 554 0 658 Q-63 554 0 472',wash(472,658,'#ffe1ad','#ffffdc'));
  ctx.restore();
  for(let y=0;y<h;y+=2){
   ctx.fillStyle='rgba(19,32,61,'+rand(.011,.052)+')';
   ctx.globalCompositeOperation='source-atop';ctx.fillRect(-256,y,w,2)
  }
 });
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
 const glass=new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,opacity:.63});
 // Follow the same ellipse as the ribs. The horizontal rings cover the
 // top, middle and bottom rows. All four bays share one inward-facing mesh.
 const pane=form(4,6,'-tracery',(u,v)=>{
  const a=(.5-u)*TAU/ribs;
  const y=v<.5?T.MathUtils.lerp(18.733,14.86,v*2):T.MathUtils.lerp(14.86,10.38,v*2-1);
  const r=radius*Math.sqrt(1-((y-spring)/rise)**2);
  return [r*sin(a),y,r*cos(a)]
 });
 for(let i=0;i<ribs;i++)at(0,0,0,i*TAU/ribs,()=>{
  if(i%6===3)b.emit(pane,matrix(0,0,0,1,1,1,0,0,0),0xffffff,glass);
  for(const s of sides){
   const arch=[[0,13.161,21.587],[s*1.624,12.493,21.924],[s*2.391,11.679,22.012],[s*2.987,10.482,22.072]];
   if(i%6!==3&&i%6!==0){
    filament(arch,.062,brass,base,5,11);
    filament(arch.map(([x,y,z])=>[x,y-.212,z]),.023,gold,base,4,8);
    if(i%3===1)beam(.61*s,10.388,22.023,.61*s,11.008,22.023,.027,brass,base,4)
   }
  }
 })
}
function wisteria(plants){
 // Variable-length racemes hang in pairs from the inner brass canopy.
 for(let i=0;i<14;i++)at(0,0,0,(i+.5)*TAU/14,()=>{
  const a=rand(-.718,.718);
  const y=15.431,r=12.355;
  for(let k=-2;k<=2;k++){
   const w=k*.529,d=rand(1.179,3.881),a0=rand(0,TAU);
   const pos=f=>[w+sin(a0+f*6.283)*.181,y-f*d,r+.293*cos(a0+f*3.142)];
   filament([0,.24,.5,.75,1].map(pos),.029,verdigris,base,4,8);
   for(let j=0;j<12;j++){
    const f=j/12,[x,y,z]=pos(f),s=.26-.163*f;
    orb(x,y,z,s,s*1.317,s,j<3?pick(moss):j<8?0x9264bc:0xd0a5eb,j<3?flat:unlit,0,2.4*j)
   }
   pin(...pos(1.047),.087,pearl);
   at(w,y,r,a+k*1.26,()=>plants.blade(.432,1.098,-.541,pick(moss)))
  }
 })
}

function terrace(){
 const resolution=document.documentElement.classList.contains('touch')?1024:1536;
 const texture=paint(resolution,resolution,(ctx,w,h)=>{
  ctx.translate(w/2,h/2);ctx.scale(w/44.9,w/44.9);
  ctx.fillStyle='#284455';ctx.fillRect(-23,-23,46,46);
  function arc(r,color,lw,end=TAU){
   ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(0,0,r,0,end);ctx.stroke()
  }
  for(let i=0;i<20;i++){
   const n=42+Math.floor(i/3)*8;
   ctx.rotate(.941);
   for(let j=0;j<n;j++){
    arc(7+i*.776,pick(['#506075','#54677c','#54667a','#526578','#586a7d','#596c80']),.761,TAU/n-.0015);
    ctx.rotate(TAU/n)
   }
  }
  // Keep the brass at the water's edge. The broad aisle catches pools
  // of warm and cool light from the two flowers that supply the recipe.
  for(const r of [7.7,15.733,20.299]){
   arc(r,'#193849',.343);arc(r,'#418681',.146);
   arc(r-.138,'#e8af68',.041);arc(r+.138,'#f3c77f',.041)
  }
  for(let j=0;j<12;j++){
   compassStar(ctx,7.73,0,j%3===0?.291:.146,4,'#ffe5a8',.243);
   ctx.rotate(TAU/12)
  }
  for(let j=0;j<24;j++){
   const g=ctx.createLinearGradient(10,0,22,0);
   g.addColorStop(0,'#13214200');g.addColorStop(1,'#1122386b');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.moveTo(8,-.21);ctx.lineTo(22,-.62);ctx.lineTo(22,.62);ctx.lineTo(8,.21);ctx.fill();
   ctx.rotate(TAU/24)
  }
  for(let j=0;j<4;j++){
   // Four shallow moon inlays guide the eye from the door to the water.
   ctx.save();ctx.translate(11.93,0);ctx.scale(.77,.77);
   for(const s of [-1,1]){
    ctx.beginPath();ctx.moveTo(1.81,0);ctx.bezierCurveTo(.57,.57*s,-1.29,.484*s,-2.1,0);
    ctx.fillStyle='#254b60';ctx.fill();ctx.strokeStyle='#ab9570';ctx.lineWidth=.038;ctx.stroke()
   }
   ctx.beginPath();ctx.moveTo(0,.61);ctx.arc(0,0,.61,PI/2,PI*2.5);ctx.fillStyle='#203c56';ctx.fill();
   ctx.strokeStyle='#c4aa72';ctx.lineWidth=.039;ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,.48,-PI/2,PI/2);ctx.quadraticCurveTo(-.34,0,0,-.48);
   ctx.fillStyle='#dfbc8e';ctx.fill();ctx.restore();ctx.rotate(PI/2)
  }
  for(const [x,y,col] of [[0,9,'#a0c5dc63'],[11.63,2.42,'#65e3ffc4'],[-11.63,2.42,'#fea854c4']]){
   const g=ctx.createRadialGradient(x,y,.4,x,y,7);
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   ctx.fillStyle=g;ctx.fillRect(x-7,y-7,14,14)
  }
 });
 const tile=mat({map:texture});
 b.emit(cached('glasshouse-floor',()=>new T.CircleGeometry(1,96)),matrix(0,.003,0,22.45,22.45,1,-PI/2,0,0),0xffffff,tile);
 for(const [r,h,y,c] of [[7.49,.179,.09,ironwork],[7.357,.31,.279,verdigris],[7.383,.056,.366,gold],[7.453,.116,.477,0x9fceb2],[7.346,.107,.559,brass]]){
  cyl(0,y,0,r,r,h,c,base,96)
 }
 band(0,.618,0,7.285,.044,gold,base,96);
 band(0,.655,0,7.116,.033,0x85f8ef,unlit,96);
 obstacle(0,0,7.394,.65);
 for(const [w,z,d] of [[21.01,-16.737,4.14],[15.24,-19.424,1.719],[8.81,-20.832,1.279]]){
  box(0,1.421,z,w,2.84,d,0x536272,stone);
  box(0,2.846,z,w,.058,d,0x769d9c,floor)
 }
 for(let i=0;i<16;i++){
  const z=-10.05-.3*i,y=(i+.5)*.18;
  box(0,y-.1,z,8.31,.38,.328,i%2?0x8fa89e:0x9eaca0,stone);
  box(0,y+.067,z+.151,8.336,.034,.048,gold);
  box(0,y,z,3.224,.186,.311,0x1b565c);
  for(const s of sides)box(1.401*s,y+.096,z,.071,.009,.308,0xeabe74)
 }
 for(const s of sides){
  const x=4.143*s;
  for(let i=0;i<=16;i+=4){
   const z=-9.946-.3*i,y=.18*i,h=1.287;
   cyl(x,y+.531,z,.093,.174,h,ironwork,base,8);
   cyl(x,y+1.156,z,.149,.149,.067,gold);
   pin(x,y+1.452,z,.14,pearl)
  }
  for(const y of [.329,.724,1.179])beam(x,y,-9.946,x,y+2.88,-14.75,y>1?.101:.051,y>1?brass:ironwork);
  wall(x,-12.426,.186,5.04,3.66);
  for(let i=0;i<=8;i++){
   const px=s*(4.121+i*.768);box(px,3.257,-14.723,.107,.811,.105,ironwork);
   pin(px,3.721,-14.723,.075,pearl)
  }
  box(7.18*s,3.684,-14.723,6.355,.119,.134,brass);
  wall(7.367*s,-14.723,6.332,.25,3.65)
 }
 // Only high camera rays reach the circle of the outer glazing.
 for(let i=0;i<52;i++){
  const a=TAU*i/52;
  obstacle(24.611*sin(a),24.611*cos(a),2.666,25)
 }
}
function cascade(plants,s){
 const x=7.991*s;
 at(x,0,-10.682,0,()=>{
  box(0,1.319,-2.025,6.487,2.731,4.052,0x4d7782,stone);
  box(0,1.566,-.786,5.674,3.128,1.843,ironwork,stone);
  box(0,3.168,-.782,5.734,.19,1.926,brass);
  box(0,.409,1.218,6.277,.778,2.451,verdigris,stone);
  box(0,.814,1.245,6.392,.164,2.536,brass);
  box(0,.907,1.211,6.023,.097,2.267,0x4196b5,unlit);
  for(const dir of sides){
   column(2.593*dir,.854,.398,3.548,.354);
   cyl(2.593*dir,4.621,.398,.536,.344,.441,brass);
   plants.rosette(2.593*dir,4.837,.398,1.164);
   plants.fern(2.586*dir,4.753,.365,1.124,dir*1.031);
   plants.fern(2.678*dir,.932,1.71,1.441,.371*dir);
   for(let i=0;i<7;i++){
    const px=(2.253+rand(.04,.59))*dir;
    orb(px,rand(.993,1.336),rand(1.38,2.2),.472,.467,.631,pick([0x396c66,0x568986,0x556d79]));
   }
   plants.lotus(2.297*dir,1.517,2.114,.722,teardrop)
  }
  const fall=form(33,16,'fall',(u,v)=>[(u-.5)*4.659,3.306-v*v*2.431,.082+1.651*v+.079*sin(u*21.784)]);
  gradient(fall,matrix(0,0,0,1,1,1,0,0,0),unlit,[0x66f1f7,0x308fcf,0x9dfbf3],
   (u,v)=>.692+.173*cos(296*u)+.159*sin(181*u+.245*v));
  for(let i=0;i<24;i++)orb(rand(-2.214,2.214),.947,rand(1.67,1.883),rand(.11,.314),rand(.056,.279),.294,
   pick([0xa2f1ff,0xb3ffe3,0x69dfe9]),unlit);
  glow(0,1.01,2.119,5.432,0x78ffe2,.417)
 });
 wall(x,-11.626,6.337,6.976,3.44)
}
function water(api){
 const surface=new T.ShaderMaterial({uniforms:{uTime:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
  'varying vec2 p;uniform float uTime;void main(){',
  'float t=uTime*.79;float r=length(p);',
  'vec2 a=p*vec2(5.,11.)+vec2(1.87*sin(2.1*p.y+2.*t),1.66*cos(1.37*p.x-t));',
  'float y=.33*(sin(a.x+t)+sin(a.y+t*1.3)+sin((a.y-a.x)*1.45-t));',
  'vec3 c=mix(vec3(.011,.036,.203),vec3(.014,.264,.346),smoothstep(.4,7.2,r));',
  'c+=vec3(.046,.133,.172)*smoothstep(.02,.82,y);',
  'c+=vec3(.042,.12,.145)*smoothstep(.635,1.,sin(7.*r-3.*t+y*2.2));',
  'c+=vec3(1.,.74,.51)*smoothstep(.79,.975,y);',
  'c+=vec3(.601,.073,.352)*exp(-.263*dot(p,p));',
  'gl_FragColor=vec4(c,1.);',
  '#include <colorspace_fragment>', '}'
 ].join('\n')});
 const pool=new T.Mesh(new T.CircleGeometry(7.163,96),surface);
 pool.position.y=.658;pool.rotation.x=-PI/2;scene.add(pool);
 const spray=specks(278,0x84fbff,.397).points;
 api.tick(t=>{
  surface.uniforms.uTime.value=t;
  for(let i=0;i<spray.count;i++){
   const dir=i%2?1:-1,v=(i*.463751+1.116*t)%1;
   const x=dir*7.991+2.233*sin(i*13.173);
   spray.setXYZ(i,x,3.349-2.49*v*v,-10.498+1.654*v+.081*sin(i*4.199))
  }
  spray.needsUpdate=true
 })
}

function garden(plants){
 for(let i=0;i<20;i++){
  const a=(i+.5)*TAU/20,s=sin(a),c=cos(a);
  if(i===0||i===19||i===9||i===10)continue;
  const h=c<-.82?2.88:0;
  const r=h?20.284:19.221;
  const large=i%3===1,diam=large?2.622:2.296;
  at(0,h,0,a,()=>{
   at(0,0,r,PI,()=>{
    cyl(0,.254,0,diam,diam*.835,.519,0x254352,stone,18);
    cyl(0,.514,0,diam*1.04,diam,.136,brass,base,18);
    cyl(0,.595,0,diam-.052,diam,.138,0x39402c,base,18);
    const col=pick([[0x5f437e,0xb77cc5,0xffacda],[0x512f69,0xbd748e,0xffccac],[0x293586,0x6888cf,0x9ce8e5],[0x575bbc,0x8c95ef,0xffebb7]]);
    const height=h?4.654:large?7.064:rand(4.562,6.557),d=rand(.114,1.219);
    const control=[[0,.562,0],[-.773,height*.398,-.32],[.367,height*.791,-.774],[d,height+.343,.119],[d-.247,height,1.017]];
    filament(control,.126,0x338256,base,7,18);
    filament(control.map(([x,y,z])=>[x+.116,y,z]),.025,gold,base,4,17);
    for(let k=0;k<3;k++){
     const [x,y,z]=control[k+1];
     at(x,y,z,k%2?.977:-1.239,()=>plants.blade(1.178,2.381,.167+.19*k,pick(moss)))
    }
    plants.orchid(d-.247,height,1.017,-.444,large?2.033:1.48,col);
    filament([control[1],[-1.637,height*.737,.151],[-1.697,height*.686,1.657]],.084,0x5aad67);
    plants.orchid(-1.697,height*.686,1.657,-.141,.892,col);
    plants.rosette(0,.722,0,2.56,9);
    for(let k=0;k<4;k++){
     const x=1.841*sin(k*1.569),z=1.833*cos(k*1.569);
     plants.fern(x,.677,z,rand(1.531,2.524),1.571*k+.142);
     if(k<2)plants.rosette(x,.699,z,.924,5);
     for(let j=0;j<3;j++){
      const height=rand(.476,1.478),px=x+rand(-.5,.5),pz=z+rand(-.4,.4);
      beam(x,.564,z,px,height+.639,pz,.023,0x4eaa75,base,4);
      orb(px,height+.613,pz,.123,.178,.161,j===1?0x83ffda:col[2],unlit)
     }
    }
   })
  });
  obstacle(s*r,c*r,diam,3.564+h)
 }
 // Floating discs and the asymmetric cleft at the base of each water lily.
 for(let j=0;j<42;j++){
  const a=j*2.399,r=rand(3.4,6.794),x=r*sin(a),z=r*cos(a),s=rand(.357,.762);
  at(x,.674+rand(.001,.029),z,rand(0,TAU),()=>{
   const points=[[0,0]];
   for(let i=0;i<=22;i++){
    const a=i*6.034/22;points.push([cos(a),sin(a)])
   }
   at(0,0,0,0,()=>face(points,0,pick(moss),dark,.041),1,-PI/2);
   for(let k=1;k<8;k++)beam(0,.054,0,cos(k*.793)*.911,.047,sin(k*.793)*.911,.012,0x82c66a,base,3);
   if(j%3===0)plants.lotus(0,.069,0,rand(.74,1.15),j%2?plum:teardrop)
  },s)
 }
}
function entrance(plants){
 at(0,0,21.457,PI,()=>{
  // Glazed double door with a circular illuminated transom and bronze hinges.
  const arch=[[-1.773,0],[1.773,0]];
  for(let i=0;i<=24;i++){
   const a=i*PI/24;arch.push([1.773*cos(a),3.729+1.773*sin(a)])
  }
  face(arch,-.129,0x1f364c,dark,.249);
  for(let k=2;k<arch.length-1;k++)beam(...arch[k],.122,...arch[k+1],.122,.122,brass);
  for(const s of sides){
   column(1.837*s,0,0,3.814,.182);
   box(.921*s,1.883,.137,1.551,3.676,.144,0x5b3938);
   box(.921*s,1.845,.206,1.417,3.355,.039,brass);
   box(.921*s,1.849,.229,1.327,3.244,.058,0x4b3240);
   ring(.457*s,1.567,.332,.171,.028,gold);
   for(const y of [.513,2.393,3.259])beam(1.694*s,y,.301,1.147*s,y,.301,.052,ironwork);
   plants.fern(2.403*s,0,.241,1.942,s*.471);
   plants.rosette(2.316*s,0,.327,1.477)
  }
  ring(0,4.316,.187,1.016,.056,gold);
  ring(0,4.316,.193,.893,.044,pearl,unlit);
  for(let i=0;i<8;i++)at(0,4.316,.228,0,()=>{
   pin(0,.533,0,.189,0xffac60)
  },1,0,i*PI/4);
  pin(0,4.316,.311,.127,pearl);
  glow(0,4.313,.779,4.183,0xff9352,.581)
 });
 wall(0,21.457,3.896,.546,5.449)
}
function bottle(x,y,z,c){
 cyl(x,y+.19,z,.254,.171,.352,0x485577,base,10);
 cyl(x,y+.367,z,.314,.283,.069,gold,base,10);
 orb(x,y+.658,z,.334,.387,.336,c,unlit,1);
 cyl(x,y+1.024,z,.137,.158,.227,gold,base,10);
 cyl(x,y+1.197,z,.117,.104,.136,0x8a4d3d,base,10);
 band(x,y+.725,z,.368,.029,brass,base,18);
 band(x,y+.857,z,.347,.017,pearl,unlit,18)
}
function specimen(plants,s){
 const x=s*13.311,shade=s<0?mango:teardrop;
 at(x,0,1.863,-s*1.233,()=>{
  shadow(0,0,0,6.453);
  for(const [y,ra,rb,h,c] of [[.093,1.973,2.046,.177,ironwork],[.186,1.947,1.949,.116,gold],[.449,1.357,1.756,.487,verdigris],
   [.741,1.866,1.346,.244,0x23747c],[.896,1.969,1.826,.098,gold],[.978,1.913,1.813,.085,0x21464d]])cyl(0,y,0,ra,rb,h,c,base,24);
  band(0,.971,0,1.917,.024,shade[2],unlit,32);
  const curve=[[0,.964,0],[.563,2.372,-.804],[-.341,3.781,-.737],[-.511,4.719,-.299],[.009,4.434,.277]];
  filament(curve,.192,0x359466,base,8,21);
  filament(curve.map(([x,y,z])=>[x+.171,y,z+.063]),.038,0xffd467,base,5,19);
  plants.rosette(0,.977,-.201,2.133,11);
  plants.orchid(.009,4.434,.277,.191,2.037,shade);
  glow(.22,4.522,1.124,4.961,shade[1],.522);
  for(const dir of sides){
   filament([curve[0],[dir*.641,2.535,-.371],[dir*1.153,3.497,.122],[dir*1.651,2.943,.654]],.088,0x309356);
   plants.bell(dir*1.651,2.943,.654,1.121,shade);
   plants.fern(dir*.957,.961,.938,1.958,dir*.735)
  }
  cyl(0,1.161,1.793,.44,.274,.641,ironwork,base,10);
  bottle(0,1.459,1.793,0x213d58)
 });
 obstacle(x,1.863,1.944,4.978)
}

function lunarClock(plants){
 const n=36,y=6.253,z=-19.037;
 at(0,y,z,0,()=>{
  cyl(0,0,-.161,2.564,2.641,.305,ironwork,base,64,PI/2);
  ring(0,0,0,2.424,.167,brass,base,0,0,0,64);
  ring(0,0,.227,2.181,.039,pearl,unlit,0,0,0,64);
  ring(0,0,0,2.967,.061,gold,base,0,0,0,64);
  for(let j=0;j<n;j++)at(0,0,0,0,()=>{
   const big=j%3===0;
   box(0,2.546,.214,big?.144:.092,big?.973:.587,.183,brass);
   pin(0,2.988,.346,big?.159:.089,j===0?0xf5917c:pearl);
   if(big)ring(0,2.975,.067,.32,.05,brass,base,0,0,0,14)
  },1,0,j*TAU/n);
  for(const s of sides){
   column(3.224*s,-3.392,0,3.457,.297);
   orb(3.224*s,.321,0,.166,.224,.168,0xffce83,unlit,1);
   filament([[3.213*s,-2.811,0],[4.516*s,-1.371,0],[4.259*s,.712,0],[3.136*s,2.443,0],[1.346*s,3.927,0],[0,4.466,0]],.084,gold);
   for(let j=0;j<4;j++){
    const tx=s*[4.162,3.467,2.661,1.693][j],ty=[1.037,2.017,2.926,3.604][j];
    beam(tx,ty,0,tx,ty-.739,.011,.022,brass);
    pin(tx,ty-.927,.012,.166,pearl)
   }
   plants.rosette(3.411*s,-3.331,.214,1.998);
   plants.fern(3.299*s,-3.341,.113,1.91,.226*s)
  }
  box(0,-3.136,.148,3.119,.622,.887,ironwork);
  box(0,-2.788,.149,3.276,.137,1.037,gold);
  pin(0,4.411,0,.397,pearl)
 });
 wall(0,z,6.786,.94,9.394)
}
function moonFace(phase){
 const tex=paint(512,512,(ctx,w,h)=>{
  ctx.translate(256,256);
  const g=ctx.createRadialGradient(-44,-69,7,0,0,257);
  g.addColorStop(0,'#fffacf');g.addColorStop(.86,'#ffcf87');g.addColorStop(1,'#f49765');
  ctx.fillStyle=g;ctx.fillRect(-256,-256,w,h);
  for(let j=0;j<114;j++){
   ctx.beginPath();ctx.arc(rand(-256,256),rand(-256,256),rand(2,39),0,TAU);ctx.fillStyle='#be6b4017';ctx.fill();
   ctx.strokeStyle='#fff9dd3c';ctx.lineWidth=2;ctx.stroke()
  }
  if(phase!==3){
   const k=[.578,0,-.574][phase];
   ctx.beginPath();ctx.arc(0,0,256,PI*.5,PI*1.5);
   for(let i=0;i<161;i++){
    const a=-PI/2+PI*i/160;ctx.lineTo(k*256*cos(a),256*sin(a))
   }
   ctx.closePath();ctx.clip();
   ctx.fillStyle='#282c5c';ctx.fillRect(-256,-256,w,h);
   for(let j=0;j<83;j++)compassStar(ctx,rand(-246,246),rand(-246,246),rand(1,10),4,'#77a8df')
  }
 });
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;return tex
}
function wakeSpirit(){
 const spirit=new T.Group();scene.add(spirit);spirit.name='月露蛾';
 const original=new T.Group();spirit.add(original);
 const darkInk=0x181937;
 batch('月露蛾的絨毛與觸鬚',()=>{
  orb(0,.146,0,.572,.537,.466,0xffc36c,unlit,1);
  orb(0,.131,.287,.457,.351,.263,0xffedd3,unlit,1);
  for(const s of sides){
   orb(.194*s,.134,.521,.081,.112,.057,darkInk,unlit,1);
   orb(.216*s,.164,.574,.023,.023,.018,0xfffef2,unlit,1);
   orb(.33*s,.031,.464,.067,.041,.031,0xff8261,unlit,1);
   filament([[.153*s,.56,0],[.358*s,.852,-.029],[.606*s,1.039,0],[.753*s,.873,.084],[.676*s,.789,.164]],.028,gold);
   pin(.676*s,.789,.164,.086,pearl);
   beam(.11*s,-.419,.132,.339*s,-.287,.418,.046,0xffeca1);
   orb(.339*s,-.282,.421,.077,.083,.074,0xfff5ce,unlit)
  }
  for(let i=0;i<5;i++){
   const s=.351-.054*i;
   orb(0,-.37-i*.189,-i*.148,s,.264,s,i%2?0xffc975:0xffecb4,base,1)
  }
  pin(0,.429,.414,.094,0xff864b);
  filament([[-.081,.037,.559],[.005,.011,.56],[.083,.042,.556]],.012,darkInk,base,5,5)
 },original,false);
 const wings=sides.map(s=>batch('流金尾翼',()=>{
  const rim=0x2e4162;
  // Each wing tapers from a broad eye to a long ribbon, with two nested colour fields.
  for(const [j,outline] of [
   [0,[[.237,.216],[.958,.914],[1.982,1.424],[2.501,1.451],[2.879,1.294],[2.514,.637],[2.108,.141],[1.463,-.204],[.299,-.135]]],
   [1,[[.397,.073],[1.493,.014],[1.943,-.286],[1.808,-.736],[1.501,-1.641],[1.684,-2.056],[1.322,-1.876],[.933,-.847],[.633,-.691]]]
  ]){
   for(const [k,f] of [1,.936,.82,.647].entries()){
    const mapped=outline.map(([x,y])=>[s*(1.426+(x-1.426)*f),(j?-.39:.39)*(1-f)+f*y]);
    face(mapped,.018*k-.11*j,[rim,0xffce68,j?0x695bcf:0x17a7be,j?0xe696e6:0x65edd4][k],unlit)
   }
   for(const [x,y] of outline.slice(2,6))beam(.262*s,-.021,.088-.11*j,x*s,y,.084-.11*j,.012,0xffefad,unlit,4);
   const tx=(j?1.32:1.94)*s,ty=j?-.443:.702;
   for(const [k,r] of [.231,.171,.129].entries())orb(tx,ty,.091+.013*k-.11*j,r,r,.022,[pearl,rim,j?0xffcc88:0xff9da5][k],unlit,1);
   pin(tx,ty,.148-.11*j,.051,0xffffff)
  }
 },original,false));
 // Both skins inherit the same emergence and figure-eight path. Place the
 // new thorax at the old wing hinge; do not apply the legacy flap twice.
 const dew=mountCompanion('DewMoth',spirit,original,model=>{
  if(typeof paintPortraitSmile==='function')paintPortraitSmile(model,'DewMoth')
 });
 dew.root.scale.setScalar(2.78);
 dew.root.position.y=-1.29;
 function fly(t,dance,phase){
  if(!spirit.visible)return;
  if(!dew.ready){
   const flap=.599*sin(8.861*t);
   wings[0].rotation.y=-.225+flap;
   wings[1].rotation.y=.225-flap;
   return
  }
  // The GLB carries seven strokes per five seconds, with a delayed
  // flutter in both dew drops. Bank gently into each turn.
  dew.pose(t*8.861/(TAU*1.4));
  const eye=camera.position,p=spirit.position;
  const pitch=Math.atan2(p.y-eye.y,Math.hypot(p.x-eye.x,p.z-eye.z));
  dew.root.rotation.x=clamp(pitch,-.16,.44)+.071*dance*cos(2*phase);
  dew.root.rotation.z=-.135*dance*cos(phase)
 }
 return {spirit,fly}
}
function moonLily(plants){
 const layers=[];
 for(let j=0;j<4;j++){
  const count=[14,12,9,8][j],length=[5.04,4.632,3.727,2.961][j];
  const col=[[0x393082,0xad458a,0xffbea2],[0x941779,0xff6398,0xffb1c5],
  [0xce3b76,0xff93a4,0xffead0],[0xd26e55,0xffc67a,0xffffcc]][j];
  const group=batch('眠月芙蕖・花輪',()=>{
   for(let i=0;i<count;i++)at(0,0,0,i*TAU/count,()=>{
    at(0,0,.213,0,()=>plants.petal(length*.584,length,.024+j*.246,col,'lotus',.156))
   })
  },scene,false);
  // Fold every petal about its own tangent, keeping the outer silhouette smooth in motion.
  const mesh=group.children[0],geo=mesh.geometry,pos=geo.attributes.position,bud=pos.clone(),n=pos.count/count;
  const tilt=1.09-j*.165;
  for(let i=0;i<pos.count;i++){
   const a=Math.floor(i/n)*TAU/count,x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const d=x*sin(a)+z*cos(a)-.213,k=x*cos(a)-z*sin(a);
   const f=i%n/n,edge=d*cos(tilt)-y*sin(tilt)+.213-1.423*f**3+.221*sin(f*PI);
   bud.setXYZ(i,k*cos(a)+edge*sin(a),y*cos(tilt)+d*sin(tilt),-k*sin(a)+edge*cos(a))
  }
  geo.morphAttributes.position=[bud];mesh.updateMorphTargets();
  group.position.y=1.239+j*.091;group.rotation.y=.218*j;
  layers.push(group)
 }
 const heart=batch('琥珀花心',()=>{
  orb(0,0,0,.959,1.089,.952,0xffdfa6,unlit,1);
  for(let i=0;i<27;i++)at(0,0,0,2.399*i,()=>{
   const y=rand(1.114,1.832),d=rand(.857,1.384);
   beam(0,-.492,.277,0,y,d,.022,gold,base,5);
   pin(0,y,d,.112,pearl)
  })
 },scene,false);
 heart.position.y=1.98;
 batch('碧荷',()=>{
  plants.rosette(0,.694,0,2.508,15);
  cyl(0,1.231,0,.618,.964,1.313,0x4cae7c,base,12);
  for(let i=0;i<10;i++)at(0,.733,0,i*.628,()=>{
   plants.blade(1.973,3.872,.226,0x58c791)
  })
 });
 return {heart,layers}
}

registerZone({id:'glasshouse',name:'月露溫室',spawn:[0,14.376,0,-.127],paths:steps,terrain,
 viewpoints:{get moth(){return camera.aspect<.88?[2.98,14.63,-.201,-.203]:[2.39,9.78,-.24,-.317]}},
 outdoor:false,fog:[0x373259,.0124],light:[0xbcf5ff,1.787,0xaf9adb,0xffdba6,1.34],
 build(api){
  const plants=botany();moonGarden();
  batch('月露溫室・拱頂與花架',()=>brasshouse(plants));
  batch('月露溫室・鏡池和雙瀑',()=>{
   terrace();for(const s of sides)cascade(plants,s);
   lunarClock(plants);entrance(plants)
  });
  batch('月露溫室・蘭花徑',()=>{
   garden(plants);for(const s of sides)specimen(plants,s)
  });
  batch('月露溫室・琉璃窗與紫藤',()=>{tracery();wisteria(plants)},scene,false);
  water(api);
  const lily=moonLily(plants),moth=wakeSpirit();
  let found=api.get('found',false),essence=api.get('essence',0),phase=api.get('phase',0);
  let opening=found?1:0,dance=0,angle=(phase-3)*PI/6;
  const lensFaces=[0,1,2,3].map(moonFace);
  const lens=new T.Mesh(new T.CircleGeometry(2.193,80),new T.MeshBasicMaterial({map:lensFaces[phase]}));
  lens.position.set(0,6.253,-18.872);scene.add(lens);
  const hand=batch('月相指針',()=>{
   pin(0,2.536,0,.494,0xf37955);
   pin(0,2.571,.279,.144,pearl);
   orb(0,2.991,-.093,.311,.311,.239,brass,base,1);
   ring(0,2.991,.118,.277,.061,pearl,unlit,0,0,0,20)
  },scene,false);
  hand.position.set(0,6.253,-18.548);
  const gleam=glow(0,6.253,-18.337,10.234,0xffc85f,.54);
  const chest=glow(0,4.328,0,10.147,0xff76b5,.643);
  const waterLight=poolGlow(0,4.232,1.912,0xff63bc,27,14);
  const light=poolGlow(0,5.438,-16.732,29,10);
  const ingredient=[];let now=0;
  batch('盛露盤',()=>{
   cyl(0,.641,7.387,.224,.483,1.264,ironwork);
   cyl(0,1.263,7.387,.548,.279,.264,brass);
   cyl(0,1.418,7.387,.664,.512,.133,verdigris);
   band(0,1.53,7.387,.643,.067,gold,base,26);
   for(const s of sides){
    plants.fern(.489*s,.587,7.112,.868,1.67*s);
    plants.lotus(.994*s,.584,7.054,.546,s===1?teardrop:mango)
   }
  });
  obstacle(0,7.387,.526,1.565);
  const ready=()=>essence===3&&phase===3;
  const next=()=>!(essence&1)?'到橘色巨蘭下採集日蜜。':!(essence&2)?'到藍色巨蘭下接一滴夜露。':phase!==3?
   '沿雙瀑間的石階上樓，把月鏡轉到滿月。':'回入口前的池畔，將月露澆在花心。';
  api.action({x:0,y:1.92,z:7.937,r:3.26,
   label:()=>found?'邀月露蛾共舞':ready()?'催開眠月芙蕖':'讀取月露配方',
   done:()=>found,run(){
    if(found){dance=8;api.say('月露蛾飛來了！牠的尾羽會在水面寫出一個∞。')}
    else if(ready()){
     found=true;api.set('found',true);
     api.say('眠月芙蕖盛開了。從今夜起，月露蛾會一直守著這座池塘。',5700)
    }else api.say('一勺日蜜、一滴夜露，映一輪滿月。'+next(),5700);
    api.burst(0,1.597,7.345,0xffe8a2)
   }
  });
  for(const s of sides){
   const bit=s<0?1:2,color=s<0?honey:0x45e3ff,noun=s<0?'日蜜':'夜露';
   const x=11.617*s;
   const vial=batch('採集瓶・'+noun,()=>{
    orb(x,2.117,2.457,.349,.409,.351,color,unlit,1);
    pin(.389*s,1.771,7.385,.128,color)
   },scene,false);
   const drop=batch('凝露・'+noun,()=>pin(0,0,0,.133,color),scene,false);
   drop.position.set(x,2.842,2.457);
   const spark=glow(x,2.353,2.501,2.751,color,.46);
   let rain=0;
   ingredient.push(t=>{
    const collected=(essence&bit)!==0;
    vial.visible=collected;drop.visible=!collected||rain>t;
    drop.position.y=rain>t?2.259+(rain-t)%1*1.729:2.968+.143*cos(2.457*t);
    spark.material.opacity=collected?.71:.403+.191*sin(2.86*t)
   });
   poolGlow(x,3.748,3.746,color,s<0?39:28,8.79);
   api.action({x,z:2.457,r:2.916,y:3.434,label:()=>essence&bit?'輕搖'+noun+'蘭':'收集'+noun,
    done:()=>!!(essence&bit),run(){
     rain=now+3;
     if(essence&bit)api.say(found?'花瓣上的露珠灑了你一身。':'瓶子已經裝滿了。'+next());
     else{essence|=bit;api.set('essence',essence);api.say('已採得'+noun+'。'+next(),4800)}
     api.burst(x,2.539,2.457,color)
    }
   })
  }
  api.action({x:0,y:4.313,z:-17.927,r:3.29,label:()=>phase<3?'將月鏡轉向滿月　'+phase+' / 3':'照亮月鏡',done:()=>phase===3,
   run(){
    if(phase<3){phase++;api.set('phase',phase);lens.material.map=lensFaces[phase]}
    api.say(phase===3?(found?'滿月映出了兩隻翅膀。':'滿月的光已落在水面。'+next()):phase===1?'上弦月，還差兩格。':'盈凸月，再一格就是滿月。');
    api.burst(0,5.046,-17.986,0xffdf82)
   }
  });
  api.portal(0,20.447,'feast',2.487);

  // Dots mark each ingredient's journey into the mixing bowl. They fade
  // after pouring. A second spell traces the spirit's looping path over water.
  const streams=[
   [1,0xffc05a,[[-11.617,2.749,2.457],[-9.362,4.983,4.529],[-5.577,3.406,7.392],[0,1.677,7.387]]],
   [2,0x5df5ff,[[11.617,2.749,2.457],[9.362,4.983,4.529],[5.577,3.406,7.392],[0,1.677,7.387]]],
   [0,0xfff2bc,[[0,6.253,-18.574],[5.072,11.411,-9.323],[4.579,8.158,2.282],[0,1.677,7.387]]]
  ].map(([bit,c,path])=>({bit,...specks(103,c,.283),curve:new T.CatmullRomCurve3(path.map(v=>V(...v)))}));
  const ink=specks(323,0xffd069,.392),quill=V();
  const animateStreams=t=>{
   for(const s of streams){
    s.obj.visible=!found&&(s.bit?(essence&s.bit)!==0:phase===3);
    if(!s.obj.visible)continue;
    for(let i=0;i<s.points.count;i++){
     const a=i*2.399+t*2.78,p=s.curve.getPoint((i*.58741+.254*t)%1,quill);
     s.points.setXYZ(i,p.x+.102*sin(a),p.y+.081*cos(1.23*a),p.z+.143*cos(a))
    }
    s.points.needsUpdate=true
   }
   ink.obj.visible=dance>0;
   if(ink.obj.visible){
    ink.obj.material.opacity=Math.min(.883,dance*.667);
    const end=clamp((8-dance)/6.33,0,1);
    for(let i=0;i<ink.points.count;i++){
     const v=TAU*end*i/ink.points.count;
     ink.points.setXYZ(i,5.493*sin(v)+.066*sin(i*4.798),.846+.064*cos(3.27*v+t),2.615*sin(2*v))
    }
    ink.points.needsUpdate=true
   }
  };
  const pollen=specks(483,0xffca77,.262),dust=specks(147,0xffbbcf,.548);
  api.tick((t,dt,player)=>{
   now=t;animateStreams(t);
   for(const update of ingredient)update(t);
   angle+=((phase-3)*PI/6-angle)*(1-Math.exp(-6*dt));
   hand.rotation.z=angle;gleam.material.opacity=.092+phase*.116+.051*cos(t*2.8);
   light.intensity=20+phase*8;
   for(let i=0;i<pollen.points.count;i++){
    const a=14.882*i+t*.032,r=1.4+19.7*(sin(i*5.12)*.5+.5);
    pollen.points.setXYZ(i,r*sin(a)+.529*cos(i+t),.857+((i*.7234+t*.254)%8.921),r*cos(a)+.26*cos(2*i+t))
   }
   pollen.points.needsUpdate=true;
   if(found&&opening<1){
    const prev=opening;
    opening=Math.min(1,opening+dt*.345);
    if(prev<.154&&opening>=.154)api.burst(0,4.292,0,0xffde9c);
    if(prev<.764&&opening>=.764)api.burst(0,5.343,.741,0xffa9ca)
   }
   const ease=x=>x*x*(3-2*x);
   for(const [j,g] of lily.layers.entries()){
    const v=ease(clamp((opening-j*.087)*1.353,0,1));
    g.children[0].morphTargetInfluences[0]=1-v;
    g.position.y=1.291+.091*j+.076*cos(t*1.622+j*.254)
   }
   lily.heart.position.y=2.094+.099*sin(2.212*t);
   chest.material.opacity=(.419+.195*cos(1.313*t))*(1-.61*opening);
   waterLight.intensity=17.139-9.216*opening+4*sin(t*1.637);
   dance=Math.max(0,dance-dt);
   const emerged=ease(clamp((opening-.386)*1.628,0,1));
   const fly=TAU*clamp((8-dance)/6.33,0,1),r=clamp(Math.min(8-dance,dance)*1.684,0,1);
   const spirit=moth.spirit;
   spirit.visible=emerged>.002;spirit.scale.setScalar(emerged*(.965+.032*cos(t*1.54)));
   spirit.position.set(1.481*(1-r)*sin(t*.728)+5.493*r*sin(fly),3.414+2.573*emerged+.336*sin(t*2.513)-.752*r,
    .834*(1-r)*cos(t*.728)+2.615*r*sin(fly*2));
   spirit.rotation.y=Math.atan2(player.x-spirit.position.x,player.z-spirit.position.z);
   spirit.rotation.z=.104*sin(t*1.18);
   moth.fly(t,r,fly);
   for(let i=0;i<dust.points.count;i++){
    const a=1.96*i+t*.456,y=(.82719*i+.844*t)%6.419,r=1.43+1.891*sin(i*42.7)+y*.389;
    dust.points.setXYZ(i,r*sin(a),.744+y,r*cos(a))
   }
   dust.points.needsUpdate=true;dust.obj.material.opacity=.279+opening*.392
  })
 }
});
})();

