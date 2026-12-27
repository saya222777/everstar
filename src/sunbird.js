'use strict';
// Both rigs use the same talon origin, +Z heading and world-space wing tips.
// Only build one when entering the temple. ?sunbird=classic displays the
// original sculpture without touching any saved journey.
function buildSunbird(parent){
 const classic=typeof location!=='undefined'&&
  new URLSearchParams(location.search).get('sunbird')==='classic';
 if(!classic&&typeof makeSolarFalcon==='function'){
  const {root,pose,tip}=makeSolarFalcon();
  root.name='太陽神鳥';root.userData.sunbird='tripo';
  parent.add(root);
  return {root,animate:pose,tip}
 }
 return buildClassicSunbird(parent)
}

// The four longer indices advance one division per beat, with a short dwell.
function sunbirdDialAngle(ticks){
 const step=Math.floor(ticks);
 return -(step+T.MathUtils.smoothstep(ticks-step,0,.364))*Math.PI/10
}
function buildClassicSunbird(parent){
 const root=new T.Group();
 root.name='太陽神鳥';root.userData.sunbird='classic';parent.add(root);
 return carveSunbird(root,false)
}

// Both birds use the same enamel, raised star and twenty moving indices.
// On the textured bird build only this small assembly, in its own bind space.
function carveSunbird(root,dialOnly){
 const {sin,cos,abs,pow}=Math,{lerp,smoothstep}=T.MathUtils;
 const positions=[],colors=[],finish=[],vanes=[],indices=[],bones=[],skin=[],weights=[];
 const ink=0x12203d,night=0x132d51,lapis=0x165081,jade=0x188486,pool=0x49c3b9;
 const ruby=0xb1272b,flame=0xf06a24,amber=0xffab30,butter=0xffdc79,ivory=0xfff1cd;
 const copper=0xa55528,gold=0xe69838,sunlit=0xffdd82;
 const mix=(a,b,f)=>tint(a).clone().lerp(tint(b),clamp(f,0,1));
 function gradient(ramp,t){
  const a=(ramp.length-1)*clamp(t,0,1),i=Math.min(ramp.length-2,Math.floor(a));
  return mix(ramp[i],ramp[i+1],a-i)
 }
 function bone(parent,name,x,y,z){
  const j=new T.Bone();j.name=name;j.position.set(x,y,z);
  j.userData.pivot=j.position.clone();j.userData.index=bones.length;
  if(parent)j.position.sub(parent.userData.pivot);
  (parent||root).add(j);bones.push(j);
  return j
 }
 // Each surface accepts either a rigid bone or a continuous envelope
 // returning two bones and the influence of the second.
 function surface(n,m,bind,sample,closed=false){
  const first=positions.length/3,stride=closed?n:n+1;
  for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
   const [p,rgb,metal=0,light=0,lateral=0,axial=-1]=sample(i/n,j/m,i,j);
   const c=tint(rgb);
   positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);finish.push(metal,light);vanes.push(lateral,axial);
   const [a,b,f]=typeof bind==='function'?bind(p,j/m):[bind,bind,0],k=Math.round(255*f);
   skin.push(a.userData.index,b.userData.index,0,0);weights.push(255-k,k,0,0);
   if(j<m&&i<n){
    const l=first+j*stride+i,r=first+j*stride+(i+1)%stride;
    indices.push(l,r,l+stride,r,r+stride,l+stride)
   }
  }
 }
 function frame(normal){
  const k=normal.clone().normalize();
  const x=V().crossVectors(abs(k.y)>.97?V(0,0,-1):V(0,1,0),k).normalize();
  return [x,V().crossVectors(k,x),k]
 }
 function lens(bind,p,w,h,d,col,normal=V(0,0,1),metal=1,light=0,n=12,m=7){
  const [x,y,z]=frame(normal);
  surface(n,m,bind,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5);
   return [p.clone().addScaledVector(x,w*sin(a)*cos(b)).addScaledVector(y,h*sin(b))
    .addScaledVector(z,d*cos(a)*cos(b)),col,metal,light]
  },true)
 }
 // Surfaces of revolution for rings, bezels, clocks and jewels.
 function bezel(bind,p,normal,profile,n=32){
  const [x,y,z]=frame(normal);
  surface(n,profile.length-1,bind,(u,v,i,j)=>{
   const [r,d,col,light=0,metal=1]=profile[j],a=TAU*u;
   return [p.clone().addScaledVector(x,r*sin(a)).addScaledVector(y,r*cos(a)).addScaledVector(z,d),col,metal,light]
  },true)
 }
 function star(bind,p,normal,r,col,depth,glow=0){
  const [x,y,z]=frame(normal);
  surface(8,1,bind,(u,v,i)=>{
   const a=TAU*u,w=(i%2?.27:1)*r*(1-v);
   return [p.clone().addScaledVector(x,w*sin(a)).addScaledVector(y,w*cos(a)).addScaledVector(z,v*depth),
    i%2?mix(copper,col,.68):col,1,glow]
  },true)
 }
 // A tapered, swept cross-section. The guide controls its width axis.
 function sweep(bind,pts,widths,guide,shades,metal=1,n=8,steps=10){
  const curve=new T.CatmullRomCurve3(pts),k=widths.length-1;
  let p,x,y,r,d;
  surface(n,steps,bind,(u,t,i)=>{
   if(i===0){
    p=curve.getPoint(t);
    const tangent=curve.getTangent(t),a=Math.min(Math.floor(t*k),k-1);
    y=V().crossVectors(tangent,guide).normalize();x=V().crossVectors(y,tangent);
    r=lerp(widths[a][0],widths[a+1][0],t*k-a);
    d=lerp(widths[a][1],widths[a+1][1],t*k-a)
   }
   const a=u*TAU;
   return [p.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,d*sin(a)),
    gradient(shades,t).multiplyScalar(.857+.143*cos(2*a+.11)),metal]
  },true)
 }
 function clockwork(body,clock){
  const forward=V(0,0,1);
  const brooch=clock.userData.pivot;
  const skirt=dialOnly?[[.465,-.172,copper],[.498,-.091,copper],[.489,-.057,gold]]:[[.433,-.171,copper]];
  bezel(body,brooch,forward,[[.01,-.191,copper],...skirt,[.475,0,copper],
   [.461,.036,sunlit],[.426,.043,gold],[.403,.049,copper],[.398,.05,lapis],
   [.292,.057,ink],[.281,.071,sunlit],[.254,.076,gold],[.244,.068,flame,.15],
   [.183,.101,amber,.38],[.001,.127,butter,.44]],42);
  // Faceted indices with closed ends, visible from either side as the
  // chest tilts. The long hands have a wider shoulder above the blue band.
  const short=[[.295,.017,.014],[.381,.024,.021],[.389,.019,.014]];
  const long=[[.295,.016,.014],[.395,.029,.024],[.512,.002,.004]];
  for(let j=0;j<20;j++){
   const a=TAU*j/20,profile=j%5===0?long:short,first=positions.length/3;
   surface(6,2,clock,(u,t,i,k)=>{
    const [r,w,d]=profile[k],s=w*cos(TAU*u);
    return [brooch.clone().add(V(r*sin(a)+s*cos(a),r*cos(a)-s*sin(a),.071-d*sin(TAU*u))),
     mix(gold,sunlit,t),1]
   },true);
   const end=first+12;
   for(let i=1;i<5;i++)indices.push(first,first+i+1,first+i,end,end+i,end+i+1)
  }
  star(body,brooch.clone().add(V(0,0,.123)),forward,.231,0xc77524,.102,.12);
 }
 function bindInlay(name){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('brush',new T.Int8BufferAttribute(vanes.map(a=>Math.round(a*127)),2,true));
  g.setAttribute('color',dialOnly?new T.Float32BufferAttribute(colors,3):packedChannel(colors,false));
  g.setAttribute('polish',new T.Uint8BufferAttribute(finish.map(a=>Math.round(255*a)),2,true));
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(skin,4));
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
  g.setIndex(indices);g.computeVertexNormals();
  if(!dialOnly)g.setAttribute('normal',packedChannel(g.attributes.normal.array,true));
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // A satin edge on the feathers, a tight highlight on gold and a warm
  // translucent edge on the long orange primaries. No transparency sort.
  material.customProgramCacheKey=()=> 'sunbird-inlay';
  material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 polish,brush; varying vec2 finish,fletch;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','finish=polish;fletch=brush;\n#include <begin_vertex>');
   shader.fragmentShader='varying vec2 finish,fletch;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
     vec3 viewDir=normalize(vViewPosition);
     float rim=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);
     float gleam=pow(max(dot(normal,normalize(viewDir+vec3(-.31,.75,.81))),0.),25.);
     vec3 base=diffuseColor.rgb;
     if(fletch.y>=0.){
      float u=abs(fletch.x),f=fletch.y;
      float foil=smoothstep(.882,.995,u);
      float vane=sin(f*26.-u*(4.+f*2.)-.771*fletch.x);
      base*=1.+vane*.059;
      base=mix(base,vec3(.98,.632,.21)*(.32+.69*f),foil*.76);
      outgoingLight=mix(outgoingLight,base,.24+.37*foil);
     }
     outgoingLight=outgoingLight*.71+base*.34;
     outgoingLight=mix(outgoingLight,base*1.37,finish.y);
     outgoingLight+=mix(vec3(.022,.041,.067),vec3(.235,.139,.058),finish.x)*rim;
     outgoingLight+=(.032+.42*finish.x)*gleam*mix(vec3(1.),base,.43);
     #include <opaque_fragment>`)
  };
  const bird=new T.SkinnedMesh(g,material);bird.name=name;
  root.add(bird);root.updateMatrixWorld(true);bird.bind(new T.Skeleton(bones));
  return bird
 }
 if(dialOnly){
  const base=bone(null,'日晷底座',0,0,0),clock=bone(base,'日晷時針',0,0,0);
  clockwork(base,clock);
  const mesh=bindInlay('日晷');
  mesh.boundingSphere=new T.Sphere(V(),.55);
  return {root,mesh,clock,angle:sunbirdDialAngle}
 }

 // Full resting sculpture, +Z toward the beak, origin between the talons.
 const sides=[-1,1];
 const body=bone(null,'胸骨',0,2.36,0),neck=bone(body,'頸椎',0,3.22,.191);
 const head=bone(neck,'隼首',0,3.84,.355),jaw=bone(head,'下喙',0,3.904,.886);
 const clock=bone(body,'日晷時針',0,2.529,1.251),crown=bone(head,'日輪刻度',0,5.191,.133);
 const blue=[ink,night,0x164369,0x11677f,0x30a5a0,0xe1be72],
  fire=[0x9e392b,0xce4124,0xf06420,0xfc8c22,0xffb42f,0xffdf6e],
  brass=[0x84351d,0xb05b26,0xe69132,0xffce69,0xffeb9d],
  deep=[ink,0x132f56,0x184374,0x235785,0x2e8083];
 // Convex vanes. Gold leaf edges and a burnished centre vein are narrow
 // strips of the same surface, never floating above the feather.
 function vane(bind,points,w,normal,ramp,detail=8,arc=.18,tip=.23){
  const curve=new T.CatmullRomCurve3(points);
  const cuts=detail>9?[-1,-.948,-.72,-.06,0,.08,.69,.948,1]:[-1,-.895,-.07,.045,.898,1];
  let p,x,y,width,lift;
  const start=positions.length/3;
  surface(cuts.length-1,detail,bind,(u,t,i,j)=>{
   if(!i){
    p=curve.getPoint(t);
    const tangent=curve.getTangent(t);
    x=V().crossVectors(tangent,normal).normalize();y=V().crossVectors(x,tangent);
    width=w*(.008+pow(sin(PI*t),.549)*(1.09-tip*t));
    lift=width*arc
   }
   const a=cuts[i],b=abs(a),ridge=a===0?width*.036:0;
   const hue=gradient(ramp,t-.106*b+.014*a);
   hue.multiplyScalar((a<0?.86:1)*(1-.14*b));
   if(!a)hue.lerp(tint(sunlit),.22);
   const trim=b>.99;
   return [p.clone().addScaledVector(x,a*width).addScaledVector(y,lift*(1-a*a)+ridge),
    trim?mix(copper,sunlit,t*1.24):hue,trim||ramp===brass?1:.14,
    ramp===fire?pow(t,3)*.63:ramp===brass?.13:0,a,t]
  });
  return start+cuts.length*detail+Math.floor(cuts.length/2)
 }

 // A single section loft runs from the rump through the breast and throat
 // to the crown. Secondary surfaces sample this loft to follow its outline.
 // height, sagittal centre, half width, half depth
 const stations=[[1.148,-.39,.008,.014],[1.23,-.346,.39,.444],[1.495,-.271,.713,.756],
  [1.91,-.162,.919,.954],[2.294,-.068,1.017,1.057],[2.629,.035,1.024,1.013],
  [2.872,.086,.938,.931],[3.041,.123,.798,.835],[3.276,.164,.682,.747],
  [3.461,.206,.631,.69],[3.668,.265,.617,.667],[3.854,.316,.659,.648],
  [4.021,.334,.693,.651],[4.157,.325,.693,.654],[4.334,.291,.633,.601],
  [4.477,.246,.479,.468],[4.592,.215,.257,.264],[4.624,.21,.001,.001]];
 function torso(p){
  return p.y<3.38?[body,neck,smoothstep(p.y,2.88,3.38)]:[neck,head,smoothstep(p.y,3.38,3.723)]
 }
 function shell(y,a,r=0){
  let i=1;while(i<stations.length-1&&stations[i][0]<y)i++;
  const l=stations[i-1],h=stations[i],f=clamp((y-l[0])/(h[0]-l[0]),0,1);
  return V((lerp(l[2],h[2],f)+r)*sin(a),y,lerp(l[1],h[1],f)+(lerp(l[3],h[3],f)+r)*cos(a))
 }
 surface(52,stations.length-1,torso,(u,t,i,j)=>{
  const a=(u-.5)*TAU,y=stations[j][0],p=shell(y,a);
  const light=1-smoothstep(abs(a),.72,1.237);
  const neckTone=smoothstep(y,2.931,3.32)*(1-smoothstep(y,3.744-.142*abs(a),3.986-.173*abs(a)));
  const feathers=mix(ink,0x1b6480,smoothstep(y,1.13,3.54));
  feathers.lerp(tint(0x102747),smoothstep(y,3.7,3.91)).lerp(tint(jade),smoothstep(y,4.122,4.57));
  return [p,feathers.lerp(mix(0xd99455,ivory,.39+.61*light),light*neckTone),.06]
 },true);
 // Long overlapping mantle feathers follow the curvature of the torso.
 function coat(a,h,length,w,shade,lift){
  const dir=V(sin(a),0,cos(a));
  vane(torso,[shell(h,a,.006),shell(h-.24*length,a,lift*.91),shell(h-.69*length,a,lift),
   shell(h-length,a,shade===fire?.196:.058)],w,dir,shade,8,.25,.05)
 }
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  coat(a,2.417,1.079-.169*cos(a),.256,i%2?blue:deep,.119);
  coat(a+.198,2.691,.914-.081*cos(a),.263,blue,.116);
  coat(a,2.819,.77-.072*cos(a),.217,cos(a)>.21?fire:i%3?blue:brass,.158)
 }
 // Egyptian broad collar, with inlays following the slope of the neck.
 const collar=[[2.727,.186,copper],[2.741,.19,sunlit],[2.772,.181,lapis],[2.829,.173,night],[2.852,.15,gold],[2.835,.112,sunlit],[2.882,.117,gold],[2.902,.113,ivory],
  [2.94,.096,ivory],[2.961,.089,copper],[2.987,.079,ruby],[3.054,.065,0xd54132],
  [3.081,.069,sunlit],[3.102,.066,gold],[3.119,.054,pool],[3.222,.057,jade],
  [3.244,.065,lapis],[3.268,.07,sunlit],[3.288,.057,gold],[3.31,.012,copper]];
 surface(40,collar.length-1,torso,(u,v,i,j)=>{
  const [h,r,col]=collar[j];
  return [shell(h,u*TAU,r),col,.72]
 },true);
 for(let i=0;i<24;i++){
  const a=TAU*i/24;
  lens(torso,shell(3.02,a,.082),.039,.059,.039,gold,V(sin(a),.6,cos(a)),1,.11,7,4);
  lens(torso,shell(3.182,a,.069),.017,.054,.028,sunlit,V(sin(a),.6,cos(a)),1,.1,6,3)
 }
 const forward=V(0,0,1),side=V(1,0,0),top=V(0,1,0);
 clockwork(body,clock);

 // The almond of each eye sits inside a lapis mask. Eyelids compress
 // around a brow pivot; the ochre cheek markings remain on the skull.
 const eyes=sides.map(s=>{
  const anchor=shell(4.052,s*.72,.002),normal=V(.642*s,.037,.766).normalize();
  const eye=bone(head,'琥珀眼'+s,...anchor.toArray());
  const [x,y]=frame(normal);
  function relief(u,v,w){return anchor.clone().addScaledVector(x,u*s).addScaledVector(y,v).addScaledVector(normal,w)}
  // Swept eye socket and soft ivory lid margin.
  surface(26,5,eye,(u,t)=>{
   const a=TAU*u,r=t*.995;
   return [relief(.256*cos(a)*r,.181*sin(a)*r*(1-.24*abs(cos(a)))+.033*cos(a)*r,.071-.087*r*r),
    t>.88?ink:t>.72?0xdba36e:ivory,0]
  },true);
  const p=relief(-.048,.006,.022);
  bezel(eye,p,normal,[[.163,0,ink],[.151,.026,ink],[.131,.037,0x73361e],[.12,.043,amber,.23],
   [.092,.063,0xffc54d,.14],[.085,.069,0x3c2230],[.067,.073,0x191328],[.002,.077,0x171426]],24);
  lens(eye,relief(-.062*s-.048,.055,.102),.028,.028,.008,ivory,normal,.3,.77);
  lens(eye,relief(.023*s-.047,-.052,.095),.012,.012,.006,0xffb34d,normal,.18,.75,8,4);
  const out=V(s*.77,.024,.64);
  sweep(head,[shell(4.151,s*.538,.058),shell(4.205,s*.828,.074),
   shell(4.164,s*1.026,.051),shell(4.137,s*1.234,.036)],
   [[.018,.031],[.031,.024],[.033,.019],[.004,.003]],top,[ink,night,ink],.21,6,7);
  sweep(head,[shell(3.947,s*.586,.034),shell(3.877,s*.754,.038),
   shell(3.824,s*.907,.057),shell(3.729,s*.985,.061)],
   [[.019,.024],[.029,.013],[.017,.013],[.005,.003]],top,[ink,night,lapis],.28,6,7);
  const brow=[[4.11,.062],[4.237,.41],[4.253,.793],[4.197,1.168],[4.116,1.622],[3.958,2.138]];
  sweep(head,brow.map(([h,a])=>shell(h,s*a,.093)),[[.055,.058],[.082,.065],[.073,.056],[.047,.045],[.039,.04],[.005,.008]],
    top,[copper,sunlit,gold,sunlit,gold],1,9,18);
  vane(torso,[shell(4.252,s*.944,.017),shell(4.028,s*1.202,.082),shell(3.615,s*1.292,.13),shell(3.22,s*1.693,.11)],
   .171,out,[lapis,jade,jade,lapis],10,.19,.02);
  vane(torso,[shell(3.921,s*.49,.006),shell(3.77,s*.726,.05),shell(3.703,s*.927,.05),shell(3.482,s*.956,.045)],
   .127,out,[0xfceaca,0xf6c990,0xb26831],8,.11,.52);
  for(let j=0;j<3;j++){
   vane(head,[shell(4.351-j*.057,s*1.142,.027),V(s*.69,4.375-j*.068,.212),
    V(s*(.796-j*.036),4.482-j*.148,-.278),V(s*(.952-j*.041),4.762-j*.189,-.538-j*.108)],
    .124,out,brass,10,.32,.54)
  }
  return eye
 });
 // An enveloping striped headdress, fitted flush to the back of the head.
 for(let i=-3;i<=3;i++){
  const a=PI+i*.387;
  vane(torso,[shell(4.53,a,.004),shell(4.196,a,.069),shell(3.596,a,.131),
   shell(3.18-.14*cos(i),a,.111)],.174,V(sin(a),0,cos(a)),i%2?blue:deep,10,.234,.1)
 }
 const jewel=V(0,.582,.813);
 bezel(head,shell(4.329,0,.074),jewel,[[.17,-.043,copper],[.158,.014,gold],[.133,.031,sunlit],[.119,.024,ruby],
  [.106,.044,0xbe2927],[.073,.065,0xf14b30],[.006,.079,0xff8762]],20);
 // Both jaws follow curved axes through the hook, including the dark keratin tip.
 sweep(jaw,[V(0,3.913,.817),V(0,3.89,1.035),V(0,3.832,1.184)],
  [[.197,.055],[.169,.074],[.003,.013]],side,[copper,gold,sunlit,copper],.58,14,9);
 sweep(head,[V(0,4.054,.851),V(0,4.011,1.024),V(0,3.959,1.157),V(0,3.851,1.263),V(0,3.733,1.268)],
  [[.232,.124],[.213,.138],[.153,.099],[.079,.047],[.005,.002]],side,
  [gold,sunlit,0xffc14f,gold,copper,0x51202a],.62,16,14);
 for(const s of sides){
  lens(head,V(s*.191,4.055,1.072),.03,.022,.016,0x602822,V(.85*s,.21,.441),.24);
  sweep(head,[shell(4.023,s*.55,.021),V(.139*s,3.921,1.069),V(.072*s,3.828,1.209)],
   [[.006,.009],[.016,.012],[.007,.006]],top,[0x8d4723,ink,copper],.26,5,7)
 }
 const centre=crown.userData.pivot;
 for(const s of sides){
  const v=V(0,0,s);
  bezel(head,centre,v,[[.455,-.017,0x8f3621],[.461,.025,copper],[.448,.067,gold],[.422,.084,sunlit],
   [.391,.079,copper],[.378,.067,0xdc4a1e,.31],[.32,.074,flame,.42],[.309,.08,butter,.63],
   [.297,.091,amber,.68],[.197,.118,0xffbc31,.73],[.007,.134,butter,.92]],44);
  star(head,centre.clone().addScaledVector(v,.136),v,.213,0xffea7f,.038,.98)
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  lens(crown,centre.clone().add(V(.479*sin(a),.479*cos(a),0)),.047,.047,.047,gold,forward,1,.16,8,4)
 }
 star(head,centre.clone().add(V(0,.621,0)),forward,.145,gold,.068,.24);
 lens(head,V(0,4.636,.146),.133,.177,.117,gold);

 const wings=sides.map(s=>{
  const arm=bone(null,'翼根'+s,s*.93,2.822,.037);
  const wrist=bone(arm,'翼腕'+s,s*2.962,3.528,-.03);
  const finger=bone(wrist,'飛羽'+s,s*4.87,3.738,-.111);
  function span(p){
   const x=abs(p.x);
   return x<3.91?[arm,wrist,smoothstep(x,2.101,3.825)]:[wrist,finger,smoothstep(x,4.057,5.71)]
  }
  function point(x,y,z){return V(x*s,y,z)}
  // Each pinion overlaps the preceding feather by a small amount at rest.
  // The wrist fans the outer primaries into the secondaries on the upstroke.
  let tip;
  for(let j=0;j<=10;j++){
   const f=j/10,x=7.314-3.374*pow(f,1.426),y=5.374-4.184*f+.424*f*f;
   const z=.067-.021*j;
   const pin=vane(span,[point(2.491,3.364-.638*f,z),point(3.772-.599*f,3.581-1.021*f,z+.066),
     point(x*.82+.378,y-.667+.628*f,z),point(x,y,z-.054)],
    .351-.082*f,forward,fire,14,.28,.266);
   if(j===0)tip=pin
  }
  for(let i=0;i<9;i++){
   const f=i/8,x=1.417+2.179*f,y=1.745-.347*sin(PI*f*.861);
   const z=-.067+.012*i;
   vane(span,[point(x*.866,2.813+.561*f,z),point(x*.828,2.374+.33*f,z+.068),
     point(x*.93,1.803+.28*f,z),point(x+.079,y,z-.111)],.253,forward,fire,11,.237,.423)
  }
  // Both surfaces have enamel coverts: the camera travels across the back
  // on the far side of the canyon.
  for(const d of sides){
   const front=V(0,0,d),z=t=>d*t;
   for(let i=0;i<10;i++){
    const f=i/9,x=5.653-2.332*pow(f,1.357),y=4.494-2.449*f+.107*f*f;
    const h=z(.241-f*.047);
    vane(span,[point(2.687,3.398-.418*f,h),point(3.426-.357*f,3.625-.82*f,h+z(.046)),
      point(x*.844+.396,y-.436+.413*f,h),point(x,y,h-z(.04))],.269-.041*f,front,i<2?deep:blue,11,.294,.26)
   }
   for(let i=0;i<8;i++){
    const f=i/7,x=.947+1.872*f;
    vane(span,[point(x,2.971+.566*f,z(.29)),point(x+.131,2.691+.513*f,z(.316)),
      point(x+.197,2.221+.192*f,z(.276)),point(x+.374,2.068+.04*cos(f*4.17),z(.182))],.231,front,blue,9,.28,.25)
   }
   for(let i=0;i<4;i++){
    const f=i/3;
    vane(span,[point(2.787,3.557,z(.354)),point(3.16,3.663-.195*f,z(.363)),
     point(3.841-.273*f,3.812-.584*f,z(.353)),point(4.573-.782*f,4.085-1.247*f,z(.256))],
     .202,front,deep,8,.22,.276)
   }
   // Broad solar pauldrons and slender swept leading edges.
   sweep(span,[point(.844,2.855,z(.307)),point(1.667,3.201,z(.342)),point(2.834,3.621,z(.344)),
    point(4.024,3.917,z(.322)),point(5.742,4.522,z(.192))],
    [[.119,.092],[.088,.092],[.093,.086],[.048,.047],[.005,.004]],top,brass,1,8,16);
   vane(span,[point(.827,2.859,z(.329)),point(1.371,3.029,z(.447)),
    point(1.991,3.329,z(.441)),point(2.757,3.69,z(.322))],.286,front,brass,12,.351,.84);
   const gem=point(1.12,2.866,z(.456));
   bezel(arm,gem,front,[[.001,-.283,copper],[.361,-.214,copper],[.377,.026,copper],[.352,.056,gold],
     [.316,.069,sunlit],[.273,.066,copper],[.267,.073,ink],[.247,.085,0x116070],
     [.212,.127,jade],[.148,.163,0x39b8af],[.004,.187,0x87e4c6]],24);
   star(arm,gem.clone().addScaledVector(front,.189),front,.134,0x9befcb,.019,.24);
   lens(arm,gem.clone().add(point(-.125,.126,z(.151))),.038,.059,.018,butter,front,.36,.42,9,5);
   bezel(wrist,point(2.939,3.47,z(.349)),front,[[.001,-.027,copper],[.213,-.014,copper],[.201,.049,gold],
    [.154,.062,sunlit],[.145,.067,lapis],[.002,.124,night]],18)
  }
  sweep(span,[point(.687,2.832,.019),point(1.213,2.991,.029),point(2.234,3.378,-.009),point(3.154,3.699,-.016),
    point(4.154,3.937,-.032),point(5.731,4.499,-.038)],
    [[.384,.184],[.416,.171],[.344,.121],[.342,.096],[.299,.081],[.023,.022]],
    forward,[copper,gold,sunlit,gold,butter,gold],.87,12,24);
  return {s,arm,wrist,finger,tip}
 });

 const legs=sides.map(s=>{
  const hip=bone(null,'髖'+s,s*.484,1.775,-.141);
  const shin=bone(hip,'跗'+s,s*.571,.957,-.154);
  const foot=bone(shin,'爪'+s,s*.587,.211,.246);
  const talons=bone(foot,'趾'+s,s*.587,.139,.411);
  const knee=shin.userData.pivot,ankle=foot.userData.pivot,thigh=hip.userData.pivot;
  sweep(hip,[thigh,V(.527*s,1.403,-.123),knee],
    [[.26,.364],[.32,.342],[.144,.111]],side,[ink,lapis,jade],.11,14,8);
  for(let j=-2;j<=2;j++){
   const a=j*.875,dir=V(s*sin(a),0,cos(a));
   vane(hip,[thigh.clone().addScaledVector(dir,.247),
    V(.523*s,1.532,-.016).addScaledVector(dir,.384),
    V(.573*s,1.257,-.079).addScaledVector(dir,.328),
    knee.clone().addScaledVector(dir,.167)],.202,dir,j%2?deep:blue,7,.183,.33)
  }
  const axis=knee.clone().sub(ankle).normalize();
  bezel(shin,ankle,axis,[[.116,0,copper],[.136,.097,sunlit],[.149,.157,gold],[.12,.188,copper],
   [.115,.201,lapis],[.116,.321,jade],[.134,.325,butter],[.13,.349,gold],[.123,.361,lapis],
   [.128,.509,jade],[.137,.519,sunlit],[.135,.543,gold],[.125,.549,lapis],[.133,.684,jade],
   [.15,.692,gold],[.165,.77,sunlit],[.164,.844,copper]],12);
  lens(foot,ankle,.158,.136,.187,gold);
  lens(hip,knee,.174,.159,.181,gold);
  for(const a of [-.614,.008,.614,PI+.191*s]){
   const back=a>2,L=back?.426:a>.38?.554:.642;
   const toe=(f,y)=>ankle.clone().add(V(L*f*sin(a),y-.211,L*f*cos(a)));
   const guide=V(cos(a),0,-sin(a));
   const flex=p=>[foot,talons,back?0:smoothstep(p.z,.349,.509)];
   sweep(flex,[toe(.04,.166),toe(.268,.116),toe(.57,.142),toe(.743,.127)],
    [[.107,.089],[.088,.083],[.079,.079],[.059,.058]],guide,
    [copper,amber,gold,copper,amber,gold],1,7,7);
   sweep(flex,[toe(.68,.129),toe(.82,.125),toe(.941,.085),toe(1,.017)],
    [[.066,.064],[.052,.053],[.031,.03],[.001,.001]],guide,[copper,0x3c2626,0x191831,ink],.62,7,6)
  }
  return {hip,shin,foot,talons,s}
 });
 const train=[];
 for(let i=-3;i<=3;i++){
  const j=abs(i),a=i*.121,l=5.071-j*.393,z=-.607;
  const base=bone(null,'長尾'+i,0,1.633,z);
  const tip=bone(base,'尾翎'+i,1.77*sin(a),1.194,-1.76*cos(a)+z);
  const bind=p=>[base,tip,smoothstep(-p.z,1.371,3.866)];
  const pos=(f,h)=>V(l*f*sin(a),h+.058*(3-j),z-l*f*cos(a));
  vane(bind,[pos(0,1.636),pos(.35,1.18),pos(.729,1.064),pos(1,.434)],
   .426-.027*j,top,fire,14,.347,.31);
  vane(bind,[pos(0,1.833),pos(.267,1.579),pos(.472,1.399),pos(.638,1.172)],
   .311,top,j===3?brass:blue,12,.267,.27);
  train.push({i,base,tip})
 }

 const bird=bindInlay('金翎');
 bird.boundingSphere=new T.Sphere(V(0,2.5,0),9.8);
 const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffbd51,blending:T.AdditiveBlending,
  depthWrite:false,transparent:true,opacity:.56}));
 glow.name='日冕';head.add(glow);
 glow.position.copy(centre).sub(head.userData.pivot).add(V(0,0,.153));
 // Hips are planted independently of the breathing chest. Counter-rotate
 // the head to keep its gaze steady as the breast pitches forward.
 function animate(t,flight=0,gaze=0,nod=0,glide=0,dialTime=t){
  const f=smoothstep(flight,0,1),beat=t*4.451,stroke=sin(beat),breath=sin(t*1.716);
  const rise=.024*breath+.131*f-.101*f*stroke,pitch=.052+.882*f+.043*f*stroke;
  body.position.y=2.36+rise;body.rotation.x=pitch;
  const glance=.18*sin(.939*t)+.084*sin(t*2.082);
  const bow=nod*(.81+.19*cos(1.272*t));
  const look=lerp(glance,gaze+.035*sin(t*.991),nod)*(1-.751*f);
  neck.rotation.set(.026*breath-.49*pitch+.198*bow,.357*look,0);
  head.rotation.set(.035*cos(t*2.219)-.446*pitch+.217*bow,.643*look,.063*sin(t*1.262)+.084*nod);
  jaw.rotation.x=.051+.203*pow(Math.max(0,sin(2.11*t+.211)),12);
  const blink=pow(Math.max(0,cos(1.623*t+2.238+.431*sin(.711*t))),156);
  for(const eye of eyes)eye.scale.y=1-.933*blink;
  crown.rotation.z=.148*t;
  glow.scale.setScalar(1.451+.182*sin(t*3.771));
  clock.rotation.z=sunbirdDialAngle(dialTime*4.451/TAU);
  for(const {arm,wrist,finger,s} of wings){
   arm.position.y=2.822+rise;arm.position.z=.037+.316*f;
   arm.rotation.set(.127+.831*f,s*(.892-.923*f),s*(.121+.033*breath+f*(.040+.472*stroke)),'ZYX');
   wrist.rotation.set(.159-.125*f,s*(.227-.153*f+.071*f*cos(beat)),
    s*(-.252+.198*f+.194*f*sin(beat-.851)),'YXZ');
   finger.rotation.set(.049*f*sin(beat-1.491),.037*s*cos(beat-1.512)*f,
    s*(-.09+.115*f+.132*f*sin(beat-1.471)))
  }
  for(const {s,hip,shin,foot,talons} of legs){
   hip.rotation.x=f*(1.032+.102*s+.047*breath);hip.rotation.z=s*.108*f;
   shin.rotation.x=f*.802;foot.rotation.x=f*(-1.146+1.74*f*f);
   talons.rotation.x=f*(.821+.166*sin(beat))
  }
  for(const {base,tip,i} of train){
   const phase=2.681*t+.177*i,wind=.027+.079*f;
   base.position.y=1.633+rise+.412*f;
   base.rotation.set(.023+.194*f+wind*cos(phase),.059*sin(phase*.5)-.037*i*f,.014*i);
   tip.rotation.set(wind*1.371*cos(phase-.94),wind*.314*sin(phase-.924),.022*i*f)
  }
 }
 animate(0);
 function tip(sign){
  const index=wings[sign<0?0:1].tip;
  return bird.getVertexPosition(index,V()).applyMatrix4(bird.matrixWorld)
 }
 return {root,animate,tip}
}
