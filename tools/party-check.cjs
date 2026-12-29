// Use --online explicitly for real PeerServer signaling. All test identities are disposable.
// PARTY_URL selects the bundled web build. Otherwise use the local PARTY_GAME file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),manual=!process.argv.includes('--online');
const companionRequest=require('./companion-request.cjs');
const web=process.env.PARTY_URL?.trim()?new URL(process.env.PARTY_URL.trim()):null;
if(web){
 assert.ok(['http:','https:'].includes(web.protocol),'PARTY_URL must be an HTTP(S) page');
 if(web.origin==='https://saya222777.github.io'&&web.pathname==='/everstar')web.pathname+='/';
}
const dir=path.join(root,'checks',web?'party-pages':manual?'party-manual':'party');
const game=path.resolve(process.env.PARTY_GAME||path.join(root,'暮星學院－好友同行.html'));
const target=web?.href||pathToFileURL(game).href;
const wait=(p,fn,arg,timeout=web?45000:25000)=>p.waitForFunction(fn,arg,{timeout});
const shot=async(p,n,delay=450)=>{await p.waitForTimeout(delay);await p.screenshot({path:path.join(dir,n+'.jpg'),quality:95,maskColor:'#17243a',mask:n==='lobby'?[]:[p.locator('#partyRoomCode:visible'),p.locator('#partyCode:visible')]})};
const click=(p,s)=>p.locator(s).click({timeout:10000});
(async()=>{
 fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const errors=[],pages=[];
 let invitation=null;
 try{
  for(const name of ['栗燈','月桂']){
   const p=await b.newPage({viewport:{width:1280,height:800}});pages.push(p);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   p.on('console',e=>{if(e.type()==='error'){console.error(e.text().slice(0,115));errors.push(e.text().slice(0,80))}});
   // Only the hosted page can request the versioned local companion assets.
   let initial=!!web;
   p.on('request',r=>{
    if(!/^https?:/i.test(r.url()))return;
    if(initial&&r.url()===target.split('#')[0]&&r.method()==='GET'&&r.isNavigationRequest()&&r.frame()===p.mainFrame()){
     initial=false;return
    }
    if(!web||!companionRequest(r,target))errors.push('Unexpected HTTP resource')
   });
   let ws=0;p.on('websocket',()=>ws++);
   await p.addInitScript(()=>{
    const old=window.RTCPeerConnection;window.testPC=[];
    window.RTCPeerConnection=class extends old{constructor(...a){super(...a);testPC.push(this)}};
    // Capture the test room link here instead of replacing the user's clipboard.
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.inviteText=t}}});
   });
   const response=await p.goto(invitation||target,web?{timeout:90000}:undefined);
   if(web)assert.ok(response?.ok()&&!initial,'Web build did not load successfully (HTTP '+response?.status()+')');
   await wait(p,()=>document.querySelector('#cover').hidden,null,web?60000:25000);
   if(invitation){
    await wait(p,()=>el('partyDialog').open);
    assert.ok(await p.locator('#partyCode').inputValue()===invitation.split('#room=')[1],'Incorrect room prefill');
    assert.equal(new URL(p.url()).hash,'');
   }else await p.keyboard.press('1');
   await p.locator('#partyName').fill(name,{timeout:web?12000:4000});
   assert.equal(ws,0);
   if(pages.length===1)await shot(p,'lobby');
   if(web&&!manual&&pages.length===1){
    await click(p,'#partyHost');
    await wait(p,()=>['waiting','error'].includes(el('partyDialog').dataset.state));
    assert.equal(await p.locator('#partyDialog').getAttribute('data-state'),'waiting',await p.locator('#partyMessage').innerText());
    await click(p,'#partyLink');
    invitation=await p.evaluate(()=>window.inviteText);
    assert.ok(invitation===new URL('./',target).href+'#room='+await p.locator('#partyRoomCode').textContent(),'Invite must point to the same game and room');
   }
   if(manual){await click(p,'#partyManual');await p.locator('#mpName').fill(name)}
  }
  const [h,g]=pages;
  if(manual){
   await click(h,'#mpHost');
   await wait(h,()=>document.querySelector('#mpOutput').value.startsWith('MSA1.'));
   await click(g,'#mpJoin');
   await g.locator('#mpInput').fill(await h.locator('#mpOutput').inputValue());await click(g,'#mpSubmit');
   await wait(g,()=>document.querySelector('#mpOutput').value.startsWith('MSA1.'));
   await h.locator('#mpInput').fill(await g.locator('#mpOutput').inputValue());await click(h,'#mpSubmit');
  }else if(invitation){
   await click(g,'#partyJoin');
  }else{
   await click(h,'#partyHost');
   await wait(h,()=>['waiting','error'].includes(el('partyDialog').dataset.state));
   const code=await h.locator('#partyRoomCode').textContent();
   assert.ok(code.length===14,await h.locator('#partyMessage').innerText());
   await g.locator('#partyCode').fill(code);await click(g,'#partyJoin')
  }
  const online=async p=>{
   await wait(p,()=>['online','error'].includes(el('partyDialog').dataset.state),null,web?50000:35000);
   assert.equal(await p.locator('#partyDialog').getAttribute('data-state'),'online',await p.locator('#partyMessage').innerText());
   await wait(p,()=>el('partyPlayers').children.length===2)
  };
  await Promise.all(pages.map(online));
  console.log('Connected, with two independent game contexts');
  await shot(h,'room');
  await Promise.all(pages.map(p=>click(p,'#partyResume')));
  const remote=p=>wait(p,()=>!!scene.getObjectByName('同行旅人')?.visible);
  await Promise.all(pages.map(remote));
  await wait(h,()=>Math.abs(scene.getObjectByName('同行旅人').position.x-player.x)>1);
  assert.equal(await h.locator('.partyNameplate').textContent().then(n=>n.includes('月桂')),true);
  await shot(h,'bridge',1050);
  const groupPhoto=async name=>{
   const photo=h.waitForEvent('download',{timeout:10000});await h.keyboard.press('3');
   const file=await photo;await file.saveAs(path.join(dir,name+'.png'))
  };
  await g.keyboard.press('i');await g.locator('#fabrics button').nth(1).click();await g.keyboard.press('Escape');
  // A half turn is the case where restoring an XYZ quaternion used to
  // reverse the next step, for both the photographer and the other avatar.
  await Promise.all(pages.map(p=>p.evaluate(()=>{actor.rotation.set(0,Math.PI,0)})));
  await wait(h,()=>Math.cos(scene.getObjectByName('同行旅人').rotation.y)<-.99);
  await g.keyboard.press('2');await h.waitForTimeout(1400);await groupPhoto('together');
  assert(await h.evaluate(()=>[actor,scene.getObjectByName('同行旅人')].every(o=>
   Math.cos(o.rotation.y)<-.99&&Math.abs(o.rotation.x)<.001&&Math.abs(o.rotation.z)<.001
  )),'The portrait changed a walking heading');
  await h.evaluate(()=>{keys.add('KeyW');for(let i=0;i<24;i++)step(1/60);stop()});
  assert(await h.evaluate(()=>V(0,0,-1).applyQuaternion(actor.quaternion).z<-.99),'Walking backwards after the portrait');
  await g.keyboard.down('w');await g.waitForTimeout(730);await g.keyboard.up('w');
  await wait(h,()=>scene.getObjectByName('同行旅人').position.z<35);
  await g.waitForTimeout(1250);
  await g.evaluate(()=>{actor.rotation.y=Math.PI});
  await g.keyboard.press('2');
  await wait(h,()=>!!document.querySelector('.partyNameplate.saluting'));
  await shot(h,'wave',240);
  await h.keyboard.press('n');await wait(g,()=>night);
  await h.keyboard.press('t');await wait(g,()=>weather.mode()===1);
  console.log('Arrival separation, walking, outfit, wave and shared weather passed');
  // --campus checks the new Pages build. Older downloadable games have no benches.
  if(process.argv.includes('--campus')){
   const sit=async p=>{assert(await p.evaluate(()=>{go(['',-4.9,31,-1,.24],true);interact();return bridgeRest.seated}))};
   const peerSeated=p=>wait(p,()=>scene.getObjectByName('同行旅人')?.getObjectByName('校靴')?.rotation.x<-1.4);
   await sit(h);await peerSeated(g);await sit(g);await peerSeated(h);
   const places=await Promise.all(pages.map(p=>p.evaluate(()=>[player.x,player.z,bridgeRest.seated])));
   console.log('Bench places',places);
   assert(places.every(a=>a[2])&&Math.abs(places[0][1]-places[1][1])>=1.1);
   await shot(h,'benches',620);await g.evaluate(()=>{yaw=2.03;pitch=.17});await shot(g,'side',450);
   await h.keyboard.press('Space');await wait(h,()=>!bridgeRest.seated);await wait(g,()=>scene.getObjectByName('同行旅人').getObjectByName('校靴').rotation.x===0);
   await g.keyboard.press('e');await wait(g,()=>!bridgeRest.seated);console.log('Shared bench, synchronized legs and dismount passed');
  }
  await h.keyboard.press('n');await h.evaluate(()=>weather.setMode(0));
  if(process.argv.includes('--dock')){
   await g.evaluate(()=>go(['',mapleDock.x,mapleDock.end-1.12,PI,.16],true));
   await wait(h,()=>el('partyPlayers').textContent.includes('楓葉碼頭'));
   await h.keyboard.press('1');await click(h,'[data-meet]');
   await wait(h,()=>!el('partyDialog').open&&title()==='楓葉碼頭');
   await wait(h,()=>Math.abs(scene.getObjectByName('同行旅人').position.y-mapleDock.deck)<.025);
   await shot(h,'jetty');
   await g.keyboard.press('e');
   await wait(h,()=>el('partyPlayers').textContent.includes('錦鱗水鎮'));
   await h.keyboard.press('1');await click(h,'[data-meet]');
   await wait(h,()=>!el('partyDialog').open&&active.id==='village');
   await remote(h);
   console.log('Dock label, shared deck height, ferry and reunion in the village passed')
  }
  await g.keyboard.press('m');await click(g,'#showRail');await click(g,'[data-stop=station]');
  await wait(h,()=>el('partyPlayers').textContent.includes('暮星驛站')&&!scene.getObjectByName('同行旅人').visible);
  await h.keyboard.press('1');await click(h,'[data-meet]');
  await wait(h,()=>active.id==='station'&&!el('partyDialog').open);
  await remote(h);await shot(h,'reunion',1300);
  await g.evaluate(()=>{journal.state['elixir/book']=true;journal.state['elixir/coat']=2});
  await g.keyboard.press('z');await wait(g,()=>elixirClass.isCat());
  await wait(h,()=>scene.getObjectByName('同行旅人').children.some(c=>c.visible&&c.isGroup&&c.name!=='旅人'));
  await g.keyboard.press('2');await shot(h,'cat',760);
  await groupPhoto('paw');
  const next=h.waitForEvent('download');await h.keyboard.press('q');const card=await next;await card.saveAs(path.join(dir,'postcard.png'));
  console.log('Area change, meet, cat and postcard passed');
  if(!manual){
   await g.evaluate(()=>testPC.find(pc=>pc.connectionState==='connected').close());
   await wait(g,()=>testPC.length>=2&&el('partyDialog').dataset.state==='online',null,web?50000:32000);
   await remote(h);console.log('Room reconnected automatically');
  }
  await g.keyboard.press('1');await click(g,'#partyLeave');
  await wait(h,()=>el('partyDialog').dataset.state==='waiting'&&!scene.getObjectByName('同行旅人'));
  await h.keyboard.press('1');await click(h,'#partyLeave');
  assert.ok(await h.evaluate(()=>el('partyDialog').dataset.state==='idle'));
  assert.deepEqual(errors,[]);console.log('Clean disconnect, offline return, no errors')
 }catch(e){
  for(const [i,p] of pages.entries()){
   if(p.isClosed())continue;
   console.log('At failure',i,await p.evaluate(()=>[document.querySelector('#partyDialog')?.dataset.state,document.querySelector('#partyMessage')?.textContent,document.querySelector('#mpError')?.textContent]));
   if(!await p.locator('#manualParty[open]').count())await shot(p,'failure'+i,0)
  }throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
