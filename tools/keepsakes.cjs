const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 const dir=path.resolve(__dirname,'../checks/keepsakes');fs.mkdirSync(dir,{recursive:true});
 const dest=path.join(dir,'archive-'+Date.now()+'.html');
 try{
  const errors=[];
  const launch=async url=>{
   const p=await b.newPage({viewport:{width:1440,height:900}});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   await p.context().setOffline(true);
   await p.goto(pathToFileURL(url).href);
   await p.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:12000});return p
  };
  const p=await launch(path.resolve(__dirname,'../暮星學院.html'));
  const use=async (id,match)=>{
   const name=await p.evaluate(([id,match])=>{
    if(active.id!==id)transfer(id);
    const name=a=>typeof a.label==='function'?a.label():a.label;
    const a=active.events.find(a=>name(a).includes(match));
    if(!a)throw Error('Missing '+match+' in '+id);
    const e=findTrail(player,a).at(-1);if(!e)throw Error('Cannot reach '+match);
    player.copy(e);yaw=Math.atan2(a.x-e.x,e.z-a.z);pitch=-.151;
    if(nearby()!==a)throw Error('Ambiguous '+match);
    return name(a)
   },[id,match]);
   await p.keyboard.press('e');return name
  };
  const shot=async(n,delay=1600)=>{await p.waitForTimeout(delay);await p.screenshot({path:path.join(dir,n+'.jpg'),quality:93})};
  await p.keyboard.press('n');await p.keyboard.press('t');
  await p.setInputFiles('#photo',path.join(dir,'../bridge.jpg'));
  await p.waitForFunction(()=>!document.querySelector('#save').hidden);
  await use('campus','轉動黃金');await p.keyboard.press('y');
  await use('dorm','前往風笛');assert.equal(await p.evaluate(()=>active.id),'loft');
  await use('loft','完成畫作');await shot('painting',3130);
  await use('loft','前往星絨');assert.equal(await p.evaluate(()=>active.id),'dorm');await shot('ladder');
  await use('feast','一起舉杯');
  await use('village','放飛雲傘');
  await use('orrery','望遠鏡');await p.waitForTimeout(1230);
  for(const [age,shotName] of [[6,'moon'],[14,'comet'],[23.1,'rings'],[32,'corona']]){
    await p.evaluate(age=>{riding.age=age},age);await shot(shotName,260)
  }
  await p.keyboard.press('r');assert.equal(await p.evaluate(()=>riding),null);
  await use('dungeon','前往熔星');assert.equal(await p.evaluate(()=>active.id),'forge');
  await use('forge','收集星鐵');await use('forge','轉動風箱');await use('forge','鍛造星火');await shot('anvil',2530);
  await p.keyboard.press('i');
  await p.locator('#fabrics button').nth(2).click();await p.locator('#specs').click();
  await shot('archivePage',560);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#carry').click()]);
  await dl.saveAs(dest);
  const position=await p.evaluate(()=>player.toArray());await p.close();
  // A completely new browser context has neither localStorage nor a live URL for the photo.
  const q=await launch(dest);
  const expect=await q.evaluate(()=>[!!journal.state['loft/painted'],hasLantern(),journal.state.dress.outfit,active.id,night,morning,weather.mode(),player.toArray(),!!journal.stamps.campus]);
  assert.deepEqual(expect,[true,true,2,'forge',false,true,1,position,true]);
  await q.waitForFunction(()=>!document.querySelector('#save').hidden,null,{timeout:4500});
  await q.waitForTimeout(800);await q.screenshot({path:path.join(dir,'restored.jpg'),quality:92});
  await q.keyboard.press('r');assert.equal(await q.evaluate(()=>title()),'映月長橋');
  await q.waitForFunction(()=>daybreak>.98,null,{timeout:5500});
  assert.deepEqual(errors,[]);console.log('Painting, forge, eclipse, portable photo and progress verified in an offline second browser context.')
 }finally{await b.close();if(fs.existsSync(dest))fs.unlinkSync(dest)}
})().catch(e=>{console.error(e);process.exitCode=1})
