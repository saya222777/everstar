'use strict';
const chapters=[
 ['campus','暮星學院',50,48,'✦','暮色剛落到長橋，遠處的鐘塔便投下一道長長的影子。每逢巡禮之夜，星鯨都會循著這道影子，從山後游回來。','走進中庭的圓形星盤，轉動懸在頭頂的金色星儀。'],
 ['dorm','星絨宿舍',16,29,'☾','壁爐裡的松果劈啪作響，綿綿睡在暖光下。左邊茶几上，圍著藍圍巾的知更鳥正替隔壁床的榛糖看守一封信。','走到右前方，輕觸織夢儀，讓星球在房裡運行。'],
 ['feast','燭宴餐廳',78,29,'❀','茶壺飛過擠滿同學的長桌，把紅茶倒進一個又一個杯子。即使錯過了晚餐，右邊第二桌也會給你留個位子。','走到餐廳深處，喚醒宴會的花樹。'],
 ['village','錦鱗水鎮',14,65,'〰','漁夫相信，雲朵是魚群游過時留下的泡沫。水鎮的孩子會在晚飯前，跑到橋上看看今晚的魚有多大。','尋找橋上的銅鐘，敲響它，再抬頭看看天空。'],
 ['dungeon','沉鐘地牢',88,56,'♢','這裡鎮著一口不該被敲響的鐘。看守人離開前，把約束它的咒語拆成三段，藏進不同的符印。','觀察星、月、日三處祭壇，依照線索逐一鎮住鐘聲。'],
 ['cave','晶潮洞窟',78,86,'❖','岩層深處一直有潮聲。每當水晶亮起，巨大的晶潮鰩便展開雙翼，把倒映在地下湖裡的星空馱起來。','沿著發光的晶簇走向琴座，奏響晶琴呼喚晶潮鰩。'],
 ['forest','霧鹿森庭',33,92,'♧','古樹把最深的年輪留給了霧。沿著水邊的螢光往前走，也許能遇見長著一整座森林的白鹿。','走訪兩座林間神龕，帶著鹿角蕨前往守護鹿身邊。']
];
const helpKeys=[['W A S D','向鏡頭所指方向移動'],['Shift','移動時按住可快跑'],['滑鼠拖曳','環顧周圍，也可用方向鍵'],['滑鼠滾輪','調整第三人稱鏡頭距離'],['E','靠近菱形記號時互動'],['I','旅人行囊、換裝與課後去處'],['K、L、U','切換星羽、提燈或曙金冠'],['O、C','邀請墨尾書狐或小龍澄霄同行'],['Z、X','魔藥課後變成貓、向鏡頭招手'],['空白鍵','跳躍，移動中也能跳'],['4','施放引路星尋找互動地點'],['M','打開旅行地圖，點地名傳送'],['J','開啟探索手冊和區域地圖'],['N','切換戶外的日暮與星夜'],['Y','切換晨曦與日暮，看熱氣球'],['T','晴空、初雪、落花、流星雨'],['B','開關原創配樂'],['F','在學院乘星鯨環遊或返回'],['G','追風試煉，接住八枚星光'],['P','切換無人的風景攝影模式'],['Q','將這一刻存成明信片'],['H','隱藏或顯示介面'],['V','切換第一或第三人稱'],['R','回到映月長橋'],['Esc','結束巡遊、攝影或關閉手冊'],['?','顯示這張操作表']];
let selection=chapters[0],pageType='map',showScene=false;
const chapterOf=id=>chapters.find(x=>x[0]===id)||chapters[0];
function previewChapter(entry){
 selection=entry;
 const [id,name,,,glyph,story,clue]=entry;
 const earned=journal.stamps[id],idx=chapters.indexOf(entry);
 el('chapter').textContent='CHAPTER　'+String(idx+1).padStart(2,'0')+(id===active.id?'　·　所在區域':journal.visited[id]?'　·　已造訪':'');
 el('areaTitle').textContent=name;el('story').textContent=story;
 el('clue').textContent=earned?'✦　已取得「'+earned+'」':clue;
 if(id==='dungeon'&&earned)el('clue').textContent+='　中央的金色地紋通往時砂遺庭。';
 el('travel').textContent=(id===active.id?'回到入口':'前往'+name)+'　→';
 for(const btn of el('pins').children)btn.classList.toggle('selected',btn.dataset.zone===id)
}
function visitSelected(){
 if(!zones.has(selection[0])){tell('這扇門即將開啟。');return}
 transfer(selection[0])
}
function buildAtlas(){
 el('pins').replaceChildren();el('badges').replaceChildren();
 for(const entry of chapters){
  const [id,name,x,y,glyph]=entry,earned=journal.stamps[id];
  const pin=document.createElement('button'),icon=document.createElement('button');
  const label=document.createElement('span');label.textContent=name;pin.append(label);
  pin.dataset.zone=id;pin.setAttribute('aria-current',String(id===active.id));
  pin.style.left=x+'%';pin.style.top=y+'%';
  icon.textContent=glyph;icon.title=name+' · '+(earned||'查看線索');icon.setAttribute('aria-label',icon.title);
  for(const btn of [pin,icon]){
   btn.classList.toggle('earned',!!earned);
   btn.onmouseenter=btn.onfocus=()=>previewChapter(entry)
  }
  pin.onclick=()=>{previewChapter(entry);visitSelected()};
  icon.onclick=()=>previewChapter(entry);
  el('pins').append(pin);el('badges').append(icon)
 }
 const n=Object.keys(journal.stamps).length;
 el('badgeCount').textContent=n+' / '+chapters.length;
 el('saveInfo').textContent=canSave?(n<chapters.length?'集齊七枚，星鯨將為你點亮整片夜空。進度留在目前的瀏覽器。':'七枚印記已集齊。回到學院，在星儀下迎接星落之夜。'):'無法使用本機儲存。這次旅程的進度會保留到關閉視窗。';
 const extra=detours.concat(workshops).find(([id])=>id===active.id);
 if(extra&&pageType==='log'){
  const [id,name,source,story,clue]=extra;
  previewChapter([id,name,0,0,'✦',story,clue]);
  el('chapter').textContent=(workshops.includes(extra)?'課後　·　':'祕境　·　')+source;
  if(journal.state[id+'/found'])el('clue').textContent='✦　這裡的心願已實現。';
  if(id==='loft'&&journal.state['loft/painted'])el('clue').textContent='✦　完成了會呼吸的畫。';
  if(id==='forge'&&hasLantern())el('clue').textContent='✦　獲得星火提燈。按 L 可隨時收放。'
 }else previewChapter(chapterOf(active.id))
}
function changePage(mode){
 pageType=mode;const local=mode==='log',secret=mode==='secret';
 const kit=mode==='kit';el('kit').hidden=!kit;el('showKit').setAttribute('aria-pressed',String(kit));if(kit)wardrobe.open();
 const rail=mode==='rail';el('rail').hidden=!rail;el('showRail').setAttribute('aria-pressed',String(rail));if(rail)departures();
 el('folio').hidden=rail||secret||kit;el('hiddenPaths').hidden=!secret;
 el('showSecrets').setAttribute('aria-pressed',String(secret));if(secret)setupSecrets();
 el('showMap').setAttribute('aria-pressed',String(!rail&&!local&&!secret&&!kit));el('showLog').setAttribute('aria-pressed',String(local));
 el('chart').hidden=local;el('local').hidden=!local;
 buildAtlas();
 if(local){buildIndex();mapDraw('plan',true)}
}
function atlas(mode='map'){
 if(typeof mode!=='string')mode='map';
 stop();
 if(!el('atlas').hidden&&mode===pageType){el('atlas').hidden=true;el('controls').hidden=true;return}
 el('atlas').hidden=false;el('controls').hidden=true;
 changePage(mode);
}
function closeBook(){el('atlas').hidden=true;el('controls').hidden=true;stop()}
function controls(){
 if(el('atlas').hidden)atlas();
 el('controls').hidden=!el('controls').hidden
}
function departures(){
 const holder=el('departures');holder.replaceChildren();
 const ids=['station','express','campus','dorm','feast','village','forest','dungeon','cave','glasshouse','orrery','lagoon','loft','forge','haven','solarium','sugar','jade','frost','elixir'];
 el('railHint').textContent='已造訪　'+ids.filter(x=>journal.visited[x]).length+' / '+ids.length+'　 ·　選一站直接出發';
 ids.forEach((id,i)=>{
  const btn=document.createElement('button');btn.dataset.stop=id;
  const locked=id==='solarium'&&!journal.stamps.dungeon;
  btn.style.backgroundPosition=(i%5*25)+'% '+(Math.floor(i/5)*100/3)+'%';
  btn.setAttribute('aria-label',zones.get(id).name+(locked?'，先前往地牢解謎':''));
  btn.innerHTML='<i>'+String(i+1).padStart(2,'0')+'</i><b>'+zones.get(id).name+'</b><small>'+(locked?'先解地牢':active.id===id?'所在區域':journal.visited[id]?'✦':'◇')+'</small>';
  btn.onclick=()=>{if(locked){transfer('dungeon');guideStar();return}transfer(id)};
  holder.append(btn)
 })
}
function setupAtlas(){
 el('showRail').onclick=()=>changePage('rail');
 el('showKit').onclick=()=>changePage('kit');
 el('showSecrets').onclick=()=>changePage('secret');
 el('showMap').onclick=()=>changePage('map');el('showLog').onclick=()=>changePage('log');
 el('nav').onclick=el('world').onclick=()=>atlas();
 el('book').onclick=()=>atlas('log');el('close').onclick=closeBook;
 el('travel').onclick=visitSelected;
 el('interaction').onclick=interact;el('action').onclick=interact;
 el('moreKeys').onclick=el('controls').onclick=controls;
 el('controls').innerHTML='<strong>✦　漫遊操作　✦</strong>'+helpKeys.map(([key,action])=>'<div><kbd>'+key+'</kbd>'+action+'</div>').join('')+'<strong>點一下返回</strong>';
 el('atlas').addEventListener('click',e=>{if(e.target===el('atlas'))closeBook()});
 el('music').onclick=async()=>{
  const tune=el('score');tune.volume=.37;
  if(tune.paused){try{await tune.play()}catch{tell('無法播放配樂，請重新開啟單檔版。')}}else tune.pause();
  el('music').setAttribute('aria-pressed',String(!tune.paused))
 };
 el('photoMode').onclick=photograph;
 const light=el('crystalLight');
 light.setAttribute('aria-pressed',String(tideQuartz.refraction));
 light.onclick=()=>{
  tideQuartz.setRefraction(!tideQuartz.refraction);
  light.setAttribute('aria-pressed',String(tideQuartz.refraction));
  tell(tideQuartz.refraction?'已開啟水晶折射，靠近晶柱看看光影的變化。':'已關閉水晶折射，保留半透明晶面。')
 };
 el('guide').onclick=guideStar;
 el('dawn').onclick=toggleMorning;el('night').onclick=toggleNight;el('climate').onclick=weather.cycle;
}
function photograph(){
 showScene=!showScene;
 document.body.classList.toggle('landscape',showScene);
 stop()
}
function postcard(){
 // A second, transient render keeps the exported memory crisp on lower resolutions.
 const old=renderer.getPixelRatio(),w=1920,h=Math.round(w/camera.aspect);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');
 try{
  renderer.setPixelRatio(w/innerWidth);campusCulling();renderer.render(scene,camera);
  c.drawImage(renderer.domElement,0,0,w,h)
 } finally {renderer.setPixelRatio(old)}
 const g=c.createLinearGradient(0,h-200,0,h);
 g.addColorStop(0,'#10152b00');g.addColorStop(1,'#090b21ca');c.fillStyle=g;c.fillRect(0,h-200,w,200);
 c.lineWidth=2;c.strokeStyle='#ffe2a7bf';c.strokeRect(28,28,w-56,h-56);
 for(const x of [28,w-28])for(const y of [28,h-28])compassStar(c,x,y,19,4,'#ffdf9e');
 crest(c,110,h-104,66);c.fillStyle='#ffdda0';c.font='bold 22px "Microsoft JhengHei"';c.fillText('暮 星 學 院',189,h-117);
 c.fillStyle='#ffefda';c.font='bold 43px "PMingLiU","Microsoft JhengHei"';
 const caption=riding?.frame?riding.title:riding?'星鯨巡遊':title();c.fillText(caption.split('').join(' '),186,h-64);
 c.fillStyle='#ffe5be';c.textAlign='right';c.font='italic 26px Georgia';c.fillText('Evenstar    ·    '+new Date().toLocaleDateString('sv-SE').replaceAll('-',' / '),w-70,h-65);
 cv.toBlob(blob=>{
  if(!blob)return;
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download='暮星學院－'+caption+'－'+Date.now()+'.png';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  tell('已把此刻的風景製成明信片。')
 })
}
function mapFrame(){
 const boxes=active.paths;
 const minX=Math.min(...boxes.map(([x,,w])=>x-w/2)),minZ=Math.min(...boxes.map(([,z,,h])=>z-h/2));
 const maxX=Math.max(...boxes.map(([x,,w])=>x+w/2)),maxZ=Math.max(...boxes.map(([,z,,h])=>z+h/2));
 return [(maxX+minX)/2,(maxZ+minZ)/2,Math.max(maxX-minX,maxZ-minZ)*1.23]
}
function guideFromBook(event){
 closeBook();
 if(riding)endRide();
 if(showScene)photograph();
 el('hud').classList.remove('off');
 guideStar(event)
}
function buildIndex(){
 const box=el('fieldIndex');box.replaceChildren();
 const points=active.events.filter(a=>!a.enabled||a.enabled());
 function priority(a){
   const close=active===campus&&((Math.abs(player.x)>38||player.z< -49)&&Math.hypot(a.x-player.x,a.z-player.z)<33||player.z< -12&&player.z> -38&&Math.abs(player.x)<10&&a.moonbook!==undefined);
  return Number(!!a.portal)-(close?2:0)
 }
 points.sort((a,b)=>priority(a)-priority(b));
 let choice=null;
 const focus=a=>{if(choice!==a){choice=a;mapDraw('plan',true,a)}};
 for(const a of points){
  const btn=document.createElement('button');
  const name=typeof a.label==='function'?a.label():a.label;
  btn.title=name;btn.classList.toggle('door',!!a.portal);
  const glyph=document.createElement('span');glyph.textContent=a.portal?'◆':a.done?.()?'✓':'✦';
  const label=document.createElement('span');label.textContent=name;
  btn.append(glyph,label);
  btn.onfocus=btn.onmouseenter=()=>focus(a);
  btn.onclick=()=>guideFromBook(a);box.append(btn)
 }
 box.scrollTop=0;
 box.onmouseleave=()=>focus(null)
}
function mapDraw(id,large=false,highlight=null){
 const cvs=el(id),ctx=cvs.getContext('2d'),w=cvs.width,R=w/2;
 const [ox,oz,side]=large?mapFrame():[player.x,player.z,active===campus?46:35],s=w/side;
 ctx.letterSpacing='0px';ctx.clearRect(0,0,w,w);ctx.save();ctx.translate(R,R);
 const circle=(x,y,r,fill,stroke,l=1)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
 };
 if(!large){
  circle(0,0,R-13,'#15192cec','#f7d792',3);circle(0,0,R-23,null,'#af8448',2);
  for(let i=0;i<60;i++){ctx.fillStyle='#ffdc96';ctx.fillRect(-1.5,-R+14,3,i%5?5:12);ctx.rotate(PI/30)}
 }
 ctx.save();if(!large){circle(0,0,R-25,'#182d42');ctx.clip()}
 ctx.scale(s,s);ctx.translate(-ox,-oz);
 ctx.lineWidth=.11;ctx.strokeStyle='#97b7c420';
 for(let i=-100;i<=100;i+=5){ctx.beginPath();ctx.moveTo(-100,i);ctx.lineTo(100,i);ctx.moveTo(i,-100);ctx.lineTo(i,100);ctx.stroke()}
 for(const [x,z,w,d,round] of active.paths){
  if(round){circle(x,z,w/2,'#837361','#ebc68c',.18);continue}
  ctx.fillStyle='#837361';ctx.fillRect(x-w/2,z-d/2,w,d);
  ctx.strokeStyle='#ebc68c';ctx.lineWidth=.18;ctx.strokeRect(x-w/2,z-d/2,w,d)
 }
 if(active===campus){
  ctx.fillStyle='#a3886a';ctx.fillRect(-2.9,-37,5.8,87);ctx.fillRect(-34,-2.8,68,5.6);
  for(const x of [-26,0,26]){
   circle(x,0,x===0?5.4:3.4,'#323349','#edc387',.23);compassStar(ctx,x,0,2.2,8,'#ffdc9a')
  }
 }
 if(active.id==='frost'){
  circle(0,0,26.72,'#bcc7e0','#f9f8ed',.24);
  circle(0,0,15.5,'#4376a3','#fdf0ba',.18);
  for(const r of [14.91,10.11,4.1])circle(0,0,r,null,'#b7eaff99',.12);
  compassStar(ctx,0,0,3.91,8,'#a9e1ff');
  for(let k=0;k<12;k++)compassStar(ctx,14.23*Math.sin(k*PI/6),14.23*Math.cos(k*PI/6),.47,4,'#fff5be')
 }
 ctx.fillStyle='#372f40';
 for(const wall of walls){
  if(wall.bottom>active.terrain(wall.x0,wall.z0)+1.1)continue;
  ctx.fillRect(wall.x0,wall.z0,wall.x1-wall.x0,wall.z1-wall.z0)
 }
 for(const p of circles)circle(p.x,p.z,p.r,'#3d4f4a','#bda981',.14);
 const factor=(large?2.18:1)/s;
 for(const event of active.events){
  if(event.enabled&&!event.enabled())continue;
  ctx.save();ctx.translate(event.x,event.z);ctx.rotate(.7854);
  ctx.fillStyle=event.portal?'#7bfff8':'#ffda79';ctx.strokeStyle='#37243c';ctx.lineWidth=2*factor;
  const n=factor*(event.portal?8.2:6.1);
  ctx.fillRect(-n,-n,2*n,2*n);ctx.strokeRect(-n,-n,2*n,2*n);ctx.restore()
 }
 if(large&&highlight){
  const {x,z}=highlight;
  circle(x,z,17*factor,'#ffcc5529','#fff3bf',2.6*factor);
  circle(x,z,22*factor,null,'#a4f7ffca',1.5*factor)
 }
 ctx.translate(player.x,player.z);ctx.rotate(yaw);ctx.scale(factor,factor);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-33,-59);ctx.lineTo(33,-59);ctx.closePath();ctx.fillStyle='#c9feff40';ctx.fill();
 circle(0,0,15.4,'#1b2a40','#b8fdee',1.7);
 ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(9,9);ctx.lineTo(0,5);ctx.lineTo(-9,9);ctx.closePath();
 ctx.fillStyle='#bafff2';ctx.fill();
 ctx.restore();ctx.fillStyle='#ffe5a4';ctx.font='bold '+(large?33:29)+'px Georgia';ctx.textAlign='center';
 ctx.strokeStyle='#1b192c';ctx.lineWidth=7;ctx.strokeText('N',0,32-R);ctx.fillText('N',0,32-R);ctx.restore()
}
function fieldHints(){
 if(toastExpiry<performance.now())el('toast').hidden=true;
 el('progress').textContent=Object.keys(journal.stamps).length+' / '+chapters.length;
 const next=nearby();currentAction=next;
 el('action').hidden=!next||!el('memory').hidden;
 if(next)el('action').querySelector('span').textContent=typeof next.label==='function'?next.label():next.label;
 const holder=el('marks');
 camera.updateMatrixWorld();const point=V();
 let idx=0;
 for(const a of active.events){
  if(a.enabled&&!a.enabled())continue;
  const d=Math.hypot(player.x-a.x,player.z-a.z);
  if(a.rest&&d>3.6)continue;
  if(d>(a.portal?17:13)||d<1.25||next===a)continue;
  const dx=a.x-player.x,dz=a.z-player.z;
  if(dx*Math.sin(yaw)-dz*Math.cos(yaw)<-.67)continue;
  point.set(a.x,a.y+.37+.055*Math.sin(time*2),a.z).project(camera);
  if(point.z>1||point.z< -1||Math.abs(point.x)>.94||Math.abs(point.y)>.88)continue;
  let n=holder.children[idx++];
  if(!n){n=document.createElement('div');n.innerHTML='<small></small><i></i>';holder.append(n)}
  n.hidden=false;n.className='sparkpin'+(a.portal?' door':'');
  n.style.left=((point.x+1)*50)+'%';n.style.top=((1-point.y)*50)+'%';
  n.style.opacity=a.portal?clamp(1.6-d*.08,.31,1):clamp(1.85-d*.105,.48,1);
  n.firstChild.hidden=!a.portal||d>12||next===a;
  if(!n.firstChild.hidden)n.firstChild.textContent=zones.get(a.portal)?.name||'旅程'
 }
 for(;idx<holder.children.length;idx++)holder.children[idx].hidden=true
}

