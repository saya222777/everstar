'use strict';
function strokeCircle(c,x,y,r,color,lw=3){
 c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=color;c.lineWidth=lw;c.stroke()
}
function compassStar(c,x,y,r,n,fill,inside=.2) {
 c.save();c.translate(x,y); c.beginPath();
 for(let i=0;i<n*2;i++){
  const a=i*PI/n,l=(i%2===1?inside:(i%4===0?1:.69))*r;
  c.lineTo(Math.sin(a)*l,-Math.cos(a)*l);
 }
 c.closePath(); c.fillStyle=fill; c.fill();c.restore()
}
function crest(c,x,y,r) {
 c.save();c.translate(x,y);c.scale(r/100,r/100);
 const ink='#ffd484';
 strokeCircle(c,0,0,66,ink,2);strokeCircle(c,0,0,61,ink,1.6);
 c.fillStyle=ink; c.beginPath();c.arc(0,0,49,.25*PI,1.75*PI);
 c.arc(14,-3,40,-.285*PI,.396*PI,true);c.fill();
 compassStar(c,17,0,35,8,'#fff2b9');
 for(let i=0;i<8;i++){
  compassStar(c,0,-79,i%2?10:19,4,ink);c.rotate(PI/4);
 }
 c.restore()
}
const bannerTex=paint(256,640,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0);
 ['#111c40','#27596b','#194459','#2a6270','#10203e'].forEach((v,i)=>g.addColorStop(i/4,v));
 c.fillStyle=g;c.beginPath(); c.moveTo(0,0);c.lineTo(256,0);c.lineTo(256,519);c.lineTo(128,640);c.lineTo(0,519);c.closePath();c.fill();
 c.strokeStyle='#e0ab52';c.lineWidth=14;c.stroke();c.lineWidth=2;c.translate(128,0);c.scale(.85,.96);c.translate(-128,0);c.stroke();
 crest(c,128,214,132);c.fillStyle='#eeb65b'; c.fillRect(126,330,4,214); c.fillRect(60,313,2,120);c.fillRect(194,313,2,120);
 for(const [x,y,r] of [[61,443,16],[195,443,16],[128,566,23],[128,65,29]])compassStar(c,x,y,r,4,'#fff0a5')
});
const bannerMat=mat({map:bannerTex,side:T.DoubleSide,alphaTest:.5});
function flag(x,y,z,w,a=0) {
 at(x,y,z,a,()=>{
  beam(-.65*w,0,0,.65*w,0,0,.041*w,golden);
  for(const s of [-1,1])orb(s*.68*w,0,0,.07*w,.07*w,.07*w,lightGold);
  plane(0,-1.27*w,0,w,w*2.5,0xffffff,bannerMat)
 })
}
function dial(clock=false) {
 const map=paint(768,768,(c)=>{
  c.translate(384,384);
  const g=c.createRadialGradient(0,0,10,0,0,374);
  ['#ffdf8f','#e67655','#cf504c','#55478b','#24889c','#20365a'].forEach((v,i)=>g.addColorStop(i/5,v));
  c.beginPath();c.arc(0,0,383,0,TAU);c.fillStyle=g;c.fill();
  for(let i=0;i<12;i++){
   c.rotate(PI/12);
   c.save();c.translate(0,-170);
   for(let j=0;j<2;j++){
    c.beginPath();c.ellipse(0,0,45+j*15,118,.1*j,0,TAU);c.strokeStyle=j?'#ffc670':'#312737';c.lineWidth=j?5:11;c.stroke()
   }c.restore()
   compassStar(c,0,-260,24,4,'#ffea98');
   c.fillStyle='#ffd278'; c.fillRect(-5,-374,10,65);
   c.rotate(-PI/12); for(let j=0;j<5;j++){c.rotate(PI/30);c.fillRect(-2,-370,4,23)}
  }
  for(const r of [84,105,285,307,376])strokeCircle(c,0,0,r,'#ffcf72',7);
  if(clock){
   for(const [a,h] of [[1.1,252],[4.48,174]]){
    c.save();c.rotate(a);c.fillStyle='#271d36'; c.fillRect(-9,-h,18,h+33);
    compassStar(c,0,-h,38,4,'#35203e',.35);c.restore()
   }
  }
  compassStar(c,0,0,93,8,'#fff3a6',.4)
 });
 return new T.MeshBasicMaterial({map,alphaTest:.5,vertexColors:true})
}
const rose=dial(),clockFace=dial(true);
function rosette(x,y,z,r,clock=false){
 cyl(x,y,z,r*1.05,r*1.05,.25,iron,base,48,PI/2);
 plane(x,y,z+.15,r*2,r*2,0xffffff,clock===true?clockFace:rose);
 for(const [size,t,col] of [[1.13,.08,stoneTrim],[1.01,.045,golden],[.78,.022,iron],[.24,.026,golden]]) ring(x,y,z+.12,r*size,r*t,col);
 if(!clock)for(let i=0;i<12;i++) {
  const dx=Math.cos(i*PI/6)*r,dy=Math.sin(i*PI/6)*r;
  beam(x+dx*.26,y+dy*.26,z+.15,x+dx*.78,y+dy*.78,z+.15,.028*r,iron)
 }
 glow(x,y,z+.36,r*3.3,0xffaa54,.32)
}
function arc(r,h){
 const pts=[];
 for(let i=-7;i<=7;i++) {
  const a=i*PI/14;
  pts.push([r*Math.sin(a),h+r*(Math.cos(a)*.91+.53*(1-Math.abs(Math.sin(a))))]);
 }return pts;
}
function arch(x,y,z,r,h,t,c,m=base,n=6) {
 const pts=[[-r,0],...arc(r,h),[r,0]];
 for(let i=1;i<pts.length;i++) {
  const [a,b]=pts[i-1],[u,v]=pts[i];beam(x+a,y+b,z,x+u,y+v,z,t,c,m,n)
 }
}
function glass(x,y,z,w,h,light=0xfccc76,detail=true) {
 const r=w/2,s=h-1.44*r;
 at(x,y,z,0,()=>{
  face([[-r,0],...arc(r,s),[r,0]],.05,light,unlit);
  arch(0,0,.02,r*1.03,s,r*.19,iron);
  if(detail) {
   arch(0,0,.01,r*1.23,s,r*.095,stoneTrim);
   box(0,s*.6,.105,r*.093,s*1.2,.08,iron);
   box(0,s,.115,2*r,.078,.09,iron);box(0,s*.45,.115,2*r,.08,.09,iron);
   for(const a of [-1,1])beam(0,s*.72,.1,a*r*.79,s+r*.56,.1,r*.062,iron);
   ring(0,s+r*.74,.116,r*.25,r*.07,iron,base,0,0,0,14)
  }else box(0,s*.5,.1,.07,s,.084,iron);
  box(0,0,.04,w*1.38,r*.28,.43,stoneTrim);
 })
}
function lamp(x,y,z,s=1,withPost=true){
 at(x,y,z,0,()=>{
  const dy=withPost?1.78:0;
  if(withPost){
   cyl(0,.24,0,.14,.24,.47,iron);
   cyl(0,.97,0,.065,.105,1.67,iron);
   for(const y of [.12,.48,1.37,1.56])cyl(0,y,0,.119,.127,.062,golden);
  }
  cyl(0,dy+.02,0,.25,.092,.22,iron,base,6);
  cyl(0,dy+.14,0,.24,.265,.06,golden,base,6);
  cyl(0,dy+.43,0,.31,.196,.55,0xffe09a,unlit,6);
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   beam(.21*Math.sin(a),dy+.15,.21*Math.cos(a),.32*Math.sin(a),dy+.72,.32*Math.cos(a),.021,iron)
  }
  cyl(0,dy+.74,0,.36,.35,.062,golden,base,6);
  cyl(0,dy+.91,0,.056,.39,.3,iron,base,6);
  orb(0,dy+1.12,0,.072,.15,.072,golden);
  for(const z of [-.275,.275])glow(0,dy+.46,z,3.55,0xffa238,.69);
 },s);
}
function column(x,y,z,h,r) {
 cyl(x,y+h*.5,z,r*.81,r,h,stoneTrim,base,10);
 for(const [dy,w,l,c] of [[.17,1.43,.34,edge],[.39,1.25,.16,stoneTrim],[.55,1.1,.1,golden],[h-.53,1,.14,golden],[h-.28,1.28,.38,edge],[h-.035,1.6,.13,stoneTrim]])cyl(x,y+dy,z,w*r,w*r,l,c,base,10)
}
function pinnacle(x,y,z,r,h,col=slateBlue,n=12) {
 cyl(x,y,z,r,r*.87,.42,iron,base,n);
 cyl(x,y+.27,z,r*1.02,r*1.02,.12,golden,base,n);
 cyl(x,y+h*.155,z,r*.66,r*1.08,h*.26,col,slate,n);
 cyl(x,y+h*.646,z,r*.025,r*.68,h*.74,col,slate,n);
 cyl(x,y+h*.277,z,r*.7,r*.74,h*.027,golden,base,n);
 cyl(x,y+h*.75,z,r*.27,r*.305,h*.022,golden,base,n);
 cyl(x,y+h*1.04,z,.023,.085,1.52,golden,base,7);
 orb(x,y+h+.24,z,.22,.28,.22,lightGold);
}
function tower(x,z,r,h,cap,col=slateBlue,showClock=false){
 at(x,0,z,0,()=>{
  const n=12;
  cyl(0,(h-9)/2,0,r,r*1.1,h+9,0xcaa980,stone,n);
  for(let j=4;j<h-3;j+=6) {
   cyl(0,j-1.1,0,r*1.1,r*1.1,.26,edge,base,n);
   for(let i=0;i<n;i+=2)at(0,0,0,(i+.5)*TAU/n,()=>{
    if(showClock&&j>h-10)return;
    glass(0,j,1.056*r,r*.36,2.72,pick([0xffd189,0x534059,0xffb55c]),false)
   })
  }
  cyl(0,h-1.4,0,r*1.18,r,.85,edge,base,n);
  cyl(0,h-.74,0,r*1.2,r*1.19,.6,stoneTrim,stone,n);
  for(let i=0;i<n;i++)at(0,0,0,TAU*i/n,()=>{
   box(0,h-1.7,r,.42,1.3,.46,stoneTrim);
   box(0,h-.03,r*1.14,.71,.94,.46,stoneTrim);
  })
  if(showClock)rosette(0,h-5,r+.16,2.62,true);
  pinnacle(0,h+.34,0,r*1.32,cap,col,n);
 })
}

