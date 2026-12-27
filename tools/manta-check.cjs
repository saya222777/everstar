// Test the actual cave from a clean save, including physical and touch actions.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const live=process.argv.includes('--live'),site=live?'https://saya222777.github.io/everstar/':'https://cave.test/';
const out=path.join(__dirname,'../checks/manta',live?'live':'local');
fs.mkdirSync(out,{recursive:true});
async function check(browser,phone){
 const label=phone?'touch':'desktop',viewport=phone?{width:390,height:844}:{width:1440,height:864};
 const p=await browser.newPage({viewport,offline:!live,isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))});
 if(!live)await p.route(/^https?:/,r=>r.request().url()===site?r.fulfill({
  contentType:'text/html; charset=utf-8',path:path.join(__dirname,'../checks/pages/index.html')
 }):r.abort());
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 const interact=()=>phone?p.tap('#touchInteract'):p.keyboard.press('e');
 const save=async(name,delta)=>{
  const data=await p.evaluate(dt=>{
   const mesh=active.root.getObjectByName('晶潮鰩');
   const spar=mesh.skeleton.getBoneByName('Wing.L.4'),angles=[];
   while(dt>1/30){time+=1/30;tickZone(1/30);dt-=1/30;angles.push(spar.rotation.z)}
   frame(last+dt*1000);
   const v=V(),pos=mesh.geometry.attributes.position;
   let bottom=Infinity,apex=-Infinity;
   for(let i=0;i<pos.count;i+=5){
    mesh.applyBoneTransform(i,v.fromBufferAttribute(pos,i)).applyMatrix4(mesh.matrixWorld);
    bottom=Math.min(v.y,bottom);apex=Math.max(v.y,apex)
   }
   const gl=renderer.getContext();
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR||!renderer.info.render.calls)throw Error('WebGL error');
   return {jpg:canvas.toDataURL('image/jpeg',.94).split(',')[1],bottom,apex,
    action:nearby()?.label(),z:mesh.skeleton.getBoneByName('Keel').getWorldPosition(V()).z,
    bend:[Math.min(...angles),Math.max(...angles)],stamp:journal.stamps.cave}
  },delta);
  const {jpg,...stats}=data;
  fs.writeFileSync(path.join(out,label+'-'+name+'.jpg'),Buffer.from(jpg,'base64'));
  assert(stats.bottom>.2&&stats.apex<15,JSON.stringify(stats));
  return stats
 };
 try{
  await p.goto(site+'#visit=cave&view=manta',{timeout:90000});
  assert.deepEqual(errors,[]);
  await p.waitForFunction(()=>!!active.root.getObjectByName('晶潮鰩')?.material.map?.image?.width,null,{polling:100,timeout:35000});
  const info=await p.evaluate(()=>{
   frame(last+25);
   const mesh=active.root.getObjectByName('晶潮鰩');
   if(active.id!=='cave'||!first||blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34))throw Error('Bad lyre viewpoint');
   return [mesh.skeleton.bones.length,mesh.geometry.index.count/3,mesh.material.map.image.width]
  });
  assert(info[0]>45&&info[2]===(phone?1024:2048),JSON.stringify(info));
  const far=await save('cruise',.83);
  assert.match(far.action,/撥動潮汐琴/);
  await interact();const nod=await save('bow',2.06);
  const near=await save('hello',2.08);
  assert(near.stamp&&near.action==='放飛晶潮鰩'&&near.z>-11.2,JSON.stringify(near));
  const wings=await save('wings',1.36);
  const bend=[...nod.bend,...near.bend,...wings.bend];
  assert(Math.max(...bend)-Math.min(...bend)>.18,JSON.stringify(bend));
  await interact();const away=await save('away',5.15);
  assert.match(away.action,/撥動潮汐琴/);assert(away.z<near.z-.6);
  assert.deepEqual(errors,[]);console.log(label,info,'summon, greeting, release passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const phone of [false,true])await check(browser,phone)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
