'use strict';
// A short-lived guide spell follows a path found with the same boundaries as walking.
// The same function powers offline reachability tests.
function findTrail(p,destination){
 const radius=Math.max(.6,destination.r-.37),step=.54;
 const event=active.events.includes(destination);
 const atGoal=(x,z)=>(x-destination.x)**2+(z-destination.z)**2<radius*radius&&(!event||nearby(x,z)===destination);
 if(atGoal(p.x,p.z))return [V(p.x,p.y,p.z)];
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 const key=(i,j)=>i*4096+j;
 const open=[{x:p.x,z:p.z,i:0,j:0,from:null}],seen=new Set([0]);
 for(let k=0;k<open.length&&k<50000;k++){
  const head=open[k];
  for(const [di,dj] of dirs){
   const i=head.i+di,j=head.j+dj,id=key(i,j);
   if(seen.has(id))continue;
   seen.add(id);
   const x=p.x+i*step,z=p.z+j*step;
   if(blocked(x,z,terrain(x,z)+.42,.36))continue;
   const next={i,j,x,z,from:head};
   if(atGoal(x,z)){
    const points=[];for(let h=next;h;h=h.from)points.push(V(h.x,terrain(h.x,h.z),h.z));
    points.reverse();
    // Use sight lines on open ground, retaining short, safe segments round pillars.
    const path=[points[0]];
    for(let i=0;i<points.length-1;){
     const o=points[i];
     let j=Math.min(points.length-1,i+22);
     for(;j>i+1;j--){
      const a=points[j],count=Math.ceil(a.distanceTo(o)/.115);
      let good=true;
      for(let k=1;k<count;k++){
       const x=o.x+(a.x-o.x)*k/count,z=o.z+(a.z-o.z)*k/count;
       if(blocked(x,z,terrain(x,z)+.42,.36)){good=false;break}
      }
      if(good)break
     }
     const a=points[j],n=Math.max(1,Math.round(a.distanceTo(o)/step));
     for(let k=1;k<=n;k++){
      const pt=o.clone().lerp(a,k/n);pt.y=terrain(pt.x,pt.z);path.push(pt)
     }
     i=j
    }
    return path
   }
   open.push(next)
  }
 }
 return []
}
let trail=null,trailCursor=-1;
const trailGlow=new T.Sprite(new T.SpriteMaterial({map:halo,color:0x8afaff,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
const trailDust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xfffffa}),350);
scene.add(trailGlow,trailDust);trailGlow.scale.setScalar(1.57);trailGlow.visible=trailDust.visible=false;trailDust.frustumCulled=false;
function clearTrail(){
 trail=null;trailGlow.visible=trailDust.visible=false;trailCursor=-1
}
function destinationScore(event){
 if(active.id==='station'&&event.board)return -7;
 if(active.id==='express'&&event.excursion&&!event.used)return -6;
 if(active.priority&&!event.portal)return active.priority(event);
 if(active.id==='frost'){
  if(event.ice!==undefined)return -6;
  if(event.tree&&journal.state['frost/ice']===31&&!event.done())return -5;
  if(event.sleigh&&!event.used)return -4
 }
 if(active.id==='feast'&&event.portal==='frost'&&journal.stamps.feast&&!journal.visited.frost)return -2;
 if(active.id==='dungeon'&&event.portal==='solarium'&&journal.stamps.dungeon&&!journal.visited.solarium)return -1;
 if(active.id==='cave'&&event.portal==='jade'&&journal.stamps.cave&&!journal.visited.jade)return -2;
 if(active.id==='jade'){
  if(event.sprite!==undefined&&!event.done())return -4;
  if(event.flower&&!event.done())return -3;
  if(event.dragon)return -2
 }
 if(active.id==='sugar'){
  if(event.cake&&!event.done())return -4;
  if(event.chef&&!event.done())return -2;
  if(event.rail&&!event.used)return -1
 }
 if(active.id==='solarium'){
  if(event.reflector!==undefined&&!event.done())return -2;
  if(event.scales&&!event.done())return -1;
  if(event.bird&&event.enabled())return -2
 }
 if(event.portal)return 6;
 if(event.done?.())return 4;
 const id=active.id;
 const title=typeof event.label==='function'?event.label():event.label;
 if(id==='campus'){
  if(player.z< -12&&player.z> -38&&Math.abs(player.x)<10&&event.moonbook!==undefined){
   if(event.moonbook===(journal.state['campus/moonprint']||0))return -2;
   return event.used?3:2
  }
  if(player.x>38&&player.z> -37&&event.x>44){
   return /摘一顆|餵羽龍|孵蛋/.test(title)?-3:-1
  }
  if(player.x< -38&&player.z> -37&&event.x< -44)return event.used?-1:-2;
  if(player.z< -37&&event.z< -53)return event.used?-1:-2;
  const current=[2.666,-3.1,-24.401,22.794,2.666][journal.state['campus/courier']||0];
  if(Math.abs(event.x-current)<.15)return 0;
  if(!journal.stamps.campus&&event.x===0&&event.z===0)return 1
 }
 if(id==='glasshouse'&&/收集|轉向|催開/.test(title))return 0;
 if(id==='orrery'&&/觸碰|啟動/.test(title))return 0;
 if(id==='lagoon'&&/寶箱|喚醒|合起/.test(title))return 0;
 if(id==='haven'){
  const invited=journal.state['haven/moonRabbit'],snack=journal.state['haven/moonCarrot'];
  if(!invited&&event.moonBell)return 0;
  if(invited&&!snack&&!journal.state['haven/moonWish']&&event.carrot)return 0;
  if(invited&&(snack||journal.state['haven/moonWish'])&&event.moonHare&&!event.used)return 0
 }
 if(id==='forest'&&/獻上鹿角蕨/.test(title))return 0;
 if(!journal.stamps[id]&&(/織夢儀|收起夢境|催開|搖響潮鈴|潮汐琴|觸碰|收集/.test(title)))return 0;
 if(event.used)return 3;
 return 2
}
function guideStar(explicit){
 if(riding||showScene)return;
 const guided=explicit?.run;
 const nearby=active.events.filter(a=>!a.enabled||a.enabled()).sort((a,b)=>destinationScore(a)-destinationScore(b));
 if(!nearby.length){tell('試試看旅行地圖，前往其他地方。');return}
 if(!trail)trailCursor=-1;
 for(let i=0;i<nearby.length;i++){
  trailCursor=(trailCursor+1)%nearby.length;
  const dest=guided?explicit:nearby[trailCursor],path=findTrail(player,dest);
  if(path.length===1){
   if(!guided&&nearby.length>1)continue;
   tell('已經抵達，按 E 即可互動。');return
  }
  if(!path.length){if(guided)break;continue}
  trail={path,dest,t:0};
  const label=typeof dest.label==='function'?dest.label():dest.label;
  tell('引路星　·　'+label,3200);
  const target=path[Math.min(4,path.length-1)];
  yaw=Math.atan2(target.x-player.x,player.z-target.z);pitch=first?.172:.077;
  return
 }
 tell('這一帶的星光有些微弱，往前走幾步再試一次。')
}
const veilColor=new T.Color(0x6afaff),glintColor=new T.Color(0xffdc92);
function followStar(dt){
 if(!trail)return;
 const {path,dest}=trail;trail.t+=dt;
 if(trail.t>Math.max(50,path.length*.21+32)||nearby()===dest&&Math.hypot(dest.x-player.x,dest.z-player.z)<dest.r*.93){clearTrail();return}
 trailGlow.visible=trailDust.visible=true;
 const length=path.length-1;
 let nearest=0,dist=Infinity;
 for(let i=0;i<=length;i++){
  const d=path[i].distanceToSquared(player);
  if(d<dist){dist=d;nearest=i}
 }
 const max=Math.min(length,nearest+60,(trail.t+.2)*18);
 let n=0;
 for(let i=nearest;i<max;i+=.56){
  const f=i%1,t=trail.t,j=Math.floor(i);
  const a=path[j],p=path[j+1];
  const x=a.x+(p.x-a.x)*f,z=a.z+(p.z-a.z)*f;
  const y=terrain(x,z)+.22+.09*Math.sin(4*t+i*.51);
  const v=(.5+.5*Math.cos(i*.72-t*5))**5,r=.027+.049*v;
  trailDust.setMatrixAt(n,matrix(x+.074*Math.sin(i),y,z+.069*Math.cos(i),r,r*1.7,r,t,i,0));
  trailDust.setColorAt(n++,v>.43?glintColor:veilColor)
 }
 const front=Math.min(max,nearest+4+(time*9)%10),j=Math.floor(front);
 trailGlow.position.copy(path[j]).lerp(path[Math.min(length,j+1)],front-j);trailGlow.position.y+=.43;
 trailDust.count=n;trailDust.instanceMatrix.needsUpdate=true;
 if(trailDust.instanceColor)trailDust.instanceColor.needsUpdate=true
}
