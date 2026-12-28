const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8395/everstar/',out=path.resolve(__dirname,'../checks/rail-art');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const [width,height,mode] of [[1360,828,'wide'],[390,844,'touch'],[320,660,'small']]){
  const phone=mode!=='wide',p=await b.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const click=q=>phone?p.tap(q):p.click(q);
  await p.goto(base,{timeout:125000});await p.waitForFunction(()=>document.getElementById('cover').hidden);
  const open=async()=>{if(phone)await click('#nav');else await p.keyboard.press('m')};
  const photo=n=>p.screenshot({path:path.join(out,mode+'-'+n+'.jpg'),quality:90});
  await open();
  await p.locator('#chart img').evaluate(i=>i.decode());
  const data=await p.evaluate(()=>{
   const r=b=>b.getBoundingClientRect(),chart=r(document.querySelector('#chart')),rects=Array.from(document.querySelectorAll('#pins button'),r);
   return {inside:rects.every(b=>b.left>=chart.left-1&&b.top>=chart.top-1&&b.right<=chart.right+1&&b.bottom<=chart.bottom+1),
    width:chart.width,overlaps:rects.filter((a,i)=>rects.slice(0,i).some(b=>a.right>b.left&&b.right>a.left&&a.top<b.bottom&&b.top<a.bottom)).length}
  });console.log(mode,data);
  assert(data.inside&&data.overlaps===0,mode+' map targets must stay on the chart without overlapping');
  await photo('atlas');
  await click('#showRail');await p.locator('#departures button').last().waitFor({state:'visible'});
  await photo('rail');
  const stats=await p.evaluate(()=>{
    const stops=[...document.querySelectorAll('#departures button')];
    return [stops.length,new Set(stops.map(s=>s.dataset.stop)).size,new Set(stops.map(s=>getComputedStyle(s).backgroundPosition)).size]
  });
  assert.deepEqual(stats,[20,20,20]);
  await click('[data-stop=solarium]');assert.equal(await p.evaluate(()=>active.id),'dungeon');
  await open();await click('#pins [data-zone=forest]');assert.equal(await p.evaluate(()=>active.id),'forest');
  await p.close();assert.deepEqual(errors,[])
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
