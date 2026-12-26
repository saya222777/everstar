'use strict';
// One browser hosts the room. A guest can send only its own pose. The host
// assigns the seat number and sends complete snapshots, including itself.
function makePartyNetwork(api){
 const MAX=6,alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>alphabet[b&31]).join('');
 const cleanName=s=>typeof s==='string'?Array.from(s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g,'').trim()).slice(0,10).join(''):'';
 const validId=id=>typeof id==='string'&&/^[0-5]$/.test(id);
 const scalar=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max?v:0;
 const int=(v,max)=>Math.floor(scalar(v,max));
 const rounded=v=>Math.round(v*1000)/1000;
 // Both the original sender and the forwarding host whitelist every field.
 function pose(p){
  if(!p||!zones.has(p.zone)||![p.x,p.z,p.a].every(v=>Number.isFinite(v)&&Math.abs(v)<=256))return null;
  const s=p.style||{};
  // An optional offset, never a world altitude. Older peers omit it.
  const jump=p.riding===true?0:rounded(scalar(p.jump,1.1));
  return {zone:p.zone,x:rounded(p.x),z:rounded(p.z),a:rounded(p.a),jump,run:rounded(scalar(p.run,1)),wave:rounded(scalar(p.wave,1)),
   seated:p.seated===true&&p.zone==='campus'&&Math.abs(Math.abs(p.x)-6.05)<.1&&Math.abs(p.z-31)<1.4&&!jump&&!p.riding,
   cat:int(p.cat,3),riding:p.riding===true,style:{outfit:int(s.outfit,5),dye:int(s.dye,4),specs:!!s.specs,twin:!!s.twin,
   cape:s.cape!==false,wings:!!s.wings,crown:!!s.crown,lamp:!!s.lamp}}
 }
 const seat=(id,name,p)=>({id,name,...p});
 const notice={full:'這間房已滿，最多 6 人。',closed:'房主已結束同行。',removed:'你已離開這間房。',wrong:'無法加入，請核對房號和遊戲版本。'};
 const offline='連不上配對服務。可以重試，或改用手動配對。';
 const notFound='找不到這個房間。請核對房號，並確認房主仍在學院裡。';
 const timeout='未能和房主連線。請檢查網路，或改用手動配對。';
 const links=new Set(), pending=new Set();
 let status='idle',message='',host=false,code='',name='',me=null,session='',peer=null,generation=0;
 let retries=0,deadline=0,nextTry=0,lastUpdate=0,lastSent='',clock=null,onlineOnce=false;
 let signalLost=0,roomOpen=false;
 const model=()=>({max:MAX,status,message,host,name,code:code.match(/.{1,4}/g)?.join('-')||''});
 function set(state,msg=''){status=state;message=msg;api.change(model())}
 function refreshHost(msg=''){
  if(host&&roomOpen)set([...links].some(l=>l.id)?'online':'waiting',msg||(signalLost?'既有連線可繼續，正在恢復房號配對。':''))
 }
 function send(l,obj){
  const dc=l.channel;
  if(dc.readyState!=='open'||dc.bufferedAmount>32768)return false;
  try{dc.send(JSON.stringify(obj));return true}catch{return false}
 }
 function drop(l,reason){
  if(!links.delete(l))return;
  if(reason)send(l,{end:reason});
  if(l.conn)l.conn.close();
  else {l.channel.close();l.pc.close()}
  if(l.id&&host)api.depart(l.id,l.name);
  lastSent=''
 }
 function clear(reason){
  generation++;roomOpen=false;signalLost=0;deadline=nextTry=lastUpdate=0;lastSent='';
  clearInterval(clock);clock=null;
  for(const l of [...links])drop(l,reason);
  for(const c of pending)c.close();
  pending.clear();peer?.destroy();peer=null;me=null;api.reset()
 }
 function leave(){
  clear(host?'closed':'bye');host=false;code='';onlineOnce=false;retries=0;set('idle')
 }
 function fail(msg,canRetry=false){
  clear();
  if(canRetry&&code&&onlineOnce&&retries<3){
   nextTry=performance.now()+[900,2300,4500][retries++];
   set('retrying','連線中斷，正在重新會合…（'+retries+' / 3）');
   const version=generation;
   setTimeout(()=>{if(version===generation&&status==='retrying')openCloud()},Math.max(0,nextTry-performance.now()));
  }else{
   set('error',msg);api.note(msg)
  }
 }
 function disconnected(l){
  if(!links.has(l))return;
  drop(l);
  if(host)refreshHost();
  else fail(code?timeout:'手動連線已中斷。請重新交換邀請與回信。',true)
 }
 function receive(l,text){
  if(!links.has(l)||typeof text!=='string'||text.length>(host?1350:4800))return;
  const now=performance.now();
  if(now-l.bucket>1000){l.bucket=now;l.count=0}
  if(++l.count>64)return;
  let data;try{data=JSON.parse(text)}catch{return}
  if(!data||typeof data!=='object')return;
  if(host){
   if(data.end==='bye'){disconnected(l);return}
   const p=pose(data.pose);if(!p)return;
   if(!l.id){
    const who=cleanName(data.name);
    if(data.v!==1||!who||data.key!==(l.conn?code:'')||!(/^[A-Z2-9]{20}$/.test(data.session))){drop(l,'wrong');return}
    const existing=[...links].find(other=>other.id&&other.session===data.session);
    if(existing)drop(existing);
    const openSeat=['1','2','3','4','5'].find(id=>![...links].some(u=>u.id===id));
    if(!openSeat){drop(l,'full');return}
    l.id=openSeat;l.name=who;l.session=data.session;lastSent='';refreshHost()
   }
   l.pose=p;l.last=now
  }else{
   if(Object.hasOwn(notice,data.end)){fail(notice[data.end]);return}
   if(!validId(data.you)||data.you==='0'||!Array.isArray(data.rows)||data.rows.length>MAX||data.rows.length<2)return;
   const list=[],ids=new Set();
   for(const entry of data.rows){
    const p=pose(entry),who=cleanName(entry?.name);
    if(!p||!who||!validId(entry.id)||ids.has(entry.id))return;
    ids.add(entry.id);list.push(seat(entry.id,who,p))
   }
   if(!ids.has('0')||!ids.has(data.you))return;
   l.last=now;
   if(!me){
    me=data.you;onlineOnce=true;deadline=retries=0;set('online');
    if(peer&&!peer.disconnected)peer.disconnect()
   }
   api.sync(list,me,{night:data.night===true,morning:data.morning===true,weather:int(data.weather,3)})
  }
 }
 function attach(channel,pc,conn=null){
  if(channel.readyState!=='open'){conn?.close();pc.close();return}
  const t=performance.now(),l={channel,pc,conn,last:t,bucket:t,count:0};
  links.add(l);
  channel.addEventListener('message',e=>receive(l,e.data));
  channel.addEventListener('close',()=>disconnected(l));
  channel.addEventListener('error',()=>disconnected(l));
  pc.addEventListener('connectionstatechange',()=>{if(['closed','failed'].includes(pc.connectionState))disconnected(l)});
  if(conn)conn.on('close',()=>disconnected(l));
  if(host){if(links.size>MAX+2)drop(l,'full')}
  else{lastSent='';pump()}
 }
 function pump(){
  const now=performance.now();
  if(deadline&&now>deadline){fail(host?offline:timeout,!host);return}
  if(signalLost&&host&&now>nextTry&&peer){
   nextTry=now+4500;
   if(peer.disconnected&&!peer.destroyed){try{peer.reconnect()}catch{}}
  }
  for(const l of links){
   if(now-l.last>(host&&!l.id?13500:37000))disconnected(l)
  }
  if(!links.size)return;
  const p=pose(api.pose());if(!p)return;
  if(host){
   const rows=[seat('0',name,p)];
   for(const l of links)if(l.id)rows.push(seat(l.id,l.name,l.pose));
   const state={rows,night,morning,weather:weather.mode()};
   const key=JSON.stringify(state);
   if(key===lastSent&&now-lastUpdate<950)return;
   lastUpdate=now;lastSent=key;
   for(const l of links)if(l.id)send(l,{...state,you:l.id});
   api.sync(rows,'0',null)
  }else{
   const l=links.values().next().value;
   const key=JSON.stringify(p);
   if(key===lastSent&&now-lastUpdate<(me?950:420))return;
   if(send(l,me?{pose:p}:{v:1,session,name,key:code,pose:p})){lastSent=key;lastUpdate=now}
  }
 }
 function start(){clearInterval(clock);clock=setInterval(pump,70)}
 function handshake(c,version){
  if(version!==generation||c.serialization!=='raw'||c.label!=='evenstar-v1'||pending.size>6){c.close();return}
  pending.add(c);
  const expiry=setTimeout(()=>{if(pending.delete(c))c.close()},21000);
  function release(){clearTimeout(expiry);pending.delete(c)}
  c.on('error',()=>{release();if(c.open)c.close()});
  c.on('close',release);
  c.on('open',()=>{
   release();
   if(version!==generation||(!host&&links.size)){c.close();return}
   attach(c.dataChannel,c.peerConnection,c)
  })
 }
 async function openCloud(){
  const version=++generation;
  set(host?'opening':'joining',host?'正在點亮房間的星燈…':'正在尋找房主…');
  deadline=performance.now()+26000;start();
  try{
   // Keep the actual room invitation out of the broker's routing IDs.
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('evenstar-v1:'+code)));
   if(version!==generation)return;
   const id='es1-'+Array.from(digest.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
   const target=peer=new Peer(host?id:'es1g-'+token(22),{secure:true,debug:0});
   target.on('open',()=>{
    if(version!==generation)return;
    if(host){roomOpen=true;me='0';deadline=signalLost=nextTry=0;refreshHost();return}
    if(!links.size&&!pending.size)handshake(target.connect(id,{label:'evenstar-v1',serialization:'raw',reliable:true}),version)
   });
   target.on('connection',c=>{
    if(version!==generation||!host||!roomOpen){c.close();return}
    handshake(c,version)
   });
   target.on('call',c=>c.close());
   target.on('disconnected',()=>{
    if(version!==generation||!host||!roomOpen)return;
    if(!signalLost)signalLost=performance.now();
    nextTry=performance.now()+2000;refreshHost()
   });
   target.on('error',err=>{
    if(version!==generation)return;
    if(host&&roomOpen){
     if(err.type==='unavailable-id'||target.destroyed){
      code='';signalLost=0;refreshHost('房號失效。現有同伴仍可同行，請用手動配對邀人。')
     }else if(!signalLost&&target.disconnected){signalLost=performance.now();refreshHost()}
     return
    }
    if(me)return;
    const msg=err.type==='peer-unavailable'?notFound:err.type==='webrtc'?timeout:offline;
    fail(msg,!host)
   })
  }catch{if(version===generation)fail(offline)}
 }
 function begin(asHost,n,c){
  const who=cleanName(n),key=String(c||'').toUpperCase().replace(/[-\s]/g,'');
  if(!who){set('error','請輸入暱稱。');return}
  if(!asHost&&(!/^[A-Z2-9]{12}$/.test(key)||[...key].some(k=>!alphabet.includes(k)))){
   set('error','請輸入完整的 12 碼房號。');return
  }
  clear();host=asHost;code=host?token(12):key;name=who;session=token(20);onlineOnce=false;retries=0;
  openCloud()
 }
 function manual({host:owner,name:n,channel,pc}){
  if(!roomOpen){
   clear();host=owner;name=cleanName(n)||'旅人';session=token(20);code='';onlineOnce=false;retries=0;
   if(host){me='0';roomOpen=true;refreshHost()}
   else{set('joining','正在和房主握手…');deadline=performance.now()+16000}
   start()
  }
  attach(channel,pc)
 }
 return {model,manual,leave,
  host:n=>begin(true,n),join:(n,c)=>begin(false,n,c),
  retry(){if(!code||!name){leave();return}begin(host,name,code)},
  kick(id){if(host){for(const l of links)if(l.id===String(id))drop(l,'removed');refreshHost()}},
  hosting:()=>host&&roomOpen,connected:()=>roomOpen||!!me
 }
}
