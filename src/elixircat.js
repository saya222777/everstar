'use strict';
// 星釀魔藥課．The traveller can wear any of three coats on a single rig.
function buildElixirCat(parent){
 const {sin,cos,abs,pow,min,max,sqrt}=Math,half=PI/2,sides=[-1,1];
 const soot=0x16132b,ink=0x252043,indigo=0x392f63,plum=0x534382,lilac=0x8979b7;
 const shadow=0xd2c7df,milk=0xfff4ea,snow=0xfffafa,gold=0xfab54c,bronze=0x9b592a;
 const butter=0xffde88,light=0xfff3bc,rose=0xff889d,pink=0xffc1b9,wine=0x892b53;
 const iris=0xffbd39,dusk=0x432036,pupil=0x130d22,gem=0x7df8ed;
 const fur=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x312743,shininess:14});
 const velvet=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x453753,shininess:26});
 const ribbon=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x88404f,shininess:24});
 const gilt=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffcf86,shininess:42,emissive:0x381902});
 const soft=mat({side:T.DoubleSide});
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const blend=(a,b,k)=>tint(a).clone().lerp(tint(b),clamp(k,0,1));
 const fade=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 function gradient(colors,t){
  const f=clamp(t,0,1)*(colors.length-1),i=min(colors.length-2,Math.floor(f));
  return blend(colors[i],colors[i+1],f-i)
 }
 function joint(name,host,x=0,y=0,z=0){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);host.add(node);return node
 }
 const root=joint('星釀貓',parent),body=joint('絨身',root,0,.405,0);
 const head=joint('月瞳',body,0,.209,-.413),eyes=[],ears=[],feet=[];
 function egg(x,y,z,w,h,d,c,m=fur,roll=0,pitch=0,yaw=0){
  const n=max(w,h,d)>.123?24:max(w,h,d)>.037?16:10;
  const geo=cached('elixir-orb'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.684)));
  b.emit(geo,matrix(x,y,z,w,h,d,pitch,yaw,roll),c,m)
 }
 function star(x,y,z,r,c=butter,m=glass){
  const shape=[];
  for(let j=0;j<8;j++){
   const a=j*PI/4,w=j%2?.262:1;
   shape.push([x+.811*r*w*sin(a),y+r*w*cos(a)])
  }
  face(shape,z,c,m)
 }
 function crescent(x,y,z,r,c=butter){
  const shape=[];
  for(let j=0;j<=25;j++){
   const a=1.113+j*(TAU-2.226)/25;
   shape.push([x+r*cos(a),y+r*sin(a)])
  }
  for(let j=0;j<=21;j++){
   const a=4.823-j*3.363/21;
   shape.push([x+r*(.343+.877*cos(a)),y+r*.877*sin(a)])
  }
  face(shape,z,c,gilt,.0016)
 }
 function surface(nx,ny,sample,material){
  const geo=new T.PlaneGeometry(1,1,nx,ny),p=geo.attributes.position,colors=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const [x,y,z,hue]=sample(i/nx,j/ny,i,j),c=tint(hue);
   p.setXYZ(j*(nx+1)+i,x,y,z);colors.push(c.r,c.g,c.b)
  }
  geo.computeVertexNormals();
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),0xffffff,material);
  const buffer=b.parts.get(material).color,offset=buffer.length-colors.length;
  for(let j=0;j<colors.length;j++)buffer[j+offset]=colors[j];
  geo.dispose()
 }
 // Sectioned strands with raised silky ridges and tapered, upturned tips.
 function strand(points,radii,shades,material=fur,n=8,k=7,thickness=1,groove=0){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  path.arcLengthDivisions=32;
  const axes=path.computeFrenetFrames(n,false),center=V();
  const widths=Array.isArray(radii)?radii:[radii,radii];
  const colors=Array.isArray(shades)?shades:null;
  let w;
  surface(k,n,(u,v,i,j)=>{
   if(!i){
    path.getPointAt(v,center);
    const f=v*(widths.length-1),a=min(widths.length-2,Math.floor(f));
    w=widths[a]+(widths[a+1]-widths[a])*(f-a)
   }
   const t=u*TAU+groove*.537*v,hair=cos(t*3+v*.632)*groove;
   const r=w*(1+.049*hair),p=center.clone().addScaledVector(axes.normals[j],r*cos(t))
    .addScaledVector(axes.binormals[j],r*thickness*sin(t));
   const c=colors?gradient(colors,v+.053*hair):shades;
   return [p.x,p.y,p.z,c]
  },material)
 }
 function line(points,width,hue,m=gilt,n=7){strand(points,width,hue,m,n,5)}
 // The forehead, cheeks and chin are one continuous surface. The white
 // blaze narrows between the eyes and spreads into the whisker pads.
 function faceFur(){
  surface(112,60,(u,v)=>{
   const a=TAU*u,h=cos(PI*v),r=sin(PI*v),profile=1-.102*h;
   const x=.344*r*profile*sin(a),z=-.292*r*cos(a),y=.283*h;
   const point=.127-.31*sqrt(.013+abs(x))+.032*cos(3*a);
   const bib=fade((point-y+.708*min(0,cos(a)))/.049)*fade((cos(a)-.366)/.383);
   const mask=.162*cos(9*a+1.31*h)*fade((y-.062)/.112)*fade(2.31*(cos(a)-.398));
   const main=gradient([ink,soot,indigo,plum],.487+.207*h+mask+.042*cos(6*a));
   return [x,y,z,blend(main,milk,bib)]
  },fur);
  for(const s of sides){
   // The longest locks curl away below the ears, shorter strands frame
   // the muzzle, and individual pale guard hairs catch the light.
   for(let j=0;j<6;j++){
    const x=.214-.009*j,y=.094-.048*j,z=-.13+.007*j;
    const out=.411-.009*j+.031*sin(1.271*j);
    strand([[s*x,y,z],[s*(x+.057),y-.022,z-.01],[s*(out-.086),y-.062,z-.013],
     [s*(out-.044),y-.075,z+.004],[s*out,y-.037-.014*j,z+.025]],
     [.074,.083,.064,.035,.0008],j>3?[shadow,milk,snow]:[ink,j===1?indigo:soot,j%2?plum:indigo],fur,12,9,.828,1);
    for(let i=0;i<3;i++){
     const d=.017*i,dy=-.016*i;
     strand([[s*(x+.018),y-.012+dy,z-.062],[s*(x+.069),y-.049+dy,z-.055],
      [s*(out-.099),y-.072+dy,z-.044],[s*(out-.036+d),y-.061-.009*j+dy,z-.016]],
      [.014,.024,.012,.0004],j>3?[shadow,milk,snow]:[ink,indigo,i===2?plum:lilac],fur,8,6,.714,.931)
    }
   }
   strand([[s*.106,.062,-.181],[s*.108,.172,-.167],[s*.134,.216,-.106],[s*.189,.232,-.046]],
    [.022,.047,.036,.002],[soot,indigo,plum],fur,10,8,.59,.71);
   for(let j=0;j<6;j++){
    const h=.142-.046*j,q=.028*sin(j*1.407);
    strand([[.218*s,h,.037],[.287*s,h-.033,.073],[.308*s,h-.07,.123],
     [s*(.349+q),h-.095,.189],[s*(.344+q),h-.092,.244]],
     [.052,.068,.057,.029,.001],[ink,indigo,j>3?shadow:plum],fur,10,7,.799,1);
    strand([[.239*s,h,.09],[.254*s,h-.056,.156],[.291*s,h-.106,.195],[.319*s,h-.097,.246]],
     [.024,.047,.027,.001],[ink,indigo,plum],fur,8,6,.762,.764)
   }
   for(let i=0;i<5;i++){
    const a=(i+1)*.154,x=.336*sin(a),z=.295*cos(a);
    strand([[x*s,.128,z*.626],[x*s,.091,z*.907],[x*1.136*s,.023,z*.988],
     [x*1.316*s,-.068,z*.908],[x*1.531*s,-.086+.046*sin(a*7),z]],
     [.022,.049,.038,.029,.001],[ink,indigo,plum],fur,8,7,.713,.869)
   }
   egg(.064*s,-.103,-.258,.094,.076,.068,milk);
   egg(.213*s,-.098,-.221,.039,.015,.009,0xe58898,soft,0,0,-.523*s);
   for(let j=0;j<3;j++){
    egg((.08+j*.018)*s,-.092-.012*(j%2),-.321+j*.006,.0041,.004,.004,plum,soft);
    const y=-.104-.011*j;
    strand([[s*.107,y,-.316],[s*.193,y+.01-.026*j,-.308],
      [s*.334,y+.025-.039*j,-.328],[s*(.47-.018*j),y+.002-.051*j,-.356+.021*j]],
     [.0024,.0021,.0016,.0004],j===0?butter:snow,glass,10,5)
   }
  }
  egg(0,-.151,-.221,.131,.091,.076,milk);
  // Forehead and muzzle are drawn from the front, facing local -Z.
  at(0,0,0,PI,()=>{
   star(0,.124,.27,.031,butter);
   for(const s of sides)star(.039*s,.14,.255,.01,butter);
   egg(0,-.069,.317,.034,.018,.019,rose,soft);
   face([[-.029,-.068],[0,-.092],[.029,-.068]],.329,rose,soft,.003);
   egg(.009,-.062,.334,.009,.004,.002,0xffedd7,glass);
   line([[0,-.087,.322],[0,-.094,.322],[0,-.106,.32]],.0034,dusk,glass,4);
   for(const s of sides)line([[0,-.104,.322],[.024*s,-.121,.323],[.05*s,-.117,.326],[.069*s,-.099,.328]],.004,dusk,glass,9)
  })
 }
 batch('鬍鬚與雪絨臉頰',faceFur,head,false);
 const tongue=batch('吐舌',()=>{
  egg(0,0,0,.032,.038,.008,dusk,glass);
  egg(0,-.019,-.006,.023,.026,.009,rose,soft)
 },head,false);
 tongue.position.set(0,-.143,-.316);
 function eye(s){
  const socket=joint('琥珀眼',head,.149*s,.006,-.246);
  socket.rotation.y=PI-.408*s;
  const blink=joint('眨眼',socket);
  batch('蜜糖虹膜',()=>{
   egg(0,.005,0,.108,.12,.04,pupil,glass);
   // A domed gradient iris with fine radial amber rays.
   surface(48,11,(u,v)=>{
    const a=TAU*u,w=v*cos(a),h=v*sin(a);
    const striation=.054*cos(25*a+.457*v)+.034*sin(38*a);
    const c=gradient([0xffee84,iris,0xf19726,0xa94a25,dusk],.417+.433*h+.043*cos(PI*v)+striation);
    return [w*.098,h*.109-.002,.018+.036*sqrt(1-v*v),c]
   },glass);
   line([[-.102,.045,.023],[-.067,.103,.024],[0,.122,.018],[.085,.081,.017],[.104,.041,.008]],.006,soot,glass,13)
  },blink,false);
  const gaze=batch('瞳中星光',()=>{
   egg(0,0,0,.061,.081,.024,pupil,glass);
   egg(-.016,.024,.017,.042,.043,.007,0x2b1c42,glass);
   egg(-.028,.046,.024,.023,.027,.005,snow,glass);
   egg(.022,-.039,.021,.011,.011,.004,0xfff3d7,glass);
   star(.036,.03,.024,.017,light);
   egg(.008,.069,.011,.006,.006,.004,snow,glass)
  },blink,false);
  const closed=batch('彎月眼',()=>{
   line([[-.084,0,.011],[-.05,.036,.029],[0,.048,.036],[.055,.027,.027],[.085,-.001,.012]],.008,pupil,glass,11)
  },socket,false);
  eyes.push({s,gaze,blink,closed})
 }
 function ear(s){
  const flake=batch('耳尖絨',()=>{
   for(const inner of [false,true]){
    const size=inner?.749:1;
    surface(16,14,(u,v)=>{
     const angle=u*TAU,vv=v*size+(inner?.096:0);
     const w=(.166-.055*v)*pow(max(.0001,1-v),.728)*size+.003;
     const x=s*(.088*vv+w*cos(angle)),y=.02+vv*.334;
     const z=-.012+.037*vv+.641*w*sin(angle)-(inner?.051:0);
     const tint=inner?gradient([wine,rose,pink],.896*v+.143*cos(2*angle)):
      gradient([ink,indigo,plum,lilac],.83*v+.14*sin(angle));
     return [x,y,z,tint]
    },inner?soft:fur)
   }
   for(let j=0;j<4;j++){
    const x=j*.028-.037;
    strand([[x*s,.078,-.08],[(x+.018)*s,.153,-.097],[(x+.061)*s,.197+.044*sin(j*1.8),-.091]],
     [.03,.034,.001],[plum,lilac,milk],fur,7,6,.731,.74)
   }
   for(let j=0;j<3;j++)strand([[.061*s,.226,.004],[.105*s,.3,.041],[s*(.114+.019*j),.373+.015*j,.055]],
    [.013,.012,.0008],[indigo,lilac],fur,7,5);
   if(s>0){
    ring(.129,.162,-.036,.034,.006,gold,gilt,0,0,0,18);
    egg(.129,.104,-.036,.016,.024,.015,gem,glass)
   }
  },head,false);
  flake.position.set(.213*s,.118,.013);ears.push({s,flake})
 }
 for(const s of sides){eye(s);ear(s)}
 // A floppy miniature faculty hat. The brim is curled to clear both ears,
 // and the bell at the bent tip swings independently.
 const hat=joint('月鉤巫帽',head,0,.249,-.016);
 function brim(u,v){
  const a=u*TAU,r=.109+v*.162;
  return [r*sin(a),.012+v*v*(.034*cos(2*a+.454)-.018*sin(3*a))+.009*sin(v*PI),r*.954*cos(a)]
 }
 function hatBand(u,v){
  const a=TAU*u,r=.167-.032*v;
  return [r*sin(a)+.006*v,.046+.08*v,r*cos(a)*.991]
 }
 function edge(fn,v,width,c,m,n=52){
  strand(Array.from({length:22},(_,i)=>fn(i/21,v)),width,c,m,n,6)
 }
 batch('帽尖與月金緞帶',()=>{
  surface(48,8,(u,v)=>[...brim(u,v),0xffffff],velvet);
  edge(brim,1,.008,gold,gilt);edge(brim,.897,.0021,light,glass);
  surface(40,30,(u,v)=>{
   const a=TAU*u,q=1-v;
   const r=.006+.176*q**1.12*(1+.023*cos(7*a+v*3));
   const h=.305*v+.049*sin(PI*v)-.056*v**7;
   return [r*sin(a)+.216*v**3.29,h+.009*cos(a*2+.56)*q,r*cos(a)+.035*v*v,0xffffff]
  },velvet);
  surface(36,5,(u,v)=>[...hatBand(u,v),0xffffff],ribbon);
  for(const v of [0,1])edge(hatBand,v,.004,gold,gilt,36);
  strand([[.012,.152,-.119],[.076,.207,-.065],[.093,.257,.012],[.123,.264,.024],[.198,.248,.039]],
   [.004,.003,.003,.002,.002],gold,gilt,15,5);
  for(let j=0;j<14;j++){
   const a=j*TAU/14;
   at(.162*sin(a),.086,.159*cos(a),a,()=>star(0,0,.001,j%2?.012:.019,butter))
  }
  for(const dir of [0,PI])at(0,.093,0,dir,()=>{
   ring(0,0,.169,.062,.0068,gold,gilt,0,0,0,24);
   egg(0,0,.171,.056,.055,.012,ink,soft);
   crescent(-.004,0,.185,.043);star(.016,0,.189,.018,gem);
   for(const s of sides){
    line([[.046*s,.012,.161],[.102*s,.006,.14],[.136*s,.027,.119]],.0047,butter);
    egg(.072*s,.003,.154,.008,.008,.008,butter,gilt)
   }
  });
  for(let j=0;j<14;j++){
   const a=j*2.392,v=.366+.182*(j%4)/3,r=.011+.178*(1-v)**1.12;
   const h=.305*v+.049*sin(PI*v)-.056*v**7;
   at(.216*v**3.29+r*sin(a),h,.035*v*v+r*cos(a),a,()=>star(0,0,.002,j%3?.009:.014,butter))
  }
  strand([[-.076,.066,-.146],[-.168,.13,-.052],[-.212,.219,.031],[-.182,.282,.074]],
   [.004,.042,.027,.001],[0x42a8ac,gem,light],soft,12,7,.53,.726);
  line([[-.074,.068,-.149],[-.184,.139,-.081],[-.219,.22,.002],[-.183,.282,.073]],.0026,gold,gilt,12);
  egg(.218,.246,.031,.017,.021,.018,gold,gilt)
 },hat,false);
 const tassel=batch('帽尖星墜',()=>{
  beam(0,0,0,0,-.066,0,.0028,butter,gilt,5);
  ring(0,-.1,0,.033,.004,gold,gilt,0,0,0,17);
  star(0,-.101,0,.043,light);
  egg(0,-.149,0,.009,.013,.009,gem,glass)
 },hat,false);
 tassel.position.set(.219,.246,.031);
 const shine=0x8eeed9;
 batch('星絨長毛',()=>{
  egg(0,.016,.015,.264,.219,.491,indigo);
  egg(0,-.039,.016,.234,.195,.402,milk);
  egg(0,.021,.288,.265,.239,.273,ink);
  for(const s of sides){
   for(let j=0;j<8;j++){
    const y=.169-.031*j,z=.343+.033*sin(j*1.34);
    strand([[.159*s,y,z],[.182*s,y-.048,z+.106],[.204*s,y-.089,z+.144],[.214*s,y-.161,z+.203]],
     [.054,.076,.043,.001],[indigo,j%2?ink:indigo,j<4?plum:lilac],fur,8,7,.801,.774)
   }
   for(let j=0;j<5;j++){
    const z=-.189+.096*j;
    strand([[.199*s,-.029,z],[.211*s,-.108,z+.016],[.215*s,-.174,z+.086],[.23*s,-.219,z+.107]],
     [.035,.067,.033,.001],[indigo,shadow,milk],fur,8,7,.869,.806)
   }
  }
  for(let j=-4;j<=4;j++){
   const x=.043*j,y=-.018+.023*abs(j);
   strand([[x,y,-.342],[1.115*x,y-.054,-.424],[x,y-.141,-.437],[x*1.214,y-.216+.025*sin(3.67*j),-.384]],
    [.052,.072,.049,.001],[shadow,milk,snow],fur,9,8,.936,1)
  }
  strand([[-.231,.094,-.261],[-.211,.018,-.362],[0,-.024,-.464],[.211,.018,-.362],[.231,.094,-.261]],
   .029,0xffffff,ribbon,22,8);
  at(0,-.042,-.472,PI,()=>{
   for(const s of sides){
    strand([[0,0,0],[s*.079,.027,-.016],[.101*s,-.006,-.017],[.086*s,-.031,0],[0,-.018,0]],.023,0xffffff,ribbon,14,7);
    face([[.008*s,-.005],[.046*s,-.121],[.061*s,-.086],[.101*s,-.093],[.068*s,-.013]],-.011,0xffffff,ribbon,.009)
   }
   ring(0,-.004,.024,.039,.0059,gold,gilt,0,0,0,16);
   egg(0,-.004,.024,.034,.034,.022,shine,glass);
   egg(0,-.069,.029,.043,.042,.042,gold,gilt);
   ring(0,-.07,.028,.043,.004,light,gilt,half,0,0,18);
   star(0,-.072,.073,.017,light)
  })
 },body,false);
 // Embroidered velvet. A lunar crest and two charted constellations run
 // down the back, framed by twin gilt scallops along the hem.
 function brocade(hue,shade,accent){
  const map=paint(1024,768,(ctx,w,h)=>{
   const g=ctx.createLinearGradient(0,0,0,h);
   g.addColorStop(0,shade);g.addColorStop(.623,hue);g.addColorStop(1,shade);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   function path(d,c,width){
    const obj=new Path2D(d);
    if(width){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke(obj)}
    else{ctx.fillStyle=c;ctx.fill(obj)}
   }
   function sun(x,y,r,c,n=4){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    ctx.beginPath();ctx.fillStyle=c;
    for(let i=0;i<2*n;i++){
     const a=PI*i/n,t=i%2?.291:1;
     ctx.lineTo(.871*t*sin(a),t*cos(a))
    }
    ctx.closePath();ctx.fill();ctx.restore()
   }
   const f='#ffdc8c',warm='#d19048',hi='#fff7c2';
   for(let j=0;j<83;j++)sun(36+((31+j*243.63)%952),154+((21+117*j)%443),j%3?3.8:5.2,'#ffeac199');
   for(const [p,l,c] of [[9,8,warm],[25,3,hi],[45,6,f]])path('M '+p+' 0 V '+(h-p)+' H '+(w-p)+' V 0',c,l);
   for(let j=0;j<15;j++){
    const x=64+j*64;
    sun(x,677,j%2?11:16,j%2?hi:accent)
   }
   path('M 49 611 Q 512 699 975 611',warm,4);
   path('M 49 595 Q 512 687 975 595',f,3);
   for(const s of sides){
    ctx.save();ctx.translate(512,0);ctx.scale(s,1);
    path('M36 548 C142 531 135 398 226 427 S279 560 217 528 Q196 504 229 483',f,7);
    path('M54 568 Q162 534 154 481 M269 491 Q383 457 353 311',warm,4);
    path('M162 560 L192 496 L194 551 L233 561 L173 574 Z',accent);
    path('M131 330 L177 189 L222 308 L319 220 L401 364',f,3);
    for(const [x,y,n] of [[131,330,18],[177,189,23],[222,308,28],[319,220,21],[401,364,18],[231,482,20],[329,533,31]])sun(x,y,n,hi);
    ctx.restore()
   }
   for(const [r,c,b] of [[158,warm,6],[146,f,3],[134,accent,4]]){
    ctx.beginPath();ctx.arc(512,386,r,0,TAU);ctx.strokeStyle=c;ctx.lineWidth=b;ctx.stroke()
   }
   path('M530 270 C382 286 399 506 532 501 C633 493 644 384 614 338 C594 452 459 378 530 270 Z',f);
   sun(555,325,49,hi);sun(563,434,12,accent);sun(512,572,46,hi,6)
  });
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;return map
 }
 const robes=[['#453579','#211c45','#91f9fc'],['#197c79','#103853','#ffd577'],['#425ba1','#26315a','#b9feff']];
 const maps=[];
 const clothMaterial=new T.MeshPhongMaterial({side:T.DoubleSide,specular:0x333149,shininess:14});
 const cloakGeo=new T.PlaneGeometry(1,1,42,30);
 const cape=new T.Mesh(cloakGeo,clothMaterial);body.add(cape);cape.name='星圖半披風';cape.frustumCulled=false;
 function drape(t,run){
  const attrs=cloakGeo.attributes.position;
  for(let i=0;i<=42;i++){
   const u=i/21-1,f=abs(u);
   for(let j=0;j<=30;j++){
    const v=j/30,a=u*(1.542+.421*v);
    const r=.254+.051*sin(PI*v*.761)+.008*cos(17*u)*v;
    const x=r*sin(a),y=.044+.909*r*cos(a)+.019*cos(12*u)*v*v+.025*v*v*sin(t*4.02+u*5)+.051*v*run;
    const z=-.286+v*(.681-.148*f**1.591+.024*cos(10*u))+.101*f*(1-v);
    attrs.setXYZ(j*43+i,x,y,z)
   }
  }
  attrs.needsUpdate=true;cloakGeo.computeVertexNormals()
 }
 // The white mittens have a separate carpal joint. Their soles can face
 // the camera without turning the forearm when the cat offers its paw.
 for(const side of sides)for(const rear of [false,true]){
  const shoulder=joint('肩髖',root,.137*side,.379,rear?.283:-.263);
  const knee=joint('步伐',shoulder,0,-.21,0);
  const paw=joint('白手套',knee,0,-.209,0);
  batch('長絨',()=>{
   egg(0,-.041,0,rear?.117:.102,.168,rear?.156:.104,indigo);
   strand([[0,-.036,0],[0,-.12,0],[0,-.203,0]],
    [rear?.115:.094,.093,.077],[ink,indigo,plum],fur,9,11);
   egg(0,-.195,0,.086,.091,.083,plum);
   for(let j=-2;j<=2;j++){
    const a=j*.649,u=side*cos(a),v=sin(a);
    strand([[.071*u,-.023,.094*v],[.087*u,-.089,.109*v],[.102*u,-.159,.097*v],[.113*u,-.167,.126*v]],
     [.029,.046,.021,.0007],[ink,indigo,plum,lilac],fur,8,6,.867,.927)
   }
  },shoulder,false);
  batch('星襪',()=>{
   strand([[0,.022,0],[0,-.081,0],[0,-.164,0],[0,-.204,0]],
    [.081,.074,.066,.073],[plum,shadow,milk,milk],fur,12,11);
   for(let j=0;j<6;j++){
    const x=.057*cos(j*TAU/6),z=.058*sin(j*TAU/6);
    strand([[x,-.057,z],[x*1.077,-.106,z],[x*1.386,-.177,z*1.42]],
     [.018,.026,.0006],[shadow,milk,snow],fur,6,6)
   }
  },knee,false);
  batch('梅花肉球',()=>{
   egg(0,.008,-.017,.091,.068,.101,milk);
   for(let j=0;j<4;j++){
    const a=j-1.5,x=a*.043,z=-.102+.012*a*a;
    egg(x,-.009,z,.034,.048,.051,snow);
    egg(x,-.049,z,.022,.011,.027,rose,soft);
    egg(x,-.057,z+.004,.009,.003,.012,pink,soft)
   }
   for(const k of [-1,1])egg(.022*k,-.051,-.015,.031,.013,.034,rose,soft);
   egg(0,-.052,-.037,.029,.015,.035,rose,soft)
  },paw,false);
  feet.push({side,rear,shoulder,knee,paw})
 }
 // The plume is skinned along eleven bones to keep the colour bands and
 // individual fur tips attached to its central curve during a swish.
 const tailBase=joint('星雲尾',body,0,.047,.392),tailBones=[];
 const tailBatch=batch('銀毫',()=>{
  const tones=[ink,indigo,plum,ink,indigo,plum,indigo,plum,lilac,shadow,milk,snow];
  const plumeSize=t=>(.066+.076*sin(PI*t))*(1-.973*pow(t,4));
  surface(24,31,(u,v)=>{
   const a=u*TAU+.626*v,h=.089*cos(a*8)*sin(PI*v),r=plumeSize(v)*(1+h);
   return [r*cos(a),r*sin(a),v*.923,gradient(tones,v+.021*cos(a*4))]
  },fur);
  for(let j=0;j<8;j++)for(let i=0;i<13;i++){
   const a=i*TAU/13+j*.19,k=.026+.091*j;
   const tuft=(t,r,turn)=>[r*cos(a+turn),r*sin(a+turn),.923*t];
   const r=plumeSize(k);
   const end=.264+.048*sin(2.37*i+j);
   strand([tuft(k,.847*r,0),tuft(k+.083,1.02*r,.039),tuft(k+.154,1.09*r,.136),
    tuft(k+end,1.21*r*max(.154,1-1.43*k*k),.235)], [.026,.036,.028,.0009],
    [gradient(tones,k-.032),gradient(tones,k+.125),gradient(tones,k+.247)],fur,10,7,.79,.73)
  }
  for(let j=0;j<9;j++){
   const a=j*TAU/9;
   strand([[.06*cos(a),.059*sin(a),.781],[.084*cos(a),.081*sin(a),.883],
    [.016+.033*cos(a),.042*sin(a),.946+.057*sin(2.31*j)]],[.045,.047,.0006],[shadow,milk,snow],fur,8,7,.691,.71)
  }
 },tailBase,false);
 const plumeGeometry=tailBatch.children[0].geometry;
 tailBase.remove(tailBatch);
 const tail=new T.SkinnedMesh(plumeGeometry,fur);
 tail.name='蓬鬆銀毫';tail.frustumCulled=false;
 const tailIndices=[],weights=[],pos=plumeGeometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const v=clamp(pos.getZ(i)*10,0,10),j=min(9,Math.floor(v)),r=v-j;
  tailIndices.push(j,j+1,0,0);weights.push(1-r,r,0,0)
 }
 plumeGeometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(tailIndices,4));
 plumeGeometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 tailIndices.length=weights.length=0;
 for(let i=0;i<=10;i++){
  const bone=new T.Bone();bone.position.z=.1*i;
  tailBones.push(bone);tail.add(bone)
 }
 tail.updateMatrixWorld(true);tail.bind(new T.Skeleton(tailBones));tailBase.add(tail);
 const tailPoint=V(),direction=V();
 function sweepTail(t,run,joy){
  tailPoint.set(0,0,0);
  for(let j=0;j<=10;j++){
   const v=.1*j,a=t*2.264-2.835*v;
   const lateral=.83+.228*sin(a)+.234*cos(v*4.666)-.881*pow(v,4)+joy*.071;
   const elevation=.402+2.236*v+.196*sin(3.711*v-t*1.788)-run*(.479+.264*sin(t*4.741-v));
   const bone=tailBones[j];bone.position.copy(tailPoint);
   bone.rotation.set(-elevation,lateral,.236*sin(a),'XYZ');
   direction.set(0,0,.101).applyQuaternion(bone.quaternion);
   tailPoint.add(direction)
  }
 }
 // Coat colours are remapped in the original vertex order on demand.
 // Paw pads, white feet and the amber irises keep their original colours.
 const swatches=[[soot,ink,indigo,plum,lilac,shadow,milk],
  [0x904528,0xbd5a2e,0xe9843f,0xffb761,0xffd49c,0xffe8c7,milk],
  [0x516697,0x839ed0,0xa4c8f6,0xccedff,0xd9f7ff,0xe5f9ff,snow]];
 const original=swatches[0].map(tint),coats=[];
 root.traverse(o=>{
  if(!o.isMesh||o.material!==fur)return;
  const attr=o.geometry.attributes.color;
  coats.push({attr,initial:attr.array.slice()})
 });
 const outfit=[[0x454576,0xb43856],[0x226568,0xb23843],[0x425f9f,0x3893af]];
 let palette=-1;
 function setCoat(index=0){
  index=clamp(Math.trunc(index)||0,0,2);
  if(index===palette)return;
  palette=index;
  velvet.color.set(outfit[index][0]);ribbon.color.set(outfit[index][1]);
  if(!maps[index])maps[index]=brocade(...robes[index]);
  clothMaterial.map=maps[index];clothMaterial.needsUpdate=true;
  const c=new T.Color(),tones=swatches[index].map(tint);
  for(const {attr,initial} of coats){
   if(!index)attr.array.set(initial);
   else for(let j=0;j<initial.length;j+=3){
    const b=initial[j+2];
    let k=0;
    while(k<original.length-2&&b>original[k+1].b)k++;
    const f=clamp((b-original[k].b)/(original[k+1].b-original[k].b),0,1);
    c.lerpColors(tones[k],tones[k+1],f).toArray(attr.array,j)
   }
   attr.needsUpdate=true
  }
 }
 setCoat(0);
 const enchant=batch('心願星',()=>{
  const shape=[];
  for(let j=0;j<32;j++){
   const a=j*TAU/32;
   shape.push([.046*sin(a)**3,.0031*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))])
  }
  face(shape,-.004,rose,glass,.008);
  star(.019,.018,-.005,.011,snow);
  for(let j=0;j<6;j++){
   const a=TAU*j/6;star(.083*cos(a),.069*sin(a),.009*sin(a),j%2?.011:.018,j%2?gem:light)
  }
 },root,false);
 function animate(t,phase=0,run=0,joy=0,air=0){
  run*=1-air;
  const step=phase*2.14,wave=fade(joy),bob=.021*run*(.27-cos(2*step));
  const breath=.005*sin(t*2.691)*(1-run);
  body.position.y=.405+bob+breath+.013*wave;
  body.rotation.z=.033*run*sin(step)+.04*wave;
  body.rotation.x=.033*run*cos(2*step)+.056*wave+.14*air;
  head.rotation.set(.036*sin(t*2.114)+.024*run*cos(2*step)+.114*wave,
   .153*sin(1.557*t)*(1-run)+.027*sin(step)*run,.049*cos(1.887*t)+.222*wave);
  const blinkT=(t+1.071)%5.691;
  const shut=max(0,1-abs(blinkT-1.94)*8.78,1-abs(blinkT-4.063)*8.31,1-abs(blinkT-4.393)*9.46);
  for(const {s,gaze,blink,closed} of eyes){
   const openness=max(.013,1-fade(max(shut,s===1?wave*.985:0)));
   blink.visible=openness>.116;closed.visible=!blink.visible;
   blink.scale.y=openness;
   gaze.position.set(s*.022+.006*sin(2.106*t),.009+.008*cos(.958*t),.049)
  }
  for(const {s,flake} of ears){
   const twitch=pow(.5+.5*sin(2.483*t+s),18);
   flake.rotation.set(-.083*run-.154*wave,.086*s+.286*s*twitch,-s*(.082+.141*twitch+.04*run*cos(2*step)))
  }
  tongue.visible=wave>.037;tongue.scale.y=wave;
  enchant.visible=wave>.116;
  enchant.scale.setScalar(wave*(.907+.114*cos(7*t)));
  enchant.position.set(.453+.023*sin(3.19*t),.578+.038*cos(5.11*t),-.608);
  enchant.rotation.z=-.181+.134*cos(3.219*t);
  hat.rotation.set(-.119+.047*run*sin(2*step),.185,.166+.019*sin(2*t)+wave*.067);
  tassel.rotation.set(.147*sin(2*t)+.373*run*sin(step),0,.154*sin(1.9*t)+.324*run*cos(step));
  for(const {side,rear,shoulder,knee,paw} of feet){
   const q=step+(side===1?PI:0)+(rear?PI+.23:0);
   const signal=side===1&&!rear?wave:0;
   const stride=(.156*sin(q)+.019*sin(3*q))*run;
   const rise=run*.109*max(0,cos(q))**1.329;
   const dy=.314+bob+breath-rise-signal*(.302+.033*sin(7.631*t))-.113*air*(1-signal);
   const reach=(stride+(rear?.17:-.18)*air)*(1-signal)-signal*.34;
   const bend=Math.acos(clamp(Math.hypot(dy,reach)/.419,.014,.998))*(rear?1:-1);
   const a=Math.atan2(-reach,dy);
   shoulder.position.y=.379+bob+breath;
   shoulder.position.x=.137*side+signal*.139;
   shoulder.rotation.x=a+bend;
   knee.rotation.x=-2*bend;
   paw.rotation.x=-a+bend+signal*(1.337+.213*sin(t*7.631))-.141*run*max(0,cos(q));
   paw.rotation.z=.378*signal*sin(t*7.631)
  }
  sweepTail(t,run,wave);drape(t,run)
 }
 animate(0,0,0,0);
 return {root,animate,setCoat}
}
