const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院－星河遊記.html')).href);
 const shot=async n=>p.screenshot({path:path.resolve(__dirname,'../checks/'+n+'.jpg'),quality:94});
 const links=await p.evaluate(()=>pages.map(p=>p.link));
 await p.waitForFunction(()=>[...document.querySelectorAll('#strip img')].every(im=>im.naturalWidth>450));
 const photos=require('node:fs').readdirSync(path.resolve(__dirname,'../art/journey')).filter(n=>n.endsWith('.jpg'));
 assert.equal(links.length,photos.length);assert.ok(links.length>=25);
 await shot('album');
 await p.locator('#enlarge').click();await p.keyboard.press('ArrowRight');await p.keyboard.press('Escape');
 assert.equal(await p.locator('#title').innerText(),'寫給明天的信');
 await p.locator('#strip button').filter({hasText:'11'}).first().click();await p.waitForTimeout(460);await shot('album-lotus');
 await p.locator('#visit').click();
 await p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:12000});
 assert.equal(await p.evaluate(()=>active.id),'glasshouse');assert.ok(await p.evaluate(()=>trail?.dest.label().includes('日蜜')));
 await p.waitForTimeout(1100);await shot('album-visit');
 await p.keyboard.press('j');await p.locator('#fieldIndex button').filter({hasText:'夜露'}).hover();await shot('journal-hover');
 await p.locator('#fieldIndex button').filter({hasText:'夜露'}).click();
 assert.ok(await p.evaluate(()=>trail?.dest.label().includes('夜露')));
 const missing=await p.evaluate(links=>{
   const missing=[];
   for(const link of links){
    const args=new URLSearchParams(link.split('#')[1]),id=args.get('visit'),x=+args.get('x'),z=+args.get('z');
    const zone=zones.get(id);
    if(!zone){missing.push(link);continue}
    assemble(zone);
    if(!zone.events.some(a=>Math.hypot(a.x-x,a.z-z)<.115))missing.push(link)
   }
   return missing
 },links);
 assert.deepEqual(missing,[]);
 const story=links.find(l=>l.includes('visit=campus&x=5.31&z=-18.32'));
 assert.ok(story);
 await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院－星河遊記.html')).href);
 await p.locator('#strip button').nth(links.indexOf(story)).click();
 await p.waitForTimeout(380);await shot('album-moonbook');
 await p.locator('#visit').click();
 await p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:16000});
 assert.deepEqual(await p.evaluate(()=>[title(),trail?.dest.moonbook]),['藏書大廳',0]);
 const sun=links.find(l=>l.includes('visit=solarium&x=0&z=-25.697'));
 if(sun){
  const visit=async()=>{
   await p.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院－星河遊記.html')).href);
   await p.locator('#strip button').nth(links.indexOf(sun)).click();
   await p.waitForTimeout(430);await shot('album-gold');
   await p.locator('#visit').click();
   await p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:16000})
  };
  await visit();
  assert.deepEqual(await p.evaluate(()=>[active.id,trail?.dest.x,trail?.dest.z]),['dungeon',1.9,7.5]);
  await p.evaluate(()=>{journal.stamps.dungeon='無聲鐘印';saveJournal()});
  await visit();
  assert.equal(await p.evaluate(()=>active.id),'solarium');
  assert.ok(await p.evaluate(()=>trail?.dest.reflector!==undefined))
 }
 assert.deepEqual(errs,[]);
 console.log('All album targets matched. Offline game link, zoom, page turning and journal navigation verified.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
