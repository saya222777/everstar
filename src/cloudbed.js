'use strict';
// The footboard faces local +Z. A single quarter-turn places the whole suite on
// the west wall. Fabric UVs follow the folds, so the embroidery bends with them.
function buildCloudBed(api){
 const {sin,cos,pow,abs}=Math,sides=[-1,1],X=-6.08,Z=-.65;
 const nightwood=0x422231,wood=0x6d3541,copper=0xad5c41,gold=0xe9a955,
  champagne=0xffdb91,cream=0xfff4df,milk=0xfffaf1,rose=0xcf607d,leaf=0x386c63;
 const themes=[
  ['玫瑰初雪','#b2456a','#eb8c9e','#ffc4c3','#7c3659','#ffc578',0xff7e92],
  ['紫藤暮星','#483983','#9173c4','#dec3ff','#30265d','#ffda87',0xbd8bff],
  ['薄荷晨露','#146e77','#55adab','#ace6d1','#194763','#ffcb80',0x7fffe7],
  ['杏糖琥珀','#bb5430','#eda250','#ffe1a1','#813647','#ffe493',0xffbd5f]
 ];
 let selected=api.get('coverlet',0);
 const brocade=mat({side:T.DoubleSide}),ribbon=mat({side:T.DoubleSide});
 const lace=mat({side:T.DoubleSide}),shadeSilk=mat({side:T.DoubleSide});
 const satin=mat({side:T.DoubleSide}),pale=mat({side:T.DoubleSide});
 const voile=mat({side:T.DoubleSide,transparent:true,opacity:.625,depthWrite:false});
 const polished=cached('cloudbed-pearl',()=>new T.SphereGeometry(1,14,10));
 function pearl(x,y,z,w,h,d,c,m=base,ry=0,rx=0,rz=0){
  b.emit(polished,matrix(x,y,z,w,h,d,rx,ry,rz),c,m)
 }
 function strip(nx,ny,point,m,c=0xffffff){
  const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...point(i%(nx+1)/nx,Math.floor(i/(nx+1))/ny));
  g.computeVertexNormals();
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 function cord(path,r,c=gold,m=base,n=6,k=20){
  const curve=new T.CatmullRomCurve3(path.map(pt=>V(...pt)));
  const g=new T.TubeGeometry(curve,k,r,n,false);
  b.emit(g,matrix(0,0,0,1,1,1,0,0,0),c,m);g.dispose()
 }
 const row=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n));
 function glint(x,y,z,s,c=champagne,m=unlit){
  cyl(x,y+.731*s,z,.001,.728*s,1.47*s,c,m,4);
  cyl(x,y-.731*s,z,.728*s,.001,1.47*s,c,m,4)
 }
 function thread(c,path,colour,w=2){
  c.beginPath();for(const [x,y] of path)c.lineTo(x,y);
  c.strokeStyle=colour;c.lineWidth=w;c.stroke()
 }
 function aster(c,x,y,r,spokes,colour,k=.26){
  c.fillStyle=colour;c.beginPath();
  for(let j=0;j<spokes*2;j++){
   const a=j*PI/spokes,f=j%2?k:1;c.lineTo(x+sin(a)*r*f,y+cos(a)*r*f)
  }
  c.fill()
 }
 function oval(c,x,y,w,h,fill,tilt=0,line=null){
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,TAU);c.fillStyle=fill;c.fill();
  if(line){c.lineWidth=2;c.strokeStyle=line;c.stroke()}
 }
 function tapestry(i){
  const [,field,ground,petal,shade,threadGold]=themes[i];
  const texture=paint(1024,1024,(c,w,h)=>{
   c.lineJoin='round';c.lineCap='round';
   const g=c.createLinearGradient(0,0,w,h);
   [shade,field,ground,field,shade].forEach((s,j)=>g.addColorStop(j/4,s));
   c.fillStyle=g;c.fillRect(0,0,w,h);
   // The diamond stitches pass beneath the floral borders.
   for(let j=-8;j<16;j++)for(const s of sides){
    const off=s>0?0:1024;
    const pts=[[off,j*128],[1024-off,j*128+1024]];
    thread(c,pts,shade+'60',5);c.setLineDash([4,4]);thread(c,pts,petal+'ab',2);c.setLineDash([])
   }
   for(let y=0;y<17;y++)for(let x=y%2;x<17;x+=2){
    const px=x*64,py=y*64;
    oval(c,px,py,7,7,shade+'5a');aster(c,px,py,9,4,threadGold,.42);
    aster(c,px,py+64,8,4,'#ffffdc8f')
   }
   function flower(x,y,r){
    c.save();c.translate(x,y);c.scale(r/52,r/52);
    const n=[8,6,5,12][i];
    for(let k=0;k<n;k++){
     c.rotate(TAU/n);
     oval(c,0,23,i===3?7:13,23,k%2?ground:petal,i===0?.312:0,threadGold);
     oval(c,0,19,3,13,threadGold)
    }
    oval(c,0,0,16,16,shade,0,threadGold);aster(c,0,0,13,n,'#fff2c0',.47);c.restore()
   }
   for(const [d,lw,v] of [[52,64,shade],[29,7,threadGold],[81,5,threadGold],[91,2,petal],[104,4,threadGold]]){
    c.strokeStyle=v;c.lineWidth=lw;c.strokeRect(d,d,w-d*2,h-d*2)
   }
   c.save();c.translate(512,512);
   for(let j=0;j<4;j++){
    for(let k=-7;k<=7;k++){
     const x=k*63;
     aster(c,x,-456,k%2?16:22,i===1?6:4,threadGold,.35);
     if(k>-7)oval(c,x-31.5,-456,4,4,petal)
    }
    const vine=row(125,f=>[f*746-373,-373+13*cos(f*TAU*5)]);
    thread(c,vine,threadGold,3);
    for(let k=-9;k<=9;k++){
     const y=-373+13*cos((k+9)*PI*5/9);
     if(k%2)oval(c,k*41.42,y,8,16,petal,k*.657,threadGold);
     else aster(c,k*41.42,y,15,4,threadGold)
    }
    flower(-341,-341,62);c.rotate(PI/2)
   }
   c.restore();
   c.save();c.translate(512,431);
   for(const [r,l,v] of [[230,8,threadGold],[219,4,petal],[196,12,shade],[176,4,threadGold],[163,2,threadGold]]){
    c.strokeStyle=v;c.lineWidth=l;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
   }
   for(let j=0;j<32;j++){
    c.rotate(TAU/32);
    aster(c,0,-197,j%2?7:14,4,threadGold,.31);
    oval(c,0,-257,11,32,j%2?ground:field,j%2?.43:-.43,threadGold);
    oval(c,0,-257,4,16,petal,j%2?.43:-.43);
    aster(c,0,-296,8,4,threadGold)
   }
   oval(c,0,0,157,157,shade,0,threadGold);
   if(i===1){
    oval(c,-14,-2,111,111,'#ffdf98');oval(c,29,-31,103,103,shade);
    aster(c,44,-6,68,8,'#fff3c0');aster(c,81,-80,19,4,threadGold);aster(c,-7,48,19,4,threadGold)
   }else{
    for(let j=0;j<8;j++){
     c.rotate(PI/4);oval(c,0,91,22,51,j%2?field:ground,i===2?.3:0,threadGold);
     aster(c,0,119,22,4,threadGold)
    }
    flower(0,0,106)
   }
   c.restore();
   for(let j=0;j<7;j++){
    const x=206+j*102;
    if(j%2===0)flower(x,796,50);else aster(c,x,796,39,8,'#ffdb94')
   }
   for(let j=0;j<h;j+=3){
    c.fillStyle=j%2?'#ffeace13':'#42152c0f';c.fillRect(0,j,w,1);c.fillRect(j,0,1,h)
   }
  });
  texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;return texture
 }
 const patterns=themes.map((_,i)=>tapestry(i));
 const gilded=paint(384,768,(c,w,h)=>{
  c.fillStyle='#ffffff';c.fillRect(0,0,w,h);
  for(let j=0;j<9;j++)for(let i=0;i<5;i++){
   const x=36+i*76,y=39+j*86;
   if((j+i)%2===0)aster(c,x,y,11,4,'#bf8a8c');
   else for(let k=0;k<5;k++)oval(c,x+7*cos(k*1.257),y+7*sin(k*1.257),4,5,'#eed5bb')
  }
  for(const x of [12,21,w-12,w-21])thread(c,[[x,0],[x,h]],'#b87e64',4);
  for(let j=0;j<768;j+=3){c.fillStyle='#6143570d';c.fillRect(0,j,w,1)}
 });
 satin.map=gilded;pale.map=gilded;
 function dress(){
  const [,main,mid,light,deep]=themes[selected];
  brocade.map=patterns[selected];brocade.needsUpdate=true;
  ribbon.color.set(mid);lace.color.set(light);shadeSilk.color.set(deep);
  satin.color.set(main);pale.color.set(light);voile.color.set(light)
 }
 dress();
 function flower(x,y,z,size,angle=0,tilt=0){
  at(x,y,z,angle,()=>{
   for(let i=0;i<8;i++){
    const a=i*2.4,r=.114-.008*i;
    orb(r*cos(a),r*sin(a),i*.013,.094,.128,.049,0xffffff,i%3?ribbon:lace,size>.654?1:0,a)
   }
   orb(0,0,.098,.078,.072,.047,champagne,base,1)
  },size,tilt)
 }
 function swirl(x,y,z,r,h,depth){
  const path=row(27,t=>[x+r*cos(t*9.42),y+t*h,z+depth*sin(t*9.42)]);
  cord(path,.017,leaf,base,5,35);
  for(let k=0;k<path.length;k++){
   const [px,py,pz]=path[k];
   at(px,py,pz,k*.38,()=>{
    orb(.061,.017,0,.098,.048,.041,k%2?0x4c885d:0x649a76,base,0,.71)
   },1,.32,k%2?.442:2.73);
   if(k%6===0)flower(px,py,pz+.045,.524)
  }
 }
 function petalLamp(x,y,z,s){
  at(x,y,z,0,()=>{
   cyl(0,.116,0,.074,.122,.109,gold,base,8);
   for(let j=0;j<6;j++)at(0,0,0,j*TAU/6,()=>{
    orb(0,.008,.077,.071,.129,.051,0xffffff,j%2?lace:ribbon,0)
   },1,-.267);
   orb(0,-.091,0,.094,.114,.089,0xffe5a2,unlit,1);
   glint(0,-.257,0,.064)
  },s)
 }
 function garland(x,y,z,u,v,w,n,fall){
  const path=row(n*2,f=>[x+(u-x)*f,y+(v-y)*f-fall*sin(f*PI),z+(w-z)*f]);
  cord(path,.012,gold,base,5,n*3);
  for(let j=1;j<n;j++){
   const [px,py,pz]=path[j*2];
   const d=.054+.037*(j%3);
   beam(px,py,pz,px,py-d,pz,.008,champagne,base,4);
   if(j%2===0)petalLamp(px,py-d-.076,pz,.677);
   else glint(px,py-d-.054,pz,.064)
  }
 }

 function cushion(x,y,z,w,h,depth,angle,tilt,roll,fabric,piping){
  at(x,y,z,angle,()=>{
   function point(u,v,side){
    const a=2*u-1,b=1-v*2;
    const r=pow(Math.max(0,(1-a*a)*(1-b*b)),.322);
    const fold=.023*cos(11.7*a+4*b)*pow(abs(b),4)+.027*cos(13.6*b+3.1*a)*pow(abs(a),4);
    return [a*.5*w*(.962+.061*b*b),b*.5*h*(.94+.095*a*a),depth*(side*r+fold)]
   }
   for(const s of sides)strip(16,13,(u,v)=>point(u,v,s),fabric);
   const edge=[];
   for(let i=0;i<4;i++)for(let j=0;j<7;j++){
    const f=j/7;edge.push(point([f,1,1-f,0][i],[0,f,1,1-f][i],0))
   }
   cord([...edge,edge[0]],.012,piping,base,5,34);
   for(const s of sides)for(const k of sides){
    const x=s*w*.516,y=k*h*.513;
    orb(x,y,0,.032,.031,.032,piping,base,1)
   }
  },1,tilt,roll)
 }
 function bedding(){
  // Rounded, piped mattress and a skirt of individually gathered pleats.
  box(0,.682,-.114,3.504,.443,3.835,cream);
  for(const s of sides){
   const skirt=(u,v)=>{
    const phase=TAU*u*15+.221*sin(v*PI);
    return [s*(1.814+.117*v+.039*cos(phase)),.738-.526*v+v*.021*sin(phase),-2.064+3.781*u]
   };
   strip(75,9,skirt,lace);
   for(const v of [.862,.948])cord(row(77,t=>skirt(t,v)),.011,champagne,base,4,91)
  }
  // A rounded turn at each edge of the mattress makes the border hang down.
  function down(u,v,loft=0){
   const a=2*u-1,q=abs(a),f=clamp((q-.844)/.156,0,1),toe=clamp((v-.817)/.183,0,1);
   const flat=1-Math.max(f,toe);
   const x=Math.sign(a)*(Math.min(q,.844)*1.989+.169*sin(f*1.546)+.037*f*cos(34*v));
   const z=-1.099+3.479*Math.min(v,.817)+.192*sin(toe*1.541)+.029*toe*cos(a*17);
   const puff=pow(abs(sin(u*PI*8)*sin(v*PI*8)),.642);
   const y=1.137-.547*f*f-.396*toe*toe+.067*f*toe+.057*puff*flat+
    .021*cos(13*u+4*v)*sin(4.949*v)+.009*sin(a*23+.3*v)+.016*cos(22*v+4*u)*Math.abs(a)+loft;
   return [x,y,z]
  }
  strip(79,68,down,brocade);
  for(const u of [0,1])cord(row(40,f=>down(u,f,.007)),.019,gold,base,5,56);
  for(const v of [0,1])cord(row(40,f=>down(f,v,.007)),.019,champagne,base,5,56);
  const hem=(u,v)=>{
   const [x,y,z]=down(u,.017+.126*v+.011*sin(u*8.376),0);
   return [x,y+.091+.057*sin(PI*v)+.025*sin(21*u),z+.011*cos(u*20)]
  };
  strip(63,13,hem,pale);
  for(const v of [.039,.913,.994])cord(row(42,f=>hem(f,v)),.013,v===.913?cream:gold,base,5,56);
  // The back cushions press into each other. Two front ones pick up the
  // theme colours, with a smaller embroidered bolster between them.
  for(const s of sides){
   cushion(s*.817,1.421,-1.614,1.651,1.018,.262,-s*.096,-.349,-s*.036,voileInner,champagne);
   cushion(s*1.086,1.457,-1.259,.956,.834,.231,-s*.291,-.231,-s*.166,satin,gold);
   cushion(s*.652,1.392,-1.039,.673,.576,.206,-s*.19,-.181,s*.142,lace,cream);
   pearl(s*1.052,1.457,-1.023,.079,.081,.038,gold)
  }
  cushion(0,1.376,-.878,.791,.636,.213,0,-.176,0,brocade,champagne);
  for(let j=-5;j<=5;j++){
   const [x,y,z]=down(.5+j*.074,1);
   beam(x,y+.031,z,x,y-.068,z+.032,.009,gold,base,4);
   glint(x,y-.079,z+.033,.033,champagne,base)
  }
 }
 const voileInner=mat({side:T.DoubleSide,color:0xfff4e2});
 function headboard(){
  function outline(w,h){
   const points=[[-w,.381],[w,.381]];
   for(let k=0;k<=48;k++){
    const u=k/48,x=w*(1-u*2);
    points.push([x,h+.351*cos(PI*x/w)+.133*cos(3*PI*x/w)])
   }
   return points
  }
  const rows=[[1.884,2.54,-2.315,wood,base],[1.81,2.488,-2.221,gold,base],[1.737,2.414,-2.157,nightwood,base],[1.66,2.323,-2.083,0xffffff,ribbon]];
  for(const [w,h,z,c,m] of rows)face(outline(w,h),z,c,m,.102);
  cord(outline(1.755,2.433).slice(2).map(([x,y])=>[x,y,-2.003]),.038,champagne,base,7,56);
  for(let j=-3;j<=3;j++){
   const h=2.36+.379*cos(j*.745);
   pearl(j*.46,1.492,-1.994,.273,h-1.492,.137,0xffffff,ribbon);
   glint(.459*j,h-.193,-1.894,.051,champagne,base)
  }
  for(const s of sides){
   cord([[0,2.829,-2.043],[.471*s,2.644,-2.03],[1.108*s,2.721,-2.04],[1.441*s,2.456,-2.047],[1.781*s,2.489,-2.071]],.021,gold);
   for(let i=0;i<3;i++)flower(s*(1.166+i*.233),2.617-i*.117,-2.018,.676-i*.073)
  }
  // A repoussé brass moon framed by twinkling teardrops on the high back.
  const crescent=[];
  for(let j=0;j<=36;j++){
   const a=1.087+4.113*j/36;crescent.push([cos(a)*.326,sin(a)*.326])
  }
  for(let j=0;j<=36;j++){
   const a=-1.561-3.161*j/36;crescent.push([.151+.267*cos(a),.289*sin(a)])
  }
  at(0,3.286,-2.017,0,()=>{
   ring(0,0,-.042,.527,.029,gold);
   ring(0,0,-.047,.476,.012,champagne,unlit);
   face(crescent,0,champagne,base,.093);glint(.146,.026,.097,.133);
   for(let j=0;j<12;j++)glint(.527*sin(j*PI/6),.527*cos(j*PI/6),0,j%3?.043:.087,champagne,base)
  });
  for(const s of sides){
   beam(s*.341,2.871,-2.038,s*.15,2.632,-2.038,.027,gold);
   garland(.406*s,3.746,-2.123,1.796*s,4.02,-2.123,5,.492)
  }
 }
 function bedframe(){
  shadow(0,.004,-.144,4.747,4.911);
  shadow(0,.005,-.126,4.413,4.736);
  box(0,.449,-.123,3.436,.326,4.112,nightwood);
  for(const h of [.361,.516,.642])box(0,h,-.123,3.527,.043,4.116,h===.516?wood:gold);
  for(const s of sides){
   for(const z of [-2.212,1.927]){
    const x=s*1.899;
    cyl(x,2.247,z,.073,.115,4.334,nightwood,base,12);
    cyl(x,.216,z,.161,.173,.417,wood);
    cyl(x,.331,z,.193,.196,.083,champagne);
    for(const h of [.068,.534,.701,1.198,2.349,3.983,4.24])cyl(x,h,z,.129,.142,.083,brassTone);
    for(const h of [1.123,4.317]){
     pearl(x,h,z,.169,.196,.171,copper);
     cyl(x,h,z,.177,.179,.032,champagne)
    }
    glint(x,4.683,z,.161,brassTone,base);
    beam(x,4.313,z,x,4.889,z,.021,copper,base,6);
    pearl(x,4.904,z,.046,.057,.046,champagne);
    swirl(x,2.539,z,.137,1.514,.129)
   }
   box(s*1.866,4.176,-.146,.146,.191,4.221,wood);
   box(s*1.892,4.275,-.142,.136,.056,4.238,gold);
   box(0,4.184,s>0?1.929:-2.209,3.843,.187,.154,wood);
   box(0,4.286,s>0?1.929:-2.209,3.86,.051,.161,gold)
  }
  box(0,.541,1.982,3.741,.436,.172,wood);
  box(0,.555,2.072,3.53,.278,.051,nightwood);
  box(0,.559,2.104,3.419,.219,.043,0xffffff,shadeSilk);
  for(const h of [.378,.721])box(0,h,2.098,3.592,.031,.052,gold);
  for(let j=-7;j<=7;j++)glint(j*.212,.553,2.146,j%2?.033:.052,champagne,base);
  headboard()
 }
 const brassTone=0xc7804a;

 function tassel(x,y,z){
  at(x,y,z,0,()=>{
   orb(0,-.008,0,.076,.077,.077,champagne,base,1);
   cyl(0,-.112,0,.037,.054,.087,gold);
   cyl(0,-.24,0,.052,.113,.231,0xffffff,satin);
   for(let j=0;j<8;j++){
    const t=j*TAU/8;
    beam(.039*sin(t),-.136,.039*cos(t),.118*sin(t),-.364,.118*cos(t),.011,champagne,base,4)
   }
  })
 }
 function drape(span,s,front){
  // A folded panel fans out below a braided tie. A translucent second
  // layer runs just inside the opaque panel, with a separate lace border.
  for(const outer of [false,true]){
   function pos(u,v){
    const f=sin(PI*v*.797),gather=pow(abs(v-.571),1.407);
    const hem=clamp((v-.638)/.135,0,1);
    const w=(outer?.267:.364)+gather*(outer?2.136:2.497)-hem*.199;
    const phase=TAU*(u*4.513+v*.119);
    const fluted=cos(phase)*(.071+.102*gather);
    const x=s*(span+.024+f*.111-w*u);
    const y=4.178-v*3.941+v*v*(.049+.044*cos(phase))+.033*sin(u*PI);
    const fold=(outer?.055:-.066)+fluted-.043*f+.031*cos(5*v+u*2.39);
    const tucked=.191*clamp((.313-v)/.131,0,1);
    const z=fold*(1-.688*hem)+.306*hem-tucked;
    return [x,y,z]
   }
   strip(40,22,pos,outer?satin:voile);
   if(outer){
    for(const u of [.046,.908,.961])cord(row(32,f=>pos(u,f)),u>.92?.016:.009,champagne,base,4,36);
    for(const v of [.925,.971])cord(row(72,f=>pos(f,v)),.012,champagne,base,4,74)
   }
  }
  const x=s*(span-.017);
  at(x,1.947,.079,0,()=>{
   for(const y of [-.048,.031]){
    cord([[-.192,y,-.006],[-.129,y,.085],[0,y+.022,.123],[.156,y,.085],[.199,y,-.026]],.026,gold,base,6,11)
   }
   if(front){
    cord([[0,0,.11],[-.138*s,-.134,.124],[-.156*s,-.36,.092]],.015,gold,base,5,8);
    tassel(-.155*s,-.389,.097);
    flower(0,0,.143,.692)
   }
  })
 }
 function swag(span,fall){
  const point=(u,v)=>{
   const f=sin(u*PI);
   return [(u-.5)*span,4.188-.205*v-fall*pow(f,.769)*(.113+.887*v),
    .094+.056*sin(v*5.61*PI)*(.321+.661*f)+.027*cos(u*13*PI)]
  };
  strip(49,14,point,satin);
  for(const f of [.097,.893,1])cord(row(46,u=>point(u,f)),f===1?.024:.011,champagne,base,5,48);
  for(let j=0;j<=8;j++){
   const [x,y,z]=point(j/8,1);
   glint(x,y-.069,z,.048)
  }
 }
 function corona(){
  const roof=(u,v)=>{
   const r=1-v,a=u*TAU;
   const x=1.939*pow(abs(cos(a)),.537)*Math.sign(cos(a))*r;
   const z=2.084*pow(abs(sin(a)),.536)*Math.sign(sin(a))*r-.137;
   const h=4.187+.924*v*v+.109*sin(PI*v)*cos(14*a);
   return [x,h,z]
  };
  strip(96,20,roof,pale);
  for(let j=0;j<12;j++){
   const a=j/12;
   cord(row(18,t=>roof(a,t)),.022,gold,base,6,22)
  }
  cyl(0,5.084,-.137,.271,.421,.142,wood,base,16);
  cyl(0,5.168,-.137,.243,.261,.054,gold,base,16);
  pearl(0,5.296,-.137,.176,.181,.16,0xffffff,ribbon);
  glint(0,5.549,-.137,.112,champagne);
  for(const s of sides){
   at(0,0,1.964,0,()=>drape(1.89,s,true));
   at(1.864*s,0,-.134,s*PI/2,()=>{
    for(const k of sides)drape(2.046,k,false);
    swag(4.122,.432);garland(-1.988,4.239,.238,1.988,4.239,.238,13,.834)
   });
   at(.976*s,0,1.963,0,()=>swag(1.949,.477));
   // Rose-and-fern sprays around the crown and curtain rings.
   for(let j=0;j<15;j++){
    const v=j/14,x=s*(.104+v*1.821),y=4.216+.069*cos(v*PI*4),z=2.108+.031*sin(v*TAU);
    at(x,y,z,.392*s,()=>{
     orb(0,0,0,.162,.064,.068,j%2?leaf:0x568772,base)
    },1,0,j%2?-.839:.723);
    if(j%2)flower(x,y+.023,z+.042,.459+(j%3)*.121)
   }
   garland(.053*s,4.088,2.196,1.82*s,4.237,2.196,7,.709);
   flower(s*1.874,4.155,2.069,.928);
   cord([[s*1.94,4.259,2.042],[s*1.527,4.469,1.547],[s*.772,4.694,.68],[0,5.091,-.136]],.029,gold);
   at(s*1.946,0,-.142,s*PI/2,()=>garland(-2.066,4.837,-.047,2.066,4.837,-.047,10,.577))
  }
  ring(0,4.269,2.109,.343,.034,gold,base,0,0,0,32);
  ring(0,4.269,2.109,.293,.017,champagne,unlit,0,0,0,32);
  glint(0,4.27,2.148,.164);
  for(const s of sides)beam(0,4.272,2.146,.197*s,4.272,2.146,.047,champagne,unlit,5,.002);
  tassel(0,3.884,2.087)
 }
 function embroideryHoop(s){
  at(2.958*s,3.607,-2.701,0,()=>{
   const r=.554;
   for(const k of sides)beam(k*.412,.338,0,0,.936,0,.017,brassTone,base,5);
   glint(0,.941,.046,.094);
   cyl(0,0,0,r,r,.134,wood,base,36,PI/2);
   cyl(0,0,.067,r*.963,r*.963,.029,0xffffff,shadeSilk,36,PI/2);
   ring(0,0,.068,r,.044,gold,base,0,0,0,42);
   ring(0,0,.097,r*.832,.013,champagne,base,0,0,0,38);
   for(let j=0;j<20;j++){
    const a=j*TAU/20;
    glint(.499*cos(a),.499*sin(a),.096,j%2?.018:.029,champagne,base)
   }
   for(let j=0;j<8;j++)at(0,0,.105,0,()=>{
    orb(0,.236,.016,.043,.167,.017,0xffffff,j%2?ribbon:lace,1);
    glint(0,.394,.011,.027)
   },1,0,j*PI/4);
   glint(0,0,.162,.141);
   for(const k of sides)beam(0,0,.159,k*.167,0,.159,.038,champagne,unlit,4,.001);
   flower(-s*.346,-.352,.121,.737);flower(-s*.487,-.164,.128,.532);
   flower(-s*.155,-.505,.125,.417);
   for(const k of sides){
    beam(k*.153,-.553,.039,k*.153,-.797,.039,.009,gold,base,4);
    glint(k*.153,-.857,.039,.068,champagne,base)
   }
  })
 }
 function lampTable(s){
  const x=2.881*s,z=-1.783;
  at(x,0,z,-s*.083,()=>{
   shadow(0,.004,0,1.422,1.771);
   for(const k of sides)for(const j of sides){
    const px=k*.477,pz=.428*j;
    cyl(px,.207,pz,.067,.044,.37,wood,base,9);
    pearl(px,.081,pz,.087,.079,.086,gold)
   }
   box(0,.669,0,1.121,.834,1.019,nightwood);
   for(const y of [.283,1.094])box(0,y,0,1.221,.099,1.089,copper);
   box(0,1.139,0,1.276,.054,1.149,gold);
   box(0,1.185,0,1.303,.066,1.163,wood);
   for(let j=0;j<3;j++){
    const h=.447+.246*j;
    box(0,h,.52,1.018,.207,.094,wood);
    box(0,h,.572,.922,.161,.031,copper);
    box(0,h,.591,.881,.137,.02,wood);
    ring(0,h,.619,.049,.013,champagne,base,0,0,0,12);
    pearl(0,h,.629,.031,.031,.033,gold);
    for(const side of sides)glint(side*.381,h,.619,.032,champagne,base)
   }
   const tx=s*.193;
   for(const y of [1.272,1.341,1.71,1.861])cyl(tx,y,-.087,y<1.4?.192:.111,y<1.4?.234:.129,.067,gold,base,12);
   cyl(tx,1.642,-.087,.034,.066,.686,copper,base,10);
   pearl(tx,1.544,-.087,.137,.223,.137,0xffffff,ribbon);
   const shade=(u,v)=>{
    const a=u*TAU,r=.236+.197*v+.027*sin(20*a);
    return [tx+r*sin(a),2.47-.516*v+.026*v*cos(10*a),-.084+r*cos(a)]
   };
   strip(94,10,shade,pale);
   for(const v of [.042,.917,1])cord(row(128,u=>shade(u,v)),v===1?.017:.008,gold,base,5,128);
   for(let i=0;i<20;i++){
    const [x,y,z]=shade(i/20,1);
    glint(x,y-.073,z,.057,i%2?0xffdf97:0xfff0b9)
   }
   pearl(tx,2.048,-.083,.242,.194,.243,0xffdd83,unlit);
   ring(tx,2.611,-.084,.137,.018,gold,base,0,0,0,18);
   glint(tx,2.611,-.084,.063);
   glow(tx,2.085,.19,1.378,0xffbc73,.578);
   for(let j=0;j<2;j++)at(-s*.309,1.279+j*.104,.151,-s*.132*(j+1),()=>{
    box(0,0,0,.417,.089,.497,cream);
    box(0,0,.252,.427,.099,.023,0xffffff,j?ribbon:shadeSilk);
    for(const dir of sides){
     box(0,dir*.047,0,.454,.018,.521,0xffffff,j?ribbon:shadeSilk);
     box(.154*dir,0,.27,.016,.093,.012,gold)
    }
   });
   pearl(-s*.34,1.507,.189,.101,.118,.104,0xffffff,lace);
   cyl(-s*.34,1.628,.189,.064,.047,.062,gold);
   pearl(-s*.34,1.691,.189,.063,.066,.061,champagne)
  })
 }

 function rabbit(){
  const plush=new T.Group();plush.name='星縫玩偶・小棉球';scene.add(plush);
  const pose=(p,name,x,y,z,fn)=>{
   const obj=batch(name,fn,p,false);obj.position.set(x,y,z);return obj
  };
  pose(plush,'睡袍',0,0,0,()=>{
   pearl(0,.282,-.031,.261,.292,.226,0xffffff,satin);
   pearl(0,.269,.078,.201,.229,.144,cream);
   for(const s of sides){
    pearl(.216*s,.286,.031,.098,.162,.117,0xffffff,ribbon,0,.121,s*.504);
    pearl(.266*s,.196,.079,.093,.104,.097,cream);
    pearl(.142*s,.079,.127,.134,.113,.177,milk);
    pearl(.153*s,.077,.272,.077,.056,.033,0xffffff,lace);
    for(let j=0;j<3;j++)orb(.147*s+.039*(j-1),.136,.262,.017,.017,.022,0xffffff,ribbon);
    pearl(.121*s,.444,.203,.121,.067,.054,0xffffff,ribbon,0,0,.291*s);
    for(let j=0;j<4;j++)orb(.128*s,.138+.038*j,.212,.009,.014,.008,copper,base)
   }
   glint(0,.43,.246,.052,champagne,base);
   for(let j=0;j<2;j++)orb(0,.202+j*.084,.224,.024,.024,.019,brassTone,base,1);
   pearl(.211,.147,-.179,.115,.114,.129,milk)
  });
  const head=pose(plush,'繡花表情',0,.661,0,()=>{
   pearl(0,0,.02,.328,.311,.298,milk);
   for(const s of sides){
    pearl(.147*s,-.086,.268,.053,.024,.018,0xffb6ba);
    pearl(.047*s,-.069,.294,.069,.059,.035,cream);
    cord([[0,-.081,.332],[.032*s,-.103,.328],[.067*s,-.084,.323]],.007,nightwood,base,5,6)
   }
   pearl(0,-.062,.326,.033,.022,.014,rose);
   for(let j=0;j<5;j++){
    const x=-.098+.039*j;
    beam(x,.185,.241,x+.024,.175,.249,.006,copper,base,4)
   }
   flower(.209,.204,.169,.44,.242)
  });
  const eyes=pose(head,'亮晶晶的鈕扣眼睛',0,.009,0,()=>{
   for(const s of sides){
    pearl(.118*s,0,.293,.047,.061,.021,nightwood);
    pearl(.102*s,.021,.312,.012,.014,.005,milk);
    pearl(.132*s,-.019,.311,.009,.009,.006,champagne)
   }
  });
  const ears=sides.map(s=>pose(head,'絨耳',.122*s,.218,-.053,()=>{
   pearl(0,.162,0,.102,.246,.084,milk);
   pearl(0,.203,.062,.066,.166,.023,0xffffff,lace);
   for(let j=0;j<4;j++)orb(0,.127+j*.043,.088,.009,.017,.008,0xffffff,ribbon)
  }));
  // The toy is posed in room space so it can nod and hop without rebuilding any cloth.
  plush.rotation.y=PI/2-.196;
  return (t,pulse)=>{
   const h=sin(PI*pulse);
   plush.position.set(X+.211,1.214+.269*h*h,Z+.548);
   plush.rotation.z=-.086+.095*h*sin(pulse*TAU);
   plush.scale.setScalar(1.129);
   head.rotation.z=.061*sin(t*1.629)+h*.161;
   head.rotation.y=.082*cos(t*.983);
   eyes.scale.y=1-.957*Math.max(0,cos(2.016*t))**92;
   for(const [i,ear] of ears.entries()){
    ear.rotation.z=sides[i]*(-.34-.274*i-.036*sin(2.413*t+i)+.179*h);
    ear.rotation.x=-.16+.107*cos(t*1.721+i)+.238*h*cos(3.167*pulse)
   }
  }
 }
 batch('雲眠小築・玫瑰帳',()=>{
  at(X,0,Z,PI/2,()=>{
   bedframe();bedding();corona();
   for(const s of sides){lampTable(s);embroideryHoop(s)}
  })
 });
 const pose=rabbit();
 // The footboard, posts and cabinets leave a clear aisle on three sides.
 wall(X-.119,Z,4.364,3.917,1.243);
 wall(X-2.186,Z,.312,3.877,4.303);
 for(const s of sides){
  wall(X-1.783,Z+2.881*s,1.249,1.395,2.647);
  obstacle(X+1.926,Z+s*1.893,.185,4.694);
  wall(X-.121,Z+s*1.869,4.157,.166,4.487,3.381)
 }
 wall(X+1.964,Z,.236,3.884,4.884,3.541);
 let timer=4;
 const flakes=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*99),3);
 flakes.setAttribute('position',points);
 const embers=new T.Points(flakes,new T.PointsMaterial({size:.211,color:0xffc173,map:halo,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 embers.visible=false;embers.frustumCulled=false;scene.add(embers);
 api.action({x:X+2.259,z:Z,y:1.506,r:2.559,label:()=> '更換寢具・'+themes[(selected+1)%themes.length][0],run(){
  selected=(selected+1)%themes.length;api.set('coverlet',selected);dress();timer=0;
  const name=themes[selected][0];embers.material.color.set(themes[selected][6]);
  const remarks=['一瓣玫瑰停在小棉球的耳尖。','小棉球正在數枕邊的星星。','小棉球夢見了清晨的薄荷園。','小棉球把最後一顆杏糖藏在被窩裡。'];
  api.say('換上了「'+name+'」。'+remarks[selected],3890)
 }});
 api.tick((t,dt)=>{
  timer+=dt;pose(t,clamp(timer/1.516,0,1));
  embers.visible=timer<3.157;
  if(!embers.visible)return;
  embers.material.opacity=clamp(timer*3,0,1)*clamp(3.157-timer,0,1);
  for(let j=0;j<points.count;j++){
   const p=j*.0795+timer*.433,a=j*2.399-timer*.793,r=1.664+.296*cos(j*7.56);
   points.setXYZ(j,X+r*sin(a),1.247+2.743*(p%1),Z+r*cos(a))
  }
  points.needsUpdate=true
 });
 pose(0,1)
}

