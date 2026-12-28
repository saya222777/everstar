// Render the seven named first-person visits with an offline browser profile.
// node tools/neighbors-check.cjs [--pages]
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),out=path.join(root,'checks','neighbors');
const entry=process.argv.includes('--pages')?'checks/pages/index.html':'index.html';
const visits=[
 ['campus','lideng','栗燈'],['campus','liyin','梨音'],['loft','banban','斑斑'],
 ['village','owls',null],['elixir','cauldron','星釀釜'],['jade','agui','阿桂'],['jade','baoyue','抱月']
];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  for(const phone of [false,true]){
   const p=await browser.newPage({offline:true,viewport:phone?{width:390,height:844}:{width:1040,height:640},
    hasTouch:phone,isMobile:phone});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await p.addInitScript(()=>{
    const next=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'?0:next(f)
   });
   const [start,view]=phone?visits.at(-1):visits[0];
   await p.goto(pathToFileURL(path.join(root,entry)).href+'#visit='+start+'&view='+view);
   assert.ok(await p.evaluate(([id,key])=>first&&active.id===id&&
    Math.hypot(player.x-active.viewpoints[key][0],player.z-active.viewpoints[key][1])<.001,[start,view]));
   for(const [id,key,label] of visits){
    const state=await p.evaluate(async([id,key])=>{
     transfer(id,zones.get(id).viewpoints[key]);
     for(let i=0;i<22;i++){time+=.05;tickZone(.05)}
     const target={lideng:'栗燈',banban:'斑斑',agui:'桂雨 • 阿桂',baoyue:'月露 • 抱月',cauldron:'星釀釜外殼'}[key];
     const models=[];
     active.root.traverse(o=>{if(o.isSkinnedMesh&&o.name===target)models.push(o)});
     for(let i=0;i<90&&models.some(o=>!o.material.map);i++)
      await new Promise(resolve=>requestAnimationFrame(resolve));
     frame(last+16);
     const event=nearby();
     const atlases=models.map(o=>[o.name,o.material.map?.image?.width,o.material.map?.image?.height]);
     return {zone:active.id,x:player.x,z:player.z,y:player.y,pitch,
      atlases,
      label:event&&(typeof event.label==='function'?event.label():event.label),
      blocked:blocked(player.x,player.z,terrain(player.x,player.z)+.42,.34),first}
    },[id,key]);
    const file=key+(phone?'-phone':'');
    const image=await p.evaluate(()=>{
     renderer.render(scene,camera);
     return canvas.toDataURL('image/jpeg',.92).split(',')[1]
    });
    fs.writeFileSync(path.join(out,file+'.jpg'),Buffer.from(image,'base64'));
    if(['agui','baoyue','lideng','banban','cauldron'].includes(key)){
     assert.ok(state.atlases.length>0,file+' missing mesh');
     for(const [name,w,h] of state.atlases){
      assert.ok(w>=1024&&h>=1024,file+' missing texture for '+name)
     }
    }
    if(id==='jade'){
     const action=await p.evaluate(key=>{
      const e=nearby(),v=active.root.getObjectByName(key==='agui'?'桂雨 • 阿桂':'月露 • 抱月');
      const gift=v.skeleton.getBoneByName('gift'),y=gift.position.y;
      e.run();
      for(let i=0;i<8;i++){time+=.045;tickZone(.045)}
      const lifted=gift.position.y-y;
      renderer.render(scene,camera);
      const data=canvas.toDataURL('image/jpeg',.94).split(',')[1];
      for(let i=0;i<55;i++){time+=.05;tickZone(.05)}
      return {data,lifted,settled:Math.abs(gift.position.y-y)<.00001,label:e.label()}
     },key);
     assert.ok(action.lifted>.012&&action.settled&&action.label.includes('揮手'),file+' missed greeting');
     fs.writeFileSync(path.join(out,file+'-greet.jpg'),Buffer.from(action.data,'base64'))
    }
    console.log(file,state.label,state.blocked?'BLOCKED':'OK',state.x.toFixed(2),state.z.toFixed(2),state.y.toFixed(2),state.pitch.toFixed(2));
    // The kettle's ears span the full portrait frame. Walk straight up to
    // the pot to check the interaction without brewing or touching the book.
    if(key==='cauldron'&&phone){
     state.label=await p.evaluate(()=>{
      keys.add('KeyW');
      for(let j=0;j<80&&!nearby()?.cauldron;j++)step(1/60);
      keys.delete('KeyW');
      return nearby()?.label()
     })
    }
    if(state.zone!==id||state.blocked||!state.first||label&&!state.label?.includes(label))errors.push(file+' '+JSON.stringify(state))
   }
   await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
