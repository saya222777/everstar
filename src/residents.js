'use strict';
// A small correspondence quest. The four characters also perform their signature
// tricks outside the quest, so visitors can meet them in any order.
function buildResidents(api){
 const sides=[-1,1],darkInk=0x291b38,cream=0xffeac2,honey=0xffb449,beet=0xb8384d,sea=0x14747b;
 const model=(parent,name,draw)=>batch(name,draw,parent,false);
 const node=(parent,x=0,y=0,z=0)=>{
  const object=new T.Group();object.position.set(x,y,z);parent.add(object);return object
 };
 function crystal(x,y,z,w,h,c,m=base){
  cyl(x,y+h*.248,z,.001,w,h*.51,c,m,5);cyl(x,y-h*.248,z,w,.001,h*.51,c,m,5)
 }
 function foldedLetter(){
  box(0,0,0,.433,.277,.032,cream);
  for(const s of sides)beam(0,-.022,.018,.21*s,.129,.018,.011,brassColor,base,5);
  cyl(0,-.032,.029,.05,.05,.025,beet,base,10,PI/2);
  box(0,-.028,.044,.046,.046,.011,golden,base,0,0,PI/4)
 }
 const brassColor=0xb87438;
 function joint(parent,name,x,y,z,draw){
  const g=model(parent,name,draw);g.position.set(x,y,z);return g
 }
 function look(g,player,dt,a0,turn=1.65){
  const dx=player.x-g.position.x,dz=player.z-g.position.z;
  let aim=Math.atan2(dx,dz);
  const delta=aim-a0;
  aim=a0+clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-turn,turn)*clamp((9-Math.hypot(dx,dz))/4,0,1);
  g.rotation.y+=(aim-g.rotation.y)*(1-Math.exp(-dt*3.1));
 }
 function eyelids(g,x,y,z,r,iris){
  const eyes=joint(g,'眼睛',0,y,0,()=>{
   for(const s of sides){
    orb(s*x,0,z,r*.808,r,r*.474,darkInk,flat,1);
    orb(s*x,-.12*r,z+r*.253,r*.653,r*.808,r*.38,iris,flat,1);
    orb(s*x,.097*r,z+r*.429,r*.526,r*.683,r*.309,0x15112c,flat,1);
    orb(s*x-.223*r,.349*r,z+r*.681,r*.217,r*.241,r*.129,0xfffceb,unlit,1);
    orb(s*x+.191*r,-.382*r,z+r*.651,r*.103,r*.097,r*.083,0xffedc7,unlit,1)
   }
  });
  const o=rand(0,3.64);api.tick(t=>eyes.scale.y=clamp(Math.abs(((t+o)%3.96)-1)*15,.065,1))
 }
 function sparkRing(parent,name,c,count,r){
  return model(parent,name,()=>{
   for(let i=0;i<count;i++){
    const a=i*TAU/count;
    at(r*Math.cos(a),.277*Math.sin(a*4.58),r*Math.sin(a),-a,()=>{
     crystal(0,0,0,.026,.166,c,unlit);
     beam(0,0,-.062,0,0,.062,.013,c,unlit,4)
    })
   }
  })
 }
 let quest=api.get('courier',0),following=quest===5&&api.get('companion',true);
 const nextJob=[
  '映月長橋上有隻戴藍帽的郵差貓頭鷹，牠正在等人簽收。',
  '去藏書大廳中央走道的左邊找司書霧紗。',
  '去楓葉花園，在噴泉靠長橋的一側找小夜龍。',
  '去觀星露臺找戴著護目鏡的梨音。',
  '回到映月長橋，把信交給郵差栗燈。'
 ];
 const mission=(state)=>{quest=state;api.set('courier',state)};
 function greeter(x,y,z,r,title,act,course,ambient) {
  const state={t:20,x,y,z};
  const note=joint(scene,'未寄出的信',x,y,z,foldedLetter);
  note.scale.setScalar(.77);
  api.tick((t,dt)=>{
   state.t+=dt;note.visible=course.includes(quest);
   if(note.visible){
    note.position.y=y+.026+.113*Math.sin(2.3*t+x);
    note.rotation.set(-.164,Math.atan2(camera.position.x-x,camera.position.z-z),.132*Math.sin(t*3.595));
   }
  });
  api.action({x,z,y:y+.203,r,label:title,run(){
   state.t=0;
   api.burst(x,y-.359,z,0xffca5e);
   const reply=act()||((quest<5?nextJob[quest]:null)||ambient);
   api.say(reply,5450)
  }});
  return state
 }
 function owlPost(){
  const X=2.666,Y=-1.6,Z=31.011;
  const job=greeter(X,Y+2.934,Z,3.069,()=>['向郵差栗燈領信','詢問收信人','詢問墨水下落','詢問封信方法','寄出寫給明天的信',following?'請紙燕回去休息':'召來信使紙燕'][quest],()=>{
   if(quest===0){mission(1);return '栗燈送來一封空白信。去藏書大廳找司書霧紗，請她辨認字跡。'}
   if(quest===4){
    mission(5);following=true;api.set('companion',true);
    return '信上寫著「明天的你，也要記得回來看夕陽。」一隻紙燕留了下來。'
   }
   if(quest===5){
    following=!following;api.set('companion',following);
    return following?'紙燕飛來了，牠會陪你在校園裡散步。':'紙燕鑽進栗燈的郵袋裡，收起翅膀睡著了。'
   }
  },[0,4]);
  const navy=0x22416b,rust=0xc26836,chestnut=0x7d3b35;
  batch('映月郵筒',()=>{
   // The night post has arrived, leather straps still on the mail trunk.
   const trunk=(w,h,d,c)=>{
    box(0,h/2,0,w,h,d,c);
    box(0,h*.89,0,w+.032,h*.16,d+.028,c);
    box(0,h*.779,0,w+.03,.032,d+.031,0x462437);
    for(const s of sides){
     box(s*w*.327,h*.518,0,.097,h*1.045,d+.046,0x733732);
     box(s*w*.327,h*.69,d*.5+.028,.14,.117,.025,honey);
     box(s*w*.327,h*.69,d*.5+.044,.09,.079,.023,0x442331);
     for(const t of sides)for(const f of [.065,.907]){
      box(s*w*.47,h*f,t*d*.466,.115,.085,.108,brassColor)
     }
     box(.14*s,h*.54,d*.5+.069,.032,.065,.115,brassColor)
    }
    box(0,h*.54,d*.5+.127,.291,.047,.053,0x452737);
    box(0,h*.83,d*.5+.031,.115,.124,.017,honey)
   };
   at(3.257,Y,32.047,-.718,()=>{
    shadow(0,.013,0,2.409);trunk(1.183,.618,.782,0x154251);
    at(-.071,.636,-.046,.231,()=>trunk(.943,.358,.627,0x8e4135));
    at(.261,.442,.458,-.117,foldedLetter,.567,-.109,.294);
    // A bundle of letters, bound with the same ribbon as the owl's bag.
    for(let i=0;i<5;i++)box(-.132,1.045+.033*i,0,.555,.029,.343,i%2?0xeec38b:cream,base,.083*i-.156);
    box(-.132,1.132,0,.054,.203,.389,beet);box(-.132,1.136,0,.575,.202,.045,beet);
    for(const s of sides)ring(-.13+s*.065,1.267,0,.066,.014,beet,base,PI/2,0,0,12)
   });
   at(3.481,Y,30.067,-.28,()=>{
    shadow(0,.018,0,1.463);
    for(const [y,w,h,c] of [[.139,.759,.268,0xd89254],[.437,.634,.321,0xe6b879]]){
     box(0,y,0,w,h,w*.814,c);
     box(0,y,0,w+.01,h+.007,.025,cream);box(.089,y,0,.023,h+.012,w*.83,cream)
    }
    at(-.061,.66,.012,.328,foldedLetter,.993,-1.488)
   });
   at(X,Y,Z,-.684,()=>{
    shadow(0,.008,0,2.365);
    cyl(0,.11,0,.47,.57,.217,navy,base,12);
    for(const y of [.196,.289,1.045])cyl(0,y,0,.399,.411,.079,brassColor);
    cyl(0,.641,0,.371,.363,.846,beet,base,12);
    box(0,.733,.324,.417,.184,.092,navy);
    box(0,.834,.345,.49,.036,.126,honey);
    at(0,.594,.396,-.195,foldedLetter,.723,0,-.127);
    cyl(0,1.124,0,.506,.489,.114,navy);
    cyl(0,1.193,0,.472,.486,.062,gleamColor);
    for(const s of sides){
     ring(.37*s,.753,0,.141,.026,golden,base,0,0,0,14);
     orb(.37*s,.871,0,.04,.06,.073,golden)
    }
   })
  });
  obstacle(X,Z,.475,Y+2.492);
  obstacle(3.257,32.047,.584,Y+1.32);obstacle(3.481,30.067,.384,Y+.653);
  const owl=node(scene,X,Y+1.219,Z),wings=[];owl.rotation.y=-.731;
  model(owl,'郵差栗燈',()=>{
   orb(0,.375,-.03,.369,.386,.303,rust,flat,1);
   orb(0,.361,.113,.324,.321,.211,cream,flat,1);
   for(const s of sides){
    for(let j=-1;j<=1;j++)orb(.148*s+.052*j,.045,.134,.045,.051,.098,honey,flat,1);
    const wing=joint(owl,'郵差的翅膀',s*.248,.542,0,()=>{
     for(let j=0;j<4;j++){
      const x=(.171+j*.076)*s;
      beam(.073*s,0,0,x,-.447+j*.091,-.211+j*.113,.117,j%2?rust:chestnut,flat,7,.018)
     }
    });wings.push([wing,s]);
    for(let k=0;k<3;k++)orb(.084*k*s,.292+.063*k,.319-k*.024,.034,.023,.024,rust)
   }
   cyl(0,.513,.037,.354,.341,.085,sea);
   orb(0,.467,.335,.079,.073,.044,golden);
   at(-.269,.259,.258,-.44,()=>{
    box(0,0,0,.206,.201,.122,0x754238);
    box(0,.045,.069,.218,.094,.021,0x995534);
    box(0,.012,.086,.049,.051,.018,golden,base,0,0,.785);
   },1,0,.196);
   beam(-.266,.322,.324,.002,.447,.356,.023,chestnut);beam(.002,.447,.356,.189,.556,.256,.023,chestnut)
  });
  const head=joint(owl,'飛郵員的絲絨帽',0,.832,.043,()=>{
   orb(0,.01,0,.441,.383,.372,chestnut,flat,1);
   for(const s of sides){
    orb(s*.158,-.021,.199,.241,.267,.165,0xffdfa6,flat,1);
    ring(s*.184,.008,.371,.146,.015,golden,base,0,0,0,24);
    orb(s*.273,-.117,.329,.063,.034,.017,0xea8760);
    beam(.263*s,.167,0,.426*s,.434,.083,.133,rust,flat,5,.004)
   }
   beam(0,.018,.341,0,-.124,.476,.082,honey,base,6,.005);
   cyl(0,.338,-.036,.317,.294,.181,navy,base,14);
   cyl(0,.332,-.036,.329,.334,.031,golden,base,14);
   orb(0,.271,.186,.309,.035,.254,navy,flat,1);
   at(0,.362,.292,0,foldedLetter,.312);
   beam(-.187,.339,-.074,-.478,.59,.057,.067,0x65bda9,flat,5,.004)
  });
  eyelids(head,.182,.008,.357,.11,0x689599);
  const letter=joint(scene,'星郵',X,Y+2.165,Z,foldedLetter);
  api.tick((t,dt,p)=>{
   const f=job.t,hop=Math.sin(Math.min(f/2.184,1)*PI);
   look(owl,p,dt,-.731,1.677);
   head.rotation.z=.183*Math.sin(t*1.31);head.rotation.y=.22*Math.sin(t*1.723);
   owl.position.y=Y+1.22+.008*(1+Math.sin(3*t))+hop*.909;
   for(const [wing,s] of wings)wing.rotation.z=s*(.068*Math.sin(t*3.14)+hop*(.901+Math.sin(f*18.2)*.684));
   letter.visible=f<3.568;
   if(letter.visible){
    letter.position.set(X+1.1*Math.sin(f*3.4),Y+2.096+f*2.492,Z+.746*Math.cos(f*3.4)-f*.614);
    letter.rotation.y=f*3.6;letter.rotation.z=.399*Math.sin(f*4.22);
    letter.scale.setScalar(Math.min(1.53,f*6,3.568-f))
   }
  })
 }
 const gleamColor=0xffda85;
 function mage(isKeeper){
  const x=isKeeper?-3.1:22.794,z=isKeeper?-24.898:5.854,y=isKeeper?.75:0;
  const a0=isKeeper?.731:-1.824;
  const job=isKeeper?greeter(x,y+2.592,z,2.931,'請司書霧紗辨認信件',()=>{
   if(quest===1){mission(2);return '「這是會逃跑的星墨！」霧紗指向楓葉花園。去噴泉旁逗小夜龍打個噴嚏。'}
  },[1],'霧紗翻到空白的一頁。今晚的故事，還得由你接著寫。'):
  greeter(x,y+2.591,z,3.072,'看看梨音的摺紙魔法',()=>{
   if(quest===3){mission(4);return '梨音在信角摺出兩片翅膀。把信送回映月長橋，交給栗燈吧。'}
  },[3],'梨音把晚霞摺成紙燕，牠們拍了拍翅膀，飛過觀星露臺。');
  const coat=isKeeper?0x64365e:0x21647c,trim=isKeeper?0xb4576b:0x428d9b;
  const skin=isKeeper?0xffd5ba:0xf0a270,hair=isKeeper?0xe9cbb6:0x603343;
  const ribbon=isKeeper?0x46737a:0xf89938;
  const person=node(scene,x,y,z);person.rotation.y=a0;
  const hips=node(person,0,.876,0),arms=[];
  obstacle(x,z,.374,y+2.206);
  batch('足跡',()=>shadow(x,y+.01,z,1.541));
  model(person,'小皮靴',()=>{
   for(const s of sides){
    const u=.123*s;
    cyl(u,.618,0,.109,.075,.593,darkInk,base,10);
    cyl(u,.264,0,.102,.078,.347,0x55303a,base,10);
    cyl(u,.43,0,.115,.105,.049,brassColor,base,10);
    orb(u,.099,.06,.109,.101,.178,0x452633,flat,1)
   }
  });
  model(hips,isKeeper?'霧紗':'梨音',()=>{
   const skirt=isKeeper?.796:.341,hem=isKeeper?.413:.307;
   cyl(0,-skirt*.5+.078,0,.219,hem,skirt,coat,flat,14);
   for(const [h,w] of [[.114,hem],[.17,hem*.971]])cyl(0,-skirt+h,0,w,w,.028,gleamColor,base,14);
   for(let j=0;j<14;j++){
    const v=-skirt+.237,u=hem-(hem-.219)*.159/skirt;
    at(0,v,0,(j+.5)*TAU/14,()=>crystal(0,0,u,.019,.073,gleamColor))
   }
   cyl(0,.321,0,.253,.192,.53,coat,flat,14);
   cyl(0,.134,0,.233,.229,.113,0x784435,base,14);
   orb(0,.128,.222,.067,.071,.031,gleamColor);
   box(-.21,.069,.124,.189,.239,.109,0x794336,base,-.429,0,.217);
   orb(-.204,.081,.194,.032,.031,.023,gleamColor);
   for(const s of sides){
    beam(s*.242,.583,.106,0,.257,.241,.067,trim,flat,4,.024);
    for(let i=0;i<2;i++)orb(.069*s,.243+.107*i,.226,.022,.024,.033,golden)
   }
   cyl(0,.589,0,.119,.104,.242,skin);
   orb(0,.572,-.021,.335,.098,.311,ribbon,flat,1);
   crystal(0,.526,.266,.072,.153,gleamColor);
   for(const s of sides){
    const casting=!isKeeper && s===1;
    const arm=joint(hips,'刺繡袖口',.226*s,.506,0,()=>{
     beam(0,0,0,.081*s,-.243,.076,.11,coat,flat,10,.124);
     beam(.081*s,-.235,.058,.128*s,-.292,.252,.118,trim,flat,10,.143);
     beam(.128*s,-.293,.231,.131*s,-.299,.267,.144,golden,flat,10,.144);
     orb(.126*s,-.299,.304,.074,.089,.078,skin,flat,1);
     if(casting){
      beam(.098,-.411,.296,.283,.479,.363,.021,wood,base,7,.014);
      crystal(.286,.51,.362,.034,.107,0xaffff9,unlit)
     }
    });
    arms.push([arm,s])
   }
  });
  const head=joint(hips,'微笑',0,.863,.011,()=>{
   orb(0,0,.016,.293,.313,.281,skin,flat,1);
   orb(0,.079,-.067,.328,.374,.307,hair,flat,1);
   for(const s of sides){
    orb(s*.289,-.016,.021,.062,.068,.057,skin);
    crystal(.3*s,-.114,.069,.028,.116,golden);
    orb(s*.177,-.088,.218,.043,.017,.011,0xe0796d);
    beam(s*.071,.085,.279,s*.163,.093,.243,.011,0x613942);
    beam(0,-.126,.263,s*.048,-.113,.259,.007,0x8c4843);
   }
   for(let j=-4;j<=4;j++){
    const a=j*.395,scale=isKeeper?.186:.122;
    orb(.293*Math.sin(a),-.01,-.183*Math.cos(a),.098,scale,.115,hair,flat,1);
    if(isKeeper)orb(.277*Math.sin(a),-.157,-.166*Math.cos(a),.076,.161,.103,hair,flat,1)
   }
   for(let j=-3;j<=3;j++)orb(.078*j,.226+.071*Math.abs(Math.sin(j*.926)),.183-Math.abs(j)*.016,.108,.137,.106,hair,flat,1);
   if(isKeeper){
    for(const s of sides){
     ring(.114*s,-.013,.285,.084,.009,brassColor,base,0,.233*s,0,20);
     beam(.199*s,-.012,.267,.298*s,.014,.059,.009,brassColor);
     beam(.241*s,.249,.184,.298*s,-.201,.123,.073,hair,flat,7,.027);
    }
    beam(-.034,-.011,.301,.034,-.011,.301,.008,golden);
    orb(0,.361,-.191,.224,.217,.221,hair,flat,1);
    ring(0,.366,-.186,.213,.025,ribbon,base,1.742,0,0,21);
    beam(-.244,.279,-.165,.289,.476,-.167,.013,golden);
    crystal(.293,.481,-.167,.057,.117,gleamColor)
   }else{
    for(const s of sides){
     cyl(.128*s,.243,.271,.099,.111,.097,brassColor,base,12,PI/2);
     cyl(.128*s,.243,.325,.083,.082,.028,0x72c5c6,base,12,PI/2);
     beam(.128*s-.036,.233,.341,.128*s-.012,.278,.341,.006,cream,unlit,5);
     orb(.128*s+.019,.277,.341,.009,.009,.009,cream,unlit);
     beam(.234*s,.227,.254,.331*s,.167,-.132,.036,0x733b36,base,6);
     orb(s*.261,.296,-.11,.169,.177,.169,hair,flat,1);
    }
    orb(0,.27,-.209,.278,.184,.202,hair,flat,1);
    beam(.154,.217,.104,.232,.523,-.06,.051,0xd26434,flat,6,.011);
    crystal(.232,.534,-.06,.046,.119,honey)
   }
  });
  eyelids(head,.114,-.015,.26,.049,isKeeper?0x448b93:0xe28d43);
  let book,quill,paper;
  if(isKeeper){
   book=joint(hips,'辨字書',0,.329,.578,()=>openBook(0,0,0,.78,0));
   quill=joint(hips,'羽毛筆',.127,.36,.603,()=>{
    beam(0,0,0,.194,.443,-.045,.011,golden);
    beam(.081,.189,-.019,.221,.508,-.037,.043,0x2b7c87,flat,5,.001);
    for(let i=0;i<6;i++)beam(.072+.019*i,.201+i*.044,-.017,.205+i*.004,.247+i*.042,-.022,.017,0x72cfbe,flat,5,.007)
   });
   paper=joint(person,'書頁',0,2.066,0,()=>{
    for(let i=0;i<9;i++)at(0,0,0,i*TAU/9,()=>{
     const h=.29*Math.sin(i*2.117);
     box(0,h,1.03,.228,.323,.011,cream,base,0,.318,-.284);
     for(let j=-2;j<=2;j++)box(.017*j,h+.046*j,1.041+.015*j,.154,.008,.006,brassColor,base,0,.317,-.284);
    })
   });
  }else{
   paper=joint(person,'祝福紙燕',0,2.144,0,()=>{
    for(let i=0;i<7;i++)at(0,0,0,i*TAU/7,()=>at(.857,.31*Math.sin(i*2.517),0,PI,paperBird,.453))
   })
  }
  api.tick((t,dt,p)=>{
   look(person,p,dt,a0,2.371);
   const f=job.t,cast=Math.sin(clamp(f/3.898,0,1)*PI);
   hips.position.y=.876+.015*Math.cos(t*2.764);
   head.rotation.x=.079*Math.sin(t*1.272)+(isKeeper?.211:0)-cast*.277;
   head.rotation.z=.11*Math.sin(t*.971);
   for(const [arm,s] of arms){
    arm.rotation.z=s*(.079+.101*Math.sin(t*1.863)+cast*.171);
    arm.rotation.x=.112+cast*((!isKeeper&&s===1)?-.969:-.441)+.076*Math.sin(2.839*t)
   }
   if(book){
    book.position.y=.356+.037*Math.sin(t*2.62)+cast*.187;book.rotation.x=.362;
    quill.position.set(.147+.061*Math.sin(t*4.67),book.position.y+.149+.017*Math.sin(t*7.291),.558+.079*Math.cos(t*3.162))
   }
   paper.visible=f<3.921;
   paper.rotation.y=t*1.867;
   paper.scale.setScalar(.23+.891*cast);paper.position.y=1.389+f*.573
  })
 }

 function dragon(){
  const x=-24.401,z=5.74;
  const act=greeter(x,2.638,z,3.194,'輕搔小夜龍的鼻尖',()=>{
   if(quest===2){mission(3);return '小夜龍打了個噴嚏，星墨回到紙上了！到觀星露臺找梨音摺信吧。'}
  },[2],'小夜龍一打噴嚏，就有星星從鼻尖飛出來。');
  const plum=0x452f64, iris=0x7761ac, aqua=0x61d3c4,ice=0xbbfbdf;
  const beast=node(scene,x,0,z),wings=[];
  obstacle(x,z,.699,2.115);beast.rotation.y=-2.627;
  batch('小夜龍的花床',()=>{
   shadow(x,0,z,2.736);
   for(let i=0;i<34;i++){
    const a=i*TAU/34,u=x+.82*Math.cos(a),v=z+.82*Math.sin(a);
    orb(u,.084,v,.194,.121,.197,pick([0x647b38,0x488154,0x86a957]),flat,0,a);
    if(i%3===0){
     for(let k=0;k<5;k++)orb(u+.09*Math.sin(k*TAU/5),.189,v+.09*Math.cos(k*TAU/5),.079,.061,.073,i%2?0xf99554:0xffd987);
     orb(u,.238,v,.044,.044,.044,cream)
    }
   }
  });
  const chest=joint(beast,'小夜龍',0,.649,0,()=>{
   orb(0,-.009,-.12,.521,.573,.651,plum,flat,1);
   orb(0,.228,.105,.413,.691,.413,plum,flat,1);
   orb(0,.033,.241,.379,.512,.33,aqua,flat,1);
   for(const s of sides){
    orb(s*.367,-.241,-.266,.319,.289,.37,plum,flat,1);
    orb(s*.423,-.42,-.147,.229,.198,.32,iris,flat,1);
    beam(s*.281,.143,.342,s*.369,-.426,.448,.148,plum,flat,10,.129);
    orb(s*.359,-.478,.475,.181,.153,.239,plum,flat,1);
    for(let j=-1;j<=1;j++)orb(s*.354+.086*j,-.513,.662,.039,.053,.083,cream);
    for(let i=0;i<4;i++)orb(s*.512,.033-.064*i,-.022-.106*i,.041,.042,.04,ice,unlit);
   }
   for(let j=-1;j<=1;j++)orb(0,.042+.158*j,.521,.277,.087,.088,ice,flat,1);
   for(let j=0;j<5;j++)beam(0,.41-j*.13,-.28-.083*j,0,.58-j*.13,-.451-.106*j,.131,iris,flat,6,.01)
  });
  for(const s of sides){
   const wing=joint(chest,'星膜翼',s*.398,.195,-.166,()=>{
    face([[0,0],[s*.402,.591],[s*.98,.563],[s*.862,.389],[s*1.081,.027],[s*.699,.108],[s*.53,-.201],[s*.281,-.129],[s*.124,-.377]],0,iris,dark);
    for(const [u,v] of [[0,0],[.98,.563],[1.081,.027],[.53,-.201],[.124,-.377]])
     beam(s*.402,.591,0,u*s,v,0,.044,plum,base,7,.025);
    for(let i=0;i<3;i++)crystal((.348+.231*i)*s,.123+.092*i,.021,.028,.112,i%2?ice:honey,unlit);
    crystal(.398*s,.62,0,.056,.171,honey)
   });
   wings.push([wing,s])
  }
  const tail=joint(beast,'夜龍尾巴',0,.406,-.486,()=>{
   for(let i=0;i<17;i++){
    const u=.641-.741*Math.cos(i*.181),v=-.876*Math.sin(i*.173);
    const h=-.121*i/17+.337*Math.pow(i/17,2),r=.233-.0087*i;
    orb(u,h,v,r,r,r,i%4===0?iris:plum,flat,1);
    if(i%2===0)crystal(u,h+r,v,.051,.231,aqua)
   }
   crystal(1.34,.294,-.249,.117,.426,gleamColor,unlit)
  });
  const head=joint(beast,'星鼻尖',0,1.452,.236,()=>{
   orb(0,0,0,.644,.554,.562,plum,flat,1);
   orb(0,-.198,.309,.582,.312,.364,iris,flat,1);
   orb(0,-.297,.517,.354,.219,.284,aqua,flat,1);
   for(const s of sides){
    orb(.113*s,-.268,.775,.037,.024,.028,darkInk);
    beam(0,-.417,.754,.091*s,-.411,.746,.008,darkInk);
    beam(.091*s,-.411,.746,.134*s,-.381,.749,.008,darkInk);
    orb(.442*s,-.122,.534,.077,.041,.029,0xed919b);
    beam(.351*s,.27,-.109,.592*s,.531,-.166,.168,brassColor,flat,7,.112);
    beam(.582*s,.511,-.164,.443*s,.839,-.313,.122,lightGold,flat,7,.011);
    beam(.596*s,.516,-.147,.738*s,.632,-.243,.066,honey,flat,7,.003);
    for(let j=0;j<3;j++){
     const v=.338-.251*j;
     beam(.471*s,.096-.139*j,.108,.98*s,v,.072,.153,iris,flat,5,.017);
     beam(.475*s,.096-.139*j,.197,.894*s,v-.023,.097,.074,aqua,flat,5,.006)
    }
    for(let i=0;i<6;i++){
     const a=i/6,b=(i+1)/6;
     beam((.28+.64*a)*s,-.306-.106*Math.sin(a*4),.643,(.28+.64*b)*s,-.306-.106*Math.sin(b*4),.643,.013,lightGold,base,5)
    }
    crystal(.93*s,-.214,.643,.034,.127,golden)
   }
   crystal(0,.211,.511,.071,.256,gleamColor,unlit);
   crystal(0,.529,.138,.136,.407,aqua);
   crystal(0,.583,-.073,.133,.389,iris)
  });
  eyelids(head,.291,.002,.517,.167,0x1e9b92);
  const sneeze=sparkRing(beast,'星墨',0xc3ffe2,18,.743);
  const spark=glow(x,1.499,z,2.817,0x7af7ff,.597);
  api.tick((t,dt,p)=>{
   look(beast,p,dt,-2.735,2.741);
   const f=act.t,respire=.037*Math.cos(t*2.373),puff=Math.max(0,1-Math.abs(f-.69)*3.12);
   chest.position.y=.65+respire;head.position.y=1.455+respire;
   tail.rotation.y=.349*Math.sin(t*1.381);tail.rotation.x=.211*Math.sin(t*1.612);
   for(const [o,s] of wings)o.rotation.z=s*(.232*Math.sin(t*2.51)+.714*puff);
   head.rotation.x=-.052+.078*Math.sin(t*1.192)+puff*.501-Math.max(0,1-f*1.661)*.618;
   head.rotation.z=.108*Math.cos(t*1.776);
   const elapsed=f-.57;
   spark.visible=sneeze.visible=elapsed>0&&elapsed<2.793;
   if(sneeze.visible){
    sneeze.position.set(0,1.28+elapsed*1.676,1.067+elapsed*.163);
    sneeze.rotation.set(elapsed*.765,elapsed*3.86,.428);
    sneeze.scale.setScalar(Math.min(1,elapsed*3.409,2.793-elapsed)*(1.118+elapsed));
    spark.position.copy(beast.position);spark.position.y=sneeze.position.y;spark.material.opacity=.869/(1+elapsed*elapsed)
   }
  })
 }
 function facet(A,B,C,c){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C],3));
  g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,dark);g.dispose()
 }
 function wingFold(s){
  const a=[s*.047,.042,.147],k=[s*.381,.174,.091],end=[s*.653,.258,-.231],v=[s*.191,-.008,-.178];
  facet(a,k,v,0xffe7ae);facet(k,end,v,0xca4f57);facet(end,v,[s*.334,.099,-.272],0xf79049);
  beam(...a,...k,.009,0xffed87,unlit,4);beam(...k,...end,.009,0xffed87,unlit,4)
 }
 function paperBird(body=true) {
  for(const s of sides){
   const a=[0,.06,.314],v=[s*.091,.037,.052],t=[0,.073,-.303],k=[0,-.084,0];
   facet(a,v,k,0xef664c);facet(k,v,t,gleamColor);facet(v,a,t,0xffc758);
   facet(t,[s*.041,-.019,-.147],[s*.174,.077,-.604],beet);
   if(body)wingFold(s)
  }
  crystal(0,.056,.273,.04,.093,0xffeb80,unlit)
 }
 function companion(){
  const bird=node(scene),wings=[];
  model(bird,'信使紙燕',()=>paperBird(false));
  for(const s of sides)wings.push([model(bird,'紙燕羽翼',()=>wingFold(s)),s]);
  const goal=V(),last=V();
  api.tick((t,dt,p)=>{
   bird.visible=following&&!showScene&&!riding&&!first;
   if(!bird.visible)return;
   const xx=1.116+.154*Math.cos(t*1.987),zz=.419*Math.sin(t*1.551)-.094;
   goal.set(p.x+Math.cos(yaw)*xx-Math.sin(yaw)*zz,p.y+1.837+.233*Math.sin(t*2.58),p.z+Math.sin(yaw)*xx+Math.cos(yaw)*zz);
   if(blocked(goal.x,goal.z,goal.y,.153,true)){goal.x=p.x;goal.y=p.y+2.86;goal.z=p.z}
   if(bird.position.distanceToSquared(goal)>24){bird.position.copy(goal);last.copy(p)}
   bird.position.lerp(goal,1-Math.exp(-dt*5.325));
   const dx=p.x-last.x,dz=p.z-last.z;
   const a=Math.hypot(dx,dz)>.01?Math.atan2(dx,dz):PI-yaw+.463*Math.cos(t);
   const turn=a-bird.rotation.y;
   bird.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*5.183));
   bird.rotation.z=.13*Math.cos(t*3.8);bird.scale.setScalar(.79);
   for(const [w,s] of wings)w.rotation.z=s*.614*Math.cos(t*12.13);
   last.copy(p)
  })
 }
 owlPost();mage(true);mage(false);dragon();companion()
}

