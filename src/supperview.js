'use strict';
// The hall sits above a valley. A single static, vertex-coloured mesh carries
// all the roofs and landmarks, independent of the room's lights and fog.
function buildSupperView(api,small){
 let state=14317;
 const between=(a=0,b=1)=>a+(b-a)*((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const choose=arr=>arr[Math.floor(between()*arr.length)];
 const {sin,cos}=Math;
 const sky=paint(small?1536:3072,small?256:512,(c,w,h)=>{
  if(small)c.scale(.5,.5);
  const gradient=c.createLinearGradient(0,0,0,512);
  for(const [a,col] of [[0,'#26395f'],[.28,'#565782'],[.48,'#95799a'],[.63,'#dc8d89'],[.75,'#ffca92'],[.86,'#ffe2aa'],[1,'#ffb492']])gradient.addColorStop(a,col);
  c.fillStyle=gradient;c.fillRect(0,0,3072,512);
  const sx=1415,sy=325;
  const haze=c.createRadialGradient(sx,sy,0,sx,sy,341);
  for(const [r,tint] of [[0,'#ffffde'],[.15,'#ffed9fac'],[.4,'#ffcf8c6e'],[1,'#ffba7100']])haze.addColorStop(r,tint);
  c.fillStyle=haze;c.fillRect(0,0,3072,512);
  for(let i=0;i<460;i++){
   const x=between(0,3072),y=between(0,266);
   c.globalAlpha=between(.38,1)*(1-y/310);
   if(i%29===0)compassStar(c,x,y,between(3,6),4,'#ffeac2',.18);
   else{c.fillStyle='#fff6da';c.fillRect(x,y,1.75,1.75)}
  }
  c.globalAlpha=1;
  c.fillStyle='#fff6cc';c.beginPath();c.ellipse(sx,sy,33,26,0,0,TAU);c.fill();
  for(let j=0;j<28;j++){
   const x=between(0,3072),y=between(134,349),length=between(54,216);
   c.fillStyle=j%3===1?'#ffddaa41':'#f7b69d4f';
   c.beginPath();
   for(let i=0;i<9;i++){
    const px=x+between(-.48,.48)*length,py=y+between(-8,7);
    const rx=between(13,.47*length),ry=between(1,Math.min(12,rx*.17));
    for(const u of [px,px+3072,px-3072]){
     c.moveTo(u+rx,py);c.ellipse(u,py,rx,ry,-.027,0,TAU)
    }
   }
   c.fill()
  }
 });
 sky.wrapT=T.ClampToEdgeWrapping;
 const dome=new T.SphereGeometry(275,80,40,-PI);
 const uv=dome.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,((uv.getY(i)-.5)*PI+.23)/1.31);
 const vault=new T.Mesh(dome,new T.ShaderMaterial({
  uniforms:{sky:{value:sky}},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec2 coord;
   void main(){
    coord=uv;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }`,
  fragmentShader:`varying vec2 coord;uniform sampler2D sky;
   void main(){
    gl_FragColor=texture2D(sky,coord);
    #include <colorspace_fragment>
   }`
 }));
 vault.name='長窗外的薄暮';vault.renderOrder=1;scene.add(vault);

 const positions=[],colors=[],indices=[],both=[-1,1],smokestacks=[],litPanes=[];
 // Points are relative to a local ridge, with +Z looking out from the facade.
 let x0=0,z0=0,dx=1,dz=0;
 function turn(x,z,a=0){x0=x;z0=z;dx=cos(a);dz=sin(a)}
 function world(x,y,z){return [x0+dx*x+dz*z,y,z0-dz*x+dx*z]}
 function poly(col,...points){
  const n=positions.length/3;
  for(let i=0;i<points.length;i++){
   const p=points[i],c=tint(p[3]??col);
   positions.push(...world(p[0],p[1],p[2]));colors.push(c.r,c.g,c.b);
   if(i>=2)indices.push(n,n+i-1,n+i)
  }
 }
 function front(c,x,y,z,w,h){
  poly(c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z])
 }
 function block(c,shade,x,y,z,w,h,d){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
  front(c,x,y,b,w,h);front(shade,x,y,a,w,h);
  for(const u of [l,r])poly(shade,[u,y,a],[u,y,b],[u,t,b],[u,t,a]);
  poly(c,[l,t,a],[r,t,a],[r,t,b],[l,t,b])
 }
 function frustum(c,shade,x,y,z,r,top,h,sides=7){
  const p=(i,t)=>[x+(t?top:r)*sin(i*TAU/sides),y+t*h,z+(t?top:r)*cos(i*TAU/sides)];
  for(let i=0;i<sides;i++){
   const a=p(i,0),b=p(i+1,0),d=p(i,1),e=p(i+1,1);
   poly(sin((i+.5)*TAU/sides)<-.22?c:shade,a,b,...(top?[e,d]:[d]))
  }
 }
 function hills(r,level,amp,top,low,shift){
  function point(i,y){
   const a=i*TAU/112,depth=r+cos(a*5+shift)*r*.075;
   const valley=Math.max(0,cos(a+.20))**14;
   const peak=sin(a*4+shift)*.54+cos(a*9-shift)*.32+sin(a*17+shift)*.14;
   return [-cos(a)*depth,y?level+amp*peak-valley*level*.57:-18,sin(a)*depth,y?top:low]
  }
  for(let i=0;i<112;i++)poly(low,point(i,0),point(i+1,0),point(i+1,1),point(i,1))
 }
 hills(180,36,17,0xbd7c8b,0xffbc93,1);
 hills(134,22,12,0x966785,0xe09c92,3.5);
 hills(91,11,8,0x755677,0xbe7881,5);
 hills(65,4,4,0x554967,0x795373,2);
 // Plum shadows, peach-lit leadwork and occasional red clay. Unlit houses
 // between bright ones let the tiny panes read as individual households.
 const ranges=[
  {wall:[0x60445b,0x463b56,0x755063,0x584463],side:0x322f4c,roof:0x2d2c47,sun:0x955768,edge:0xef9b6c,lamp:0xffd078},
  {wall:[0x77536a,0x5d4966,0x70536e],side:0x473a59,roof:0x403453,sun:0x93596d,edge:0xe38b6b,lamp:0xffc175},
  {wall:[0x996677,0x875f73,0x705471],side:0x634c69,roof:0x5b4364,sun:0x886078,edge:0xcb7e71,lamp:0xfbb173}
 ];
 function cottage(x,z,angle,tier,baseY,size){
  const hue=ranges[tier],wall=choose(hue.wall),{side,roof,edge,lamp}=hue;
  const w=size*.5,d=w*between(.68,.94),h=w*between(.58,1.13);
  const y=baseY,tip=y+h,m=w+.18;
  turn(x,z,angle);
  const end=d+.16,slope=between()>.4?hue.sun:choose(hue.wall);
  for(const s of both){
   poly(side,[w*s,-12,-d,roof],[w*s,-12,d,roof],[w*s,y,d],[w*s,y,-d]);
   poly(s===1?roof:slope,[m*s,y,-end],[m*s,y,end],[0,tip,end],[0,tip,-end]);
   poly(s===1?side:edge,[0,tip+.043,end],[s*m,y+.043,end],[s*m,y-.06,end],[0,tip-.09,end])
  }
  poly(wall,[-w,-12,d,roof],[w,-12,d,roof],[w,y,d],[0,tip,d],[-w,y,d]);
  if(tier<2){
   front(side,0,y-.161,d+.021,w*2,.115);
   front(side,0,y-1.927,d+.021,w*2,.089);
   for(const u of [-w+.11,w-.11])front(side,u,y-3.8,d+.022,.125,3.85)
  }
  const chimney=between()>.18;
  if(chimney){
   const u=w*.48*choose(both),v=d*between(-.57,.4),cap=tip+between(.01,.98);
   block(side,roof,u,y+.37*h,v,.43,cap-y-.37*h,.48);
   if(tier<2){
    block(wall,roof,u,cap,v,.58,.17,.59);
    if(tier===0&&smokestacks.length<9&&between()>.45)smokestacks.push(world(u,cap+.12,v))
   }
  }
  const lit=choose([lamp,0xffe2a0,0xffc479,lamp]);
  function pane(u,v,width,height){
   front(lit,u,v,d+.018,width,height);
   if(tier<2){
    litPanes.push(...world(u,v+height/2,d+.064));
    front(side,u,v,d+.032,.044,height);
    front(side,u,v+height*.613,d+.034,width,.048)
   }
   if(!tier)front(side,u,v-.052,d+.025,width+.198,.06)
  }
  const litLoft=between()>.28;
  if(h>1.18&&litLoft)pane(0,y+.109,.409,.553);
  for(let j=0;j<(tier===2?1:2);j++){
   for(const u of [-.59,0,.59]){
    const a=w*u,v=y-1.51-j*1.72;
    if(between()<.65)pane(a,v,.446,.768);
    else if(!tier)front(side,a,v,d+.016,.446,.77)
   }
  }
  if(tier<2)for(const s of both){
   if(between()<.37)continue;
   const u=s*(w+.014);
   poly(lit,[u,y-1.47,-.27],[u,y-1.47,.27],[u,y-.77,.27],[u,y-.77,-.27])
  }
 }
 function tower(x,z,angle,y,w,spire,clock=false){
  turn(x,z,angle);
  const c=clock?0x694358:0x704f69,shade=clock?0x432f4a:0x594365,cap=clock?0x343351:0x463955;
  block(c,shade,0,-11,0,w,11+y,w);
  block(shade,cap,0,y-.4,0,w*1.17,.43,w*1.17);
  block(0xe69d6b,c,0,y,0,w*1.2,.1,w*1.2);
  frustum(0x89607a,cap,0,y+.098,0,w*.8,w*.46,spire*.23,8);
  frustum(0xaa5963,cap,0,y+spire*.23,0,w*.46,0,spire*.77,8);
  block(c,cap,0,y+spire-.2,0,.097,1.58,.097);
  poly(0xb94448,[0,y+spire+1.29,0],[1.9,y+spire+.96,0],[0,y+spire+.53,0]);
  for(const s of both){
   const a=s*w*.23;
   front(0xffc178,a,y-w*1.81,w*.5+.028,w*.117,w*.446);
   if(clock){
    front(0xaf6a57,s*w*.45,y-w*2.4,w*.5+.019,.17,w*2.22);
    block(c,shade,s*w*.45,y+.1,w*.45,.39,.57,.39);
    frustum(0xd4895d,cap,s*w*.45,y+.67,w*.45,.42,0,1.55,5)
   }
  }
  if(!clock)return;
  const center=y-w*.59;
  block(shade,cap,0,center-w*.594,0,w*1.108,.243,w*1.108);
  function polar(a,r,z){return [sin(a)*r,center+cos(a)*r,w*.5+z]}
  for(const [i,c] of [cap,0xed9b57,0xffedaa].entries()){
   const r=(.402-.028*i)*w;
   poly(c,...Array.from({length:32},(_,k)=>polar(k*TAU/32,r,.035+i*.025)))
  }
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   poly(cap,polar(a-.023,1.436,.127),polar(a+.023,1.436,.127),polar(a,1.225,.131))
  }
  for(const [a,len] of [[PI*37/36,.876],[PI/3,1.224]])poly(cap,polar(a,len,.137),polar(a+PI*.5,.135,.137),polar(a+PI,.22,.137),polar(a-PI*.5,.135,.137))
 }
 const viaduct=PI/2-.185;
 function bridge(){
  turn(-54,-9,viaduct);
  const width=7.8,top=5.745;
  for(let j=-3;j<=3;j++){
   const u=j*width;
   block(0x78526c,0x453952,u-width*.5,-12,0,1.73,top+12,2.77);
   for(let k=0;k<12;k++){
    const arc=(i,z)=>[u+3.05*cos(i*PI/12),top-4.61+3.64*sin(i*PI/12),z];
    const a=arc(k,1.4),d=arc(k+1,1.4);
    poly(0x7d566f,a,d,[d[0],top,1.4],[a[0],top,1.4]);
    poly(0x463753,a,d,arc(k+1,-1.4),arc(k,-1.4))
   }
   block(0x56405c,0x473949,u-width*.5,top,1.12,.33,.71,.32);
   block(0xffc27e,0xffad6d,u-width*.5,top+.71,1.12,.26,.32,.26)
  }
  block(0x9f626d,0x503b5b,0,top-.31,0,55,.52,3.19);
  block(0xe79966,0x83536a,0,top+.21,0,55,.107,3.27);
  block(0x69425b,0x513856,0,top+.53,1.13,55,.094,.096);
  for(const s of both){
   frustum(0x594869,0x5f4966,39*s,-16,0,21,13,24.8,12);
   frustum(0x76536c,0x6f536d,39*s,8.8,0,13,0,4.65,12);
   for(let i=-3;i<=3;i++){
    frustum(0x6b526c,0x4b415e,s*(32+.73*i),6,2.8*i,2.71,0,5.53+2*cos(i*4))
   }
  }
 }
 bridge();
 tower(43,.46,-PI/2+.109,12.8,4.35,6.01,true);
 tower(-46,-30,PI/2-.52,10.8,4,7.4);
 tower(-37,22,PI/2+.27,9.3,3.4,6.3);
 tower(17,-46,-.36,12.1,4.3,7.1);
 tower(-13,44,PI+.3,9.9,4,6.5);
 for(let k=0;k<3;k++){
  const r=[25.9,36.5,56][k],count=[30,40,56][k];
  for(let j=0;j<count;j++){
   const a=TAU*(j+.24*k+.11)/count;
   const x=sin(a)*(r+between(-1.4,1.4)),z=cos(a)*(r+between(4,8));
   const gap=x<0&&Math.abs(z-x*.18)<(k===0?9:19);
   const baseY=[.32,2.63,5.7][k]+between(-1.02,1.25)+sin(4*a+k)*1.22;
   const w=between(3.58,5.25);
   if(gap&&k>0||x>30&&x<45&&Math.abs(z+1)<4)continue;
   const bank=x<0&&Math.abs(z-x*.18)<24;
   cottage(x,z,a+PI+between(-.84,.84),k,gap?-1.38:bank?Math.min(baseY,2.94):baseY,w)
  }
 }
 // Overlapping tree crowns soften the roofline in the areas between hamlets.
 for(let j=0;j<44;j++){
  const a=TAU*j/44+.045,r=between(18.8,21.5),x=sin(a)*r,z=cos(a)*(r+6.5);
  const gap=x<0&&Math.abs(z-x*.18)<12;
  const y=between(-1.22,1.16)-(gap?2.27:0),w=between(.81,1.68);
  turn(x,z);
  const warm=j%4===0,c=warm?0xb1584c:0x475063,dark=warm?0x6d3a4a:0x272d46;
  block(dark,0x29253b,0,-10,0,.29,10+y,.296);
  if(j%3===1){
   for(let i=0;i<3;i++)frustum(c,dark,0,y-3.24+i*1.22,0,w*(1.16-i*.236),0,3.21-.305*i)
  }else{
   for(const i of [-1,0,1]){
    const r=i?w*.61:w,u=i*w*.69,q=y-(i?.41*w:0),v=i*.47;
    frustum(c,dark,u,q-r,v,r*.42,r,r,7);
    frustum(c,dark,u,q,v,r,r*.77,r*.71,7);
    frustum(warm?0xdf8951:0x625773,c,u,q+r*.71,v,r*.77,0,r*.4,7)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',packedChannel(colors,false));
 geo.setIndex(indices);
 const clay=new T.MeshBasicMaterial({fog:false,vertexColors:true,side:T.DoubleSide});
 const town=new T.Mesh(geo,clay);
 town.name='晚茶鎮・屋頂與鐘樓';scene.add(town);
 const lightGeo=new T.BufferGeometry();
 lightGeo.setAttribute('position',new T.Float32BufferAttribute(litPanes,3));
 const lights=new T.Points(lightGeo,new T.PointsMaterial({
  size:2.64,map:halo,color:0xff9b48,opacity:.48,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false
 }));
 lights.name='窗燈';scene.add(lights);

 // The far end of each cutting is longer than the whole train. Rewind
 // under the hill, never in sight of a window, even from the end galleries.
 const train=batch('山谷晚班車',()=>{
  const purple=0x30243e,cherry=0x962f46,copper=0xef9a58;
  const brick=(x,y,w,h,d,col)=>box(x,y,0,w,h,d,col,clay);
  for(let j=0;j<4;j++){
   const x=-j*4.96;
   brick(x,.451,4.96,.224,1.26,purple);
   for(const s of both){
    cyl(x+s*1.53,.373,.52,.36,.36,.462,purple,clay,10,PI/2);
    cyl(x+s*1.53,.373,.76,.172,.172,.037,copper,clay,8,PI/2)
   }
   brick(x,.636,4.55,.237,1.29,cherry);
   if(!j){
    brick(-1.42,1.278,1.6,1.37,1.32,cherry);
    brick(-1.41,2.026,1.876,.196,1.55,purple);
    brick(-1.433,1.416,.873,.673,1.36,0xffcf71);
    cyl(.627,1.025,0,.526,.526,2.88,purple,clay,9,0,0,PI*.5);
    for(const u of [.07,1.81])cyl(u,1.025,0,.568,.568,.118,copper,clay,10,0,0,PI*.5);
    cyl(1.29,1.836,0,.234,.167,.899,purple,clay,8);
    brick(1.29,2.266,.605,.174,.585,purple);
    brick(2.122,1.15,.209,.326,.529,0xffdd7b)
   }else{
    brick(x,1.18,4.5,.982,1.285,cherry);
    brick(x,1.784,4.679,.262,1.403,purple);
    brick(x,.871,4.514,.098,1.333,copper);
    for(let j=-2;j<=2;j++)brick(x+j*.823,1.31,.536,.509,1.304,j===1?0xffae50:0xffdf8d)
   }
  }
 },scene,false);
 train.rotation.y=viaduct;
 // One soft point cloud for both the kitchen chimneys and the engine.
 const steamGeo=new T.BufferGeometry(),steps=small?10:17,total=steps*(smokestacks.length+1);
 const vapor=new T.BufferAttribute(new Float32Array(3*total),3);
 const rgba=new T.BufferAttribute(new Float32Array(4*total),4);
 for(let i=0;i<total;i++){
  const f=i%steps/steps;
  rgba.setXYZW(i,1,.898,.825,.218*(1-f)*(i<steps?2.6:1))
 }
 steamGeo.setAttribute('position',vapor);steamGeo.setAttribute('color',rgba);
 const steam=new T.Points(steamGeo,new T.PointsMaterial({
  map:halo,size:2.22,vertexColors:true,transparent:true,fog:false,depthWrite:false
 }));
 steam.frustumCulled=false;steam.name='晚風炊煙';scene.add(steam);
 function pass(t){
  const u=(t*3.18+17)%98-48,v=cos(viaduct),w=sin(viaduct);
  train.position.set(-54+u*v,6.061,-9-u*w);
  train.visible=u>=-31&&u<=48;
  for(let i=0;i<total;i++){
   const j=Math.floor(i/steps),f=(i%steps+(t*3.27)%1)/steps;
   if(!j){
    const x=u+1.29-f*6.72;
    vapor.setXYZ(i,-54+x*v+.26*sin(t*2-f*8),Math.abs(x)>29?0:8.42+f*3.1+.273*sin(f*16-t*3)*f,-9-x*w)
   }else{
    const p=smokestacks[j-1];
    vapor.setXYZ(i,p[0]+f*(.78+.53*sin(f*6-t+j)),p[1]+f*3.09,p[2]+f*(.48+.45*cos(f*6-t+j)))
   }
  }
  vapor.needsUpdate=true
 }
 pass(0);
 // Use wall time in company so friends watching from the windows see the
 // same crossing without sending extra network messages. Solo visits start
 // from the approach, even when the player has just opened a window link.
 api.tick(t=>pass(typeof schoolParty!=='undefined'&&schoolParty.hasPeers?Date.now()/1000:t))
}
