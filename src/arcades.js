'use strict';
// Walkable circuit behind the castle. All flights use the ramp equation in
// campusHeight, and railings are entirely outside the clear central 4 m.
function buildArcades(api){
 const jade=0x245760,navy=0x2c365a,umber=0x725049,skyFire=0xb6fbea;
 const sides=[-1,1],gilt=0xf5c673,pearl=0xffe9bd;
 function footing(cx,cz,w,d,y){
  box(cx,(y-8)*.5-.17,cz,w-.175,y+7.66,d-.175,0x736169,stone);
  box(cx,y-.292,cz,w+.135,.26,d+.135,0xa7826a,stone);
  box(cx,y-.714,cz,w+.35,.152,d+.35,stoneTrim);
  for(const side of sides){
   const along=(x,z,len,rot)=>at(x,y,z,rot,()=>{
    const n=Math.floor(len/3);
    for(let j=0;j<n;j++){
     const x=(j+.5)*len/n-len/2;
     box(x,-2.86,0,.664,4.427,.684,edge,stone);
     box(x,-1.281,.127,1.077,.443,1.16,sand,stone);
     orb(x,-7.71,.45,rand(2.41,4.661),rand(3.241,6.485),rand(1.942,3.77),pick([0x433a4d,0x775355,0x505268]),flat,0,j);
     if(j%2===0)for(let k=0;k<9;k++)orb(x+rand(-.47,.47),-.43-k*.289,.532,rand(.218,.519),.356,.334,pick([0x446b4c,0x55814d,0x5e6d33]),flat)
    }
   });
   along(cx,cz+side*d/2,w,side===1?0:PI);
   along(cx+side*w/2,cz,d,side*PI/2)
  }
 }
 batch('北岸岩盤',()=>{
  footing(56,-17,24,40,1.5);
  footing(0,-65,38,24,4)
 });
 function signal(x,y,z,r,scale=.96){
  at(x,y,z,r,()=>{
   cyl(0,.083,0,.234,.286,.218,navy);
   cyl(0,.84,0,.064,.106,1.572,iron);
   for(const h of [.28,1.094,1.393])cyl(0,h,0,.132,.142,.063,golden);
   cyl(0,1.482,0,.246,.124,.267,jade,base,8);
   orb(0,1.946,0,.213,.51,.213,pearl,unlit,1);
   for(const s of sides){
    beam(.215*s,1.482,0,.238*s,2.258,0,.026,iron);
    beam(.238*s,2.258,0,0,2.495,0,.041,lightGold)
   }
   cyl(0,2.396,0,.051,.327,.293,navy,base,8);
   orb(0,2.538,0,.071,.16,.071,lightGold)
  },scale)
 }
 function arbor(z,material,n=0){
  at(0,0,z,0,()=>{
   for(const s of sides){
    column(2.721*s,0,0,3.481,.217);
    pinnacle(s*2.721,3.476,0,.497,1.66,material,8);
    if(!n)flag(s*2.721,3.91,.494,.951);
    for(let i=0;i<4;i++){
     const yy=3.407+.436*i;
     orb(s*(2.387-.148*i),yy,0,.124,.203,.129,gilt,base,0)
    }
   }
   arch(0,0,0,2.72,3.079,.131,jade);
   arch(0,0,0,2.58,3.079,.057,lightGold);
   for(let j=-5;j<6;j++){
    const a=j*PI/13,x=2.7*Math.sin(a),y=3.079+2.67*(Math.cos(a)*.91+.53*(1-Math.abs(Math.sin(a))));
    box(x,y,.061,.23,.23,.253,gilt,base,0,0,PI/4-a);
    if(j%2===0){
     const h=1.19-.112*Math.abs(j);
     beam(x,y-.012,0,x,y-h,0,.024,golden);
     orb(x,y-h,0,.094,.282,.094,skyFire,unlit,1)
    }
   }
   if(n===0)for(const d of sides)plane(0,4.355,.172*d,2.16,.484,0xffffff,material===jade?north:west,d===1?0:PI)
  })
 }
 const north=brassSign('時漏庭園'),west=brassSign('白鷺船塢'),east=brassSign('曦羽獸舍');
 // A light open trellis between the three arches, with a single run
 // of coloured lanterns on each side. Keep the central view of the sky.
 function starWalk(s){
  for(const d of sides){
   const z=-65+2.729*d;
   box(35.761*s,7.248,z,22.049,.234,.249,jade);
   box(35.761*s,7.131,z,22.057,.046,.251,gilt);
   const vine=[0x28675b,0x44876e,0x65905e];
   for(let i=0;i<3;i++){
    const x=(24.761+11*i)*s;
    for(let j=0;j<12;j++){
     const t=j/11,h=2.48*t;
     orb(x+.187*Math.sin(j),7.59-h,z+.104*Math.cos(1.74*j),.32-.064*t,.309,.319,vine[(i+j)%3],flat,0,j);
     if(j%2===0)orb(x+.181,7.478-h,z-.232*d,.126,.193,.101,j%4?0xa79de3:0xedb5e0,flat,0,j)
    }
    if(i===2)continue;
    const leafHeight=u=>7.51-.622*Math.sin(u*PI);
    for(let j=0;j<12;j++){
     const u=j/12,h=leafHeight(u),cx=x+11*u*s;
     beam(cx,h,z,cx+11*s/12,leafHeight(u+1/12),z,.038,umber,base,5);
     if(j%3||!j)continue;
     const y=h-.437;
     beam(cx,h,z,cx,y,z,.023,gilt,base,4);
     cyl(cx,y,z,.082,.231,.166,jade,base,6);
     cyl(cx,y-.27,z,.174,.108,.383,j===6?0xffd38d:skyFire,unlit,6);
     orb(cx,y-.499,z,.112,.079,.109,gilt);
     glow(cx,y-.274,z,1.778,j===6?0xffb55e:0x76e3e5,.51)
    }
   }
  }
 }
 function approach(x,z,az,from,to,length,count,spacing){
  const delta=to-from,dy=delta/count,dz=length/count,hyp=Math.hypot(length,delta);
  const tilt=-Math.atan2(delta,length);
  at(x,from,z,az,()=>{
   if(delta!==0){
    for(let i=0;i<count;i++){
     const y=dy*(i+.5);
     box(0,y-.314,(i+.5)*dz,5.992,.625,dz+.004,i%4===0?0xf4ce9b:stoneTrim,floor);
     box(0,y-.041,i*dz+(dy<0?dz:0),5.981,.082,.066,golden)
    }
    box(0,delta*.5-.768,length/2,6.122,.733,hyp,edge,stone,0,tilt);
   }else{
    box(0,-.357,length/2,6,.709,length,stoneTrim,floor);
    for(let k=0;k<6;k++){
     const z=(k+.5)*length/6;
     box(0,.009,z,.941,.015,.941,navy,base,.785);
     box(0,.021,z,.672,.015,.672,gilt,base,.785);
     box(0,.033,z,.508,.014,.508,jade,base,.785)
    }
   }
   const m=Math.ceil(length/spacing);
   for(const s of sides){
    const u=s*2.89;
    box(u,delta*.5-.652,length/2,.489,.282,hyp,golden,base,0,tilt);
    for(const [y,w,c] of [[.176,.188,navy],[.566,.067,gilt],[1.054,.166,navy],[1.135,.058,lightGold]]){
     box(u,delta*.5+y,length/2,.227,w,hyp,c,base,0,tilt)
    }
    for(let k=0;k<=m;k++){
     const y=delta*k/m,v=length*k/m;
     box(u,y+.6,v,.494,1.39,.485,edge,stone);
     box(u,y+1.216,v,.588,.163,.593,stoneTrim);
     if(k%2===0&&length>10)signal(u,y+1.32,v,0);
     else orb(u,y+1.439,v,.163,.251,.165,gilt);
     if(k===m)continue;
     const d=length/m;
     for(let j=1;j<=6;j++)box(u,y+.638+j*delta/(7*m),v+j*d/7,.066,.947,.065,iron);
     if(length<12)continue;
     box(u*.948,y/2-from/2-3.598,v,.939,7.24+from+y,1.066,edge,stone);
     const second=delta/m;
     for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      beam(u*.948,y+a*second-3.47+2.38*Math.sin(a*PI),v+d*a,u*.948,y+b*second-3.47+2.38*Math.sin(b*PI),v+d*b,.193,sand)
     }
    }
   }
  })
 }

 for(const s of sides){
  const baseY=quayLevel(s);
  batch('湖岸拾級',()=>{
   approach(s*38,-4,s*PI/2,0,baseY,6,s>0?10:15,3.1);
   at(37.812*s,.01,-4,s*PI/2,()=>{
    arbor(0,s>0?jade:navy,1);
    for(const d of sides)plane(0,4.381,.162*d,2.166,.539,0xffffff,s>0?east:west,d===1?0:PI);
    for(const side of sides)flag(side*2.73,3.921,-.316,.802,PI)
   });
   approach(s*55,-37,PI,baseY,4,25,s>0?28:44,5.003);
   approach(s*19,-65,s*PI/2,4,4,33,1,5.51);
   at(s*55,4,-65,0,()=>{
    box(0,-.381,0,6,.757,6,stoneTrim,floor);
    cyl(0,-5.812,0,3.076,3.476,10.721,sand,stone,8);
    box(0,.014,0,2.05,.022,2.05,0x3d5868,base,PI/4);
    ring(0,.049,0,.884,.049,gilt,base,PI/2);
    for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>cyl(0,.043,0,.195,.195,.02,lightGold,base,4));
    parapet(0,0,-2.891,6);parapet(s*2.891,0,0,6,PI/2);
    signal(s*2.732,1.225,-2.56,0,1.17);
    arbor(2.79,jade);
    for(const d of sides)flag(d*2.72,3.926,3.167,.884)
   });
   for(let k=0;k<3;k++)at(s*(24.761+11*k),4,-65,s*PI/2,()=>arbor(0,jade,1));
   starWalk(s)
  });
  for(const dir of sides){
   wall(41*s,-4+dir*2.879,5.98,.212,Math.max(baseY,0)+1.23);
   wall(55*s+dir*2.899,-49.51,.198,25.048,5.27);
   wall(35.528*s,-65+dir*2.901,33.06,.237,5.24)
  }
  wall(s*57.82,-65,.415,6.028,5.22);wall(s*55,-67.85,6.028,.413,5.22)
 }
 // The rear elevations are visible from the northern arch walk and the glider.
 batch('夜讀長廊',()=>{
  at(0,0,-39.21,PI,()=>{
   rosette(0,15.47,.409,4.231,true);
   for(const s of sides){
    for(let i=0;i<3;i++){
     const h=2.315-i*.642;
     glass((.56+i*1.118)*s,20.93,.423,.735,h,0xffb347,false)
    }
    flag(s*6.473,16.738,.716,1.543,0)
   }
   for(const s of sides){
    beam(0,27.4,.146,s*10.95,16.979,.146,.283,stoneTrim);
    beam(0,25.677,.23,s*6.774,19.021,.23,.072,gilt);
    for(const x of [4.779,9.714]){
     box(s*x,8.545,.427,.804,17.11,1.147,sand,stone);
     for(const y of [1.7,4.75,11.334,16.24])box(s*x,y,.542,1.024,.237,1.09,stoneTrim)
    }
   }
   for(let j=-3;j<=3;j++){
    const x=j*2.863;
    glass(x,3.975,.481,1.684,6.297,j%3===0?0xffcb77:0xffecb9,true);
    for(const y of [5.761,7.381,8.574])box(x,y,.628,1.603,.053,.034,umber);
    for(let i=0;i<6;i++)box(x,4.542+i*.893,.643,.369,.369,.021,i%2?0x84e5e8:0xda7e41,unlit,0,0,.785);
    box(x,3.754,.519,2.164,.391,.56,edge);
    if(Math.abs(j)===2)glass(x,11.953,.516,1.181,3.572,0xf5ddad,false)
   }
  });
  for(const s of sides){
   const facade=s*22.57;
   box(facade,3.695,-33.131,22.965,18.66,19.856,0xb08c76,stone);
   for(const a of sides){
    box(facade,15.5,-33.131+a*5.106,23.68,.287,12.029,0x2c4766,slate,0,a*.519);
    box(facade,12.793,-33.131+a*10.139,23.67,.421,.611,stoneTrim)
   }
   box(facade,18.568,-33.131,23.78,.462,.629,iron);
   for(const facing of [0,1])at(facing===0?facade:34.104*s,0,facing===0?-43.063:-33.131,facing===0?PI:s*PI/2,()=>{
    const count=facing===0?7:6;
    for(let j=0;j<count;j++){
     const x=(j-(count-1)/2)*3.24;
     glass(x,2.564,.173,1.405,3.671,j%4===0?0x3b3554:0xffdda5,false);
     glass(x,7.229,.173,1.405,4.321,j%3===0?0xffbe85:0xffe3a4,false);
     box(x+1.566,2.683,.261,.538,18.779,.563,edge,stone);
     box(x,8.809,.267,.044,3.16,.045,umber);box(x,9.296,.262,1.341,.055,.064,umber);
     box(x,4.762,.272,1.334,.046,.073,umber);
     if(j%3!==1){
      box(x,7.118,.457,1.611,.254,.621,0x4d3932);
      for(let k=-4;k<=4;k++){
       const y=rand(7.17,7.39);
       orb(x+.179*k,y,.655,.23,.193,.221,pick([0x3a6143,0x386744,0x5c893c]),flat);
       orb(x+.179*k,y+.154,.687,.105,.118,.11,pick([0xfd7e4a,0xffdf76,0xedaac4]),flat)
      }
     }
     for(const h of [1.908,6.626,11.941])box(x,h,.241,3.232,.314,.451,sand)
    }
    for(const s of sides)for(let j=0;j<5;j++){
     const x=s*(1.19+j*2.14);
     orb(x,-6.614,.199,2.68,rand(3.36,5.35),rand(1.58,3.46),pick([0x776069,0x663d49,0x75505a]),flat,0,rand(0,6))
    }
   });
   box(s*17.381,-3.181,-42.507,31.828,8.322,5.556,0x9c7e71,stone);
   for(let i=0;i<4;i++)at((4.138+i*8.034)*s,1.099,-45.634,PI,()=>{
    box(0,.143,0,8.026,.251,1.482,stoneTrim);
    for(const d of sides)box(d*3.641,1.761,-.013,.427,3.12,.483,edge,stone);
    arch(0,.16,0,3.673,2.981,.165,edge);
    arch(0,.16,.046,3.553,2.907,.071,lightGold);
    if(i%2)flag(0,5.285,.094,1.477);
    for(const d of sides){
     box(d*3.613,3.236,.143,.742,.334,.916,stoneTrim);
     signal(d*3.604,3.444,.552,0,.859);
     for(let k=0;k<7;k++)orb(d*(3.591-.061*k),3.735-k*.377,.478,.337,.29,.235,pick([0x274548,0x498543,0x244d44]),flat)
    }
   })
  }
 });
}

