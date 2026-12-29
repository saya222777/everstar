'use strict';
(()=>{
// Two linked interiors. All dimensions below are metres in the room's local coordinates.
const sides=[-1,1], brass=0xba7440, gleam=0xffc773, walnut=0x412337, umber=0x683431, 
      ink=0x2f1c30, milk=0xffe4ac, leaf=0x3a8461, wasabi=0x97be50;
const basicMap=(map,extra={})=>new T.MeshBasicMaterial({map,vertexColors:true,...extra});
const disk=(x,y,z,r,m,rotX=0)=>{
 const geom=cached('interiorDisc',()=>new T.CircleGeometry(1,80));
 b.emit(geom,matrix(x,y,z,r,r,1,rotX,0,0),0xffffff,m);
};
function point(x,y,z,c,intensity,range) {
 const lamp=new T.PointLight(c,intensity,range,1.6);lamp.position.set(x,y,z);scene.add(lamp);return lamp
}
function quartz(x,y,z,r,h,color,m=base){
 cyl(x,y+h*.23,z,0,r,h*.5,color,m,6);cyl(x,y-h*.23,z,r,0,h*.5,color,m,6);
}
function glints(count,color,size=1,star=false) {
 const geo=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(count*3),3);
 geo.setAttribute('position',position);
 const map=star?paint(96,96,c=>{compassStar(c,48,48,47,4,'#ffefa5',.17);compassStar(c,48,48,21,8,'#fffdf4',.24)}):halo;
 const dots=new T.Points(geo,new T.PointsMaterial({size,map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 dots.frustumCulled=false;scene.add(dots);
 return {dots,position};
}
function garland(x1,y1,z1,x2,y2,z2,sag,n,floral=false){
 let px=x1,py=y1,pz=z1;
 for(let i=1;i<=n;i++){
  const u=i/n,x=x1+u*(x2-x1),y=y1+u*(y2-y1)-sag*4*u*(1-u),z=z1+u*(z2-z1);
  beam(px,py,pz,x,y,z,floral?.046:.019,floral?0x2b4f3b:brass,base,5);
  if(i%2){
   beam(x,y,z,x,y-.17,z,.025,brass,base,5);
   quartz(x,y-.24,z,.094,.247,i%4===1?0xffc77f:0xfff5a7,unlit);
  }
  if(floral){
   for(const s of sides) orb(x,y+rand(-.15,.14),z+.11*s,.23,.19,.23,pick([leaf,0x185643,wasabi]),flat,0,rand());
   if(i%3===0)orb(x,y+.16,z+.18,.13,.14,.13,0xe65255)
  }
  px=x;py=y;pz=z;
 }
}
function foliage(x,y,z,s=1,flower=false) {
 at(x,y,z,0,()=>{
  cyl(0,.35,0,.45,.27,.68,0x9f4d3a,base,10);
  cyl(0,.68,0,.49,.48,.126,0x764234,base,10);
  for(const v of [.63,.73])cyl(0,v,0,.496,.496,.037,brass,base,10);
  for(let k=0;k<15;k++){
   const a=rand(0,TAU),l=rand(.18,.76),h=rand(.49,1.35);
   at(0,.71,0,a,()=>{
    beam(0,0,0,l*.5,h*.66,0,.017,leaf,base,5);
    beam(l*.5,h*.66,0,l,h,0,.11,pick([leaf,0x7ab454,0x278061,wasabi]),flat,4,.012);
    orb(l*.53,h*.71,0,.138,.187,.11,leaf);
    if(flower && k%3===0){
     for(let i=0;i<5;i++)orb(l+.12*Math.sin(i*TAU/5),h,.12*Math.cos(i*TAU/5),.143,.096,.13,k%2?0xffbb63:0xf5828f);
     orb(l,h+.091,0,.086,.064,.086,gleam)
    }
   })
  }
 },s)
}
function door(x,z,w,a=PI){
 at(x,0,z,a,()=>{
  const h=w*1.62;
  face([[-w,.02],...arc(w,h),[w,.02]],0,walnut,base,.103);
  arch(0,.04,.02,w*1.14,h,.15,umber);
  arch(0,.04,.14,w,h,.078,gleam);
  arch(0,.04,.21,w*.88,h,.047,brass);
  box(0,1.53*w,.144,.046,w*3.03,.093,brass);
  for(const s of sides){
   for(let j=0;j<3;j++){
    box(w*s*(j+.5)*.272,h/2,.151,.254*w,h,.054,0x244859);
   }
   for(const h of [.35,1.76]){
    box(.51*w*s,h*w,.228,.94*w,.098,.084,brass);
    box(.24*w*s,h*w,.241,.166,.166,.087,gleam,base,0,0,.785);
   }
   ring(.21*s,1.3,.29,.127,.024,gleam,base,0,0,0,16);
   orb(.21*s,1.42,.275,.08,.08,.08,gleam);
   lamp(1.6*w*s,1.73,.22,1.03,false)
  }
  rosette(0,h+.56,.22,.393)
 },1)
}
function moonPainting(){
 // One wraparound illustration. The dorm's high window frames
 // the moon. Each smaller window looks down on a different part of town.
 const small=document.documentElement.classList.contains('touch');
 let rng=7727;
 const roll=(a=0,b=1)=>a+(b-a)*((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const map=paint(small?1024:2048,small?512:1024,(c,w)=>{
  if(small)c.scale(.5,.5);
  const sky=c.createLinearGradient(0,0,0,1024);
  const colors=['#101a46','#344e80','#717bb0','#ef9b91','#ffdc90'];
  colors.forEach((s,i)=>sky.addColorStop([0,.28,.51,.71,1][i],s));
  c.fillStyle=sky;c.fillRect(0,0,2048,1024);
  const path=(p,col)=>{
   c.fillStyle=col;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()
  };
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const light=(x,y,r,color)=>{
   const bloom=c.createRadialGradient(x,y,0,x,y,r);
   bloom.addColorStop(0,color);bloom.addColorStop(1,color.slice(0,7)+'00');
   rect(x-r,y-r,r*2,r*2,bloom)
  };
  const circle=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
  for(let i=0;i<920;i++){
   const x=roll(0,2048),y=roll(0,645);
   if(i%19)circle(x,y,roll(.5,1.82),'#fff2c9ba');
   else{light(x,y,14,'#ffe6b594');compassStar(c,x,y,roll(3.3,8),4,'#fff2d5',.18)}
  }
  light(1024,320,344,'#fcdfa6ba');
  circle(1024,320,99,'#fff1c3');
  strokeCircle(c,1024,320,123,'#fcdfaa9c',1.42);
  for(const [u,v] of [[-1,0],[1,0],[0,1],[0,-1]])compassStar(c,1024+u*123,320+v*123,12,4,'#fff9d6',.21)
  for(let i=0;i<26;i++){
   const u=roll(0,2048),v=roll(305,644);
   for(let k=0;k<6;k++){
    c.beginPath();c.ellipse(u+roll(-104,104),v+roll(-12,12),roll(18,148),roll(1,8),-.061,0,TAU);
    c.fillStyle='#fbd0c11a';c.fill()
   }
  }
  // Distant hills and spires, then stepped gables, chimneys and tiny lit
  // panes. Use the same horizon all the way around the panorama seam.
  for(let j=0;j<3;j++){
   const hill=[[0,1024]];
   for(let x=0;x<=2048;x+=8)hill.push([x,609+j*74+48*Math.cos(x*TAU/1024+j)+32*Math.sin(x*TAU/512+j)]);
   path([...hill,[2048,1024]],['#5e6092','#424f79','#36426b'][j])
  }
  for(let tier=0;tier<3;tier++){
   const wall=['#444670','#26365e','#172643'][tier];
   const roof=['#393f65','#222951','#131c36'][tier];
   const rim='#9ba7c4';
   for(let x=-32;x<2048;){
    const w=roll(47,112),spire=roll()<.16;
    const y=roll(664,727)+tier*111+45*Math.cos(x*TAU/1024+tier)-(spire?85:0);
    const h=spire?roll(98,171):w*roll(.37,.82);
    rect(x,y,w,466,wall);
    if(!spire){
     rect(x+w*.77,y-h*.81,11,h,roof);rect(x+w*.77-2,y-h*.81-4,15,5,wall);
     c.strokeStyle='#eabac62f';c.lineWidth=5;c.beginPath();c.moveTo(x+w*.77+4,y-h*.81-4);
     c.bezierCurveTo(x+w*.77-21,y-h-50,x+21,y-h,x+31,y-h-76);c.stroke()
    }
    path([[x-7,y],[x+w*.5,y-h],[x+w+7,y]],roof);
    path([[x-7,y],[x+w*.5,y-h],[x+1,y]],rim);
    if(spire){
     rect(x+w*.5-1,y-h-27,2,31,roof);circle(x+w*.5,y-h-28,4,'#ffe6aa');
     path([[x+w*.5,y-h-26],[x+w*.5+28,y-h-19],[x+w*.5,y-h-13]],'#ae5154')
    }
    for(let u=9;u<w-12;u+=18)for(let v=14;v<230;v+=31){
     if(roll()>.36)continue;
     const tint=roll()<.65?'#ffcb72':'#ffe6af';
     rect(x+u,y+v,8,15,tint);rect(x+u+3,y+v,1,15,wall);rect(x+u,y+v+6,8,1,wall);
     light(x+u+4,y+v+8,17,'#ffb45945')
    }
    x+=w-1
   }
  }
 });
 map.wrapT=T.ClampToEdgeWrapping;
 return new T.ShaderMaterial({
  uniforms:{land:{value:map}},
  vertexShader:`
   varying vec2 view;
   void main(){
    vec3 p=position;
    vec2 eye=cameraPosition.xz;
    bool centre=p.z< -11.&&abs(p.x)<3.6;
    float mid=centre?.5:p.z>11.?.77:p.x>0.?.17:.84;
    float u=centre||p.z>11.?0.:p.z*.022;
    float drift=dot(eye,vec2(-p.z,p.x))*.00029;
    view=vec2(mid+u+(uv.x-.5)*(centre?.5:.296)+drift,.5+(uv.y-.5)*(centre?1.:.61)-(centre?0.:.119));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform sampler2D land;varying vec2 view;
   void main(){
    gl_FragColor=texture2D(land,view);
    #include <colorspace_fragment>
   }`
 })
}
function roundGlass(x,y,z,r,graphic){
 at(x,y,z,0,()=>{
  if(graphic)disk(0,0,0,r,graphic);
  for(const [size,weight,c] of [[1.03,.065,walnut],[1.086,.023,brass],[.97,.019,gleam],[.804,.013,walnut],[.78,.01,gleam]]){
   ring(0,0,.105,r*size,r*weight,c,base,0,0,0,64)
  }
  for(let i=0;i<24;i++)at(0,0,.13,0,()=>{
   beam(0,.8*r,0,0,r,0,r*.012,walnut,base,6);
   if(i%3===0){
    box(0,.896*r,0,r*.116,r*.116,r*.028,brass,base,0,0,PI/4);
    box(0,.896*r,.064,r*.078,r*.078,r*.026,i%2?0x6beda2:0xffcd70,unlit,0,0,PI/4);
   }
  },1,0,i*TAU/24);
  for(const s of sides){
   box(.416*r*s,0,.075,.068,r*1.36,.088,walnut);
   box(0,.4*r*s,.081,r*1.36,.051,.079,walnut)
  }
 })
}
function pendant(x,y,z,top,s){
 at(x,y,z,0,()=>{
  beam(0,.49,0,0,top/s,0,.024,brass,base,6);
  cyl(0,.53,0,.043,.361,.36,brass,base,8);
  cyl(0,.24,0,.34,.416,.31,0xffc064,unlit,8);
  cyl(0,-.16,0,.416,.255,.5,0xffdfa1,unlit,8);
  for(let i=0;i<8;i++){
   const a=i*PI/4,u=Math.cos(a),v=Math.sin(a);
   beam(.346*u,.4,.346*v,.427*u,.09,.427*v,.022,brass);
   beam(.427*u,.09,.427*v,.257*u,-.41,.257*v,.022,brass)
  }
  cyl(0,-.46,0,.283,.11,.15,brass,base,8);
  quartz(0,-.72,0,.096,.36,gleam,unlit)
 },s)
}
function tuft(x,y,z,r,c){
 shadow(x,.012,z,r*3.14);
 cyl(x,y*.43,z,r*.85,r*.75,y*.8,walnut,base,24);
 cyl(x,y*.55,z,r*.92,r*.92,y*.5,c,base,24);
 cyl(x,y*.81,z,r*.97,r,.107,brass,base,24);
 cyl(x,y*.94,z,r*.935,r,y*.23,c,base,24);
 for(let i=0;i<12;i++){
  const a=i*PI/6;orb(x+Math.sin(a)*r*.94,y*.54,z+Math.cos(a)*r*.94,.043,.043,.043,golden)
 }
}
// Hand-painted plank grain, uneven stain and soft occlusion at the baseboards.
function wash(c,x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w,h);
 const f=c.createRadialGradient(0,0,.01,0,0,1);
 f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');
 c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore()
}
function dormCanvas(w,h,ratio,fn){
 const scale=document.documentElement.classList.contains('touch')?ratio:1;
 return paint(Math.round(w*scale),Math.round(h*scale),c=>{c.scale(scale,scale);fn(c,w,h)})
}
function floorBoards(){
 return mat({map:dormCanvas(864,1152,.625,(c,w,h)=>{
  c.fillStyle='#271528';c.fillRect(0,0,w,h);
  for(let j=0;j<48;j++){
   const y=j*h/48;
   for(let i=-1;i<5;i++){
    const x=((j*.41)%1+i)*w/5;
    const shade=c.createLinearGradient(x,y,x+30,y+38);
    shade.addColorStop(0,pick(['#844f38','#91513b','#95543e','#a25d44','#7e4939']));
    shade.addColorStop(.99,pick(['#743c39','#6f3930','#6a3430','#7f4338']));
    c.fillStyle=shade;c.fillRect(x+.47,y+.6,w/5-1,h/48-1);
    c.fillStyle='#ffce865d';c.fillRect(x+1,y+1,w/5-2,1.4);
    const knot=rand(38,131);
    for(let k=0;k<20;k++){
     const v=y+rand(3,21),x0=x+rand(0,26),x1=x+rand(127,169);
     c.strokeStyle=k%2?'#40151d34':'#ffdf9917';c.lineWidth=rand(.5,2);
     c.beginPath();c.moveTo(x0,v);c.bezierCurveTo(x+knot-42,v-3,x+knot+37,v+3,x1,v);c.stroke()
    }
    for(const r of [8,17,24]){c.beginPath();c.ellipse(x+knot,y+17,r,r*.27,.042,0,TAU);c.strokeStyle='#38162530';c.stroke()}
    for(const d of [6,w/5-6]){c.fillStyle='#51222ccc';c.fillRect(x+d,y+6,2,2);c.fillRect(x+d,y+30,2,2)}
   }
  }
  c.translate(w/2,h/2);c.scale(w/18,h/24);
  for(const s of sides){
   wash(c,8*s,0,4.8,21,'#1b0f25f7');
   wash(c,0,s*11.9,17,3.4,'#221126ed');
   for(const z of [-3,3])wash(c,s*6.4,z,3.31,3.56,'#180c20f0');
   for(const z of [-6,0,6])wash(c,s*3.8,z,2.21,4.6,'#ffcd6e3d');
   wash(c,s*6.81,6,2.8,2.21,'#ffaf4a47');
  }
  wash(c,0,4.3,4.8,5.1,'#ffab6631')
 })})
}
function circularRug(){
 // The original woven border frames the sleeping winged cat.
 return mat({map:dormCanvas(1024,1024,.625,c=>{
  c.fillStyle='#8b364a';c.fillRect(0,0,1024,1024);c.translate(512,512);
  for(const [r,width,color] of [[493,34,'#412338'],[460,44,'#22485a'],[228,43,'#462d4b'],[505,6,'#e09853'],[483,5,'#e9a25b'],[440,6,'#eab46e'],[430,3,'#eab46e'],[246,9,'#865356']])strokeCircle(c,0,0,r,color,width);
  function oval(x,y,w,h,a,col){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=col;c.fill()}
  function cut(path,col){c.fillStyle=col;c.fill(new Path2D(path))}
  for(let j=0;j<80;j++){
   compassStar(c,0,461,j%2?13:24,4,'#eab46e',.46);
   if(j%5===0){
    oval(0,329,41,92,.032,j%10?'#6d2839':'#a24444');c.strokeStyle='#c16c44';c.lineWidth=3;c.stroke();
    compassStar(c,0,330,j%10?35:52,8,'#eeaf66',.26)
   }
   c.rotate(PI/40)
  }
  // The winged cat curls up in the crook of a crescent moon.
  oval(0,0,217,217,0,'#222e43');strokeCircle(c,0,0,217,'#eab46e',4);
  c.save();c.scale(217/306,217/306);
  cut('M-179 -194 C-251 62 -50 256 207 143 C21 382 -405 146 -179 -194','#e7ac5d');
  cut('M-157 4 C-111 -156 128 -141 186 -15 C247 106 84 159 -42 111 Q-139 88 -157 4','#c67547');
  cut('M-49 61 Q-39 -159 183 -169 Q115 -89 164 -98 Q80 -66 131 -66 Q68 -3 108 -8 Q52 45 -49 61','#f4d69c');
  cut('M-8 15 Q13 -83 113 -131 Q46 -59 -8 15 M25 0 L106 -70 Q60 1 25 0','#d69865');
  cut('M-170 27 L-168 -111 L-106 -66 L-57 -55 L-6 -86 L-12 24Z','#e8ac72');
  cut('M-161 -90 L-131 -58 L-153 -41Z M-18 -65 L-20 -23 L-46 -47Z','#9f4848');
  oval(-95,8,89,75,.19,'#efd093');
  for(let k=-1;k<=1;k++)oval(-88+k*19,-49,7,k?15:23,.12,'#b56241');
  for(const s of sides){
   const x=-99+s*36;
   c.beginPath();c.arc(x,6+5*s,16,.22,PI-.22);c.strokeStyle='#532438';c.lineWidth=6;c.stroke();
   oval(x+s*7,31+6*s,14,6,.18,'#cd7050')
  }
  cut('M-110 22 L-92 25 L-102 33Z','#5c2933');
  cut('M166 -27 C174 71 86 53 30 71 C-41 88 16 141 84 126 C199 103 229 29 166 -27','#f0b16a');
  cut('M38 69 Q34 116 83 126 C-18 151 -38 74 38 69','#ffde9c');
  for(const [x,y,r] of [[-39,-212,47],[46,-157,19],[-98,-159,14],[138,-209,18],[241,-12,21],[-239,-84,21],[212,-119,37],[-20,-131,9]])compassStar(c,x,y,r,4,'#f6cd88',.27);
  c.restore();
  for(let i=0;i<48000;i++){
   const u=Math.sin(i*184.1)*7113,v=Math.cos(i*2581.1)*6377;
   c.fillStyle=i%2?'#200d1b29':'#fed49e1a';c.fillRect(1024*(u-Math.floor(u))-512,1024*(v-Math.floor(v))-512,2,1)
  }
 })})
}

// Re-use the same pinched cushion for bedding, folded throws and chair backs.
function cushion(x,y,z,w,h,d,color,m=base,a=0,p=0,r=0){
 const g=cached('downPillow',()=>{
  const geom=new T.SphereGeometry(1,12,8),pos=geom.attributes.position;
  const squash=v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
  for(let i=0;i<pos.count;i++){
   const x=squash(pos.getX(i)),y=squash(pos.getY(i)),z=squash(pos.getZ(i));
   pos.setXYZ(i,x,y*(1-.35*x*x*z*z),z)
  }
  geom.computeVertexNormals();return geom
 });
 b.emit(g,matrix(x,y,z,w/2,h/2,d/2,p,a,r),color,m)
}
function blankets(){
 const dye=dormCanvas(256,512,.5,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,0,h);
  for(const [v,col] of [[0,'#a7a5b3'],[.22,'#fddaaf'],[.41,'#ffffff'],[.6,'#d6a797'],[1,'#926e88']])f.addColorStop(v,col);
  c.fillStyle=f;c.fillRect(0,0,w,h);
  for(let k=0;k<5;k++){
   const g=c.createLinearGradient(k*w/5,0,(k+1)*w/5,0);
   ['#fff9cb11','#fff9d428','#20022668','#2e061987','#fff9cb11'].forEach((v,i)=>g.addColorStop(i/4,v));
   c.fillStyle=g;c.fillRect(k*w/5,0,w/5+.4,h)
  }
  for(let j=0;j<h;j+=3){c.fillStyle='#43072616';c.fillRect(0,j,w,1)}
 });
 const tartan=mat({side:T.DoubleSide,map:dormCanvas(384,128,.5,(c,w,h)=>{
  c.fillStyle='#fff6d6';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=64)for(const [left,d,col] of [[0,23,'#27284070'],[25,2,'#54293380'],[30,2,'#582d3580'],[44,6,'#fff8d58a']]){
   c.fillStyle=col;c.fillRect(x+left,0,d,h);
   if(x<h)c.fillRect(0,x+left,w,d)
  }
  for(let j=0;j<h;j+=3){c.fillStyle='#fffae51a';c.fillRect(0,j,w,1)}
 })});
 return {dye,tartan}
}
// Curved vertical seam tracks the free edge of each velvet panel.
function curtains(x,z,sign,m,col,drop) {
 const g=new T.PlaneGeometry(1,1,20,14),pos=g.attributes.position;
 let prev;
 for(let j=0;j<=14;j++){
  const v=j/14,f=Math.sin(v*PI),w=.34+.9*(1-v)**2+.316*v+.193*Math.cos(7*v);
  for(let i=0;i<=20;i++){
   const u=i/20,xx=x+sign*(.044+.18*f-w*u),yy=3.78-v*drop+.041*Math.cos(10*PI*u)*v;
   const zz=z+.054*Math.cos(10*PI*u)+.113*f;
   pos.setXYZ(j*21+i,xx,yy,zz);
   if(i===20){
    if(prev)beam(...prev,xx,yy,zz+.015,.016,0xfad58d,base,4,.016,true);
    prev=[xx,yy,zz+.015]
   }
  }
 }
 g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose();
 const x0=x+sign*.071,y=3.78-drop*.51;
 for(const dy of [-.036,.036])beam(x0-sign*.265,y-.085+dy,z+.156,x0+sign*.21,y+.059+dy,z+.176,.039,0xf4b75d);
 beam(x0,y-.029,z+.22,x0-sign*.121,y-.32,z+.24,.019,golden);
 orb(x0-sign*.121,y-.33,z+.24,.064,.067,.064,golden);
 cyl(x0-sign*.121,y-.464,z+.24,.031,.083,.199,0xf2b052,base,8)
}
function cuddlyToy(col,bunny){
 const honey=bunny?0xe9c29b:0xc47b48,cream=bunny?0xffeccc:0xfad498;
 orb(0,.287,-.038,.263,.309,.239,honey,base,1);
 orb(0,.611,0,.343,.297,.288,honey,base,1);
 orb(0,.559,.232,.168,.117,.081,cream,base,1);
 orb(0,.588,.309,.062,.045,.027,ink,base,1);
 cyl(0,.385,-.014,.235,.254,.094,col);
 for(const s of sides){
  if(bunny){
   cushion(.16*s,.974,-.036,.166,.512,.133,honey,base,0,-.085,-.17*s);
   cushion(.16*s,.992,.026,.089,.367,.037,0xe19382,base,0,-.085,-.17*s);
   orb(.223*s,.568,.187,.051,.027,.036,0xef9382);
  }else{
   orb(.239*s,.827,-.051,.125,.123,.097,honey,base,1);
   orb(.239*s,.833,.016,.086,.076,.047,cream,base,1)
  }
  orb(.145*s,.654,.247,.036,.045,.024,ink,base,1);
  orb(.145*s-.008,.667,.266,.012,.012,.009,milk,unlit);
  orb(s*.17,.133,.126,.129,.127,.185,honey,base,1);
  orb(s*.17,.137,.279,.078,.071,.046,cream,base,1);
  beam(.216*s,.341,0,.27*s,.203,.136,.092,honey,base,9,.066)
 }
 box(.078,.308,.248,.098,.223,.034,col,base,0,.19,.25)
}
function canopy(bedding){
 const {velour,silk,tartan,quilt,style}=bedding;
 const [col,shade,trim,accent]=[
  [0x324e63,0x172744,0xc05242,0x698a77],
  [0x547264,0x244340,0xde9e46,0xa43943],
  [0x853e49,0x49253d,0x8da071,0xd39558],
  [0x406779,0x183c4d,0xa43e45,0xe8b362]
 ][style];
 shadow(0,.004,0,5.59,5.59);shadow(0,.006,0,4.61,4.81);
 box(0,.461,0,2.83,.36,3.51,walnut);
 cushion(0,.689,0,2.831,.442,3.47,0xeac7a6);
 cushion(0,.858,.439,2.799,.304,2.566,col);
 cushion(0,.947,.42,2.857,.418,2.644,col);
 cushion(0,1.058,-.674,2.826,.218,.435,0xfbe4bc);
 box(0,1.17,-1.65,2.83,1.656,.189,walnut);
 cushion(0,1.441,-1.525,2.626,.865,.22,shade);
 box(0,1.921,-1.665,2.832,.092,.255,golden);
 const drop=style===0||style===3?3.51:3.16;
 for(const sign of sides){
  cushion(.655*sign,1.156,-1.19,1.197,.54,.739,0xffedcc,base,.134*sign,.29,sign*.076);
  cushion(.916*sign,1.361,-.898,.671,.697,.293,sign===1?trim:accent,base,-sign*.27,-.33,sign*.19);
  for(const z of [-1.69,1.69]){
   const x=sign*1.39;
   cyl(x,1.863,z,.077,.103,3.69,walnut);
   for(const y of [.16,.77,3.615,3.977])cyl(x,y,z,.124,.149,.113,brass,base,10);
   orb(x,4.142,z,.137,.172,.137,0xb37943,base,1);
   cyl(x,4.306,z,.008,.066,.13,gleam,base,8)
  }
  box(1.385*sign,3.82,0,.18,.367,3.58,col);
  box(1.385*sign,3.649,0,.19,.044,3.61,brass);
  const tint=style===0||style===3;
  curtains(1.329*sign,1.73,sign,tint?velour:quilt,tint?0xffffff:style===1?0xf4fff1:0xffd2a2,drop);
  for(const side of [-1,1])box(sign*1.37,3.72,side*.842,.198,.053,1.672,golden)
 }
 box(0,3.952,0,2.8,.129,3.39,0xffffff,silk);
 box(0,3.833,1.726,2.82,.28,.169,shade);
 box(0,3.993,1.726,2.91,.061,.208,brass);
 // Three deep scallops, contrast cording and pendant tassels.
 for(let i=-1;i<=1;i++){
  const x=i*.94,p=[];
  for(let j=0;j<=10;j++)p.push([x+(j-5)*.094,3.726-(i?.179:.305)*Math.sin(PI*j/10)]);
  face([...p,[x+.47,3.952],[x-.47,3.952]],1.834,0xffffff,silk);
  for(let j=0;j<10;j++)beam(...p[j],1.849,...p[j+1],1.849,.018,0xf6cc81,base,4,.018,true);
  orb(x,i?3.517:3.391,1.864,.04,.053,.04,golden);
  cyl(x,i?3.419:3.29,1.864,.021,.054,.137,gleam,base,7)
 }
 // A folded plaid blanket tumbles over the foot rail. Long fringes, slight variations in drape.
 const g=new T.PlaneGeometry(1,1,12,10),pos=g.attributes.position;
 for(let j=0;j<=10;j++)for(let i=0;i<=12;i++){
  const u=i/12,v=j/10,xx=(u-.5)*1.913+.049*Math.sin(style+v);
  const zz=1.897-1.141*Math.max(0,1-v/.67)**1.34+.023*Math.sin(u*24);
  const yy=1.198-.573*Math.max(0,v-.566)**1.49*3.2-.04*(2*u-1)**2+.023*Math.sin(i*1.638+v*6+style);
  pos.setXYZ(j*13+i,xx,yy,zz);
  if(j===10)beam(xx,yy,zz,xx+.024*Math.sin(i),yy-.118,zz+.013,.019,milk,base,4,.014)
 }
 g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),trim,tartan);g.dispose();
 box(0,.73,1.725,2.83,.513,.158,walnut);
 for(const y of [.565,.945])box(0,y,1.823,2.836,.048,.035,brass);
 if(style===1||style===2)at(style===2?.394:-.351,1.14,-.32,style===2?-.31:.276,()=>cuddlyToy(trim,style===2),style===2?.91:1.04,-.069,.06);
 else{
  cushion(.186,1.366,-.54,.689,.558,.343,accent,base,.196,-.304,-.083);
  if(style===0)openBook(-.387,1.177,.167,.848,-.354);
  else at(-.499,1.161,.215,.376,()=>bundle(0,0,0,.594,2))
 }
}
function bundle(x,y,z,w,n){
 for(let i=0;i<n;i++){
  const col=pick(bookColors);
  at(x,y+.071+i*.14,z,rand(-.26,.26),()=>{
   box(0,0,0,w*.956,.114,w*.723,0xc78f62);
   box(0,0,0,w*.91,.083,w*.732,0xf3c483);
   for(const f of sides)box(0,f*.059,0,w,.022,.757*w,col);
   box(0,0,w*.357,.997*w,.125,.05,col);
   for(const f of sides)box(.383*w*f,0,w*.36+.03,.024,.124,.009,brass)
  })
 }
}
function windowDesk(s,z,night){
 at(8.48*s,0,z,-s*PI/2,()=>{
  roundGlass(0,2.68,.025,.97,night);
  box(0,.98,.49,2.59,.122,1.243,umber);
  for(const side of sides){
   box(side*1.093,.477,.54,.136,.968,.846,walnut);
   box(side*1.093,.95,.54,.18,.063,.908,brass)
  }
  shadow(0,0,.46,3.98,2.25);
  bundle(.824,1.052,.716,.578,4);openBook(0,1.041,.71,1.01,.295);
  lamp(-.834,1.12,.66,.777,false);
  tuft(.042,.539,1.623,.447,0xa5433d);
  box(-.53,1.066,.768,.047,.032,.471,brass,base,-.35)
 });
 wall(s*8.057,z,1.59,2.65,1.47);obstacle(6.792*s,z,.49,.664);
}
function binding(){
 // Facing leaves of the dye swatch book. The four ribbons match the saved palettes.
 return mat({map:dormCanvas(512,320,.5,(c,w,h)=>{
  const paper=c.createLinearGradient(0,0,w,0);
  for(const [x,col] of [[0,'#d0995e'],[.08,'#ffecb8'],[.424,'#fae4b3'],[.495,'#a36c52'],[.506,'#714139'],[.584,'#f5d493'],[.842,'#ffe9b3'],[1,'#dba369']])paper.addColorStop(x,col);
  c.fillStyle=paper;c.fillRect(0,0,w,h);
  c.strokeStyle='#874333';c.lineWidth=3;
  for(const x of [0,255]){
   c.strokeRect(x+11,13,235,294);
   for(const v of [22,234])for(const y of [24,296])compassStar(c,x+v,y,14,4,'#b86a36',.35)
  }
  c.fillStyle='#612d35';c.font='bold 31px serif';c.textAlign='center';c.fillText('織 色 書',128,62);
  c.fillStyle='#214558';c.beginPath();c.arc(128,162,77,0,TAU);c.fill();
  crest(c,128,162,79);strokeCircle(c,128,162,78,'#a2652a',4);
  for(const v of [-1,1]){c.beginPath();c.moveTo(128+v*19,270);c.lineTo(128+v*78,270);c.stroke()}
  compassStar(c,128,270,14,4,'#993a34',.42);
  const colors=['#b33839','#15616a','#744359','#b96025'];
  colors.forEach((col,i)=>{
   const x=322+123*(i%2),y=87+144*(i>>1);
   c.save();c.translate(x,y);c.rotate(i%2?.06:-.06);
   c.fillStyle=col;c.fillRect(-39,-43,78,79);
   for(let k=-33;k<38;k+=13){
    c.fillStyle='#f9dd9866';c.fillRect(k,-43,2,79);c.fillRect(-39,k-4,78,2);
    c.fillStyle=col;c.fillRect(k,35,6,7);
   }
   c.fillStyle='#794238';c.fillRect(-32,55,64,3);c.restore()
  })
 })})
}
function swatchBook(x,y,z,a,pages){
 at(x,y,z,a,()=>{
  const g=new T.PlaneGeometry(1,1,12,1),pos=g.attributes.position;
  for(const d of sides){
   box(d*.304,.065,0,.652,.057,.856,0x213747,base,0,0,d*.172);
   box(d*.306,.146,0,.592,.13,.785,0xf6c995,base,0,0,d*.172);
   for(const h of [.132,.178])box(d*.602,h+.047,0,.012,.009,.771,0xb2794a)
  }
  for(let i=0;i<pos.count;i++){
   const xx=pos.getX(i)*1.203;
   pos.setXYZ(i,xx,.168+Math.abs(xx)*.159+.038*Math.sin(Math.abs(xx)*5.19),-pos.getY(i)*.797)
  }
  g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,pages);g.dispose();
  box(.196,.215,.41,.054,.016,.243,0x9f2d31);
  box(.196,.123,.524,.057,.19,.013,0x9f2d31);
  quartz(.196,.028,.524,.039,.087,gleam)
 },.947)
}
function trunk(x,z,a,pages){
 at(x,0,z,a,()=>{
  const leather=x<0?0x365a51:0x944731,strap=x<0?0x82412c:0x56262d;
  shadow(0,.012,0,3.22,2.132);shadow(0,.009,0,2.861,1.692);
  box(0,.412,0,1.884,.739,.942,leather);
  box(0,.699,0,1.936,.179,1.008,leather);
  for(const y of [.059,.607,.787])box(0,y,0,1.958,.046,1.016,strap);
  box(0,.622,0,1.965,.014,1.023,brass);
  for(const s of sides){
   box(.68*s,.436,0,.124,.797,1.047,strap);
   for(const y of [.162,.291,.414,.763])orb(.68*s,y,.528,.024,.023,.013,brass);
   box(.68*s,.61,.537,.178,.193,.043,golden);
   box(.68*s,.61,.571,.114,.127,.034,walnut);
   box(.68*s,.598,.598,.039,.094,.019,golden);
   for(const d of sides)for(const h of [.099,.739]){
    box(.908*s,h,.456*d,.177,.141,.121,brass);
    box(.943*s,h,.417*d,.116,.141,.168,brass);
    orb(.865*s,h,.525*d,.019,.019,.012,milk)
   }
   box(.205*s,.452,.486,.103,.114,.042,brass);
   beam(.205*s,.456,.507,.179*s,.384,.591,.026,brass);
  }
  box(0,.378,.597,.387,.079,.079,walnut);
  box(0,.624,.528,.139,.162,.047,brass);
  orb(0,.617,.56,.024,.042,.023,ink);
  // A dangling leather luggage label and the owner's little enamel pin.
  beam(.683,.592,.579,.514,.373,.582,.007,milk);
  at(.473,.317,.584,0,()=>{
   box(0,0,0,.127,.222,.012,0xe9b570);
   orb(0,.067,.008,.019,.019,.009,brass);
   for(let j=0;j<3;j++)box(0,-.029*j,.01,.084,.009,.004,walnut)
  },1,0,-.537);
  at(-.427,.371,.486,0,()=>{
   box(0,0,0,.236,.193,.041,0xe2b478);
   box(0,0,.034,.199,.167,.014,x<0?0x8e3430:0x346466);
   quartz(0,0,.058,.045,.133,milk)
  },1,0,.232);
  for(let j=0;j<2;j++){
   const u=(x<0?1:-1)*(.753+j*.098);
   cyl(u,.932,j*.224-.174,.073,.073,.211,j===0?0xffd076:0xac4942,base,10);
   for(const h of [.84,1.035])cyl(u,h,j*.224-.174,.093,.093,.019,0xe1a769,base,10);
  }
  swatchBook(-.041,.812,0,x>0?.08:-.116,pages);
  glow(0,1.018,.061,.832,0xffc076,.306)
 })
}
function shoes(x,z,a){
 at(x,.007,z,a,()=>{
  for(const side of sides)at(.137*side,0,.055*side,.192*side,()=>{
   shadow(0,0,0,.55,.874);
   cushion(0,.051,0,.259,.089,.501,0x221522);
   cushion(0,.137,.064,.252,.154,.363,0x71342c);
   cushion(0,.174,-.071,.227,.224,.29,0x632b28);
   cyl(0,.251,-.093,.104,.118,.126,0x703227,base,12);
   cyl(0,.318,-.093,.075,.094,.017,ink,base,12);
   ring(0,.323,-.093,.094,.012,brass,base,PI/2,0,0,12);
   for(let j=0;j<3;j++)beam(-.059,.285-j*.026,.005+j*.036,.059,.285-j*.026,.023+j*.036,.008,0xffce93,base,4)
  })
 },1.273)
}
function wingChair(x,z,a,c,tartan){
 at(x,0,z,a,()=>{
  shadow(0,.008,0,3.332,2.925);shadow(0,.013,0,2.976,2.474);
  for(const s of sides)for(const f of sides){
   cyl(s*.652,.171,.48*f,.083,.054,.311,walnut,base,8);
   cyl(s*.652,.057,.48*f,.073,.078,.068,brass,base,8)
  }
  box(0,.318,0,1.536,.158,1.381,walnut);
  box(0,.384,0,1.529,.057,1.41,brass);
  cushion(0,.498,.034,1.718,.35,1.521,c);
  cushion(0,.712,.089,1.418,.34,1.391,c);
  cushion(0,1.278,-.534,1.687,1.701,.59,c,base,0,-.19);
  for(let k=0;k<3;k++)for(let j=-1;j<=1;j++){
   const u=j*.306+(k===1?.101:0);
   orb(u,1.361+.245*k,-.281-.062*k,.031,.031,.029,brass)
  }
  for(const s of sides){
   cushion(s*.736,.848,.041,.327,.794,1.348,c);
   cushion(s*.731,1.159,.061,.407,.372,1.562,c);
   cushion(s*.696,1.59,-.284,.321,1.042,.636,c,base,.202*s,-.242);
   for(let j=0;j<5;j++)orb(s*.737,.629+.103*j,.714,.019,.019,.021,golden);
   ring(.738*s,1.169,.832,.114,.012,brass,base,0,0,0,14);
   orb(.738*s,1.169,.836,.029,.029,.029,golden)
  }
  cushion(x>0?-.228:.23,1.173,-.023,.671,.624,.26,x>0?0xe89b56:0xa03d3d,base,.148,-.31,x>0?.185:-.145);
  if(x<0&&z<0){
   // An abandoned open paperback and round spectacles.
   openBook(-.155,.903,.398,.836,.248);
   at(-.217,1.057,.463,.245,()=>{
    for(const s of sides){
     ring(s*.083,0,0,.069,.007,brass,base,PI/2,0,0,12);
     beam(s*.15,0,0,-s*.041,.009,-.095,.006,golden)
    }
    beam(-.024,0,0,.024,0,0,.007,brass)
   })
  }
  if(x>0&&z<0){
   const g=new T.PlaneGeometry(1,1,10,8),p=g.attributes.position;
   for(let j=0;j<=8;j++)for(let i=0;i<=10;i++){
    const u=i/10,v=j/8,xx=.24+.816*Math.sin(u*PI*.554),yy=1.449-.531*Math.max(0,1-u*2.8)**1.87-.926*Math.max(0,(u-.57)/.43)**1.9+.021*Math.cos(v*PI*5);
    p.setXYZ(j*11+i,xx,yy,.151+v*.62+.046*Math.cos(u*12));
    if(i===10)beam(xx,yy,.151+v*.62+.046*Math.cos(12),xx,yy-.108,.197+v*.62,.011,0xefce85)
   }
   g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xbe4c35,tartan);g.dispose()
  }
 });
 obstacle(x,z,1,2.114)
}
function velvetChair(x,z,a,c) {
 at(x,0,z,a,()=>{
  shadow(0,0,0,3.48,2.64);
  box(0,.421,0,1.596,.43,1.312,umber);
  box(0,.651,.085,1.641,.363,1.404,c);
  box(0,.524,.101,1.684,.041,1.422,golden);
  box(0,1.107,-.57,1.623,1.147,.369,c,base,0,-.139);
  orb(0,1.601,-.621,.81,.317,.175,c,flat,1);
  for(const s of sides){
   box(s*.743,.684,.061,.249,.748,1.432,c);
   cyl(s*.754,1.041,.074,.16,.16,1.496,c,base,12,PI/2);
   ring(.754*s,1.04,.837,.109,.023,golden,base,0,0,0,18);
   for(const f of sides)cyl(s*.591,.172,.47*f,.087,.1,.344,walnut,base,8)
  }
  for(let j=-1;j<=1;j++)orb(j*.33,1.325,-.412,.041,.045,.064,golden);
  box(.154,1.091,-.227,.51,.511,.193,0xf9a051,base,.23,-.332,-.28);
  box(.156,1.138,-.118,.179,.179,.033,0xffd97d,base,.23,-.332,.496)
 });
 obstacle(x,z,1,1.71);
}
// A little tilt-top table between the reader's chair and the hearth.
function teaTable(){
 at(-2.65,0,-7.71,.26,()=>{
  shadow(0,.019,0,3.17,2.66);
  for(let j=0;j<3;j++)at(0,0,0,j*TAU/3,()=>{
   beam(0,.35,.046,0,.19,.47,.107,walnut,base,8,.077);
   beam(0,.19,.47,0,.081,.571,.077,walnut,base,8,.088);
   cyl(0,.071,.571,.086,.071,.109,brass,base,8)
  });
  for(const [y,h,r,q,c] of [[.34,.14,.144,.201,umber],[.43,.067,.141,.15,golden],[.57,.24,.19,.095,walnut],[.71,.079,.157,.199,brass],[.8,.12,.412,.139,walnut],[.847,.103,.777,.713,umber],[.899,.037,.881,.882,brass],[.937,.067,.91,.91,walnut]])
   cyl(0,y,0,r,q,h,c,base,y<.84?12:36);
  cyl(0,.969,0,.795,.803,.009,0x3e6456,base,36);
  for(const r of [.777,.819])ring(0,.974,0,r,.009,brass,base,PI/2,0,0,36)
 });
 obstacle(-2.65,-7.71,.9,.97)
}
function hearth(){
 teaTable();
 // A plain surround leaves the brass arch and the fire in focus.
 box(0,1.573,-11.163,5.567,3.159,1.587,0x6f3d38,stone);
 box(0,1.417,-10.405,3.871,2.239,.212,0x281524);
 box(0,1.115,-10.343,3.429,1.779,.15,0x170f1a);
 for(const s of sides){
  for(const [x,y,w,h,c] of [[2.355,1.524,.655,2.25,0x492431],[2.355,1.528,.485,1.864,0x814b38],[2.355,1.55,.338,1.644,0x512330],[2.355,1.55,.267,1.582,0x67322f]]){
   box(s*x,y,-10.124,w,h,.524-w*.296,c)
  }
  for(const y of [.495,.607,2.48,2.593]){
   box(2.371*s,y,-10.133,.794,.128,.533,y<.6||y>2.5?walnut:brass);
  }
  for(const h of [.902,2.192])box(2.353*s,h,-9.874,.15,.15,.058,brass,base,0,0,.785);
  box(1.819*s,1.465,-10.07,.398,2.08,.3,iron);
  box(1.62*s,.995,-9.88,.076,1.19,.064,brass);
  lamp(s*1.953,3.273,-10.44,.818,false);
 }
 const arc=[];
 for(let j=0;j<=24;j++){
  const x=3.24*j/24-1.62,y=1.57+.688*(1-(x/1.62)**2);
  arc.push([x,y]);
  if(j)beam(...arc[j-1],-9.88,x,y,-9.88,.061,brass,base,6,.062,true)
 }
 face([...arc,[1.62,2.505],[-1.62,2.505]],-9.92,iron);
 box(0,2.534,-9.929,4.037,.067,.105,brass);
 for(const [h,w,d,c] of [[.123,6.632,2.56,walnut],[.249,6.221,2.464,0x946455],[2.71,5.53,1.63,walnut],[2.839,5.64,1.693,umber],[2.989,5.836,1.818,brass],[3.123,6.141,2.141,walnut]])
  box(0,h,-10.725,w,.195,d,c);
 for(let j=-9;j<=9;j++)box(j*.285,2.799,-9.85,.145,.23,.143,0x854e38);
 box(0,.343,-9.652,4.913,.076,1.101,0x462634);
 wall(0,-10.951,6.225,2.675,3.19);
 for(let i=0;i<4;i++)beam(-1.727,.473+i*.098,-9.78+i*.05,1.727,.468+i*.083,-9.721-i*.044,.142,0x46182a,base,9);
 box(0,.71,-9.467,3.821,.09,.113,iron);
 for(let i=-6;i<=6;i++)beam(i*.31,.395,-9.496,i*.31,.76,-9.445,.032,iron,base,6);
 for(const s of sides){
  cyl(s*1.792,.728,-9.461,.037,.084,.751,iron);
  orb(s*1.792,1.122,-9.461,.097,.114,.097,golden)
 }
 // The little oak mantel clock has stopped just shy of bedtime.
 box(0,3.302,-10.262,1.044,.151,.492,umber);
 box(0,3.432,-10.304,.739,.22,.433,walnut);
 cyl(0,3.654,-10.276,.385,.385,.38,walnut,base,32,PI/2);
 cyl(0,3.654,-10.066,.304,.304,.071,milk,base,32,PI/2);
 ring(0,3.654,-10.012,.322,.037,golden,base,0,0,0,32);
 for(let j=0;j<12;j++)at(0,3.654,-10.019,0,()=>box(0,.252,0,.021,.053,.018,walnut),1,0,j*PI/6);
 beam(0,3.654,-9.995,.129,3.803,-9.995,.015,ink);
 beam(0,3.654,-9.995,-.164,3.69,-9.995,.019,ink);
 orb(0,3.654,-9.976,.035,.035,.029,brass)
}
// The picture rail encloses a softly mottled plaster band. Painted washes
// suggest pools of lamplight without adding lights to the room.
function panelling(){
 return mat({map:dormCanvas(448,704,.5,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,0,h);
  for(const [v,col] of [[0,'#111831'],[.22,'#10273a'],[.4,'#234453'],[.68,'#284950'],[.78,'#233645'],[.81,'#4e2b2b'],[1,'#221422']])f.addColorStop(v,col);
  c.fillStyle=f;c.fillRect(0,0,w,h);
  for(const x of [0,w]){
   wash(c,x,471,208,238,'#e0873e74');wash(c,x,486,108,147,'#ffc36c91');
   wash(c,x,323,59,298,'#170d2484')
  }
  wash(c,209,289,202,186,'#70bbd630');
  wash(c,217,566,246,148,'#2d1c2cc7');
  for(let i=0;i<280;i++)wash(c,(i*77.1)%w,(i*i*13.24)%h,19,23,i%2?'#e7cc9811':'#190a2b13');
  const panel=w/6;
  for(let i=0;i<6;i++){
   const x=i*panel,y=h-122;
   c.fillStyle='#48232b';c.fillRect(x,y,panel,122);
   c.fillStyle='#683630';c.fillRect(x+1,y+2,panel-4,117);
   const f=c.createLinearGradient(0,y,0,h);
   f.addColorStop(0,'#311923');f.addColorStop(.71,'#52252a');f.addColorStop(1,'#301925');
   c.fillStyle=f;c.fillRect(x+7,y+12,panel-16,95);
   for(const [d,col] of [[6,'#a05a36'],[11,'#6e3430'],[14,'#79472d']]){
    c.lineWidth=1.4;c.strokeStyle=col;c.strokeRect(x+d,y+d+4,panel-2*d-2,111-d*2)
   }
   for(let j=0;j<24;j++)c.fillRect(x+(j*18.4)%panel,y+11+(j*4.86)%24,.55,77)
  }
 })})
}
function oakKnee(s,z){
 // Carved timber springing from the picture rail.
 at(0,0,z,0,()=>{
  const edge=[];
  for(let j=0;j<=15;j++){
   const a=PI*j/30;
   edge.push([s*(4.03+4.199*Math.cos(a)),4.411+4.217*Math.sin(a)])
  }
  // Constrain the upper curve to the diagonal brace.
  for(let j=1;j<=15;j++){
   const [x,y]=edge[j-1],[u,v]=edge[j];
   beam(x,y,.045,u,v,.045,.109,walnut,base,6,.109,true);
   beam(x,y,.144,u,v,.144,.022,0xc58a4f,base,4,.022,true)
  }
  face([[s*8.227,4.4],[s*8.227,6.937],[s*4.03,8.903],...edge.slice().reverse()],0,walnut,dark);
  box(8.277*s,4.422,.012,.638,.198,.498,walnut);
  box(8.277*s,4.311,.012,.48,.064,.429,brass)
 })
}
function readingLight(x,y,z,s){
 at(x,y,z,0,()=>{
  cyl(0,.049,0,.213,.241,.091,walnut);
  cyl(0,.114,0,.202,.224,.037,brass);
  cyl(0,.319,0,.064,.075,.386,brass);
  orb(0,.229,0,.137,.156,.137,0x275f5d,base,1);
  cyl(0,.659,0,.231,.409,.467,0xffdf9e,unlit,14,0,PI/14);
  cyl(0,.529,0,.363,.408,.19,0xffc26d,unlit,14,0,PI/14);
  for(let i=0;i<14;i++){
   const a=TAU*i/14+PI/14,u=Math.sin(a),v=Math.cos(a);
   beam(.238*u,.889,.238*v,.415*u,.431,.415*v,.009,0xffb466,unlit,4)
  }
  for(const [h,r] of [[.89,.235],[.433,.414]])cyl(0,h,0,r,r,.031,brass,base,14,0,PI/14);
  orb(0,.938,0,.052,.074,.052,golden);
  glow(0,.619,0,2.71,0xffb34d,.59)
 },s)
}
function amberDrop(x,y,z,length,s){
 at(x,y,z,0,()=>{
  beam(0,.65,0,0,length/s,0,.021,brass,base,5);
  const turns=[
   [.781,.044,.067,.116,brass],[.661,.201,.053,.174,walnut],
   [.477,.268,.174,.421,0x244447],[.334,.062,.435,.436,golden],
   [.223,.18,.421,.483,0xffaf4a],[-.037,.379,.482,.396,0xffdf92],
   [-.304,.171,.397,.201,0xffc273],[-.415,.066,.218,.185,golden],
   [-.488,.096,.169,.043,0x245053]
  ];
  for(const [v,h,r,q,c] of turns)cyl(0,v,0,r,q,h,c,v<.3&&v>-.39?unlit:base,10);
  for(let j=0;j<10;j++)at(0,0,0,j*PI/5,()=>{
   beam(0,.317,.423,0,.138,.489,.019,brass,base,4,.019,true);
   beam(0,.138,.489,0,-.231,.401,.019,brass,base,4,.019,true);
   beam(0,-.231,.401,0,-.393,.205,.019,brass,base,4,.019,true);
   if(j%2===0)box(0,.099,.476,.077,.077,.024,0xb86c35,base,0,.134,PI/4)
  });
  orb(0,-.61,0,.068,.103,.068,gleam,unlit,1);
  glow(0,-.094,.33,3.71,0xffa140,.456)
 },s)
}
function welcomeMat(){
 at(0,.016,8.119,0,()=>{
  box(0,0,0,4.421,.017,2.753,0x4e2337);
  box(0,.009,0,4.331,.012,2.669,0x285857);
  box(0,.017,0,3.968,.013,2.312,0x1d4346);
  for(const s of sides){
   box(2.049*s,.022,0,.024,.008,2.472,0xcc8a52);
   box(0,.022,1.227*s,4.097,.008,.024,0xcc8a52);
   for(let j=-4;j<=4;j++)box(j*.412,.03,1.036*s,.089,.005,.086,0xbc844e,base,.78);
   for(let j=-13;j<=13;j++)box(s*2.244,-.004,j*.095,.183,.006,.031,0xb5774b)
  }
 })
}
function sleepRoom(api) {
 const fabrics=[[0xb24855,0x85354b,'緋莓'],[0x307779,0x1b4e68,'孔雀青'],[0x734895,0x483361,'紫丁香'],[0xc46929,0x994527,'紅茶']];
 let textile=api.get('linen',0),moonOn=api.get('dream',false),fire=api.get('coals',0);
 const {dye,tartan}=blankets(),pages=binding();
 const velour=mat({color:fabrics[textile][0],map:dye,side:T.DoubleSide}),silk=mat({color:fabrics[textile][1]});
 // Every canopy answers the swatch book. Companion fabrics dye to the
 // complementary shade, preserving each bed's individual palette.
 const lining=[0x4f7667,0x9a5360,0x5f7696,0x4d6d82];
 const quilt=mat({map:dye,color:lining[textile],side:T.DoubleSide});
 const night=moonPainting(),boards=floorBoards(),rug=circularRug(),plaster=panelling();
 const blues=basicMap(dormCanvas(768,768,2/3,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#161728');g.addColorStop(.45,'#1b344c');g.addColorStop(1,'#1d1e34');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<154;i++)compassStar(ctx,rand(0,w),rand(0,h),rand(1,3),4,'#fcd498');
  for(let i=0;i<6;i++){
   const x=rand(0,w*.8),y=rand(0,h*.8);ctx.strokeStyle='#f7bc783e';ctx.lineWidth=2;ctx.beginPath();
   for(let j=0;j<7;j++){
    const a=x+rand(0,200),b=y+rand(0,220);ctx.lineTo(a,b);
   }
   ctx.stroke()
  }
 }));
 batch('暖爐與月窗',()=>{
  plane(0,0,0,18,24,0xffffff,boards,0,-PI/2);
  box(0,11.36,0,18,.35,24,0x263249);
  box(0,11.095,0,.542,.43,24,walnut);
  disk(0,.018,-2.25,5.043,rug,-PI/2);
  for(const s of sides){
   wall(8.98*s,0,.44,24,13);wall(0,s*12.18,18.32,.54,13);
   for(const z of [-9,-3,3,9])plane(8.764*s,5.67,z,6.006,11.35,0xffffff,plaster,-s*PI/2);
   for(const x of [-6,0,6])plane(x,5.67,11.906*s,6.006,11.35,0xffffff,plaster,s>0?PI:0);
   for(const y of [.154,2.02,4.57,7.16]){
    box(8.625*s,y,0,.289,.21,24,walnut);
    box(0,y,s*11.775,17.65,.21,.304,walnut);
    box(8.462*s,y+.033,0,.043,.045,24,brass);
    box(0,y+.033,s*11.604,17.65,.045,.042,brass)
   }
   const theta=.427;
   for(const z of [-6,6])at(s*4.462,9.164,z,0,()=>plane(0,0,0,9.799,12.098,0xffffff,blues,0,PI/2),1,0,-s*theta);
   for(const z of [-11.52,-6,0,6,11.52]){
    box(8.432*s,3.584,z,.481,7.457,.436,walnut);
    beam(8.538*s,6.94,z,0,10.967,z,.26,walnut,base,8);
    beam(8.588*s,6.64,z,0,10.659,z,.064,brass);
    oakKnee(s,z);
    box(4.196*s,8.642,z,.295,.45,.282,umber);
    for(const h of [.483,2.89,4.659,6.88])box(8.432*s,h,z,.564,.145,.551,brass);
    if(z!==0 && Math.abs(z)<10)box(8.167*s,2.789,z,.33,.89,.472,umber);
   }
   for(const z of [-9,-3,3,9]){
    if(Math.abs(z)>6)garland(s*5.63,7.86,z-3,s*5.63,7.86,z+3,1.42,14);
    const ux=s*6.682;
    if(Math.abs(z)<5){
     at(s*8.463,0,z,-s*PI/2,()=>{
      roundGlass(0,2.789,.123,.77,night);
      garland(-2.89,6.966,0,2.89,6.966,0,1.44,27,true);
      if(s*z<0)foliage(1.169,4.057,1.13,.804,true);
      else bundle(-.989,4.033,1.23,.651,3)
     });
     at(ux,0,z,-s*PI/2,()=>canopy({velour,silk,quilt,tartan,style:(s>0?2:0)+(z>0?1:0)}));
     wall(ux,z,3.727,2.993,4.047)
    }else windowDesk(s,z,night)
   }
   for(const z of [-5.13,5.16]){
    at(7.026*s,.114,z,-s*PI/2,()=>stacks(1.075,1.75,3));
    readingLight(7.026*s,1.92,z,1.17);wall(7.03*s,z,1,1.153,3.1)
   }
   for(const z of [-6,0,6]){
    garland(s*8.2,6.968,z,0,7.62,z,1.344,14);
    amberDrop(4.106*s,5.572,z,3.223,.796);
   }
   trunk(4.29*s,3.02,-s*PI/2,pages);wall(4.29*s,3.02,1.02,1.97,1.224);
   if(s<0)shoes(-4.434,4.502,-.104);
   else shoes(4.951,1.405,-1.342);
   for(const z of [-1.085,1.014]){bundle(6.379*s,.02,z,.771,4);obstacle(6.379*s,z,.381,.62)}
   for(const z of [-10.584,10.605]){
    at(6.486*s,.091,z,z>0?PI:0,()=>stacks(3.297,4.923,8));wall(6.49*s,z,3.479,.91,5.492);
    at(6.45*s,5.198,z,z>0?PI:0,()=>{
     for(let j=-1;j<=1;j++)box(0,.084+j*.092,0,3.704+.115*j,.095,1.15+.09*j,j===0?brass:walnut);
     foliage(.334*s,.194,0,.726,true);
     bundle(-1.024*s,.19,0,.684,3)
    });
    foliage(4.349*s,0,z*.946,1.432,true);obstacle(4.349*s,z*.946,.704,2.51)
   }
   wingChair(s*4.626,-7.88,-.49*s,s>0?0x356163:0x577254,tartan);
   wingChair(s*3.564,9.767,PI+s*.569,s<0?0x9d4146:0x67384a,tartan);
   box(3.751*s,5.61,-11.411,.333,11.227,.417,umber);
   box(3.751*s,5.61,11.411,.333,11.227,.417,umber);
   beam(s*3.776,3.496,-11.359,s*8.354,7.531,-11.466,.161,walnut);
   flag(5.964*s,8.244,-11.02,1.04)
  }
  door(0,11.372,1.325);wall(0,11.419,4.994,.744,5.051);roundGlass(0,6.727,-11.296,3.296,night);
  at(0,7.312,11.501,PI,()=>roundGlass(0,0,0,2.162,night));
  for(const z of [0,5.773])amberDrop(0,7.385,z,3.628,1.113);
  welcomeMat();
  hearth();
  for(const s of sides){
   tuft(3.39*s,.761,-5.062,1.033,s===1?0x97595a:0x963f53);obstacle(3.39*s,-5.062,1.015,1.11)
  }
  bundle(-1.062,3.242,-10.417,.58,4);foliage(.897,3.242,-10.34,.448,true);
 });
 api.portal(0,11.015,'campus',1.78);
 api.action({x:4.307,z:3.01,y:1.341,r:2.59,label:'翻閱織色書',run:swapLinen});
 api.action({x:-4.307,z:3.01,y:1.341,r:2.59,label:'翻閱織色書',run:swapLinen});
 function swapLinen(){
  textile=(textile+1)%fabrics.length;api.set('linen',textile);
  const [a,b,name]=fabrics[textile];velour.color.set(a);silk.color.set(b);quilt.color.set(lining[textile]);
  for(const x of [-5.132,5.132])for(const z of [-3,3])api.burst(x,1.845,z,a);
  api.say('床幔染上了'+name+'色。')
 }
 point(-.3,5.103,2.871,0xffac55,23,15);point(0,5.72,-6.679,0x829dff,27,13);
 const flameColors=[[0xff5b0d,0xffc044,0xfff293,'橘焰'],[0x2189ff,0x64fbcd,0xe6fff2,'海焰'],[0xad42ff,0xeb6cac,0xffe8cf,'薔薇焰']];
 const dust=glints(290,0xffc86a,.21);
 const embers=glints(80,0xff8941,.19,true),coals=point(0,1.593,-8.87,0xff8c20,31,11);
 // Each flame has a narrow, curved profile. Its three layers are part
 // of one mesh, swaying in the same draught but burning at different rates.
 const plume=glow(0,1.451,-9.36,7.2,0xff8722,.78);
 const tones=[new T.Color(),new T.Color(),new T.Color()];
 const fireGeometry=new T.BufferGeometry(),tips=[],faces=[],kind=[];
 for(let i=0;i<12;i++){
  const z=-10.09+rand(-.047,.042);
  for(let k=0;k<3;k++){
   const rings=7,slices=6;
   for(let j=0;j<=rings;j++)for(let q=0;q<slices;q++){
    const a=q*TAU/slices,v=j/rings;
    const w=(.247-.058*k)*(1-v)*(.697+Math.sin(Math.pow(v,.72)*PI)*.75);
    const n=tips.length/3,next=q===slices-1?n-slices+1:n+1;
    tips.push(-1.323+i*.241+w*Math.cos(a),v,z+k*.074+.53*w*Math.sin(a));
    kind.push(i*3.973,k);
    if(j<rings)faces.push(n,n+slices,next,next,n+slices,next+slices)
   }
  }
 }
 fireGeometry.setAttribute('position',new T.Float32BufferAttribute(tips,3));
 fireGeometry.setAttribute('kind',new T.Float32BufferAttribute(kind,2));fireGeometry.setIndex(faces);
 fireGeometry.boundingSphere=new T.Sphere(V(0,1.45,-9.9),2.3);
 const firelight=new T.Mesh(fireGeometry,new T.ShaderMaterial({
  uniforms:{t:clockUniform,tones:{value:tones}},side:T.DoubleSide,
  vertexShader:`
   attribute vec2 kind;
   uniform float t;uniform vec3 tones[3];varying vec3 tint;
   void main(){
    float h=position.y,phase=kind.x;
    float sway=sin(t*3.3+phase*.34+.6)+.52*cos(6.8*t+phase*.18);
    float f=.98+.26*sin(t*5.14+phase)+.2*cos(t*8.14+phase*1.41);
    vec3 p=position;
    p.y=.705+h*(1.15-.36*kind.y)*f;
    p.x+=h*(.097*sin(h*6.2+t*4.9+phase)+.16*sway);
    p.z+=.051*h*cos(3.*t+phase);
    tint=mix(tones[int(kind.y)],tones[2],.38*(1.-h))*(1.24-.51*h);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 tint;
   void main(){
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 }));
 firelight.name='暖爐・松果火苗';scene.add(firelight);
 function tendFire(){
  const colors=flameColors[fire];tones.forEach((m,i)=>m.set(colors[i]));
  coals.color.set(colors[0]);plume.material.color.set(colors[0]);embers.dots.material.color.set(colors[1])
 }
 tendFire();
 api.action({x:0,y:1.36,z:-9.21,r:2.729,label:'添一顆魔法松果',run(){
  fire=(fire+1)%3;api.set('coals',fire);tendFire();
  api.burst(0,1.527,-9.301,flameColors[fire][1]);api.say('松果劈啪作響，'+flameColors[fire][3]+'沿著木柴竄起。')
 }});
 api.tick(t=>{
  coals.intensity=26+3.5*Math.sin(t*5.6)+2.2*Math.cos(t*9);
  for(let i=0;i<80;i++){
   const a=((t*(.23+(i%13)*.019)+i*.319)%1);
   embers.position.setXYZ(i,1.681*Math.cos(i*4.834+a*1.12),.69+a*2.843,-9.615+.548*a+.293*Math.sin(i))
  }
  embers.position.needsUpdate=true;
  for(let i=0;i<dust.position.count;i++)dust.position.setXYZ(i,7.64*Math.sin(i*12.976+Math.sin(.42*t)*.117),.28+6.17*((i*.632+t*.023)%1),9.611*Math.cos(i*32.787+.074*Math.sin(.58*t)));
  dust.position.needsUpdate=true
 });
 starLoom(api,moonOn);petKitten(api)
}

function starLoom(api,awakened) {
 const x=3.39,z=-5.062;
 batch('織夢儀',()=>{
  cyl(x,.871,z,.596,.756,.141,brass);
  cyl(x,1.063,z,.204,.303,.299,umber);
  cyl(x,1.227,z,.451,.261,.156,golden);
  for(const a of [-.714,.714,0])ring(x,1.986,z,.762,.027,gleam,base,a,a)
  orb(x,1.986,z,.343,.343,.343,0x8ccfff,unlit,1)
 });
 obstacle(x,z,.798,2.76);
 const core=glow(x,1.987,z+.382,2.462,0x557cff,.873);
 const blaze=glints(449,0x93e3ff,.229,true),sky=glints(236,0xda89ff,.586);
 const planets=[];
 for(let i=0;i<7;i++){
  const radius=rand(.246,.69);
  const ball=batch('夢行星',()=>{
   orb(0,0,0,radius,radius,radius,[0xffa46c,0xe163a2,0x49d3d7,0x77abf4,0xdd90ff,0xf36e59,0xffd377][i],unlit,1);
   if(i%2===0){
    ring(0,0,0,radius*1.42,.031,lightGold,unlit,1.068,.49);
    ring(0,0,0,radius*1.77,.016,lightGold,unlit,1.068,.49)
   }else for(let j=0;j<5;j++)orb(radius*Math.sin(j*1.4),radius*Math.cos(j*1.4),0,.138,.112,.114,milk)
  },scene,false);
  planets.push(ball)
 }
 let power=awakened?1:0;
 api.action({x,y:2.39,z,r:2.854,label:()=>awakened?'收起夢境':'展開織夢儀',run(){
  awakened=!awakened;api.set('dream',awakened);api.burst(x,1.976,z,0x91e9ff);
  if(awakened)api.stamp('袖珍星系');
  api.say(awakened?'抬頭看看，今晚你和七顆行星共用一間房。':'星星都睡回水晶球裡了。')
 }});
 api.tick((t,dt)=>{
  power+=clamp((awakened?1:0)-power,-dt*.99,dt*.77);
  const eased=power*power*(3-2*power);
  core.material.opacity=.65+.128*Math.sin(t*3.71)+.18*power;
  for(const obj of [...planets,blaze.dots,sky.dots])obj.visible=power>.001;
  if(power<=.001)return;
  planets.forEach((o,i)=>{
   const a=i*TAU/7+t*.163;
   o.position.set(x+(4.91*Math.sin(a)-x)*eased,1.986+(2.916+.796*Math.sin(a*3.06))*eased,z+(6.491*Math.cos(a)-z)*eased);
   o.scale.setScalar(eased);o.rotation.y=t*.39+i*.8
  });
  for(const [j,part] of [blaze,sky].entries()){
   part.dots.material.opacity=(j?.79:1)*eased;
   for(let i=0;i<part.position.count;i++){
    const f=i/(part.position.count-1),a=t*.31+f*15.35+.254*Math.cos(i*43.31);
    const w=(5.38+.74*Math.sin(i*3.097))*Math.sqrt(f);
    part.position.setXYZ(i,x+(w*Math.sin(a)-x)*eased,1.985+(.99+f*3.87+.53*Math.sin(4*a)+.33*Math.sin(i*1.333))*eased,z+(w*1.38*Math.cos(a)-z)*eased)
   }
   part.position.needsUpdate=true
  }
 })
}
function petKitten(api){
 const seat=V(-3.39,.8,-5.062),target=V(),follower=seat.clone();
 const {root:cat,pose}=makeMian();
 scene.add(cat);cat.position.copy(seat);cat.scale.setScalar(1.72);
 const shade=batch('綿綿的影子',()=>shadow(0,0,0,1.72,1.63),scene,false);
 shade.position.copy(seat);
 let airborne=false,progress=0,landing=-50;
 api.action({x:seat.x,y:1.94,z:seat.z,r:2.781,label:()=>airborne?'讓綿綿回去打盹':'摸摸翼貓綿綿',run(){
  airborne=!airborne;api.burst(...cat.position.toArray(),0xffbc9f);
  api.say(airborne?'綿綿伸了個懶腰，決定陪你逛宿舍。':'綿綿飛回軟墊上，尾巴輕輕晃了兩下。')
 }});
 api.tick((t,dt,p)=>{
  const previous=progress;
  progress+=clamp((airborne?1:0)-progress,-dt*.93,dt*.81);
  if(previous>0&&progress===0)landing=t;
  // Keep tracking the destination independently, even during the stretch.
  // Blending back into the seat every frame would make takeoff depend on FPS.
  const f=T.MathUtils.smoothstep(progress,.30,1);
  // Hover over the cushion while a visitor is facing it up close. Move
  // out to the visitor's shoulder as soon as they leave the alcove.
  const follow=first?T.MathUtils.smoothstep(Math.hypot(p.x-seat.x,p.z-seat.z),2.8,4.4):1;
  shade.scale.setScalar(1-f*(.32+.51*follow));
  shade.visible=f*follow<.87;
  target.set(clamp(p.x-1.342,-4.76,4.1),2.061+.177*Math.sin(t*2.311),clamp(p.z-.905,-8.35,8.855));
  if(follow<1){
   target.lerp(seat,1-follow);
   target.y+=(1-follow)*(.396+.096*Math.sin(t*2.311))
  }
  follower.lerp(target,1-Math.exp(-dt*5));
  cat.position.lerpVectors(seat,follower,f);
  cat.position.y+=(.14+.17*follow)*Math.sin(PI*f)+f*.043*Math.sin(t*12.26-1.34);
  const angle=Math.atan2(p.x-cat.position.x,p.z-cat.position.z)-cat.rotation.y;
  cat.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*4.7));
  pose(t,f,progress,t-landing)
 })
}
registerZone({
 id:'dorm',name:'星絨宿舍',spawn:[0,4.333,0,-.027],paths:[[0,0,17.6,23.6]],outdoor:false,
 viewpoints:{get mian(){return camera.aspect<.88?[-2.89,-2.365,-.183,.041]:[-2.94,-2.791,-.196,.047]}},
 fog:[0x693e52,.012],light:[0xffece4,1.876,0xceadce,0xffd386,1.08],build:sleepRoom
});

// Solstice refectory. A conservatory grows out of a carved limestone cloister.
const jade=0x315849,darkJade=0x183638,claret=0x862b3c,ginger=0xd48234;
const oak=0x613526,oakEdge=0x91543b,patina=0x926335,honey=0xe4a358,frosting=0xffebc3;
let feastPhone=false;
function oakTrim(points,r,color,steps=10,sides=5,m=base){
 const line=new T.CatmullRomCurve3(points.map(p=>V(...p)));line.arcLengthDivisions=24;
 const geo=new T.TubeGeometry(line,feastPhone?Math.max(3,Math.floor(steps*.73)):steps,r,feastPhone?4:sides,false);
 b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),color,m);geo.dispose()
}
function feastPaint(n,draw){
 const res=feastPhone?n/2:n;
 return paint(res,res,c=>{c.scale(res/n,res/n);draw(c,n)})
}
function oldParquet(){
 const tex=feastPaint(1024,(c,n)=>{
  c.fillStyle='#321d21';c.fillRect(0,0,n,n);
  const colors=['#925239','#824536','#814737','#99583e','#844838','#935037'];
  for(let col=0;col<8;col++){
   c.save();c.translate(col*128,0);
   if(col%2){c.translate(128,0);c.scale(-1,1)}
   c.transform(1,.782,0,1,0,0);
   for(let j=-2;j<16;j++){
    const y=j*64;
    c.fillStyle=pick(colors);c.fillRect(1,y+1,126,62);
    c.fillStyle='#ffd6926b';c.fillRect(2,y+1,124,1.9);c.fillRect(1,y+4,1,59);
    c.fillStyle='#180f17a1';c.fillRect(2,y+60,124,2.5);
    for(let i=0;i<32;i++){
     const x=rand(2,98),v=y+rand(5,59);
     c.strokeStyle=i%2?'#3713113b':'#e89b612d';c.lineWidth=rand(.46,1.4);
     c.beginPath();c.moveTo(x,v);c.quadraticCurveTo(87,v+rand(-5,5),rand(110,126),v);c.stroke()
    }
   }
   c.restore()
  }
 });
 return new T.MeshPhongMaterial({map:tex,vertexColors:true,shininess:18,specular:0x4b3527})
}
function runnerCloth(){
 const tex=feastPaint(1024,(c,n)=>{
  const g=c.createLinearGradient(0,0,n,0);
  for(const [x,k] of [[0,'#441d2c'],[.11,'#762536'],[.42,'#963a43'],[.74,'#853139'],[1,'#512031']])g.addColorStop(x,k);
  c.fillStyle=g;c.fillRect(0,0,n,n);
  for(const s of sides){
   c.save();if(s<0){c.translate(n,0);c.scale(-1,1)}
   c.fillStyle='#4a3736';c.fillRect(35,0,86,n);
   for(const [x,w] of [[9,5],[28,3],[35,4],[117,5],[133,2],[165,2]]){
    c.fillStyle=x===165?'#bd5f51':'#d59452';c.fillRect(x,0,w,n)
   }
   for(let i=0;i<8;i++){
    const v=i*128+63;
    c.strokeStyle='#d2a067';c.lineWidth=2;c.beginPath();c.moveTo(77,v-64);c.lineTo(77,v+64);c.stroke();
    for(let k=0;k<4;k++){
     c.fillStyle=k%2?'#996246':'#bc884d';c.beginPath();
     c.ellipse(77+(k%2?-11:11),v-49+k*27,6,16,k%2?-.67:.67,0,TAU);c.fill()
    }
    compassStar(c,77,v+45,12,4,'#e1b574')
   }
   c.restore()
  }
  for(let i=0;i<7;i++)for(let j=0;j<8;j++)compassStar(c,211+i*99+(j%2)*37,64+128*j,i%2?5:9,4,'#f6936b42');
  for(let i=0;i<n;i+=4){c.fillStyle='#33102625';c.fillRect(0,i,n,1);c.fillStyle='#ffe89919';c.fillRect(i,0,1,n)}
 });
 return mat({map:tex})
}
// Fixed mullions are solid. Only the tied-back velvet folds are fabric.
function stainedPane(x,z,w,top,a) {
 at(x,0,z,a,()=>{
  const bottom=1.387,h=top-.419,y=bottom+h/2,r=w/2;
  // Open the actual frame, including the jambs seen at a grazing angle.
  for(const s of sides){
   box(s*(r+.079),y,0,.179,h+.309,.204,walnut);
   box(0,y+s*(h/2+.07),0,w+.35,.163,.204,walnut)
  }
  const lit=h+bottom;
  for(const s of sides){
   box(s*r,y,.18,.167,h+.172,.156,oak);
   for(let j=0;j<2;j++)box(s*(.246+.487*j)*r,y,.17,.054,h,.073,0x362831);
   box(.5*r*s,y,.206,.115,h,.141,oak);
   for(let i=0;i<2;i++){
    const u=s*(.25+.5*i)*r;
    for(const k of sides)beam(u-k*w*.119,lit-1.52,.171,u,lit-.439,.171,.038,oak,base,5,.038,true)
   }
   const vals=[[0,.143,1],[.35,.125,.93],[.57,.074,.74],[.65,.041,.32],[.705,.046,.4],[1,.129,.8]];
   for(let j=0;j<4;j++){
    const path=vals.map(([t,f,q])=>[s*(r+.112-(j+.3)*w*f*.306),lit-h*t,.34+q*(j%2?.07:.184)]);
    oakTrim(path,.148,j%2?0x632332:claret,11,6);
    if(j===3)oakTrim(path.map(([x,y,z])=>[x-.107*s,y,z+.096]),.019,honey,11,4)
   }
   box((r-.06)*s,lit-h*.65,.518,.448,.143,.163,patina);
   beam((r-.189)*s,lit-h*.65,.625,(r-.282)*s,lit-h*.65-.473,.65,.022,honey,base,5);
   cyl((r-.282)*s,lit-h*.65-.527,.65,.048,.093,.192,honey,base,6)
  }
  for(const v of [bottom+h*.326,bottom+h*.63,lit-1.523,lit-.389])box(0,v,.197,w,.081,.109,oak);
  box(0,y,.228,.114,h,.087,walnut);
  box(0,bottom-.08,.19,w+.203,.173,.831,oakEdge);
  box(0,bottom-.201,.17,w+.151,.102,.684,oak);
  box(0,lit+.06,.211,w+.211,.247,.454,oak);
  box(0,lit-.076,.42,w+.232,.052,.086,patina);
  for(let j=-2;j<=2;j++){
   const u=j*w/5;
   face([[u-w*.101,lit-.08],[u+w*.101,lit-.08],[u+w*.101,lit-.336],[u,lit-.584],[u-w*.101,lit-.336]],.292,claret,dark);
   box(u,lit-.376,.305,.084,.084,.041,honey,base,0,0,PI/4)
  }
 })
}
// Extend only the straight shafts. All timberwork above the capitals
// moves as a unit, including the barrel vault and the two end roundels.
const columnLift=3.6,roundelY=12.08+columnLift,gableTop=20.34+columnLift;
const springY=8.462+columnLift,arcHeight=11.342;
const rafterHeight=x=>springY+arcHeight*Math.sqrt(Math.max(0,1-(x/12.767)**2));
function upright(x,y,z,w,h,d,c){
 box(x,y+columnLift*.5,z,w,h+columnLift,d,c)
}
function vault(z){
 const path=[];
 for(let j=0;j<=24;j++){
  const a=j*PI/24;
  path.push([12.767*Math.cos(a),springY+arcHeight*Math.sin(a),z])
 }
 oakTrim(path,.328,oak,27,8);
 oakTrim(path.map(([x,y,z])=>[x*.989,y-.242,z]),.102,oakEdge,27);
 for(const s of sides){
  const x=9.591*s;
  obstacle(x,z,.638,9+columnLift);shadow(x,.008,z,2.483);
  upright(x,4.431,z,.746,8.862,.742,oak);
  for(const q of sides){
   upright(x+.31*s,4.753,z+q*.372,.125,7.743,.096,oakEdge);
   upright(x-.33*s,4.753,z+q*.368,.112,7.743,.117,oakEdge)
  }
  for(const [y,w,d,c] of [[.15,1.121,.29,walnut],[.664,.988,.751,darkJade],[1.086,1.016,.114,oakEdge],[1.192,.917,.068,patina]]){
   box(x,y,z,w,d,w,c)
  }
  for(const [y,w,d,c] of [[6.116,.914,.143,oakEdge],[6.26,.939,.086,patina],[7.987,.93,.213,oakEdge],[8.194,1.074,.219,walnut],[8.378,1.217,.157,oakEdge]]){
   box(x,y+columnLift,z,w,d,w,c)
  }
  const arc=[[9.57,5.731],[9.27,8.49],[8.12,11.83],[6.18,14.65],[3.48,16.82],[0,18.71]];
  const rib=(dy,dz)=>arc.map(([u,y])=>[u*s,y+columnLift+dy,z+dz]);
  oakTrim(rib(0,0),.294,oak,16,7);
  oakTrim(rib(-.259,.014),.091,oakEdge,16);
  oakTrim(rib(-.284,.091),.037,patina,16);
  for(const [u,y] of [[3.48,16.82],[6.18,14.65],[8.12,11.83],[9.593,8.469]]){
   const Y=rafterHeight(u),low=y+columnLift;
   box(u*s,(low+Y)*.5,z,.174,Y-low,.249,oak)
  }
  beam(x,8.5+columnLift,z,4.236*s,rafterHeight(4.236),z,.139,oak,base,6,.139,true);
  beam(x,7.978+columnLift,z,9.907*s,8.902+columnLift,z,.173,oakEdge,base,6,.18,true)
 }
}
// The long windows and the high roundels share one outdoor scene. Match
// the openings to the plane of the frame so an oblique view stays clear.
function gableWall(s){
 const wall=new T.Shape();
 wall.moveTo(-13.17,-.12);wall.lineTo(-13.17,gableTop);wall.lineTo(13.17,gableTop);
 wall.lineTo(13.17,-.12);wall.closePath();
 const circle=new T.Path();circle.absarc(0,roundelY,3.16,0,TAU,false);wall.holes.push(circle);
 for(const side of sides){
  const a=6.42*side-2.36,b=a+4.72,window=new T.Path();
  window.moveTo(a,1.39);window.lineTo(b,1.39);window.lineTo(b,10.6+columnLift);
  window.lineTo(a,10.6+columnLift);window.closePath();wall.holes.push(window)
 }
 const panel=new T.ShapeGeometry(wall,40);
 b.emit(panel,matrix(0,0,s*19.054,1,1,1,0,s>0?PI:0,0),0x775b4d,stone,1/6,1/6);
 panel.dispose()
}
function conservatory(){
 const parquet=oldParquet(),rug=runnerCloth();
 const sky=basicMap(feastPaint(512,(c,n)=>{
  const wash=c.createLinearGradient(0,0,n,0);
  wash.addColorStop(0,'#345359');wash.addColorStop(.5,'#151f39');wash.addColorStop(1,'#345359');
  c.fillStyle=wash;c.fillRect(0,0,n,n);
  for(let j=0;j<14;j++){
   const x=rand(0,n),y=rand(0,n),r=rand(32,127),g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#3d897639');g.addColorStop(1,'#448e7800');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let j=0;j<213;j++){
   const x=rand(0,n),y=rand(0,n);
   if(j%23===0)compassStar(c,x,y,rand(3.4,6.2),4,'#ffc37f');
   else {c.fillStyle='#f9d9a79a';c.fillRect(x,y,1.3,1.3)}
  }
 }),{side:T.DoubleSide});
 const roof=new T.CylinderGeometry(1,1,1,32,1,true,-PI/2,PI);
 b.emit(roof,matrix(0,8.493+columnLift,0,13.064,40.472,11.718,-PI/2,0,0),0xffffff,sky,1,2);
 for(let i=0;i<=12;i++){
  const a=i*PI/12;
  const x=12.86*Math.cos(a),y=springY+11.483*Math.sin(a);
  beam(x,y,20.1,x,y,-20.1,.143,oak,base,7,.143,true)
 }
 box(0,-.25,0,26,.5,40,0x53302b);
 b.emit(unitPlane,matrix(0,.005,0,26,40,1,-PI/2,0,0),0xffffff,parquet,4,6);
 b.emit(unitPlane,matrix(0,.018,5.847,3.911,24.613,1,-PI/2,0,0),0xffffff,rug,1,6);
 for(const s of sides){
  box(12.9*s,.642,0,.284,1.512,38.64,0x6b5141,stone);
  box(12.9*s,8.364+columnLift,0,.356,.449,38.64,0x6b5141,stone);
  for(let j=-3;j<=3;j++)upright(12.9*s,4.77,j*6.44,.29,6.83,.589,oak);
  gableWall(s);
  wall(s*13,0,1.13,40.64,12+columnLift);wall(0,20*s,26.7,1.067,gableTop);
  box(0,.646,19.012*s,26.22,1.292,.245,oak);
  for(let i=-9;i<=9;i++)box(i*1.38,.66,18.884*s,1.237,.827,.098,darkJade);
  for(const y of [.186,1.198])box(0,y,18.81*s,26,.122,.149,oakEdge);
  for(const sign of sides)box(8.193*sign,11.78+columnLift,18.981*s,9.957,.144,.202,oakEdge);
  for(let j=0;j<6;j++){
   const z=(j-2.5)*6.44;
   stainedPane(12.794*s,z,5.876,7.197+columnLift,-s*PI/2);
   at(s*9.603,columnLift,z,-s*PI/2,()=>{
    for(const s of sides)oakTrim([[3.2*s,4.29,0],[3.06*s,5.96,0],[2.09*s,7.59,0],[0,8.27,0]],.202,oak,10,6)
   });
   box(12.491*s,.627,z,.428,1.254,6.441,oak);
   for(let k=-2;k<=2;k++){
    box(12.263*s,.637,z+1.27*k,.066,.912,1.082,darkJade);
    box(12.218*s,.654,z+1.27*k,.039,.733,.933,jade)
   }
   box(12.105*s,.184,z,.41,.283,6.44,walnut);
   if(j%2===0)foliage(12.028*s,0,z-1.33,.841,true);
   if(j%2===1)foliage(12.028*s,0,z+1.33,.769);
   wall(12.074*s,z,1.187,4.146,1.735)
  }
  for(const z of [-19.32,-12.88,-6.44,0,6.44,12.88,19.32]){
   upright(12.864*s,4.21,z,.496,8.631,.421,oak);
   box(9.19*s,2.936,z,.209,1.473,.414,walnut);
   beam(9.238*s,2.714,z,8.818*s,3.107,z,.062,patina);
   lamp(8.864*s,3.055,z,.823,false)
  }
  box(9.591*s,8.681+columnLift,0,1.174,.684,40.085,oak);
  for(const y of [8.361,8.954])box(9.591*s,y+columnLift,0,1.239,.09,40.18,oakEdge);
  for(const side of sides){
   stainedPane(6.42*s,18.998*side,4.733,9.64+columnLift,side>0?PI:0);
   for(const x of [3.657,9.226]){
    upright(s*x,5.389,side*18.985,.625,10.778,.64,oak);obstacle(s*x,18.985*side,.426,10.868+columnLift)
   }
   foliage(s*10.841,0,side*17.939,1.868,true);obstacle(s*10.841,side*17.939,.942,3.332)
  }
  at(0,roundelY,18.984*s,s>0?PI:0,()=>roundGlass(0,0,0,3.167))
 }
 for(let i=-3;i<=3;i++)vault(i*6.44);
 door(0,18.732,1.645);wall(0,19.203,5.765,1.002,5.472);
 door(0,-18.732,1.393,0);wall(0,-19.241,5.019,.875,4.726)
}
// The hall is set for four different suppers. All four use the same
// two lengths of woven linen and the same dark, turned beech chairs.
function diningLinen(){
 const tex=feastPaint(512,(c,n)=>{
  c.fillStyle='#f8f0db';c.fillRect(0,0,n,n);
  for(const s of sides){
   c.save();if(s<0){c.translate(n,0);c.scale(-1,1)}
   for(const [x,w] of [[11,5],[22,3],[31,11],[50,2],[112,1],[234,4]]){
    c.fillStyle=x<64?'#805757':'#84586750';c.fillRect(x,0,w,n);c.fillRect(0,x,n,w)
   }
   for(let i=0;i<n;i+=4){c.fillStyle='#67534a1e';c.fillRect(0,i,n,1);c.fillRect(i,0,1,n)}
   c.restore()
  }
 });
 return mat({map:tex})
}
function refectorySeat(x,z,side,col,low){
 shadow(x,.013,z,1.56);
 at(x,0,z,-side*PI/2,()=>{
  const w=.379;
  for(const s of sides){
   for(const d of sides)beam(.324*s,.064,d*.317,.271*s,.529,d*.286,.051,oak,base,6,.067,true);
   box(.309*s,.231,0,.051,.055,.614,oak);
   if(!low){
    beam(s*.294,.491,-.31,s*.297,1.244,-.419,.048,oak,base,7,.044);
    orb(.297*s,1.261,-.42,.054,.081,.054,patina)
   }
  }
  box(0,.501,0,w*2,.121,.741,oak);
  box(0,.568,0,.732,.036,.727,patina);
  box(0,.6,0,.725,.078,.696,col);
  if(!low){
   box(0,.832,-.364,.551,.059,.052,oak);
   const shape=[[-.286,1.07],[-.283,1.29],[-.147,1.266],[0,1.302],[.147,1.266],[.283,1.29],[.286,1.07],[0,1.119]];
   face(shape,-.452,oak,base,.086);
   for(const j of [-1,0,1])beam(j*.132,.827,-.363,j*.132,1.139,-.408,.029,oak,base,6,.036,true);
   box(0,1.194,-.458,.081,.081,.019,honey,base,0,0,PI/4)
  }
 })
}
function teacup(x,y,z,col,a=0,s=1){
 at(x,y,z,a,()=>{
  shadow(0,.002,0,.547);
  cyl(0,.016,0,.212,.126,.032,frosting,base,16);
  cyl(0,.04,0,.082,.087,.041,patina,base,10);
  cyl(0,.127,0,.152,.081,.159,col,base,13);
  cyl(0,.209,0,.153,.152,.022,frosting,base,13);
  cyl(0,.222,0,.154,.154,.008,honey,base,13);
  cyl(0,.226,0,.139,.134,.004,0x96391d,base,13);
  oakTrim([[.129,.191,0],[.196,.19,0],[.232,.153,0],[.195,.102,0],[.094,.091,0]],.019,frosting,8,4);
  for(let j=0;j<6;j++)at(0,.139,0,j*TAU/6,()=>box(0,0,.125,.035,.043,.009,honey,base,0,-.4,PI/4))
 },s)
}
function teapot(){
 const enamel=0xfaddaa,green=0x35574c;
 cyl(0,-.24,0,.177,.197,.053,green,base,16);
 orb(0,-.059,0,.361,.261,.36,enamel,base,1);
 cyl(0,.144,0,.196,.273,.104,green,base,20);
 cyl(0,.193,0,.243,.237,.026,honey,base,16);
 orb(0,.215,0,.231,.093,.231,enamel,base,1);
 orb(0,.312,0,.064,.057,.064,patina,base,1);
 oakTrim([[.262,.098,0],[.498,.223,0],[.575,.046,0],[.433,-.209,0],[.213,-.189,0]],.044,green);
 oakTrim([[.312,.113,0],[.465,.175,0],[.507,.036,0],[.421,-.124,0],[.281,-.158,0]],.016,honey,10,4);
 const nozzle=[[-.229,-.076,0],[-.442,.018,0],[-.483,.237,0],[-.573,.389,0],[-.69,.44,0]];
 for(let i=0;i<4;i++){
  const r=.134-i*.022;
  beam(...nozzle[i],...nozzle[i+1],r,enamel,base,10,r-.014);
  if(i>0)orb(...nozzle[i],r+.006,r+.017,r+.013,enamel,base,1)
 }
 beam(-.626,.411,0,-.694,.446,0,.063,honey,base,10,.074);
 for(let j=0;j<8;j++)at(0,-.035,0,j*PI/4,()=>{
  for(let i=0;i<5;i++)orb(.047*Math.sin(i*TAU/5),.047*Math.cos(i*TAU/5),.343,.038,.039,.017,claret);
  orb(0,0,.36,.027,.028,.017,honey);
  orb(.068,-.063,.318,.061,.027,.031,green)
 })
}
function afternoonTea(api){
 const kettle=batch('自斟紅茶壺',teapot,scene,false);
 const stream=batch('琥珀茶湯',()=>{
  cyl(0,.5,0,.856,.57,1,0xbb5c24,base,7);
  beam(0,.0,.53,0,1,.79,.086,0xffb85b,unlit,4,.141,true)
 },scene,false);
 const start=V(),to=V(),vertical=V(0,1,0);
 const cupY=1.392,cupX=4.68,z=9.618;
 api.tick(t=>{
  const j=.5+.5*Math.cos(t*1.091),a=.115+.697*j;
  const h=2.042+.079*Math.cos(t*2.25);
  kettle.position.set(5.494,h,z);kettle.rotation.z=a;
  const f=Math.min(1,Math.max(0,(j-.686)*9));
  stream.visible=f>0;
  if(!stream.visible)return;
  start.set(5.494-.694*Math.cos(a)-.446*Math.sin(a),h-.694*Math.sin(a)+.446*Math.cos(a),z);
  to.set(cupX,cupY,z).sub(start);
  const w=f*(.023+.003*Math.sin(t*8));
  stream.scale.set(w,to.length(),w);stream.position.copy(start);
  stream.quaternion.setFromUnitVectors(vertical,to.normalize())
 })
}
function preserves(x,z,color){
 at(x,1.164,z,0,()=>{
  shadow(0,0,0,.57);
  cyl(0,.142,0,.145,.157,.257,color,base,12);
  cyl(0,.14,0,.153,.158,.106,frosting,base,12);
  cyl(0,.266,0,.121,.146,.057,claret,base,12);
  cyl(0,.291,0,.143,.14,.043,honey,base,12);
  for(const s of sides){
   orb(0,.135,.156*s,.032,.035,.008,color,base,1);
   orb(-.018,.169,.155*s,.022,.009,.008,jade)
  }
  for(let j=0;j<10;j++)at(0,.284,0,j*TAU/10,()=>{
   box(0,.027,.084,.031,.007,.104,j%2?frosting:color);
   box(0,.011,.142,.034,.044,.007,j%2?frosting:color)
  })
 })
}
// The cut faces of the sponge remain visible behind the saved slice.
function birthdayCake(x,z,note){
 function wedge(r,y,h,c,theta,arc){
  const n=Math.ceil(arc*4.6);
  const geo=new T.CylinderGeometry(r,r,h,n,1,false,theta,arc);
  b.emit(geo,matrix(0,y,0,1,1,1,0,0,0),c,base);geo.dispose();
  for(const a of [theta,theta+arc])at(0,y,0,a,()=>box(0,0,r*.5,.004,h,r,c))
 }
 function layers(r,theta,arc){
  for(const [h,d,c] of [[.119,.116,0xc8843e],[.2,.046,0xa0294b],[.241,.036,frosting],[.31,.102,0xdea059],[.399,.076,0xffebc5]]){
   wedge(r,h,d,c,theta,arc)
  }
  if(!feastPhone)for(const a of [theta,theta+arc])at(0,0,0,a,()=>{
   for(let j=0;j<14;j++){
    const y=.078+.063*(.5+.5*Math.cos(j*2.63))+(j%2?.18:0);
    orb(0,y,.048+(j*.1379%(r-.054)),.007,.009,.011,j%3?0xac6331:0xe39b53)
   }
  })
 }
 at(x,1.177,z,0,()=>{
  shadow(0,0,0,1.582);
  cyl(0,.026,0,.565,.492,.055,0xefe1c0,base,24);
  layers(.474,.544,TAU-1.088);
  for(let j=0;j<15;j++)at(0,0,0,.598+j*(TAU-1.196)/14,()=>{
   orb(0,.441,.382,.094,.067,.089,frosting,base,1);
   orb(0,.394,.441,.063,.086,.045,frosting,base,1);
   if(j%2===0){
    orb(0,.531,.379,.071,.09,.075,0xb02337,base,1);
    for(const s of sides){
     orb(.034*s,.61,.369,.061,.017,.024,0x3c7644);
     orb(.026*s,.52,.444,.007,.009,.007,0xda9549)
    }
    orb(0,.565,.443,.009,.011,.008,0xffbe7b)
   }
  });
  for(const s of sides){
   beam(.102*s,.436,-.219,.133*s,.851,-.232,.017,patina,base,6);
   orb(.133*s,.887,-.232,.026,.055,.026,0xffdd83,unlit);
   glow(.133*s,.923,-.233,.827,0xffb354,.53)
  }
 });
 at(x+.939,1.16,z+.079,-.274,()=>{
  cyl(0,.046,0,.334,.274,.034,frosting,base,18);
  at(0,0,.211,PI,()=>layers(.45,-.407,.82),.891);
  orb(.014,.421,-.069,.084,.088,.076,0xac2447,base,1);
  for(let i=0;i<8;i++)orb(rand(-.03,.19),.076,rand(.061,.244),.021,.016,.016,0xd59053)
 });
 at(x+.604,1.179,z+.334,-.295,()=>{
  box(0,.137,0,.41,.265,.038,0xf4e4c3,base,0,-.166);
  plane(0,.139,.022,.393,.241,0xffffff,note,0,-.166)
 })
}
function pie(x,z){
 at(x,1.174,z,.292,()=>{
  shadow(0,0,0,1.283);
  cyl(0,.023,0,.503,.446,.048,0xeae6ce,base,20);
  const seg=TAU*.7;
  const pastry=new T.CylinderGeometry(.415,.341,.139,20,1,false,-.54,seg);
  b.emit(pastry,matrix(0,.132,0,1,1,1,0,0,0),0xde9849,base);pastry.dispose();
  const fill=new T.CylinderGeometry(.383,.366,.029,20,1,false,-.54,seg);
  b.emit(fill,matrix(0,.217,0,1,1,1,0,0,0),0xa53247,base);fill.dispose();
  for(const a of [-.54,seg-.54])at(0,0,0,a,()=>{
   box(0,.142,.192,.018,.164,.383,0x9e3440);box(0,.088,.191,.029,.047,.384,0xe5a653)
  });
  for(let i=0;i<19;i++){
   const a=-.54+i*seg/18;
   orb(.388*Math.sin(a),.228,.388*Math.cos(a),.059,.047,.061,0xffc06e)
  }
  for(let i=-2;i<=2;i++){
   const u=i*.127,v=Math.sqrt(.383**2-u*u),n=u>=0?v:Math.abs(u)*1.62;
   if(u<0){if(n>=v)continue;box(u,.25,.5*(v+n),.049,.033,v-n,0xffd088);continue}
   box(u,.25,0,.054,.035,2*v,0xf8c47a)
  }
  for(let i=-2;i<=2;i++){
   const u=i*.124,v=Math.sqrt(.383**2-u*u),edge=u>0?-.57*u:0;
   box(.5*(v+edge),.268,u,v-edge,.039,.052,0xedaa5b)
  }
  for(let j=0;j<10;j++)orb(rand(-.396,-.074),.058,rand(-.115,.162),.018,.016,.014,0xe6a461)
 })
}
function cake(x,y,z,s,flavor){
 at(x,y,z,0,()=>{
  for(let layer=0;layer<3;layer++){
   const h=.396*layer,r=.553-layer*.127;
   cyl(0,h+.221,0,r,r,.396,flavor,base,22);
   cyl(0,h+.41,0,r+.021,r+.021,.065,milk,base,22);
   for(let k=0;k<10;k++){
    const a=TAU*k/10;
    orb(r*Math.cos(a),h+.369,r*Math.sin(a),.063,.09,.063,milk);
    if(k%2===1)orb((r-.048)*Math.cos(a),h+.466,(r-.048)*Math.sin(a),.068,.085,.068,0xe0313d)
   }
  }
  quartz(0,1.451,0,.135,.434,golden);orb(0,1.42,0,.193,.053,.061,gleam)
 },s)
}
function platter(x,z,kind){
 at(x,1.156,z,0,()=>{
  shadow(0,.018,0,1.554,1.556);cyl(0,.012,0,.491,.413,.053,milk,base,14);
  cyl(0,.044,0,.498,.492,.019,brass,base,14);
  if(kind===0){
   for(let j=0;j<3;j++){
    at(0,j<2?.227:.48,j===0?-.16:j===1?.16:0,j===2?.646:0,()=>{
     orb(0,0,0,.392,.179,.184,j===0?0xd78936:0xdf9248,flat,1);
     for(let k=-1;k<=1;k++)orb(k*.147,k?.159:.173,0,.029,.022,.108,milk,flat,0,-.336)
    })
   }
  }else if(kind===1){
   for(let i=0;i<12;i++){
    const r=i<7?.297:.178,h=i<7?.197:.413;
    orb(r*Math.cos(TAU*i/(i<7?7:5)),h,r*Math.sin(TAU*i/(i<7?7:5)),.155,.153,.155,pick([0xc4392c,0xff9430,0xa9b851]),base,feastPhone?0:1)
   }
   orb(0,.587,0,.154,.154,.154,0xd03944,flat,1);orb(.073,.756,0,.097,.069,.035,leaf)
  }else if(kind===2){
   cyl(0,.129,0,.41,.384,.117,0xac5b37,base,16);
   cyl(0,.195,0,.423,.416,.088,0xf8bc5c,base,16);
   for(let i=-2;i<=2;i++){
    const span=Math.sqrt(.158-i*i*.019);
    for(const s of [0,1])box(i*.131*s,.243+.023*s,i*.131*(1-s),s?.057:span*2,.041,s?span*2:.059,milk)
   }
  }else cake(0,.056,0,.826,pick([0xd45d62,0xd18540,0x8b4e45]))
 })
}
function candleStick(x,y,z,s,tall=false){
 at(x,y,z,0,()=>{
  cyl(0,.049,0,.121,.194,.085,patina,base,10);
  cyl(0,.197,0,.046,.084,.231,brass,base,8);
  orb(0,.257,0,.079,.064,.079,honey);
  cyl(0,.354,0,.051,.031,.186,patina,base,7);
  cyl(0,.451,0,.143,.061,.067,honey,base,9);
  cyl(0,.629,0,.074,.087,.338,frosting,base,9);
  cyl(0,.797,0,.062,.074,.018,milk,base,9);
  orb(.012,.875,0,.044,.109,.048,0xffcd61,unlit,1);
  orb(.014,.854,.019,.03,.06,.038,0xffffda,unlit);
  if(tall||!feastPhone)glow(.015,.869,0,1.27,0xffbc5d,.64)
 },s)
}
function banquetTable(x,z,idx,cloth,note) {
 const w=2.759,d=6.548;
 const runner=idx%2?jade:claret;
 shadow(x,.012,z,5.998,9.639);
 for(const s of sides)for(const q of sides){
  const u=x+1.128*s,v=z+q*2.75;
  cyl(u,.538,v,.102,.123,.984,oak,base,8);
  for(const [y,r,h] of [[.106,.151,.098],[.204,.126,.057],[.746,.141,.113],[.898,.16,.161]]){
   cyl(u,y,v,r,r,h,oakEdge,base,8)
  }
  cyl(u,.69,v,.123,.164,.054,patina,base,8)
 }
 box(x,.996,z,w-.174,.258,d-.19,oak);
 box(x,1.089,z,w+.067,.098,d+.029,oakEdge);
 box(x,1.143,z,w+.031,.034,d+.009,idx===0?0xa49a74:0xf3dcb4,cloth);
 b.emit(unitPlane,matrix(x,1.166,z,1.034,d+.019,1,-PI/2,0,0),runner,cloth,1,6);
 for(const s of sides){
  box(x,.945,z+s*(d*.5+.027),1.03,.454,.038,runner);
  for(const h of [.719,.77])box(x,h,z+s*(d*.5+.048),1.031,.019,.013,patina);
  for(let i=-7;i<=7;i++)box(x+i*.069,.688,z+s*(d*.5+.028),.027,.091,.019,0xd2a269);
  box(x+s*.477,1.169,z,.014,.006,d,0xc19755);
  box(x+s*(w*.5-.103),.914,z,.113,.176,d-.129,oak);
  box(x+s*(w*.5-.044),.954,z,.025,.023,d-.121,patina);
  for(let j=0;j<4;j++){
   const u=x+.992*s,v=z+(j-1.5)*1.52;
   const sx=x+1.958*s;
   const reserved=idx===2&&s<0&&j===3;
   refectorySeat(sx,v,s,runner,reserved);obstacle(sx,v,.42,reserved?.761:1.31);
   if(reserved)continue;
   const keepsake=idx===1&&s>0&&j===3;
   shadow(u,1.155,v,.952,.972);
   if(!keepsake){
    cyl(u,1.183,v,.326,.244,.041,patina,base,16);
    cyl(u,1.209,v,.316,.292,.026,0xfff1d5,base,16);
    cyl(u,1.224,v,.252,.25,.009,0xebd2a8,base,16);
    if((idx+j+(s>0?1:0))%3===0){
     orb(u,1.288,v,.173,.081,.119,0xc87337,base,1,.286);
     orb(u+.022,1.351,v,.116,.016,.073,milk);
     orb(u+.039,1.364,v-.031,.078,.014,.051,0x9e2a3d)
    }else{
     box(u,1.247,v,.214,.031,.252,runner,base,.124);
     box(u,1.272,v,.069,.035,.268,patina,base,.124)
    }
   }
   for(const f of sides)box(u,1.184,v+.363*f,.395,.018,.024,brass);
   // Don't leave a duplicate cup where the diners already have one in hand.
   if((idx===3&&s<0&&j===3)||(idx===1&&j>=2)||(idx===3&&j===1))continue;
   const gx=u-s*.241,gz=v+.489;
   if((j+idx)%3===1&&idx!==1){
    teacup(gx,1.165,gz,runner,s*1.032,.847)
   }else{
    cyl(gx,1.181,gz,.047,.096,.031,patina,base,8);
    cyl(gx,1.267,gz,.018,.026,.151,patina,base,6);
    cyl(gx,1.397,gz,.113,.042,.156,idx%2?0x873543:0x427264,base,9);
    cyl(gx,1.474,gz,.119,.117,.024,honey,base,9);
    cyl(gx,1.49,gz,.099,.1,.007,0xee7d38,base,9)
   }
  }
 }
 wall(x,z,w,d,1.696);
 for(const f of sides)candleStick(x+.244*f,1.169,z+.171*f,f===1?.919:.698,true);
 pool(x,1.162,z,2.239,0xb46b39);
 if(idx===1){
  birthdayCake(x,z+2.391,note);platter(x,z+1.231,1);platter(x,z-1.362,0);pie(x,z-2.593)
 }else if(idx===3){
  preserves(x+.211,z+2.689,0xa52b37);preserves(x-.071,z+2.217,0xbf6b25);
  teacup(4.68,1.165,9.618,jade,.274);
  shadow(5.452,1.174,9.618,.81);
  pie(x,z+1.056);platter(x,z-1.402,0);platter(x,z-2.568,1)
 }else{
  platter(x,z+2.466,idx?2:0);platter(x,z+1.22,idx?1:2);platter(x,z-1.302,idx?0:1);
  if(idx)platter(x,z-2.573,3);
  else{
   openBook(x,1.194,z-2.366,1.028,.317);
   preserves(x-.348,z-2.777,claret);
   preserves(x+.274,z-2.941,ginger)
  }
 }
}
function crown(x,z) {
 const y=5.28;
 const tie=rafterHeight(x)+.58;
 beam(x,tie,z,x,y+.347,z,.056,patina);
 cyl(x,tie-.146,z,.224,.094,.322,oakEdge,base,8);
 cyl(x,y+2.714,z,.236,.136,.306,patina,base,10);
 for(const [h,r,n] of [[y,1.439,10],[y+.974,.792,5]]){
  ring(x,h,z,r,.084,patina,base,PI/2,0,0,32);
  ring(x,h+.061,z,r,.023,gleam,unlit,PI/2,0,0,32);
  for(let j=0;j<n;j++){
   const a=j*TAU/n,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
   if(n===10&&j%2===0){
    const q=Math.sin(a),v=Math.cos(a);
    beam(px,h,pz,x,y+2.619,z,.028,patina,base,5);
    oakTrim([[x,y-.167,z],[x+q*.673,y-.295,z+v*.673],[x+q*1.242,y-.416,z+v*1.242],[px,h,pz]],.039,patina,8,4)
   }
   cyl(px,h+.102,pz,.141,.093,.091,brass,base,8);
   cyl(px,h+.412,pz,.082,.092,.548,frosting,base,8);
   orb(px,h+.809,pz,.064,.15,.062,0xffc467,unlit);
   orb(px,h+.767,pz+.032,.041,.092,.043,0xfffee3,unlit);
   if(j%2===0)glow(px,h+.777,pz+.067,1.479,0xffad42,.673)
  }
 }
 pendant(x,4.79,z,.781,.925);glow(x,4.721,z+.286,3.561,0xffad4c,.733)
}

// A dormouse has tucked away the heel of a loaf. The feast goes on while
// the mouse sleeps on a cushion of leaves in the roots of the fruit tree.
function harvestMouse(api,z){
 const gingerbread=0xc2743f,fur=0xc28b63,bun=0xf4c473;
 batch('樹根下的晚餐',()=>{
  shadow(.04,.953,z,2.61);
  orb(0,1.151,z,1.083,.309,.668,0x4d7b46,flat,1);
  for(let j=0;j<12;j++)at(0,1.28,z,j*TAU/12,()=>{
   at(0,0,.473,0,()=>orb(0,0,0,.173,.084,.404,j%3?0x8da549:leaf,flat,1),1,-.339)
  });
  at(.712,1.475,z+.328,.456,()=>{
   orb(0,0,0,.261,.169,.153,gingerbread,base,1);
   for(const j of [-1,0,1])orb(.089*j,.151-.019*j*j,0,.019,.023,.061,bun,base,1,-.461);
   for(const j of [-1,0,1])orb(-.174+j*.142,.107,.159,.036,.036,.034,0xad2538,base,1)
  });
  oakTrim([[-.39,1.483,z+.1],[-.81,1.473,z+.19],[-.917,1.338,z+.576],[-.628,1.403,z+.725],[-.492,1.497,z+.618],[-.614,1.54,z+.571]],.031,0xc4806f)
 },scene,false);
 const sleeper=batch('果樹睡鼠',()=>{
  orb(-.18,.206,-.093,.565,.348,.39,fur,base,1);
  orb(-.141,.182,.108,.379,.223,.261,0xefd3a4,base,1);
  for(const s of sides){
   orb(.207+.141*s,.062,.363,.133,.082,.129,0xd4a477,base,1);
   orb(.207+.139*s,.055,.457,.09,.051,.048,0xeac09d,base,1)
  }
  at(.203,.338,.218,-.063,()=>{
   orb(0,0,0,.321,.276,.302,fur,base,1);
   for(const s of sides){
    orb(.229*s,.204,-.052,.177,.168,.069,fur,base,1);
    orb(.231*s,.204,.005,.119,.124,.026,0xdf9777,base,1);
    orb(.174*s,-.08,.239,.054,.026,.017,0xd57e65);
    orb(.046*s,-.081,.238,.109,.086,.107,0xf7dcc2,base,1);
    oakTrim([[s*.069,.014,.286],[s*.127,-.006,.279],[s*.179,.018,.242]],.011,ink,6,4);
    for(let j=0;j<2;j++)beam(.119*s,-.079,.307,.285*s,-.077-j*.042,.353,.007,0x633930,base,3,.003,true)
   }
   orb(0,-.041,.337,.054,.032,.031,0x5c302c,base,1);
   cyl(0,.273,0,.139,.162,.062,claret,base,10);
   orb(-.049,.346,0,.193,.084,.18,claret,base,1);
   orb(-.062,.422,0,.028,.041,.034,honey)
  },1,.051,-.121)
 },scene,false);
 sleeper.position.set(0,1.411,z);
 api.tick(t=>{sleeper.scale.y=1+.038*Math.sin(2.19*t);sleeper.rotation.z=.013*Math.cos(t*1.891)})
}
function solsticeTree(api) {
 const z0=-9.921;
 harvestMouse(api,z0+2.034);
 const seasons=[
  ['金杏',0xb05624,0xe78c32,0xffca5d,0xff9951],
  ['桃櫻',0xb63367,0xf97991,0xffc4ab,0xf86da3],
  ['霜梨',0x3890ac,0x72ddd6,0xddffff,0x64d6ff],
  ['青梅',0x2c7656,0x68ad53,0xc4ec60,0x9ff780]
 ];
 let season=api.get('harvest',0),rush=0;
 const leafy=[0,1,2].map(i=>mat({color:seasons[season][i+1],flatShading:true}));
 const fruit=new T.MeshBasicMaterial({color:seasons[season][4]});
 batch('四季果樹',()=>{
  shadow(0,.011,z0,9.882);
  cyl(0,.093,z0,3.84,3.942,.167,jade,base,32);
  cyl(0,.21,z0,3.518,3.672,.181,brass,base,32);
  cyl(0,.498,z0,3.124,3.287,.537,stoneTrim,base,28);
  cyl(0,.832,z0,3.312,3.298,.149,golden,base,28);
  cyl(0,.901,z0,3.174,3.064,.051,leaf,base,28);
  obstacle(0,z0,3.411,1.273);obstacle(0,z0,1.291,8);
  const branch=(x,y,z,u,v,w,r,q)=>beam(x,y,z+z0,u,v,w+z0,r,0x673530,flat,9,q);
  branch(0,.489,0,-.302,3.321,.288,1.198,.788);
  branch(-.302,3.293,.288,.389,5.603,.178,.838,.682);
  branch(.389,5.493,.178,-.213,8.832,0,.679,.346);
  for(let j=0;j<13;j++){
   const a=j*TAU/13,c=Math.cos(a),s=Math.sin(a);
   oakTrim([[c*1.424,.871,z0+s*1.424],[c*1.123-.079,1.596,z0+s*1.107],[c*.923-.268,2.823,z0+s*.925+.24],[c*.715-.244,3.705,z0+.295+s*.715],[.06+c*.74,4.702,z0+.182+s*.74]],.091,j%2?0x784631:0x582927,9,5)
  }
  for(let j=0;j<17;j++){
   const a=j*TAU/17,c=Math.cos(a),s=Math.sin(a);
   const size=rand(3.978,6.384),h=rand(6.744,9.762);
   const start=j%2?3.002:5.153;
   branch(.178,start,.187,c*size*.457,start+1.19,s*size*.457,.412,.263);
   branch(c*size*.457,start+1.19,s*size*.457,c*size*.718,h-.816,s*size*.718,.279,.159);
   branch(c*size*.718,h-.816,s*size*.718,c*size,h,s*size,.186,.084);
   branch(c*.287,2.026,s*.287,c*2.214,.642,s*2.214,.597,.194);
   if(j%2===0){
    const x=c*size*.746,z=z0+s*size*.746,y=h-rand(1.791,3.238);
    pendant(x,y,z,h-y,.783);glow(x,y,z+.221,2.643,0xffb95f,.661)
   }
   // Furled leaf clusters trail below the larger masses. Their pigmentation
   // follows the same season as the canopy and the falling petals.
   for(let k=0;k<3;k++){
    const a1=a+.104*k,x=Math.cos(a1)*size,z=z0+Math.sin(a1)*size;
    const l=1.83+.722*Math.sin(6.83*j+k*1.36);
    beam(x,h-.026,z,x-.089,h-l,z+.17,.033,0x6b4436,base,4,.008,true);
    const count=feastPhone?3:5;
    for(let m=0;m<count;m++){
     const v=(m+.6)/count,q=.808*m+j,r=(1.101-v)*.188+.055;
     at(x+.135*Math.sin(q)-.089*v,h-l*v,z+.114*Math.cos(q)+.17*v,q,()=>{
      orb(0,0,0,r,r*1.53,r*.58,0xffffff,leafy[(k+m)%3])
     },1,0,.619)
    }
    orb(x-.089,h-l-.065,z+.17,.084,.128,.083,0xffffff,fruit)
   }
   for(let k=0;k<33;k++){
    const x=c*size+rand(-1.372,1.372),z=z0+s*size+rand(-1.391,1.391),l=rand(.473,1.172);
    const level=Math.floor(k/11),y=h+level*.697+rand(-.626,.623);
    if(feastPhone&&k%3===1)continue;
    orb(x,y,z,l*1.309,l*.85,l*1.062,0xffffff,leafy[level],0,k);
    if(k%2===0){
     const fx=x+rand(-l*.67,l*.67),fz=z+rand(-l*.67,l*.67);
     orb(fx,y-l*.891,fz,.146,.181,.146,0xffffff,fruit)
    }
   }
   for(let k=0;k<4;k++){
    const b=a+k*.095,x=2.76*Math.cos(b),z=z0+2.76*Math.sin(b);
    orb(x,1.106,z,.384,.359,.367,pick([leaf,0x205f54,0x669746]),flat,0,b);
    for(let l=0;l<3;l++)orb(x+rand(-.184,.183),1.339+rand(-.093,.177),z+rand(-.21,.214),.129,.123,.109,0xffffff,leafy[2],0,l)
   }
  }
  for(let i=0;i<49;i++){
   const a=i*.276,x=.991*Math.cos(a),z=z0+1.051*Math.sin(a);
   orb(x,i*.093+1.245,z,.087,.083,.087,0xffce6e,unlit)
  }
  for(let j=0;j<64;j++){
   const a=rand(0,TAU),r=rand(.28,3.71),l=rand(.793,1.648);
   orb(Math.cos(a)*r,11.524+rand(-.976,.973)-r*.348,z0+r*Math.sin(a),l*1.368,l*.841,l,0xffffff,leafy[j%3],0,a)
  }
  for(let j=0;j<8;j++)at(0,0,z0,j*TAU/8,()=>{
   box(0,.555,3.204,.313,.311,.087,brass,base,0,0,PI/4);
   box(0,.555,3.262,.186,.186,.073,jade,base,0,0,PI/4)
  })
 });
 const spill=point(0,5.01,z0+2,0xffbc5e,25,14);
 const seeds=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:seasons[season][3]}),268);
 seeds.frustumCulled=false;scene.add(seeds);
 const stars=glints(154,0xffed9b,.186,true);
 api.action({x:0,y:1.568,z:z0+3.546,r:3.164,label:()=>'催開'+seasons[(season+1)%seasons.length][0]+'花',run(){
  season=(season+1)%seasons.length;api.set('harvest',season);rush=1;
  api.stamp('四季花雨');api.burst(0,1.867,z0+3.581,seasons[season][2]);api.say('長桌上空飄起了'+seasons[season][0]+'花雨。'+recipeHint(api))
 }});
 let t0=0;
 const palette=seasons.map(arr=>arr.map((v,i)=>i?new T.Color(v):null));
 api.tick((t,dt)=>{
  const next=palette[season],f=1-Math.exp(-dt*2.31);
  for(let k=0;k<3;k++)leafy[k].color.lerp(next[k+1],f);
  seeds.material.color.lerp(next[3],f);fruit.color.lerp(next[4],f);
  spill.color.lerp(next[3],f);
  rush=Math.max(0,rush-dt*.113);t0+=dt*(1+1.983*rush);
  for(let i=0;i<seeds.count;i++){
   const a=i*3.4217+t0*.169,v=(i*.143791+t0*(.082+(i%13)*.00379))%1;
   const r=(3.469+(i%23)*.181);
   const y=9.921*(1-v),x=r*Math.sin(a),z=z0+r*Math.cos(a)+v*(4.202+12.718*rush*(i%5)*.253);
   seeds.setMatrixAt(i,matrix(x,y,z,.078,.023,.136,a*7,a*5,a*13));
   if(i<stars.position.count)stars.position.setXYZ(i,x+.384,y+.216,z+.328)
  }
  seeds.instanceMatrix.needsUpdate=true;stars.position.needsUpdate=true
 })
}
// The reward for ringing the trolley bell. Project the little faces in
// sponge space so opening and closing the eyes cannot tug on the piping.
function fondantFaces(){
 const sponge=new T.LatheGeometry([[0,-.148],[.234,-.14],[.307,-.108],[.348,-.053],[.359,.01],[.35,.084],[.311,.144],[.201,.197],[0,.205]].map(v=>new T.Vector2(...v)),feastPhone?18:22,-PI);
 const {position,uv}=sponge.attributes;
 for(let j=0;j<position.count;j++){
  const u=position.getZ(j)>0?.5+position.getX(j)/.72:Math.round(uv.getX(j));
  uv.setXY(j,u,(position.getY(j)+.151)/.36)
 }
 const eyes=[false,true].map(blink=>{
  const map=paint(512,256,c=>{
   const sponge=c.createLinearGradient(0,0,0,256);
   for(const [k,tone] of [[0,'#bd703c'],[.23,'#f9b76d'],[.49,'#ffe1b1'],[.65,'#ffdfa0'],[1,'#d47547']])sponge.addColorStop(k,tone);
   c.fillStyle=sponge;c.fillRect(0,0,512,256);
   function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
   }
   c.lineCap='round';
   for(const s of sides){
    const x=256+s*89,u=256+s*148;
    const blush=c.createRadialGradient(u,151,5,u,151,53);
    blush.addColorStop(0,'#ff8574');blush.addColorStop(1,'#ff897000');
    oval(u,151,54,53,blush);
    if(blink){
     c.lineWidth=10;c.strokeStyle='#643235';
     c.beginPath();c.moveTo(x-26,132);c.quadraticCurveTo(x,105,x+26,132);c.stroke()
    }else{
     const iris=c.createLinearGradient(0,97,0,173);
     iris.addColorStop(0,'#391e2f');iris.addColorStop(.58,'#572528');iris.addColorStop(1,'#ae5838');
     oval(x,128,28,40,iris);oval(x-7,112,10,11,'#fffdf4');oval(x+9,147,4,4,'#ffcb84')
    }
   }
   c.strokeStyle='#863d35';c.lineWidth=7;
   c.beginPath();c.moveTo(232,145);c.bezierCurveTo(241,161,271,161,280,145);c.stroke()
  });
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x917f71})
 });
 return {sponge,eyes}
}
function sugarWings(){
 const feather=new T.SphereGeometry(1,feastPhone?7:9,4);
 const wings=sides.map(s=>batch('糖羽',()=>{
  for(let j=0;j<3;j++){
   const a=.754-j*.43,r=.256-j*.037;
   b.emit(feather,matrix(s*r*Math.cos(a),r*Math.sin(a),-.082+j*.044,r,.085,.059,0,0,s*a),[0xfff5cf,0xffe8ac,0xffd494][j],base)
  }
 },new T.Group(),false));
 feather.dispose();
 return wings
}
function petitFour(paper,cream,berry){
 const n=feastPhone?20:28;
 return batch('點心精靈',()=>{
  // Folded paper case with a fine gilt edge. Darken each valley
  // instead of adding a separate mesh for every pleat.
  const profile=[[0,-.304],[.225,-.304],[.244,-.279],[.303,-.134],[.313,-.133],[.318,-.115],[.31,-.093]];
  const wrap=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
  const coords=wrap.attributes.position;
  for(let i=0;i<coords.count;i++){
   const ridge=Math.floor(i/profile.length)%2;
   const f=ridge?.977:1.025;
   coords.setXYZ(i,coords.getX(i)*f,coords.getY(i)+(i%profile.length>=3?.007*ridge:0),coords.getZ(i)*f)
  }
  wrap.computeVertexNormals();
  b.emit(wrap,matrix(0,0,0,1,1,1,0,0,0),paper,base);wrap.dispose();
  const dyes=b.parts.get(base).color;
  for(let i=0;i<coords.count;i++){
   const row=i%profile.length,color=tint(row>=4?gleam:paper);
   const k=(Math.floor(i/profile.length)%2?.68:1)*(row<2?.69:1);
   dyes[3*i]=color.r*k;dyes[3*i+1]=color.g*k;dyes[3*i+2]=color.b*k
  }
  const jewel=[];
  for(let j=0;j<8;j++){
   const r=j%2?.022:.054;
   jewel.push([r*Math.cos(j*PI/4),r*Math.sin(j*PI/4)])
  }
  at(0,-.204,.289,0,()=>face(jewel,0,lightGold,base,.026),1,-.38);
  // A continuous line of piped cream winds in from behind the sponge.
  const line=[];
  for(let j=0;j<=32;j++){
   const t=j/32,a=t*TAU*2.48+PI,r=.245*(1-t)+.006;
   line.push(V(r*Math.sin(a),.132+.301*t,r*Math.cos(a)))
  }
  const path=new T.CatmullRomCurve3(line);path.arcLengthDivisions=64;
  const piping=new T.TubeGeometry(path,feastPhone?31:43,.104,10,false);
  const {position,normal}=piping.attributes;
  for(let j=0;j<position.count;j++){
   const t=j/position.count,r=.021*Math.cos(j%11*PI)-.044*t**8;
   for(let k=0;k<3;k++)position.array[3*j+k]+=normal.array[3*j+k]*r
  }
  // Retain the round piping normals across the ridges and UV seam.
  b.emit(piping,matrix(0,0,0,1,1,1,0,0,0),cream,base);piping.dispose();
  const start=dyes.length-3*position.count;
  for(let i=0;i<position.count;i++)if((i%11)%2){
   const j=start+3*i;
   dyes[j]*=.87;dyes[j+1]*=.69;dyes[j+2]*=.58
  }
  orb(0,.132,-.251,.112,.1,.112,cream,base,1);
  // A drop of jam and a pair of mint leaves on each swirl.
  const fruit=new T.SphereGeometry(1,feastPhone?9:12,feastPhone?5:7);
  b.emit(fruit,matrix(.018,.492,0,.109,.111,.107,0,0,0),berry,base);
  const skin=fruit.attributes.position;
  for(let j=0;j<skin.count;j++){
   const k=dyes.length-3*(skin.count-j),tone=skin.getY(j)+.4*skin.getZ(j);
   dyes[k]*=1+tone*.4;dyes[k+1]+=.024*(1+tone);dyes[k+2]+=.016*(1+tone)
  }
  orb(-.019,.537,.089,.019,.012,.008,frosting,base,0);
  fruit.dispose();
  for(const s of sides)at(.013,.581,0,s*.45,()=>orb(.064*s,.012,0,.079,.022,.04,0x66b666,base,0),1,0,s*.49)
 },new T.Group(),false)
}
function trolleys(api) {
 const cart=3.141,z=11.532,red=0xd94938;
 const menu=basicMap(paint(768,192,(c,w,h)=>{
  c.fillStyle='#ffefc9';c.fillRect(0,0,w,h);c.textAlign='center';
  for(const [i,title] of ['送餐鈴','汽水泉'].entries()){
   const x=i*384;
   c.strokeStyle='#965440';c.lineWidth=4;c.strokeRect(x+7,8,370,176);
   c.fillStyle='#673247';c.font='bold 83px "Microsoft JhengHei"';c.fillText(title,x+192,126);
   for(const y of [31,154]){
    c.fillStyle='#ae7545';c.fillRect(x+39,y,111,4);c.fillRect(x+234,y,111,4);
    compassStar(c,x+192,y+2,17,4,'#bd7c3b')
   }
  }
 }));
 // Hammered brass reflects the hall's warm windows, with a dark band
 // catching diners' silhouettes. The highlight follows the moving camera.
 const polished=new T.ShaderMaterial({
  vertexShader:`
   varying vec3 eye,n;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);eye=p.xyz;n=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 eye,n;
   void main(){
    vec3 r=reflect(normalize(eye),normalize(n));
    float clouds=.5+.5*sin(r.y*6.43-.2);
    vec3 brass=mix(vec3(.25,.072,.022),vec3(.925,.488,.111),clouds);
    float fire=pow(max(0.,dot(r,vec3(-.63,.56,.54))),20.);
    float glass=pow(.5+.5*sin(17.*r.x+2.8*r.y),6.)*max(.0,1.-abs(r.y-.26)*3.);
    gl_FragColor=vec4(brass+vec3(1.,.816,.46)*(fire*1.6+glass*.74),1.);
    #include <colorspace_fragment>
   }`
 });
 batch('上菜車',()=>{
  for(const s of sides){
   const x=s*cart;
   shadow(x,.012,z,2.793,2.741);
   for(const f of sides){
    box(x,.474,z+f*.447,1.029,.192,.068,oak);
    box(x,.535,z+f*.447,1.028,.029,.084,patina);
    box(x,.938,z+f*.447,1.029,.194,.076,oak);
    box(x,.956,z+f*.447,.93,.116,.089,0x773833);
    box(x+f*.489,.469,z,.063,.178,.937,oak);
    box(x+f*.489,.939,z,.063,.156,.937,oak);
    for(const dx of sides)orb(x+.381*dx,.957,z+f*.506,.03,.026,.023,honey);
    for(let i=0;i<3;i++)box(x+(i-1)*.303,.49,z+f*.488,.049,.048,.026,patina,base,0,0,PI/4)
   }
   // The hanging tag stays below the button on both carts.
   box(x,.898,z+.577,.604,.306,.036,patina);
   const tag=new T.PlaneGeometry(.579,.276),uv=tag.attributes.uv;
   for(let k=0;k<uv.count;k++)uv.setX(k,.5*uv.getX(k)+(s>0?.5:0));
   b.emit(tag,matrix(x,.898,z+.599,1,1,1,0,0,0),0xffffff,menu);tag.dispose();
   for(const q of sides)beam(x+.223*q,.976,z+.575,x+.221*q,1.139,z+.503,.017,honey,base,5);
   oakTrim([[x+.491*s,1.032,z-.335],[x+.653*s,1.103,z-.326],[x+.689*s,1.118,z],[x+.653*s,1.103,z+.326],[x+.491*s,1.032,z+.335]],.032,patina,11);
   for(const d of sides)for(const f of sides){
    const u=x+.495*d,v=z+.447*f;
    beam(u,.137,v,u,1.192,v,.055,brass);
    cyl(u,.154,v,.146,.153,.078,walnut,base,10,PI/2);
    cyl(u,.154,v+f*.045,.108,.103,.023,patina,base,10,PI/2);
    cyl(u,.154,v+f*.067,.052,.052,.031,oak,base,8,PI/2);
    for(const h of [.347,.583,.816,1.071])cyl(u,h,v,.078,.078,.047,patina,base,8);
    orb(u,1.223,v,.071,.087,.071,gleam)
   }
   box(x,.336,z,1.113,.093,.966,umber);box(x,1.089,z,1.124,.174,1.032,umber);
   box(x,1.129,z,1.131,.039,1.054,gleam);box(x,1.178,z,1.091,.054,.941,milk);
   for(let j=-1;j<=1;j++){
    const a=x+.293*j;
    cyl(a,.572,z,.091,.118,.399,pick([claret,jade,0x4c406d]));
    cyl(a,.631,z,.108,.114,.123,frosting,base,10);
    cyl(a,.801,z,.052,.095,.081,golden);
    cyl(a,.913,z,.046,.046,.161,jade)
   }
   wall(x,z,1.15,1.106,2.393)
  }
  cyl(-cart,1.251,z,.468,.465,.106,brass,base,24);
  cyl(-cart,1.339,z,.426,.421,.139,red,base,24);
  const bell=new T.LatheGeometry([[.001,.341],[.084,.335],[.21,.302],[.319,.223],[.394,.107],[.413,.067],[.427,.014],[.427,-.009]].map(p=>new T.Vector2(...p)),28);
  b.emit(bell,matrix(-cart,1.409,z,1,1,1,0,0,0),gleam,polished);bell.dispose();
  cyl(-cart,1.723,z,.053,.082,.212,brass);
  cyl(-cart,1.863,z,.139,.131,.102,red);
  cyl(-cart,1.917,z,.089,.098,.012,gleam,base,16);
  ring(-cart,1.474,z,.407,.014,patina,base,PI/2,0,0,24);
  ring(-cart,1.265,z,.471,.014,honey,base,PI/2,0,0,24);
  cyl(cart,1.281,z,.381,.416,.141,brass,base,20);
  cyl(cart,1.416,z,.098,.208,.224,stoneTrim);
  for(const [h,r] of [[1.624,.618],[2.073,.387],[2.467,.207]]){
   cyl(cart,h,z,r,r*.38,.191,golden,polished,18);
   cyl(cart,h+.089,z,r+.016,r,.064,brass,base,18);
   cyl(cart,h+.163,z,.061,.097,.333,gleam)
  }
 });
 const fizz=glints(128,0xff7bc1,.269),treats=[];
 let syrup=api.get('syrup',0),served=false,progress=0,head=0,pace=0;
 const flavors=[['覆盆子',0xec5363],['薄荷',0x65edc8],['焦糖',0xffbe42],['紫莓',0xbf91e8]];
 const drink=new T.MeshBasicMaterial({color:flavors[syrup][1]});
 batch('汽水泉',()=>{
  for(const [h,r] of [[1.624,.618],[2.073,.387],[2.467,.207]]){
   cyl(cart,h+.131,z,r*.96,r,.017,0xffffff,drink,18);
   if(r>.4)continue;
   for(let i=0;i<7;i++){
    const a=i*TAU/7;
    for(let j=0;j<5;j++){
     const u=j/5,v=(j+1)/5,A=r+.206*u,B=r+.206*v;
     beam(cart+A*Math.cos(a),h+.131-u*u*.428,z+A*Math.sin(a),cart+B*Math.cos(a),h+.131-v*v*.428,z+B*Math.sin(a),.018,0xffffff,drink,5)
    }
   }
  }
  orb(cart,2.772,z,.162,.162,.162,0xffffff,drink,1)
 });
 const scent=glow(cart,2.566,z+.013,2.614,flavors[syrup][1],.68);
 const {sponge,eyes}=fondantFaces(),feathers=sugarWings();
 const cakes=[
  petitFour(0xe16977,0xffefd5,0xdb2345),
  petitFour(0x5bbd9f,0xfaffdf,0xd74738),
  petitFour(0x9267b9,0xffdbdf,0x655196)
 ];
 for(let i=0;i<9;i++){
  const puff=cakes[i%3].clone(),face=new T.Mesh(sponge,eyes[0]);
  puff.add(face);puff.rotation.order='YXZ';puff.visible=false;scene.add(puff);
  const wings=feathers.map((wing,j)=>{
   const w=wing.clone();w.position.set(sides[j]*.273,.025,-.092);puff.add(w);return w
  });
  treats.push({puff,wings,face})
 }
 api.action({x:-cart,y:2.224,z,r:2.64,label:()=>served?'讓點心精靈回去':'按下送餐鈴',run(){
  served=!served;api.burst(-cart,1.754,z,0xffb550);
  api.say(served?'九位點心精靈拎著奶油裙襬出發了。':'點心精靈飛回了廚房。')
 }});
 api.action({x:cart,y:2.966,z,r:2.64,label:()=>'調製'+flavors[(syrup+1)%flavors.length][0]+'汽水',run(){
  syrup=(syrup+1)%flavors.length;api.set('syrup',syrup);
  const [name,color]=flavors[syrup];scent.material.color.set(color);api.burst(cart,2.61,z,color);
  api.say('空氣裡都是'+name+'汽水的甜味。'+recipeHint(api))
 }});
 api.tick((t,dt,p)=>{
  // One procession through the bell and onto an oval. Rotate the queue
  // on each full slot so a second ring recalls them without cutting across
  // the hall or restarting anyone mid-flight.
  const target=served?2.37-1.66*T.MathUtils.smoothstep(progress,6.8,9.45):-2.34;
  pace+=(target-pace)*(1-Math.exp(-10*dt));
  progress=Math.max(0,progress+dt*pace);
  if(!progress)pace=0;
  if(progress>=10){progress--;head=(head+8)%9}
  treats.forEach(({puff:o,wings,face},i)=>{
   const q=progress-(i+head)%9;
   const fresh=!o.visible;
   o.visible=q>0;if(!o.visible)return;
   const step=Math.min(1,q),f=step*step*(2-step),arc=Math.sin(f*PI);
   // Cover more angle at the narrow ends to leave room for both wings.
   const u=(q-step)*TAU/9-.465,a=u+.147*Math.sin(2*u);
   const swing=t*2.175+1.937*i,beat=t*13.19+2.69*i;
   const bob=.333*Math.cos(swing)+.053*Math.sin(beat-.78);
   const x=2.694*Math.sin(a),y=3.318+bob,z1=4.92+5.868*Math.cos(a);
   o.position.set(-cart+(x+cart)*f**1.15,1.93+(y-1.93)*Math.sin(f*PI*.5)+.23*arc,z+(z1-z)*f-.93*arc);
   o.scale.setScalar(T.MathUtils.smoothstep(f,0,.63));
   wings.forEach((w,j)=>{
    w.rotation.z=sides[j]*(.079+.425*Math.cos(beat));
    w.rotation.y=sides[j]*(.224+.29*Math.sin(beat))
   });
   const dx=p.x-o.position.x,dz=p.z-o.position.z;
   const look=Math.atan2(dx,dz)-o.rotation.y,k=fresh?1:1-Math.exp(-8*dt);
   o.rotation.y+=Math.atan2(Math.sin(look),Math.cos(look))*k;
   o.rotation.x+=(clamp(Math.atan2(o.position.y-p.y-1.55,Math.hypot(dx,dz))*.82,-.18,.588)-o.rotation.x)*k;
   o.rotation.z=.114*Math.sin(swing)+.044*Math.cos(beat+.4)+.112*arc;
   face.material=eyes[(t+i*1.213)%(3.36+.097*i)<.162?1:0]
  });
  drink.color.set(flavors[syrup][1]);fizz.dots.material.color.copy(drink.color);
  for(let i=0;i<128;i++){
   const v=(i*.6587+t*(.299+(i%7)*.03))%1;
   fizz.position.setXYZ(i,cart+v*.752*Math.sin(i+t*.734),2.634+v*2.958,z+v*.58*Math.cos(i*120+t))
  }
  fizz.position.needsUpdate=true
 });
}

// A hidden order from the pastry chef. Both ingredients already have a purpose on
// their own; the sign is a clue, and the recipe does not lock any travel routes.
function recipeHint(api){
 if(api.get('recipe',0)!==1)return '';
 if(api.get('harvest',0)!==1)return '糖霜熊想要桃櫻花。';
 if(api.get('syrup',0)!==1)return '再調一杯薄荷汽水吧。';
 return '材料齊了，去果樹後面找糖霜熊。'
}
function pastryBear(x,y,z,api){
 const cocoa=0x995436,bun=0xd58c52,chalk=0xffe6be;
 const counter=new T.Group();
 counter.name='第一口留給你';counter.position.set(x,y,z);scene.add(counter);
 const bear=batch('糖霜熊',()=>{
  orb(0,.426,0,.449,.466,.344,chalk,flat,1);
  for(let i=0;i<3;i++)for(const s of sides)orb(.106*s,.202+i*.144,.322,.029,.029,.026,ink);
  for(const s of sides){
   orb(s*.229,.102,.153,.166,.123,.203,cocoa,flat,1);
   orb(s*.393,.465,0,.158,.281,.164,cocoa,flat,1);
  }
  cyl(0,.728,0,.391,.371,.152,claret);
  quartz(0,.562,.394,.089,.422,claret)
 },counter,false);
 const head=batch('糖霜熊的廚師帽',()=>{
  orb(0,0,0,.614,.513,.504,bun,flat,1);
  orb(0,-.159,.438,.237,.169,.124,chalk,flat,1);
  orb(0,-.107,.539,.112,.061,.052,ink,flat,1);
  for(const s of sides){
   orb(.416*s,.312,-.051,.184,.191,.163,cocoa,flat,1);
   orb(.45*s,.327,.04,.118,.124,.104,0xea8960,flat,1);
   orb(.247*s,.018,.434,.052,.073,.045,ink,flat,1);
   orb(.251*s,.047,.468,.013,.016,.013,0xffffff,unlit);
   orb(.358*s,-.105,.365,.079,.034,.022,0xef8055)
  }
  cyl(0,.499,-.054,.366,.294,.311,0xfff4d8,base,12);
  cyl(0,.403,-.054,.338,.324,.066,claret);
  for(let i=-1;i<=1;i++)orb(.257*i,.749-Math.abs(i)*.074,-.02,.268,.247,.297,0xfff6d8,flat,1)
 },bear,false);head.position.set(0,1.048,.091);
 const chef=typeof mountCompanion==='function'?mountCompanion('IcingBear',counter,bear):null;
 if(chef){chef.root.scale.setScalar(2.423);chef.root.position.x=-.076}
 let age=5,offering=false;
 api.tick((t,dt,p)=>{
  age+=dt;
  const direction=clamp(Math.atan2(p.x-x,p.z-z),-.845,.845);
  if(!chef?.ready){
   head.rotation.set(.092*Math.cos(t*2.6),direction,.114*Math.sin(t*1.383));
   bear.scale.y=1+.036*Math.sin(t*3.614);
   return
  }
  chef.pose(t);
  const r=chef.rig,show=T.MathUtils.smoothstep(age,0,.49)*(1-T.MathUtils.smoothstep(age,1.34,2.27));
  const nod=Math.sin(age*6.1)*show;
  r.Head.rotateY(.41*direction);
  r.Head.rotateZ(show*(offering?-.122:.093));
  r.Head.rotateX(.054*nod);
  r.Toque.rotateZ(.072*show*Math.sin(age*6.1-.81));
  // The small serving stays on the left of the counter while the full
  // tower rises on its own stand. Both paws follow this serving bone.
  r.Offer.position.y+=show*(offering?.022:.009)+.004*nod;
  r.Offer.position.z+=show*(offering?.028:.011);
  r.Bloom.rotateX(.145*show*Math.sin(age*7.1-.53))
 });
 return ready=>{age=0;offering=ready}
}
function bakery(api){
 const x=-6.51,z=-16.623,step=.798,chefX=x-.967,chefZ=z-.598;
 let stage=api.get('recipe',0),rise=stage===2?1:0;
 const sign=basicMap(paint(768,314,(ctx,w,h)=>{
  ctx.fillStyle='#184947';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e8b65c';ctx.lineWidth=4;ctx.strokeRect(13,13,w-26,h-26);
  ctx.fillStyle='#ffedae';ctx.textAlign='center';ctx.font='bold 64px "Microsoft JhengHei"';ctx.fillText('糖霜熊的祕方',w/2,98);
  ctx.font='bold 49px "Microsoft JhengHei"';ctx.fillStyle='#ffb9b8';ctx.fillText('桃櫻花 ＋ 薄荷汽水',w/2,208);
  for(const s of sides)compassStar(ctx,w/2+s*271,74,31,4,'#ffeaa5');
  for(let i=-4;i<=4;i++)compassStar(ctx,w/2+i*49,261,i?9:22,4,'#ffeaa5')
 }));
 batch('糖霜熊的祕方',()=>{
  shadow(x,.009,z,7.493,3.341);
  // Leave room for the chef behind the front ledge. The cake stand on
  // the right still rests on a full-depth slab.
  function cabinet(y,h,w,front,c){
   const side=w/2,trim=(.963-front)*.36;
   const left=-1.87-trim,right=-.104+trim,lip=.383+trim,back=-front;
   box(x,y,z+(lip+front)/2,w,h,front-lip,c);
   box(x+(right+side)/2,y,z+(lip+back)/2,side-right,h,lip-back,c);
   box(x+(left-side)/2,y,z+(lip+back)/2,side+left,h,lip-back,c)
  }
  cabinet(.665,1.281,4.372,.812,jade);
  // A little wooden stool, visible from the open back of the booth.
  cyl(chefX,.082,chefZ,.594,.669,.154,walnut);
  cyl(chefX,.406,chefZ,.476,.554,.536,umber);
  cyl(chefX,step-.153,chefZ,.707,.641,.082,brass);
  cyl(chefX,step-.06,chefZ,.732,.722,.12,walnut);
  shadow(chefX,step,chefZ,1.38,1.125);
  for(const s of sides){
   box(x+1.015*s,.672,z+.829,1.843,.918,.096,brass);
   box(x+1.015*s,.672,z+.891,1.662,.759,.057,darkJade);
   box(x+1.015*s,.672,z+.921,.27,.29,.093,gleam,base,0,0,PI/4);
   cyl(x+2.073*s,2.892,z-.663,.083,.104,5.488,brass);
   quartz(x+2.073*s,5.786,z-.663,.147,.588,golden);
   lamp(x+2.09*s,1.438,z+.4,.687,false)
  }
  for(const y of [.16,1.274])cabinet(y,.147,4.571,.946,brass);
  cabinet(1.311,.111,4.653,.963,milk);
  box(x,4.907,z-.613,4.318,1.782,.182,golden);
  plane(x,4.907,z-.493,4.142,1.701,0xffffff,sign);
  for(let i=0;i<13;i++){
   const u=(i-6)*.344,c=i%2?claret:milk;
   box(x+u,5.922,z-.179,.343,.082,1.647,c,base,0,.33);
   orb(x+u,5.639,z+.619,.216,.188,.093,c,flat,1)
  }
  wall(x,z,4.705,1.966,5.797);
  obstacle(chefX,chefZ,.742,3.314);
  cyl(x+.867,1.465,z,.676,.531,.16,brass);
  cyl(x+.867,1.568,z,.699,.704,.066,0xfff3d2);
  for(let i=-1;i<=1;i++)orb(x+.867+i*.282,1.678,z+.282,.142,.098,.148,0xcf5a48,flat,1);
  // A matching reading nook in the opposite bay.
  // The same dyes as the central runner, braided into an oval hearth rug.
  at(-x,.009,z+.439,0,()=>{
   const matRug=basicMap(feastPaint(512,(c,n)=>{
    c.fillStyle='#782934';c.fillRect(0,0,n,n);
    c.translate(n/2,n/2);
    for(let j=0;j<71;j++){
     const col=j<7?'#64353a':j<11?'#a1643e':j<18?'#293e36':j<20?'#b47843':'#722832';
     strokeCircle(c,0,0,256-j*3.56,col,4.4);
     strokeCircle(c,0,0,256-j*3.56,'#f4a46330',1.13)
    }
    for(let j=0;j<36;j++){c.rotate(TAU/36);compassStar(c,0,206,8,4,'#efa355')}
   }));
   const disc=cached('braidedRug',()=>new T.CircleGeometry(1,42));
   b.emit(disc,matrix(0,0,0,3.067,2.176,1,-PI/2,0,0),0xffffff,matRug)
  });
  for(const s of sides)velvetChair(-x+s*1.543,z,-s*.584,jade);
  tuft(-x,.755,z+.428,.708,claret);obstacle(-x,z+.428,.743,.986);
  openBook(-x,.801,z+.58,1.21,-.153);
  candleStick(-x-.054,.805,z-.045,.661,true);
  // A bookmark and one more volume have been left beside the chair.
  at(-x-1.118,.024,z+1.477,.291,()=>{
   shadow(0,0,0,1.185);
   for(let i=0;i<3;i++)at(0,.058+i*.124,0,i%2?-.128:.091,()=>{
    const tint=[jade,claret,0x86572d][i];
    box(0,0,0,.419,.104,.576,milk);
    box(-.201,0,0,.05,.121,.584,tint);
    for(const s of sides){
     box(0,.054*s,0,.468,.016,.616,tint);
     box(-.222,0,s*.219,.015,.114,.015,honey)
    }
    box(.006,.067,0,.15,.009,.148,patina,base,.761)
   });
   box(.033,.268,.31,.054,.017,.182,claret);
   teacup(0,.384,0,jade,.75,.748)
  });
  foliage(-x,0,z-1.386,1.473,true);obstacle(-x,z-1.386,.681,2.054)
 });
 const present=pastryBear(chefX,step,chefZ,api);
 const winner=batch('春釀千層塔',()=>{
  cake(0,0,0,1.062,0xf47890);
  ring(0,1.658,0,.464,.025,0xffdb96,unlit,PI/2);
  for(let i=0;i<5;i++)at(0,0,0,TAU*i/5,()=>{
   for(let j=-1;j<=1;j++)cyl(0,.885+.219*Math.sin(i*3.1)+j*.055,.886,.144,.146,.064,j?0x59dbba:milk,base,12)
  })
 },scene,false);
 const glowBits=glints(36,0xffeb90,.106,true);
 api.tick((t,dt)=>{
  if(stage===2)rise=Math.min(1,rise+dt*.614);
  winner.visible=glowBits.dots.visible=rise>0;if(!rise)return;
  const h=rise*rise*(3-2*rise);
  winner.position.set(x+.867,1.714+h*(.253+.103*Math.sin(t*1.612)),z+.125);
  winner.rotation.y=t*.681;winner.scale.setScalar(h);
  for(let i=0;i<36;i++){
   const a=i*2.399+t;
   glowBits.position.setXYZ(i,x+.867+h*.936*Math.cos(a),1.655+h*2.041*((i*.077+t*.29)%1),z+.125+h*.936*Math.sin(a))
  }
  glowBits.position.needsUpdate=true
 });
 api.action({x:x-.872,y:2.426,z:z+1.158,r:3.971,label:()=>stage===2?'品嚐春釀千層塔':'和糖霜熊說話',run(){
  present(stage===2||api.get('harvest',0)===1&&api.get('syrup',0)===1);
  if(stage===2){
   api.burst(x+.867,2.912,z+.295,0x81ebcc);api.say('千層塔在舌尖化開，像春天裡的一陣涼風。')
  }else if(api.get('harvest',0)===1&&api.get('syrup',0)===1){
   stage=2;api.set('recipe',stage);api.burst(x+.867,1.973,z,0xffd276);api.say('糖霜熊捧出一座春釀千層塔，第一口留給你。')
  }else{
   stage=1;api.set('recipe',stage);
   api.say('讓果樹開出桃櫻花，把餐車的汽水調成薄荷，再回來找糖霜熊。',6200)
  }
 }})
}
function feast(api){
 feastPhone=document.documentElement.classList.contains('touch');
 batch('花果長廊',conservatory);
 buildSupperView(api,feastPhone);
 const cloth=diningLinen();
 const note=basicMap(paint(256,152,c=>{
  c.fillStyle='#fae6bd';c.fillRect(0,0,256,152);
  c.strokeStyle='#bf8662';c.lineWidth=3;c.strokeRect(8,8,240,136);
  c.fillStyle='#633133';c.font='bold 53px "Microsoft JhengHei"';c.textAlign='center';
  c.fillText('留給你',128,90);
  c.strokeStyle='#b55d43';c.lineWidth=3;c.beginPath();c.moveTo(61,109);c.quadraticCurveTo(109,98,197,113);c.stroke();
  compassStar(c,218,111,14,4,'#c65836')
 }));
 batch('琥珀長桌',()=>{
  for(const s of sides)for(const z of [7.137,-.722]){
   const idx=(s<0?0:2)+(z<0?0:1);
   banquetTable(5.287*s,z,idx,cloth,note);crown(5.287*s,z)
  }
 });
 point(-4.819,4.087,5.038,0xffb668,21,13);point(4.635,4.364,4.46,0xffbe74,19,13);
 api.portal(0,18.661,'campus',2.093);api.portal(0,-18.516,'dorm',2.213);
 solsticeTree(api);trolleys(api);bakery(api);afternoonTea(api)
}
registerZone({
 id:'feast',name:'燭宴餐廳',spawn:[0,12.772,0,-.158],paths:[[0,0,25.31,39.2]],outdoor:false,
 viewpoints:{cupcakes:[-3.367,14.055,.244,-.189],viaduct:[-10.83,-3.30,-1.378,-.109],clock:[10.83,3.66,1.476,-.154]},
 fog:[0x875450,.0132],light:[0xffefdc,1.884,0xd29da4,0xffcb88,1.32],build:feast
});
})();
