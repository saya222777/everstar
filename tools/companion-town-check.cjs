'use strict';
// Serve the project or Pages directory over HTTP and pass its URL, including
// any /everstar/ prefix. Use an isolated context and do not join a party.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const site=process.argv[2]||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/companion-town');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const mode of ['desktop','phone','fallback']){
   const phone=mode==='phone',fallback=mode==='fallback';
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1064,height:680},isMobile:phone,hasTouch:phone});
   const errors=[],warnings=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,365))});
   p.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Keeping the original'))warnings.push(m.text())});
   if(fallback)await p.route(/\/(NightDragon|Button|Yuzu)\.glb\b/,r=>r.abort());
   await p.addInitScript(()=>{
    const loop=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:loop(fn);
    localStorage.setItem('evenstar.expedition.3',JSON.stringify({state:{'campus/courier':2},stamps:{},visited:{}}))
   });
   await p.goto(site+'#visit=campus&view=nightdragon',{timeout:180000});
   const save=async key=>{
    if(fallback)return;
    const jpg=await p.evaluate(()=>{renderer.render(scene,camera);return canvas.toDataURL('image/jpeg',.91).split(',')[1]});
    fs.writeFileSync(path.join(out,key+(phone?'-phone':'')+'.jpg'),Buffer.from(jpg,'base64'))
   };
   for(const [id,name,legacy,target] of [
    ['campus','NightDragon','星鼻尖','鼻尖'],
    ['dorm','Button','紅胸信差','知更鳥'],
    ['feast','Button','紅胸信差','司康'],
    ['village','Yuzu','貓船長・柚子','花燈號']
   ]){
    const key=id+'-'+name;
    if(id!=='campus')await p.evaluate(([id,name])=>{first=true;transfer(id,zones.get(id).viewpoints[name.toLowerCase()])},[id,name]);
    if(fallback)await p.waitForFunction(key=>active.root.getObjectByName(key)?.visible,legacy);
    else await p.waitForFunction(name=>active.root.getObjectByName('Companion:'+name)?.userData.ready,name,{timeout:60000});
    const row=await p.evaluate(([name,legacy])=>{
     const pet=active.root.getObjectByName('Companion:'+name);
     for(let j=0;j<44;j++){time+=.05;tickZone(.05)}
     frame(last+30);
     const event=nearby(),textures=[];
     pet.traverse(o=>{if(o.isMesh&&o.material.map)textures.push(o.material.map.image.width)});
     return {zone:active.id,first,ready:pet.userData.ready,
      hasLegacy:active.root.getObjectByName(legacy)?.visible,textures,
      label:typeof event?.label==='function'?event.label():event?.label,
      blocked:blocked(player.x,player.z,player.y+.42,.34)}
    },[name,legacy]);
    assert.ok(row.first&&row.zone===id&&!row.blocked&&row.label?.includes(target),key+JSON.stringify(row));
    assert.equal(row.ready,!fallback);assert.equal(row.hasLegacy,fallback);
    if(!fallback)assert.ok(row.textures.some(width=>width>=1024),key+' missing atlas');
    await save(key);
    if(id==='campus'){
     const result=await p.evaluate(()=>{
      nearby().run();
      for(let j=0;j<16;j++){time+=.05;tickZone(.05)}
      const obj=active.root.getObjectByName('星墨');
      return [journal.state['campus/courier'],obj.visible,obj.position.y]
     });
     assert.equal(result[0],3);assert.equal(result[1],true);assert.ok(result[2]>1.15&&result[2]<2.15);
     await save('sneeze');
     assert.equal(await p.evaluate(()=>{
      for(let j=0;j<60;j++){time+=.05;tickZone(.05)}
      return active.root.getObjectByName('星墨').visible
     }),false)
    }
    if(name==='Button'){
     assert.equal(await p.evaluate(id=>{
      nearby().run();
      const dialog=document.querySelector('#teaPost[open]');
      const heading=dialog.querySelector('h2').textContent;
      dialog.querySelector('[data-tea="'+(id==='dorm'?'later':'berry')+'"]').click();
      if(id==='feast'){
       dialog.querySelector('[data-tea="visit"]').click();
       transfer('dorm',zones.get('dorm').viewpoints.button);
       nearby().run();
       dialog.querySelector('[data-tea="share"]').click();
       if(journal.state['dorm/tea']!=='shared-berry')throw Error('Tea did not return to dorm');
      }
      return heading
     },id),id==='dorm'?'給晚歸的你':'你的位子還在')
    }
    if(id==='village'){
     await p.evaluate(()=>{first=false;nearby().run()});
     for(const q of [0,4,15,24,34,58]){
      const row=await p.evaluate(q=>{
       riding.age=q;time+=.023;tickZone(.023);updateRide(.023);
       const ship=active.root.getObjectByName('花燈號');
       return {paddle:ship.getObjectByName('鎏金木槳').visible,
        oar:ship.getObjectByName('木槳')?.getWorldPosition(V()).toArray(),
        rider:ship.worldToLocal(actor.getWorldPosition(V())).toArray()}
      },q);
      assert.equal(row.paddle,fallback);
      assert.equal(row.oar?.every(Number.isFinite),fallback?undefined:true);
      assert.ok(Math.abs(row.rider[2]+.41)<.001);
      await save('ride-'+q)
     }
     await p.evaluate(()=>endRide());
     assert.equal(await p.evaluate(()=>!riding&&nearby()?.label?.includes('花燈號')),true);
    }
    console.log(mode,key,row.label)
   }
   if(fallback)for(const name of ['Button','NightDragon','Yuzu'])assert.ok(warnings.some(w=>w.includes(name)),'missing failure: '+name);
   else assert.deepEqual(warnings,[]);
   assert.deepEqual(errors,[]);
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
