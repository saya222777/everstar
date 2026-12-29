'use strict';
// node tools/companion-ember-check.cjs [source or Pages URL] [--desktop|--touch|--fallback]
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-ember');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,mode){
 const touch=mode==='touch',fallback=mode==='fallback',errors=[],hits=[];
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1200,height:750},isMobile:touch,hasTouch:touch});
 const asset=/\/Ember\.glb(?:\?|$)/;
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 page.on('console',m=>{if(/shader error|failed to compile|webgl.*invalid/i.test(m.text()))errors.push(m.text())});
 page.on('request',r=>{if(asset.test(r.url()))hits.push(r.url())});
 // Hold the first real response until the loading state has been observed.
 let release;
 if(mode==='desktop'){
  const pending=new Promise(resolve=>{release=resolve});
  await page.route(asset,async r=>{await pending;await r.continue()})
 }
 if(fallback)await page.route(asset,r=>r.abort());
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 const shoot=async label=>{
  if(touch&&['ore','wave','smith','strike'].includes(label)){
   await page.screenshot({path:path.join(out,'hud-touch-'+label+'.jpg'),type:'jpeg',quality:90})
  }
  const jpg=await page.evaluate(()=>{
   renderer.render(scene,camera);
   return canvas.toDataURL('image/jpeg',.93).split(',')[1]
  });
  fs.writeFileSync(path.join(out,mode+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 const state=async(expected,action)=>{
  const s=await page.evaluate(()=>{
   const keys=['ore','flame','forged'].map(k=>'forge/'+k);
   const flags=data=>keys.map(k=>Number(!!data[k])).join('');
   const label=nearby()?.label;
   return {active:active.id,first,blocked:blocked(player.x,player.z,player.y+.42,.34),
    label:typeof label==='function'?label():label,
    flags:flags(journal.state),saved:flags(JSON.parse(localStorage.getItem(journalKey)).state)}
  });
  assert.equal(s.active,'forge');assert(s.first&&!s.blocked,'Viewpoint inside an obstacle');
  assert.equal(s.flags,expected);assert.equal(s.saved,expected);
  assert.match(s.label,action)
 };
 const move=async(key,returning=false)=>page.evaluate(({key,returning})=>{
  const view=active.viewpoints[key];
  if(returning){transfer('dungeon');transfer('forge',view)}
  else if(key!=='ore')go(['',...view],true);
  // Give the sprites a moment to face the new position.
  for(let j=0;j<23;j++){time+=1/30;tickZone(1/30)}
  frame(last+31)
 },{key,returning});
 const advance=async(seconds,label)=>{
  await page.evaluate(seconds=>{
   const n=Math.ceil(seconds*30);
   for(let j=0;j<n;j++){
    time+=1/30;tickZone(1/30);
    if(window.emberCheck)window.emberCheck.sample()
   }
   frame(last+23)
  },seconds);
  if(label)await shoot(label)
 };
 try{
  const target=new URL(base);target.hash='visit=forge&view=ore';
  await page.goto(target.href,{timeout:120000});
  if(release){
   await page.waitForFunction(()=>active.root.getObjectsByProperty('name','Companion star').length===3);
   const initial=await page.evaluate(()=>{
    const props=active.root.getObjectsByProperty('name','Companion:Ember');
    let legacy=0;
    active.root.traverseVisible(o=>{if(o.isGroup&&['星屑精靈','爐火精靈'].includes(o.name))legacy++});
    const stars=props.map(p=>p.getObjectByName('Companion star'));
    return {ready:props.filter(o=>o.userData.ready).length,legacy,
     markers:stars.filter(s=>s.visible&&s.getWorldPosition(V()).y>1).length,
     textures:new Set(stars.map(s=>s.material.map)).size}
   });
   await move('ore');await shoot('waiting');
   release();
   console.log('Model request pending',initial);
   assert.deepEqual(initial,{ready:0,legacy:0,markers:3,textures:1});
   await state('000',/收集星鐵/)
  }
  const taps=touch&&await page.locator('#touchInteract').count()>0;
  if(touch&&!taps){
   assert(await page.locator('script[src="src/play.js"]').count(),'Missing Pages touch controls');
   console.log('Local source uses keyboard in portrait. Run against Pages to test touch controls.')
  }
  const interact=()=>taps?page.tap('#touchInteract'):page.keyboard.press('e');
  if(fallback)await page.waitForFunction(()=>['星屑精靈','爐火精靈'].every(name=>active.root.getObjectByName(name)?.visible));
  else await page.waitForFunction(()=>{
   const roots=active.root.getObjectsByProperty('name','Companion:Ember');
   return roots.length===3&&roots.every(r=>r.userData.ready)
  },null,{timeout:40000});
  await move('ore');
  const info=await page.evaluate(fallback=>{
   const roots=active.root.getObjectsByProperty('name','Companion:Ember');
   if(active.root.getObjectByName('Companion star'))throw Error('Loading marker still present');
   const visible=[];active.root.traverseVisible(o=>visible.push(o));
   const old=visible.filter(o=>o.isGroup&&['星屑精靈','爐火精靈'].includes(o.name));
   const ready=roots.filter(r=>r.userData.ready);
   if(fallback)return {ready:ready.length,legacy:old.length};
   const parts=roots.map(r=>r.getObjectsByProperty('isSkinnedMesh',true).filter(m=>visible.includes(m)));
   const main=parts.map(group=>group.find(m=>m.name==='EmberBody'));
   const obs=main.map(m=>m.skeleton);
   const props=parts.map((group,i)=>({
    x:roots[i].getWorldPosition(V()).x,
    prop:group.filter(m=>/^(Ore|Hammer)Prop$/.test(m.name)).map(m=>m.name).join(',')
   })).sort((a,b)=>a.x-b.x).map(v=>v.prop);
   const crowns=parts.map(g=>g.find(o=>o.name==='FireCrown'));
   const joint=(o,name)=>o.skeleton.bones.find(b=>(b.userData.joint||b.name)===name);
   // Measure real skinned points in body space. Bobbing or looking at
   // the camera alone must not pass a flame, hand or prop motion test.
   const probes=[];
   function probe(name,mesh,ids){
    const origin=joint(mesh,'Body'),box=new T.Box3(),inv=new T.Matrix4();
    if(!ids.length||!origin)throw Error('No '+name+' probe on '+mesh.name);
    const point=V(),sum=V(),world=V();
    probes.push({name,box,sample(){
     inv.copy(origin.matrixWorld).invert();sum.setScalar(0);
     for(const i of ids)sum.add(mesh.getVertexPosition(i,point));
     world.copy(sum).multiplyScalar(1/ids.length).applyMatrix4(mesh.matrixWorld);
     box.expandByPoint(world.applyMatrix4(inv))
    }})
   }
   function weighted(mesh,bone){
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const id=mesh.skeleton.bones.indexOf(joint(mesh,bone)),ids=[];
    for(let p=0;p<position.count;p++)for(let c=0;c<4;c++){
     if(skinIndex.getComponent(p,c)===id&&skinWeight.getComponent(p,c)>.37){ids.push(p);break}
    }
    return ids.filter((p,i)=>i%Math.ceil(ids.length/28)===0)
   }
   parts.forEach((group,i)=>{
    const crown=crowns[i];
    probe('flame'+i,crown,weighted(crown,'FlameTip'));
    if(!group.some(m=>m.name.endsWith('Prop'))){
     const hands=group.find(m=>m.name==='Hands');
     for(const bone of ['HandL','HandR'])probe(bone,hands,weighted(hands,bone))
    }
    for(const mesh of group.filter(o=>/^(Ore|Hammer)Prop$/.test(o.name))){
     const attr=mesh.geometry.attributes.position;
     const top=Math.max(...Array.from({length:attr.count},(_,j)=>attr.getY(j)));
     probe(mesh.name,mesh,Array.from({length:attr.count},(_,j)=>j).filter(j=>attr.getY(j)>top-.035))
    }
   });
   window.emberCheck={
    sample(){
     for(const root of roots){root.parent.updateWorldMatrix(true,false);root.updateMatrixWorld(true)}
     for(const p of probes)p.sample()
    },
    read(){return Object.fromEntries(probes.map(({name,box})=>[name,box.getSize(V()).length()]))}
   };
   return {ready:ready.length,legacy:old.length,texture:main[0].material.map.image.width,
    shared:main.every(o=>o.material.map===main[0].material.map),
    distinct:new Set(obs).size===3&&new Set(main.map(m=>joint(m,'Body'))).size===3,
    props,rigged:main.every(m=>['HandL','HandR','Body','FlameMid','FlameTip'].every(name=>joint(m,name)))}
  },fallback);
  console.log(mode,taps?'touch controls':'keyboard',info);
  if(fallback)assert.deepEqual(info,{ready:0,legacy:3});
  else{
   assert(info.ready===3&&info.legacy===0&&info.texture>=512&&info.shared&&info.distinct&&info.rigged);
   assert.deepEqual(info.props,['OreProp','HammerProp',''])
  }
  assert.deepEqual(errors,[]);
  await state('000',/收集星鐵/);await shoot('ore');
  await interact();await advance(.42,'offer');await state('100',/星屑精靈/);
  await move('bellows');await state('100',/風箱/);await shoot('bellows');
  await interact();await advance(.64,'wave');await state('110',/鼓一次風/);
  await move('smith');await state('110',/鍛造星火提燈/);await shoot('smith');
  await interact();await advance(.39,'strike');await state('111',/鍛造中/);
  await advance(2.59,'spark');await state('111',/再看一次/);
  await advance(3);
  if(!fallback){
   const motion=await page.evaluate(()=>window.emberCheck.read());
   console.log(mode,motion);
   assert.equal(Object.keys(motion).length,7);
   assert(Math.max(motion.HandL,motion.HandR)>.03,'No waving hand');
   for(const [part,d] of Object.entries(motion))if(!part.startsWith('Hand'))assert(Number.isFinite(d)&&d>.008,part+' did not move')
  }
  await move('ore',true);await state('111',/星屑精靈/);
  await move('bellows');await state('111',/鼓一次風/);
  await move('smith');await state('111',/再看一次/);
  await interact();await advance(.37,'return');await state('111',/鍛造中/);
  assert.equal(hits.length,1,'Three sprites should share one model request across revisits');
  assert.deepEqual(errors,[]);console.log(mode,'passed')
 }finally{release?.();await page.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const modes=['desktop','touch','fallback'],selected=modes.filter(m=>process.argv.includes('--'+m));
 try{for(const mode of selected.length?selected:modes)await visit(browser,mode)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
