'use strict';
// Starwort laboratory. The three recipes use the same ingredients in different
// orders. The cauldron and the chalkboards both read from the player's notebook.
const elixirClass=(()=>{
 const ink=0x241b38,night=0x302442,iron=0x3e324e,claret=0x892b48,teal=0x16605f,oak=0x74373c,cedar=0x482335;
 const gold=0xd5863a,honey=0xffbf52,cream=0xffedb2,flame=0xff6d27,spark=0xffde89;
 const colors=[0xff5e83,0xffde78,0x62eaff],names=['紅蓮','月糖','夢蝶'],coats=['夜莓貓','杏糖貓','霜銀貓'],recipes=['012','120','201'];
 const formula=i=>[...recipes[i]].map(s=>names[+s]).join(' → ');
 const saved=key=>journal.state['elixir/'+key];
 const unlocked=()=>!!saved('book');
 const shifting=()=>unlocked()&&!!saved('cat');
 const coat=()=>saved('coat')||0;
 let cat=null,coatNow=-1,delight=-1,turn=-1;
 const isCat=()=>shifting()&&active.id!=='frost'&&(!riding||riding.metacat);
 const set=(key,v)=>{journal.state['elixir/'+key]=v;saveJournal()};
 function cast(){
  if(!unlocked()){transfer('elixir');guideStar();return}
  if(riding){tell('結束巡遊後再試試變身術。');return}
  const enter=!shifting();
  set('cat',enter);turn=time;delight=-1;
  sparks(player.x,player.y+.657,player.z,colors[coat()]);
  tell(enter?active.id==='frost'?'冰刀只認得校靴。離開冰場後，就會變成'+coats[coat()]+'。':'變成了'+coats[coat()]+'！按 X 向鏡頭招手，按 Z 變回旅人。':'你重新穿上了學院袍。',3900)
 }
 function wave(){
  if(riding||showScene)return;
  if(!shifting()){tell('喝過變身魔藥後，按 Z 化身小貓，再按 X 招手。');return}
  if(active.id==='frost'){tell('離開霜星舞會才能收起冰刀、變回小貓。');return}
  first=false;stop();run=0;
  delight=time;pitch=clamp(pitch,.021,.126);
  sparks(player.x,player.y+.479,player.z,0xffdf73)
 }
 function salute(){
  if(!isCat()||riding||delight<0||run>.24)return 0;
  const v=time-delight,g=clamp(Math.min(v*1.8,(3.64-v)*1.31),0,1);
  return g*g*(3-2*g)
 }
 function actorPose(t,dt){
  if(!isCat()){
   if(cat)cat.root.visible=false;
   return
  }
  if(!cat){
   const prior=seed;seed=1468713;
   try{cat=buildElixirCat(scene)}finally{seed=prior}
  }
  if(coatNow!==coat()){coatNow=coat();cat.setCoat?.(coatNow)}
  const root=cat.root,cinema=!!riding?.metacat;
  root.visible=actor.visible&&(cinema||!first)&&!showScene;
  actor.visible=false;
  if(!root.visible)return;
  if(run>.24&&!cinema)delight=-1;
  const elapsed=t-delight;
  const greeting=delight<0?0:clamp(Math.min(elapsed*2.66,(3.27-elapsed)*2.07),0,1);
  root.position.copy(actor.position);root.quaternion.copy(actor.quaternion);
  const yawToView=Math.atan2(root.position.x-camera.position.x,root.position.z-camera.position.z);
  if(greeting>0){
   const diff=yawToView-actor.rotation.y;
   root.rotation.set(0,actor.rotation.y+greeting*Math.atan2(Math.sin(diff),Math.cos(diff)),0)
  }
  const age=t-turn;
  const size=turn>=0&&age<.42?.21+.81*Math.sin(Math.min(1,age/.42)*PI/2):1;
  root.scale.setScalar(size);
  cat.animate(t,phase,run,greeting,playerJump.air)
 }
 const sphere=cached('elixirSphere',()=>new T.SphereGeometry(1,18,12));
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x915530});
 const shine=new T.MeshPhongMaterial({vertexColors:true,shininess:75,specular:0xdefcfb});
 const clear=new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.274,shininess:80,specular:0xffffff});
 const silk=new T.MeshBasicMaterial({map:halo,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 function oval(x,y,z,w,h,d,c,m=base){b.emit(sphere,matrix(x,y,z,w,h,d,0,0,0),c,m)}
 function jewel(x,y,z,w,h,c,m=unlit){orb(x,y,z,w,h,w,c,m)}
 function line(path,r,c,m=base,n=6,steps=12){
  const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
  const tube=new T.TubeGeometry(curve,steps,r,n,false);
  b.emit(tube,new T.Matrix4(),c,m);tube.dispose()
 }
 function flake(x,y,z,r,c=cream,n=4){
  const pts=[];
  for(let k=0;k<2*n;k++){
   const a=k*PI/n,l=k%2?.311*r:r;
   pts.push([x+Math.sin(a)*l,y+Math.cos(a)*l])
  }
  face(pts,z,c,unlit)
 }
 function vial(x,y,z,s,c,kind=0){
  at(x,y,z,0,()=>{
   shadow(0,.001,0,.736);
   const a=[.258,.197,.294,.166][kind%4],h=[.288,.38,.221,.33][kind%4];
   oval(0,h,0,a,h,a,0xbbecff,clear);
   oval(0,h*.846,0,a*.979,h*.84,a*.979,c,shine);
   cyl(0,h*1.241,0,a*.901,a*.925,.022,c,unlit,16);
   const neck=2*h+.093;
   cyl(0,neck-.123,0,.089,.13,.233,0xe5f5ee,clear);
   cyl(0,neck+.03,0,.119,.114,.106,gold,metal,12);
   cyl(0,neck+.116,0,.096,.087,.131,oak,base,9);
   ring(0,neck-.063,0,.115,.02,honey,unlit,PI/2,0,0,14);
   jewel(0,neck+.195,0,.061,.096,c);
   at(0,h*.873,a*.967,0,()=>{
    box(0,0,0,.168,.168,.016,cream,base,0,0,.7854);
    box(0,0,.016,.142,.142,.01,night,base,0,0,.7854);
    flake(0,0,.024,.072,cream)
   });
   beam(-a*.48,h*1.147,a*.849,-a*.39,h*1.5,a*.752,.013,0xffffff,unlit,4)
  },s)
 }
 function crop(x,y,z,s,c){
  const geometry=cached('elixirLeaf',()=>{
   const pts=[],idx=[];
   for(let i=0;i<=9;i++){
    const d=i/9,h=Math.sin(PI*d)**.657;
    for(let j=-2;j<=2;j++){
     pts.push(j*.197*h,1.1*d,.393*Math.sin(d*2.9)-.043*j*j*h-.17*d*d);
     if(i&&j>-2){const k=pts.length/3-1;idx.push(k-6,k-5,k,k-6,k,k-1)}
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
  });
  b.emit(geometry,matrix(x,y,z,s,s,s,0,0,0),c,dark)
 }
 function book(x,y,z,w,h,d,c,a){
  at(x,y,z,a,()=>{
   box(0,h*.5,0,w*.975,h*.814,d*.97,0xffda9d);
   for(const u of [.09,.93])box(0,h*u,0,w,h*.18,d,c);
   box(0,h*.5,d*.49,w,h,.041,c);
   for(const s of [-1,1])for(const i of [.306,.392])box(w*i*s,h*.5,d*.49+.023,.031,h,.017,gold)
  })
 }
 function starGate(api){
  const x=-6.383,z=-36.477,sign=brassSign('星釀魔藥課');
  const gate=batch('藏在書架裡的彩瓶',()=>{
   at(x,.75,z,0,()=>{
    shadow(0,0,.29,5.379,2.691);
    for(const s of [-1,1]){
     box(1.767*s,2.212,-.065,.249,4.424,.361,cedar);
     for(const h of [.216,.457,3.428,4.151])box(s*1.767,h,-.065,.32,.136,.429,honey);
     cyl(s*1.767,4.788,-.065,.023,.218,.758,gold,metal,9);
     ring(1.376*s,3.367,.169,.238,.036,honey,metal);
     jewel(1.376*s,3.367,.23,.129,.218,0x75eeff)
    }
    box(0,1.986,-.081,3.461,3.96,.256,ink);
    box(0,2.001,.051,3.15,3.415,.03,teal);
    for(const y of [.298,1.123,3.417,4.09])box(0,y,.045,3.69,.139,.877,oak);
    for(let j=0;j<8;j++)vial(-1.45+j*.413,.373,.23,.716,pick(colors),j);
    for(const k of [-1,1]){
     for(let i=0;i<2;i++)vial(k*(.934+.421*i),1.2,.16,.759+.326*i,colors[(i+(k>0?0:1))%3],i+2)
    }
    for(const r of [.898,.953])ring(0,2.317,.067,r,.019,honey,unlit);
    for(let i=0;i<12;i++){
     const a=TAU*i/12;
     flake(.927*Math.cos(a),2.317+.927*Math.sin(a),.114,.096,honey)
    }
    for(const s of [-1,1]){
     beam(s*1.57,3.394,.288,s*.969,4.637,.288,.052,gold,metal);
     beam(s*.969,4.637,.288,0,4.969,.288,.054,gold,metal);
     for(let i=0;i<6;i++){
      const y=4.145+.163*i;
      beam(s*(1.444-i*.279),4.089,.193,s*(1.444-i*.279),y,.194,.079,teal)
     }
    }
    flake(0,4.669,.436,.321,spark,8);
    box(0,3.808,.388,3.173,.891,.136,cedar);plane(0,3.808,.472,3.061,.784,0xffffff,sign);
    pool(0,.001,.545,4.645,0xa364f9)
   })
  },scene,false);
  const phial=batch('紫色的試飲瓶',()=>{
   vial(0,-.796,0,1.824,0x9953d8);
   for(const s of [-1,1]){
    at(s*.22,-.018,0,0,()=>crop(0,0,0,.671,0xf898ff),1,0,-s*.929)
   }
   for(let i=0;i<17;i++){const a=i*2.397;orb(.714*Math.cos(a),.786*Math.sin(i*11.29),.577*Math.sin(a),.022,.059,.022,spark,unlit)}
  },scene,false);
  phial.position.set(x,2.971,z+.66);
  const glint=glow(x,3.195,z+.567,3.614,0xdf7cff,.74);
  wall(x,z+.192,3.682,1.078,5.88);
  api.portal(x,z+.719,'elixir',1.946);
  api.tick(t=>{
   gate.visible=phial.visible=glint.visible=player.z< -6&&player.z> -49&&Math.abs(player.x)<18&&!riding;
   phial.position.y=3.117+.104*Math.sin(t*2);phial.rotation.y=.773*Math.sin(t*1.36)
  })
 }
 function moonGem(s=1){
  const coords=[];
  for(let i=0;i<=32;i++){
   const a=.212*PI+1.576*PI*i/32;coords.push([.608*Math.cos(a)*s,.608*Math.sin(a)*s])
  }
  for(let i=0;i<=32;i++){
   const a=-.229*PI-1.542*PI*i/32;coords.push([(.223+.527*Math.cos(a))*s,.527*Math.sin(a)*s])
  }
  face(coords,-.079,0xffdd69,unlit,.159);
  flake(.224*s,.063*s,.163,.173*s,0xfff2ac);
  flake(.551*s,.02*s,.144,.061*s,0xfff7cd)
 }
 function notes(i){
  const map=paint(1024,512,(ctx,w,h)=>{
   ctx.fillStyle='#153738';ctx.fillRect(0,0,w,h);
   for(let j=0;j<350;j++){
    ctx.strokeStyle='rgba(173,235,186,'+rand(.009,.054)+')';ctx.lineWidth=rand(2,28);
    const x=rand(-111,1024),y=rand(0,h);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand(60,265),y+rand(-89,86));ctx.stroke()
   }
   ctx.strokeStyle='#bbddd0b0';ctx.lineWidth=3;
   ctx.strokeRect(16,16,w-32,h-32);
   ctx.font='bold 62px "PMingLiU","Microsoft JhengHei",serif';ctx.textAlign='center';
   ctx.fillStyle='#f6dfaa';ctx.fillText(i?'課 後 練 習':'星 釀 魔 藥 課',512,99);
   ctx.beginPath();ctx.moveTo(49,132);ctx.lineTo(973,132);ctx.stroke();
   for(const x of [97,927])compassStar(ctx,x,75,27,4,'#ffca67');
   if(!i){
    ctx.fillStyle='#bff2da';ctx.font='bold 47px "Microsoft JhengHei"';
    ctx.fillText('讓星釀釜記住三味的順序',512,226);
    ctx.font='bold 85px "PMingLiU","Microsoft JhengHei"';
    ctx.fillStyle='#fae4ff';ctx.fillText('夜 莓 貓',512,346);
    ctx.fillStyle='#f6dfaa';ctx.font='bold 60px "Microsoft JhengHei"';ctx.fillText(formula(0),512,448)
   }else{
    for(let j=1;j<3;j++){
     ctx.fillStyle=j===1?'#ffc498':'#d8efff';
     ctx.font='bold 50px "Microsoft JhengHei"';ctx.fillText(coats[j]+'　'+formula(j),512,104+141*j)
    }
    ctx.fillStyle='#c3e7c9';ctx.font='38px "Microsoft JhengHei"';ctx.fillText('調好一杯後　試試左側的換色鏡',512,469)
   }
  });
  return new T.MeshBasicMaterial({map,vertexColors:true})
 }
 function blackboards(api,lesson){
  for(const s of [-1,1]){
   const x=s*6.792,z=-10.946,c=notes(s===1);
   batch('栗博士的授課筆記',()=>at(x,0,z,-s*.218,()=>{
    shadow(0,.01,0,7.767,3.1);
    for(const k of [-1,1]){
     beam(k*2.754,.092,.677,k*2.754,4.633,0,.112,cedar);
     beam(k*2.754,.092,-.677,k*2.754,4.633,0,.094,oak);
     for(const f of [-1,1]){
      oval(k*2.754,.144,.665*f,.262,.163,.262,gold,metal);
      box(k*2.989,3.071,0,.14,3.31,.273,oak);
      jewel(k*2.974,3.082+1.716*f,0,.143,.219,honey,metal)
     }
    }
    box(0,3.071,0,6.084,3.141,.273,cedar);
    box(0,3.071,.122,5.938,3.001,.073,honey);
    plane(0,3.071,.166,5.841,2.916,0xffffff,c);
    box(0,1.502,.174,6.255,.136,.53,oak);
    for(let i=0;i<9;i++)box(rand(-2.74,2.55),1.602,.299,.237,.069,.069,pick(colors),base,rand(-.82,.82));
    box(2.185,1.671,.28,.58,.159,.287,cream);
    box(2.185,1.735,.28,.604,.095,.308,0x5c3854)
   }),scene,false);
   wall(x,z,6.139,2.372,5.145);
   api.action({x,z:z+1.16,r:3.413,y:4.64,lesson:true,label:s<0?'抄下夜莓貓配方':'讀課後練習',run(){
    api.say(s<0?'夜莓貓　'+formula(0)+'。加齊三味後，去中央的星釀釜前按 E。':'杏糖貓　'+formula(1)+'。霜銀貓　'+formula(2)+'。',6500);
    lesson()
   }})
  }
 }
 function astralMosaic(){
  const map=paint(1536,1536,(c,w,h)=>{
   c.translate(w/2,h/2);
   const grad=c.createRadialGradient(0,0,30,0,0,770);grad.addColorStop(0,'#8a395d');grad.addColorStop(.55,'#692644');grad.addColorStop(.82,'#442142');grad.addColorStop(1,'#201e43');
   c.fillStyle=grad;c.beginPath();c.arc(0,0,755,0,TAU);c.fill();
   c.fillStyle='#154356';c.beginPath();c.arc(0,0,472,0,TAU);c.fill();
   const chord=(a,b,u,v,col,w=2)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()};
   const circle=(x,y,r,k,col)=>{c.strokeStyle=col;c.lineWidth=k;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
   for(const r of [242,294,314,336,456,467,482,574,589,686,691,714,734,748])circle(0,0,r,r%2?8:3,'#f1bd6899');
   for(let k=0;k<64;k++){
    c.rotate(TAU/64);
    chord(0,689,0,724,'#d59256',3);
    compassStar(c,0,708,k%4?9:17,4,'#fbd685');
    chord(0,337,0,392,k%2?'#80b8bc':'#fcc371',3);
    if(k%4===0){
     circle(0,526,50,4,'#db926d');circle(0,526,43,1,'#eac871');
     compassStar(c,0,526,34,k%8?5:8,k%8?'#ffa794':'#84ffed');
     for(const s of [-1,1]){
      chord(0,596,s*121,659,'#e7a762',4);chord(s*122,659,s*216,547,'#d29942',4);
      chord(0,322,s*87,407,'#ffd68b');chord(0,448,s*89,407,'#efba66')
     }
     compassStar(c,0,644,24,4,'#ffd799')
    }
    if(k%8===0){
     c.save();c.rotate(PI/8);circle(0,638,28,4,'#ffba69');compassStar(c,0,638,21,4,'#fff2a9');c.restore()
    }
   }
   for(let i=0;i<3300;i++){c.fillStyle=i%2?'#ffffff0d':'#12041d2c';const a=rand(0,TAU),r=rand(0,748);c.fillRect(Math.cos(a)*r,Math.sin(a)*r,rand(1,7),rand(1,4))}
  });
  const rug=new T.MeshBasicMaterial({vertexColors:true,map,alphaTest:.56});
  batch('星紋地氈',()=>plane(0,.045,0,9.665,9.665,0xffffff,rug,0,-PI/2),scene,false)
 }
 function cauldron(api,mix){
  // The TRIPO shell has a blank front. Its independent expression
  // stays on the enamel when the kettle swivels to greet a student.
  const {sin,cos,pow,max}=Math;
  const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x41243e,emissive:0x180d20});
  const brass=new T.MeshPhongMaterial({vertexColors:true,shininess:21,specular:0xb96c39,emissive:0x743507});
  const bronze=0xd78535,leaf=0xffc260,plum=0x321832;
  const turntable=new T.Group(),kettle=new T.Group();
  turntable.name='星釀釜';kettle.name='守夜貓';scene.add(turntable);turntable.add(kettle);
  const skin=creatureSkin(teakettleData,'星釀釜外殼','plush');
  kettle.add(skin.root);skin.root.position.y=.163;skin.root.scale.setScalar(3.5);
  const depth=elixirDepth(teakettleData.face);
  const front=(x,y,pad=.008)=>depth(x,y)+pad;
  function band(y,r,w,col,m=brass){ring(0,y,0,r,w,col,m,PI/2,0,0,72)}
  function sweep(path,radius,c,material=brass,segments=16,n=8,closed=false){
   const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)),closed);
   const geo=new T.TubeGeometry(curve,segments,1,n,closed),pos=geo.attributes.position,normal=geo.attributes.normal;
   const v=V();
   for(let i=0;i<pos.count;i++){
    const t=Math.floor(i/(n+1))/segments,d=typeof radius==='function'?radius(t):radius;
    v.fromBufferAttribute(pos,i).addScaledVector(tempN.fromBufferAttribute(normal,i),d-1);pos.setXYZ(i,v.x,v.y,v.z)
   }
   b.emit(geo,new T.Matrix4(),c,material);geo.dispose()
  }
  batch('黃銅爐座',()=>{
   shadow(0,.048,0,5.3);
   cyl(0,.096,0,1.839,1.926,.134,night,base,64);
   band(.13,1.86,.029,bronze);
   pool(0,.149,0,3.57,0xfb8c2a)
  },turntable,false);
  batch('星釀釜 • 守夜貓的心臟',()=>{
   for(const s of [-1,1]){
    for(let j=0;j<2;j++){
     const pts=[];
     for(let i=0;i<=10;i++){
      const x=.872+.342*i/10,y=1.241+.127*j+(.039+.044*j)*sin(i*.184);
      pts.push([s*x,y,front(s*x,y,.017)])
     }
     sweep(pts,t=>.006+.016*sin(t*PI)**.6,leaf)
    }
   }

   oval(0,1.248,front(0,1.248),.088,.048,.052,0xff846b,shine);
   face([[-.076,1.261],[0,1.17],[.076,1.261]],front(0,1.248,.041),0xff826c,unlit);
   oval(-.026,1.274,front(0,1.248,.05),.025,.009,.006,0xffdfbc,unlit)
  },kettle,false);
  const eyes=[];
  for(const s of [-1,1]){
   const orbit=new T.Group();orbit.name='琥珀眼';kettle.add(orbit);
   const cx=.531*s,cy=1.487;
   orbit.position.set(cx,cy,front(cx,cy,0));
   const project=(u,v,d)=>{
    // Compensate for foreshortening across the rounded cheeks.
    const x=u-.027*s*v,y=v-.031*s*u;
    return [x,y,front(cx+x,cy+y,d)-orbit.position.z]
   };
   function lens(radius,offset,hue){
    const cap=new T.RingGeometry(.0001,radius,48,8),a=cap.attributes.position;
    for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i);
     a.setXYZ(i,...project(x,y,offset-.173*(x*x+y*y)))
    }
    b.emit(cap,new T.Matrix4(),hue,unlit);cap.dispose()
   }
   const iris=batch('金瞳',()=>lens(.31,.031,0xffb12b),orbit,false);
   const pupil=batch('圓瞳',()=>{
    lens(.26,.044,0x321b19);
    oval(...project(.117,.147,.058),.043,.043,.014,0xfffbec,unlit)
   },iris,false);
   const liner=batch('上揚眼尾',()=>{
    const pts=[[-.346,-.022],[-.298,.164],[-.165,.302],[.02,.348],[.2,.31],[.355,.245],[.472,.226],[.578,.264],[.624,.315]];
    sweep(pts.map(([x,y])=>project(s*x,y,.021)),t=>.004+.038*sin(PI*t)**.58,plum,enamel,27);
    sweep(pts.map(([x,y])=>project(s*x,y+.015,.069)),t=>.004+.009*sin(PI*t)**.67,leaf,brass,27)
   },orbit,false);
   const arc=batch('笑眼',()=>{
    const pts=[[-.272,-.05],[-.15,.061],[0,.1],[.154,.063],[.288,-.036]];
    sweep(pts.map(([x,y])=>project(x,y,.023)),t=>.008+.031*sin(PI*t),leaf)
   },orbit,false);
   eyes.push({iris,liner,pupil,arc})
  }
  const smile=batch('抿嘴偷笑',()=>{
   line([1.205,1.157,1.138].map(y=>[0,y,front(0,y,.019)]),.017,leaf,brass);
   for(const s of [-1,1]){
    const pts=[[0,1.144],[.041,1.091],[.119,1.072],[.174,1.095],[.205,s>0?1.163:1.132]];
    if(s>0)pts.push([.181,1.164]);
    sweep(pts.map(([x,y])=>[x*s,y,front(s*x,y,.023)]),.016,leaf,brass,18)
   }
  },kettle,false);
  // The kettle suppresses its giggles until ALL ingredients have been submitted.
  const laugh=batch('忍不住了',()=>{
   const smile=[[-.281,.046],[-.121,.018],[0,.075],[.103,.036],[.265,.094],[.235,-.006],[.162,-.099],[.063,-.155],[-.061,-.159],[-.181,-.111]];
   face(smile,0,0x351027,unlit);
   sweep(smile.map(([x,y])=>[x,y,.007]),.014,leaf,brass,42,7,true);
   face([[-.196,.031],[-.163,-.035],[-.136,.023]],.014,cream,unlit);
   face([[.139,.045],[.181,-.02],[.201,.068]],.014,cream,unlit);
   oval(.013,-.102,.015,.105,.048,.014,0xef6572,unlit)
  },kettle,false);
  laugh.position.set(0,1.094,front(0,1.094,.027));
  const flames=batch('爐心',()=>{
   for(const side of [1,-1])for(let i=0;i<3;i++){
    const path=[[0,.195],[-.031,.258],[.021,.351],[.012,.428],[.02,.54]];
    const s=1-.265*i;
    sweep(path.map(([x,y])=>[x*s,.185+s*(y-.185),side*(1.112+.064*i)]),t=>.143*s*(1-t**1.34)*(.53+.56*sin(t*PI*1.4)),[0xff6922,0xffb833,0xfff4a6][i],unlit,20,14)
   }
  },turntable,false);
  const coal=glow(0,.338,0,1.68,0xff6f19,.61);turntable.add(coal);coal.position.z=1.626;
  obstacle(0,0,1.967,2.38);
  const liquid={value:new T.Color(0x9c32fc)},power={value:0};
  const surface=new T.Mesh(new T.CircleGeometry(1.06,64),new T.ShaderMaterial({
   uniforms:{t:clockUniform,dye:liquid,energy:power},
   vertexShader:`varying vec2 point;
    void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:noiseGLSL+`varying vec2 point;uniform float t;uniform vec3 dye;uniform float energy;
   void main(){
    float r=length(point);float a=5.2*r+t*.67;
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*point;
    float soft=fbm(q*2.33+.17*t);
    float whirl=1.-smoothstep(.0,.37,abs(q.y+.18*(soft-.5)));
    vec3 color=dye*(.39+1.15*whirl)+soft*vec3(.21,.109,.35);
    color+=mix(vec3(.64,.33,.62),vec3(.025,.628,.73),smoothstep(.1,.7,r))*pow(whirl,3.)*(.5+soft);
    color+=vec3(.16,.53,.58)*pow(r*.943,19.)+vec3(.59,.39,.41)*energy;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
  }));
  surface.rotation.x=-PI/2;surface.position.set(0,2.296,.114);kettle.add(surface);
  const aura=glow(0,2.341,0,4.28,0xc273ff,.61);
  const glowFire=new T.PointLight(0xcb3dff,6.17,6.4);glowFire.position.set(0,2.631,.12);scene.add(glowFire);
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,18,14),new T.MeshPhongMaterial({transparent:true,opacity:.58,shininess:81,depthWrite:false,specular:0xffffff}),33);
  bubbles.frustumCulled=false;turntable.add(bubbles);
  const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),72);
  flecks.frustumCulled=false;turntable.add(flecks);
  const vapor=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.23,blending:T.AdditiveBlending});
  const wisps=batch('捲尾蒸氣',()=>{
   const path=[[-.093,0,.156],[-.138,.26,.06],[.168,.526,.02],[.489,.831,-.047],[.386,1.131,-.044],[.091,1.279,.007],[-.249,1.171,.07],[-.384,.946,.069],[-.307,.817,.096]];
   sweep(path,t=>.17*(1-t**2.47),0xf2b4ff,vapor,44,11);
   sweep(path,t=>.082*(1-t**1.61),0xc3beff,vapor,44,9);
   flake(.041,.949,.067,.097,spark)
  },turntable,false);
  const medallion=batch('煉金星圖',()=>{
   for(const r of [1.96,2.046,2.369,2.421])ring(0,0,0,r,.015,cream,unlit,0,0,0,72);
   for(let j=0;j<24;j++){
    const a=TAU*j/24;
    flake(cos(a)*2.209,sin(a)*2.209,.015,j%3?.067:.174,0xdbffff,4);
    if(j%3===0)beam(1.921*cos(a),1.921*sin(a),0,1.921*cos(a+.75*PI),1.921*sin(a+.75*PI),0,.014,honey,unlit,4)
   }
  },scene,false);
  let elapsed=10,failed=false;
  const ramp=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
  api.tick((t,dt,p)=>{
   elapsed+=dt;
   const powerLevel=mix.strength(),c=mix.tint();
   const giggle=failed?ramp((elapsed-.35)/.16)*ramp((2.65-elapsed)/.42):0;
   const delight=failed?0:ramp(elapsed/.2)*ramp((1.53-elapsed)/.56);
   const surprise=failed?ramp(elapsed/.14)*ramp((.414-elapsed)/.14):0;
   const yawAim=riding?.metacat?.42:Math.hypot(p.x,p.z)<8.3?Math.atan2(p.x,p.z):0;
   const diff=yawAim-turntable.rotation.y;
   turntable.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*4));
   const wobble=sin(23*elapsed),bounce=.5+.5*cos(21*elapsed);
   kettle.rotation.z=.052*wobble*giggle;
   kettle.position.y=.099*bounce*giggle+.026*delight;
   kettle.scale.y=1+.022*wobble*giggle+.021*surprise;
   const blink=elapsed>2.76?pow(max(0,cos(t*1.57)),640):0;
   for(const {iris,pupil,liner,arc} of eyes){
    const open=1-max(giggle,blink);
    iris.visible=liner.visible=open>.64;arc.visible=!iris.visible;
    iris.scale.y=liner.scale.y=.7+.3*open;
    pupil.position.set(.006*sin(1.6*t),.006*cos(1.8*t)+.005*surprise,.006);
    const dilation=1+.064*surprise-.043*delight-.017*sin(t*2.1);
    pupil.scale.set(dilation,dilation,1)
   }
   smile.visible=giggle<.19;laugh.visible=!smile.visible;
   laugh.scale.set(1,giggle*(.86+.134*wobble),1);
   smile.scale.x=1+.13*delight;
   flames.scale.y=1+.07*sin(t*10)+.06*cos(t*17);
   flames.rotation.z=.05*sin(t*7);coal.material.opacity=.694+.135*sin(12*t);
   power.value=powerLevel;liquid.value.lerp(tint(c),1-Math.exp(-6*dt));
   aura.material.color.copy(liquid.value);aura.material.opacity=.39+.046*sin(t*4.1)+powerLevel*.22;
   glowFire.color.copy(liquid.value);glowFire.intensity=5.76+1.39*sin(t*3.49)+10.1*powerLevel;
   wisps.position.y=2.228;wisps.rotation.y=.232*sin(t*1.244);wisps.scale.y=.973+.073*cos(t*2)+powerLevel*.34;
   medallion.visible=powerLevel>.032&&!failed;medallion.rotation.set(.126*cos(t),t*.761,.244*sin(t));
   medallion.position.y=2.296+1.56*powerLevel;medallion.scale.setScalar(powerLevel);
   const burst=max(powerLevel,giggle);
   bubbles.count=4+Math.round(29*burst);
   for(let i=0;i<bubbles.count;i++){
    const v=(i*.618+t*(.247+.029*(i%7)))%1,a=i*2.393+t*1.36,r=(.246+.119*(i%6))*(1-.291*v);
    const size=pow(sin(PI*v),.657)*(.068+.024*(i%4))*(1+.34*burst)*(i<4?1:burst);
    const x=i<4?-.52-.292*v+.152*cos(a):cos(a)*r;
    bubbles.setMatrixAt(i,matrix(x,2.286+v*(1.162+.099*(i%5)+1.843*burst),sin(a)*r,size,size,size,0,0,0));
    bubbles.setColorAt(i,giggle>0?tint(colors[i%3]):i%2?liquid.value:tint(0xe3fcff))
   }
   bubbles.instanceMatrix.needsUpdate=bubbles.instanceColor.needsUpdate=true;
   for(let i=0;i<flecks.count;i++){
    const f=(t*(.177+.021*(i%7))+i*.22373)%1,r=(.343+.091*(i%7))+burst*2.719*f,a=t*.836+i*2.398+f*2.3;
    const s=(.012+.003*(i%6))*sin(f*PI)*(1+burst*.68);
    flecks.setMatrixAt(i,matrix(r*sin(a),2.308+f*(i%3?.028:1.374)+f*burst*3.71,r*cos(a),s,s*1.36,s,0,a,0));flecks.setColorAt(i,i%4?tint(cream):liquid.value)
   }
   flecks.instanceMatrix.needsUpdate=flecks.instanceColor.needsUpdate=true
  });
  return mistake=>{failed=mistake;elapsed=0}
 }
 function desk(x,z,idx){
  const s=x<0?-1:1;
  const placard=brassSign(idx===3?'換色鏡':names[idx]);
  const accent=[claret,0x326883,teal,0x552762][idx];
  const mark=colors[idx]||0xe29cff;
  batch('星釀課桌',()=>at(x,0,z,0,()=>{
   shadow(0,.011,0,6.97,3.708);
   for(const sign of [-1,1])for(const dir of [-1,1]){
    at(1.724*sign,0,.737*dir,0,()=>{
     cyl(0,.133,0,.141,.207,.266,cedar);
     cyl(0,.612,0,.143,.101,.861,oak);
     for(const y of [.192,.333,.922,1.04])cyl(0,y,0,.161,.164,.062,gold,metal);
     oval(0,.422,0,.184,.163,.183,cedar)
    })
   }
   box(0,.97,0,3.921,.401,1.958,cedar);
   box(0,.842,0,3.954,.029,1.976,gold);
   box(0,1.19,0,4.217,.123,2.187,oak);
   box(0,1.123,0,4.11,.058,2.102,gold);
   for(const k of [-1,1]){
    box(0,.973,k*1.019,2.356,.057,.12,honey);
    box(1.427*k,.996,1.007,.691,.21,.054,oak);
    oval(1.427*k,.996,1.064,.048,.055,.079,honey,metal)
   }
   box(0,1.263,0,1.525,.022,2.198,accent);
   for(const y of [.676,1.036])for(const side of [-1,1])box(0,y,1.114,1.56,.034,.051,honey);
   box(0,.867,1.124,1.713,.509,.1,ink);
   plane(0,.867,1.184,1.671,.449,0xffffff,placard);
   for(const k of [-1,1]){
    box(.694*k,1.284,0,.031,.015,2.197,spark);
    box(.694*k,.949,1.098,.031,.699,.041,spark)
   }
   for(const [y,r,h,c] of [[1.329,.927,.11,cedar],[1.406,.884,.056,honey],[1.49,.817,.114,teal],[1.589,.919,.092,gold],[1.653,.849,.049,night]]){
    cyl(0,y,0,r,r,h,c,base,32);
   }
   for(let j=0;j<13;j++){
    const a=j*TAU/13;
    jewel(.819*Math.sin(a),1.484,.819*Math.cos(a),.036,.064,mark)
   }
   for(let j=0;j<3;j++)book(-1.483,1.25+j*.155,.245,.873,.155,.669,pick(bookColors),rand(-.166,.144));
   openBook(-1.493,1.736,.239,.968,.332);
   for(let j=0;j<5;j++){
    const f=j%2;
    vial(1.241+.477*f,1.262,-.604+.323*j,j===2?1.01:rand(.566,.822),j===1?0xfcc975:mark,j)
   }
   for(let j=0;j<3;j++)vial(-1.848+.388*j,1.262,-.615,.56+j*.151,pick(colors),j+1);
   pool(0,1.683,0,2.377,mark)
  }),scene,false);
  wall(x,z,4.254,2.29,1.853);obstacle(x,z,1.051,3.78);
  const light=glow(x,2.549,z,3.119,mark,.51);
  return light
 }
 function flower(g){
  const layers=[],pose=new T.Object3D();
  pose.rotation.order='YXZ';
  batch('紅蓮 • 葉脈',()=>{
   cyl(0,.079,0,.713,.512,.158,teal);
   ring(0,.15,0,.723,.038,gold,metal,PI/2);
   cyl(0,.156,0,.69,.69,.024,0x34918e,shine,32);
   for(let i=0;i<9;i++)at(0,.173,0,i*TAU/9,()=>{
    crop(0,0,0,.708,i%2?0x3ab166:0x27866c)
   },1,1.481);
   for(let i=0;i<11;i++){
    const a=i*TAU/11;
    beam(0,.32,0,.183*Math.sin(a),1.126,.183*Math.cos(a),.019,lightGold,unlit,4);
    jewel(.183*Math.sin(a),1.136,.183*Math.cos(a),.046,.094,cream)
   }
   jewel(0,1.313,0,.191,.326,0xffbc44);
   plane(0,1.258,0,2.31,2.31,0xff9965,silk)
  },g,false);
  for(let k=0;k<3;k++){
   const n=10-k*2;
   // All petals in a whorl breathe together. Build the veins and the
   // lamina only once, then use one instance per direction.
   const petalGroup=new T.Group();
   batch('紅蓮花瓣',()=>{
     const u=(f,d)=>[d*.309*Math.sin(PI*f)**.748,1.198*f,.283*Math.sin(PI*f*.974)+.225*f**6-.092*d*d*Math.sin(PI*f)];
     const pos=[],idx=[],rgb=[];
     for(let j=0;j<=15;j++)for(let m=0;m<=6;m++){
      const f=j/15,d=m/3-1,n=pos.length/3;
      pos.push(...u(f,d));
      const color=new T.Color([0x810c46,0xa61c43,0xc73459][k]).lerp(tint([0xff4b6d,0xff8a95,0xffb073][k]),f**2*.9+.076*d*d);
      rgb.push(...color.toArray());
      if(j&&m)idx.push(n-8,n-7,n,n-8,n,n-1)
     }
     const geom=new T.BufferGeometry();
     geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
     geom.setIndex(idx);geom.computeVertexNormals();
     const leaf=new T.Mesh(geom,dark);leaf.name='焰心花瓣';petalGroup.add(leaf);
     for(const d of [-1,1])line(Array.from({length:11},(_,i)=>u(.28+.072*i,d)),.0075,0xff9f79,unlit,4,11);
     line(Array.from({length:12},(_,i)=>{const [x,y,z]=u(.179+.074*i,0);return [x,y,z+.006]}),.0065,0xff996e,unlit,4,13);
     jewel(0,1.196,.246,.027,.048,cream)
   },petalGroup,false);
   const layer=[];
   petalGroup.traverse(m=>{
    if(!m.isMesh)return;
    const parts=new T.InstancedMesh(m.geometry,m.material,n);
    parts.name=m.name;parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    // The petal tips move in a sphere about the common stem.
    parts.boundingSphere=new T.Sphere(V(0,.63,0),1.46);
    g.add(parts);layer.push(parts)
   });
   layers.push(layer)
  }
  const unfold=(t,f)=>{
   for(let k=0;k<layers.length;k++){
    const layer=layers[k],n=layer[0].count;
    pose.position.set(0,.58+.029*k,0);pose.scale.setScalar(.935-k*.089);
    pose.rotation.x=.979-.365*k+.09*Math.sin(t*1.613+k)+.146*f;
    for(let i=0;i<n;i++){
     pose.rotation.y=i*TAU/n+.267*k;pose.updateMatrix();
     for(const mesh of layer)mesh.setMatrixAt(i,pose.matrix)
    }
    for(const mesh of layer)mesh.instanceMatrix.needsUpdate=true
   }
   g.rotation.y=.16*t
  };
  unfold(0,0);return unfold
 }
 function moonwell(g){
  batch('糖晶天球',()=>{
   cyl(0,.177,0,.225,.457,.261,teal);
   for(const y of [.101,.173,.283])ring(0,y,0,.46-y*.775,.037,gold,metal,PI/2);
   for(const k of [-1,1]){
    line([[0,.12,0],[k*.616,.169,.083],[k*.936,.517,.052],[k*.985,1.122,0]],.062,gold,metal);
    jewel(k*.985,1.074,0,.115,.227,0xffbc53);
    for(let j=0;j<4;j++){
     const a=j*.436+.143;
     jewel(k*Math.sin(a)*.721,.899-Math.cos(a)*.721,.323,.087,.193,j%2?0xffe382:0xfff5d5)
    }
   }
   ring(0,1.123,0,1.031,.033,gold,metal);ring(0,1.123,0,.988,.009,cream,unlit);
   flake(0,2.188,.013,.169,cream)
  },g,false);
  const moon=batch('月糖',()=>moonGem(1.06),g,false);
  const orbits=batch('糖晶黃道',()=>{
   ring(0,0,0,.823,.013,honey,unlit,PI/2);
   ring(0,0,0,.883,.038,gold,metal,1.166);
   for(let k=0;k<12;k++){
    const a=k*TAU/12;
    jewel(.877*Math.cos(a),0,.877*Math.sin(a),.073,.124,k%3?0xffdb63:0x53ffed)
   }
  },g,false);
  orbits.position.y=1.123;
  return (t,f)=>{
   g.rotation.y=.486*Math.sin(t*.823);
   moon.position.y=1.126+.087*Math.cos(t*1.674);
   moon.rotation.z=.13*Math.sin(t*1.218);orbits.rotation.set(.38*Math.cos(t*.751),t*(.736+f*.002),.319)
  }
 }
 // A single atlas holds the forewing and the swallowtail. Gold follows
 // the outside edge; each crescent follows the leading fan of veins.
 function dreamSilk(){
  return paint(512,768,c=>{
   c.lineCap=c.lineJoin='round';
   const gradient=(x,y,r,colors)=>{
    const brush=c.createRadialGradient(x,y,0,x,y,r);
    for(const [t,v] of colors)brush.addColorStop(t,v);
    return brush
   };
   const fill=(path,col)=>{c.fillStyle=col;c.fill(new Path2D(path))};
   const stroke=(path,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(path))};
   function tear(x,y,angle,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=color;c.fill()
   }
   const edge='#292056',vanilla='#fff4c1';
   function panel(path,brush){
    stroke(path,edge,14);fill(path,brush);stroke(path,'#f9cb7c',4.5);
    c.save();c.clip(new Path2D(path))
   }
   panel('M13 344 C34 240 87 150 211 87 C309 38 436 9 475 17 C509 24 484 103 473 131 Q453 164 458 183 Q450 201 436 218 Q420 234 418 253 Q402 276 378 289 Q355 303 346 320 C244 373 81 377 13 344Z',
    gradient(39,333,475,[[0,'#ffe7a9'],[.15,'#a6ffef'],[.35,'#47dfed'],[.64,'#4287e4'],[.85,'#5942a4'],[1,edge]]));
   fill('M18 335 Q125 95 438 54 C257 105 187 151 18 335 M20 342 Q178 162 382 166 Q220 171 20 342 M21 345 Q192 254 318 265 Q168 274 21 345','#efffff4f');
   fill('M451 37 Q433 95 412 116 Q420 135 393 164 Q392 196 353 215 Q352 241 302 266 Q296 289 248 305 Q225 341 129 365 L507 391 L525 2Z','#211b61a6');
   for(const path of [
    'M17 340 Q203 119 462 49','M125 233 Q154 156 255 75',
    'M25 341 Q154 243 296 254 Q365 253 419 209',
    'M66 330 Q138 292 248 307 Q301 317 363 286'
   ]){
    stroke(path,'#1d458a7d',6);stroke(path,'#f3fdd293',2)
   }
   for(const [x,y,a] of [[453,77,.39],[428,144,.69],[393,201,.81],[347,254,1],[286,303,1.16],[205,338,1.29]]){
    tear(x,y,a,7.3,19,'#94e8ff');tear(x-2,y-3,a,3.75,11,vanilla)
   }
   fill('M298 131 C245 136 212 204 267 228 C303 246 341 221 344 192 C304 224 249 178 298 131Z',vanilla);
   compassStar(c,315,158,32,4,'#fffad6',.29);
   for(const [x,y,r] of [[350,143,7],[226,170,10],[197,236,8],[366,112,13],[304,284,7]])compassStar(c,x,y,r,4,vanilla,.32);
   c.restore();

   panel('M15 420 C118 397 370 385 437 421 Q459 438 424 477 Q384 499 378 527 Q365 558 329 570 Q306 577 298 609 C281 690 337 698 293 750 C278 706 242 687 226 644 Q208 613 184 616 Q150 620 134 594 Q94 594 87 572 C40 553 24 473 15 420Z',
    gradient(53,436,343,[[0,'#ffe7a9'],[.15,'#87fcf0'],[.44,'#44cbe6'],[.68,'#8e77ea'],[.86,'#47398f'],[1,edge]]));
   fill('M17 423 C94 426 277 477 286 605 Q248 490 17 423 M23 428 Q160 474 192 589 Q149 500 23 428','#f4edff69');
   for(const path of ['M26 423 Q155 466 193 606','M30 423 Q254 463 293 610','M72 433 Q216 440 390 445']){
    stroke(path,'#3828766b',7);stroke(path,'#fff3c0ab',2)
   }
   fill('M33 506 Q177 655 254 538 Q302 512 313 486 Q351 482 384 414 L462 384 L484 785 L55 780Z','#231c628c');
   for(const [x,y,r] of [[229,551,14],[186,580,7],[339,467,9],[116,553,6],[370,432,5]])compassStar(c,x,y,r,4,'#eeffff',.35);
   fill('M292 722 C269 669 213 622 261 544 Q270 570 285 571 Q267 638 292 722Z','#8ae3ff');
   fill('M299 567 Q282 494 258 485 Q295 480 306 451 Q307 488 350 495 Q314 509 299 567Z','#4c2d7e');
   compassStar(c,301,495,49,4,vanilla,.39);compassStar(c,301,495,27,4,'#55ceda',.47);
   c.restore()
  })
 }
 // Separate, cupped panels all share a draw. The trailing edge follows the
 // stroke with a slight delay. Side and camber are in the mesh's rest pose.
 function dreamWings(){
  const vertices=[],uv=[],indices=[],cols=10,rows=6,stride=cols+1;
  for(const side of [-1,1])for(const hind of [false,true]){
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,a=vertices.length/3;
    vertices.push(side*(512*u+2)*.00193,(hind?62-384*v:351-384*v)*.00193,
     (hind?-.037:.007)+.095*u*(1-u)-.142*u*(v-.41)**2);
    uv.push(u,(hind?.5:1)-.5*v);
    if(i&&j)indices.push(a-stride-1,a-stride,a,a-stride-1,a,a-1)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  const beat=new T.InstancedBufferAttribute(new Float32Array(9),3);
  beat.setUsage(T.DynamicDrawUsage);geo.setAttribute('beat',beat);
  const material=new T.ShaderMaterial({
   uniforms:{silk:{value:dreamSilk()},...T.UniformsUtils.clone(T.UniformsLib.fog)},
   side:T.DoubleSide,fog:true,
   vertexShader:`
    attribute vec3 beat;
    varying vec2 st;varying vec3 sheen;
    #include <fog_pars_vertex>
    void main(){
     st=uv;
     vec3 p=position;
     float u=abs(p.x);
     float fold=beat.x-beat.y*(.22*u*u-.12*p.y);
     float c=cos(fold),s=sin(fold);
     p.x=sign(p.x)*(u*c+p.z*s);
     p.z=p.z*c-u*s;
     vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mvPosition;
     float flash=max(0.,1.-abs(fold+1.15*u-.86)*2.);
     sheen=mix(vec3(.91,.97,1.),vec3(1.18,.78,1.14),beat.z)+vec3(.22,.26,.1)*flash*flash;
     #include <fog_vertex>
    }`,
   fragmentShader:`
    uniform sampler2D silk;
    varying vec2 st;varying vec3 sheen;
    #include <fog_pars_fragment>
    void main(){
     vec4 dye=texture2D(silk,st);
     if(dye.a<.42)discard;
     gl_FragColor=vec4(sheen*dye.rgb,1.);
     #include <colorspace_fragment>
     #include <fog_fragment>
    }`
  });
  const wings=new T.InstancedMesh(geo,material,3);wings.name='夢蝶・月弧與星尾';
  return {wings,beat}
 }
 function butterfly(g,mix){
  const leafColors=[0x195542,0x37a874,0x279eac,0x53c791];
  batch('夢蝶棲處',()=>{
   for(let i=0;i<21;i++)at(0,.042,0,i*2.391,()=>crop(0,.005,0,rand(.46,.997),pick(leafColors)),1,rand(.692,1.316));
   for(let j=0;j<12;j++){
    const a=j*2.27,x=.596*Math.sin(a),z=.596*Math.cos(a);
    const h=rand(.285,.707);
    beam(x*.57,.063,z*.57,x,h,z,.019,teal);
    for(let k=0;k<5;k++)orb(x+.054*Math.sin(k*1.257),h,z+.054*Math.cos(k*1.257),.059,.047,.064,j%2?0xffd5e6:0xff837f,flat,1);
    jewel(x,h+.056,z,.043,.059,cream)
   }
  },g,false);
  const body=batch('夢蝶',()=>{
   const bead=cached('dreamPearl',()=>new T.SphereGeometry(1,9,6));
   function pearl(x,y,z,w,h,d,col){
    b.emit(bead,matrix(x,y,z,w,h,d,0,0,0),col,base)
   }
   pearl(0,-.133,0,.043,.169,.043,0x472e69);
   pearl(0,.017,0,.079,.126,.081,0x604979);
   pearl(0,.152,.022,.077,.071,.072,0x564075);
   cyl(0,.097,.009,.067,.077,.02,gold,base,10);
   for(const s of [-1,1]){
    line([[s*.029,.179,.034],[s*.043,.295,.066],[s*.123,.391,.093],[s*.168,.428,.102],[s*.174,.454,.107]],.0075,honey,unlit,4,9);
    orb(s*.043,.154,.077,.025,.031,.019,0x1c173c,base,1);
    jewel(s*.046,.166,.094,.009,.011,0xfff1c5);
    jewel(s*.174,.454,.107,.016,.026,cream);
    flake(0,.018,s*.083,.068,cream);
    jewel(0,.018,s*.085,.023,.029,0x6fe7fa)
   }
   for(const [y,w] of [[-.116,.045],[-.208,.04],[-.284,.02]])cyl(0,y,0,w,w,.01,honey,unlit,10)
  },new T.Group(),false);
  const {wings,beat}=dreamWings(),pose=new T.Object3D();
  const flock=[wings,...body.children.map(m=>{
   const bodies=new T.InstancedMesh(m.geometry,m.material,3);
   bodies.name=m.name;return bodies
  })];
  for(const layer of flock){
   layer.instanceMatrix.setUsage(T.DynamicDrawUsage);
   layer.boundingSphere=new T.Sphere(V(0,1.47,0),2.33);
   g.add(layer)
  }
  let changed=-10,selected;
  return (t,f)=>{
   const held=mix.batch().includes('2');
   if(selected!==undefined&&held!==selected)changed=t;
   selected=held;
   const {sin,cos}=Math,lift=Math.sin(PI*clamp((t-changed)/1.34,0,1))**2;
   for(let i=0;i<3;i++){
    const a=t*(i?1.08:.87)+i*PI,small=i>0;
    const stroke=t*(small?12.67:8.41)+.47*sin(2.35*t+i)+i*2.41+lift*.43;
    const spread=small?.546:.567-.097*f;
    const fold=.298+spread*(sin(stroke)-.141*cos(stroke*2))+.089*lift;
    beat.setXYZ(i,fold,cos(stroke),i*.46);
    const r=small?1.271+.107*lift:.095;
    pose.position.set(r*cos(a),1.443+(small?.296:.074)*cos(a*1.56)+.044*sin(stroke-.72)+.345*lift,
     (small?.94:.128)*sin(a));
    pose.rotation.set((small?.114:.251)+.086*cos(stroke-.53),small?-.85*sin(a):.187*cos(a)-.21,
     .147*cos(a*1.78+i)+.124*lift,'YXZ');
    pose.scale.setScalar(small?.311:1);pose.updateMatrix();
    for(const layer of flock)layer.setMatrixAt(i,pose.matrix)
   }
   for(const layer of flock)layer.instanceMatrix.needsUpdate=true;
   beat.needsUpdate=true
  }
 }
 function mirror(g){
  batch('星月換色鏡',()=>{
   cyl(0,.12,0,.482,.694,.224,claret);ring(0,.208,0,.548,.041,gold,metal,PI/2);
   for(const s of [-1,1]){
    line([[.1*s,.13,0],[.854*s,.221,0],[1.119*s,.604,.015],[1.006*s,1.276,0]],.067,gold,metal);
    jewel(s,1.44,0,.112,.22,spark);
    for(let i=0;i<3;i++)jewel(s*(.991-.042*i),.478+.19*i,.099,.041,.086,0x85ffff)
   }
   for(const r of [.897,.946,.991])ring(0,1.263,0,r,r===.946?.047:.017,honey,metal);
   oval(0,1.263,0,.887,.887,.111,0x482560,shine);
   for(let j=0;j<16;j++){const a=j*PI/8;flake(.817*Math.cos(a),1.263+.817*Math.sin(a),.13,j%2?.031:.069,cream)}
   for(let j=0;j<3;j++)jewel((j-1)*.306,2.297-.097*Math.abs(j-1),0,.096,.176,colors[j]);
   oval(0,1.267,.126,.463,.368,.139,night);
   for(const s of [-1,1]){
    face([[s*.058,1.496],[s*.465,1.776],[s*.386,1.307]],.188,night,unlit);
    face([[s*.136,1.513],[s*.412,1.698],[s*.359,1.369]],.207,0xf696a7,unlit);
    oval(s*.189,1.297,.264,.087,.112,.031,spark,unlit);
    oval(s*.183,1.297,.293,.021,.072,.021,ink);
    for(let i=0;i<3;i++)beam(s*.228,1.126+.041*i,.246,s*.599,1.019+i*.145,.219,.009,cream,unlit);
    for(let k=0;k<3;k++)oval(s*.539+(k-1)*.056,.934+.065*(k%2),.16,.029,.038,.026,0xffabca,unlit);
    oval(s*.539,.851,.16,.071,.058,.024,0xffabca,unlit)
   }
   oval(0,1.183,.269,.053,.036,.043,0xf7809e);
   flake(0,1.822,.169,.119,cream)
  },g,false);
  return t=>{g.rotation.y=.4+.335*Math.cos(t*.571)}
 }
 function station(i,x,z,api,mix){
  const glint=desk(x,z,i);
  const g=new T.Group();scene.add(g);g.position.set(x,1.712,z);
  const animate=[flower,moonwell,butterfly,mirror][i](g,mix);
  const seen=()=>i===3?unlocked():mix.batch().includes(String(i));
  api.action({x,z,y:3.942,r:3.29,element:i,done:seen,
   label:()=>i===3?(unlocked()?'換色鏡　·　'+coats[coat()]:'看看換色鏡'):seen()?'取回'+names[i]:'送入釜中　·　'+names[i],
   run(){if(i===3)mix.mirror();else mix.add(i,x,z)}
  });
  api.tick((t,dt,p)=>{
   const f=clamp((4.29-Math.hypot(x-p.x,z-p.z))*.45,0,1);
   glint.material.opacity=.331+.081*Math.sin(t*3)+.241*f;
   g.position.y=1.687+.041*Math.sin(t*1.472+i);
   animate(t,f)
  })
 }
 const card=()=>document.getElementById('lesson');
 function hub(){
  if(active.id!=='elixir'){card().hidden=true;return}
  card().hidden=false
 }
 function classroom(api){
  buildElixirHall(api);
  const owl=buildElixirTutor(api);
  for(const s of [-1,1]){
   wall(s*11.535,0,2.112,34.28,19);
   wall(0,s*16.431,23.711,1.729,19)
  }
  wall(0,-9.266,5.917,2.741,4.989);
  api.portal(0,15.163,'campus',2.045,[-6.383,-34.03,PI,-.042]).label='返回藏書大廳';
  let book=api.get('book',0),order=api.get('mix',''),vigor=0,prof=0,flash=0;
  let tintAt=order?colors[+order.at(-1)]:0x9929fc;
  const recommended=()=>{
   const next=recipes.findIndex((r,i)=>!(book&1<<i)&&r.startsWith(order));
   if(next!==-1)return next;
   const match=recipes.findIndex(r=>r.startsWith(order));
   return match<0?0:match
  };
  const count=()=>recipes.filter((_,i)=>book&1<<i).length;
  const next=()=>recipes[recommended()][order.length];
  const points=[[-6.177,5.313],[6.177,5.313],[6.177,-2.174],[-6.177,-2.174]];
  const guideHint=()=>{
   if(order.length===3)return '回到中央的星釀釜前按 E。';
   if(!recipes.some(r=>r.startsWith(order)))return '順序不對。再按一次剛才的材料，可以取回來。';
   return '下一味　'+names[+next()]+'。按 4 讓引路星帶路。'
  };
  function update(){
   const best=recommended(),ok=recipes.some(r=>r.startsWith(order));
   const held=[...order].map(s=>+s),done=order.length===3;
   const row=[...recipes[best]].map((item,i)=>{
    const id=held[i]??Number(item);
    return '<span class="'+(held[i]===undefined?'':ok?'poured':'wrong')+'">'+(held[i]===undefined?'◇':'✦')+' '+names[id]+'</span>'
   });
   const guide=ok?(done?'星釀釜已經沸騰':'試作　'+coats[best]):'再選一次，取回放錯的材料';
   card().innerHTML='<strong>'+guide+'</strong><div>'+row.join(' › ')+'</div><small>配方　'+count()+' / 3　·　'+(unlocked()?'Z 變身　X 招手':'4 引路')+'</small>';
  }
  const parcels=colors.map((c,i)=>{
   const g=batch('遠送的魔法材料',()=>{
    vial(0,-.425,0,1.041,c,i);ring(0,0,0,.512,.015,cream,unlit);
    for(let j=0;j<12;j++){const a=TAU*j/12;flake(.513*Math.sin(a),.513*Math.cos(a),0,.059,c)}
    plane(0,0,0,2.86,2.86,c,silk)
   },scene,false);
   g.visible=false;return {g,age:10}
  });
  function add(i,x,z){
   const remove=order.includes(String(i));
   order=remove?order.replace(String(i),''):order+i;
   api.set('mix',order);update();api.burst(x,2.716,z,colors[i]);
   const f=parcels[i];f.age=0;f.reverse=remove;
   tintAt=order?colors[+order.at(-1)]:0x9929fc;
   api.say((remove?'取回了':'送入釜中　')+names[i]+'。'+guideHint(),4300)
  }
  function mirror(){
   if(!book){api.say('鏡子上浮出兩個字。「喵嗚。」先去試做一杯變身魔藥吧。');return}
   let n=coat();
   for(let i=0;i<3;i++){
    n=(n+1)%3;if(book&1<<n)break
   }
   set('coat',n);set('cat',true);first=false;turn=time;
   wave();api.say('換色鏡映出了'+coats[n]+'。'+(count()===1?'抄下課後練習，再做一杯就能換色。':'按 Z 能在貓和人之間切換。'),4900)
  }
  const mix={batch:()=>order,tint:()=>tintAt,strength:()=>clamp(vigor,0,1),add,mirror};
  function startLesson(){prof=4.7;api.set('lesson',true)}
  function teach(){
   startLesson();api.burst(.545,3.115,-7.881,0xffdc62);
   const hint=count()===3?'「三種顏色都調出來啦！去換色鏡前試試。按 Z 變身，按 X 向我揮揮爪子。」':
    '「'+coats[recommended()]+'要照這個順序喔！'+formula(recommended())+'。選錯的話，再按一次就能取回。」';
   api.say('栗博士　'+hint,7500)
  }
  api.action({x:0,z:-7.889,r:3.113,y:4.83,label:'請教栗博士',professor:true,done:()=>!!api.get('lesson'),run:teach});
  blackboards(api,startLesson);
  astralMosaic();const react=cauldron(api,mix);points.forEach(([x,z],i)=>station(i,x,z,api,mix));
  function brew(){
   if(order.length!==3){api.say('星釀釜　「喵？」　'+guideHint(),3900);return}
   const answer=recipes.indexOf(order);react(answer<0);
   prof=6.75;vigor=1.34;
   if(answer<0){
    api.burst(0,2.686,.525,0x67fd93);
    api.say('噗！一鍋彩泡。試試取回第二味，再加回去，最後兩味就能互換。',6000);return
   }
   book|=1<<answer;order='';api.set('book',book);api.set('mix','');api.set('coat',answer);api.set('cat',true);
   update();first=false;delight=-1;turn=time;
   const preserve=thirdDistance;flash=0;
   api.ride({name:'星釀魔藥課　·　'+coats[answer],title:'變身術　·　'+coats[answer],duration:8.44,metacat:true,
    controls:'Q 留下明信片　·　Esc 回到課堂',
    farewell:'你學會了'+coats[answer]+'！按 Z 變回人或貓，按 X 揮爪。再做其他配方，就能到換色鏡換毛色。',
    frame(age,dt,ride){
     const p=clamp((age-1.126)/2.662,0,1),f=p*p*(3-2*p);
     vigor=clamp(1.756-age*.427,.06,1);
     if(!flash&&age>1.467){
      api.burst(0,1.162,3.497,colors[answer]);api.burst(0,.598,3.52,0xffe99d);flash=1;turn=time
     }
     if(age>=3.672&&flash===1){delight=time;flash=2}
     actor.visible=age>1.466;actor.position.set(0,.067,3.513);actor.rotation.y=PI+.356*Math.sin(age*1.49);
     contact.position.set(0,.084,3.513);contact.visible=actor.visible;
     const radius=3.23-f*1.001,a=(1-f)*.967+f*(.723+.172*Math.sin(age*.887));
     camera.position.set(radius*Math.sin(a),4.667-f*3.581,3.528+radius*Math.cos(a));
     camera.lookAt(0,1.98-1.267*f,.204+f*3.316);
     camera.fov=54-5.1*f;camera.updateProjectionMatrix()
    },
    end(){vigor=0;thirdDistance=preserve;delight=-1}
   })
  }
  api.action({x:0,z:0,y:3.106,r:3.93,cauldron:true,label:()=>order.length===3?'調製變身魔藥':'查看星釀釜　'+order.length+' / 3',run:brew});
  const zone=zones.get('elixir');
  zone.priority=a=>{
   if(a.cauldron&&order.length===3)return -8;
   if(a.element!==undefined&&a.element===Number(next())&&order.length<3)return -7;
   if(a.professor&&!a.done())return -4;
   if(a.element===3&&unlocked())return -2;
   return 0
  };
  api.tick((t,dt,p)=>{
   const close=Math.hypot(p.x,p.z+9.266)<5.41;
   owl(t,clamp(prof,0,1)+(prof<.25&&close?.23:0));
   prof=Math.max(0,prof-dt);vigor=Math.max(0,vigor-dt*.839);
   parcels.forEach((item,i)=>{
    const {g}=item;if(item.age>=1.411){g.visible=false;return}
    const u=clamp((item.age+=dt)/1.41,0,1),f=item.reverse?1-u:u;
    const [x,z]=points[i],h=Math.sin(PI*f);
    g.visible=true;g.position.set(x*(1-f),2.51+2.131*h,z*(1-f));
    g.rotation.set(.303*Math.sin(f*TAU),f*TAU,f*PI);g.scale.setScalar(.219+h);
    if(u>=1){api.burst(g.position.x,2.266,g.position.z,colors[i]);vigor=.398}
   })
  });
  update()
 }
 registerZone({id:'elixir',name:'星釀魔藥課',spawn:[-2.479,10.036,.003,-.104],paths:[[0,0,21.173,31.387]],
  viewpoints:{get dreamwing(){return [5.773,.84,.133,shifting()?-.574:-.405]}},
  light:[0xe2e3ff,1.717,0xa482b4,0xffbc81,1.73],fog:[0x55425e,.012],build:classroom});
 return {unlocked,shifting,isCat,salute,starGate,cast,wave,hub,actorPose,coatName:()=>coats[coat()]}
})();

