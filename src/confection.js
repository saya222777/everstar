'use strict';
// A real-time pâtisserie. All colours and ornaments are drawn onto shared
// meshes. Changing flavour or sorting the orders allocates no new geometry.
const cakeWorkshop=(()=>{
 const {sin,cos}=Math,sides=[-1,1],ivory=0xffedcf,caramel=0xc5814b,gold=0xffc063,honey=0xffdf80,rose=0xe92a57,berry=0xab2346;
 const moss=0x437648,lime=0x8cc24e,mint=0x59dbc8,pine=0x14545c,oak=0x754032,cocoa=0x4a2333,silver=0xfffaf4;
 const cakes=[['草莓',0xdf5473],['可可',0x71352a],['抹茶',0x84a556],['香橙',0xf39b3f]];
 const creams=[['香草',0xffeed0],['粉桃',0xff99aa],['薄荷',0x77e3ce],['紫芋',0xbaa2f2]];
 const crowns=['雪兔','彎月','天鵝','玫瑰','火車'];
 const orders=[
  ['小熊貓焦糖','草莓、香草霜和一隻雪兔。',[0,0,0]],
  ['夜班車長','薄荷霜配可可，再放一輪彎月。',[1,2,1]],
  ['船長柚子','抹茶配紫芋霜，頂上要有天鵝。',[2,3,2]]
 ];
 const saved=()=>journal.state['sugar/recipe'];
 const current=()=>saved()||{p:0,c:1,k:0,lights:true,word:'星光與你'};
 const rank=()=>journal.state['sugar/rank']||0;
 const job=()=>orders[rank()];
 const matches=v=>job()?.[2].every((n,i)=>n===v[['p','c','k'][i]]);
 const name=v=>cakes[v.p][0]+creams[v.c][0]+crowns[v.k]+'蛋糕';
 const ease=t=>{const u=clamp(t,0,1);return u*u*(3-2*u)};
 function model(){
  const root=new T.Group();root.name='星糖慶典蛋糕';scene.add(root);
  const sponge=mat(),ganache=mat(),icing=mat();
  const fire=new T.Group();root.add(fire);
  const berrySkin=mat({color:0xff3456});
  const round=new T.SphereGeometry(1,16,10);
  function ball(x,y,z,w,h,d,c,m=base){
   b.emit(round,matrix(x,y,z,w,h,d,0,0,0),c,m)
  }
  function petal(x,y,z,r,tone){
   at(x,y,z,0,()=>{
    for(let j=0;j<5;j++)at(0,0,0,j*TAU/5,()=>orb(0,.013,.724,.469,.329,.711,tone,flat,1));
    orb(0,.138,0,.447,.38,.458,honey,flat,1)
   },r)
  }
  function strawberry(x,y,z,r){
   at(x,y,z,0,()=>{
    ball(0,.84,0,.773,.864,.772,0xffffff,berrySkin);
    cyl(0,1.511,0,.161,.707,.816,0xffffff,berrySkin,16);
    for(let j=0;j<5;j++)at(0,0,0,j*TAU/5,()=>{
     orb(0,.246,.548,.347,.168,.429,moss,flat,0);
     orb(0,.29,.638,.137,.062,.357,lime,flat,0);
     for(let k=0;k<3;k++)at(0,0,0,k%2?.58:0,()=>orb(0,.664+k*.372,k===2?.557:.757,.059,.106,.051,honey))
    })
   },r)
  }
  function dollop(x,y,z,r,tone=0xffffff,material=icing){
   at(x,y,z,0,()=>{
    for(let k=0;k<5;k++)at(0,0,0,k*TAU/5,()=>{
     orb(0,.44,.287,.542,.603,.546,tone,material,1);
     beam(0,.411,.326,.183,1.061,.035,.488,tone,material,8,.112)
    });
    orb(.173,1.089,0,.111,.116,.111,tone,material)
   },r)
  }
  function star(x,y,z,r,tone,angle=0){
   at(x,y,z,0,()=>{
    const pts=Array.from({length:10},(_,j)=>{
     const a=j*PI/5,k=j%2?.491:1;return [sin(a)*k,cos(a)*k]
    });
    face(pts,-.113,tone,base,.226)
   },r,0,angle)
  }
  const plaque=paint(768,160,()=>{});
  const plate=new T.MeshBasicMaterial({map:plaque,vertexColors:true});
  batch('雙層奶油與巧克力名牌',()=>{
   cyl(0,.04,0,1.408,1.276,.08,ivory,base,48);
   ring(0,.079,0,1.39,.024,gold,base,PI/2);
   for(let j=0;j<2;j++){
    const r=j?.793:1.182,y=.095+j*.63;
    cyl(0,y+.299,0,r,r,.583,0xffffff,sponge,56);
    for(const u of [.112,.317,.508])cyl(0,y+u,0,r+.012,r+.012,.039,0xffffff,icing,56);
    cyl(0,y+.602,0,r+.024,r+.024,.104,0xffffff,icing,56);
    ring(0,y+.606,0,r,.052,0xffffff,icing,PI/2,0,0,56);
    ring(0,y+.566,0,r+.008,.04,0xffffff,ganache,PI/2,0,0,56);
    const n=j?23:33;
    for(let i=0;i<n;i++)at(0,y,0,i*TAU/n,()=>{
     const h=.044+.151*(.5+.5*sin(i*3.47+.16*j));
     orb(0,.564-h*.473,r,.103,.062+h*.562,.044,0xffffff,ganache,1);
     orb(0,.056,r,.135,.083,.099,0xffffff,icing,1);
     orb(0,.311,r+.018,.033,.033,.033,i%2?gold:ivory,flat,1)
    })
   }
   for(let i=0;i<16;i++)at(0,0,0,i*PI/8,()=>{
    if(i%2===0)strawberry(0,.72,1.022,.163);
    else dollop(0,.749,1.017,.208);
    if(i%4===1)petal(.116,.839,1.173,.066,ivory)
   });
   for(let i=0;i<11;i++)at(0,0,0,i*TAU/11,()=>{
    dollop(0,1.366,.672,.124);
    if(i%2===0)orb(0,1.523,.67,.043,.049,.045,honey,flat,1)
   });
   for(let i=0;i<26;i++)at(0,0,0,i*PI/13,()=>{
    box(0,1.385,.396+.143*sin(i*1.27),.063,.02,.028,[rose,gold,mint,ivory,0x8151b3][i%5],base,i*.146)
   });
   box(0,.424,1.222,1.307,.317,.082,cocoa);
   for(const s of sides){
    box(0,.424+.144*s,1.277,1.26,.018,.018,caramel);
    orb(.655*s,.419,1.22,.093,.159,.048,cocoa,flat,1);
    orb(.646*s,.419,1.262,.029,.031,.012,honey,flat,1)
   }
   plane(0,.423,1.268,1.184,.25,0xffffff,plate)
  },root,false);
  const picks=[0,1,2,3,4].map(i=>batch(crowns[i]+'糖偶',()=>{
   at(0,1.367,0,0,()=>{
    if(i===0){
     ball(0,.245,.006,.301,.318,.249,ivory);ball(0,.566,.023,.36,.309,.303,ivory);
     ball(0,.129,-.216,.115,.118,.114,silver);
     for(const s of sides){
      at(.17*s,.908,0,0,()=>{
       ball(0,.047,0,.096,.262,.101,ivory);ball(0,.044,.061,.065,.181,.056,0xff9f9b)
      },1,0,-.193*s);
      ball(.134*s,.583,.298,.029,.044,.02,cocoa);ball(.129*s,.599,.314,.009,.012,.009,silver,unlit);
      ball(.202*s,.507,.263,.061,.029,.019,0xfc989f);
      ball(.121*s,.088,.167,.116,.098,.123,ivory);
      ball(.139*s,.278,.249,.097,.071,.097,ivory);
      beam(0,.503,.342,.033*s,.48,.327,.008,cocoa)
     }
     ball(0,.531,.333,.028,.017,.012,berry);
     strawberry(0,.105,.277,.103);
     petal(.227,.781,.166,.062,rose)
    }else if(i===1){
     const pts=[];
     for(let j=0;j<=42;j++){
      const a=1.075+j*(TAU-2.15)/42;
      pts.push([.495*cos(a),.523+.496*sin(a)])
     }
     for(let j=0;j<=36;j++){
      const a=4.834-3.385*j/36;
      pts.push([.182+.439*cos(a),.523+.439*sin(a)])
     }
     at(0,0,0,0,()=>face(pts,-.07,honey,base,.139),1,0,.163);
     star(.168,.626,.051,.242,0xffcf4b,.123);
     star(.43,.89,-.102,.113,0xfff39e,-.15);
     star(-.38,.903,-.187,.113,0xffe794);
     for(const [x,y] of [[.168,.626],[.43,.89],[-.38,.903]])beam(x,.016,-.16,x,y,-.141,.011,caramel);
     for(let j=0;j<10;j++)ball(.427*cos(j*2.417),.066,.304*sin(j*2.417),.153,.124,.127,j%2?ivory:0xd2e9ff)
    }else if(i===2){
     for(const s of sides)at(.28*s,0,0,-s*.172,()=>{
      ball(0,.221,.01,.205,.188,.303,silver);
      const neck=[[0,.23,.17],[-.126*s,.434,.156],[.012*s,.677,.114],[-.018*s,.806,.113],[-.133*s,.838,.123]];
      const path=new T.CatmullRomCurve3(neck.map(a=>V(...a)));
      const tube=new T.TubeGeometry(path,18,.056,8);
      b.emit(tube,matrix(0,0,0,1,1,1,0,0,0),ivory,base);tube.dispose();
      ball(-.133*s,.834,.121,.112,.105,.099,ivory);
      ball(-.155*s,.865,.221,.019,.019,.019,cocoa);
      beam(-.187*s,.816,.146,-.274*s,.751,.169,.048,0xff822c,base,7,.007);
      for(let j=0;j<4;j++)beam(.068*s,.112,.031,s*(.353+j*.035),.678-j*.117,-.14,.113,ivory,base,9,.008);
      petal(.116*s,.099,.23,.069,rose)
     });
     star(0,.233,.269,.117,gold);
    }else if(i===3){
     for(let k=0;k<5;k++){
      const x=k?.345*cos(k*PI/2):0,z=k?.331*sin(k*PI/2):0;
      at(x,k?.116:.437,z,k*PI/2,()=>{
       for(let j=0;j<15;j++)at(0,0,0,j*2.399,()=>{
        const f=j/14;
        at(0,.204-f*.192,.056+.264*f,0,()=>{
         ball(0,0,0,.129+.079*f,.236,.069,j>10?0xf5627a:j>6?0xe62b4c:0xb82152)
        },1,.094+.764*f)
       });
       for(let d=0;d<3;d++)at(0,-.071,0,d*2.094,()=>orb(0,0,.325,.129,.086,.307,moss,flat,1))
      },k?.653:.857,-.192)
     }
    }else{
     at(0,.047,0,-.512,()=>{
      box(0,.191,0,.911,.129,.386,berry);
      box(.237,.433,0,.391,.427,.362,pine);box(.237,.682,0,.496,.078,.509,rose);
      cyl(-.198,.420,0,.164,.164,.554,0x288b80,base,18,0,0,PI/2);
      cyl(-.373,.659,0,.099,.059,.206,cocoa,base,12);
      for(let j=0;j<3;j++)ball(-.374+j*.102,.843+j*.108,0,.066+j*.019,.067+j*.016,.065,ivory);
      for(const s of sides){
       box(.236,.519,.189*s,.209,.163,.034,honey,unlit);
       for(const x of [-.324,-.078,.242]){
        cyl(x,.134,.212*s,.117,.117,.067,cocoa,base,16,PI/2);
        cyl(x,.134,.252*s,.083,.083,.038,gold,base,16,PI/2);
        box(x,.134,.274*s,.076,.076,.021,berry,base,0,0,PI/4)
       }
      }
      cyl(-.483,.416,0,.111,.111,.051,honey,unlit,12,0,0,PI/2)
     },1.153)
    }
   })
  },root,false));
  const sticks=batch('慶典蠟燭',()=>{
   for(let j=0;j<8;j++)at(0,.763,0,(j+.5)*PI/4,()=>{
    for(let k=0;k<8;k++)cyl(0,.066+.061*k,1.03,.046,.046,.062,k%2?ivory:j%2?mint:rose,base,8);
    cyl(0,.558,1.028,.012,.012,.104,cocoa,base,6)
   })
  },root,false);
  const flames=batch('燭尖',()=>{
   for(let j=0;j<8;j++)at(0,0,0,(j+.5)*PI/4,()=>{
    orb(0,.078,1.032,.054,.11,.054,0xffc536,unlit,1);
    beam(0,.078,1.03,.031,.205,1.03,.053,honey,unlit,8,.003);
    orb(0,.055,1.057,.043,.069,.044,0xfff5be,unlit,1)
   })
  },fire,false);fire.position.y=1.314;
  round.dispose();
  function write(text){
   const c=plaque.image.getContext('2d');
   c.fillStyle='#411a2b';c.fillRect(0,0,768,160);
   c.font='bold 112px "Noto Serif TC","PMingLiU","Microsoft JhengHei",serif';c.textBaseline='middle';c.textAlign='center';
   c.fillStyle='#ffdd9b';c.fillText(text||'暮星學院',384,89,719);plaque.needsUpdate=true
  }
  let spec=null;
  function apply(v){
   spec=v;sponge.color.setHex(cakes[v.p][1]);ganache.color.setHex(cakes[v.p][1]).multiplyScalar(.638);icing.color.setHex(creams[v.c][1]);
   picks.forEach((g,i)=>g.visible=i===v.k);sticks.visible=fire.visible=v.lights;write(v.word)
  }
  function tick(t){
   const f=1+.143*sin(t*8.112)+.107*cos(t*5.34);
   flames.scale.y=f;flames.rotation.y=.012*cos(t*7.21)
  }
  return {root,apply,write,tick,fire,sticks,recipe:()=>spec}
 }
 function plinth(x,z,s=1){
  batch('星糖圓桌',()=>at(x,.023,z,0,()=>{
   shadow(0,.017,0,4.391);
   for(const [y,r,d,c] of [[.074,1.272,.132,cocoa],[.173,1.198,.086,gold],[.247,1.113,.083,pine],[.384,.951,.23,oak],[.545,1.044,.102,gold],[.773,.816,.414,pine],[1.019,1.323,.149,berry],[1.128,1.546,.123,gold],[1.198,1.604,.097,cocoa],[1.266,1.636,.071,ivory]]){
    cyl(0,y,0,r,r,d,c,base,32)
   }
   for(let i=0;i<16;i++)at(0,0,0,i*PI/8,()=>{
    box(0,.761,.816,.151,.151,.077,gold,base,0,0,PI/4);
    beam(0,.562,.972,0,.985,1.088,.038,caramel,base,7);
    box(0,1.308,1.489,.109,.107,.103,berry,base,0,0,PI/4)
   });
   ring(0,1.302,0,1.57,.018,gold,base,PI/2)
  },s),scene,false);
  obstacle(x,z,1.621*s,3.799*s)
 }
 function confetti(x,y,z,n){
  const shape=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}),n);
  shape.frustumCulled=false;scene.add(shape);shape.visible=false;
  for(let i=0;i<n;i++)shape.setColorAt(i,tint([0xffb038,0xff6198,0xffdf75,0x8effec,0xc284ff,0xfff5dc][i%6]));
  return (t,scale=1)=>{
   shape.visible=t>=0&&t<5.06;if(!shape.visible)return;
   for(let i=0;i<n;i++){
    const age=Math.max(0,t-(i%13)*.053),a=i*2.399,r=scale*(.474+.337*(i%8))*(1-Math.exp(-age*2.3));
    const fall=.267+(i%7)*.108;
    const h=y+scale*((2.275+sin(i*31))*(1-Math.exp(-age*4))-age*age*(.242+.124*fall));
    const w=scale*.074*ease(age*9)*clamp(h+.07,0,1);
    shape.setMatrixAt(i,matrix(x+cos(a)*r+age*.09*sin(age+i),h,z+r*sin(a),w,w*.42,w*.074,a+t*6,t*4,i-t))
   }
   shape.instanceMatrix.needsUpdate=true
  }
 }
 function home(api){
  const x=3.933,z=-4.392,s=.695;
  plinth(x,z,s);
  const pie=model(),burst=confetti(x,1.522,z,212);
  pie.root.position.set(x,1.33*s+.023,z);pie.root.scale.setScalar(.596);pie.root.rotation.y=-.561;
  const parcel=batch('製菓室・未拆的請帖',()=>at(x,.023+1.316*s,z,-.561,()=>{
   box(0,.271,0,1.027,.542,.784,berry);box(0,.536,0,1.078,.144,.857,rose);
   box(0,.331,0,.152,.641,.869,gold);box(0,.355,0,1.089,.555,.15,honey);
   for(const d of sides)ring(.146*d,.709,0,.124,.029,gold,base,0,0,0,16);
   plane(0,.313,.448,.906,.202,0xffffff,brassSign('雲朵糖坊'))
  }),scene,false);
  let seen,now=0,last=-9;
  api.tick(t=>{
   now=t;const v=saved();
   if(seen!==v){if(v)pie.apply(v);seen=v}
   parcel.visible=!v;pie.root.visible=!!v;
   if(v){
    pie.tick(t);
    pie.fire.visible=v.lights&&!journal.state['sugar/wished'];
    if(t-last<4.6)pie.root.rotation.y=-.561+TAU*ease((t-last)/4.6)
   }
   burst(t-last,.842)
  });
  api.action({x,z,y:2.762,r:2.212,dessert:true,done:()=>!!saved(),
   label:()=>!saved()?'拆請帖去雲朵糖坊':saved().lights?(journal.state['sugar/wished']?'再點亮蠟燭':'吹熄蠟燭許願'):'看看送來的蛋糕',
   run(){
    const v=saved();if(!v){transfer('sugar');return}
    const relight=v.lights&&journal.state['sugar/wished'];
    journal.state['sugar/wished']=!!v.lights&&!relight;saveJournal();
    if(!relight){last=now;api.burst(x,1.895,z,0xffdb91)}
    api.say((relight?'願望還有很多。蠟燭重新亮了。':v.lights?'蠟燭熄了。悄悄許個願吧。':'來自糖坊的'+name(v)+'。')+(v.word?'「'+v.word+'」':''),4100)
   }
  })
 }
 function editor(api,pie,success){
  const v={...current()},initialYaw=pie.root.rotation.y;
  let angle=0,lift=.213,px,py,firstFrame=true,commit=false;
  const ui=document.createElement('dialog');ui.id='cakeStudio';
  const order=job();
  ui.innerHTML='<div id="spinCake" role="group" aria-label="拖曳蛋糕旋轉"><div class="spinGuide"><button type="button" aria-label="向左轉動">‹</button>拖曳旋轉　·　Q 拍照<button type="button" aria-label="向右轉動">›</button></div></div>'+
   '<section><button class="fold" aria-label="取消">×</button><small>雲 朵 糖 坊　·　手 作 教 室</small><h2>做一個願望</h2>'+
   '<p class="request"></p><div class="layers"></div>'+
   '<div class="inscribe"><label for="icingText">巧克力牌</label><input id="icingText" maxlength="8" placeholder="寫下祝福" autocomplete="off"><button id="lightCake">蠟燭</button></div>'+
   '<div class="checkCake" aria-live="polite"></div><button id="shareCake">做好，送回雲眠小築　→</button><p class="explain">不限配方，可重做。新蛋糕會替換房裡的上一個。</p></section>';
  const get=q=>ui.querySelector(q);
  get('.request').textContent=order?'第 '+(rank()+1)+' / 3 張點單　·　'+order[0]+'想要'+order[1]:'點單都完成了，車長送你一枚小火車糖偶。';
  const buttons=[];
  for(const [key,title,options] of [['p','蛋糕',cakes],['c','糖霜',creams],['k','糖偶',crowns.slice(0,order?4:5).map(n=>[n])]]){
   const row=document.createElement('div');row.className='mixRow';
   const head=document.createElement('strong');head.textContent=title;row.append(head);
   options.forEach(([label,color],i)=>{
    const btn=document.createElement('button');btn.textContent=label;
    if(color)btn.style.setProperty('--flavor','#'+color.toString(16).padStart(6,'0'));
    btn.dataset.layer=key;btn.dataset.n=i;btn.onclick=()=>{v[key]=i;redraw()};
    row.append(btn);buttons.push([btn,key,i])
   });
   get('.layers').append(row)
  }
  const note=get('#icingText');note.value=v.word;
  function redraw(){
   for(const [btn,key,i] of buttons)btn.setAttribute('aria-pressed',String(v[key]===i));
   get('#lightCake').setAttribute('aria-pressed',String(v.lights));
   get('#lightCake').textContent=v.lights?'✦ 燭火亮':'◇ 燭火滅';
   get('.checkCake').textContent=matches(v)?'✦　符合點單，也會送一份給'+order[0]:'✧　'+name(v);
   pie.apply(v)
  }
  const stage=get('#spinCake');
  stage.onpointerdown=e=>{
   if(e.target!==stage)return;
   stage.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY;note.blur()
  };
  stage.onpointermove=e=>{
   if(px===undefined)return;
   angle+=(e.clientX-px)*.009;lift=clamp(lift+(e.clientY-py)*.003,.014,.741);
   px=e.clientX;py=e.clientY
  };
  stage.onlostpointercapture=stage.onpointerup=()=>{px=py=undefined};
  stage.querySelector('button').onclick=()=>angle-=PI/6;
  stage.querySelector('button:last-child').onclick=()=>angle+=PI/6;
  note.oninput=()=>{v.word=note.value;angle=0;pie.write(v.word)};
  get('#lightCake').onclick=()=>{v.lights=!v.lights;redraw()};
  get('.fold').onclick=()=>endRide();
  get('#shareCake').onclick=()=>{commit=true;endRide();success(v)};
  ui.oncancel=e=>{e.preventDefault();endRide()};
  const photographCake=()=>{
   const p=camera.position.clone(),q=camera.quaternion.clone(),f=camera.fov;
   try{pose(0);postcard()}finally{camera.position.copy(p);camera.quaternion.copy(q);camera.fov=f;camera.updateProjectionMatrix()}
  };
  const keysInKitchen=e=>{
   e.stopPropagation();
   if(e.isComposing)return;
   if(e.code==='Escape'){e.preventDefault();endRide();return}
   if(e.target===note){
    if(e.key==='Enter'){e.preventDefault();note.blur()}return
   }
   if(e.code==='KeyQ'&&!e.repeat)photographCake();
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    e.preventDefault();angle+=e.code==='ArrowLeft'?-.096:.096
   }
  };
  document.body.append(ui);ui.showModal();document.activeElement?.blur();document.addEventListener('keydown',keysInKitchen,true);
  redraw();
  function pose(shift){
   actor.visible=contact.visible=false;
   pie.root.rotation.y=angle;
   const fov=43,r=5.414*clamp(1.316/camera.aspect,1,2.56);
   const focus=V(0,2.461,0);
   camera.position.set(0,2.461+r*sin(lift),r*cos(lift));
   camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(focus);
   camera.translateX(r*Math.tan(fov*PI/360)*camera.aspect*shift)
  }
  api.ride({name:'星糖製菓室',title:'心願蛋糕',duration:86400,
   frame(){
    if(firstFrame){el('rideTip').hidden=true;el('passage').classList.remove('crossing');firstFrame=false}
    pose(1-stage.clientWidth/innerWidth)
   },
   end(){
    ui.close();ui.remove();document.removeEventListener('keydown',keysInKitchen,true);
    if(!commit)pie.apply(current());pie.root.rotation.y=initialYaw
   }
  })
 }
 function install(api,chef,rail,x,z){
  plinth(0,0);
  const pie=model();pie.apply(current());pie.root.position.y=1.329;
  const candy=confetti(0,2.651,0,495);
  const orderStars=[];
  for(let i=0;i<3;i++){
   const m=batch('甜點師記章',()=>{
    const pts=Array.from({length:10},(_,k)=>{const a=k*PI/5,r=k%2?.054:.135;return [sin(a)*r,cos(a)*r]});
    face(pts,-.038,0xffef85,unlit,.076)
   },scene,false);
   m.position.set(x+.422*(i-1),3.835,z);orderStars.push(m)
  }
  const gift=batch('飛往浮島的禮物',()=>{
   box(0,0,0,.686,.462,.672,pine);
   box(0,.23,0,.718,.135,.711,mint);
   box(0,0,0,.113,.617,.728,gold);box(0,.001,0,.728,.611,.111,honey);
   for(const d of sides){
    ring(d*.137,.378,0,.119,.027,gold,base,0,0,0,14);
    for(let j=0;j<3;j++)beam(.264*d,.064,0,d*(.823-j*.108),.392-j*.215,0,.099,ivory,base,7,.011)
   }
  },scene,false);gift.visible=false;
  let now=0,party=-12,hooray=-10;
  function received(v){
   let msg='小車長已將「'+name(v)+'」送進雲眠小築。';
   const check=matches(v),n=rank();
   if(check){
    msg=orders[n][0]+'收到蛋糕了！'+(n===2?'三份點單都好了。解鎖火車糖偶！':'下一位是'+orders[n+1][0]+'。也已送一份回房。');
    api.set('rank',n+1)
   }
   api.set('recipe',v);api.set('wished',false);pie.apply(v);
   party=hooray=now;rail?.whistle();api.say(msg,5970);api.burst(0,3.321,0,0xffb76a)
  }
  api.action({x:0,z:0,r:3.669,y:3.83,cake:true,done:()=>!!saved(),
   label:()=>saved()?'重新裝飾心願蛋糕':'親手做一個蛋糕',run(){editor(api,pie,received)}
  });
  api.action({x,z,y:3.617,r:3.194,chef:true,done:()=>!job(),
   label:()=>job()?'向焦糖問今天的點單　'+rank()+' / 3':'和焦糖一起慶祝',
   run(){
    hooray=now;api.burst(x,2.356,z,0xffac7f);
    if(job())api.say('「'+job()[0]+'點了'+job()[1]+'」到中央圓桌按 E 試試看。集滿三張點單有新糖偶。',6190);
    else{party=now;rail?.whistle();api.say('焦糖跳了起來。列車長特別為你多繞一圈！')}
   }
  });
  api.action({x:0,z:-7.286,y:2.728,r:2.871,display:true,label:'細看甜點櫥窗',run(){
   api.ride({title:'雲朵糖坊',name:'焦糖的下午茶',duration:16.532,controls:'Q 收藏甜點照　·　Esc 離開',
    farewell:'還有一張空桌子。試著做一個屬於你的蛋糕吧。',
    frame(t){
     const k=ease(t/14.667),x=-2.834+5.668*k;
     actor.visible=contact.visible=false;
     camera.position.set(x+.211*cos(t*.485),1.357+.907*sin(t*.198)**2,-5.755-.517*sin(t*.526)**2);
     camera.lookAt(x,1.027+.777*sin(t*.19)**2,-8.169);camera.fov=54+clamp((1.51-camera.aspect)*34,0,23);camera.updateProjectionMatrix()
    }
   })
  }});
  api.tick(t=>{
   now=t;pie.tick(t);
   const f=t-party,k=t-hooray;
   if(chef)chef.animate(t,ease(k/.315)*ease((3.876-k)/.649));
   candy(f,1.215);
   if(f>=0&&f<4.642){
    gift.visible=true;
    gift.position.set(4.606*ease(f/4.4),3.967+1.426*ease(f/3.481)+.142*sin(f*6.217),2.184*sin(f*.846));
    gift.rotation.y=f*2.153;gift.rotation.z=.121*sin(f*8);gift.scale.setScalar(ease(f/.456)*ease((4.642-f)/.597))
   }else gift.visible=false;
   for(let i=0;i<3;i++){
    const s=orderStars[i];s.visible=rank()>i;s.rotation.y=t*1.767+i*1.081;
    s.position.y=3.82+.071*sin(3.17*t+i)
   }
  })
 }
 return {install,home}
})();

