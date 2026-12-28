'use strict';
// A seat saved for a late arrival. One local journal entry is shared by
// two independently loaded rooms, so either end of the story works first.
(()=>{
const {sin,cos}=Math,cream=0xffe5b0,blue=0x225263,gilt=0xe5a451,red=0xb03137;

const read=()=>journal.state['dorm/tea']||'';
const packet=()=>/^(berry|orange)$/.test(read());
const shared=()=>/^shared-/.test(read());
const flavour=()=>read().endsWith('orange')?'柳橙':'草莓';
const group=(parent,name,fn)=>batch(name,fn,parent,false);
function oval(x,y,z,w,h,d,c,m=base){
 orb(x,y,z,w,h,d,c,m,1)
}
function hoop(x,y,z,r,w,c){
 ring(x,y,z,r,w,c,base,PI/2,0,0,24)
}
function biscuit(x,y,z,r,c){
 at(x,y,z,.28,()=>{
  const star=[];
  for(let j=0;j<10;j++){
   const angle=j*PI/5,v=j%2?.527:1;
   star.push([v*sin(angle),v*cos(angle)])
  }
  face(star,0,c,dark,.14)
 },r,-PI/2)
}
// Button is a round little post bird. Move the whole wing at the shoulder,
// the head around the neck and the toes with each hop.
function robin(parent,small){
 const pivot=new T.Group();pivot.name='知更鳥釦子';parent.add(pivot);
 const belly=group(pivot,'圍巾與燕麥色飛羽',()=>{
  for(const s of [-1,1]){
   beam(.073*s,.023,.04,.062*s,.16,-.018,.019,0x844526);
   for(const d of [-1,1])beam(.073*s,.018,.032,.073*s+d*.043,.014,.127,.014,0x9f5123,base,5,.007)
  }
  for(let j=-1;j<=1;j++)at(j*.052,.263,-.28,j*.13,()=>{
   oval(0,0,0,.071,.05,.29,j?0x5f3640:0x372438);
   orb(0,.007,-.207,.057,.049,.066,cream)
  },1,.33);
  oval(0,.285,0,.241,.252,.267,0x785048);
  oval(0,.258,.071,.23,.214,.237,0xf7ca8e);
  oval(0,.345,.133,.215,.18,.194,0xed5d23);
  hoop(0,.424,.044,.23,.049,blue);hoop(0,.417,.044,.269,.008,gilt);
  at(-.18,.331,.182,.31,()=>{
   box(0,0,0,.104,.224,.048,blue);box(0,-.069,0,.108,.022,.051,gilt);
   for(let i=-2;i<=2;i++)beam(i*.021,-.11,0,i*.021,-.143,0,.007,cream,base,4)
  },1,-.24,-.46)
 });
 const head=group(pivot,'紅胸信差',()=>{
  oval(0,0,0,.231,.215,.213,0x764239);
  oval(0,-.038,.07,.225,.175,.195,0xf26625);
  for(const s of [-1,1]){
   oval(.125*s,.034,.216,.04,.046,.025,0x271828);
   orb(.125*s-.01,.051,.24,.011,.012,.008,0xfff6dc,unlit);
   orb(.154*s,-.038,.204,.043,.021,.018,0xff9358)
  }
  cyl(0,-.018,.282,0,.042,.115,0x532837,base,5,PI/2);
  for(const s of [-1,1])orb(s*.033,.207,-.043,.041,.031,.115,s<0?0x96544a:0x6c3933,base,1,s*.27)
 });
 head.position.set(0,.565,.065);
 const wings=[-1,1].map(s=>{
  const wing=group(pivot,'小飛羽',()=>{
   oval(.078*s,-.026,-.07,.112,.108,.196,0x633936);
   for(let j=0;j<3;j++){
    const z=.009-j*.083;
    orb((.198-j*.022)*s,-.034,z,.116,.052,.063,j===2?0x523136:0x945948,base,1,.34*s);
    orb((.271-j*.022)*s,-.031,z-.029,.046,.035,.043,0xebbb74)
   }
  });
  wing.position.set(.155*s,.336,0);return wing
 });
 const scale=small?.74:1;
 pivot.scale.setScalar(scale);
 const button=mountCompanion('Button',pivot,[belly,head,...wings]);
 button.root.scale.setScalar(.788);
 return (t,near,turn)=>{
  const bounce=(t*.185)%1;
  const jump=bounce<.124?sin(PI*bounce/.124):0;
  const flight=.055*sin(2*t)+jump*.21;
  pivot.position.y=jump*.185;
  if(button.ready){
   button.pose(t);
   // The sealed letter is already held by the bill. Let the whole bird
   // follow the player, keeping the letter and the two feet attached.
   button.root.rotation.y=.178*near*turn;
   button.rig.Head.rotateX(-.064*near);
   if(jump>0){
    const beat=jump*(.135+.118*sin(33*t));
    button.rig['Wing.L'].rotateZ(beat);button.rig['Wing.R'].rotateZ(-beat)
   }
   return
  }
  head.rotation.set(.055+.103*cos(t*2.4)-.13*near,turn*.51+.16*sin(t*1.7),.18*cos(t*1.88)-.14*near);
  belly.scale.y=1+.02*sin(t*3.17)-.046*jump;
  for(const [i,w] of wings.entries()){
   w.rotation.z=(i?1:-1)*(-.92+flight+jump*(1.07+.59*sin(33*t)))
  }
 }
}
function teacup(){
 cyl(0,.038,0,.208,.136,.045,cream,base,20);
 hoop(0,.06,0,.205,.009,gilt);
 cyl(0,.121,0,.137,.075,.132,blue,base,18);
 cyl(0,.198,0,.141,.137,.028,cream,base,18);
 hoop(0,.214,0,.139,.009,gilt);
 cyl(0,.213,0,.125,.125,.008,0x8b3e1f,base,20);
 hoop(0,.218,0,.114,.006,0xce732b);
 ring(.153,.14,0,.066,.017,gilt,base,0,0,0,16);
 for(let j=0;j<7;j++)at(0,.131,0,j*TAU/7,()=>box(0,0,.113,.027,.027,.016,cream,base,0,0,PI/4))
}
function steam(parent,x,z){
 const geo=new T.PlaneGeometry(.35,.555);
 const material=new T.ShaderMaterial({
  uniforms:{t:clockUniform},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){
   v=uv;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
   mv.xy+=position.xy;gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`uniform float t;varying vec2 v;
   void main(){
    float y=v.y,x=v.x-.5;
    float curl=t*2.16-7.*y;
    float w=.062+.15*y;
    float ribbon=x-w*sin(curl);
    float foam=.5+.5*sin(t*3.7-7.*y);
    float a=1.-smoothstep(.0,w,abs(ribbon-.084));
    a+=.65*(1.-smoothstep(.0,w*.72,abs(x+.147+w*.58*sin(curl+.7))));
    gl_FragColor=vec4(1.,.88,.66,.48*a*(.62+.38*foam)*(1.-y)*smoothstep(.0,.16,y));
   }`
 });
 material.forceSinglePass=true;
 const curl=new T.Mesh(geo,material);curl.position.set(x,.491,z);curl.name='紅茶的熱氣';parent.add(curl)
}
function scone(){
 cyl(0,.034,0,.255,.192,.059,cream,base,20);
 hoop(0,.064,0,.253,.009,blue);hoop(0,.065,0,.229,.006,gilt);
 cyl(0,.122,0,.178,.153,.11,0xd67a36,base,13);
 oval(0,.16,0,.181,.058,.172,0xf2ae53);
 for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
  orb(.129,.173,0,.054,.034,.059,0xffd285);
  orb(.139,.19,0,.055,.032,.051,cream)
 });
 oval(0,.194,0,.139,.049,.135,0xffebbd);
 for(let i=0;i<4;i++)orb(.185*cos(i*4),.078,.179*sin(i*4),.021,.015,.023,0xeea767)
}
function letter(){
 // Wax seal and a butterfly fold facing the reader.
 box(0,0,0,.474,.015,.304,0xffda97);
 for(const s of [-1,1])beam(.232*s,.011,-.15,0,.011,.036,.006,0xb57954,base,4);
 cyl(0,.018,.021,.054,.06,.019,red,base,12);
 biscuit(0,.03,.022,.033,gilt)
}
function setTable(api,dorm){
 const table=new T.Group();scene.add(table);table.name=dorm?'宿舍茶几':'晚歸的座位';
 const x=dorm?-2.65:4.31,z=dorm?-7.71:1.558;
 table.position.set(x,dorm?.977:1.163,z);table.rotation.y=dorm?.91:-PI/2;
 const cupX=dorm?.438:.319,cupZ=dorm?-.098:-.113;
 const plateX=dorm?-.089:-.202,plateZ=dorm?.279:.084;
 group(table,'琺瑯杯與司康',()=>{
  at(cupX,0,cupZ,-.13,teacup,dorm?1.12:.87);
  if(dorm){
   for(let j=0;j<3;j++)at(-.37,.042+.079*j,-.271,-.31+j*.18,()=>{
    box(0,0,0,.549,.076,.396,[blue,red,0x472735][j]);
    box(0,.001,.015,.544,.053,.38,0xe2bb82)
   });
   at(.443,.021,.311,.25,letter,.78);
   for(let j=0;j<5;j++)biscuit(-.562+j*.053,.016,.25+.168*sin(j*2),.049,0xeab060)
  }else{
   at(.319,.022,.198,-.14,letter,.83);
   for(const s of [-1,1])at(-.036*s,.031,-.172,s*.42,()=>{
    beam(0,0,0,.123,0,.076,.012,0x216453);
    orb(.119,0,.071,.066,.018,.033,0x558055,base,1,-.36);
    orb(.087,0,.055,.038,.018,.03,red)
   })
  }
 });
 steam(table,cupX,cupZ);
 const roll=group(table,'留給你的司康',scone);
 roll.position.set(plateX,0,plateZ);
 const jam=group(roll,'果醬',()=>{
  oval(0,.232,0,.106,.038,.103,0xffffff);
  for(let i=0;i<3;i++)orb(.054*cos(i*2),.258,.047*sin(i*2),.039,.033,.042,0xffffff,base)
 });
 const spread=base.clone();jam.children[0].material=spread;
 const perch=new T.Group();table.add(perch);
 perch.position.set(dorm?-.37:-.51,dorm?.24:.004,dorm?-.271:-.307);
 const flutter=robin(perch,!dorm);
 const cover=dorm?null:group(table,'保溫銀蓋',()=>{
  const silver=0x729a99;
  cyl(0,.151,0,.188,.254,.155,blue,base,18);
  hoop(0,.082,0,.248,.019,gilt);
  oval(0,.209,0,.198,.097,.198,silver);
  hoop(0,.246,0,.176,.009,gilt);
  cyl(0,.313,0,.043,.076,.056,gilt,base,10);
  orb(0,.359,0,.063,.048,.063,red,base,1);
  for(let j=0;j<8;j++)at(0,.153,0,j*PI/4,()=>box(0,0,.224,.052,.052,.014,cream,base,-.01,-.304,PI/4))
 });
 const friend=dorm?group(table,'榛糖的茶杯',()=>{
  at(-.517,.005,.138,PI+.12,teacup,.94)
 }):null;
 if(friend)steam(friend,-.517,.138);
 const linen=dorm?group(table,'包司康的格紋餐巾',()=>{
  at(plateX,.008,plateZ,.32,()=>{
   box(0,0,0,.572,.011,.547,0xffdfb0);
   for(let i=-4;i<=4;i++){
    const tone=Math.abs(i)===4?0xaf4043:0xeaa17f;
    box(i*.062,.006,0,.024,.003,.543,tone);
    box(0,.008,i*.062,.568,.003,.022,tone)
   }
   for(const side of [-1,1])for(let j=-7;j<=7;j++)
    box(j*.036,.003,side*.286,.014,.005,.035,cream)
  })
 }):null;
 let lift=0,last=null;
 const shine=glow(x,dorm?1.49:1.794,z,1.17,0xffca69,.36);
 api.tick((t,dt,p)=>{
  const range=Math.hypot(p.x-x,p.z-z);
  const near=clamp((4.8-range)/1.73,0,1);
  const state=read();
  if(state!==last){
   if(friend)friend.visible=shared();
   if(linen)linen.visible=packet()||shared();
   spread.color.set(state.endsWith('orange')?0xff8e21:0xbb2336);
   roll.visible=!dorm||packet()||shared();
   last=state
  }
  if(cover){
   lift+=((near>.42?1:0)-lift)*(1-Math.exp(-4.5*dt));
   cover.position.set(plateX+.257*lift,.56*lift+.029*sin(t*2.94)*lift,plateZ-.025*lift);
   cover.rotation.set(-.368*lift,sin(t*.67)*lift,.126*lift)
  }
  shine.material.opacity=(.26+.13*sin(3.08*t))*(1-.59*near);
  const turn=Math.atan2(p.x-x,p.z-z)-table.rotation.y;
  perch.rotation.y=.177*sin(t*.86)+near*.76*Math.atan2(sin(turn),cos(turn));
  flutter(t,near,clamp(Math.sin(turn),-1,1))
 });
 api.action({tea:true,x,z,y:dorm?1.87:2.07,r:dorm?2.35:2.84,done:()=>dorm?shared():packet()||shared(),
  label:()=>dorm?(packet()?'和榛糖分一份司康':shared()?'重讀爐邊的回信':'讀知更鳥捎來的信'):(packet()||shared()?'看看為你留的座位':'嚐嚐留給你的司康'),
  run(){openNote(dorm)}
 })
}
// A small folded letter. Native dialog focus keeps movement and the touch
// stick idle, and closing it without answering never changes the journal.
const paperCSS=`
 #teaPost{border:0;background:transparent;padding:10px;margin:auto;color:#513527;width:min(605px,96vw);max-height:96dvh;overflow:auto;box-sizing:border-box;touch-action:pan-y}
 #teaPost::backdrop{background:rgba(21,11,26,.46)}
 #teaPost article{position:relative;border-radius:3px 5px 6px 3px;box-shadow:0 4px 12px #180d1699,inset 0 0 32px #be762c30;background:linear-gradient(90deg,#fff1ce00 49%,#8a542317 49.8%,#fff9df63 50.2%,#ffe3af00 51%),linear-gradient(156deg,#fff5d8,#f0cf96);text-align:left;padding:34px 39px 32px;line-height:1.64;font:17px/1.77 'Kaiti TC',KaiTi,'DFKai-SB','Noto Serif TC','PMingLiU',serif}
 #teaPost article:before{content:'';position:absolute;inset:10px;border:1px solid #9865306b;outline:1px solid #b4783540;outline-offset:3px;pointer-events:none}
 #teaPost h2,#teaPost p,#teaPost header,#teaPost footer{padding:0;margin:0;background:none;box-shadow:none;display:block;color:inherit;text-shadow:none}
 #teaPost h2{font:600 28px/1.5 'Noto Serif TC','PMingLiU',serif;letter-spacing:.09em;color:#67312b;margin:.3em 0 .6em}
 #teaPost header{font:600 12px/1.6 'Microsoft JhengHei',sans-serif;letter-spacing:.19em;color:#855730}
 #teaPost footer{position:static;clear:both;color:#883b32;font-size:16px;text-align:right;margin:7px 0 19px;letter-spacing:.08em}
 #teaPost svg{float:right;width:29%;margin:-7px -4px 0 10px;transform:rotate(6deg)}
 #teaPost .teaChoices{display:flex;gap:10px;flex-wrap:wrap;clear:both}
 #teaPost button{cursor:pointer;position:relative;border-radius:3px;border:1px solid #82483081;background:transparent;color:#603724;font:600 15px/1.43 'Microsoft JhengHei',sans-serif;letter-spacing:.05em;padding:.68em 1em;text-shadow:none;min-height:42px;box-shadow:none;touch-action:manipulation}
 #teaPost .teaChoices button:first-child{background:#23534d;color:#fff2d1;border-color:#183d38}
 #teaPost button:hover,#teaPost button:focus-visible{outline:2px solid #bf792a;outline-offset:2px}
 #teaPost .teaFold{position:absolute;top:12px;right:12px;border:0;padding:0;font:26px/1 serif;width:40px}
 @media(max-width:520px){
  #teaPost article{padding:29px 25px 28px;font-size:16px}
  #teaPost h2{font-size:23px;margin:.42em 0}
  #teaPost svg{width:33%;margin:14px -5px 0 4px}
  #teaPost button{font-size:14px;padding:.62em .73em}
  #teaPost .teaFold{top:5px;right:5px}
 }
 @media(max-height:475px){
  #teaPost{padding:4px 10px;max-height:98dvh}
  #teaPost article{padding:21px 29px;font-size:15px;line-height:1.55}
  #teaPost h2{font-size:23px;line-height:1.2;margin:.28em 0 .42em}
  #teaPost footer{margin:6px 0;font-size:14px}
  #teaPost svg{width:23%;margin:0 18px 0 6px}
  #teaPost button{padding:.5em .9em;font-size:14px}
 }
`;
const stamp=`<svg viewBox="0 0 158 144" aria-hidden="true">
 <g fill="none" stroke="#86633f">
  <rect x="33" y="9" width="100" height="121" fill="#f9e9bf" stroke-width="2" stroke-dasharray="3 3"/>
  <path d="M40 15H126V124H40Z" fill="#375558" stroke-width="1.4"/>
  <path d="M44 73Q43 21 83 21Q122 21 122 73V119H44Z" fill="#506f70" stroke="#ecc680"/>
 </g>
 <circle cx="75" cy="57" r="28" fill="#e8bf7a"/>
 <g fill="#ffe8aa"><path d="M106 29l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM52 50l1 5 4 1-4 1-1 5-1-5-4-1 4-1z"/>
 <circle cx="99" cy="51" r="1.4"/><circle cx="60" cy="39" r="1.5"/><circle cx="114" cy="60" r="1.6"/></g>
 <path d="M49 107Q79 93 119 101M80 86l-3 13-5 1m19-16 1 14-5 3" stroke="#f5d49c" stroke-width="2" fill="none"/>
 <path d="M88 79l34 7-29 4" fill="#4d2d26"/>
 <path d="M64 56Q66 36 85 43Q99 46 100 68L115 77Q93 100 74 91Q57 85 64 56" fill="#683d2b"/>
 <path d="M64 56Q80 41 91 68L97 85Q82 101 66 85Q58 75 64 56" fill="#fbdb9a"/>
 <path d="M64 57Q77 44 89 62L84 75Q78 88 61 72Z" fill="#cb4929"/>
 <path d="M80 64Q97 58 111 81Q79 91 80 64" fill="#8d5738"/>
 <path d="M88 71l18 9-15-2" fill="#e4b071"/>
 <path d="M64 56l-10 5 10 2" fill="#3c2731"/>
 <circle cx="71" cy="54" r="3" fill="#281824"/><circle cx="70" cy="53" r="1" fill="#fff7d5"/>
 <g fill="none" stroke="#774632" stroke-width="1.4" opacity=".64">
  <circle cx="37" cy="104" r="26"/><circle cx="37" cy="104" r="22"/>
  <path d="M12 103h50M14 111h45M29 97l8-12 8 12ZM60 93q14-6 24 0t30 0M61 99q14-6 24 0t30 0M61 105q14-6 24 0t30 0"/>
 </g></svg>`;
