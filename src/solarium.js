'use strict';
// The little sun seen on the floor of the prison is the far shore of the oasis.
function sunFerry(api){
 const baseX=0,z=.91;
 const awake=()=>!!journal.stamps.dungeon;
 const lines=batch('沉鐘下的金線',()=>{
  cyl(0,.038,z,2.45,2.45,.055,0x201c35,base,56);
  for(const r of [1.51,1.721,2.171,2.393])ring(0,.078,z,r,.021,0xffcf68,unlit,PI/2);
  for(let i=0;i<16;i++)at(0,0,z,TAU*i/16,()=>{
   box(0,.077,1.965,.23,.015,.23,i%2?0xffd474:0x92ffeb,unlit,PI/4);
   box(0,.077,.959,.082,.018,i%2?.456:.856,0xf8b054,unlit)
  });
  cyl(0,.087,z,.516,.535,.02,0xffdc86,unlit,36);
  pool(0,.088,z,6.482,0xffb457)
 },scene,false);
 const rising=batch('時砂之門・十二道日光',()=>{
  for(let i=0;i<12;i++)at(0,0,0,i*TAU/12,()=>{
   for(const v of [-1,1])cyl(0,.111*v,2.232,v<0?.091:0,v<0?0:.091,.222,i%2?0xffd474:0x92ffeb,unlit,6);
   beam(0,-.624,2.23,0,-.259,2.23,.013,0xffc453,unlit)
  })
 },scene,false);
 const star=glow(0,.37,z,4.707,0xfac335,.64);
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),96);
 dust.frustumCulled=false;scene.add(dust);
 let awaken=awake()?0:-1;
 api.tick(t=>{
  const on=awake();
  if(on&&awaken<0){awaken=t;api.burst(0,.624,z,0xffc563)}
  lines.visible=rising.visible=star.visible=dust.visible=on;
  if(!on)return;
  const u=clamp((t-awaken)*.61,0,1);
  rising.rotation.y=t*.56;rising.position.set(0,.548+u*(.741+.16*Math.cos(t*1.836)),z);
  star.material.opacity=.65+.167*Math.sin(t*2);
  for(let i=0;i<96;i++){
   const f=(i*.5223+t*.274)%1,a=i*2.4+t*.429,r=(2.267+.351*Math.cos(i*3.994))*(1-.76*f*f);
   const w=.036*Math.sin(f*PI);
   dust.setMatrixAt(i,matrix(r*Math.cos(a),.16+f*3.707,z+r*Math.sin(a),w,w*1.971,w,t,a,i));
   dust.setColorAt(i,tint(i%4?0xffca65:0x91faf3))
  }
  dust.instanceColor.needsUpdate=dust.instanceMatrix.needsUpdate=true
 });
 api.action({x:baseX,z,r:2.79,y:2.425,portal:'solarium',label:()=>awake()?'踏進時砂遺庭':'辨認門上的三印',run(){
  if(!awake()){api.say('腳下有扇金門。先觸碰星、月、日三道封印，讓鐘聲停下來。',5280);return}
  transfer('solarium')
 }})
}

