// Seven logical sessions using actual local WebRTC data channels, without a broker.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const p=await b.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addScriptTag({path:path.resolve(__dirname,'../src/party-net.js')});
  const result=await p.evaluate(async()=>{
   Object.assign(window,{night:false,morning:false,weather:{mode:()=>0},zones:new Map([['campus',{}]])});
   const delay=ms=>new Promise(r=>setTimeout(r,ms)),members=[],packets=[];
   const session=i=>{
    const box={read:[]};members.push(box);
    box.net=makePartyNetwork({
     pose:()=>({x:i,z:0,a:0,zone:'campus',privateText:'no-photo-or-journal',style:{outfit:2,secret:'do-not-send'}}),
     change:m=>box.state=m,reset:()=>box.read=[],depart:()=>{},note:()=>{},sync:r=>box.read=r
    });
    return box
   };
   const host=session(0);
   async function attach(i){
    const guest=session(i),a=new RTCPeerConnection({iceServers:[]}),b=new RTCPeerConnection({iceServers:[]});
    const ready=new Promise((resolve,reject)=>{
     const t=setTimeout(()=>reject(Error('local link timeout')),10000);
     const bind=(pc,ch,owner)=>{
      ch.addEventListener('message',e=>packets.push(e.data));
      ch.onopen=()=>{
       (owner?host:guest).net.manual({host:owner,name:'旅人'+(owner?0:i),channel:ch,pc});
       if(!owner){clearTimeout(t);resolve()}
      }
     };
     bind(a,a.createDataChannel('room'),true);
     b.ondatachannel=e=>bind(b,e.channel,false)
    });
    const gather=async pc=>{await pc.setLocalDescription();while(pc.iceGatheringState!=='complete')await delay(25)};
    await gather(a);await b.setRemoteDescription(a.localDescription);
    await gather(b);await a.setRemoteDescription(b.localDescription);
    await ready;await delay(330)
   }
   for(let i=1;i<=6;i++)await attach(i);
   await delay(750);
   const rosters=members.map(m=>m.read.map(r=>r.name)),denial=members[6].state.message;
   const privateLeak=packets.some(x=>x.includes('no-photo')||x.includes('do-not-send'));
   host.net.leave();await delay(200);
   const closed=members.map(m=>m.state.status);
   return {rosters,denial,closed,privateLeak}
  });
  console.log(result.denial,result.closed);
  assert.ok(result.rosters.slice(0,6).every(a=>a.length===6&&new Set(a).size===6));
  assert.equal(result.rosters[6].length,0);assert.ok(result.denial.includes('已滿'));
  assert.equal(result.privateLeak,false);assert.deepEqual(errors,[]);
  console.log('Six participants, seventh denied, no extra fields forwarded.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
