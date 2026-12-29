'use strict';
// Each district has its own camera blockers, paths, light rig and clock. The
// castle, landscape and traveller are independent so portals never duplicate them.
const travelCopy=JSON.parse(document.getElementById('travelCopy').textContent);
const zones=new Map(),journalKey='evenstar.expedition.3'+(travelCopy?'.'+travelCopy.token:'');
let journal=travelCopy?.journal||{stamps:{},visited:{},state:{}},canSave=true;
try{
 const data=JSON.parse(localStorage.getItem(journalKey)||'null');
 if(data && data.stamps && data.visited && data.state)journal=data;
}catch{canSave=false}
function saveJournal(){
 try{localStorage.setItem(journalKey,JSON.stringify(journal))}catch{canSave=false}
}
const valley=scene.getObjectByName('山谷'), hemi=scene.children.find(x=>x.isHemisphereLight);
const shared=new Set([actor,contact,sky,lake,motes,fireflies,hemi,sun,fill,valley]);
function registerZone(options){
 if(zones.has(options.id))throw Error('Repeated zone id '+options.id);
 const zone={outdoor:false,light:[0xfff6ff,1.97,0xcbc6fe,0xffdb9d,2.25],
 fog:[0xf1c4bc,.0086],terrain:()=>0,box:[],round:[],events:[],ticks:[],elapsed:0,...options};
 const root=new T.Group();root.name=zone.name;root.visible=false;zone.root=root;
 zones.set(options.id,zone);return zone
}
const campus=registerZone({id:'campus',name:'暮星學院',outdoor:true,paths,terrain:campusHeight,spawn:[0,36,0,-.175],
 viewpoints:{rose:[.27,37.087,.02,-.224],stacks:[0,-15.5,0,-.114],quay:[-4.9,31,-1,.24],nook:[5.72,-33.018,.14,.181],
  vault:[0,-13.48,0,-.48],get moonbook(){return camera.aspect<.88?[2.28,-24.87,Math.PI/2,-.177]:[3.76,-24.87,Math.PI/2,-.211]},
  sunfruit:[58.699,-4.797,2.123,-.18],featherfamily:[53.364,-18.219,PI/2,-.059],
  get mowei(){
   const close=camera.aspect<.88&&journal.state['campus/moonstory']&&!journal.state.inkFox;
   return close?[5.48,-23.72,1.57,.082]:[5.48,-23.72,1.31,.106]
  }}
});
campus.root.add(...scene.children.filter(o=>!shared.has(o)));
campus.box=walls.splice(0);campus.round=circles.splice(0);
let active=campus,currentAction=null;
const fx=new T.Group();scene.add(fx);
let toastExpiry=0;
function tell(message,ms=3600){
 const toast=document.getElementById('toast');if(!toast)return;
 toast.textContent=message;toast.hidden=false;
 toastExpiry=performance.now()+ms
}
function sparks(x,y,z,color=0xffd678){
 const obj=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({
  color,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.52
 }));
 const points=[],vel=[];
 for(let j=0;j<68;j++){
  const a=rand(0,TAU),v=rand(.45,3.6);points.push(0,0,0);vel.push(v*Math.cos(a),rand(.05,3.46),v*Math.sin(a))
 }
 obj.geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));obj.position.set(x,y,z);
 obj.userData={vel,t:0};obj.frustumCulled=false;fx.add(obj)
}
function stepSparks(dt,purge=false){
 for(const obj of fx.children.slice()){
  const data=obj.userData,t=data.t+=dt;
  if(purge||t>1.79){obj.removeFromParent();obj.geometry.dispose();obj.material.dispose();continue}
  const pos=obj.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const j=i*3,d=1-Math.exp(-t*1.95);
   pos.setXYZ(i,data.vel[j]*d,data.vel[j+1]*d-1.1*t*t,data.vel[j+2]*d)
  }
  pos.needsUpdate=true;obj.material.opacity=Math.min(1,1.78-t)
 }
}
function zoneAPI(zone) {
 const id=zone.id;
 function action(what){
  const item={y:zone.terrain(what.x,what.z)+1.7,r:2.8,...what};
  zone.events.push(item);return item
 }
 return {ride:beginExcursion,tick:fn=>zone.ticks.push(fn),action,say:tell,burst:sparks,
  get:(key,fallback)=>journal.state[id+'/'+key]??fallback,
  set:(key,value)=>{journal.state[id+'/'+key]=value;saveJournal();if(key==='found'&&value&&secretsFound()===3){setTimeout(()=>tell('三個心願都實現了。你獲得了星羽，按 K 可以收起或展開。',6600),4700)}},
  stamp(name){
   if(journal.stamps[id])return false;
   journal.stamps[id]=name;saveJournal();
   sparks(player.x,player.y+1.5,player.z,0xffe888);
   const item=document.getElementById('sealNotice');
   if(item){
    item.hidden=false;item.querySelector('strong').textContent=name;
    item.querySelector('small').textContent='新印記　·　已收集 '+Object.keys(journal.stamps).length+' 枚';
    clearTimeout(item.hideTimer);item.hideTimer=setTimeout(()=>item.hidden=true,4600)
   }
   return true
  },
  portal(x,z,id,r=2.8,where){
   return action({x,z,r,portal:id,y:zone.terrain(x,z)+2.45,
    label:()=>id==='campus'?'返回學院':'前往'+(zones.get(id)?.name||'遠方'),
    run(){transfer(id,where||(id==='campus'?arrivals[zone.id]:null))}
   })
  }
 }
}
function zoneSeed(id){
 return id.split('').reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),47181)>>>0
}
function assemble(zone){
 if(zone.ready)return;
 const before=new Set(scene.children),priorSeed=seed,priorCompact=compactScenery;
 seed=zoneSeed(zone.id);
 const w0=walls.length,c0=circles.length;
 try{
  // The potion cat recolours the raw floating-point coat buffer during play.
  compactScenery=zone.id!=='elixir';
  zone.build?.(zoneAPI(zone));
  const parts=scene.children.filter(o=>!before.has(o));
  if(parts.length)zone.root.add(...parts);
  zone.box.push(...walls.splice(w0));zone.round.push(...circles.splice(c0));
  batchZoneLamps(zone);
  scene.add(zone.root);zone.ready=true;
 }finally{seed=priorSeed;compactScenery=priorCompact}
}
function activateZone(id){
 const zone=zones.get(id);
 if(!zone)return false;
 assemble(zone);
 active.root.visible=false;zone.root.visible=true;
 active=zone;currentAction=null;
 const hasCrystals=id==='jade'||id==='cave';
 document.getElementById('crystalLight').hidden=!hasCrystals;
 if(!hasCrystals)crystalRefraction.release();
 stepSparks(0,true);
 walls.length=0;walls.push(...zone.box);circles.length=0;circles.push(...zone.round);
 for(const obj of [sky,lake,valley])obj.visible=zone.outdoor;
 valley.scale.set(id==='village'?2.45:1,1,id==='village'?1.68:1);
 motes.visible=fireflies.visible=zone.outdoor;
 scene.background=new T.Color(zone.fog[0]);
 scene.fog.color.set(zone.fog[0]);scene.fog.density=zone.fog[1];
 const [upper,intensity,lower,direct,power]=zone.light;
 hemi.color.set(upper);hemi.groundColor.set(lower);hemi.intensity=intensity;
 sun.color.set(direct);sun.intensity=power;
 fill.intensity=zone.outdoor?.8:.32;
 renderer.shadowMap.needsUpdate=true;
 if(!journal.visited[id]){journal.visited[id]=true;saveJournal()}
 return true
}
function terrain(x,z){return active.terrain(x,z)}
function tickZone(dt){
 active.elapsed+=dt;
 if(active===campus){
  animateCampus(time);floatBooks(time);hallLife(time);
  collegeSkyline.tick(time);lakeLife(time);schoolLife(time)
 }
 for(const fn of active.ticks)fn(active.elapsed,dt,player);
 if(active===campus)memories.update(player);else document.getElementById('memory').hidden=true;
 stepSparks(dt)
}
function nearby(x=player.x,z=player.z){
 let best=null,dist=Infinity;
 for(const a of active.events){
  if(a.enabled && !a.enabled())continue;
  const d=(a.x-x)**2+(a.z-z)**2;
  if(d<a.r*a.r&&d<dist){best=a;dist=d}
 }
 return best
}
function interact(){
 if(!document.getElementById('memory').hidden){memories.select();return}
 const a=nearby();if(a){a.used=true;a.run()}
}
function transfer(id,where){
 const z=zones.get(id);
 if(!z){tell('這扇門的星光還未亮起。');return}
 if(riding)endRide();
 const door=document.getElementById('passage');
 if(door){door.textContent=z.name;door.classList.remove('crossing');void door.offsetWidth;door.classList.add('crossing')}
 activateZone(id);
 go([z.name,...(where||z.spawn)],true)
}

