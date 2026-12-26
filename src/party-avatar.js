'use strict';
// Only visual choices go on the wire. A stored transformation may be suspended
// while riding or skating, so report the form currently visible in the world.
function partyLook(){
 const saved=journal.state,d=saved.dress||{};
 const pick=(value,last)=>Number.isInteger(value)&&value>=0&&value<=last?value:0;
 return {
  style:{
   outfit:pick(d.outfit,5),dye:pick(d.dye,4),specs:!!d.specs,twin:!!d.twin,cape:d.cape!==false,
   wings:secretsFound()===3&&saved.wings!==false,crown:!!sunCrown.visible,lamp:!!toggledLamp()
  },
  cat:elixirClass.isCat()?1+pick(saved['elixir/coat'],2):0
 }
}

// A classic-script global, with all caches private to this module.
var makePartyAvatar=(()=>{
 // The six colours match wardrobe.js. Never call its apply() here: that routine
 // writes to the local actor, including the version displayed in the mirror.
 const cloth=[
  [velvet,teal,band,0x143f54,0x17203e],
  [0x872c4a,0x4f1c3b,0xf1a26d,0xbb3859,0x4a163d],
  [0x165151,0x47967d,0xde9654,0x36876c,0x183941],
  [0x5d3b87,0xa06ba3,0x5ccee6,0x9370cb,0x362242],
  [0xf2dec1,0xa1c2ca,0x3f78a5,0x8cb3c6,0x365a92],
  [0xc86632,0x803752,0xf4cf7a,0xe8934c,0x803752]
 ];
 const hairColours=[hair,0x181834,0xe39b4c,0xe3dbd5,0xad4b64];
 const valid=(v,length)=>Number.isInteger(v)&&v>=0&&v<length?v:0;
 const bounded=value=>Number.isFinite(value)?clamp(value,0,1):0;
 function palette(dress){
  const [coat,trim,stripe]=cloth[valid(dress.outfit,cloth.length)];
  return [coat,trim,stripe,hairColours[valid(dress.dye,hairColours.length)]].map(tint)
 }
 function embroider(ctx,index){
  const [, , ,top,bottom]=cloth[index],g=ctx.createLinearGradient(0,0,0,512);
  g.addColorStop(0,'#'+tint(top).getHexString());g.addColorStop(1,'#'+tint(bottom).getHexString());
  ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
  ctx.fillStyle='#ffdc94';
  for(const x of [8,22,487,501])ctx.fillRect(x,0,4,512);
  for(const y of [484,493])ctx.fillRect(8,y,496,5);
  ctx.save();ctx.translate(256,212);
  for(let j=0;j<12;j++){
   ctx.rotate(PI/6);ctx.strokeStyle='#ffcb7474';ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(0,89,41,119,0,0,TAU);ctx.stroke();
   compassStar(ctx,0,174,15,4,'#ffdc94')
  }
  ctx.restore();crest(ctx,256,207,108);
  for(let j=0;j<=10;j++)compassStar(ctx,53+40*j,452-(j%2)*26,14,4,'#ffdc94')
 }

 // Read the location of dyeable vertices before wardrobe.setup() applies the
 // local save. The braids are added during setup, so discover them on first use.
 const masks=new WeakMap();
 function mark(mesh,tags){
  const geo=mesh.geometry,colors=geo?.attributes.color;
  if(!colors||masks.has(geo))return;
  const rows=[[],[],[],[]],blink=[];
  const eyes=mesh.parent===coat;
  for(let j=0;j<colors.count;j++){
   const r=colors.getX(j),g=colors.getY(j),b=colors.getZ(j);
   const near=t=>Math.abs(r-t.r)+Math.abs(g-t.g)+Math.abs(b-t.b)<1e-5;
   const dye=tags.findIndex(near);
   if(dye>=0)rows[dye].push(j);
   if(eyes&&(near(tint(0x321e2c))||near(tint(0xffffe5))))blink.push(j)
  }
  masks.set(geo,{rows:rows.some(a=>a.length)?rows:null,blink})
 }
 const undyed=palette(body.getObjectByName('幸運繩')?journal.state.dress||{}:{});
 actor.traverse(mesh=>mark(mesh,undyed));

 function traveller(parent,assets){
  const person=actor.clone(),pairs=new Map(),fabrics=[],lids=[];
  // An object clone still aliases all original materials and vertex buffers.
  // Copy only buffers that may be written by this avatar or the local wardrobe.
  const current=palette(journal.state.dress||{});
  function match(src,dst){
   pairs.set(src,dst);
   if(src===cape){
    assets.add(dst.material=src.material.clone());
    assets.add(dst.geometry=src.geometry.clone());
    dst.frustumCulled=false
   }else if(src.isMesh){
    mark(src,current);
    const mask=masks.get(src.geometry);
    if(mask&&(mask.rows||mask.blink.length)){
     assets.add(dst.geometry=src.geometry.clone());
     const attributes=dst.geometry.attributes;
     if(mask.rows)fabrics.push([attributes.color,mask.rows]);
     if(mask.blink.length){
      const pos=attributes.position;
      lids.push([pos,mask.blink,mask.blink.map(j=>pos.getY(j)-1.635)])
     }
    }
   }
   for(let i=0;i<src.children.length;i++)match(src.children[i],dst.children[i])
  }
  match(actor,person);
  person.position.set(0,0,0);person.rotation.set(0,0,0);person.scale.setScalar(1);
  person.visible=true;parent.add(person);
  const torso=pairs.get(body),mantle=pairs.get(cape);
  const limbsHere=limbs.map(({leg,knee,arm,s})=>({leg:pairs.get(leg),knee:pairs.get(knee),arm:pairs.get(arm),s}));
  const glasses=torso.getObjectByName('金絲眼鏡'),braids=torso.getObjectByName('幸運繩');
  const crown=pairs.get(sunCrown);
  const wings=torso.children.filter(w=>w.name==='晨曦星羽');
  let lastOutfit=-1,lastDye=-1,fabricMap,lastBlink=0;
  function dress(style){
   const outfit=valid(style.outfit,cloth.length),dye=valid(style.dye,hairColours.length);
   if(lastDye!==dye||lastOutfit!==outfit){
    const colours=palette({outfit,dye});
    for(const [attr,rows] of fabrics){
     for(let i=0;i<rows.length;i++){
      const c=colours[i];
      for(const j of rows[i])attr.setXYZ(j,c.r,c.g,c.b)
     }
     attr.needsUpdate=true
    }
    if(lastOutfit!==outfit){
     // Reuse a single personal fabric canvas even after repeated changes.
     if(outfit){
      if(!fabricMap){
       fabricMap=paint(512,512,ctx=>embroider(ctx,outfit));assets.add(fabricMap)
      }else{
       embroider(fabricMap.image.getContext('2d'),outfit);fabricMap.needsUpdate=true
      }
     }
     mantle.material.map=outfit?fabricMap:cloakMap
    }
    lastDye=dye;lastOutfit=outfit
   }
   mantle.visible=style.cape!==false;
   if(glasses)glasses.visible=style.specs===true;
   if(braids)braids.visible=style.twin===true;
   if(crown)crown.visible=style.crown===true;
   for(const w of wings)w.visible=style.wings===true
  }
  function animate(t,stride,run,wave,air,seated){
   const step=Math.sin(stride)*run*(1-air),beat=Math.sin(9.7*t);
   torso.position.set(0,.043*Math.abs(step)+.012*Math.sin(t*2.7)+wave*(.011+.017*beat),0);
   torso.rotation.set(.038*run-.097*air,-step*.087+.084*wave,.054*wave-.019*step);
   for(const {s,arm,leg} of limbsHere){
    leg.rotation.set(step*.69*s+air*(s<0?.43:-.62),0,s*air*.067);
    const signal=s<0?wave:0;
    arm.rotation.set(
     (.055-step*.51*s+s*air*.27)*(1-signal)-signal*.635,
     -signal*.343,s*air*.94*(1-signal)+signal*(-2.16+.328*beat),'XZY'
    )
   }
   benchPose(torso,limbsHere,t,seated);
   const shut=Math.max(0,1-Math.abs(t%3.847-1.917)*9.43);
   if(shut!==lastBlink){
    for(const [p,ids,y] of lids){
     for(let j=0;j<ids.length;j++)p.setY(ids[j],1.635+y[j]*(1-.952*shut));
     p.needsUpdate=true
    }
    lastBlink=shut
   }
   for(const w of wings){
    if(!w.visible)continue;
    const s=Math.sign(w.position.x);
    w.rotation.set(0,-s*(.32+.2*Math.cos(3*t)+run*.36),s*.1*Math.cos(3*t+.7))
   }
   if(!mantle.visible)return;
   const pos=mantle.geometry.attributes.position;
   for(let j=0;j<=14;j++)for(let i=0;i<=18;i++){
    const v=j/14,u=i/9-1;
    const z=.244+.052*Math.cos(u*12+v*.8+t*1.1)+v*v*(.19+run*.275+air*.196+.047*Math.sin(t*3.7+u*4))-.183*u*u;
    pos.setXYZ(j*19+i,u*(.272+.133*v)+Math.sin(t*3.1+v)*v*.044,1.409-v*(1.126-.093*u*u-.076*run-.139*air),z)
   }
   pos.needsUpdate=true;mantle.geometry.computeVertexNormals()
  }
  return {person,dress,animate}
 }

 function companion(parent){
  // Use the original articulated cat, including its skinned tail. Each builder
  // call owns its materials, merged geometry, skeleton and three coat textures.
  const model=buildElixirCat(parent),assets=new Set(),robes=[];
  model.root.traverse(obj=>{
   if(!obj.isMesh)return;
   assets.add(obj.geometry);assets.add(obj.material);
   if(obj.skeleton)assets.add(obj.skeleton);
   if(obj.material.map){
    robes.push(obj.material);assets.add(obj.material.map)
   }
  });
  let worn=0;
  return {
   root:model.root,animate:model.animate,
   wear(index){
    if(worn===index)return;
    model.setCoat(index);worn=index;
    for(const m of robes)if(m.map)assets.add(m.map)
   },
   dispose(){
    model.root.removeFromParent();
    for(const item of assets)item.dispose();
    assets.clear()
   }
  }
 }

 function lantern(parent,assets){
  // Leave the local follower's point light at home. The sprite and firefly
  // halo carry the same colour without recompiling shaders per visitor.
  const obj=lampFollower.obj.clone();
  for(const child of obj.children.slice())if(child.isLight)child.removeFromParent();
  const halo=obj.children.find(c=>c.isSprite),flickers=obj.getObjectByName('小燈芯');
  if(halo)assets.add(halo.material=halo.material.clone());
  parent.add(obj);
  return {
   obj,pose(t,cat,wave){
    obj.position.set(-.904-(cat?0:.146*wave),(cat?1.091:1.59+.153*wave)+.156*Math.cos(t*2.94),-.312);
    obj.rotation.set(.08*Math.sin(t*2),.64*t,.132*Math.cos(t*2.58));
    if(flickers){
     flickers.rotation.y=-t*1.45;
     flickers.position.y=.132*Math.cos(t*2.464)
    }
    if(halo)halo.material.opacity=.67+.13*Math.sin(t*5.81)
   }
  }
 }
 return function makePartyAvatar(){
  const root=new T.Group(),assets=new Set(),shadow=contact.clone();
  root.name='同行旅人';root.add(shadow);
  assets.add(shadow.material=contact.material.clone());
  shadow.position.set(0,.043,0);shadow.visible=true;
  let human,cat,lamp,dead=false,elapsed=0,phase=0,wave=0,idle=0,offset;
  function update(state,dt,t){
   if(dead||!state)return;
   const seconds=Number.isFinite(dt)?clamp(dt,0,.12):0;
   const style=state.style||{},coat=valid(state.cat,4),run=bounded(state.run);
   const jump=Number.isFinite(state.jump)?clamp(state.jump,0,1.1):0,air=Math.sqrt(jump/1.1);
   // The whole root follows the jump, except its footprint on the local floor.
   shadow.position.y=.043-jump;
   shadow.scale.setScalar(1-.21*air);
   shadow.material.opacity=1-.42*air;
   // Give each visitor their own idle and blink phase.
   if(offset===undefined){
    const name=typeof state.name==='string'?state.name:'';
    let n=0;
    for(let j=0;j<Math.min(48,name.length);j++)n=(n*31+name.charCodeAt(j))>>>0;
    offset=(n%1999)*.003
   }
   elapsed=Number.isFinite(t)?t:elapsed+seconds;
   const clock=elapsed+offset;
   phase+=seconds*run*12.6;
   wave+=(bounded(state.wave)-wave)*(1-Math.exp(-seconds*15));
   if(coat){
    if(human)human.person.visible=false;
    if(!cat)cat=companion(root);
    idle=0;cat.root.visible=true;cat.wear(coat-1);
    cat.animate(clock,phase,run,wave,air)
   }else{
    if(cat){
     cat.root.visible=false;idle+=seconds;
     if(idle>24){cat.dispose();cat=null}
    }
    if(!human)human=traveller(root,assets);
    human.person.visible=true;human.dress(style);human.animate(clock,phase,run,wave,air,state.seated)
   }
   if(style.lamp===true){
    if(!lamp)lamp=lantern(root,assets);
    lamp.obj.visible=true;lamp.pose(clock,coat,wave)
   }else if(lamp)lamp.obj.visible=false
  }
  function dispose(){
   if(dead)return;
   dead=true;root.removeFromParent();
   cat?.dispose();
   human?.person.removeFromParent();lamp?.obj.removeFromParent();shadow.removeFromParent();
   for(const item of assets)item.dispose();
   assets.clear();human=cat=lamp=null
  }
  return {root,update,dispose}
 }
})();

