'use strict';
(()=>{
// Two linked interiors. All dimensions below are metres in the room's local coordinates.
const sides=[-1,1], brass=0xba7440, gleam=0xffc773, walnut=0x412337, umber=0x683431, 
      ink=0x2f1c30, milk=0xffe4ac, leaf=0x3a8461, wasabi=0x97be50;
const basicMap=(map,extra={})=>new T.MeshBasicMaterial({map,vertexColors:true,...extra});
const disk=(x,y,z,r,m,rotX=0)=>{
 const geom=cached('interiorDisc',()=>new T.CircleGeometry(1,80));
 b.emit(geom,matrix(x,y,z,r,r,1,rotX,0,0),0xffffff,m);
};
function point(x,y,z,c,intensity,range) {
 const lamp=new T.PointLight(c,intensity,range,1.6);lamp.position.set(x,y,z);scene.add(lamp);return lamp
}
function quartz(x,y,z,r,h,color,m=base){
 cyl(x,y+h*.23,z,0,r,h*.5,color,m,6);cyl(x,y-h*.23,z,r,0,h*.5,color,m,6);
}
function glints(count,color,size=1,star=false) {
 const geo=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(count*3),3);
 geo.setAttribute('position',position);
 const map=star?paint(96,96,c=>{compassStar(c,48,48,47,4,'#ffefa5',.17);compassStar(c,48,48,21,8,'#fffdf4',.24)}):halo;
 const dots=new T.Points(geo,new T.PointsMaterial({size,map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 dots.frustumCulled=false;scene.add(dots);
 return {dots,position};
}
function garland(x1,y1,z1,x2,y2,z2,sag,n,floral=false){
 let px=x1,py=y1,pz=z1;
 for(let i=1;i<=n;i++){
  const u=i/n,x=x1+u*(x2-x1),y=y1+u*(y2-y1)-sag*4*u*(1-u),z=z1+u*(z2-z1);
  beam(px,py,pz,x,y,z,floral?.046:.019,floral?0x2b4f3b:brass,base,5);
  if(i%2){
   beam(x,y,z,x,y-.17,z,.025,brass,base,5);
   quartz(x,y-.24,z,.094,.247,i%4===1?0xffc77f:0xfff5a7,unlit);
  }
  if(floral){
   for(const s of sides) orb(x,y+rand(-.15,.14),z+.11*s,.23,.19,.23,pick([leaf,0x185643,wasabi]),flat,0,rand());
   if(i%3===0)orb(x,y+.16,z+.18,.13,.14,.13,0xe65255)
  }
  px=x;py=y;pz=z;
 }
}
function foliage(x,y,z,s=1,flower=false) {
 at(x,y,z,0,()=>{
  cyl(0,.35,0,.45,.27,.68,0x9f4d3a,base,10);
  cyl(0,.68,0,.49,.48,.126,0x764234,base,10);
  for(const v of [.63,.73])cyl(0,v,0,.496,.496,.037,brass,base,10);
  for(let k=0;k<15;k++){
   const a=rand(0,TAU),l=rand(.18,.76),h=rand(.49,1.35);
   at(0,.71,0,a,()=>{
    beam(0,0,0,l*.5,h*.66,0,.017,leaf,base,5);
    beam(l*.5,h*.66,0,l,h,0,.11,pick([leaf,0x7ab454,0x278061,wasabi]),flat,4,.012);
    orb(l*.53,h*.71,0,.138,.187,.11,leaf);
    if(flower && k%3===0){
     for(let i=0;i<5;i++)orb(l+.12*Math.sin(i*TAU/5),h,.12*Math.cos(i*TAU/5),.143,.096,.13,k%2?0xffbb63:0xf5828f);
     orb(l,h+.091,0,.086,.064,.086,gleam)
    }
   })
  }
 },s)
}
function door(x,z,w,a=PI){
 at(x,0,z,a,()=>{
  const h=w*1.62;
  face([[-w,.02],...arc(w,h),[w,.02]],0,walnut,base,.103);
  arch(0,.04,.02,w*1.14,h,.15,umber);
  arch(0,.04,.14,w,h,.078,gleam);
  arch(0,.04,.21,w*.88,h,.047,brass);
  box(0,1.53*w,.144,.046,w*3.03,.093,brass);
  for(const s of sides){
   for(let j=0;j<3;j++){
    box(w*s*(j+.5)*.272,h/2,.151,.254*w,h,.054,0x244859);
   }
   for(const h of [.35,1.76]){
    box(.51*w*s,h*w,.228,.94*w,.098,.084,brass);
    box(.24*w*s,h*w,.241,.166,.166,.087,gleam,base,0,0,.785);
   }
   ring(.21*s,1.3,.29,.127,.024,gleam,base,0,0,0,16);
   orb(.21*s,1.42,.275,.08,.08,.08,gleam);
   lamp(1.6*w*s,1.73,.22,1.03,false)
  }
  rosette(0,h+.56,.22,.393)
 },1)
}
function skyPainting(night){
 // Glazed skyline designed for the observatory porthole and the atrium panes.
 return basicMap(paint(1152,1152,c=>{
  const g=c.createLinearGradient(0,0,0,1152);
  const colors=night?['#101635','#253972','#5367b0','#cd7b9d','#ffbe92']:['#385888','#4eb4be','#9cd6c5','#ffdf9d','#ed8d68'];
  colors.forEach((color,i)=>g.addColorStop(i*.25,color));c.fillStyle=g;c.fillRect(0,0,1152,1152);
  if(night){
   for(let k=0;k<530;k++)compassStar(c,rand(0,1152),rand(0,810),rand(1,7),4,'#f7e2c7');
   c.save();c.translate(585,381);
   for(let j=1;j<4;j++)strokeCircle(c,0,0,119+j*29,'#ffdf9a88',j===2?3:1.2);
   const halo=c.createRadialGradient(0,0,79,0,0,330);halo.addColorStop(0,'#ffecbfc0');halo.addColorStop(1,'#fff9c700');
   c.fillStyle=halo;c.fillRect(-334,-334,668,668);
   c.beginPath();c.arc(0,0,124,0,TAU);c.fillStyle='#ffefbc';c.fill();
   for(let i=0;i<12;i++){c.rotate(PI/6);compassStar(c,0,177,i%3?12:31,4,'#fff2c4')}
   c.restore()
  }
  for(let j=0;j<18;j++){
   const x=rand(0,1152),y=rand(450,796);c.fillStyle=night?'#ecb9ca2c':'#ffedd470';
   for(let k=0;k<15;k++){
    c.beginPath();c.ellipse(x+rand(-195,195),y+rand(-29,29),rand(39,174),rand(3,12),-.05,0,TAU);c.fill()
   }
  }
  for(let row=0;row<3;row++){
   const palette=night?['#76538c','#403968','#202349']:['#bd868e','#837088','#59475d'];
   for(let x=0;x<1152;x+=rand(23,61)){
    const y=rand(767,910)+row*84+96*Math.cos(x*.007+2*row),w=rand(32,108);
    c.fillStyle=palette[row];c.fillRect(x,y,w,490);
    c.beginPath();c.moveTo(x-6,y+5);c.lineTo(x+w*.5,y-rand(.25,1.65)*w);c.lineTo(x+w+6,y+5);c.fill();
    c.fillStyle=night?'#ffca7b':'#fff3bb';
    for(let dx=4;dx<w-9;dx+=16)for(let k=0;k<7;k++)if(rand()<.38)c.fillRect(x+dx,y+11+k*22,5,11)
   }
  }
 }))
}
function roundGlass(x,y,z,r,graphic){
 at(x,y,z,0,()=>{
  disk(0,0,0,r,graphic);
  for(const [size,weight,c] of [[1.03,.065,walnut],[1.086,.023,brass],[.97,.019,gleam],[.804,.013,walnut],[.78,.01,gleam]]){
   ring(0,0,.105,r*size,r*weight,c,base,0,0,0,64)
  }
  for(let i=0;i<24;i++)at(0,0,.13,0,()=>{
   beam(0,.8*r,0,0,r,0,r*.012,walnut,base,6);
   if(i%3===0){
    box(0,.896*r,0,r*.116,r*.116,r*.028,brass,base,0,0,PI/4);
    box(0,.896*r,.064,r*.078,r*.078,r*.026,i%2?0x6beda2:0xffcd70,unlit,0,0,PI/4);
   }
  },1,0,i*TAU/24);
  for(const s of sides){
   box(.416*r*s,0,.075,.068,r*1.36,.088,walnut);
   box(0,.4*r*s,.081,r*1.36,.051,.079,walnut)
  }
 })
}
function pendant(x,y,z,top,s){
 at(x,y,z,0,()=>{
  beam(0,.49,0,0,top/s,0,.024,brass,base,6);
  cyl(0,.53,0,.043,.361,.36,brass,base,8);
  cyl(0,.24,0,.34,.416,.31,0xffc064,unlit,8);
  cyl(0,-.16,0,.416,.255,.5,0xffdfa1,unlit,8);
  for(let i=0;i<8;i++){
   const a=i*PI/4,u=Math.cos(a),v=Math.sin(a);
   beam(.346*u,.4,.346*v,.427*u,.09,.427*v,.022,brass);
   beam(.427*u,.09,.427*v,.257*u,-.41,.257*v,.022,brass)
  }
  cyl(0,-.46,0,.283,.11,.15,brass,base,8);
  quartz(0,-.72,0,.096,.36,gleam,unlit)
 },s)
}
function tuft(x,y,z,r,c){
 shadow(x,.012,z,r*3.14);
 cyl(x,y*.43,z,r*.85,r*.75,y*.8,walnut,base,24);
 cyl(x,y*.55,z,r*.92,r*.92,y*.5,c,base,24);
 cyl(x,y*.81,z,r*.97,r,.107,brass,base,24);
 cyl(x,y*.94,z,r*.935,r,y*.23,c,base,24);
 for(let i=0;i<12;i++){
  const a=i*PI/6;orb(x+Math.sin(a)*r*.94,y*.54,z+Math.cos(a)*r*.94,.043,.043,.043,golden)
 }
}
function floorBoards(){
 return mat({map:paint(768,768,(c,w,h)=>{
  c.fillStyle='#302035';c.fillRect(0,0,w,h);
  for(let j=0;j<14;j++){
   const y=j*h/14;
   for(let i=-1;i<3;i++){
    const x=(.44*(j%2)+i)*w/2;
    c.fillStyle=pick(['#884e48','#93584a','#82504b','#9b5c4a','#74404a']);c.fillRect(x+1,y+1,w/2-2,h/14-3);
    c.fillStyle='#ffcb8345';c.fillRect(x+2,y+2,w/2-4,2);
    for(let k=0;k<34;k++){
     const v=rand(4,50);c.fillStyle=k%2?'#52233525':'#ffdf9914';c.fillRect(x+rand(0,169),y+v,rand(59,210),1.74)
    }
   }
  }
 })})
}
function circularRug(){
 return mat({map:paint(1024,1024,c=>{
  c.fillStyle='#8b364a';c.fillRect(0,0,1024,1024);c.translate(512,512);
  for(const [r,width,color] of [[493,34,'#412338'],[460,44,'#22485a'],[228,43,'#462d4b'],[505,6,'#e09853'],[483,5,'#e9a25b'],[440,6,'#eab46e'],[430,3,'#eab46e'],[246,9,'#865356'],[217,4,'#eab46e']])strokeCircle(c,0,0,r,color,width);
  for(let j=0;j<80;j++){
   compassStar(c,0,461,j%2?13:24,4,'#eab46e',.46);
   if(j%5===0){
    c.beginPath();c.ellipse(0,329,41,92,.032,0,TAU);c.fillStyle=j%10?'#6d2839':'#a24444';c.fill();c.strokeStyle='#c16c44';c.lineWidth=3;c.stroke();
    compassStar(c,0,330,j%10?35:52,8,'#eeaf66',.26)
   }
   c.rotate(PI/40)
  }
  crest(c,0,0,211)
 })})
}

// The tied curtains narrow near the braid and flare out again over the footboard.
function curtains(x,z,sign,m) {
 const g=new T.PlaneGeometry(1,1,26,16),positions=g.attributes.position;
 for(let j=0;j<=16;j++)for(let i=0;i<=26;i++){
  const v=j/16,u=i/26,w=.29+.77*(1-v)**2+.21*v+.28*Math.cos(7*v);
  const left=x+sign*(.061+Math.sin(v*PI)*.174);
  const depth=.061*Math.cos(10*PI*u)+.094*Math.sin(3.14*v);
  positions.setXYZ(j*27+i,left-sign*w*u,3.76-v*3.09+.067*Math.cos(u*10*PI)*v,z+depth)
 }
 positions.needsUpdate=true;g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,m);g.dispose();
 const x0=x+sign*.036;
 box(x0,2.16,z+.153,.459,.137,.112,gleam);
 beam(x0,2.16,z+.22,x0-sign*.13,1.73,z+.24,.022,brass);
 quartz(x0-sign*.13,1.69,z+.24,.093,.247,gleam)
}
function canopy(bedding){
 const {velour,silk}=bedding;
 shadow(0,.004,0,5.59,5.59);shadow(0,.006,0,4.61,4.81);
 box(0,.461,0,2.83,.36,3.51,walnut);
 box(0,.698,0,2.79,.29,3.46,milk);
 box(0,.817,.429,2.836,.361,2.689,0xffffff,velour);
 box(0,1.024,-.797,2.859,.114,.301,milk);
 for(let j=-4;j<=4;j++)box(j*.305,1.002,.44,.008,.017,2.198,0xffe877,silk);
 for(const u of [1.03,1.1,1.44])box(0,1.016,u,2.85,.018,.037,gleam);
 box(0,1.17,-1.65,2.83,1.656,.189,walnut);
 box(0,1.441,-1.536,2.626,.865,.123,0xffffff,velour);
 box(0,1.921,-1.665,2.832,.092,.255,golden);
 for(const sign of sides){
  orb(.67*sign,1.059,-1.23,.71,.253,.412,0xffecd5,flat,1);
  for(const z of [-1.69,1.69]){
   const x=sign*1.39;
   cyl(x,1.863,z,.077,.103,3.69,umber);
   for(const y of [.16,.77,3.615,3.977])cyl(x,y,z,.124,.149,.113,brass,base,10);
   quartz(x,4.203,z,.129,.449,gleam)
  }
  box(1.385*sign,3.82,0,.18,.367,3.58,0xffffff,velour);
  box(1.385*sign,3.649,0,.19,.044,3.61,brass);
  curtains(1.329*sign,1.73,sign,velour);
 }
 box(0,3.952,0,2.8,.129,3.39,0xffffff,silk);
 box(0,3.833,1.726,2.82,.28,.169,0xffffff,velour);
 box(0,3.993,1.726,2.91,.061,.208,brass);
 for(let i=-2;i<=2;i++){
  const x=i*.564;
  const p=[];for(let j=0;j<=12;j++)p.push([x+(j-6)*.047,3.71-.219*Math.sin(PI*j/12)]);
  face([...p,[x+.282,3.79],[x-.282,3.79]],1.834,0xffffff,velour);
  for(let j=0;j<12;j++)beam(...p[j],1.849,...p[j+1],1.849,.017,gleam);
  quartz(x,3.406,1.81,.037,.14,gleam)
 }
 box(0,.73,1.725,2.83,.513,.158,walnut);
 for(const y of [.565,.945])box(0,y,1.823,2.836,.048,.035,brass);
 for(let j=-5;j<=5;j++)box(j*.236,.743,1.827,.103,.103,.015,gleam,base,0,0,PI/4);
}
function bundle(x,y,z,w,n){
 for(let i=0;i<n;i++)box(x,y+.07+i*.139,z,w,.129,.758*w,pick(bookColors),base,rand(-.26,.26))
}
function windowDesk(s,z,night){
 at(8.48*s,0,z,-s*PI/2,()=>{
  roundGlass(0,2.68,.025,.97,night);
  box(0,.98,.49,2.59,.122,1.243,umber);
  for(const side of sides){
   box(side*1.093,.477,.54,.136,.968,.846,walnut);
   box(side*1.093,.95,.54,.18,.063,.908,brass)
  }
  shadow(0,0,.46,3.98,2.25);
  bundle(.824,1.052,.716,.578,4);openBook(0,1.041,.71,1.01,.295);
  lamp(-.834,1.12,.66,.777,false);
  tuft(.042,.539,1.623,.447,0xa5433d);
  box(-.53,1.066,.768,.047,.032,.471,brass,base,-.35)
 });
 wall(s*8.057,z,1.59,2.65,1.47);obstacle(6.792*s,z,.49,.664);
}
function trunk(x,z,a){
 at(x,0,z,a,()=>{
  shadow(0,0,0,2.93,1.92);
  box(0,.406,0,1.92,.792,.981,0x774033);
  for(const y of [.049,.64,.786])box(0,y,0,1.997,.064,1.023,brass);
  for(const s of sides){
   box(.612*s,.43,0,.124,.797,1.047,walnut);
   box(.612*s,.667,.541,.159,.203,.071,golden);
   box(.612*s,.667,.585,.082,.119,.031,ink)
  }
  ring(0,.432,.491,.136,.027,gleam,base,0,0,0,16);quartz(0,.586,.51,.078,.124,golden);
  for(const s of sides)box(.902*s,.427,.496,.092,.757,.04,brass);
  box(0,.825,0,1.69,.03,.838,0xaf7b63);
  box(0,.849,0,1.06,.03,.74,0x304655);
  for(const s of sides)box(.447*s,.876,0,.04,.041,.68,gleam);
  openBook(.046,.863,0,.95,.1)
 })
}
function velvetChair(x,z,a,c) {
 at(x,0,z,a,()=>{
  shadow(0,0,0,3.48,2.64);
  box(0,.421,0,1.596,.43,1.312,umber);
  box(0,.651,.085,1.641,.363,1.404,c);
  box(0,.524,.101,1.684,.041,1.422,golden);
  box(0,1.107,-.57,1.623,1.147,.369,c,base,0,-.139);
  orb(0,1.601,-.621,.81,.317,.175,c,flat,1);
  for(const s of sides){
   box(s*.743,.684,.061,.249,.748,1.432,c);
   cyl(s*.754,1.041,.074,.16,.16,1.496,c,base,12,PI/2);
   ring(.754*s,1.04,.837,.109,.023,golden,base,0,0,0,18);
   for(const f of sides)cyl(s*.591,.172,.47*f,.087,.1,.344,walnut,base,8)
  }
  for(let j=-1;j<=1;j++)orb(j*.33,1.325,-.412,.041,.045,.064,golden);
  box(.154,1.091,-.227,.51,.511,.193,0xf9a051,base,.23,-.332,-.28);
  box(.156,1.138,-.118,.179,.179,.033,0xffd97d,base,.23,-.332,.496)
 });
 obstacle(x,z,1,1.71);
}
function sleepRoom(api) {
 const fabrics=[[0xb24855,0x85354b,'緋莓'],[0x307779,0x1b4e68,'孔雀青'],[0x734895,0x483361,'紫丁香'],[0xc46929,0x994527,'紅茶']];
 let textile=api.get('linen',0),moonOn=api.get('dream',false),fire=api.get('coals',0);
 const velour=mat({color:fabrics[textile][0],side:T.DoubleSide}),silk=mat({color:fabrics[textile][1]});
 const night=skyPainting(true),boards=floorBoards(),rug=circularRug();
 const blues=basicMap(paint(1024,1024,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#26426d');g.addColorStop(1,'#241938');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<342;i++)compassStar(ctx,rand(0,w),rand(0,h),rand(1,6),4,'#fcd498');
  for(let i=0;i<6;i++){
   const x=rand(0,w*.8),y=rand(0,h*.8);ctx.strokeStyle='#f7bc783e';ctx.lineWidth=2;ctx.beginPath();
   for(let j=0;j<7;j++){
    const a=x+rand(0,200),b=y+rand(0,220);ctx.lineTo(a,b);
   }
   ctx.stroke()
  }
 }));
 batch('暖爐與月窗',()=>{
  box(0,-.192,0,18,.384,24,0xffffff,boards);
  box(0,11.36,0,18,.35,24,0x263249);
  box(0,11.095,0,.542,.43,24,walnut);
  disk(0,.018,-2.25,5.043,rug,-PI/2);
  for(const s of sides){
   box(8.98*s,5.655,0,.36,11.34,24,0x385274);
   box(0,5.655,s*12.18,18,11.34,.36,0x526384);
   wall(8.98*s,0,.44,24,13);wall(0,s*12.18,18.32,.54,13);
   for(let j=-11;j<=11;j++)box(8.771*s,1.015,j,.164,2.03,.968,j%2?0x713637:0x603335);
   for(let j=-8;j<=8;j++)box(j,1.015,s*11.906,.968,2.03,.157,j%2?0x713637:0x603335);
   for(const y of [.154,2.02,4.57,7.16]){
    box(8.625*s,y,0,.289,.21,24,walnut);
    box(0,y,s*11.775,17.65,.21,.304,walnut);
    box(8.462*s,y+.033,0,.043,.045,24,brass);
    box(0,y+.033,s*11.604,17.65,.045,.042,brass)
   }
   const theta=.427;
   for(const z of [-6,6])at(s*4.462,9.164,z,0,()=>plane(0,0,0,9.799,12.098,0xffffff,blues,0,PI/2),1,0,-s*theta);
   for(const z of [-11.52,-6,0,6,11.52]){
    box(8.432*s,3.584,z,.481,7.457,.436,walnut);
    beam(8.538*s,6.94,z,0,10.967,z,.26,walnut,base,8);
    beam(8.588*s,6.64,z,0,10.659,z,.064,brass);
    beam(8.336*s,4.794,z,4.304*s,8.773,z,.19,umber);
    beam(6.227*s,7.016,z,6.227*s,8.23,z,.117,brass);
    for(const h of [.483,2.89,4.659,6.88])box(8.432*s,h,z,.564,.145,.551,brass);
    if(z!==0 && Math.abs(z)<10)lamp(8.02*s,2.372,z,1.04,false);
   }
   for(const z of [-9,-3,3,9]){
    garland(s*5.63,7.86,z-3,s*5.63,7.86,z+3,1.64,20);
    const ux=s*6.682;
    if(Math.abs(z)<5){
     at(s*8.463,0,z,-s*PI/2,()=>{
      roundGlass(0,2.789,.123,.77,night);
      garland(-2.89,6.966,0,2.89,6.966,0,1.44,27,true);
      for(const f of sides){flag(f*1.608,5.673,.13,.714);foliage(f*1.169,4.057,1.13,.691,true)}
     });
     at(ux,0,z,-s*PI/2,()=>canopy({velour,silk}));
     wall(ux,z,3.727,2.993,4.047)
    }else windowDesk(s,z,night)
   }
   for(const z of [-5.13,5.16]){
    at(7.026*s,.114,z,-s*PI/2,()=>stacks(1.075,1.75,3));
    lamp(7.026*s,2.148,z,.77,false);wall(7.03*s,z,1,1.153,3.1)
   }
   for(const z of [-6,0,6]){
    garland(s*8.2,6.968,z,0,7.62,z,1.344,24);
    pendant(4.106*s,5.572,z,1.789,.76);
    glow(s*4.12,5.556,z+.236,2.42,0xff9936,.76);
   }
   trunk(4.29*s,3.02,-s*PI/2);wall(4.29*s,3.02,1.02,1.97,1.224);
   for(const z of [-1.085,1.014]){bundle(6.379*s,.02,z,.771,4);obstacle(6.379*s,z,.381,.62)}
   for(const z of [-10.584,10.605]){
    at(6.486*s,.091,z,z>0?PI:0,()=>stacks(3.297,4.923,8));wall(6.49*s,z,3.479,.91,5.492);
    foliage(6.45*s,5.326,z,.96,true);
    foliage(4.349*s,0,z*.946,1.432,true);obstacle(4.349*s,z*.946,.704,2.51)
   }
   velvetChair(s*4.626,-7.88,-.49*s,0x2e7075);
   velvetChair(s*3.564,9.767,PI+s*.569,0x944244);
   box(3.751*s,5.61,-11.411,.333,11.227,.417,umber);
   box(3.751*s,5.61,11.411,.333,11.227,.417,umber);
   beam(s*3.89,3.618,-11.06,s*8.085,7.462,-11.06,.161,walnut);
   flag(5.964*s,9.067,-11.02,1.26)
  }
  door(0,11.372,1.325);wall(0,11.419,4.994,.744,5.051);roundGlass(0,6.727,-11.296,3.296,night);
  at(0,7.312,11.501,PI,()=>roundGlass(0,0,0,2.162,night));
  for(const z of [0,5.773])pendant(0,7.385,z,3.628,1.19);
  box(0,1.573,-11.163,5.567,3.159,1.587,0x9e5a4b,stone);
  box(0,1.417,-10.315,3.871,2.239,.212,0x281528);
  box(0,1.115,-10.183,3.429,1.779,.15,0x170f1a);
  for(const s of sides){
   column(2.229*s,.211,-10.206,2.44,.302);
   lamp(s*1.953,3.273,-10.44,.818,false)
  }
  for(const [h,w,d,c] of [[.123,6.632,2.56,umber],[.249,6.221,2.464,brass],[2.71,5.449,1.57,walnut],[2.989,5.836,1.818,brass],[3.123,6.141,2.141,walnut]])
    box(0,h,-10.725,w,.195,d,c);
  box(0,.343,-9.652,4.913,.076,1.101,0x462634);
  wall(0,-10.951,6.225,2.675,3.19);
  for(let i=0;i<4;i++)beam(-1.727,.473+i*.098,-9.78+i*.05,1.727,.468+i*.083,-9.721-i*.044,.142,0x46182a,base,9);
  box(0,.71,-9.467,3.821,.09,.113,iron);
  for(let i=-5;i<=5;i++)quartz(i*.365,.604,-9.451,.065,.792,brass);
  for(const s of sides){
   tuft(3.39*s,.761,-5.062,1.033,s===1?0x97595a:0x963f53);obstacle(3.39*s,-5.062,1.015,1.11)
  }
  bundle(-1.062,3.242,-10.417,.58,4);foliage(.897,3.242,-10.34,.448,true);
 });
 api.portal(0,11.015,'campus',1.78);
 api.action({x:4.307,z:3.01,y:1.341,r:2.59,label:'翻閱織色書',run:swapLinen});
 api.action({x:-4.307,z:3.01,y:1.341,r:2.59,label:'翻閱織色書',run:swapLinen});
 function swapLinen(){
  textile=(textile+1)%fabrics.length;api.set('linen',textile);
  const [a,b,name]=fabrics[textile];velour.color.set(a);silk.color.set(b);
  for(const x of [-5.132,5.132])for(const z of [-3,3])api.burst(x,1.845,z,a);
  api.say('床幔染上了'+name+'色。')
 }
 point(-.3,5.103,2.871,0xffac55,23,15);point(0,5.72,-6.679,0x829dff,27,13);
 const flameColors=[[0xff5b0d,0xffc044,0xfff293,'橘焰'],[0x2189ff,0x64fbcd,0xe6fff2,'海焰'],[0xad42ff,0xeb6cac,0xffe8cf,'薔薇焰']];
 const dust=glints(290,0xffc86a,.21);
 const embers=glints(80,0xff8941,.19,true),coals=point(0,1.593,-8.87,0xff8c20,31,11);
 const plume=glow(0,1.451,-9.36,8.5,0xff8722,.93),flameArray=[];
 const fireMats=[0,1,2].map(i=>new T.MeshBasicMaterial({color:flameColors[fire][i]}));
 for(let i=0;i<12;i++){
  const plume=batch('爐焰',()=>{
   for(let k=0;k<3;k++){
    const r=.306-k*.074,d=1-k*.27;
    cyl(0,d*.53,k*.115,r*.028,r,d*.921,0xffffff,fireMats[k],6,0,0,.144);
    orb(0,.143,k*.115,r,.162,r,0xffffff,fireMats[k])
   }
  },scene,false);
  plume.position.set(-1.323+i*.241,.709,-9.989+rand(-.081,.079));
  flameArray.push(plume)
 }
 function tendFire(){
  const colors=flameColors[fire];fireMats.forEach((m,i)=>m.color.set(colors[i]));
  coals.color.set(colors[0]);plume.material.color.set(colors[0]);embers.dots.material.color.set(colors[1])
 }
 tendFire();
 api.action({x:0,y:1.36,z:-9.21,r:2.729,label:'添一顆魔法松果',run(){
  fire=(fire+1)%3;api.set('coals',fire);tendFire();
  api.burst(0,1.527,-9.301,flameColors[fire][1]);api.say('松果劈啪作響，'+flameColors[fire][3]+'沿著木柴竄起。')
 }});
 api.tick(t=>{
  flameArray.forEach((o,i)=>{
   o.scale.y=.799+.249*Math.cos(t*8.85+i*3.87)+.241*Math.sin(t*4.73+i*.7);
   o.rotation.z=.153*Math.sin(t*6.344+i);
  });
  coals.intensity=26+3.5*Math.sin(t*5.6)+2.2*Math.cos(t*9);
  for(let i=0;i<80;i++){
   const a=((t*(.23+(i%13)*.019)+i*.319)%1);
   embers.position.setXYZ(i,1.681*Math.cos(i*4.834+a*1.12),.69+a*2.843,-9.615+.548*a+.293*Math.sin(i))
  }
  embers.position.needsUpdate=true;
  for(let i=0;i<dust.position.count;i++)dust.position.setXYZ(i,7.64*Math.sin(i*12.976+Math.sin(.42*t)*.117),.28+6.17*((i*.632+t*.023)%1),9.611*Math.cos(i*32.787+.074*Math.sin(.58*t)));
  dust.position.needsUpdate=true
 });
 starLoom(api,moonOn);petKitten(api)
}

function starLoom(api,awakened) {
 const x=3.39,z=-5.062;
 batch('織夢儀',()=>{
  cyl(x,.871,z,.596,.756,.141,brass);
  cyl(x,1.063,z,.204,.303,.299,umber);
  cyl(x,1.227,z,.451,.261,.156,golden);
  for(const a of [-.714,.714,0])ring(x,1.986,z,.762,.027,gleam,base,a,a)
  orb(x,1.986,z,.343,.343,.343,0x8ccfff,unlit,1)
 });
 obstacle(x,z,.798,2.76);
 const core=glow(x,1.987,z+.382,2.462,0x557cff,.873);
 const blaze=glints(449,0x93e3ff,.229,true),sky=glints(236,0xda89ff,.586);
 const planets=[];
 for(let i=0;i<7;i++){
  const radius=rand(.246,.69);
  const ball=batch('夢行星',()=>{
   orb(0,0,0,radius,radius,radius,[0xffa46c,0xe163a2,0x49d3d7,0x77abf4,0xdd90ff,0xf36e59,0xffd377][i],unlit,1);
   if(i%2===0){
    ring(0,0,0,radius*1.42,.031,lightGold,unlit,1.068,.49);
    ring(0,0,0,radius*1.77,.016,lightGold,unlit,1.068,.49)
   }else for(let j=0;j<5;j++)orb(radius*Math.sin(j*1.4),radius*Math.cos(j*1.4),0,.138,.112,.114,milk)
  },scene,false);
  planets.push(ball)
 }
 let power=awakened?1:0;
 api.action({x,y:2.39,z,r:2.854,label:()=>awakened?'收起夢境':'展開織夢儀',run(){
  awakened=!awakened;api.set('dream',awakened);api.burst(x,1.976,z,0x91e9ff);
  if(awakened)api.stamp('袖珍星系');
  api.say(awakened?'抬頭看看，今晚你和七顆行星共用一間房。':'星星都睡回水晶球裡了。')
 }});
 api.tick((t,dt)=>{
  power+=clamp((awakened?1:0)-power,-dt*.99,dt*.77);
  const eased=power*power*(3-2*power);
  core.material.opacity=.65+.128*Math.sin(t*3.71)+.18*power;
  for(const obj of [...planets,blaze.dots,sky.dots])obj.visible=power>.001;
  if(power<=.001)return;
  planets.forEach((o,i)=>{
   const a=i*TAU/7+t*.163;
   o.position.set(x+(4.91*Math.sin(a)-x)*eased,1.986+(2.916+.796*Math.sin(a*3.06))*eased,z+(6.491*Math.cos(a)-z)*eased);
   o.scale.setScalar(eased);o.rotation.y=t*.39+i*.8
  });
  for(const [j,part] of [blaze,sky].entries()){
   part.dots.material.opacity=(j?.79:1)*eased;
   for(let i=0;i<part.position.count;i++){
    const f=i/(part.position.count-1),a=t*.31+f*15.35+.254*Math.cos(i*43.31);
    const w=(5.38+.74*Math.sin(i*3.097))*Math.sqrt(f);
    part.position.setXYZ(i,x+(w*Math.sin(a)-x)*eased,1.985+(.99+f*3.87+.53*Math.sin(4*a)+.33*Math.sin(i*1.333))*eased,z+(w*1.38*Math.cos(a)-z)*eased)
   }
   part.position.needsUpdate=true
  }
 })
}
function petKitten(api){
 const seat=V(-3.39,.808,-5.062),fur=0xf3c699,darkFur=0x7e4353,plum=0xc06449;
 const cat=new T.Group();scene.add(cat);cat.position.copy(seat);
 const wings=[],eyes=[];
 const body=batch('綿綿',()=>{
  orb(0,.352,-.164,.461,.416,.572,fur,flat,1);
  orb(0,.319,.167,.312,.297,.351,0xfff0ca,flat,1);
  for(const s of sides){
   orb(.248*s,.121,.318,.142,.121,.217,0xfff5cc,flat,1);
   orb(.33*s,.185,-.433,.213,.184,.274,darkFur,flat,1);
  }
  cyl(0,.535,.075,.427,.39,.129,0x29899b);
  orb(0,.426,.482,.083,.091,.064,gleam)
 },cat,false);
 const head=batch('綿綿的臉',()=>{
  orb(0,0,0,.582,.508,.492,fur,flat,1);
  orb(0,.013,-.023,.601,.513,.352,plum,flat,1);
  for(const s of sides){
   cyl(.401*s,.391,0,.025,.253,.576,plum,flat,5,0,-.34*s,-.372*s);
   cyl(.395*s,.426,.11,.023,.152,.367,0xe97978,flat,5,0,-.34*s,-.372*s);
   orb(.368*s,-.108,.326,.102,.051,.027,0xf2988a);
   orb(.082*s,-.187,.415,.14,.099,.079,0xfff5d9,flat,1);
   for(let j=0;j<2;j++)beam(.242*s,-.17-j*.039,.41,.595*s,-.123-j*.118,.47,.014,0xfffbdb,base,5)
  }
  orb(0,-.128,.501,.065,.041,.043,0x502a3e);
  quartz(0,.236,.447,.053,.17,0xfff394,unlit);
 },cat,false);
 head.position.set(0,.871,.211);
 for(const s of sides){
  const e=batch('貓眼',()=>{
   orb(0,0,0,.088,.111,.071,0x29172c,flat,1);
   orb(-.014,.04,.062,.032,.034,.022,0xfffdeb,unlit)
  },head,false);
  e.position.set(.212*s,.008,.423);eyes.push(e);
  const wing=batch('羽翼',()=>{
   for(let i=0;i<4;i++){
    const l=.734-.064*i;
    beam(0,.023,0,s*l,.578-.179*i,-.196,.146,i%2?milk:0xffefcd,flat,8,.017)
   }
   orb(.072*s,.065,0,.244,.177,.144,gleam,flat,1)
  },cat,false);
  wing.position.set(s*.376,.507,-.247);wings.push([wing,s])
 }
 const tail=batch('貓尾',()=>{
  for(let i=0;i<12;i++)orb(-.799*Math.sin(i*.142),.137+.44*(1-Math.cos(i*.149)),-.14*Math.sin(i*.145),.156,.148,.143,i<8?(i%4<2?plum:darkFur):milk)
 },cat,false);
 tail.position.set(-.046,.068,-.426);
 let airborne=false,progress=0;
 api.action({x:seat.x,y:1.94,z:seat.z,r:2.781,label:()=>airborne?'讓綿綿回去打盹':'摸摸翼貓綿綿',run(){
  airborne=!airborne;api.burst(...cat.position.toArray(),0xffbc9f);
  api.say(airborne?'綿綿伸了個懶腰，決定陪你逛宿舍。':'綿綿飛回軟墊上，尾巴輕輕晃了兩下。')
 }});
 api.tick((t,dt,p)=>{
  progress+=clamp((airborne?1:0)-progress,-dt*.932,dt*1.067);
  const f=progress**2*(3-2*progress);
  const a=Math.atan2(p.x-seat.x,p.z-seat.z);
  const target=V(clamp(p.x-1.342,-4.76,4.1),2.061+.213*Math.sin(t*2.311),clamp(p.z-.905,-8.35,8.855));
  cat.position.lerp(target,1-Math.exp(-dt*5));cat.position.lerp(seat,1-f);
  cat.rotation.y=f*.604+.122*Math.sin(t*1.914)+clamp(a,-1.5,1.5)*(1-f);
  head.rotation.x=.073*Math.sin(t*1.91);head.rotation.z=.139*Math.sin(t*1.24);
  head.position.y=.869+.025*Math.sin(t*2.73);
  tail.rotation.z=-.291-.293*Math.cos(t*2.471);
  for(const e of eyes)e.scale.y=Math.max(.068,Math.min(1,(t%4.1)*16));
  for(const [w,s] of wings)w.rotation.z=s*(.142+.125*Math.sin(t*2.73)+f*.679*Math.sin(t*14.12));
  body.scale.y=1+.049*Math.sin(t*2.73)
 })
}
registerZone({
 id:'dorm',name:'星絨宿舍',spawn:[0,4.333,0,-.027],paths:[[0,0,17.6,23.6]],outdoor:false,
 fog:[0x693e52,.012],light:[0xffece4,1.876,0xceadce,0xffd386,1.08],build:sleepRoom
});

// Solstice refectory. A conservatory grows out of a carved limestone cloister.
const jade=0x246261,darkJade=0x124449,claret=0xa92b43,ginger=0xd48234;
function stainedPane(x,z,w,top,a,glass) {
 at(x,0,z,a,()=>{
  box(0,top/2+.794,0,w+.246,top+.132,.203,darkJade);
  plane(0,top/2+.789,.12,w,top,0xffffff,glass);
  for(let i=-2;i<=2;i++){
   box(w*.194*i,top*.5+.796,.194,.087,top,.11,darkJade);
   beam(w*.19*i,top+.789,.182,0,top*.737,.18,.048,brass)
  }
  for(let j=0;j<4;j++)box(0,(j+.95)*top/4+.79,.214,w,.109,.103,darkJade);
  for(const s of sides){
   box(s*(w*.48),top*.5+.738,.191,.12,top+.217,.096,brass);
   beam(w*.463*s,top*.753,.197,0,top+.521,.197,.097,jade);
   ring(s*w*.27,top*.753,.235,w*.162,.065,brass,base,0,0,0,24)
  }
  box(0,.823,.18,w+.382,.217,.716,stoneTrim);
  ring(0,top*.856,.264,.643,.077,brass,base,0,0,0,24)
 })
}
function vault(z,rich){
 for(let i=0;i<32;i++){
  const a=i*PI/32,b=(i+1)*PI/32;
  const x=12.744*Math.cos(a),y=8.456+7.88*Math.sin(a),u=12.744*Math.cos(b),v=8.456+7.88*Math.sin(b);
  beam(x,y,z,u,v,z,.27,darkJade,base,8);
  beam(x,y-.247,z,u,v-.247,z,.087,gleam);
  beam(x*.75,y-.22,z,u*.75,v-.22,z,.19,jade)
 }
 for(const s of sides){
  column(9.591*s,0,z,8.234,.476);obstacle(9.591*s,z,.638,9);
  for(const y of [.46,7.423,8.471])cyl(9.591*s,y,z,.688,.688,.248,brass,base,12);
  beam(9.584*s,6.185,z,s*5.695,13.893,z,.156,jade);
  beam(9.584*s,7.793,z,s*6.396,11.869,z,.168,brass);
  ring(s*8.147,10.496,z,.531,.113,jade,base,0,0,0,22);
  if(rich) {
   garland(0,12.693,z,9.581*s,7.627,z,2.36,36);
   for(let i=0;i<8;i++){
    const f=(i+.5)/8,x=f*s*9.581,y=12.693-f*5.066-9.44*f*(1-f);
    at(x,y,z,0,()=>{
     face([[-.51,0],[.51,0],[.344,-.854],[0,-1.247],[-.394,-.816]],0,i%3===1?0xfbc154:i%3===0?claret:jade,dark);
     box(0,-.634,0,.288,.289,.04,milk,base,0,0,.785);
     box(0,-.634,0,.157,.161,.051,golden,base,0,0,.785)
    },1,0,-s*Math.atan((14.5-18.88*f)/9.581))
   }
  }
 }
}
function conservatory(){
 const windows=skyPainting(false);
 const clouds=basicMap(paint(512,512,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#4f98aa');g.addColorStop(.5,'#607fb3');g.addColorStop(1,'#4f98aa');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<63;i++){ctx.fillStyle='#ffe2a433';ctx.beginPath();ctx.ellipse(rand(0,512),rand(0,512),rand(15,51),rand(1,7),-.488,0,TAU);ctx.fill()}
 }),{side:T.DoubleSide});
 for(let i=0;i<24;i++){
  const a=i*PI/24,d=(i+1)*PI/24;
  const x=13.04*Math.cos(a),y=8.542+8.164*Math.sin(a),u=13.04*Math.cos(d),v=8.542+8.164*Math.sin(d);
  beam(x,y,20.25,x,y,-20.25,.104,jade,base,8);
  at((x+u)/2,(y+v)/2,0,0,()=>plane(0,0,0,Math.hypot(u-x,v-y)+.042,40.85,0xffffff,clouds,0,PI/2),1,0,Math.atan2(v-y,u-x))
 }
 box(0,-.265,0,26,.53,40,0xf2debd,floor);
 for(const s of sides){
  box(13.2*s,4.251,0,.476,8.784,40.64,0x9eb4ab,stone);
  box(0,8.38,20.28*s,26.4,16.88,.697,0x82a299,stone);
  wall(s*13,0,1.13,40.64,12);wall(0,20*s,26.7,1.067,16);
  for(let j=0;j<6;j++){
   const z=(j-2.5)*6.44;
   stainedPane(12.794*s,z,5.876,7.197,-s*PI/2,windows);
   at(s*9.603,0,z,-s*PI/2,()=>{
    arch(0,.308,0,3.224,6.536,.207,jade);arch(0,.308,0,3.119,6.283,.079,brass);
    garland(-3.22,7.452,0,3.22,7.452,0,1.863,25,true)
   });
   for(const z2 of [z-1.3,z+1.3])foliage(12.028*s,0,z2,1.035,true);
   wall(12.074*s,z,1.187,4.146,1.735)
  }
  for(const z of [-19.32,-12.88,-6.44,0,6.44,12.88,19.32]){
   box(12.864*s,4.21,z,.496,8.631,.421,darkJade);
   lamp(8.923*s,3.301,z,.974,false)
  }
  for(const side of sides){
   stainedPane(6.42*s,18.998*side,4.733,9.64,side>0?PI:0,windows);
   for(const x of [3.657,9.226]){
    column(s*x,0,side*18.985,10.837,.398);obstacle(s*x,18.985*side,.426,10.868)
   }
   foliage(s*10.841,0,side*17.939,1.868,true);obstacle(s*10.841,side*17.939,.942,3.332);
  }
  at(0,10.177,19.561*s,s>0?PI:0,()=>roundGlass(0,0,0,3.71,windows));
  for(const x of [2.067,2.222,7.929]){
   box(x*s,.012,0,.042,.023,39.4,brass);
   box(x*s-.094*s,.009,0,.114,.019,39.4,jade)
  }
  for(let j=-9;j<=9;j++){
   box(2.123*s,.032,j*2,.296,.024,.296,golden,base,PI/4);
   box(2.123*s,.051,j*2,.154,.019,.154,darkJade,base,PI/4);
  }
 }
 for(let i=-3;i<=3;i++)vault(i*6.44,i%2===0);
 for(let j=-3;j<=3;j++)box(j*3.605,.008,-15.412,3.568,.011,.17,brass);
 door(0,19.183,1.645);wall(0,19.203,5.765,1.002,5.472);
 at(0,0,-19.148,0,()=>door(0,0,1.393,0));wall(0,-19.241,5.019,.875,4.726);
 for(let i=-4;i<=4;i++)if(Math.abs(i)>1)box(i*2.27,.011,15.411,2.26,.01,.18,brass)
}
function cake(x,y,z,s,flavor){
 at(x,y,z,0,()=>{
  for(let layer=0;layer<3;layer++){
   const h=.396*layer,r=.553-layer*.127;
   cyl(0,h+.221,0,r,r,.396,flavor,base,22);
   cyl(0,h+.41,0,r+.021,r+.021,.065,milk,base,22);
   for(let k=0;k<10;k++){
    const a=TAU*k/10;
    orb(r*Math.cos(a),h+.369,r*Math.sin(a),.063,.09,.063,milk);
    if(k%2===1)orb((r-.048)*Math.cos(a),h+.466,(r-.048)*Math.sin(a),.068,.085,.068,0xe0313d)
   }
  }
  quartz(0,1.451,0,.135,.434,golden);orb(0,1.42,0,.193,.053,.061,gleam)
 },s)
}
function platter(x,z,kind){
 at(x,1.156,z,0,()=>{
  shadow(0,.018,0,1.554,1.556);cyl(0,.012,0,.491,.413,.053,milk,base,14);
  cyl(0,.044,0,.498,.492,.019,brass,base,14);
  if(kind===0){
   for(let j=0;j<3;j++){
    at(0,j<2?.227:.48,j===0?-.16:j===1?.16:0,j===2?.646:0,()=>{
     orb(0,0,0,.392,.179,.184,j===0?0xd78936:0xdf9248,flat,1);
     for(let k=-1;k<=1;k++)orb(k*.147,k?.159:.173,0,.029,.022,.108,milk,flat,0,-.336)
    })
   }
  }else if(kind===1){
   for(let i=0;i<12;i++){
    const r=i<7?.297:.178,h=i<7?.197:.413;
    orb(r*Math.cos(TAU*i/(i<7?7:5)),h,r*Math.sin(TAU*i/(i<7?7:5)),.155,.153,.155,pick([0xe45434,0xff9430,0xadd15c]),flat,1)
   }
   orb(0,.587,0,.154,.154,.154,0xd03944,flat,1);orb(.073,.756,0,.097,.069,.035,leaf)
  }else if(kind===2){
   cyl(0,.129,0,.41,.384,.117,0xac5b37,base,16);
   cyl(0,.195,0,.423,.416,.088,0xf8bc5c,base,16);
   for(let i=-2;i<=2;i++){
    const span=Math.sqrt(.158-i*i*.019);
    for(const s of [0,1])box(i*.131*s,.243+.023*s,i*.131*(1-s),s?.057:span*2,.041,s?span*2:.059,milk)
   }
  }else cake(0,.056,0,.826,pick([0xd45d62,0xd18540,0x8b4e45]))
 })
}
function banquetTable(x,z,idx) {
 const w=2.759,d=6.548;
 shadow(x,.014,z,5.998,9.639);
 for(const s of sides)for(const q of sides){
  const u=x+1.128*s,v=z+q*2.75;
  cyl(u,.568,v,.112,.177,1.122,walnut,base,10);
  cyl(u,.119,v,.199,.199,.076,brass,base,10)
 }
 box(x,1.032,z,w,.183,d,umber);
 box(x,1.142,z,w+.036,.033,d+.029,0xfbf1cc);
 box(x,1.163,z,1.011,.017,d+.114,idx%2?jade:claret);
 for(const s of sides){
  box(x,1.004,z+s*(d*.5+.031),w+.034,.183,.043,milk);
  box(x,1.057,z+s*(d*.5+.061),1.013,.245,.039,idx%2?jade:claret);
  box(x+s*.461,1.178,z,.028,.015,d,gleam);
  box(x+s*(w*.5+.021),.931,z,.041,.42,d+.05,milk);
  box(x+s*(w*.5+.048),.773,z,.036,.086,d+.054,brass);
  for(let j=0;j<4;j++){
   const u=x+.992*s,v=z+(j-1.5)*1.52;
   shadow(u,1.153,v,.981,.943);
   cyl(u,1.187,v,.328,.244,.041,golden,base,16);
   cyl(u,1.215,v,.311,.285,.021,0xfff6e3,base,16);
   box(u,1.238,v,.24,.038,.128,j%2?claret:jade,base,.211);
   for(const f of sides)box(u,1.198,v+.381*f,.395,.03,.039,brass);
   const gx=u-s*.273,gz=v+.432;
   cyl(gx,1.251,gz,.019,.039,.191,brass,base,6);
   cyl(gx,1.401,gz,.102,.042,.204,gleam,base,9);
   cyl(gx,1.508,gz,.086,.096,.008,claret,base,9);
   const sx=x+1.958*s;
   tuft(sx,.618,v,.452,idx%2?jade:claret);obstacle(sx,v,.42,.761)
  }
 }
 wall(x,z,w,d,1.696);
 for(let j=0;j<5;j++){
  if(j===2){
   lamp(x,1.227,z,.968,false);pool(x,1.161,z,3.524,0xffbd63)
  }else platter(x,z+(j-2)*1.259,j===4?3:(j+idx)%3)
 }
}
function crown(x,z) {
 const y=5.09;beam(x,14.76,z,x,y+.357,z,.052,brass);
 for(const [h,r] of [[y,1.716],[y+.962,1.092]]){
  ring(x,h,z,r,.094,brass,base,PI/2,0,0,32);
  ring(x,h+.098,z,r,.039,gleam,unlit,PI/2);
  ring(x,h-.109,z,r,.058,jade,base,PI/2);
  for(let j=0;j<12;j++){
   const a=j*TAU/12,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
   if(j%3===1){beam(px,h,pz,x,y+3.53,z,.031,brass);beam(px,h,pz,x,y-.334,z,.052,jade)}
   cyl(px,h+.379,pz,.104,.104,.622,milk,base,7);
   quartz(px,h+.841,pz,.086,.335,0xffcb60,unlit);
   if(j%2)quartz(px,h-.321,pz,.083,.394,milk,unlit)
  }
 }
 pendant(x,4.57,z,.492,1.124);glow(x,4.412,z+.368,4.62,0xffab45,.867)
}

function solsticeTree(api) {
 const z0=-9.921;
 const seasons=[
  ['金杏',0xe97825,0xffb338,0xffe273,0xff6a33],
  ['桃櫻',0xb63367,0xf97991,0xffc4ab,0xf86da3],
  ['霜梨',0x3890ac,0x72ddd6,0xddffff,0x64d6ff],
  ['青梅',0x2c7656,0x68ad53,0xc4ec60,0x9ff780]
 ];
 let season=api.get('harvest',0),rush=0;
 const leafy=[0,1,2].map(i=>mat({color:seasons[season][i+1],flatShading:true}));
 const fruit=new T.MeshBasicMaterial({color:seasons[season][4]});
 batch('四季果樹',()=>{
  shadow(0,.011,z0,9.882);
  cyl(0,.093,z0,3.84,3.942,.167,jade,base,32);
  cyl(0,.21,z0,3.518,3.672,.181,brass,base,32);
  cyl(0,.498,z0,3.124,3.287,.537,stoneTrim,base,28);
  cyl(0,.832,z0,3.312,3.298,.149,golden,base,28);
  cyl(0,.901,z0,3.174,3.064,.051,leaf,base,28);
  obstacle(0,z0,3.411,1.273);obstacle(0,z0,1.291,8);
  const branch=(x,y,z,u,v,w,r,q)=>beam(x,y,z+z0,u,v,w+z0,r,0x783e35,flat,9,q);
  branch(0,.489,0,-.302,3.321,.288,1.198,.788);
  branch(-.302,3.293,.288,.389,5.603,.178,.838,.682);
  branch(.389,5.493,.178,-.213,8.832,0,.679,.346);
  for(let j=0;j<17;j++){
   const a=j*TAU/17,c=Math.cos(a),s=Math.sin(a);
   const size=rand(3.978,6.384),h=rand(6.744,9.762);
   const start=j%2?3.002:5.153;
   branch(.178,start,.187,c*size*.457,start+1.19,s*size*.457,.412,.263);
   branch(c*size*.457,start+1.19,s*size*.457,c*size*.718,h-.816,s*size*.718,.279,.159);
   branch(c*size*.718,h-.816,s*size*.718,c*size,h,s*size,.186,.084);
   branch(c*.287,2.026,s*.287,c*2.214,.642,s*2.214,.597,.194);
   if(j%2===0){
    const x=c*size*.746,z=z0+s*size*.746,y=h-rand(1.791,3.238);
    pendant(x,y,z,h-y,.783);glow(x,y,z+.221,2.643,0xffb95f,.661)
   }
   for(let k=0;k<33;k++){
    const x=c*size+rand(-1.372,1.372),z=z0+s*size+rand(-1.391,1.391),l=rand(.473,1.172);
    const level=Math.floor(k/11),y=h+level*.697+rand(-.626,.623);
    orb(x,y,z,l*1.309,l*.85,l*1.062,0xffffff,leafy[level],0,k);
    if(k%2===0){
     const fx=x+rand(-l*.67,l*.67),fz=z+rand(-l*.67,l*.67);
     orb(fx,y-l*.891,fz,.146,.181,.146,0xffffff,fruit)
    }
   }
   for(let k=0;k<4;k++){
    const b=a+k*.095,x=2.76*Math.cos(b),z=z0+2.76*Math.sin(b);
    orb(x,1.106,z,.384,.359,.367,pick([leaf,0x205f54,0x669746]),flat,0,b);
    for(let l=0;l<3;l++)orb(x+rand(-.184,.183),1.339+rand(-.093,.177),z+rand(-.21,.214),.129,.123,.109,0xffffff,leafy[2],0,l)
   }
  }
  for(let i=0;i<49;i++){
   const a=i*.276,x=.991*Math.cos(a),z=z0+1.051*Math.sin(a);
   orb(x,i*.093+1.245,z,.087,.083,.087,0xffce6e,unlit)
  }
  for(let j=0;j<64;j++){
   const a=rand(0,TAU),r=rand(.28,3.71),l=rand(.793,1.648);
   orb(Math.cos(a)*r,11.524+rand(-.976,.973)-r*.348,z0+r*Math.sin(a),l*1.368,l*.841,l,0xffffff,leafy[j%3],0,a)
  }
  for(let j=0;j<8;j++)at(0,0,z0,j*TAU/8,()=>{
   box(0,.555,3.204,.313,.311,.087,brass,base,0,0,PI/4);
   box(0,.555,3.262,.186,.186,.073,jade,base,0,0,PI/4)
  })
 });
 const spill=point(0,5.01,z0+2,0xffbc5e,40,15);
 const seeds=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:seasons[season][3]}),268);
 seeds.frustumCulled=false;scene.add(seeds);
 const stars=glints(154,0xffed9b,.186,true);
 api.action({x:0,y:1.568,z:z0+3.546,r:3.164,label:()=>'催開'+seasons[(season+1)%seasons.length][0]+'花',run(){
  season=(season+1)%seasons.length;api.set('harvest',season);rush=1;
  api.stamp('四季花雨');api.burst(0,1.867,z0+3.581,seasons[season][2]);api.say('長桌上空飄起了'+seasons[season][0]+'花雨。'+recipeHint(api))
 }});
 let t0=0;
 const palette=seasons.map(arr=>arr.map((v,i)=>i?new T.Color(v):null));
 api.tick((t,dt)=>{
  const next=palette[season],f=1-Math.exp(-dt*2.31);
  for(let k=0;k<3;k++)leafy[k].color.lerp(next[k+1],f);
  seeds.material.color.lerp(next[3],f);fruit.color.lerp(next[4],f);
  spill.color.lerp(next[3],f);
  rush=Math.max(0,rush-dt*.113);t0+=dt*(1+1.983*rush);
  for(let i=0;i<seeds.count;i++){
   const a=i*3.4217+t0*.169,v=(i*.143791+t0*(.082+(i%13)*.00379))%1;
   const r=(3.469+(i%23)*.181);
   const y=9.921*(1-v),x=r*Math.sin(a),z=z0+r*Math.cos(a)+v*(4.202+12.718*rush*(i%5)*.253);
   seeds.setMatrixAt(i,matrix(x,y,z,.078,.023,.136,a*7,a*5,a*13));
   if(i<stars.position.count)stars.position.setXYZ(i,x+.384,y+.216,z+.328)
  }
  seeds.instanceMatrix.needsUpdate=true;stars.position.needsUpdate=true
 })
}
function trolleys(api) {
 const cart=3.141,z=11.532,red=0xd94938;
 batch('上菜車',()=>{
  for(const s of sides){
   const x=s*cart;
   shadow(x,.012,z,2.793,2.741);
   for(const d of sides)for(const f of sides){
    const u=x+.495*d,v=z+.447*f;
    beam(u,.137,v,u,1.192,v,.055,brass);
    cyl(u,.154,v,.146,.153,.078,walnut,base,10,PI/2);
    orb(u,1.223,v,.071,.087,.071,gleam)
   }
   box(x,.336,z,1.113,.093,.966,umber);box(x,1.089,z,1.124,.174,1.032,umber);
   box(x,1.129,z,1.131,.039,1.054,gleam);box(x,1.178,z,1.091,.054,.941,milk);
   for(let j=-1;j<=1;j++){
    const a=x+.293*j;
    cyl(a,.572,z,.091,.118,.399,pick([claret,jade,0x4c406d]));
    cyl(a,.801,z,.052,.095,.081,golden);
    cyl(a,.913,z,.046,.046,.161,jade)
   }
   wall(x,z,1.15,1.106,2.393)
  }
  cyl(-cart,1.251,z,.468,.465,.106,brass,base,24);
  cyl(-cart,1.339,z,.426,.421,.139,red,base,24);
  orb(-cart,1.41,z,.411,.361,.411,gleam,flat,1);
  cyl(-cart,1.723,z,.053,.082,.212,brass);
  cyl(-cart,1.863,z,.139,.131,.102,red);
  ring(-cart,1.578,z,.359,.023,golden,base,PI/2);
  cyl(cart,1.281,z,.381,.416,.141,brass,base,20);
  cyl(cart,1.416,z,.098,.208,.224,stoneTrim);
  for(const [h,r] of [[1.624,.618],[2.073,.387],[2.467,.207]]){
   cyl(cart,h,z,r,r*.38,.191,golden,base,18);
   cyl(cart,h+.089,z,r+.016,r,.064,brass,base,18);
   cyl(cart,h+.163,z,.061,.097,.333,gleam)
  }
 });
 const fizz=glints(128,0xff7bc1,.269),treats=[];
 let syrup=api.get('syrup',0),served=false,progress=0;
 const flavors=[['覆盆子',0xff5b86],['薄荷',0x4effe4],['焦糖',0xffbe42],['紫莓',0xaf81ff]];
 const drink=new T.MeshBasicMaterial({color:flavors[syrup][1]});
 batch('汽水泉',()=>{
  for(const [h,r] of [[1.624,.618],[2.073,.387],[2.467,.207]]){
   cyl(cart,h+.131,z,r*.96,r,.017,0xffffff,drink,18);
   if(r>.4)continue;
   for(let i=0;i<7;i++){
    const a=i*TAU/7;
    for(let j=0;j<5;j++){
     const u=j/5,v=(j+1)/5,A=r+.206*u,B=r+.206*v;
     beam(cart+A*Math.cos(a),h+.131-u*u*.428,z+A*Math.sin(a),cart+B*Math.cos(a),h+.131-v*v*.428,z+B*Math.sin(a),.018,0xffffff,drink,5)
    }
   }
  }
  orb(cart,2.772,z,.162,.162,.162,0xffffff,drink,1)
 });
 const scent=glow(cart,2.566,z+.013,2.614,flavors[syrup][1],.68);
 for(let i=0;i<9;i++){
  const cream=[0xffca9a,0xff9665,0x85dfb6,0xf383a9][i%4];
  const puff=batch('點心精靈',()=>{
   cyl(0,-.149,0,.316,.218,.248,cream,flat,12);
   orb(0,.018,0,.361,.231,.35,0xe58b42,flat,1);
   for(let j=0;j<3;j++)orb(0,.168+j*.065,0,.333-j*.062,.164,.324-j*.052,milk,flat,1);
   orb(0,.477,0,.125,.119,.118,red,flat,1);
   for(const s of sides){
    orb(s*.129,.046,.313,.046,.067,.054,ink);
    orb(s*.128,.064,.361,.013,.018,.016,0xffffff,unlit);
    orb(s*.203,-.002,.263,.037,.026,.037,0xff7976)
   }
  },scene,false);
  const wings=sides.map(s=>{
   const w=batch('糖羽',()=>{
    for(let j=0;j<3;j++)beam(0,0,0,s*(.383-j*.083),.288-.145*j,-.068,.092,0xffefbc,flat,7,.019)
   },puff,false);
   w.position.set(s*.274,.051,0);return w
  });
  treats.push({puff,wings})
 }
 api.action({x:-cart,y:2.224,z,r:2.64,label:()=>served?'讓點心精靈回去':'按下送餐鈴',run(){
  served=!served;api.burst(-cart,1.754,z,0xffb550);
  api.say(served?'九位點心精靈拎著奶油裙襬出發了。':'點心精靈飛回了廚房。')
 }});
 api.action({x:cart,y:2.966,z,r:2.64,label:()=>'調製'+flavors[(syrup+1)%flavors.length][0]+'汽水',run(){
  syrup=(syrup+1)%flavors.length;api.set('syrup',syrup);
  const [name,color]=flavors[syrup];scent.material.color.set(color);api.burst(cart,2.61,z,color);
  api.say('空氣裡都是'+name+'汽水的甜味。'+recipeHint(api))
 }});
 api.tick((t,dt,p)=>{
  progress+=clamp((served?1:0)-progress,-dt*.574,dt*.384);
  treats.forEach(({puff:o,wings},i)=>{
   const v=clamp(progress*1.839-.1*i,0,1),f=v*v*(3-2*v);
   o.visible=f>.001;if(!o.visible)return;
   const a=t*.509+i*TAU/9;
   const x=Math.sin(a)*2.967;
   wings.forEach((w,j)=>w.rotation.z=sides[j]*.61*Math.cos(t*16+i));
   o.scale.setScalar(Math.min(1,f*2.779));
   o.position.set(-cart+(x+cart)*f,1.697+(1.567+.576*Math.cos(t*2.208+i))*f+1.866*Math.sin(f*PI),z+(4.95+6.221*Math.cos(a)-z)*f);
   o.rotation.z=.167*Math.sin(t*4.266+i);o.rotation.y=Math.atan2(p.x-o.position.x,p.z-o.position.z)
  });
  drink.color.set(flavors[syrup][1]);fizz.dots.material.color.copy(drink.color);
  for(let i=0;i<128;i++){
   const v=(i*.6587+t*(.299+(i%7)*.03))%1;
   fizz.position.setXYZ(i,cart+v*.752*Math.sin(i+t*.734),2.634+v*2.958,z+v*.58*Math.cos(i*120+t))
  }
  fizz.position.needsUpdate=true
 });
}

