'use strict';
const wardrobe=(()=>{
 // Fragments of the coat share geometry after batching. Keep the original dye
 // regions so changing a colour never damages skin, trims or a previous choice.
 const bolts=[
  ['暮星校袍','長橋上的第一件披風，內襯繡著秋夜的星圖。',velvet,teal,band,0x143f54,0x17203e],
  ['紅茶玫瑰','糖霜熊偏愛的酒紅色，袖口有一點杏桃茶香。',0x872c4a,0x4f1c3b,0xf1a26d,0xbb3859,0x4a163d],
  ['遠山月桂','樹梢的霧和初生的葉，染上獵人綠的絨面。',0x165151,0x47967d,0xde9654,0x36876c,0x183941],
  ['虹晶夜曲','把洞窟裡的虹光捻成絲，編入紫晶色的衣襬。',0x5d3b87,0xa06ba3,0x5ccee6,0x9370cb,0x362242],
  ['雲間初雪','在最高的塔尖，接住第一片落到肩頭的雪。',0xf2dec1,0xa1c2ca,0x3f78a5,0x8cb3c6,0x365a92],
  ['橙花夏日','用柑橘皮印花，用盛夏的陽光曬出暖橙色。',0xc86632,0x803752,0xf4cf7a,0xe8934c,0x803752]
 ];
 const hairDyes=[['栗棕',hair],['墨藍',0x181834],['蜂蜜',0xe39b4c],['銀白',0xe3dbd5],['莓果',0xad4b64]];
 const style=()=>journal.state.dress||{};
 const dyeRecords=[],cloth=new Map([[0,cloakMap]]);
 const fmt=value=>'#'+tint(value).getHexString();
 let frames,braids,preview,rotation=Math.PI+.32,spin=0,last=0,dragX;
 function accessories(){
  frames=batch('金絲眼鏡',()=>{
   for(const s of [-1,1]){
    ring(.084*s,1.629,-.227,.068,.0069,golden,base,0,-s*.206,0,28);
    beam(s*.149,1.64,-.209,s*.218,1.642,-.018,.0071,lightGold);
    orb(s*.13,1.664,-.226,.0069,.009,.009,0xffffdc,unlit);
    orb(s*.209,1.562,.001,.019,.037,.021,0x5efff6,unlit)
   }
   beam(-.015,1.635,-.241,.015,1.635,-.241,.0068,golden)
  },body,false);
  braids=batch('幸運繩',()=>{
   for(const s of [-1,1]){
    for(let i=0;i<9;i++){
     const f=i/8,x=s*(.199+.125*Math.sin(f*PI*.55)),y=1.61-f*.584,z=.008-.264*f+.029*Math.cos(f*TAU);
     const r=.093-.053*f;
     orb(x,y,z,r,r*1.32,r,hair,flat,1);
     if(i===6){
      orb(x,y,z,.07,.037,.069,band,flat,1);
      for(const side of [-1,1])beam(x+side*.074,y-.035,z-.045,x,y,z-.05,.034,band,base,6,.008);
      orb(x,y,z-.071,.023,.025,.018,lightGold,unlit)
     }
    }
   }
  },body,false);
  batch('學院徽章與織線',()=>{
   for(const s of [-1,1]){
    beam(.146*s,1.346,-.163,.072*s,1.157,-.219,.014,lightGold);
    beam(.072*s,1.157,-.219,0,1.134,-.224,.012,golden);
    for(let j=0;j<3;j++)orb(s*.053,1.06+.062*j,-.204,.011,.011,.021,lightGold);
    for(let n=0;n<11;n++){
     const a=s*n*.274;
     orb(.285*Math.sin(a),.662,.285*Math.cos(a),.013,.021,.013,golden,base,0,a)
    }
   }
   box(0,1.35,-.298,.069,.069,.028,lightGold,base,0,0,.785);
   orb(0,1.35,-.315,.031,.038,.012,0x87f6ff,unlit);
   for(const side of [-1,1])beam(0,1.548,-.213,side*.026,1.555,-.209,.0047,0x9a4c44);
   for(let k=0;k<26;k++){
    const a=TAU*k/26,r=.29;
    orb(r*Math.sin(a),1.924,r*Math.cos(a),.008,.016,.008,lightGold,base,0,a)
   }
  },body,false);
  const tags=[velvet,teal,band,hair].map(tint);
  actor.traverse(item=>{
   const c=item.geometry?.attributes.color;if(!c)return;
   for(let k=0;k<c.count;k++){
    const tag=tags.findIndex(n=>Math.abs(n.r-c.getX(k))+Math.abs(n.g-c.getY(k))+Math.abs(n.b-c.getZ(k))<1e-5);
    if(tag>=0)dyeRecords.push([c,k,tag])
   }
  })
 }
 function fabric(id){
  if(cloth.has(id))return cloth.get(id);
  const entry=bolts[id],map=paint(512,512,c=>{
   const grad=c.createLinearGradient(0,0,0,512);
   grad.addColorStop(0,fmt(entry[5]));grad.addColorStop(1,fmt(entry[6]));c.fillStyle=grad;c.fillRect(0,0,512,512);
   const color='#ffdc94';c.fillStyle=color;
   for(const x of [8,22,487,501])c.fillRect(x,0,4,512);
   for(const y of [484,493])c.fillRect(8,y,496,5);
   c.save();c.translate(256,212);
   for(let k=0;k<12;k++){
    c.rotate(PI/6);c.strokeStyle='#ffcb7474';c.lineWidth=3;
    c.beginPath();c.ellipse(0,89,41,119,0,0,TAU);c.stroke();
    compassStar(c,0,174,15,4,color);
   }
   c.restore();crest(c,256,207,108);
   for(let i=0;i<=10;i++)compassStar(c,53+i*40,452-(i%2)*26,14,4,color);
  });cloth.set(id,map);return map
 }
 function apply(){
  const cfg=style(),id=bolts[cfg.outfit]?cfg.outfit:0;
  const colors=bolts[id].slice(2,5).concat((hairDyes[cfg.dye]||hairDyes[0])[1]).map(tint);
  const dirty=new Set();
  for(const [attr,k,n] of dyeRecords){
   const c=colors[n];attr.setXYZ(k,c.r,c.g,c.b);dirty.add(attr)
  }
  for(const attr of dirty)attr.needsUpdate=true;
  cape.material.map=fabric(id);cape.visible=cfg.cape!==false;
  frames.visible=!!cfg.specs;braids.visible=!!cfg.twin;
 }
 function choose(field,value){
  journal.state.dress={...style(),[field]:value};
  saveJournal();apply();populate()
 }
 function makePreview(){
  const cv=el('mirror'),gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  gl.setSize(680,848,false);
  const set=new T.Scene(),eye=new T.PerspectiveCamera(36,680/848,.05,40);
  eye.position.set(0,1.88,5.43);eye.lookAt(0,1.078,0);
  const obj=actor.clone(),globe=lanternModel(set);
  obj.position.set(0,0,0);obj.scale.setScalar(1);obj.rotation.set(0,0,0);obj.visible=true;
  set.add(obj,new T.HemisphereLight(0xffefed,0xf2c6e0,1.83));
  const key=new T.DirectionalLight(0xffefa9,2.53),rim=new T.DirectionalLight(0x83ddff,2.34);
  key.position.set(3.82,5.43,4);rim.position.set(-4,4,-3);set.add(key,rim);
  const cloud=batch('試衣鏡裡的星盤',()=>{
   cyl(0,-.135,0,1.04,1.07,.167,0x101b39,base,64);
   cyl(0,-.08,0,1.09,1.09,.057,lightGold,base,64);
   cyl(0,-.044,0,1.05,1.05,.06,0x203555,base,64);
   shadow(0,-.009,0,1.53,1.06);
   for(const r of [.644,.69,.931])ring(0,-.014,0,r,.009,lightGold,base,PI/2,0,0,64);
   for(let i=0;i<36;i++)at(0,0,0,i*TAU/36,()=>{
    box(0,-.007,.817,.011,.009,i%3?.103:.192,lightGold);
    if(i%3===0)box(0,.001,.816,.056,.007,.056,0xffd473,unlit,.785)
   })
  },set,false);
  const veil=batch('輝光',()=>{
   for(const r of [1.298,1.315,1.491])ring(0,1.24,-1.056,r,.0051,0xbd9762,unlit,0,0,0,108);
   for(let i=0;i<60;i++)at(0,1.24,-1.056,0,()=>{
    box(0,1.41,0,.006,i%5?.077:.161,.006,golden,unlit);
    if(i%5===0)box(0,1.434,0,.053,.053,.004,lightGold,unlit,0,0,.785)
   },1,0,i*PI/30)
  },set,false);
  const stars=[];
  for(let i=0;i<58;i++){
   const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:i%3?0xffca7e:0x62ccff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   s.position.set(Math.sin(i*39.194)*1.65,0,-1.17);set.add(s);stars.push(s)
  }
  const mirrorParts=[],actualParts=[];
  actor.traverse(e=>actualParts.push(e));obj.traverse(e=>mirrorParts.push(e));
  return t=>{
   walk(t,0,0);flutter(t);
   for(let j=1;j<mirrorParts.length;j++){
    const a=actualParts[j],d=mirrorParts[j];d.visible=a.visible;d.quaternion.copy(a.quaternion);d.position.copy(a.position)
   }
   obj.rotation.y=rotation+.062*Math.sin(t*1.145);
   globe.obj.visible=toggledLamp();
   if(globe.obj.visible){globe.obj.position.set(-.859,1.405+.102*Math.sin(t*2.7),.418);globe.pose(t)}
   cloud.rotation.y=t*.073;
   for(let i=0;i<stars.length;i++){
    stars[i].position.y=(i*2.79+t*.119)%4-.69;
    stars[i].scale.setScalar(.052+.098*(.5+.5*Math.sin(i*1.445+t*1.6)))
   }
   gl.render(set,eye)
  }
 }
 function button(holder,title,run,selected=false){
  const btn=document.createElement('button');btn.title=title;btn.setAttribute('aria-label',title);
  btn.setAttribute('aria-pressed',String(selected));btn.onclick=run;holder.append(btn);return btn
 }
 function setup(){
  accessories();apply();
  const select=(id)=>el(id);
  const cv=select('mirror');
  cv.onpointerdown=e=>{dragX=e.clientX;cv.setPointerCapture(e.pointerId)};
  cv.onlostpointercapture=cv.onpointerup=()=>dragX=undefined;
  cv.onpointermove=e=>{
   if(dragX===undefined)return;
   spin=(e.clientX-dragX)*.014;rotation+=spin;dragX=e.clientX
  };
  for(const [id,d] of [['leftTurn',-1],['rightTurn',1]])el(id).onclick=()=>{spin=d*.17};
  el('specs').onclick=()=>choose('specs',!style().specs);
  el('twin').onclick=()=>choose('twin',!style().twin);
  el('mantle').onclick=()=>choose('cape',style().cape===false)
 }
 function populate(){
  const cfg=style(),id=cfg.outfit||0;
  const [name,hem]=bolts[id]||bolts[0];el('attire').textContent=name;el('hemline').textContent=hem;
  const boltsRow=el('fabrics'),dyes=el('dyes');boltsRow.replaceChildren();dyes.replaceChildren();
  bolts.forEach(([title,,cloth,accent,thread],i)=>{
   const btn=button(boltsRow,title,()=>choose('outfit',i),id===i);
   btn.style.background='linear-gradient(135deg,'+fmt(cloth)+' 55%,'+fmt(thread)+' 55% 65%,'+fmt(accent)+' 65%)';
   btn.textContent=id===i?'✦':''
  });
  hairDyes.forEach(([title,color],i)=>{
   button(dyes,title,()=>choose('dye',i),(cfg.dye||0)===i).style.background=fmt(color)
  });
  for(const [id,value] of [['specs',!!cfg.specs],['mantle',cfg.cape!==false],['twin',!!cfg.twin]])el(id).setAttribute('aria-pressed',String(value));
  const rewards=el('gifts');rewards.replaceChildren();
  for(const [name,unlocked,display,toggle,hint] of [
   ['星羽',secretsFound()===3,journal.state.wings!==false,toggleWings,'完成三處祕境的心願'],
   ['墨尾書狐',hasInkFox(),inkFoxAway(),toggleInkFox,'前往藏書大廳 →'],
   ['曙金冠',hasSunCrown(),sunCrown.visible,toggleCrown,journal.stamps.dungeon?'前往時砂遺庭 →':'前往沉鐘地牢 →'],
   ['小龍澄霄',courtDragon.friends(),courtDragon.activeFriend(),courtDragon.toggle,'前往螢海龍庭 →'],
   ['化身小貓',elixirClass.unlocked(),elixirClass.shifting(),elixirClass.cast,'前往星釀魔藥課 →'],
   ['星火提燈',hasLantern(),toggledLamp(),toggleLamp,'在熔星工坊打造']
  ]){
   const cat=toggle===elixirClass.cast,pet=toggle===toggleInkFox,gold=toggle===toggleCrown,dragon=toggle===courtDragon.toggle;
   const btn=button(rewards,unlocked?name:hint,()=>{
    if(cat&&!unlocked){transfer('elixir');guideStar();return}
    if(dragon&&!unlocked){transfer('jade');guideStar();return}
    if(gold&&!unlocked){
     transfer(journal.stamps.dungeon?'solarium':'dungeon');guideStar();return
    }
    if(pet&&!unlocked){
     transfer('campus',locations[2].slice(1));
     guideStar(campus.events.find(a=>a.moonbook===(journal.state['campus/moonprint']||0)));
     return
    }
    toggle();populate()
   },unlocked&&display);
   btn.disabled=!unlocked&&!pet&&!gold&&!dragon&&!cat;
   const status=cat?(display?'恢復人形':'變成'+elixirClass.coatName()):dragon?(display?'返回螢海':'一起散步'):pet?(display?'回書裡休息':'一起散步'):(display?'收起':'裝備');
   btn.innerHTML='<span>'+(unlocked&&display?'✦':'◇')+'　'+name+'</span><span>'+(unlocked?status:hint)+'</span>'
  }
 }
 function errands(){
  const list=el('activities');list.replaceChildren();
  const courier=journal.state['campus/courier']||0,clues=['到橋上找郵差栗燈，收一封寄給明天的信。','把信拿到藏書大廳，找司書霧紗。','在楓葉花園找小夜龍，輕搔牠的鼻尖。','去觀星露臺，請梨音用摺紙魔法封信。','把封好的信交給長橋上的栗燈。','信已寄出。請栗燈召喚紙燕，和你一起散步。'];
  const side=(glyph,title,caption,done,fn,go)=>{
   const item=document.createElement('article');
   item.innerHTML='<h3><em>'+glyph+'</em> '+title+(done?'<span>✦</span>':'')+'</h3><p>'+caption+'</p>';
   if(fn){
    const b=document.createElement('button');b.textContent=go+'　→';b.onclick=fn;item.append(b)
   }
   list.append(item)
  };
  const lead=(place,test,pt)=>{
   transfer(place,pt);const e=active.events.find(test);if(e)guideStar(e)
  };
  side('✉','寫給明天的信',clues[courier],courier===5,()=>lead('campus',a=>Math.abs(a.x-[2.666,-3.1,-24.401,22.794,2.666,2.666][courier])<.07),'循信而去');
  for(const [id,title,hub,story,clue,host] of workshops){
   if(!zones.has(id)||id==='station'||id==='express'||id==='elixir'||id==='frost'||id==='jade'||id==='haven'||id==='solarium'||id==='sugar')continue;
   const done=id==='loft'?!!journal.state['loft/painted']:hasLantern();
   side(id==='loft'?'✎':'♨',title,id==='loft'?'沿宿舍兩張床間的木梯往上，畫一幅會變化的風景。':'從沉鐘地牢的左門進去，為自己鍛一盞隨行燈。',done,()=>transfer(id),'前往'+title)
  }
  if(zones.has('frost'))side('❄','霜星舞會','在冰上接住五顆冰星，點亮金星或搭鈴鹿飛車。',!!journal.state['frost/crown'],()=>transfer('frost'),'前往霜星舞會');
  if(zones.has('sugar'))side('♨','星糖製菓室','到雲朵糖坊做蛋糕，或搭上糖塔特快。',!!journal.state['sugar/recipe'],()=>transfer('sugar'),'前往製菓室');
  if(typeof buildFerry==='function')side('⚓','乘花燈號泛舟','從錦鱗水鎮乘船，繞過燈塔，再沿河回到小鎮。',false,()=>lead('village',a=>/乘船|泛舟|花燈號|遊船/.test(typeof a.label==='function'?a.label():a.label)),'引路至碼頭');
  else side('✦','看守甜點的人','在餐廳花樹後面找到糖霜熊，試試今晚的隱藏菜單。',false,()=>lead('feast',a=>/糖霜熊/.test(typeof a.label==='function'?a.label():a.label)),'引路至餐廳')
 }
 return {
  setup,open(){
   if(!preview)preview=makePreview();
   populate();errands();last=0;rotation=PI+.32;spin=0;
  },render(now){
   if(!preview||now-last<28)return;
   last=now;if(dragX===undefined){rotation+=spin;spin*=.892}
   preview(now*.001)
  }
 }
})();