let note;
function openNote(dorm){
 if(!note){
  const css=document.createElement('style');css.textContent=paperCSS;document.head.append(css);
  note=document.createElement('dialog');note.id='teaPost';note.setAttribute('aria-labelledby','teaHeading');
  note.innerHTML='<article>'+stamp+'<header></header><h2 id="teaHeading"></h2><p></p><footer></footer><div class="teaChoices"></div><button class="teaFold" aria-label="收起信件">×</button></article>';
  note.querySelector('.teaFold').onclick=()=>note.close();
  note.onkeydown=event=>event.stopPropagation();
  note.onclick=event=>{if(event.target===note)note.close()};
  document.body.append(note)
 }
 const part=selector=>note.querySelector(selector);
 const choices=part('.teaChoices');choices.replaceChildren();
 function action(label,fn,key){
  const btn=document.createElement('button');btn.textContent=label;btn.dataset.tea=key;
  btn.onclick=()=>{note.close();stop();fn?.()};choices.append(btn)
 }
 function send(id){
  transfer(id);
  guideStar(active.events.find(e=>e.tea))
 }
 function write(value){zoneAPI(zones.get('dorm')).set('tea',value)}
 function page(from,title,message,by){
  part('header').textContent=from;part('h2').textContent=title;
  part('p').textContent=message;part('footer').textContent=by
 }
 const jam=flavour();
 if(dorm&&packet()){
  page('星絨宿舍　·　爐邊','一人一半','你才剛解開餐巾，隔壁床的帳子就掀起了一角。「是'+jam+'果醬嗎？」榛糖已經端了兩個杯子過來。','釦子在桌上輕輕啄了兩下。');
  action('分一半給榛糖',()=>{
   write('shared-'+read());sparks(-2.65,1.38,-7.71,0xffcd67);
   tell('「你的那半比較大喔。」榛糖笑著把熱茶推到你手邊。',4900)
  },'share');
  action('先替她留著',null,'later')
 }else if(dorm&&shared()){
  page('星絨宿舍　·　隔天清晨','留在杯底的字條','謝謝你陪我吃宵夜。昨晚差點睡著，還好聞到'+jam+'果醬的味道。下回輪到我等你，多久都等。','你的室友　榛糖');
  action('再去餐廳喝茶',()=>send('feast'),'visit');action('收好字條',null,'later')
 }else if(dorm){
  page('星絨宿舍　·　知更鳥郵遞','給晚歸的你','又在外頭逛到忘了吃飯吧？進燭宴餐廳，右邊第二張桌，銀蓋底下有一份剛烤好的司康。帶一半回來，我等你喝茶。','隔壁床的榛糖　和釦子');
  action('跟釦子去餐廳',()=>send('feast'),'visit');action('晚一點再去',null,'later')
 }else if(packet()){
  page('燭宴餐廳　·　留給你的座位','包好了，趁熱！','你用格紋餐巾包好抹了'+jam+'果醬的司康。釦子咬起一角，朝宿舍的方向使勁拉了拉。','爐邊的茶還熱著。');
  action('帶回宿舍',()=>send('dorm'),'visit');action('再坐一會兒',null,'later')
 }else{
  page('燭宴餐廳　·　右邊第二桌',shared()?'今天也替你留了':'你的位子還在','銀蓋自己浮了起來。底下壓著一張沾了奶油的紙條：「還有兩罐果醬，挑你喜歡的。另一半留給我！」','榛糖　畫了一顆歪歪的星星');
  for(const [key,j] of [['berry','草莓'],['orange','柳橙']])action('抹'+j+'果醬',()=>{
   write(key);sparks(4.31,1.57,1.558,key==='berry'?0xff8975:0xffca64);openNote(false)
  },key)
 }
 stop();el('toast').hidden=true;
 if(document.pointerLockElement)document.exitPointerLock();
 if(!note.open)note.showModal();
 note.scrollTop=0;choices.firstChild.focus({preventScroll:true})
}
for(const id of ['dorm','feast']){
 const zone=zones.get(id),build=zone.build;
 zone.build=api=>{build(api);setTable(api,id==='dorm')}
}
})();
