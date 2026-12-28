'use strict';
// Serve the source tree over HTTP. node tools/companion-jade-check.cjs [url]
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-jade');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,phone){
 const tag=phone?'touch':'desktop',errors=[];
 const page=await browser.newPage({isMobile:phone,hasTouch:phone,
  viewport:phone?{width:390,height:844}:{width:1216,height:760}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('original Chengxiao')){errors.push(m.text());console.error(m.text().slice(0,800))}});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 const snap=async label=>{
  const jpg=await page.evaluate(()=>{renderer.render(scene,camera);return canvas.toDataURL('image/jpeg',.91).split(',')[1]});
  fs.writeFileSync(path.join(out,tag+'-'+label+'.jpg'),Buffer.from(jpg,'base64'))
 };
 const press=async()=>phone&&await page.locator('#touchInteract').count()?page.tap('#touchInteract'):page.keyboard.press('e');
 try{
  await page.goto(base+'#visit=jade&view=dragon',{timeout:90000});
  assert.deepEqual(errors,[]);
  await page.evaluate(()=>frame(last+32));
  await page.waitForFunction(()=>scene.getObjectByName('Companion:Chengxiao')?.userData.ready,null,{timeout:24000});
  const stats=await page.evaluate(()=>{
   function verify(ok,why){if(!ok)throw Error(why)}
   function draw(){frame(last+32)}
   draw();
   const model=scene.getObjectByName('Companion:Chengxiao'),root=model.parent;
   const skin=model.getObjectByProperty('isSkinnedMesh',true);
   const bones=skin.skeleton.bones,find=name=>bones.find(b=>b.userData.joint===name);
   const spine=bones.filter(b=>b.userData.joint.startsWith('潮脊.'));
   verify(spine.length===45&&find('月明珠')&&find('雲鬃'),'Incomplete skeleton');
   verify(skin.material.map&&!root.getObjectByName('澄霄・潮生').visible,'Wrong skin');
   const seat=root.getObjectByName('澄霄・雲鞍'),star=model.getObjectByName('落星');
   verify(active.id==='jade'&&first&&star&&!star.visible,'Unexpected landing');
   const ends=['L','R'].map(id=>find('流金鬚.'+id+'.11'));
   const tips=ends.map(o=>o.position.clone());
   // Compare the animated skin, not just the pivots: an offset claw or a
   // one-sided rotation can still break the silhouette with matching roots.
   function pair(a,b){
    const left=find(a),right=find(b);
    verify(left&&right&&left.parent===right.parent,'Different anchors for '+a);
    const i=spine.indexOf(left.parent),sides=[left,right].map(j=>bones.indexOf(j));
    const layers=[];
    model.traverse(mesh=>{
     if(!mesh.isSkinnedMesh)return;
     const {skinIndex,skinWeight}=mesh.geometry.attributes;
     const verts=[[],[]];
     for(let j=0;j<skinIndex.count;j++){
      const k=sides.indexOf(skinIndex.getX(j));
      if(k>=0&&skinWeight.getX(j)>0)verts[k].push(j)
     }
     if(verts[0].length||verts[1].length){
      verify(verts[0].length===verts[1].length,'Unpaired vertices on '+a);
      layers.push({mesh,verts})
     }
    });
    verify(i>0&&layers.length===2,'Missing paw or claws: '+a);
    return ()=>{
     const mid=spine[i].getWorldPosition(V());
     const normal=spine[i+1].getWorldPosition(V()).sub(spine[i-1].getWorldPosition(V())).cross(up).normalize();
     const reflect=v=>v.addScaledVector(normal,-2*(normal.dot(v)-normal.dot(mid)));
     let err=reflect(left.getWorldPosition(V())).distanceTo(right.getWorldPosition(V()));
     for(const layer of layers){
      const {mesh,verts}=layer;
      const [l,r]=verts.map(side=>side.map(j=>mesh.getVertexPosition(j,V()).applyMatrix4(mesh.matrixWorld)));
      l.forEach(reflect);
      // Ring winding is reversed. Match once, then track each pair on turns.
      layer.map??=l.map(p=>r.findIndex(q=>p.distanceToSquared(q)<1e-9));
      for(let j=0;j<l.length;j++)err=Math.max(err,l[j].distanceTo(r[layer.map[j]]||mid))
     }
     verify(err<.00005,a+' mirror error '+err);
     return err
    }
   }
   const paws=[pair('捧珠','前爪'),pair('後爪.R','後爪.L')];
   function near(key){
    const a=active.events.find(e=>e[key]);
    go(['',a.x,a.z+(key==='dragon'?.91:1.72),0,-.149],true);draw();
    verify(nearby()===a,'Unreachable '+key)
   }
   function check(){
    for(const test of paws)test();
    const gl=renderer.getContext();
    verify(!gl.isContextLost()&&gl.getError()===0,'WebGL error');
    const p=V();
    for(let i=0;i<45;i++){
     const v=spine[i].position;
     if(i)verify(Math.abs(v.distanceTo(spine[i-1].position)*model.scale.x-1)<.055,'Stretched segment '+i)
    }
    model.traverse(o=>{
     if(!o.isSkinnedMesh)return;
     for(let i=0;i<o.geometry.attributes.position.count;i+=23){
      o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);
      verify(Number.isFinite(p.lengthSq())&&p.length()<90,'Invalid vertex at '+i)
     }
    })
   }
   check();
   window.jadeQA={model,root,draw,near,check,verify,spine,tips,ends,star,seat,find,paws};
   return {bones:bones.length,scale:model.scale.x}
  });
  console.log(tag,stats);
  await snap('welcome');
  const walked=await page.evaluate(()=>{
   const {verify,draw}=jadeQA;
   verify(!blocked(player.x,player.z,player.y+.42,.34),'Blocked entrance');
   const start=player.clone();
   stop();keys.add('KeyW');
   for(let i=0;i<240&&!nearby()?.dragon;i++)step(1/60);
   stop();draw();verify(nearby()?.dragon,'Could not walk from landing to shrine');
   return Math.round(start.distanceTo(player)*100)/100
  });
  console.log(tag,'walked to the shrine',walked);
  await page.evaluate(()=>jadeQA.near('petDragon'));await press();
  await page.evaluate(()=>{
   const {verify,star,ends,tips,draw}=jadeQA;
   go(['',...active.viewpoints.dragon],true);active.elapsed+=1.31;draw();
   verify(star.visible&&ends.every((b,i)=>b.position.distanceTo(tips[i])>.004),'Stroking did not animate the dragon')
  });
  await snap('star');
  await page.evaluate(()=>{
   const {verify,star,draw,near}=jadeQA;
   active.elapsed+=4.85;draw();verify(!star.visible,'Star never faded');
   near('dragon');interact();verify(!riding,'Skipped offerings');
   for(const id of ['jade/dew','jade/spore','jade/bloom'])journal.state[id]=true;
   draw()
  });
  await press();
  for(const age of [1,6,10,15,20,28,34,38,43,47]){
   await page.evaluate(age=>{
    const {draw,check,verify,seat}=jadeQA;
    verify(riding?.title==='乘龍入月','Could not board');
    first=false;riding.age=age;active.elapsed=age+6;draw();check();
    const {find,spine}=jadeQA;
    const pearl=find('月明珠').getWorldPosition(V());
    if(age>2&&age<46)verify(pearl.distanceTo(spine[8].getWorldPosition(V()))>3.2,'Pearl hidden under chest');
    verify(seat.visible&&seat.position.distanceTo(spine[7].getWorldPosition(V()))<2.04,'Saddle detached');
    verify(actor.visible&&!contact.visible,'Missing rider');
    verify(actor.localToWorld(V(0,.60,0)).distanceTo(seat.getWorldPosition(V()))<.002,'Detached rider');
    verify(actor.quaternion.angleTo(seat.quaternion)<.001,'Wrong seat orientation')
   },age);
   await snap('ride-'+age)
  }
  await page.evaluate(()=>{first=true;riding.age=25;jadeQA.draw();jadeQA.verify(!actor.visible,'First-person obstruction')});
  await snap('first');
  await page.evaluate(()=>{
   const {verify,draw,root}=jadeQA;
   const origin=riding.origin.clone();
   first=false;riding.age=riding.duration;draw();
   verify(!riding&&!jadeQA.seat.visible&&player.distanceTo(origin)<.01&&courtDragon.activeFriend(),'Bad dismount');
   home();draw();time+=.69;draw();
   verify(root.visible&&root.scale.x>.099&&root.scale.x<.103,'Missing familiar');
   for(const test of jadeQA.paws)test()
  });
  await snap('familiar');
  await page.evaluate(()=>{
   const {verify,draw,root}=jadeQA;
   courtDragon.toggle();draw();verify(!root.visible,'Could not recall tiny dragon');
   courtDragon.toggle();draw();verify(root.visible,'Could not call tiny dragon')
  });
  assert.deepEqual(errors,[]);
  console.log(tag,'passed')
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await visit(browser,phone)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
