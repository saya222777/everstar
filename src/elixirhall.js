'use strict';
// 星釀魔藥課 | Two aisles of apothecary cabinets under a ribbed celestial vault.
// The hall is decorative. Interaction, furniture and collision live in the zone.
function buildElixirHall(api){
 const {sin,cos,sqrt,abs,pow}=Math,S=[-1,1];
 const walnut=0x482333,wood=0x723930,amber=0xa95936,cherry=0x853331,ebony=0x25192c;
 const dark=0x17152b,ink=0x202247,indigo=0x243563,sage=0x245955,green=0x164444;
 const wine=0x821539,ruby=0xc02b38,pink=0xea7580,violet=0x74449b,mint=0x3bd1ad;
 const copper=0xb55e33,bronze=0x984925,brass=0xd38436,gold=0xffbd55,honey=0xffdc87,milk=0xffedc1;
 let seed=520062;
 const rnd=(a=0,b=1)=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0,a+(b-a)*seed/4294967296);
 const sample=a=>a[Math.floor(rnd(0,a.length))];
 const hall=new T.Group();hall.name='星釀魔藥課';scene.add(hall);
 const brassMat=new T.MeshPhongMaterial({vertexColors:true,shininess:41,specular:0xbb7a39,side:T.DoubleSide});
 const glassMat=new T.MeshPhongMaterial({vertexColors:true,shininess:81,specular:0xeec5aa,side:T.DoubleSide});
 const both=mat({side:T.DoubleSide});
 const flatMap=(map,o={})=>new T.MeshBasicMaterial({vertexColors:true,map,...o});
 const group=(name,fn)=>batch(name,fn,hall,false);
 function stroke(path,r,c,m=brassMat,n=15,k=6){
  const curve=new T.CatmullRomCurve3(path.map(a=>V(...a))),g=new T.TubeGeometry(curve,n,r,k,false);
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function poly(points,c,m=both){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function star(x,y,z,r,c=milk,m=unlit,n=4,angle=0,neck=.296){
  face(Array.from({length:n*2},(_,j)=>{
   const a=angle+PI*j/n,w=j%2?r*neck:r;
   return [x+sin(a)*w,y+cos(a)*w]
  }),z,c,m)
 }
 function arc(y,w,h=w,n=34){
  return Array.from({length:n+1},(_,i)=>[-w*cos(PI*i/n),y+h*sin(PI*i/n)])
 }
 function frame(y,w,h,z,r,c,m=brassMat,n=34){
  stroke(arc(y,w,h,n).map(q=>[...q,z]),r,c,m,n,8)
 }
 function hoop(x,y,z,r,c=gold,m=brassMat,t=.026,k=25){ring(x,y,z,r,t,c,m,0,0,0,k)}
 const soft=new T.MeshBasicMaterial({map:halo,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.426});
 const woodMap=paint(768,512,(c,w,h)=>{
  c.fillStyle='#c49875';c.fillRect(0,0,w,h);
  for(let i=0;i<1651;i++){
   const y=rnd(0,h),x=rnd(-351,w),l=rnd(89,475);
   c.strokeStyle=sample(['#fff5d591','#521f1f79','#43112564','#70402483']);
   c.lineWidth=rnd(.34,2.2);c.beginPath();c.moveTo(x,y);
   c.bezierCurveTo(x+l*.33,y+rnd(-5,6),x+.76*l,y+rnd(-4,5),x+l,y);c.stroke()
  }
 });
 const oak=mat({map:woodMap});
 // A parquet field with radiating grain and an inlaid star border.
 const parquet=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#271625';c.fillRect(0,0,w,h);
  for(let j=-13;j<14;j++)for(let i=-13;i<14;i++){
   for(const turn of [0,1]){
    c.save();c.translate(w/2,h/2);c.rotate(PI/4);
    const unit=90.51;c.scale(unit,unit);c.translate(j*4-i,i+4*j);
    if(turn){c.translate(4,0);c.rotate(PI/2);c.translate(0,-1)}
    c.fillStyle=sample(['#a05a41','#ae6848','#b47250','#965441','#aa6248','#834139']);
    c.fillRect(.012,.012,3.98,.981);
    c.globalAlpha=.487;c.drawImage(woodMap.image,0,0,760,364,.027,.016,3.962,.959);
    c.globalAlpha=1;c.strokeStyle='#ffdb8969';c.lineWidth=.009;c.strokeRect(.039,.031,3.916,.913);
    c.restore()
   }
  }
 });
 const planks=mat({map:parquet});
 const border=paint(512,128,(c,w,h)=>{
  c.fillStyle='#163742';c.fillRect(0,0,w,h);
  for(const y of [5,12,23,105,116,123]){
   c.fillStyle='#df9b45';c.fillRect(0,y,w,y===12||y===116?4:2)
  }
  for(let j=0;j<8;j++){
   c.save();c.translate(32+j*64,64);c.rotate(PI/4);
   c.fillStyle=j%2?'#844045':'#226363';c.strokeStyle='#eda64b';c.lineWidth=2;
   c.fillRect(-21,-21,42,42);c.strokeRect(-21,-21,42,42);
   c.rotate(-PI/4);c.fillStyle='#ffdd87';c.beginPath();
   for(let i=0;i<8;i++){
    const a=i*PI/4,r=i%2?5:23;c.lineTo(r*sin(a),r*cos(a))
   }
   c.fill();c.restore()
  }
 });
 const edging=mat({map:border});
 group('斜拼花梨木與星形嵌條',()=>{
  b.emit(unitPlane,matrix(0,0,0,24.21,34.19,1,-PI/2,0,0),0xe1baaf,planks,3,4.25);
  for(const s of S){
   for(const [x,w,n] of [[9.778,.821,9],[8.953,.271,19],[7.042,.123,24]]){
    b.emit(unitPlane,matrix(x*s,.005,0,34,w,1,-PI/2,PI/2,0),0xffffff,edging,n,1)
   }
   b.emit(unitPlane,matrix(0,.006,s*14.43,19,.711,1,-PI/2,0,0),0xffffff,edging,7,1);
   box(s*12.252,9.47,0,.58,19.18,34.46,walnut);
   box(0,9.47,17.227*s,24.77,19.18,.51,0x56303c)
  }
 });
 const heaven=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#172042';c.fillRect(0,0,w,h);
  for(let i=0;i<31;i++){
   const x=rnd(0,w),y=rnd(0,h),r=rnd(70,196),g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,i%2?'#44649750':'#81478139');g.addColorStop(1,'#20183a00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<932;i++){
   const x=rnd(0,w),y=rnd(0,h),r=rnd(1,3);
   c.fillStyle=sample(['#f3cf7d','#fffbea','#97c3d8','#e68368']);c.fillRect(x,y,r,r);
   if(i%39===0){c.fillRect(x-6,y,14,r);c.fillRect(x,y-8,r,18)}
  }
  c.strokeStyle='#f4af52';c.lineWidth=3;
  for(const k of [16,29])c.strokeRect(k,k,w-2*k,h-2*k);
  c.lineWidth=2;c.strokeStyle='#ffbc6b60';
  for(const a of [0,PI/2,PI,PI*1.5]){
   c.save();c.translate(w/2,h/2);c.rotate(a);c.beginPath();
   c.moveTo(0,0);c.quadraticCurveTo(452,0,472,472);c.quadraticCurveTo(13,466,0,0);c.stroke();c.restore()
  }
  for(const r of [147,170,187,256]){c.beginPath();c.arc(512,512,r,0,2*PI);c.stroke()}
 });
 const skyPaint=flatMap(heaven);
 const bays=[-15.6,-10.4,-5.2,0,5.2,10.4,15.6],spring=9.375,apex=8.81;
 function vaultPoint(u,z,off=0){
  return [-(11.978-off)*cos(u*PI),spring+(apex-off)*sin(u*PI),z]
 }
 function rib(z,offset,w,d,c,m=both){
  const n=27;
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n;
   const p=(u,s,q)=>vaultPoint(u,z+w*s*.5,offset+q*d);
   poly([p(a,-1,1),p(a,1,1),p(b,1,1),p(b,-1,1)],c,m);
   for(const s of S)poly([p(a,s,0),p(a,s,1),p(b,s,1),p(b,s,0)],c,m)
  }
 }
 group('星圖桶拱與肋樑',()=>{
  for(let i=-1;i<=6;i++){
   const back=i*5.2-15.6,front=back+5.2;
   const g=new T.PlaneGeometry(1,1,36,1),pos=g.attributes.position;
   for(let k=0;k<2;k++)for(let j=0;j<=36;j++){
    pos.setXYZ(k*37+j,...vaultPoint(j/36,k===0?front:back));
    g.attributes.uv.setXY(k*37+j,j/6,k)
   }
   g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),0xffffff,skyPaint);g.dispose()
  }
  for(const z of bays){
   rib(z,0,.61,.479,walnut);
   rib(z,.439,.389,.124,wood);
   rib(z,.551,.131,.032,brass,brassMat);
   for(const s of S){
    frame(spring,11.613,8.451,z+s*.311,.053,gold,brassMat,36);
    box(s*11.064,5.069,z,1.198,10.138,.718,walnut,oak);
    for(const k of [-.231,.231])cyl(10.597*s,4.959,z+k,.16,.16,9.2,wood,oak,10);
    cyl(10.413*s,5.038,z,.099,.123,9.397,brass,brassMat,9);
    for(const [y,w,h,c] of [[.333,1.511,.623,walnut],[.691,1.483,.118,gold],[6.524,1.399,.111,brass],
      [8.915,1.593,.232,amber],[9.19,1.689,.281,walnut],[9.399,1.843,.106,gold]]){
     box(s*11.113,y,z,w,h,w*.773,c)
    }
    for(const side of S){
     const points=[[10.677,7.84],[10.312,9.47],[9.723,10.88],[8.354,12.919],[6.264,14.937],[4.22,16.171],[2.707,17.115]];
     for(const [k,p] of points.slice(1).entries())beam(s*points[k][0],points[k][1],z+side*.152,
      s*p[0],p[1],z+side*.152,.182,wood,base,8);
     stroke(points.map(([x,y])=>[s*x,y,z+side*.341]),.035,gold);
     hoop(s*9.641,11.404,z+side*.303,.628,brass,brassMat,.057,19);
     star(s*9.641,11.404,z+side*.367,.48,gold,brassMat,8);
     for(let j=2;j<points.length-1;j++)for(const f of [.211,.641]){
      const x=points[j][0]*(1-f)+f*points[j+1][0],y=points[j][1]*(1-f)+f*points[j+1][1];
      const top=spring+8.43*sqrt(1-(x/11.67)**2);
      beam(s*x,y,z+side*.213,s*x,top,z+side*.213,.053,brass,brassMat,6)
     }
    }
   }
  }
  for(const i of [2,4,6,8,10]){const [x,y]=vaultPoint(i/12,0,.36);
   box(x,y,0,.312,.373,34,wood);box(x,y-.205,0,.098,.066,34,gold,brassMat)}
 });
 // All the glasswork is drawn here. Each contour is dark lead with a
 // second thin copper stroke. The rose and the aisle lights share a palette.
 function vitrage(side){
  const W=side?640:1536,H=side?832:1536;
  return paint(W,H,(c,w,h)=>{
   const edge='#362345',wire='#efa845',light='#fff3b2',sky='#232e70';
   const fire=['#eba052','#ffb956','#fa7450','#ffcf76','#db5161','#ffdf84'];
   const herb=['#066774','#20888d','#2fb898','#7bd6b0','#97d782','#267895'];
   function paintPath(fill,width=7,gild=true){
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=edge;c.stroke();
    if(gild){c.lineWidth=width*.248;c.strokeStyle=wire;c.stroke()}
   }
   function disk(x,y,r,fill,width=8){
    c.beginPath();c.arc(x,y,r,0,TAU);paintPath(fill,width)
   }
   function diamond(x,y,r,fill=light,n=4,lim=.24,start=0){
    c.beginPath();for(let j=0;j<2*n;j++){
     const a=j*PI/n+start,l=r*(j%2?lim:1);
     c.lineTo(x+l*sin(a),y-l*cos(a))
    }
    c.closePath();paintPath(fill,r>29?6:2.3)
   }
   function leaf(x1,y1,x2,y2,r,color){
    const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1);
    c.save();c.translate(x1,y1);c.rotate(a);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.35*l,-r*1.52,.61*l,-r*.863,l,0);
    c.bezierCurveTo(.61*l,.219*r,.377*l,1.621*r,0,0);paintPath(color,r*.136+2.4);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.45*l,-.311*r,.911*l,0);paintPath(null,Math.max(1.8,r*.084));
    c.restore()
   }
   function iris(x,y,r,colors){
    c.save();c.translate(x,y);
    for(let j=0;j<8;j++){
     c.rotate(PI/4);leaf(0,0,0,-r,.339*r,colors[j%colors.length])
    }
    disk(0,0,.237*r,light,5);diamond(0,0,.19*r,wire);
    c.restore()
   }
   const R=w/2;
   c.save();c.beginPath();c.moveTo(0,h);c.lineTo(0,R);c.arc(R,R,R,PI,TAU);c.lineTo(w,h);c.clip();
   const bg=c.createLinearGradient(0,0,0,h);
   for(const [v,k] of [[0,'#182d55'],[.24,'#2c7393'],[.56,'#42928d'],[.82,'#4e6288'],[1,'#402f55']])bg.addColorStop(v,k);
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   // A dusk-blue fan with a single crescent. Brighter colours belong to
   // the actual recipe. The side bays use the same glass for one small sun.
   for(let j=0;j<11;j++){
    const u=w*(j+.5)/11;
    c.fillStyle=j%2?'#15264432':'#d5fffa11';c.fillRect(u-w/22,0,w/11,h);
    c.fillStyle='#1b1a38';c.fillRect(u-w/22,0,side?3:6,h)
   }
   c.save();c.translate(R,R);
   const radius=R*.917;
   for(let i=0;i<24;i++){
    c.rotate(TAU/24);
    c.beginPath();c.moveTo(0,0);c.lineTo(-R*.133,-radius);c.lineTo(R*.133,-radius);
    c.closePath();paintPath(i%3===0?'#37678b':i%3===1?'#518e9a':'#254867',side?4:9,false)
   }
   disk(0,0,radius*.825,'#242540',side?7:17);
   disk(0,0,radius*.79,'#f1ae5d',side?5:9);
   const haze=c.createRadialGradient(0,-radius*.25,0,0,-radius*.16,radius*.834);
   haze.addColorStop(0,side?'#fff0ba':'#4f8aaf');haze.addColorStop(.41,side?'#efa975':'#24537c');haze.addColorStop(1,'#20204d');
   disk(0,0,radius*.758,haze,side?5:8);
   for(let k=0;k<48;k++){
    const a=k*2.374,r=(.12+.56*abs(sin(7.358*k)))*radius;
    const x=sin(a)*r,y=cos(a)*r;
    if(!side&&abs(x)<206)continue;
    if(k%4)disk(x,y,radius*.007,'#ffde9c',1);
    else diamond(x,y,radius*.047,'#fff5c9')
   }
   if(side){
    diamond(0,0,radius*.417,'#73364d',6,.451);
    diamond(0,0,radius*.264,light,4)
   }else{
    // A narrow gap between the moon and the cork keeps both silhouettes.
    c.beginPath();c.arc(0,-257,156,-.48,PI+.48);
    c.bezierCurveTo(-68,-203,68,-203,138,-329);paintPath('#ffdd8c',9);
    diamond(0,-301,81,'#fff4b0',4,.261);
    for(const s of S)diamond(s*168,-129,29,'#ffd48c')
   }
   c.restore();
   const s=side?.526:1;
   c.save();c.translate(R,h);c.scale(s,s);
   for(const sign of S){
    c.save();c.scale(sign,1);
    const path=[[16,-38],[237,-121],[384,-183],[533,-323],[597,-579],[628,-752]];
    c.beginPath();c.moveTo(14,-46);c.bezierCurveTo(518,-96,552,-282,628,-762);
    paintPath(null,24);
    for(let j=0;j<path.length;j++){
     const [x,y]=path[j];
     if(j>0){
      leaf(x,y,x-168,y-99,51,sample(herb));leaf(x,y,x+89,y-164,42,sample(herb));
      if(j%2)iris(x-108,y-126,j===3?93:72,fire)
     }
     leaf(x,y,x+186,y+22,45,sample(herb))
    }
    c.restore()
   }
   if(!side){
    // The moon distillate: gilt bottle lip, turquoise glass, foaming
    // surface, a six-pointed star and a constellation of bubbles.
    c.save();c.translate(0,-524);
    c.beginPath();c.moveTo(-63,-308);c.lineTo(-67,-214);
    c.bezierCurveTo(-71,-143,-303,-91,-254,135);
    c.bezierCurveTo(-226,271,-107,312,0,327);
    c.bezierCurveTo(107,312,226,271,254,135);
    c.bezierCurveTo(303,-91,71,-143,67,-214);
    c.lineTo(63,-308);c.closePath();paintPath('#7dbdc5',18);
    const tincture=c.createLinearGradient(0,-84,0,293);
    tincture.addColorStop(0,'#45eabc');tincture.addColorStop(.54,'#1795b2');tincture.addColorStop(1,'#462879');
    c.beginPath();c.moveTo(-221,-16);c.bezierCurveTo(-8,66,94,-124,211,-38);
    c.bezierCurveTo(295,156,146,281,0,298);c.bezierCurveTo(-121,274,-292,186,-221,-16);
    paintPath(tincture,9);
    for(let j=0;j<26;j++){
     const a=TAU*j/26,r=rnd(137,181);
     disk(sin(a)*r,106+cos(a)*r*.713,rnd(4,14),sample(['#ffe988','#8cf5d8','#fa9a76']),3)
    }
    diamond(0,86,147,light,6,.431);diamond(0,86,79,'#f58956',6,.431);disk(0,86,24,light);
    for(const y of [-296,-236,-206]){
     c.beginPath();c.roundRect(-97,y,194,28,12);paintPath(wire)
    }
    diamond(0,-209,51,'#fc6863',4,.657);
    c.beginPath();c.roundRect(-71,-376,142,74,21);paintPath('#cd6840',11);
    for(const x of [-31,0,31]){c.beginPath();c.moveTo(x,-341);c.lineTo(x-5,-324);paintPath(null,4)}
    c.restore()
   }else iris(0,-313,199,fire);
   c.restore();
   // Framing bands keep the outer gold fillets crisp against dark oak.
   for(const [r,k] of [[18,sky],[39,wire],[49,sky],[65,light]]){
    c.beginPath();c.moveTo(r,h);c.lineTo(r,R);c.arc(R,R,R-r,PI,TAU);c.lineTo(w-r,h);
    c.strokeStyle=k;c.lineWidth=r===18?33:12;c.stroke()
   }
   c.restore();
   const img=c.getImageData(0,0,w,h),p=img.data;
   for(let i=0;i<p.length;i+=4){
    const value=rnd(-16,14);p[i]+=value;p[i+1]+=value;p[i+2]+=value
   }
   c.putImageData(img,0,0);
  })
 }
 const roseGlass=vitrage(false),aisleGlass=vitrage(true);
 const windowMat=flatMap(roseGlass,{alphaTest:.42,fog:false});
 const bayGlass=flatMap(aisleGlass,{alphaTest:.46,fog:false});
 function lancet(w,bottom,z,main=false){
  const h=w*(main?1:1.3),spring=bottom+h-w/2,r=w*.5;
  plane(0,bottom+h/2,z,w,h,0xffffff,main?windowMat:bayGlass);
  const layers=main?[[.252,.423,wood],[.118,.223,walnut],[.061,.107,gold],[0,.046,milk]]:
   [[.084,.148,wood],[.017,.086,gold],[0,.043,walnut]];
  for(let j=0;j<layers.length;j++){
   const [off,rad,color]=layers[j],f=z+.063+j*(main?.109:.077);
   frame(spring,r+off,r+off,f,rad,color,color===gold?brassMat:base,main?54:23);
   for(const s of S)box(s*(r+off),(spring+bottom)*.5,f,rad*1.97,spring-bottom,rad*1.978,color)
  }
  for(const s of S){
   if(!main)box(s*.617,bottom+h*.445,z+.087,.057,h*.889,.074,walnut);
   else{
    for(const x of [5.186,6.209])box(x*s,bottom+3.32,z+.129,.101,6.617,.139,walnut);
    for(let j=0;j<12;j++){
     const y=bottom+j*.62;
     star(s*(r+.127),y+.109,z+.541,.113,brass,brassMat,4)
    }
   }
  }
  box(0,bottom-.093,z+.219,w+.76,.236,.588,wood);
  box(0,bottom+.01,z+.269,w+.764,.058,.593,gold,brassMat)
 }
 group('星釀之月玫瑰窗與側廊花窗',()=>{
  lancet(13.821,2.513,-16.811,true);
  for(const s of S){
   at(8.921*s,0,-16.759,0,()=>{
    lancet(2.067,9.166,.019);
    box(0,8.332,.234,1.372,1.172,.451,green);
    hoop(0,8.334,.478,.493,gold,brassMat,.039,21);
    star(0,8.334,.534,.413,honey,brassMat,8);
    orb(0,8.334,.584,.132,.136,.069,ruby,glassMat,1)
   });
   for(let j=0;j<6;j++)at(s*11.854,0,-13+5.2*j,-PI/2*s,()=>lancet(3.472,6.821,0))
  }
 });
 function sconce(x,y,z,k=1){
  at(x,y,z,0,()=>{
   box(0,0,.066,.297,.754,.121,ebony);
   box(0,0,.264,.11,.101,.47,brass,brassMat);
   cyl(0,.068,.445,.317,.132,.242,walnut,base,6);
   cyl(0,.203,.445,.309,.311,.078,gold,brassMat,6);
   cyl(0,.599,.445,.277,.203,.716,0xffcb66,unlit,6);
   cyl(0,1.083,.445,.027,.367,.261,brass,brassMat,6);
   orb(0,1.236,.445,.073,.133,.073,gold,brassMat);
   for(let j=0;j<6;j++)at(0,0,.445,j*PI/3,()=>{
    beam(0,.168,.216,0,1.019,.301,.021,bronze,brassMat,5)
   });
   plane(0,.599,.681,2.631,2.631,0xff882a,soft)
  },k)
 }
 function wainscot(width,n){
  box(0,1.187,.31,width,2.342,.56,walnut);
  for(let j=0;j<n;j++){
   const x=(j+.5)*width/n-width/2,w=width/n-.107;
   box(x,1.092,.593,w,1.752,.074,brass,brassMat);
   box(x,1.092,.647,w-.096,1.673,.061,green);
   box(x,1.091,.688,w*.41,w*.41,.033,brass,brassMat,0,0,PI*.25);
   box(x,1.091,.714,w*.36,w*.36,.023,ink,base,0,0,PI*.25);
   star(x,1.091,.731,w*.212,honey,brassMat,8)
  }
  for(const [y,h,d,c] of [[.129,.252,.816,wood],[.263,.051,.826,brass],[2.087,.188,.734,wood],[2.219,.073,.759,gold],
   [2.31,.13,.895,walnut]])box(0,y,d/2,width,h,d,c)
 }
 group('借閱廳橡木雙扉與月相壁板',()=>{
  at(0,0,-16.927,0,()=>{
   wainscot(14.739,13);
   for(const s of S){
    box(7.153*s,5.954,.542,.321,11.908,.523,wood);
    cyl(7.153*s,5.411,.777,.072,.072,10.822,gold,brassMat,9);
    sconce(7.157*s,3.169,.78,.988)
   }
  });
  at(0,0,16.922,PI,()=>{
   // The interior face of the library door.
   const h=3.721,r=2.012;
   face([[-r,.03],...arc(h,r),[r,.03]],.102,ebony,both,.113);
   for(let i=-5;i<5;i++){
    const x=(i+.5)*.379,y=h+sqrt(r*r-x*x)-.152;
    box(x,y*.5,.238,.355,y,.164,i%2?walnut:cherry,oak)
   }
   for(const [w,z,t,c] of [[r+.241,.322,.343,wood],[r+.311,.618,.123,walnut],[r+.247,.68,.076,gold],[r+.038,.578,.131,bronze],
    [r-.042,.635,.048,honey]]){
    frame(h,w,w,z,t,c,brassMat);
    for(const s of S)box(s*w,h*.5,z,2*t,h,2*t,c)
   }
   for(const s of S){
    const x=.957*s;
    box(x,2.072,.365,1.66,2.81,.107,brass,brassMat);
    box(x,2.072,.432,1.521,2.663,.042,green);
    box(x,2.177,.473,.893,.893,.032,bronze,brassMat,0,0,PI/4);
    box(x,2.177,.515,.81,.81,.031,ink,base,0,0,PI/4);
    star(x,2.177,.541,.529,gold,brassMat,8);
    orb(x,2.177,.587,.152,.152,.063,mint,glassMat,1);
    for(const y of [.42,3.709]){
     box(x,y,.511,1.851,.107,.079,brass,brassMat);
     for(let j=-3;j<=3;j++)orb(x+.241*j,y,.564,.035,.035,.036,honey)
    }
    hoop(s*.294,1.409,.592,.139,gold,brassMat,.027,17);
    orb(s*.294,1.547,.557,.078,.082,.117,brass,brassMat);
    sconce(2.847*s,2.093,.521,1.248)
   }
   hoop(0,4.414,.388,.794,gold,brassMat,.067,31);
   cyl(0,4.414,.408,.718,.718,.116,indigo,base,32,PI/2);
   for(const s of S){
    box(.274*s,4.388,.538,.535,.634,.098,cherry,base,0,0,s*.109);
    box(.253*s,4.411,.601,.481,.586,.069,milk,base,0,0,s*.149);
    for(let j=0;j<4;j++)box(.249*s,4.247+.104*j,.641,.339,.02,.012,wood,base,0,0,s*.156)
   }
   box(0,4.306,.632,.057,.782,.031,ruby);
   // Recessed side lights and foliate panels.
   for(const s of S){
    at(s*6.902,0,0,0,()=>{
     wainscot(8.369,7);lancet(5.668,3.131,.153);
     for(const d of S){
      box(d*3.248,4.931,.208,.361,9.861,.416,wood);
      box(d*3.248,4.931,.47,.071,9.861,.118,gold,brassMat);
      sconce(d*3.248,4.771,.517,1.096)
     }
    });
    box(2.812*s,3.701,.294,.681,7.398,.488,walnut);
    for(let j=0;j<5;j++){
     const x=3.584+j*1.517;
     box(s*x,11.638,.271,.147,2.412,.161,wood);
     star(s*x,11.638,.371,.435,gold,brassMat,8)
    }
   }
   box(0,10.449,.249,20.472,.331,.551,walnut);box(0,10.483,.551,20.442,.067,.094,gold,brassMat);
   box(0,12.841,.254,20.118,.227,.439,wood);
   face([[-6.124,12.861],...arc(12.861,6.124,3.28),[6.124,12.861]],.491,indigo,both);
   frame(12.86,6.127,3.286,.524,.161,wood);
   frame(12.86,6.127,3.116,.617,.054,gold)
  });
 });
 // A hand-coloured lathe lets even the smaller bottles have a glass rim,
 // meniscus, specular strip, graduated tincture, neck and cork.
 const engraving=mat({map:paint(192,144,(c,w,h)=>{
  c.fillStyle='#ffedc1';c.fillRect(0,0,w,h);
  c.strokeStyle='#924732';c.lineWidth=7;c.strokeRect(4,4,w-8,h-8);
  c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);
  c.save();c.translate(64,72);
  for(let j=0;j<8;j++){
   c.rotate(PI/4);c.fillStyle=j%2?'#914230':'#375841';c.beginPath();
   c.ellipse(0,23,6,18,.289,0,TAU);c.fill()
  }
  c.restore();c.fillStyle='#682c23';
  for(let i=0;i<6;i++)c.fillRect(117,33+i*14,i%2?38:52,i===0?9:4)
 })});
 // Group the infusions by family so the aisle reads in broad bands.
 const spirits=[
  [0x2da695,0x5bc6b5,0x34848a,0x4971ac],[0xa84376,0xbb4c4f,0xda684b,0xaa483a],
  [0x535aaf,0x825b9a,0x4899c1,0x449eaa],[0xbc6c32,0xd68e36,0xb44946,0xd6804c],
  [0xbe4a76,0x9f4b81,0xb169a0,0xd4535d],[0x48885a,0x70a454,0x47997a,0x27887e]
 ];
 const spines=[0x641c32,0x6f2738,0x17334d,0x244636,0x973437,0x7a4929,0x77537c,0x394753];
 const flasks=[
  [[0,.64],[.08,.91],[.24,1],[.429,.944],[.533,.742],[.668,.335],[.847,.315],[.866,.416],[.94,.419],[.946,.251]],
  [[0,.77],[.055,.971],[.257,.912],[.479,.718],[.663,.44],[.741,.301],[.819,.304],[.824,.432],[.923,.437],[.939,.267]],
  [[0,.816],[.047,.939],[.299,.959],[.601,.951],[.708,.92],[.761,.462],[.816,.439],[.831,.541],[.913,.537],[.936,.341]]
 ];
 const bottleMeshes=flasks.map(profile=>new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),8));
 function bottle(x,y,z,w,h,col,variant){
  const g=bottleMeshes[variant],n=flasks[variant].length,p=g.attributes.position;
  b.emit(g,matrix(x,y,z,w,h,w,0,0,0),0xffffff,glassMat);
  const a=b.parts.get(glassMat).color,start=a.length-p.count*3;
  for(let i=0;i<p.count;i++){
   const row=i%n,meridian=Math.floor(i/n);
   const strength=[.412,1.211,1.417,.986,.696,.556,.413,.579,.777,.449][row];
   const c=tint(col).clone().multiplyScalar(strength);
   if(row>=5)c.lerp(tint(0x91bdd1),.317);
   if(meridian===0||meridian===8)c.multiplyScalar(1.251);
   if(meridian===7)c.lerp(tint(0xffeace),.163);
   a[start+i*3]=c.r;a[start+i*3+1]=c.g;a[start+i*3+2]=c.b
  }
  const neck=variant===2?.412:.292;
  cyl(x,y+.96*h,z,neck*w,neck*w*.848,.134*h,0x996338,base,7);
  cyl(x,y+h*.838,z,w*(neck+.111),w*(neck+.111),.032*h,gold,brassMat,8);
  const r=variant===1?.921:.957;
  if(variant===2||rnd()<.337){
   box(x,y+.392*h,z+w*r,w*1.061,.21*h,.014,0xffdca1,base);
   plane(x,y+.392*h,z+w*r+.009,w*1.036,h*.207,0xffffff,engraving)
  }else star(x,y+h*.258,z+w*1.008,w*.437,sample([honey,milk]),unlit,4);
  orb(x-w*.512,y+h*.509,z+w*(variant===1?.483:.666),w*.057,h*.116,.01,milk,unlit)
 }
 function books(x,y,z,w){
  const n=3+Math.floor(rnd(0,3));
  for(let i=0;i<n;i++){
   const h=rnd(.401,.841),depth=rnd(.339,.562),width=w/n,x0=x-w/2+width*(i+.5),color=sample(spines);
   at(x0,y,z,0,()=>{
    box(0,h*.5,0,width*.974,h,depth,color);
    box(0,h-.013,0,width*.761,.036,depth*.897,milk);
    for(const f of [.122,.777,.863])box(0,h*f,depth*.502,width*.941,.023,.011,i%2?brass:gold,brassMat);
    if(h>.528)box(0,h*.578,depth*.51,width*.479,width*.479,.012,gold,brassMat,0,0,.786)
   })
  }
 }
 function cabinet(width,rows,id){
  const h=1.271+.998*rows;
  box(0,h/2,.106,width,h,.198,ebony);
  box(0,.539,.631,width,1.078,.982,walnut,oak);
  const n=Math.round(width/.749);
  for(let i=0;i<n;i++)for(const y of [.377,.842]){
   const x=width/n*(i+.5)-width/2;
   box(x,y,1.152,width/n-.044,.423,.093,wood,oak);
   box(x,y,1.206,width/n-.124,.331,.037,sample([walnut,green,cherry]));
   box(x,y+.065,1.228,width/n*.449,.13,.034,brass,brassMat);
   box(x,y+.064,1.251,width/n*.326,.086,.019,milk);
   orb(x,y-.074,1.257,.069,.059,.081,gold,brassMat)
  }
  for(let j=0;j<=rows;j++){
   const y=1.209+j*.998;
   box(0,y,.691,width,.13,1.073,wood,oak);
   box(0,y-.041,1.227,width,.059,.052,brass,brassMat);
   if(j===rows)break;
   let start=-width/2+.196;
   while(start<width/2-.516){
    const space=width/2-.139-start;
    const large=space>.811&&rnd()<.212;
    const w=large?rnd(.669,.791):Math.min(space,rnd(.454,.693));
    const x=start+w*.5,z=rnd(.681,.833);
    if(large)books(x,y+.067,z,w);
    else bottle(x,y+.063,z,w*.426,rnd(.492,.837),sample(spirits[(id+Math.floor(j/3))%6]),Math.floor(rnd(0,3)));
    start+=w+.083
   }
  }
  for(const s of S){
   const x=s*(width*.5-.108);
   box(x,h*.5,.758,.191,h,1.146,walnut,oak);
   box(x,h*.5,1.369,.068,h,.059,copper,brassMat);
   for(let j=0;j<=rows;j++)box(x,1.194+j*.998,1.376,.142,.142,.083,gold,brassMat,0,0,PI*.25)
  }
  for(const [y,d,w,c] of [[.103,1.337,.158,walnut],[1.118,1.423,.184,amber],[1.181,1.427,.047,honey],
   [h+.092,1.376,.248,walnut],[h+.224,1.475,.063,gold],[h+.317,1.463,.114,wood]]){
   box(0,y,d*.5,width+.063,w,d,c)
  }
  box(0,h+.115,1.456,1.213,.386,.086,brass,brassMat);
  box(0,h+.115,1.512,1.077,.293,.041,green);
  for(const s of S)star(s*.433,h+.124,1.539,.092,gold,brassMat);
  const label=['I','II','III','IV','V','VI'][id%6];
  [...label].forEach((c,i)=>{
   const x=(i-(label.length-1)*.5)*.138;
   if(c==='I')box(x,h+.12,1.546,.039,.169,.029,honey);
   else for(const s of S)box(x+s*.042,h+.12,1.546,.03,.178,.022,honey,base,0,0,-s*.441)
  })
 }
 // Herbs dry beneath the warm copper pipes. Pair small bundles with the
 // colour of the tincture in the cabinet below.
 function dryingRack(col){
  for(const s of S)beam(1.576*s,7.53,1.874,1.576*s,6.23,1.874,.024,brass,brassMat,5);
  beam(-1.699,6.23,1.874,1.699,6.23,1.874,.046,brass,brassMat,7);
  for(let k=-1;k<=1;k++){
   const y=5.857-.12*cos(k*4);
   beam(k*1.013,6.243,1.872,k*1.013,y,1.872,.017,milk,base,4);
   at(k*1.013,y,1.872,k*.21,()=>{
    for(let j=-2;j<=2;j++){
     const dx=j*.104,dy=-.873-.173*cos(j*2.45),dz=.141*cos(j*4.832);
     beam(-dx*.315,.222,0,dx,dy,dz,.018,0x608153,base,4);
     for(const s of S)b.emit(ico,matrix(.577*dx+.076*s,-.424,.5*dz,.074,.212,.063,0,0,.487*s),s===1?0x528065:0x909143,flat);
     for(let m=0;m<3;m++)orb(dx,dy+.079*m,dz,.088,.126,.082,m===1?col[1]:col[0],flat)
    }
    cyl(0,0,0,.102,.112,.12,0xe59757,base,8);
    box(.077,-.213,.12,.18,.251,.021,milk,base,0,0,.318);
    box(.082,-.219,.14,.061,.061,.018,wine,base,0,0,.318)
   },k===0?1.124:.905,.058,k*.071)
  }
 }
 function librarySteps(){
  // A velvet-covered field guide stands open, marking the last rung used.
  for(const s of S){
   beam(s*.491,.08,2.816,s*.491,6.52,1.54,.084,amber,base,7);
   for(const y of [.213,.539,4.561,6.211]){
    const z=2.816-(y-.08)*.198;
    beam(s*.491,y,z,s*.491,y+.078,z-.015,.101,brass,brassMat,7)
   }
   cyl(.492*s,.136,2.814,.148,.148,.116,walnut,base,10,0,0,PI/2);
   orb(.491*s,6.552,1.548,.102,.167,.102,brass,brassMat,1)
  }
  for(let j=0;j<12;j++){
   const y=.498+j*.502,z=2.816-(y-.08)*.198;
   box(0,y,z,1.029,.083,.26,wood);
   box(0,y,z+.131,1.016,.021,.016,brass,brassMat)
  }
  at(0,1.547,2.59,.072,()=>{
   for(const s of S)at(0,0,0,0,()=>{
    box(s*.199,0,0,.392,.021,.48,wine);
    box(s*.197,.048,0,.37,.068,.457,milk);
    for(let j=0;j<5;j++)box(s*.189,.086,.046*j-.057,.267,.005,.01,walnut)
   },1,0,s*.107);
   box(-.067,.088,.118,.048,.011,.291,ruby);
   box(-.067,-.056,.257,.048,.295,.018,ruby)
  },1,.121)
 }
 group('藥劑陳列櫃與燙金手抄本',()=>{
  for(const s of S){
   for(let j=0;j<6;j++){
    at(11.882*s,0,-13+j*5.2,-s*PI/2,()=>{
     cabinet(4.39,5,j);
     if(j===1||j===3||j===5)dryingRack(j===3?[0xe5a647,0xffc577]:j===5?[0x944c88,0xd589c7]:[0xaf455a,0xe97a72]);
     if(j===4&&s===1)at(-.512,0,0,0,librarySteps)
    })
   }
   at(8.941*s,0,-16.843,0,()=>cabinet(2.947,6,3))
  }
  wall(9.673,7.288,1.656,1.137,6.653)
 });
 // The gears visibly mesh in pairs. Each opposite shaft turns at the
 // inverse ratio of the number of teeth on the two bronze wheels.
 const moving=[];
 function wheel(x,y,z,r,teeth,speed,c){
  const gear=group('月相傳動輪',()=>{
   hoop(0,0,0,r*.85,c,brassMat,.083*r,30);
   hoop(0,0,.042,r*.749,gold,brassMat,.021*r,24);
   for(let j=0;j<teeth;j++)at(0,0,0,0,()=>{
    box(0,r*.924,0,r*3.04/teeth,r*.187,.127,c,brassMat)
   },1,0,j*TAU/teeth);
   for(let j=0;j<6;j++)at(0,0,0,0,()=>{
    box(0,r*.461,0,r*.088,r*.755,.102,c,brassMat);
    orb(0,r*.672,.061,r*.069,r*.077,.046,gold,brassMat)
   },1,0,PI*j/3);
   cyl(0,0,.082,r*.249,r*.249,.163,brass,brassMat,13,PI/2);
   cyl(0,0,.169,r*.174,r*.174,.071,gold,brassMat,11,PI/2)
  });
  gear.position.set(x,y,z);moving.push([gear,speed])
 }
 group('蒸餾銅管與鎏金吊燈',()=>{
  for(const s of S){
   for(let j=0;j<3;j++){
    const x=s*(9.997-.377*j),y=7.582+.223*j,r=.149-.031*j;
    beam(x,y,-15.883,x,y,15.888,r,j===1?gold:copper,brassMat,12);
    for(let i=-5;i<=5;i++){
     const z=i*2.598;
     beam(x,y,z-.054,x,y,z+.054,r+.053,j===1?copper:gold,brassMat,9)
    }
    for(const d of S)stroke([[x,y,15.613*d],[x,y+.059,15.918*d],[x-.21*s,y+.371,16.014*d],
     [x-.594*s,y+1.257,16.019*d],[(8.619+.181*j)*s,8.939,16.601*d]],r,copper,brassMat,13,8)
   }
   for(let i=-3;i<=3;i++){
    const z=i*5.2;
    box(s*9.88,7.311,z,2.167,.102,.182,walnut);
    beam(s*9.124,7.297,z,s*9.124,10.882,z,.057,brass,brassMat,7);
    for(const d of S)orb(s*9.124,7.357,z+.129*d,.103,.096,.063,gold,brassMat);
    // A three-way valve climbs the face of every other bookcase upright.
    if(i%2===0){
     cyl(s*10.533,4.282,z,.118,.118,6.602,copper,brassMat,10);
     for(const y of [1.397,2.059,4.782,5.668,7.233]){
      cyl(s*10.533,y,z,.178,.178,.104,gold,brassMat,9)
     }
    }
   }
   for(const z of [-10.4,0,10.4]){
    const x=s*7.686;
    beam(x,8.618,z,x,13.963,z,.033,brass,brassMat,6);
    for(const [y,r] of [[8.804,.196],[9.264,.119],[10.232,.092],[10.897,.187],[11.194,.078]]){
     orb(x,y,z,r,r*1.613,r,gold,brassMat,1)
    }
    at(x,7.696,z,0,()=>{
     cyl(0,1.032,0,.147,.547,.451,brass,brassMat,8);
     cyl(0,.801,0,.55,.567,.101,gold,brassMat,8);
     cyl(0,.163,0,.419,.303,1.156,0xffdc89,unlit,8);
     for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
      beam(0,.801,.469,0,-.461,.333,.034,bronze,brassMat,6);
      box(0,.17,.396,.159,.169,.037,brass,brassMat,0,0,PI/4);
      star(0,.17,.427,.078,milk)
     });
     cyl(0,-.47,0,.431,.331,.152,brass,brassMat,8);
     cyl(0,-.672,0,.361,.076,.264,walnut,base,8);
     orb(0,-.96,0,.117,.259,.116,mint,glassMat,1);
     plane(0,.119,.461,4.634,4.634,0xff882e,soft)
    })
   }
   for(const z of [-10.4,0,10.4]){
    wheel(9.234*s,8.706,z+.285,.859,24,.193,brass);
    wheel(8.267*s,9.453,z+.285,.506,14,-.193*24/14,gold);
    beam(8.274*s,9.468,z,9.312*s,8.661,z,.123,walnut,base,8)
   }
   // Paired falling silk banners frame the north rose.
   const x=7.372*s;
   box(x,12.292,-15.849,1.121,.127,.172,gold,brassMat);
   face([[x-.461,12.291],[x+.461,12.291],[x+.461,6.023],[x,5.422],[x-.461,6.023]],-15.783,wine,both);
   for(const d of S){
    box(x+d*.387,9.126,-15.751,.037,6.308,.047,brass,brassMat);
    beam(x+d*.387,6.041,-15.751,x,5.543,-15.751,.024,gold,brassMat,6)
   }
   for(const y of [7.192,9.123,10.846]){
    star(x,y,-15.738,.339,gold,brassMat,8);
    star(x,y,-15.71,.152,milk)
   }
  }
 });
 group('天文鐘與月相',()=>{
  at(0,8.276,16.014,PI,()=>{
   cyl(0,0,0,2.231,2.231,.284,walnut,base,46,PI/2);
   cyl(0,0,.165,2.075,2.075,.068,ink,base,46,PI/2);
   for(const [r,t,c] of [[2.208,.109,bronze],[2.079,.041,honey],[1.839,.036,brass],[1.114,.067,brass]]){
    hoop(0,0,.224,r,c,brassMat,t,52)
   }
   for(let j=0;j<60;j++)at(0,0,.246,0,()=>{
    box(0,1.937,0,j%5?.031:.069,j%5?.091:.172,.041,j%5?brass:honey,brassMat);
    if(!(j%5))star(0,1.571,.024,.184,honey,brassMat,4)
   },1,0,j*TAU/60);
   for(const s of S){
    box(2.141*s,3.021,0,.074,2.331,.117,gold,brassMat);
    hoop(2.141*s,3.943,0,.479,brass,brassMat,.061,26)
   }
  });
  for(let i=-5;i<=5;i++){
   const a=PI*i/13,x=5.448*sin(a),y=12.845+2.521*cos(a);
   const rim=[],phase=-cos(abs(i)*.514);
   for(let k=0;k<=22;k++){
    const f=k*PI/22;
    rim.push([x+(i<0?-1:1)*sin(f)*.408,y+.408*cos(f)])
   }
   for(let k=21;k>=1;k--){
    const f=k*PI/22;
    rim.push([x+(i<0?-1:1)*phase*sin(f)*.408,y+.408*cos(f)])
   }
   face(rim,16.061,honey,unlit);
   hoop(x,y,16,.464,brass,brassMat,.028,21)
  }
 });
 wheel(0,8.276,15.644,.976,32,.096,gold);
 for(const s of S){
  wheel(s*2.013,6.498,16.097,.839,24,.132*s,copper);
  wheel(s*2.449,7.551,16.097,.487,14,-.132*s*24/14,gold)
 }
 for(const [length,speed] of [[1.922,.234],[1.361,.0195]]){
  const hand=group('星時針',()=>{
   box(0,length*.342,0,.072,length*1.198,.042,honey,brassMat);
   star(0,length*.848,.047,.214,honey,unlit,4);
   orb(0,0,0,.228,.228,.124,ruby,glassMat,1)
  });hand.position.set(0,8.276,15.431-length*.081);moving.push([hand,speed])
 }
 // Shafts of light are soft at their edges. The individual colour channels
 // are projected from the very same painted windows onto the parquet.
 const shaftMap=paint(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(const [x,a] of [[0,0],[.109,.07],[.203,.24],[.417,.53],[.635,.611],[.816,.318],[1,0]]){
   g.addColorStop(x,'rgba(255,235,167,'+a+')')
  }
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<59;i++){
   const x=rnd(23,483),k=rnd(3,31),a=rnd(.032,.163);
   const b=c.createLinearGradient(x-k,0,x+k,0);
   b.addColorStop(0,'#fff9ba00');b.addColorStop(.5,'rgba(255,245,204,'+a+')');b.addColorStop(1,'#fff9ba00');
   c.fillStyle=b;c.fillRect(x-k,0,k*2,h)
  }
  const f=c.createLinearGradient(0,0,0,h);
  f.addColorStop(0,'#ffffff');f.addColorStop(.36,'#ffffffbb');f.addColorStop(1,'#ffffff00');
  c.globalCompositeOperation='destination-in';c.fillStyle=f;c.fillRect(0,0,w,h)
 });
 const overlay=(map,opacity)=>flatMap(map,{opacity,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
 const beams=overlay(shaftMap,.17),sunny=overlay(halo,.433);
 function projection(src){
  const m=paint(512,512,(c,w,h)=>{
   c.filter='blur(3px)';c.drawImage(src.image,12,10,w-24,h-24);
   c.filter='none';c.globalCompositeOperation='destination-in';
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,'#ffffff79');g.addColorStop(.74,'#ffffff');g.addColorStop(.991,'#ffffff00');
   c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  return overlay(m,.372)
 }
 const projectionNorth=projection(roseGlass),projectionAisle=projection(aisleGlass);
 function quad(tl,tr,bl,br,c,m){
  const g=new T.PlaneGeometry(1,1);
  [tl,tr,bl,br].forEach((p,i)=>g.attributes.position.setXYZ(i,...p));
  g.computeVertexNormals();b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 group('窗格投影與晨曦',()=>{
  plane(.151,9.839,-16.287,16.216,16.216,0x4195a6,soft);
  plane(-.104,12.416,-16.073,5,5,0xfda765,soft);
  for(let i=0;i<6;i++){
   const z=-13+5.2*i;
   for(const s of S){
    plane(11.279*s,8.872,z,6.863,7.936,0xffad61,sunny,-s*PI/2);
    plane(10.513*s,3.739,z,2.843,6.498,0x996033,soft,-s*PI/2)
   }
   if(i===5)continue;
   const x=-10.982,dx=3.679,off=3.771;
   quad([x,10.266,z-1.363],[x,10.266,z+1.363],
    [dx,.29,z+off-2.493],[dx,.29,z+off+2.493],0xe9ae87,beams);
   quad([x,7.591,z],[x,11.49,z],[dx-1.671,-.81,z+off],[dx+3.249,1.143,z+off],0xfda06a,beams);
   const u=z+3.111;
   quad([3.65,.011,u-.622],[3.65,.011,u+3.456],
    [-7.91,.011,u-3.461],[-7.91,.011,u+.608],0xffe8db,projectionAisle);
   plane(-2.16,.014,u,12.741,4.693,0xe77365,soft,-.239,-PI/2)
  }
  quad([-.847,.012,3.267],[10.121,.012,3.267],[-5.914,.012,-12.66],[5.111,.012,-12.66],0xffe0ac,projectionNorth);
  for(let i=0;i<4;i++){
   const x=i*3.324-5.21;
   quad([x-1.231,13.684,-16.106],[x+1.695,13.001,-16.106],
    [x+2.731,-.544,2.371],[x+8.084,.241,2.371],0x4db5c4,beams)
  }
  for(const s of S){
   for(const z of [-10.4,0,10.4]){
    plane(7.842*s,.014,z,7.21,8.384,0xe38933,soft,0,-PI/2)
   }
  }
 });
 const count=616,particles=new T.BufferGeometry();
 const centres=Array.from({length:count},()=>[rnd(-10.8,10.8),rnd(.001,1),rnd(-15.3,15.3),rnd(0,TAU)]);
 const pos=new T.BufferAttribute(new Float32Array(count*3),3),color=new T.BufferAttribute(new Float32Array(count*3),3);
 particles.setAttribute('position',pos);particles.setAttribute('color',color);
 const dust=new T.Points(particles,new T.PointsMaterial({map:halo,vertexColors:true,size:.233,
  blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
 dust.name='窗邊金屑';dust.frustumCulled=false;hall.add(dust);
 function move(t){
  for(const [part,speed] of moving)part.rotation.z=t*speed;
  for(let i=0;i<count;i++){
   const [x,y,z,a]=centres[i],v=(y+.009*t)%1;
   const strength=pow(.531+.467*sin(a+t*1.407),3.751)*sin(PI*v);
   pos.setXYZ(i,x+.471*cos(t*.681+a),v*12.118,z+.314*sin(t*.351+a));
   color.setXYZ(i,strength,strength*.827,strength*(i%3?.381:1))
  }
  pos.needsUpdate=true;color.needsUpdate=true;
  beams.opacity=.165+.016*sin(t*.821)
 }
 move(0);api.tick(move);
}

