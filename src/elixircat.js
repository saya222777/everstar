'use strict';
// Project separately animated details onto the measured front envelope of a
// particular sculpt. Coordinates are local to the head (or vessel), Y up.
function elixirDepth({width,ymin,ymax,n,m,z}){
 return function(x,y){
  const u=clamp((x/width+1)*(n-1)*.5,0,n-1),v=clamp((y-ymin)/(ymax-ymin)*(m-1),0,m-1);
  const i=Math.min(n-2,Math.floor(u)),j=Math.min(m-2,Math.floor(v)),k=i+j*n;
  return (1-v+j)*(z[k]+(u-i)*(z[k+1]-z[k]))+(v-j)*(z[k+n]+(u-i)*(z[k+n+1]-z[k+n]))
 }
}

// 星釀魔藥課．The traveller can wear any of three coats on a single rig.
function buildElixirCat(parent){
 const {sin,cos,abs,pow,min,max,sqrt}=Math,half=PI/2,sides=[-1,1];
 const snow=0xfffafa,gold=0xfab54c,bronze=0x9b592a;
 const butter=0xffde88,light=0xfff3bc,rose=0xff889d,gem=0x7df8ed;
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
 const root=joint('星釀貓',parent),skin=creatureSkin(sugarcatData,'變身貓','plush');
 root.add(skin.root);
 const {Body:body,Head:head,Tail:tail,Bend:bend,Tip:tip}=skin.rig,eyes=[],ears=[],feet=[];
 const bodyY=body.position.y;
 const maskZ=elixirDepth(sugarcatData.face);
 const coatTone={value:0};
 // Reuse one texture and the same four-foot skeleton for all three forms.
 // The blue highlights and the deeper bars are dyed independently. Warm
 // areas (white stockings, inner ears, muzzle) retain their painted shading.
 const dress=skin.mesh.material,plushLight=dress.onBeforeCompile;
 dress.addEventListener('dispose',()=>dress.map?.dispose());
 dress.customProgramCacheKey=()=>'starwort-sugarcat';
 dress.onBeforeCompile=shader=>{
  plushLight(shader);shader.uniforms.coatTone=coatTone;
  shader.vertexShader='varying vec3 restPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n restPosition=position;');
  shader.fragmentShader='uniform float coatTone; varying vec3 restPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 paint=diffuseColor.rgb;
   if(paint.g<.075) paint=vec3(.905,.876,.864);
   // In bind space the dark coat runs down to the eyelids, with a
   // narrow blaze at the bridge of the nose and white paws and tail tip.
   vec3 p=restPosition;
   float stripe=smoothstep(.2,.62,paint.r);
   float coatArea=smoothstep(-.008,.113,paint.b-paint.r);
   float paws=smoothstep(.105,.143,p.y);
   float tip=smoothstep(.68,.81,p.y)*smoothstep(.16,.28,p.z);
   float ear=smoothstep(.657,.723,p.y)*smoothstep(.143,.199,abs(p.x))*smoothstep(.04,.191,paint.r-paint.b);
   float muzzle=smoothstep(.282,.422,-p.z)*smoothstep(.247,.332,p.y);
   float blaze=smoothstep(.541,.615,p.y+.094*(1.-exp(-82.*p.x*p.x)));
   float midnight=max(coatArea,paws*(1.-muzzle*(1.-blaze)));
   float band=smoothstep(.19,.37,p.z);
   vec3 plum=mix(vec3(.025,.012,.043),vec3(.081,.041,.123),stripe);
   plum+=band*stripe*vec3(.083,.026,.042);
   vec3 apricot=mix(vec3(.725,.233,.069),vec3(1.,.602,.312),stripe);
   if(coatTone<.5) diffuseColor.rgb=mix(paint,plum,midnight*(1.-max(tip,ear)));
   else if(coatTone<1.5) diffuseColor.rgb=mix(paint,apricot,max(coatArea,.695*band*paws*(1.-tip)));
   else diffuseColor.rgb=mix(paint,paint*vec3(.762,.793,.865),coatArea*.71);
  `)
 };
 function egg(x,y,z,w,h,d,c,m=soft,roll=0,pitch=0,yaw=0){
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
  face(shape,z,c,gilt,.016)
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
 function strand(points,radii,shades,material=soft,n=8,k=7,thickness=1,groove=0){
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
 batch('杏仁臉',()=>{
  const z0=maskZ(0,-.04);
  for(const s of sides){
   surface(14,5,(u,v)=>{
    const a=u*TAU,x=s*(.259+.049*v*cos(a)),y=-.082+.027*v*sin(a)+.004*v*cos(a);
    return [x,y,maskZ(x,y)-.003,blend(0xffa486,0xffc9af,v*v)]
   },glass)
  }
  egg(0,-.04,z0-.003,.032,.019,.022,0xec7861,soft);
  egg(.008,-.034,z0-.025,.009,.0044,.002,0xffedda,glass);
  line([-.056,-.064,-.071].map(y=>[0,y,maskZ(0,y)-.011]),.004,0x8f402b,glass);
  for(const s of sides){
   const pts=[[0,-.07],[.022,-.087],[.043,-.089],[.064,-.082],[.073,-.069]];
   line(pts.map(([a,y])=>[s*a,y,maskZ(s*a,y)-.005]),.004,0x9e472c,glass,10)
  }
 },head,false);
 const blaze=batch('夜莓的額星',()=>at(0,.128,maskZ(0,.128)-.003,PI,()=>star(0,0,0,.061,snow),1,-.405),head,false);
 const tongue=batch('杏糖的笑容',()=>{
  surface(16,10,(u,v)=>{
   const x=.058*(u*2-1),a=x/.058;
   const top=-.069-.019*sin(2.19*abs(a));
   const bottom=-.085-.071*sqrt(1-a*a),y=top+(bottom-top)*v;
   return [x,y,maskZ(x,y)-.0035,0x782b22]
  },glass);
  surface(16,6,(u,v)=>{
   const x=.049*(u*2-1),a=x/.049;
   const top=-.123+.02*sqrt(1-a*a),bottom=-.122-.032*sqrt(1-a*a),y=top+(bottom-top)*v;
   return [x,y,maskZ(x,y)-.005,0xff9883]
  },glass)
 },head,false);
 // These are the enamel inserts only. One texture per coat, independent
 // of the lighting of the fur. A moving lid masks the glints during a blink.
 const maps=[];
 function irises(index){
  const tex=paint(768,384,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);ctx.scale(w/.594,h/.297);
   for(const s of sides){
    ctx.save();ctx.translate(s*.15,-.019);ctx.scale(s*.875,.868);
    const night=index===0,apricot=index===1;
    const shape=new Path2D(night?
     'M-.09 -.002 Q-.005 .005 .095 -.054 C.116 .075 -.047 .12 -.09 -.002Z':
     'M-.085 .007 C-.085 -.127 .091 -.128 .091 .001 C.091 .122 -.085 .115 -.085 .007Z');
    ctx.save();ctx.clip(shape);
    ctx.fillStyle='#fff3db';ctx.fillRect(-.12,-.11,.24,.25);
    ctx.translate(night?-.016:index===1?-.007:-.018,night?.009:-.009);
    ctx.scale(1,1.19);
    const grad=ctx.createLinearGradient(0,-.06,0,.082);
    for(const [v,c] of [[0,'#301422'],[.39,'#592221'],[.78,'#df7016'],[1,'#ffdb5e']])grad.addColorStop(v,c);
    function oval(x,y,rx,ry,c){
     ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()
    }
    oval(0,0,.074,.081,grad);oval(0,-.016,.052,.058,'#391a18');
    const cx=-.017*s;
    if(apricot){
     ctx.fillStyle='#fffce8';ctx.beginPath();
     for(let k=0;k<8;k++){const a=k*PI/4,r=k%2?.011:.033;ctx.lineTo(cx+r*sin(a),-.018+r*cos(a))}
     ctx.closePath();ctx.fill();oval(.032*s,-.017,.006,.005,'#fffde9')
    }else oval(cx,night?.008:-.021,.014,.012,'#fff8e1');
    ctx.restore();
    ctx.strokeStyle='#43201b';ctx.lineCap='round';ctx.lineWidth=night?.014:.011;
    ctx.stroke(new Path2D(night?'M-.089 -.002 Q-.001 .005 .106 -.062':'M-.085 .009 C-.083 -.107 .067 -.121 .09 -.018 Q.098 -.008 .104 -.012'));
    if(!night){
     ctx.strokeStyle=apricot?'#954326':'#9ea0bf';ctx.lineWidth=.014;
     ctx.beginPath();ctx.moveTo(-.034,-.108);ctx.quadraticCurveTo(.006,-.144,.039,-.117+.007*s);ctx.stroke()
    }
    ctx.restore()
   }
  });
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  return tex
 }
 const eyeMat=new T.MeshBasicMaterial({transparent:true,alphaTest:.018,depthWrite:false,side:T.FrontSide,map:maps[0]=irises(0)});
 const lids={value:new T.Vector2(1,1)};
 eyeMat.onBeforeCompile=shader=>{
  shader.uniforms.kittenLids=lids;
  shader.fragmentShader='uniform vec2 kittenLids;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float lid=mix(kittenLids.x,kittenLids.y,step(.5,vMapUv.x));
   float radius=(abs(vMapUv.x-.5)*.594-.15)/.092;
   float arc=radius*radius, localY=(vMapUv.y-.5)*.297-.019;
   float upper=mix(.029,.116,lid)-.041*arc;
   float lower=mix(.029,-.118,lid)-.031*arc;
   if (localY<.102 && (localY>upper || localY<lower)) discard;
   if (localY<.102 && upper-localY<.008 && lid<.95) diffuseColor.rgb=vec3(.081,.024,.012);
  `)
 };
 const patch=new T.PlaneGeometry(.594,.297,36,18),points=patch.attributes.position;
 for(let j=0;j<points.count;j++){
  const x=points.getX(j),y=points.getY(j)+.008;
  const dist=((abs(x)-.165)**2+(y-.008)**2)/.015;
  points.setXYZ(j,-x,y,maskZ(-x,y)-.005-.005*max(0,1-dist))
 }
 const irisPatch=new T.Mesh(patch,eyeMat);irisPatch.name='琥珀眼';head.add(irisPatch);
 for(const s of sides){
  const closed=batch('彎月眼',()=>{
   const pts=[[-.073,-.004],[-.034,.028],[.008,.035],[.046,.023],[.076,.002]];
   line(pts.map(([d,y])=>[(.15+d)*s,y+.019,maskZ((.15+d)*s,y+.019)-.007]),.008,0x502719,glass,14)
  },head,false);
  eyes.push({s,closed});
  const side=s<0?'L':'R';
  ears.push({s,flake:skin.rig['Ear.'+side]})
 }
 // A softened, bent cap. The bell turns independently with every step.
 const hat=joint('月鉤巫帽',head,0,.247,-.047);
 hat.scale.set(.861,.839,.931);
 batch('月牙帽針',()=>{
  const brim=(a,v)=>{
   const r=.14+.103*v;
   return [r*sin(a),.008+v*v*(.024*cos(2*a)-.013*sin(3*a)),r*.946*cos(a)]
  };
  surface(44,6,(u,v)=>[...brim(u*TAU,v),0xffffff],velvet);
  strand(Array.from({length:27},(_,i)=>brim(i*TAU/26,1)),.016,0xffffff,velvet,52,8);
  surface(36,22,(u,v)=>{
   const a=u*TAU,q=1-v,theta=1.982*v*v;
   const r=.022+.153*q**.733;
   return [.286*v*v*v+r*sin(a)*cos(theta),.009+.502*v-.403*v**3+.036*v*v-r*sin(a)*sin(theta),r*cos(a)+.03*v*v,0xffffff]
  },velvet);
  at(0,.116,-.177,PI,()=>crescent(0,0,0,.067,0xffcc60),1,.296);
  egg(.288,.144,.028,.031,.032,.03,0xffffff,velvet)
 },hat,false);
 const tassel=batch('帽尖鈴鐺',()=>{
  beam(0,0,0,0,-.042,0,.007,bronze,gilt,8);
  egg(0,-.078,0,.048,.048,.048,gold,gilt);
  ring(0,-.078,0,.046,.003,bronze,gilt,half,0,0,16);
  egg(0,-.092,-.047,.009,.009,.004,0x5d2b18,glass);
  line([[0,-.093,-.047],[0,-.115,-.036],[0,-.126,-.007]],.003,0x5d2b18,glass)
 },hat,false);
 tassel.position.set(.288,.139,.027);
 batch('短披肩',()=>{
  const rim=(a,v)=>{
   const r=.286+.132*v,h=cos(a),back=max(0,h);
   return [r*sin(a), .202-.215*v+.038*h*h+.292*back**.77*v+.114*back*(1-v)+.026*sin(PI*v),-.212+r*.889*h]
  };
  surface(48,12,(u,v)=>[...rim(u*TAU,v),0xffffff],velvet);
  strand(Array.from({length:33},(_,i)=>rim(i*TAU/32,1)),.012,gold,gilt,56,6);
  at(0,.006,-.593,PI,()=>{
   for(const s of sides){
    egg(s*.053,0,-.005,.066,.046,.03,0xffffff,ribbon,s*.243);
    strand([[0,-.009,0],[.046*s,-.064,-.018],[s*.08,-.101,-.061]],[.026,.034,.042],0xffffff,ribbon,9,8,.715)
   }
   egg(0,0,.023,.033,.033,.031,0xffffff,ribbon)
  })
 },body,false);
 for(const side of sides)for(const rear of [false,true]){
  const paw=skin.rig[(rear?'Rear':'Front')+(side<0?'.L':'.R')];
  feet.push({side,rear,paw,rest:paw.position.clone()});
  if(side===-1&&!rear)feet[feet.length-1].pads=batch('梅花肉球',()=>{
   for(let j=0;j<4;j++){
    const i=j-1.5,x=.036*i,z=-.047+.012*i*i;
    egg(x,-.066,z,.016,.011,.02,0xf88778,soft)
   }
   for(const k of [-1,1])egg(.015*k,-.071,.018,.027,.013,.029,0xee7c69,soft);
   egg(0,-.071,-.001,.026,.013,.032,0xee7c69,soft)
  },paw,false)
 }
 const outfit=[[0x632f69,0xca3938],[0x148073,0xdd433c],[0x375eaf,0x2faab4]];
 let palette=-1;
 function setCoat(index=0){
  index=clamp(Math.trunc(index)||0,0,2);
  if(index===palette)return;
  palette=index;
  velvet.color.set(outfit[index][0]);ribbon.color.set(outfit[index][1]);
  if(!maps[index])maps[index]=irises(index);
  eyeMat.map=maps[index];blaze.visible=index===0;tongue.visible=index===1;
  coatTone.value=index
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
  body.position.y=bodyY+bob+breath+.013*wave;
  body.rotation.z=.033*run*sin(step)+.04*wave;
  body.rotation.x=.033*run*cos(2*step)+.056*wave+.14*air;
  head.rotation.set(.036*sin(t*2.114)+.024*run*cos(2*step)+.074*wave,
   .153*sin(1.557*t)*(1-run)+.027*sin(step)*run,.049*cos(1.887*t)+.124*wave);
  const blinkT=(t+1.071)%5.691;
  const shut=max(0,1-abs(blinkT-1.94)*8.78,1-abs(blinkT-4.063)*8.31,1-abs(blinkT-4.393)*9.46);
  for(const {s,closed} of eyes){
   const wink=s===1&&palette===0?wave:0;
   const open=1-fade(max(shut,wink));
   closed.visible=open<.235;
   lids.value.setComponent(s>0?0:1,closed.visible?0:open)
  }
  for(const {s,flake} of ears){
   const twitch=pow(.5+.5*sin(2.483*t+s),18);
   flake.rotation.set(-.083*run-.154*wave,.086*s+.286*s*twitch,-s*(.086+.104*twitch+.029*run*cos(2*step)))
  }
  enchant.visible=wave>.116;
  enchant.scale.setScalar(wave*(.931+.088*cos(7*t)));
  enchant.position.set(.477+.023*sin(3.19*t),.76+.038*cos(5.11*t),-.663);
  enchant.rotation.z=-.181+.134*cos(3.219*t);
  hat.rotation.set(-.128+.055*run*sin(2*step),.166,.118+.025*sin(2*t)+wave*.084);
  tassel.rotation.set(.154*sin(2*t)+.453*run*sin(step),0,.172*sin(1.9*t)+.411*run*cos(step));
  for(const {side,rear,paw,rest,pads} of feet){
   const q=step+(side===1?PI:0)+(rear?PI+.23:0);
   const signal=side===-1&&!rear?wave:0;
   if(pads)pads.visible=signal>.145||air>.4;
   const stride=.109*sin(q)*run,rise=run*.071*max(0,cos(q))**1.329;
   paw.position.set(rest.x+.167*side*signal,rest.y-bob-breath+rise+.063*air+signal*(.274+.027*sin(7.631*t)),
    rest.z+(stride+(rear?.098:-.106)*air)*(1-signal)-.227*signal);
   paw.rotation.x=signal*(1.247+.153*sin(t*7.631))-.141*run*max(0,cos(q))+(rear?-.51:.41)*air;
   paw.rotation.z=.283*signal*sin(t*7.631)
  }
  tail.rotation.set(.093*run*sin(2*step)-.225*air,.27*sin(t*2.32)+.134*wave,.217*sin(t*1.82));
  bend.rotation.set(.156*sin(t*2.32-.67)-.112*air,.246*sin(t*2.32-.67),.163*sin(t*1.82-.74));
  tip.rotation.set(.165*cos(t*2.32-1.34),.26*sin(t*2.32-1.34),.183*sin(t*1.82-1.48))
 }
 animate(0);
 return {root,animate,setCoat}
}