// A hidden order from the pastry chef. Both ingredients already have a purpose on
// their own; the sign is a clue, and the recipe does not lock any travel routes.
function recipeHint(api){
 if(api.get('recipe',0)!==1)return '';
 if(api.get('harvest',0)!==1)return '糖霜熊想要桃櫻花。';
 if(api.get('syrup',0)!==1)return '再調一杯薄荷汽水吧。';
 return '材料齊了，去果樹後面找糖霜熊。'
}
function pastryBear(x,z,api){
 const cocoa=0x995436,bun=0xd58c52,chalk=0xffe6be;
 const bear=batch('糖霜熊',()=>{
  orb(0,.426,0,.449,.466,.344,chalk,flat,1);
  for(let i=0;i<3;i++)for(const s of sides)orb(.106*s,.202+i*.144,.322,.029,.029,.026,ink);
  for(const s of sides){
   orb(s*.229,.102,.153,.166,.123,.203,cocoa,flat,1);
   orb(s*.393,.465,0,.158,.281,.164,cocoa,flat,1);
  }
  cyl(0,.728,0,.391,.371,.152,claret);
  quartz(0,.562,.394,.089,.422,claret)
 },scene,false);bear.position.set(x,1.362,z);
 const head=batch('糖霜熊的廚師帽',()=>{
  orb(0,0,0,.614,.513,.504,bun,flat,1);
  orb(0,-.159,.438,.237,.169,.124,chalk,flat,1);
  orb(0,-.107,.539,.112,.061,.052,ink,flat,1);
  for(const s of sides){
   orb(.416*s,.312,-.051,.184,.191,.163,cocoa,flat,1);
   orb(.45*s,.327,.04,.118,.124,.104,0xea8960,flat,1);
   orb(.247*s,.018,.434,.052,.073,.045,ink,flat,1);
   orb(.251*s,.047,.468,.013,.016,.013,0xffffff,unlit);
   orb(.358*s,-.105,.365,.079,.034,.022,0xef8055)
  }
  cyl(0,.499,-.054,.366,.294,.311,0xfff4d8,base,12);
  cyl(0,.403,-.054,.338,.324,.066,claret);
  for(let i=-1;i<=1;i++)orb(.257*i,.749-Math.abs(i)*.074,-.02,.268,.247,.297,0xfff6d8,flat,1)
 },bear,false);head.position.set(0,1.048,.091);
 api.tick((t,dt,p)=>{
  head.rotation.set(.092*Math.cos(t*2.6),clamp(Math.atan2(p.x-x,p.z-z),-.845,.845),.114*Math.sin(t*1.383));
  bear.scale.y=1+.036*Math.sin(t*3.614);
 })
}
function bakery(api){
 const x=-6.51,z=-16.623;
 let stage=api.get('recipe',0),rise=stage===2?1:0;
 const sign=basicMap(paint(768,314,(ctx,w,h)=>{
  ctx.fillStyle='#184947';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e8b65c';ctx.lineWidth=4;ctx.strokeRect(13,13,w-26,h-26);
  ctx.fillStyle='#ffedae';ctx.textAlign='center';ctx.font='bold 64px "Microsoft JhengHei"';ctx.fillText('糖霜熊的祕方',w/2,98);
  ctx.font='bold 49px "Microsoft JhengHei"';ctx.fillStyle='#ffb9b8';ctx.fillText('桃櫻花 ＋ 薄荷汽水',w/2,208);
  for(const s of sides)compassStar(ctx,w/2+s*271,74,31,4,'#ffeaa5');
  for(let i=-4;i<=4;i++)compassStar(ctx,w/2+i*49,261,i?9:22,4,'#ffeaa5')
 }));
 batch('糖霜熊的祕方',()=>{
  shadow(x,.009,z,7.493,3.341);
  box(x,.665,z,4.372,1.281,1.623,jade);
  for(const s of sides){
   box(x+1.015*s,.672,z+.829,1.843,.918,.096,brass);
   box(x+1.015*s,.672,z+.891,1.662,.759,.057,darkJade);
   box(x+1.015*s,.672,z+.921,.27,.29,.093,gleam,base,0,0,PI/4);
   cyl(x+2.073*s,2.892,z-.663,.083,.104,5.488,brass);
   quartz(x+2.073*s,5.786,z-.663,.147,.588,golden);
   lamp(x+2.09*s,1.438,z+.4,.687,false)
  }
  for(const y of [.16,1.274])box(x,y,z,4.571,.147,1.891,brass);
  box(x,1.311,z,4.653,.111,1.926,milk);
  box(x,4.907,z-.613,4.318,1.782,.182,golden);
  plane(x,4.907,z-.493,4.142,1.701,0xffffff,sign);
  for(let i=0;i<13;i++){
   const u=(i-6)*.344,c=i%2?claret:milk;
   box(x+u,5.922,z-.179,.343,.082,1.647,c,base,0,.33);
   orb(x+u,5.639,z+.619,.216,.188,.093,c,flat,1)
  }
  wall(x,z,4.705,1.966,5.797);
  cyl(x+.867,1.465,z,.676,.531,.16,brass);
  cyl(x+.867,1.568,z,.699,.704,.066,0xfff3d2);
  for(let i=-1;i<=1;i++)orb(x+.867+i*.282,1.678,z+.282,.142,.098,.148,0xcf5a48,flat,1);
  // A matching reading nook in the opposite bay.
  for(const s of sides)velvetChair(-x+s*1.543,z,-s*.584,jade);
  tuft(-x,.755,z+.428,.708,claret);obstacle(-x,z+.428,.743,.986);
  openBook(-x,.801,z+.58,1.21,-.153);
  foliage(-x,0,z-1.386,1.473,true);obstacle(-x,z-1.386,.681,2.054)
 });
 pastryBear(x-.967,z+.085,api);
 const winner=batch('春釀千層塔',()=>{
  cake(0,0,0,1.062,0xf47890);
  ring(0,1.658,0,.464,.025,0xffdb96,unlit,PI/2);
  for(let i=0;i<5;i++)at(0,0,0,TAU*i/5,()=>{
   for(let j=-1;j<=1;j++)cyl(0,.885+.219*Math.sin(i*3.1)+j*.055,.886,.144,.146,.064,j?0x59dbba:milk,base,12)
  })
 },scene,false);
 const glowBits=glints(36,0xffeb90,.106,true);
 api.tick((t,dt)=>{
  if(stage===2)rise=Math.min(1,rise+dt*.614);
  winner.visible=glowBits.dots.visible=rise>0;if(!rise)return;
  const h=rise*rise*(3-2*rise);
  winner.position.set(x+.867,1.714+h*(.253+.103*Math.sin(t*1.612)),z+.125);
  winner.rotation.y=t*.681;winner.scale.setScalar(h);
  for(let i=0;i<36;i++){
   const a=i*2.399+t;
   glowBits.position.setXYZ(i,x+.867+h*.936*Math.cos(a),1.655+h*2.041*((i*.077+t*.29)%1),z+.125+h*.936*Math.sin(a))
  }
  glowBits.position.needsUpdate=true
 });
 api.action({x:x-.872,y:2.866,z:z+1.158,r:3.971,label:()=>stage===2?'品嚐春釀千層塔':'和糖霜熊說話',run(){
  if(stage===2){
   api.burst(x+.867,2.912,z+.295,0x81ebcc);api.say('千層塔在舌尖化開，像春天裡的一陣涼風。')
  }else if(api.get('harvest',0)===1&&api.get('syrup',0)===1){
   stage=2;api.set('recipe',stage);api.burst(x+.867,1.973,z,0xffd276);api.say('糖霜熊捧出一座春釀千層塔，第一口留給你。')
  }else{
   stage=1;api.set('recipe',stage);
   api.say('讓果樹開出桃櫻花，把餐車的汽水調成薄荷，再回來找糖霜熊。',6200)
  }
 }})
}
function feast(api){
 batch('花果長廊',conservatory);
 batch('琥珀長桌',()=>{
  for(const s of sides)for(const z of [7.137,-.722]){
   const idx=(s<0?0:2)+(z<0?0:1);
   banquetTable(5.287*s,z,idx);crown(5.287*s,z)
  }
 });
 point(-4.819,4.087,5.038,0xffa15c,27,17);point(4.635,4.364,4.46,0xffad5b,23,17);
 api.portal(0,18.661,'campus',2.093);api.portal(0,-18.516,'dorm',2.213);
 solsticeTree(api);trolleys(api);bakery(api)
}
registerZone({
 id:'feast',name:'燭宴餐廳',spawn:[0,12.772,0,-.046],paths:[[0,0,25.31,39.2]],outdoor:false,
 fog:[0xffbb94,.0118],light:[0xfff1d6,2.172,0xffcabd,0xffcc8d,1.87],build:feast
});
})();
