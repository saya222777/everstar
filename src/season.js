'use strict';
// Particles wrap around the viewer in world space. None of their motion depends on the frame rate.
const weather=(()=>{
 const names=['晴空','初雪','落花','流星雨'];
 let mode=0;
 const winter={value:0},kind={value:0},isCampus={value:1};
 for(const material of [base,stone,slate,floor,flat,dark]){
  material.onBeforeCompile=shader=>{
   shader.uniforms.snow=winter;
   shader.vertexShader='varying float frost;\n'+shader.vertexShader.replace('#include <defaultnormal_vertex>',`
    #include <defaultnormal_vertex>
    vec3 surfaceNormal=normalize(mat3(modelMatrix)*objectNormal);
    frost=smoothstep(.075,.57,surfaceNormal.y);
   `);
   shader.fragmentShader='uniform float snow;varying float frost;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.965,1.),snow*frost*.84);
   `)
  }
 }
 const flakes=[];
 for(let i=0;i<4400;i++)flakes.push(rand(-28,28),rand(0,24),rand(-28,28));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(flakes,3));
 const snow=new T.Points(g,new T.ShaderMaterial({
  uniforms:{time:clockUniform,kind,campus:isCampus},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time,kind,campus;
   varying float lum;
   varying vec3 col;
   varying float phase;
   void main(){
    float seed=fract(abs(position.x)*73.323+position.y*.801);
    float t=time*(.6+.8*seed);
    vec3 p=position;
    p.x+=sin(t*.7+p.z)*.75+t*.82;
    p.y-=t*(kind>1.5?1.4:1.09);
    p.z+=cos(t+p.x*.09)*.64+t*.18;
    p.xz=mod(p.xz-cameraPosition.xz+28.,56.)-28.+cameraPosition.xz;
    float base=clamp(cameraPosition.y-8.,-4.,48.);
    p.y=base+mod(p.y-base,24.);
    vec4 eye=viewMatrix*vec4(p,1.);
    lum=smoothstep(.65,2.,-eye.z)*(1.-smoothstep(18.,28.,-eye.z))*(.59+seed*.35);
    if(campus>.5 && abs(p.x)<10.7 && p.z< -11.95 && p.z> -39. && p.y<17.)lum=0.;
    if(campus<.5 && p.x< -17. && p.x> -26. && p.z>12. && p.z<23. && p.y<7.)lum=0.;
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((kind>1.5?70.:35.)*(.46+seed)/max(.8,-eye.z),1.,26.);
    phase=seed*360.+t*2.;
    col=kind<1.5?vec3(.85,.94,1.):mix(vec3(1.,.14,.23),vec3(1.,.71,.66),seed);
   }`,
  fragmentShader:`
   uniform float kind;varying float lum,phase;varying vec3 col;
   void main(){
    vec2 p=gl_PointCoord-.5;
    if(kind>1.5){
     p=mat2(cos(phase),-sin(phase),sin(phase),cos(phase))*p;
     p.x*=1.3+abs(sin(phase))*2.;
    }
    float alpha=lum*(1.-smoothstep(.24,.5,length(p)));
    gl_FragColor=vec4(col,alpha);
    #include <colorspace_fragment>
   }`
 }));
 snow.frustumCulled=false;scene.add(snow);
 const skyLines=new T.Group();scene.add(skyLines);
 const stars=[];
 for(let i=0;i<18;i++){
  const g=new T.BufferGeometry();
  const points=[],hues=[];
  const ink=tint(pick([0x99ddff,0xffcf87,0xb994ff,0xcbfff5]));
  for(let j=0;j<24;j++){
   points.push(-j*.93,j*.45,0);
   const v=(1-j/24)**2;hues.push(ink.r*v,ink.g*v,ink.b*v)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(hues,3));
  const star=new T.Line(g,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));
  const gleam=new T.Sprite(new T.SpriteMaterial({map:halo,color:ink,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));
  star.add(gleam);skyLines.add(star);
  stars.push([star,gleam,TAU*i/18,rand(.19,.28),rand(12,58)])
 }
 function setMode(value){
  if(!active.outdoor){tell('到學院或水鎮的戶外，就能召來初雪、落花和流星。');return}
  mode=value%4;
  if(mode===3&&!night)toggleNight();
  tell('天候　·　'+names[mode],2100);
  const btn=document.getElementById('climate');if(btn)btn.setAttribute('aria-pressed',String(!!mode))
 }
 return {cycle:()=>setMode(mode+1),name:()=>names[mode],mode:()=>mode,setMode,
  tick(dt){
   isCampus.value=Number(active===campus);kind.value=mode;
   const indoors=active===campus&&Math.abs(player.x)<10.65&&player.z< -12.3&&player.z> -39&&(!riding||riding.indoors);
   const outside=active.outdoor&&!indoors;
   snow.visible=outside&&(mode===1||mode===2);
   winter.value=outside?clamp(winter.value+dt*(mode===1?.58:-.85),0,1):0;
   skyLines.visible=outside&&(mode===3||!!riding?.finale);
   if(skyLines.visible){
    skyLines.position.copy(camera.position);
    for(const [obj,gleam,az,speed,h] of stars){
     const a=(speed*time+az*3)%1,k=Math.sin(a*PI);
     obj.position.set(Math.sin(az)*115,74-a*48+h,Math.cos(az)*115);
     obj.rotation.y=az;obj.translateX(a*87-43.5);
     gleam.scale.setScalar(k*6.8);obj.material.opacity=k*.96;
    }
   }
  }
 }
})();
function makeFestival(){
 const seeds=[];
 const points=[],hues=[];
 for(let i=0;i<7;i++){
  seeds.push({period:4.21+rand(0,1.05),delay:rand(0,4.1),az:i*TAU/7,y:rand(19,40),r:rand(29,49),color:tint([0xee6577,0x54ffda,0xffc95f,0xf1a1ff,0xffefcc,0x83baff,0xff8867][i])});
  for(let j=0;j<99*7;j++){points.push(0,0,0);hues.push(0,0,0)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(hues,3));
 const obj=new T.Points(g,new T.PointsMaterial({size:1.31,depthWrite:false,map:halo,blending:T.AdditiveBlending,transparent:true,vertexColors:true,fog:false}));
 obj.frustumCulled=false;scene.add(obj);
 const pos=g.attributes.position,col=g.attributes.color;
 const fleet=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({fog:false}),420);
 scene.add(fleet);fleet.frustumCulled=false;
 const route=[];
 for(let i=0;i<fleet.count;i++){
  route.push([rand(-50,50),rand(-39,40),rand(.7,1.72),rand(.7,2.2)]);
  fleet.setColorAt(i,tint(pick([0xffc450,0xffde9a,0xfff49a])))
 }
 return t=>{
  obj.visible=fleet.visible=!!riding?.finale;
  if(!obj.visible)return;
  let v=0;
  for(const {period,delay,az,y,r,color} of seeds){
   const k=((t+delay)%period)/period;
   const x=Math.sin(az)*r,z=Math.cos(az)*r-6;
   for(let j=0;j<99;j++){
    const a=2.39996*j,h=1-2*j/99,s=Math.sqrt(1-h*h),dx=Math.sin(a)*s,dz=Math.cos(a)*s;
    for(let m=0;m<7;m++){
     const tick=clamp((k-.014*m)*1.64-.25,0,1);
     const size=(1-Math.exp(-tick*3.5))*12*(1+.23*Math.cos(j*43.1));
     pos.setXYZ(v,x+dx*size,y+h*size-tick*tick*8,z+dz*size);
     const br=Math.sin(tick*PI)**.8*(1-m*.129)*(1.24+.25*Math.sin(j*.74+t*8));
     col.setXYZ(v++,br*color.r,br*color.g,br*color.b)
    }
   }
  }
  col.needsUpdate=pos.needsUpdate=true;
  route.forEach(([x,z,w,v],i)=>{
   const h=(i+t*.95*v)%30;
   fleet.setMatrixAt(i,matrix(x+Math.cos(t*.5+i),h+5,z+.7*Math.sin(t+i),.102*w,.16*w,.102*w,0,i+t*.3,0))
  });
  fleet.instanceMatrix.needsUpdate=true
 }
}
const festival=makeFestival();
