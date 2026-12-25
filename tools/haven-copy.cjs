// Exercise the actual downloaded archive. All data belongs to a new, isolated context.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','haven');
fs.mkdirSync(dir,{recursive:true});
const dest=path.join(dir,'test-room-'+process.pid+'.html');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const errors=[];
  async function start(file){
   const p=await b.newPage({viewport:{width:1440,height:900}});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await p.context().setOffline(true);await p.goto(pathToFileURL(file).href);
   await p.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:16000});
   return p
  }
  const p=await start(path.join(root,'暮星學院.html'));
  await p.setInputFiles('#photo',path.join(root,'art','墨尾同行.jpg'));
  await p.waitForFunction(()=>!document.querySelector('#save').hidden);
  const got=await p.evaluate(()=>{
   transfer('haven',[5.691,4.296,Math.PI,-.07]);
   first=true;return nearby().label
  });
  assert.match(got,/晚安/);
  const sample='晚安，墨尾。<3 月光 & $1 「把明天留給你」';
  await p.keyboard.press('e');await p.locator('#goodnight textarea').fill(sample);
  await p.locator('#goodnight button[type=submit]').click();
  await p.keyboard.press('i');
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#carry').click()]);
  await dl.saveAs(dest);await p.close();
  const q=await start(dest);
  await q.waitForFunction(()=>!document.querySelector('#save').hidden,null,{timeout:7000});
  assert.deepEqual(await q.evaluate(()=>[active.id,first,journal.state['haven/goodnight'].text,!!travelCopy]),['haven',true,sample,true]);
  await q.keyboard.press('h');await q.waitForTimeout(640);
  await q.screenshot({path:path.join(dir,'portable.jpg'),quality:94});
  await q.keyboard.press('h');
  await q.keyboard.press('e');
  const input=q.locator('#goodnight textarea');
  assert.equal(await input.inputValue(),sample);
  await input.fill('');await q.locator('#goodnight button[type=submit]').click();
  assert.deepEqual(await q.evaluate(()=>journal.state['haven/goodnight']),{});
  assert.deepEqual(errors,[]);console.log('Verified home note, photo, camera, reset and portable HTML in a second offline browser.')
 }finally{await b.close();if(fs.existsSync(dest))fs.unlinkSync(dest)}
})().catch(e=>{console.error(e);process.exitCode=1})
