'use strict';
// Run on the source or the hosted game. Journal changes live in a disposable
// browser context. Each crop uses the actual dressed, skinned player in class.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:8394/';
const out=path.resolve(__dirname,'../checks/elixir-faces');
fs.mkdirSync(out,{recursive:true});
async function visit(browser,touch){
 const errors=[],mode=touch?'touch':'desktop';
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:864,height:704},
   hasTouch:touch,isMobile:touch});
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',msg=>{if(msg.type()==='error'&&/WebGL|THREE/.test(msg.text()))errors.push(msg.text())});
 await p.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 });
 try{
  await p.goto(base+'#visit=elixir',{timeout:130000});
  await p.waitForFunction(()=>active?.id==='elixir');
  await p.evaluate(()=>{
   journal.state['elixir/book']=true;journal.state['elixir/cat']=false;
   first=false;frame(last+33)
  });
  const touchUI=touch&&await p.locator('#touchMenu').count()>0;
  async function command(name,key){
   if(touchUI){
    await p.tap('#touchMenu');
    await p.tap('[data-command='+name+']');
    console.log(mode,'tapped',name)
   }else await p.keyboard.press(key)
  }
  await command('cat','z');
  await p.evaluate(()=>{time+=1;frame(last+33)});
  await p.waitForFunction(()=>scene.getObjectByName('變身貓')?.material.map?.image.width);
  for(let coat=0;coat<3;coat++){
   const ready=await p.evaluate(index=>{
    journal.state['elixir/coat']=index;
    time=5.691*(1+index*2)+.129;run=0;frame(last+33);
    return [elixirClass.coatName(),scene.getObjectByName('星釀貓').visible]
   },coat);
   assert.deepEqual(ready,[['夜莓貓','杏糖貓','霜銀貓'][coat],true]);
   for(const kind of (touch?['front','side','blink','wave']:['front','three','side','blink','closing','wave'])){
    if(kind==='wave')await command('paw','x');
    const data=await p.evaluate(({kind,touch,coat})=>{
     const root=scene.getObjectByName('星釀貓'),head=root.getObjectByName('Head');
     if(kind==='wave'){
      for(let j=0;j<11;j++){time+=.08;step(.08)}
      actor.visible=true;elixirClass.actorPose(time,.08)
     }else{
      actor.visible=true;
      elixirClass.actorPose(5.691*(1+coat*2)+(kind==='blink'?.869:kind==='closing'?.81:.172),.033)
     }
     const view=camera.clone();
     if(kind!=='wave'){
      const a={three:.627,side:-1.244}[kind]||0,d=touch?2.36:1.61;
      const pos=head.localToWorld(V(d*Math.sin(a),.173,-d*Math.cos(a)-.158));
      const target=head.localToWorld(V(0,.018,-.146));
      view.position.copy(pos);view.lookAt(target);
      view.fov=40;view.updateProjectionMatrix()
     }
     renderer.render(scene,view);
     const gl=renderer.getContext();
     if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
     const shader={uniforms:{},fragmentShader:'void main() {\n#include <opaque_fragment>\n}',vertexShader:''};
     root.getObjectByName('變身貓').material.onBeforeCompile(shader);
     const {kittenLids,coatTone,kittenMap}=shader.uniforms;
     const [left,right]=kittenLids.value.toArray();
     if(coatTone.value!==coat||kittenMap.value.image.width!==640||!shader.fragmentShader.includes('amberEye'))throw Error('Missing coat');
     if(root.getObjectByName('杏糖的笑容').visible!==(coat===1))throw Error('Bad smile');
     if(root.getObjectByName('杏仁眉').visible!==(coat!==0))throw Error('Bad brows');
     if(kind==='front'&&(left<.98||right<.98))throw Error('An eye stayed closed');
     if(kind==='blink'&&(left>.02||right>.02))throw Error('Blink incomplete');
     if(kind==='closing'&&!(left>.08&&left<.94&&left===right))throw Error('Lids out of sync');
     if(kind==='wave'&&coat===0&&!(left>.86&&right<.02))throw Error('Wink missing');
     return canvas.toDataURL('image/jpeg',.955).split(',')[1]
    },{kind,touch,coat});
    fs.writeFileSync(path.join(out,mode+'-'+coat+'-'+kind+'.jpg'),Buffer.from(data,'base64'))
   }
   console.log(mode,ready[0],'OK')
  }
  await command('cat','z');
  assert.equal(await p.evaluate(()=>elixirClass.isCat()),false);
  assert.deepEqual(errors,[])
 }finally{if(errors.length)console.error(errors);await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await visit(browser,false);await visit(browser,true)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
