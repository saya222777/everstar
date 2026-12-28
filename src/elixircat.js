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
 const {Body:body,Head:head,Tail:tail,Bend:bend,Tip:tip}=skin.rig,ears=[],feet=[];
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
   // A soft flush belongs to the fur, including at grazing angles.
   vec2 cheek=vec2((abs(p.x)-.227)/.062,(p.y-.49)/.032);
   float blush=(1.-smoothstep(.37,1.07,length(cheek)))*smoothstep(.516,.575,-p.z);
   float bib=smoothstep(.432,.565,-p.z)*(1.-smoothstep(.443,.612,p.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.823,.676),.47*bib);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.339,.197),.78*blush);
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
 // Form the blush in the fur shader. The nose, smile and crystal star
 // follow the surface in head space, leaving no straight edges to clip.
 batch('杏仁臉',()=>{
  const z0=maskZ(0,-.025);
  surface(24,8,(u,v)=>{
   const a=u*TAU;
   const x=.025*v*cos(a)*(1+.271*v*sin(a)),y=-.026+.015*v*sin(a);
   const tone=blend(0xe87556,0xffae93,.54+.46*v*sin(a));
   return [x,y,z0-.004-.014*(1-v*v),tone]
  },glass);
  egg(.006,-.021,z0-.018,.005,.0026,.0014,0xffebca,glass);
  line([-.037,-.043,-.052].map(y=>[0,y,maskZ(0,y)-.007]),.0027,0xa55130,glass);
  for(const s of sides){
   const pts=[[0,-.051],[.012,-.062],[.029,-.067],[.052,-.066],[.066,-.057]];
   strand(pts.map(([a,y])=>[s*a,y,maskZ(s*a,y)-.007]),
    [.0032,.0031,.0027,.0024,.001],0x9a482a,glass,18,7)
  }
 },head,false);
 const blaze=batch('夜莓的額星',()=>{
  surface(10,6,(u,v,i)=>{
   const a=u*TAU,r=(i%2?.026:.051)*v;
   const x=r*sin(a),y=.108+1.12*r*cos(a);
   return [x,y,maskZ(x,y)-.005-.003*(1-v*v),blend(0xfff8eb,0xffdcbe,v*v)]
  },glass)
 },head,false);
 const tongue=batch('杏糖的笑容',()=>{
  surface(24,12,(u,v)=>{
   const a=u*2-1,x=.051*a;
   const top=-.051-.016*sin(1.86*abs(a)),bottom=-.066-.075*sqrt(1-a*a);
   const y=top+(bottom-top)*v;
   return [x,y,maskZ(x,y)-.004,blend(0x762717,0xd44e2c,v)]
  },glass);
  surface(24,8,(u,v)=>{
   const a=u*2-1,x=.041*a;
   const top=-.107+.019*sqrt(1-a*a),bottom=-.107-.033*sqrt(1-a*a);
   const y=top+(bottom-top)*v;
   return [x,y,maskZ(x,y)-.006,blend(0xf46b54,0xffb493,v*v)]
  },glass)
 },head,false);

 for(const s of sides)ears.push({s,flake:skin.rig[s<0?'Ear.L':'Ear.R']});
 // The two eyes share one painted iris map per coat. The eyelids and the
 // pupil look direction are independent of this atlas.
 const maps=[],span=1.36;
 function irises(index){
  const night=index===0,apricot=index===1;
  const tex=paint(640,320,(ctx,w,h)=>{
   function oval(x,y,rx,ry,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()
   }
   for(const s of sides){
    ctx.save();ctx.translate(s<0?w*.25:w*.75,h*.5);ctx.scale(h/(2*span),h/(2*span));
    const shade=ctx.createRadialGradient(0,.18,.15,0,.16,1.21);
    shade.addColorStop(0,'#fffbec');shade.addColorStop(.68,'#ffeace');shade.addColorStop(1,'#d59772');
    ctx.fillStyle=shade;ctx.fillRect(-span,-span,span*2,span*2);
    // Highlights share the same light direction even in the mirrored eye.
    ctx.translate(night?-.187:apricot?-.106:-.171,night?.026:-.106);
    const grad=ctx.createLinearGradient(0,-.55,0,.81);
    for(const [v,c] of [[0,'#251416'],[.38,'#632d12'],[.66,'#c8630d'],[.88,'#ffa918'],[1,'#ffdf64']])grad.addColorStop(v,c);
    oval(0,0,.712,.822,'#7e4117');oval(0,0,.693,.809,grad);
    const pool=ctx.createRadialGradient(0,.611,0,0,.611,.392);
    pool.addColorStop(0,'#ffef8dd9');pool.addColorStop(.44,'#ffca576e');pool.addColorStop(1,'#ffd35900');
    oval(0,.585,.4,.253,pool);
    const pupil=ctx.createLinearGradient(0,-.41,0,.32);
    pupil.addColorStop(0,'#21120e');pupil.addColorStop(1,'#522116');
    oval(0,-.139,.497,.567,pupil);
    const cx=.084*s,cy=night?.034:-.087;
    if(apricot){
     ctx.save();ctx.translate(cx,cy);ctx.rotate(s*.11);
     ctx.fillStyle='#fffbe5';ctx.beginPath();
     for(let k=0;k<8;k++){
      const a=k*PI/4,r=k%2?.141:.369;
      ctx.lineTo(r*sin(a),1.04*r*cos(a))
     }
     ctx.closePath();ctx.fill();ctx.restore();
     oval(-.341*s,-.012,.052,.052,'#fffff0')
    }else{
     oval(cx,cy,night?.098:.113,night?.103:.121,night?'#ffedd2ce':'#fff3deb8');
     if(!night)oval(-.18*s,.017,.048,.051,'#ffefde70')
    }
    ctx.restore()
   }
  });
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  return tex
 }
 const lids={value:new T.Vector2(1,1)},glance={value:new T.Vector2()},iris={value:null};
 const applyFur=dress.onBeforeCompile;
 dress.addEventListener('dispose',()=>maps.forEach(tex=>tex.dispose()));
 dress.onBeforeCompile=shader=>{
  applyFur(shader);
  Object.assign(shader.uniforms,{kittenLids:lids,kittenLook:glance,kittenMap:iris});
  // This is drawn directly on the posed skin. The far eye follows the
  // silhouette all the way into profile, without a hovering decal.
  const enamel=`
   uniform vec2 kittenLids,kittenLook;
   uniform sampler2D kittenMap;
   vec4 amberEye(vec3 bindPos){
    float side=step(0.,bindPos.x);
    vec2 uv=vec2(abs(bindPos.x)-.143,bindPos.y-.571);
    vec2 p=uv/vec2(.087,.083);
    // Invert the shallow curvature in each tangent frame separately.
    for(int i=0;i<2;i++){
     p=vec2(uv.x+.003*p.x*p.x+.004*p.y,uv.y+.004*p.y*p.y+.002*p.x)/vec2(.087,.083);
    }
    float opening=mix(kittenLids.x,kittenLids.y,side);
    bool night=coatTone<.5;
    bool apricot=coatTone>.5&&coatTone<1.5;
    vec2 localUv=vec2((p.x+1.36)/5.44+side*.5,(p.y+1.36)/2.72);
    vec2 look=kittenLook*vec2((2.*side-1.)/5.44,1./2.72);
    vec3 eye=texture2D(kittenMap,localUv-look).rgb;
    // Both lids meet on one shared arc. The iris stays round and all
    // reflections disappear behind the upper lid as it shuts.
    float x=p.x/(night?1.016:apricot?.986:.901);
    float x2=x*x, edge=abs(x)-1.;
    float curve=sqrt(max(0.,1.-x2));
    float smile=.25-.311*x2;
    float top=night?.123+.054*x+.045*x2:(apricot?.873:.853)*curve;
    float bottom=night?.138-.776*curve:-(apricot?.896:.846)*curve;
    float upper=mix(smile,top,opening),lower=mix(smile,bottom,opening);
    float rim=max(edge,max(p.y-upper,lower-p.y));
    float aa=clamp(fwidth(rim)*.67,.008,.089);
    float iris=(1.-smoothstep(-aa,aa,rim))*smoothstep(.01,.08,opening);
    float lineWidth=mix(.061,.064,opening)*max(.42,1.-.29*x2);
    if(!night)lineWidth*=1.+.72*opening*smoothstep(.41,.93,x2);
    float lash=abs(p.y-upper)-lineWidth;
    // The upper lash tapers to a flick at the outer corner. The quiet
    // silver kitten has a gentler, slightly smaller eye.
    float flick=clamp((x-.971)/.212,0.,1.);
    if(x>.971 && apricot){
     float y=mix(.2,-.013,flick)+.077*flick*flick-.086*sin(flick*3.14159);
     lash=abs(p.y-mix(smile,y,opening))-lineWidth*(1.-flick*flick);
    }
    float outer=(apricot?.186:night?.043:0.)*opening;
    lash=max(lash,max(-x-1.,x-1.-outer));
    float soft=clamp(fwidth(lash)*.62,.009,.074);
    float ink=1.-smoothstep(-soft,soft,lash);
    vec3 trim=night?vec3(.032,.009,.009):vec3(.056,.019,.011);
    eye*=.69+.31*smoothstep(0.,.29,upper-p.y);
    eye=mix(eye,vec3(.301,.121,.036),.41*(1.-smoothstep(0.,.033,p.y-lower)));
    return vec4(mix(eye,trim,ink),max(ink,iris));
   }
  `;
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',enamel+'\nvoid main() {').replace('#include <opaque_fragment>',`
   if(restPosition.z<-.563 && abs(restPosition.x)<.266 && restPosition.y<.671 && restPosition.y>.462){
    vec4 pupil=amberEye(restPosition);
    outgoingLight=mix(outgoingLight,pupil.rgb,pupil.a);
   }
   #include <opaque_fragment>
  `)
 };
 const browMat=new T.MeshBasicMaterial({side:T.DoubleSide});
 const brows=batch('杏仁眉',()=>{
  for(const s of sides){
   const brow=[[.092,.11],[.112,.125],[.135,.132],[.159,.131],[.181,.12]];
   strand(brow.map(([x,y])=>[x*s,y,maskZ(x*s,y)-.007]),
    [.002,.007,.008,.006,.001],snow,browMat,18,8)
  }
 },head,false);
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
  iris.value=maps[index];blaze.visible=index===0;tongue.visible=index===1;
  brows.visible=index!==0;
  browMat.color.set(index===1?0x8c4724:0x9da0c3);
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
  // A slightly faster closing stroke, a short hold, and a softer return.
  const blinkT=(t+1.071)%5.691;
  function blink(when,width){
   const dt=(blinkT-when)/width;
   return 1-fade((abs(dt)-.022)/(dt<0?.078:.126))
  }
  const shut=max(blink(1.94,1),blink(4.063,.92),blink(4.393,.84));
  lids.value.set(1-shut,1-max(shut,palette===0?wave:0));
  glance.value.set(.069*sin(t*1.939)*(1-run),.031*cos(t*2.13)+.033*wave);
  brows.position.y=.003*shut+.004*wave;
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
