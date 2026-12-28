'use strict';
// 花燈號 • The east quay, the lighthouse island and the koi bridge share
// a single smooth, arc-length-parameterized channel.
function buildFerry(api){
 const gold=0xebae54,bright=0xffdf9f,rose=0xd74d63,turquoise=0x30c5bd,
   ivory=0xfff2cb,indigo=0x1c2145,royal=0x434481,plum=0x5a2543,oak=0x904834,
   cedar=0xc37b46,stream=0x7cfff3,waterY=-1.32,signs=[-1,1];
 const s=Math.sin,c=Math.cos;
 let clock=0,aboard=false;
 const course=[
   [17.35,-1.78],[14.27,-1.87],[10.41,-2.78],[7.883,-2.128],[6.822,-.063],
   [7.992,2.053],[9.387,1.782],[11.353,-.842],[14.506,-2.268],[18.312,-1.938],
   [21.37,.122],[24.219,1.133],[29.32,1.694],[32.71,.352],[35.712,-2.213],
   [39.331,-5.21],[40.829,-8.861],[43.662,-14.284],[50.521,-17.919],[59.926,-16.832],
   [67.812,-10.262],[70.763,.82],[67.392,11.346],[58.913,17.749],[48.252,17.233],
   [43.783,14.644],[41.414,10.538],[40.047,6.849],[38.211,5.425],[35.897,5.243],
   [32.673,4.259],[29.21,2.066],[24.532,1.172],[21.756,.233],[19.469,-1.191],
   [17.35,-1.78]
 ];
 const route=new T.CatmullRomCurve3(course.map(([x,z])=>V(x,waterY,z)));
 route.arcLengthDivisions=1152;route.updateArcLengths();
 const travelLength=route.getLength(),duration=64;
 const ship=new T.Group();ship.name='花燈號';scene.add(ship);
 // The upturned ends, the inlaid planks and the trim follow one hull section.
 const section=(a,h,side)=>{
   const q=2*a-1,base=Math.max(0,1-Math.pow(Math.abs(q),2.364));
   return [side*(.022+.922*Math.pow(base,.862))*(.651+.349*s(h*PI*.586)),
     -.337+.913*h+(.126+.692*h)*q**4,2.937*q*(.879+.121*h)]
 };
 function ribbon(n,edgeA,edgeB,col,m=dark){
   const pos=[],idx=[],uv=[];
   for(let j=0;j<=n;j++){
     const v=j/n,k=2*j;
     pos.push(...edgeA(v),...edgeB(v));uv.push(v,0,v,1);
     if(j<n)idx.push(k,k+2,k+1,k+2,k+3,k+1)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(idx);geo.computeVertexNormals();b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),col,m);geo.dispose()
 }
 function sweep(n,sample,r,color,m=base,end=r){
   let start=sample(0);
   for(let i=1;i<=n;i++){
     const to=sample(i/n);
     beam(...start,...to,r+(end-r)*(i-1)/n,color,m,6,r+(end-r)*i/n);start=to
   }
 }
 function seal(x,y,z,angle,width){
   at(x,y,z,angle,()=>{
     ring(0,0,0,.226,.026,gold,base,0,0,0,18);
     for(let j=0;j<8;j++)at(0,0,0,0,()=>{
       face([[-.048,0],[0,j%2?.124:.274],[.048,0]],.015,j%2?bright:turquoise,unlit)
     },1,0,PI*j/4);
     orb(0,0,.044,.069,.071,.039,ivory,unlit,1)
   },width)
 }
 function lamp(x,y,z,f=1){
   at(x,y,z,0,()=>{
     orb(0,0,0,.217,.281,.217,0xffc974,unlit,1);
     for(const d of signs)cyl(0,.239*d,0,.166,.166,.067,gold,base,8);
     for(let i=0;i<6;i++)at(0,0,0,i*PI/3,()=>{
       sweep(5,t=>[0,(t-.5)*.504,.134+.084*s(t*PI)],.013,oak)
     });
     cyl(0,-.358,0,.036,.071,.164,rose,base,6);
     orb(0,-.462,0,.044,.047,.043,bright,unlit)
   },f)
 }
 function makeHull(){
   for(const side of signs){
     let v=0;
     for(const [h,col] of [[.31,indigo],[.45,royal],[.49,rose],[.69,indigo],[.76,turquoise],[.92,plum],[1,oak]]){
       ribbon(42,t=>section(t,v,side),t=>section(t,h,side),col);v=h
     }
     for(const k of [.497,.75,.913,1])sweep(35,t=>section(t,k,side),k===1?.053:.021,k===.913?bright:gold);
     for(let j=2;j<20;j++){
       const q=j/21;
       const [u,y,z]=section(q,.6,side);const a=-.634*Math.sign(z)*(z/2.863)**2;
       at(u,y,z,a+side*PI/2,()=>{
         box(0,0,0,.102,.102,.057,j%3===0?rose:gold,base,0,0,.785);
         orb(0,0,.042,.029,.033,.029,bright,unlit)
       })
     }
     for(const d of signs){
       const end=t=>[0,1.31+.61*t+.093*s(t*PI),d*(2.901+.293*s(t*PI)+.071*t)];
       sweep(15,end,.103,indigo,base,.045);
       sweep(14,t=>{const pt=end(t);pt[0]=side*.067;return pt},.021,gold);
       if(side===1)at(0,1.928,2.98*d,d<0?PI:0,()=>{
         orb(0,0,0,.094,.14,.091,stream,unlit,1);
         ring(0,-.051,0,.169,.023,gold,base,0,0,0,16);
       });
       const k=d>0?.82:.18;
       const [u,y,z]=section(k,.991,side);
       beam(u,y,z,u*.86,y+.453,z,.033,gold);
       lamp(u*.865,y+.438,z,.491)
     }
   }
   for(let i=0;i<26;i++){
     const t=.053+i*.035,pt=section(t,.669,1);
     box(0,.318+.197*(2*t-1)**4,pt[2],1.849*pt[0],.079,.176,i%2?oak:cedar)
   }
   for(const d of signs){
     box(0,.482,1.473*d,1.462,.113,.536,plum);
     box(0,.546,1.473*d,1.343,.054,.449,d<0?rose:royal);
     for(const q of signs)box(q*.527,.593,1.473*d,.046,.048,.453,gold);
     for(let j=0;j<4;j++)box(0,.641+j*.082,(1.817+.237*j)*d,1.343-.26*j,.084,.227,j%2?oak:cedar);
   }
   // Velvet runner and an embroidered medallion under the traveller's feet.
   box(0,.381,0,1.046,.048,2.239,rose);
   for(const d of signs)box(d*.457,.412,0,.026,.014,2.211,gold);
   at(0,.425,-.186,0,()=>seal(0,0,0,0,1.321),1,-PI/2);
   for(const d of signs){
     sweep(12,t=>[d*(.823-.333*t),.691+.786*s(PI*t),1.777+.211*t],.033,gold);
     for(let k=0;k<3;k++){
       const y=.84+.139*k;
       beam(d*.572,.712,1.63,d*(.772+.053*k),y,1.863,.019,turquoise);
       orb(d*(.772+.053*k),y,1.863,.074,.097,.071,k%2?rose:bright,unlit,1)
     }
   }
   // The high stern carries the boarding light.
   sweep(11,t=>[.03,1.278+1.697*t,2.831-.652*t*t],.063,oak,base,.027);
   beam(.033,2.977,2.178,.042,2.537,2.196,.017,gold);
   lamp(.04,2.362,2.181,.936);
   for(let i=0;i<5;i++){
     const t=i*.141;
     cyl(.03,1.319+t*1.69,2.812-.65*t*t,.075,.075,.048,gold)
   }
 }
 batch('琺瑯錦舟',makeHull,ship,false);
 const lights=[[-.537,1.19,-1.866],[.54,1.19,-1.866],[-.54,1.194,1.886],[.54,1.194,1.886],[0,2.361,2.181]];
 for(const [x,y,z] of lights){
   const flare=glow(x,y,z,y>2?2.43:1.39,0xffb747,.667);
   ship.add(flare)
 }
 // The skipper balances on the last thwart. Both paws follow the oar handle,
 // and the blade lifts clear of the water on each return stroke.
 const fur=0xfe9a41,snow=0xffe0ae;
 const skipper=batch('貓船長・柚子',()=>{
   orb(0,.379,0,.392,.437,.304,indigo,base,1);
   for(const k of [.258,.369,.511])cyl(0,k,0,.364,.367,.047,k===.511?gold:ivory,base,12);
   for(const d of signs){
     orb(.206*d,.068,-.137,.136,.131,.211,snow,base,1);
     orb(.291*d,.61,-.037,.141,.124,.161,royal,base,1);
     beam(.332*d,.608,-.126,.083*d,.414,-.322,.044,turquoise);
   }
   cyl(0,.684,0,.337,.303,.177,rose);
   sphereHead();
   function sphereHead(){
     orb(0,1.036,-.018,.458,.423,.404,fur,base,1);
     for(const d of signs){
       at(d*.288,1.33,-.011,0,()=>{
         cyl(0,.094,0,.012,.215,.468,fur,flat,5);
         face([[-.133,-.074],[.014,.261],[.138,-.086]],-.132,0xef8c83,dark)
       },1,0,-.264*d);
       orb(d*.092,.961,-.384,.139,.091,.069,snow,base,1);
       orb(.185*d,1.092,-.383,.063,.081,.048,0x211734,unlit,1);
       orb(.184*d-.016,1.114,-.421,.022,.023,.018,ivory,unlit);
       for(let i=0;i<3;i++)beam(d*.186,.966+i*.019,-.417,d*.507,.869+i*.093,-.477,.009,ivory,base,4,.004);
       for(let i=0;i<2;i++)beam(.351*d,.972+i*.121,-.167,.327*d,.948+i*.121,-.266,.033,oak)
     }
     orb(0,1.006,-.449,.062,.032,.037,plum,flat,1);
     at(-.041,1.397,-.048,0,()=>{
       cyl(0,0,0,.279,.28,.072,indigo);
       cyl(0,.105,0,.388,.289,.139,ivory,base,14);
       cyl(0,.191,0,.302,.396,.053,bright,base,14);
       orb(0,-.036,-.199,.247,.046,.234,indigo,base,1);
       seal(0,.086,-.348,PI,.36)
     },1,0,.078)
   }
   sweep(13,t=>[-.19-.49*s(2.12*t),.147+.926*t*t,.111+.244*s(t*2.6)],.072,fur,base,.081);
   orb(-.61,1.042,.217,.101,.104,.103,snow,base,1)
 },ship,false);
 const paddle=batch('鎏金木槳',()=>{
   beam(-.741,0,0,1.327,0,0,.037,cedar,base,8,.047);
   for(const u of [-.705,-.44,-.199,.166,.763])cyl(u,0,0,.052,.052,.071,u<0?gold:indigo,base,8,0,0,PI/2);
   at(1.398,0,.011,0,()=>{
     const edge=[[-.559,0],[-.122,.166],[.379,.142],[.631,0],[.379,-.142],[-.122,-.166]];
     face(edge,-.025,royal,dark,.049);
     for(let j=0;j<edge.length;j++){
       const a=edge[j],b=edge[(j+1)%edge.length];
       beam(a[0],a[1],0,b[0],b[1],0,.036,gold,base,6)
     }
     box(0,0,0,.993,.031,.062,turquoise)
   },1,.55)
 },ship,false);
 const arms=signs.map(side=>{
   const arm=batch('舵手袖口',()=>{
     cyl(0,.343,0,.097,.109,.687,royal);
     cyl(0,.725,0,.093,.097,.086,ivory);
     orb(0,.9,0,.108,.182,.122,snow,base,1)
   },ship,false);
   return {arm,side}
 });
 const yuzu=mountCompanion('Yuzu',ship,[skipper,paddle,...arms.map(o=>o.arm)]);
 yuzu.root.scale.setScalar(1.584);
 // The toy oar reaches the bench when moored. Extend just the shaft
 // below the grip for deep water, keeping the knob clear of the face.
 const shaft=[];
 function fitOar(){
   yuzu.model.traverse(mesh=>{
     if(!mesh.isSkinnedMesh||mesh.material.map)return;
     const geo=mesh.geometry.clone(),pos=geo.attributes.position,extended=pos.clone();
     for(let i=0;i<pos.count;i++){
       const y=pos.getY(i),f=1-T.MathUtils.smoothstep(y,.232,.357);
       extended.setY(i,y-.574*f)
     }
     geo.morphAttributes.position=[extended];mesh.geometry=geo;
     mesh.updateMorphTargets();shaft.push(mesh)
   })
 }
 function steer(t,power,open){
   const a=t*2.797,b=1.575*(1-open)+.597*power*s(a)*open,lift=.18*(1-open)+(.458+.111*power*c(a))*open;
   if(yuzu.ready){
     if(!shaft.length)fitOar();
     yuzu.pose(t);
     yuzu.root.position.set(.049,.575,1.458);
     // At the quay the captain turns towards the passenger, then faces
     // the bow as the boat picks up speed.
     yuzu.root.rotation.y=PI-.093+.884*(1-power);
     yuzu.rig['船長帽'].rotateY(.173*(1-power));
     yuzu.rig['船長帽'].rotateX(-.141*(1-power));
     const stroke=power*open;
     yuzu.rig['水手服'].rotateX(.053*stroke*s(a));
     yuzu.rig['持槳・肩'].rotateY(.091*stroke*s(a));
     const blade=yuzu.rig['木槳'];
     blade.rotateZ(-.089-.538*open+.147*stroke*c(a));
     blade.rotateX(.265*stroke*s(a));
     blade.scale.set(1+.296*open,1,1+.146*open);
     for(const mesh of shaft)mesh.morphTargetInfluences[0]=T.MathUtils.smoothstep(open,.35,1);
     return
   }
   skipper.position.set(.09,.579,1.46+.134*power*s(a));
   skipper.rotation.set(-.09*power*s(a),-.133-.184*power*c(a),.03+.033*s(t*1.938),'YXZ');
   paddle.position.set(.752,.812,1.283+.196*open+.059*power*s(a));
   paddle.rotation.set(.12*c(a),-b,-lift-.068,'YXZ');
   paddle.updateMatrix();skipper.updateMatrix();
   for(const {arm,side} of arms){
     const tip=V(side>0?-.349:-.697,0,0).applyMatrix4(paddle.matrix);
     const joint=V(.246*side,.592,-.093).applyMatrix4(skipper.matrix);
     arm.position.copy(joint);
     arm.scale.y=tip.distanceTo(joint);
     arm.quaternion.setFromUnitVectors(up,tip.sub(joint).normalize())
   }
 }
 const wakeMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{age:{value:0},stroke:{value:0}},
   vertexShader:`
     varying vec2 p;
     void main(){p=(uv-.5)*vec2(6.,10.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,fragmentShader:`
     uniform float age;uniform float stroke;varying vec2 p;
     void main(){
       float x=abs(p.x),z=-p.y;
       float a=length(vec2(x,z*.357));
       float k=smoothstep(.4,1.07,a)*(1.-smoothstep(1.,1.63,a));
       float w=.55+.45*sin(35.*a-age*4.+sin(6.*z-age*3.)*.67);
       float curve=x-.895-z*.176+.054*sin(8.*z-age*7.);
       float froth=pow(max(0.,1.-abs(curve)*4.),2.)*smoothstep(-2.5,.47,z)*(1.-smoothstep(2.18,4.996,z));
       float shine=w*k*.34+stroke*froth*(.6+.35*sin(32.*x+8.*z-age*4.));
       float shadow=(1.-smoothstep(.73,1.22,a))*.52;
       gl_FragColor=vec4(mix(vec3(.012,.022,.065),vec3(.51,.94,1.),smoothstep(.019,.24,shine)),clamp(shadow+shine,.0,.87));
       #include <colorspace_fragment>
     }
   `
 });
 const foam=new T.Mesh(new T.PlaneGeometry(6,10),wakeMat);
 foam.rotation.order='YXZ';foam.rotation.x=-PI/2;scene.add(foam);
 // White water stays on the last few metres of the course rather than
 // rotating with the keel when the boat turns into the harbour.
 const trackMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:wakeMat.uniforms,
   vertexShader:`
     varying vec2 st;
     void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,fragmentShader:`
     varying vec2 st;uniform float age;uniform float stroke;
     void main(){
       float k=sin(49.*st.y+age*3.4)+sin(47.*st.x+st.y*71.-age*4.3)+.59*cos(62.*st.x-91.*st.y+age*6.3);
       float p=st.x+.086*k;
       float width=abs(p-.48);
       float v=(1.-smoothstep(.041,.438,width))*(.37+.19*k);
       float crest=smoothstep(.76,1.42,k)*(1.-smoothstep(.26,.48,abs(st.x-.5)));
       float alpha=(1.-smoothstep(.18,.99,st.y))*smoothstep(.0,.12,st.y)*(.5*v+.32*crest);
       gl_FragColor=vec4(.55,.88,1.,max(0.,alpha*stroke));
       #include <colorspace_fragment>
     }
   `
 });
 const track=new T.BufferGeometry(),strip=[],stripUV=[],stripID=[];
 const resolution=34;
 for(const side of signs)for(let i=0;i<=resolution;i++){
   const k=strip.length/3;
   strip.push(0,waterY+.016,0,0,waterY+.016,0);stripUV.push(0,i/resolution,1,i/resolution);
   if(i<resolution)stripID.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 track.setAttribute('position',new T.Float32BufferAttribute(strip,3).setUsage(T.DynamicDrawUsage));
 track.setAttribute('uv',new T.Float32BufferAttribute(stripUV,2));track.setIndex(stripID);
 trackMat.side=T.DoubleSide;
 const wake=new T.Mesh(track,trackMat);wake.visible=false;wake.frustumCulled=false;scene.add(wake);
 function leaveWake(t){
   wake.visible=t>.31;let k=0;
   const attr=track.attributes.position;
   for(const side of signs)for(let i=0;i<=resolution;i++){
     const u=i/resolution;
     const d=clamp(progress(t)-(.819+10.87*u)/travelLength,0,1);
     const a=angleAt(d),p=route.getPointAt(d);
     for(const q of signs){
       const r=side*(.967+1.103*u+q*(.208+.599*u));
       attr.setXYZ(k++,p.x+c(a)*r,waterY+.021,p.z+s(a)*r)
     }
   }
   attr.needsUpdate=true
 }
 function beacon(){
   const shaft=new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
     vertexShader:`varying vec2 st;
       void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 st;
       void main(){
         float k=pow(1.-st.y,1.46)*.17;
         gl_FragColor=vec4(1.,.66,.24,k);
         #include <colorspace_fragment>
       }`
   });
   const sweepLight=batch('燈塔巡光',()=>{
     for(const dir of signs)for(const f of [.53,1]){
       const sample=(u,r)=>[dir*(1.54+46*r),f*(.527+r*4.18)*s(u*TAU)-r*2.572,f*(.527+r*4.18)*c(u*TAU)];
       ribbon(24,u=>sample(u,0),u=>sample(u,1),bright,shaft)
     }
   },scene,false);
   sweepLight.position.set(50,15.47,1.5);
   const flare=glow(50,15.47,1.5,10.51,0xffd784,.937);
   const lamp=glow(50,15.47,1.5,4.863,0xffc458,.893);
   batch('引航星臺',()=>{
     for(const y of [3.21,6.42,9.96,12.87,13.871,14.527,16.597]){
       const r=y>13?2.619:3.035-(y-2)*.083;
       cyl(50,y,1.5,r,r,.171,gold,base,12)
     }
     for(let k=0;k<12;k++)at(50,0,1.5,k*PI/6,()=>{
       cyl(0,14.821,2.605,.057,.068,.931,oak);
       orb(0,15.317,2.605,.094,.106,.094,bright,unlit);
       for(const h of [14.755,15.194])beam(0,h,2.61,1.301,h,2.258,.045,gold);
       if(k%2)return;
       for(const y of [4.021,7.637,11.538]){
         const z=2.919-(y-2)*.088;
         box(0,y,z,.524,1.147,.268,plum);
         box(0,y,z+.167,.389,.918,.119,bright,unlit);
         box(0,y,z+.239,.434,.067,.061,oak)
       }
     })
   });
   api.tick(t=>{
     const a=t*.307;
     sweepLight.rotation.y=a;
     const v=V(camera.position.x-50,0,camera.position.z-1.5).normalize().dot(V(c(a),0,-s(a)))>=0?1:-1;
     flare.position.set(50+2.822*c(a)*v,15.588,1.5-2.822*s(a)*v);
     lamp.position.copy(flare.position)
   })
 }
 const fry=batch('星尾飛魚',()=>{
   orb(0,0,0,.528,.191,.161,0x7afffa,unlit,1);
   orb(.026,.092,0,.447,.147,.162,0x446bd4,unlit,1);
   orb(0,-.116,0,.416,.103,.12,0xfff7bb,unlit,1);
   for(const d of signs){
     beam(-.313,-.018,0,-.873,d*.359,0,.141,bright,unlit,4,.014);
     beam(-.342,0,0,-.706,d*.291,0,.119,rose,unlit,4,.008);
     for(let i=0;i<4;i++)beam(.122,.05,d*.096,-.356-.134*i,.096-.038*i,d*(.666-.098*i),.107,i%2?0xf97981:0xffc773,unlit,4,.016);
     orb(.312,.063,d*.134,.052,.061,.033,indigo,unlit,1);
     orb(.331,.076,d*.151,.021,.021,.021,ivory,unlit);
     for(let i=0;i<3;i++)orb(.162-i*.141,.144,d*.132,.043,.032,.032,stream,unlit)
   }
 },scene,false);
 fry.visible=false;
 const school=[];
 for(let i=0;i<6;i++){
   const fish=fry.clone();scene.add(fish);
   const halo=glow(0,0,0,1.838,0xfab561,.581);halo.visible=false;
   school.push({fish,halo})
 }
 const drops=new T.InstancedMesh(new T.OctahedronGeometry(.079),new T.MeshBasicMaterial(),school.length*17);
 drops.visible=false;drops.frustumCulled=false;scene.add(drops);
 for(let i=0;i<drops.count;i++)drops.setColorAt(i,tint(pick([0xb5ffff,0xfbe594,0xff925e,0x64faf9])));
 function flourish(t){
   const active=t>22.47&&t<50.337;
   drops.visible=active;
   let k=0;
   for(let i=0;i<school.length;i++){
     const {fish,halo}=school[i];
     const cycle=(t-22.47-i*.272)%4.116;
     const visible=active&&cycle>0&&t>22.47+i*.272;
     fish.visible=halo.visible=visible&&cycle<2.661;
     if(!active)continue;
     const h=(i%2===0?2.443:1.676)+.457*s(i*3.719);
     const size=.693+.337*c(i*1.761)**2;
     const point=u=>{
       const v=clamp(u/2.661,0,1),p=progress(t-cycle+v*2.661);
       const q=clamp(p+(3.36+v*3.413-i*1.892)/travelLength,0,1);
       const a=angleAt(q),r=2.178+(i%3)*.597+.287*c(PI*v+i);
       return route.getPointAt(q).add(V(c(a)*r,h*4*v*(1-v)-.264,s(a)*r))
     };
     if(fish.visible){
       fish.position.copy(point(cycle));
       const dir=point(cycle+.067).sub(point(cycle-.067));
       fish.rotation.set(.311*s(5.43*t+i),-Math.atan2(dir.z,dir.x),Math.atan2(dir.y,Math.hypot(dir.x,dir.z)),'YXZ');
       fish.scale.setScalar(size);
       halo.position.copy(fish.position)
     }
     for(let j=0;j<17;j++){
       const a=j/17,u=cycle-a*.871;
       if(!visible||u<0||u>2.661){drops.setMatrixAt(k++,matrix(0,-5,0,0,0,0,0,0,0));continue}
       const p=point(u),r=.371+s(a*PI)*.321;
       drops.setMatrixAt(k++,matrix(p.x+.26*a*s(j),p.y-a*a*.671,p.z+.31*a*c(j),r,r*1.337,r,j,5*t,j*.387))
     }
   }
   if(active)drops.instanceMatrix.needsUpdate=true
 }
 beacon();
 const fade=(t,a,b)=>{const h=clamp((t-a)/(b-a),0,1);return h*h*(3-2*h)};
 const progress=t=>(t<2?t*t*.25:t>duration-2?duration-2-(duration-t)**2*.25:t-1)/(duration-2);
 const angleAt=u=>{
   const margin=1.013/travelLength;
   const d=route.getPointAt(Math.min(1,u+margin)).sub(route.getPointAt(Math.max(0,u-margin)));
   return Math.atan2(d.x,-d.z)
 };
 function pose(t,age){
   const u=progress(t),v=aboard?Math.min(fade(t,0,2),fade(duration-t,0,2)):0;
   const heading=angleAt(u),p=route.getPointAt(u),phase=age*1.97;
   p.y+=.059*s(phase)+.023*c(phase*.58);
   ship.position.copy(p);
   ship.rotation.set(.023*s(phase+.63),-heading,.029*c(phase*.91),'YXZ');
   // The paddle tucks in when passing the landing, the shallows or another skiff.
   const open=fade(t,1.2,2.7)*(1-fade(t,6.9,8.55))+fade(t,12.6,14.3)*(1-fade(t,15.2,16.7))+fade(t,19.32,22)*(1-fade(t,51.2,53.37));
   steer(age,v,open);
   foam.position.copy(p);foam.position.y=waterY+.021;foam.rotation.y=-heading;
   wakeMat.uniforms.age.value=age;wakeMat.uniforms.stroke.value=v;
   return heading
 }
 // Each key represents time, compass heading, orbit radius, camera height and
 // target height. Unwrapped headings let the camera sweep past the lighthouse.
 const program=[
   [0,-109,6.92,2.38,1.434],[4,-85,6.34,2.772,1.291],[6,-111,4.766,3.442,1.043],[7.2,-110,4.271,3.812,1.06],
   [9,-73,6.258,4.924,1.26],[12,-16,4.723,3.424,1.17],[14,34,4.328,2.877,1.234],[16,72,6.49,2.32,1.381],
   [17,88,5.43,3.11,1.347],[18,111,4.193,4.437,1.188],[19.7,149,2.411,6.624,1.157],[22,169,6.739,6.727,1.831],
   [25,173,9.447,4.241,2.693],[30,211,10.747,3.142,2.426],[35,252,10.854,2.167,1.724],
   [39,281,10.376,3.983,1.874],[44,304,9.927,6.065,2.228],[47,288,9.77,5.473,2.32],
   [51,296,8.376,3.927,1.644],[54,311,6.335,3.484,1.711],[57,287,6.881,3.147,1.571],
   [61,291,6.629,2.873,1.482],[64,301,6.81,2.429,1.325]
 ];
 function key(t){
   let i=0;
   while(i+2<program.length&&t>program[i+1][0])i++;
   const a=program[Math.max(0,i-1)],b=program[i],c=program[i+1],d=program[Math.min(i+2,program.length-1)];
   const len=c[0]-b[0],v=clamp((t-b[0])/len,0,1);
   return b.map((p,k)=>{
     const start=(c[k]-a[k])*len/(c[0]-a[0]),end=(d[k]-b[k])*len/(d[0]-b[0]);
     return p+(c[k]-p)*v*v*(3-2*v)+v*(v-1)*((v-1)*start+v*end)
   })
 }
 // The default framing is authored for each bend. Manual orbits additionally
 // trace against the sea wall, island, two moored boats and dock lamps.
 const moored=scene.children.filter(g=>g.name==='湖心小舟');
 function obstructed(x,y,z){
   if(x<32.17&&Math.abs(z)>5.716)return true;
   if(x<3.504&&Math.abs(z)<6)return true;
   if(x<18.723&&x>13.27&&z>-.154&&y<.33)return true;
   if(y<3.301){
     for(const p of [13.73,18.27])if((x-p)**2+(z-.234)**2<.128)return true;
     for(const g of moored){
       const dx=x-g.position.x,dz=z-g.position.z;
       if(Math.abs(dx)>4.66)continue;
       const a=g.rotation.y,v=(dx*c(a)-dz*s(a))/g.scale.x,q=(dx*s(a)+dz*c(a))/g.scale.x;
       if(Math.abs(q-.375)<.264&&v> -1.974&&v<1.916&&y<3.82*g.scale.x+waterY)return true
     }
   }
   if(x>31.4){
     if(x<39.274&&Math.abs(z)>6.247)return true;
     const q=((x-50)/11.296)**2+((z-1.5)/9.732)**2;
     if(q<1&&y<4.1||q<.379&&y<10.17)return true
   }
   return blocked(x,z,y,.136,true)
 }
 function frame(t,dt,ride){
   const heading=pose(t,clock);
   leaveWake(t);flourish(t);
   ship.updateMatrixWorld();
   actor.position.set(0,.433,-.41).applyMatrix4(ship.matrixWorld);
   actor.quaternion.copy(ship.quaternion);
   player.copy(actor.position);actor.visible=!showScene&&!first;contact.visible=false;
   const turn=yaw-ride.yaw,tilt=pitch-ride.pitch;
   if(first){
     camera.position.set(0,2.094,-.536).applyMatrix4(ship.matrixWorld);
     camera.rotation.set(clamp(.106-tilt,-1.13,1.216),-heading-turn,0,'YXZ')
   }else{
     const [,bearing,range,height,focus]=key(t),h=bearing*PI/180+turn;
     const a=clamp(Math.atan2(height-focus,range)+tilt,-.281,1.356);
     const d=Math.hypot(height-focus,range),back=d*c(a);
     const target=V(ship.position.x,focus,ship.position.z);
     const delta=V(-s(h)*back,d*s(a),c(h)*back);
     if(Math.abs(turn)+Math.abs(tilt)>.002){
       for(let k=1.234;k<d;k+=.127){
         const f=k/d;
         if(!obstructed(target.x+f*delta.x,Math.max(.44,target.y+f*delta.y),target.z+f*delta.z))continue;
         const limit=Math.max(1.446,k-.192);
         delta.multiplyScalar(1-Math.min(1,(Math.abs(turn)+Math.abs(tilt))*4)*(1-limit/d));
         break
       }
     }
     camera.position.copy(target).add(delta);
     camera.position.y=Math.max(.44,camera.position.y);
     camera.lookAt(target)
   }
   sky.position.copy(camera.position)
 }
 function end(){aboard=false;wake.visible=false;flourish(0);pose(0,clock)}
 api.tick(t=>{clock=t;if(!aboard)pose(0,t)});
 api.action({x:17.968,z:.763,y:1.738,r:1.43,label:'搭乘花燈號，環遊燈塔',run(){
   aboard=true;
   api.ride({name:'花燈號　·　錦鱗泛舟',title:'水巷泛舟',duration,frame,end,farewell:'柚子收起船槳，送你回到祈願碼頭。'})
 }});
 pose(0,0)
}

