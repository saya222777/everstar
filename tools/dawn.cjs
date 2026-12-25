const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const dir=path.resolve(__dirname,'../checks/dawn');fs.mkdirSync(dir,{recursive:true});
  const p=await b.newPage({viewport:{width:1440,height:900}});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('source')?'../index.html':'../暮星學院.html')).href);
  await p.waitForFunction(()=>document.getElementById('cover').hidden,null,{timeout:14000});
  const shot=async(n,wait=500)=>{await p.waitForTimeout(wait);await p.screenshot({path:path.join(dir,n+'.jpg'),quality:92})};
  await p.keyboard.press('y');
  await p.waitForFunction(()=>daybreak>.99);
  await shot('morning',1500);await p.keyboard.press('h');
  for(const [id,x,z,a,h] of [
   ['bridge',0,38,0,-.086],['east',20,0,1.395,-.493],['dock',-55,-3,-.39,-.309],['aerie',55,-4,.6,-.084],
   ['overlook',0,43,0,-.087],['lake',0,45,Math.PI,-.318],['clocks',0,-65,Math.PI,-.516]
  ]){
   await p.evaluate(args=>go(['',...args]),[x,z,a,h]);await shot(id)
  }
  await p.keyboard.press('n');await p.waitForFunction(()=>moonlight>.995&&daybreak<.001);
  await shot('night');await p.keyboard.press('r');await p.keyboard.press('h');
  await p.locator('#dawn').click();await p.waitForFunction(()=>!night&&daybreak>.99);
  await p.keyboard.press('t');await shot('frost',2100);
  await p.keyboard.press('t');await p.keyboard.press('t');await p.waitForFunction(()=>night&&daybreak<.01);
  assert.deepEqual(errors,[]);
  console.log('Morning sky, balloons, night and weather passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
