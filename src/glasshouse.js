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
  const geo=templates[kind]??=kind==='vine'?form(2,4,'vine',(u,v)=>[
   (u-.5)*sin(PI*v)**.61,.146*sin(v*PI)-.17*Math.abs(u-.5),v
  ]):kind==='fern'?form(2,3,'fern',(u,v)=>[
   (u-.5)*Math.pow(sin(PI*v),.731),-.163*Math.sin(v*PI)-.053*Math.abs(u-.5),v
  ]):form(4,7,kind,(u,v)=>{
   const a=u-.5,w=kind==='leaf'?1+Math.sin(v*34)*.067:1;
   return [a*w*sin(PI*v)**.716,.123*sin(PI*v)-.16*Math.abs(a)*sin(PI*v)+.071*sin(v*5.45),v]
  });
  gradient(geo,matrix(0,0,0,w,h,h,-angle,0,roll),frond,
   [dimmer(color,.39),color,dimmer(color,1.57)],(u,v)=>.826+.21*Math.cos(PI*u)+.23*(u===.5))
 }
 function petal(w,h,pitch,colors,style='lotus',roll=0,big=true){
  const hero=big&&style==='orchid';
  const key=style+(big?'big':'small');
  const geo=templates[key]??=form(hero?10:big?8:4,hero?13:big?11:5,key,(u,v)=>{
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
   for(let i=0;i<5;i++)at(0,0,0,i*TAU/5,()=>petal(.578,.676,-1.056,shade,'bell',0,false));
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
  ['#0a1535','#132048','#172655','#38548d','#726eaa','#cb8e9a','#685789'].forEach((a,i)=>sky.addColorStop(i/6,a));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=3){
   const u=j*TAU/w,y=142+74*sin(3*u)+37*sin(7*u)+12*sin(u*18),d=197+26*sin(u*21)+rand(-6,6);
   const g=c.createLinearGradient(0,y-d*.225,0,y+d);
   g.addColorStop(0,'#5b63d500');g.addColorStop(.47,'#8162ff24');g.addColorStop(.78,'#6ae1d535');g.addColorStop(1,'#8bfabb00');
   c.fillStyle=g;c.fillRect(j,0,3,h)
  }
  for(let j=0;j<1479;j++)compassStar(c,rand(0,w),rand(0,h*.731),rand(.5,2.98),4,'#d6f9ffae');
  // A bank of lit cloud, behind the far ridges. Broken edges stay soft at dusk.
  c.save();
  for(let i=0;i<76;i++){
   const t=i*TAU/76,x=i*w/76,y=466+21*sin(5*t)+23*cos(3*t)+12*cos(13*t);
   const r=146+69*sin(19*t+.7),b=21+17*cos(t*19);
   c.save();c.translate(x,y);c.scale(r,b);
   const g=c.createRadialGradient(0,0,.05,0,0,1);
   g.addColorStop(0,'#ffd7bf32');g.addColorStop(1,'#fab6e100');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.restore();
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
  b.emit(disc,matrix(0,31.28,-86,3.85,3.85,1,.314,0,0),0xfff6cd,dusk)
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
  plane(0,31.28,-85.6,54,54,0xb06472,light,0,.32);
  plane(0,31.28,-85.5,23,23,0x986e44,light,0,.32);
  for(const s of sides){
   plane(s*8.46,2.86,-10.96,11,9.6,0x60b2b9,light);
   plane(s*8.49,7.86,-10,6.44,23.31,0x82c6fb,mist,0,.31,.316*s);
   plane(s*6.51,8.4,-9.86,1.39,24.36,0xa1ccf4,mist,0,.31,.332*s);
   plane(s*11.5,.78,2.26,8.3,1.69,s===1?0x49dbca:0xffb346,light)
   plane(5.5*s,11.5,0,7.6,24.8,0x9275a4,mist,0,.14,s*.35)
  }
 },scene,false)
}
const ribs=24,radius=22.291,spring=10.33,rise=14.156;
const domeArc=t=>[0,spring+rise*sin(t),radius*cos(t)];
// Seen from below, the crown is a water lily in section. The ribs pass
// through the centre of each leaf and the night sky shows in the gaps.
function oculus(){
 const pane=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,
  transparent:true,opacity:.66});
 pane.forceSinglePass=true;
 const leaf=(u,v)=>{
  const r=1.26+v*10.84,spread=2.127*sin(PI*v)**.83*(.53+.81*v);
  return [(u*2-1)*spread,spring+rise*Math.sqrt(1-(r/radius)**2)-.638+.134*sin(PI*u)*sin(v*PI),r]
 };
 const geo=form(6,14,'moonpane',leaf);
 for(let j=0;j<12;j++)at(0,0,0,TAU*(j+.75)/12,()=>{
  gradient(geo,matrix(0,0,0,1,1,1,0,0,0),pane,
   [0xffe6b5,0x58cbc9,0x7474d0],(u,v)=>.52+.46*sin(u*PI)+.36*v);
  for(const s of [0,1]){
   const path=Array.from({length:9},(_,k)=>leaf(s,k/8));
   filament(path,.068,brass,base,5,11);
   filament(path.map(([x,y,z])=>[x,y-.062,z]),.029,0xffdb91,unlit,4,11)
  }
  beam(0,23.163,7.53,0,22.06,7.53,.031,gold);
  pin(0,21.826,7.53,.158,0xffdeb1);
  at(0,23.956,1.365,0,()=>pin(0,0,0,.214,0xffe6aa))
 });
 for(const [r,y,c] of [[1.463,23.879,brass],[1.127,23.866,pearl],[.781,23.751,verdigris]])
  band(0,y,0,r,.113,c,base,36);
 orb(0,23.754,0,.843,.531,.843,pearl,unlit,1);
 glow(0,23.224,0,10.4,0xffbf73,.71)
}
function brasshouse(plants){
 const graphic=mural(),n=ribs;
 oculus();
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
 [9.812,22.29,.169,ironwork],[10.38,22.291,.239,gold],[15.339,20.945,.147,ironwork],[18.733,18.144,.284,ironwork],
 [21.327,14.078,.142,brass],[23.628,8.045,.12,verdigris],[24.253,4.057,.214,gold]])band(0,y,0,r,t,c,base,96);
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
  // A climbing vine follows the ironwork rather than a string of beads.
  const end=rand(4.599,7.701);
  const pos=v=>[.486*sin(v*6.27),10.357-v*(10.357-end),21.506+.286*cos(v*6.27)];
  filament([0,.25,.5,.75,1].map(pos),.044,verdigris,base,4,12);
  for(let i=0;i<14;i++){
   const [x,y,z]=pos(i/14),a=i*2.19;
   at(x,y,z,a,()=>plants.blade(.42,.714,-.75,pick(moss),'vine'));
   if(i===12||j%3===0&&i===6)plants.bell(x,y,z-.213,.631,teardrop)
  }
 });
 // Pendant pods suspended from the brass gallery, with lights trailing like rain.
 for(const [y,r] of [[15.437,12.342],[18.349,7.337]]){
  band(0,y,0,r,.082,gold,base,64);
  for(let i=0;i<12;i++)at(0,0,0,TAU*(i+.5)/12,()=>{
   const h=y-rand(1.824,5.606);
   beam(0,h,r,0,y,r,.018,gold,base,5);
   if(i%4===0)beam(0,y,r,0,spring+rise*Math.sqrt(1-(r/radius)**2)-.04,r,.046,brass);
   hangingLamp(0,h,r,i%3?.64:.86)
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
// One folded brass cage, lit with a gradient instead of a point light.
function hangingLamp(x,y,z,s){
 const pod=form(9,8,'lantern',(u,v)=>{
  const r=.293*sin(v*PI)**.68*(1.4-.76*v);
  return [r*cos(TAU*u),v*.931-.476,r*sin(TAU*u)]
 });
 gradient(pod,matrix(x,y,z,s,s,s,0,0,0),unlit,[0xffae4e,0xfff4ab,0xffdb92],(u,v)=>.95+.06*cos(u*TAU*5));
 at(x,y,z,0,()=>{
  cyl(0,.404,0,.108,.205,.195,brass,base,8);cyl(0,.32,0,.206,.213,.058,gold,base,8);
  cyl(0,-.406,0,.197,.078,.118,brass,base,8);
  for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
   filament([[0,-.447,.068],[0,-.222,.304],[0,.049,.312],[0,.326,.185]],.018,brass,base,4,5)
  });
  pin(0,-.621,0,.102,pearl);
  plane(0,0,0,3.1,3.1,0xf7a256,litMat)
 },s)
}
function wisteria(plants){
 // Draped between brass hooks. Each purple bloom is a shallow folded cup,
 // with the palest buds on the tip of a raceme.
 const floret=form(6,3,'wisteria',(u,v)=>{
  const a=TAU*u+v*.58,w=sin(v*PI)*.64+.57*v;
  return [w*cos(a),-v+.104*v*cos(u*TAU*3),w*sin(a)]
 });
 const stalk=(x,y,z,length,k)=>{
  const pos=u=>[x+.137*sin(u*5+k),y-u*length,z+.153*cos(3*u+k)];
  filament([0,.31,.66,1].map(pos),.024,verdigris,base,3,5);
  const count=Math.ceil(length*3.95);
  const hues=[0x603e97,0x7552a7,0x9b71c3,0xb48ade,0xd0a5ee,0xf1caff];
  for(let i=0;i<count;i++){
   const v=i/count,a=i*2.399+k,[x,y,z]=pos(v),w=(.266-.156*v)*(.93+.16*cos(i*3));
   const col=hues[Math.min(5,Math.floor(v*5+.57+.49*sin(k*5+i*1.4)))];
   gradient(floret,matrix(x+w*.72*sin(a),y,z+w*.72*cos(a),w,w*1.87,w,-.39,a,.2),unlit,
    [dimmer(col,.47),col,dimmer(col,1.32)],(u,v)=>.92+.13*cos(u*TAU+k))
  }
  if(k%3===0)pin(...pos(1.072),.067,pearl)
 };
 for(let bay=0;bay<12;bay++)at(0,0,0,bay*TAU/12,()=>{
  const path=t=>{
   const a=(t-.5)*TAU/12,r=12.34-.29*sin(t*PI);
   return [r*sin(a),15.421-(.92+.34*cos(bay*PI))*sin(t*PI),r*cos(a)]
  };
  filament([0,.25,.5,.75,1].map(path),.094,verdigris,base,5,10);
  for(let j=0;j<18;j++){
   const t=j/18,[x,y,z]=path(t),k=j+bay*18;
   for(const d of sides)at(x,y,z,k*1.74+d*1.38,()=>plants.blade(.52,.9+.247*cos(k*1.3),-.53+.47*sin(k),moss[(k+3*d+6)%6],'vine'))
  }
  for(let j=0;j<8;j++){
   const k=bay*8+j,t=(j+.456+.235*sin(5*k))/8,[x,y,z]=path(t);
   const length=(1.94+1.46*cos(PI*t)**2+.865*sin(k*9.74)+.463*sin(k*4.12))*(bay===6?.64:1);
   stalk(x,y,z+.306*sin(k*8),length,k)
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
  // Paint low, diffused reflections of the glass panes directly into
  // the tile atlas. The larger uninterrupted shapes keep the aisle quiet.
  ctx.save();
  for(let j=0;j<24;j++){
   ctx.rotate(TAU/24);
   const glow=ctx.createRadialGradient(11.9,0,0,11.9,0,6.814);
   glow.addColorStop(0,j%3?'#a4f0ed21':'#ffc8a831');glow.addColorStop(1,'#c7c4ed00');
   ctx.fillStyle=glow;
   ctx.beginPath();ctx.moveTo(6,-.72);ctx.lineTo(17.6,-1.97);ctx.lineTo(17.6,1.97);ctx.lineTo(6,.72);ctx.fill()
  }
  const shade=ctx.createRadialGradient(0,0,7.26,0,0,22.4);
  for(const [p,col] of [[0,'#101430db'],[.037,'#1311348b'],[.124,'#15183700'],[.438,'#21123700'],[.776,'#1915357c'],[1,'#091f33d3']])shade.addColorStop(p,col);
  ctx.fillStyle=shade;ctx.fillRect(-23,-23,46,46);
  for(let i=0;i<20;i++){
   if(i===0||i===19||i===9||i===10)continue;
   ctx.save();ctx.rotate((i+.5)*TAU/20);
   const g=ctx.createRadialGradient(0,19.2,1.95,0,19.2,4.219);
   g.addColorStop(0,'#111229eb');g.addColorStop(1,'#13244800');
   ctx.fillStyle=g;ctx.fillRect(-5,14,10,10);ctx.restore()
  }
  ctx.restore();
  // A few petals have gathered just outside the inlaid ring.
  for(let i=0;i<137;i++){
   const a=i*2.399,r=12.46+2.282*cos(i*3.7)+.641*sin(22.26*i);
   ctx.fillStyle=i%3?'#ffd4e45c':'#c6bdf275';ctx.beginPath();
   ctx.ellipse(r*sin(a),r*cos(a),.094,.042,a*3.4,0,TAU);ctx.fill()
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
 // Small copper lamps rest on the stone lip, clear of the aisles.
 for(const side of sides)for(const a of [.926,2.19])at(0,0,0,side*a,()=>{
  const z=7.211;
  cyl(0,.652,z,.238,.285,.102,ironwork,base,12);
  cyl(0,.747,z,.162,.235,.114,brass,base,12);
  hangingLamp(0,1.063,z,.68);
  pool(0,.664,z-.652,2.387,0xb06a3d);
  for(const d of sides)at(d*.174,.721,z,0,()=>pin(0,0,0,.046,gold,base))
 });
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
// The cascades share a single piece of silk animated in the direction
// of the drop. The water breaks into small ribbons at the two stone lips.
function springWater(clock){
 return new T.ShaderMaterial({uniforms:{clock},side:T.DoubleSide,
  vertexShader:`
   varying vec2 st;
   void main(){
    st=vec2(uv.x,1.-uv.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform float clock;
   void main(){
    float x=st.x, y=st.y, t=clock*1.1;
    float q=x+.0024*sin(24.*x+7.*y-4.*t);
    float silk=.47+.22*sin(73.*q)+.18*cos(136.*q)+.13*sin(248.*q);
    float v=y-t+.17*sin(94.*q)+.12*cos(65.*q);
    float thread=.7+.3*sin(v*5.9+sin(x*39.));
    float froth=1.-smoothstep(.0,.13,min(y,1.-y));
    float frosty=smoothstep(.76,.98,y+.035*sin(48.*x-t*6.));
    vec3 c=mix(vec3(.012,.133,.242),vec3(.105,.642,.673),silk*thread+.12*y);
    c+=vec3(.24,.6,.56)*(.58*froth+frosty*.5+.19*smoothstep(.7,1.,silk));
    c+=vec3(.54,.77,.75)*smoothstep(.886,.974,silk)*(.5+.5*sin(22.*v));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
}
function cascade(plants,s,waterfall){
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
  // A shallow bronze arch, partly hidden in the moss.
  for(const d of sides){
   const pts=[[2.49,3.46],[2.01,4.18],[1.18,4.37],[.47,4.75],[0,5.071]];
   for(const [r,y,col] of [[.087,0,verdigris],[.029,.091,gold]])
    filament(pts.map(([x,h])=>[d*x,h+y,.339]),r,col,base,5,10);
   for(let i=0;i<3;i++){
    const x=d*(.887+i*.637);
    plants.fern(x,3.231,.006,.93+i*.21,d*(i*.7-.63));
    at(x,3.214,.086,.66*d,()=>plants.blade(.52,.913,-.454,moss[i]))
   }
  }
  pin(0,4.997,.343,.162,gold,base);beam(0,4.772,.343,0,4.36,.343,.019,brass);
  hangingLamp(0,3.933,.343,.838);
  const fall=form(32,12,'fall',(u,v)=>[(u-.5)*(4.542+.107*v),3.314-v*v*2.432,.083+1.651*v+.051*sin(u*21.784)]);
  b.emit(fall,matrix(0,0,0,1,1,1,0,0,0),0xffffff,waterfall);
  for(let i=0;i<18;i++)orb(rand(-2.214,2.214),.949,rand(1.67,1.883),rand(.11,.263),rand(.036,.114),.198,
   pick([0x94dfec,0xa2e4dc,0x74cede]),unlit);
  glow(0,1.01,2.119,5.432,0x78ffe2,.292)
 });
 wall(x,-11.626,6.337,6.976,3.44)
}
function water(api,clock){
 const surface=new T.ShaderMaterial({uniforms:{uTime:clock},
 vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
  'varying vec2 p;uniform float uTime;void main(){',
  'float t=uTime*.67;float r=length(p);',
  'vec2 a=p*vec2(3.,9.)+vec2(1.78*sin(2.1*p.y+t),1.36*cos(1.61*p.x-t));',
  'float y=.33*(sin(a.x+t)+sin(a.y+t*1.3)+sin((a.y-a.x)*1.45-t));',
  'float shimmer=sin(7.6*r-4.2*t+y*1.37)*.5+.5;',
  'vec3 c=mix(vec3(.016,.075,.167),vec3(.015,.268,.312),smoothstep(2.,7.1,r));',
  'c+=vec3(.025,.086,.105)*smoothstep(.18,.85,y);',
  'c+=vec3(.064,.18,.175)*smoothstep(.81,1.,shimmer)*(.16+.45*y+.31*cos(1.2*r-.91*t));',
  'c+=vec3(1.,.81,.59)*smoothstep(.77,.958,y);',
  'float lobe=clamp(1.-abs(r-2.21+.632*y)*.236,0.,1.);',
  'c+=vec3(.47,.084,.167)*lobe*lobe*(.76+.33*sin(14.*p.y+3.2*y+t));',
  'c+=vec3(.177,.42,.416)*smoothstep(7.,7.17,r);',
  'gl_FragColor=vec4(c,1.);',
  '#include <colorspace_fragment>', '}'
 ].join('\n')});
 const pool=new T.Mesh(new T.CircleGeometry(7.163,96),surface);
 pool.position.y=.658;pool.rotation.x=-PI/2;scene.add(pool);
 const spray=specks(166,0xaeffff,.237).points;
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

// Pendulous flowers on a single bent stalk. The six curled lobes are
// part of the cup itself, so the star-shaped stamens can be seen from below.
function moonBells(plants,{i,large}){
 const turn=i%2?1:-1,top=large?6.594:5.578+.588*sin(i*8);
 const petal=form(36,9,'walkBell',(u,v)=>{
  const a=u*TAU,flute=cos(a*6),edge=v**4;
  const r=(.033+.693*sin(v*PI)**.61+.634*edge)*(.928+.078*flute+.131*edge*(1-flute));
  return [r*cos(a),-1.45*v+.092*edge*flute,r*sin(a)]
 });
 const hues=[[0x5b4996,0xaa9ddd,0xffefc9],[0x326b84,0x7ec6c8,0xfff7c8],[0x66539d,0xcdabef,0xffdfce]];
 function cup(x,y,z,s,k){
  at(x,y,z,turn*.197,()=>{
   gradient(petal,matrix(0,0,0,1,1,1,0,0,0),unlit,hues[k],
    (u,v)=>.843+.211*cos(6*u*TAU)+.118*sin(TAU*u)+.053*v);
   // Warm thread inside the open lip.
   const line=[];
   for(let j=0;j<=36;j++){
    const a=j*TAU/36,c=cos(6*a),r=.667*(1.059-.053*c);
    line.push([r*cos(a),-1.439+.092*c,r*sin(a)])
   }
   filament(line,.014,0xffd787,unlit,3,36);
   for(let n=0;n<4;n++)at(0,0,0,n*PI/2,()=>{
    const length=n===0?1.94:1.67+.12*sin(n*4);
    beam(0,-.237,.093,0,-length,.213,.017,0xffcb73,unlit,4);
    pin(0,-length,.213,.074,0xffeda6)
   });
   for(let n=0;n<5;n++)at(0,.066,0,n*TAU/5,()=>plants.blade(.224,.446,-.488,0x498e73,'vine'));
   orb(0,-.023,0,.14,.108,.139,0x83b979,base,1)
  },s,-.24,.127*turn)
 }
 const stem=[[0,.637,-.128],[-.388*turn,top*.535,-.26],[-.284*turn,top*.927,-.33],
   [.47*turn,top+.32,.016],[1.04*turn,top,.574],[1.032*turn,top-.537,.896]];
 filament(stem,.083,0x438263,base,7,22);
 cup(...stem[5],large?1.14:.972,i%3);
 const x=-1.663*turn,y=top*.67+1.29+.144*sin(i*3.48);
 const twig=[stem[1],[-.934*turn,y-.038,-.135],[x,y+.235,.276],[x,y,.627]];
 filament(twig,.04,0x609461,base,5,12);
 cup(...twig[3],.618,(i+1)%3);
 for(let n=0;n<4;n++){
  const k=n%2?1:-1;
  at(...stem[n<2?1:2],k*turn*(1.27+n*.33),()=>plants.blade(.76-.065*n,1.787-.141*n,.293+.107*n,[0x337963,0x278975,0x63a460,0x45947d][n]))
 }
 const bud=[-.63*turn,top-.276,-.64];
 filament([stem[2],[-.484*turn,top+.094,-.471],[-.616*turn,top+.016,-.638],bud],.029,0x5b9469,base,4,8);
 orb(...bud,.206,.364,.208,0x9fc4c2,base,1)
}
function hydrangea(plants,{i,h,large},mode='tall'){
 const turn=i%2?1:-1;
 const purple=[0x65518f,0xb29bdf,0xffddd2],blue=[0x3f6395,0x7dafdd,0xc5f3f2],rose=[0x965999,0xe6a2c1,0xffdfc5];
 const mint=[0x51818b,0x99cdc0,0xffefc1],palette=[blue,purple,mint,rose,purple,blue];
 // Four scalloped sepals share a centre and cup around the pollen.
 const flower=cached('glasshouseFloret',()=>{
  const g=new T.CircleGeometry(1,32),pos=g.attributes.position,uv=g.attributes.uv;
  pos.setXYZ(0,0,.047,0);uv.setXY(0,.5,1);
  for(let j=1;j<=33;j++){
   const u=(j-1)/32,a=u*TAU,flute=Math.abs(sin(2*a))**.455;
   const w=(.195+.81*flute)*(1-.058*cos(8*a));
   pos.setXYZ(j,w*sin(a),.186+.091*sin(4*a)+.055*cos(a),w*cos(a));
   uv.setXY(j,u,.33+.17*sin(a*4)-.14*flute)
  }
  g.computeVertexNormals();return g
 });
 const pollen=cached('glasshousePollen',()=>new T.OctahedronGeometry(1,0));
 const cushion=form(12,7,'cloudShade',(u,v)=>[
  .794*cos(u*TAU)*sin(v*PI),-.792*cos(v*PI),.794*sin(u*TAU)*sin(v*PI)
 ]);
 function head(x,y,z,r,colors,n){
  const stem=[[x*.42,.63,-.112],[x*.74+.274,y*.572,-.016],[x,y-.196,z],[x,y,z]];
  filament(stem,.053,0x397566,base,5,10);
  for(const s of sides)at(...stem[1],1.347*s,()=>plants.blade(.956,1.664,.28,0x427e66));
  // Place the florets on a dome. Give every one its own tangent frame,
  // with the four bracts opening along the surface of the cluster.
  at(x,y,z,0,()=>{
   gradient(cushion,matrix(0,0,0,1,1,1,0,0,0),unlit,[colors[0],colors[0],colors[1]],(u,v)=>.613+.569*v);
   for(let j=0;j<n;j++){
    const v=1-1.996*(j+.472)/n,rad=Math.sqrt(1-v*v);
    const spin=j*2.399+i,az=Math.acos(v);
    const size=(.428+.041*sin(j*4.237+i))*Math.sqrt(32/n);
    const level=.835+.249*v+.142*sin(j*2.654+i);
    at(sin(spin)*rad*.896,v*.871,cos(spin)*rad*.896,spin,()=>{
     gradient(flower,matrix(0,0,0,1,1,1,0,spin*.633,0),unlit,colors,
      (u,t)=>level*(.803+.141*cos(TAU*u)+.21*t));
     b.emit(pollen,matrix(0,.127,0,.138,.142,.138,0,.01*j,0),j%3===0?0xfff6bd:0xffcd7f,unlit)
    },size,az)
   }
  },r,-.22)
 }
 if(mode==='back'){
  head(i===12?1.04:-.89,4.018,-1.075,1.193,i===4?purple:blue,36);
  return
 }
 if(mode==='low'){
  head(-turn*1.13,2.242,.712,.794,palette[(i+2)%6],19);
  head(turn*1.789,large?2.41:2.051,.355,.589,palette[(i+4)%6],14);
  return
 }
 const tall=h?3.04:3.392+.571*cos(i*1.65);
 head(.377*turn,tall,-.27,1.193,palette[i%6],36);
 head(-1.167*turn,tall*.682,.521,.828,palette[(i+1)%6],21);
 if(i%4===0)head(1.284*turn,tall*.568,1.081,.589,palette[(i+2)%6],14)
}
// Alternate upright bells, rounded clusters and low stars. Leave the two
// specimen orchids as the highest, most saturated flowers around the pool.
function mixedBed(plants,bed){
 const {i}=bed,index=Math.min(i,19-i),turn=i%2?1:-1;
 const colors=[0xc48053,0xffdd9a,0xfffadd];
 function star(j,x,y,z,outward=true){
  const a=j*2.399+i;
  filament([[.184*x,.619,.184*z],[x*.65,y*.793,z*.62],[x,y,z]],.024,0x5ba476,base,4,7);
  at(x,y,z,outward?Math.atan2(x,z)*.45+.209*sin(a):a*.117,()=>{
   for(let k=0;k<6;k++)at(0,0,0,k*TAU/6,()=>plants.petal(.511,.887,.294,j%3===1?[0x685086,0xd9b5dc,0xffe7f1]:colors,'lotus',0,false));
   orb(0,.024,0,.219,.169,.212,0xffaf48,unlit,1)
  },.41+.102*sin(j*7.21),.964+.198*sin(j),.29*cos(i*2.6+j))
 }
 if(index===1||index===3||index===6){
  moonBells(plants,bed);
  hydrangea(plants,bed,'low');
  star(2,turn*1.866,2.111+.107*cos(i),1.687);
  star(4,turn*.854,2.268+.106*cos(i),1.762);
  star(6,-turn*.146,1.918+.173*sin(i),1.911);
  star(7,-turn*1.207,1.923+.144*cos(i),1.969)
 }else if(index===2||index===5||index===8){
  hydrangea(plants,bed);
  star(1,turn*1.68,2.347+.19*cos(i),1.141);
  star(3,turn*.577,1.92+.288*sin(i),1.824);
  star(5,-turn*.189,1.684,1.967)
 }else{
  if(i!==15)hydrangea(plants,bed,'back');
  for(let j=0;j<7;j++){
   const a=j*2.399+i,r=j%2?1.5:.91;
   star(j,r*sin(a),2.608+.788*cos(j*1.32+i),r*cos(a),false)
  }
  star(7,1.585,3.558,.347);
  star(8,-1.219,2.85,1.448);
  star(9,1.263,2.229,1.314);
  for(const s of sides)plants.fern(s*.82,1.274,0,2.123,s*.879)
 }
 const leaf=form(3,5,'pathLeaves',(u,v)=>{
  const a=u*2-1,s=sin(PI*v)**.716;
  return [a*.39*s,.29*s+.129*v-.158*a*a*s,v]
 });
 for(let j=0;j<6;j++){
  const a=j*TAU/6+i*.18;
  const size=.713+.321*sin(3.6*j+i);
  const shade=j%2?0x478874:0x367563;
  at(1.458*sin(a),.768,1.458*cos(a),a+.319*sin(j),()=>{
   for(const d of [-1,1])gradient(leaf,matrix(0,0,0,size*.724,size,size,d*.111,d*.49,.231*d),
    unlit,[0x23474c,shade,0x76b88b],(u,v)=>.618+.226*v+.13*(u===.5))
  })
 }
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
    const col=pick([[0x4c3c70,0x9461a3,0xe695bd],[0x512f69,0xb07287,0xfac59d],[0x323e74,0x617fbd,0x89cfcc],[0x494f88,0x7f87ca,0xf1d8b3]]);
    // Keep each bed's seeded colours and the spacing of the pond lilies.
    // The old orchids used one or two stem samples, then five for leaves
    // and flowers. The mixed bed's extra ferns draw from a separate stream.
    for(let j=0;j<(h||large?1:2);j++)rand();
    const bedSeed=seed;
    mixedBed(plants,{i,h,large});
    seed=bedSeed;
    for(let j=0;j<5;j++)rand();
    const nearDoor=i===1||i===18;
    plants.rosette(0,.722,0,nearDoor?1.93:2.56,9);
    for(let k=0;k<4;k++){
     const spread=nearDoor?1.59:1.833,x=spread*sin(k*1.569),z=spread*cos(k*1.569);
     plants.fern(x,.677,z,rand(1.531,2.524)*(nearDoor?.632:1),1.571*k+.142);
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
 // Each curled pad has a notch, a soft contact shadow and a free
 // margin around the neighbouring pads, even after the flowers open.
 const pad=form(24,4,'pad',(u,v)=>{
  const a=.146+u*5.99,k=v*(.97-.084*cos(a)+.028*sin(5*a));
  return [k*sin(a),.009+.046*v**4*(1+.53*cos(a*3)),k*cos(a)]
 });
 // The two flowers flanking the mixing bowl also need room on the
 // water. Reserve their pads before scattering the others.
 const pads=sides.map(s=>({x:s*.994,z:6.584,s:.417}));
 for(const {x,z,s} of pads)
  gradient(pad,matrix(x,.671,z,s,s,s,0,PI,0),unlit,[0x1b4a50,0x499879,0x87c893],()=>.77);
 for(let j=0;j<80&&pads.length<39;j++){
  const a=j*2.4,r=rand(4.068,6.49),x=r*sin(a),z=r*cos(a),s=rand(.393,.765);
  if(r+s>7.023||pads.some(p=>Math.hypot(x-p.x,z-p.z)<1.082*(s+p.s)))continue;
  pads.push({x,z,s});
  at(x,.671,z,rand(0,TAU),()=>{
   const hue=pick([0x389889,0x499879,0x58a682,0x3b8371]);
   gradient(pad,matrix(0,0,0,1,1,1,0,0,0),unlit,[0x1b4a50,hue,0x87c893],(u,v)=>.55+.227*v+.109*sin(9*u)+.073*cos(u*TAU*8));
   shadow(0,-.017,0,2.66);
   if((pads.length-2)%3===0)plants.lotus(0,.042,0,.937,pads.length%2?plum:teardrop)
  },s)
 }
}
// The two small stations by the door catch warm light from the same
// lanterns as the canopy. Tools are silhouettes first, with a few brass rims.
function pottingBench(plants,side){
 const timber=0x81443a,oak=0xb66e4a,ink=0x265155,clay=0xc96d48;
 function pot(x,y,z,scale,flower){
  at(x,y,z,x,()=>{
   shadow(0,0,0,.947);
   cyl(0,.224,0,.321,.234,.432,clay,base,12);
   cyl(0,.411,0,.349,.349,.106,0xf3a16c,base,12);
   cyl(0,.469,0,.315,.311,.018,0x4b3634,base,12);
   for(let i=0;i<6;i++)at(0,.465,0,i*2.393,()=>plants.blade(.27,.49+.153*cos(i*1.4),.24+.126*i,moss[i],'vine'));
   if(flower){
    filament([[0,.412,0],[.086,.913,-.07],[-.014,1.006,.071]],.021,verdigris,base,4,5);
    plants.lotus(-.014,1.006,.071,.324,flower)
   }
  },scale)
 }
 function can(){
  cyl(0,.276,0,.339,.392,.521,0x397673,base,20);
  for(const y of [.067,.526])cyl(0,y,0,y>.2?.357:.401,y>.2?.357:.401,.038,gold,base,20);
  cyl(0,.554,0,.292,.294,.022,0x123746,base,18);
  beam(-.248,.132,0,-.846,.684,0,.112,verdigris,base,10,.047);
  beam(-.816,.657,0,-.936,.768,0,.051,brass,base,10,.131);
  beam(-.932,.764,0,-.952,.782,0,.136,gold,base,12);
  filament([[.308,.479,0],[.529,.541,0],[.623,.356,0],[.573,.193,0],[.364,.129,0]],.043,gold,base,5,12);
  filament([[.18,.49,-.23],[0,.872,-.305],[-.086,.983,0],[0,.872,.305],[.18,.49,.23]],.034,gold,base,5,11);
  pin(0,.282,.372,.078,pearl,base)
 }
 function journal(){
  for(const s of sides)at(0,0,0,0,()=>{
   box(.318*s,.036,0,.635,.072,.786,0x663342);
   box(.318*s,.087,0,.586,.085,.726,0xffde96);
   box(.318*s,.133,0,.604,.012,.738,0xfff0be);
   if(s===1){
    for(let i=0;i<6;i++)box(.297,.142,-.226+.083*i,.439-.052*(i%3),.008,.014,0x845651)
   }else{
    beam(-.27,.147,.241,-.374,.147,-.159,.012,ink,base,4);
    for(const d of sides)orb(-.315+.063*d,.148,.082*d,.106,.009,.041,0x458678,base,0,.441*d);
    for(let j=0;j<5;j++)orb(-.374+.077*sin(j*TAU/5),.149,-.136+.077*cos(j*TAU/5),.057,.009,.059,0xca5475,base)
   }
  },1,0,s*.113);
  box(.153,.14,.384,.04,.023,.248,0xbd3b4d)
 }
 at(side*4.541,0,1.641,-.214*side,()=>{
  shadow(0,0,0,5.86,2.658);
  for(const d of sides)for(const v of sides){
   box(d*1.473,.533,.419*v,.143,1.066,.149,timber);
   box(d*1.473,.111,.419*v,.168,.119,.174,brass)
  }
  for(let j=-1;j<2;j++)box(0,1.036,j*.402,3.451,.13,.391,oak);
  box(0,.913,.487,3.245,.176,.076,timber);
  box(0,.224,0,3.224,.082,1.039,timber);
  box(0,.989,.585,3.442,.032,.049,gold);
  // Uprights frame a lamp and support a small tray of seedlings.
  for(const d of sides){
   box(d*1.502,1.978,-.495,.121,1.842,.11,ink);
   beam(d*1.502,2.148,-.495,d*.921,2.789,-.495,.029,brass)
  }
  box(0,2.837,-.495,3.269,.124,.143,ink);
  const lx=-1.191*side;
  beam(lx,2.853,-.401,lx,2.459,-.401,.015,brass);
  hangingLamp(lx,2.141,-.409,.661);
  plane(lx,2.111,-.576,4,4,0xde7750,litMat);
  pool(lx,.002,.755,4.945,0x8a5324);
  shadow(side*.194,1.102,.01,1.664,1.193);
  plane(lx,1.116,0,2.49,1.165,0x71361d,litMat,0,-PI/2);
  if(side===1){
   at(.266,1.108,.029,.573,can,.931);
   pot(1.191,1.103,.044,.783,mango);
   pot(-1.236,1.103,.043,.73,null);
   pot(.154,.269,.136,.78,null);
   for(let i=0;i<3;i++)at(.923,.27+i*.176,-.048,.087*i,()=>{
    cyl(0,.218,0,.316,.216,.428,clay);
    cyl(0,.41,0,.342,.341,.086,0xef9854)
   })
  }else{
   at(.288,1.109,.023,-.129,journal);
   pot(-1.187,1.102,-.011,.869,plum);
   at(1.286,1.101,.023,0,()=>bottle(0,0,0,0x409e93),.563);
   for(let i=0;i<3;i++)at(-.61,.336+.152*i,-.021,.11*i,()=>{
    box(0,0,0,.858,.137,.635,[timber,ink,0x6f3c4c][i]);
    box(0,0,.014,.817,.09,.636,0xf4cd90)
   })
  }
  const sx=side*.734;
  box(sx,2.207,-.384,1.518,.107,.48,oak);
  for(const d of sides){
   beam(sx+d*.622,2.25,-.229,sx+d*.62,2.817,-.497,.014,gold,base,4);
   pot(sx+d*.371,2.264,-.37,d===1?.526:.489,null)
  }
 })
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
   box(.92*s,2.66,.277,1.129,1.492,.029,brass);
   box(.92*s,2.66,.297,1.032,1.389,.028,0x235962);
   for(const d of sides){
    const stem=[[.92,2],[.92+d*.348,2.571],[.92+d*.26,2.997],[.92,3.346]];
    filament(stem.map(([x,y])=>[x*s,y,.327]),.021,gold,base,4,9)
   }
   pin(.92*s,2.671,.332,.115,pearl);
   box(.92*s,.953,.273,1.076,.678,.057,0x75443b);
   orb(.457*s,1.725,.321,.068,.078,.066,brass,base,1);
   ring(.457*s,1.567,.332,.171,.028,gold);
   for(const y of [.513,2.393,3.259])beam(1.694*s,y,.301,1.147*s,y,.301,.052,ironwork);
   pottingBench(plants,s);
   plants.fern(2.265*s,0,.16,1.214,s*.429);
   plants.rosette(2.294*s,0,.374,.826)
  }
  ring(0,4.316,.187,1.016,.056,gold);
  ring(0,4.316,.193,.893,.044,pearl,unlit);
  for(let i=0;i<8;i++)at(0,4.316,.228,0,()=>{
   pin(0,.533,0,.189,0xffac60)
  },1,0,i*PI/4);
  pin(0,4.316,.311,.127,pearl);
  glow(0,4.313,.779,4.183,0xff9352,.581)
 });
 for(const s of sides)wall(s*4.541,19.816,3.451,1.688,2.941);
 wall(0,21.457,3.896,.546,5.449)
}
// Each ingredient has a fixed place above the collecting dish, even when
// night dew is picked first. Put the reflected light on the liquid surface
// so it stays inside the gold rim at low viewing angles.
function dewCrystals(z){
 const gems=tideQuartz.doublePoints(document.documentElement.classList.contains('touch'),2,{taper:.085});
 gems.name='盛露盤・日蜜與夜露';
 gems.position.set(0,1.814,z);
 gems.boundingSphere=new T.Sphere(V(),.72);
 scene.add(gems);
 const light=new T.Vector2(),offset=.389;
 const surface=new T.ShaderMaterial({
  uniforms:{light:{value:light},centre:{value:z},offset:{value:offset}},
  vertexShader:`
   varying vec2 p;
   uniform float centre;
   void main(){
    p=position.xz-vec2(0.,centre);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform vec2 light;
   uniform float offset;
   float pool(vec2 d){
    float r=dot(d,d);
    return .48*exp(-27.*r)+.52*exp(-194.*r);
   }
   void main(){
    float rim=smoothstep(.10,.39,dot(p,p));
    vec3 colour=mix(vec3(.18,.71,.69),vec3(.051,.394,.43),rim);
    colour+=vec3(.16,.19,.11)*exp(-13.*dot(p,p));
    float amber=pool(p+vec2(offset,0.))*light.x;
    float blue=pool(p-vec2(offset,0.))*light.y;
    colour=mix(colour,vec3(1.65,1.04,.39),amber);
    colour=mix(colour,vec3(.37,1.22,1.84),blue);
    gl_FragColor=vec4(colour,1.);
    #include <colorspace_fragment>
   }`
 });
 let previous=-1;
 function update(t,essence){
  let n=0;
  for(const s of sides){
   const channel=s<0?0:1;
   if(!(essence&(1<<channel))){light.setComponent(channel,0);continue}
   const wave=sin(t*1.57+s*1.13);
   light.setComponent(channel,.88-.12*wave);
   if(previous!==essence)gems.setColorAt(n,tint(s<0?0xffad21:0x14cdff));
   gems.setMatrixAt(n++,matrix(offset*s,.022*wave,0,.42,.42,.42,0,(.43+t*.31)*s,0))
  }
  gems.count=n;gems.visible=n>0;
  if(n){
   if(previous!==essence)gems.instanceColor.needsUpdate=true;
   gems.instanceMatrix.needsUpdate=true
  }
  previous=essence
 }
 return {surface,update}
}
function ampoule(){
 // Rolled glass shoulder, narrow throat and a warm cork.
 const flask=form(20,12,'phial',(u,v)=>{
  const a=u*TAU,w=.343*sin(PI*v)**.57;
  return [w*cos(a),.84*v-.417,w*sin(a)]
 });
 const colors=[0x203b53,0x356478,0x98d6cf];
 gradient(flask,matrix(0,0,0,1,1,1,0,0,0),unlit,colors,(u,v)=>.63+.24*sin(TAU*u)+.1*cos(u*TAU*3));
 cyl(0,-.457,0,.313,.168,.288,ironwork,base,12);
 cyl(0,-.334,0,.268,.319,.077,brass,base,16);
 cyl(0,.35,0,.123,.169,.134,brass,base,12);
 cyl(0,.43,0,.157,.119,.058,gold,base,16);
 cyl(0,.51,0,.107,.086,.106,0xa75734,base,12);
 band(0,-.107,0,.344,.022,gold,base,24);
 for(const d of sides)at(0,0,0,d*.857,()=>{
  filament([[0,.237,.283],[0,.177,.327],[0,.058,.352]],.014,0xd4fff9,unlit,4,5)
 });
 pin(0,-.117,.354,.064,pearl)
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
  band(0,.313,0,1.624,.049,brass,base,32);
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
  at(0,2.117,1.793,0,ampoule)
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
// The sleeping flower and the full bloom share the same petal mesh and
// UVs. Two hand-shaped profiles keep the tip and the rolled lip continuous.
function lotusSilk(){
 // Four neighbouring panels vary the veins and freckles without extra
 // draws. Keep the seed local so the pond and the rest of the house stay put.
 const map=paint(768,512,(ctx,w,h)=>{
  const panel=w/4;
  let state=7181;
  function between(lo,hi){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   return lo+(hi-lo)*state/4294967296
  }
  for(let tile=0;tile<4;tile++){
   ctx.save();ctx.translate(panel*tile,0);
   ctx.beginPath();ctx.rect(0,0,panel,h);ctx.clip();
   const wash=ctx.createLinearGradient(0,0,panel,0);
   for(const [u,c] of [[0,'#ffffef'],[.08,'#f6d7e2'],[.31,'#fff7f1'],[.5,'#fffef9'],
     [.74,'#fff6ee'],[.94,'#f5d2df'],[1,'#fffdf3']])wash.addColorStop(u,c);
   ctx.fillStyle=wash;ctx.fillRect(0,0,panel,h);
   // Each vein fans out from the foot and tapers towards the bright tip.
   // The mesh narrows there too, so leave the last few millimetres clear.
   const stroke=(p,width,color)=>{
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...p.slice(2));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
   };
   for(let i=0;i<57;i++){
    const main=i%8===4,x=(i+between(.12,.88))*panel/57;
    const v=main?between(.858,.961):between(.561,.974),bend=between(-5,6);
    const pts=[.31*panel+.38*x,0,x*1.14-.07*panel+bend,.27*h,
     x*1.18-.09*panel+bend,.66*h,x*.944+.028*panel,h*v];
    if(main){
     stroke(pts,4.6,'#cb59811b');
     stroke(pts,1.46,'#91366260');
     stroke(pts.map((a,k)=>k%2?a:a+1.35),1.18,'#fff8e7c2')
    }else stroke(pts,between(.58,1.42),i%3?'#ac476e3d':'#a84e762b')
   }
   const light=ctx.createLinearGradient(0,0,0,h);
   light.addColorStop(0,'#fff4e600');light.addColorStop(.568,'#fff4e600');
   light.addColorStop(.814,'#fff6e935');light.addColorStop(.953,'#fffcf5ba');
   light.addColorStop(1,'#fffefa');
   ctx.fillStyle=light;ctx.fillRect(0,0,panel,h);
   for(let i=0;i<66;i++){
    const x=between(.09,.91)*panel,y=(.139+.618*between(0,1)**.73)*h;
    const r=between(.74,2.96);
    ctx.fillStyle=i%3?'#a63e633f':'#ffce76a3';
    ctx.beginPath();ctx.ellipse(x,y,r,r*1.43,0,0,TAU);ctx.fill()
   }
   for(let i=0;i<4;i++){
    const x=between(.21,.79)*panel,y=between(.37,.761)*h,r=i?between(1.38,2.54):between(3.48,5.08);
    const g=ctx.createLinearGradient(x,y-r,x,y+r);
    g.addColorStop(0,'#9f365c7a');g.addColorStop(.53,'#fff4e257');g.addColorStop(1,'#fffde9');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    ctx.fillStyle='#fffef4';ctx.beginPath();ctx.arc(x-r*.32,y-r*.42,r*.275,0,TAU);ctx.fill()
   }
   ctx.restore()
  }
 });
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 return new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map})
}
// Small drifting petals are animated as a single draw. Centred above the
// walkway, their glide never obscures the moth's flight over the water.
function petalRain(api){
 const shape=form(3,3,'rainpetal',(u,v)=>{
  const w=sin(v*PI)**.46;
  return [(u-.5)*.122*w,.046*(u-.5)**2+.028*cos(v*4),v*.175]
 });
 const count=48,mesh=new T.InstancedMesh(shape,new T.MeshBasicMaterial({side:T.DoubleSide}),count);
 const col=new T.Color(),pose=new T.Object3D();
 for(let i=0;i<count;i++)mesh.setColorAt(i,col.set([0xc794d5,0xfed3bc,0xe6b6ec][i%3]));
 mesh.name='紫藤落瓣';mesh.boundingSphere=new T.Sphere(V(0,7,0),18.9);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 scene.add(mesh);
 api.tick(t=>{
  for(let i=0;i<count;i++){
   const age=(i*.71482+t*(.052+.012*cos(i*53)))%1,a=2.399*i+age*.126;
   const r=12.34+1.119*sin(i+t*.438)+.848*sin(i*21+age*5.826);
   pose.position.set(r*sin(a),12.362*(1-age)-.133,r*cos(a));
   pose.rotation.set(.84*sin(i+2.73*t),2.456*i+t,1.39*cos(i*.276+t*1.913));
   pose.scale.setScalar((.92+.332*cos(i*3.358))*Math.min(1,age*12,(1-age)*8));
   pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 })
}
function moonLily(plants){
 const layers=[],silk=lotusSilk();
 for(let j=0;j<4;j++){
  const count=[12,11,9,7][j],length=[4.84,4.43,3.47,2.77][j];
  const col=[[0x513178,0xd3487f,0xffa4a2],[0x802968,0xf46399,0xffbec0],
   [0xc54d78,0xff92b5,0xffe3c3],[0xd76b42,0xffc67e,0xfffbd2]][j];
  const petal=form(12,17,'moonflower'+j,(u,v)=>{
   const a=u*2-1,w=sin(v*PI)**.726*(1.03-.24*v),cup=j*.634;
   const y=length*(-.031*sin(PI*v)+.126*v**3+.062*a*a*w)+cup*v**1.53;
   return [a*w*[1.52,1.397,1.243,1.102][j],y+.221*a*w+(.042*cos(v*9+j)+.024*cos(a*11+2*v))*w,.228+length*v]
  });
  const group=batch('眠月芙蕖・花輪',()=>{
   for(let i=0;i<count;i++){
    const a=i*TAU/count;
    gradient(petal,matrix(0,0,0,1,1,1,0,a,0),silk,col,
     (u,v)=>.62+.348*sin(u*PI)+.094*v+.11*cos(PI*2*u+1.3)+.052*cos(i*4+v*5));
    const channel=b.parts.get(silk).color,uv=petal.attributes.uv,offset=channel.length-uv.count*3;
    for(let k=0;k<uv.count;k++){
     const edge=Math.abs(2*uv.getX(k)-1),v=1-uv.getY(k);
     // A narrow rim catches warm light even when the bud is closed.
     const amount=(edge**14*.665+v**7*.33)*v**.5;
     channel[offset+k*3]+=amount;channel[offset+k*3+1]+=amount*.52;channel[offset+k*3+2]+=amount*.29
    }
   }
  },scene,false);
  const mesh=group.children[0],geo=mesh.geometry,pos=geo.attributes.position,bud=pos.clone(),uv=geo.attributes.uv,n=pos.count/count;
  const rise=[2.41,3.22,3.83,4.08][j],width=[2.56,2.09,1.47,.86][j];
  for(let i=0;i<pos.count;i++){
   const k=Math.floor(i/n),u=uv.getX(i)*2-1,v=1-uv.getY(i);
   const arch=sin(PI*v)**.72;
   const a=k*TAU/count+u*arch*PI/count*1.38+v*.21;
   const edge=.26+width*sin(PI*v*[.74,.836,.92,1][j])**.82+
     .149*u*arch+.122*v**5+.045*v*sin(k*2.36);
   const y=(rise+.105*sin(k*2.399))*v-.221*sin(PI*v*2)+.042*arch*u**2;
   bud.setXYZ(i,edge*sin(a),y,edge*cos(a))
  }
  for(let i=0;i<uv.count;i++){
   const k=Math.floor(i/n),tile=(k+2*j)%4;
   const u=(k+j)%3?uv.getX(i):1-uv.getX(i);
   uv.setX(i,(tile+.019+.962*u)/4)
  }
  geo.morphAttributes.position=[bud];mesh.updateMorphTargets();
  group.position.y=1.239+j*.091;group.rotation.y=.267*j;
  layers.push(group)
 }
 const heart=batch('琥珀花心',()=>{
  const pearlstone=cached('moonPearl',()=>new T.SphereGeometry(1,24,12));
  b.emit(pearlstone,matrix(0,0,0,.859,.904,.859,0,0,0),0xffedab,unlit);
  for(let i=0;i<27;i++)at(0,0,0,2.399*i,()=>{
   const y=rand(1.114,1.832),d=rand(.857,1.384);
   beam(0,-.492,.277,0,y,d,.022,gold,base,5);
   pin(0,y,d,.112,pearl)
  })
 },scene,false);
 heart.position.y=1.98;
 // The packed, untextured mesh drops UVs, so use the original template
 // as the reference for each sepal's bend.
 const sepals=form(6,9,'sepal',(u,v)=>{
  const a=u*2-1,w=sin(v*PI)**.72;
  return [a*1.071*w,.057*sin(v*PI)+.08*a*a*w+.13*v**6,3.876*v]
 });
 const calyx=batch('碧荷',()=>{
  cyl(0,.983,0,.913,.372,.806,0x2c735f,base,20);
  for(let i=0;i<10;i++)at(0,.733,0,i*TAU/10+.316,()=>{
   gradient(sepals,matrix(0,0,0,1,1,1,0,0,0),unlit,[0x19425b,0x218572,0xa0d386],(u,v)=>.69+.178*cos(7*u)+.06*v+.21*(u===.5))
  })
 });
 const leaf=calyx.children.find(o=>o.material===unlit),pos=leaf.geometry.attributes.position,bud=pos.clone();
 for(let i=0;i<pos.count;i++){
  const uv=sepals.attributes.uv,index=i%uv.count,v=1-uv.getY(index),u=uv.getX(index)*2-1;
  const blade=Math.floor(i/uv.count),bias=sin(3*blade),height=.68+.31*bias;
  const curl=.51-.49*cos(v*PI)-.517*v**7-.046*sin(v*PI*2);
  bud.setXYZ(i,pos.getX(i)*(1+.065*bias),
   pos.getY(i)+height*curl+(.146*u*u+.066*u+.085)*sin(v*PI),
   pos.getZ(i)*(1+.065*bias))
 }
 leaf.geometry.morphAttributes.position=[bud];leaf.updateMorphTargets();
 return {heart,layers,leaf}
}

registerZone({id:'glasshouse',name:'月露溫室',spawn:[0,14.376,0,-.127],paths:steps,terrain,
 viewpoints:{get moth(){return camera.aspect<.88?[2.98,14.63,-.201,-.203]:[2.39,9.78,-.24,-.317]}},
 outdoor:false,fog:[0x373259,.0124],light:[0xbcf5ff,1.787,0xaf9adb,0xffdba6,1.34],
 build(api){
  const plants=botany(),waterClock={value:0},waterfall=springWater(waterClock);moonGarden();
  batch('月露溫室・拱頂與花架',()=>brasshouse(plants));
  batch('月露溫室・鏡池和雙瀑',()=>{
   terrace();for(const s of sides)cascade(plants,s,waterfall);
   lunarClock(plants);entrance(plants)
  });
  batch('月露溫室・混植花徑',()=>{
   garden(plants);for(const s of sides)specimen(plants,s)
  });
  batch('月露溫室・琉璃窗與紫藤',()=>{tracery();wisteria(plants)},scene,false);
  water(api,waterClock);petalRain(api);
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
  const chest=glow(0,4.848,0,11.743,0xff9a77,.643);
  const waterLight=poolGlow(0,4.232,1.912,0xff63bc,27,14);
  const light=poolGlow(0,5.438,-16.732,29,10);
  const ingredient=[],dishZ=7.387,crystals=dewCrystals(dishZ);let now=0;
  batch('盛露盤',()=>{
   const z=dishZ;
   cyl(0,.118,z,.43,.51,.223,ironwork,base,24);
   cyl(0,.261,z,.334,.442,.1,brass,base,24);
   cyl(0,.751,z,.175,.336,.931,verdigris,base,24);
   cyl(0,1.196,z,.297,.181,.132,gold,base,24);
   cyl(0,1.328,z,.544,.302,.17,ironwork,base,32);
   cyl(0,1.429,z,.639,.537,.103,verdigris,base,32);
   cyl(0,1.49,z,.618,.618,.026,0xffffff,crystals.surface,40);
   // These two rims frame the crystals at arm's length in first person.
   const rim=cached('dewDishRim',()=>new T.TorusGeometry(.637,.043,8,64));
   const inlay=cached('dewDishInlay',()=>new T.TorusGeometry(.423,.011,4,64));
   b.emit(rim,matrix(0,1.488,z,1,1,1,PI/2,0,0),gold,base);
   b.emit(inlay,matrix(0,1.507,z,1,1,1,PI/2,0,0),pearl,unlit);
   for(let i=0;i<7;i++)at(0,0,z,i*TAU/7,()=>{
    filament([[0,.261,.389],[0,.534,.308],[0,.882,.265],[0,1.193,.274],[0,1.369,.505],[0,1.481,.653]],.019,brass,base,4,9);
    pin(0,1.409,.607,.052,pearl)
   });
   for(const s of sides){
    plants.fern(.467*s,.682,7.115,.637,1.935*s);
    plants.lotus(.994*s,.711,6.584,.496,s===1?teardrop:mango)
   }
  });
  obstacle(0,dishZ,.526,1.565);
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
    const orbGlass=cached('bottledDew',()=>new T.SphereGeometry(1,20,12));
    b.emit(orbGlass,matrix(x,2.117,2.457,.341,.368,.341,0,0,0),color,unlit);
   },scene,false);
   const drop=batch('凝露・'+noun,()=>{
    const tear=form(12,9,'drop',(u,v)=>{
     const r=.144*(1.54-v*1.247)*sin(PI*v)**.61;
     return [r*sin(TAU*u),v*.41-.189,r*cos(TAU*u)]
    });
    gradient(tear,matrix(0,0,0,1,1,1,0,0,0),unlit,[pearl,color,color],(u,v)=>.83+.18*sin(9*u));
    orb(-s*.114,.025,.042,.027,.039,.027,0xfffbdf,unlit,1)
   },scene,false);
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
  const pollen=specks(324,0xffca77,.262),dust=specks(147,0xffbbcf,.548);
  api.tick((t,dt,player)=>{
   now=t;animateStreams(t);crystals.update(t,essence);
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
   lily.leaf.morphTargetInfluences[0]=1-ease(clamp(opening*1.81,0,1));
   lily.heart.position.y=2.094+.099*sin(2.212*t);
   chest.material.opacity=(.569+.143*cos(1.313*t))*(1-.56*opening);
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
