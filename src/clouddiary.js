'use strict';
// Two south-facing cabinets, one for the traveller's clothes and one for memories.
function cloudKeepsakes(api){
 const ivory=0xffe5b2,navy=0x172945,gold=0xe69f4c,oak=0x723542,wine=0x422137;
 const ay=1.13,ax=5.705,az=6.462,sides=[-1,1];
 const token='goodnight';
 function chest(s){
  at(s*ax,0,az,PI,()=>{
   shadow(0,.001,0,4.48,2.944);
   for(const t of sides){
    for(const d of sides){
     cyl(1.365*t,.211,.496*d,.099,.174,.41,oak,base,8);
     cyl(1.365*t,.133,.496*d,.147,.142,.055,gold,base,8)
    }
   }
   box(0,.604,0,3.125,.794,1.33,wine);
   for(const h of [.199,.996,1.068])box(0,h,0,3.279,.081,1.466,h===.996?gold:oak);
   for(const t of sides)for(const u of sides){
    const x=t*.763,y=.582+.178*u;
    box(x,y,.686,1.445,.318,.068,oak);
    box(x,y,.724,1.363,.242,.03,0x873e45);
    box(x,y,.768,.148,.148,.03,gold,base,0,0,PI/4);
    ring(x,y-.028,.802,.061,.012,ivory,base,0,0,0,18)
   }
   for(const t of sides){
    beam(t*1.494,1.021,-.541,t*1.494,3.693,-.541,.052,gold);
    orb(t*1.494,3.766,-.541,.083,.126,.082,ivory,unlit);
    beam(t*1.494,3.694,-.54,t*.389,3.432,-.54,.015,gold);
    beam(t*.389,3.432,-.54,0,3.471,-.54,.015,gold);
    for(let i=0;i<6;i++){
     const u=1.452-i*.202,h=3.664-i*.047;
     beam(t*u,h,-.544,t*u,h-.214-i%2*.14,-.544,.008,gold);
     orb(t*u,h-.229-i%2*.14,-.544,.031,.057,.031,glintGold,unlit)
    }
   }
   lamp(1.321,ay,.219,.569,false);
   for(let j=0;j<4;j++)box(-1.167,ay+.047+j*.098,.146,.654,.081,.446,[0x276068,0x944757,0xd48849,navy][j],base,.26*Math.sin(j*12.75));
   cyl(-1.192,1.664,.214,.128,.118,.268,navy,base,10);
   cyl(-1.192,1.776,.214,.151,.141,.053,gold);
   for(let j=0;j<7;j++){
    const ang=j*2.4,x=-1.193+.217*Math.sin(ang),z=.214+.149*Math.cos(ang),y=2.014+.16*Math.sin(j*1.832);
    beam(-1.199,1.786,.216,x,y,z,.014,0x439373);
    orb(x,y,z,.093,.117,.091,[0xff9eaf,0xe45679,0xf7997f][j%3],flat,1)
   }
  });
  wall(s*ax,az,3.223,1.37,3.842)
 }
 const glintGold=0xffdf99;
 const note=paint(1408,384,()=>{});
 const paper=new T.MeshBasicMaterial({map:note,vertexColors:true});
 function update(){
  const c=note.image.getContext('2d'),data=api.get(token,{}),line=data.text||'晚安。願明天醒來，喜歡的風景還在。';
  c.fillStyle='#ffedc4';c.fillRect(0,0,1408,384);
  c.strokeStyle='#b17742';c.lineWidth=5;c.strokeRect(13,13,1382,358);
  c.strokeStyle='#d2a265';c.lineWidth=2;c.strokeRect(21,21,1366,342);
  const chars=Array.from(line),n=Math.max(1,Math.ceil(chars.length/17)),count=Math.ceil(chars.length/n);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#502136';c.font='bold 65px "PMingLiU",serif';
  for(let j=0;j<n;j++)c.fillText(chars.slice(j*count,(j+1)*count).join(''),704,160+(j-(n-1)*.5)*87,1262);
  c.fillStyle='#8e4d38';c.font='bold 38px "PMingLiU",serif';
  c.fillText('雲 眠 小 築　✦　'+(data.date||'晚 安 箋'),704,323);
  note.needsUpdate=true
 }
 update();
 batch('雲眠小築・私藏與晚安箋',()=>{
  chest(1);chest(-1);
  at(ax,ay,az,PI,()=>{
   box(0,1.345,-.237,2.571,1.479,.132,navy);
   plane(0,1.345,-.156,2.407,1.354,0xffffff,portraitMat);
   for(const s of sides){
    box(0,1.345+s*.697,-.131,2.568,.058,.084,gold);
    box(s*1.231,1.345,-.131,.067,1.456,.085,gold);
    for(const j of sides)box(s*1.231,1.345+j*.695,-.068,.098,.098,.061,ivory,base,0,0,PI/4);
    beam(.622*s,.641,-.227,.622*s,.003,-.227,.036,gold)
   }
   box(0,.308,.358,1.98,.611,.079,wine,base,0,-.297);
   plane(0,.323,.408,1.917,.536,0xffffff,paper,0,-.297)
  });
  at(-ax,ay,az,PI,()=>{
   cyl(0,.048,0,.734,.761,.143,gold,base,32);
   cyl(0,.106,0,.719,.73,.067,navy,base,32);
   for(let i=0;i<16;i++)orb(.695*Math.sin(i*PI/8),.126,.695*Math.cos(i*PI/8),.035,.027,.035,ivory,unlit);
   cyl(0,1.218,-.458,1.043,1.057,.114,navy,base,56,PI/2);
   for(const r of [.872,1.019])ring(0,1.212,-.365,r,.034,gold);
   for(let i=0;i<12;i++)box(.937*Math.sin(i*PI/6),1.211+.937*Math.cos(i*PI/6),-.369,.077,.077,.021,glintGold,unlit,0,0,PI/4);
   plane(0,1.217,-.386,2.143,2.161,0x907eff,litMat)
  })
 });
 const mini=actor.clone(),parts=[],copies=[];
 mini.name='星紗衣櫥・旅人小像';mini.position.set(-ax,1.293,az);mini.visible=true;mini.scale.setScalar(.809);
 scene.add(mini);actor.traverse(obj=>parts.push(obj));mini.traverse(obj=>copies.push(obj));
 api.tick(t=>{
  faceTraveller(mini,.329*Math.cos(t*.895));
  for(let j=1;j<parts.length;j++){
   const o=parts[j],d=copies[j];d.visible=o.visible;d.position.copy(o.position);d.quaternion.copy(o.quaternion)
  }
 });
 api.action({x:-ax,z:az-.721,y:3.842,r:2.311,label:'打開星紗衣櫥',run(){atlas('kit')}});
 let dialog;
 function edit(){
  stop();
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='goodnight';
   dialog.setAttribute('aria-labelledby','letterTitle');
   dialog.innerHTML='<form><small>✦　雲 眠 小 築　✦</small><h2 id="letterTitle">寫給明天的自己</h2><textarea maxlength="48" rows="3" aria-label="晚安箋內容" placeholder="想把今晚的哪一刻留住？"></textarea><p>上限 48 字。文字會留在這個瀏覽器與之後另存的旅程副本裡。清空再儲存可還原預設字句。</p><div><button type="button">取消</button><button type="submit">留在相框前</button></div></form>';
   document.body.append(dialog);
   const input=dialog.querySelector('textarea');
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const text=input.value.replace(/\s+/g,' ').trim();
    api.set(token,text?{text,date:new Date().toLocaleDateString('sv-SE').replaceAll('-',' / ')}:{});
    update();dialog.close();api.burst(ax,1.656,az-.754,0xffca76);
    api.say(canSave?'晚安箋已放在相框前。按 I 可將文字一起另存成旅程副本。':'文字已顯示。要保留晚安箋，請在 I 另存旅程副本。',5500)
   };
   dialog.addEventListener('keydown',e=>e.stopPropagation());
   dialog.addEventListener('close',()=>stop())
  }
  const input=dialog.querySelector('textarea');
  input.value=api.get(token,{}).text||'';
  dialog.showModal();input.focus()
 }
 api.action({x:ax,z:az-.719,y:3.794,r:2.293,label:'在相框前寫晚安箋',run:edit})
}

