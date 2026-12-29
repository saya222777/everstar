'use strict';
// 雲眠小築 • Only the sky and distant landscape. The balcony, its immediate
// surroundings and the flight path of the resident creature remain clear.
function buildCloudSky(api){
 const clock={value:0},motion=[],c=Math.cos,s=Math.sin,both=[-1,1];
 const gold=0xffc46a,amber=0xff974e,ice=0x83efff,pink=0xf890bd;
 const sea=0x276589,ink=0x2a234d,plum=0x674673,ochre=0xc07656,cream=0xefbb9b;
 const moon=V(-.212,.278,-1).normalize();
 // One seamless noise atlas drives the sky, the aurora and the drifting mist.
 // Red carries the fractal field. Green carries its broadest features.
 const atlas=paint(512,512,(ctx,w,h)=>{
   const img=ctx.createImageData(w,h);
   for(let i=0;i<w*h;i++){img.data[4*i+2]=rand(0,256);img.data[4*i+3]=255}
   for(let oct=0;oct<7;oct++){
     const n=8<<oct,grid=new Float32Array(n*n);
     for(let j=0;j<grid.length;j++)grid[j]=rand();
     for(let y=0;y<h;y++){
       const v=y*n/h,j=Math.floor(v),j1=(j+1)%n;
       const b=(v-j)**2*(3-2*(v-j));
       for(let x=0;x<w;x++){
         const u=x*n/w,i=Math.floor(u),i1=(i+1)%n,k=(y*w+x)*4;
         const a=(u-i)**2*(3-2*(u-i));
         const value=(grid[j*n+i]*(1-a)+grid[j*n+i1]*a)*(1-b)+(grid[j1*n+i]*(1-a)+grid[j1*n+i1]*a)*b;
         img.data[k]+=value*116*.554**oct;
         if(oct===0)img.data[k+1]=value*255
       }
     }
   }
   ctx.putImageData(img,0,0)
 });
 atlas.colorSpace=T.NoColorSpace;atlas.anisotropy=1;
 const uniforms={seconds:clock,field:{value:atlas},moonDir:{value:moon}};
 const vertex=`
   varying vec3 worldPt;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     worldPt=p.xyz;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`;
 const noise=`
   uniform sampler2D field;
   uniform float seconds;
   varying vec3 worldPt;
   float cloud(vec2 p){return texture2D(field,p).r;}
   float swell(vec2 p){return texture2D(field,p).g;}
   float hash(vec2 p){
     vec3 q=fract(vec3(p.xyx)*vec3(.1231,.11369,.13787));
     q+=dot(q,q.yzx+19.27);
     return fract((q.x+q.y)*q.z);
   }`;
 const dome=new T.Mesh(new T.SphereGeometry(397,48,24),new T.ShaderMaterial({
   uniforms,side:T.BackSide,depthWrite:false,vertexShader:vertex,
   fragmentShader:noise+`
   uniform vec3 moonDir;
   float stars(vec2 q,float cutoff,float mult){
     vec2 k=floor(q),p=fract(q)-.5;
     float v=hash(k),r=hash(k+232.);
     p+=.48*vec2(r-.5,hash(k+18.)-.5);
     float point=max(.0,1.-length(p)*(6.+4.*r));
     float spike=max(.0,1.-min(abs(p.x),abs(p.y))*29.)*max(.0,1.-length(p)*2.8);
     return smoothstep(cutoff,1.,v)*(point+spike*.53)*(.81+.19*sin(seconds*(1.+r)+v*626.))*mult;
   }
   void main(){
     vec3 d=normalize(worldPt-cameraPosition);
     vec2 q=d.xz/(1.+max(d.y,-.1));
     float h=d.y,t=seconds*.012;
     float a=cloud(q*.68+vec2(.16,.319));
     float b=cloud(q*2.27+.23*a);
     float dust=cloud(q*5.31+b*.251);
     float galaxy=exp(-abs(q.x*.94+q.y*.44-.011+.211*(a-.45))*7.);
     vec3 col=mix(vec3(.744,.472,.792),vec3(.104,.115,.437),smoothstep(-.123,.293,h));
     col=mix(col,vec3(.027,.063,.224),smoothstep(.16,.624,h));
     col+=vec3(.043,.093,.197)*a;
     col+=vec3(.37,.18,.319)*pow(max(.0,galaxy*a*1.64),2.)*(.36+b);
     col+=vec3(.11,.245,.279)*galaxy*(b+dust*.62);
     col+=vec3(.31,.187,.22)*exp(-abs(h+.051)*11.);
     // Folded curtains of light crossing the north sky.
     float az=atan(d.x,-d.z);
     float u=az*.15915494+.5;
     for(int j=0;j<2;j++){
       float k=float(j);
       float phase=az*3.+t*1.36+k*.71;
       float ridge=.326+.113*cos(phase+1.379)+.048*sin(az*8.-t+1.674*k)+.053*k;
       float e=h-ridge;
       vec2 sampleAt=vec2(u*5.+t*.43+.069*h+.035*sin(az*13.-t*2.),.419+t*.071+k*.227);
       float folds=.21+1.18*swell(sampleAt)+.52*cloud(sampleAt*vec2(12.,1.));
       float v=exp(-abs(e+.012)*25.)*.162+exp(-abs(e)*8.53)*smoothstep(-.012,.042,e)*.847;
       vec3 hue=mix(vec3(.016,1.,.702),vec3(.951,.15,.823),smoothstep(-.064,.31,e+.054*k));
       col+=hue*folds*v*(.771-.186*k)*(.75+.25*cos(az*2.+t));
     }
     float md=length(d-moonDir),edge=md/.119;
     float high=smoothstep(-.04,.207,h);
     float glint=stars(q*74.,.913,1.71)+stars(q.yx*181.,.834,1.25)+stars(q*282.,.872,.881);
     col+=vec3(1.,.92,.78)*glint*high;
     col+=vec3(.96,.684,.541)*(.4*exp(-md*5.3)+.39*exp(-abs(edge-1.)*4.21));
     col+=vec3(.96,.79,.62)*.14*exp(-abs(edge-1.34)*134.);
     col+=vec3(.87,.86,1.)*.1*exp(-abs(edge-1.412)*157.);
     if(edge<1.02){
       vec2 m=(d.xy-moonDir.xy)/.119;
       float l=cloud(.48*m+vec2(.715,.171));
       float mare=cloud(m*.164+.13*l+.35);
       float pits=smoothstep(.47,.703,mare*.74+l*.53);
       vec3 moon=mix(vec3(1.,.884,.689),vec3(1.,1.,.959),.41+.36*m.y+.15*l);
       moon-=vec3(.056,.092,.112)*pits;
       moon+=.18*pow(min(1.,edge),9.);
       col=mix(col,moon,1.-smoothstep(.989,1.01,edge));
     }
     // Reflected light in the deep cloud layer, extending beneath the balcony.
     vec2 ground=d.xz/max(.097,-h)+vec2(.051*t,.037*t);
     float n=cloud(ground*.21)+.461*cloud(ground*.517+.343);
     vec3 sea=mix(vec3(.129,.147,.371),vec3(.594,.527,.872),smoothstep(.36,.993,n));
     col=mix(col,sea,1.-smoothstep(-.392,-.036,h));
     gl_FragColor=vec4(pow(max(col,vec3(.0)),vec3(2.2)),1.);
     #include <colorspace_fragment>
   }`
 }));
 dome.renderOrder=-999;scene.add(dome);
 // Broad, slowly moving layers at distinct elevations give the rolling mist
 // parallax. The terrace and the creature remain above them.
 for(let i=0;i<3;i++){
   const bed=new T.Mesh(new T.PlaneGeometry(512,512),new T.ShaderMaterial({
     uniforms:{...uniforms,level:{value:i}},transparent:true,depthWrite:false,side:T.DoubleSide,
     vertexShader:vertex,fragmentShader:noise+`
       uniform float level;
       void main(){
         vec2 p=worldPt.xz*.0059+vec2(.223*level+seconds*(.00071+.00021*level),.17*level);
         float dist=length(cameraPosition-worldPt);
         float n=cloud(p)+.211*cloud(3.66*p+.312)+.076*cloud(p*10.6);
         float b=cloud(p+.014);
         vec3 hue=mix(vec3(.174,.194,.456),vec3(.545,.501,.895),smoothstep(.29,.81,n));
         hue+=vec3(.444,.327,.304)*smoothstep(.36,.76,n-.57*b);
         hue+=vec3(.312,.251,.229)*smoothstep(35.,221.,dist);
         float opacity=smoothstep(.437+.054*level,.639+.053*level,n)*(1.-smoothstep(145.,244.,dist));
         gl_FragColor=vec4(pow(hue,vec3(2.2)),opacity*.757);
         #include <colorspace_fragment>
       }`
   }));
   bed.position.y=-34+i*9.72;bed.rotation.x=-PI/2;bed.renderOrder=-93+i;bed.material.forceSinglePass=true;scene.add(bed)
 }
 function cumulus(){
   const parcels=[];
   function bank(angle,d,h,w,n){
     const arrow=angle;
     for(let j=0;j<n;j++){
       const f=(j/n-.5)*2,drift=rand(-.047,.047);
       const z=d+rand(-.137,.117)*w,a=arrow+f*w/d+drift;
       const size=rand(.289,.589)*w*(1-.412*f*f);
       parcels.push([z*s(a),h+rand(-.19,.046)*w-.079*w*f*f,-z*c(a),size,size*rand(.511,.827),rand(),z])
     }
   }
   for(let j=0;j<27;j++)bank(j*TAU/27,rand(149,228),rand(-24,-9),rand(36,66),13);
   for(let j=0;j<19;j++)bank(j*TAU/19,rand(76,149),rand(-28,-16),rand(25,42),14);
   for(let j=0;j<13;j++)bank(j*TAU/13,rand(38,68),rand(-23,-16),rand(16,26),12);
   for(let j=0;j<11;j++)bank(j*TAU/11,rand(12,31),-24,rand(9,16),9);
   parcels.sort((a,b)=>b[6]-a[6]);
   const coords=[],uv=[],scale=[],idx=[];
   for(const [x,y,z,w,h,k] of parcels){
     const f=coords.length/3;
     for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       coords.push(x,y,z);uv.push(u,v);scale.push(w,h,k)
     }
     idx.push(f,f+1,f+2,f,f+2,f+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('puff',new T.Float32BufferAttribute(scale,3));g.setIndex(idx);
   const haze=new T.Mesh(g,new T.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,
     vertexShader:`
       attribute vec3 puff;
       varying vec2 st;varying vec3 worldPt;varying float variation;
       uniform float seconds;
       void main(){
         vec3 p=position;
         p.x+=puff.x*.073*sin(seconds*.091+puff.z*17.);
         p.y+=puff.y*.056*cos(seconds*.112+puff.z*24.);
         vec4 v=viewMatrix*vec4(p,1.);
         v.xy+=uv*puff.xy;
         variation=puff.z;st=uv;worldPt=p;
         gl_Position=projectionMatrix*v;
       }`,
     fragmentShader:noise+`
       varying vec2 st;varying float variation;
       void main(){
         float r=dot(st,st);if(r>1.)discard;
         vec2 u=st*.341+variation*2.+seconds*vec2(.00171,.00086);
         float k=cloud(u);
         float detail=cloud(u*3.36+vec2(k*.087,.23));
         float d=sqrt(r)+.187*(k-.52)+.116*(detail-.48);
         float dist=length(worldPt-cameraPosition);
         float air=smoothstep(29.,163.,dist);
         float edge=smoothstep(.51,.88,d);
         float alpha=(1.-smoothstep(.638,.975,d))*(.584+.22*k)*smoothstep(-.97,.076,st.y);
         vec3 hue=mix(vec3(.236,.224,.539),vec3(.676,.492,.797),air);
         hue+=vec3(.184,.233,.247)*(st.y+.74*k+.51*detail-.64);
         hue+=vec3(.145,.093,.073)*edge;
         gl_FragColor=vec4(pow(max(hue,vec3(.0)),vec3(2.2)),alpha);
         #include <colorspace_fragment>
       }`
   }));
   haze.renderOrder=-78;haze.frustumCulled=false;scene.add(haze)
 }
 function meteors(){
   const coords=[],uv=[],speed=[],idx=[];
   for(let k=0;k<17;k++){
     const a=k<5?rand(-.77,.87):rand(-PI,PI),y=rand(.281,.686);
     const f=coords.length/3;
     const dir=k%4===0?1:-1;
     for(const [u,v] of [[0,-1],[1,-1],[1,1],[0,1]]){
       coords.push(a,y,dir);uv.push(u,v);speed.push(randSeed(k),k*.063, .038+.007*(k%3))
     }
     idx.push(f,f+1,f+2,f,f+2,f+3)
   }
   function randSeed(i){return .114+.016*(i%4)}
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('speed',new T.Float32BufferAttribute(speed,3));g.setIndex(idx);
   const m=new T.ShaderMaterial({
     uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       uniform float seconds;attribute vec3 speed;varying float level;varying vec2 st;
       void main(){
         float q=fract(seconds*speed.z+speed.y)*7.;
         float shift=(q-.53)*.61-uv.x*.247;
         float a=position.x+position.z*shift;
         vec3 p=normalize(vec3(sin(a),position.y-.453*shift+.0069*uv.y,-cos(a)))*267.;
         level=smoothstep(.0,.17,q)*(1.-smoothstep(.75,1.,q));
         st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying float level;varying vec2 st;
       void main(){
         float v=pow(1.-abs(st.y),5.)+.117*(1.-abs(st.y));
         float head=(1.-smoothstep(.0,.057,st.x))*pow(1.-abs(st.y),1.48);
         gl_FragColor=vec4(.65,.898,1.,(head+v*pow(1.-st.x,1.51))*level);
         #include <colorspace_fragment>
       }`
   });
   m.forceSinglePass=true;
   const obj=new T.Mesh(g,m);obj.frustumCulled=false;obj.renderOrder=-88;scene.add(obj)
 }
 // Cool moonlight behind the warm surfaces of the room.
 const stoneBlue=mat({color:0xa39aca,flatShading:true});
 const crystal=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const windowColours=[0xffc075,0xff994f,0xffdf88,0xffd694,0xfa8953];
 function island(x,y,z,r,small=false){
   at(x,y,z,0,()=>{
     cyl(0,-r*.484,0,r*.937,.164*r,r*.836,0x443162,stoneBlue,small?7:13);
     cyl(0,-r*.093,0,r,r*.924,.148*r,0x50396d,stoneBlue,small?7:13);
     cyl(0,-.46,0,r*.964,r,.97,0x266171,stoneBlue,small?9:17);
     const n=small?9:22;
     for(let j=0;j<n;j++){
       const a=j*TAU/n,u=c(a),v=s(a),k=rand(.749,.981);
       orb(u*r*k,-r*.255,v*r*k,r*rand(.159,.271),r*rand(.275,.463),r*rand(.164,.279),pick([0x544477,0x493664,0x333662,0x545985]),stoneBlue,0,a);
       orb(u*r*k,r*.019,v*r*k,r*.201,r*rand(.074,.162),r*.219,pick([0x2a5c74,0x2c465a,0x45837f]),stoneBlue,0,a);
       if(!small){
         const h=r*rand(.462,1.341);
         beam(u*r*.599,-r*.241,v*r*.638,u*r*.478,-h,v*r*.556,r*.211,pick([0x57478a,0x372551,0x3a3156]),stoneBlue,5,.161);
         if(j%3===0)orb(u*r*.478,-h,v*r*.556,.213,.451,.241,ice,crystal);
         for(let i=0;i<4;i++){
           const px=u*r*.946+rand(-.53,.53),pz=v*r*.947+rand(-.56,.56),len=rand(1.49,8.467);
           beam(px,0,pz,px+.224,-len,pz,.143,i%2?0x436b78:0x1f5f6a,stoneBlue,4,.043);
           if(i%2)orb(px+.224,-len,pz,.125,.191,.125,i===1?gold:ice,crystal)
         }
       }
     }
   })
 }
 function pine(x,y,z,h){
   for(let j=0;j<2;j++)cyl(x,y+(.264+j*.389)*h,z,.012,(.289-j*.087)*h,.733*h,j?0x345570:0x273351,stoneBlue,6)
 }
 function sakura(x,y,z,r){
   cyl(x,y+r,z,.134*r,.22*r,2.17*r,ink,stoneBlue,6);
   for(let k=0;k<8;k++){
     const a=k*2.387,h=rand(1.29,2.496),v=k<5?.8:.324;
     orb(x+r*c(a)*v,y+r*h,z+r*s(a)*v,r*rand(.664,1.041),r*.762,r*.814,pick([0xa74582,0xea69a3,0xffae8d,0xffbacc,0xb45591]),stoneBlue,0,a)
   }
 }
 function grove(x,y,z,r,n,colourful){
   for(let i=0;i<n;i++){
     const a=rand(0,TAU),v=r*rand(.74,.981);
     const u=x+v*c(a),w=z+v*s(a);
     if(colourful&&i%5===1)sakura(u,y,w,rand(1.187,2.737));
     else pine(u,y,w,rand(3,8.718))
   }
 }
 function lantern(x,y,z,r,col){
   glow(x,y,z,r,col,.731);orb(x,y,z,r*.066,r*.101,r*.062,col,crystal)
 }
 function cottage(x,y,z,k,a,detail=true){
   const hue=pick([0x8f6878,0xe1a986,0x9b6f80,0x996666]),cap=pick([ink,plum,sea,0x783457,0x453779]);
   at(x,y,z,a,()=>{
     box(0,1.962,0,4.861,4.147,4.019,hue,stoneBlue);
     box(0,3.964,0,5.313,.287,4.277,ink,stoneBlue);
     for(const d of both){
       box(1.369*d,5.233,0,4.071,.267,4.694,cap,stoneBlue,0,0,-.819*d);
       box(2.42*d,2.263,0,.23,3.386,3.851,ink,stoneBlue);
       for(let j=0;j<2;j++)box(2.562*d,2.247,j*1.93-.919,.13,1.346,.816,pick(windowColours),crystal)
     }
     face([[-2.459,3.819],[2.459,3.819],[0,6.553]],-2.017,hue,stoneBlue,4.034);
     box(0,6.723,0,.314,.339,4.837,ochre,stoneBlue);
     box(0,4.999,2.061,.844,1.057,.079,pick(windowColours),crystal);
     for(let i=-1;i<=1;i++){
       const warm=pick(windowColours);
       for(const j of [0,1]){
         box(i*1.486,.981+j*1.828,2.059,.718,1.244,.095,warm,crystal);
         if(detail){
           box(i*1.486,.981+j*1.828,2.147,.094,1.247,.067,ink);
           box(i*1.486,1.132+j*1.828,2.148,.77,.091,.059,ink)
         }
       }
     }
     box(0,1.942,2.066,4.913,.204,.234,ink);
     box(1.511,5.57,-.477,.659,2.349,.671,0x99595e,stoneBlue);
     box(1.511,6.696,-.477,.819,.325,.792,ink,stoneBlue)
   },k)
 }
 function spire(x,y,z,r,h,cap,rich=true){
   at(x,y,z,0,()=>{
     cyl(0,h*.5,0,r,r*1.21,h,rich?0xc097a1:0x77678f,stoneBlue,rich?10:7);
     for(const j of [.12,.63,.928,1])cyl(0,h*j,0,1.169*r,1.233*r,.257*r,j<.8?ink:0x493353,stoneBlue,10);
     const n=rich?10:7;
     for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>{
       box(0,h*.798,r*1.045,r*.344,h*.163,r*.131,pick(windowColours),crystal);
       if(rich){
         box(0,h*.426,r*1.13,r*.31,h*.134,r*.132,pick(windowColours),crystal);
         box(0,h*.798,r*1.133,r*.391,h*.011,r*.093,ink);
         box(0,h*.771,r*1.27,r*.082,h*.213,r*.104,ochre)
       }
     });
     cyl(0,h+.951*r,0,r*.767,r*1.511,1.911*r,cap,stoneBlue,n);
     cyl(0,h+3.39*r,0,.011,.78*r,3.046*r,cap,stoneBlue,n);
     for(const [j,v] of [[.162,1.452],[1.892,.81],[3.876,.259]])cyl(0,h+j*r,0,v*r,v*r,.083*r,rich?gold:ochre,rich?crystal:stoneBlue,n);
     cyl(0,h+4.881*r,0,.021,.097*r,1.773*r,gold,base,6);
     orb(0,h+5.748*r,0,.119*r,.197*r,.119*r,rich?ice:gold,crystal);
     if(rich)lantern(0,h+5.75*r,0,r*3.069,ice)
   })
 }
 function terrace(x,y,z,r){
   cyl(x,y-2.15,z,r,r*1.16,4.31,0x725882,stoneBlue,14);
   cyl(x,y-.11,z,r*1.04,r*1.04,.47,ink,stoneBlue,14);
   for(let j=0;j<14;j++){
     const a=j*TAU/14;
     box(x+r*1.07*c(a),y-1.739,z+r*1.07*s(a),.433,1.31,.428,pick(windowColours),crystal)
   }
 }
 function town(){
   const x=18,y=-8,z=-119;
   island(x,y,z,25.644);
   grove(x,y,z,25.11,47,true);
   terrace(x,y+3.681,z,16);
   for(let k=0;k<14;k++){
     const a=k*TAU/14;
     cottage(x+18.91*c(a),y+.531,z+18.34*s(a),rand(1.118,1.565),PI*.5-a,k%2===1)
   }
   for(let k=0;k<8;k++){
     const a=k*TAU/8;
     cottage(x+11.933*c(a),y+3.671,z+11.413*s(a),rand(1.062,1.497),PI*.5-a-.234)
   }
   terrace(x,y+7.338,z,8.347);
   spire(x-1.962,y+7.3,z-2.323,3.37,17.773,0x373c84);
   spire(x+5.372,y+7.239,z+1.279,1.722,12.438,0x325d79);
   spire(x-7.753,y+3.546,z+4.93,2.267,15.441,0x724266);
   spire(x-17.63,y,z-4.43,1.769,14.616,0x376277,false);
   spire(x+15.114,y,z-8.689,1.927,15.552,0x446e77,false);
   // A gilded clock over the canal.
   at(x+1.011,y+7.344,z+5.831,0,()=>{
     box(0,5.498,0,5.279,11.147,4.356,0xaa7878,stoneBlue);
     for(const d of both){
       box(d*2.596,5.2,2.203,.26,10.534,.332,ink);
       box(d*1.191,3.25,2.2,.786,4.023,.241,gold,crystal)
     }
     cyl(0,13.817,0,.122,4.23,6.216,0x462c66,stoneBlue,4,0,PI/4);
     cyl(0,8.344,2.324,1.82,1.82,.17,0xffdb88,crystal,24,PI/2);
     ring(0,8.344,2.423,1.889,.166,ochre,base,0,0,0,24);
     beam(0,8.344,2.48,1.32,9.08,2.48,.096,ink);
     beam(0,8.344,2.48,-.432,9.516,2.48,.117,ink);
     glow(0,8.344,2.646,12.218,gold,.496)
   });
   for(let k=0;k<8;k++){
     const a=PI*(k+.32)/8;
     glow(x+21*c(a),y+4.02,z+21.42*s(a),11.53,amber,.53)
   }
 }
 function span(a,b,n){
   const atPoint=(u,dy=0,d=0)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-3.48*s(u*PI)+dy,a[2]+(b[2]-a[2])*u+d];
   for(let i=0;i<n;i++){
     const u=i/n,v=(i+1)/n;
     beam(...atPoint(u),...atPoint(v),.634,ink,stoneBlue,5);
     beam(...atPoint(u,1.277),...atPoint(v,1.277),.076,ochre,base,4);
     beam(...atPoint(u),...atPoint(u,1.483),.073,ink,base,4);
     orb(...atPoint(u,1.662),.221,.292,.221,i%2===0?gold:amber,crystal);
     if(i%4===0)glow(...atPoint(u,1.667),3.764,amber,.579)
   }
 }
 function windmill(x,y,z,k,angle){
   at(x,y,z,angle,()=>{
     cyl(0,6,0,3.056,4.232,12.72,0xcab1b3,stoneBlue,12);
     for(const [h,r] of [[1.049,4.212],[5.117,3.946],[6.143,3.871],[11.541,3.326],[12.476,3.464]]){
       cyl(0,h,0,r,r,.324,ink,stoneBlue,12)
     }
     for(let j=0;j<12;j++)at(0,0,0,j*PI/6,()=>{
       box(0,3.214,3.842,.673,1.761,.232,pick(windowColours),crystal);
       box(0,8.174,3.529,.667,1.795,.229,pick(windowColours),crystal);
       beam(1.022,0,3.963,.791,12.058,2.982,.159,ink,base,5);
       beam(0,4.636,3.712,0,6.153,5.174,.111,ink,base,5);
       beam(0,6.153,5.174,0,7.344,5.174,.081,ink,base,4);
       beam(0,7.276,5.174,2.587,7.276,4.481,.086,ink,base,4)
     });
     cyl(0,6.182,0,5.391,5.194,.192,0x72456b,stoneBlue,12);
     cyl(0,14.716,0,.031,4.39,5.237,0x684379,stoneBlue,10);
     cyl(0,17.674,0,.039,.117,2.253,gold,base,5);
     orb(0,18.768,0,.217,.348,.213,gold,crystal);
     for(const q of both){
       box(q*.822,1.453,4.23,1.471,2.691,.249,0x452c56,stoneBlue);
       box(q*.732,1.804,4.397,.592,.932,.048,gold,crystal)
     }
     beam(0,11.311,0,0,11.311,5.876,.446,ink)
   },k);
   const mount=new T.Group();scene.add(mount);
   mount.rotation.y=angle;mount.scale.setScalar(k);
   mount.position.set(x,y,z);
   const vanes=batch('星帆風車',()=>{
     for(let i=0;i<4;i++)at(0,0,0,0,()=>{
       box(0,4.936,0,.29,9.988,.319,ink);
       box(.781,6.024,-.046,1.45,7.11,.111,0xe1b695,stoneBlue);
       for(let j=0;j<8;j++)box(.771,2.57+j,.013,1.67,.084,.119,0x6f476a);
       for(const u of [.751,1.474])box(u,6.016,0,.072,7.133,.187,0x633e64);
       box(.769,9.371,.091,1.471,.246,.056,0xb6394d,crystal);
       orb(0,9.962,0,.137,.176,.141,gold,crystal)
     },1,0,i*PI/2);
     cyl(0,0,.031,.734,.741,.562,ochre,base,10,PI/2);
     orb(0,0,.532,.446,.423,.336,0xffd675,crystal,1)
   },mount,false);
   vanes.position.set(0,11.311,5.836);
   motion.push(t=>{vanes.rotation.z=t*.204+.093})
 }
 function flanks(){
   // Windmill fields to the east and a belvedere facing the moon to the west.
   const ex=46.893,ez=-73.143;
   island(ex,-7.661,ez,13.554);
   grove(ex,-7.34,ez,13.01,27,true);
   windmill(ex,-7.433,ez,.988,-.663);
   cottage(ex-7.157,-6.536,ez+3.419,1.142,-.362);
   cottage(ex+.461,-6.546,ez+7.994,.924,-.729);
   for(const p of [[ex-3.761,-3.169,ez+8.442],[ex-9.539,-3.017,ez+5.243]])glow(...p,7.89,amber,.661);
   span([ex-11.544,-6.722,ez-3.45],[35.341,-5.713,-100.241],11);
   const wx=-46.034,wz=-83.14;
   island(wx,-6.93,wz,14.721);
   grove(wx,-6.757,wz,14.531,29,true);
   // A round, open lantern gallery, topped by a copper observatory.
   at(wx,-6.634,wz,0,()=>{
     cyl(0,1.513,0,7.294,8.161,3.096,0x755074,stoneBlue,16);
     for(const h of [2.937,9.744])cyl(0,h,0,7.347,7.577,.747,ink,stoneBlue,16);
     cyl(0,3.465,0,7.336,7.512,.148,gold,crystal,16);
     for(let j=0;j<16;j++)at(0,0,0,j*PI/8,()=>{
       cyl(0,6.211,6.747,.241,.336,6.464,0xbda3ca,stoneBlue,7);
       cyl(0,9.163,6.747,.594,.353,.868,ochre,stoneBlue,7);
       box(0,1.353,7.622,.54,1.511,.612,amber,crystal);
       orb(0,4.256,6.765,.194,.362,.23,ice,crystal);
       if(j%2)return;
       for(let v=0;v<8;v++){
         const a=v*PI/16,b=a+PI/16;
         beam(0,10.023+6.451*s(a),7.297*c(a),0,10.023+6.451*s(b),7.297*c(b),.139,ochre,base,5)
       }
     });
     const domeTop=new T.SphereGeometry(1,20,9,0,TAU,0,PI*.5);
     b.emit(domeTop,matrix(0,10.073,0,7.249,6.416,7.23,0,0,0),0x255983,stoneBlue);domeTop.dispose();
     cyl(0,16.989,0,.481,1.949,3.373,0x574871,base,10);
     cyl(0,20.418,0,.035,.676,4.243,ochre,base,8);
     lantern(0,22.227,0,4.717,gold);
     ring(0,20.763,.013,1.956,.127,0xffcc77,crystal,0,0,0,24);
     for(const r of [1.922,2.468,2.847])ring(0,6.634,0,r,.077,gold,crystal,.483*r,r,0,23);
     orb(0,6.63,0,1.751,1.751,1.751,0xffc86f,crystal,1);
     glow(0,6.38,2.379,14.343,amber,.921)
   });
   for(const d of both){
     spire(wx+d*8.643,-6.724,wz-2.617,1.532,9.106,0x294375,false);
     cottage(wx+d*6.996,-6.674,wz+7.07,.849,.621)
   }
   // A necklace of smaller islands recedes into the horizon.
   for(const [a,d,y,r] of [
     [-.305,157,-11.717,11.537],[-.109,206,-3.572,16.133],[.422,183,5.633,11.624],
     [1.087,236,21.621,15.41],[-1.232,222,25.173,17.771],[-1.621,244,18.135,11.118],
     [1.206,134,2.343,16.91],[-1.23,111,-9.428,17.871],[1.57,161,-7.69,18.47],
     [-1.746,202,3.216,27.711],[-2.099,132,-5.171,12.841],[2.306,149,11.661,18.73],
     [2.837,109,-5.731,19.09],[-2.797,97,-6.541,12.841],[-2.617,224,9.814,23.238]
   ]){
     const x=s(a)*d,z=-c(a)*d;
     island(x,y,z,r,true);
     grove(x,y+.228,z,r*.944,14,false);
     for(let j=0;j<6;j++){
       const f=j*PI/3;
       cottage(x+c(f)*r*.6,y+.143,z+s(f)*r*.634,rand(.774,1.632),a+.234*j,false)
     }
     spire(x,y+.63,z,r*.109,r*.832,0x37386a,false);
     if(d>180)spire(x+r*.293,y,z+r*.29,r*.082,r*.504,0x504266,false)
   }
   for(let j=0;j<40;j++){
     const a=.959+j*(TAU-1.918)/40,d=rand(181,255),y=rand(-12.61,18.543),r=rand(1.173,6.18);
     cyl(d*s(a),y,-d*c(a),r,.317,r*1.291,0x5f5781,stoneBlue,6);
     orb(d*s(a),y+r*.663,-d*c(a),r*1.068,r*.457,r*1.033,0x324978,stoneBlue)
   }
 }
 function cascades(){
   const mat=new T.ShaderMaterial({
     uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       varying vec2 st;varying vec3 worldPt;
       void main(){
         st=uv;worldPt=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:noise+`
       varying vec2 st;
       void main(){
         float v=st.y-.239*seconds;
         float noise=cloud(vec2(st.x*1.33,v*.384)+worldPt.x*.033);
         float ripples=cloud(vec2(st.x*3.721,v*1.148));
         float edge=1.-smoothstep(.341,.507,abs(st.x-.5)+.16*(ripples-.46));
         float white=smoothstep(.54,.773,noise*.65+ripples*.49)+.27*exp(-st.y*5.457);
         vec3 col=mix(vec3(.027,.356,.847),vec3(.67,.98,1.),white);
         float alpha=edge*smoothstep(.0,.064,st.y)*(1.-smoothstep(.304,.951,st.y))*(.323+.481*noise+.19*ripples);
         gl_FragColor=vec4(col,alpha);
         #include <colorspace_fragment>
       }`
   });
   mat.forceSinglePass=true;
   const pos=[],uv=[],idx=[];
   const points=[];
   function stream(x,y,z,w,h,d){
     for(let i=0;i<=18;i++){
       const v=i/18,zp=z+2.944*Math.sqrt(v)+d*v+v*.883*s(v*3.14);
       const k=pos.length/3;
       for(const q of both){
         pos.push(x+q*w*(.69+.37*v)+v*.369*s(v*13),y-v*h,zp);
         uv.push((q+1)*.5,v)
       }
       if(i<18)idx.push(k,k+1,k+2,k+1,k+3,k+2)
     }
     for(let j=0;j<103;j++)points.push(x+rand(-w*.69,w*.69),y,z,h,d,rand())
   }
   stream(20.74,-5.737,-91.788,3.097,29.773,3.038);
   stream(23.443,-6.418,-91.669,.83,19.31,2.638);
   stream(6.732,-5.287,-93.166,1.033,25.32,1.129);
   stream(-46.48,-5.427,-68.032,2.174,23.169,1.657);
   stream(-44.328,-5.643,-68.123,.743,17.67,1.321);
   stream(43.262,-5.948,-59.998,1.634,24.391,1.219);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const mesh=new T.Mesh(g,mat);mesh.renderOrder=-82;scene.add(mesh);
   const droplets=new T.BufferGeometry(),array=new T.InterleavedBuffer(new Float32Array(points),6);
   droplets.setAttribute('position',new T.InterleavedBufferAttribute(array,3,0));
   droplets.setAttribute('spec',new T.InterleavedBufferAttribute(array,3,3));
   const sparkles=new T.Points(droplets,new T.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       uniform float seconds;attribute vec3 spec;varying float value;
       void main(){
         float v=fract(spec.z+seconds*(.227+.18*spec.z));
         vec3 p=position;
         p.z+=3.031*sqrt(v)+spec.y*v+.618;
         p.y-=spec.x*v*v;
         p.x+=v*2.318*sin(spec.z*312.);
         vec4 view=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*view;
         gl_PointSize=clamp((119.+139.*spec.z)/-view.z,1.,5.);
         value=(1.-v)*.6;
       }`,
     fragmentShader:`varying float value;
       void main(){
         gl_FragColor=vec4(.42,.81,1.,value*(1.-smoothstep(.17,.52,length(gl_PointCoord-.5))));
         #include <colorspace_fragment>
       }`
   }));
   sparkles.frustumCulled=false;sparkles.renderOrder=-81;scene.add(sparkles)
 }
 function parade(){
   // Firefly lamps slowly emerge from the far cloud banks and drift upwards.
   const geometry=new T.BufferGeometry(),base=[],spec=[];
   for(let j=0;j<233;j++){
     const a=j<83?rand(-.99,1.017):rand(-PI,PI),d=rand(63,142);
     base.push(d*s(a),rand(-33,-20),-d*c(a));
     spec.push(rand(),rand(),rand())
   }
   geometry.setAttribute('position',new T.Float32BufferAttribute(base,3));
   geometry.setAttribute('spec',new T.Float32BufferAttribute(spec,3));
   const lamps=new T.Points(geometry,new T.ShaderMaterial({
     uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
     vertexShader:`
       uniform float seconds;
       attribute vec3 spec;
       varying float strength;varying vec3 shade;
       void main(){
         float phase=fract(spec.x+seconds*(.018+.01*spec.z));
         vec3 p=position;
         p.y+=phase*43.;p.x+=1.33*sin(phase*8.1+spec.y*12.);
         vec4 view=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*view;
         gl_PointSize=clamp((353.+1194.*spec.z)/max(1.,-view.z),2.,26.);
         strength=.75*sin(phase*3.14159)*(.86+.14*sin(seconds*2.+spec.x*16.));
         shade=mix(vec3(1.,.644,.16),vec3(1.,.35,.24),spec.y);
       }`,
     fragmentShader:`
       varying float strength;varying vec3 shade;
       void main(){
         vec2 p=gl_PointCoord-.5;p.x*=1.221;
         float r=length(p);
         float intensity=(1.-smoothstep(.061,.131,r))+.67*exp(-r*6.1);
         gl_FragColor=vec4(shade,intensity*strength);
         #include <colorspace_fragment>
       }`
   }));
   lamps.frustumCulled=false;lamps.renderOrder=-67;scene.add(lamps)
 }
 // From the windmill the traveller can see the outside of the house.
 // Keep the stone shelf and its hanging garden below the bedroom floor.
 function homeIsland(){
  const y=-.62;
  cyl(0,y-1.27,0,15.14,13.42,2.52,0x443668,stoneBlue,16);
  cyl(0,y-5.87,0,13.58,3.15,7.24,0x48376d,stoneBlue,12);
  cyl(0,y-.14,0,15.26,15.33,.32,0x225469,stoneBlue,18);
  for(let i=0;i<26;i++){
   const a=i*TAU/26,x=c(a),z=s(a),h=4.24+2.19*s(i*2.74);
   const dx=x*14.24,dz=z*14.24;
   orb(dx,y-2.39,dz,2.27,2.59,2.53,i%3?0x403660:0x534678,stoneBlue,0,a);
   orb(dx,y-.26,dz,2.34,.37,2.46,i%3?0x245878:0x398388,stoneBlue,0,a);
   beam(13.56*x,y-2,13.56*z,12.44*x,y-h-4.16,12.44*z,2.15,0x43335c,stoneBlue,6,.14);
   beam(dx*1.13,y,dz*1.13,dx*1.13,y-h,dz*1.13,.071,ochre,base,5,.022);
   orb(dx*1.13,y-h,dz*1.13,.125,.25,.125,i%2?ice:gold,crystal);
   if(Math.abs(dx)>10.45){
    pine(dx,y,dz,3.8+1.65*c(i*1.96));
    pine(dx-.96*x,y,dz+1.25,2.38);
    lantern(dx-.73*x,.66,dz-.74,1.87,gold)
   }
  }
  for(const d of both){
   // Brace the cantilevered balcony and frame the lit side windows.
   beam(5.91*d,-.58,-16.26,5.91*d,-5,-10.17,.296,ink,stoneBlue,6);
   beam(5.91*d,-.72,-16.54,5.91*d,-.72,-8.21,.201,ochre,base,6);
   at(9.375*d,0,0,d*PI/2,()=>{
    for(const x of [-7.87,-2.69,2.69,7.87])box(x,3.263,0,.25,6.82,.32,0x623956);
    for(const h of [.45,5.94,6.44])box(0,h,0,16.53,.165,.35,h===5.94?gold:ink,h===5.94?crystal:stoneBlue);
    for(const x of [-5.28,0,5.28]){
     box(x,2.69,.062,2.446,3.39,.19,ink);
     cyl(x,4.39,.08,1.225,1.225,.17,ink,base,16,PI/2);
     cyl(x,4.36,.165,1.023,1.023,.1,amber,crystal,16,PI/2);
     box(x,2.91,.185,2.046,2.926,.123,gold,crystal);
     box(x,3.272,.297,.139,4.183,.118,ink);
     box(x,4.036,.297,2.27,.135,.111,ink);
     box(x,1.33,.211,2.816,.177,.53,ochre)
    }
   });
   beam(0,11.84,-8.569,d*9.72,6.292,-8.569,.226,ink,stoneBlue,7);
   beam(0,11.617,-8.74,d*9.61,6.004,-8.74,.069,gold,crystal,6);
   // A pair of low spires flank the gable, behind the skylights.
   spire(10.91*d,y,6.87,1.63,d<0?11.4:8.82,0x313362,false)
  }
  beam(0,11.86,-8.58,0,11.86,8.64,.182,ochre,base,7);
  beam(0,11.3,-8.55,0,13.07,-8.55,.092,gold,crystal);
  ring(0,13.57,-8.55,.84,.079,gold,crystal,0,0,0,24);
  lantern(0,13.61,-8.55,2.25,gold);
  glow(0,13.56,-8.63,5.48,gold,.6)
 }
 function moonBridge(){
   for(let i=0;i<26;i++){
     const p=u=>[-34.292+30.181*u,-6.118-4.343*s(u*PI),-89.619-20.422*u];
     const [x,y,z]=p(i/26),[a,b,w]=p((i+1)/26);
     beam(x,y,z,a,b,w,.358,ink,base,5);
     beam(x,y+1.341,z,a,b+1.341,w,.072,ochre,base,4);
     beam(x,y,z,x,y+1.576,z,.081,ink,base,4);
     orb(x,y+1.653,z,.199,.272,.216,i%3?gold:ice,crystal);
     if(i%5===0)glow(x,y+1.799,z,3.429,gold,.581)
   }
 }
 cumulus();meteors();cascades();parade();
 batch('雲城',()=>{town();flanks();moonBridge();homeIsland()},scene,false);
 api.tick((t,dt)=>{clock.value=t;for(const fn of motion)fn(t,dt)})
}

