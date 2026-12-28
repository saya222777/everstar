'use strict';
// 沉星海庭 • Each wing keeps half of the pearl that once lit the palace.
registerZone({
 id:'lagoon',name:'沉星海庭',spawn:[0,16.6,0,-.139],
 viewpoints:{get palace(){return camera.aspect<.88?[0,-12.196,0,-.268]:[0,-2.74,0,-.379]}},
 paths:[[0,20,9.2,26],[0,-4,26,22],[0,-23,22,16],[-19,-3,12,7],[19,-3,12,7],[-33,-3,16,18],[33,-3,16,18]],
 fog:[0x082e59,.0217],light:[0x9bddff,2.046,0xb09aee,0xa4e7ff,1.572],
 build(api){
  const stepFns=[],both=[-1,1],brass=0xeeb664,amber=0xffcd6d,ink=0x182d55,cobalt=0x153465,
    opal=0xb5FFF8,green=0x177a83,sea=0x198799,silk=0xa3ddd6,cream=0xffedc5,glowMint=0x74fff3,
    lilac=0xc08bff,pink=0xff729b,peach=0xff8e63;
  const s=Math.sin,c=Math.cos;
  let now=0,renew=-99,found=api.get('found',false),west=found||api.get('west',false),east=found||api.get('east',false);
  // Tileable caustics. A precomputed cellular distance field lets moving light
  // play over the architecture without re-evaluating the cells per pixel.
  const lightMap=paint(512,512,(ctx,w,h)=>{
    const cells=[],size=8,img=ctx.createImageData(w,h);
    for(let i=0;i<size*size;i++)cells.push([rand(.075,.925),rand(.075,.925)]);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w*size,v=y/h*size;let a=3,b=3;
      const i=Math.floor(u),j=Math.floor(v);
      for(let q=i-1;q<=i+1;q++)for(let r=j-1;r<=j+1;r++){
        const k=cells[(q+size)%size+size*((r+size)%size)];
        const d=(u-q-k[0])**2+(v-r-k[1])**2;
        if(d<a){b=a;a=d}else if(d<b)b=d
      }
      const at=(y*w+x)*4,d=Math.sqrt(b)-Math.sqrt(a);
      img.data[at]=255*(Math.exp(-29*d)*.64+Math.exp(-6*d)*.36);
      img.data[at+1]=255*Math.min(1,Math.sqrt(a));
      img.data[at+2]=255*d;img.data[at+3]=255
    }
    ctx.putImageData(img,0,0)
  });
  lightMap.colorSpace=T.NoColorSpace;
  const timeValue={value:0},inWater={lightMap:{value:lightMap},seaTime:timeValue};
  const waterLight=`
   uniform sampler2D lightMap;
   uniform float seaTime;
   float shimmer(vec2 p){
    float t=seaTime*.17;
    vec2 q=p+.036*sin(p.yx*24.+t)+.024*sin(p.xy*31.+t*1.33);
    vec2 w=texture2D(lightMap,q*.77+.073*t).gb;
    float f=texture2D(lightMap,q+.013*t+w*.033).r;
    float b=texture2D(lightMap,q.yx*1.13-.017*t+w.yx*.021).r;
    return f*.49+b*.41+f*b;
   }
  `;
  const columnMat=mat({side:T.DoubleSide}), reefMat=mat({side:T.DoubleSide,flatShading:true});
  for(const m of [columnMat,reefMat]){
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,inWater);
      shader.vertexShader='varying vec3 tidePoint;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ntidePoint=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 tidePoint;\n'+waterLight+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float beams=shimmer((tidePoint.xz+tidePoint.y*vec2(.49,.23))/14.);
        outgoingLight+=vec3(.074,.232,.28)*beams*(.32+outgoingLight*.77);
        #include <opaque_fragment>
      `)
    };
    m.customProgramCacheKey=()=> 'lagoon-light';
  }
  const simpleVertex=`
    varying vec3 wp;varying vec2 st;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      st=uv;wp=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }
  `;
  function ocean(){
    const atmosphere=new T.Mesh(new T.SphereGeometry(281,32,16),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms:inWater,vertexShader:simpleVertex,
      fragmentShader:waterLight+`
       varying vec3 wp;
       void main(){
         vec3 d=normalize(wp-cameraPosition);
         float h=max(.0,d.y);
         vec3 col=mix(vec3(.018,.037,.129),vec3(.034,.182,.353),smoothstep(-.45,.08,d.y));
         col=mix(col,vec3(.076,.582,.66),smoothstep(.01,.99,h));
         vec3 sun=normalize(vec3(-.43,.91,-.57));
         float dist=length(d-sun);
         vec2 uv=d.xz/(h+.057)*.89;
         float ripples=shimmer(uv);
         col+=vec3(.12,.265,.34)*ripples*smoothstep(.07,.89,h);
         col+=vec3(.65,.81,.642)*exp(-dist*4.251);
         col+=vec3(.191,.367,.468)*exp(-dist*8.36)*(.53+1.3*ripples);
         float shaft=texture2D(lightMap,d.xz/(h+.83)*1.42+vec2(.003*seaTime,0.)).r;
         col+=vec3(.092,.266,.29)*shaft*exp(-dist*1.7);
         gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
         #include <colorspace_fragment>
       }`
    }));
    atmosphere.renderOrder=-10;scene.add(atmosphere);
    // Thin shafts of sunlight scattered by the upper water.
    const rayMat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:inWater,
      vertexShader:simpleVertex,fragmentShader:`
       uniform float seaTime;varying vec3 wp;varying vec2 st;
       void main(){
        float d=length(wp-cameraPosition);
        float b=(1.-smoothstep(.01,.51,abs(st.x-.5)))*pow(st.y+.126,1.26);
        float line=.68+.23*sin(st.x*37.+seaTime*.58+wp.y*.06)+.081*sin(st.x*81.-seaTime*.38);
        b*=smoothstep(.02,.31,st.y)*smoothstep(1.,8.,d)*(1.-smoothstep(38.,70.,d));
        gl_FragColor=vec4(.22,.89,.91,clamp(.376*b*line,0.,1.));
        #include <colorspace_fragment>
       }`
    });
    rayMat.forceSinglePass=true;
    const rays=batch('上層海流・光束',()=>{
      for(let i=0;i<23;i++){
        const x=rand(-51,41),z=rand(-41,31),w=rand(2.1,8),a=rand(-.7,.2);
        plane(x,9,z,w,38,0xffffff,rayMat,a,-.16,.36)
      }
    },scene,false);
    rays.renderOrder=4;
    // Billboards face the player, including when looking straight up.
    const points=[];
    for(let i=0;i<2150;i++)points.push(rand(-47,47),rand(-8,23),rand(-42,37));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const flecks=new T.Points(geo,new T.PointsMaterial({map:halo,color:0x75eeff,size:.25,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    scene.add(flecks);
    stepFns.push(t=>{flecks.position.set(1.03*s(t*.38),1.52*s(t*.276),.823*c(t*.38))});
    const bubbles=[];
    for(const [x,z,n] of [[-6.8,14.1,42],[6.3,10.7,41],[-14.9,6.41,22],[19,5.6,45],[18.58,-10,39],[-33,7.69,41],[39,-9.29,33],[0,-31,44],[12,-21,27],[-10,-17,26]]){
      for(let k=0;k<n;k++)bubbles.push(x+rand(-1.23,1.25),rand(0,1),z+rand(-1.38,1.44))
    }
    const bubblesGeo=new T.BufferGeometry();
    bubblesGeo.setAttribute('position',new T.Float32BufferAttribute(bubbles,3));
    const bubblesMat=new T.ShaderMaterial({
      uniforms:inWater,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
      vertexShader:`
       uniform float seaTime;
       varying float amount;
       void main(){
        float r=fract(position.y*144.7);
        float u=fract(position.y+seaTime*(.055+r*.038));
        vec3 p=vec3(position.x+.24*sin(u*24.+position.x*3.71),-6.+24.*u,position.z+.36*cos(u*28.));
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(226.*(.12+.86*r*r)/max(1.,-v.z),1.,62.);
        amount=(1.-smoothstep(14.,32.,-v.z))*sin(u*3.14159)*.8;
       }`,fragmentShader:`
       varying float amount;
       void main(){
        vec2 p=gl_PointCoord-.5;float d=length(p);
        float e=smoothstep(.32,.463,d)*(1.-smoothstep(.443,.5,d));
        float spark=1.-smoothstep(.01,.118,length(p+vec2(.21,.234)));
        gl_FragColor=vec4(.47,.92,1.,amount*(.33*e+.86*spark));
        #include <colorspace_fragment>
       }`
    });
    const foam=new T.Points(bubblesGeo,bubblesMat);foam.frustumCulled=false;scene.add(foam);
  }
  // Helpers for swept petals, glass vaults and tendrils.
  function patch(nx,ny,sample,colour,material=columnMat,closed=false){
    const g=new T.BufferGeometry(),p=[],u=[],idx=[];
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const a=i/nx,v=j/ny;
      p.push(...sample(a,v));u.push(a,v);
      if(i<nx&&j<ny){
        const k=i*(ny+1)+j;idx.push(k,k+ny+1,k+1,k+1,k+ny+1,k+ny+2)
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();
    if(closed){
      const normal=g.attributes.normal,a=V(),b=V();
      for(let j=0;j<=ny;j++){
        const k=nx*(ny+1)+j;
        a.fromBufferAttribute(normal,j).add(b.fromBufferAttribute(normal,k)).normalize();
        normal.setXYZ(j,a.x,a.y,a.z);normal.setXYZ(k,a.x,a.y,a.z)
      }
    }
    // Bake nacre gradients into the existing batch. All the colour
    // transitions move with the shell without another texture lookup.
    const shade=typeof colour==='function';
    b.emit(g,matrix(0,0,0,1,1,1,0,0,0),shade?0xffffff:colour,material);
    if(shade){
      const colors=b.parts.get(material).color,offset=colors.length-p.length;
      for(let j=0;j<u.length;j+=2)colour(u[j],u[j+1]).toArray(colors,offset+j*1.5)
    }
    g.dispose()
  }
  function curve(n,fn,r,col,m=base,r2=r){
    let prev=fn(0);
    for(let j=1;j<=n;j++){
      const cur=fn(j/n);
      beam(...prev,...cur,r+(r2-r)*(j-1)/n,col,m,5,r+(r2-r)*j/n);prev=cur
    }
  }
  const mosaics=paint(768,768,(ctx,w,h)=>{
    ctx.fillStyle='#123c53';ctx.fillRect(0,0,w,h);
    const d=w/3;
    for(let j=-1;j<9;j++)for(let i=-1;i<=5;i++){
      const x=d*(i+(j%2===0?.5:0)),y=d*j*.5;
      ctx.fillStyle=pick(['#335970','#365b73','#376576','#324f69','#365f76','#355c75']);
      ctx.beginPath();ctx.arc(x,y,d*.707,PI*1.25,PI*1.75);ctx.lineTo(x,y);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(x,y,d*.707,PI*1.25,PI*1.75);ctx.lineWidth=3.2;ctx.strokeStyle='#447083';ctx.stroke()
    }
  });
  const tiles=columnMat.clone();tiles.map=mosaics;tiles.onBeforeCompile=columnMat.onBeforeCompile;tiles.customProgramCacheKey=columnMat.customProgramCacheKey;
  const crystalGlass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.057,blending:T.AdditiveBlending});
  function medallion(x,z,r){
    cyl(x,.018,z,r,r,.03,cobalt,columnMat,48);
    for(const f of [.965,.881,.521,.191])ring(x,.042,z,r*f,.027,brass,base,PI/2,0,0,48);
    for(let j=0;j<16;j++)at(x,.042,z,j*TAU/16,()=>{
      const h=(j%2===0?.82:.63)*r;
      for(const d of both)beam(d*r*.086,.003,.15*r,0,.003,h,.037,amber,base,4);
      box(0,.007,.716*r,.104,.013,.104,glowMint,unlit,PI/4);
      box(0,.009,.91*r,.162,.015,.162,brass,base,PI/4)
    })
  }
  function terrace(x,z,w,d,m=tiles) {
    box(x,-.838,z,w-.26,1.143,d-.24,ink,columnMat);
    box(x,-.698,z,w-.01,.162,d-.073,brass);
    box(x,-.21,z,w,.44,d,0xb2c8d4,columnMat);
    box(x,.005,z,w-.49,.021,d-.49,0xffffff,m);
    for(const q of both){
      box(x+(w*.5-.21)*q,.019,z,.068,.027,d-.346,brass);
      box(x,.019,z+(d*.5-.21)*q,w-.346,.027,.068,brass)
    }
    for(const u of both)for(const v of both){
      const px=x+u*(w*.5-.99),pz=z+v*(d*.5-.99);
      cyl(px,-4,pz,.71,1.063,7.67,green,columnMat);
      cyl(px,-1.492,pz,1.31,.69,.618,brass)
    }
  }
  function rail(x,z,len,rot=0) {
    at(x,0,z,rot,()=>{
      const n=Math.ceil(len/2.88);
      for(let i=0;i<=n;i++){
        const u=-len*.5+i*len/n;
        cyl(u,.559,0,.046,.087,1.09,brass,base,7);
        orb(u,1.162,0,.119,.166,.119,glowMint,unlit,1);
        if(i<n)for(const q of both){
          const w=len/n;
          beam(u+w*.5,.91,0,u+w*(.5+.43*q),.277,0,.033,brass,base,5)
        }
      }
      box(0,.188,0,len,.22,.213,green,columnMat);
      box(0,1.003,0,len,.057,.099,amber)
    })
  }
  function sconce(x,y,z,v=1,col=amber){
    at(x,y,z,0,()=>{
      cyl(0,.43,0,.137,.293,.861,green,columnMat);
      for(const h of [.144,.771,1.271])cyl(0,h,0,.23,.246,.075,brass);
      orb(0,1.571,0,.3,.418,.3,col,unlit,1);
      for(let i=0;i<5;i++)at(0,0,0,i*TAU/5,()=>{
        beam(0,.714,0,.315,1.65,0,.034,amber);
        beam(.316,1.65,0,.18,1.98,0,.032,amber,base,6,.006)
      });
      glow(0,1.644,.284,2.83,col,.72);pool(0,.019,0,3.133,col)
    },v)
  }
  function approach(){
    terrace(0,20,9.2,26);
    terrace(0,-4,26,22);
    terrace(0,-23,22,16);
    medallion(0,-3.1,5.9);medallion(0,-23,4.75);
    medallion(0,28.471,3.081);
    for(const d of both){
      terrace(19*d,-3,12,7);terrace(33*d,-3,16,18);
      medallion(33*d,-3,4.99);
      rail(8.8*d,6.863,8.44);
      rail(12.831*d,3.75,6.5,PI/2);rail(12.831*d,-10.76,8.48,PI/2);
      rail(19*d,-6.321,12.21);rail(19*d,.32,12.21);
      rail(33*d,5.789,15.91);rail(33*d,-11.79,15.91);
      rail(40.807*d,-3,17.6,PI/2);
      rail(25.19*d,3.17,5.43,PI/2);rail(25.19*d,-9.14,5.39,PI/2);
      rail(4.434*d,20,25.87,PI/2);
      for(const q of [.86,.93])box(d*3.74*q,.036,20,.049,.028,25.8,amber);
      for(let i=0;i<18;i++){
        box(d*3.32,.051,7.97+1.43*i,.21,.021,.21,glowMint,unlit,PI/4);
        box(d*3.32,.042,7.97+1.43*i,.278,.018,.278,brass,base,PI/4)
      }
      for(const z of [6.319,-13.697]){
        sconce(9.45*d,0,z,1.14,0xffc889);obstacle(9.45*d,z,.274,2.39)
      }
      for(const z of [7.222,12.461,18.04,23.386,31.53]){
        sconce(3.956*d,0,z,.88,z<12?glowMint:amber);obstacle(3.956*d,z,.28,1.867)
      }
      for(const x of [13.11,24.94])for(const z of [-5.98,.025]){
        sconce(x*d,0,z,.898,opal);obstacle(x*d,z,.244,1.92)
      }
      for(const x of [16.63,21.31]){
        const q=x*d;
        for(const r of [2.996,3.132]){
          curve(24,v=>[q,1.363+r*s(v*PI),-3+r*c(v*PI)],r===2.996?.032:.123,r===2.996?glowMint:brass,r===2.996?unlit:base)
        }
        for(const f of both)beam(q,0,-3+f*3.132,q,1.453,-3+f*3.132,.142,brass);
        orb(q,4.556,-3,.243,.391,.243,pink,unlit,1)
      }
    }
    rail(0,32.816,9.02);rail(0,-30.81,21.83);
    // Glass ocean tube, opaline ribs and filigree petals.
    patch(27,1,(u,v)=>[4.334*c(u*PI),1.143+7.732*s(u*PI),7.12+v*24.836],0x84d6e4,crystalGlass);
    for(const d of both)box(4.334*d,.646,19.539,.033,1.236,24.838,0x83bbc7,crystalGlass);
    for(const z of [7.137,12.48,18.033,23.463,31.938]){
      for(const [a,w,color,m] of [[1,.18,green,columnMat],[.983,.043,brass,base],[.927,.031,0x6cc4c0,unlit]]){
        curve(31,v=>[4.334*a*c(v*PI),1.148+7.732*a*s(v*PI),z+(a===.983?.162:0)],w,color,m)
      }
      for(const d of both){
        cyl(d*4.321,.588,z,.192,.334,1.26,green,columnMat);
        for(const a of [.5,1]){
          at(d*4.217*c(a),1.148+7.698*s(a),z,.0,()=>{
            box(0,0,0,.246,.246,.422,brass,base,0,0,.785);
            orb(0,0,.231,.092,.092,.048,a<1?0xc6998b:0x89d9d3,unlit)
          })
        }
      }
      orb(0,8.59,z,.175,.378,.182,amber,unlit,1);
      ring(0,8.71,z,.391,.038,brass,base,0,0,0,18)
    }
    for(const d of both){
      const a=.386;
      box(d*4.334*c(a),1.14+7.731*s(a),19.57,.055,.055,24.852,brass)
    }
  }
  const blend=(a,b,t)=>tint(a).clone().lerp(tint(b),t);
  // Run one smooth, hollow moulding for each length of metalwork.
  function mould(n,fn,r,tone,m=base,sides=5){
    const spine=Array.from({length:n+1},(_,i)=>V(...fn(i/n)));
    const strip=new T.TubeGeometry(new T.CatmullRomCurve3(spine),n,r,sides,false);
    b.emit(strip,matrix(0,0,0,1,1,1,0,0,0),tone,m);strip.dispose()
  }
  function lathe(n,rows){
    patch(n,rows.length-1,(u,v)=>{
      const [y,r]=rows[Math.round(v*(rows.length-1))];
      return [s(TAU*u)*r,y,c(TAU*u)*r]
    },(u,v)=>tint(rows[Math.round(v*(rows.length-1))][2]),columnMat,true)
  }
  function tower(x,z,r,h){
    at(x,0,z,0,()=>{
      lathe(20,[[-8,1.33*r,ink],[0,1.19*r,0x134975],[.462*h,r*1.088,0x237887],[h,r,0x204875]]);
      for(let j=0;j<10;j++)at(0,0,0,j*TAU/10,()=>{
        // Recessed, round-topped windows. A warmer pane in the lower
        // third reads as lamplight behind the cold water.
        const pane=(u,v)=>{
          const a=(u-.5)*.297,y=h*(.625+.237*v)+.185*r*s(PI*u)*v;
          const rad=r*(1.086-.032*v);
          return [rad*s(a),y,rad*c(a)]
        };
        patch(6,2,pane,(u,v)=>blend(0xffdcaa,0x80cddb,v).lerp(tint(0x3967a5),.18+.47*v),unlit);
        mould(6,u=>pane(u,1),.043,brass,base,4);
        beam(0,0,1.196*r,0,h*.603,1.086*r,.073,brass,base,4,.039,true);
        box(0,h*.631,1.093*r,.321*r,.094,.109,brass)
      });
      cyl(0,h*.603,0,1.151*r,1.093*r,.197,brass,base,20);
      // Rolled eave below a lapis dome, with the metal rim catching light.
      lathe(24,[[h-.761,r,green],[h-.302,1.248*r,0x4598a1],[h-.154,1.273*r,cobalt],
        [h+.145,1.263*r,0x297e95],[h+.422,1.164*r,0x8acab8]]);
      for(const [y,a] of [[h-.307,1.25],[h+.15,1.266]])
        cyl(0,y,0,a*r,a*r,.103,amber,base,24);
      const dome=(u,v)=>{
        const a=PI*v*.485,rad=r*1.207*c(a)*(1+.031*s(TAU*u*5)**2);
        return [rad*s(TAU*u),h+.329+1.419*r*s(a),rad*c(TAU*u)]
      };
      patch(30,7,dome,(u,v)=>blend(0x23548c,0x58b6b7,v).lerp(tint(0x827bba),.217*s(TAU*u*5)**2),columnMat,true);
      for(let j=0;j<10;j++)mould(7,t=>dome(j/10,t),.052,brass,base,4);
      cyl(0,h+1.79*r,0,.06,.392,.93*r,brass);
      orb(0,h+2.25*r,0,.241,.412,.241,peach,unlit,1);
      glow(0,h+2.25*r,0,3.19,peach,.68)
    })
  }
  function seaColumn(x,z){
    at(x,0,z,0,()=>{
      lathe(16,[[.014,.811,ink],[.19,.811,green],[.282,.669,sea],[.403,.648,0x579993],
        [.56,.53,0x82acae],[1.011,.496,0xb9d8c9],[4.581,.393,0xffefcf],[5.498,.438,0x96bece],
        [5.693,.465,sea],[6.344,.496,0x175d82],[6.82,.741,0x48a6b0]]);
      for(const [y,r,h] of [[.19,.81,.072],[.48,.588,.081],[5.479,.519,.077],[6.26,.55,.102]])
        cyl(0,y,0,r,r*1.01,h,brass,base,16);
      // Eight sea-lily petals, narrow at the neck and curled toward the light.
      patch(32,4,(u,v)=>{
        const lobe=s(u*TAU*4)**2,rad=.499+v*v*.439+.091*s(v*PI)*lobe;
        return [s(TAU*u)*rad,6.31+v*(.962+.466*lobe),c(TAU*u)*rad]
      },(u,v)=>blend(0x1b587b,0xb9f0da,v).lerp(tint(0x2b7989),.436*c(u*TAU*4)**2),columnMat,true);
      mould(32,u=>[.944*s(TAU*u),7.274+.466*s(TAU*u*4)**2,.944*c(TAU*u)],.048,amber,base,5);
      orb(0,7.624,0,.618,.809,.618,amber,unlit,1);
      glow(0,7.61,.61,4.38,amber,.81);
      shadow(0,.029,0,3.92)
    });
    obstacle(x,z,.676,7.21)
  }
  function palace(){
    for(const d of both){
      tower(12.496*d,-20,2.844,d===1?14:11.056);
      tower(8.842*d,-29.813,2.153,d===1?12.65:16.4);
      obstacle(12.496*d,-20,3.518,19);obstacle(8.842*d,-29.813,2.485,19);
      for(const z of [-27.32,-21.85,-16.25])seaColumn(8.733*d,z);
      for(let i=0;i<2;i++){
        const z=-24.59+5.49*i;
        for(const r of [2.639,2.753])
          mould(20,t=>[8.733*d,5.614+2.45*s(t*PI),z+r*c(t*PI)],r<2.7?.047:.179,r<2.7?glowMint:brass,r<2.7?unlit:base)
      }
    }
    // Each fluted valve has its own pearl-blue highlight and shares both
    // side edges with its neighbours. Trace the true scallops at the crest.
    const fan=(i,f,u)=>{
      const a=((i+f)/8-1)*1.128,k=.548*s(f*PI)*u;
      return [s(a)*(1.6+10.37*u),1.39+(16.231*u+k)*c(a),-29.997-s(u*PI)*2.061+1.633*u**4+k*.747]
    };
    for(let i=0;i<16;i++){
      patch(6,12,(f,u)=>fan(i,f,u),(f,u)=>{
        const nacre=blend(0x2b235c,0x385898,s(u*PI*.687)).lerp(tint(0x65d6ce),u**4*.73);
        return nacre.lerp(tint(0x939ee3),.216*s(f*PI)**2).multiplyScalar(.56+.467*s(f*PI))
      });
      mould(12,u=>fan(i,0,u),.077,brass,base,4);
      mould(6,f=>fan(i,f,1),.111,amber);
      const p=fan(i,.5,.944);
      orb(p[0],p[1],p[2]+.066,.128,.201,.114,opal,unlit,1)
    }
    mould(12,u=>fan(15,1,u),.077,brass,base,4);
    // A deep, scallop-edged fascia joins the vault to the entrance piers.
    const arch=(u,v)=>{
      const a=u*PI;
      return [(8.683-.32*v)*c(a),5.52+(6.898-.49*v)*s(a),-16.115+.536*s(a)+.161*s(v*PI)]
    };
    patch(40,4,arch,(u,v)=>blend(0x0e3759,0x36a4a8,s(v*PI)));
    for(const v of [0,1])mould(40,u=>arch(u,v),v?.094:.137,v?amber:brass);
    mould(40,u=>[8.418*c(u*PI),5.52+6.183*s(u*PI),-16.085+.54*s(u*PI)],.048,opal,unlit);
    // One pendant at the keystone. Its colour recalls the pearl below.
    at(0,12.03,-15.41,0,()=>{
      for(const d of both){
        const wing=u=>[d*(.296+u*1.432),-.19+.34*s(PI*u)-.11*u,.063-.129*u];
        mould(12,wing,.049,amber);
        patch(12,1,(u,v)=>{
          const p=wing(u);p[1]-=.347*s(PI*u)*v;return p
        },(u,v)=>blend(0x8ababd,0x5c719f,v))
      }
      const gem=[[0,.934],[.586,.031],[0,-.952],[-.586,.031]];
      face(gem,0,amber,base,.126);
      face(gem.map(([x,y])=>[x*.812,y*.826]),.134,ink,base,.047);
      face([[0,.72],[.11,.156],[.391,.013],[.097,-.143],[0,-.723],[-.097,-.143],[-.391,.013],[-.11,.156]],.195,opal,unlit,.035);
      orb(0,.023,.261,.138,.187,.112,cream,unlit,1)
    });
    const vault=(u,v)=>[8.69*c(u*PI),6.815+5.841*s(u*PI),-27.242+11.075*v];
    for(const v of [0,.486,1])mould(32,u=>vault(u,v),.136,green,columnMat);
    // Single-pass, two-sided light on the glass. Reuse the sea clock
    // without a refraction target or a second render of the ocean.
    const current=new T.ShaderMaterial({
      uniforms:{seaTime:timeValue},vertexShader:simpleVertex,side:T.DoubleSide,
      transparent:true,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending,
      fragmentShader:`
       uniform float seaTime;
       varying vec2 st;
       void main(){
        float q=st.x*8.,v=st.y,t=seaTime*.24;
        float wave=sin(q*2.1+t+sin(v*5.6-t)*.54);
        float crest=1.-smoothstep(.02,.24,abs(wave-.21));
        float edge=1.-smoothstep(.04,.19,abs(fract(q+.5)-.5));
        vec3 hue=mix(vec3(.29,.43,.95),vec3(.18,1.,.88),.48+.45*wave);
        gl_FragColor=vec4(hue,.078+.11*crest+.104*edge);
       }`
    });
    patch(32,8,vault,0xffffff,current);
    for(let j=0;j<=8;j++){
      beam(...vault(j/8,0),...vault(j/8,1),.087,brass,base,6);
      if(j!==4)orb(...vault(j/8,1),.153,.226,.138,glowMint,unlit,1)
    }
  }
  function moonJellies(){
    const pulse={value:0};
    const bell=new T.ShaderMaterial({
      uniforms:{...inWater,pulse},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
       uniform float seaTime;
       varying vec2 jellyUV;varying vec3 spread;
       void main(){
        float t=seaTime*1.72;
        float phase=sin(t-uv.y*1.435);
        vec3 p=position;
        p.xz*=1.+phase*uv.y*.086;
        p.y+=phase*.215*(1.-uv.y)+.124*sin(t*1.5+uv.x*75.398)*uv.y*uv.y;
        jellyUV=uv;
        vec4 world=modelMatrix*vec4(p,1.);
        spread=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
       }`,fragmentShader:`
       varying vec2 jellyUV;varying vec3 spread;
       uniform float seaTime,pulse;
       void main(){
        float a=6.283185*jellyUV.x;
        float h=jellyUV.y;
        float d=length(spread-cameraPosition);
        float wave=cos(a*12.+.36*sin(10.*h-.21*seaTime));
        float rim=smoothstep(.903,.993,h);
        float stripe=pow(.5+.5*wave,9.);
        float gossamer=pow(.5+.5*cos(48.*a+3.*sin(15.*h)),12.);
        float halo=pow(.5+.5*sin(14.*h+3.*wave-seaTime*2.),7.)*.16;
        float dots=smoothstep(.962,.995,.5+.25*cos(a*36.)+.25*cos((h+.021*wave)*64.));
        vec3 shade=mix(vec3(.95,.46,.82),vec3(.35,.19,.78),smoothstep(.0,.74,h));
        shade=mix(shade,vec3(.25,.83,1.),smoothstep(.71,.98,h));
        shade+=vec3(.53,.47,.36)*(stripe+gossamer*.23+halo+rim*.74+dots*.95);
        shade+=pulse*vec3(.43,.18,.06);
        float visibility=(.65+.18*stripe+.27*dots+.32*rim)*exp(-.000325*d*d);
        gl_FragColor=vec4(pow(shade,vec3(2.2)),visibility);
        #include <colorspace_fragment>
       }`
    });
    bell.forceSinglePass=true;
    const filaments=new T.ShaderMaterial({
      uniforms:{...inWater,pulse},transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,
      vertexShader:`
       uniform float seaTime;
       varying vec3 tint;varying float depth;
       varying vec2 filamentUV;
       void main(){
        vec3 p=position;
        float t=seaTime*1.72;
        float a=sin(t-1.435);
        float taper=1.-uv.y;
        float phi=atan(p.x,p.z);
        float along=max(.0,-p.y);
        p.xz*=1.+a*.086*taper;
        p.z+=sin(t*.71+phi+1.57*along)*along*.128;
        p.x+=cos(t*.89+phi*.3+along*2.42)*along*.091;
        p.y+=.118*sin(t+uv.y*2.9);
        vec4 world=modelMatrix*vec4(p,1.);
        filamentUV=uv;depth=length(world.xyz-cameraPosition);
        tint=color;gl_Position=projectionMatrix*viewMatrix*world;
       }`,fragmentShader:`
       uniform float seaTime,pulse;varying vec2 filamentUV;varying vec3 tint;varying float depth;
       void main(){
        float x=filamentUV.x,v=filamentUV.y;
        float core=pow(abs(x-.5)*2.,4.);
        float trail=.5+.5*sin(22.*v-seaTime*3.);
        vec3 shade=tint+vec3(.32,.23,.44)*core+.125*trail+.17*pulse;
        gl_FragColor=vec4(shade,(.72+.28*core)*exp(-.00025*depth*depth));
        #include <colorspace_fragment>
       }`
    });
    filaments.forceSinglePass=true;
    function jelly(major) {
      const actor=batch('月光水母',()=>{
        patch(major?96:48,major?25:10,(u,v)=>{
          const a=TAU*u,lobe=c(a*12),r=(2.77+.103*lobe)*s(v*PI*.567);
          return [r*c(a),2.264*c(v*PI*.56)+(.14*c(12*a)-.03)*v*v,r*s(a)]
        },opal,bell);
        const n=major?22:11;
        for(let j=0;j<n;j++){
          const a=j*TAU/n,level=rand(1.45,3.97),r=rand(1.648,2.542);
          patch(1,major?24:12,(u,v)=>{
            const k=u-.5,h=(.064-.036*v)*k,y=-.12-level*v;
            const l=r*(1-.417*v),x=l*c(a)+.17*c(v*11.61+a),z=l*s(a)+.228*s(v*10.44+a);
            return [x+h*c(a+.905),y,z+h*s(a+.905)]
          },pick([0xffb7a6,0x77fff7,0xf8b0ff]),filaments)
        }
        for(let j=0;j<9;j++){
          const a=j*TAU/9,level=rand(2.76,4.521),r=rand(.73,1.428);
          patch(major?4:2,major?25:13,(u,v)=>{
            const p=(u-.5)*(.59-.49*v),b=a+v*2.23+.42*s(v*15.),l=r*(1-.41*v);
            return [l*c(b)+p*c(b+v*6.),.537-level*v+p*.419*c(v*21.),l*s(b)+p*s(b+v*6.)]
          },j%2?0xc879ff:0xff87b8,filaments)
        }
        for(let i=0;i<10;i++)at(0,0,0,i*TAU/10,()=>{
          orb(0,.315,1.26,.248,.639,.333,i%2===0?0xff76a4:amber,unlit);
          orb(0,-.19,2.368,.112,.178,.117,amber,unlit);
        });
        orb(0,.606,0,1.308,.804,1.32,0xffc989,unlit,1);
        orb(0,-.201,0,.589,.482,.573,0xffe3aa,unlit,1)
      },scene,false);
      return actor
    }
    const mother=jelly(true),heart=glow(0,0,0,12.8,0xf986ff,.68);
    const little=jelly(false),young=[little];
    for(let i=1;i<7;i++){const o=little.clone();scene.add(o);young.push(o)}
    let drift=-100;
    api.action({x:0,z:-3.1,r:4.67,y:3.24,label:'向月光水母揮手',run(){
      drift=now;api.burst(0,2.211,-3.1,0xff85df);
      api.say(found?'小水母認得你，在你頭頂繞起了圈。':'水母伸出柔軟的觸鬚，一邊指向沉船，一邊指向珊瑚礁。')
    }});
    stepFns.push(t=>{
      const angle=t*.49,elapsed=t-drift,swirl=elapsed<12?s(elapsed*PI/12):0;
      pulse.value=swirl;
      mother.position.set(1.027*s(angle),6.43+.39*s(t*1.678)-swirl*.19,-3.62+.7*c(angle));
      mother.rotation.set(.12*s(t*.412),t*.136,.101*c(angle*.72));
      heart.position.copy(mother.position);heart.position.y+=.7;
      for(let i=0;i<young.length;i++){
        const obj=young[i],a=t*.197+i*2.42,r=6.021+.93*s(t*.48+i);
        const x=i<4?(i%2===0?1:-1)*(10.26+2.76*c(a)):s(a)*7.432;
        const z=i<4?(i<2?7.17:17.29)+1.26*s(a):-14.326-3.142*s(a);
        obj.position.set(x*(1-swirl)+s(a+elapsed*.52)*r*swirl,5.43+2.11*s(t*.641+i*1.58),z*(1-swirl)+(-2.671+c(a+elapsed*.52)*r)*swirl);
        obj.rotation.set(.17*s(a),t*.505+i,.16*c(a));
        obj.scale.setScalar(.226+.044*(i%4)+swirl*.081)
      }
    })
  }
  // A humpback and calf cruise above the glass gallery. The stroke travels
  // down the spine into the two flukes, and the long pectoral fins bank
  // independently. Both animals share one mesh and one shader.
  function whales(){
    const skin=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{seaTime:timeValue},vertexColors:true,
      vertexShader:`
       uniform float seaTime;
       varying vec3 shade;
       void main(){
        vec3 p=position;
        float t=seaTime*1.08+length(modelMatrix[0].xyz)*3.31;
        float aft=clamp((1.5-p.x)*.104,0.,1.);
        float fin=clamp((abs(p.z)-1.66)*.227,0.,1.)*smoothstep(-5.8,-2.4,p.x);
        p.y+=aft*aft*1.57*sin(t+aft*2.41)+fin*(.32+.72*sin(t*.8+p.z*.11));
        p.z+=aft*.34*cos(t*.67);
        vec4 world=modelMatrix*vec4(p,1.);
        float depth=smoothstep(8.,71.,length(cameraPosition-world.xyz));
        shade=mix(color,vec3(.008,.066,.153),depth*.83);
        gl_Position=projectionMatrix*viewMatrix*world;
       }`,
      fragmentShader:`varying vec3 shade;
       void main(){
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
       }`
    });
    const slate=0x1e4f80,chin=0x8ad8dc,deep=0x0b2447;
    const profile=[
     [-7.53,.19,.12,.29],[-6.28,.26,.38,.29],[-5.2,.34,.62,.45],[-3.7,.34,.93,.805],
     [-2.4,.196,1.32,1.16],[-.68,.18,1.654,1.564],[1.28,.05,1.849,1.886],
     [3.36,-.12,1.774,1.91],[5.11,-.22,1.32,1.563],[6.29,-.207,.813,1.137],
     [6.98,-.143,.422,.643],[7.18,-.09,.079,.058]
    ];
    function skinPoint(u,a,lift=0){
     const f=u*(profile.length-1),k=Math.min(profile.length-2,Math.floor(f));
     const lerp=i=>profile[k][i]+(profile[k+1][i]-profile[k][i])*(f-k);
     return [lerp(0),lerp(1)+c(a)*(lerp(2)+lift),s(a)*(lerp(3)+lift)]
    }
    const cow=batch('潮汐母鯨',()=>{
     patch(22,28,(u,v)=>skinPoint(u,v*TAU),chin,skin);
     const ink=b.parts.get(skin).color,tmp=new T.Color();
     for(let i=0;i<23;i++)for(let j=0;j<=28;j++){
      const q=clamp(c(j*TAU/28),-1,1),f=clamp((q+.51)*4.3,0,1);
      tmp.copy(tint(chin)).lerp(tint(deep),f).lerp(tint(0x2e8fa6),Math.max(q,0));
      const at=(29*i+j)*3;
      ink[at]=tmp.r;ink[at+1]=tmp.g;ink[at+2]=tmp.b
     }
     // Ventral pleats, small rostrum tubercles and the smile of the lower jaw.
     for(let j=-4;j<=4;j++)curve(13,f=>skinPoint(.416+.033*Math.abs(j)+(.523-.033*Math.abs(j))*f,PI+j*(.079+.141*s(f*2.79)),.022),.019,0x528a9e,skin,.012);
     for(const sign of both){
      curve(13,f=>skinPoint(.618+.372*f,sign*(1.842-.451*f),.028),.041,deep,skin,.016);
      orb(3.39,-.353,sign*1.91,.208,.177,.076,deep,skin,1);
      orb(3.42,-.327,sign*1.99,.088,.084,.029,0xffde90,skin);
      for(let j=0;j<9;j++){
       const p=skinPoint(.36+.061*j,sign*(.91+.23*s(j*2.29)),.046);
       orb(...p,.086,.091,.08,j%3?0x73d1d4:0xffda74,skin)
      }
      patch(15,4,(u,v)=>{
       const d=v-.5,width=1.72*s(PI*u)**.71+.483*(1-u);
       return [1.74-4.21*u-.24*s(PI*u)+width*d,-.413-2.27*u+.22*s(v*PI)+.59*u**4,sign*(1.45+4.24*u)]
      },0x5299b9,skin);
      curve(15,u=>[1.74-4.21*u-.24*s(PI*u)+(1.72*s(PI*u)**.71+.483*(1-u))*.5,-.413-2.27*u+.59*u**4,sign*(1.45+4.24*u)],.051,chin,skin,.016);
      patch(14,4,(u,v)=>[-6.482-2.336*u-(1.391*(1-u)+1.393*s(PI*u))*(1-v),.212+.444*u+.216*s(v*PI),sign*3.461*u],slate,skin);
      curve(14,u=>[-6.482-2.336*u,.21+.444*u,sign*3.461*u],.048,0x7bced1,skin,.019)
     }
     face([[-3.91,1.08],[-3.93,1.728],[-3.163,1.675],[-1.91,1.382],[-3.185,.821]],0,slate,skin)
    },scene,false);
    const calf=cow.clone();calf.name='隨游幼鯨';calf.scale.setScalar(.431);scene.add(calf);
    stepFns.push(t=>{
     for(const [i,group] of [cow,calf].entries()){
      const a=t*.082+.372-i*.618,X=23+i*3,Z=13-i*2;
      group.position.set(X*s(a),15.33+1.09*s(2*a)-2.42*i+.217*s(t*.935+i),6-Z*c(a));
      group.rotation.set(.168*s(a*2+i),-Math.atan2(Z*s(a),X*c(a)),.068*c(2*a)+.033*c(t*.841+i),'YXZ')
     }
    })
  }
  function shoals(){
    const model=batch('浮游魚群',()=>{
      orb(0,0,0,.498,.244,.158,0xfffbdf,unlit);
      for(const d of both){
        beam(-.342,0,0,-.724,.226*d,0,.169,0xffdfa1,unlit,4,.015);
        orb(.279,.062,.099*d,.046,.042,.047,ink,unlit);
        beam(.206,.005,.123*d,-.046,-.172,.237*d,.065,0xffba88,unlit,4,.009)
      }
      beam(-.026,.134,0,-.23,.318,.01,.127,0xffbc8b,unlit,4,.019);
    },scene,false);
    model.visible=false;
    const recipe=[
      [0,19,8.73,8.71,42,[0x70eaff,0x5fabeb,0x7cfff0],.235],
      [0,1,12.63,10.764,38,[0xff9e7b,0xffcc6a,0xffefad],-.315],
      [33,-3.2,8.96,4.86,29,[0xff9f89,0xff649f,0xffd769],.39],
      [-33,-2,8.24,6.42,26,[0x6debff,0x68aeff,0xc7a4ff],.33],
      [0,-22,7.45,6.13,24,[0x85ffea,0xffbf89,0xf9d3b1],-.42]
    ];
    const data=[];
    const mesh=new T.InstancedMesh(model.children[0].geometry,unlit,recipe.reduce((n,r)=>n+r[4],0));
    mesh.frustumCulled=false;scene.add(mesh);
    for(const [cx,cz,r,h,n,cols,v] of recipe){
      for(let j=0;j<n;j++){
        mesh.setColorAt(data.length,tint(pick(cols)));
        data.push([cx,cz,r+rand(-1.22,1.212),h+rand(-1.038,1.136),v,j*.044+rand(-.398,.398)+(cz===1?2.29:0),rand(.235,.667)])
      }
    }
    stepFns.push(t=>{
      let i=0;
      for(const [cx,cz,r,h,v,b,k] of data){
        const a=t*v+b,phase=i*1.64;
        const x=cx+r*c(a),z=cz+r*.655*s(a);
        let y=h+.77*s(t*1.183+phase)+1.262*c(a*1.73);
        if(cz===19&&Math.abs(x)>5)y-=2.31;
        mesh.setMatrixAt(i++,matrix(x,y,z,k,k,k,.17*c(t+phase),-Math.atan2(.655*c(a)*v,-s(a)*v)+.26*s(6.52*t+phase),.178*c(t*1.183+phase)))
      }
      mesh.instanceMatrix.needsUpdate=true
    })
  }
  // Shallow water beyond the colonnade. Fans branch upwards with a little
  // out-of-plane variation so their silhouette holds up from both sides.
  const coralColours=[
    [0x912850,0xe3455d,0xf5856d,0xffb781],
    [0x752d68,0xcb3988,0xf178b7,0xffacbd],
    [0x05526b,0x0e939d,0x21bb9e,0x97f0dc],
    [0x612399,0x9838b7,0xe280db,0xd8aaff],
    [0xbd4436,0xe96332,0xf49642,0xffd997]
  ];
  function seaFan(x,y,z,h,angle,col,depth=3){
    at(x,y,z,angle,()=>{
      function fork(a,b,d,n,lean,size){
        const line=rand(.85,1.27)*size,w=.157*size;
        const u=a+s(lean)*line,v=b+c(lean)*line,k=d+rand(-.19,.19)*line;
        beam(a,b,d,u,v,k,w,col[Math.min(2,3-n)],reefMat,5,w*.64);
        if(n===0){
          orb(u,v,k,w*1.17,w*1.38,w*1.17,col[3],unlit);
          return
        }
        const dir=rand(0,1)>.5?-1:1;
        for(const sign of both)fork(u,v,k,n-1,clamp(.751*lean+sign*(dir===sign?rand(.126,.459):rand(.721,1.194)),-1.36,1.36),size*rand(.639,.838))
      }
      fork(0,0,0,depth,rand(-.251,.251),.379)
    },h)
  }
  function kelp(x,y,z,h){
    at(x,y,z,0,()=>{
      for(let i=0;i<8;i++){
        const a=TAU*i/8,k=rand(.481,1),d=rand(.123,.67);
        patch(2,9,(u,v)=>{
          const w=(u-.5)*(.014+.162*s(v*PI)**.625),r=d*v+.04*s(v*9.128)+.041*Math.abs(u-.5),p=a+v*.641;
          return [r*c(p)+w*s(p),k*v+.016*s(u*PI),r*s(p)-w*c(p)]
        },pick([0x115969,0x268385,0x699c69,0x34a496,0x338689,0x47aba2]),columnMat)
      }
    },h)
  }
  function tubes(x,y,z,h){
    const tone=pick([0xff7647,0xe35c98,0xb967d9,0x189cb9]);
    for(let i=0;i<6;i++){
      const a=i*TAU/6,rad=h*rand(.149,.24),height=h*rand(.56,1.147);
      at(x+.363*h*c(a),y,z+.363*h*s(a),-a,()=>{
        cyl(0,.487*height,0,rad,rad*.617,height,tone,reefMat,7);
        cyl(0,.956*height,0,rad*1.21,rad,.164*rad,peach,unlit,7);
        cyl(0,.958*height,0,rad*.78,rad*.86,.186*rad,0x581b69,unlit,7)
      },1,0,-rand(.1,.35))
    }
  }
  function starfish(x,y,z,h){
    at(x,y,z,rand(0,TAU),()=>{
      const col=pick([peach,pink,0xffb358,0xdb5abd]);
      orb(0,.079,0,.344,.163,.346,col,reefMat);
      for(let k=0;k<5;k++)at(0,0,0,k*TAU/5,()=>{
        beam(0,.092,.194,0,.029,.958,.217,col,reefMat,5,.024);
        for(let i=0;i<3;i++)orb(0,.271-.075*i,.278+.189*i,.045,.031,.046,cream,unlit)
      })
    },h)
  }
  function seabed(){
    const stoneColours=[0x244567,0x225774,0x3b5179,0x51638a,0x347779];
    box(0,-7.31,0,164,1.26,154,0x468490,reefMat);
    for(let i=0;i<72;i++){
      const a=i*TAU/72,x=c(a)*rand(51,70),z=s(a)*rand(43,68);
      orb(x,-6,z,rand(4.22,13.677),rand(5.11,24.6),rand(4.32,10.86),pick(stoneColours),reefMat,1,a)
    }
    for(let i=0;i<90;i++){
      const x=rand(-53,53),z=rand(-47,47);
      orb(x,-5.96,z,rand(2,6),rand(1.91,4.91),rand(2,6),pick(stoneColours),reefMat,0,x)
    }
    function crop(x,y,z,w,angle,k=1){
      for(let i=0;i<4;i++){
        const a=TAU*i/4;
        orb(x+c(a)*w*.285,y-4.411-rand(0,.313),z+s(a)*w*.281,w*rand(.51,.86),4.61,w*.757,pick(stoneColours),reefMat,1,a)
      }
      seaFan(x,y-.93,z,k*rand(2.86,4.77),angle,pick(coralColours));
      seaFan(x+w*.48*c(angle),y-1.61,z-w*.497*s(angle),k*rand(2.41,3.71),angle-.396,pick(coralColours));
      kelp(x-w*.45*c(angle),y-1.38,z+w*.467*s(angle),k*rand(3,5.63));
      tubes(x+w*.22*s(angle),y-.73,z+w*.392*c(angle),k*1.73)
    }
    for(const d of both){
      for(const z of [9,14,19,24,29])crop(d*rand(7.89,8.961),rand(-1.66,.2),z,2.73,-1.17*d,.772);
      crop(12.32*d,-.27,11.29,3.24,-.911*d,1.652);
      crop(19.66*d,-.22,4.96,3.8,.21*d,1.607);
      crop(20.66*d,.22,-11.7,4.17,-.21*d,1.38);
      crop(23.85*d,.79,9.04,3.77,.23*d,1.63);
      crop(33.163*d,-1.14,10.284,3.672,.26*d,1.67);
      crop(44.995*d,.53,2.009,3.388,-1.11*d,1.535);
      crop(45.21*d,1.53,-8.179,3.353,-1.11*d,1.992);
      crop(6.47*d,.41,-33,3.861,-.22*d,1.648);
      for(const z of [-9.84,4.131]){
        const x=d*39.122;
        cyl(x,.211,z,1.188,1.24,.391,green,columnMat);
        cyl(x,.405,z,1.225,1.221,.161,brass);
        kelp(x,.442,z,1.188);
        seaFan(x,.421,z,2.266,-.566*d,pick(coralColours));
        tubes(x-.644*d,.479,z+.29,.614);obstacle(x,z,1.183,2.51)
      }
      for(let i=0;i<10;i++)starfish(d*(i<5?rand(25.62,40.219):rand(3.746,4.11)),.054,i<5?rand(-11.1,4.89):rand(8.08,30.87),rand(.223,.591))
    }
    for(let i=0;i<7;i++){
      const a=i*PI/6;
      crop(33+10.72*c(a),1.62+4.56*s(a),-16.41-2.67*s(a),3.89,-.379*c(a),1.81)
    }
  }
  function returnGate(){
    at(0,0,31.36,PI,()=>{
      for(const d of both){
        column(d*1.986,0,0,2.129,.24);
        sconce(2.718*d,0,.56,.917,amber)
      }
      for(const [r,w,m] of [[1.598,.043,unlit],[1.71,.121,base],[1.966,.215,columnMat],[2.167,.082,base]]){
        ring(0,1.856,0,r,w,r<1.7?glowMint:r===1.966?green:brass,m)
      }
      cyl(0,1.856,0,1.746,1.746,.132,cobalt,unlit,48,PI/2);
      for(let i=0;i<24;i++)at(0,1.856,.226,0,()=>{
        box(0,1.936,0,i%3?.132:.266,i%3?.132:.297,.096,amber,base,0,0,.785);
        orb(0,1.936,.062,.064,.072,.076,i%3===0?pink:opal,unlit)
      },1,0,i*TAU/24);
      // The koi on the submerged gate echoes the gilded fish in town.
      for(const d of both)at(0,1.856,.134,0,()=>{
        const tint=d<0?amber:glowMint;
        at(.683,.07,0,0,()=>{
          orb(0,0,0,.312,.591,.099,tint,unlit,1);
          orb(.044,.312,.086,.073,.067,.054,cobalt,unlit);
          for(const h of both){
            beam(0,-.343,0,h*.284,-.867,0,.179,tint,unlit,5,.017);
            beam(.127*h,.129,0,h*.493,-.198,0,.121,tint,unlit,5,.015)
          }
        },1,0,.267);
        orb(-.344,1.069,0,.133,.137,.145,tint,unlit);
        orb(-.721,.818,0,.083,.089,.092,tint,unlit)
      },1,0,d>0?0:PI);
      glow(0,1.79,.767,7.551,0x5edcec,.751);
      pool(0,.036,.823,5.171,glowMint)
    });
    wall(0,31.36,4.82,.486,4.15);
    for(const d of both)obstacle(2.718*d,30.8,.23,1.941)
  }
  function wreck(){
    const oak=0x79463b,walnut=0x442e39,lightOak=0xbe7743;
    at(-33.266,-3.951,-18.48,.18,()=>{
      const profile=(u,v,d=1)=>{
        const f=u*2-1,i=Math.abs(f);
        return [f*(10.891+2.11*v),v*(7.798+3.219*i**3),d*(.149+3.956*(1-i**2.471)*s(v*PI*.552))]
      };
      for(const d of both){
        for(let i=0;i<16;i++){
          const shade=i===15||i===11?brass:i%5===0?walnut:i%2?oak:0xa1654b;
          patch(23,1,(u,v)=>profile(u,(i+.007+.978*v)/16,d),shade,reefMat)
        }
        for(const v of [.683,.932,1])curve(24,t=>profile(t,v,d),v===1?.19:.119,brass);
        for(let i=0;i<=18;i++){
          const u=i/18;
          const [x,y,z]=profile(u,1,d);
          beam(x,y,z,x,y+1.18,z,.131,walnut);
          if(i&&i<18)curve(4,v=>profile(u,.422+.51*v,d),.099,walnut);
          if(i===18)continue;
          const [a,b,e]=profile(u+1/18,1,d);
          for(const k of [1.17,.882])beam(x,y+k,z,a,b+k,e,k>1?.127:.058,k>1?lightOak:oak)
        }
      }
      patch(22,1,(u,v)=>profile(u,1,2*v-1),oak,reefMat);
      for(let i=-5;i<=5;i++){
        const [x,y,z]=profile(.5+i*.068,.823);
        const yaw=i*.089;
        at(x,y,z+.079,yaw,()=>{
          ring(0,0,0,.51,.074,brass,base,0,0,0,16);
          cyl(0,0,0,.482,.482,.07,i%3?amber:ink,unlit,16,PI/2);
          box(0,0,.092,.929,.079,.081,oak);
          box(0,0,.09,.066,.983,.07,oak);
          if(i%3)glow(0,0,.241,2.44,amber,.578)
        })
      }
      beam(11.43,9.816,0,17.336,13.179,0,.329,oak,base,7,.119);
      beam(11.666,8.361,0,17.336,13.179,0,.057,brass);
      for(let j=0;j<4;j++){
        box(-9.861,8.883+1.018*j,0,4.167,.996,4.623,j%2?walnut:oak);
        box(-9.861,9.341+1.018*j,0,4.421,.115,4.844,brass);
        for(let i=0;i<4;i++)box(-11.369+i,9.007+1.018*j,2.391,.517,.424,.127,j<2?ink:amber,unlit)
      }
      for(const [x,h,w,sag] of [[-4.353,23.764,9.577,.021],[5.301,18.867,7.341,-.196]]){
        at(x,7.883,0,0,()=>{
          const length=h-7.883,bar=length*.793;
          cyl(0,length/2,0,.097,.219,length,walnut);
          cyl(0,length*.867,0,.986,.327,.733,lightOak);
          beam(-w*.57,bar,0,w*.57,bar,0,.173,oak);
          beam(-w*.526,bar*.486,0,w*.526,bar*.486,0,.125,walnut);
          for(const d of both){
            beam(w*.39,.211,1.803*d,0,length*.963,0,.053,walnut);
            beam(w*.57*d,bar,0,0,length,0,.051,brass);
            beam(w*.57*d,bar,0,w*.526*d,bar*.486,0,.039,lightOak);
            beam(w*.526*d,bar*.486,0,w*.347*d,.083,.376,.036,lightOak)
          }
          for(let j=0;j<12;j++){
            const cut=rand(.21,2.48);
            patch(3,13,(u,v)=>{
              const t=(j+u)/12;
              return [(t-.5)*w*(1-.075*s(v*PI)),bar-(bar*.831-cut+.49*s(u*PI))*v,2.09*s(v*PI*.88)+.103*s(3.14159*u)+.043*s(v*16)]
            },j===0||j===11?0xd66262:j%2?0xffe2aa:0xeeb784,columnMat)
          }
          at(0,bar*.687,2.333,0,()=>{
            ring(0,0,0,1.749,.071,0xab485c,base,0,0,0,32);
            for(let i=0;i<8;i++)at(0,0,0,0,()=>{
              face([[-.372,.132],[0,i%2?1.264:2.187],[.372,.132]],0,i%2?0x993653:0xb44249,reefMat)
            },1,0,i*TAU/8);
            orb(0,0,.073,.464,.468,.12,brass,unlit,1)
          },w*.093);
          patch(12,2,(u,v)=>[-u*4.182,length-(1-v)*1.338*(1-u)-u*.738+.172*s(8*u),.348*s(13*u)],0xd64069,columnMat)
        },1,0,sag)
      }
      for(const u of [.16,.2,.28,.76,.914]){
        const [x,y,z]=profile(u,1);
        kelp(x,y-.833,z-.529,rand(1.636,4.719));
        seaFan(x,y-.71,z-.148,rand(1.11,3.624),.674,pick(coralColours))
      }
    },1,.08,-.162);
    for(const d of both){
      const x=-33+d*5.621,z=-7.923;
      for(let i=0;i<4;i++){
        const a=i===3?0:i*TAU/3;
        at(x+1.173*s(a),i===3?1.279:0,z+1.194*c(a),a,()=>{
          if(i%2){
            cyl(0,.341,0,.699,.587,.675,lightOak,reefMat);
            cyl(0,.99,0,.587,.699,.651,oak,reefMat);
            for(const k of [.109,.587,1.21])cyl(0,k,0,k===.587?.724:.629,k===.587?.724:.629,.098,walnut)
          }else{
            box(0,.652,0,1.269,1.302,1.272,oak,reefMat);
            for(const q of both){
              box(0,.659+.536*q,.642,1.36,.143,.082,lightOak);
              box(q*.582,.659,.642,.136,1.193,.093,lightOak)
            }
            box(0,.659,.644,.175,1.483,.088,lightOak,base,0,0,.785)
          }
        })
      }
      obstacle(x,z,1.999,2.667);shadow(x,.021,z,5.77)
    }
    at(-35.743,.322,-6.122,.226,()=>{
      ring(0,2.811,0,.326,.079,brass,base,0,0,0,15);
      cyl(0,1.309,0,.102,.139,2.571,ink);
      box(0,1.892,0,1.792,.173,.221,brass);
      for(const d of both){
        curve(6,t=>[1.24*d*t,.974*t*t,0],.172,ink,base,.126);
        face([[.716*d,.805],[1.326*d,1.319],[1.532*d,.575]],-.129,brass,base,.25)
      }
    },1,.087,.393);obstacle(-35.843,-6.122,.611,2.93)
  }
  // The two hinges share a parametrically fluted shell, scaled differently
  // for the reef oyster and the larger reliquary under the palace vault.
  function valve(d){
    const profile=(a,t)=>{
      const p=a*PI*2,k=s(t*PI*.5),ridge=1+.063*c(p*12)*t*t;
      return [k*c(p)*1.763*ridge,d*(.661*c(t*PI*.5)+.099*c(12*p)*k*k),1.5+1.497*s(p)*k*ridge]
    };
    for(let i=0;i<12;i++){
      patch(7,11,(u,v)=>profile((i+u-.5)/12,v),i%2?0xffafd7:0xffdfb8,columnMat);
      curve(9,t=>profile((i-.5)/12,t),.033,0xf79ca6,base,.053);
      curve(7,t=>profile((i+t-.5)/12,1),.061,brass,base,.061);
      orb(...profile(i/12,1),.072,.072,.072,cream,unlit,1);
      orb(...profile(i/12,.86),.051,.051,.051,pink,unlit)
    }
    cyl(0,0,.088,.149,.149,1.88,brass,base,8,0,0,PI/2)
  }
  function oyster(x,z,size,angle,ready,opened=.91){
    const a=x-1.5*size*s(angle),b=z-1.5*size*c(angle);
    batch('珠母貝座',()=>{
      const scale=size;
      at(x,0,z,angle,()=>{
        shadow(0,.05,0,6.743);
        for(const [y,h,w1,w2,col] of [[.113,.143,1.338,1.459,brass],[.207,.125,1.079,1.338,green],[.332,.119,.881,1.113,brass],[.574,.413,1.144,.819,sea],[.703,.114,1.227,1.167,amber]]){
          cyl(0,y,0,w1,w2,h,col,columnMat,28)
        }
        for(let i=0;i<16;i++)at(0,0,0,i*TAU/16,()=>{
          beam(0,.297,1.064,0,.989,1.346,.069,brass,base,6,.043);
          orb(0,.976,1.341,.056,.11,.065,i%2?pink:glowMint,unlit,1)
        });
        at(0,1.278,-1.498,0,()=>valve(-1),1,.099);
      },scale)
    });
    const lid=batch('珠母貝扇',()=>valve(1),scene,false);
    lid.position.set(a,size*1.277,b);lid.scale.setScalar(size);lid.rotation.order='YXZ';lid.rotation.y=angle;
    let reach=ready()?1:0;
    stepFns.push((t,dt)=>{
      reach=clamp(reach+(ready()?1:-1)*dt*.822,0,1);
      const u=reach*reach*(3-2*reach);
      lid.rotation.x=.04-u*opened-.047*s(1.357*t)*u
    });
    obstacle(x,z,1.662*size,4.05*size)
  }
  function chest(x,z,angle){
    const oak=0x995030,darkOak=0x512836;
    batch('船長的寶藏',()=>at(x,0,z,angle,()=>{
      shadow(0,.046,0,5.978);
      box(0,.631,0,2.882,1.157,1.786,darkOak,columnMat);
      for(let k=0;k<5;k++)box(0,.213+k*.218,0,2.91,.197,1.836,k%2?oak:0xca7543,reefMat);
      for(const h of [.153,1.168])box(0,h,0,3,.147,1.921,brass);
      for(const d of both){
        box(d*1.212,.689,0,.158,1.171,1.944,brass);
        for(let k=0;k<3;k++)orb(d*1.212,.318+k*.351,.979,.043,.043,.042,cream,unlit);
        ring(d*1.513,.696,0,.229,.05,brass,base,0,PI/2,0,14)
      }
      box(0,.943,.983,.548,.679,.158,amber);
      orb(0,.962,1.08,.136,.214,.052,opal,unlit,1);
      for(let i=0;i<104;i++){
        let a=rand(-2.323,2.322),b=rand(-1.361,1.871);
        const inside=Math.abs(a)<1.347&&Math.abs(b)<.813;
        cyl(a,inside?1.27+rand(0,.33)*(1-.234*(a*a+b*b)):.114,b,.146,.146,.048,i%3?amber:0xffe689,i%4?base:unlit,8,rand(-.2,.2),rand(0,TAU),rand(-.19,.19))
      }
      for(const d of both){
        const u=d*1.986;
        orb(u,.394,-.579,.299,.396,.272,d===1?pink:glowMint,unlit);
        ring(u,.297,-.579,.303,.049,brass,base,PI/2,0,0,12)
      }
    }));
    const lid=batch('古沉箱蓋',()=>{
      for(let i=0;i<12;i++){
        const a=PI*(i+.5)/12;
        box(0,.925*s(a),.894-.918*c(a),2.929,.091,.242,i%2===0?oak:0xbe7444,columnMat,0,PI/2-a)
      }
      for(const h of [0,1.82])box(0,.064,h,3,.134,.149,brass);
      for(const d of both){
        const line=[[-.927,0]];
        for(let j=1;j<=14;j++)line.push([-.928*c(j*PI/14),.924*s(j*PI/14)]);
        at(d*1.429,0,.897,-PI/2,()=>face(line,0,darkOak,columnMat,.041));
        curve(15,u=>[d*1.216,.941*s(PI*u),.897-.94*c(PI*u)],.096,brass)
      }
      box(0,.224,1.824,.405,.497,.108,brass)
    },scene,false);
    lid.position.set(x-.894*s(angle),1.233,z-.894*c(angle));lid.rotation.order='YXZ';lid.rotation.y=angle;
    let progress=west?1:0;
    stepFns.push((t,dt)=>{
      if(west)progress=clamp(progress+dt*1.132,0,1);
      lid.rotation.x=-1.75*progress*progress*(3-2*progress)
    });
    obstacle(x,z,1.51,3.34)
  }
  function pearlMaterial(){
    return new T.ShaderMaterial({
      uniforms:inWater,
      vertexShader:`
      varying vec3 wp;varying vec3 n;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        wp=p.xyz;n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:waterLight+`
      varying vec3 wp;varying vec3 n;
      void main(){
        vec3 v=normalize(cameraPosition-wp),normal=normalize(n),r=reflect(-v,normal);
        float facing=max(dot(normal,v),0.);
        vec3 iridescent=.58+.42*cos(vec3(1.,3.,5.)+r.x*2.+r.y*3.6+seaTime*.781+2.38*sin(r.z*4.6+seaTime*.93));
        vec3 col=mix(vec3(.171,.419,.892),iridescent,.71);
        col=mix(col,vec3(1.,.96,.87),pow(facing,4.37)*.674+.194);
        col+=.59*vec3(.85,1.,1.)*pow(1.-facing,3.);
        col+=vec3(.53,.63,1.)*shimmer(r.xy*.43+r.z*.16);
        col+=1.3*pow(max(dot(r,normalize(vec3(-.43,1.,.49))),0.),41.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
    })
  }
  function recoverPearl(){
    const nacre=pearlMaterial();
    const jewel=(name,size,half)=>{
      const geometry=half?new T.SphereGeometry(size,26,16,0,PI):new T.SphereGeometry(size,48,32);
      const obj=new T.Mesh(geometry,nacre);obj.name=name;
      if(half){
        const plane=new T.Mesh(new T.CircleGeometry(size,24),new T.MeshBasicMaterial({color:cream,side:T.DoubleSide}));
        obj.add(plane)
      }
      scene.add(obj);
      return obj
    };
    const westX=-33,eastX=33,wingZ=-4.86,altarZ=-23.84;
    chest(westX,wingZ,.582);
    oyster(eastX,wingZ,.979,-.578,()=>east,1.396);
    oyster(0,altarZ,1.546,0,()=>true,1.492);
    const pearl=jewel('流光珍珠',1.311,false),lit=glow(0,3,altarZ,10.8,0xb36dff,.766);
    const jewelHalo=batch('曙光星冕',()=>{
      for(const [r,width] of [[2.271,.053],[2.469,.039],[2.892,.021]])ring(0,0,0,r,width,0xffdb7c,unlit,0,0,0,56);
      for(let i=0;i<24;i++)at(0,0,0,0,()=>{
        const h=i%6===0?4.011:i%3===0?3.684:3.221;
        face([[-.136,2.661],[0,h],[.136,2.661],[0,2.408]],0,i%2?0xffdd8d:0xffa286,unlit);
        orb(0,2.25,.077,.067,.121,.125,opal,unlit,1)
      },1,0,i*TAU/24)
    },scene,false);
    batch('海星供桌',()=>{
      for(const d of both){
        const x=d*4.972;
        for(const z of [-26.33,-21.167]){
          const col=d<0?0xffb387:0xff85c5;
          sconce(x,0,z,1.449,col);
          obstacle(x,z,.445,3.02);
          shadow(x,.048,z,2.688)
        }
        at(33+d*3.66,0,-6.83,-.686*d,()=>{
          seaFan(0,0,.21,4.941,0,coralColours[d<0?1:4]);
          tubes(0,.138,.312,1.554);
          kelp(0,.113,-.817,2.711);
          shadow(0,.029,0,4.146)
        });
        obstacle(33+d*3.66,-6.83,1.26,4.13);
        for(let j=0;j<6;j++)starfish(d*rand(4.61,7.133),.045,rand(-26.42,-18.923),rand(.34,.594));
      }
      pool(0,.068,altarZ,8.88,0xffb5a4)
    });
    for(const d of both){
      const isWest=d<0,x=isWest?westX:eastX,has=()=>isWest?west:east;
      const half=jewel(isWest?'夕照珠瓣':'朝霞珠瓣',.554,true);
      const colour=isWest?0xffca7b:0xff61ad;
      const aura=glow(x,3,wingZ,5.43,colour,.847);
      const star=batch('指路星',()=>{
        for(let k=0;k<4;k++)at(0,0,0,0,()=>face([[-.112,0],[0,k%2?.332:.608],[.112,0]],0,colour,unlit),1,0,k*PI*.5);
        orb(0,0,0,.144,.167,.138,cream,unlit,1)
      },scene,false);
      const altarHalf=jewel('歸位的珠瓣',.733,true);
      let growth=has()?1:0,ringTime=-66;
      api.action({x,z:wingZ,y:2.41,r:3.771,
        label:()=>has()?(isWest?'翻閱船長手記':'聆聽海螺'):(isWest?'打開沉船寶箱':'喚醒珊瑚珠母貝'),
        run(){
          ringTime=now;api.burst(x,1.774,wingZ,colour);
          if(has()){
            if(!found)api.say(west&&east?'兩片珠瓣都已歸位。回到水母身旁，沿著石柱走向海宮。':isWest?'手記上畫著另一片珠瓣，藏在東邊的珊瑚礁裡。':'海螺裡傳來纜繩繃緊的聲音。另一片珠瓣還在西邊的沉船上。');
            else api.say(isWest?'「我曾在海面記下星星的位置。現在，水母們把同一片夜空帶到了海底。」':'你聽見遠方水鎮的鐘聲，還有小水母在身旁吹出的泡泡。');
            return
          }
          if(isWest)west=true;else east=true;
          api.set(isWest?'west':'east',true);
          api.say(west&&east?'兩片流光珠瓣都已甦醒。去北方海宮，讓珍珠重圓。':isWest?'找到了一半的流光珍珠。東邊的珊瑚礁裡還藏著另一半。':'找到了半顆流光珍珠。另一半隨著帆船沉在西邊。',5100)
        }
      });
      stepFns.push((t,dt)=>{
        if(has())growth=clamp(growth+dt*.712,0,1);
        const rise=growth*growth*(3-2*growth),flare=Math.max(0,1-(t-ringTime)*.3);
        star.visible=!has();
        star.position.set(x,2.743+.166*s(t*2.169),wingZ);
        star.rotation.set(.067,t*1.21,0);
        half.visible=has()&&rise>.092;
        half.rotation.set(t*.49,t*1.713,.264);
        half.position.set(x,1.45+rise*1.541+.112*s(t*1.491),wingZ);
        half.scale.setScalar(.14+.841*rise+.299*flare);
        altarHalf.visible=has()&&!found;
        altarHalf.position.set(d*.278,3.363+.161*s(t*1.246),altarZ);
        altarHalf.rotation.y=d*PI/2;
        aura.position.y=has()?half.position.y:star.position.y;
        aura.material.opacity=(has()?.634:.449)+flare*.421;
        aura.scale.setScalar((has()?5.384:3.763)+flare*1.792)
      })
    }
    api.action({x:0,z:altarZ,y:2.563,r:4.747,
      label:()=>found?'再現沉星潮汐':west&&east?'合起流光珍珠':'查看海宮的空貝座',
      run(){
        if(!west||!east){
          api.say(west?'最後一片珠瓣還在東邊的珊瑚礁。':east?'最後一片珠瓣還在西邊的沉船。':'流光珍珠裂成了兩半。一半沉入西邊的船艙，一半藏在東邊的珊瑚礁。',5100);
          return
        }
        renew=now;
        api.burst(0,3.442,altarZ,0xffbd72);
        api.say(found?'珍珠又映出了海面上的星空。':'流光珍珠重圓了。第一束光穿過貝殼，喚醒整片星海。',4550);
        if(!found){found=true;api.set('found',true)}
      }
    });
    const stars=batch('沉星潮汐',()=>{
      for(let i=0;i<128;i++){
        const t=i/128,a=t*6*TAU,r=1.928+4.611*t,w=rand(.039,.151);
        orb(c(a)*r,t*10.868,s(a)*r,w,w*1.482,w,pick([0xffd979,0xffadc1,opal,glowMint]),unlit)
      }
    },scene,false);
    let open=found?1:0;
    stepFns.push((t,dt)=>{
      if(found)open=clamp(open+dt*.731,0,1);
      const elapsed=t-renew,surge=elapsed<9?s(elapsed*PI/9):0;
      pearl.visible=jewelHalo.visible=stars.visible=found;
      jewelHalo.rotation.z=t*.106+surge*elapsed*.189;
      jewelHalo.position.set(0,4.268+1.288*surge,-26.166);
      jewelHalo.scale.setScalar(.01+open*.979+surge*.407);
      stars.position.set(0,.277+surge*1.414,altarZ);
      stars.scale.setScalar(.01+open*.989+surge*.319);
      stars.rotation.y=-t*.347-1.611*surge;
      pearl.position.set(0,3.574+.163*s(1.342*t)+1.268*surge,altarZ);
      pearl.scale.setScalar(.033+.938*open+surge*.293);
      lit.position.copy(pearl.position);
      lit.material.opacity=found?.824+surge*.46:.343+.107*s(2.42*t);
      lit.scale.setScalar(7.588+4.67*open+7.881*surge)
    })
  }
  ocean();
  batch('月華廊橋',approach);
  batch('沉海宮殿',palace);
  batch('琉璃珊瑚礁',seabed,scene,false);
  batch('古帆船與海門',()=>{wreck();returnGate()});
  moonJellies();shoals();whales();
  recoverPearl();
  api.portal(0,30.4,'village',2.77,[21.55,10.5,0,-.04]);
  api.tick((t,dt,player)=>{timeValue.value=now=t;for(const fn of stepFns)fn(t,dt,player)});
 }
});

