// Test both ZIPs after Windows extraction, in clean, offline browser profiles.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname,'..'), out = path.join(root,'checks','分享包驗收');
(async()=>{
 const browser = await chromium.launch({headless:true,channel:'chrome'});
 try {
  for (const full of [false,true]) {
   const name=full?'遊記版':'輕量版', dir=path.join(out,'暮星學院－'+name);
   const files=fs.readdirSync(dir);
   const game='暮星學院.html', album='暮星學院－星河遊記.html', invite='00－入學邀請函.html';
   assert.deepEqual(files.sort(),[game,invite,...(full?[album]:[])].sort());
   assert.ok(fs.readFileSync(path.join(dir,game)).equals(fs.readFileSync(path.join(root,game))));
   const context=await browser.newContext({offline:true,viewport:{width:1366,height:768}});
   const page=await context.newPage(), errors=[];
   const urls=files.map(n=>pathToFileURL(path.join(dir,n)).href);
   const letter=pathToFileURL(path.join(dir,invite)).href;
   page.on('request',r=>{if(!urls.includes(r.url().split('#')[0])&&!/^(data|blob):/.test(r.url()))errors.push(r.url().slice(0,130))});
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   const ready=()=>page.waitForFunction(()=>document.getElementById('cover')?.hidden,null,{timeout:18000});
   await page.goto(letter);
   await page.locator('article img').evaluate(i=>i.decode());
   assert.equal(await page.locator('#album').count(),Number(full));
   await page.screenshot({path:path.join(out,name+'.jpg'),quality:92,fullPage:true});
   await page.locator('#start').click();await ready();
   assert.deepEqual(await page.evaluate(()=>[active.id,Object.keys(journal.stamps).length,JSON.parse(document.querySelector('#keepsake').textContent),JSON.parse(document.querySelector('#travelCopy').textContent)]),['campus',0,'',null]);
   await page.keyboard.press('m');await page.locator('#showRail').click();
   assert.equal(await page.locator('#departures button').count(),20);
   await page.locator('[data-stop=station]').click();
   assert.equal(await page.evaluate(()=>active.id),'station');
   console.log(name,'offline invitation, clean start, 20 destinations, transfer OK');
   if(full){
    await page.goto(letter);
    await page.locator('#album').click();
    await page.waitForFunction(()=>document.querySelectorAll('#strip img').length===71&&Array.from(document.querySelectorAll('#strip img')).every(i=>i.naturalWidth>450));
    assert.equal(await page.locator('nav a').first().evaluate(a=>a.href),letter);
    await page.locator('nav a').first().click();assert.equal(page.url(),letter);
    await page.locator('#album').click();
    await page.waitForFunction(()=>document.querySelector('#title')?.textContent==='雙燕飛翼');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#title').textContent(),'下一站，月亮');
    await page.locator('#visit').click();await ready();
    assert.equal(await page.evaluate(()=>active.id),'express');
    assert.equal(await page.evaluate(()=>trail.dest.x),2.037);
    console.log('Album verified, 71 decoded photos, return link and final stop guided visit OK');
   }
   await context.close();
   assert.deepEqual(errors,[]);
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
