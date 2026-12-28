'use strict';
// Web-only. Keep the keyboard and mouse available to tablets with accessories.
const touchTravel=(()=>{
 const enabled=matchMedia('(pointer:coarse)').matches||
  (navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches);
 document.documentElement.classList.toggle('touch',enabled);
 const portrait=()=>enabled&&innerHeight>innerWidth;
 // Older touch browsers can still paint the signs without rounded corners.
 if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=CanvasRenderingContext2D.prototype.rect;
 const keysToLabels={1:'好友同行',2:'揮手',3:'合照',4:'引路',E:'互動',I:'旅人行囊',F:'星鯨巡遊',G:'追風試煉',K:'星羽',L:'提燈',U:'曙金冠',C:'小龍澄霄',O:'墨尾書狐',Z:'變身貓咪',X:'揮爪'};
 function hint(message){
  if(!enabled)return message;
  return message.replace(/按 ([1234EIFGKLUCOZX])\b */g,(_,key)=>'點「'+keysToLabels[key]+'」')
   .replace('點「互動」即可互動','點「互動」吧')
 }
 // Three can upload these buffers and canvases again on the next visit.
 // Keep CPU scene state, shared resources and render targets intact.
 function leaveZone(root){
  if(!enabled)return;
  const buffers=new Set();
  function visit(tree,collect){
   tree.traverse(o=>{
    if(o.geometry?.isBufferGeometry&&!o.isInstancedMesh)collect(o.geometry);
    const map=o.material?.map;
    if(map?.isCanvasTexture||map?.userData.companion)collect(map);
    if(o.isSkinnedMesh&&o.skeleton?.boneTexture)collect(o.skeleton.boneTexture)
   })
  }
  visit(root,item=>buffers.add(item));
  for(const other of scene.children)if(other!==root)visit(other,item=>buffers.delete(item));
  for(const item of buffers)item.dispose()
 }
 const input={enabled,side:0,forward:0,stride:1,reset(){},mount,hint,portrait,leaveZone,
  distance:()=>portrait()?6.6:5.4,fov:()=>portrait()?72:62};
 function mount(){
  if(!enabled)return;
  const controls=document.createElement('div'),menu=document.createElement('dialog');
  controls.id='touchControls';menu.id='journeyMenu';
  menu.setAttribute('aria-labelledby','journeyTitle');
  const icon=body=>'<svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" fill="none">'+body+'</svg>';
  const flower=icon('<path d="M16 2 21 9 16 14 11 9ZM16 18 21 23 16 30 11 23ZM2 16 9 11 14 16 9 21ZM18 16 23 11 30 16 23 21Z"/>');
  const star=icon('<circle cx="16" cy="16" r="11" stroke-width="1.2"/><path d="M16 1Q18 14 31 16 18 18 16 31 14 18 1 16 14 14 16 1Z" fill="currentColor" stroke="none"/><path d="M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>');
  const eye=icon('<path d="M2 16Q16 -2 30 16 16 34 2 16Z"/><circle cx="16" cy="16" r="5.5"/><path d="m15 13 4 3-3 3-3-3Z" fill="currentColor" stroke="none"/>');
  const wand=icon('<path d="m5 28-2-2L16 13l2 2Z" fill="currentColor"/><path d="M22 1Q23 9 31 10 23 11 22 19 21 11 13 10 21 9 22 1Z" fill="currentColor" stroke="none"/><path d="M7 5v6M4 8h6m13 14v6m-3-3h6"/>');
  const leap=icon('<path d="M6 16 16 6l10 10M16 7v17M6 21v3m20-3v3M3 27q13 4 26 0" stroke-width="2.3"/><path d="M25 1q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6Z" stroke="none" fill="currentColor"/>');
  controls.innerHTML=
   '<button id="touchMenu" aria-haspopup="dialog">'+flower+'選單</button>'+
   '<div id="walkPad" aria-label="移動搖桿，往外推可快跑">'+
    '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-dasharray="1 4.498"/>'+
    '<path d="M60 5l5 9-5-2-5 2ZM60 115l-5-9 5 2 5-2ZM5 60l9-5-2 5 2 5ZM115 60l-9 5 2-5-2-5Z" fill="currentColor"/></svg>'+
    '<span>'+star+'</span></div>'+
   '<button id="touchInteract">'+wand+'互動</button>'+
   '<button id="touchJump" aria-keyshortcuts="Space">'+leap+'跳躍</button>'+
   '<button id="touchGuide">'+star+'引路</button>'+
   '<button id="touchView">'+eye+'視角</button>'+
   '<button id="touchReturn">‹　返回</button><button id="touchShot">拍照</button>'+
   '<div id="touchHint">左手移動　·　滑動畫面轉向</div>';
  document.body.append(controls,menu);
  document.querySelector('#nav>span').textContent='地圖';
  document.querySelector('#partyDialog .pt-light').textContent='戶外光線與天候跟隨房主。回到遊戲後，點左上方的「揮手」打招呼。';
  const hideHint=()=>el('touchHint').hidden=true;
  document.addEventListener('pointerdown',hideHint,{once:true});
  setTimeout(hideHint,6500);
  const actions=[
   ['rail','星海列車',()=>atlas('rail')],['log','探索手冊',()=>atlas('log')],['kit','旅人行囊',()=>atlas('kit')],
   ['home','回到長橋',home],['whale','星鯨巡遊',()=>active===campus?startRide(Object.keys(journal.stamps).length===7):tell('請先回到長橋，再搭乘星鯨。')],
   ['glide','追風試煉',()=>active===campus?launchGlider():tell('請先回到長橋，再開始試煉。')],
   ['shot','存明信片',postcard],['photo','風景攝影',photograph],['music','配樂',()=>el('music').click()],
   ['dawn','晨曦',()=>el('dawn').click()],['night','星夜',()=>el('night').click()],['climate','換天氣',()=>el('climate').click()],
   ['fox','墨尾書狐',toggleInkFox],['dragon','小龍澄霄',()=>courtDragon.toggle()],['lamp','提燈',toggleLamp],
   ['wings','星羽',toggleWings],['crown','曙金冠',toggleCrown],['cat','變身貓咪',()=>elixirClass.cast()],
   ['refraction','水晶折射',()=>el('crystalLight').click()],['paw','揮爪',()=>elixirClass.wave()]
  ];
  menu.innerHTML='<header><h2 id="journeyTitle">旅人選單</h2><button aria-label="關閉選單" id="journeyClose">×</button></header>'+
   '<p>搖桿推到底快跑，滑動畫面轉向，雙指縮放。<br>靠近菱形標記按「互動」，按「引路」找下一站。</p><div></div>';
  for(const [id,label,action] of actions){
   const b=document.createElement('button');
   b.textContent=label;b.dataset.command=id;
   b.onclick=()=>{menu.close();action()};
   menu.querySelector('div').append(b)
  }
  el('journeyClose').onclick=()=>menu.close();
  menu.addEventListener('keydown',e=>e.stopPropagation());
  menu.addEventListener('click',e=>{
   const r=menu.getBoundingClientRect();
   if(e.target===menu&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))menu.close()
  });
  el('touchMenu').onclick=()=>{
   stop();
   menu.querySelector('[data-command=music]').textContent=el('score').paused?'開啟配樂':'關閉配樂';
   const light=menu.querySelector('[data-command=refraction]');
   light.hidden=el('crystalLight').hidden;
   light.textContent=tideQuartz.refraction?'關閉水晶折射':'開啟水晶折射';
   menu.querySelector('[data-command=cat]').textContent=elixirClass.shifting()?'變回旅人':'變身貓咪';
   menu.querySelector('[data-command=paw]').hidden=!elixirClass.isCat();
   menu.showModal();menu.scrollTop=0
  };
  el('touchReturn').onclick=()=>{
   if(showScene)photograph();else if(riding)endRide();else el('hud').classList.remove('off')
  };
  el('touchInteract').onclick=()=>{if(el('memory').hidden&&!nearby())tell('靠近菱形標記再互動，或點「引路」找找看。');else interact()};
  el('touchGuide').onclick=()=>guideStar();
  // Fire on contact so a running jump doesn't wait for the thumb to lift.
  el('touchJump').addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();playerJump.start()
  });
  el('touchJump').onclick=e=>{if(e.detail===0)playerJump.start()};
  el('touchView').onclick=viewSwitch;
  el('touchShot').onclick=postcard;
  const pad=el('walkPad'),knob=pad.querySelector('span'),fingers=new Map();
  let stick=null;
  function release(){
   stick=null;input.forward=input.side=0;input.stride=1;
   knob.style.transform='';pad.classList.remove('pressed')
  }
  function move(e){
   if(e.pointerId!==stick)return;
   const box=pad.getBoundingClientRect(),dx=e.clientX-box.left-box.width*.5,dy=e.clientY-box.top-box.height*.5;
   const d=Math.hypot(dx,dy),radius=box.width*.33,ratio=Math.min(1,d/radius);
   const unit=clamp((ratio-.09)/.72,0,1)/Math.max(1,d);
   input.side=dx*unit;input.forward=-dy*unit;
   input.stride=1+clamp((ratio-.81)/.19,0,1)*.5;
   const scale=ratio*radius/Math.max(d,1);
   knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
  }
  pad.addEventListener('pointerdown',e=>{
   if(stick!==null)return;
   e.preventDefault();pad.setPointerCapture(e.pointerId);stick=e.pointerId;
   pad.classList.add('pressed');move(e)
  });
  pad.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   pad.addEventListener(type,e=>{if(e.pointerId===stick)release()})
  }
  // Don't let a second finger on the view (or a thumb on the stick) take
  // over the desktop mouse drag. Compare pinch distance incrementally.
  function span(){
   const [a,b]=fingers.values();
   return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function cameraGesture(e){
   if(e.pointerType!=='touch')return;
   e.stopImmediatePropagation();
   const id=e.pointerId,p={x:e.clientX,y:e.clientY};
   if(e.type==='pointerdown'){
    if(fingers.size>=2)return;
    canvas.setPointerCapture(id);fingers.set(id,p);return
   }
   if(e.type!=='pointermove'){fingers.delete(id);return}
   const last=fingers.get(id);
   if(!last)return;
   if(fingers.size===2){
    const old=span();fingers.set(id,p);
    if(!first)thirdDistance=clamp(thirdDistance+(old-span())*.023,3,9)
   }else{
    yaw+=(p.x-last.x)*.007;pitch=clamp(pitch+(p.y-last.y)*.0056,-1.26,1.11);
    fingers.set(id,p)
   }
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(type,cameraGesture,true)
  }
  input.reset=()=>{release();fingers.clear()};
  let wasPortrait=portrait();
  window.addEventListener('resize',()=>{
   input.reset();
   if(wasPortrait!==portrait()&&(thirdDistance===5.4||thirdDistance===6.6))thirdDistance=input.distance();
   wasPortrait=portrait()
  });
  document.addEventListener('visibilitychange',stop);
  window.addEventListener('pagehide',stop);
  // Opening a native dialogue while walking must not leave the stick held.
  new MutationObserver(()=>{if(document.querySelector('dialog[open]'))stop()})
   .observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  canvas.addEventListener('webglcontextlost',()=>{
   stop();el('cover').hidden=false;el('cover').querySelector('p').textContent='畫面暫時中斷。若未恢復，請關閉其他分頁再重新整理。'
  })
 }
 return input
})();
