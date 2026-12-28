'use strict';
// The eyes relax a little more slowly than the ears when tea arrives.
// The second sniff is shorter; a glance back toward the traveller follows.
function makeTrainFox(parent){
 const root=new T.Group(),legacy=creatureSkin(foxData,'藍圍巾小狐狸','fox');
 const {mesh,rig}=legacy;
 root.add(legacy.root);
 const wake={value:0};
 const passenger=typeof mountCompanion==='function'?mountCompanion('BlueFox',root,legacy.root):null;
 if(passenger){
  passenger.root.userData.eyes=new T.Vector2(0,0);
  passenger.root.scale.setScalar(1.025)
 }
 if(parent)parent.add(root);
 const {Chest,Neck,Head,Nose,Tail,Tip}=rig;
 const {sin,cos,exp}=Math,{smoothstep,lerp}=T.MathUtils;
 const poseY=Neck.position.y;
 const ears=[rig['Ear.L'],rig['Ear.R']],eyes=[rig['Eye.L'],rig['Eye.R']];
 const lids=[rig['Lid.L'],rig['Lid.R']],lidY=lids.map(lid=>lid.position.y);
 // The detailed eyelids move on the same surface as the fur. Close over
 // the reflections with orange fur, then settle on a single curved lash.
 function prepare(actor,openness){
  const mesh=actor.model.getObjectByProperty('isSkinnedMesh',true);
  const mat=mesh.material,light=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'blue-fox-eyes';
  mat.onBeforeCompile=shader=>{
   light(shader);
   shader.uniforms.foxEyes={value:openness};
   shader.uniforms.foxWake=wake;
   // Cover the raised iris when the blink is complete, using the
   // surrounding brow slope in place of the glossy eye normals.
   shader.vertexShader='varying vec3 foxBind; uniform vec2 foxEyes; uniform float foxWake;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n foxBind=position;').replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     if(position.z>.09&&position.y>.46){
      float side=step(-.181,position.x);
      vec2 p=position.xy-mix(vec2(-.303,.649),vec2(-.058,.618),side);
      float shut=1.-smoothstep(.11,.95,mix(foxEyes.x,foxEyes.y,side));
      vec3 dome=vec3((position.x+.18)*2.88,(position.y-.592)*4.1,1.);
      float lid=1.-smoothstep(1.05,1.42,length(p/vec2(.051,.062)));
      objectNormal=normalize(mix(objectNormal,normalize(dome),lid*shut));
      vec2 muzzle=(position.xy-vec2(-.195,.53))/vec2(.046,.043);
      objectNormal=normalize(mix(objectNormal,normalize(vec3(muzzle.x*.22,-.08,1.)),
        (1.-foxWake)*(1.-smoothstep(.86,1.32,length(muzzle)))));
     }
    `);
   shader.fragmentShader='varying vec3 foxBind; uniform vec2 foxEyes; uniform float foxWake;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(foxBind.z>.098&&foxBind.y>.486){
     float side=step(-.181,foxBind.x);
     float open=mix(foxEyes.x,foxEyes.y,side);
     vec2 origin=mix(vec2(-.303,.649),vec2(-.058,.618),side);
     vec2 local=foxBind.xy-origin;
     local.y+=.133*local.x;
     vec2 uv=local/vec2(.052,.062);
     float radius=length(uv);
     float mask=1.-smoothstep(.978,1.233,radius);
     float x2=uv.x*uv.x;
     float rim=sqrt(max(0.,1.23-x2));
     float curve=-.208+.331*x2;
     float edge=abs(uv.y-(1.-open)*curve)-rim*open;
     float fw=clamp(.58*fwidth(edge),.019,.143);
     float cover=smoothstep(-fw,fw,edge);
     vec3 fur=mix(vec3(.946,.247,.034),vec3(.934,.207,.022),side);
     fur.g+=.022*uv.y;
     fur=mix(fur,vec3(.962,.705,.437),1.-smoothstep(-1.,-.82,uv.y));
     float dash=abs(uv.y-curve)-.098*max(.135,1.-.776*x2);
     float lash=(1.-smoothstep(-fw,fw,dash))*(1.-smoothstep(.88,1.,abs(uv.x)))*(1.-smoothstep(0.,.212,open));
     vec3 blink=mix(diffuseColor.rgb,fur,mask*cover);
     diffuseColor.rgb=mix(blink,vec3(.065,.02,.006),lash);
     vec2 mouth=(foxBind.xy-vec2(-.195,.528))/vec2(.043,.041);
     float hush=(1.-smoothstep(.117,.92,foxWake))*(1.-smoothstep(.847,1.254,length(mouth)));
     if(foxBind.z<.218)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.931,.661,.411),hush);
    }
   `)
  };
  mat.needsUpdate=true
 }
 // Sample the independent six-second loop first. Tea, sleep and the
 // traveller's position then steer the ears, head and tail in local space.
 let prepared=false;
 function ride(t,awake,tea,gaze,platform){
  passenger.root.position.set(platform?0:.071,0,platform?0:.106);
  passenger.pose(t);wake.value=awake;
  const r=passenger.rig,openness=passenger.root.userData.eyes;
  if(!prepared){
   prepare(passenger,openness);
   prepared=true
  }
  const bell=(center,width)=>exp(-(((tea-center)/width)**2));
  const sniff=smoothstep(tea,.09,.916)*(1-smoothstep(tea,1.93,2.82));
  const inhale=bell(1.08,.207)+.76*bell(1.72,.137);
  const glance=bell(3.02,.573),sleep=1-awake;
  r.Chest.scale.y+=.015*inhale;
  r.Neck.position.y+=.012*inhale-.029*sleep;
  r.Neck.rotateX(.05-.08*awake);
  const turn=lerp(gaze*.779,.284,sniff)*awake;
  const tilt=lerp(platform?.311:.153,-.143,awake)-.04*inhale;
  const roll=.034-.078*sleep-.093*glance;
  const authored=r.Head.rotation;
  r.Head.rotation.set(tilt+authored.x*(.4+.6*awake),turn+.46*awake*authored.y,
    roll+.68*authored.z,'YXZ');
  r.Nose.scale.multiplyScalar(1+.052*inhale);
  r.Smile.scale.y*=1-.27*sleep;
  r.Tail.rotateX(-.027*sniff);
  r.Tip.rotateZ(-.101*bell(.615,.277)-.123*glance);
  for(let i=0;i<2;i++){
   const tag=i?'R':'L',side=i?1:-1;
   const ear=r['Ear.'+tag],eye=r['Eye.'+tag],lid=r['Lid.'+tag];
   ear.rotateX(.066*sleep-.065*inhale);
   ear.rotateZ(side*(.084*sleep-.196*bell(.37+i*.22,.164)));
   const blink=clamp((1-eye.scale.y)/.635,0,1)*(1-.93*sniff);
   const open=smoothstep(awake,.18+.069*i,.946)*(1-Math.max(blink,.86*bell(2.13,.115)));
   openness.setComponent(i,open);
   eye.scale.y=lid.scale.y=.721+.279*open;
   lid.position.y-=.005*(1-open)
  }
 }
 function pose(t,awake=0,tea=10,gaze=0,platform=false){
  if(passenger?.ready)return ride(t,awake,tea,gaze,platform);
  const bell=(center,width)=>exp(-(((tea-center)/width)**2));
  const breath=sin(2.06*t+.19*sin(.63*t)),inhale=bell(1.08,.207)+.76*bell(1.72,.137);
  const sniff=smoothstep(tea,.09,.916)*(1-smoothstep(tea,1.93,2.82));
  const glance=bell(3.02,.573),settle=.5+.5*cos(t*.811-.72);
  Chest.scale.set(1+.009*breath,1+.017*breath+.018*inhale,1+.011*breath);
  Neck.position.y=poseY-.046*(1-awake)+.006*breath+.012*inhale;
  Neck.rotation.x=lerp(.082,-.053,awake);
  const turn=lerp(gaze,.343,sniff)*awake;
  Head.rotation.set(
   lerp(platform?.52:.11,-.19,awake)-.082*inhale-.041*settle+.018*breath,
   turn+.036*sin(1.17*t)*awake,
   -.173+.132*awake-.11*glance+.038*cos(t*1.31),'YXZ');
  const slowBlink=Math.max(0,cos(1.49*t-.832+.19*sin(t*.535)))**86;
  const blink=Math.max(slowBlink,.81*bell(2.13,.115));
  for(let i=0;i<2;i++){
   const side=i?1:-1;
   const twitch=Math.max(0,cos((i?1.09:.72)*t+i*1.6))**28;
   ears[i].rotation.set(.11*(1-awake)-.16*twitch-.103*inhale,
    side*(.158*twitch+.071*sniff),side*(.167*twitch-.195*bell(.37+i*.22,.164)+.066*(1-awake)));
   const open=smoothstep(awake,.193+.071*i,.958)*(.886+.091*settle)*(1-blink);
   eyes[i].scale.y=lids[i].scale.y=.137+.863*open;
   lids[i].position.y=lidY[i]-.017*(1-open)
  }
  Nose.scale.set(1+.081*inhale,1+.049*inhale,1+.045*inhale);
  Tail.rotation.x=-.031*breath-.039*sniff;
  Tip.rotation.z=-.038-.042*sin(1.87*t-.653)-.129*bell(.615,.277)-.173*glance
 }
 return {root,mesh,pose}
}
