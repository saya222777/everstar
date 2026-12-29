'use strict';
const arrivals={orrery:[29.8,0,-PI/2,-.08],dorm:[-16,-6,PI,.02],feast:[16,-6,PI,.02],dungeon:[26,-6,PI,.02],forest:[-26,-6,PI,.02],village:[-4,43,0,.02],cave:[4,43,0,.02]};
function glassGate(label,tone){
 const texture=paint(320,640,(ctx,w,h)=>{
  const c='#'+tint(tone).getHexString();
  const g=ctx.createRadialGradient(w*.5,h*.51,0,w*.48,h*.48,340);
  g.addColorStop(0,'#202451');g.addColorStop(.62,'#1b3151');g.addColorStop(1,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle=c;
  for(let i=0;i<112;i++)compassStar(ctx,rand(2,w-2),rand(8,h-6),rand(1,6.1),4,c);
  for(let i=-1;i<2;i++){
   ctx.save();ctx.translate(w/2,340);ctx.rotate(i*.6);ctx.beginPath();
   ctx.ellipse(0,0,60,120,0,0,TAU);ctx.lineWidth=2;ctx.strokeStyle=c;ctx.stroke();ctx.restore()
  }
  strokeCircle(ctx,160,340,43,c,3);compassStar(ctx,160,340,59,8,'#fff6c4');
  ctx.globalCompositeOperation='destination-in';
  ctx.beginPath();ctx.moveTo(0,640);ctx.lineTo(0,240);ctx.quadraticCurveTo(4,95,160,0);
  ctx.quadraticCurveTo(316,95,320,240);ctx.lineTo(320,640);ctx.closePath();ctx.fill()
 });
 return new T.MeshBasicMaterial({map:texture,alphaTest:.5,side:T.DoubleSide,vertexColors:true})
}
function brassSign(label){
 const texture=paint(512,114,(c,w,h)=>{
  c.fillStyle='#192537';c.fillRect(0,0,w,h);c.strokeStyle='#ebb764';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6);
  c.fillStyle='#ffe598';c.font='bold 64px "PMingLiU","Microsoft JhengHei",serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(label.split('').join(' '),w/2,61,383);
  for(const x of [35,w-35])compassStar(c,x,57,23,4,'#efc27a')
 });
 return new T.MeshBasicMaterial({map:texture,vertexColors:true})
}
// A second village route, without changing the original gate or return trip.
campus.viewpoints.mapledock=[mapleDock.x,10.32,PI,.475];
function mapleLanding(api){
 const {x,deck,end}=mapleDock;
 const boat=api.portal(x,end-1.12,'village',2.48);
 boat.label='搭船前往錦鱗水鎮';
 boat.y=deck+1.86;
 wall(x+3.725,11.82,2.407,.161,1.78,.96);
 at(x+3.725,0,11.82,PI,()=>{
  for(const s of [-1,1]){
   cyl(s*.91,1.333,0,.044,.055,.974,iron,base,8);
   orb(s*.91,1.787,0,.088,.121,.088,golden)
  }
  box(0,1.402,0,2.36,.585,.112,wood);
  for(const y of [1.117,1.688])box(0,y,0,2.407,.049,.161,golden);
  plane(0,1.401,.063,2.298,.512,0xffffff,brassSign('水鎮渡口'));
  plane(0,1.401,-.063,2.298,.512,0xffffff,brassSign('楓葉花園'),PI)
 })
}
function gates(api){
 const portalDefs=[[-16,-10.92,'dorm',0xcf9dff],[16,-10.92,'feast',0xffb255],[-26,-10.92,'forest',0x6bfeb9],[26,-10.92,'dungeon',0xf37482],[-4.4,49.62,'village',0xff9953],[4.4,49.62,'cave',0x66e6ff]];
 const trails=[];
 batch('四季之門',()=>{
  for(const [x,z,id,col] of portalDefs){
   const y=campusHeight(x,z),yaw=z>0?PI:0,dir=z>0?-1:1;
   const title=chapterOf(id)[1];
   at(x,y,z,yaw,()=>{
    box(0,.082,0,3.84,.164,1.12,edge,floor);
    box(0,.168,0,3.56,.065,.92,stoneTrim);
    for(const d of [-1,1]){
     column(d*1.43,.17,0,3.45,.234);
     pinnacle(d*1.43,3.77,0,.45,1.27,0x24465a,8);
     orb(d*1.43,2.82,.26,.158,.253,.158,col,unlit,1);
     glow(d*1.43,2.82,.34,1.6,col,.72)
    }
    arch(0,.2,0,1.32,2.97,.235,iron);
    arch(0,.2,.16,1.32,2.97,.081,golden);
    arch(0,.2,.03,1.13,2.94,.035,col,unlit);
    plane(0,2.59,0,2.52,4.78,0xffffff,glassGate(title,col));
    plane(0,3.92,.29,2.58,.58,0xffffff,brassSign(title));
    for(const d of [-1,1])beam(d,4.1,.22,d,4.54,.05,.03,golden);
    glow(0,2.43,.18,2.7,col,.44);
    pool(0,0,.71,5.34,col);shadow(0,0,0,5.6,2.8)
   });
   wall(x,z,3.48,.89,5.05+y);api.portal(x,z+.67*dir,id,2.85);
   trails.push([x,y,z,col])
  }
  mapleLanding(api)
 });
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),trails.length*23);
 scene.add(dust);dust.frustumCulled=false;
 api.tick(t=>{
  let idx=0;
  for(const [x,y,z,col] of trails)for(let i=0;i<23;i++){
   const a=t*(i%2?.83:-.66)+i*17,h=(t*.62+3.72*i)%4.6,sz=.055*Math.sin(h*.68);
   dust.setMatrixAt(idx,matrix(x+Math.cos(a)*1.16,y+h,z+Math.sin(a)*.83,sz,sz*1.62,sz,t,a,0));
   dust.setColorAt(idx++,tint(col))
  }
  dust.instanceMatrix.needsUpdate=dust.instanceColor.needsUpdate=true
 })
}
campus.build=api=>{
 let wheelTime=-100,showerUntil=0;
 const petals=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),208);
 petals.frustumCulled=false;scene.add(petals);
 api.action({x:0,z:0,y:2.92,r:4.3,label:()=>Object.keys(journal.stamps).length===7?'迎接星落之夜':'轉動黃金星儀',run(){
  const complete=Object.keys(journal.stamps).length===7;
  wheelTime=campus.elapsed;api.stamp('星儀初照');
  api.burst(0,3.2,0,0xffcb46);
  if(complete){setMorning(false);night=true;el('night').setAttribute('aria-pressed','true');startRide(true)}
  else {toggleNight();api.say('星儀轉過半圈，暮色與星夜便交換了位置。按 F 可以乘著星鯨巡遊。',5000)}
 }});
 api.action({x:26,z:0,y:3.74,r:3.45,label:'乘星鯨環遊學院',run(){startRide(false)}});
 api.action({x:-26,z:0,y:4.8,r:5.5,label:'許下水晶泉的願望',run(){
  showerUntil=campus.elapsed+15;api.burst(-26,4,.4,0x76eeff);
  api.say(pick(['當落葉浮在水上，願有個地方永遠記得你的名字。','願你把今天看見的星光，留給以後的自己。','願每次走過這座橋，都有一盞燈等著你。']),5100)
 }});
 api.tick(t=>{
  const age=t-wheelTime,spin=1+Math.max(0,1-age/7);
  if(age<7){orrery.rotation.y+=age*2.8;orrery.rotation.z+=Math.sin(age*PI/7)*PI*2}
  orrery.scale.setScalar(1+(spin-1)*.56*Math.sin(age*.71)**2);
  petals.visible=showerUntil>t;
  if(petals.visible){
   for(let i=0;i<208;i++){
    const f=(t*.3+i*.367)%1,a=i*3.82+f*2.36,r=.25+6.79*f;
    const sz=.087*Math.sin(f*PI);
    petals.setMatrixAt(i,matrix(-26+r*Math.cos(a),5+Math.sin(f*PI)*6-f*4.41,r*Math.sin(a),sz,sz*2.18,sz,a,t+f,i));
    petals.setColorAt(i,tint([0xffdfa6,0x94fff1,0xffa7a8,0xefd5ff][i%4]))
   }
   petals.instanceMatrix.needsUpdate=petals.instanceColor.needsUpdate=true
  }
 });
 gates(api);
 if(typeof buildWhale==='function')buildWhale(api);
 if(typeof buildResidents==='function')buildResidents(api);
 bridgeRest.mount(api);
};

