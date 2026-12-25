'use strict';
function buildEclipses(api){
 const {sin,cos}=Math,gold=0xe2a849,bronze=0xa96739,steel=0x193546,walnut=0x752b29;
 const ivory=0xffedaf,blue=0x83e9ff,half=PI/2;
 const x=2.69,z=-3.72,y=19.8,angle=2.446,altitude=.472;
 const sight=V(sin(angle)*cos(altitude),sin(altitude),cos(angle)*cos(altitude));
 const shoulder=V(x,y+2.493,z),eyepiece=shoulder.clone().addScaledVector(sight,-1.859);
 function disk(x,y,z,r,h,c,n=16){cyl(x,y,z,r,r,h,c,base,n)}
 function scope(){
  batch('眠星折射鏡',()=>at(x,y,z,angle,()=>{
   shadow(0,.096,0,3.81);
   for(const [h,r,c] of [[.102,1.316,steel],[.167,1.34,bronze],[.221,1.21,steel]])
    disk(0,h,0,r,.089,c,36);
   ring(0,.269,0,1.113,.018,ivory,unlit,half);
   for(let j=0;j<3;j++)at(0,0,0,j*TAU/3,()=>{
    for(const s of [-1,1]){
     beam(.08*s,1.978,.131,.091*s,.31,.931,.094,walnut,base,7);
     beam(.08*s,1.714,.271,.09*s,.542,.855,.041,gold,base,6)
    }
    beam(0,.811,.69,0,1.083,0,.042,bronze);
    box(0,.38,.916,.381,.117,.223,bronze,base,0,.394);
    box(0,.641,.796,.383,.066,.23,gold,base,0,.394);
    box(0,1.627,.31,.38,.161,.24,bronze,base,0,.394);
    orb(0,.314,.936,.231,.102,.21,steel)
   });
   disk(0,1.239,0,.107,1.79,bronze);
   for(const [h,r,c] of [[1.79,.414,bronze],[1.87,.41,gold],[1.939,.437,steel],[2,.446,gold],[2.09,.32,bronze]])disk(0,h,0,r,.079,c,24);
   for(const s of [-1,1]){
    beam(s*.381,2.484,0,s*.212,1.993,0,.108,gold,base,8);
    beam(s*.461,2.491,0,s*.509,2.491,0,.257,bronze,base,16);
    ring(s*.512,2.49,0,.324,.03,gold,base,0,half);
    for(let j=0;j<12;j++)at(.512*s,2.491,0,0,()=>{
     box(0,.315,0,.09,.127,.043,bronze);
     box(0,.244,0,.067,.148,.042,gold)
    },1,j*TAU/12);
    orb(s*.582,2.49,0,.065,.087,.087,blue,unlit,1);
    beam(s*.272,2.19,.141,s*.414,2.029,-.69,.034,bronze);
    orb(s*.414,2.029,-.69,.071,.091,.071,walnut)
   }
   at(0,2.493,0,0,()=>{
    const barrel=(u,v,rad,c,m=base,rad2=rad)=>beam(0,0,u,0,0,v,rad,c,m,32,rad2);
    barrel(-1.861,-1.318,.093,steel,base,.121);
    barrel(-1.358,-.812,.174,gold);
    barrel(-.863,-.368,.229,steel);
    barrel(-.431,1.172,.292,bronze,base,.358);
    barrel(.21,1.134,.334,steel,base,.358);
    barrel(1.106,1.963,.371,bronze,base,.45);
    barrel(1.939,2.327,.481,steel,base,.523);
    barrel(2.326,2.346,.463,0x324595,unlit);
    barrel(-1.874,-1.854,.08,blue,unlit);
    for(const [v,r,w] of [[-1.82,.118,.09],[-1.41,.147,.039],[-1.33,.212,.061],[-1.19,.204,.048],[-.86,.223,.067],[-.72,.272,.053],[-.42,.337,.102],[-.29,.331,.031],[.21,.363,.101],[.392,.357,.035],[1.068,.414,.087],[1.19,.417,.036],[1.58,.452,.081],[1.881,.491,.046],[1.982,.503,.096],[2.344,.561,.095]])
     barrel(v-w/2,v+w/2,r,gold);
    for(let j=0;j<18;j++)at(0,0,0,0,()=>{
     box(0,.344,.729,.023,.031,.614,j%3===0?gold:bronze);
     if(j%3===0){
      box(0,.363,.748,.133,.035,.132,gold,base,.786);
      box(0,.386,.748,.073,.023,.073,blue,unlit,.786)
     }
     box(0,.497,2.149,.074,.044,.204,bronze)
    },1,0,j*TAU/18);
    for(const v of [.013,.712])beam(0,.29,v,0,.532,v,.059,bronze);
    beam(0,.511,-.491,0,.511,.957,.076,bronze,base,12,.124);
    for(const v of [-.46,-.312,.797,.931])beam(0,.511,v,0,.511,v+.061,.136,gold,base,12);
    ring(0,0,2.394,.452,.023,blue,unlit);ring(0,0,2.405,.279,.012,0xa6d5ff,unlit);
    glow(0,0,2.41,2.712,blue,.68);glow(0,0,-1.916,.944,blue,.61)
   },1,-altitude);
   plane(0,1.125,-.872,1.393,.309,0xffffff,brassSign('眠星望遠鏡'),PI)
  }),scene,false);
  obstacle(x,z,1.108,y+3.28,y-.15)
 }
 // Keep this stage outside the tower camera's far plane. A single visibility
 // switch completely removes the planets and star field from walking mode.
 const stage=new T.Group(),clock={value:0},eclipse={value:0};
 stage.position.set(0,1200,0);stage.visible=false;stage.name='星海航路';scene.add(stage);
 const vertex=`
  varying vec3 p,n,d;varying vec2 v;
  void main(){
   p=position;n=normal;v=uv;
   vec4 world=modelMatrix*vec4(position,1.);
   d=cameraPosition-world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
  }`;
 const glsl=noiseGLSL+`
  varying vec3 p,n,d;varying vec2 v;uniform float t,eclipse;
  mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  float field(vec3 q){
   return fbm(q.xy+q.z*.483)*.57+fbm(q.zy-q.x*.421)*.43;
  }
 `;
 function shader(code,extra={}){
  return new T.ShaderMaterial({uniforms:{t:clock,eclipse},vertexShader:vertex,fragmentShader:glsl+code,...extra})
 }
 function mesh(geo,material,x=0,y=0,z=0,parent=stage){
  const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function sphere(r,m,x,y,z){return mesh(new T.SphereGeometry(r,96,56),m,x,y,z)}
 function sprite(x,y,z,size,color,opacity,parent=stage){
  const o=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));
  o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);return o
 }
 function sky(){
  const material=shader(`
   void main(){
    vec3 ray=normalize(p);
    vec2 uv=vec2(atan(ray.x,-ray.z),asin(ray.y));
    float cloud=field(ray*2.71);
    vec2 q=uv;
    q.y-=.27*sin(2.9*q.x)-.08;
    float dust=fbm(vec2(q.x*3.,q.y*4.)+cloud*3.1);
    float ribbon=exp(-2.26*abs(q.y+.44*dust-.31));
    float glimmer=fbm(uv*11.3+dust*2.91);
    vec3 col=mix(vec3(.009,.014,.051),vec3(.073,.059,.185),cloud);
    vec3 tint=mix(vec3(.086,.27,.79),vec3(.68,.11,.41),smoothstep(.32,.59,cloud));
    col+=tint*smoothstep(.32,.84,dust)*ribbon;
    col+=vec3(.19,.19,.07)*smoothstep(.542,.742,dust)*ribbon;
    col+=ribbon*vec3(.17,.31,.42)*smoothstep(.39,.93,glimmer);
    col*=.51+.81*glimmer;
    vec2 c=uv-vec2(-.523,.273);
    c=spin(.56)*c;c.y*=2.38;
    float a=atan(c.y,c.x),r=length(c);
    float spiral=abs(sin(1.91*a+sqrt(r)*15.+cloud*6.+.021*t));
    float whorl=exp(-r*6.43)*(.27+.84*spiral)*glimmer;
    col+=vec3(1.53,1.21,1.09)*whorl+vec3(2.,1.82,.97)*exp(-r*42.);
    col=mix(col,col*vec3(.33,.48,.74),eclipse*.68);
    gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`,{side:T.BackSide,depthWrite:false});
  const dome=sphere(438,material,0,0,0);dome.renderOrder=-100;
  const points=[],tints=[],size=[];
  for(let i=0;i<20800;i++){
   const r=rand(352,422),y=rand(-1,1),a=rand(0,TAU),u=Math.sqrt(1-y*y);
   points.push(r*u*sin(a),r*y,r*u*cos(a));
   tints.push(...tint(pick([0xd2e0ff,0x8ecaff,0xf6f1ff,0xffca9e,0xa68dff])).toArray());
   size.push(rand()>.987?rand(8,24):rand(1.44,5.83))
  }
  const stars=new T.BufferGeometry();
  stars.setAttribute('position',new T.Float32BufferAttribute(points,3));
  stars.setAttribute('color',new T.Float32BufferAttribute(tints,3));stars.setAttribute('diameter',new T.Float32BufferAttribute(size,1));
  const skyPoints=new T.Points(stars,new T.ShaderMaterial({
   uniforms:{t:clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec3 color;attribute float diameter;uniform float t;
    varying float radius;varying vec3 tint;
    void main(){
     radius=diameter;
     tint=color*(.82+.33*sin(position.x*4.81+t*2.17));
     gl_PointSize=diameter;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying float radius;varying vec3 tint;
    void main(){
     vec2 q=gl_PointCoord-.5;float r=length(q);
     float star=exp(-r*(radius>7.?14.:8.5));
     if(radius>7.)star+=exp(-59.*min(abs(q.x),abs(q.y)))*exp(-r*6.);
     gl_FragColor=vec4(tint,1.82*star);
    }`
  }));
  dome.add(skyPoints);return dome
 }
 function moon(){
  // Leave room between large impact basins so their raised rims stay circular.
  const craters=[[.031,Math.sqrt(1-.031**2-.021**2),.021,.196],[.157,Math.sqrt(1-.157**2-.362**2),.362,.121]];
  for(let i=0;i<218;i++){
   const radius=rand(.032,.141);
   let x=rand(-1,1),z=rand(-1,1);
   if(i<35){x*=.43;z*=.88}
   if(x*x+z*z>=1)continue;
   const y=Math.sqrt(1-x*x-z*z);
   if(craters.some(([u,v,w,r])=>2*(1-u*x-v*y-w*z)<.87*(r+radius)**2))continue;
   craters.push([x,y,z,radius])
  }
  const g=new T.SphereGeometry(1,262,174),position=g.attributes.position;
  const shade=[];
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   let h=.09*sin(x*42+z*17)*cos(y*38-z*21)+.053*sin(z*88+y*164)*cos(x*71-y*31);
   let col=.913;
   for(const [u,v,w,r] of craters){
    const d2=2-2*(u*x+v*y+w*z);
    if(d2>r*r*2.46)continue;
    const d=Math.sqrt(Math.max(0,d2))/r;
    const lip=Math.exp(-((d-1)**2)*34),bottom=Math.exp(-(d**4)*2.83);
    h+=(.108*lip-.272*bottom)*r*24;
    col+=.181*lip-.28*bottom
   }
   position.setXYZ(i,x*(29+h),y*(29+h),z*(29+h));shade.push(col)
  }
  g.setAttribute('relief',new T.Float32BufferAttribute(shade,1));g.computeVertexNormals();
  const material=shader(`
   varying float tone;
   void main(){
    vec3 toEye=normalize(d),norm=normalize(n),l=normalize(vec3(-.67,.36,-.19));
    float grain=field(p*2.91)+.29*fbm(p.xz*9.31)+.14*fbm(p.xz*43.);
    float sea=field(p*.31);
    float lit=max(.0,dot(l,norm));
    vec3 stone=mix(vec3(.023,.032,.067),vec3(.164,.167,.239),sea);
    stone+=vec3(.74,.628,.523)*lit;
    vec3 col=stone*tone*(.45+.71*grain);
    float rim=pow(max(0.,1.-abs(dot(toEye,norm))),4.);
    col+=vec3(.07,.102,.15)*rim;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`,{vertexShader:'attribute float relief;varying float tone;'+vertex.replace('p=position;','tone=relief;p=position;')});
  mesh(g,material,-1,-28,93)
 }
 function ocean(){
  const material=shader(`
   void main(){
    vec3 q=normalize(p),view=normalize(d),l=normalize(vec3(-.31,.541,.63));
    float light=dot(q,l);
    float rim=pow(max(0.,1.-dot(view,q)),2.57);
    vec3 land=q;
    land.xz=spin(t*.019)*land.xz;
    float a=field(land*3.8),b=field(land*12.4),coast=field(land*62.);
    float elev=.69*a+.24*b+.07*coast-.031;
    vec3 col=mix(vec3(.002,.015,.114),vec3(.019,.22,.34),smoothstep(.32,.51,elev));
    col=mix(col,vec3(.039,.697,.612),smoothstep(.476,.514,elev));
    col=mix(col,vec3(.51,.373,.186),smoothstep(.511,.514,elev));
    col=mix(col,vec3(.06,.239,.163),smoothstep(.52,.56,elev));
    col=mix(col,vec3(.554,.585,.472),smoothstep(.572,.693,elev));
    col=mix(col,vec3(.85,.955,1.),smoothstep(.74,.9,abs(q.y)+.14*b));
    float luster=pow(max(.0,dot(reflect(-l,q),view)),59.);
    col+=vec3(.75,.81,.81)*luster*(1.-smoothstep(.451,.523,elev));
    vec3 air=q;air.xz=spin(.027*t+q.y*.72)*air.xz;
    float clouds=field(air*4.19+field(air*8.)*.8);
    clouds=.76*clouds+.24*field(air*29.);
    col=mix(col,vec3(.93,.94,1.),smoothstep(.511,.643,clouds)*.84);
    col*=.038+1.24*max(light,0.);
    float night=(1.-smoothstep(-.24,.09,light))*smoothstep(.51,.527,elev)*(1.-smoothstep(.54,.56,elev));
    col+=vec3(.96,.441,.056)*night*smoothstep(.54,.711,field(land*285.));
    col+=rim*vec3(.087,.43,.91)*(.39+.61*smoothstep(-.48,.21,light));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`);
  sphere(18.47,material,21,15,46);
  const atmosphere=shader(`
   void main(){
    float f=pow(max(.0,1.-abs(dot(normalize(n),normalize(d)))),4.);
    gl_FragColor=vec4(.18,.57,1.,.79*f);
   }`,{side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  sphere(18.77,atmosphere,21,15,46)
 }
 function saturn(){
  const giant=shader(`
   void main(){
    vec3 u=normalize(p),v=normalize(d);
    float lambert=dot(u,normalize(vec3(.729,.41,.34)));
    float rim=pow(max(0.,1.-dot(u,v)),3.4);
    vec2 q=vec2(atan(u.z,u.x)-.033*t+.49,u.y);
    vec2 storm=q-vec2(.028,.097);
    storm.y*=1.86;
    float r=length(storm);
    storm=spin(3.61*exp(-r*r*21.))*storm;
    q=vec2(storm.x,storm.y/1.86)+vec2(.028,.097);
    float grains=fbm(q*vec2(3.9,18.));
    float jet=fbm(vec2(q.x*3.1,q.y*17.)+grains*1.1);
    float h=q.y+.057*jet+.008*grains;
    float lanes=.5+.5*sin(28.*h+1.42*sin(14.*h)+.248*jet);
    float f=sin(h*68.-.7)+.6*sin(91.*h+2.*jet)+.51*sin(129.*h);
    vec3 sea=mix(vec3(.091,.024,.124),vec3(.998,.426,.132),lanes);
    sea=mix(sea,vec3(.97,.731,.51),smoothstep(.18,.83,sin(38.*h+jet)));
    sea=mix(sea,vec3(.51,.723,.98),smoothstep(.64,.92,sin(19.*h+.43)));
    sea*=.39+.68*jet+.29*grains+.083*f;
    float vortex=sin(r*73.+jet*6.);
    sea=mix(sea,vec3(.93,.121,.033)*(.72+.27*vortex),1.-smoothstep(.11,.191,r));
    float shadow=abs(u.y-.219-.119*u.z-.04*u.x);
    vec3 col=sea*(.062+.918*max(.0,lambert))*(.57+.43*smoothstep(.012,.049,shadow));
    col+=rim*vec3(.734,.41,.282)*(.53+.51*max(.0,lambert));
    gl_FragColor=vec4(max(col,vec3(0.)),1.);
    #include <colorspace_fragment>
   }`);
  sphere(24.69,giant,-17,-3,-54);
  const bands=shader(`
   void main(){
    float r=length(p.xy);
    float edge=(1.-smoothstep(53.5,55.9,r))*smoothstep(27.,29.,r);
    float gap=smoothstep(38.1,39.3,r)*(1.-smoothstep(44.7,45.2,r));
    float dust=noise(vec2(r*11.,1.41));
    float ring=.71+.17*sin(4.7*r)+.11*sin(13.6*r)+.26*(dust-.5);
    vec3 col=mix(vec3(.41,.197,.206),vec3(1.,.874,.593),ring);
    col=mix(col,vec3(.504,.66,.823),smoothstep(45.,49.,r));
    float normal=abs(dot(normalize(d),normalize(vec3(-.04,1.,.12))));
    float shadow=1.-smoothstep(-.63,-.37,p.x/r);
    col*=1.-shadow*.59;
    gl_FragColor=vec4(col*ring,edge*clamp(ring,.15,1.)*(1.-gap)*smoothstep(.003,.054,normal));
    #include <colorspace_fragment>
   }`,{transparent:true,depthWrite:false,side:T.DoubleSide});
  const ringFrame=new T.Group();ringFrame.position.set(-17,-3,-54);ringFrame.rotation.set(.12,0,.04);stage.add(ringFrame);
  const rings=mesh(new T.RingGeometry(26.97,56,192,1),bands,0,0,0,ringFrame);
  rings.rotation.x=-half;
  const rubble=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({fog:false,flatShading:true}),1688);
  for(let i=0;i<rubble.count;i++){
   const a=rand(-PI,PI),r=rand()<.54?rand(32.4,38.87):rand(45.03,51.3),s=.034+.489*rand()**4;
   rubble.setMatrixAt(i,matrix(r*cos(a),rand(-.531,.57),r*sin(a),s,s*.71,s*.91,a,r,r*a));
   rubble.setColorAt(i,tint(pick([0xf5cdad,0xd19885,0xc4b8da,0xaec8f1,0x976c75])))
  }
  ringFrame.add(rubble);return rubble
 }

 function comet(){
  const node=new T.Group();stage.add(node);
  const iceCore=new T.IcosahedronGeometry(1,2),pos=iceCore.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=.976+.106*sin(14*x+21*y)*sin(9*z-8*y);
   pos.setXYZ(i,r*x,.845*r*y,1.27*r*z)
  }
  iceCore.computeVertexNormals();
  mesh(iceCore,shader(`
   void main(){
    float strata=field(p*3.1);
    float ice=dot(normalize(n),normalize(vec3(.748,.613,.35)));
    vec3 col=mix(vec3(.021,.053,.173),vec3(.13,.89,1.),strata*.54+.64*ice);
    if(abs(strata-.47)<.031)col+=vec3(.56,.93,1.);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`),0,0,0,node);
  sprite(0,0,0,13,0x49eaff,.92,node);sprite(0,0,.96,4.5,0xd2ffff,.97,node);
  const vertices=[],color=[];
  for(let i=0;i<7600;i++){
   const u=rand()**1.68,a=i*2.39;
   const spread=(.17+u*4.12)*rand(),f=rand();
   vertices.push(-u*24+spread*cos(a),spread*sin(a)+u*u*4,-u*37+spread*cos(a)*.96);
   const hue=tint(f<.5?0x52bdff:f>.91?0xaf7eff:0x8dfaff).clone().multiplyScalar((1-u)**1.42);
   color.push(...hue.toArray())
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  const tail=new T.Points(g,new T.PointsMaterial({size:.54,map:halo,opacity:.58,depthWrite:false,fog:false,transparent:true,vertexColors:true,blending:T.AdditiveBlending}));
  node.add(tail);
  return t=>{
   node.visible=t<19.4;
   node.position.set(2.44+(t-15)*5.39,13.03+.522*(t-15),3.9+(t-15)*8.37);
   node.children[0].rotation.set(t*.38,t*.46,0);
   tail.rotation.x=.016*sin(2*t);
   tail.material.opacity=.58+.17*sin(3.34*t)
  }
 }
 function umbra(){
  const surface=shader(`
   void main(){
    float granule=field(normalize(p)*14.+.027*t);
    float ray=dot(normalize(d),normalize(n));
    vec3 col=mix(vec3(1.,.31,.023),vec3(1.,.98,.7),granule*1.37);
    col+=vec3(.36,.37,.19)*ray;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`);
  sphere(24,surface,33,8,-214);
  const corona=shader(`
   void main(){
    vec2 q=p.xy/24.;
    float r=length(q),a=atan(q.y,q.x);
    float stream=fbm(vec2(a*11.2,.49*r-.14*t)+.63*noise(q*8.16+t*.123));
    float granule=fbm(vec2(29.*a,r*2.-.3*t));
    float curl=fbm(q*3.27+stream);
    float length=abs(r-.983);
    float flare=exp(-length*(4.4-stream*3.1))*(.23+.87*stream+.28*granule);
    float rim=exp(-17.*(length+.11*curl));
    vec3 col=mix(vec3(1.,.359,.093),vec3(.69,.83,1.),eclipse);
    vec3 light=col*flare*(1.+.83*eclipse)+rim*vec3(1.98,1.19,.61);
    light+=vec3(.83,.58,.21)*exp(-54.*length);
    light+=vec3(.25,.23,.18)*exp(-8.*abs(q.y))*exp(-.74*abs(q.x));
    gl_FragColor=vec4(light,1.-smoothstep(2.94,3.9,r));
   }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const aureole=mesh(new T.PlaneGeometry(192,192),corona,33,8,-213.69);
  const shadow=shader(`
   void main(){
    float f=pow(max(0.,1.-abs(dot(normalize(d),normalize(n)))),3.);
    float granule=field(p*.91);
    vec3 col=vec3(.001,.002,.007)+vec3(.014,.016,.029)*granule*(1.-eclipse);
    col+=f*mix(vec3(.48,.227,.093),vec3(.067,.21,.38),eclipse);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`);
  const darkPlanet=sphere(13.985,shadow,31,6.06,-170);
  const diamond=sprite(0,0,0,13,0xffe2a6,1);
  const streak=sprite(0,0,0,11,0xffcb83,1);
  return (t,where)=>{
   const u=clamp((t-24)/7,0,1);
   eclipse.value=clamp(1.56-Math.abs(t-32.35)*.64,0,1);
   darkPlanet.position.copy(where).lerp(aureole.position,(170+where.z)/(213.69+where.z));
   darkPlanet.position.x+=2.66*(t-32.35);
   darkPlanet.position.y-=.21*(t-32.35);
   darkPlanet.visible=t>7;
   const side=t<32.35?1:-1;
   diamond.position.copy(darkPlanet.position).add(V(13.97*side,-.49,3.61));streak.position.copy(diamond.position);
   const intensity=Math.exp(-((Math.abs(t-32.35)-.407)**2)*18)*u;
   diamond.material.opacity=intensity*1.34;streak.material.opacity=intensity;
   diamond.scale.setScalar(4+intensity*19);
   streak.scale.set(46,1.13,1)
  }
 }
 const dome=sky(),debris=saturn(),iceTrail=comet(),shadowPath=umbra();moon();ocean();
 const length=36,start=1.47,finish=34.45;
 const makeCurve=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
 const course=makeCurve([
  [12,11,134],[5,7.1,118],[1.6,4.27,102],[0,3.63,88],[1,5.1,74],[-2,7.1,60],[-3.2,9,44],
  [2,9.54,28],[9.51,9.4,10],[18,8,-9],[22.4,3,-29],[25,-2,-50],[24,-8,-72],[21,-6,-91],
  [22,-2,-106],[25,2,-115],[28,4,-120]
 ]);
 const targets=makeCurve([
  [3,2,86],[-1,2,86],[-1,.35,83],[5,2.8,66],[12,7.3,49],[12,8,39],[10,7,22],
  [5,8.4,3.6],[-1,6,-35],[-4,4,-50],[3,1,-54],[6,-5,-65],[6,-4,-88],[16,1,-128],
  [26,3,-153],[30,5,-172],[33,8,-214]
 ]);
 const lensOpacity={value:0},aspect={value:1},lensOn={value:0};
 const lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,uniforms:{f:lensOpacity,ratio:aspect,k:lensOn},
  vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 q;uniform float f,k,ratio;
   void main(){
    vec2 p=q*vec2(ratio,1.);
    float r=length(p),a=atan(p.y,p.x);
    float l=1.-smoothstep(.0,.0029,abs(r-1.371));
    float h=smoothstep(1.342,1.361,r)*(1.-smoothstep(1.364,1.41,r))*step(.968,cos(a*186.));
    vec3 col=mix(vec3(.014,.025,.078),vec3(.973,.736,.356),l+h);
    col=mix(col,vec3(.773,.921,1.),f);
    float edge=.36*smoothstep(.94,2.,r)+.59*l+.31*h;
    gl_FragColor=vec4(col,mix(k*edge,1.,f));
   }`
 }));
 lens.name='望遠鏡光暈';lens.frustumCulled=false;lens.visible=false;lens.renderOrder=999;scene.add(lens);
 const smooth=f=>clamp(f,0,1)**2*(3-2*clamp(f,0,1));
 const location=V(),target=V(),axis=V(),source=V(),rotation=new T.Quaternion(),look=new T.Quaternion();
 const inlet=eyepiece.clone().addScaledVector(sight,-.104);
 function frame(t,dt,ride){
  const inSpace=t>=start&&t<finish;stage.visible=inSpace;
  actor.visible=contact.visible=false;aspect.value=camera.aspect;
  if(!inSpace){
   const f=smooth(t<start?t/start:(length-t)/(length-finish));
   camera.position.copy(source).lerp(inlet,f);camera.quaternion.copy(rotation).slerp(look,f);
   lensOpacity.value=smooth((f-.721)/.246);lensOn.value=.91*f;return
  }
  const fraction=clamp((t-start)/(finish-start),0,1);
  clock.value=t;
  course.getPoint(fraction,location);targets.getPoint(fraction,target);
  dome.position.copy(location);shadowPath(t,location);iceTrail(t);debris.rotation.y=t*.019;
  camera.position.copy(location).add(stage.position);
  axis.copy(target).add(stage.position);camera.lookAt(axis);
  camera.rotateZ(.059*sin(t*.73)+.146*Math.exp(-((t-23)**2)*.12));
  lensOpacity.value=1-smooth(Math.min(t-start,finish-t)/.649);lensOn.value=.59;
  if(t<9.81)ride.title='月海之上';
  else if(t<17.83)ride.title='彗星來信';
  else if(t<28.09)ride.title='穿越星環';
  else ride.title='日冕之歌'
 }
 function end(){lens.visible=stage.visible=false}

 function journey(){
  source.copy(camera.position);rotation.copy(camera.quaternion);
  look.setFromUnitVectors(V(0,0,-1),sight);
  lens.visible=true;
  api.ride({name:'眠星望遠鏡　·　穿越星環',title:'星海漫遊',duration:length,frame,end,farewell:'你從鏡筒前抬起頭，披風上還沾著一點星塵。'})
 }
 scope();
 api.action({x,z,y:y+3.97,r:2.93,label:'透過眠星望遠鏡觀星',run:journey})
}

