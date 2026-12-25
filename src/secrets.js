'use strict';
const detours=[
 ['glasshouse','月露溫室','燭宴餐廳','幕後的園丁把整季月光收進一朵花。','收集日蜜和夜露，轉動月鏡，到池畔催花。','feast',-11.27,0],
 ['orrery','天穹星塔','觀星露臺','在黃銅星軌之間攀高，讓星座長出翅膀。','沿螺旋步道校準指針，最後到高處啟動星盤。','campus',32.1,0],
 ['lagoon','沉星海庭','錦鱗水鎮','穿過海水下的玻璃長廊，尋找沉睡的水母。','找齊流光珍珠的兩半，到北方祭壇合為一體。','village',21.55,7.66]
];
const secretsFound=()=>detours.filter(([id])=>journal.state[id+'/found']).length;
function setupSecrets(){
 const box=el('secretCards');box.replaceChildren();
 for(const [id,name,origin,blurb,hint,parent,x,z] of detours){
  const card=document.createElement('article');
  const found=journal.state[id+'/found'];
  card.innerHTML='<div class="window '+id+'"><span>'+(found?'✦　已完成':journal.visited[id]?'◇　探索中':'◇　未造訪')+'</span></div><div class="info"><small>'+origin+'　／　祕徑</small><h2>'+name+'</h2><p>'+blurb+'</p><p>'+hint+'</p><div><button>尋找入口</button><button>直接前往　→</button></div></div>';
  const [way,goNow]=card.querySelectorAll('button');
  way.onclick=()=>{
   const pos=parent==='campus'?[16,0,PI/2,.05]:null;
   transfer(parent,pos);
   const action=active.events.find(a=>a.portal===id);
   if(action)guideStar(action)
  };
  goNow.onclick=()=>transfer(id);
  box.append(card)
 }
 el('secretNote').textContent=secretsFound()===3?'三處祕境都亮起了。按 K 收起或展開星羽。':'在三處祕境實現心願，為旅人織出一雙星羽。　'+secretsFound()+' / 3';
}
function secretDoor(api,hub,zone){
 const [id,title,,,,,x,z]=zone,tone=({glasshouse:0xbffdb9,lagoon:0x63eaff,orrery:0xffdc82})[id];
 const px=hub==='campus'?33.35:hub==='feast'?-12.17:x,pz=hub==='village'?6.37:z;
 const y=zones.get(hub).terrain(x,z),angle=hub==='campus'?-PI/2:hub==='feast'?PI/2:0;
 const center=hub==='village'?1.84:2.18;
 const wheel=(typeof id==='string'&&id==='orrery');
 const baseColor=wheel?0x284657:id==='lagoon'?0x21606a:0x4b5d3f;
 const pastel=wheel?0xffbd54:id==='lagoon'?0x4fcee0:0xe7929d;
 const portalDisc=paint(512,512,c=>{
  const g=c.createRadialGradient(244,202,4,256,256,251);
  g.addColorStop(0,'#568895');g.addColorStop(.27,'#224163');g.addColorStop(.88,'#14203d');g.addColorStop(1,'#45616a');
  c.fillStyle=g;c.beginPath();c.arc(256,256,255,0,TAU);c.fill();
  for(let j=0;j<220;j++){
   const a=rand(0,TAU),r=rand(0,241);
   compassStar(c,256+r*Math.sin(a),256+r*Math.cos(a),rand(1,9),4,'#fff3be')
  }
  c.translate(256,256);c.strokeStyle='#ffdb93';c.lineWidth=3;
  for(let i=0;i<8;i++){
   c.rotate(PI/4);c.beginPath();c.ellipse(0,97,36,94,0,0,TAU);c.stroke()
  }
  crest(c,0,0,100);
  strokeCircle(c,0,0,205,'#fff2be',4);strokeCircle(c,0,0,233,'#ffde9e',5)
 });
 const m=new T.MeshBasicMaterial({map:portalDisc,vertexColors:true,alphaTest:.5,side:T.DoubleSide});
 const prop=batch('祕徑・'+title,()=>{
  at(px,y,pz,angle,()=>{
   for(const s of [-1,1]){
    column(1.29*s,0,0,center+.35,.134);
    cyl(1.29*s,center+.57,0,0,.177,.49,lightGold,base,8);
    orb(1.29*s,center+.96,0,.109,.175,.112,tone,unlit,1);
    glow(s*1.29,center+.96,0,1.4,tone,.54);
    const pts=[];for(let j=0;j<=24;j++){
     const a=j*.56,py=.12+j*.125;
     const u=s*(1.3+.17*Math.cos(a)),v=.17*Math.sin(a);
     if(j>0)beam(...pts[j-1],u,py,v,.029,wheel?golden:baseColor);
     if(!wheel&&j%3===1){
      orb(u,py,v,.15,.073,.11,id==='lagoon'?0x6bcac3:0x6ea13d,flat,0,a);
      if(j%2)orb(u+.04,py+.061,v+.063,.099,.084,.106,pastel,flat,1)
     }
     pts.push([u,py,v])
    }
   }
   for(const [r,t,c,depth] of [[1.21,.115,baseColor,0],[1.26,.039,lightGold,.078],[1.084,.052,golden,.06],[1.01,.025,tone,.073]])
    ring(0,center,depth,r,t,c,base);
   for(let i=0;i<16;i++)at(0,center,0,0,()=>{
    box(0,1.211,.124,.119,.119,.073,lightGold,base,0,0,.78);
    if(!(i%2))orb(0,1.213,.179,.059,.089,.059,tone,unlit)
   },1,0,i*PI/8);
   for(const d of [-1,1]){
    beam(d*.4,center+1.12,0,d*.87,center+1.53,0,.033,golden);
    beam(d*.87,center+1.53,0,0,center+1.63,0,.027,golden)
   }
   orb(0,center+1.74,0,.19,.32,.17,tone,unlit);glow(0,center+1.7,0,1.9,tone);
   plane(0,center-.58,.174,1.85,.413,0xffffff,brassSign(title));
   cyl(0,.17,0,.76,.91,.3,baseColor,base,8);
   cyl(0,.34,0,.73,.76,.12,golden,base,8);
   cyl(0,(center-.4)/2+.25,0,.35,.62,center-.4,baseColor,base,8);
   pool(0,0,.57,4.21,tone)
  })
 });
 const portal=batch('旋星',()=>plane(0,0,0,2.14,2.14,0xffffff,m),scene,false);
 portal.position.set(px,y+center,pz);portal.rotation.order='YXZ';portal.rotation.y=angle;
 api.tick(t=>portal.rotation.z=t*.26);
 wall(px,pz,angle?.66:2.85,angle?2.85:.66,center+y+1.36);
 api.portal(x,z,id,hub==='village'?2.65:2.35);
}
function addSecretRoutes(){
 const village=zones.get('village');
 if(village&&typeof buildFerry==='function'){
  const build=village.build;
  village.build=api=>{build(api);buildFerry(api)}
 }
 for(const entry of detours){
  const [id,,,,,parent]=entry;
  if(!zones.has(id)||!zones.has(parent))continue;
  const host=zones.get(parent),original=host.build;
  host.build=api=>{original(api);secretDoor(api,parent,entry)}
 }
}
function starWings(){
 const folios=[];
 for(const s of [-1,1]){
  const w=batch('晨曦星羽',()=>{
   for(let i=0;i<8;i++){
    const u=i/7,tip=V(s*(1.22-u*.5),.82-u*1.36,.21+.1*u);
    const middle=V(s*(.63-u*.32),.32-u*.58,.12+.15*u);
    const root=V(0,-.25*u,0);
    const points=[],normals=[],faces=[],colors=[];
    for(let j=0;j<=12;j++){
     const t=j/12;
     const v=root.clone().multiplyScalar((1-t)**2).addScaledVector(middle,2*t*(1-t)).addScaledVector(tip,t*t);
     const half=Math.sin(t*PI)*.098;
     for(const side of [-1,0,1]){
      points.push(v.x+half*side*.39*s,v.y+half*side,v.z-(1-Math.abs(side))*.04);
      colors.push(...tint(side?0xe6bb6c:i%2?0xfbf2cf:0xbbe8f5).toArray())
     }
     if(j<12)for(let d=0;d<2;d++){const k=j*3+d;faces.push(k,k+1,k+3,k+3,k+1,k+4)}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals();
    // Preserve vertex shades while merging using three narrow bands.
    const start=b.parts.get(dark)?.color.length||0;b.emit(g,new T.Matrix4(),0xffffff,dark);
    const buffer=b.parts.get(dark).color;for(let j=0;j<colors.length;j++)buffer[start+j]=colors[j];
    beam(...root.toArray(),...middle.toArray(),.014,lightGold,unlit);
    orb(...middle.toArray(),.027,.035,.027,0xedffff,unlit)
   }
   ring(.21*s,.07,.12,.158,.018,lightGold,unlit);
   orb(.21*s,.07,.12,.055,.103,.065,0x76fff6,unlit)
  },body,false);
  w.position.set(.18*s,1.21,.186);w.visible=false;folios.push([w,s])
 }
 return t=>{
  const earned=secretsFound()===3;
  for(const [w,s] of folios){
   w.visible=earned&&journal.state.wings!==false;
   if(w.visible){w.rotation.y=-s*(.32+.2*Math.cos(3*t)+run*.36);w.rotation.z=s*(.1*Math.cos(3*t+.7))}
  }
 }
}
const flutter=starWings();
function toggleWings(){
 if(secretsFound()===3){journal.state.wings=journal.state.wings===false;saveJournal();tell(journal.state.wings?'星羽展開。':'星羽已收起。')}
 else tell('完成三處祕境中的心願，就能獲得星羽。')
}

