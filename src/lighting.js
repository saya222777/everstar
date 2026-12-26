'use strict';
// One camera-facing instanced quad per free lamp in the zone coordinate
// system. Emitters that belong to a moving model retain their own transforms.
function batchZoneLamps(zone){
 const lights=glows.filter(o=>o.parent===zone.root&&o.material.map===halo);
 if(lights.length<10)return;
 const n=lights.length;
 const shape=new T.InstancedBufferGeometry();
 shape.index=unitPlane.index;
 for(const key of ['position','uv'])shape.setAttribute(key,unitPlane.getAttribute(key));
 const attr=(name,size)=>{
  const data=new T.InstancedBufferAttribute(new Float32Array(size*n),size);
  data.setUsage(T.DynamicDrawUsage);shape.setAttribute(name,data);return data
 };
 shape.instanceCount=n;
 const pos=attr('lamp',3),extent=attr('extent',2),ink=attr('ink',4);
 const shaders=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),haloMap:{value:halo}},
  vertexShader:`
   attribute vec3 lamp;attribute vec2 extent;attribute vec4 ink;
   varying vec2 st;varying vec4 shade;
   #include <fog_pars_vertex>
   void main(){
    vec4 mvPosition=modelViewMatrix*vec4(lamp,1.);
    mvPosition.xy+=position.xy*extent;
    gl_Position=projectionMatrix*mvPosition;
    st=uv;shade=ink;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   uniform sampler2D haloMap;varying vec2 st;varying vec4 shade;
   #include <fog_pars_fragment>
   void main(){
    gl_FragColor=texture2D(haloMap,st)*shade;
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 });
 const obj=new T.Mesh(shape,shaders);obj.name='千燈';obj.frustumCulled=false;
 zone.root.add(obj);
 lights.forEach(o=>o.removeFromParent());
 function refresh(){
  for(let i=0;i<n;i++){
   const sprite=lights[i],c=sprite.material.color;
   pos.setXYZ(i,sprite.position.x,sprite.position.y,sprite.position.z);
   extent.setXY(i,sprite.visible?sprite.scale.x:0,sprite.scale.y);
   ink.setXYZW(i,c.r,c.g,c.b,sprite.material.opacity)
  }
  pos.needsUpdate=extent.needsUpdate=ink.needsUpdate=true
 }
 refresh();zone.ticks.push(refresh)
}

// The long stone wings and the library block the far terrace at walking
// height. An enclosing box also rejects long, thin off-screen sections that
// pass the engine's bounding-sphere test. Keep the full shadow pass intact.
const campusCulling=(()=>{
 const groups=[],frustum=new T.Frustum(),vp=new T.Matrix4();
 // Only the front door of the reading hall is open. Its stained glass,
 // back wall and roof are opaque, including on the upper gallery.
 const door=new T.Box3(V(-3,.3,-13.1),V(3,8.3,-11.37));
 const interior='書庫與閱覽區',shell='藏書大廳・建築';
 const fixed=new Set(['湖岸拾級','北岸岩盤','書庫與閱覽區','庭院與花園','流泉','觀星露臺','藏書大廳・建築','暮星石橋','夜讀長廊','鐘樓與東西翼','白鷺船塢','曦羽獸舍','時漏庭園・花鐘臺','時漏庭園・紫藤小徑']);
 for(const name of ['映月長橋・石拱與南岸','湖畔燈影','時漏庭園・鎏金漏刻','時漏庭園・漣漪','時漏庭園・日晷'])fixed.add(name);
 return ()=>{
  if(active!==campus)return;
  if(!groups.length){
   for(const g of campus.root.children){
    if(!fixed.has(g.name))continue;
    const bounds=new T.Box3().setFromObject(g);
    if(bounds.isEmpty())continue;
    bounds.expandByScalar(g.name==='曦羽獸舍'?4:.63);
    groups.push({g,bounds,rear:g.name==='夜讀長廊'||g.name.startsWith('時漏庭園')})
   }
  }
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const {x,y,z}=camera.position;
  const front=z> -11.34&&Math.abs(x)<30&&y<9.2;
  const inHall=z< -13&&z> -38.25&&Math.abs(x)<10.25&&y>.75&&y<16.78;
  const doorInView=frustum.intersectsBox(door);
  const enclosed=inHall&&!doorInView;
  const shadows=renderer.shadowMap.needsUpdate;
  valley.visible=lake.visible=shadows||!enclosed;
  for(const {g,bounds,rear} of groups){
   const hidden=enclosed?g.name!==interior&&g.name!==shell:
    (front&&rear)||(g.name===interior&&z>-11.34&&!doorInView);
   g.visible=shadows||(!hidden&&frustum.intersectsBox(bounds))
  }
 }
})();