const sunGarden=(()=>{
 const {sin,cos}=Math,sides=[-1,1],marble=0xf6cf95,sandstone=0xd79c63,clay=0x98513c,bronze=0xb06d32;
 const navy=0x192f4c,water=0x127279,sea=0x33bdab,ruby=0xbf4033,gilt=0xf2b445,gleam=0xffecad;
 const sunX=23.55;
 const level=(x,z)=>z< -9?clamp((-9-z)/13,0,1)*4.2:Math.abs(z)<8.25?clamp((Math.abs(x)-10)/9,0,1)*2.4:0;
 const paths=[[0,30.8,21.97,18.29],[0,15.72,8.24,14.84],[0,.5,20.478,19.518],
  [-14.496,0,9.682,6.19],[14.496,0,9.682,6.19],[-25.83,0,14.094,15.91],[25.83,0,14.094,15.91],
  [0,-15.5,7.124,13.643],[0,-26.993,45.914,10.413]];
 function lotuses(){
  const matWater=new T.ShaderMaterial({
   uniforms:{clock:clockUniform},vertexShader:`varying vec3 p;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:noiseGLSL+`
    varying vec3 p;uniform float clock;
    void main(){
      vec3 v=normalize(cameraPosition-p);float t=clock*.49;
      float dist=distance(cameraPosition,p),f=pow(1.-abs(v.y),3.7);
      vec2 q=p.xz*vec2(1.13,5.42);
      float n=.54*noise(q+t)+.46*noise(q*1.967-vec2(t*.76,t));
      float u=noise(p.xz*.4+vec2(t*.22,.12));
      float blue=clamp(.08+.66*u+.38*n,0.,1.);
      vec3 col=mix(vec3(.007,.15,.185),vec3(.064,.58,.511),blue);
      col=mix(col,vec3(.315,.543,.603),f*.653);
      float shine=pow(max(dot(v,normalize(vec3(-.422,.037,1.))),0.),138.);
      col+=vec3(1.,.837,.377)*shine*smoothstep(.312,.62,n)*1.718;
      col+=vec3(.31,.54,.52)*smoothstep(.726,.806,n)*(.273+.52*u);
      col=mix(col,vec3(.935,.641,.476),smoothstep(43.,115.,dist)*.636);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  batch('日影的倒映',()=>plane(0,-1.208,0,245,245,0xffffff,matWater,0,-PI/2),scene,false);
  // The cleft and gently raised rim are one surface. A separate line on
  // top of a flat disc shimmered at shallow angles on the bridge.
  const pad=cached('oasis-pad',()=>{
   const g=new T.BufferGeometry(),p=[0,0,0],tri=[];
   for(let i=0;i<=20;i++){
    const a=.128+(TAU-.256)*i/20,r=.949+.042*cos(3*a)-.207*cos(.5*a)**24;
    p.push(r*sin(a)*(1+.076*cos(a)),.067+.041*cos(3*a)+.022*sin(2*a),r*cos(a));
    if(i)tri.push(0,i,i+1)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setIndex(tri);g.computeVertexNormals();return g
  });
  const flowers=batch('水上睡蓮',()=>{
   const heart=new T.Color(),bank=[-2.47,2.35,-2.96,.77,-2.31,2.59];
   const greens=[0x238370,0x397c5d,0x719e56],petals=[0xffb699,0xfe886e,0xf2d2a9];
   for(const s of sides){
    const pads=[],beds=Array(12).fill(0);
    for(let i=0;i<187;i++){
     // Sample the full original sequence even for rejected candidates:
     // paving, palms and the rest of the garden use the same seeded stream.
     const a=rand(0,TAU),d=Math.sqrt(rand()),r=rand(.296,.715);
     const leaf=pick(greens),bud=i%5?0:pick(petals);
     // Open water runs between small beds on alternating banks. Only the
     // two shores without a ferry have room to extend past the platforms.
     const shore=i<100?1:-1,j=i%6,id=j+(shore>0?0:6);
     if(beds[id]>=7)continue;
     const reach=6.74+3.08*j+(s===shore ? .208*j*j : 0);
     const x=s*(reach+2.7*d*cos(a));
     const z=shore*15.62+s*bank[j]+2.09*d*sin(a);
     if(Math.abs(x)<4.68+r||Math.abs(z)<10.69+r||Math.abs(z)>21.27-r)continue;
     if(pads.some(p=>(p.x-x)**2+(p.z-z)**2<(r+p.r+.158)**2))continue;
     pads.push({x,z,r});beds[id]++;
     const tone=beds[id]===1?bud||petals[i%3]:beds[id]>=4?bud:0;
     at(x,-1.156,z,i,()=>{
      b.emit(pad,matrix(0,0,0,r,r,r,0,0,0),leaf,base);
      const colors=b.parts.get(base).color;
      heart.copy(tint(leaf)).lerp(tint(0xb1ce69),.38).toArray(colors,colors.length-3*pad.attributes.position.count);
      if(!tone)return;
      at(0,.01,0,0,()=>{
       orb(0,.108,0,.176,.124,.176,tone,flat);
       for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
        orb(0,.131,.199,.104,.072,.248,tone,flat);
        orb(0,.192,.174,.077,.143,.087,0xffcf94,flat)
       },1,-.416);
       orb(0,.301,0,.074,.091,.074,gleam,unlit,1)
      },r*1.565)
     })
    }
   }
  },scene,false);
  return flowers
 }
 function sunIcon(x,y,z,r,c,rays=12){
  at(x,y,z,0,()=>{
   cyl(0,0,0,.317,.317,.038,c,unlit,28,PI/2);
   ring(0,0,0,.417,.027,c,unlit,0,0,0,32);
   for(let i=0;i<rays;i++)at(0,0,0,0,()=>face([[-.072,.488],[0,i%2?.707:1],[.072,.488]],0,c,unlit,.023),1,0,i*TAU/rays)
  },r)
 }
 // All braziers share one mesh and one clock. The flame roots stay inside
 // the cup while the tips stretch and curl independently in the breeze.
 function torchFire(api,lamps){
  const p=[],uv=[],ink=[],tri=[];
  function tongue(angle,h,r,n,outer){
   const start=p.length/3;
   const colors=outer?[0xff872f,0xffad37,0xff8b29,0xff7228,0xffb641]:[0xffb336,0xfff4b3,0xffdf65,0xffb438,0xff9139];
   for(let i=0;i<5;i++){
    const u=i/4,w=r*[.735,1,.648,.29,0][i];
    const d=outer ? .224+.075*sin(3*u) : .084*u;
    for(let j=0;j<n;j++){
     const a=TAU*j/n,k=start+i*n+j,q=start+i*n+(j+1)%n;
     p.push(d*sin(angle)+w*sin(a),h*u,d*cos(angle)+w*cos(a));
     uv.push(angle,u);ink.push(...tint(colors[i]).toArray());
     if(i){
      tri.push(k-n,q-n,k);
      if(i<4)tri.push(q-n,q,k)
     }
    }
   }
  }
  tongue(0,.958,.309,8,false);
  for(let i=0;i<4;i++)tongue(.48+PI*i/2,.473+.119*sin(i*2.21),.162,5,true);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.setIndex(tri);
  const fire=new T.ShaderMaterial({
   vertexColors:true,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:clockUniform},
   vertexShader:`
    #include <fog_pars_vertex>
    uniform float clock;
    varying vec3 flame;
    void main(){
     float t=clock*7.4+dot(instanceMatrix[3].xz,vec2(2.31,1.77));
     float u=uv.y,a=uv.x,f=sin(t*1.47+a)+.47*sin(t*2.61-a);
     vec3 p=position;
     p.xz+=u*u*vec2(.129*sin(t+3.1*u+a),.086*sin(1.12*t+2.*u-a));
     p.y*=1.+.128*f*u;
     flame=color*(1.+.091*f);
     vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
   fragmentShader:`
    #include <fog_pars_fragment>
    varying vec3 flame;
    void main(){
     gl_FragColor=vec4(flame,1.);
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
  });
  const flames=new T.InstancedMesh(g,fire,lamps.length);flames.name='日焰';
  lamps.forEach(({x,y,z,s},i)=>flames.setMatrixAt(i,matrix(x,y,z,s,s,s,0,0,0)));
  scene.add(flames);
  api.tick(()=>{
   const phase=clockUniform.value*7.4;
   for(const lamp of lamps){
    const a=phase+lamp.phase;
    lamp.halo.material.opacity=.651+.076*sin(a*1.47)+.036*sin(a*2.61)
   }
  })
 }
 function stonework(addFlame){
  const freeze=mat({map:paint(512,512,(c,w,h)=>{
   c.scale(.5,.5);
   c.fillStyle='#bd956e';c.fillRect(0,0,1024,1024);
   for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    c.fillStyle=pick(['#e6cbab','#ead0aa','#e2c6a2','#f1d4b2','#e8cfb8','#eed8b5']);
    c.beginPath();c.roundRect(204.8*i+1.8,204.8*j+1.8,201.2,201.2,6);c.fill();
    c.fillStyle='#fff0c5c0';c.fillRect(i*204.8+8,j*204.8+4,189,3);
    for(let k=0;k<5;k++){
     c.strokeStyle='#7f473512';c.lineWidth=rand(1,2.7);
     const x=i*204.8+rand(0,135),y=j*204.8+rand(18,173);
     c.beginPath();c.moveTo(x,y);c.lineTo(x+24,y+4);c.lineTo(x+rand(46,63),y+rand(-19,16));c.stroke()
    }
   }
  })});
  const braid=paint(256,64,(c,w,h)=>{
   c.fillStyle='#245464';c.fillRect(0,0,w,h);
   c.fillStyle='#d99852';c.fillRect(0,2,w,7);c.fillRect(0,55,w,7);
   c.fillStyle='#4c8890';c.fillRect(0,15,w,34)
  });
  const mosaic=mat({map:braid});
  function island(x,y,z,w,d){
   const h=y+2.76;
   box(x,y-h/2-.127,z,w,h,d,sandstone,stone);
   box(x,y-.083,z,w+.059,.166,d+.077,0xffffff,freeze);
   for(const s of sides){
    box(x,y-.325,z+s*d*.5,w,.259,.137,navy);
    box(x+s*w*.5,y-.325,z,.137,.259,d,navy);
    box(x,y-.67,z+s*d*.5,w,.117,.21,gilt);
    box(x+s*w*.5,y-.67,z,.21,.117,d,gilt);
    for(const t of sides){
     box(x+s*(w*.5-.528),y-h/2,z+t*(d*.5-.531),1.485,h-.015,1.463,clay,stone);
     box(x+s*(w*.5-.528),y-.209,z+t*(d*.5-.531),1.719,.361,1.719,marble)
    }
   }
  }
  function border(x,y,z,l,a=0){
   const n=Math.ceil(l/8);
   at(x,y,z,a,()=>{
    for(let i=0;i<n;i++)plane(0,.018,l*((i+.5)/n-.5),l/n,.449,0xffffff,mosaic,PI*.5,-PI*.5)
   })
  }
  function reedColumn(x,y,z,r,h){
   shadow(x,y,z,5*r,6*r);
   box(x,y+.253,z,2.628*r,.506,2.628*r,clay,stone);
   cyl(x,y+.619,z,1.18*r,1.279*r,.237,gilt,base,12);
   cyl(x,y+h*.518,z,.704*r,r,h-.616,marble,base,16);
   for(const [dy,r1,d,c] of [[.886,1.125,.203,navy],[1.104,1.142,.103,gilt],[1.428,1.053,.413,water],[1.686,1.068,.11,gilt],[h-.741,.904,.167,gilt],[h-.538,.868,.171,navy]]){
    cyl(x,y+dy,z,r*r1,r*r1,d,c,base,16)
   }
   for(let i=0;i<12;i++)at(x,y,z,TAU*i/12,()=>{
    beam(0,1.765,.944*r,0,h-.767,.73*r,.031,bronze,base,6);
    beam(0,h-.45,.728*r,0,h+.469,1.226*r,.053*r,gilt,base,5,.127*r)
   });
   cyl(x,y+h,z,r*1.287,r*.743,1.029,water,base,16);
   cyl(x,y+h+.539,z,r*1.354,r*1.342,.185,gilt,base,16);
   box(x,y+h+.707,z,2.69*r,.244,2.671*r,marble);
   obstacle(x,z,1.263*r,y+h+.83)
  }
  function stoneLight(x,y,z,s=1){
   at(x,y,z,0,()=>{
    box(0,.144,0,.942,.271,.939,navy);
    cyl(0,.677,0,.276,.479,.842,clay,base,8);
    for(const [h,r,c] of [[.332,.473,gilt],[.863,.404,navy],[1.052,.395,gilt],[1.443,.672,gilt]])cyl(0,h,0,r,r,.103,c,base,8);
    cyl(0,1.264,0,.657,.314,.351,navy,base,8);
    cyl(0,1.525,0,.548,.551,.034,0xffc65f,unlit,10);
    for(let i=0;i<8;i++)at(0,0,0,PI*i/4,()=>beam(0,1.499,.576,0,1.837,.654,.074,gilt,base,6,.011));
    addFlame(1.531,1,glow(0,1.997,0,3.797,0xff9943,.651));
    pool(0,.027,0,3.489,0xff943b)
   },s);
   obstacle(x,z,.568*s,y+2.31*s)
  }
  function palm(x,y,z,s){
   at(x,y,z,rand(0,TAU),()=>{
    shadow(0,.012,0,4.419);
   for(let k=0;k<7;k++){
     const t=k*.762,u=t+.79;
     beam(.031*t*t,t,0,.031*u*u,u,0,.318-.015*t,k<2?0x694137:0x875443,base,8,.286-.015*t)
    }
    for(let j=0;j<11;j++)at(.834,5.315,0,j*2.399,()=>{
     const l=rand(2.41,3.372),rise=rand(.668,2.115),bend=1.749+rand(-.4,.732);
     const y=f=>rise*2*f-bend*1.44*f*f;
     const c=pick([0x28685a,0x568854,0x267663,0x368261]);
     // Fold each frond along its midrib. The slim cuts in the edge keep
     // the silhouette without hundreds of separate cylinders per leaf.
     const points=[],indices=[];
     for(let i=0;i<=18;i++){
      const f=i/18,swell=Math.pow(Math.max(0,sin(f*PI)),.71);
      const w=swell*(i%2?.615:.341);
      const v=y(f),u=f*l;
      points.push(-w,v-w*.348,u+w*.71,0,v+.039,u,w,v-w*.493,u+w*.71);
      const k=3*i;
      if(i)indices.push(k-3,k,k-2,k,k+1,k-2,k-2,k+1,k-1,k+1,k+2,k-1)
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);
     g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,dark);g.dispose()
    });
    for(let i=0;i<6;i++)orb(.773+.34*cos(i),5.132+.16*cos(i*2.33),.36*sin(i),.199,.283,.191,0x6d4333,flat,1)
   },s);
   obstacle(x,z,.644*s,y+7*s)
  }
  batch('遺庭・太陽甬道',()=>{
   island(0,0,30.87,22.2,18.62);
   island(0,0,.518,20.63,19.465);
   island(0,-.006,15.905,8.273,11.409);
   island(0,4.2,-31.573,46.286,19.797);
   for(const s of sides){
    island(s*25.872,2.4,0,14.224,16.12);
    for(let i=0;i<18;i++){
     const u=10.25+i*.5,h=(i+1)*2.4/18-(i===17?.007:0);
     box(s*u,h-1.724,0,.53,3.448,6.263,0xffffff,freeze);
     box(s*(u-.187),h+.006,0,.047,.019,6.28,bronze);
     for(const d of sides)box(s*u,h+.079,d*3.011,.51,.167,.314,i%3?clay:gilt)
    }
    for(const z of [-2.473,2.473])border(s*24.37,2.4,z,10.817,PI/2);
    for(const x of [20.196,30.297])for(const d of sides)stoneLight(s*x,2.4,3.513*d,.861);
    for(const d of sides){
     reedColumn(30.45*s,2.4,5.953*d,.797,6.263);
     palm(s*20.821,2.4,d*6.771,1.144);
     palm(s*8.835,0,d*7.201,1.387);
     stoneLight(s*6.736,0,d*5.824,.99);
     stoneLight(s*8.331,0,d*3.773,.786)
    }
    for(const z of [24.35,31.74,38.12]){
     reedColumn(8.654*s,0,z,1.006,7.922);
     if(z!==38.12)stoneLight(5.536*s,0,z,1.133)
    }
    for(const z of [11.309,16.028,20.701])stoneLight(3.581*s,0,z,.709);
    for(let i=0;i<19;i++){
     const z=9.897+i*.711;
     if(i%6===0)box(s*3.964,.534,z,.391,1.083,.398,marble);
     else cyl(s*3.964,.475,z,.111,.144,.907,water,base,8)
    }
    box(s*3.963,.951,16.303,.207,.168,13.082,gilt);
    for(const z of [27.72,34.616])palm(s*9.395,0,z,1.641);
    border(s*2.537,0,22.21,32.46);
    border(s*2.597,4.2,-26.353,8.956);
    for(const u of [5.446,14.664,20.711])stoneLight(u*s,4.2,-23.066,.982);
    for(const x of [9.113,17.94])reedColumn(s*x,4.2,-26.355,.969,7.133);
    palm(s*21.875,4.2,-25.381,1.241)
   }
   for(const r of [4.331,4.753,5.994,6.296])ring(0,.027,0,r,.046,navy,base,PI/2,0,0,72);
   for(let i=0;i<32;i++)at(0,0,0,i*TAU/32,()=>{
    box(0,.025,5.344,.597,.034,.597,i%2?navy:water,base,PI/4);
    box(0,.05,5.344,.302,.032,.302,i%2?gilt:gleam,base,PI/4)
   });
   for(let i=0;i<5;i++){
    const z=9+i*6.15;
    box(0,.016,z,.556,.031,.556,navy,base,PI/4);
    box(0,.038,z,.337,.019,.337,gilt,base,PI/4)
   }
   for(let i=0;i<14;i++){
    const u=i*PI/7;
    box(2.57*sin(u),.042,2.57*cos(u),.119,.076,.371,amberGold,base,u)
   }
   wall(0,-31.389,46.13,.444,23)
  });
 }
 // Two shallow-draft boats ride the edge of the lotus beds. A broad
 // lateen sail catches the light, curved across its whole surface.
 function ferries(api){
  const hull=0x582f37,cedar=0x874538;
  const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  for(const side of sides){
   const boat=batch('睡蓮渡船',()=>{
    const up=u=>.19+u**4*1.983;
    const rib=u=>[6*u,up(u),1.178*(1-u*u)];
    for(let i=-9;i<9;i++){
     const [x,y,w]=rib(i/9),[a,b,d]=rib((i+1)/9);
     const beamLength=Math.hypot(a-x,b-y);
     box((x+a)/2,(y+b)*.5-.149,0,beamLength+.085,.479,w+d+.074,hull,base,0,0,Math.atan2(b-y,a-x));
     for(const s of sides){
      beam(x,y+.085,w*s,a,b+.085,d*s,.154,cedar,base,6);
      beam(x,y+.194,w*s,a,b+.194,d*s,.047,gilt,base,5)
     }
    }
    for(const s of sides){
     orb(6*s,2.496,0,.176,.351,.158,gilt,flat);
     beam(6*s,2.232,0,6.066*s,2.956,0,.077,bronze,base,6);
     orb(6.066*s,2.963,0,.093,.115,.093,gleam,unlit)
    }
    for(const u of [-3.444,-1.327])for(const s of sides)beam(u,.275,s*.709,u,1.728,s*.709,.054,cedar,base,6);
    box(-2.391,1.705,0,2.586,.25,1.956,water);
    box(-2.391,1.751,0,2.712,.079,2.026,gilt);
    for(const u of [1.773,2.647,3.521]){
     cyl(u,.657,0,.332,.38,.935,cedar,base,8);
     cyl(u,1.144,0,.384,.384,.104,gilt,base,8)
    }
    beam(.461,.151,0,.461,8.846,0,.113,hull,base,7,.073);
    beam(4.681,1.493,0,-2.59,10.59,0,.093,cedar,base,6);
    beam(-2.59,10.51,.033,-5.883,2.33,.038,.026,bronze,base,4);
    face([[-2.471,10.294],[-4.551,10.109],[-4.172,9.886],[-4.694,9.583],[-2.147,9.914]],0,0xcb5c42,silk);
    const point=(u,v)=>{
     const f=u*(1-v),h=Math.max(0,sin(PI*f))*sin(PI*v);
     return [4.32-6.709*v-6.615*f-.484*h,2.026+8.112*v+.41*f-.72*sin(PI*f),.115+1.567*h]
    };
    const levels=[0,.051,.069,.13,.23,.34,.45,.57,.68,.78,.88,1];
    for(let i=1;i<levels.length;i++){
     const g=new T.BufferGeometry(),pos=[],idx=[];
     for(let j=0;j<=12;j++){
      pos.push(...point(j/12,levels[i-1]),...point(j/12,levels[i]));
      const k=2*j;
      if(j)idx.push(k-2,k,k+1,k-2,k+1,k-1)
     }
     g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
     b.emit(g,matrix(0,0,0,1,1,1,0,0,0),i===1?0x20757d:i===2?0xffb54a:i<7?0xffdfae:0xffefce,i<=2?silk:dark);
     g.dispose()
    }
   },scene,false);
   boat.position.set(side<0?-27.71:29.13,-1.146,side<0?17.082:-17.667);
   const heading=side<0?1.775:-1.025;
   boat.scale.setScalar(side<0?.919:.829);
   api.tick(t=>{
    boat.rotation.set(.022*cos(t*.923+side),heading+.052*sin(t*.23),.016*sin(.697*t+side),'YXZ');
    boat.position.y=-1.111+.068*sin(t*.792+side);
    boat.position.z=(side<0?17.082:-17.667)+.423*sin(t*.271)
   })
  }
 }
 // The dial and four winged suns share a single sheet of enamel. The
 // fixed hour marks echo the rotating hands on Jinling's breast.
 function dawnPerch(perch){
  const blue=0x183358,foil=0xffcf72;
  const enamel=mat({map:paint(512,624,c=>{
   const fill=(x,y,r,col)=>{
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
   };
   function wash(g,...cols){
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
   }
   const gold=wash(c.createLinearGradient(0,0,0,512),'#f5be65','#fff0ad','#eda94b');
   c.fillStyle='#193553';c.fillRect(0,0,512,624);
   c.save();c.translate(256,256);
   fill(0,0,187,wash(c.createRadialGradient(0,0,0,0,0,186),'#2c778b','#266d85','#123356'));
   for(const r of [184,193,245])strokeCircle(c,0,0,r,gold,r===193?5:2);
   for(let i=0;i<24;i++){
    if(i%6){
     c.fillStyle=i%3?gold:'#7ee2da';
     c.beginPath();c.moveTo(-5,-229);c.lineTo(0,i%3?-204:-198);
     c.lineTo(5,-229);c.closePath();c.fill()
    }else compassStar(c,0,-218,24,4,'#ffe393',.32);
    c.rotate(PI/12)
   }
   fill(0,0,55,gold);
   fill(0,0,51,wash(c.createRadialGradient(0,-9,0,0,0,51),'#ffd175','#e37c37','#973b27'));
   compassStar(c,0,0,47,4,'#ffdf8d',.25);c.restore();
   c.translate(256,568);
   c.fillStyle=wash(c.createLinearGradient(0,-42,0,42),'#0e213d','#214c64','#132643');
   c.fillRect(-256,-48,512,104);
   const rim=wash(c.createLinearGradient(0,-29,0,32),'#ffed9d','#ffc761','#cf7935');
   for(const s of sides){
    c.save();c.scale(s,1);
    // Long turquoise primaries curve upward under the gold leading edge.
    for(let j=0;j<6;j++){
     const x=21+j*28,y=33-j*j*1.51;
     c.fillStyle=wash(c.createLinearGradient(x,-16,x,y),'#086475','#2ebea7','#a9edc6');
     c.beginPath();c.moveTo(x,-14);c.lineTo(x+24,-14);
     c.quadraticCurveTo(x+31,y-16,x+49,y-2);
     c.quadraticCurveTo(x+24,y+7,x,-14);c.fill()
    }
    c.fillStyle=rim;c.beginPath();c.moveTo(21,-20);
    c.quadraticCurveTo(145,-13,230,-34);
    c.quadraticCurveTo(169,-1,20,-7);c.fill();
    c.restore()
   }
   fill(0,0,39,'#142844');fill(0,0,35,rim);
   fill(0,0,30,wash(c.createRadialGradient(-5,-6,2,0,0,31),'#fff5b2','#ffb743','#c04420'));
   compassStar(c,0,0,27,4,'#ffe296',.28);
   compassStar(c,0,-1,26,4,'#873e20',.28)
  })});
  // Turn the mouldings as open profiles. No hidden end caps or
  // overlapping decals, including where the frieze meets the gold lip.
  const n=48;
  batch('曙光之巢',()=>{
   function turn(color,...rows){
    const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n);
    b.emit(g,matrix(0,0,perch.z,1,1,1,0,0,0),color,base);g.dispose()
   }
   turn(navy,[2.595,4.191],[2.595,4.334],[2.504,4.416]);
   turn(foil,[2.504,4.416],[2.504,4.454],[2.445,4.481]);
   turn(blue,[2.445,4.481],[2.311,4.552],[2.27,4.596]);
   turn(gilt,[2.27,4.596],[2.18,4.624]);
   turn(gilt,[2.18,5.182],[2.255,5.209],[2.255,5.243]);
   turn(navy,[2.255,5.243],[2.198,5.268],[2.151,5.312]);
   turn(foil,[2.151,5.312],[2.199,5.339],[2.199,5.368],[2.158,perch.y]);
   const wall=new T.CylinderGeometry(2.18,2.18,.558,n,1,true,PI/4);
   const cap=new T.CircleGeometry(2.158,n);
   for(const g of [wall,cap]){
    const uv=g.attributes.uv,side=g===wall;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(side?4:1),
     side?(14+84*uv.getY(i))/624:(112+512*uv.getY(i))/624);
    b.emit(g,matrix(0,side?4.903:perch.y,perch.z,1,1,1,side?0:-PI/2,0,0),0xffffff,enamel);
    g.dispose()
   }
  })
 }
 const amberGold=0xfcbd46;
 function build(api){
  if(typeof buildRuinSky==='function')buildRuinSky(api);
  const lilies=lotuses();
  const lamps=[];
  function addFlame(height,size,halo){
   const {x,y,z}=V(0,height,0).applyMatrix4(b.transform);
   lamps.push({x,y,z,s:size*b.transform.getMaxScaleOnAxis(),phase:x*2.31+z*1.77,halo})
  }
  stonework(addFlame);
  ferries(api);
  const gate=typeof buildSunGate==='function'?buildSunGate(api,addFlame):null;
  torchFire(api,lamps);
  let bridge=api.get('bridge',false),progress=bridge?1:0;
  const mirrorState=[api.get('dawn',0),api.get('dusk',0)],target=[2,1];
  const aligned=()=>mirrorState.every((v,i)=>v===target[i]);
  const bridges=[];
  const open=()=>progress>=1;
  const ease=f=>{const a=clamp(f,0,1);return a*a*(3-2*a)};
  const panels=paint(1536,512,(c,w,h)=>{
   const colors=['#d4ede8','#ffc863','#76ffec'];
   for(let i=0;i<3;i++){
    const color=colors[i];c.save();c.translate(256+i*512,256);
    const g=c.createRadialGradient(0,0,4,0,0,249);
    g.addColorStop(0,['#59274c','#b05739','#126c72'][i]);g.addColorStop(.87,'#14243d');g.addColorStop(1,color);
    c.fillStyle=g;c.beginPath();c.arc(0,0,254,0,TAU);c.fill();strokeCircle(c,0,0,219,color,5);strokeCircle(c,0,0,190,'#f9ae50',3);
    for(let j=0;j<16;j++){c.rotate(PI/8);compassStar(c,0,205,8,4,color)}
    if(i===0)compassStar(c,0,0,163,8,color,.327);
    if(i===1){
     c.fillStyle='#ffdf8a';c.beginPath();c.arc(0,0,72,0,TAU);c.fill();
     strokeCircle(c,0,0,84,color,4);
     for(let j=0;j<12;j++){c.rotate(PI/6);c.beginPath();c.moveTo(-13,-95);c.lineTo(0,-159);c.lineTo(13,-95);c.fill()}
    }
    if(i===2){
     c.fillStyle=color;c.beginPath();c.moveTo(-151,-12);c.quadraticCurveTo(-139,111,0,125);c.quadraticCurveTo(127,111,151,-12);
     c.quadraticCurveTo(60,5,0,93);c.quadraticCurveTo(-63,4,-151,-12);c.fill();
     c.fillStyle='#b6ffdb';c.beginPath();c.moveTo(0,-147);c.bezierCurveTo(-61,-72,-76,-28,0,65);c.bezierCurveTo(76,-28,61,-72,0,-147);c.fill();
     for(const s of [-1,1]){
      c.beginPath();c.moveTo(106*s,-88);c.quadraticCurveTo(42*s,-48,41*s,11);c.lineTo(98*s,-19);c.closePath();c.fill()
     }
    }
    c.restore()
   }
  });
  const signs=Array.from({length:3},(_,i)=>{
   const tex=panels.clone();tex.repeat.set(1/3,1);tex.offset.set(i/3,0);tex.needsUpdate=true;
   return new T.MeshBasicMaterial({map:tex,alphaTest:.55,side:T.DoubleSide,vertexColors:true})
  });
  function facet(i,r,d){
   cyl(0,0,d,r,r,.127,navy,base,36,PI/2);
   plane(0,0,d+.074,1.968*r,1.968*r,0xffffff,signs[i]);
   ring(0,0,d+.028,r,.073*r,gilt,base,0,0,0,40)
  }
  // The upper platform is accessible only after the last moving tread locks.
  for(let i=0;i<26;i++){
   const stair=batch('出水的方石',()=>{
    box(0,-.378,0,7.19,.738,.503,sandstone,stone);
    box(0,-.082,0,7.22,.164,.511,marble);
    box(0,-.118,.263,7.238,.051,.023,gilt);
    for(const s of sides){
     box(s*2.68,.018,0,.49,.03,.486,navy);
     box(s*2.68,.036,0,.217,.019,.217,gilt,base,PI/4);
     box(s*3.49,.227,0,.319,.457,.5,i%3?water:gilt);
     if(i%4===0){
      box(s*3.481,.579,0,.266,.617,.313,navy);
      cyl(s*3.48,.912,0,.269,.273,.076,gilt,base,8);
      orb(s*3.48,1.022,0,.153,.213,.151,gleam,unlit,1)
     }
    }
   },scene,false);
   stair.position.z=-9.25-i*.5;bridges.push(stair)
  }
  // Two real rotating triangular drums with matching faces and illuminated rails.
  const glyph=['星','日','蓮'],mirrors=[];
  for(let i=0;i<2;i++){
   const s=sides[i],x=sunX*s,col=i===0?0x83fff3:0xffdb76;
   const h=2.4;
   batch('照日鏡・基座',()=>{
    at(x,h,0,0,()=>{
     for(const [r,y,d,c] of [[2.095,.171,.316,clay],[2.003,.328,.114,gilt],[1.854,.505,.263,navy],[1.794,.663,.104,water],[1.514,.755,.142,gilt]])cyl(0,y,0,r,r,d,c,base,16);
     for(let k=0;k<16;k++)at(0,0,0,k*PI/8,()=>{
      box(0,.569,1.812,.158,.158,.074,gleam,unlit,0,0,PI/4);
      box(0,.016,2.477,.114,.049,.526,gilt)
     });
     for(const r of [2.712,2.917])ring(0,.041,0,r,.039,navy,base,PI/2)
    })
   });
   const drum=batch('照日鏡・三面琺瑯',()=>{
    for(let j=0;j<3;j++)at(0,0,0,TAU*j/3,()=>{
     box(0,0,.702,2.424,2.548,.132,navy);
     for(const d of sides){
      box(d*1.177,0,.766,.082,2.513,.088,gilt);
      box(0,d*1.167,.774,2.402,.071,.091,gilt);
      for(const k of sides)box(d*.921,k*.922,.811,.194,.194,.062,col,unlit,0,0,PI/4)
     }
     facet(j,1.003,.818)
    });
    for(const d of sides){
     cyl(0,d*1.304,0,1.588,1.588,.177,gilt,base,12);
     cyl(0,d*1.422,0,1.391,1.442,.117,water,base,12)
    }
    for(const d of sides)cyl(0,1.999+d*.51,0,d===1?0:.449,d===1?.449:0,1.02,col,unlit,6);
    ring(0,1.869,0,.581,.043,gilt,base,PI/2)
   },scene,false);
   drum.position.set(x,4.773,0);
   obstacle(x,0,1.839,7.96);
   const light=glow(x,6.881,0,3.356,col,.722);
   const place=i?'東':'西';
   const goal=target[i];
   const ray=batch('照日鏡・稜線',()=>{
    beam(0,0,0,0,0,1,.056,col,unlit,8);
    for(let j=0;j<6;j++){
     const u=j*PI/3;
     beam(.157*sin(u),.157*cos(u),0,.157*sin(u),.157*cos(u),1,.014,col,unlit,5)
    }
   },scene,false);
   ray.position.set(x,6.815,0);
   const mirror={drum,light,ray,x,s,yaw:-PI/2*s-TAU*mirrorState[i]/3};
   mirrors.push(mirror);
   api.action({x,z:0,r:4.125,y:7.908,reflector:i,done:()=>mirrorState[i]===goal,
    label:()=>place+'鏡　·　'+glyph[mirrorState[i]]+(mirrorState[i]===goal?'　已對準':'　轉動鏡面'),
    run(){
     if(mirrorState[i]===goal){api.say(aligned()?'雙鏡已相合。去中央啟動天秤。':'這面鏡子已鎖定。另一邊的光還散在水面上。');return}
     mirrorState[i]=(mirrorState[i]+1)%3;
     api.set(i?'dusk':'dawn',mirrorState[i]);
     api.burst(x,6.477,0,col);
     if(aligned())api.say('兩束光都匯到了天秤上。回到庭園中央，讓石橋重新升起。',5300);
     else api.say(mirrorState[i]===goal?'鏡面鎖住了。沿著光束，去找另一面鏡子。':'西方的河流裡有一朵花。試著讓花瓣朝向天秤。')
    }
   })
  }
  batch('雙生天秤',()=>{
   for(const [r,y,d,c] of [[1.892,.209,.415,navy],[1.988,.436,.093,gilt],[1.722,.575,.191,water],[1.405,.848,.449,clay],[1.61,1.098,.14,gilt],[1.464,1.34,.447,navy]]){
    cyl(0,y,0,r,r,d,c,base,16)
   }
   for(const s of sides){
    const x=s*1.029;
    cyl(x,2.373,0,.148,.252,2.701,navy,base,10);
    for(const h of [1.751,2.88,3.692])cyl(x,h,0,.252,.261,.107,gilt,base,10);
    at(x,2.477,.397,s*.253,()=>facet(s<0?2:1,.693,0));
    beam(x,3.727,0,0,4.977,0,.118,gilt,base,8)
   }
   beam(0,1.438,0,0,5.042,0,.147,gilt);
   for(let i=0;i<12;i++)at(0,0,0,TAU*i/12,()=>box(0,1.271,1.445,.251,.251,.076,gleam,unlit,0,0,PI/4))
  });
  obstacle(0,0,1.884,6.903);
  const balance=batch('天秤・鎖日之眼',()=>{
   for(const d of sides)ring(0,0,0,1.321,.069,gilt,base,0,d*.715,0,48);
   ring(0,0,0,1.572,.046,navy);
   for(const s of sides)cyl(0,.551*s,0,s===1?0:.656,s===1?.656:0,1.102,0xffe69c,unlit,7);
   for(let j=0;j<8;j++)at(0,0,0,0,()=>box(0,1.563,0,.242,.242,.168,gilt,base,0,0,PI/4),1,0,j*TAU/8)
  },scene,false);balance.position.set(0,5.048,0);
  const centralGlow=glow(0,5.018,0,5.653,0xfebb39,.676);
  const spine=batch('雙光合一',()=>{
   beam(0,5.041,0,0,10,-31.32,.103,0xffdd72,unlit,9);
   beam(0,5.111,0,0,10.05,-31.32,.042,0xfffce4,unlit,9)
  },scene,false);
  api.action({x:0,z:0,r:4.36,y:6.946,scales:true,done:()=>bridge,label:()=>bridge?'重讀日輪的預言':aligned()?'讓日光喚醒浮橋':'讀雙生天秤的謎詩',
   run(){
    if(bridge){api.say(open()?'橋已升起。到神殿門前，找一片會飛的金羽。':'河床裡的石頭正一塊塊浮上來。');return}
    if(!aligned()){api.say('「西邊的蓮，在東邊的日光裡盛開。」轉動左右兩座石鏡，讓它們照向中央。',5900);return}
    bridge=true;api.set('bridge',true);api.burst(0,5,0,0xffde89);
    api.say('雙鏡合光，時砂在倒流。沿著升起的石橋，前往神殿。',6400)
   }
  });
  // The raised plinth stands clear of the animated temple door.
  const perch=V(0,5.384,-25.697);
  dawnPerch(perch);
  obstacle(0,perch.z,2.484,6.25);
  const ritual=typeof buildSundancer==='function'?buildSundancer(api,perch,open):null;
  batch('遺庭南門',()=>{
   at(0,0,38.681,PI,()=>{
    cyl(0,2.661,0,2.503,2.503,.419,navy,base,48,PI/2);
    sunIcon(0,2.661,.27,1.722,0xffd765);
    for(const r of [2.134,2.443,2.57])ring(0,2.657,.183,r,.079,gilt,base,0,0,0,56);
    plane(0,2.641,.261,4.418,4.418,0xff7234,litMat);
    for(const d of sides){
     box(2.58*d,2.854,0,.628,5.696,.726,clay,stone);
     for(let j=0;j<7;j++)box(2.58*d,j*.779+.462,.396,.264,.264,.078,gilt,base,0,0,PI/4);
     cyl(d*2.581,6.191,0,0,.57,1.116,gilt,base,4)
    }
    box(0,5.422,0,5.773,.57,.731,navy);
    plane(0,5.427,.388,2.341,.493,0xffffff,brassSign('沉鐘地牢'))
   })
  });
  wall(0,38.639,5.727,.714,6.631);
  api.portal(0,37.758,'dungeon',3.168,[0,4.354,0,-.115]);
  const block={x0:-4.49,x1:4.49,z0:-21.84,z1:-9.143,top:8,bottom:-5};
  if(!bridge)walls.push(block);
  const isle=zones.get('solarium');
  function unlock(){
   const lift=list=>{const j=list.indexOf(block);if(j>=0)list.splice(j,1)};
   lift(isle.box);if(active===isle)lift(walls);
   api.burst(0,4.241,-21.684,0xffe5ac);api.burst(0,10,-31.306,0xffce47)
  }
  const mixed=new T.Color();
  api.tick((t,dt)=>{
   if(bridge&&progress<1){progress=Math.min(1,progress+dt*.199);if(progress===1)unlock()}
   lilies.position.y=.026*sin(t*1.256);
   for(let i=0;i<bridges.length;i++){
    const stair=bridges[i],k=ease((progress-i*.026)/.35);
    stair.visible=k>.021;
    stair.position.y=-3.103+(3.103+(i+1)*4.2/26-(i===25?.006:0))*k;
    if(k>.384&&k<1&&i%5===0&&!stair.userData.rise){
     stair.userData.rise=true;
     if(progress<1)api.burst(i%2?2.927:-2.927,stair.position.y+.25,stair.position.z,0xb1ffea)
    }
   }
   for(let i=0;i<2;i++){
    const m=mirrors[i],a=-PI/2*m.s-TAU*mirrorState[i]/3;
    m.yaw+=(a-m.yaw)*(1-Math.exp(-dt*6.79));m.drum.rotation.y=m.yaw;
    const ready=target[i]===mirrorState[i];
    m.light.material.opacity=ready?.93:.375+.125*sin(t*2.268);
    const d=a-m.yaw;
    const end=ready?V(0,5.048,0):V(m.s*(mirrorState[i]===0?13.16:5.74),-.773,mirrorState[i]===0?-14.847:14.899);
    m.ray.lookAt(end);m.ray.scale.z=m.ray.position.distanceTo(end);
    m.ray.scale.x=m.ray.scale.y=(.71+.29*cos(t*2.284))*Math.max(.063,1-Math.abs(d)*.591)*(ready?1:.435)
   }
   centralGlow.material.color.copy(mixed.setHex(aligned()?0xffbe57:0xb567ff));
   balance.rotation.set(.32*sin(t*.42),t*(bridge?.875:.212),.145*cos(t*.976));
   spine.visible=bridge&&!open();spine.scale.x=spine.scale.y=1-ease((progress-.65)/.35);gate?.animate(t,progress);
   ritual?.(t,dt)
  })
 }
 return registerZone({id:'solarium',name:'時砂遺庭',spawn:[0,31.698,0,-.073],paths,
  // A shared photo should never strand a new traveller beyond the locked river.
  viewpoints:{
   get bird(){return journal.state['solarium/bridge']?(camera.aspect<.8?[0,-20.25,0,-.458]:[4.2,-22.26,-.749,-.397]):null},
   get roost(){return journal.state['solarium/bridge']?(camera.aspect<.8?[0,-14.3,0,-.352]:[0,-18.55,0,-.336]):null}
  },
  fog:[0xf6bc9b,.0063],terrain:level,light:[0xd0deff,1.933,0xd098a0,0xffde9b,2.2],build})
})();

