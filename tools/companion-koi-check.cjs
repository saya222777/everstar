'use strict';
// Exercise the deployed build over HTTP, including the /everstar/ path prefix.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'http://127.0.0.1:8395/everstar/';
const out=path.resolve(__dirname,'../checks/companion-koi');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const mode of ['desktop','phone','fallback']){
   const phone=mode==='phone',fallback=mode==='fallback';
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1160,height:720},hasTouch:phone,isMobile:phone});
   const errors=[],warnings=[],requests=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{
    if(m.type()==='error'&&/THREE|WebGL/.test(m.text()))errors.push(m.text());
    if(m.type()==='warning'&&/Keeping the original/.test(m.text()))warnings.push(m.text())
   });
   p.on('request',r=>{if(r.url().includes('.glb'))requests.push(r.url())});
   // The GLB request follows a dynamic import, which can finish after
   // the first frame. Wait for its failure before checking fallback state.
   const failed=fallback&&p.waitForEvent('console',{predicate:m=>m.type()==='warning'&&m.text().includes('original CloudKoi'),timeout:90000});
   if(fallback)await p.route('**/CloudKoi.glb*',r=>r.abort());
   await p.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
   });
   await p.goto(base+'#visit=village&view=koi',{timeout:90000});
   await p.waitForFunction(()=>active?.id==='village'&&active.root.getObjectByName('Companion:CloudKoi'));
   if(fallback)await failed;
   else await p.waitForFunction(()=>active.root.getObjectsByProperty('name','Companion:CloudKoi').every(g=>g.userData.ready),null,{timeout:30000});
   const draw=async(dt,shot)=> {
    const state=await p.evaluate(dt=>{
     for(let k=0;k<dt;k++){time+=.05;tickZone(.05)}
     frame(last+30);
     const leader=active.root.getObjectByName('雲錦鯉');
     const list=active.root.getObjectsByProperty('name','Companion:CloudKoi');
     const sk=list.map(o=>o.getObjectByProperty('isSkinnedMesh',true)).filter(Boolean);
     return {jpg:canvas.toDataURL('image/jpeg',.925).split(',')[1],view:first,stamp:journal.stamps.village,action:nearby()?.label,
      old:leader.getObjectByName('潮鈴舊影').visible,ready:sk.length,
      leader:leader.position.toArray(),visible:list.filter(g=>g.parent.visible).length,
      skeletons:new Set(sk.map(o=>o.skeleton)).size,geometry:new Set(sk.map(o=>o.geometry)).size,
      calls:renderer.info.render.calls,tris:renderer.info.render.triangles,
      blocked:blocked(player.x,player.z,player.y+.42,.34)}
    },dt);
    fs.writeFileSync(path.join(out,mode+'-'+shot+'.jpg'),Buffer.from(state.jpg,'base64'));delete state.jpg;
    return state
   };
   const a=await draw(5,'start');
   console.log(mode,'arrival',a);
   assert(a.view&&!a.blocked&&a.visible===1&&a.old===fallback);
   assert.match(a.action,/雲錦鯉/);
   if(!fallback)assert(a.ready===4&&a.skeletons===4&&a.geometry===1);
   if(phone)await p.locator('#touchInteract').tap();else await p.keyboard.press('e');
   const b=await draw(33,'summoned');
   assert.equal(b.visible,4);assert.equal(b.stamp,'錦鱗潮印');
   if(!fallback){
    await draw(49,'sweep');
    // The front half used to rotate almost as a rigid block. Measure
    // bending relative to the head, independent of the school's orbit.
    const curves=await p.evaluate(()=>{
     const school=active.root.getObjectsByProperty('name','Companion:CloudKoi').map(o=>{
      const spine=o.getObjectByProperty('isSkinnedMesh',true).skeleton.bones.filter(b=>b.userData.joint.startsWith('Swim.'));
      return {spine,min:1,max:-1,tip:0,jump:0,last:null}
     });
     const q=new T.Quaternion(),head=new T.Quaternion(),middle=new T.Quaternion();
     for(let k=0;k<120;k++){
      time+=.05;tickZone(.05);
      for(const f of school){
       const s=f.spine;
       if(s.length!==11)throw Error('Missing swim joint');
       s[0].getWorldQuaternion(head);
       q.copy(head).invert().multiply(s[5].getWorldQuaternion(middle));
       const y=q.w<0?-q.y:q.y;
       f.min=Math.min(f.min,y);f.max=Math.max(f.max,y);
       s[10].getWorldQuaternion(q);
       f.tip=Math.max(f.tip,q.angleTo(head));
       if(f.last)f.jump=Math.max(f.jump,q.angleTo(f.last));
       f.last=q.clone()
      }
     }
     return school.map(f=>({span:f.max-f.min,bend:f.tip,jump:f.jump}))
    });
    console.log(mode,'body wave',curves);
    assert(curves.length===4&&curves.every(c=>c.span>.22&&c.bend>.55&&c.jump<.32));
    assert.equal((await draw(90,'return')).visible,1);
    await p.evaluate(()=>{transfer('campus');frame(last+20);transfer('village',zones.get('village').viewpoints.koi)});
    assert.equal((await draw(7,'again')).ready,4)
   }
   assert.equal(requests.filter(r=>r.includes('CloudKoi')).length,1);
   assert(!requests.some(r=>/WarmHart|DewMoth|Chengxiao/.test(r)));
   assert.equal(warnings.length>0,fallback);assert.deepEqual(errors,[]);
   console.log(mode,'OK',b.calls,b.tris);await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
