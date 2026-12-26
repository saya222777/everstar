'use strict';
// The West Bell, the Meridian lantern and the Solstice window share a palette,
// but each has its own silhouette. The three doorways below remain walkable.
const collegeSkyline=(()=>{
 const {cos,sin}=Math;
 const ink=0x273250,cornice=0xf5d299,cream=0xffe3b6,ochre=0xaa7461,blue=0x245075,teal=0x167081;
 const smoke=[],hands=[];
 const roof=mat({side:T.DoubleSide});
 // Soft light pooling below the ribs of the blue roofs, including at night.
 roof.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb*=mix(vec3(.46,.51,.72),vec3(1.58,1.47,1.30),smoothstep(.02,.68,vRoof));
    diffuseColor.rgb+=vec3(.008,.012,.033)*smoothstep(.0,.72,vRoof);`);
  s.vertexShader='varying float vRoof;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRoof=position.y;');
  s.fragmentShader='varying float vRoof;\n'+s.fragmentShader
 };
 const lancet=paint(192,432,c=>{
  c.beginPath();c.moveTo(2,432);c.lineTo(2,139);c.quadraticCurveTo(7,52,96,1);c.quadraticCurveTo(185,52,190,139);c.lineTo(190,432);c.closePath();
  c.fillStyle='#644957';c.fill();c.save();c.clip();
  const gradient=c.createLinearGradient(0,0,24,432);
  ['#ffe6a5','#ffb760','#fff6bc','#ffc577','#ff9660'].forEach((v,i)=>gradient.addColorStop(i/4,v));
  c.fillStyle=gradient;c.fillRect(0,0,192,432);
  c.strokeStyle='#653c43';c.lineWidth=24;c.stroke();c.strokeStyle='#ffc568';c.lineWidth=5;c.stroke();
  c.beginPath();c.moveTo(9,210);c.quadraticCurveTo(14,150,96,118);c.quadraticCurveTo(178,150,183,210);
  c.moveTo(96,122);c.lineTo(96,432);
  for(const y of [222,334,411]){c.moveTo(0,y);c.lineTo(192,y)}
  c.lineWidth=9;c.strokeStyle='#6b4544';c.stroke();
  strokeCircle(c,96,88,31,'#815244',9);compassStar(c,96,88,26,4,'#ffffdc');
  c.restore()
 });
 const panes=new T.MeshBasicMaterial({map:lancet,vertexColors:true,alphaTest:.45,side:T.DoubleSide});
 // A single batch of windows. The red channel is a room key, shared across
 // the four vertices. Stagger both the evening lights and their curfew.
 panes.onBeforeCompile=s=>{
  s.uniforms.hour={value:0};s.uniforms.darkness=nightUniform;s.uniforms.sunrise=dawnUniform;
  panes.userData.hour=s.uniforms.hour;
  s.fragmentShader='uniform float hour,darkness,sunrise;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float k=vColor.r;
   float phase=sin(hour*(.053+.062*k)+k*39.23);
   float on=smoothstep(.11,.19,phase*.4+.27+darkness*.43-sunrise*.27+(k-.5)*.79);
   vec3 cold=vec3(.024,.057,.129)*(.84+.24*vMapUv.y)*(1.-.67*darkness);
   diffuseColor.rgb=mix(cold+diffuseColor.rgb*.028,diffuseColor.rgb*vec3(1.14,.98+k*.24,.81+k*.34),on);`)
 };
 let lightKey=0;
 function windowLight(x,y,z,w,h,angle=0){
  const id=(++lightKey*.61803399)%1;
  plane(x,y+h/2,z,w,h,new T.Color(id,0,0),panes,angle)
 }
 function slot(x,y,z,w,h){
  windowLight(x,y,z,w,h);
  box(x,y-.051,z,w*1.21,.159,.32,cornice)
 }

 // Painted glass beneath real concentric stonework. The lead lines belong
 // to the panes, so the design stays readable from the other end of the lake.
 const windowMap=paint(1024,1024,c=>{
  c.translate(512,512);
  const ink='#171f44',brass='#eaa663';
  const radial=(stops,r=501)=>{
   const g=c.createRadialGradient(0,0,0,0,0,r);
   stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g
  };
  c.beginPath();c.arc(0,0,509,0,TAU);c.fillStyle=radial(['#fffecc','#ffe26d','#e37581','#784e9c','#23386a','#1c3559']);c.fill();
  for(let i=0;i<12;i++){
   c.save();c.rotate(i*PI/6);
   c.beginPath();c.moveTo(0,-107);
   c.bezierCurveTo(-61,-201,-152,-275,0,-406);
   c.bezierCurveTo(152,-275,61,-201,0,-107);
   c.fillStyle=radial(['#fffddb','#ffd275',i%2?'#f08478':'#f3a780',i%2?'#ae79d8':'#b693dc','#65d6e3'],413);c.fill();
   c.strokeStyle=ink;c.lineWidth=21;c.stroke();c.lineWidth=5;c.strokeStyle=brass;c.stroke();
   c.beginPath();c.moveTo(0,-124);c.lineTo(0,-354);c.strokeStyle='#662c5e';c.lineWidth=6;c.stroke();
   compassStar(c,0,-313,42,4,'#fff1b9',.38);
   c.rotate(PI/12);c.beginPath();c.arc(0,-360,44,0,TAU);c.fillStyle='#158298';c.fill();
   strokeCircle(c,0,-360,43,'#fff0ad',5);compassStar(c,0,-360,33,4,'#ffe0ab',.38);
   compassStar(c,0,-460,28,4,'#ffffd6');c.restore()
  }
  for(let j=0;j<72;j++){
   c.rotate(PI/36);c.fillStyle=j%3?'#87c6d5':'#ffd888';c.fillRect(-4,-489,8,j%3?19:46)
  }
  for(const r of [125,423,496])strokeCircle(c,0,0,r,'#ffc171',10);
  c.beginPath();c.arc(0,0,119,0,TAU);c.fillStyle='#253253';c.fill();
  compassStar(c,0,0,133,8,'#ffc058',.43);compassStar(c,0,0,124,4,'#fff8be',.34);
  c.beginPath();c.arc(0,0,23,0,TAU);c.fillStyle='#ffffff';c.fill()
 });
 const solstice=new T.MeshBasicMaterial({map:windowMap,alphaTest:.45,vertexColors:true});
 function front(){
  at(0,15.36,-11.49,0,()=>{
   cyl(0,0,-.03,5.18,5.18,.45,ink,base,48,PI/2);
   plane(0,0,.36,8.95,8.95,0xffffff,solstice);
   for(const [r,t,z,c] of [[5.34,.175,.14,cream],[5.07,.238,.32,stoneTrim],[4.75,.154,.315,ochre],[4.57,.107,.46,golden],[4.46,.042,.51,lightGold],[3.73,.084,.49,ink],[1.134,.084,.55,golden]])ring(0,0,z,r,t,c,base,0,0,0,64);
   for(let k=0;k<12;k++){
    const a=(k+.5)*PI/6,dx=sin(a),dy=cos(a);
    beam(1.12*dx,1.12*dy,.452,2.96*dx,2.96*dy,.452,.062,ink,base,5);
    box(5.14*dx,5.14*dy,.323,.42,.864,.496,cornice,base,0,0,-a);
    orb(5.15*dx,5.15*dy,.59,.134,.134,.093,golden)
   }
   glow(0,0,.84,5.32,0xffb860,.38)
  });
  for(const s of [-1,1]){
   for(const [y,z,t,c] of [[27.8,-10.24,.19,ink],[27.55,-10.28,.134,golden],[26.88,-10.65,.175,cream]]){
    beam(0,y,z,s*11.78,y-11.71,z,t,c,base,6)
   }
   // Narrow side lancets lead the eye up to the star at the roof ridge.
   slot(6.39*s,17.68,-11.71,1.11,2.39);
   for(let j=0;j<3;j++)slot((1.18+j*1.09)*s,21.28,-11.68,.82,3.21-j*1.09);
   for(const x of [4.03,9.32]){
    box(x*s,10.53,-10.994,.466,11.56,.315,stoneTrim);
    box(x*s,10.76,-10.809,.13,11.3,.081,ochre);
    for(const h of [5.97,15.79])box(x*s,h,-10.989,1.22,.15,.644,cornice)
   }
   for(const z of [-14.74,-20.5,-26.26,-32.02,-37.78])at(s*8.76,19.29,z,s*PI/2,()=>dormer(0,0,0,1.77,2.83));
   for(const z of [-17.5,-29.13])stack(s*6.89,21.96,z,3.12)
  }
  slot(0,21.31,-11.67,1.1,4.45);
  arch(0,.65,-10.99,3.64,4.57,.245,ochre);
  arch(0,.65,-10.86,3.51,4.55,.155,cornice);
  arch(0,.65,-11.02,3.22,4.49,.082,golden);
  for(const s of [-1,1]){
   beam(0,27.97,-10.57,s*7.22,20.93,-10.57,.088,golden);
   for(const z of [-16.1,-24.2,-32.3]){
    box(11.64*s,16.03,z,.69,.7,1.09,ochre);
    beam(11.47*s,15.97,z,11*s,14.02,z,.172,cream)
   }
  }
 }
 function dormer(x,y,z,w,h){
  box(x,y+.38*h,z,w,h*.79,1.65,0xe5bf92,stone);
  face([[x-w*.5,y+.77*h],[x+w*.5,y+.77*h],[x,y+1.26*h]],z-.75,cream,base,1.57);
  slot(x,y+.12*h,z+.85,w*.54,h*.764);
  for(const s of [-1,1]){
   const slope=Math.atan2(h*.486,w*.5);
   box(x+s*.278*w,y+1.013*h,z,Math.hypot(w*.5,h*.486)*1.16,.166,1.98,ink,base,0,0,-s*slope);
   beam(x,y+1.276*h,z+1.017,x+s*w*.56,y+.743*h,z+1.017,.066,lightGold,base,5)
  }
 }
 function stack(x,y,z,h){
  box(x,y+h/2,z,1.06,h,.83,0xae6a57,stone);
  for(const offset of [0,-.38])box(x,y+h+offset,z,1.35,.146,1.02,stoneTrim);
  for(const s of [-1,1]){
   cyl(x+s*.29,y+h+.31,z,.19,.22,.61,0x8e4938,base,8);
   cyl(x+s*.29,y+h+.6,z,.247,.247,.1,edge,base,8)
  }
  smoke.push(V(x,y+h+.6,z).applyMatrix4(b.transform))
 }
 // Flaring eaves and a pinched waist, lit across the curve rather than
 // tinting each section of the roof a different flat colour.
 function cap(x,y,z,r,h,col=blue,detail=true){
  const n=detail?24:12;
  const profile=[[1.03,0],[1,.032],[.812,.092],[.625,.198],[.46,.335],[.218,.66],[.109,.84],[.019,1]];
  const geo=cached('bell-roof'+n,()=>new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n));
  b.emit(geo,matrix(x,y,z,r,h,r,0,0,0),col,roof);
  function band(v,a,thick,c){cyl(x,y+h*v,z,r*a,r*a+.032,thick,c,base,n)}
  band(-.012,1.005,.24,ink);band(0,1.04,.098,golden);
  band(.198,.64,.103,0xd29954);band(.662,.231,.087,golden);
  if(detail){
   for(let i=0;i<8;i++){
    const a=TAU*i/8,dx=sin(a),dz=cos(a);
    for(let k=1;k<profile.length;k++){
     const [a0,y0]=profile[k-1],[a1,y1]=profile[k];
     beam(x+dx*r*a0,y+y0*h,z+dz*r*a0,x+dx*r*a1,y+y1*h,z+dz*r*a1,.026,0x6c8d99,base,4,.026,true)
    }
   }
  }
  cyl(x,y+h+.44,z,.023,.099,1.42,golden,base,6);
  orb(x,y+h+.05,z,.18,.25,.18,lightGold);
 }
 function drum(x,z,r,h,c,top=false){
  const n=16;
  cyl(x,(h-7)/2,z,r,r*1.096,h+7,c,stone,n);
  cyl(x,h-1,z,r*1.146,r,.89,ochre,base,n);
  for(const [dy,scale,th,col] of [[-.63,1.18,.26,cornice],[-.27,1.141,.45,cream],[0,1.18,.11,golden]]){
   cyl(x,h+dy,z,r*scale,r*scale,th,col,base,n)
  }
  if(!top)return;
  for(let i=0;i<8;i++){
   const a=(i+.5)*PI*.25;
   box(x+r*sin(a),h-1.42,z+r*cos(a),.36,1.59,.49,stoneTrim,base,a)
  }
 }
 function turret(x,z,r,h,tip,col=blue,detail=false){
  drum(x,z,r,h,0xd0aa86,detail);
  for(let j=h-5.35;j>1;j-=5.85){
   cyl(x,j-.4,z,r*1.066,r*1.061,.196,stoneTrim,base,12);
   for(let k=0;k<8;k++){
    const a=k*PI/4;
    windowLight(x+sin(a)*r*1.065,j,z+cos(a)*r*1.065,Math.min(r*.53,1.38),3.17,a)
   }
  }
  cap(x,h+.11,z,r*1.32,tip,col,detail)
 }
 function gallery(){
  // The east dormitories cross the green roof to the observatory.
  for(const [y,h,w,d,c] of [[18.68,.31,15.37,2.45,ochre],[19.035,.44,15.4,2.78,stoneTrim],[19.39,.22,15.6,2.99,golden]]){
   box(21,y,-16.5,w,h,d,c)
  }
  for(const z of [-15.19,-17.81]){
   for(let i=0;i<=5;i++){
    const x=13.5+i*3;
    box(x,19.91,z,.32,.94,.36,cornice);
    orb(x,20.49,z,.17,.24,.17,lightGold,unlit);
    if(i===5)break;
    for(let j=1;j<6;j++)box(x+.5*j,19.813,z,.081,.626,.086,ink);
    for(const y of [19.56,20.13])box(x+1.5,y,z,3,.091,.181,golden);
    arch(x+1.5,15.27,z,1.5,1.012,.125,cream,base,5)
   }
  }
  for(const x of [13.5,16.5,19.5,22.5,25.5,28.5]){
   box(x,16.03,-16.5,.61,5,2.42,sand,stone);
   box(x,17.21,-16.5,.77,.154,2.85,cornice)
  }
  for(const x of [16.5,25.5])flag(x,18.79,-14.94,1.19)
 }
 function bell(){
  const x=-22,z=-20;
  box(x,12,z,8.7,37,8.7,0xc8a079,stone);
  for(let i=0;i<4;i++)at(x,0,z,i*PI/2,()=>{
   box(4.19,17,4.19,.91,27,.91,stoneTrim);
   box(4.19,21.17,4.19,1.09,.273,1.09,golden);
   box(0,25.83,4.418,7.8,7.8,.202,ochre);
   rosette(0,25.83,4.75,3.19,'live');
   for(let j=-2;j<=2;j++)slot(j*1.32,15.69,4.391,.85,4.82);
   for(const y of [15.22,21.33,22.09,29.51,30.47])box(0,y,4.39,9.4,.278,.83,y===21.33?golden:cornice);
   {
    const pivot=new T.Group();
    pivot.position.set(x+4.984*sin(i*PI/2),25.83,z+4.984*cos(i*PI/2));pivot.rotation.y=i*PI/2;scene.add(pivot);
    for(const minute of [true,false]){
     const h=minute?2.58:1.82;
     const needle=batch('鐘樓指針',()=>{
      box(0,h*.44,minute?.023:.0,.158,h*1.078,.043,ink);
      box(0,h*.91,minute?.023:.0,.342,.342,.071,ink,base,0,0,.785);
      orb(0,0,.086,.227,.227,.097,lightGold)
     },pivot,false);
     hands.push({needle,minute,pivot,nx:sin(i*PI/2),nz:cos(i*PI/2)})
    }
   }
  });
  // Open stone lantern above the clock with a suspended bronze bell.
  box(x,30.94,z,10.24,.41,10.24,ink);
  for(const d of [-1,1])for(const s of [-1,1]){
   const px=x+s*3.83,pz=z+d*3.83;
   box(px,33.27,pz,.84,4.62,.84,cream);
   cap(px,35.56,pz,1.23,4.66,teal,false)
  }
  cyl(x,33.13,z,1.48,2.31,2.79,0xad6240,base,16);
  cyl(x,31.822,z,2.46,2.58,.23,golden,base,16);
  orb(x,31.49,z,.391,.454,.39,iron);
  for(let i=0;i<4;i++)at(x,31.19,z,i*PI/2,()=>{
   for(const s of [-1,1]){
    box(s*2.37,2.02,3.91,.29,4.74,.41,stoneTrim);
    windowLight(s*2.94,.13,4.15,.69,3.85)
   }
   arch(0,.12,3.92,2.26,1.4,.201,stoneTrim)
  });
  cyl(x,35.84,z,5.02,5.42,.52,stoneTrim,base,8);
  cap(x,36.13,z,5.59,12.34,blue);
  for(let i=0;i<4;i++)at(x,0,z,i*PI/2,()=>dormer(0,36.54,3.33,1.96,2.26));
  turret(-28.52,-21.26,1.79,26.43,7.32,teal);
  turret(-15.18,-21.73,1.91,24.96,9.66,blue)
 }
 function meridian(){
  const x=31.28,z=-17,r=4.82;
  drum(x,z,r,26.71,0xcb9f75,true);
  for(let i=0;i<12;i++)at(x,0,z,i*PI/6,()=>{
   for(const j of [5.2,12.4,20.09])slot(0,j,5.046,1.39,4.61);
   column(0,26.7,4.43,4.78,.216)
  });
  cyl(x,31.5,z,5.16,5.43,.42,cream,base,24);
  cyl(x,31.89,z,5.2,5.1,.33,golden,base,24);
  const dome=cached('meridian',()=>new T.SphereGeometry(1,36,16,0,TAU,0,PI/2));
  b.emit(dome,matrix(x,32.05,z,5.23,5.76,5.23,0,0,0),teal,roof);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   for(let j=0;j<9;j++){
    const q=j*PI/18,u=(j+1)*PI/18;
    beam(x+5.276*cos(q)*sin(a),32.06+5.82*sin(q),z+5.276*cos(q)*cos(a),
     x+5.276*cos(u)*sin(a),32.06+5.82*sin(u),z+5.276*cos(u)*cos(a),.063,golden,base,5,.063,true)
   }
  }
  cyl(x,37.83,z,.73,1.37,.74,golden,base,12);
  beam(x,38.1,z,x,42.8,z,.076,golden);
  ring(x,40.07,z,1.876,.119,golden,base,.2,.36);
  ring(x,40.07,z,2.1,.079,lightGold,base,1.1,.26,.7);
  orb(x,40.07,z,.66,.72,.66,0xffe09a,unlit,1);
  glow(x,40.07,z,5.12,0xffb95b,.71);
  for(let i=0;i<3;i++)ring(x,29.02,z,2.456,.112,golden,base,i*.89,.27+i*.75);
  orb(x,29.02,z,1.54,1.54,1.54,0xffdf96,unlit,1);
  glow(x,29.02,z+1.96,10,0xff9d54,.61);
  turret(36.54,-20.27,1.82,20.21,9.4);
 }
 function wings(){
  for(const s of [-1,1]){
   box(s*21.58,2.96,-17,21,16.52,9.4,0xbe997b,stone);
   for(const h of [1,5.91,10.92,11.33])box(s*21.62,h,-17,21.4,.29,10,stoneTrim);
   for(let i=0;i<7;i++){
    const x=(12+i*3.06)*s;
    box(x,5.96,-12.14,.46,12.1,.54,stoneTrim);
    for(const h of [1.35,6.42]){
     const u=x+1.48*s;
     for(const side of [-1,1])slot(u+side*.456,h,-12.21,.814,3.84);
     slot(u,h,-21.8,1.48,3.84)
    }
   }
   for(const a of [-1,1])box(s*21.7,13.55,-17+2.67*a,22,.41,6.954,slateBlue,slate,0,.693*a);
   box(s*21.7,15.87,-17,22,.38,.44,golden);
   for(let i=0;i<3;i++)dormer((17.94+i*4.46)*s,11.89,-12.78,2.34,2.69);
   for(const a of [18,24.16])stack(a*s,14.05,-18.94,3.84);
   turret(s*13.37,-16.75,3.17,s<0?22.9:24.44,s<0?8.89:10.68,0x27647b,true);
   turret(s*10.26,-12.87,1.77,17.68,7.37,blue);
   obstacle(s*10.26,-12.87,1.84,24);
   // A sloping cloister connects the two staggered rows at the rear.
   box(s*22.39,4.4,-31.28,14.79,25.37,21.49,0x987b74,stone);
   box(s*22.39,16.68,-31.28,15.36,.421,21.95,cornice);
   for(const d of [-1,1]){
    box(s*22.39+3.82*d,19.56,-31.28,9.98,.52,22.08,blue,slate,0,0,-.658*d);
    at(s*22.39,0,-31.28,d>0?0:PI,()=>{
     for(let j=-2;j<=2;j++)slot(j*2.68,10.87,10.83,1.31,4.9);
     face([[-7.37,17],[7.37,17],[0,22.94]],10.57,stoneTrim,base,.26);
     slot(0,17.83,10.91,1.62,3.82)
    })
   }
   at(29.94*s,0,-30.91,s*PI/2,()=>{
    for(let j=-3;j<=3;j++)for(const h of [3,10])slot(j*2.77,h,0,1.28,4.16)
   });
   turret(s*30.48,-36.51,3.55,s<0?26.45:24.4,s<0?9:13.8,0x3b5371);
   turret(s*17.76,-38.52,3.72,s<0?20.07:26.12,s<0?9.8:14.01,teal);
  }
  turret(-33.6,-16.85,3.59,17.97,10.1,blue,true);
  // The highest spire is intentionally off axis, so the rose remains legible.
  turret(6.61,-45.39,4.39,36.2,18.83,0x344677,true);
  turret(-6.75,-43.73,3.6,29.32,11.62,teal);
  bell();meridian();gallery();
  // Several translucent ribbons in one batch, rising at different speeds.
  const haze=new T.ShaderMaterial({
   uniforms:{t:clockUniform,night:nightUniform},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec2 st;varying float seed; uniform float t;
    void main(){
     st=uv;seed=position.z;
     vec3 p=position;
     p.x+=st.y*(3.2+1.16*sin(3.*st.y-t*.65+seed))+.34*st.y*sin(12.*st.y+seed-t*1.5);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying vec2 st;varying float seed;uniform float t,night;
    void main(){
     float d=abs(st.x-.5)/(.047+.31*st.y);
     float a=(1.-smoothstep(.05,1.,d))*(1.-smoothstep(.02,.97,st.y));
     gl_FragColor=vec4(mix(vec3(.99,.847,.756),vec3(.62,.68,.86),night),a*(.18+.065*sin(12.*st.y-t*1.37+seed)));
    }`
  });
  const ribbon=new T.PlaneGeometry(1,1,1,16);
  for(const p of smoke)b.emit(ribbon,matrix(p.x,p.y+4,p.z,5.8,8,1,0,0,0),0xffffff,haze);
  ribbon.dispose()
 }
 function tick(t){
  if(panes.userData.hour)panes.userData.hour.value=t;
  const now=new Date(),minute=now.getMinutes()+now.getSeconds()/60;
  for(const h of hands){
   const p=h.pivot.position;
   h.pivot.visible=(camera.position.x-p.x)*h.nx+(camera.position.z-p.z)*h.nz>-.34;
   h.needle.rotation.z=-TAU*(h.minute?minute/60:(now.getHours()+minute/60)/12)
  }
 }
 return {wings,front,tick}
})();
