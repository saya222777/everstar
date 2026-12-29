'use strict';
// The water stays a single pass. Its reflection uses a painted elevation of
// the south front, so each lake pixel needs at most one architectural sample.
const lakeLife=(()=>{
 const before=seed,pack=compactScenery;
 seed=705191;compactScenery=true;
 const {cos,sin}=Math;
 const silhouette=paint(816,496,c=>{
  c.translate(408,496);c.scale(8,-8);
  const wall='#505479',roof='#25375c';
  function lit(x,h,w=.6){
   c.fillStyle='#ffe09e';c.fillRect(x-w/2,h,w,1.84)
  }
  function gable(x,y,r,h){
   c.fillStyle=roof;
   c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y+h);c.lineTo(x+r,y);c.fill()
  }
  function tower(x,y,r,h){
   c.fillStyle=wall;c.fillRect(x-r,4,r*2,y-4);
   gable(x,y,r+1,h);
   c.fillStyle='#d1a473';c.fillRect(x-r,y-.77,2*r,.4);
   for(let i=-1;i<2;i++)lit(x+i*r*.63,y-4,.87);
   lit(x,y+h,.32)
  }
  for(const [x,y,r,h] of [[-21,32,4,16],[8,39,4,19],[-33,21,3.8,10],[33,26,3.8,13],[-13,26,3.2,11],[13,24,3.2,10]])
   tower(x,y,r,h);
  c.fillStyle=wall;c.fillRect(-37,0,74,22);c.fillRect(-11,0,22,24);
  gable(0,23,13,12);
  for(let x=-30;x<31;x+=3){
   if(Math.abs(x)<6)continue;
   lit(x,8,1.1);if(x%4!==0)lit(x,14,.86)
  }
  c.fillStyle='#ffc577';c.beginPath();c.arc(0,21,4,0,TAU);c.fill();
  c.fillStyle='#7f5171';c.beginPath();c.arc(0,21,2.8,0,TAU);c.fill();
  lit(0,20.2,1.9);
  c.fillStyle='#263457';c.fillRect(-38,0,76,5);
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s*(7+i*5);
   c.fillStyle=i%2?'#933f4c':'#b45f40';c.beginPath();c.arc(x,9,3.4,0,TAU);c.fill();
   lit(x+1.1,6.67,.55)
  }
 });
 silhouette.wrapS=silhouette.wrapT=T.ClampToEdgeWrapping;
 lake.material.uniforms.facade.value=silhouette;

 // Three real ridgelines, not camera-locked billboards. The folded slopes
 // fade into the changing air colour at their feet.
 const heights=[],angles=[],indices=[];
 for(let layer=0;layer<3;layer++){
  const n=288,offset=heights.length/3,phase=layer*2.86;
  for(let i=0;i<=n;i++){
   const a=(i%n)*TAU/n,u=a+phase;
   const shoulder=cos(7*u+1.9*sin(4*u));
   const relief=.64+.22*shoulder+.11*sin(13*u)+.061*sin(32*u)+.038*sin(u*76);
   const pass=.94-.27*Math.pow(Math.max(0.,cos(a+2.49)),12);
   const crest=[29,51,82][layer]*relief*pass;
   const edgeR=[117,163,211][layer]+5*sin(7*u)+3*cos(17*u);
   for(let j=0;j<4;j++){
    const f=[0,.53,.92,1][j];
    const r=edgeR-(1-f)*(20+8*cos(u*14));
    const turn=a+(1-f)*sin(24*u)*.022;
    heights.push(r*sin(turn),-7.1+(crest+7.1)*f,r*cos(turn));
    angles.push(layer*.5,.42+.26*sin(13*u)+.16*sin(24*u)+.12*shoulder,f);
    if(j<3&&i<n){
     const k=offset+i*4+j;
     indices.push(k,k+1,k+4,k+4,k+1,k+5)
    }
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(heights,3));
 geo.setAttribute('climate',new T.Float32BufferAttribute(angles,3));geo.setIndex(indices);
 const slopes=new T.Mesh(geo,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{night:nightUniform,dawn:dawnUniform,clock:clockUniform},
  vertexShader:`
   attribute vec3 climate;
   varying vec3 atmos,point;
   void main(){
    atmos=climate;point=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 atmos,point;
   uniform float night,dawn,clock;
   void main(){
    float d=atmos.x,lit=atmos.y;
    vec3 summit=mix(vec3(.285,.32,.48),vec3(.888,.572,.6),d);
    summit=mix(summit,mix(vec3(.184,.41,.54),vec3(.553,.772,.92),d),dawn);
    summit=mix(summit,mix(vec3(.115,.137,.26),vec3(.336,.28,.5),d),night);
    vec3 haze=mix(vec3(.989,.751,.651),vec3(.827,.901,.961),dawn);
    haze=mix(haze,vec3(.308,.26,.497),night);
    float valley=point.x*.058+point.z*.081;
    float rolling=sin(clock*.097+valley)+.4*sin(clock*.132+2.41*valley);
    float mist=1.-smoothstep(-6.,27.+d*28.,point.y+rolling*3.);
    float snow=smoothstep(40.,58.,point.y+lit*12.)*smoothstep(.89,1.,atmos.z)*smoothstep(.29,.8,lit);
    vec3 shade=summit*(.85+.25*lit);
    shade=mix(shade,haze+.14*(1.-night),snow*.78);
    float ribbon=exp(-abs(point.y-8.-rolling*3.-6.*d)*.29);
    float mistline=exp(-abs(point.y-2.+sin(.4*valley+clock*.065)*3.)*.42);
    shade=mix(shade,haze,.08+.61*mist+.15*ribbon+.14*mistline);
    shade+=vec3(.046,.037,.027)*ribbon*(1.-night);
    gl_FragColor=vec4(pow(shade,vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`
 }));
 slopes.name='星嶺與晨霧';scene.add(slopes);

 // Cross sections in the bridge's local YZ plane. The soffit spans the
 // whole deck so a low view from the harbour sees through each arch.
 function arches(){
  for(let k=0;k<3;k++){
   const mid=23.6666667+22*k/3;
   at(0,0,mid,PI/2,()=>{
    const point=(i,r=0)=>[(3.15+r)*cos(PI*i/20),-5.75+(2.86+r)*sin(PI*i/20)];
    const rail=Array.from({length:21},(_,i)=>point(i));
    face([[-3.67,-2.22],[3.67,-2.22],[3.67,-6.16],[3.15,-6.16],...rail,[-3.15,-6.16],[-3.67,-6.16]],-4.27,0x736171,base,8.54);
    for(const s of [-1,1]){
     for(let i=0;i<20;i++){
      const u=i+.033,v=i+.967,w=i===9||i===10?.54:.384;
      face([point(u,-.01),point(v,-.01),point(v,w),point(u,w)],s>0?4.244:-4.52,
       i===9||i===10?0xf4c180:i%2?0xb89583:0xceb194,base,.276)
     }
     for(let i=0;i<20;i++){
      const [x,y]=point(i,-.04),[a,h]=point(i+1,-.04);
      beam(x,y,4.469*s,a,h,4.469*s,.073,0x72515a,base,6)
     }
     box(0,-2.235,4.404*s,7.32,.155,.23,0xd2b58d);
     box(0,-2.109,4.48*s,7.32,.06,.21,golden);
    }
   })
  }
  for(const s of [-1,1]){
   for(const z of [20,27.33,34.67,42]){
    box(4.088*s,-5.44,z,1.6,1.48,1.68,0x67535d);
    box(4.088*s,-4.78,z,1.76,.22,1.93,edge);
    box(4.088*s,-4.53,z,1.48,.27,1.6,0xac806a);
    box(4.606*s,-3.293,z,.36,2.258,.96,0xc09c80);
    box(4.606*s,-2.386,z,.651,.354,1.267,stoneTrim);
    box(4.606*s,-2.156,z,.735,.127,1.314,golden);
    box(4.824*s,-3.497,z,.133,.48,.48,0x755357,base,0,PI/4);
    box(4.897*s,-3.497,z,.037,.308,.308,lightGold,base,0,PI/4);
   }
   for(let i=0;i<13;i++){
    const z=12.22+i*.57,y=-.15-i*.112;
    box(s*4.235,y-.57,z,.449,.921,.576,0xb29078);
    box(s*4.284,y-.951,z,.488,.13,.586,stoneTrim)
   }
  }
 }

 function headland(x,z,r,h,a){
  const stoneHue=pick([0x64546a,0x534c63,0x675e69,0x564e62,0x4d5266]);
  at(x,-6.12,z,a,()=>{
   // The upper face is offset, giving both a hard cliff and a sloping bank.
   cyl(0,h*.25,0,r*.73,r*1.1,h*1.03,stoneHue,flat,7,-.095);
   cyl(0,h*.746,.013,r*.51,r*.742,h*.267,stoneHue,flat,7,.104);
   if(h>2){
    cyl(0,h*.882,.011,r*.463,r*.536,.223,pick([0x476452,0x456354,0x596948]),flat,7);
    for(let k=0;k<5;k++)
     orb(rand(-.27,.27)*r,h*.895,rand(-.28,.28)*r,r*.186,rand(.219,.461),r*.183,pick([0x466750,0x284e49,0x819059]),flat)
   }
  })
 }
 function cliffs(){
  for(const s of [-1,1]){
   for(let j=0;j<13;j++){
    const x=s*(6.92+2.67*j);
    if(s<0&&x<-15&&x> -23)continue;
    headland(x,12.2+rand(.3,1.61),rand(1.95,3.19),rand(2.42,5.68),rand(0,TAU));
    if(j%3===0)headland(x,16.3,1.94,1.14,rand(0,TAU))
   }
   for(let j=0;j<5;j++)headland(s*11.23,42.32+j*2.37,rand(1.12,2.61),rand(1.69,4.367),j+.3);
   for(let j=0;j<7;j++)headland(s*(.89+j*1.53),52.31,rand(1.22,2.17),rand(1.75,4.24),j+.7);
   for(let j=0;j<9;j++)headland(s*37.96,-10.99+j*2.681,rand(1.096,2.68),rand(1.691,5.36),j+.9);
  }
  // A stepped shelf beyond the west side of the landing.
  for(const [x,z,h,r] of [[-26,15,4.4,2.85],[-28,18,4.4,2.96],[-29,21,2.9,2.7],[-27,24,1.85,2.57],
    [23,17,3.865,2.53],[24,19,4.13,3.61],[27,20,2.6,2.43]]){
   headland(x,z,r,h,x);
   if(h>3.4)pine(x,-6+h*.79,z,rand(3.7,7.08))
  }
 }
 const bronze=0xbc7451,oak=0x713d33,navy=0x243451,sea=0x216174,paper=0xffe2af;
 function votive(x,y,z){
  cyl(x,y+.24,z,.183,.113,.446,0xffcb6d,unlit,6);
  for(const h of [.045,.475])cyl(x,y+h,z,.21,.207,.079,navy,base,8);
  cyl(x,y+.59,z,.036,.253,.197,sea,base,8);
  for(let i=0;i<3;i++){
   const a=TAU*i/3,dx=.146*sin(a),dz=.146*cos(a);
   beam(x+dx,y,z+dz,x+dx,y+.463,z+dz,.021,bronze)
  }
 }
 function jetty(){
  const {start,foot,end,treads,deck}=mapleDock;
  const run=(foot-start)/treads,board=(end-foot)/19;
  for(let j=0;j<treads;j++){
   // The controller ramp intersects each tread halfway along its run.
   const z=start+(j+.5)*run,h=campusHeight(mapleDock.x,z)-.0755;
   box(0,(h-6.3)/2,z,2.47,6.3+h,run+.01,0x866f74);
   box(0,h,z,2.547,.151,run+.012,j%3===1?0xc9a990:0xd1ae92);
   box(0,h+.056,z+run*.5-.009,2.536,.047,.052,0xe7c5a0);
   for(const s of [-1,1]){
    box(s*1.381,h+.124,z,.31,.433,.445,0xa98778);
    if(!(j%5)){
     box(s*1.381,h+.468,z,.43,.928,.437,0xc6a080);
     box(s*1.381,h+.946,z,.531,.126,.552,stoneTrim);
     votive(s*1.381,h+1.019,z);
     if(j)beam(s*1.381,h+.84,z,s*1.381,h+.84-5*deck/treads,z-5*run,.053,oak)
    }
   }
  }
  for(let i=0;i<19;i++)box(0,deck-.0865,foot+(i+.5)*board,2.813,.173,board-.012,i%3===1?0xb87247:0x9c573d);
  for(const s of [-1,1]){
   box(s,-5.271,23.52,.278,.299,5.31,oak);
   for(const z of [21.26,23.55,25.88]){
    cyl(s*1.312,-5.431,z,.17,.207,2.231,oak,base,9);
    for(const h of [-4.78,-4.68,-4.58])cyl(s*1.312,h,z,.188,.188,.069,paper,base,9);
    cyl(s*1.312,-4.297,z,.19,.19,.071,bronze,base,9);
    if(z>25)votive(s*1.312,-4.264,z)
   }
   const point=t=>[s*1.312,deck+.5-.164*sin(t*PI),21.26+2.29*t];
   for(let i=0;i<8;i++)beam(...point(i/8),...point((i+1)/8),.027,paper,base,6)
  }
  for(let i=0;i<3;i++){
   const x=-1.038,z=i===1?22.62:21.989;
   box(x,i===2?-4.416:-4.786,z,.62,.37,.498,i===1?sea:oak,base,.046*i);
   box(x,i===2?-4.268:-4.636,z,.638,.071,.513,paper)
  }
  wall(mapleDock.x-1.038,22.305,.65,1.19,deck+.78,deck-.12)
 }
 const skiffs=[];
 function boat(x,z,angle,scale,hue){
  const skiff=batch('湖畔郵舟',()=>{
   const offsets=[-2.89,-2.39,-1.29,.34,1.69,2.6,3.22],r=[.05,.66,.932,.984,.788,.44,.04];
   const trim=[1.132,.936,.818,.821,.867,1.165,1.53];
   const floor=offsets.map((u,i)=>[u,r[i]]).concat(offsets.map((u,i)=>[u,-r[i]]).reverse());
   at(0,.447,0,0,()=>face(floor,0,bronze,dark,.095),1,-PI/2);
   const local=new T.Matrix4();
   for(let i=0;i<6;i++){
    for(const side of [-1,1]){
     const u=offsets[i],v=offsets[i+1],a=r[i]*side,d=r[i+1]*side;
     const p=new T.BufferGeometry();
     p.setAttribute('position',new T.Float32BufferAttribute([u,trim[i],a,v,trim[i+1],d,v,-.29,d*.58,u,-.29,a*.58],3));
     p.setIndex([0,1,2,2,3,0]);p.computeVertexNormals();
     // The rail has a continuous gilt lip over the painted planks.
     b.emit(p,local,hue,dark);p.dispose();
     beam(u,trim[i],a,v,trim[i+1],d,.064,paper);
     beam(u,trim[i]-.113,a*.98,v,trim[i+1]-.113,d*.98,.039,golden)
    }
   }
   for(const u of [-1.64,-.531,1.1])box(u,.736,0,.284,.113,u< -1?1.52:1.698,0x995139);
   for(let i=0;i<3;i++)box(.186+i*.251,.59,0,.204,.328,.42,i===1?sea:paper,base,0,.04*i);
   cyl(1.94,1.628,0,.046,.069,2.029,oak);
   beam(1.94,2.603,0,2.818,2.603,0,.041,bronze);
   beam(2.67,2.604,0,2.67,2.36,0,.018,oak);
   votive(2.67,1.714,0);
   for(const side of [-1,1]){
    beam(.41,.938,side*.2,-1.65,.045,side*1.74,.047,paper);
    beam(-1.59,.095,side*1.698,-1.973,-.031,side*2,.117,bronze,base,7,.143)
   }
  },scene,false);
  skiff.position.set(x,-6,z);skiff.rotation.y=angle;skiff.scale.setScalar(scale);
  skiffs.push(skiff)
 }
 batch('映月長橋・石拱與南岸',()=>{
  arches();cliffs();at(mapleDock.x,0,0,0,jetty)
 },scene,false);
 boat(-16.16,23.49,-1.349,.96,sea);
 boat(-22.126,24.21,-1.85,1.082,0x813853);
 batch('湖畔燈影',()=>{
  for(const [x,z,w,h] of [[-16.16,23.49,3.93,9],[-22.126,24.21,4.3,9.53],[-19,23.2,6.6,10.5]]){
   shadow(x,-6,z,w,h)
  }
  for(const z of [20,22,24,26])shadow(-19,-6,z,5,3.86);
  for(const s of [-1,1]){
   for(const z of [20,27.333,34.667,42])shadow(4.3*s,-6,z,8,4);
   pool(s<0?-22.93:-15.63,-5.984,s<0?26.8:26.14,3.2,0xffa249);
   for(const z of [14.49,16.56,18.64,20.72,25.88])pool(-19+s*1.381,-5.981,z,3.2,0xffae44)
  }
 },scene,false);
 seed=before;compactScenery=pack;
 return function lakeLife(t){
  slopes.visible=valley.scale.x<1.5;
  for(let i=0;i<skiffs.length;i++){
   const skiff=skiffs[i],u=.92*t+3.1*i;
   skiff.position.y=-6+.052*sin(u);
   skiff.rotation.x=.034*cos(1.38*u);skiff.rotation.z=.018*sin(1.73*u)
  }
 }
})();
