'use strict';
function openJadeCourt(api){
 // A small pool of light on the rock marks the passage to the court.
 const star=batch('螢海・淺水月',()=>{
  ring(0,.058,0,.916,.018,0x97e3dc,unlit,PI/2,0,0,48);
  ring(0,.058,0,1.148,.012,0x5bafba,unlit,PI/2,0,0,48);
  pool(0,.047,0,3.68,0x61cbdc)
 },scene,false);
 const lily=batch('螢海・引路蓮',()=>{
  for(let j=0;j<10;j++)at(0,0,0,j*PI/5,()=>{
   at(0,.149,.379,0,()=>orb(0,0,0,.163,.098,.417,0x69e3ff,unlit,1),1,-.417);
   at(0,.243,.169,0,()=>orb(0,0,0,.133,.094,.365,0xf9a5ff,unlit,1),1,-1.117)
  });
  orb(0,.406,0,.143,.264,.143,0xffeca5,unlit,1)
 },scene,false);
 const light=glow(0,.804,0,2.82,0x84fff2,.52);
 api.tick(t=>{
  const drift=Math.sin(t*1.7);
  lily.position.y=.271+.113*drift;lily.rotation.y=t*.27;
  light.position.y=lily.position.y+.396;
  const r=1-.075*drift;star.scale.set(r,1,r)
 });
 api.action({x:0,z:0,y:1.653,portal:'jade',r:2.307,label:'循著水蓮去螢海龍庭',run(){transfer('jade')}})
}
const jadeCourt=(()=>{
 const {sin,cos,abs,hypot}=Math,sides=[-1,1],stone=0x2a3454,blue=0x174663,green=0x256362,pine=0x133f54,wood=0x612337;
 const scarlet=0xb53542,chili=0xe14145,moss=0x357267,gold=0xdb9045,copper=0x9b5540,shine=0xffcb74,jade=0x7cfff9,blush=0xff89cb;
 const centerY=2.8,arrival=.81,northY=5.317,porchZ=24.068,shrineZ=-20.6;
 const arch=t=>{const v=clamp(t,0,1);return sin(PI*v)};
 function height(x,z){
  if(abs(x)>4.827&&abs(z)<13)return centerY;
  if(z>=5.91){const f=clamp((z-5.91)/12.123,0,1);return centerY+(arrival-centerY)*f+.786*arch(f)}
  if(z<=-5.91){const f=clamp((-z-5.91)/8.382,0,1);return centerY+(northY-centerY)*f}
  return centerY
 }
 const paths=[[0,12.31,4.636,15.686],[0,-10.743,5.352,11.871],[0,0,25.68,4.137]];
 for(const [x,z,r] of [[0,porchZ,5.96],[0,0,6.289],[0,shrineZ,6.116],[21,0,10.827],[-21,0,10.827]]){
  paths.push([x,z,r*2,r*2,true])
 }
 const sigils=()=>[!!journal.state['jade/dew'],!!journal.state['jade/spore'],!!journal.state['jade/bloom']];
 const complete=()=>sigils().every(Boolean);
 function build(api){
  const {cluster,pine:tree,cyan,rose,mountCrystals}=buildJadeValley(api);
  const slab=mat({map:paint(768,768,(c,w,h)=>{
   c.fillStyle='#162947';c.fillRect(0,0,w,h);
   for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
    const x=i*128+64*(j%2),y=j*96;
    c.fillStyle=pick(['#4f6d92','#405584','#3e5871','#385871','#44617a']);
    c.beginPath();c.roundRect(x+1.9,y+1.6,125.1,93.41,4);c.fill();
    c.fillStyle='#ffffff3d';c.fillRect(x+5,y+3,116,2);
    c.fillStyle='#1829464d';
    for(let k=0;k<30;k++)c.fillRect(x+rand(4,114),y+rand(8,89),rand(1,8),1)
   }
  }),side:T.DoubleSide});
  function pavement(x,y,z,r){
   cyl(x,(y-3.6)*.5,z,r*.966,r*1.047,y+3.358,stone,flat,30);
   for(const [h,d,w,col] of [[-.863,.58,1.017,pine],[-.531,.092,1.014,gold],[-.326,.303,1.027,stone],[-.122,.224,1.015,green],[-.044,.061,1.02,moss]]){
    cyl(x,y+h,z,r*w,r*w,d,col,base,48)
   }
   const top=new T.CircleGeometry(r*1.021,64),uv=top.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*r*.309,uv.getY(j)*r*.309);
   b.emit(top,matrix(x,y,z,1,1,1,-PI/2,0,0),0xffffff,slab);top.dispose();
   for(const f of [.922,.955])ring(x,y+.032,z,r*f,.041,gold,base,PI/2,0,0,64);
   const k=Math.ceil(r*3);
   for(let j=0;j<k;j++){
    const a=j*TAU/k,u=sin(a),v=cos(a);
    at(x,y,z,a,()=>{
     box(0,.044,.938*r,.206,.044,.211,shine,unlit,PI/4);
     box(0,.059,.938*r,.129,.056,.129,green,base,PI/4);
     box(0,-.772,r,.721,.621,.288,green);
     box(0,-1.556,r,.621,1.057,.224,blue);
     box(0,-.761,r+.163,.341,.317,.069,gold,base,0,0,PI/4)
    });
    const m=rand(.818,1.629);
    orb(x+r*u,y-1.876,z+r*v,m,m*.817,m,pick([green,pine,stone]),flat,0)
   }
  }
  // Only the platform where the dragon receives the three offerings has
  // the full seal. The bridges reflect the moon and its guiding stars.
  function moon(x,y,z,r,main){
   const shape=new T.Shape();
   shape.moveTo(-.667,.17);
   shape.bezierCurveTo(-.584,-.764,.514,-.89,.661,.109);
   shape.bezierCurveTo(.397,-.469,-.416,-.406,-.667,.17);
   const g=new T.ShapeGeometry(shape,26).rotateZ(main===blush ? .46 : -.36);
   b.emit(g,matrix(x,y+.024,z,r,r,1,-PI/2,0,0),0xffffff,base);
   const tone=tint(0x956145),edge=tint(0xffe3a5),a=b.parts.get(base);
   const p=g.attributes.position,offset=a.color.length-3*p.count,tmp=new T.Color();
   for(let k=0;k<p.count;k++){
    tmp.copy(tone).lerp(edge,clamp(.82-.62*p.getX(k)+.38*p.getY(k),0,1)).toArray(a.color,offset+3*k)
   }
   g.dispose();
   ring(x,y+.021,z,r,.021,0xb98e5c,base,PI/2,0,0,64);
   ring(x,y+.021,z,r*.941,.016,0x8dc1bc,base,PI/2,0,0,64);
   for(const [d,v,w] of [[.02,.11,.128],[.313,.409,.052],[-.209,.493,.039]]){
    box(x+r*d,y+.023,z-v*r,w*r,.017,w*r,main,unlit,PI/4)
   }
  }
  function seal(x,y,z,r,main){
   for(const [f,c] of [[1,gold],[.961,main],[.771,gold],[.731,main],[.318,gold],[.269,main]])ring(x,y+.041,z,r*f,.026,c,unlit,PI/2,0,0,64);
   for(let i=0;i<12;i++)at(x,y,z,i*PI/6,()=>{
    box(0,.032,r*.864,r*.079,.04,r*.079,main,unlit,PI/4);
    for(const s of sides){
     beam(0,.061,r*.714,s*r*.092,.074,.43*r,.023,shine,unlit,5);
     beam(s*r*.092,.074,.43*r,0,.065,.295*r,.023,main,unlit,5)
    }
    if(i%2===0)box(0,.039,r*.161,r*.042,.037,r*.159,gold,unlit)
   })
  }
  function lamplight(colour,draw){
   const start=b.parts.get(unlit)?.color.length||0;
   draw();
   const a=b.parts.get(unlit),m=b.transform.elements;
   const paper=tint(colour),wax=tint(0xfff6cb),w=1/m[5],tone=new T.Color();
   // Lower panels catch the wick while the upper silk keeps its tint.
   for(let i=start;i<a.color.length;i+=3){
    const f=(a.p[i+1]-m[13])*w;
    tone.copy(paper).lerp(wax,f<1.412 ? .61 : .018).toArray(a.color,i)
   }
  }
  function lamp(x,y,z,r=1,colour=shine,block=false){
   at(x,y,z,0,()=>{
    box(0,.136,0,.624,.284,.609,stone);
    box(0,.326,0,.534,.102,.541,gold);
    cyl(0,.689,0,.146,.263,.731,green,base,8);
    box(0,1.038,0,.673,.156,.664,stone);
    box(0,1.112,0,.576,.102,.564,gold);
    lamplight(colour,()=>box(0,1.412,0,.421,.621,.421,colour,unlit));
    for(const s of sides)for(const v of sides)box(v*.227,1.423,s*.225,.053,.64,.051,wood);
    for(const j of [-1,1])box(0,1.446+j*.216,0,.488,.038,.489,copper);
    box(0,1.781,0,.818,.102,.817,pine);
    cyl(0,1.977,0,.011,.573,.369,blue,base,4,0,PI/4);
    orb(0,2.157,0,.082,.112,.081,gold,flat,1);
    glow(0,1.403,0,2.992,colour,.69);pool(0,.031,0,2.72,colour)
   },r);
   if(block)obstacle(x,z,.361*r,y+2.176*r)
  }
  function hanging(x,y,z,r,c=0xff7661){
   at(x,y,z,0,()=>{
    cyl(0,-.316,0,.016,.019,.634,gold,base,6);
    for(const s of sides)cyl(0,-1.093+s*.457,0,.289,.284,.123,copper,base,12);
    cyl(0,-1.087,0,.338,.334,.849,c,unlit,12);
    for(const d of sides)cyl(0,-1.086+d*.328,0,.346,.347,.039,shine,unlit,12);
    for(let j=0;j<8;j++)at(0,-1.097,0,j*PI/4,()=>{
     box(0,0,.342,.019,.818,.021,scarlet);
     if(j%2)box(0,0,.331,.186,.186,.021,shine,unlit,0,0,PI/4)
    });
    cyl(0,-1.808,0,.049,.091,.38,scarlet,base,7);
    orb(0,-1.633,0,.083,.091,.082,gold);
    glow(0,-1.11,0,3.485,c,.623)
   },r)
  }
  function gate(x,y,z,w,h,size,label){
   at(x,y,z,0,()=>{
    for(const s of sides){
     const d=s*w*.5;
     cyl(d,h*.5,0,.256,.311,h,scarlet,base,12);
     for(const [v,r,k,c] of [[.261,.495,.495,stone],[.585,.426,.161,gold],[.823,.361,.335,wood],[1.041,.368,.115,gold],[h-.72,.372,.206,gold],[h-.451,.451,.293,wood],[h+.016,.535,.265,gold]]){
      cyl(d,v,0,r,r,k,c,base,10)
     }
     for(let k=0;k<3;k++){
      box(d,h-.441+.254*k,0,1.414+.51*k,.164,1.079+.124*k,wood);
      box(d,h-.411+.254*k,.573+.071*k,1.254+.51*k,.056,.088,gold)
     }
     beam(d,h-1.116,0,d-.894*s,h-.371,0,.084,gold);
     hanging(d-.821*s,h-.337,.456,.795);
     hanging(d+1.215*s,h+.228,.01,1.062)
    }
    box(0,h-.283,0,w+2.491,.356,.58,green);
    box(0,h+.134,0,w+3.024,.224,.636,chili);
    box(0,h-.351,.337,w,.047,.051,gold);
    for(let j=-6;j<=6;j++)box(j*.422,h-.175,.367,.173,.173,.052,shine,base,0,0,PI/4);
    for(const s of sides){
     box(0,h-.646,.429*s,2.712,.973,.166,wood);
     plane(0,h-.646,.531*s,2.563,.651,0xffffff,brassSign(label),s===1?0:PI)
    }
    const n=24;
    for(let i=0;i<n;i++){
     const a=i/n*2-1,v=a+2/n;
     const curve=(u,d)=>V(u*(w*.5+1.972)*(.875+.125*d),h+1.361-1.003*d+.831*Math.pow(abs(u),4)*(d+.388),1.531*d);
     for(const s of sides){
      const g=curve(a,0),b0=curve(a,1),k=curve(v,1),g2=curve(v,0);
      const pts=[g,b0,k,g2].map(p=>[p.x,p.y,p.z*s]);
      const f=new T.BufferGeometry();
      f.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
      f.setIndex(s===1?[0,1,2,0,2,3]:[0,2,1,0,3,2]);f.computeVertexNormals();
      b.emit(f,matrix(0,0,0,1,1,1,0,0,0),i%2?0x254872:0x273d69,dark);f.dispose();
      beam(g.x,g.y,g.z,b0.x,b0.y,b0.z*s,.084,0x1f5f71,base,6);
      beam(b0.x,b0.y,b0.z*s,k.x,k.y,k.z*s,.087,gold,base,6);
      if(i%2===0)orb(b0.x,b0.y-.083,b0.z*s,.067,.091,.067,shine,unlit)
     }
     const u=curve(a,0),v1=curve(v,0);
     beam(u.x,u.y,0,v1.x,v1.y,0,.113,green);
    }
    for(const s of sides){
     beam((w*.5+1.971)*s,h+1.494,1.531,(w*.5+2.489)*s,h+2.238,1.592,.115,gold,base,6,.014);
     orb(s*1.099,h+1.568,0,.147,.264,.147,gold)
    }
    cyl(0,h+1.799,0,.094,.427,.871,pine,base,8);
    orb(0,h+2.356,0,.171,.328,.171,shine,unlit,1)
   },size);
   for(const s of sides)obstacle(x+s*w*.5*size,z,.427*size,y+h*size);
   wall(x,z,(w+3.122)*size,1.722*size,y+(h+1.721)*size,y+(h-1.124)*size)
  }
  function bridge(x,z,angle,w,l,n,stairs=false){
   const point=(u,v)=>[x+u*cos(angle)+v*sin(angle),z-u*sin(angle)+v*cos(angle)];
   const calc=(u,v)=>height(...point(u,v));
   const railH=(v)=>calc(0,v)+.928;
   at(x,0,z,angle,()=>{
    for(let i=0;i<n;i++){
     const step=l/n,v=(i+.5)*step-l/2;
     const y=calc(0,v),col=i%3?0x7a3841:0x8d4045;
     box(0,y-.192,v,w,.398,step+.006,col);
     box(0,y+.012,v,w-.038,.048,step-.028,i%2?0x995249:0x8a4848);
     if(stairs)box(0,y-.061,v+step*.51,w,.063,.044,gold);
     for(const s of sides){
      if(i%2===0)box(s*w*.361,y+.041,v,.065,.018,.065,shine,base,PI/4);
      box(s*(w*.5-.131),y+.079,v,.259,.346,step+.041,wood)
     }
    }
    const count=Math.round(l/2.61);
    for(const s of sides){
     const p=s*(w*.5-.117);
     for(let j=0;j<=count;j++){
      const v=l*(j/count-.5),k=l*((j+1)/count-.5),y=calc(p,v);
      box(p,y+.27,v,.267,1.897,.271,scarlet);
      for(const dy of [.303,.917,1.172])box(p,y+dy,v,.325,.104,.312,gold);
      cyl(p,y+1.293,v,.192,.191,.145,pine,base,8);
      orb(p,y+1.456,v,.126,.217,.126,shine,unlit,1);
      if(j%2===0)glow(p,y+1.484,v,2.367,0xff914f,.711);
      if(j===count)break;
      for(const [dy,r,c] of [[0,.104,chili],[-.53,.079,scarlet],[-1.339,.145,wood]]){
       beam(p,railH(v)+dy,v,p,railH(k)+dy,k,r,c,base,8)
      }
      beam(p,railH(v),v,p,railH(k)-.55,k,.048,scarlet);
      beam(p,railH(v)-.55,v,p,railH(k),k,.048,scarlet);
     }
    }
   })
  }
  batch('螢海龍庭・丹橋',()=>{
   for(const [x,y,z,r] of [[0,arrival,porchZ,6.098],[0,centerY,0,6.567],[0,northY,shrineZ,6.463],[21,centerY,0,11],[-21,centerY,0,11]])pavement(x,y,z,r);
   moon(0,centerY,0,3.667,jade);seal(0,northY,-20.142,3.664,0xffdb8c);
   moon(0,arrival,porchZ,2.989,blush);
   bridge(0,12.541,0,4.661,13.341,31);
   bridge(0,-10.527,0,5.346,9.272,23,true);
   for(const s of sides){
    bridge(8.469*s,0,PI/2,4.112,5.16,14);
    for(const d of sides)lamp(4.081*s,centerY,d*4.142,.984,d<0?jade:shine,true);
    lamp(4.329*s,arrival,25.622,1.141,blush,true);
    lamp(4.046*s,northY,-22.396,1.271,jade,true);
    lamp(3.769*s,northY,-17.395,.981,shine,true);
    for(const [x,z,y,h] of [[4.879,21.912,arrival,3.493],[4.893,23.147,arrival,2.135],[5.871,-20.1,northY,2.643]]){
     cluster(x*s,y,z,h,s===1?rose:cyan);obstacle(x*s,z,h*.208,y+h*.944)
    }
    for(const z of [-2.884,2.884])lamp(s*11.338,centerY,z,.807,jade,true)
   }
   gate(0,arrival,20.249,5.779,5.167,.96,'螢海龍庭');
   gate(0,arrival,28.393,4.114,4.86,.824,'晶潮洞窟');
   for(let j=0;j<36;j++){
    const a=j*PI/18;
    box(2.011*sin(a),arrival+.061,28.358,.111,.041,.109,j%3?jade:shine,unlit,PI/4)
   }
   wall(0,28.771,4.265,.416,4.652);
   const sigil=paint(512,512,(c,w,h)=>{
    c.fillStyle='#122549';c.fillRect(0,0,w,h);
    for(let i=0;i<220;i++)compassStar(c,rand(0,512),rand(0,512),rand(2,5),4,'#78eeef');
    crest(c,256,256,213)
   });
   plane(0,arrival+1.517,28.455,3.291,3.063,0xffffff,new T.MeshBasicMaterial({map:sigil}),PI)
  },scene,false);
  api.portal(0,27.759,'cave',2.213,[0,3.803,0,-.105]);
  let now=0,lunar=api.get('bloom',false)?1:0,show=api.get('dew',false)&&api.get('spore',false),shineAt=-10,nightfall=-39;
  const groveX=23.177,groveZ=-3.647;
  const petals=paint(384,384,(c,w,h)=>{
   const g=c.createRadialGradient(192,192,0,192,192,183);
   g.addColorStop(0,'#fff1bb');g.addColorStop(.46,'#ffc0eb');g.addColorStop(1,'#fa619a');
   c.translate(192,192);
   for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-136,-65,-78,-175,-18,-178);
    c.lineTo(0,-154);c.lineTo(16,-178);c.bezierCurveTo(96,-178,93,-56,0,0);c.fillStyle=g;c.fill()
   }
   c.fillStyle='#fff3a7';c.beginPath();c.arc(0,0,61,0,TAU);c.fill()
  });
  const blossomMat=new T.MeshBasicMaterial({map:petals,transparent:false,alphaTest:.375,side:T.DoubleSide,vertexColors:true});
  function lanternTree(){
   at(groveX,centerY,groveZ,0,()=>{
    shadow(0,.013,0,8.614);
    const bark=0x5b364e;
    for(let i=0;i<9;i++)at(0,0,0,i*2.399,()=>{
     const r=rand(1.613,2.668);
     beam(.04,.944,.146,.13,.079,r,.492,bark,base,8,.046);
     beam(0,1.286,.44,0,.124,1.451,.264,wood,base,6,.063)
    });
    const spine=[[0,-.047,0,.876],[.217,1.465,.149,.693],[-.234,2.624,.216,.589],[.172,4.192,-.231,.501],[.631,5.738,.027,.398],[.613,7.198,-.498,.241],[.206,8.644,-.121,.078]];
    const branch=(u,v,r1,r2)=>{
     beam(...u,...v,r1,bark,base,8,r2);
     orb(...v,r2*1.082,r2*1.082,r2*1.082,bark,flat,1);
     beam(u[0],u[1]+r1*.737,u[2],v[0],v[1]+r2*.772,v[2],r1*.269,0xa65160,base,5,r2*.261)
    };
    for(let i=1;i<spine.length;i++){
     const a=spine[i-1],b=spine[i];branch(a.slice(0,3),b.slice(0,3),a[3],b[3])
    }
    for(let i=0;i<13;i++)at(0,0,0,2.399*i,()=>{
     const f=i/13,h=2.432+f*4.781,r=4.786-1.857*f;
     const start=[0,h,0],turn=[.361,h+.956,1.389],knee=[.122,h+1.046,r*.768],tip=[-.374,h+1.821,r];
     branch(start,turn,.317,.257);branch(turn,knee,.237,.153);branch(knee,tip,.152,.047);
     if(i%2===0)hanging(knee[0],knee[1],knee[2],.727,i%4?0xff794d:shine);
     for(let j=0;j<4;j++){
      const x=(j-1.6)*.916,z=rand(.66,1.133)*r,y=h+rand(1.771,2.738);
      branch(knee,[x,y,z],.099,.028);
      for(let k=0;k<8;k++){
       const w=rand(.492,1.236),u=x+rand(-1,1),v=y+rand(-.318,.447),d=z+rand(-.673,.599);
       const col=pick([0xd6549a,0xa64a89,0xff7bb8,0xd8519a,0xc74e7d,0xffc3bb,0xa93c73]);
       orb(u,v,d,w,w*.744,w*.921,col,flat,k%3===0?1:0);
       for(let m=0;m<4;m++)at(u,v,d,m*1.571+k,()=>{
        plane(0,.361*w,.698*w,.584*w,.61*w,0xffffff,blossomMat,0,-.313);
        orb(0,-.351*w,.661*w,.086,.076,.076,m%2?0xffb5f0:0xffc485,unlit)
       })
      }
     }
     if(i%4===1)glow(-.173,h+1.965,r*.908,6.218,0xff3661,.466)
    });
    for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
     const x=.27+.35*sin(i),h=rand(2.623,3.19);
     beam(x,h+.831,1.901,x,h-.551,1.907,.018,gold,base,4);
     box(x,h-.928,1.919,.306,.711,.084,i%3?chili:pine);
     for(let j=0;j<3;j++)box(x,h-.732-j*.198,1.971,.103,.097,.018,shine,unlit,0,0,PI/4)
    })
   });obstacle(groveX,groveZ,1.167,12.561)
  }
  const poolX=20.984,poolZ=2.023;
  batch('萬華樹與龍珠池',()=>{
   lanternTree();
   shadow(poolX,centerY,poolZ,7.966);
   for(const [y,r,h,col] of [[.186,3.038,.361,stone],[.404,2.933,.119,gold],[.476,2.749,.073,0x154e79]]){
    cyl(poolX,centerY+y,poolZ,r,r,h,col,base,40)
   }
   for(const r of [1.315,1.538,2.211,2.716])ring(poolX,3.323,poolZ,r,.021,jade,unlit,PI/2,0,0,48);
   pool(poolX,3.344,poolZ,6.636,0x1dcfff);
   for(let i=0;i<23;i++)at(poolX,3.328,poolZ,i*2.399,()=>{
    const r=rand(.231,.376);
    cyl(0,.06,2.365,r,r,.031,moss,base,9);
    if(i%2===0)orb(0,.137,2.368,.194,.161,.169,blush,unlit,1)
   });
   obstacle(poolX,poolZ,2.736,5.81);
   for(let j=0;j<9;j++){
    const a=-2.219+j*.524,x=21+sin(a)*9.317,z=-cos(a)*9.317;
    if(x<14.056&&Math.abs(z)<4.118)continue;
    if(j%2){lamp(x,centerY,z,1.087,blush,true);continue}
    cluster(x,centerY,z,3.486,j%4?rose:cyan);obstacle(x,z,.961,7.456)
   }
   for(const s of sides)for(const u of [-1,1])lamp(poolX+s*2.773,centerY,poolZ+u*2.096,.618,s>0?jade:blush,true);
   gate(16.123,centerY,-5.316,3.621,4.59,.827,'萬華祈願');
   for(const [x,z] of [[26.761,6.09],[27.384,-3.444],[28.987,3.124],[25.906,-7.098]]){
    tree(x,centerY,z,rand(3.921,5.613));obstacle(x,z,.288,8.367)
   }
  },scene,false);
  mountCrystals();
  const bloom=new T.Group();scene.add(bloom);bloom.position.set(poolX,3.323,poolZ);
  const blades=[];
  // Ridged, shaded petals open from the outside in. Every whorl has
  // a different length, colour and curvature.
  for(let j=0;j<3;j++){
   const l=1.953-j*.271,w=.571-.082*j;
   const shape=new T.BufferGeometry(),verts=[],indexes=[],tones=[];
   for(let m=0;m<=12;m++)for(let k=0;k<=8;k++){
    const f=m/12,u=(k-4)/4;
    const v=w*u*Math.pow(Math.max(0,sin(PI*f)),.721);
    verts.push(v,l*f,l*(.161*sin(f*PI)+.053*f-.092*u*u*sin(f*PI)));
    const tone=tint(j===2?0xffc567:0x604aaf).clone().lerp(tint(j===2?0xfff9c8:j===1?0xffbff6:0x76ffe5),f*.894+.106*abs(u));
    tones.push(...tone.toArray());
    if(m&&k){const a=m*9+k;indexes.push(a-10,a-9,a-1,a-9,a,a-1)}
   }
   shape.setAttribute('position',new T.Float32BufferAttribute(verts,3));shape.setAttribute('color',new T.Float32BufferAttribute(tones,3));shape.setIndex(indexes);shape.computeVertexNormals();
   const n=12-j*2;
   for(let i=0;i<n;i++){
    const petal=new T.Mesh(shape,unlit);
    petal.rotation.order='YXZ';petal.rotation.y=i*TAU/n+j*.314;petal.position.set(.317*sin(petal.rotation.y),.148*j,.317*cos(petal.rotation.y));bloom.add(petal);
    blades.push({petal,j,i})
   }
  }
  const core=batch('澄霄之心',()=>{
   for(let i=0;i<3;i++)ring(0,0,0,.615,.021,shine,unlit,.279,i*PI/3,0,32);
   orb(0,0,0,.382,.382,.382,jade,unlit,1);
   for(let i=0;i<12;i++)at(0,0,0,i*PI/6,()=>box(0,0,.666,.083,.083,.077,shine,unlit,0,0,PI/4))
  },bloom,false);
  const light=glow(poolX,5.611,poolZ,4.963,jade,.645);
  const rain=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:petals,alphaTest:.318,side:T.DoubleSide}),343);
  rain.frustumCulled=false;scene.add(rain);
  const ribbons=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),382);
  ribbons.frustumCulled=false;scene.add(ribbons);
  for(let j=0;j<382;j++)ribbons.setColorAt(j,tint([jade,blush,shine,0xf5e3ff][j%4]));
  const villagers=typeof buildGlowVillage==='function'?buildGlowVillage(api):[];
  const getKey=i=>i===0?'dew':'spore';
  for(const [i,o] of villagers.entries()){
   const key=getKey(i),who=i===0?'阿桂':'抱月';
   api.action({x:o.x,z:o.z,r:2.713,y:o.y+1.291,sprite:i,done:()=>api.get(key,false),
    label:()=>api.get(key,false)?'和'+who+'揮手':'向'+who+'借一點'+(i?'星孢':'桂露'),
    run(){
     o.greet();api.burst(o.x,o.y,o.z,i?jade:shine);
     if(api.get(key,false)){
      api.say(complete()?'「澄霄最喜歡有人拍拍牠的鼻子。去北邊的最高臺找牠吧。」':show?'「去東邊萬華樹下的蓮池吧！聽說那朵花可以喚醒龍神。」':'「另一位菇靈就在旁邊，去打個招呼吧。」');return
     }
     api.set(key,true);
     show=sigils()[0]&&sigils()[1];
     api.say('收下了'+who+'的'+(i?'星孢':'桂露')+'。'+(show?'前往對岸的萬華樹下，讓水蓮綻開。':'再和旁邊的菇靈打個招呼吧。'),4930)
    }
   })
  }
  api.action({x:poolX,z:poolZ,y:6.17,r:4.663,flower:true,done:()=>complete(),
   label:()=>complete()?'放一場花雨':show?'讓龍心蓮綻放':'看看緊閉的花苞',run(){
    if(!show){api.say('花瓣緊緊抱在一起。向西邊菇村的阿桂和抱月借桂露與星孢。',5300);return}
    shineAt=nightfall=now;api.burst(poolX,4.65,poolZ,0xffde81);
    if(complete()){api.say('願望隨著萬華樹的花瓣，飛進月亮裡。');return}
    api.set('bloom',true);api.say('龍心蓮綻開了。跟著花流回到中庭，沿北側階梯登上喚龍臺。',6550)
   }
  });
  api.action({x:16.135,z:-5.116,r:2.378,y:5.322,tree:true,label:'搖落萬華樹的花瓣',run(){
   nightfall=now;api.burst(16.131,5.117,-5.512,0xffabd7);
   api.say('樹上一塊小木牌寫著「盼下次花開，我們還能在這裡相聚。」',5381)
  }});
  const altar=batch('螢海兩岸的誓約',()=>{
   for(let j=0;j<3;j++){
    const x=(j-1)*1.206;
    cyl(x,northY+.231,-22.571,.389,.434,.457,blue,base,8);
    cyl(x,northY+.487,-22.571,.389,.397,.058,gold,base,8);
    ring(x,northY+.988,-22.571,.369,.032,gold,base,0,0,0,24);
   }
  },scene,false);
  const pearls=[0,1,2].map(i=>{
   const p=batch('桂露、星孢與龍心蓮',()=>orb(0,0,0,.213,.214,.215,[shine,jade,blush][i],unlit,1),scene,false);
   p.position.set((i-1)*1.206,northY+.988,-22.571);return p
  });
  wall(0,-22.563,3.327,.716,6.384);
  const guideStars=['去西邊的菇村找阿桂，向牠借桂露。','去西邊的菇村找抱月，向牠借星孢。','兩件禮物齊了。去東邊的萬華樹，喚醒蓮池裡的花。'];
  api.action({x:0,z:.225,r:2.491,y:4.211,jadeClue:true,label:'讀取湖上的倒影',run(){
   api.say(complete()?'三顆珠子都亮了，澄霄在北邊的高臺等你。':guideStars[sigils().indexOf(false)],4800)
  }});
  api.tick((t,dt)=>{
   now=t;
   const state=sigils();pearls.forEach((p,i)=>{p.visible=state[i];p.position.y=northY+.987+.062*sin(t*2.771+i)});
   if(complete())lunar=Math.min(1,lunar+dt*.373);
   const glow=clamp(1-(t-nightfall)/13,0,1);
   for(let i=0;i<343;i++){
    const k=(t*(.077+.019*cos(i*6.343))+i*.1478)%1,h=13.114-10.226*k;
    const s=.206*sin(k*PI),r=3.892+1.152*sin(i*.718+t*.49)+k*glow*4.071,a=i*2.399+t*.35;
    rain.setMatrixAt(i,matrix(groveX+r*cos(a),h,groveZ+r*sin(a)+k*3.047,s,s,1,t*2.374+i,t+i*1.193,i))
   }
   rain.instanceMatrix.needsUpdate=true;
   bloom.rotation.y=.12*t;
   for(const {petal,j,i} of blades)petal.rotation.x=-.105+j*.036+clamp(lunar*1.36-j*.181,0,1)*(1.459-.327*j)+.041*sin(t*1.749+.473*i);
   core.position.y=1.207+lunar*1.229+.177*sin(t*1.789);core.rotation.set(t*.326,t*.9,.262*sin(t*1.379));
   core.scale.setScalar(.426+lunar*.719);
   light.position.y=3.323+core.position.y;light.material.opacity=.289+.426*lunar;
   const age=t-shineAt;
   ribbons.visible=age<11;
   if(ribbons.visible){
    for(let i=0;i<382;i++){
     const f=clamp((age-i*.009)/6.67,0,1),r=(.19+.733*sin(i*1.916))*sin(PI*f),a=i*2.399+t*4.16;
     const u=.046*sin(PI*f);
     ribbons.setMatrixAt(i,matrix(21*(1-clamp(f*1.9,0,1))**2+1.019*sin(f*PI)+r*cos(a),5.24+f*2+1.41*sin(f*4*PI)+r*sin(a),poolZ-f*f*24.877+r*cos(a),u,u*1.6,u,t*1.714,a,i))
    }
    ribbons.instanceMatrix.needsUpdate=true
   }
  });
  if(typeof courtDragon!=='undefined')courtDragon.install(api,complete,guideStars,sigils)
 }
 return registerZone({id:'jade',name:'螢海龍庭',spawn:[0,23.419,0,-.128],paths,terrain:height,
  viewpoints:{
   get dragon(){return innerHeight>innerWidth?[-1.764,-15.604,.183,-.192]:[-2.927,-19.37,.467,-.222]},
   azure:[-2.093,25.367,-.636,.044],peach:[1.62,24.94,.82,.018]},
  light:[0xc1eaff,2.46,0xb785e3,0x8fdaff,1.48],fog:[0x273065,.0126],build})
})();
