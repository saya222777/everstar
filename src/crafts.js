'use strict';
// Shared with the travel book. No additional seal is required to enter the workshops.
const workshops=[
 ['station','暮星驛站','映月長橋','月台上的大鐘從不催人趕路。桃子把一張會自己選座位的金票，塞進了你手裡。','沿列車左側走過蒸汽機車與煤水車，在第一節車廂的門口上車。','campus',8.135,45.243],
 ['express','星海列車','暮星驛站','雲河浮島掠過車窗，飛空船沿著天際與列車同行。','中央兩側的窗戶能飛出去看風景。從車廂前門選下一站，後門回月台。','station',1.649,-12.151],
 ['elixir','星釀魔藥課','藏書大廳','栗博士的課本總少了一頁。有人說，那一頁長出了四隻腳，跑到壁爐邊睡著了。','看黑板上的配方，依序加進三味材料，回到星釀釜前變成小貓。','campus',-6.383,-35.758],
 ['frost','霜星舞會','燭宴餐廳','玻璃球裡有座下著雪的山城。小熊對著那棵還沒點亮的冬青樹許了個願。','滑過五顆冰星，在樹前點亮金星，或到東岸坐鈴鹿飛車。','feast',6.526,16.23],
 ['jade','螢海龍庭','晶潮洞窟','古龍澄霄藏身在晶潮背後的螢海。圓月下，連最小的菇靈也知道牠的名字。','向西岸兩位菇靈借桂露和星孢，去東岸喚醒龍心蓮，再到北方喚龍臺。','cave',0,0],
 ['sugar','星糖製菓室','雲朵糖坊','雲朵糖坊的二樓，有一輛靠糖霜驅動的列車。小熊貓焦糖正等你為乘客們準備下午茶。','在圓桌前做自己的蛋糕，或到售票處搭糖塔特快。','village',-21.07,15.9956],
 ['solarium','時砂遺庭','沉鐘地牢','古鐘底下藏著一片從未入夜的沙海。兩道失散的日光，還在找回神殿的路。','轉向東西兩座石鏡，讓蓮與日照回中央天秤。','dungeon',0,.91],
 ['haven','雲眠小築','星絨宿舍','松木書桌上的紀念品記得每一站旅程。走過月桂花窗，露臺下有座在雲裡航行的小鎮。','到露臺欄杆旁找小兔燈，跟著棉月飛過瀑布和雲城。','dorm',-6.742,0],
 ['loft','風笛閣樓','星絨宿舍','宿舍右側兩張床之間的黃銅梯，通往一間能把時間畫進畫框的畫室。','在閣樓的畫架上，完成一幅會變化的風景畫。','dorm',6.335,0],
 ['forge','熔星工坊','沉鐘地牢','沿著地牢深處的紅光，尋找一座還在為旅人鑄造提燈的熔爐。','向礦車取星鐵，向風箱借火，再到中央鐵砧鍛造。','dungeon',-8,-14.58]
];
function loftSteps(api){
 const red=0x75403a,black=0x351e35;
 const x=y=>7.33+y*.109;
 const tag=brassSign('風笛閣樓');
 batch('木梯與畫筆',()=>{
  shadow(7.48,0,0,1.75,2.35);
  for(const s of [-1,1]){
   const z=.564*s;
   beam(x(0),0,z,x(6.81),6.81,z,.078,red,base,12);
   for(const y of [.19,1.72,3.22,4.92,6.64]){
    beam(x(y),y,z,x(y+.136),y+.136,z,.091,lightGold,base,12);
    beam(x(y),y,z,8.51,y,z,.044,golden);
    orb(x(y)-.082,y+.05,z,.038,.044,.047,lightGold)
   }
   for(const y of [.093,6.87])orb(x(y),y,z,.128,.128,.128,golden,base,1);
   glow(x(4.71)-.047,4.71,z,1.32,0xffc768,.67)
  }
  for(let i=0;i<17;i++){
   const y=.303+i*.386;
   box(x(y),y,0,.228,.081,1.137,red);
   box(x(y)-.108,y,0,.022,.049,1.137,golden);
   for(const s of [-1,1])box(x(y),y+.035,s*.434,.212,.033,.042,lightGold)
  }
  at(7.551,4.986,0,-PI/2,()=>{
   box(0,0,0,1.69,.57,.075,black);
   plane(0,0,.05,1.61,.482,0xffffff,tag);
   for(const s of [-1,1]){
    beam(s*.675,.24,0,s*.467,.693,-.356,.024,golden);
    orb(s*.748,.245,.051,.055,.055,.051,lightGold);
    box(0,.263*s,.05,1.68,.021,.046,lightGold)
   }
   for(const s of [-1,1]){
    beam(s*.262,.325,0,s*-.267,1.025,0,.038,red);
    beam(s*-.23,.993,0,s*-.305,1.076,0,.049,lightGold);
    beam(s*-.299,1.064,0,s*-.38,1.219,0,.071,s===1?0xff8898:0x8ce6de,base,6,.014)
   }
  })
 });
 const flakes=batch('彩色顏料',()=>{
  for(let i=0;i<28;i++){
   const ratio=i/27,t=ratio*TAU*2.6;
   orb(Math.sin(t)*.48,ratio*3.23,Math.cos(t)*.48,.024,.041,.024,pick([0xffe88f,0x7cffff,0xffabab]),unlit)
  }
 },scene,false);
 flakes.position.set(7.11,.27,0);api.tick(t=>flakes.rotation.y=t*.694);
 wall(7.855,0,1.057,1.288,6.955);api.portal(6.335,0,'loft',2.32)
}
function connectWorkshops(){
 function plug(id,extra){
  const zone=zones.get(id);if(!zone)return;
  const prev=zone.build;zone.build=api=>{prev(api);extra(api)}
 }
 if(typeof academyExpress!=='undefined')plug('campus',academyExpress.campusGate);
 if(typeof elixirClass!=='undefined')plug('campus',elixirClass.starGate);
 if(typeof openWinter==='function')plug('feast',openWinter);
 if(typeof buildBanquet==='function')plug('feast',buildBanquet);
 if(typeof buildFair==='function')plug('village',buildFair);
  if(typeof sugarFront==='function')plug('village',sugarFront);
  if(typeof cakeWorkshop!=='undefined')plug('haven',cakeWorkshop.home);
 if(typeof buildEclipses==='function')plug('orrery',buildEclipses);
 if(typeof buildWindSchool==='function')plug('campus',buildWindSchool);
 if(typeof buildArcades==='function')plug('campus',buildArcades);
 if(typeof buildAerie==='function')plug('campus',buildAerie);
 if(typeof buildLakeside==='function')plug('campus',buildLakeside);
 if(typeof buildClockgarden==='function')plug('campus',buildClockgarden);
 if(typeof buildMoonBook==='function')plug('campus',buildMoonBook);
 if(typeof openJadeCourt==='function')plug('cave',openJadeCourt);
  if(typeof sunFerry==='function')plug('dungeon',sunFerry);
 if(!zones.has('dorm')||!zones.has('loft'))return;
 const dorm=zones.get('dorm'),build=dorm.build;
 dorm.build=api=>{build(api);loftSteps(api);if(zones.has('haven'))cloudDoor(api)}
}
const hasLantern=()=>!!journal.state['forge/forged'];
function toggledLamp(){return hasLantern()&&journal.state.lamp!==false}
function toggleLamp(){
 if(!hasLantern()){tell('在沉鐘地牢後方的熔星工坊，可以打造星火提燈。',4600);return}
 journal.state.lamp=!toggledLamp();saveJournal();
 tell(toggledLamp()?'星火提燈回到了你的身邊。':'晚安，小星火。')
}
function lanternModel(parent){
 const metal=0x866146,shale=0x30354c,shine=0xffc35b;
 const lamp=batch('星火提燈',()=>{
  for(const s of [-1,1]){
   cyl(0,s*.165,0,.136,.136,.043,shale,base,8);
   cyl(0,s*.182,0,.143,.143,.014,lightGold,base,8);
   cyl(0,s*.144,0,.118,.118,.015,shine,base,8)
  }
  cyl(0,.212,0,.05,.139,.077,metal,base,8);
  cyl(0,.265,0,.027,.061,.046,shale,base,8);
  ring(0,.329,0,.061,.012,lightGold,base,0,0,0,24);
  cyl(0,-.214,0,.132,.049,.064,metal,base,8);
  orb(0,-.254,0,.033,.054,.033,lightGold,unlit,1);
  beam(0,-.248,0,0,-.33,0,.009,shine);
  cyl(0,-.361,0,.018,.063,.123,0xaf3141,flat,8);
  cyl(0,-.325,0,.031,.032,.016,lightGold);
  for(let i=0;i<8;i++)at(0,0,0,i*TAU/8,()=>{
   beam(0,-.156,.118,0,.156,.118,.0094,lightGold);
   orb(0,.183,.139,.019,.019,.012,0x78fffb,unlit);
   if(i%2===0){
    box(0,0,.127,.078,.078,.012,metal,base,0,0,PI/4);
    box(0,0,.137,.042,.042,.011,lightGold,unlit,0,0,PI/4)
   }
  });
  orb(0,-.028,0,.081,.105,.081,0xffc050,unlit,1);
  beam(0,.016,0,-.043,.131,0,.071,0xfff9ab,unlit,12,.003)
 },parent,false);
 const aura=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,color:0xff9728,transparent:true,depthWrite:false}));
 lamp.add(aura);aura.scale.setScalar(1.831);
 const flickers=batch('小燈芯',()=>{
  for(let i=0;i<18;i++){
   const a=i*2.45,h=Math.sin(i*.662);
   orb(.233*Math.sin(a),h*.53,.233*Math.cos(a),.009,.022,.009,0xffed86,unlit)
  }
 },lamp,false);
 const light=new T.PointLight(0xff993a,0,5.77,1.88);
 lamp.add(light);
 return {obj:lamp,pose(t){
  lamp.rotation.set(Math.sin(t*2)*.08,t*.64,.132*Math.cos(t*2.58));
  flickers.rotation.y=-t*1.45;flickers.position.y=.132*Math.cos(t*2.464);
  light.intensity=3.55+.44*Math.sin(t*5.88)+.12*Math.cos(t*12.7);
  aura.material.opacity=.67+.13*Math.sin(t*5.81)
 }}
}
const lampFollower=lanternModel(scene);
lampFollower.obj.visible=false;
let lampLast=null;
function followLamp(t,dt){
 const obj=lampFollower.obj,show=toggledLamp()&&!riding&&!showScene;
 if(!show){obj.visible=false;lampLast=null;return}
 const target=V(-.904,1.59+.156*Math.cos(t*2.94),-.312).applyAxisAngle(up,-yaw).add(player);
 const delta=target.clone().sub(player);delta.y=0;
 for(let i=1;i>=0;i-=.2){
  const x=player.x+delta.x*i,z=player.z+delta.z*i;
  if(!blocked(x,z,target.y,.145,true)){target.x=x;target.z=z;break}
 }
 if(!obj.visible||lampLast!==active||target.distanceToSquared(obj.position)>16)obj.position.copy(target);
 else obj.position.lerp(target,1-Math.exp(-dt*5.8));
 lampLast=active;obj.visible=true;lampFollower.pose(t)
}
