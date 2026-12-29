'use strict';
// Eyes, ears and little feather fans are skinned into each visitor's mesh.
// Let the outer feathers lag a beat behind the shoulder on the upstroke.
function fluffSides(rig){
 return ['.L','.R'].map((side,i)=>{
  const s=i?1:-1,ear=rig['Ear'+side],wing=rig['Wing'+side],tip=rig['Fan'+side];
  const eye=rig['Eye'+side],lid=rig['Lid'+side],rest=lid.position.y;
  function blink(f,arc){
   eye.scale.y=lid.scale.y=1-.917*f;
   lid.position.y=rest+arc*f
  }
  function beat(phase,flight,breath){
   const flap=Math.sin(phase),lag=Math.sin(phase-.76);
   wing.rotation.set(.11*flight,s*(.064*breath+.173*flight*Math.cos(phase)),
    s*(.061*breath+flight*(.403*flap-.192)));
   tip.rotation.z=s*(.033*breath+flight*(.235*lag-.074))
  }
  return {s,i,side,ear,blink,beat}
 })
}

function makeMian(){
 const {root,mesh,rig}=creatureSkin(mianData,'綿綿','plush');
 if(typeof paintPortraitSmile==='function')paintPortraitSmile(root,'Mian');
 const {Chest,Head,Tail,Curl,Tip}=rig,{sin,cos}=Math;
 root.name='翼貓・綿綿';
 const sides=fluffSides(rig);
 for(const p of sides){p.front=rig['Front'+p.side];p.hind=rig['Hind'+p.side]}
 function pose(t,flight,progress,landed){
  const phase=12.26*t,breath=sin(t*2.37+.24*sin(t*.93));
  const stretch=sin(PI*clamp(progress/.52,0,1))**2;
  const blink=Math.max(stretch,Math.max(0,cos(1.59*t+.34*sin(t*.71)-.9))**74);
  const sway=sin(t*1.57+.47*sin(t*.78));
  Chest.scale.set(1+.011*breath,1+.021*breath-.065*stretch,1+.026*stretch);
  Chest.rotation.x=.091*stretch+flight*(.088+.031*sin(phase-.65));
  Head.rotation.set(.022*breath-.093*stretch+.115*flight,
   .061*sway,.087*sin(t*1.27)-.08*stretch,'YXZ');
  // On returning to the cushion two swishes travel to the end of the curl.
  const settle=sin(PI*clamp(landed/1.53,0,1));
  Tail.rotation.z=.133*sway+.176*settle*sin(landed*8.21);
  Curl.rotation.set(-.093*breath,.145*sin(t*2.31-.55),.154*settle*sin(landed*8.21-.61));
  Tip.rotation.x=.107*sin(t*2.31-1.24)-.155*stretch;
  for(const {s,i,ear,front,hind,blink:close,beat} of sides){
   const twitch=Math.max(0,cos(t*(i?.83:1.23)+i*2.1))**31;
   ear.rotation.set(-.14*twitch-.09*flight,0,s*(.18*twitch-.097*stretch));
   front.rotation.x=-.24*stretch-.21*flight+s*.1*flight*sin(t*6.13);
   hind.rotation.x=.35*flight-s*.094*flight*sin(t*6.13-.66);
   beat(phase,flight+.2*stretch,breath);
   close(blink,-.006)
  }
 }
 return {root,mesh,pose}
}

