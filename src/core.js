'use strict';
const T=THREE, PI=Math.PI, TAU=2*PI, V=(...p)=>new T.Vector3(...p);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let seed=23874;
function rand(a=0,b=1) { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return a+(b-a)*seed/4294967296 }
const pick=a=>a[Math.floor(rand(0,a.length))];
const scene=new T.Scene(), camera=new T.PerspectiveCamera(62,1,.045,470);
const canvas=document.querySelector('#view');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
scene.fog=new T.FogExp2(0xf1c4bc,.0086);
let sun=new T.DirectionalLight(0xffdb9d,2.25);
sun.position.set(-60,68,31);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-57,right:57,top:56,bottom:-56,near:1,far:198});
sun.shadow.mapSize.set(3072,3072);
sun.shadow.normalBias=.022; sun.shadow.bias=-.00016;sun.shadow.radius=2;
scene.add(sun,new T.HemisphereLight(0xfff6ff,0xcbc6fe,1.97));
const fill=new T.DirectionalLight(0xffb784,.8);fill.position.set(1,3,-8);scene.add(fill);
function paint(w,h,paintFn) {
 const c=document.createElement('canvas'); c.width=w;c.height=h;
 paintFn(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return t;
}
function masonry(rows,cols,slate=false) {
 return paint(1024,1024,(c,w,h)=>{
  c.fillStyle=slate?'#646677':'#a69e99';c.fillRect(0,0,w,h);
  const dy=h/rows,dx=w/cols;
  for(let j=0;j<rows;j++){
   const y=j*dy;
   let x=j%2?-dx/2:0;
   for(let i=0;i<=cols;i++){
    const r=rand(.81,1)*247;
    const d=slate?2:4;
    c.fillStyle='rgb('+r+','+r+','+(r+rand(-9,7))+')';
    c.beginPath();c.roundRect(x+d/2,y+d/2,dx-d,dy-d,rand(3,11));c.fill();
    c.fillStyle='#ffffff73'; c.fillRect(x+5,y+2,dx-10,3);
    c.fillStyle=slate?'#23233360':'#412d2927'; c.fillRect(x+4,y+dy-6,dx-8,4);
    if(!slate && rand()<.28){
     c.strokeStyle='#755d4a3d';c.lineWidth=1.4;
     c.beginPath();c.moveTo(x+dx*.4,y);c.lineTo(x+dx*.42,y+dy*.24);
     c.lineTo(x+dx*.5,y+dy*.28); c.lineTo(x+dx*.6,y+dy*.56);c.stroke();
    }
    x+=dx;
   }
  }
  const img=c.getImageData(0,0,w,h);
  for(let k=0;k<img.data.length;k+=4) {
    const v=rand(-12,12); for(let q=k;q<k+3;q++)img.data[q]+=v;
  }
  c.putImageData(img,0,0);
 })
}
const radial=(stops)=>paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [a,b] of stops)g.addColorStop(a,b);
 c.fillStyle=g;c.fillRect(0,0,128,128);
});
const halo=radial([[0,'#ffffff'],[.08,'#ffffffe6'],[.25,'#ffffff65'],[.6,'#ffffff1a'],[1,'#ffffff00']]);
const shade=radial([[0,'#180b29cd'],[.65,'#2919364a'],[1,'#301f3500']]);
function mat(extra={}) {return new T.MeshLambertMaterial({vertexColors:true, ...extra})}
const base=mat(), stone=mat({map:masonry(12,6)}), floor=mat({map:masonry(8,6)}), slate=mat({map:masonry(18,12,true)});
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const dark=mat({side:T.DoubleSide}),flat=mat({flatShading:true});
const aoMat=new T.MeshBasicMaterial({map:shade,vertexColors:true,transparent:true,depthWrite:false});
const litMat=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const golden=0xe0a548, lightGold=0xffdc89, iron=0x333047, stoneTrim=0xe6cca4, sand=0xc7a67e, edge=0xa27d63, slateBlue=0x365478;
const unitBox=new T.BoxGeometry(), unitPlane=new T.PlaneGeometry(), ico=new T.IcosahedronGeometry(1,0), roundIco=new T.IcosahedronGeometry(1,1);
const geoCache=new Map();
function cached(id,f){if(!geoCache.has(id)) geoCache.set(id,f());return geoCache.get(id)}
const colors=new Map();
function tint(c) { if(c.isColor)return c; if(!colors.has(c))colors.set(c,new T.Color(c)); return colors.get(c) }
const tempP=V(),tempN=V(),nm=new T.Matrix3(),tf=new T.Matrix4(),unit=V(1,1,1);
const q=new T.Quaternion(),rot=new T.Euler();
function matrix(x,y,z,sx,sy,sz,rx,ry,rz){
 q.setFromEuler(rot.set(rx,ry,rz,'YXZ'));
 return tf.compose(tempP.set(x,y,z),q,tempN.set(sx,sy,sz));
}
// The two intricate indoor scenes opt in during construction only. Keep
// positions at full precision for close-up views and fine overlapping inlays.
let compactScenery=false;
function packedChannel(data,signed){
 const scale=signed?32767:65535;
 const buffer=signed?new Int16Array(data.length):new Uint16Array(data.length);
 for(let i=0;i<data.length;i++)buffer[i]=Math.round(clamp(data[i],signed?-1:0,1)*scale);
 return new T.BufferAttribute(buffer,3,true)
}
// Static parts sharing a material are batched into a single mesh.
class Model {
 constructor(){this.transform=new T.Matrix4();this.parts=new Map()}
 emit(geom,m,c,material,su=1,sv=1,boxUV=null){
  if(!this.parts.has(material)){
   const pack=compactScenery&&(material.isMeshLambertMaterial||material.isMeshBasicMaterial||material.isMeshPhongMaterial);
   const uv=!pack||material.map||material.alphaMap||material.emissiveMap||material.lightMap||
    material.aoMap||material.normalMap||material.bumpMap||material.specularMap||material.displacementMap;
   const lit=!pack||!material.isMeshBasicMaterial||material.envMap;
   this.parts.set(material,{p:[],n:lit?[]:null,uv:uv?[]:null,color:[],i:[],pack})
  }
  const a=this.parts.get(material), off=a.p.length/3;
  const {position:p,normal:n,uv}=geom.attributes;
  const color=tint(c); m.premultiply(this.transform); nm.getNormalMatrix(m);
  if(a.pack&&(color.r>1||color.g>1||color.b>1||color.r<0||color.g<0||color.b<0))a.hdr=true;
  for(let k=0;k<p.count;k++){
   tempP.fromBufferAttribute(p,k).applyMatrix4(m);
   a.p.push(tempP.x,tempP.y,tempP.z);
   if(a.n){
    tempN.fromBufferAttribute(n,k).applyNormalMatrix(nm);
    a.n.push(tempN.x,tempN.y,tempN.z)
   }
   if(a.uv){
    if(boxUV){su=(k<8?boxUV[2]:boxUV[0])/6;sv=((k>=8&&k<16)?boxUV[2]:boxUV[1])/6}
    a.uv.push(uv?uv.getX(k)*su:0,uv?uv.getY(k)*sv:0)
   }
   a.color.push(color.r,color.g,color.b);
  }
  if(geom.index){for(const i of geom.index.array)a.i.push(off+i)}
  else{for(let i=0;i<p.count;i++)a.i.push(off+i)}
 }
 finish(name,parent=scene,shadows=true){
  const group=new T.Group(); group.name=name; parent.add(group);
  for(const [material,a] of this.parts){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
   if(a.n)geo.setAttribute('normal',a.pack?packedChannel(a.n,true):new T.Float32BufferAttribute(a.n,3));
   if(a.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));
   geo.setAttribute('color',a.pack&&!a.hdr?packedChannel(a.color,false):new T.Float32BufferAttribute(a.color,3));
   geo.setIndex(a.i);
   const obj=new T.Mesh(geo,material);
   obj.castShadow=shadows && !material.isMeshBasicMaterial;
   obj.receiveShadow=!material.isMeshBasicMaterial;
   obj.name=name;group.add(obj);
  }
  this.parts.clear();return group;
 }
}
let b=new Model();
function batch(name,fn,parent=scene,shadows=true) {
 const old=b;b=new Model();fn();const g=b.finish(name,parent,shadows);b=old;return g;
}
function at(x,y,z,angle,fn,scale=1,rx=0,rz=0){
 const old=b.transform;
 b.transform=old.clone().multiply(matrix(x,y,z,scale,scale,scale,rx,angle,rz));
 fn(); b.transform=old;
}
function box(x,y,z,w,h,d,c,m=base,ry=0,rx=0,rz=0){
 b.emit(unitBox,matrix(x,y,z,w,h,d,rx,ry,rz),c,m,1,1,m.map && !m.isMeshBasicMaterial?[w,h,d]:null)
}
function plane(x,y,z,w,h,c,m,ry=0,rx=0,rz=0){
 b.emit(unitPlane,matrix(x,y,z,w,h,1,rx,ry,rz),c,m);
}
function cyl(x,y,z,rt,rb,h,c,m=base,n=12,rx=0,ry=0,rz=0){
 const r=Math.max(rt,rb),a=rt/r,l=rb/r;
 const geo=cached('c'+[a,l,n],()=>new T.CylinderGeometry(a,l,1,n));
 b.emit(geo,matrix(x,y,z,r,h,r,rx,ry,rz),c,m,TAU*r/6,h/6)
}
function orb(x,y,z,w,h,d,c,m=flat,detail=0,ry=0){
 b.emit(detail?roundIco:ico,matrix(x,y,z,w,h,d,0,ry,0),c,m)
}
function ring(x,y,z,r,t,c,m=base,rx=0,ry=0,rz=0,n=48) {
 const sides=compactScenery&&t<.105?(t<=.038?4:5):6;
 if(compactScenery&&r<1.5)n=Math.min(n,r<.36?16:r<.8?24:36);
 const geo=cached('r'+[t/r,n,sides],()=>new T.TorusGeometry(1,t/r,sides,n));
 b.emit(geo,matrix(x,y,z,r,r,r,rx,ry,rz),c,m)
}
const up=V(0,1,0);
function beam(x1,y1,z1,x2,y2,z2,r,c,m=base,n=7,r2=r,open=false) {
 const len=Math.hypot(x2-x1,y2-y1,z2-z1);
 if(len<.0001)return;
 q.setFromUnitVectors(up,tempN.set(x2-x1,y2-y1,z2-z1).normalize());
 tf.compose(tempP.set((x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5),q,tempN.set(r,len,r));
 if(compactScenery&&Math.max(r,r2)<.075)n=Math.min(n,Math.max(r,r2)<=.036?4:5);
 const geo=cached('b'+[r2/r,n,open],()=>new T.CylinderGeometry(r2/r,1,1,n,1,open));
 b.emit(geo,tf,c,m);
}
function face(coords,z,c,m=base,d=0){
 const shape=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)));
 const geo=d?new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}):new T.ShapeGeometry(shape);
 b.emit(geo,matrix(0,0,z,1,1,1,0,0,0),c,m,1/6,1/6);geo.dispose()
}
function shadow(x,y,z,w,d=w){plane(x,y+.012,z,w,d,0xffffff,aoMat,0,-PI/2)}
function pool(x,y,z,w,c){plane(x,y+.018,z,w,w,c,litMat,0,-PI/2)}
const glows=[];
function glow(x,y,z,r,c=0xffaa4c,opacity=.56){
 const sp=new T.Sprite(new T.SpriteMaterial({color:c,map:halo,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false}));
 sp.position.set(x,y,z).applyMatrix4(b.transform);sp.scale.setScalar(r*b.transform.getMaxScaleOnAxis());
 scene.add(sp);glows.push(sp);return sp
}
const walls=[],circles=[];
function wall(x,z,w,d,top=25,bottom=-8){walls.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,top,bottom})}
function obstacle(x,z,r,top=4,bottom=-5){circles.push({x,z,r,top,bottom})}

