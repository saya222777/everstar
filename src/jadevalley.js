'use strict';
// The crystal river below the academy opens onto a moonlit sinkhole.
// Distant pinnacles fade into the same violet-blue vapour as the lake.
function buildJadeValley(api){
 const {cos,sin}=Math,side=[-1,1],slate=0x252a58,stoneBlue=0x213664,moss=0x23616b,iron=0x183153;
 const azure=0x51faff,mint=0x96ffd8,pink=0xf598e1,violet=0x9e81f7,warm=0xffca71;
 const moon=V(-4.71,33.6,-135);
 const veil=new T.ShaderMaterial({
  uniforms:{clock:clockUniform,moon:{value:moon}},
  vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:noiseGLSL+`
  uniform vec3 moon;uniform float clock;varying vec3 world;
  void main(){
   vec3 v=normalize(world-cameraPosition);
   vec3 d=normalize(moon-cameraPosition);
   float glow=length(v-d);
   float a=clamp((v.y+.068)*1.13,0.,1.);
   vec3 col=mix(vec3(.356,.394,.591),vec3(.038,.071,.238),smoothstep(.074,.53,a));
   col=mix(col,vec3(.009,.008,.069),smoothstep(.275,1.,a));
   vec2 cc=v.xz/(abs(v.y)+.392);
   float x=fbm(cc*1.6+vec2(clock*.012,.236));
   float n=fbm(cc*4.97+vec2(x,clock*.028));
   col+=mix(vec3(.054,.13,.22),vec3(.233,.076,.216),x)*smoothstep(.386,.843,n)*.384;
   float ribbon=abs(v.y-.354-.115*sin(v.x*5.174+clock*.124+v.z*1.86)-.068*x);
   col+=mix(vec3(.021,.343,.268),vec3(.095,.095,.399),x)*exp(-ribbon*12.)*(.691+.42*sin(v.x*62.+clock*.319));
   col+=vec3(.113,.381,.558)*exp(-glow*7.71);
   col+=vec3(.531,.491,.308)*exp(-abs(glow-.106)*79.);
   if(glow<.106){
    vec2 p=(v.xy-d.xy)*25.;
    float m=fbm(p+fbm(p*3.215));
    col=mix(vec3(.743,.681,.639),vec3(1.,.956,.704),smoothstep(.174,.736,m));
    col+=.037*noise(p*11.);
   }
   for(int k=0;k<2;k++){
    vec2 st=cc*(k==0?185.:309.);
    float h=hash(floor(st));
    float r=length(fract(st)-.5);
    col+=vec3(.88,.957,1.)*smoothstep(.978,1.,h)*(1.-smoothstep(.037,.187,r))*(.72+.278*sin(clock*1.74+571.*h));
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,side:T.BackSide,depthWrite:false
 });
 const dome=new T.Mesh(new T.SphereGeometry(268,40,28),veil);dome.renderOrder=-10;scene.add(dome);
 const unclouded=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
 batch('垂星・月暈',()=>{
  at(moon.x,moon.y,moon.z,0,()=>{
   for(const r of [16.29,21.552]){
    ring(0,0,0,r,.04,0xadf6ff,unclouded,0,0,0,144)
   }
   for(let j=0;j<48;j+=3)at(0,0,0,0,()=>{
    box(0,21.912,0,j%6?.211:.926,j%6?.211:.926,.131,j%6?mint:0xffe7a9,unclouded,0,0,PI/4);
    if(j%6===0){
     const pts=[[0,-3.083],[.431,-.666],[1.981,0],[.431,.666],[0,3.083],[-.431,.666],[-1.981,0],[-.431,-.666]];
     at(0,21.916,0,0,()=>face(pts,0,0xfaf4c9,unclouded))
    }
   },1,0,j*PI/24)
  },1,.175)
 },scene,false);
 const water=new T.ShaderMaterial({
  uniforms:{clock:clockUniform},
  vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:noiseGLSL+`
   uniform float clock;varying vec3 p;
   void main(){
    vec3 v=normalize(cameraPosition-p);
    float d=distance(cameraPosition,p);
    vec2 q=p.xz;float t=clock*.416;
    float a=noise(q*.37+vec2(t,-t*.5)),b=noise(q*vec2(.7,3.86)-vec2(.316*t,t));
    float c=noise(vec2(q.x*.29,q.y*2.7)+a+vec2(t*.37,-t));
    float g=.53*a+.31*b+.16*c;
    float rip=smoothstep(.682,.971,.483*b+.517*c);
    float lunar=exp(-abs(v.x+.025+(b-.5)*.161)*10.6)*max(0.,v.z);
    float low=pow(1.-v.y,3.2);
    vec3 col=mix(vec3(.004,.016,.096),vec3(.002,.26,.263),smoothstep(.18,.89,g));
    col=mix(col,vec3(.058,.16,.426),.79*low);
    col+=vec3(.033,.329,.377)*rip;
    col+=vec3(.477,.816,1.)*(.094+.82*smoothstep(.52,.86,c))*lunar*(.24+.73*low);
    col+=vec3(.076,.041,.104)*smoothstep(.45,.84,noise(q*.08+vec2(t*.06,0.)));
    col=mix(col,vec3(.038,.068,.198),smoothstep(32.,102.,d));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const cascade=new T.ShaderMaterial({uniforms:{clock:clockUniform},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:noiseGLSL+`
   uniform float clock;varying vec2 st;
   void main(){
    float t=clock;vec2 q=st;
    q.x+=sin(q.y*17.+t*2.)*.0023;
    float v=noise(q*vec2(19.,3.1)+vec2(.06*t,t*1.01));
    float f=noise(q*vec2(78.,9.6)+vec2(.173*t,t*4.54));
    float white=(.358*v+.642*f);
    float rim=smoothstep(0.,.12,st.x)*smoothstep(0.,.12,1.-st.x);
    float foam=1.-smoothstep(.028,.143,st.y);
    vec3 col=mix(vec3(.01,.184,.493),vec3(.041,.84,.873),white);
    col=mix(col,vec3(.663,.968,1.),smoothstep(.54,.848,white)+.184*foam);
    gl_FragColor=vec4(col,(.327+.381*white+.159*foam)*rim*smoothstep(0.,.098,1.-st.y));
    #include <colorspace_fragment>
   }`
 });
 cascade.forceSinglePass=true;
 function falls(x,y,z,w,a){
  at(x,0,z,a,()=>{
   // Lip and twin shoulders keep the source of the falls visible in flight.
   cyl(0,y*.5-1.347,-w*.647,w*.628,w*.724,y+2.361,stoneBlue,flat,9);
   orb(0,y-.476,-w*.586,w*.681,.661,w*.671,moss,flat,1);
   for(const d of side){
    const h=y*(1.019+.088*d);
    cyl(w*.63*d,h*.5-1.19,-w*.299,w*.154,w*.334,h+2.38,stoneBlue,flat,7);
    orb(w*.651*d,h-.841,-w*.279,w*.208,1.83,w*.226,moss,flat,1);
    orb(w*.795*d,h-2.721,-w*.242,w*.209,3.2,w*.203,stoneBlue,flat,0)
   }
   for(let i=0;i<3;i++)plane((i-1)*.169*w,(y-1.893)/2,i*.425,w*(1-i*.159),y+1.912,0xffffff,cascade,0,.091-i*.031);
   for(let i=0;i<27;i++){
    const d=rand(-.588,.588)*w;orb(d,-.879,rand(.331,2.27),rand(.4,1.41),rand(.196,.641),rand(.416,1.612),pick([0x77fff9,0x5de7f9,0x90d7fa]),unlit,1)
   }
   for(let j=0;j<3;j++)glow((j-1)*w*.33,-.387,1.361,w*.964,azure,.434);
   for(let j=0;j<4;j++)ring(0,-.869+j*.014,1,2+j*.511,.029,0xb8fbfb,unlit,PI/2,0,0,48)
  })
 }
 batch('瀑布與琉璃海',()=>{
  plane(0,-.915,0,263,263,0xffffff,water,0,-PI/2);
  for(const d of side){
   falls(d*41.7,23.71,18.571,8.646,-d*2.018);
   falls(d*44.92,27.2,-15.764,7.646,-d*1.187);
   falls(d*25.485,17.046,-42.384,6.417,-d*.558);
   falls(d*11.323,12.745,43.31,6.871,-d*2.926)
  }
 },scene,false);
 const outcrops=[];
 function tor(x,z,r,h,seed,c){
  const n=13,levels=[[0,1.31],[.19,1.007],[.41,.827],[.62,.853],[.717,.759],[.916,.737],[.963,.641],[1,.368],[1.037,.007]];
  const verts=[],indices=[],tones=[];
  const tint0=tint(c).clone(),tint1=tint(0x276c7a);
  const far=clamp((Math.hypot(x,z)-52)/37,0,1);
  const rim=tint(0xd1b5d9),foot=tint(0x5384a1);
  outcrops.push([x+r*.25*cos(seed+1.22),h,z+r*.193*sin(seed-.67)]);
  for(let j=0;j<levels.length;j++){
   const [u,ratio]=levels[j],dx=r*(.251*u*cos(seed+u*1.223)),dz=r*.193*u*sin(seed-u*.673);
   for(let k=0;k<n;k++){
    const a=k*TAU/n,dr=r*ratio*(.856+.148*cos(3*a+seed)+.214*rand()-.091*sin(seed+u*5.273+k*2.764));
    verts.push(x+dx+dr*sin(a),u*(h+3)-3+.017*h*sin(k*1.148+seed+u),z+dz+dr*cos(a));
    const sunward=.5+.5*cos(a+.56);
    const tone=tint0.clone().lerp(tint1,.7*clamp((u-.88)*7.3,0,1))
     .multiplyScalar(.53+.17*rand()+.282*sunward)
     .lerp(foot,.71*clamp(1-u*1.69,0,1)**2)
     .lerp(rim,far*(.132+.282*(1-u))+.136*sunward*clamp((u-.935)*15,0,1));
    tones.push(...tone.toArray());
    if(j===0)continue;
    const l=(j-1)*n+k,m=(j-1)*n+(k+1)%n;
    indices.push(l,m,l+n,l+n,m,m+n)
   }
  }
  const arr=new T.BufferGeometry();
  arr.setAttribute('position',new T.Float32BufferAttribute(verts,3));arr.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  arr.setIndex(indices);arr.computeVertexNormals();
  return arr
 }
 function mountains(){
  const all=[];
  for(let j=0;j<3;j++){
   const n=[58,50,27][j];
   for(let i=0;i<n;i++){
    const a=(i+.17)*TAU/n,r=rand(49.7,56.893)+j*17.77;
    const x=r*sin(a),z=r*cos(a);
    const notch=z<0?clamp((Math.abs(x)-3.4)/33,.083,1):1;
    const ridge=.5+.5*sin(a*5.3+2.094*j);
    const h=(rand(9.84,23.51)+j*11.53+ridge*8.13)*notch;
    const s=rand(3.61,7.91)+1.56*j;
    all.push(tor(x,z,s,h,i*3.887,pick([0x3a4277,0x30456e,0x282859,0x363e68,0x15506b,0x394065])))
   }
  }
  const p=[],c=[],n=[],idx=[];
  for(const g of all){
   const offset=p.length/3;
   for(const j of g.index.array)idx.push(j+offset);
   p.push(...g.attributes.position.array);c.push(...g.attributes.color.array);n.push(...g.attributes.normal.array);g.dispose()
  }
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',p],['color',c],['normal',n]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(idx);const crags=new T.Mesh(geo,unclouded);
  crags.name='石林與青苔';scene.add(crags)
 }
 mountains();
 // Mist settles in the saddles between karst peaks. Each bank moves
 // with the whole mountain layer as the dragon crosses the valley.
 const silk=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,
  map:paint(256,64,(ctx,w,h)=>{
   for(let i=0;i<w;i++){
    const x=i/w,d=sin(PI*x)**1.72;
    const g=ctx.createLinearGradient(0,0,0,h);
    const t=.51+.045*cos(2*TAU*x)+.026*sin(13*x)+.012*cos(45*x);
    for(const [k,a] of [[0,0],[t-.20,.064],[t-.10,.21],[t,.417],[t+.14,.216],[t+.27,.056],[1,0]]){
     g.addColorStop(k,'rgba(255,255,255,'+(d*a)+')')
    }
    ctx.fillStyle=g;ctx.fillRect(i,0,1,h)
   }
  }),side:T.DoubleSide});
 silk.forceSinglePass=true;
 const wakes=batch('龍庭・繞山的雲海',()=>{
  for(let i=0;i<34;i++){
   const a=TAU*i/34,r=42.08+1.83*sin(a*8),x=sin(a)*r,z=cos(a)*r;
   const h=(z<0&&Math.abs(x)<20?3.47:8.826)+3.383*sin(a*5.7)+2.7*cos(i*2.31);
   plane(x,h,z,31.51+11*sin(i*2.39),8.94,i%3===1?0x67bbc6:0x68a2c8,silk,a,0,.142*sin(i*2));
   plane(x*.924,h*.69+1.12,z*.924,19.87+5.4*cos(i*1.72),4.62,0x9cd1d7,silk,a,0,.09*cos(i))
  }
  for(let j=0;j<27;j++){
   const a=TAU*j/27+.123,r=61+5*cos(11*a);
   plane(sin(a)*r,18.61+5.78*sin(a*5.2),cos(a)*r,33.28,16.1,0xb0aec9,silk,a)
  }
 },scene,false);
 api.tick(t=>{wakes.position.set(1.04*sin(t*.123),.192*cos(t*.172),.86*cos(t*.098))});
 batch('龍庭・峰上松',()=>{
  const colors=[0x254369,0x15365b,0x205673];
  for(let i=0;i<65;i++){
   const [x,y,z]=outcrops[i];
   if(y<6.1)continue;
   at(x,y-.68,z,i*1.16,()=>{
    const n=colors[i%3];
    beam(0,-1.56,0,-.196,1.2,0,.149,n,unclouded,5,.077);
    beam(-.196,1.19,0,.79,2.033,0,.082,n,unclouded,5,.052);
    for(const [u,v,d,r] of [[.89,2.047,0,1.18],[-1.08,1.276,.15,.963],[1.82,1.736,-.117,.779]]){
     beam(.017,1.41,0,u,v,d,.061,n,unclouded,4,.041);
     orb(u,v,d,r,.329*r,.67*r,n,unclouded)
    }
   },.86+.48*sin(i*1.774))
  }
 },scene,false);
 const gem=new T.ShaderMaterial({vertexColors:true,uniforms:{clock:clockUniform},side:T.DoubleSide,
  vertexShader:`varying vec3 v,n,col;void main(){
   v=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;col=color;
   gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`varying vec3 v,n,col;uniform float clock;void main(){
   float edge=1.-abs(dot(normalize(n),normalize(cameraPosition-v)));
   float u=.54+.46*sin(v.y*.897+v.x*.168-clock*.768);
   float a=.57+.43*normalize(n).y;
   vec3 base=col*(.033+.467*a*a+.149*u)*(.817+.187*cos(v.z*1.801+v.y*.98+clock*.54));
   vec3 rgb=base+pow(edge,5.)*vec3(.287,.435,.543)+pow(a,9.)*vec3(.248,.334,.377);
   gl_FragColor=vec4(mix(rgb,vec3(.027,.044,.142),smoothstep(38.,127.,distance(cameraPosition,v))),1.);
   #include <colorspace_fragment>
  }`
 });
 function cluster(x,y,z,r,tone){
  at(x,y,z,0,()=>{
   for(let i=0;i<6;i++)at(0,0,0,i*2.399,()=>{
    const l=i===0?1:rand(.31,.843),w=rand(.083,.168)*Math.sqrt(l);
    at(0,-.097,.028*i,0,()=>{
     cyl(0,.373*l,0,w,w*.785,.766*l,tone,gem,6);
     cyl(0,.869*l,0,0,w,.226*l,tone,gem,6)
    },1,i===0?.046:i*.118)
   });
   pool(0,.006,0,.911,tone)
  },r)
 }
 function pine(x,y,z,h){
  at(x,y,z,0,()=>{
   cyl(0,.361,0,.019,.058,.966,slate,flat,7);
   for(let i=0;i<4;i++){
    const tone=pick([0x165764,0x237389,0x286681,0x27657b,0x337975]);
    cyl(0,.404+i*.169,0,.012,.345-i*.047,.389,tone,flat,7,0,i*.28)
   }
  },h)
 }
 function pagoda(x,y,z,s){
  at(x,y,z,PI/6,()=>{
   cyl(0,.337,0,4.32,4.617,.827,stoneBlue,base,8);
   for(let l=0;l<4;l++){
    const u=1-.092*l,h=l*2.815;
    cyl(0,h+1.861,0,2.501*u,2.581*u,2.315,0x923e41,base,8);
    for(let i=0;i<8;i++)at(0,0,0,(i+.5)*PI/4,()=>{
     box(0,h+2.089,2.389*u,1.421*u,1.182,.073,0xffb04c,unlit);
     for(const d of side){
      box(d*.41*u,h+2.07,2.459*u,.084,1.201,.106,slate);
      box(d*.941*u,h+1.943,2.359*u,.185,2.272,.197,0x833438)
     }
    });
    cyl(0,h+3.626,0,1.822*u,4.614*u,1.429,iron,base,8);
    cyl(0,h+2.905,0,4.612*u,4.329*u,.137,0xfc9c51,unlit,8);
    for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
     beam(0,h+3.987,2.044*u,0,h+3.24,4.044*u,.133,0x604452);
     beam(0,h+3.24,4.044*u,0,h+3.523,4.944*u,.122,0xe3a561,base,6,.018);
     orb(0,h+2.73,4.306*u,.147,.234,.151,warm,unlit)
    })
   }
   cyl(0,13.361,0,.038,1.511,2.891,slate,base,8);
   for(let j=0;j<4;j++)cyl(0,14.276+j*.364,0,.117,.386-j*.047,.129,0xffc468,base,8);
   orb(0,15.7,0,.178,.393,.177,warm,unlit,1)
  },s)
 }
 batch('斷崖・長夜的千燈塔',()=>{
  for(const d of side){
   for(const [x,z,y,s] of [[27.71,-42.031,12.602,.91],[39.23,22.495,11.461,.644],[15.426,42.12,10.656,.779],[46.15,-6.712,15.619,1.018]]){
    const a=d*x;
    cyl(a,(y-2)/2,z,4.661*s,8.529*s,y+2,slate,stone,9);
    cyl(a,y,z,4.618*s,4.814*s,.559,moss,flat,9);
    pagoda(a,y+.115,z,s);
    for(let k=0;k<6;k++)pine(a+4.361*s*cos(k),y,z+4.168*s*sin(k),rand(2.614,5.416)*s)
   }
  }
  for(let i=0;i<146;i++){
   const a=i*2.399,r=rand(37.657,45.149),x=sin(a)*r,z=cos(a)*r;
   if(z<0&&Math.abs(x)<21)continue;
   const s=rand(1.361,3.912),y=rand(-.831,2.229);
   orb(x,y-1.412,z,s,2.496,s*1.147,pick([slate,stoneBlue,moss]),flat,0);
   if(i%4===0)cluster(x,y-.324,z,rand(4.73,12.37),pick([azure,pink,violet,mint]));
   else if(i%3===1)pine(x,y-.404,z,rand(3.278,8.385))
  }
  for(const d of side)for(let j=0;j<20;j++){
   const x=rand(11.4,27.5)*d,z=rand(11.6,25.7)*(j%2?1:-1),s=rand(1.671,3.728);
   if(j%2&&Math.abs(x)>11&&Math.abs(x)<18)continue;
   orb(x,-1.221,z,s,s*.616,s*1.22,iron,flat,0);
   if(j%3)cluster(x,s*.426-1.311,z,rand(1.503,4.506),pick([azure,pink,violet,mint]))
  }
 },scene,false);
 const lotuses=batch('琉璃湖・流燈與蓮葉',()=>{
  for(let i=0;i<764;i++){
   const x=rand(-31.71,31.73),z=rand(-31.66,31.56);
   if(Math.abs(z)<3.83||Math.abs(x)<3.716||Math.hypot(Math.abs(x)-21,z)<11)continue;
   const r=rand(.267,1.24);
   at(x,-.861,z,i,()=>{
    cyl(0,0,0,r,r,.055,pick([0x188171,0x1c6969,0x146051,0x348d7d]),base,12);
    for(let j=0;j<3;j++)at(0,0,0,j*TAU/3,()=>beam(0,.03,0,0,.029,r*.903,.013,0x5c9f85,base,4,.003,true));
    if(i%4===0){
     const color=pick([pink,mint,0xfe6f96,0xf9abff]);
     for(let j=0;j<7;j++)at(0,.034,0,j*TAU/7,()=>{
      at(0,.128,.271,0,()=>orb(0,0,0,.123,.094,.295,color,flat),1,-.471);
      at(0,.155,.142,0,()=>orb(0,0,0,.111,.093,.237,color,unlit),1,-.963)
     },Math.min(r*1.74,1));
     orb(0,.318,0,.106,.163,.109,warm,unlit);
     pool(0,.029,0,3.116,color)
    }else if(i%7===0){
     cyl(0,.136,0,.227,.176,.197,0x942643,flat,8);
     cyl(0,.318,0,.23,.217,.297,warm,unlit,8);
     orb(0,.542,0,.081,.143,.081,0xffeb98,unlit);
     plane(0,.298,0,1.59,1.518,0xff9b33,litMat,0,0)
    }
   })
  }
 },scene,false);
 const n=189,lightbox=new T.InstancedMesh(new T.CylinderGeometry(.78,.955,1.62,7),new T.MeshBasicMaterial(),n);
 const caps=new T.InstancedMesh(new T.CylinderGeometry(.98,.921,.244,7),new T.MeshBasicMaterial({color:0xc75142}),n*2);
 lightbox.frustumCulled=caps.frustumCulled=false;scene.add(lightbox,caps);
 const ports=[];
 for(let j=0;j<n;j++){
  const a=j*2.399,r=rand(32.83,45.113);
  ports.push([r*sin(a),r*cos(a),rand(.094,.373),rand(.41,1.084),rand(0,47.11)]);
  lightbox.setColorAt(j,tint(pick([0xffa634,0xffdd82,0xff8743,0xf9ac54])))
 }
 const sparks=new T.BufferGeometry(),p=[],c=[];
 for(let i=0;i<1913;i++){
  const a=i*2.4,r=rand(7.7,56.71);
  p.push(sin(a)*r,rand(.1,15.83),cos(a)*r);
  c.push(...tint(pick([0xffe688,azure,mint,0xffbf6b])).toArray())
 }
 sparks.setAttribute('position',new T.Float32BufferAttribute(p,3));sparks.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const mu=new T.Points(sparks,new T.PointsMaterial({map:halo,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.354,opacity:.68}));
 scene.add(mu);
 api.tick(t=>{
  lotuses.position.y=.015*cos(t*.918);dome.position.copy(camera.position);
  mu.rotation.y=-t*.0094;mu.position.set(.37*cos(t*.727),.273*sin(t*.679),.443*sin(t*.416));
  for(let j=0;j<n;j++){
   const [x,z,w,s,v]=ports[j],y=(v+t*s)%47.11;
   const px=x+.735*cos(t*.62+j),pz=z+sin(t*.381+j);
   const r=w*Math.min(y*.436,1,(47.11-y)*.287);
   lightbox.setMatrixAt(j,matrix(px,y,pz,r,r,r,.055,t*.14,.032));
   for(let k=0;k<2;k++)caps.setMatrixAt(j*2+k,matrix(px,y+(k?1:-1)*.769*r,pz,r,r,r,.055,t*.14,.032))
  }
  caps.instanceMatrix.needsUpdate=lightbox.instanceMatrix.needsUpdate=true
 });
 return {cluster,pine}
}