function makeYue(){
 const {root,mesh,rig}=creatureSkin(yueData,'棉月','plush');
 const {Chest,Head,Hug,Tail}=rig,{sin,cos}=Math;
 root.name='逐月兔・棉月';
 // The head is tipped slightly in the original portrait. Measure a single
 // pair of lids along its own eye line, independent of the atlas islands.
 const mat=mesh.material,plush=mat.onBeforeCompile,closed={value:0};
 mat.customProgramCacheKey=()=>'plush-yue';
 mat.onBeforeCompile=(shader,renderer)=>{
  plush.call(mat,shader,renderer);
  shader.uniforms.yueClosed=closed;
  const leg=mesh.skeleton.bones.map((bone,i)=>/^(Foot|Hip)\./.test(bone.name)?'skinIndex.x=='+i+'.0':'').filter(Boolean).join('||');
  const bindings='varying vec3 yueEye;varying vec2 yueCream;uniform float yueClosed;\n';
  shader.vertexShader=bindings+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   vec3 p=position-vec3(-.036,.5575,.1555);
   vec3 axis=normalize(vec3(.214,.027,-.019)),up=normalize(vec3(-.027,.214,0.));
   vec3 front=cross(axis,up);
   float side=dot(axis,p);
   yueEye=vec3(abs(side)-.108,dot(up,p),dot(front,p));
   // The new heel has no baked shadow. Blend it into the painted toes,
   // and smooth the former contact shadow on the rounded underside.
   bool paw=${leg};
   float furMix=paw?1.-smoothstep(.173,.214,position.z):
    (1.-smoothstep(.114,.163,position.y))*smoothstep(.014,.082,position.z);
   float shadow=paw?.73+.27*smoothstep(.087,.174,position.z):1.;
   yueCream=vec2(furMix,shadow*(.46+.54*smoothstep(.004,.125,position.y)));
   if(yueEye.z>-.05){
    float cover=yueClosed*(1.-smoothstep(.043,.066,length(yueEye.xy)));
    vec3 cheek=normalize(front+axis*side*3.1+up*yueEye.y*4.);
    objectNormal=mix(objectNormal,cheek,cover);
   }`);
  shader.fragmentShader=bindings+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 cream=mix(vec3(.536,.293,.119),vec3(1.,.736,.468),yueCream.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,cream,yueCream.x);
   if(yueClosed>.001 && yueEye.z>-.05){
    vec2 eye=yueEye.xy;
    float area=length(eye/vec2(.046,.047));
    area=min(area,length((eye-vec2(.042,.015))/vec2(.02,.014)));
    float mask=1.-smoothstep(.93,1.26,area);
    float aperture=.051*(1.-yueClosed);
    float arc=.009-14.*eye.x*eye.x;
    float edge=eye.y-arc*yueClosed;
    float lid=smoothstep(-.004,0.,abs(edge)-aperture)*smoothstep(0.,.13,yueClosed);
    float lash=(1.-smoothstep(.0026,.005,abs(edge-aperture)))*(1.-smoothstep(.028,.037,abs(eye.x)));
    vec3 fur=vec3(1.,.763,.513);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(fur,vec3(.093,.028,.016),lash),mask*lid);
   }`)
 };
 const sides=fluffSides(rig);
 for(const p of sides){
  p.tip=rig['Flop'+p.side];p.foot=rig['Foot'+p.side];
  p.hip=rig['Hip'+p.side];p.socket=p.hip.position.clone()
 }
 function pose(t,flight,chew,motion){
  const phase=t*5.52,breath=sin(t*2.51+.33*sin(t*.72));
  const nibble=chew*(.56+.44*cos(motion*9.84));
  const look=sin(PI*clamp((motion-3.58)/4.81,0,1))**2*(1-flight);
  // Peek between every other bite, then close into the next chew.
  const peek=Math.max(0,sin(motion*4.92))**4;
  const blink=chew*(1-.59*peek)+(1-chew)*Math.max(0,cos(t*1.75+.38*sin(t*.81)))**69;
  closed.value=T.MathUtils.smoothstep(blink,.32,.852);
  const dangle=T.MathUtils.smoothstep(flight,.029,.68);
  Chest.scale.set(1+.012*breath,1+.019*breath+.026*nibble,1+.008*breath);
  Chest.rotation.x=.14*flight-.058*look;
  Head.rotation.set(-.027+.024*sin(t*2.1)+.095*nibble-.131*flight-.16*look,
   .061*sin(t*1.135),.064*sin(t*1.8)+.029*cos(t*1.355),'YXZ');
  Hug.rotation.x=-.258*chew+.049*nibble;
  Tail.rotation.x=.135*sin(t*3.69)+.17*nibble;
  for(const {s,i,ear,tip,foot,hip,socket,beat} of sides){
   const twitch=Math.max(0,cos(t*(i?1.63:1.21)+i*2.61))**19;
   ear.rotation.set(-.23*flight+.13*twitch+.083*nibble,0,
    -s*(.084*sin(t*2.24+i)+.093*chew*cos(motion*9.84+i*.54)));
   tip.rotation.x=-.103*flight+.081*sin(t*2.24+i-.81)+.114*chew*cos(motion*9.84-.63);
   // Let the hind paws leave the sitting pose once clear of the cushion.
   // Each ankle trails the upstroke, then swings gently under the hip.
   const pendulum=sin(phase-.96+s*.24);
   hip.position.set(socket.x-s*.011*dangle,socket.y-dangle*(.021+.004*pendulum),
    socket.z-dangle*(.014+.006*pendulum));
   hip.rotation.set(dangle*(.798+.108*pendulum+.057*s),0,s*.091*dangle);
   foot.rotation.x=dangle*(.261+.088*sin(phase-1.56+s*.24));
   beat(phase,flight,breath)
  }
 }
 return {root,mesh,pose,head:Head}
}
