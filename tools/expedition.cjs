// Offline smoke tests for the whole travel atlas. Run after tools/build.cjs.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'../checks');fs.mkdirSync(dir,{recursive:true});
const only=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text())}});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.resolve(__dirname,'../暮星學院.html')).href);
  await page.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:9000});
  const shot=async name=>{await page.screenshot({path:path.join(dir,name+'.jpg'),quality:91})};
  await page.keyboard.press('m');await page.waitForTimeout(450);await shot('atlas');
  await page.keyboard.press('Escape');await page.keyboard.press('j');await page.waitForTimeout(430);await shot('atlas-local');
  await page.keyboard.press('Escape');
  const ids=await page.evaluate(()=>[...zones.keys()]);
  for(const id of ids){
   if(only.length&&!only.includes(id))continue;
   await page.keyboard.press('m');
   const pin=page.locator('#pins button[data-zone="'+id+'"]');
   if(await pin.count())await pin.click();
   else if(id==='station'){
    await page.evaluate(()=>transfer('campus',[6.582,45.243,1.571,-.086]));await page.keyboard.press('e')
   }
   else if(id==='express'){
    await page.evaluate(()=>transfer('station',[.391,-12.151,1.571,-.07]));await page.keyboard.press('e')
   }
   else if(id==='elixir'){
    await page.evaluate(()=>transfer('campus',[-6.383,-34.036,0,-.12]));await page.keyboard.press('e')
   }
   else if(id==='frost'){
    await page.evaluate(()=>transfer('feast',[6.526,14.12,Math.PI,-.07]));await page.keyboard.press('e')
   }
   else if(id==='jade'){
    await page.evaluate(()=>transfer('cave',[0,0,0,-.076]));await page.keyboard.press('e')
   }
   else if(id==='sugar'){
    await page.evaluate(()=>{transfer('village');const e=active.events.find(a=>a.portal==='sugar');go(['',e.x,e.z,Math.PI,-.071],true)});await page.keyboard.press('e')
   }
   else if(id==='solarium'){
    await page.evaluate(()=>{journal.stamps.dungeon='無聲鐘印';journal.state['solarium/bridge']=true;journal.state['solarium/dawn']=2;journal.state['solarium/dusk']=1;transfer('dungeon',[0,1.029,0,-.083])});await page.keyboard.press('e')
   }
   else if(id==='haven')await page.locator('#places button').filter({hasText:'雲眠小築'}).click();
   else if(id==='loft'||id==='forge'){
    await page.locator('#showKit').click();
    if(id==='loft'){await page.waitForTimeout(510);await shot('kit')}
    await page.getByRole('button',{name:id==='loft'?'前往風笛閣樓':'前往熔星工坊'}).click()
   }else{
    await page.locator('#showSecrets').click();
    if(id==='glasshouse'){await page.waitForTimeout(510);await shot('secrets')}
    await page.locator('#secretCards article:has(.'+id+') button').last().click()
   }
   await page.waitForFunction(id=>document.querySelector('#atlas').hidden&&active.id===id,id,{timeout:5000});
   await page.waitForTimeout(960);await shot(id);
   console.log(id,await page.evaluate(()=>{
    const p=player.clone();
    const routes=active.events.map(e=>[typeof e.label==='function'?e.label():e.label,findTrail(p,e).length]);
    return {blocked:blocked(p.x,p.z,p.y+.42,.34),routes,tris:renderer.info.render.triangles,calls:renderer.info.render.calls};
   }));
   await page.keyboard.press('Space');await page.waitForTimeout(450);
   if(id==='campus'){
    await shot('trail');await page.keyboard.press('n');await page.waitForTimeout(1800);await shot('night');
    await page.keyboard.press('t');await page.waitForTimeout(2050);await shot('snow');
    await page.keyboard.press('t');await page.waitForTimeout(1400);await shot('petals');
    await page.keyboard.press('t');await page.waitForTimeout(850);await shot('meteor');
    await page.keyboard.press('t');await page.keyboard.press('n')
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

