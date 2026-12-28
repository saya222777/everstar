'use strict';
// 錦鱗水鎮 · a floating harvest festival in the village beyond the school.
registerZone({
 id:'village',name:'錦鱗水鎮',outdoor:true,spawn:[0,12.15,0,-.049],
 viewpoints:{koi:[0,8.42,0,-.37],get jinju(){return camera.aspect<.88?[-2.874,-8.07,-.27,-.091]:[-3.02,-8.56,-.267,-.098]}},
 paths:[[-1,-18,66,24],[-1,16.5,66,21],[0,0,6.5,12],[-20,0,5.2,12],[16,3,5,6]],
 fog:[0xd6a4a8,.0123],light:[0xf4f5ff,1.78,0xd3b5f3,0xffd697,2.35],
 build(api){
  let ovenAction;
  const oak=0x4c303a,cedar=0x824636,brick=0xad5341,milk=0xffe6c0,brass=0xd79751,roseRed=0xa7434b,turq=0x31696a,
    tiles=[0x334863,0x235462,0x9c4452,0x3c4763,0xa85544,0x474261],
    wallsPalette=[0xfad9a1,0xbbcaae,0xebbc9a,0xe0c79f,0xeea784,0xa2bcbf],
    ink=0x27223c,light=0xffca72;
  const sides=[-1,1];
  const animated=[];
  // The local guilds use a common quatrefoil set in brass.
  // The twenty painted signs use one atlas and one material.
  const signs=paint(2048,960,()=>{});
  const signMaterial=new T.MeshBasicMaterial({map:signs,vertexColors:true});
  let signCount=0;
  function plaque(txt,size=2.3,color='#1e5260'){
    const w=512,h=160,c=signs.image.getContext('2d');
    const tx=signCount%4,ty=Math.floor(signCount++/4);
    c.save();c.translate(tx*w,ty*h);
    {
      c.fillStyle=color;c.fillRect(0,0,w,h);
      c.strokeStyle='#ffc873';c.lineWidth=7;c.strokeRect(9,10,w-18,h-20);
      c.lineWidth=2;c.strokeRect(17,18,w-34,h-36);
      for(const x of [40,w-40])compassStar(c,x,h/2,26,4,'#ffe2a1');
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe1a4';
      c.font='700 '+Math.min(86,366/txt.length)+'px "Noto Serif TC","PMingLiU","Microsoft JhengHei",serif';
      c.fillText(txt,w/2,h/2+3)
    }
    c.restore();signs.needsUpdate=true;
    box(0,0,-.07,size+.1,size*.3125+.1,.112,oak);
    const panel=unitPlane.clone(),uv=panel.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(tx+.006+.988*uv.getX(k))/4,1-(ty+.985-.97*uv.getY(k))/6);
    b.emit(panel,matrix(0,0,0,size,size*.3125,1,0,0,0),0xffffff,signMaterial);panel.dispose()
  }
  // A row of lit shop windows. All five illustrations share a single atlas,
  // including the smaller plain panes in the rooms above the shop.
  const panes=new T.MeshBasicMaterial({vertexColors:true,map:paint(1024,512,c=>{
    for(let k=0;k<8;k++){
      c.save();c.translate(k%4*256,Math.floor(k/4)*256);
      const dark='#442842',mid='#97504a',warm='#ffcb73';
      const g=c.createLinearGradient(0,0,0,256);
      const sky=k<5?['#a94142','#ffc461','#ffe9a2','#e58446']:k===5?['#472e45','#da6a38','#ffbd65','#894049']:k===6?['#302947','#544165','#845972','#523b56']:['#8e493b','#e58844','#ffd889','#df7643'];
      sky.forEach((col,i)=>g.addColorStop([0,.36,.74,1][i],col));
      function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      function oval(x,y,rx,ry,col,a=0){
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()
      }
      rect(0,0,256,256,g);
      if(k<5){
       // Scalloped valance, shelf, and one backlit brass pendant.
       for(let i=0;i<8;i++)oval(i*32+16,7,18,31,mid);
       rect(0,198,256,58,dark);rect(0,198,256,5,mid);
       rect(126,24,3,40,mid);oval(128,71,4,11,'#fff5b5');
       oval(128,64,13,7,dark);rect(115,65,26,5,mid)
      }
      if(k===0){
       for(let i=0;i<3;i++){
        const x=[32,131,229][i],y=i===1?99:139,w=i===1?83:45;
        rect(x-3,171,6,29,mid);rect(x-w*.59,171,w*1.18,6,dark);
        rect(x-w/2,y,w,32,dark);rect(x-w/2,y+13,w,6,'#bb5c40');
        oval(x,y,w*.51,9,'#fdf0b6');
        if(i===1){rect(x-25,y+25,50,47,mid);rect(x-40,y+30,80,25,dark);rect(x-40,y+30,80,5,warm)}
        for(let j=-1;j<=1;j++)oval(x+w*j*.29,y-6,5,9,'#ba343a')
       }
      }else if(k===1){
       for(let i=0;i<16;i++){
        const y=93+Math.abs(Math.sin(i*2.19))*63;
        rect(17+i*11,y,10,200-y,i%2?mid:dark);rect(18+i*11,y+8,8,4,'#ffc985')
       }
       for(let i=0;i<5;i++)rect(182+(i%2)*7,186-14*i,61,13,i%2?mid:dark)
      }else if(k===2){
       for(const x of [30,84,179,229]){
        const y=x<60||x>199?79:46;
        rect(x-16,154,32,43,mid);rect(x-19,153,38,8,dark);
        for(let i=-2;i<=2;i++)oval(x+i*5,148-y*.345,6,y*.49,dark,i*.29);
        oval(x,148-y*.845,9,11,'#cf4748')
       }
      }else if(k===3){
       for(let i=0;i<6;i++){
        const x=26+i*40,r=i%2?17:13,y=i%2?151:170;
        rect(x-5,y-r*2,10,r*1.7,dark);oval(x,y,r,r*1.92,i%2?mid:'#54304d');
        rect(x-6,y-r*2,12,5,mid);oval(x-5,y,2,r*.66,warm)
       }
      }else if(k===4){
       for(const u of [30,126,221]){
        const a=u===126?47:26;rect(u-1,0,3,124,dark);
        oval(u,123,a*.73,a,dark);oval(u,123,a*.57,a*.77,warm);
        rect(u-2,100,3,26,dark);rect(u,123,a*.49,4,dark)
       }
      }else{
       for(let i=0;i<2;i++)oval(256*i,27,64,139,'#46233787');
       if(k!==6){rect(126,0,3,76,mid);oval(128,83,8,15,'#fff0ab');oval(128,70,29,11,mid)}
      }
      c.restore()
    }
  })});
  function windowPanes(x,y,z,w,h,wide=false,shop=''){
    at(x,y,z,0,()=>{
      const n=wide?5:3;
      box(0,0,0,w+.23,h+.24,.172,oak);
      const room=pick([7,5,7,6,7]);
      const k=!shop?room:/糖|派|茶/.test(shop)?0:/書|郵/.test(shop)?1:/花|旅/.test(shop)?2:/藥|釀/.test(shop)?3:4;
      const glass=unitPlane.clone(),uv=glass.attributes.uv;
      for(let j=0;j<4;j++)uv.setXY(j,(k%4+.01+.98*uv.getX(j))/4,1-(Math.floor(k/4)+.99-.98*uv.getY(j))/2);
      b.emit(glass,matrix(0,0,.099,w,h,1,0,0,0),0xffffff,panes);glass.dispose();
      for(let j=1;j<n;j++)box(w*(j/n-.5),0,.125,.043,h,.052,oak);
      for(const a of [-1,1])box(0,h*a/6,.124,w,.048,.061,oak);
      box(0,-h*.5-.116,.017,w+.41,.127,.46,cedar);
      if(!wide)for(const a of sides){
        box(a*(w*.5+.235),0,0,.249,h+.15,.135,turq);
        for(const v of sides)box(a*(w*.5+.235),v*h*.3,.071,.263,.08,.054,oak)
      }
    });
  }
  function flowerBox(x,y,z,w){
    box(x,y,z,w,.261,.343,cedar);
    box(x,y+.115,z,w+.075,.048,.397,oak);
    for(let i=0;i<w*3.5;i++){
      const px=x+i*.282-w*.5+.11;
      orb(px,y+.24,z,.244,.172,.215,pick([0x236260,0x507c47,0x37533a]));
      orb(px,y+rand(.23,.49),z+.085,.101,.089,.118,pick([0xffb127,0xff6660,0xffdb79,0xde4350,0xff8d99]))
    }
  }
  // Scalloped striped fabric awning, curved along its pitch.
  function canopy(x,y,z,width,colour,count=11) {
    for(let j=0;j<count;j++){
      const w=width/count,px=x-width/2+(j+.5)*w,col=j%2?milk:colour;
      box(px,y+.213,z-.385,w+.003,.08,.88,col,base,0,.453);
      box(px,y-.073,z+.397,w+.003,.08,.81,col,base,0,.209);
      box(px,y-.214,z+.801,w+.003,.19,.061,col);
      cyl(px,y-.29,z+.8,w*.5,w*.5,.059,col,base,10,PI/2)
    }
    for(const s of sides)beam(x+s*width*.46,y-.84,z-.76,x+s*width*.46,y-.24,z+.6,.052,oak);
  }
  function facade(x,z,w,d,floors,pal,a=0,shop='',awning=true) {
    const depth=d/2,width=w/2,clay=wallsPalette[pal%6],roof=tiles[pal%6],h=3.55+3*(floors-1);
    const along=Math.abs(Math.cos(a))>.5;
    const patisserie=shop==='雲朵糖坊';
    if(patisserie){
      wall(x,z,w,d,18,3.285);
      for(const s of sides){
        wall(x+s*(width-.11),z,.328,d,4);
        wall(x+s*(width-.656),z-depth,1.312,.541,4)
      }
      wall(x,z+depth,w,.328,4);
      candyShop(x,z,width,depth);
    }else wall(x,z,along?w+.21:d+.21,along?d+.21:w+.21,h+1.72);
    at(x,0,z,a,()=>{
      shadow(0,0,0,w+6,d+6);
      if(patisserie){
        for(const s of sides){
          box(s*(width-.11),1.75,0,.25,3.53,d,0xf7c6a8,stone);
          box(s*(width-.656),1.75,depth,1.312,3.53,.464,0xf5c5a4,stone)
        }
        box(0,1.75,-depth,w,3.53,.287,0x976158,stone);
        box(0,3.32,0,w,.38,d,oak);
        box(0,.019,0,w,.038,d,0x795145,floor)
      }else{
        box(0,1.75,0,w,3.53,d,0xe3c5a7,stone);
      box(0,.25,0,w+.21,.51,d+.21,0x615469,stone);
      }
      const rise=(width+.51)*1.38;
      // Pitched stucco gable closed at both ends.
      face([[-width-.2,h-.08],[width+.2,h-.08],[0,h+rise]],-depth-.233,clay,base,d+.465);
      for(const s of sides){
        for(const t of sides)box(s*(width-.12),1.82,t*depth,.262,3.61,.25,oak);
        box(s*(width+.28)*.5,h+.47*rise,0,(width+.9)*1.745,.3,d+1.97,roof,slate,0,0,-s*.954);
        for(const t of sides)box(s*(width+.28)*.5,h+.47*rise,t*(depth+.98),(width+.9)*1.745,.205,.16,cedar,base,0,0,-s*.954);
      }
      box(0,h+rise-.093,0,.296,.31,d+2.18,brass);
      for(let j=1;j<floors;j++){
        const y=3.55+(j-1)*3;
        box(0,y+1.5,0,w+.4,3,d+.4,clay);
        box(0,y,0,w+.69,.306,d+.69,oak);
        box(0,y+.19,0,w+.61,.074,d+.61,cedar);
        for(const s of sides){
          for(const t of sides)box(s*(width+.1),y+1.51,t*(depth+.1),.271,2.92,.271,oak);
          box(s*(width+.225),y+1.49,0,.166,2.88,.2,oak);
          box(s*width*.815,y+2.35,depth+.224,.176,1.39,.165,oak,base,0,0,-s*.65);
          windowPanes(s*width*.49,y+1.46,depth+.27,1.07,1.63);
          if(j===1)flowerBox(s*width*.49,y+.41,depth+.49,1.74);
          at(s*(width+.251),y+1.48,0,s*PI/2,()=>{
            for(const t of sides)windowPanes(t*depth*.49,0,0,1.05,1.6)
          });
        }
        box(0,y+1.51,depth+.23,.175,3,.194,oak);
      }
      box(0,h-.074,0,w+.42,.188,d+.68,oak);
      for(const s of sides){
        const px=width*.42*s;
        box(px,h+.23*rise,depth+.28,.176,.48*rise,.14,oak);
        box(px,h+.744,depth+.28,.174,1.92,.142,oak,base,0,0,-s*.716);
      }
      cyl(0,h+rise*.435,depth+.3,.648,.648,.21,oak,base,12,PI/2);
      cyl(0,h+rise*.435,depth+.43,.51,.51,.072,light,unlit,12,PI/2);
      for(const s of [.785,-.785])box(0,h+rise*.435,depth+.49,.097,1.15,.072,oak,base,0,0,s);
      const chipX=pick(sides)*width*.54,chipZ=rand(-1,1);
      box(chipX,h+rise*.702,chipZ,.793,rise*.8,1.037,0xb76e58,stone);
      box(chipX,h+rise*1.102,chipZ,1.057,.273,1.2,oak);
      // Porch and shopfront with painted sign.
      const storefront=turq===roof?roseRed:pick([turq,roseRed,0x445373,0x815871]);
      if(patisserie){
        at(0,3.37,depth+.484,0,()=>plaque(shop,2.71,'#74273e'));
        for(const s of sides){
          column(s*(width-1.02),0,depth+.36,3.31,.218);
          lamp(s*(width-.583),1.68,depth+.43,.734,false);
          box(s*(width-1.46),2.812,depth+.36,1.36,.177,.209,brass,base,0,0,s*.713)
        }
      }else at(0,0,depth+.136,0,()=>{
        const doorX=shop? -width*.571:0;
        box(doorX,1.277,0,1.661,2.559,.2,oak);box(doorX,1.206,.11,1.377,2.411,.15,storefront);
        for(let i=0;i<4;i++)box(doorX+(i-1.5)*.29,.643,.2,.026,1.15,.047,oak);
        windowPanes(doorX,1.822,.142,.725,.736,true);
        orb(doorX+.454,1.08,.22,.091,.091,.092,lightGold);
        if(shop){
          windowPanes(width*.335,1.446,.085,width*1.023,1.65,true,shop);
          at(.12,3.58,.42,0,()=>plaque(shop,2.54));
          if(awning)canopy(width*.33,2.617,.792,width*1.294,storefront,9);
          glow(width*.339,1.57,.473,3.67,0xff822f,.345);
        }else{
          for(const s of sides)windowPanes(s*width*.61,1.573,.045,1.019,1.397);
        }
        for(const s of sides)box(s*(width-.15),1.64,0,.23,3.29,.22,oak)
      });
      if(along===false) at(0,0,0,-a,()=>{
        for(const s of sides){
          box(s*1.79,h+1.074,width-.81,1.69,2.637,1.998,clay);
          windowPanes(s*1.79,h+1.328,width+.178,.91,1.417);
          cyl(s*1.79,h+3.151,width-.81,.073,1.664,1.69,roof,slate,4,0,PI/4);
          orb(s*1.79,h+4.07,width-.81,.094,.219,.094,brass);
          flowerBox(s*1.79,4.069,width+.486,1.779)
        }
      });
      for(const s of sides)at(s*(width+.09),0,0,s*PI/2,()=>{
        for(const t of sides)windowPanes(depth*.48*t,1.665,0,1.285,1.6)
      });
    });
  }
  function water(){
    const m=new T.ShaderMaterial({
      uniforms:{t:clockUniform,moonday:nightUniform},vertexShader:`
        varying vec3 wp;
        void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          wp=p.xyz;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,fragmentShader:noiseGLSL+`
        varying vec3 wp;uniform float t;uniform float moonday;
        void main(){
          vec3 v=normalize(cameraPosition-wp);
          vec2 wave=vec2(wp.x*.74,wp.z*2.2);
          float k=noise(wave+vec2(.61*t,.37*t))*.68+noise(wave.yx*2.5-.46*t)*.32;
          float a=noise(wave*vec2(3.6,4.5)+vec2(.31*t,-.81*t));
          float n=.83*k+.17*a;
          float d=length(cameraPosition-wp);
          float fresnel=pow(abs(1.-v.y),3.);
          float li=abs(wp.z)+k*.74;
          float shore=(1.-smoothstep(.0,1.2,abs(li-6.)))*(1.-smoothstep(28.,34.,abs(wp.x)));
          vec3 c=mix(vec3(.055,.24,.31),vec3(.12,.5,.55),smoothstep(.07,.91,k));
          c=mix(c,vec3(.68,.41,.55),fresnel);
          c=mix(c,vec3(.09,.11,.23),shore*.63);
          float x=wp.x-.4*v.x*n/max(abs(v.y),.19)+a*.34;
          float stripe=pow(.5+.5*sin(2.1*x+n),12.);
          float sparkle=smoothstep(.722,.858,n)*.32;
          // Reflected shopfronts break into vertical washes at the quays.
          float pane=wp.x-v.x*min(8.,abs(6.-abs(wp.z))/max(.15,abs(v.z)))+(k-.5)*1.84;
          float light=smoothstep(.4,.915,.5+.5*cos(2.49*pane));
          float band=smoothstep(.14,.56,.34+.28*sin(.761*pane)+k*.31);
          float bank=smoothstep(.05,5.97,li)*step(li,6.3)*(1.-smoothstep(28.,34.,abs(wp.x)));
          vec3 jade=mix(vec3(.071,.244,.308),vec3(.069,.46,.46),k*.88+fresnel*.12);
          c=mix(c,jade,.53);
          c=mix(c,vec3(.20,.13,.25),bank*(.59+.21*band));
          c=mix(c,c*vec3(.31,.41,.64)+vec3(.032,.019,.073),moonday);
          c+=vec3(1.,.55,.19)*bank*(.18*stripe+.47*light*band);
          c+=vec3(.70,.86,.91)*(sparkle+.39*smoothstep(5.96,6.14,li)*step(li,6.34)*shore);
          c=mix(c,mix(vec3(.91,.71,.67),vec3(.22,.15,.38),moonday),smoothstep(23.,123.,d));
          gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
          #include <colorspace_fragment>
        }`
    });
    const surface=new T.Mesh(new T.PlaneGeometry(430,430),m);
    surface.rotation.x=-PI/2;surface.position.y=-1.32;scene.add(surface);
  }
  function paving(){
    for(const [z,d] of [[-18,24],[16.5,21]]){
      box(-1,-3.5,z,66,6.49,d,0x815c63,stone);
      box(-1,-.165,z,66.18,.33,d+.044,0xd6ad96,floor);
      // Curb at the water and limestone ribbons tracing the two banks.
      const s=Math.sign(z);
      box(-1,-.239,6*s,66.2,.23,.35,0xeac497);
      for(const f of [6.52,6.91,10.42]){
        box(-1,.006,f*s,66,.009,f===6.91?.174:.067,f===6.91?0x8f5d53:lightGold);
      }
      for(let k=-32;k<32;k+=3.5){
        for(const f of [6.91,10.42])box(k,.018,f*s,.275,.014,.275,0x834d57,base,PI/4);
      }
    }
    for(const x of [31.77,-33.77]){
      for(const [z,d] of [[-18,24],[16.5,21]])railing(x,z,d,PI/2)
    }
    railing(-1,26.76,66,0);railing(-1,-29.78,66,0);
    for(const [x1,x2,s] of [[-34,-22.58,0],[-17.42,-3.2,0],[3.2,13.55,1],[18.45,32,1],[3.2,32,-1]]){
      if(s>=0)railing((x1+x2)/2,6.11,x2-x1);
      if(s<=0)railing((x1+x2)/2,-6.11,x2-x1)
    }
    for(const [x,w] of [[0,6.5],[-20,5.2]]){
      const top=x===0?0xb26345:0x7a4a39;
      for(let j=0;j<32;j++){
        box(x,-.079,-5.812+j*.375,w,.16,.365,top);
      }
      for(const s of sides) {
        const px=x+(w*.5-.165)*s;
        for(const q of [.044,.364,.496]){
          box(px-s*q,.012,0,.063,.019,12,q===.364?brass:oak)
        }
        box(px,-.31,0,.52,.36,12.23,oak);
        railing(px,0,12,PI/2,true);
        for(const z of [-5.99,0,5.99]){
          box(px,-1.47,z,.56,3.1,.59,oak);
          box(px,.607,z,.449,1.27,.449,cedar);
          box(px,1.26,z,.584,.072,.584,brass);
          lamp(px,1.33,z,.9,false);
          obstacle(px,z,.31,2.38);
          pool(px,.016,z,3.92,0xff7a2f)
        }
      }
    }
    for(let i=0;i<17;i++)box(16,-.08,.181+i*.353,5,.158,.343,cedar);
    for(const x of [13.73,18.27]){
      for(const z of [.23,2.82,5.77]){
        cyl(x,-.91,z,.21,.21,3.04,oak);
        cyl(x,.53,z,.233,.235,.115,brass);
        obstacle(x,z,.24,.67)
      }
      box(x,.024,3,.16,.048,6,oak)
    }
  }
  function railing(x,z,d,a=0,bridge=false){
    at(x,0,z,a,()=>{
      const n=Math.ceil(d/2.33);
      for(let i=0;i<=n;i++){
        const u=-d*.5+i*d/n;
        box(u,.52,0,.179,1.033,.192,oak);
        box(u,1.057,0,.262,.128,.256,brass);
        if(i<n){
          for(const s of sides) {
            const end=u+d/n;
            beam(u,.51+s*.31,0,end,.51-s*.31,0,.047,bridge?lightGold:cedar,base,4)
          }
        }
      }
      for(const h of [.17,.958])box(0,h,0,d,.105,.16,bridge?roseRed:oak);
    })
  }
  function fishTower(){
    const x=2,z=-23.15;
    wall(x,z,8.6,8.26,24.5);
    at(x,0,z,0,()=>{
      box(0,4.25,0,8.2,8.5,8.2,0xe9b581,stone);
      box(0,12.45,0,5.82,7.93,6.48,0xd6674e,stone);
      for(const y of [4.78,8.47,8.79,10,14.9,16.31]){
        const w=y<9?8.6:6.2;
        box(0,y,0,w,.284,w+.53,oak);
        box(0,y+.187,0,w+.21,.11,w+.64,brass);
      }
      for(const s of sides){
        box(3.71*s,4.2,4.32,.432,8.6,.46,cedar);
        for(const side of sides)box(2.755*s,12.3,3.17*side,.42,7.84,.45,cedar);
        for(const y of [.87,5.079])glass(s*2.943,y,4.12,1.03,2.63,light);
        flag(1.83*s,7.86,4.52,.96);
        pinnacle(3.71*s,8.96,4.32,.98,4.04,turq,8);
        lamp(s*2.28,2.26,4.415,.754,false)
      }
      // Double door under scalloped clock.
      box(0,1.39,4.188,3.15,2.8,.182,oak);
      for(const s of sides){
        box(.693*s,1.22,4.32,1.32,2.49,.192,turq);
        for(let j=0;j<3;j++)box(s*(.25+j*.44),1.16,4.42,.052,2.2,.052,oak);
        orb(.28*s,1.16,4.48,.104,.104,.104,brass)
      }
      at(0,3.634,4.42,0,()=>plaque('潮汐鐘樓',3.1,'#713347'));
      for(const a of [0,PI/2,-PI/2,PI])at(0,12.44,0,a,()=>rosette(0,0,a%PI===0?3.41:3.054,1.86,a!==0));
      for(const h of [9.01,16.755]) {
        const w=h===9.01?6.36:5.3;
        cyl(0,h,0,w*.6,w,1.55,0x376687,slate,4,0,PI/4);
      }
      for(let i=0;i<8;i++){
        const a=TAU*i/8;beam(2.16*Math.sin(a),17.15,2.16*Math.cos(a),2.16*Math.sin(a),20.22,2.16*Math.cos(a),.152,oak)
      }
      cyl(0,18.875,0,.57,1.054,1.58,brass);
      cyl(0,18.012,0,1.033,1.24,.286,lightGold);
      orb(0,17.68,0,.292,.41,.278,ink);
      pinnacle(0,20.33,0,3.17,6.54,turq,8)
    });
  }
  function windmill(){
    const x=-28.42,z=-14.2;
    obstacle(x,z,4.13,16);
    cyl(x,4.81,z,2.964,4.07,10.43,0xffda93,stone,14);
    for(const [y,w] of [[.3,4.131],[4.7,3.784],[10.1,3.411]])cyl(x,y,z,w,w,.35,oak,base,14);
    pinnacle(x,10.34,z,3.88,7.91,roseRed);
    for(let i=0;i<8;i++)at(x,0,z,i*PI/4,()=>{
      glass(0,1.23,4,1.03,2.366,light,false);
      glass(0,6.1,3.39,.865,1.967,light,false);
    });
    beam(x,7.966,z,x,7.966,z+5.49,.285,oak);
    const blades=batch('麥穗風車',()=>{
      for(let j=0;j<4;j++)at(0,0,0,0,()=>{
        box(0,3.084,0,.185,6.172,.154,cedar);
        for(let k=0;k<7;k++){
          box(.52,1.86+k*.617,0,1.317,.569,.094,k===6||k===0?roseRed:milk,base,0,.13)
        }
        box(1.12,3.694,0,.125,4.421,.204,oak);
        for(const q of [1.51,3.21,4.38,5.88])box(.54,q,.051,1.381,.078,.145,cedar);
      },1,0,j*PI/2);
      cyl(0,0,.24,.49,.61,.311,brass,base,10,PI/2);
      orb(0,0,.41,.29,.29,.22,light,unlit)
    },scene,false);
    blades.position.set(x,7.966,z+5.49);
    animated.push(t=>{blades.rotation.z=t*.283})
  }
  function layout(){
    for(const [x,w,n,col,label] of [[-22.7,7.98,2,0,'麥穗茶房'],[-14.36,7.81,3,2,'花釀坊'],[-6.46,7.54,2,4,'小鐘錶店'],[10.68,7.8,3,1,'潮汐書屋'],[18.77,7.47,2,3,'星螢花鋪'],[27.01,8.04,3,5,'織夢工坊']]){
      facade(x,-24.14+rand(-.6,.55),w,7.46,n,col,0,label);
    }
    facade(-12.4,-12.87,7.8,6.61,2,1,PI/2,'露珠藥局');
    facade(14.32,-12.85,7.46,7.21,2,4,-PI/2,'玻璃糖屋');
    for(const [x,w,n,col,label] of [[-29.3,7.57,2,3,'海風旅舍'],[-21.07,7.82,3,4,'雲朵糖坊'],[-13.14,7.36,2,1,'蜜栗派'],[-5.75,6.85,3,5,'星紋裁縫'],[5.79,7.02,2,2,'白帆旅店'],[13.74,7.7,3,0,''],[21.71,7.27,2,3,'魔法郵局'],[28.95,6.55,3,1,'']]){
      facade(x,21.67+rand(-.75,.7),w,8,n,col,PI,label);
    }
    fishTower();
    windmill();
  }
  // Keep the lightweight festival fish for the first swim while the
  // skinned brocade, curved silk fins and paired gold barbels arrive.
  function lanternKoi() {
    const skin=paint(1024,512,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      for(const [v,col] of [[0,'#ffc174'],[.21,'#fff3b0'],[.33,'#ffbf49'],[.5,'#ff5837'],[.67,'#ffbf49'],[.79,'#fff3b0'],[1,'#ffc174']])g.addColorStop(v,col);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(const [x,y,r] of [[91,236,126],[347,267,90],[574,244,105],[842,255,98],[393,113,34],[300,355,39],[188,139,32],[565,407,25],[668,136,35]]){
        c.fillStyle='#c7263c';
        for(let i=0;i<9;i++){c.beginPath();c.arc(x+rand(-r*.59,r*.59),y+rand(-r*.54,r*.52),rand(.37,.7)*r,0,TAU);c.fill()}
      }
      c.lineWidth=2.5;
      for(let y=38;y<492;y+=23)for(let x=y%2?31:6;x<756;x+=49){
        c.beginPath();c.arc(x,y,22,1.98,4.302);
        c.strokeStyle=rand()<.4?'#fff99e8a':'#ffcf587a';c.stroke()
      }
      for(let i=0;i<49;i++)compassStar(c,rand(2,967),rand(81,425),rand(3,14),4,'#ffffb9');
    });
    const fish=new T.Group();fish.name='潮鈴舊影';
    const membrane=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
    // Batch every membrane into one flexible mesh per fish.
    const fins={p:[],idx:[],cols:[]};
    function patch(nx,ny,point,surface,colour) {
      const p=[],u=[],idx=[],cols=[];
      for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
        const s=i/nx,f=j/ny;
        p.push(...point(s,f));u.push(s,f);
        if(colour){const c=colour(s,f);cols.push(c.r,c.g,c.b)}
        if(i<nx&&j<ny){const k=i*(ny+1)+j;idx.push(k,k+1,k+ny+1,k+1,k+ny+2,k+ny+1)}
      }
      if(surface===membrane){
        const off=fins.p.length/3;
        fins.p.push(...p);fins.idx.push(...idx.map(n=>n+off));fins.cols.push(...cols);
        return
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);
      g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
      g.computeVertexNormals();
      const obj=new T.Mesh(g,surface);fish.add(obj);return obj
    }
    const sections=[[-2.31,.05,.126,.087],[-1.86,.023,.27,.21],[-1.55,.044,.421,.33],[-1.12,.071,.57,.49],[-.45,.1,.773,.675],[.14,.114,.823,.749],[.724,.116,.825,.732],[1.33,.092,.72,.654],[1.82,.066,.536,.531],[2.17,.003,.335,.363],[2.378,-.044,.158,.181],[2.422,-.045,.018,.016]];
    const bodyMat=new T.MeshLambertMaterial({map:skin,emissiveMap:skin,emissive:0xffce87,emissiveIntensity:.56,side:T.DoubleSide});
    patch(44,28,(s,f)=>{
      const i=Math.min(10,Math.floor(s*11)),w=s*11-i;
      const [x,y,h,r]=sections[i].map((v,k)=>v+(sections[i+1][k]-v)*w);
      return [x,y-h*Math.cos(f*TAU),r*Math.sin(f*TAU)]
    },bodyMat);
    // A set of Bezier rays, each attached to the previous by a gradient web.
    const finColour=(u,v)=>{
      if(v===0||v===1||u===1)return tint(0xfff8b0);
      if(Math.round(v*24)%4===1)return tint(0xffcd52);
      const c=tint(0xff6138).clone().lerp(tint(0xffab3e),1-u);
      return c.lerp(tint(0xfff4a6),Math.pow(u,1.8)*.86)
    };
    for(const side of sides){
      patch(20,24,(u,v)=>{
        const w=u*(1.02+.19*Math.sin(v*PI*2)),bend=w*w;
        return [-2.15-w*(1.18+1.01*v),.064+side*(v*.138+w*(.142+2.46*v)-bend*.987*v),.22*Math.sin(w*PI)*side]
      },membrane,finColour);
      patch(14,24,(u,v)=>{
        const tip=u*(.72+.13*Math.cos(v*TAU));
        return [1.118-.82*v-tip*(1.2+1.58*v),-.09-.67*tip-.25*v+.58*tip*tip,side*(.536+tip*(1.58-.54*v))]
      },membrane,finColour);
      patch(8,12,(u,v)=>[-.58-.42*v-u*(.601+.623*v),-.45-u*.409,side*(.236+u*.561)],membrane,finColour);
    }
    patch(10,24,(u,v)=>[.741-2.614*v-u*(.686+v),.806-.607*v*v+u*(.59-.52*v+.176*Math.sin(v*PI*5)),.039*Math.sin(4*v)],membrane,finColour);
    const skinFin=new T.BufferGeometry();
    skinFin.setIndex(fins.idx);
    skinFin.setAttribute('position',new T.Float32BufferAttribute(fins.p,3));
    skinFin.setAttribute('color',new T.Float32BufferAttribute(fins.cols,3));
    fish.add(new T.Mesh(skinFin,membrane));
    batch('鱗光',()=>{
      for(const side of sides){
        // Eyes, brows, a winged crown and two long amber barbels.
        const eye=side*.516;
        orb(1.813,.173,eye,.192,.189,.087,0xffcc61,unlit,1);
        orb(1.828,.167,eye+side*.053,.139,.151,.068,ink,unlit,1);
        orb(1.88,.23,eye+side*.111,.052,.051,.035,0xffffff,unlit,1);
        beam(1.61,.399,side*.564,1.993,.35,side*.396,.033,lightGold,unlit);
        for(let i=0;i<3;i++)beam(1.19,-.143+i*.131,side*.665,.838,.053+i*.128,side*.737,.025,0xfff5ae,unlit,6,.009);
        const whisker=t=>[2.328+.67*Math.sin(t*PI)-.863*t,-.035-.508*t-.095*Math.sin(t*6),side*(.143+1.2*t)];
        for(let i=0;i<12;i++)beam(...whisker(i/12),...whisker((i+1)/12),.033-i*.002,0xffdc67,unlit,5);
        orb(...whisker(1),.049,.071,.067,0xfff4a6,unlit);
        beam(1.213,.685,side*.199,.886,1.16,side*.382,.115,brass,base,7,.047);
        beam(.886,1.16,side*.382,.499,1.289,side*.435,.062,lightGold,unlit,6,.009)
      }
      orb(2.364,-.077,0,.078,.029,.159,0x952738,unlit);
      orb(1.22,.841,0,.19,.213,.2,0x52ffed,unlit);
    },fish,false);
    const flex=[];
    fish.traverse(o=>{
      if(!o.isMesh)return;
      const attr=o.geometry.attributes.position;
      attr.setUsage(T.DynamicDrawUsage);flex.push([attr,attr.array.slice()])
    });
    const trail=new T.BufferGeometry(),dots=new Float32Array(126*3);
    trail.setAttribute('position',new T.BufferAttribute(dots,3));
    const glints=new T.Points(trail,new T.PointsMaterial({map:halo,color:0xffc45c,blending:T.AdditiveBlending,size:.518,depthWrite:false,transparent:true}));
    glints.frustumCulled=false;scene.add(glints);
    // The path points down +X. Put the new model's nose at the old nose,
    // keeping the bell, lantern glints and the three followers on that path.
    function swimmer(legacy,i){
      const pivot=new T.Group();pivot.name=i?'雲錦鯉・幼魚'+i:'雲錦鯉';
      pivot.add(legacy);scene.add(pivot);
      const actor=mountCompanion('CloudKoi',pivot,legacy);
      actor.root.rotation.y=PI;actor.root.scale.setScalar(4.38);
      actor.root.position.set(2.32,.08,0);
      let spine;
      function swim(t,turnRate,diveRate){
        actor.pose(t);
        if(!actor.ready)return;
        if(!spine)spine=Array.from({length:11},(_,k)=>actor.rig['Swim.'+String(k).padStart(2,'0')]);
        // The head leads each change of course. Distribute the remaining
        // arc down the back, with the middle of the body on the tangent.
        // Sampling the clip first keeps this independent of the frame rate.
        const turn=.5*Math.tanh(.87*turnRate),dive=.17*Math.tanh(2*diveRate);
        for(let k=0;k<spine.length;k++){
          const w=k ? .1 : -.4;
          spine[k].rotateY(w*turn).rotateZ(w*dive)
        }
      }
      return {pivot,actor,swim}
    }
    const {pivot:leader,actor:brocade,swim}=swimmer(fish,0);
    const fry=[1,2,3].map(i=>swimmer(fish.clone(),i));
    const glowSpot=glow(0,5,0,10.4,0xff762c,.62);
    let ringing=-99,now=0;
    const chimes=batch('潮聲鈴',()=>{
      for(const s of sides){
        at(2.81*s,0,5.94,0,()=>{
          cyl(0,2.4,0,.081,.104,4.373,oak);
          for(const h of [2.75,3.091,4.46])cyl(0,h,0,.164,.172,.111,brass);
          orb(0,4.69,0,.138,.26,.138,lightGold);
          beam(0,4.18,0,-s*1.065,4.18,0,.072,cedar);
          beam(-s*.81,4.18,0,-s*.81,3.82,0,.028,brass);
          cyl(-s*.81,3.51,0,.153,.336,.558,brass);
          cyl(-s*.81,3.21,0,.338,.403,.103,lightGold);
          orb(-s*.81,3.091,0,.107,.159,.109,0xff5b33,unlit);
          beam(-s*.81,3.08,0,-s*.804,2.47,0,.042,roseRed);
          orb(-s*.81,2.39,0,.074,.129,.076,0xffd854,unlit)
        })
      }
    },scene,false);
    api.action({x:0,z:5.82,y:2.87,r:3.21,label:'搖響潮鈴，召喚雲錦鯉',run(){
      ringing=now;api.burst(0,3.15,4.8,0xffc959);api.stamp('錦鱗潮印');
      api.say('雲錦鯉聽見了鈴聲，正帶著魚群逆流而上。')
    }});
    function orbit(t){
      const a=(t+1.36)*.221;
      return [Math.sin(a)*7.37-1.18,6+.81*Math.sin(.82*t+.97),-5.31+2.71*Math.cos(a)]
    }
    // Keep the tangent continuous through the ends of each ellipse.
    const tangent=(a,x,z)=>a+Math.atan2((z-x)*Math.sin(a)*Math.cos(a),x*Math.cos(a)**2+z*Math.sin(a)**2);
    const heading=t=>-tangent((t+1.36)*.221,7.37,2.71);
    const lapStart=3.94;
    const returning=11.26;
    const lapAngle=age=>1.15*(age-lapStart);
    const lapHeading=age=>tangent(lapAngle(age),4.72,2.88);
    const greetAt=age=>1-T.MathUtils.smoothstep(age,2.42,lapStart);
    const pulseAt=age=>T.MathUtils.smoothstep(Math.min(age/1.55,(14-age)/(14-returning)),0,1);
    const bowAt=age=>Math.exp(-(((age-2.07)/.4)**2));
    // Keep a continuous heading across both splices with the orbit. A
    // short arc on either side of the current pose gives a smooth turn rate
    // even when a bell is rung near the end of a lap.
    function course(t){
      const age=t-ringing,pulse=pulseAt(age),yaw=heading(t);
      if(!pulse)return yaw;
      const lap=age-lapStart;
      const aim=T.MathUtils.lerp(lapHeading(lap<0?lapStart+lap*Math.exp(4*lap):age),PI*.5,greetAt(age));
      const turn=age<returning?PI*.5-heading(ringing):lapHeading(12.63)-heading(ringing+12.63);
      return yaw+pulse*(aim-yaw-TAU*Math.round(turn/TAU))
    }
    function turnRate(fn,t){
      const delta=fn(t+.25)-fn(t-.25);
      return 2*Math.atan2(Math.sin(delta),Math.cos(delta))
    }
    function ceremony(age){
      const wave=lapAngle(age);
      return [Math.sin(wave)*4.72,4.01+.74*Math.cos((age-lapStart)*1.08),.14-2.88*Math.cos(wave)]
    }
    function approach(age){
      const greet=greetAt(age),bow=.28*bowAt(age);
      const [x,y,z]=ceremony(age);
      return [x*(1-greet),T.MathUtils.lerp(y,4.56-bow,greet),T.MathUtils.lerp(z,-.95,greet)]
    }
    animated.push(t=>{
      now=t;
      const age=Math.max(0,t-ringing),pulse=pulseAt(age);
      if(!brocade.ready)for(const [attr,orig] of flex){
        const p=attr.array;
        for(let k=0;k<orig.length;k+=3){
          const x=orig[k],y=orig[k+1],z=orig[k+2],a=2.71*t+x*.896;
          p[k+2]=z+Math.sin(a)*Math.pow(Math.max(0,1.73-x),2)*.044;
          p[k+1]=y+.156*Math.sin(a+.716)*Math.abs(z)+Math.cos(2.18*t+.936*x)*Math.max(0,-x-1.6)*.1;
        }
        attr.needsUpdate=true
      }
      const [x,y,z]=orbit(t);
      // Face the bell for a beat before sweeping across the bridge.
      // This gives the paired barbels a clear silhouette even in portrait.
      const greet=greetAt(age),yaw=course(t);
      let pitch=.198*Math.cos(t*.82),dive=-.198*.82*Math.sin(t*.82);
      leader.position.set(x,y,z);
      if(pulse>0){
        const [cx,cy,cz]=approach(age),lap=Math.max(0,age-lapStart);
        leader.position.lerp(V(cx,cy,cz),pulse);
        const bow=bowAt(age),nod=-.24-.15*bow;
        pitch=T.MathUtils.lerp(pitch,T.MathUtils.lerp(.16*Math.cos(lap*1.08),nod,greet),pulse);
        dive=T.MathUtils.lerp(dive,T.MathUtils.lerp(-.16*1.08*Math.sin(lap*1.08),-.76*bow,greet),pulse)
      }
      swim(t,turnRate(course,t),dive);
      leader.rotation.set(.1*Math.sin(t*2.17),-yaw,pitch,'YXZ');
      glowSpot.position.copy(leader.position);
      chimes.rotation.z=Math.sin(12*age)*.017*Math.exp(-age);
      for(let i=0;i<3;i++){
        const {pivot:f,swim:follow}=fry[i];
        f.visible=pulse>.025;
        if(!f.visible)continue;
        const a=age-.52*(i+1),[px,py,pz]=ceremony(a);
        follow(a*(1.34+.083*i),turnRate(lapHeading,a),-.146*2.42*Math.sin(2.42*a));
        // Leave the adult's face clear until the little ones fall in line.
        const flanking=1-T.MathUtils.smoothstep(age,2.55,4.15);
        f.position.set(px+.23*i,py+.388+i*.57,pz-i*.44);
        f.position.lerp(V(i===1?3.12:-3.1-i*.61,5.63+i*.84+.24*Math.sin(a*2.7),-3.2-i*.4),flanking);
        f.rotation.set(0,-lapHeading(a),.146*Math.cos(2.42*a),'YXZ');
        f.scale.setScalar(pulse*(.183+i*.062))
      }
      for(let i=0;i<126;i++){
        const f=(i/126+t*.399)%1;
        const [xx,yy,zz]=orbit(t-f*2.29);
        const [ax,ay,az]=pulse?approach(age-f*1.45):[xx,yy,zz];
        dots[3*i]=xx+(ax-xx)*pulse+Math.cos(228*i)*.85*f;
        dots[3*i+1]=yy+(ay-yy)*pulse+Math.sin(187*i)*f-.84-f*1.38;
        dots[3*i+2]=zz+(az-zz)*pulse+Math.cos(77*i)*.92*f
      }
      trail.attributes.position.needsUpdate=true
    })
  }
  function garland(x1,z1,x2,z2,h,sag,n) {
    const dx=x2-x1,dz=z2-z1;
    const p=t=>[x1+dx*t,h-4*t*(1-t)*sag,z1+dz*t];
    const width=Math.hypot(dx,dz)/n;
    for(let i=0;i<n;i++){
      beam(...p(i/n),...p((i+1)/n),.025,oak,base,5);
      const [px,py,pz]=p((i+.5)/n);
      if(i%4===1){
        box(px,py-.108,pz,.029,.216,.029,ink);
        cyl(px,py-.491,pz,.221,.147,.518,i%3===0?0xff9875:0xffdb78,unlit,7);
        for(const v of [-1,1])cyl(px,py-.488+v*.255,pz,v===1?.21:.142,v===1?.222:.166,.061,brass,base,7);
        orb(px,py-.86,pz,.036,.102,.034,roseRed);
        if(i%8===1)glow(px,py-.452,pz,1.74,0xffa747,.55)
      }else{
        const w=width*.398,l=1.66*w;
        at(px,py,pz,-Math.atan2(dz,dx),()=>{
          face([[-w,0],[w,0],[w*.56,-l*.79],[0,-l],[-w*.56,-l*.79]],0,pick([roseRed,0xbc6244,turq,0x304660,0xeaa453]),dark);
          if(i%4===3)box(0,-l*.46,0,w*.372,w*.372,.025,lightGold,unlit,0,0,PI/4)
        });
      }
    }
  }
  function garlands() {
    for(const s of sides){
      for(const x of [-26,-16,-8,8,18,27]){
        const z=6.41*s;
        cyl(x,2.75,z,.071,.132,5.47,oak,base,7);
        cyl(x,5.5,z,.128,.163,.188,brass,base,7);
        obstacle(x,z,.17,5.51)
      }
      for(const [start,end,n] of [[-26,-16,11],[-16,-8,8],[8,18,10],[18,27,10]]){
        garland(start,6.41*s,end,6.41*s,5.44,.995,n)
      }
      garland(-8,6.41*s,-2.81,5.92*s,4.316,.702,6);
      garland(2.81,5.92*s,8,6.41*s,4.316,.702,6);
      if(s<0)for(const x of [-2.81,2.81]){
        cyl(x,2.356,-5.94,.067,.104,4.42,oak,base,7);
        orb(x,4.6,-5.94,.138,.259,.138,lightGold)
      }
      garland(15*s,6.4,15*s,15.66,5.39,.77,9);
    }
    for(const x of [-26,27])garland(x,6.42,x,-6.42,5.45,1.32,12);
    garland(-9.36,-16.16,11.21,-16.16,7.3,2.11,21)
  }
  function distant() {
    // Upper tiers behind the two quays. Their paths are hidden by the lower town.
    for(const s of sides){
      box(-2,-3,38*s,78,10.8,18,0x646074,stone);
      for(let i=-5;i<=5;i++){
        const x=7.1*i+rand(-1,1),z=s*(37+rand(-2,2)),h=rand(6,13);
        const col=pick(wallsPalette);
        box(x,h*.5,z,6.93,h,7,col,stone);
        cyl(x,h+2.64,z,.081,5.84,5.65,pick(tiles),slate,4,0,PI/4);
        box(x,h-.51,z,7.4,.36,7.5,oak);
        pinnacle(x+1.81,h+2.8,z-1.79,1.064,3.61,pick(tiles),7);
        for(const q of [-1,0,1])box(x+2.1*q,h-2.36,z-s*3.536,.71,1.55,.095,light,unlit);
        pine(x-3.41,1.36,z-4.12*s,rand(7,16));
        for(let j=0;j<4;j++)pine(x+rand(-5,5),1.35,z+6*s,rand(10,21))
      }
      for(const x of [-21,16]){
        cyl(x,8,46*s,3.9,5.09,20,0x9f726d,stone,10);
        pinnacle(x,18,46*s,5.08,10.73,0x404778,10)
      }
    }
    for(const s of sides)for(const z of [-25,-13,12,24]){
      const cx=s*34.2;
      orb(cx,-1.21,z,4.73,3.07,5.393,0x574c64,flat,1);
      for(let i=0;i<5;i++)pine(cx+s*rand(.82,2.87),.157,z+rand(-4,4),rand(5,11));
    }
    // Island signal tower and mooring rocks.
    const x=50,z=1.5;
    orb(x,-1.1,z,9.67,4.331,7.276,0x534864,flat,1);
    for(const s of sides)for(let j=0;j<7;j++)pine(x+rand(-3.2,3.6),.341,z+s*rand(3.64,6),rand(4,9));
    cyl(x,8,z,1.873,2.855,11.64,0xffdbab,stone,12);
    for(const y of [5,9,13]){
      const r=2.94-(y-2)*.08;cyl(x,y,z,r,r+.14,1.31,brick,base,12)
    }
    cyl(x,14,z,2.73,2.43,.586,oak);
    for(let i=0;i<8;i++)cyl(x+Math.cos(i*PI/4)*1.72,15.5,z+Math.sin(i*PI/4)*1.72,.113,.136,2.62,oak);
    cyl(x,15.38,z,1.377,1.377,2.18,0xfff2bb,unlit,8);
    pinnacle(x,16.83,z,2.71,3.25,brick,8);
    glow(x-1.87,15.57,z,16.46,0xffbe6b,.89);
    for(let i=0;i<21;i++){
      const a=rand(0,TAU),r=rand(4,11);
      orb(x+r*Math.cos(a),-1.14,z+r*Math.sin(a),rand(.7,2.55),rand(.7,2.79),rand(.7,2.4),0x544d65,flat,0,a)
    }
    for(let i=0;i<16;i++){
      const px=-47+rand(-2,2),pz=rand(-8.23,8.85),h=rand(4,9);
      orb(px,-1.32,pz,rand(2,7),h,rand(3,5),0x52606a);
      pine(px,h-3,pz,rand(5,13))
    }
  }
  function rowboat(x,z,s,paintCol,a) {
    const hull=batch('湖心小舟',()=>{
      function canoePoint(i,side) {
        return [Math.cos(i/12*PI)*2.238,.345+Math.pow(1-Math.sin(i*PI/12),2)*.42,.82*side*Math.sin(i*PI/12)]
      }
      for(const sign of sides){
        for(let i=0;i<12;i++){
          const u=canoePoint(i,sign),v=canoePoint(i+1,sign);
          beam(...u,...v,.065,brass,base,5);
          const len=Math.hypot(u[0]-v[0],u[2]-v[2]),angle=-Math.atan2(u[2]-v[2],u[0]-v[0]);
          box((u[0]+v[0])*.5,(u[1]+v[1])*.5-.29,(u[2]+v[2])*.5,len+.032,.53,.076,paintCol,base,angle);
        }
        box(.767*sign,.239,0,.416,.085,1.46,cedar)
      }
      beam(-.54,.129,.375,-.54,3.465,.375,.057,oak);
      beam(-.57,3.428,.375,1.78,.682,.375,.032,lightGold);
      face([[-.497,3.31],[1.581,.811],[-.446,.89]],.375,0xffda95,dark);
      face([[-.641,3.242],[-.647,1.01],[-1.756,1.022]],.375,paintCol,dark);
      face([[-.493,3.453],[-.428,3.031],[.37,3.267]],.375,roseRed,dark);
    },scene,false);
    hull.scale.setScalar(s);
    animated.push(t=>{
      hull.position.set(x+.41*Math.sin(t*.32+z),-1.23+.085*Math.sin(t*1.775+x),z);
      hull.rotation.set(Math.cos(t*1.42+z)*.069,a+.11*Math.sin(t*.538+x),.05*Math.cos(t*1.314-x),'YXZ')
    })
  }
  // The flower seller ties up alongside the festival bridge. Build the
  // flared hull from one continuous section and let it roll on its mooring.
  function flowerBarge(){
    const green=0x165155,teal=0x43827a,peach=0xf49b69;
    const x=-8.46,z=2.31,angle=.68;
    const boat=batch('清早從花鋪運來的小船',()=>{
      const pt=(j,s,t)=>{
        const u=j/16,q=Math.sin(PI*u);
        return [(u-.5)*(5.35+t*.43),-.24+t*(.724+.464*(1-q)**3),s*(.58+.51*t)*q**.64]
      };
      for(const s of sides){
        const shell=new T.PlaneGeometry(1,1,16,2);
        const p=shell.attributes.position;
        for(let j=0;j<=16;j++){
          for(let k=0;k<=2;k++)p.setXYZ(k*17+j,...pt(j,s,k*.5));
          if(j>0){
            for(const [t,r,c] of [[1,.064,brass],[.827,.033,peach]])beam(...pt(j-1,s,t),...pt(j,s,t),r,c,base,5)
          }
        }
        shell.computeVertexNormals();
        b.emit(shell,matrix(0,0,0,1,1,1,0,0,0),green,dark);shell.dispose();
        for(const t of sides)beam(t*.88,.36,s*.727,t*.88,1.93,s*.727,.046,oak,base,6)
      }
      const deck=new T.PlaneGeometry(1,1,16,1);
      for(let i=0;i<=16;i++){
        const [x,,z]=pt(i,1,.79);
        deck.attributes.position.setXYZ(i,x,.376,-z);
        deck.attributes.position.setXYZ(i+17,x,.376,z)
      }
      deck.computeVertexNormals();b.emit(deck,matrix(0,0,0,1,1,1,0,0,0),cedar,dark);deck.dispose();
      // Bent canvas canopy with a stitched linen edge, no texture.
      for(let i=0;i<7;i++){
        const x=(i-3)*.339,c=i%2?teal:milk;
        for(const s of sides){
          box(x,2.147,.294*s,.342,.061,.639,c,base,0,.262*s);
          box(x,1.925,.861*s,.342,.064,.608,c,base,0,.54*s);
          box(x,1.684,1.127*s,.337,.176,.056,c);
          cyl(x,1.602,1.127*s,.168,.168,.054,c,base,10,PI/2)
        }
      }
      for(const s of sides){
        box(.893*s,1.89,0,.113,.105,1.543,oak);
        const u=s*2.446;
        beam(u,.387,0,u,1.794,0,.055,oak);
        beam(u,1.763,0,u-s*.525,1.763,0,.05,brass);
        const hook=u-s*.396;
        beam(hook,1.759,0,hook,1.546,0,.019,oak);
        for(const v of [-1,1])cyl(hook,1.367+v*.209,0,.137,.145,.064,brass,base,7);
        cyl(hook,1.363,0,.158,.139,.362,0xffc35d,unlit,7);
        glow(x+hook*Math.cos(angle),.121,z-hook*Math.sin(angle),1.646,0xffae50,.79);
        ring(s*1.178,.612,.917,.243,.052,0xf27846,base,.13,0,0,18);
        for(const d of sides)box(s*1.178+.235*d,.619,.917,.101,.119,.126,milk)
      }
      for(const [x,z,k] of [[-1.653,0,1],[-.934,.34,2],[-.31,.52,0],[.32,.49,1],[.943,.322,2],[1.65,0,0],[-.446,-.39,0],[.464,-.364,2]]){
        cyl(x,.604,z,.288,.198,.451,cedar,base,9);
        cyl(x,.807,z,.296,.306,.057,brass,base,9);
        for(let j=0;j<8;j++){
          const a=j*2.4+k,d=.314*Math.sqrt(j/7),y=1.303-.032*j+.038*Math.cos(j*4);
          const u=x+d*Math.cos(a),v=z+d*Math.sin(a);
          beam(x,.788,z,u,y,v,.023,0x447450,base,4);
          orb(u,y-.121,v,.144,.11,.12,j%2?0x749549:0x305e44);
          orb(u,y,v,.148,.164,.152,[0xf46065,0xffbd35,0xffeab1][k],flat,0,a);
          orb(u,y+.115,v,.086,.048,.085,k===1?0x98422e:0xffb54a)
        }
      }
      box(0,.763,-.165,1.6,.654,.577,green);
      at(0,.741,1.063,0,()=>plaque('星螢花鋪',1.369))
    },scene,false);
    boat.rotation.y=angle;
    const fallen=new T.InstancedMesh(ico,new T.MeshLambertMaterial({flatShading:true}),56);
    fallen.name='花船邊的落瓣';fallen.frustumCulled=false;scene.add(fallen);
    for(let j=0;j<56;j++)fallen.setColorAt(j,tint([0xf19091,0xffdc96,0xe85c5c,0xfca459][j%4]));
    animated.push(t=>{
      boat.position.set(x+.083*Math.sin(t*.53),-1.277+.048*Math.cos(t*1.136),z);
      boat.rotation.x=.047*Math.sin(t*.939);boat.rotation.z=.029*Math.cos(t*.877);
      for(let j=0;j<56;j++){
        const a=2.397*j+t*.027,x=-8.102+Math.cos(a)*(3.71+.82*Math.cos(j*8)),z=2.11+Math.sin(a)*(1.22+1.017*Math.sin(j));
        const r=.052+.027*Math.sin(j*6.48);
        fallen.setMatrixAt(j,matrix(x,-1.282+.014*Math.sin(a+t),z,r,.008,r*1.7,0,a+t*.24,.203))
      }
      fallen.instanceMatrix.needsUpdate=true
    })
  }
  function portals(){
    // A back-alley moon gate to the academy, and a geode among coastal cliffs.
    at(0,0,24.87,PI,()=>{
      for(const s of sides){
        column(s*1.491,0,.011,3.08,.25);
        lamp(s*1.52,3.19,0,.79,false)
      }
      ring(0,2.19,0,1.775,.18,oak);
      ring(0,2.19,.077,1.636,.075,0xffc966,unlit);
      cyl(0,2.19,-.07,1.698,1.698,.136,0x183650,base,36,PI/2);
      plane(0,2.19,.159,2.74,2.74,0xfff4bf,rose);
      at(0,4.3,.053,0,()=>plaque('暮星學院',2.486));
      glow(0,2.16,.052,5.18,0xffd47c,.51)
    });
    wall(0,24.87,3.72,.62,4.6);api.portal(0,23.71,'campus',2.5);
    at(30.12,0,-12.8,-PI/2,()=>{
      for(const s of sides){
        for(let j=0;j<11;j++){
          const u=rand(1.67,4.61);
          orb(u*s,rand(0,4.6),-.65,rand(.5,1.84),rand(1.33,3.31),rand(.7,1.822),pick([0x354162,0x445381,0x305467]),flat,0,rand())
        }
        for(let k=0;k<6;k++){
          const px=s*rand(1.59,3.747),h=rand(1,3.42);
          beam(px,.02,1.01,px*1.12,h,1.141,.366,pick([0x5ca9ff,0xb881ff,0x69e8db]),unlit,5,.025)
        }
      }
      orb(0,5.39,-.48,2.53,1.515,1.41,0x33415f);
      arch(0,0,1.21,1.46,2.22,.176,0x71409e);
      arch(0,0,1.39,1.39,2.23,.054,0x9dcaff,unlit);
      face([[-1.61,0],...arc(1.61,2.294),[1.61,0]],.91,0x181c42,unlit);
      for(let i=0;i<39;i++)orb(rand(-1.26,1.26),rand(.16,3.08),1.34,.025,.047,.024,0xbeffff,unlit);
      at(0,4.613,1.27,0,()=>plaque('晶石礦道',2.76,'#392a59'));
      glow(0,1.861,1.55,7.39,0x9487ff,.72);pool(0,.02,2.5,5.42,0x8855ef)
    });
    wall(30.544,-12.8,4.17,8.39,6.5);api.portal(27.83,-12.8,'cave',3.12)
  }
  function spiceCart(x,z,a,mode) {
    const color=mode===1?roseRed:mode===2?0x41548c:turq;
    at(x,0,z,a,()=>{
      shadow(0,0,0,5.56,3.42);
      for(const s of sides){
        for(const t of sides){
          box(s*1.365,1.427,t*.626,.105,2.74,.113,oak);
          orb(s*1.368,2.89,t*.626,.087,.167,.093,brass);
        }
        box(s*1.372,2.614,0,.126,.165,1.54,cedar);
        box(0,2.525,s*.642,3,.146,.14,cedar);
        cyl(1.54*s,.375,.028,.396,.396,.142,cedar,base,12,0,0,PI/2);
        cyl(1.544*s,.372,.031,.266,.266,.201,oak,base,12,0,0,PI/2);
        cyl(1.548*s,.374,.031,.143,.143,.23,brass,base,12,0,0,PI/2)
      }
      box(0,.681,0,2.886,.738,1.173,cedar);
      for(let i=0;i<8;i++)box(i*.348-1.22,.683,.597,.326,.493,.041,oak);
      box(0,.427,0,2.934,.078,1.247,brass);
      box(0,1.068,0,3.056,.166,1.341,0x9b5138);
      box(0,1.155,0,3.059,.033,1.346,color);
      canopy(0,2.682,.145,3.134,color);
      for(const q of [-1,0,1]){
        const u=q*.864;
        box(u,1.21,0,.826,.092,.96,oak);
        for(const s of sides){
          box(u+s*.381,1.297,0,.053,.164,.935,cedar);
          box(u,1.297,.465*s,.821,.164,.055,cedar)
        }
        if(mode===1){
          const c=q<0?0xe66e38:q>0?0xcf3550:0xa7b930;
          for(let k=0;k<13;k++){
            const f=k<9?.226:.174,px=u+(k<9?k%3-1:k%2-.5)*f,pz=(k<9?Math.floor(k/3)-1:Math.floor((k-9)/2)-.5)*f;
            const h=k<9?1.37:1.53;
            orb(px,h,pz,.121,.123,.116,c,flat,0,k);orb(px+.026,h+.127,pz,.053,.034,.035,0x385d39)
          }
        }else if(mode===2){
          for(let i=0;i<2;i++)for(let j=0;j<2;j++){
            const c=pick([0x7fddff,0x5dfac0,0xffc456,0xff7783,0xe495ff]);
            const px=u+i*.341-.174,pz=j*.423-.2,h=rand(.139,.194);
            orb(px,1.384,pz,.156,h,.141,c,unlit,1);
            cyl(px,1.426+h,pz,.061,.062,.134,0x936341,base,7);
            cyl(px,1.411+h,pz,.093,.094,.053,brass,base,7)
          }
        }else{
          for(let k=0;k<4;k++){
            const px=u-.167+(k%2)*.341,pz=k<2?-.212:.226;
            orb(px,1.389,pz,.171,.139,.225,0xd9873e,flat,1);
            for(let i=-1;i<=1;i++)box(px,1.507,pz+i*.097,.128,.016,.024,milk,base,.33)
          }
        }
      }
      for(const s of sides){
        beam(s*1.137,2.58,.387,s*1.137,2.287,.387,.018,oak);
        cyl(s*1.137,2.147,.387,.134,.116,.297,0xffbf68,unlit,8);
        cyl(s*1.137,2.32,.387,.069,.163,.069,brass,base,8)
      }
      // Leaflet cards, torn corners of gold paper.
      for(let j=-1;j<=1;j++)box(j*.86,1.3,.584,.363,.179,.082,milk,base,0,-.369,.07*j)
    });
    const across=Math.abs(Math.cos(a))>.52;
    wall(x,z,across?3.18:1.52,across?1.56:3.12,3.15)
  }
  function barrel(x,z,jam=false) {
    at(x,0,z,rand(-.46,.46),()=>{
      shadow(0,0,0,1.78);
      cyl(0,.319,0,.496,.413,.614,cedar,base,10);
      cyl(0,.877,0,.411,.496,.506,cedar,base,10);
      for(const h of [.198,.611,1.053]){
        const u=h===.611?.51:.459;cyl(0,h,0,u,u,.091,iron,base,10)
      }
      cyl(0,1.127,0,.429,.429,.055,oak,base,10);
      if(jam){
        for(let j=0;j<16;j++){
          const a=j*2.399,r=Math.sqrt(j/15)*.289;
          orb(r*Math.sin(a),1.338-r*.351,r*Math.cos(a),.139,.142,.139,pick([0xd14c26,0xffbd29,0xff9125]))
        }
      }
    });
    obstacle(x,z,.45,1.2)
  }
  function shopPlant(x,z,r=1) {
    shadow(x,0,z,r*3.1);
    cyl(x,.231,z,r*.92,r*.74,.493,cedar,base,8);
    cyl(x,.442,z,r*.936,r*.955,.071,brass,base,8);
    for(let i=0;i<15;i++){
      const t=i*TAU/15,px=x+Math.sin(t)*r*.61,pz=z+Math.cos(t)*r*.61;
      orb(px,.578,pz,.368*r,.386*r,.366*r,pick([0x23524a,0x476b46,0x658f45]));
      orb(px,.541+rand(.134,.395)*r,pz,.139*r,.15*r,.134*r,pick([0xff8a7b,0xf5b223,0xffbfb6,0xff4466]));
    }
    orb(x,.75,z,r*.72,r*.47,r*.7,0x4d7244,flat,1);
    obstacle(x,z,r*.883,1.05)
  }
  function bougainvillea(x,y,z,span){
    for(let i=0;i<12;i++){
      const u=x+span*(i/12-.5),n=rand(2,6);
      for(let j=0;j<n;j++){
        orb(u,y-j*.226,z,.36,.266,.284,pick([0x235244,0x436941,0x648546,0x38614e]));
        if(j>0)orb(u+rand(-.149,.142),y-j*.217,z+.153,.13,.163,.132,pick([0xfc6478,0xec9bc5,0xffb772,0xb23558]))
      }
    }
  }
  function street(){
    for(const [x,z,angle,mode] of [
      [-6.57,9.16,PI*.415,1],[6.59,9.236,-PI*.415,2],[-5.82,-11.26,.17,0],[6.9,-11.22,-.17,2],
      [-25.23,12.4,PI*.5,0],[22.918,-10.52,-.171,1],[-20.86,-15.24,.071,1],[26.4,9.8,-PI*.5,0]
    ])spiceCart(x,z,angle,mode);
    for(const s of sides){
      for(const x of [4.38,10.52]){
        shopPlant(x*s,7.38,.817);shopPlant(x*s,-7.523,.75)
      }
      for(const [x,z] of [[4.38,12.616],[5.73,-13.42],[8,15.317],[10.51,14.56]]){
        const fruit=rand()>.48;
        barrel(x*s,z,fruit&&x!==4.38);barrel((x+1.09)*s,z+.233,true)
      }
    }
    for(const [x,z,h] of [[-31.1,9.51,10.4],[-15.22,9.42,8.784],[10.776,11.617,7.133],[29.55,9.56,8.61],[-24.66,-8.017,7.63],[20.24,-15.68,9.46],[-17.516,-16.805,8.38],[-3.425,-17.54,6.302],[7.109,-17.44,7.438]]){
      shopPlant(x,z,1.413);
      mapleTree(x,.44,z,h,pick([maple,crimson,[0x1d494b,0x2b655b,0x59935e,0x91b357,0xf4c55d]]));
      obstacle(x,z,.384,h*.623);
      for(let i=0;i<44;i++){
        const a=rand(0,TAU),l=rand(1.34,3.788),px=x+l*Math.sin(a),pz=z+l*Math.cos(a);
        if(Math.abs(pz)>6.29&&px>-33.53&&px<31.4)orb(px,.034,pz,.139,.013,.055,pick(maple),flat,0,a)
      }
    }
    for(const [x,z] of [[-29.53,15.19],[-22.74,8.278],[-18.02,16.057],[-10.64,-18.924],[13.1,-18.518],[22.427,14.412],[23.62,14.9],[18.616,8.345],[-25.722,-18.541],[24.614,-16.561]]){
      barrel(x,z,true);barrel(x+1.051,z+.119)
    }
    for(const [x,z] of [[19.67,11.51],[-29.37,-23.74],[24.475,-15.316],[29.58,15.66],[-24.194,15.55],[7.463,-14.924]]){
      shopPlant(x,z,.923);
    }
    // Dripping flower vines along the canal rooflines.
    for(const [x,y,z,w] of [[-12.4,3.557,-8.421,6.582],[14.32,3.53,-8.6,6.2],[-8.02,3.36,-19.623,2.31],[11.32,6.64,-19.698,4.52]]){
      bougainvillea(x,y,z,w)
    }
    for(const x of [-28.1,-11.742,11.41,24.68])for(const s of sides){
      for(let j=0;j<28;j++){
        orb(x+rand(-2,2),rand(-.975,-.157),s*5.883,.35,.44,.338,pick([0x246653,0x558740,0x2a7a65]))
      }
    }
    for(let s of sides){
      const x=s*26.22;
      bench(x,-17.14,0);
    }
    bench(-28.34,14.43,PI/2);bench(15.035,14.771,PI);
  }
  // Village errands are optional. You can always greet the baker without fruit.
  function marketMagic(){
    let now=0,greet=-33,fruit=api.get('fruit',false),handoff=-55;
    let stepStart=-1,from=.28,arc=0,look=0;
    const cream=0xffeac6,baker=makeJinju(scene),cat=baker.root;
    cat.position.set(-3.61,1.155,-10.72);cat.rotation.y=.28;
    const heart=batch('暖暖的回禮',()=>{
      const pts=[];
      for(let i=0;i<30;i++){const a=i*TAU/30;pts.push([.017*16*Math.sin(a)**3,.017*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))])}
      face(pts,0,0xff5176,unlit)
    },scene,false);
    const pastry=batch('橘子塔',()=>{
      cyl(0,.086,0,.361,.294,.172,0xf2a635,base,16);
      cyl(0,.179,0,.276,.303,.041,0xffe3aa,base,16);
      for(let i=0;i<8;i++)orb(.166*Math.sin(TAU*i/8),.227,.166*Math.cos(TAU*i/8),.089,.059,.118,i%2?0xff8744:0xffc246,flat,1,i*PI/4);
      orb(0,.261,0,.116,.113,.124,cream)
    },scene,false);
    batch('小麵包師的木桶',()=>{
      barrel(-3.61,-10.72);
      obstacle(-3.61,-10.72,.342,2.57);
      shadow(-3.61,1.168,-10.72,.98);
    });
    api.action({x:-5.646,z:9.28,r:2.59,y:1.73,label:()=>fruit?'看看橘子攤的留言':'領一顆蜜橘',run(){
      fruit=true;api.set('fruit',true);api.burst(-5.41,1.63,9.15,0xffac41);
      api.say('小紙條寫著「請把蜜橘帶過橋，交給鐘樓左邊戴白帽的貓師傅。」',5200)
    }});
    api.action({x:-3.61,z:-10.72,r:2.83,y:2.96,label:()=>fruit?'把蜜橘交給金橘師傅':'摸摸金橘師傅',run(){
      greet=now;
      if(fruit){
        fruit=false;api.set('fruit',false);handoff=now;api.burst(-3.61,2.23,-10.73,0xff9d4d);
        api.say('金橘抖掉鬍鬚上的麵粉，烤出一個暖呼呼的蜜橘塔！')
      }else{
        api.burst(-3.61,2.55,-10.74,0xff83a0);
        api.say('「喵嗚！」金橘蹭了蹭你的手，抬爪指向橋對岸的蜜橘攤。')
      }
    }});
    animated.push((t,dt,p)=>{
      now=t;
      const age=t-greet,angle=Math.atan2(p.x+3.61,p.z+10.72);
      const near=Math.hypot(p.x+3.61,p.z+10.72)<4;
      // Look first, then hop round on the barrel if the visitor walks
      // past a shoulder. Keep both slippers planted between little hops.
      const target=near?angle:.28;
      const step=clamp((t-stepStart)/.282,0,1);
      cat.rotation.y=from+arc*T.MathUtils.smoothstep(step,0,1);
      cat.position.y=1.155+.056*Math.sin(PI*step);
      const delta=target-cat.rotation.y,turn=Math.atan2(Math.sin(delta),Math.cos(delta));
      if(step===1&&Math.abs(turn)>(near?.532:.08)){
        stepStart=t;from=cat.rotation.y;arc=clamp(turn,-1.23,1.23)
      }
      look+=(clamp(turn,-.49,.49)-look)*(1-Math.exp(-dt*11));
      baker.animate(t,age,greet===handoff,look,t-handoff);
      heart.visible=age<3.4&&greet!==handoff;
      if(heart.visible){
        heart.position.set(-3.61,3.11+.336*age,-10.72);
        heart.quaternion.copy(camera.quaternion);heart.scale.setScalar(Math.max(.01,Math.sin(age*.924)))
      }
      const dur=t-handoff-.588;
      pastry.visible=dur>=0&&dur<8;
      if(pastry.visible){
        // Tilt the filling toward the guest while leaving the chef's smile visible.
        const serve=T.MathUtils.smoothstep(dur,0,.525),reach=.55+.25*serve;
        pastry.position.set(-3.61+Math.sin(angle)*reach,1.536+.032*Math.cos(t*2.8)+.069*Math.sin(PI*serve),-10.72+Math.cos(angle)*reach);
        pastry.rotation.set(.36*serve,angle,0,'YXZ');pastry.rotateY(t*.88);
        pastry.scale.setScalar(Math.min(.86,serve,8-dur))
      }
    })
  }
  function potionCart(){
    const orbs=[];
    let atTime=-64,now=0,flavour=0;
    const effect=['星桃汽水','薄荷月露','金桔蜂蜜'],cols=[0xff95c9,0x8ffff1,0xffdc66];
    const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.49,depthWrite:false,blending:T.AdditiveBlending}),86);
    bubbles.frustumCulled=false;bubbles.visible=false;scene.add(bubbles);
    for(let i=0;i<86;i++)orbs.push([rand(0,TAU),rand(.2,.82),rand(.38,1.45),rand(.059,.264)]);
    api.action({x:5.78,z:9.43,r:2.671,y:1.758,label:()=>('試喝'+effect[flavour]),run(){
      atTime=now;const col=cols[flavour];api.burst(5.84,1.523,9.468,col);
      api.say('一口'+effect[flavour]+'下肚，連腳步都冒出了氣泡。');
      bubbles.material.color.set(col);flavour=(flavour+1)%3
    }});
    animated.push((t,dt,p)=>{
      now=t;
      const a=t-atTime;
      bubbles.visible=a<17;
      if(!bubbles.visible)return;
      for(let i=0;i<orbs.length;i++){
        const [phase,speed,radius,size]=orbs[i],u=(a*speed*.59+i*.056)%1;
        const h=phase+a*speed+u*3,l=radius*(1.1+u*.624);
        const r=size*Math.sin(u*PI)*Math.min(.83,17-a);
        bubbles.setMatrixAt(i,matrix(p.x+l*Math.sin(h),u*3.61+.1,p.z+l*Math.cos(h),r,r,r,0,0,0))
      }
      bubbles.instanceMatrix.needsUpdate=true
    })
  }
  function lanterns(){
    let launch=-100,now=0;
    const model=batch('星願燈',()=>{
      cyl(0,.497,0,.434,.314,.803,0xffcb5e,unlit,8);
      cyl(0,.986,0,.352,.432,.203,0xff7e35,unlit,8);
      cyl(0,.066,0,.336,.332,.065,0xef7234,unlit,8);
      cyl(0,0,0,.182,.201,.175,0xfffda4,unlit,7);
      for(let j=0;j<8;j++){
        const q=j*PI/4;
        beam(Math.sin(q)*.312,.077,Math.cos(q)*.312,Math.sin(q)*.442,.918,Math.cos(q)*.442,.011,0xff8335,unlit,4)
      }
    },scene,false);
    model.visible=false;
    const parade=new T.InstancedMesh(model.children[0].geometry,unlit,62);
    const spots=[];
    parade.visible=false;parade.frustumCulled=false;scene.add(parade);
    for(let i=0;i<62;i++){
      const [x,z]=i<16?[rand(12.48,19.69),rand(-4.61,-.67)]:[rand(9.48,36.51),rand(-4.46,4.63)];
      spots.push([x,z,rand(.89,1.28),rand(.43,1.06)]);
      parade.setColorAt(i,tint(pick([0xff8080,0xffbb83,0xfff5e9,0xffebce])))
    }
    api.action({x:16,z:1.68,y:1.72,r:3.25,label:'在碼頭放飛祈願燈',run(){
      api.burst(16,.21,.09,0xffc059);launch=now;
      api.say('一盞盞燈越過水面，帶著你的心願往燈塔飄去。')
    }});
    batch('碼頭燈籠',()=>{
      for(const x of [13.73,18.27]){
        cyl(x,1.291,.234,.073,.098,1.551,cedar);
        lamp(x,2.13,.234,.84,false)
      }
      at(17.927,1.387,4.442,0,()=>plaque('祈願碼頭',1.717));
      box(17.927,.626,4.287,.14,1.252,.16,oak);
      obstacle(17.927,4.442,.285,1.593)
    });
    animated.push(t=>{
      now=t;const age=t-launch;
      parade.visible=age<36;
      if(parade.visible){
        for(let i=0;i<62;i++){
          const [x,z,v,w]=spots[i],u=Math.max(0,age-i*.154),s=w*clamp(u,.001,1);
          const y=-1.23+u*v;
          parade.setMatrixAt(i,matrix(x+u*.683,y,z+Math.sin(t*.61+i)*.382,s,s,s,Math.sin(t+i)*.088,t*.29+i,Math.cos(i+t*.7)*.093))
        }
        parade.instanceMatrix.needsUpdate=true
      }
    })
  }
  function candyShop(x,z,width,depth){
    let now=0,mix=-66;
    const candy=[0xff889a,0xe9bdff,0x6ee3de,0x95eba2,0xffde6d],jars=[];
    const creamWhite=0xffebd6;
    const jar=(x,y,z,col)=>{
      cyl(x,y+.112,z,.126,.122,.244,col,base,8);
      cyl(x,y+.244,z,.084,.123,.077,col,base,8);
      cyl(x,y+.312,z,.086,.085,.061,brass,base,8);
      cyl(x,y+.104,z,.128,.126,.087,milk,base,8)
    };
    at(x,0,z,PI,()=>{
      box(0,.062,.144,3.241,.035,7.95,roseRed);
      for(const s of sides){
        box(1.49*s,.083,.144,.061,.023,7.95,brass);
        box(s*(width-.536),1.54,0,.184,2.97,7.72,cedar);
        for(const y of [.22,1.027,1.885,2.668]){
          box((width-.733)*s,y,0,.66,.097,7.6,oak);
          box((width-1.052)*s,y,.026,.062,.052,7.61,brass);
          if(y<2.6)for(let j=0;j<16;j++){
            const u=(width-.738)*s;
            const factor=rand(.91,1.91);
            at(u,y+.037,j*.431-3.28,0,()=>jar(0,0,0,pick(candy)),factor)
          }
        }
        for(let i=-2;i<=2;i++)box(s*(width-.853),1.528,i*1.875,.556,2.867,.118,oak);
        at(s*1.534,0,-3.786,0,()=>glass(0,1.109,0,1.03,1.81,light,false));
        // Rounded bonbons in the display case.
        box(2.49*s,.549,.413,.918,1.01,5.468,turq);
        box(2.49*s,1.034,.413,.984,.106,5.623,cedar);
        for(let i=0;i<6;i++){
          const u=2.55*s,v=i*.89-1.851;
          cyl(u,1.114,v,.368,.316,.05,milk,base,12);
          cyl(u,1.174,v,.157,.153,.091,brass,base,8);
          cyl(u,1.246,v,.385,.361,.064,creamWhite,base,12);
          if(i%2===0){
            const col=pick(candy);
            cyl(u,1.396,v,.284,.292,.236,col,base,14);
            cyl(u,1.511,v,.281,.301,.107,creamWhite,base,14);
            for(let j=0;j<6;j++)orb(u+.18*Math.cos(j*PI/3),1.582,v+.18*Math.sin(j*PI/3),.081,.103,.069,0xd6323b)
          }else{
            for(let j=0;j<5;j++)orb(u+Math.cos(j*2.5)*.178,1.353+Math.floor(j/4)*.2,v+Math.sin(j*2.5)*.179,.148,.151,.126,pick(candy),flat,1)
          }
        }
        for(const dz of [-2.3,0,2.3]){
          box(0,2.998,dz,width*2,.218,.25,wood);
          beam(s*1.725,2.96,dz,s*1.725,2.742,dz,.018,brass);
          orb(s*1.725,2.581,dz,.17,.209,.17,0xffc859,unlit,1);
          glow(s*1.726,2.34,dz,2.79,0xff952c,.487)
        }
      }
      box(0,.64,-2.71,4.74,1.211,1.085,turq);
      box(0,1.219,-2.71,4.86,.151,1.19,cedar);
      box(0,1.126,-2.71,4.783,.068,1.136,brass);
      for(let j=-2;j<=2;j++){
        box(j*.804,.655,-2.157,.643,.742,.079,0x235c5e);
        box(j*.804,.655,-2.101,.163,.163,.052,brass,base,PI/8,0,PI/4)
      }
      at(0,2.475,-3.582,0,()=>plaque('糖霜魔法鍋',1.862,'#74304e'));
      for(const s of sides)for(let j=0;j<3;j++)jar(s*(.914+.446*j),1.293,-2.51,pick(candy));
      orb(0,1.561,-2.534,.57,.423,.577,0x63354b,flat,1);
      cyl(0,1.916,-2.534,.438,.426,.128,brass,base,18);
      cyl(0,1.998,-2.534,.39,.39,.055,0xff9aca,unlit,18);
      beam(.12,1.881,-2.568,.528,2.413,-2.55,.061,0xbe6b48);
      glow(0,2.236,-2.376,2.39,0xff6686,.795);
      for(const s of sides)ring(.551*s,1.725,-2.523,.087,.029,brass,base,0,0,0,12)
    });
    wall(x,z+2.71,4.818,1.306,2.119);
    for(const s of sides)wall(x+2.933*s,z,1.914,7.72,3.129);
    ovenAction={x,z:z+1.41,y:2.01,r:2.389,label:'攪動糖霜魔法鍋',run(){
      mix=now;api.burst(x,2.27,z+2.49,0xffa9cf);
      api.say('一勺星砂，兩顆白糖。小心，馬卡龍長了翅膀！')
    }};
    for(let i=0;i<6;i++){
      const pastry=batch('羽翼馬卡龍',()=>{
        const c=candy[i%5];
        for(const s of sides){
          orb(0,.082*s,0,.28,.108,.273,c,flat,1);
          for(let j=0;j<3;j++)beam(s*.196,.019,0,s*(.65-.071*j),.327-j*.147,0,.077,0xfff4c9,unlit,6,.018);
          orb(s*.073,.093,.224,.024,.027,.023,ink)
        }
        cyl(0,0,0,.266,.264,.057,0xffeace,base,12)
      },scene,false);
      jars.push(pastry)
    }
    animated.push(t=>{
      now=t;const age=t-mix;
      for(let i=0;i<jars.length;i++){
        const h=age-i*.431,o=jars[i];
        o.visible=h>=0&&h<13;
        if(!o.visible)continue;
        const k=clamp(h*.389,0,1),s=Math.min(.814,h*1.5,13-h);
        o.position.set(x+1.196*k*Math.cos(t*1.349+i*1.048),2.1+.39*Math.cos(t*3.4+i*.821),z+2.419-k*(2.32+1.639*Math.sin(t*1.36+i*1.046)));
        o.scale.setScalar(s*clamp((camera.position.distanceTo(o.position)-.74)*1.04,0,1));
        o.rotation.set(.176*Math.cos(t+i),PI+Math.sin(t*1.221+i),.249*Math.sin(t*5.083+i))
      }
    })
  }
  // Clockwork owls mind the stalls. A larger owl on the mill bridge starts
  // the fireworks, which follow short ballistic arcs above both quays.
  function villageWatch(){
    let launch=-100,now=0;
    function owl(x,y,z,look,plumage,accent,scale=1,mill=false){
      const figure=new T.Group(),bird=storyResidents.night(figure,plumage,accent,x);
      scene.add(figure);
      figure.scale.setScalar(scale);figure.rotation.y=look;
      animated.push((t,dt,p)=>{
        const age=t-launch;
        const bob=mill&&age<14?.33*Math.abs(Math.sin(age*4.16)):0;
        figure.position.set(x,y+bob,z);
        const glance=Math.atan2(p.x-x,p.z-z)-look;
        const angle=Math.hypot(p.x-x,p.z-z)<5?clamp(Math.atan2(Math.sin(glance),Math.cos(glance)),-1.1,1.1):.45*Math.sin(t*.83+x);
        bird.pose(t,bob,angle,dt)
      });
    }
    batch('燈匠棲木',()=>{
      box(-22.02,.73,1.814,.467,1.514,.494,oak);
      box(-22.02,1.341,1.814,.552,.119,.579,brass);
      box(-22.02,1.54,1.814,1.019,.135,.922,cedar);
      at(-21.93,1.041,2.274,.272,()=>plaque('星火臺',1.17));
      obstacle(-22.02,1.814,.437,2.97);
      pool(-22.02,.029,1.814,3.544,0xff7331)
    });
    owl(-22.02,1.611,1.814,.91,0x364363,0xb73341,1.124,true);
    owl(-4.38,1.166,12.616,2.03,0x7a4b4d,turq,.783);
    owl(4.38,1.166,12.616,-2.03,0x234968,0x813661,.783);
    const n=270,bursts=8,p=new Float32Array(n*bursts*3),c=new Float32Array(p.length);
    const geo=new T.BufferGeometry(),xp=new T.BufferAttribute(p,3),xc=new T.BufferAttribute(c,3);
    geo.setAttribute('position',xp);geo.setAttribute('color',xc);
    const fire=new T.Points(geo,new T.PointsMaterial({vertexColors:true,transparent:true,size:.491,map:halo,depthWrite:false,blending:T.AdditiveBlending}));
    fire.frustumCulled=false;fire.visible=false;scene.add(fire);
    const colors=[0xff6b4d,0x62ecee,0xffbf41,0xff97d3].map(tint);
    const shells=[[-23,-5.11,5.42],[-16.27,-7,7.63],[-21.08,9,8.82],[-24.82,-7,8.11],[-17.53,11,7.41],[-18.71,-8,6.67],[-24.74,7.66,8],[-21.61,-6,8.84]];
    api.action({x:-21.31,z:1.89,y:3.13,r:2.82,label:'請夜梟點亮星火臺',run(){
      launch=now;
      api.say('夜梟輕拍翅膀，兩岸的星火便開成了一座花園。');
      api.burst(-22.02,2.738,1.814,0xffdb72)
    }});
    animated.push(t=>{
      now=t;const age=t-launch;
      fire.visible=age<14.52;
      if(!fire.visible)return;
      for(let k=0;k<bursts;k++){
        const [x,z,h]=shells[k],a=age-k*1.32,bright=colors[k%4];
        for(let j=0;j<n;j++){
          const i=k*n+j,tau=a-j%5*.062,s=clamp(tau*.432,0,1);
          const d=.396*Math.sin(Math.floor(j/5)*1767+k)+4.42;
          const angle=Math.floor(j/5)*2.39996+k*.621;
          const glow=clamp(2.8-1.296*tau,0,1)*(tau>0?1:0)*(j%5?1.873:3.8);
          const r=d*(1-Math.exp(-s*4));
          const py=h+r*Math.cos(angle)-s*s*3.12;
          xp.setXYZ(i,x+r*Math.sin(angle),py,z+.693*r*Math.sin(angle*.66+Math.floor(j/5)*.061));
          xc.setXYZ(i,bright.r*glow,bright.g*glow,bright.b*glow)
        }
      }
      xp.needsUpdate=xc.needsUpdate=true
    })
  }
  function tidalClock(){
    const x=2,z=-18.71;
    let now=0,motion=-33;
    const hour=batch('落日指針',()=>{
      box(0,.37,0,.131,.968,.097,oak);
      box(0,.386,.054,.035,.948,.038,lightGold);
      box(0,.943,0,.256,.256,.083,brass,base,0,0,.785)
    },scene,false);
    const minute=batch('潮汐指針',()=>{
      box(0,.638,0,.114,1.54,.097,ink);
      box(0,.638,.054,.028,1.548,.038,lightGold);
      box(0,1.417,0,.176,.176,.083,brass,base,0,0,.785)
    },scene,false);
    hour.position.set(x,12.44,-19.287);minute.position.set(x,12.44,-19.174);
    batch('潮汐軸心',()=>{
      orb(x,12.44,-19.045,.183,.182,.124,brass,base,1);
      orb(x,12.44,-18.968,.118,.116,.079,0x9fffdf,unlit,1);
      inlay(x,0,-15.37,2.87);
      for(const s of sides){
        const u=x+s*2.423;
        box(u,.689,z+.79,.57,1.368,.578,turq);
        for(const h of [.189,1.215,1.39])box(u,h,z+.79,.685,.102,.669,brass);
        orb(u,1.666,z+.79,.264,.29,.266,0xffde72,unlit,1);
        ring(u,1.666,z+.79,.39,.042,brass,base,0,0,0,18);
        glow(u,1.666,z+1.082,2.33,0xff9446,.58);
        obstacle(u,z+.79,.348,2.071)
      }
    });
    const dial=batch('星月擺鐘',()=>{
      beam(0,0,0,0,-1.116,0,.081,brass);
      ring(0,-1.516,0,.432,.073,brass,base,0,0,0,24);
      orb(0,-1.515,0,.253,.253,.178,0xffda69,unlit,1);
      for(const s of sides)box(s*.328,-1.858,.016,.143,.143,.116,brass,base,0,0,.785)
    },scene,false);
    dial.position.set(x,7.814,-18.535);
    const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),96);
    stars.visible=false;stars.frustumCulled=false;scene.add(stars);
    for(let i=0;i<96;i++)stars.setColorAt(i,tint([0xffe7ae,0xff947e,0x90ffe9][i%3]));
    const full=TAU;
    let target=0,twirl=0;
    api.action({x,z:-16.392,y:2.48,r:3.17,label:()=>night?'將潮汐鐘撥回日暮':'將潮汐鐘撥到星夜',run(){
      motion=now;toggleNight();target+=full;
      api.burst(x,2.57,-17.33,0xffcc52);
      api.say(night?'潮汐鐘走過半圈，水鎮的星燈亮了。':'老鐘匠撥回了晚霞，鎮上又飄起麵包香。')
    }});
    animated.push((t,dt)=>{
      now=t;const age=t-motion;
      twirl+=(target-twirl)*(1-Math.exp(-dt*2.21));
      dial.rotation.z=.49*Math.sin(2.518*t)+.23*Math.exp(-age)*Math.sin(8.44*t);
      minute.rotation.z=-1.006-t*.077-twirl;
      hour.rotation.z=1.441-t*.0064-twirl*.5;
      stars.visible=age<4.11;
      if(stars.visible){
        for(let i=0;i<96;i++){
          const s=clamp(age*.346-(i%7)*.063,0,1),a=age*1.51+i*.587,r=.84+2.182*s;
          const sz=.093*Math.sin(s*PI)*(.78+.22*Math.sin(age*3.19+i));
          stars.setMatrixAt(i,matrix(x+r*Math.cos(a),s*8.97+.015,-15.37+r*Math.sin(a),sz,sz*1.877,sz,a,t,0))
        }
        stars.instanceMatrix.needsUpdate=true
      }
    })
  }
  water();
  batch('鱗波兩岸',paving);
  batch('魚市街屋',layout);
  lanternKoi();
  batch('浮香市集',street);
  batch('花燈與山岸',()=>{garlands();distant();portals()});
  rowboat(25,-1.97,1.04,turq,.11);rowboat(-11,-2.73,.85,brick,-.37);rowboat(38,2,1.21,roseRed,.55);
  marketMagic();potionCart();lanterns();api.action(ovenAction);villageWatch();tidalClock();
  flowerBarge();
  api.tick((t,dt,p)=>{for(const fn of animated)fn(t,dt,p)});
 }
});

