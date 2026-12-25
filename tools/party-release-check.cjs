const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'../checks/分享包驗收/暮星學院－好友同行');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1366,height:768},offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('websocket',()=>errors.push('unexpected network connection'));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected HTTP connection')});
  await p.goto(pathToFileURL(path.join(dir,'00－同行邀請函.html')).href);
  await p.locator('article img').evaluate(i=>i.decode());
  await p.screenshot({path:path.resolve(dir,'../../party/invitation.jpg'),quality:91,fullPage:true});
  await p.locator('#start').click();
  const ready=()=>p.waitForFunction(()=>document.querySelector('#cover')?.hidden,null,{timeout:35000});
  await ready();assert.equal(await p.locator('#partyButton').count(),1);
  assert.deepEqual(await p.evaluate(()=>[JSON.parse(el('travelCopy').textContent),JSON.parse(el('keepsake').textContent),zones.size,active.id]),[null,'',20,'campus']);
  await p.keyboard.press('1');await p.locator('#partyName').fill('TestPearl');
  await p.locator('#partyCode').fill('WX3Q-472V-KZ6U');await p.keyboard.press('Escape');
  await p.keyboard.press('i');const wait=p.waitForEvent('download',{timeout:15000});await p.locator('#carry').click();const file=await wait;
  const data=fs.readFileSync(await file.path(),'utf8');
  assert.ok(!data.includes('TestPearl')&&!data.includes('WX3Q-472V-KZ6U'));
  const copy=path.resolve(dir,'../../party/test-copy.html');fs.writeFileSync(copy,data);
  try{
   await p.goto(pathToFileURL(copy).href);
   await ready();
   assert.ok(await p.evaluate(()=>!!travelCopy?.journal&&el('partyDialog').dataset.state==='idle'&&el('partyName').value===''&&el('partyCode').value===''));
  }finally{fs.unlinkSync(copy)}
  assert.deepEqual(errors,[]);
  console.log('Invitation, offline play, 20 zones, private fields omitted and saved copy reopening cleanly passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
