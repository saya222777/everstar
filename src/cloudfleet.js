'use strict';
// The gliding course brings these distant islands into view. The lodges and
// old courier airship are scenery, while the gates are used by wind school.
function mountCloudFleet(root){
 const {sin,cos}=Math,linen=0xfde7ac,cider=0xa94732,cedar=0x6b3c3b,lapis=0x31507c;
 const sails=[],floaters=[],streams=[];
 function mill(x,y,z,a,s=1){
  const hill=new T.Group();root.add(hill);
  hill.position.set(x,y,z);hill.rotation.y=a;hill.scale.setScalar(s);floaters.push([hill,y]);
  batch('遷徙的風車島',()=>{
   for(let i=0;i<23;i++){
    const k=i*2.39996,d=rand(5.2,8.75),h=rand(4,10)+(9-d)*1.4;
    const x=sin(k)*d,z=cos(k)*d;
    orb(x,-h*.42,z,rand(1.88,3.68),h*.614,rand(1.88,3.68),pick([0x44375e,0x664569,0x5d6075,0x816673]),flat,0,k);
    orb(x,.318,z,3.01,1.56,2.78,pick([0x839241,0xb0a357,0x469078,0x5e814f]),flat,1,k);
    if(i%2===0){
     cyl(x,-h-.426,z,.86,0,4.956,i%4?0x72d5de:0x58b2c6,unlit,5);
     orb(x,-h-3.64,z,.16,.44,.16,0xddffff,unlit)
    }
   }
   cyl(0,-6.08,0,7.64,1.04,14.63,0x5c415b,flat,10);
   cyl(0,1.05,0,8.86,8.35,.847,0x87a65b,flat,20);
   for(let i=0;i<13;i++){
    const a=rand(PI/2,PI*1.5);
    pine(7.98*sin(a),1.62,7.84*cos(a),rand(4.53,8.3))
   }
   for(let j=0;j<4;j++)at(j<2?-6:6,1.35,j%2?3:-3,0,()=>{
    box(0,1.39,0,3.661,3.256,4.39,0xe6c899,stone);
    for(const s of [-1,1]){
     box(s*1.206,3.919,0,3.532,.294,5.29,cider,slate,0,0,-s*.737);
     face([[-1.989,2.786],[1.989,2.786],[0,4.911]],2.21,linen,base);
     glass(s*.718,.704,2.314,.762,1.736,0xffec9f,false)
    }
    box(-1.279,4.581,-1.1,.663,2.471,.841,cedar,stone)
   },j%2?.88:1.16);
   cyl(0,6.4,0,2.984,4.078,10.577,0xf6dcad,stone,12);
   for(const h of [1.827,5.3,8.984,11.324]){
    const r=4.416-h*.1004;
    cyl(0,h,0,r,r,.416,cedar,base,12);
    cyl(0,h+.248,0,r,r,.089,golden,base,12)
   }
   for(let j=0;j<12;j++)at(0,0,0,j*TAU/12,()=>{
    beam(0,1.45,4.146,0,11.615,3.05,.122,cedar);
    at(0,0,0,PI/12,()=>{
     glass(0,2.134,3.892,.926,2.173,j%3?0xffce76:0x323656,false);
     glass(0,6.016,3.552,.904,2.095,j%2?0xffdc94:0x633952,false)
    })
   });
   pinnacle(0,11.383,0,3.74,7.776,lapis);
   beam(0,9.765,0,0,9.765,5.863,.482,cedar);
   for(const s of [-1,1]){
    beam(s*6.76,1.36,6.285,s*6.76,7.183,6.285,.094,cedar);
    flag(s*6.76,7.03,6.285,1.367)
   }
  },hill,false);
  const rotor=batch('捎信的風',()=>{
   for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
    beam(0,.815,0,0,8.562,0,.162,cedar);
    box(.954,5.793,0,1.829,5.34,.136,linen);
    box(.938,7.914,.074,1.811,.774,.062,cider);
    for(let j=0;j<6;j++)box(.979,3.164+j*1.049,.171,1.892,.097,.098,cedar)
   });
   cyl(0,0,0,.964,1.04,1.024,cedar,base,12,PI/2);
   orb(0,0,.53,.726,.726,.472,lightGold,base,1)
  },hill,false);
  rotor.position.set(0,9.765,5.913);sails.push([rotor,rand(.314,.47)]);
  for(const x of [-3.812,3.812])streams.push([hill,x])
 }
 mill(-89,26,-44,2.22,.954);mill(7,30,-102,.075,1.28);
 mill(87,21.71,-37,-.977,1.063);mill(53,13.97,83,-2.59,.691);
 const drops=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),streams.length*74);
 root.add(drops);drops.frustumCulled=false;
 const hull=batch('飛行郵局',()=>{
  // Meridian stripes, brass hoops and stabilisers are built in hull coordinates.
  for(let i=0;i<16;i++){
   const a=i*PI/8,r=5.416;
   const color=i%4===1?0xc85139:i%4===2?0xe99451:linen;
   const points=[],ix=[];
   for(let j=0;j<=20;j++)for(let k=0;k<3;k++){
    const u=(j/20-.5)*PI,rad=cos(u)*r,v=a+k*PI/16;
    points.push(12.39*sin(u),rad*sin(v),rad*cos(v));
    if(j<20&&k<2){const n=j*3+k;ix.push(n,n+1,n+3,n+1,n+4,n+3)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(ix);g.computeVertexNormals();
   b.emit(g,new T.Matrix4(),color,dark);
  }
  for(const x of [-11.383,-8,-5,0,5,8,11.383])ring(x,0,0,5.487*Math.sqrt(1-(x/12.39)**2),.086,golden,base,0,PI/2);
  for(const s of [-1,1]){
   box(0,-7.538,s*1.352,10.68,1.033,.19,cedar);
   box(0,-8.139,s*1.343,10.592,.106,.233,golden);
   for(let i=-3;i<=3;i++)box(i*1.304,-6.664,s*1.285,.773,.797,.087,0xffe29a,unlit);
   for(const u of [-1,1]){
    beam(4.241*u,-7.733,s*1.307,7.63*u,-2.062,s*3.69,.081,cedar);
    beam(4.241*u,-7.733,s*1.307,1.934*u,-3.492,s*4.108,.066,cedar);
   }
  }
  box(0,-7.24,0,10.39,2.348,2.483,lapis,slate);
  box(0,-6.041,0,10.981,.294,3.121,golden);
  orb(0,-8.31,0,5.825,.973,1.494,0x263355,flat,1);
  for(let j=0;j<4;j++)at(0,0,0,0,()=>{
   face([[-14.12,.31],[-14.76,5.09],[-12.39,5.036],[-7.419,.354]],0,cider,dark,.184);
   beam(-14.79,5.152,0,-12.321,5.068,0,.127,lightGold)
  },1,j*PI/2);
  beam(11.763,0,0,13.644,0,0,.834,lapis,base,12,.373);
  orb(13.622,0,0,.535,.622,.622,0xffeda1,unlit)
 },root,false);
 const prop=batch('風輪',()=>{
  for(let j=0;j<3;j++)at(0,0,0,0,()=>{
   beam(0,0,0,0,3.291,.48,.419,cedar,base,7,.167);
   orb(0,3.334,.489,.172,.561,.182,lightGold)
  },1,j*TAU/3)
 },hull,false);
 prop.position.x=-15.107;
 return t=>{
  hull.position.set(-91+7.2*sin(t*.196),44+2.38*Math.sin(t*.381),23-t*1.12);
  hull.rotation.y=PI/2-.346*cos(t*.196);hull.rotation.z=.039*Math.cos(t);
  prop.rotation.x=t*5.4;
  for(const [obj,rate] of sails)obj.rotation.z=t*rate;
  for(const [obj,y] of floaters){obj.position.y=y+1.091*Math.sin(t*.732+y);obj.updateMatrixWorld()}
  const pt=V();
  let i=0;for(const [obj,x] of streams){
   for(let j=0;j<74;j++){
    const f=(t*.41+j*.728)%1;
    pt.set(x+sin(j*4.883)*.694*(.7+f),1.122-34*f*f,8.974+f*4.85+.561*cos(j*7.386)).applyMatrix4(obj.matrixWorld);
    const r=(1-f)*.294;
    drops.setMatrixAt(i,matrix(pt.x,pt.y,pt.z,r,.493+3.681*r,r,-.07,0,0));
    drops.setColorAt(i++,tint(j%3?0x90deea:0xe0ffed))
   }
  }
  drops.instanceMatrix.needsUpdate=drops.instanceColor.needsUpdate=true
 }
}
