// Offline source rendering for a single district. Arguments: zone file [x z yaw pitch] [name]
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const [id,mod,x,z,yaw,pitch,name='spawn']=process.argv.slice(2);
const dir=path.join(root,'checks','temp-'+mod);fs.mkdirSync(dir,{recursive:true});
const testfile=path.join(dir,id+'-'+process.pid+'.html');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
 .replace(/<script src="src\/(village|underworld|interiors|forest|residents|lagoon|glasshouse|orrery|loft|forge|ferry|banquet|fair|eclipses|aerie|lakeside|clockgarden|arcades)\.js"><\/script>/g,'')
 .replace('<!-- districts -->',mod==='main'?'':'<script src="src/'+mod+'.js"></script>')
 .replace('<!-- secret-districts -->',({main:['arcades','lakeside','aerie','clockgarden'],village:['ferry','fair'],interiors:['banquet'],orrery:['eclipses']}[mod]||[]).filter(f=>fs.existsSync(path.join(root,'src',f+'.js'))).map(f=>'<script src="src/'+f+'.js"></script>').join(''))
 .replaceAll('href="src/','href="../../src/').replaceAll('src="art/','src="../../art/').replaceAll('src="music/','src="../../music/')
 .replaceAll('src="src/','src="../../src/').replaceAll('src="vendor/','src="../../vendor/');
fs.writeFileSync(testfile,html);
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  p.on('pageerror',err=>console.log(err.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await p.context().setOffline(true);await p.goto(pathToFileURL(testfile).href);
  await p.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:9500});
  console.log(await p.evaluate(([id,x,z,yaw,pitch])=>{
   transfer(id,x===undefined?undefined:[+x,+z,+yaw||0,+pitch||0]);document.getElementById('hud').classList.add('off');
   const flash=document.getElementById('passage');if(flash)flash.hidden=true;
   return {zone:active.name,spawn:player.toArray(),blocked:blocked(player.x,player.z,player.y+.42,.34),actions:active.events.map(a=>[a.x,a.z,typeof a.label==='function'?a.label():a.label])}
  },[id,x,z,yaw,pitch]));
  if(process.env.SHOW_ACTION)await p.evaluate(n=>active.events[+n].run(),process.env.SHOW_ACTION);
  if(process.env.SHOW_FIRST)await p.keyboard.press('v');
  if(process.env.SHOW_NIGHT)await p.keyboard.press('n');
  await p.waitForTimeout(580+(+process.env.SHOW_DELAY||0));
  console.log(await p.evaluate(()=>[renderer.info.render.triangles,renderer.info.render.calls]));
  await p.screenshot({path:path.join(dir,id+'-'+name+'.jpg'),quality:92})
 }finally{await browser.close();fs.unlinkSync(testfile)}
})().catch(e=>{console.error(e);process.exitCode=1});

