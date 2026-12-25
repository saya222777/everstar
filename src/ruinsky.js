'use strict';
// 時砂遺庭 • The painted sky and desert surround a clear central lagoon.
// Nothing here contributes collision shapes, paths or interactive markers.
function buildRuinSky(api){
 // Keep the skyline independent of any random choices made by the rooms.
 let landSeed=162251328;
 const rand=(lo=0,hi=1)=>{
   landSeed=(Math.imul(landSeed,1664525)+1013904223)>>>0;
   return lo+(hi-lo)*landSeed/4294967296
 };
 const pick=items=>items[Math.floor(rand(0,items.length))];
 const clock={value:0},motions=[],s=Math.sin,c=Math.cos,both=[-1,1];
 const indigo=0x36223e,basalt=0x553044,porphyry=0x803b33,rust=0x964d34,
   ochre=0xc46a36,sand=0xe89450,pale=0xffc177,limestone=0xfed496,
   gilded=0xe29721,solar=0xffce5e,torch=0xff8329,blue=0x12465c,cyan=0x43c7bc;
 const sunAxis=V(.454,.391,-1).normalize();
 // Tileable multi-scale field shared by windswept cirrus, the solar corona,
 // fine sandstone bedding and the wind ripples on the leeward slopes.
 const atlas=paint(512,512,(ctx,w,h)=>{
   const img=ctx.createImageData(w,h),N=w*h;
   for(let i=0;i<N;i++){
     img.data[i*4+2]=rand(0,255);img.data[i*4+3]=255
   }
   for(let i=0;i<7;i++){
     const n=8<<i,field=new Float32Array(n*n);
     for(let q=0;q<field.length;q++)field[q]=rand();
     for(let z=0;z<h;z++){
       const v=z*n/h,j=Math.floor(v),j1=(j+1)%n,f=(v-j)**2*(3-2*(v-j));
       for(let x=0;x<w;x++){
         const u=x*n/w,k=Math.floor(u),k1=(k+1)%n,p=(u-k)**2*(3-2*(u-k));
         const a=field[j*n+k]*(1-p)+field[j*n+k1]*p,b=field[j1*n+k]*(1-p)+field[j1*n+k1]*p;
         const r=(a+f*(b-a)),q=(z*w+x)*4;
         img.data[q]+=r*118*.547**i;
         if(i===0)img.data[q+1]=r*255
       }
     }
   }
   ctx.putImageData(img,0,0)
 });
 atlas.colorSpace=T.NoColorSpace;atlas.anisotropy=1;
 const uniforms={sundial:{value:atlas},eclipse:{value:sunAxis},hour:clock};
 const common=`
   uniform sampler2D sundial;
   uniform vec3 eclipse;
   uniform float hour;
   float field(vec2 p){return texture2D(sundial,p).r;}
   float swell(vec2 p){return texture2D(sundial,p).g;}
   float speck(vec2 p){return texture2D(sundial,p).b;}
 `;
 const sky=new T.Mesh(new T.SphereGeometry(396,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms,
   vertexShader:`
   varying vec3 wp;
   void main(){
     wp=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:common+`
   varying vec3 wp;
   void main(){
     vec3 d=normalize(wp-cameraPosition);
     float height=d.y,high=max(.0,height);
     float dist=length(d-eclipse);
     vec3 right=normalize(cross(eclipse,vec3(0.,1.,0.)));
     vec3 up=normalize(cross(right,eclipse));
     vec2 p=vec2(dot(d,right),dot(d,up));
     float angle=atan(p.y,p.x);
     float t=hour*.006;
     // Two meeting gradients. A hot gold horizon fades through cinnabar
     // into the near-black sky above the eclipsed sun.
     vec3 col=mix(vec3(1.,.724,.339),vec3(.954,.294,.159),smoothstep(-.039,.324,height));
     col=mix(col,vec3(.404,.135,.37),smoothstep(.133,.608,high));
     col=mix(col,vec3(.053,.045,.16),smoothstep(.388,.824,high));
     col+=vec3(.086,.226,.213)*exp(-abs(height+.038)*12.);
     col+=vec3(.437,.348,.098)*exp(-3.3*dist);
     // Cloud layers from low bands of storm cloud to fine, high cirrus.
     vec2 ground=d.xz/(.15+high);
     vec2 u=ground*vec2(.124,.33)+vec2(t,-t*.308);
     float n=field(u),nn=field(u*3.19+n*.264),m=swell(u*.567+n*.184);
     float broad=field(u+vec2(.227,.073)*n);
     float q=n*.639+nn*.268+.235*broad+m*.148;
     float shade=smoothstep(.546,.856,q);
     float fringe=exp(-abs(q-.682)*27.);
     float belt=smoothstep(-.019,.162,height)*(1.-smoothstep(.686,.984,height));
     float away=smoothstep(.121,.37,dist);
     vec3 dark=mix(vec3(.834,.228,.152),vec3(.223,.084,.234),high+.239);
     vec3 lit=mix(vec3(1.,.651,.273),vec3(1.,.356,.228),high);
     vec3 cloud=mix(lit,dark,smoothstep(.579,.879,q));
     cloud+=vec3(.429,.227,.113)*fringe*(1.-high);
     col=mix(col,cloud,shade*belt*away*.873);
     vec2 streak=d.xz/(.238+high);
     float haze=field(streak*vec2(.312,.941)+vec2(t*1.215,-t*.295));
     col+=vec3(.334,.136,.117)*smoothstep(.413,.731,haze+.053*n)*belt*away;
     // Directional rays, coloured diffraction rings and a ragged corona.
     vec2 ray=vec2(cos(angle),sin(angle));
     float radial=field(ray*.447+dist*vec2(.213,.091)+.128*t);
     float fine=field(ray*2.38+dist*.687+t*.331);
     float rays=pow(.169+radial*.482+fine*.324,3.);
     float r=dist/.135;
     float e=max(.0,r-1.);
     col+=vec3(1.,.611,.184)*rays*(1.663*exp(-e*1.51)+.721*exp(-e*.38));
     col+=vec3(1.,.587,.136)*(.42*exp(-e*2.64)+.671*exp(-e*11.61));
     col+=vec3(1.,.854,.403)*(.472*exp(-abs(r-1.181)*133.)+.348*exp(-abs(r-1.523)*188.));
     float osc=sin(12.*angle+hour*.137);
     col+=vec3(.634,.312,.13)*exp(-abs(r-1.326)*108.)*smoothstep(.316,.424,osc);
     float rim=length(p+vec2(.004,.0025))/.139;
     if(rim<1.01&&dot(d,eclipse)>.0){
       vec3 umbra=mix(vec3(.055,.021,.082),vec3(.227,.043,.049),pow(rim,3.6));
       umbra+=vec3(.113,.033,.034)*smoothstep(.617,.985,-p.y/.135);
       umbra+=vec3(1.,.21,.041)*.354*pow(min(1.,rim),33.);
       col=mix(col,umbra,1.-smoothstep(.989,1.,rim));
     }
     vec2 star=p-vec2(.119,.065);
     float f=length(star);
     float spoke=pow(max(.0,cos(atan(star.y,star.x)*6.)),17.);
     float glint=exp(-58.*f)+spoke*.419*exp(-24.*f)+.461*exp(-abs(star.y)*797.-abs(star.x)*9.);
     col+=vec3(1.,.683,.266)*glint*(1.19+.144*sin(hour*.481))*smoothstep(.7,.9,dot(eclipse,d));
     col=mix(col,vec3(.663,.311,.197),1.-smoothstep(-.3,.013,height));
     gl_FragColor=vec4(pow(max(col,vec3(.0)),vec3(2.2)),1.);
     #include <colorspace_fragment>
   }`
 }));
 sky.renderOrder=-888;scene.add(sky);
 // Static contact shading on the dunes keeps rocks, trees and foundations
 // anchored even in distant views well outside the campus shadow volume.
 const footprints=paint(768,768,(ctx,w,h)=>{ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)});
 footprints.colorSpace=T.NoColorSpace;footprints.flipY=false;
 const ctx=footprints.image.getContext('2d');
 ctx.translate(384,384);ctx.scale(3,3);
 function shadow(x,z,w,d,weight=.717,angle=0){
   ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(w,d);
   const tone=ctx.createRadialGradient(0,0,.123,0,0,1);
   tone.addColorStop(0,'rgba(255,255,255,'+weight+')');tone.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=tone;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 uniforms.coastShadow={value:footprints};
 const surface=(rock=false)=>new T.ShaderMaterial({
   uniforms,vertexColors:true,side:T.DoubleSide,
   vertexShader:`
     varying vec3 surfaceColour;
     varying vec3 wp;
     varying vec3 wn;
     void main(){
       wp=(modelMatrix*vec4(position,1.)).xyz;
       wn=normalize(mat3(modelMatrix)*normal);
       surfaceColour=color;
       gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
     }
   `,fragmentShader:common+`
     varying vec3 surfaceColour;
     varying vec3 wp;
     varying vec3 wn;
     uniform sampler2D coastShadow;
     void main(){
       vec3 n=normalize(wn);
       if(!gl_FrontFacing)n=-n;
       float dist=length(cameraPosition-wp);
       vec3 sunRay=normalize(vec3(.79,.354,-.396));
       float sideLight=max(.0,dot(n,sunRay));
       float up=clamp(.47+.53*n.y,.0,1.);
       float back=pow(max(.0,dot(normalize(wp-cameraPosition),eclipse)),13.);
       float grain=speck(wp.xz*.036+wp.y*.071);
       vec3 hue=pow(max(surfaceColour,vec3(.0)),vec3(.454545));
       `+(rock?`
       // Strata wander across the faces of each butte in thick ochre and
       // pale limestone bands. Tiny vertical seams cut through the layers.
       vec2 flatPos=wp.xz*.0134;
       float seam=field(flatPos*.386);
       float h=wp.y+seam*8.238+1.387*sin(wp.z*.147+wp.x*.327);
       float broad=swell(vec2(wp.x*.0014+wp.z*.0031,h*.029));
       float ledge=smoothstep(.24,.93,field(vec2(wp.z*.014,h*.129)));
       float fissure=field(wp.xz*.133+wp.y*.0013);
       float sharp=smoothstep(.37,.8,fissure)*.129;
       float stripe=smoothstep(.16,.846,broad)*.287+.137*ledge+.083*step(.76,sin(1.638*h+broad));
       hue+=vec3(.94,.56,.33)*(stripe+sharp-.201);
       hue+=.361*smoothstep(.72,.979,up);
       hue+=.058*(grain-.5);
       hue*=vec3(.65,.503,.591)+sideLight*vec3(.82,.81,.552)+vec3(.192,.17,.203)*up;
       hue+=vec3(.066,.019,.109)*(1.-sideLight);
       hue+=vec3(.29,.121,.033)*pow(sideLight,5.);
       `:`
       vec2 sand=wp.xz;
       float ground=field(sand*.0128);
       float ripples=sin(1.333*sand.x+5.866*sand.y+2.91*ground+.681*sin(sand.x*.791));
       hue+=vec3(1.,.726,.415)*(ground*.246+.104*grain-.18);
       hue*=vec3(.684,.533,.581)+sideLight*vec3(.653,.924,.769)+.154*up;
       hue+=ripples*vec3(.056,.032,.018)*(1.-smoothstep(45.,126.,dist));
       hue+=vec3(.144,.03,.06)*(1.-up);
       hue+=vec3(.211,.135,.02)*smoothstep(.54,.964,sideLight);
       hue+=vec3(.116,.251,.181)*(1.-smoothstep(-1.36,.159,wp.y));
       float shadow=texture2D(coastShadow,sand/256.+.5).r*(1.-smoothstep(114.,126.,max(abs(sand.x),abs(sand.y))));
       hue=mix(hue,hue*vec3(.581,.433,.514)+vec3(.062,.009,.038),shadow);
       float blowing=field((sand+vec2(3.1,-.41)*hour)*vec2(.0069,.042));
       hue+=vec3(.163,.111,.053)*smoothstep(.56,.823,blowing);
       `)+`
       vec3 fogColour=mix(vec3(1.,.504,.317),vec3(1.,.788,.398),back);
       float amount=1.-exp(-.000025*dist*dist);
       hue=mix(hue,fogColour,min(.927,amount));
       hue+=vec3(.13,.087,.027)*back;
       gl_FragColor=vec4(pow(max(hue,vec3(.0)),vec3(2.2)),1.);
       #include <colorspace_fragment>
     }`
 });
 const clay=surface(true),desert=surface(false),tile=mat({flatShading:true,side:T.DoubleSide});
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function patch(nx,ny,sample,col,m){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
     const u=i/nx,v=j/ny,p=sample(u,v);
     pos.push(...p);uv.push(u,v);
     if(i<nx&&j<ny){
       const k=i*(ny+1)+j;
       idx.push(k,k+ny+1,k+1,k+ny+1,k+ny+2,k+1)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   b.emit(g,matrix(0,0,0,1,1,1,0,0,0),col,m);g.dispose()
 }
 function rim(a){
   // Superellipse outside the playable rectangle including both corners.
   const base=1/((s(a)/46.8)**4+(c(a)/55.7)**4)**.25;
   return base+3.773+2.232*s(9*a+.237)+1.221*s(13*a+.43)
 }
 function dune(a,d){
   const x=s(a)*d,z=-c(a)*d,r=d-rim(a);
   const rise=clamp((r-1.46)/23,0,1);
   const p=.194*x+.121*z+1.923*s(.056*x-.091*z)+1.417*s(.16*z+.019*x);
   const q=.071*z+.044*x+2.983*s(.043*x-.019*z);
   const wind=(1-Math.abs(s(.5*p))**.713),crest=(1-Math.abs(c(q))**.811);
   const ground=1.837*s(.111*x-.132*z)+1.164*s(.071*x+.19*z);
   const banks=clamp(.462*r-2.786,-5.42,2.251);
   const rolling=rise*(1.414+wind*4.648+crest*6.917+ground);
   const peaks=clamp((r-38)/90,0,1)*(6.17+7.992*s(x*.031+z*.012)+3.649*c(x*.058-z*.031)+8.74*crest);
   return [x,banks+rolling+peaks,z]
 }
 function land(){
   patch(214,77,(u,v)=>{
     const a=u*TAU+.933;
     return dune(a,rim(a)+221*v**1.426)
   },0xffa14e,desert);
   // An outer ring descends below the horizon on the far side.
   patch(123,3,(u,v)=>{
     const a=u*TAU,d=rim(a)+207+v*122;
     return [d*s(a),-4.4+v*31,-d*c(a)]
   },0xd4673d,desert)
 }
 function butte(x,z,r,h,seed,quality=0){
   at(x,-4.644,z,seed,()=>{
     const radius=(a,u)=>{
       const notch=.888+.098*s(a*4.41+seed)+.077*c(7*a+1.315*seed)+.052*s(12*a-seed);
       return (.912+.111*c(a*3+seed)-.212*u+Math.max(0,.4-u)**2*2.57)*
         (.935+.079*s(a*5+seed)+.047*c(a*11+seed)+.039*s(a*7-seed))*
         (1-.282*Math.max(0,u-.889))+.041*notch
     };
     const levels=quality===0?[0,.34,.88,1]:quality===1?[0,.199,.269,.598,.634,.91,.968,1]:
       [0,.188,.242,.416,.451,.594,.629,.787,.808,.893,.939,.969,1];
     const pickPoint=(a,i)=>{
       const u=levels[i],f=radius(a,u)*r*(i%2===1?.986:1.016);
       const p=1+.039*s(a*4+seed)+.017*c(a*7)+.014*s(13*a);
       return [f*c(a)+.157*r*u*c(seed),u*p*(h+4.644),f*s(a)*.826+.135*r*u*s(seed)]
     };
     const n=quality===0?9:quality===1?13:19;
     const tint=pick([0x963933,0xa74230,0xae4530,0xa9412f,0x8b3839]);
     patch(n,levels.length-1,(u,v)=>pickPoint(u*TAU,Math.round(v*(levels.length-1))),tint,clay);
     patch(n,1,(u,v)=>{
       const p=pickPoint(u*TAU,levels.length-1);
       return [p[0]*(1-v),p[1]+.244*v,p[2]*(1-v)]
     },0xd87d46,clay);
     if(quality===2){
       for(let i=0;i<10;i++){
         const a=i*TAU/10,l=rand(.316,.944),rh=r*rand(.09,.252),hh=l*(h+3);
         const px=c(a)*r*.776,pz=s(a)*r*.594;
         cyl(px,hh*.5,pz,rh*.686,rh,hh,pick([rust,porphyry,0xb33e27]),clay,rand()>.5?5:7);
         cyl(px,hh*.988,pz,rh*.713,rh*.791,.057*hh,rust,clay,6)
       }
     }
   })
 }
 function canyon(){
   // Higher walls frame a low central pass. Slender fins and isolated
   // chimney rocks break through the sand at the feet of the mesas.
   for(let i=0;i<66;i++){
     const a=i*TAU/66,d=rand(169,243);
     const h=rand(27,74)*(a<.87||a>TAU-.794?.47:1);
     butte(s(a)*d,-c(a)*d,rand(12,31),h,a+.47*i,0)
   }
   for(let i=0;i<24;i++){
     const a=.949+i*(TAU-1.963)/24,d=rand(102,152),r=rand(12,26);
     butte(s(a)*d,-c(a)*d,r,rand(20,52),1.113*i,1)
   }
   for(const [x,z,r,h] of [
     [-85,-102,29,49],[-98,-78,24,61],[-73,-90,15,44],
     [-105,-44,21,31],[-77,-31,14,38],[-72,13,14,35],[-85,42,21,38],
     [-56,94,21,41],[26,96,18,27],[84,69,21,44],[96,16,19,44],
     [83,-26,12,29],[102,-67,26,53],[87,-91,19,40],[119,-98,21,68]
   ])butte(x,z,r,h,x*.091+z,2);
   for(const [x,z,r,h] of [
      [-61,-83,6,37],[-38,-129,6,25],[-102,-62,8,44],[-116,18,8,38],[-72,47,7,36],
      [52,-99,5.22,19],[61,-110,6.776,25],[74,-84,8,31],[88,-13,7.88,31],
      [76,22,6,23],[93,26,7.63,33],[58,88,8,39],[-47,83,6,27]
   ])butte(x,z,r,h,z*.14,1);
   for(let j=0;j<95;j++){
     const a=j*TAU/95,d=rim(a)+rand(9,31),r=rand(.81,4.669);
     const [x,y,z]=dune(a,d);
     shadow(x-r*.331,z,r*1.958,r*1.626,.856,-.431);
     orb(x,y-.532,z,r*1.173,r*rand(.76,1.672),r*.91,pick([rust,porphyry,ochre]),clay,0,a)
   }
 }
 const glyphs=new T.MeshBasicMaterial({map:paint(128,768,(ctx,w,h)=>{
   ctx.fillStyle='#562f37';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#bb8145';for(const x of [7,13,113,119])ctx.fillRect(x,0,3,h);
   function line(p){
     ctx.beginPath();for(const xy of p)ctx.lineTo(...xy);ctx.stroke()
   }
   for(let j=0;j<8;j++){
     ctx.save();ctx.translate(64,48+j*96);
     ctx.strokeStyle=j%2?'#ffba62':'#ffeba1';ctx.lineWidth=4.7;ctx.lineCap='round';ctx.lineJoin='round';
     if(j%3===0){
       line([[-34,4],[0,-26],[34,4],[0,24],[-34,4]]);
       ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.stroke()
     }else if(j%3===1){
       line([[0,33],[0,-7],[-13,-21],[0,-36],[13,-21],[0,-7]]);
       for(const d of both){
         line([[0,19],[15*d,8],[26*d,-12]]);line([[0,28],[24*d,18],[34*d,-1]])
       }
     }else{
       line([[-29,29],[30,-29],[0,-26],[0,28],[29,28],[-29,-27]]);
       line([[0,7],[19,-1],[32,1]])
     }
     ctx.restore()
   }
 })});
 function column(x,y,z,h,r,rich=false){
   cyl(x,y+h*.49,z,r*.752,r,h*.911,rich?pale:0xd8804b,tile,8);
   cyl(x,y+.079*h,z,1.213*r,1.276*r,.167*h,rust,tile,8);
   cyl(x,y+.917*h,z,r*1.337,.721*r,h*.164,blue,tile,8);
   box(x,y+h*.977,z,r*2.87,h*.088,r*2.836,rich?limestone:sand);
   if(rich){
     for(const [v,q] of [[.136,1.24],[.206,1],[.827,.879],[.941,1.289]]){
       cyl(x,y+v*h,z,r*q,r*q,.021*h,v===.206||v===.827?blue:gilded,base,9)
     }
     for(let i=0;i<6;i++){
       const a=i*PI/3;
       beam(x+.783*r*c(a),y+h*.817,z+.783*r*s(a),x+r*1.369*c(a),y+h*.967,z+r*1.369*s(a),r*.096,gilded,base,4,r*.181)
     }
     plane(x,y+h*.516,z+r*.986,r*.531,h*.517,pale,glyphs)
   }
 }
 function needle(x,y,z,h,r,bright=false){
   at(x,y,z,PI/4,()=>{
     cyl(0,.444*h,0,.669*r,r,.874*h,bright?basalt:porphyry,tile,4);
     cyl(0,.939*h,0,.017,.68*r,.138*h,solar,bright?light:base,4);
     for(const k of [.109,.84,.875])cyl(0,k*h,0,k>.8?.749*r:1.271*r,k>.8?.752*r:1.278*r,.024*h,gilded,base,4);
     for(const d of both)at(0,0,0,-PI/4+(d===1?PI/2:0),()=>{
       plane(0,.484*h,.611*r,.916*r,h*.661,limestone,glyphs,0,-.014)
     })
   });
   if(bright)glow(x,y+h*.956,z,r*5.913,0xffb646,.638)
 }
 function wingedSun(x,y,z,k){
   at(x,y,z,0,()=>{
     cyl(0,0,.2,1.313,1.313,.557,solar,light,20,PI/2);
     ring(0,0,.566,1.641,.177,gilded,base,0,0,0,24);
     for(const q of both){
       face([[1.632*q,.543],[6.941*q,1.329],[5.118*q,-.865],[1.661*q,-.694]],.023,blue,tile,.253);
       for(let j=0;j<8;j++){
         const x=1.819+j*.646;
         beam(q*x,.472+j*.092,.327,q*(1.79+.465*j),-.689-j*.041,.327,.104,j%2===0?solar:cyan,light,5,.087)
       }
       beam(1.694*q,.591,.331,6.956*q,1.332,.331,.163,gilded)
     }
   },k)
 }
 function hypostyle(){
   // A high ceremonial avenue sits behind a lower arcade. The pylons
   // deliberately leave a slit of light between their upper courses.
   const x=-9,z=-128;
   at(x,0,z,.087,()=>{
     for(let j=0;j<5;j++){
       box(0,3.148+j*2.196,0,67.441-3.631*j,15,36.373-j*2.373,0xaa5942,clay);
       box(0,10.301+j*2.196,0,67.662-3.631*j,.923,36.762-j*2.373,j%2===0?ochre:sand)
     }
     for(let j=-9;j<=9;j++){
       const u=j*3.414;
       column(u,6.398,18.413,10.513,.791,j%3===0);
       box(u,17.096,18.411,3.491,.998,3.22,sand);
       box(u,17.681,18.411,3.52,.279,3.41,gilded)
     }
     for(const d of both){
       const u=10.115*d;
       at(u,18.813,1.731,0,()=>{
         patch(4,1,(a,v)=>{
           const i=Math.round(4*a)%4;
           return [(i===0||i===3?-1:1)*(7.341-v*1.131),v*21.051,(i<2?-1:1)*(5.541-.838*v)]
         },0xc9724b,tile);
         for(const [h,w,hgt,col] of [[1.543,15.073,1.516,basalt],[18.74,12.987,.471,gilded],[19.67,13.191,1.231,blue],[20.673,13.861,.916,ochre],[21.346,14.12,.481,pale]]){
           box(0,h,0,w,hgt,h<3?11.63:10.832,col)
         }
         for(const q of [-1,0,1]){
           plane(3.683*q,10.228,5.326,2.272,13.884,pale,glyphs,0,-.039);
           box(q*3.683,17.594,4.906,2.886,.359,.585,blue)
         }
         for(let j=-3;j<=3;j++){
           cyl(j*1.739,22.132,3.936,.033,.569,1.366,pale,base,4,0,PI/4)
         }
       });
       needle(20.692*d,17.226,5.521,29.061,1.621,true);
       for(const u of [25.016,29.103,33.237]){
         column(u*d,12.23,3.11,13.434,1.348,true);
         box(u*d,26.027,3.112,4.349,1.73,4.134,pale)
       }
       for(let i=0;i<9;i++){
         const u=37.101+i*3.641,v=8.11+3.939*s(i*.37);
         box(u*d,v,0,4.173,16.379,12.744,i%2===0?rust:ochre,clay);
         column(u*d,v+4.693,7.023,7.588,.707);
         box(u*d,v+12.573,7.034,3.787,.737,2.277,sand);
         orb(u*d,v+13.138,7.277,.341,.434,.324,solar,light)
       }
     }
     box(0,25.688,3.114,6.816,15.856,3.814,indigo);
     box(0,34.623,7.14,26.92,3.88,1.168,blue);
     box(0,36.583,7.345,27.513,.483,1.314,gilded);
     wingedSun(0,34.46,7.736,1.573);
     glow(0,34.693,8.783,19.33,0xffc660,.617);
     box(0,25.143,6.251,4.326,12.119,1.173,0xfba646,light);
     for(let j=0;j<13;j++)box(0,8.432+j*.78,31.361-j*1.312,13.073,1.073,1.654,j%2?ochre:sand)
   })
 }
 function rockTemple(x,y,z,yaw,scale){
   at(x,y,z,yaw,()=>{
     box(0,14.721,-3.178,29.393,29.433,7.443,porphyry,clay);
     for(let j=0;j<6;j++)box(0,j*.591,2.693,30.74-.534*j,.778,12.875-1.442*j,j%2?ochre:sand);
     for(let i=-3;i<=3;i++){
       const u=i*4.113;
       box(u,8.746,.719,3.073,10.472,.296,indigo);
       box(u,9.658,.973,.55,7.527,.254,i===0?solar:torch,light);
       if(i<3)column(u+2.076,3.309,3.285,11.997,1.077,true)
     }
     for(const [h,w,col] of [[15.461,28.251,ochre],[16.133,28.293,blue],[16.824,29.237,pale],[17.59,30.033,sand]]){
       box(0,h,2.632,w,.717,5.396,col)
     }
     for(let i=-3;i<=3;i++){
       if(i===0)continue;
       column(i*3.942,17.88,2.278,8.078,.873);
       box(i*3.942,26.28,2.283,4.044,1.289,4.237,sand)
     }
     for(const d of both){
       face([[2.323*d,26.762],[14.210*d,26.762],[3.671*d,31.711]],2.04,ochre,tile,1.17);
       beam(14.166*d,26.81,3.378,3.377*d,31.887,3.378,.369,pale)
     }
     cyl(0,28.922,.55,2.097,4.411,8.362,rust,clay,9);
     cyl(0,33.312,.55,.277,2.647,2.731,gilded,base,9);
     orb(0,34.878,.55,.43,.529,.425,solar,light);
     wingedSun(0,16.536,5.393,.769)
   },scale)
 }
 const jade=[0x23534b,0x126260,0x34694a,0x4b7842,0x4c6830,0x6c8b38,0x2e7962];
 const leaves=mat({side:T.DoubleSide,flatShading:true});
 function palm(x,y,z,h,angle){
   const lean=rand(.106,.282),dir=rand(0,TAU);
   at(x,y,z,angle,()=>{
     const trunk=t=>[lean*(t-.361*s(t*PI)),t,.038*s(5*t+dir)];
     for(let j=0;j<5;j++){
       const t=j/5;
       beam(...trunk(t),...trunk(t+.211),.041-t*.019,j%2===0?0x713c29:0x8c4a29,base,6,.033-t*.014);
       if(j%2===1)beam(...trunk(t+.144),...trunk(t+.183),.041-t*.018,0xb47540,base,6,.039-t*.017)
     }
     const [px,py,pz]=trunk(1);
     for(let k=0;k<3;k++)orb(px+.034*c(k*TAU/3),py-.019,pz+.034*s(k*TAU/3),.037,.062,.033,k%2===0?ochre:0x954327);
     for(let j=0;j<12;j++){
       const a=j*2.397+dir,w=rand(.346,.636)*(1-.022*j),lift=.079+j*.036,tip=rand(.236,.517)-j*.013;
       const tone=pick(jade);
       const p=(t,u=0)=>{
         const taper=(.091+.916*s(t*PI)**.76);
         const mid=w*t-u*u*.038;
         const cross=u*.082*taper+.026*s(PI*t);
         return [px+mid*c(a)-cross*s(a),py+lift*t-tip*t*t+.136*s(PI*t)-u*u*.061*taper,pz+mid*s(a)+cross*c(a)]
       };
       patch(5,2,(u,v)=>p(u,v*2-1),tone,leaves);
       // Notched tips keep the silhouette feathery against the sun.
       for(const sign of both)for(let k=1;k<5;k++){
         const u=k*.172;
         patch(1,1,(v,f)=>p(u+.108*f+.102*v,sign*(.618+.732*v*(1-f*.693))),tone,leaves)
       }
     }
   },h)
 }
 function oasis(){
   const clusters=[
     [-.141,3],[.226,4],[.491,4],[-.663,5],[.984,3],
     [-1.161,3],[1.621,4],[-1.741,4],[2.079,3],[-2.269,3],
     [-2.731,4],[2.724,4],[3.064,3]
   ];
   for(const [a,n] of clusters){
     for(let j=0;j<n;j++){
       const angle=a+(j-n*.5)*rand(.052,.108);
       let d=rim(angle)+rand(4.638,14.373);
       let [x,y,z]=dune(angle,d);
       const h=rand(6.867,14.201);
       if(Math.abs(x)<46.2&&Math.abs(z)<56.2){
         d+=11.733;[x,y,z]=dune(angle,d)
       }
       palm(x,y-1.411,z,h,rand(0,TAU));
       shadow(x,z,h*.407,h*.396,.83);
       shadow(x-h*.651,z+h*.332,h*.795,.38,.744,-.471);
       for(let q=0;q<7;q++){
         const u=q*TAU/7;
         shadow(x-1.297*h+1.527*c(u),z+.718*h+1.527*s(u),h*.371,.76,.691,u)
       }
       for(let k=0;k<3;k++){
         const u=rand(0,TAU),r=rand(1.386,3.865);
         const sx=x+r*c(u),sz=z+r*s(u),v=dune(Math.atan2(sx,-sz),Math.hypot(sx,sz))[1];
         orb(sx,v-.492,sz,rand(.777,1.752),rand(1.218,2.161),rand(.73,1.943),pick(jade));
         shadow(sx-.51,sz,2.765,1.53,.731,-.442)
       }
     }
   }
   // Reeds, stones and papyrus punctuate the shoreline.
   for(let i=0;i<78;i++){
     const a=TAU*(i+rand())/78,d=rim(a)+rand(2.567,5.332);
     const x=d*s(a),z=-d*c(a);
     if(Math.abs(x)<39.44&&Math.abs(z)<49.44)continue;
     shadow(x,z,4.818,2.485,.642,-.442);
     if(i%3){
       for(let j=0;j<4;j++){
         const w=rand(.76,2.862);
         orb(x+rand(-1.337,1.337),-1.517,z+rand(-1.34,1.34),w,w*rand(.451,.993),w*rand(.623,1.558),pick([0x6f3d38,0x93462f,0xc56836,0xa94d30]),tile,0,rand(0,TAU))
       }
     }else for(let j=0;j<5;j++){
       const u=x+rand(-1.446,1.446),v=z+rand(-1.31,1.336),h=rand(.37,1.788);
       beam(u,-1.693,v,u+.213,h,v,.052,0x496637,base,4,.038);
       cyl(u+.214,h,v,.321,.04,.437,pick(jade),tile,6);
       orb(u+.211,h+.208,v,.156,.117,.181,0xe5ad62)
     }
   }
 }
 function pyramid(x,z,w,h,a){
   at(x,0,z,a,()=>{
     const m=25;
     for(let j=0;j<m;j++){
       const u=(j+.13)/m,b=w*(1-u);
       box(0,h*u,0,b,h/m*1.313,b,j<22?j%3===0?0xe67d35:0xde803f:0xd98534,clay)
     }
     cyl(0,h*.952,0,.01,w*.083,h*.113,solar,light,4,0,PI/4);
     glow(0,h,0,w*.247,0xffb645,.763)
   });
   shadow(x,z,w*.736,w*.772)
 }
 function ruins(){
   pyramid(126,17,65,52,.583);
   pyramid(-29,124,71,51,.163);
   pyramid(-1,155,78,64,.117);
   pyramid(-122,41,63,52,.296);
   pyramid(78,42,33,27,.243);
   pyramid(23,-171,44,29,.347);
   rockTemple(66.311,7.962,38.224,-2.13,.846);
   for(const [x,z,yaw,n,d] of [
     [-63.381,-9.36,PI/2,8,1],[67.263,-23.841,-1.377,7,1],
     [-34.371,76.21,PI-.31,9,-1],[45.831,72.61,PI+.438,7,1],
     [21.811,79.23,PI-.043,6,1]
   ]){
     at(x,0,z,yaw,()=>{
       box(0,1.827,0,4.117*n,9.339,9.847,rust,clay);
       box(0,6.321,0,4.257*n,.627,9.948,sand);
       for(let k=0;k<n;k++){
         const u=(k-(n-1)/2)*4.121;
         const h=(k===1||k===3)?rand(3.11,6.478):11.274;
         column(u,6.423,1.469,h,.973,k===0||k===n-1);
         if(k>=4&&k<n-1){
           box(u+2.056,17.932,1.469,4.219,1.19,3.11,pale);
           box(u+2.059,18.881,1.467,4.163,.827,3.264,blue)
         }
       }
       needle(1.917*n*d,5.64,-3.317,20.734,1.534,true);
       at(-3.31,6.71,3.143,PI/2,()=>cyl(0,1,0,.947,1.083,6.781,ochre,tile,9,PI/2))
     });
     shadow(x,z,2.741*n,8.661,.947,-yaw)
   }
   for(const [x,z,angle] of [[-28.22,-75.47,.332],[29.4,-77.31,-.39],[-62.257,29.104,1.566],[39.834,64.121,-1.77]]){
     at(x,0,z,angle,()=>{
       for(const d of both){
         const u=4.136*d;
         column(u,1.733,.67,13.384,1.322,true);
         box(u,15.613,.645,3.979,1.288,4.122,pale);
         box(u,16.466,.641,4.169,.557,4.168,gilded)
       }
       box(0,15.679,.662,8.531,1.454,3.682,sand);
       box(0,16.585,.711,8.464,.617,3.766,blue);
       wingedSun(0,16.014,2.841,.513)
     });
     shadow(x,z,8.744,4.448,.829,-angle)
   }
   footprints.needsUpdate=true
 }
 // Narrow plumes of backlit sand run along the foot of the cliffs.
 function dust(){
   const g=new T.BufferGeometry(),pos=[],uv=[],spec=[],idx=[];
   for(let i=0;i<98;i++){
     const a=i*TAU/98,d=rim(a)+rand(34.74,85.373),h=rand(6.11,15.414);
     const u=d*s(a),v=-d*c(a),w=rand(7.043,20.413),r=rand(1.661,5.413),seed=rand();
     const k=pos.length/3;
     for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       pos.push(u,h,v);spec.push(w,r,seed);uv.push(x,y)
     }
     idx.push(k,k+1,k+2,k,k+2,k+3)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('spec',new T.Float32BufferAttribute(spec,3));g.setIndex(idx);
   const m=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
     uniform float hour;
     attribute vec3 spec;
     varying vec2 st;varying float seed;
     void main(){
       seed=spec.z;st=uv;
       vec3 p=position;
       p.x+=1.677*sin(.27*hour+13.*seed);
       p.y+=.357*cos(.41*hour+25.*seed);
       vec4 v=modelViewMatrix*vec4(p,1.);
       v.xy+=st*spec.xy;
       gl_Position=projectionMatrix*v;
     }`,
    fragmentShader:common+`
     varying vec2 st;varying float seed;
     void main(){
       vec2 p=st*vec2(.677,.24)+vec2(hour*.019+seed,seed);
       float shadow=field(p)+field(p*1.966)*.341;
       float f=(1.-smoothstep(.0,.979,length(st)))*smoothstep(.294,.813,shadow);
       gl_FragColor=vec4(1.,.537,.154,.226*f);
       #include <colorspace_fragment>
     }`
   });
   const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh)
 }
 batch('金色沙海',()=>{land();canyon();hypostyle();rockTemple(-64.873,7.476,-70.186,.519,1.188);oasis();ruins()},scene,false);
 dust();
 api.tick((t,dt)=>{clock.value=t;for(const f of motions)f(t,dt)})
}

