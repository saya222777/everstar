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
 // Catchlights are painted into the atlas. Fade them under the lids in
 // bind space, before the eye joints bow into the crescent smile.
 const mat=mesh.material,plush=mat.onBeforeCompile,closed={value:0};
 mat.customProgramCacheKey=()=>'plush-yue';
 mat.onBeforeCompile=(shader,renderer)=>{
  plush.call(mat,shader,renderer);
  shader.uniforms.yueClosed=closed;
  shader.vertexShader='varying vec3 yueBind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   yueBind=position;`);
  shader.fragmentShader='varying vec3 yueBind;\nuniform float yueClosed;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(yueClosed>0.){
    vec3 eye=yueBind-(yueBind.x<-.04?vec3(-.143,.544,.165):vec3(.071,.571,.146));
    float mask=1.-smoothstep(.029,.037,length(eye));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.024,.012),mask*yueClosed);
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
  closed.value=T.MathUtils.smoothstep(blink,.38,.7);
  const dangle=T.MathUtils.smoothstep(flight,.02,.59);
  Chest.scale.set(1+.012*breath,1+.019*breath+.026*nibble,1+.008*breath);
  Chest.rotation.x=.14*flight-.058*look;
  Head.rotation.set(-.027+.024*sin(t*2.1)+.095*nibble-.131*flight-.16*look,
   .061*sin(t*1.135),.064*sin(t*1.8)+.029*cos(t*1.355),'YXZ');
  Hug.rotation.x=-.258*chew+.049*nibble;
  Tail.rotation.x=.135*sin(t*3.69)+.17*nibble;
  for(const {s,i,ear,tip,foot,hip,socket,blink:close,beat} of sides){
   const twitch=Math.max(0,cos(t*(i?1.63:1.21)+i*2.61))**19;
   ear.rotation.set(-.23*flight+.13*twitch+.083*nibble,0,
    -s*(.084*sin(t*2.24+i)+.093*chew*cos(motion*9.84+i*.54)));
   tip.rotation.x=-.103*flight+.081*sin(t*2.24+i-.81)+.114*chew*cos(motion*9.84-.63);
   // Let the hind paws leave the sitting pose once clear of the cushion.
   // Each ankle trails the upstroke, then swings gently under the hip.
   const pendulum=sin(phase-.96+s*.24);
   hip.position.set(socket.x-s*.009*dangle,socket.y-dangle*(.049+.01*pendulum),
    socket.z-dangle*(.078+.013*pendulum+.01*s));
   hip.rotation.set(dangle*(.493+.111*pendulum+.064*s),0,s*.071*dangle);
   foot.rotation.x=dangle*(.432+.107*sin(phase-1.56+s*.24));
   beat(phase,flight,breath);
   close(blink*.93,.023)
  }
 }
 return {root,mesh,pose,head:Head}
}
