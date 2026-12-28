'use strict';
// Two mail carriers, the watch at the lantern market, and the paper mage.
// The caster and the watch are sculpted from compact contour rings. They keep
// one draw group per joint instead of one for every piece of trim.
const storyResidents=(()=>{
 const {sin,cos,abs}=Math, sides=[-1,1],gold=0xffba46, butter=0xffdf8c,
  cream=0xffecc9,mouth=0x6b303a, brass=0xbc6630;
 const plush=mat({side:T.DoubleSide});
 plush.customProgramCacheKey=()=>'paper-felt';
 plush.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   float wrap=.85+.26*dot(normal,normalize(vec3(-.29,.76,.59)));
   outgoingLight=(.64*outgoingLight+.46*diffuseColor.rgb)*wrap;
   outgoingLight+=edge*edge*(.17*diffuseColor.rgb+vec3(.037,.023,.024));
   #include <opaque_fragment>`)
 };
 const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 };
 function part(parent,name,x,y,z,fn){
  const g=batch(name,fn,parent,false);g.position.set(x,y,z);return g
 }
 function oval(x,y,z,w,h,d,c,roll=0,pitch=0,yaw=0,n=16){
  const shape=cached('plushSphere'+n,()=>new T.SphereGeometry(1,n,n/2));
  b.emit(shape,matrix(x,y,z,w,h,d,pitch,yaw,roll),c,plush)
 }
 function blend(a,c,f){return tint(a).clone().lerp(tint(c),clamp(f,0,1))}
 function grad(...c){
  const colors=c.map(tint);
  return (u,v)=>{
   const q=v*(c.length-1),i=Math.min(Math.floor(q),c.length-2);
   return blend(colors[i],colors[i+1],q-i)
  }
 }
 function surface(n,m,fn,c,wrap=true){
  const points=[],indices=[],dyes=[],stride=wrap?n:n+1;
  for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
   const u=i/n,v=j/m,p=fn(u,v);
   points.push(...p);
   if(typeof c==='function')c(u,v,...p).toArray(dyes,dyes.length);
   if(i<n&&j<m){
    const a=j*stride+i,d=a+1===j*stride+stride?j*stride:a+1;
    indices.push(a,d,a+stride,d,d+stride,a+stride)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),dyes.length?0xffffff:c,plush);
  if(dyes.length){
   const out=b.parts.get(plush).color,offset=out.length-dyes.length;
   for(let i=0;i<dyes.length;i++)out[offset+i]=dyes[i]
  }
  geo.dispose()
 }
 // Each cross section is [height, half width, half depth, forward, sideways].
 // Interpolate the contour as a whole, including off-axis bends in hair and hats.
 function rings(rows,c,n=24,segments=3){
  const N=rows.length-1;
  surface(n,N*segments,(u,v)=>{
   const q=v*N,i=Math.min(N-1,Math.floor(q)),f=q-i;
   const a=rows[Math.max(0,i-1)],b=rows[i],d=rows[i+1],e=rows[Math.min(i+2,N)];
   function sample(k){
    const x=b[k]||0,y=d[k]||0,l=.5*(y-(a[k]||0)),r=.5*((e[k]||0)-x);
    return x+f*(l+f*(3*(y-x)-2*l-r+f*(2*(x-y)+l+r)))
   }
   return [sample(4)+Math.max(.0001,sample(1))*sin(u*TAU),sample(0),
    sample(3)+Math.max(.0001,sample(2))*cos(u*TAU)]
  },c)
 }
 function stroke(pts,r,c,n=10){
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,6,false);
  b.emit(geo,matrix(0,0,0,1,1,1,0,0,0),c,plush);geo.dispose()
 }
 function star(x,y,z,r,c=gold,twist=0){
  at(x,y,z,0,()=>{
   const p=[];
   for(let i=0;i<8;i++){
    const a=i*PI/4,w=(i%2?.372:1)*r;p.push([sin(a)*w,cos(a)*w*1.15])
   }
   face(p,0,c,plush,.013)
  },1,0,twist)
 }
 // A pair of curved eye patches follows the cheeks. Each frame repaints the
 // upper lid and clips the whole iris, so no highlights survive a closed eye.
 function gaze(parent,x,y,z,w,h,yaw,amber,seed,cheeks){
  const frames=8,map=paint(768,384,ctx=>{
   for(let i=0;i<frames;i++){
    ctx.save();ctx.translate((i%4)*192+96,Math.floor(i/4)*192+96);
    const f=i/(frames-1),lift=1-f;
    const iris=ctx.createLinearGradient(0,-58,0,64);
    iris.addColorStop(0,'#301725');iris.addColorStop(.52,'#703627');iris.addColorStop(1,amber);
    ctx.lineJoin='round';ctx.lineCap='round';
    const top=()=>{
     ctx.beginPath();ctx.moveTo(-65,f*19);
     ctx.bezierCurveTo(-66,-80*lift-3,-8,-76*lift-8,0,-76*lift-8);
     ctx.bezierCurveTo(45,-76*lift-8,68,-60*lift-4,65,f*19)
    };
    if(i<frames-1){
     top();ctx.bezierCurveTo(61,104*lift-20*f,-60,104*lift-20*f,-65,f*19);
     ctx.fillStyle='#fff6e4';ctx.fill();ctx.save();ctx.clip();
     function dot(a,b,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,TAU);ctx.fill()}
     dot(0,-13,72,'#391e29');dot(0,-13,69,iris);dot(-1,-18,43,'#321926');
     dot(17,-39,13,'#fff9de');dot(-26,12,5,'#ffc899');ctx.restore()
    }
    top();ctx.strokeStyle='#482131';ctx.lineWidth=10;ctx.stroke();
    ctx.restore()
   }
  });
  map.repeat.set(.25,.5);map.anisotropy=1;
  const ink=new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide});
  batch('會眨的琥珀眼',()=>{
   if(cheeks){
    // Reuse the front hemisphere of each cheek. Each eye follows the exact
    // triangles beneath it, with just enough separation for the depth buffer.
    const [rx,ry,rz]=cheeks,g=new T.SphereGeometry(1,32,16,0,PI);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,
     clamp(.5+p.getX(i)*rx/(2*w),.02,.98),
     clamp(.5+(p.getY(i)*ry-.004)/(2*h),.02,.98));
    for(const s of sides)b.emit(g,matrix(s*x,y,z,rx+.001,ry+.001,rz+.001,0,s*yaw,0),0xffffff,ink);
    g.dispose();return
   }
   const g=new T.PlaneGeometry(2,2,8,6),p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setZ(i,1-p.getX(i)**2-p.getY(i)**2);
   for(const s of sides)b.emit(g,matrix(s*x,y,z,w,h,w*.235,0,s*yaw,0),0xffffff,ink);
   g.dispose()
  },parent,false);
  let frame=-1;
  return (t,smile=0)=>{
   const f=Math.max(smile,Math.max(0,cos(1.77*t+seed+.31*sin(1.05*t)))**69);
   const k=Math.round(clamp(f,0,1)*(frames-1));
   if(k===frame)return;
   frame=k;map.offset.set(.25*(k%4),.5*(1-Math.floor(k/4)))
  }
 }
 function night(parent,plumage,accent,phase){
  const root=group(parent,'燈市夜梟'),wings=[];
  const russet=blend(plumage,0xffaf50,phase<0?.23:.042),sky=blend(accent,0xb7d7ed,.103);
  const shade=blend(plumage,0x42213e,.53);
  const body=part(root,'小夜梟的絨羽',0,0,0,()=>{
   rings([[.041,.001,.001],[.06,.213,.192],[.118,.371,.274],[.256,.457,.337],
    [.409,.444,.343],[.59,.366,.31],[.677,.191,.19],[.691,0,0]],grad(shade,plumage,russet,plumage),28);
   rings([[.046,0,0,.158],[.084,.214,.159,.121],[.189,.328,.19,.164],
    [.34,.33,.201,.191],[.47,.258,.168,.212],[.51,.112,.071,.262],[.514,0,0,.268]],
    grad(0xc17a58,cream,0xffefd0,0xebac77),36,4);
   for(const s of sides){
    oval(.171*s,.05,.134,.086,.053,.103,gold,.041*s);
    oval(.091*s,.341,.385,.023,.039,.012,accent,-.49*s,.104,s*.191);
    oval(.142*s,.25,.353,.022,.036,.013,accent,-.49*s,.203,s*.316)
   }
   oval(0,.258,.376,.023,.041,.012,accent,0,.215);
  });
  for(const s of sides){
   wings.push([s,part(body,'夜梟小翅',s*.346,.504,.069,()=>{
    rings([[-.314,.003,.003,.176,s*.039],[-.27,.078,.087,.144,s*.059],
     [-.156,.123,.128,.106,s*.052],[-.018,.118,.137,.019,s*.025],[.063,.033,.045],[.067,0,0]],
     grad(shade,plumage,russet),16,2)
   })])
  }
  const cheeks=[.224,.207,.15];
  const head=part(body,'彎尖帽、羽面與金絲眼鏡',0,.599,0,()=>{
   rings([[-.103,0,0],[-.032,.395,.318],[.061,.459,.363],[.21,.449,.354],
    [.331,.39,.308],[.429,.268,.216],[.485,.053,.041],[.486,0,0]],
    grad(shade,plumage,russet,shade),32);
   for(const s of sides){
    rings([[.216,.119,.094,.007,s*.304],[.315,.105,.086,-.015,s*.318],
     [.399,.059,.058,-.025,s*.379],[.472,.003,.003,-.034,s*.405]],
     grad(plumage,russet,plumage),16);
    oval(s*.165,.17,.238,...cheeks,cream,0,0,s*.282,32);
    oval(s*.303,.096,.339,.044,.025,.013,0xff966f,0,0,s*.565);
    at(s*.178,.161,.421,s*.299,()=>{
     // Keep the rims round on both desktop and narrow screens.
     const rim=cached('watch-rim',()=>new T.TorusGeometry(.144,.0115,6,32));
     b.emit(rim,matrix(0,0,0,1,1,1,0,0,0),gold,plush)
    });
    stroke([[s*.307,.19,.377],[s*.402,.194,.249],[s*.432,.201,.122]],.009,brass,6)
   }
   stroke([[-.052,.182,.466],[0,.202,.476],[.052,.182,.466]],.01,gold,6);
   rings([[.057,.002,.002,.467],[.097,.055,.042,.435],[.135,.063,.058,.416],[.163,.001,.001,.393]],
    grad(0xef771b,gold,butter),14);
   // Velvet brim and a hand-bent, tapering hat crown.
   at(-.02,.396,0,-.045,()=>{
    rings([[-.028,.179,.162],[-.023,.34,.325],[0,.379,.35],[.025,.355,.33],
     [.048,.268,.246],[.108,.239,.216],[.202,.214,.168,-.018,-.031],
     [.278,.166,.137,-.026,-.081],[.33,.109,.091,-.021,-.151],
     [.346,.078,.063,-.018,-.226],[.332,.027,.027,.001,-.292],[.305,0,0,.027,-.351]],
     grad(shade,accent,sky,accent),24);
    rings([[.077,.248,.226],[.082,.257,.231],[.122,.246,.219,0,-.004],
     [.129,.237,.212,0,-.005]],grad(brass,gold,butter),24,2);
    star(0,.107,.233,.039);oval(-.344,.298,.032,.04,.048,.041,gold)
   },1,0,.086);
   rings([[-.122,.35,.303],[-.092,.413,.35],[-.02,.431,.362],[.001,.404,.348]],
    grad(accent,sky,accent),28);
   oval(0,-.066,.372,.061,.064,.026,brass);
   star(0,-.061,.402,.046,butter)
  });
  const blink=gaze(head,.165,.17,.238,.157,.138,.282,'#d88437',phase,cheeks);
  return {root,head,pose(t,hop,angle,dt){
   const breath=sin(2.87*t+phase),turn=1-Math.exp(-7*dt);
   body.scale.y=1+.012*breath;
   root.rotation.y+=(angle*.71-root.rotation.y)*turn;
   head.rotation.y+=(angle*.29-head.rotation.y)*turn;
   head.rotation.x=-.033+.046*sin(t*1.85+phase);
   head.rotation.z=.093*cos(t*2.1+phase)+hop*.304;
   for(const [s,w] of wings)w.rotation.z=s*(.056+.061*breath+hop*(2.53+sin(t*11)));
   blink(t)
  }}
 }
 // The folded swallow rests on her hand. Its two creases form the hinges
 // for the wings as she lifts her wand and releases the flock.
 function pear(parent,paperBird,wingFold){
  const ink=0x26203e,teal=0x166677,lapel=0x219691,blue=0x23426d,
   amber=0xff9033,apricot=0xff6328,leather=0x864439,suede=0x492737,
   skin=0xf8ac7e,blush=0xf77360,hair=0x4a2435,cocoa=0x6e3431,
   fringe=grad(hair,cocoa,0x914836,cocoa),bronze=grad(0x82352a,brass,gold,butter);
  const hips=group(parent,'梨音・摺紙魔法師',0,.876,0),arms=[];
  part(parent,'望星小靴',0,0,0,()=>{
   for(const s of sides)at(.126*s,0,-.029*s,.149*s,()=>{
    rings([[.25,.072,.073],[.449,.082,.086],[.655,.102,.099],[.879,.11,.122]],
     grad(ink,0x493455,ink),14,2);
    rings([[.009,0,0,.062],[.01,.104,.161,.079],[.041,.116,.181,.074],[.094,.112,.164,.068],
     [.146,.105,.139,.042],[.207,.088,.091,.006],[.332,.094,.095],
     [.43,.106,.106],[.465,.09,.089]],grad(suede,0x492b37,0x7c3935,suede,leather),18);
    rings([[.377,.103,.103],[.384,.111,.111],[.437,.116,.116],
     [.448,.108,.108]],bronze,18,2);
    star(s*.036,.405,.106,.026)
   })
  });
  part(hips,'青釉長外套',0,0,0,()=>{
   rings([[-.311,0,0],[-.311,.304,.24],[-.298,.327,.258],[-.156,.306,.242],
    [.037,.237,.192],[.115,.205,.182],[.253,.226,.191],[.391,.255,.209],
    [.484,.256,.196],[.545,.207,.163],[.557,.117,.106]],
    grad(ink,blue,teal,0x0e6678,0x1a7586,ink),32);
   for(const [y,w,d,t] of [[-.291,.328,.259,.028],[-.23,.324,.255,.009]]){
    rings([[y,w,d],[y+t,w,d]],grad(brass,butter),32,2)
   }
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    at(.312*sin(a),-.169,.245*cos(a),a,()=>star(0,0,0,j%2?.013:.029,j%2?gold:butter),1,-.143)
   }
   rings([[.045,.237,.195],[.057,.239,.199],[.119,.219,.193],[.144,.223,.195]],
    grad(suede,leather,0xa75032),28,2);
   oval(0,.095,.197,.067,.061,.022,gold);
   oval(0,.093,.216,.048,.046,.011,teal);
   star(0,.093,.227,.029,butter);
   at(-.209,.031,.117,-.726,()=>{
    rings([[-.127,.011,.011],[-.104,.091,.049],[.021,.107,.056],
     [.085,.091,.048],[.094,.014,.009]],grad(suede,leather,0xa64c37),16,2);
    oval(0,.039,.045,.098,.052,.028,0xb75b32);oval(0,.011,.071,.021,.023,.011,gold)
   },1,0,-.137);
   for(const s of sides){
    rings([[.174,.008,.004,.195,s*.02],[.259,.044,.021,.198,s*.081],
     [.387,.063,.044,.166,s*.146],[.51,.058,.044,.12,s*.183],
     [.536,0,0,.102,s*.204]],grad(0x12596a,lapel,0x5dccb2),14);
    for(const j of [0,1])oval(.052*s,.211+j*.089,.199,.016,.016,.016,butter)
   }
   rings([[.478,.116,.1],[.539,.122,.131],[.697,.113,.112]],skin,16,2);
   rings([[.437,.089,.101],[.467,.229,.199],[.511,.281,.232],[.559,.259,.227],
    [.604,.191,.153],[.608,.144,.128]],grad(0xb33425,amber,0xffc252),28);
   for(const s of sides){
    rings([[.316+(s>0?.028:0),0,0,.234,s*.15],[.337+(s>0?.028:0),.051,.018,.229,s*.137],
     [.397,.053,.024,.228,s*.104],[.478,.039,.021,.218,s*.057],
     [.501,0,0,.198,0]],grad(apricot,amber),14,2)
   }
   oval(0,.47,.232,.067,.069,.028,gold);
   star(0,.47,.259,.05,butter)
  });
  for(const s of sides){
   const arm=part(hips,'緞帶袖口',s*.214,.456,0,()=>{
    rings([[-.304,.072,.057,.191,s*.126],[-.282,.103,.081,.176,s*.113],
     [-.237,.111,.087,.117,s*.093],[-.171,.096,.098,.052,s*.074],
     [-.074,.099,.103,.004,s*.05],[.027,.111,.109,0,s*.021],
     [.063,.083,.097,-.016,s*.016],[.075,0,0]],
     grad(blue,teal,0x157f8b,blue),18);
    at(s*.109,-.247,.174,0,()=>{
     rings([[-.069,0,0],[-.076,.098,.103],[-.06,.107,.108],[.032,.105,.101],[.047,.093,.091]],
      grad(ink,blue,lapel,0x4db4ac),18);
     rings([[-.067,.109,.11],[-.051,.113,.115]],grad(brass,butter),18,2);
     oval(0,-.115,.017,.078,.094,.073,skin);
     oval(s*-.066,-.086,.039,.033,.047,.036,skin,s*-.32);
     if(s===1){
      at(-.019,-.103,.059,0,()=>{
       rings([[-.149,0,0],[-.141,.027,.027],[-.123,.021,.021],[.111,.021,.021],
        [.149,.028,.028],[.212,.016,.016],[.681,.007,.007]],grad(suede,brass,suede,hair),10,2);
       for(const y of [.112,.13,.657])oval(0,y,0,.023,.015,.023,gold);
       star(0,.716,0,.058,gold);star(0,.715,.014,.035,0x9dfcfb)
      },1,1.24,-.22)
     }
    },1,-1.067)
   });
   arms.push(arm)
  }
  const hand=group(arms[0],'掌心紙燕',-.13,-.184,.299),folds=[];
  part(hand,'紙燕・脊',0,0,0,()=>paperBird(false));
  for(const s of sides)folds.push([s,part(hand,'紙燕・翅',0,0,0,()=>wingFold(s))]);
  const head=part(hips,'梨音・月光護目鏡',0,.873,.011,()=>{
   rings([[-.291,.002,.023,.085],[-.263,.132,.126,.076],[-.205,.224,.19,.056],
    [-.119,.287,.251,.025],[-.038,.301,.266,.018],[.09,.298,.274,.011],
    [.217,.237,.219,.02],[.292,.098,.123,.003],[.313,.001,.001]],
    grad(0xef8766,0xffbc8c,skin,0xf39a69,0xd96b52),30);
   for(const s of sides){
    oval(s*.286,-.04,.016,.066,.079,.055,skin);
    oval(s*.311,-.05,.051,.032,.04,.011,blush);
    oval(s*.319,-.101,.036,.018,.019,.019,gold);
    star(.319*s,-.157,.037,.03,butter);
    oval(s*.183,-.106,.221,.045,.021,.009,blush,.027,0,s*.56);
    stroke([[.068*s,.055,.276],[.094*s,.066,.27],[.133*s,.07,.259],[.181*s,.054,.232]],.0075,hair,12)
   }
   oval(0,-.102,.279,.024,.014,.011,0xef8365);
   stroke([[-.053,-.139,.266],[-.031,-.155,.269],[0,-.159,.27],[.031,-.155,.269],[.053,-.139,.266]],.006,mouth,12);
   // A rolled fringe, two loops and the copper goggle strap.
   rings([[-.267,.019,.03,-.143],[-.244,.205,.183,-.126],[-.143,.292,.231,-.099],
    [.022,.336,.309,-.084],[.22,.349,.295,-.038],[.341,.273,.247,-.02],
    [.407,.159,.141,-.011],[.426,0,0]],fringe,26);
   for(const s of sides){
    at(s*.251,.278,-.127,.22*s,()=>{
     rings([[-.166,.012,.01],[-.075,.159,.128],[.047,.169,.144],
      [.144,.119,.096],[.167,.034,.044],[.169,0,0]],fringe,18);
     stroke([[-.056,-.126,.08],[.073,-.071,.126],[.139,.01,.091],[.149,.051,.02]],.019,amber)
    });
    rings([[-.116,0,0,.119,s*.301],[-.051,.039,.048,.14,s*.279],
     [.079,.063,.088,.134,s*.259],[.183,.095,.092,.109,s*.236],
     [.248,.078,.069,.09,s*.263],[.272,0,0,.076,s*.26]],fringe,16);
    rings([[-.27,.002,.001,-.121,s*.241],[-.251,.069,.063,-.113,s*.255],
     [-.159,.106,.116,-.104,s*.271],[.04,.091,.134,-.053,s*.256],[.167,.04,.059,-.084,s*.189]],
     fringe,16);
    const k=s>0?.051:0;
    rings([[.073+k,.002,.003,.195,s*.235],[.121+k,.075,.06,.192,s*.204],
     [.161+k,.127,.082,.204,s*.144],[.24+k,.155,.084,.192,s*.092],
     [.356,.14,.089,.118,s*.042],[.403,0,0,.059,0]],fringe,18);
    stroke([[s*.174,.242,.265],[s*.321,.236,.144],[s*.363,.199,.01],[s*.34,.133,-.169]],.03,leather);
    at(.126*s,.26,.252,s*.298,()=>{
     at(0,0,0,0,()=>{
      rings([[-.057,.098,.098],[-.044,.117,.117],[.031,.112,.112],
       [.048,.102,.102],[.052,.08,.08]],bronze,24,2)
     },1,PI/2);
     oval(0,0,.052,.087,.087,.024,0x329baf,0,0,0,20);
     oval(0,.004,.059,.077,.076,.022,0x236981,0,0,0,20);
     stroke([[-.056,.006,.076],[-.038,.037,.079],[-.011,.056,.074]],.007,0xa8ffff,7);
     oval(.024,.042,.079,.013,.014,.005,cream)
    },1,-.142)
   }
   stroke([[-.037,.246,.267],[0,.262,.289],[.037,.246,.267]],.018,brass);
   beam(.132,.261,-.139,.235,.487,-.124,.014,hair,plush,8);
   star(.238,.496,-.128,.057,gold)
  });
  const blink=gaze(head,.111,-.041,.267,.088,.083,.322,'#ec9242',1.137);
  return (t,cast)=>{
   const breath=sin(t*2.59),waver=cos(t*1.26),turn=sin(1.7*t);
   hips.position.y=.876+.012*breath;
   hips.rotation.y=-.074*turn+.153*cast;
   head.rotation.set(.044+.048*waver-.236*cast,-.086*turn-.17*cast,.072*waver-.108*cast);
   arms[0].rotation.set(-.098+.054*turn-.61*cast,.139,-.052-.151*cast);
   arms[1].rotation.set(.131+.057*breath-.768*cast,-.095-.11*cast,.093*turn+.312*cast);
   blink(t,Math.max(0,1-abs(cast-.935)*22));
   const launch=clamp((cast-.27)*1.89,0,1);
   hand.rotation.set(.083+.363*cast,.271+.425*cast,.112*turn);
   hand.position.set(-.133-.262*launch,-.183+.21*launch,.299+.142*launch);
   hand.scale.setScalar(.389*(1-launch**3));
   hand.visible=launch<1;
   for(const [s,fold] of folds)fold.rotation.z=s*(.33+.14*breath+.403*launch*sin(t*14))
  }
 }
 // The porcelain eye and its fine gold rim share a surface on both meshes.
 // Draw the lashes in undeformed eye space. The frames and highlights must
 // not be squashed onto the lid by a whole-face scale.
 function eyelidPaint(material,artist){
  const apply=material.onBeforeCompile,progress={value:0};
  material.customProgramCacheKey=()=>artist?'portrait-post-artist':'portrait-post-day';
  material.onBeforeCompile=shader=>{
   apply(shader);shader.uniforms.blinkAmount=progress;
   shader.vertexShader='varying vec3 eyeBind;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n eyeBind=position;');
   shader.fragmentShader='uniform float blinkAmount; varying vec3 eyeBind;\n'+
    shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     if(blinkAmount>.001 && eyeBind.z>.136 && eyeBind.y>.41 && eyeBind.y<.71){
      bool leftEye=eyeBind.x<0.;
      ${artist?`
        vec2 p=eyeBind.xy-(leftEye?vec2(-.115,.593):vec2(.139,.514));
        vec2 uv=vec2(.945*p.x-.326*p.y,.326*p.x+.945*p.y)/vec2(.087,.075);`:`
        vec2 p=eyeBind.xy-(leftEye?vec2(-.134,.534):vec2(.136,.566));
        vec2 uv=vec2(.994*p.x+.105*p.y,-.105*p.x+.994*p.y)/vec2(.081,.074);`}
      vec3 baseEye=diffuseColor.rgb;
      bool wire=baseEye.r>baseEye.g*1.63 && baseEye.g>baseEye.b*2.75 && baseEye.r>.346
                && (length(uv)>.819 ${artist?'|| uv.y<-.44':''});
      float radius=length(uv);
      float outer=step(.15,uv.y)*step(baseEye.r,.34)*step(.81,abs(uv.x));
      float mask=1.-smoothstep(1.01,1.15,radius-.36*outer);
      float arc=.12-.245*uv.x*uv.x;
      float width=.038+fwidth(uv.y)*.4;
      float slit=abs(uv.y-arc)-1.47*(1.-blinkAmount);
      float line=(1.-smoothstep(.06,.06+width,abs(slit)))*(1.-smoothstep(.75,1.02,abs(uv.x)));
      float cover=smoothstep(-width,width,slit+.051);
      vec3 closed=mix(vec3(.951,.694,.466),vec3(.107,.027,.023),line);
      if(!wire)diffuseColor.rgb=mix(baseEye,closed,mask*max(line,cover));
     }`)
  };
  return progress
 }
 // The day carrier presents the sealed envelope. The artist reads a card
 // with both wings, so they travel together when she looks up at a visitor.
 function post(parent,artist){
  const skin=creatureSkin(artist?banbanData:lidengData,artist?'斑斑':'栗燈','plush');
  const {root,rig}=skin,{body,head,wingL,wingR,lidL,lidR,feather,bag,letter}=rig;
  const blinkAmount=eyelidPaint(skin.mesh.material,artist);
  root.name=artist?'夜班信差・斑斑':'郵差栗燈';
  root.scale.setScalar(artist?1.842:1.462);parent.add(root);
  function pose(t,age){
   const breath=sin(t*2.63+.32*sin(1.132*t));
   const turn=sin(1.46*t+.4*cos(1.057*t));
   const act=sin(PI*clamp(age/(artist?2.4:2.184),0,1));
   const beat=sin(15.7*age-.52)*act;
   const rise=sin(PI*clamp(age/.573,0,1)),land=sin(PI*clamp((age-2.04)/.47,0,1));
   body.scale.set(1+.014*land,1+.015*breath+.028*rise-.042*land,1-.005*breath+.018*land);
   body.rotation.x=.016*breath+.051*land;
   body.rotation.z=.032*turn+.064*beat;
   const blink=Math.max(0,cos(1.84*t+.38*sin(t*.69)+(artist?1.36:0)))**79;
   lidL.scale.y=lidR.scale.y=1-.044*blink;
   blinkAmount.value=blink;
   bag.rotation.z=.022*sin(t*1.81-.29)+.068*act*sin(15.7*age-1.46);
   feather.rotation.z=.078*sin(1.66*t)+.11*act*sin(15.7*age-1.16);
   if(artist){
    head.rotation.set(-.012+.023*turn-.086*act,.06*sin(t*1.714),-.018+.046*cos(t*2.11)+.047*act);
    letter.rotation.set(.019-.015*breath+.028*act,.029*turn,-.02*breath);
    wingL.rotation.x=wingR.rotation.x=-.018*breath+.032*act
   }else{
    head.rotation.set(-.064+.032*breath-.11*rise+.083*land,.104*turn,.09*cos(t*1.4)-.093*act);
    wingL.rotation.z=-.041*turn-.216*act-.131*beat;
    wingR.rotation.z=.048*breath+.096*act+.06*beat;
    wingR.rotation.x=.035*sin(2.7*t)-.141*rise;
    letter.rotation.z=.038*sin(2.7*t-.29)+.047*beat
   }
  }
  return {root,pose}
 }
 return {night,pear,post}
})();
