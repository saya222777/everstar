'use strict';
const nightUniform={value:0},dawnUniform={value:0};
const clockUniform={value:0};
const noiseGLSL=`
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 float v=0.,w=.54;
 for(int k=0;k<5;k++){v+=noise(p)*w;p=mat2(1.64,-1.23,1.23,1.64)*p+1.83;w*=.48;}
 return v;
}
`;
const sky=new T.Mesh(new T.SphereGeometry(360,40,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{time:clockUniform,night:nightUniform,dawn:dawnUniform},
 vertexShader:`
 varying vec3 dir;
 void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:noiseGLSL+`
 varying vec3 dir;uniform float time;uniform float night;uniform float dawn;
 void main(){
 vec3 d=normalize(dir);
 vec3 sun=normalize(vec3(-.81,.33,-1.));
 float l=distance(d,sun);
 float h=max(d.y,0.);
 vec3 col=mix(vec3(1.,.76,.60),vec3(.71,.58,.78),smoothstep(.04,.34,h));
 col=mix(col,vec3(.20,.25,.52),smoothstep(.22,.9,h));
 col+=vec3(.02,.03,.08)*smoothstep(.3,.6,h);
 vec2 st=d.xz/(.085+h)*1.8+vec2(time*.006,0.);
 float v=fbm(st);
 float w=fbm(st+normalize(st+.001)*.12);
 vec3 rim=mix(vec3(1.,.855,.67),vec3(.95,.60,.57),smoothstep(.43,.65,w));
 vec3 cloud=mix(rim,vec3(.62,.45,.64),smoothstep(.6,.83,v)*smoothstep(.0,.39,h));
 col=mix(col,cloud,smoothstep(.46,.53,v)*smoothstep(.03,.17,h)*.84);
 col+=vec3(1.,.64,.27)*(.32*exp(-2.8*l)+.50*exp(-12.*l)+.57*(1.-smoothstep(.052,.056,l)));
 vec2 star=vec2(atan(d.z,d.x),asin(d.y))*114.;
 float flicker=hash(floor(star));
 col+=smoothstep(.972,.999,flicker)*(1.-smoothstep(.01,.13,length(fract(star)-.5)))*smoothstep(.20,.62,h)*(.65+.26*sin(time*1.4+flicker*214.));
 if(dawn>0.0) {
  vec3 morning=mix(vec3(1.,.829,.687),vec3(.522,.839,.958),smoothstep(.034,.336,h));
  morning=mix(morning,vec3(.133,.419,.811),smoothstep(.215,.942,h));
  vec3 mist=mix(vec3(1.,.955,.871),vec3(.704,.813,.919),smoothstep(.55,.882,w));
  morning=mix(morning,mist,smoothstep(.433,.553,v)*smoothstep(.035,.133,h)*.91);
  float ray=distance(d,normalize(vec3(.813,.361,-1.)));
  morning+=vec3(1.,.834,.372)*(.276*exp(-3.4*ray)+.564*exp(-17.*ray)+.737*(1.-smoothstep(.046,.051,ray)));
  col=mix(col,morning,dawn);
 }
 if(night>0.0) {
  vec3 blue=mix(vec3(.28,.205,.43),vec3(.055,.095,.25),smoothstep(0.,.42,h));
  blue=mix(blue,vec3(.018,.035,.127),smoothstep(.38,.95,h));
  float moon=1.-smoothstep(.060,.063,l);
  float cut=smoothstep(.052,.054,distance(d,normalize(vec3(-.772,.375,-1.))));
  blue+=vec3(.6,.32,.54)*exp(-5.*l)*.54+vec3(.94,.98,.88)*moon*cut;
  float az=atan(d.z,d.x);
  float band=.50+sin(az*3.+time*.05)*.13+sin(az*8.-time*.13)*.037;
  float beams=(.26+.74*noise(vec2(az*68.,time*.24)));
  float aur=exp(-abs(h-band)*13.)*beams;
  blue+=mix(vec3(.05,.49,.38),vec3(.44,.16,.57),.5+.5*cos(az*6.+time*.21))*aur;
  blue=mix(blue,vec3(.24,.245,.45),smoothstep(.52,.83,v)*.55);
  vec2 p=vec2(az,asin(d.y))*74.;
  float id=hash(floor(p));
  float point=length(fract(p)-.5);
  blue+=smoothstep(.887,.995,id)*(1.-smoothstep(.0,.148,point))*smoothstep(.01,.33,h)*(.8+.35*sin(time*1.4+id*214.));
  col=mix(col,blue,night);
 }
 gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`
}));
sky.renderOrder=1000;scene.add(sky);
function pine(x,y,z,h,far=false) {
 const c=pick([0x245058,0x2e5559,0x244455,0x264461,0x284e51]);
 if(!far)cyl(x,y+h*.21,z,h*.018,h*.037,h*.48,0x503c3b,base,6);
 for(let i=0;i<(far?1:3);i++)cyl(x,y+h*(far?.48:(.38+i*.19)),z,.005,h*(.22-.038*i),h*(far?1:.54),c,flat,7,0,rand(0,1))
}
batch('山谷',()=>{
 for(let row=0;row<3;row++){
  for(let i=0;i<55;i++){
   const a=(i+rand())*TAU/55,r=rand(75,105)+row*42+(Math.cos(a)<.59?48:0);
   const x=Math.sin(a)*(r+18),z=Math.cos(a)*(r+18);
   const h=(rand(9,29)+row*rand(6,24))*.55,w=rand(11,34);
   const c=pick([0x494769,0x625975,0x464769,0x484e69,0x4b5667]);
   orb(x,-10,z,w,h,w,c,flat,1,a);
   if(!row)for(let j=0;j<21;j++){
    const k=rand(-1,1);
    pine(x+w*k,-11+h*Math.sqrt(1-k*k)-2,z+rand(-5,5),rand(3,10),true)
   }
  }
 }
 for(let i=0;i<76;i++){
  const a=rand(0,TAU),r=rand(36,68);let x=Math.cos(a)*r,z=Math.sin(a)*r;
  if((Math.abs(x)<10&&z>0)||(Math.abs(x)<40&&Math.abs(z)<15))continue;
  // Keep open water between the landing, the viaduct and the air route.
  // Keep the original number of random draws so the gardens stay put.
  const step=z<16?76:Math.max(17,71-r);
  x+=Math.cos(a)*step;z+=Math.sin(a)*step;
  const h=rand(2,9)*.79;
  orb(x,-8,z,h*1.35,h,h*1.23,pick([0x4c525f,0x534e64,0x67616d]),flat,0,a);
  for(let j=0;j<6;j++)pine(x+rand(-h*.6,h*.6),-10+h*.71,z+rand(-h*.6,h*.6),rand(3.2,9))
 }
},scene,false);
const lake=new T.Mesh(new T.PlaneGeometry(510,510),new T.ShaderMaterial({
 uniforms:{time:clockUniform,night:nightUniform,dawn:dawnUniform,facade:{value:null},campusWater:{value:false}},
 vertexShader:`
 varying vec3 p;
 void main(){vec4 wp=modelMatrix*vec4(position,1.); p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}
 `,fragmentShader:noiseGLSL+`
 varying vec3 p;uniform float time;uniform float night;uniform float dawn;
 uniform sampler2D facade;
 uniform bool campusWater;
 void main(){
 vec3 v=normalize(cameraPosition-p);
 float dist=distance(p,cameraPosition);
 vec2 q=p.xz*vec2(1.4,6.);
 float t=time*.56;
 float wave=noise(q+vec2(t*.53,t))*.7+noise(q*2.1-t)*.3;
 float second=noise(q*.3+t*.23);
 vec3 col;
 float spec=exp(-35.*abs(v.x-.61))*smoothstep(.0,.4,v.z);
 if(!campusWater){
 float fresnel=pow(1.-v.y,3.);
 col=mix(vec3(.085,.34,.45),vec3(.64,.53,.69),fresnel);
 col+=vec3(.06,.17,.21)*smoothstep(.48,.76,wave+second*.19);
 col+=vec3(.99,.68,.38)*spec*(.4+wave);
 col+=vec3(.89,.78,.65)*smoothstep(.78-.13*spec,.85,wave);
 col=mix(col,vec3(.96,.73,.65),smoothstep(23.,130.,dist));
 if(dawn>0.0){
  float beam=exp(-28.*abs(v.x+.61))*smoothstep(.0,.4,v.z);
  vec3 clear=mix(vec3(.03,.541,.662),vec3(.627,.847,.899),fresnel);
  clear+=vec3(.251,.247,.208)*smoothstep(.51,.81,wave+second*.22);
  clear+=vec3(.985,.879,.511)*beam*(wave+.281);
  col=mix(col,clear,dawn);
 }
 col=mix(col,col*vec3(.31,.44,.71)+vec3(.17,.12,.32)*spec,night);
 }else{
  // Project one painted elevation through the reflected view ray. A low
  // ripple bends the silhouettes and a fine one breaks up the window lights.
  vec2 swell=vec2(second-.5,wave-.5);
  float sparkle=noise(vec2(.71*p.x,4.9*p.z)-time*.38);
  float level=clamp(v.y,0.,1.);
  vec3 mist=mix(vec3(.93,.701,.64),vec3(.793,.877,.96),dawn);
  mist=mix(mist,vec3(.24,.234,.427),night);
  vec3 shallows=mix(vec3(.126,.475,.516),vec3(.07,.614,.7),dawn);
  shallows=mix(shallows,vec3(.047,.153,.268),night);
  vec3 ink=mix(vec3(.195,.252,.429),vec3(.075,.108,.222),night);
  vec3 water=mix(shallows,ink,.28+.53*pow(1.-level,2.));
  water=mix(water,mist,.56*smoothstep(15.,113.,dist));
  water+=vec3(.102,.176,.218)*(second-.34)*(.95-.53*night);
  if(p.z>11.9&&v.z>0.){
   float reach=(p.z-2.)/max(.001,v.z);
   vec2 hit=vec2(p.x-v.x*reach,level*reach);
   hit+=vec2(.44*(wave-.5),.61*(sparkle-.55))+swell*(.2+.038*reach);
   vec2 st=vec2(.5+hit.x/102.,hit.y/62.);
   vec4 glass=texture2D(facade,st);
   float border=1.-smoothstep(.461,.5,max(abs(st.x-.5),abs(st.y-.5)));
   // canvas textures are linear on read; shading below is in display space.
   vec3 echo=sqrt(glass.rgb)*mix(vec3(1.,.93,.96),vec3(.67,.78,1.),night);
   echo+=vec3(.52,.326,.114)*glass.r*max(0.,.32+wave);
   water=mix(water,echo,.68*border*glass.a*smoothstep(.01,.24,v.z)*smoothstep(11.9,14.,p.z));
   water=mix(water,ink,.41*(1.-smoothstep(12.,17.,p.z))*(1.-smoothstep(36.,43.,abs(p.x))));
  }
  // The arcaded span casts three scalloped shadows. Water at the base
  // of each rigid pier picks up a broken ribbon of lamplight.
  if(p.z>11.&&p.z<54.){
   float x=abs(p.x);
   float span=1.-smoothstep(4.3,6.1,x+.68*swell.y);
   float gap=abs(fract((p.z-20.)/7.3333+.5)-.5)*7.3333;
   float post=1.-smoothstep(.54,1.88,gap);
   float nearPier=exp(-.155*abs(x-4.55));
   water*=1.-(.43+.16*post)*span;
   water=mix(water,ink,.39*nearPier*post);
   float wick=exp(-2.3*abs(gap+1.3*swell.x))*nearPier*smoothstep(4.65,5.7,x);
   water+=vec3(1.,.584,.238)*wick*(.2+smoothstep(.45,.71,wave))*(.83+.32*night);
  }
  float sunPath=mix(spec,exp(-26.*abs(v.x+.61))*smoothstep(.0,.4,v.z),dawn);
  water+=mix(vec3(1.,.682,.332),vec3(.41,.537,.76),night)*sunPath*(.28+wave);
  water+=mix(vec3(.611,.567,.46),vec3(.244,.571,.79),night)*
    smoothstep(.79-.128*sunPath,.881,wave+.084*(sparkle-.5))*(1.-smoothstep(23.,82.,dist));
  col=mix(water,mist,.85*smoothstep(42.,115.,dist));
 }
 gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`
}));
lake.rotation.x=-PI/2; lake.position.y=-6;scene.add(lake);
lake.onBeforeRender=()=>{lake.material.uniforms.campusWater.value=active===campus&&!!lake.material.uniforms.facade.value};
function dust(num,wide,h,color,size) {
 const pts=[];
 for(let i=0;i<num;i++)pts.push(rand(-wide,wide),rand(-1,h),rand(-42,50));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const specks=new T.Points(geo,new T.PointsMaterial({map:halo,color,size,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 scene.add(specks);return specks
}
const motes=dust(1300,37,15,0xffd072,.32),fireflies=dust(560,14,8,0xffeda4,.17);

