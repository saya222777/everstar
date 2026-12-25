'use strict';
// Dawn brings a valley-wide balloon mail service. Its envelopes are built from
// individual gores following the same profile as the ropes at their seams.
const dawnFlight=(()=>{
 const {sin,cos}=Math;
 let built=false,age=0;
 const root=new T.Group();scene.add(root);root.visible=false;
 const balloons=[];
 const cream=0xffe8b0,navy=0x1c3653,canvasGold=0xf6bc56;
 function airMail(cx,cy,cz,scale,palette,k){
  const bands=[
   [-6.34,.98],[-5.751,1.287],[-4.631,1.971],[-3.62,2.91],[-2.35,3.85],
   [-.972,4.586],[.32,4.961],[1.136,5.029],[2.211,4.956],[3.223,4.504],
   [4.207,3.647],[5.055,2.501],[5.63,1.176],[5.775,.079]
  ];
  const envelope=batch('巡星郵船',()=>{
   for(let j=0;j<16;j++){
    const start=j*TAU/16,step=TAU/16;
    const vertex=(i,f,bulge=0)=>{
     const a=start+f*step,[h,r]=bands[i],d=r*(1+.054*sin(PI*f))+bulge;
     return [sin(a)*d,h,cos(a)*d]
    }
    const faces=[],positions=[],normals=[];
    for(let i=0;i<bands.length;i++){
     const dr=bands[Math.min(i+1,bands.length-1)][1]-bands[Math.max(i-1,0)][1];
     const dh=bands[Math.min(i+1,bands.length-1)][0]-bands[Math.max(i-1,0)][0];
     for(let f=0;f<=4;f++){
      const v=vertex(i,f/4);
      positions.push(...v);
      const a=start+f*step/4-.167*cos(PI*f/4);
      normals.push(...V(sin(a),-dr/dh,cos(a)).normalize().toArray());
      if(i<bands.length-1&&f<4){
       const idx=i*5+f;faces.push(idx,idx+1,idx+5,idx+1,idx+6,idx+5)
      }
     }
     if(i>0)beam(...vertex(i-1,0),...vertex(i,0),.035,canvasGold,base,5)
    }
    const panel=new T.BufferGeometry();panel.setIndex(faces);
    panel.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    panel.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    b.emit(panel,new T.Matrix4(),palette[j%4],dark);panel.dispose();
    for(let i=0;i<4;i++){
     const a=vertex(5,i/4,.064),d=vertex(5,(i+1)/4,.064);
     a[1]-=.632*sin(PI*i/4);d[1]-=.632*sin(PI*(i+1)/4);
     beam(...a,...d,.06,cream,base,6)
    }
    at(0,0,0,start+step*.5,()=>{
     box(0,1.43,5.326,.651,.651,.062,canvasGold,base,0,0,PI/4);
     box(0,1.43,5.361,.414,.414,.038,j%2?navy:cream,base,0,0,PI/4);
     if(j%2===0){
      beam(0,-1.51,4.666,0,-7.842,1.388,.036,umber);
      orb(0,-1.827,4.621,.116,.313,.116,canvasGold,base,1)
     }
    })
   }
   for(const [y,r] of [[5.619,1.389],[-6.352,1.03],[-5.58,1.49],[-7.824,1.66],[-8.533,1.58],[-9.26,1.445]]){
    ring(0,y,0,r,.081,canvasGold,base,PI/2,0,0,28)
   }
   cyl(0,5.701,0,.2,1.34,.641,navy);
   beam(0,5.76,0,0,7.855,0,.058,umber);
   face([[0,7.894],[2.413,7.686],[1.534,7.348],[2.213,6.921],[0,7.05]],0,0xdf5744,dark);
   orb(0,-6.922,0,.407,.847,.406,0xffd65a,unlit);
   plane(0,-6.79,0,2.57,3.596,0xff802b,litMat);
   cyl(0,-8.535,0,1.627,1.411,1.419,umber,flat,12);
   for(let j=0;j<12;j++)at(0,0,0,TAU*j/12,()=>{
    box(0,-8.082,1.592,.699,.362,.091,navy,base);
    box(0,-8.057,1.654,.165,.165,.042,cream,unlit,0,0,.785);
    beam(0,-7.805,1.586,0,-9.245,1.372,.061,canvasGold)
   });
   for(const s of [-1,1]){
    beam(0,-7.19,1.824*s,0,-7.19,3.521*s,.062,canvasGold);
    for(let i=0;i<3;i++){
     const x=s*(2.061+i*.466);
     beam(0,-7.125,x,0,-7.93+i*.216,x,.127,palette[(i+1)%4],base,6,.011)
    }
   }
  },root,false);
  envelope.scale.setScalar(scale);balloons.push({envelope,cx,cy,cz,scale,k})
 }
 const umber=0x7f4630;
 function swallows(){
  function parts(name,fn){
   const old=b;b=new Model();fn();
   const group=new T.Group(),geo=b.finish(name,group,false).children[0].geometry;b=old;
   const instance=new T.InstancedMesh(geo,dark,18);
   instance.frustumCulled=false;root.add(instance);return instance
  }
  const flock=parts('銀尾燕',()=>{
   orb(0,0,0,.132,.137,.433,0xeff5ed,dark,1);
   orb(0,.071,-.065,.134,.121,.368,0x293451,dark,1);
   orb(0,.055,-.324,.146,.153,.162,0x284561,dark,1);
   beam(0,.031,-.414,0,.021,-.622,.058,canvasGold,dark,5,.003);
   for(const s of [-1,1]){
    orb(.1*s,.076,-.419,.033,.037,.034,cream,dark);
    beam(.05*s,.032,.249,.162*s,-.069,.782,.103,navy,dark,4,.004)
   }
  });
  const feathers=[-1,1].map(s=>parts('燕翼',()=>{
   const v=[[0,0,-.214],[.416,.153,-.293],[.997,.041,.143],[.703,.048,.111],
    [.579,.082,.094],[.348,.135,.127],[0,0,.233],[.379,.056,-.081]];
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(([x,y,z])=>[x*s,y,z]),3));
   geo.setIndex([0,1,7,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0]);geo.computeVertexNormals();
   b.emit(geo,new T.Matrix4(),s>0?0x426b87:0x456984,dark);
   beam(.515*s,.125,-.215,.965*s,.045,.141,.046,0xf6ede1,dark,4,.002)
  }));
  const body=new T.Object3D(),wing=new T.Matrix4();
  return t=>{
   for(let i=0;i<18;i++){
    const a=t*.141+i*.032+(i>=9?PI:0)-.412,k=1+i%4;
    const x=sin(a)*(39+2.66*k),y=11.6+k*.839+sin(a*2.26)*2.411+.36*sin(t*2.123+i*.88),z=cos(a)*(13.83+k*2.94)+1.78;
    body.position.set(x,y,z);body.scale.setScalar(.65+k*.152);
    body.rotation.set(.08*sin(t*2+i),Math.atan2(-cos(a)*2,sin(a)),-.246,'YXZ');
    body.updateMatrix();flock.setMatrixAt(i,body.matrix);
    for(let j=0;j<2;j++){
     const beat=.49+.427*cos(t*.922+i*3.946);
     wing.makeRotationZ((j*2-1)*(.118+beat*sin(t*8.69+i*1.324)));
     feathers[j].setMatrixAt(i,wing.premultiply(body.matrix))
    }
   }
   for(const mesh of [flock,...feathers])mesh.instanceMatrix.needsUpdate=true
  }
 }

 let fly;
 function build(){
  const spice=[0xb33847,0xffd897,0xf37650,0xb33847],lake=[0x256786,0x57bbbf,0xffdf98,0x256786];
  const lilac=[0x523d74,0x9075b7,0xe09cab,0xf4e5b5];
  airMail(-48,23.66,-18.71,.856,lake,0);
  airMail(40.5,18.82,-10.8,.692,spice,1);
  airMail(66,40,-48,1.263,lilac,2);
  airMail(85,26,38,1.318,lake,3);
  airMail(11,19,91,1.105,spice,4);
  airMail(-68,27,46,1.491,lilac,5);
  airMail(-39,20,-92,1.353,spice,6);
  fly=swallows();built=true
 }
 return dt=>{
  const ready=active===campus&&daybreak>.01&&!riding?.glider;
  root.visible=ready;
  if(!ready)return;
  if(!built)build();
  age+=dt;
  const m=daybreak*daybreak*(3-2*daybreak);
  for(const {envelope,cx,cy,cz,scale,k} of balloons){
   const a=age*.236+k;
   envelope.position.set(cx+3.981*sin(a*.33),cy+1.276*sin(a)+37*(1-m),cz+2.747*cos(a*.687));
   envelope.scale.setScalar(scale*clamp(1.5*m,.011,1));
   envelope.rotation.set(.04*cos(a),age*.111+k*PI*.37,.063*sin(1.366*a))
  }
  fly(age)
 }
})();
