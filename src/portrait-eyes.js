'use strict';
// Shape each face before skinning. Coordinates are thousandths of the model's
// bind height. Artwork and catchlights follow the same points at both LODs.
const installCompanionPortrait=(()=>{
 const edges=`
 // Signed distances are in their own local units. Filter to one pixel at
 // the current zoom, on both high-DPI and narrow displays.
 float ink(float d){
  float w=clamp(.62*fwidth(d),.48,6.);
  return 1.-smoothstep(-w,w,d);
 }
 float oval(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
 float softUnion(float a,float b,float k){
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
 }
 `;
 const faces={
  // Local axes follow the fox's tilted head. The clip drives the two lids independently.
  BlueFox:{
   frame:`
   uniform vec2 foxOpen;
   uniform float foxWake;
   vec2 petFox(vec3 p,float s){
     vec2 d=p.xy-vec2(-180.+122.5*s,631.-16.5*s);
     return vec2(s*(d.x-.134*d.y),d.y+.134*d.x);
   }
   `,
   normals:`
   if(p.z>88.&&p.y>515.){
    float s=sign(p.x+180.);
    vec2 q=petFox(p,s);
    float shut=1.-mix(foxOpen.x,foxOpen.y,step(0.,s));
    float mask=1.-smoothstep(1.06,1.5,length(q/vec2(53.,62.)));
    vec3 skin=normalize(vec3((p.x+180.)*.0035,(p.y-582.)*.0039,1.));
    vec3 iris=normalize(vec3(s*(.23+q.x*.009),q.y*.009+.08,1.));
    objectNormal=normalize(mix(objectNormal,mix(iris,skin,shut),mask*(.79+.21*shut)));
   }
   if(p.z>90.&&p.z<229.&&p.y>460.){
    vec2 muzzle=(p.xy-vec2(-195.,530.))/vec2(46.,43.);
    vec3 fur=normalize(vec3(muzzle.x*.22,-.08,1.));
    objectNormal=normalize(mix(objectNormal,fur,
      (1.-foxWake)*(1.-smoothstep(1.,1.45,length(muzzle)))));
   }
   `,
   surface:`
   if(p.z>88.&&p.y>515.){
    float s=sign(p.x+180.);
    vec2 q=petFox(p,s);
    float shut=1.-mix(foxOpen.x,foxOpen.y,step(0.,s));
    float k=1.-smoothstep(1.01,1.36,length(q/vec2(51.,60.)));
    float furZ=174.-.31*q.x-.26*q.y+.0008*q.y*q.y-.0015*q.x*q.x;
    float bulb=furZ+14.*max(0.,1.-dot(q/vec2(57.,64.),q/vec2(57.,64.)));
    transformed.z=mix(position.z,.001*mix(bulb,furZ,shut),k);
   }
   // Bring the tongue and mouth cavity up to the surrounding muzzle while
   // asleep. Keep the raised upper lip and nose clear of that surface.
   if(p.z>98.&&p.z<226.&&p.y>466.){
    vec2 d=p.xy-vec2(-195.,523.);
    float hush=(1.-smoothstep(.117,.92,foxWake))*(1.-smoothstep(.95,1.3,length(d/vec2(44.,42.))));
    float muzzle=222.-.0013*d.x*d.x-.001*d.y*d.y;
    transformed.z=mix(transformed.z,.001*muzzle,hush);
   }
   `,
   paint:`
   if(p.z>89.&&p.y>517.){
    float s=sign(p.x+180.);
    vec2 q=petFox(p,s);
    float op=mix(foxOpen.x,foxOpen.y,step(0.,s));
    float zone=1.-smoothstep(1.05,1.28,length(q/vec2(50.,60.)));
    vec3 fur=mix(vec3(.98,.263,.031),vec3(.959,.218,.023),step(0.,s));
    fur.g+=.00061*q.y-.00031*q.x;
    float cheek=-49.+.0031*q.x*q.x;
    fur=mix(fur,vec3(.987,.764,.485),1.-smoothstep(cheek-3.,cheek+3.,q.y));
    float x=q.x/49.3;
    float arc=-7.+14.*x*x;
    float y=q.y-arc*(1.-op);
    float radial=oval(q,vec2(49.3,59.4));
    // Two lids sweep across a fixed pupil and catchlight, meeting in
    // a single tapered arc. No reflected speck survives outside the slit.
    float lid=abs(y)-61.*op*sqrt(max(0.,1.-.97*x*x));
    lid=max(lid,abs(q.x)-49.3);
    float shape=max(radial,lid);
    float lens=ink(shape)*smoothstep(.012,.108,op);
    vec3 brown=mix(vec3(.056,.011,.004),vec3(.235,.048,.013),smoothstep(1.,45.,-q.y));
    brown=mix(brown,vec3(.054,.009,.004),smoothstep(-14.,.1,radial));
    vec2 lightUV=q-vec2(s*8.5,26.);
    brown=mix(brown,vec3(1.,.883,.703),ink(length(lightUV)-12.4));
    float lash=ink(abs(y)-(4.5-3.4*x*x))*(1.-smoothstep(.84,1.02,abs(x)))*(1.-smoothstep(.038,.195,op));
    vec3 eye=mix(mix(fur,brown,lens),vec3(.068,.012,.004),lash);
    diffuseColor.rgb=mix(diffuseColor.rgb,eye,zone);
   }
   // An ordinary blink leaves the smile alone. Only sleep hides the tongue.
   if(p.z>98.&&p.z<230.&&p.y>468.){
    vec2 mouth=(p.xy-vec2(-195.,523.))/vec2(44.,42.);
    float hush=(1.-smoothstep(.117,.92,foxWake))*(1.-smoothstep(.9,1.28,length(mouth)));
    vec3 fur=mix(vec3(.949,.684,.427),vec3(.979,.742,.456),smoothstep(-1.,.5,mouth.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,fur,hush*(1.-smoothstep(218.,230.,p.z)));
   }
   `
  },
  // Both the raised nose and the tongue share a surface with Caramel's cheeks.
  Caramel:{
   frame:`
   uniform float chefClose;
   vec2 petChef(vec3 p,float s){
     return vec2(s*(p.x-3.5)-103.,p.y-570.);
   }
   `,
   normals:`
   if(p.z>130.&&p.y>446.){
    float s=sign(p.x-3.5);
    vec2 q=petChef(p,s);
    float mask=1.-smoothstep(.96,1.3,length(q/vec2(59.,59.)));
    vec3 skin=normalize(vec3((p.x-3.5)*.0028,(p.y-537.)*.004,1.));
    vec3 iris=normalize(vec3(s*(.07+q.x*.010),q.y*.010+.06,1.));
    objectNormal=normalize(mix(objectNormal,mix(iris,skin,chefClose),mask*(.78+.22*chefClose)));
    float smile=1.-smoothstep(.91,1.17,length((p.xy-vec2(7.,508.))/vec2(67.,55.)));
    objectNormal=normalize(mix(objectNormal,normalize(vec3((p.x-7.)*.004,(p.y-516.)*.005,1.)),.95*smile));
   }
   `,
   surface:`
   if(p.z>130.&&p.y>485.){
    float s=sign(p.x-3.5);
    vec2 q=petChef(p,s);
    float k=1.-smoothstep(.96,1.22,length(q/vec2(60.,59.)));
    k=max(k,1.-smoothstep(.76,1.36,length((q-vec2(50.,31.))/vec2(20.,18.))));
    float furZ=205.-.175*q.x-.106*q.y-.0012*q.x*q.x+.0012*q.y*q.y;
    float bulb=furZ+10.*max(0.,1.-dot(q/57.,q/57.));
    transformed.z=mix(position.z,.001*mix(bulb,furZ,chefClose),k);
   }
   if(p.z>211.&&p.y>437.){
    vec2 d=p.xy-vec2(6.5,515.);
    float k=1.-smoothstep(.78,1.23,length((d-vec2(1.,-8.))/vec2(70.,64.)));
    vec2 n=(d-vec2(0.,26.))/vec2(34.,25.);
    vec2 m=(d-vec2(23.,-25.))/vec2(31.,28.);
    float cheek=238.-.002*d.x*d.x-.003*d.y*d.y;
    float nose=max(0.,1.-dot(n,n));
    float tongue=max(0.,1.-dot(m,m));
    transformed.z=mix(transformed.z,.001*(cheek+16.*nose+12.*tongue),k);
   }
   `,
   paint:`
   if(p.z>132.&&p.y>436.){
    float s=sign(p.x-3.5);
    vec2 q=petChef(p,s);
    float op=1.-chefClose;
    float zone=1.-smoothstep(57.,66.,length(q));
    float wing=1.-smoothstep(.84,1.26,length((q-vec2(51.,34.))/vec2(19.,15.)));
    zone=max(zone,wing);
    vec3 red=vec3(.861,.095,.002)+vec3(.00055,.00016,0.)*q.y;
    float muzzle=105.-length(q+vec2(103.,112.));
    float white=smoothstep(-2.3,2.3,max(muzzle,q.x-.79*q.y-60.));
    vec3 fur=mix(red,vec3(.976,.721,.481),white);
    vec3 cocoa=vec3(.098,.009,.004);
    float xx=q.x/55.;
    float arc=7.-20.*xx*xx;
    float y=q.y-arc*chefClose;
    float pupil=oval(q-vec2(-5.,-.9),vec2(39.3,42.));
    float globe=length(q)-54.;
    float slit=abs(y)-57.*op*sqrt(max(0.,1.-.9*xx*xx));
    vec3 iris=mix(vec3(.068,.005,.0025),vec3(.25,.025,.005),smoothstep(-7.,38.,-q.y));
    iris=mix(iris,vec3(.061,.003,.002),smoothstep(-9.,0.,pupil));
    vec2 high=q-vec2(-6.-s*9.,21.);
    iris=mix(iris,vec3(1.,.93,.79),ink(length(high)-12.));
    vec3 sclera=mix(vec3(.966,.778,.596),vec3(.67,.427,.278),smoothstep(16.,45.,q.y));
    vec3 gaze=mix(sclera,iris,ink(pupil));
    float lash=oval(q-vec2(-1.,-3.),vec2(46.5,47.));
    float outer=ink(max(globe,slit));
    float inner=ink(max(lash,slit+2.+4.*op));
    // Sweep the upper rim and outer eyelash down with the blink.
    float endY=op*29.+(1.-op)*(-10.);
    float tip=q.y-endY-.024*pow(max(0.,q.x-44.),2.);
    float flick=ink(abs(tip)-max(1.,6.8-(q.x-43.)*.24))*smoothstep(34.,44.,q.x)*(1.-smoothstep(56.,62.,q.x));
    float closed=ink(abs(y)-(5.-3.*xx*xx))*(1.-smoothstep(.79,.98,abs(xx)));
    float lid=max(max(outer,flick*op),closed*(1.-smoothstep(.06,.22,op)));
    vec3 eye=mix(mix(fur,cocoa,lid),gaze,inner*smoothstep(.05,.14,op));
    diffuseColor.rgb=mix(diffuseColor.rgb,eye,zone);
    vec2 d=p.xy-vec2(6.5,515.);
    if(abs(d.x)<72.&&abs(d.y)<71.&&p.z>211.){
     float face=1.-smoothstep(.89,1.09,length((d-vec2(1.,-8.))/vec2(69.,61.)));
     vec3 cream=mix(vec3(.85,.505,.294),vec3(.983,.749,.493),smoothstep(-65.,2.,d.y));
     float xx2=abs(d.x)-25.;
     float cheekY=.0183*xx2*xx2-11.;
     float cheeks=length(vec2(max(abs(d.x)-51.,0.),d.y-min(1.,cheekY)))-3.7;
     vec2 m=d-vec2(9.,-21.);
     float smile=max(oval(m,vec2(39.,34.)),d.y-cheekY);
     vec3 interior=mix(vec3(.039,.002,.001),vec3(.249,.012,.002),smoothstep(4.,41.,-d.y));
     cream=mix(cream,interior,ink(smile));
     cream=mix(cream,vec3(.11,.011,.003),ink(cheeks));
     float tongue=softUnion(oval(d-vec2(27.,-24.),vec2(21.,22.)),oval(d-vec2(7.,-38.),vec2(21.,13.)),8.);
     vec3 berry=mix(vec3(.613,.016,.012),vec3(.989,.116,.063),smoothstep(-44.,-13.,d.y));
     berry+=vec3(.099,.061,.031)*(1.-smoothstep(1.,11.,distance(d,vec2(32.,-16.))));
     cream=mix(cream,cocoa,ink(tongue-3.2));
     cream=mix(cream,berry,ink(tongue));
     vec2 n=d-vec2(0.,26.);
     float nose=oval(n,vec2(max(21.,30.+n.y*.27),21.));
     vec3 truffle=mix(vec3(.065,.005,.003),vec3(.231,.031,.018),smoothstep(-10.,14.,n.y));
     truffle+=vec3(.177,.072,.034)*(1.-smoothstep(.13,1.,length((n-vec2(-7.,9.))/vec2(18.,6.))));
     cream=mix(cream,truffle,ink(nose));
     cream=mix(cream,cocoa,ink(max(abs(d.x)-2.7,abs(d.y-3.)-4.)));
     diffuseColor.rgb=mix(diffuseColor.rgb,cream,face);
    }
   }
   `
  },
  // Each recessed socket has its own tangent frame and iris dome.
  DawnMother:{
   frame:`
   vec2 petDawn(vec3 p,float s){
     if(s<0.){
      vec3 v=p-vec3(-105.3,686.7,263.7);
      return vec2(dot(v,vec3(-.76,.17,-.627))+6.,dot(v,vec3(.19,.982,.03))-1.);
     }
     vec3 v=p-vec3(36.67,659.33,303.2);
     return vec2(dot(v,vec3(.951,-.196,-.245)),dot(v,vec3(.207,.978,.019)));
   }
   `,
   normals:`
   if(p.z>196.&&p.y>595.){
    float s=sign(p.x+30.);
    vec2 q=petDawn(p,s);
    float mask=1.-smoothstep(.88,1.35,length((q-vec2(9.,2.))/vec2(47.,34.)));
    vec3 eye=normalize(vec3(s<0.?-.64:.25,-.1,1.)+vec3(s*q.x,q.y,0.)*.009);
    objectNormal=normalize(mix(objectNormal,eye,mask*.85));
   }
   `,
   surface:`
   if(p.z>196.&&p.y>595.){
    float s=sign(p.x+30.);
    vec2 q=petDawn(p,s);
    vec3 normalEye=s<0.?vec3(-.620814,.09633,.77862):vec3(.235886,-.068784,.97065);
    vec3 origin=s<0.?vec3(-105.3,686.7,263.7):vec3(36.67,659.33,303.2);
    float h=dot(p-origin,normalEye);
    float dome=10.+1.85*s+.245*q.y-.0017*(q.x-6.)*(q.x-6.)+.0015*q.y*q.y;
    float k=1.-smoothstep(.83,1.48,length((q-vec2(9.,4.))/vec2(49.,36.)));
    k*=1.-smoothstep(27.,39.,abs(h));
    transformed.xyz+=.001*normalEye*(dome-h)*k;
   }
   `,
   paint:`
   if(p.z>197.&&p.y>590.&&p.y<761.){
    float s=sign(p.x+30.);
    vec2 q=petDawn(p,s);
    float x=q.x;
    float lower=-25.8+.009*(x+9.)*(x+9.);
    float upper=24.-.017*pow(max(0.,15.-x),2.)-.0061*pow(max(0.,x-19.),2.);
    float rim=max(q.y-upper,lower-q.y);
    float center=oval(q-vec2(3.,-1.),vec2(25.5,27.));
    vec3 amber=mix(vec3(.119,.041,.006),vec3(1.,.475,.043),smoothstep(12.,42.,17.-q.y));
    amber=mix(amber,vec3(.134,.049,.007),smoothstep(-5.2,-.25,center));
    float pupil=oval(q-vec2(1.8,4.),vec2(14.3,18.5));
    amber=mix(amber,vec3(.052,.017,.004),ink(pupil));
    float glow=length(q-vec2(3.-s*6.,7.));
    amber=mix(amber,vec3(1.,.946,.727),ink(glow-5.2));
    vec3 cream=mix(vec3(.99,.83,.604),vec3(.411,.222,.087),smoothstep(-17.,19.,q.y));
    vec3 gaze=mix(cream,amber,ink(center));
    float mask=1.-smoothstep(0.,6.,rim);
    vec3 skin=mix(vec3(.946,.561,.32),vec3(.96,.816,.554),smoothstep(-30.,0.,q.y));
    float wash=1.-smoothstep(.92,1.39,length((q-vec2(8.,6.))/vec2(46.,37.)));
    vec3 paint=mix(mix(diffuseColor.rgb,skin,wash*.91),gaze,mask);
    paint=mix(paint,vec3(.34,.144,.043),ink(abs(q.y-lower)-.82)*smoothstep(-26.,-17.,x)*(1.-smoothstep(36.,48.,x)));
    float t=clamp((x-36.)/25.,0.,1.);
    float arch=upper+2.5+16.*t*t;
    float line=abs(q.y-arch)-mix(3.1,5.8,smoothstep(-21.,6.,x))*(1.-t*t);
    paint=mix(paint,vec3(.068,.022,.005),ink(line)*smoothstep(-33.,-16.,x)*(1.-smoothstep(57.,62.,x)));
    diffuseColor.rgb=paint;
   }
   `
  }
 };
 // Called by mountCompanion once per instance. The GLB material is shared
 // by the loader, so isolate the uniforms and retain the normal night light.
 return function install(model,key,uniforms={}){
  const mesh=model.getObjectByProperty('isSkinnedMesh',true);
  const source=mesh.material,mat=source.clone();
  const {frame,normals,surface,paint}=faces[key];
  const shared='varying vec3 petRest;\n'+frame;
  mat.customProgramCacheKey=()=>source.customProgramCacheKey()+'-portrait-'+key;
  mat.onBeforeCompile=(shader,gl)=>{
   source.onBeforeCompile(shader,gl);
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader=shared+shader.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vec3 p=position*1000.;\n'+normals)
    .replace('#include <begin_vertex>','#include <begin_vertex>\n petRest=p;\n'+surface);
   shader.fragmentShader=shared+edges+shader.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n vec3 p=petRest;\n'+paint)
  };
  mesh.material=mat
 }
})();
