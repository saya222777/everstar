'use strict';

// Two complete, non-trickled descriptions. The game owns the connection only
// after a reliable, ordered channel has opened and our listeners are gone.
function makeManualParty(){
 const prefix='MSA1.',label='evenstar-manual-v1',limit=65536;
 const cleanName=s=>Array.from(s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff<>]/g,'').trim()).slice(0,10).join('');
 let dismiss=null;
 function close(){if(dismiss)dismiss()}
 function newSession(){
  return Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
 }
 function validSDP(s){
  if(typeof s!=='string'||s.length>48000||!s.startsWith('v=0')||/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(s))return false;
  const media=s.match(/^m=.*$/gm);
  return media?.length===1&&/^m=application \d+ (?:UDP\/)?DTLS\/SCTP (?:webrtc-datachannel|\d+)$/.test(media[0])&&
   /^a=candidate:.+/m.test(s)&&/^a=ice-ufrag:.+/m.test(s)&&/^a=ice-pwd:.+/m.test(s)&&
   /^a=fingerprint:.+/m.test(s)&&/^a=sctp(?:-port|map):\d+/m.test(s)
 }
 function pack({type,sdp},session){
  const bytes=new TextEncoder().encode(JSON.stringify({type,sdp,session}));
  let binary='';
  for(const n of bytes)binary+=String.fromCharCode(n);
  return prefix+btoa(binary)
 }
 function unpack(raw,expected){
  const kind=expected?'回信':'邀請';
  if(raw.length>limit)return '這段文字太長了。請只貼上一封完整的信。';
  if(!raw.trim())return '請貼上對方傳來的'+kind+'全文。';
  const code=raw.replace(/\s/g,'');
  if(!code.startsWith(prefix))return '請貼上從 '+prefix+' 開始的整封信。12 碼房號請回到上一個視窗使用。';
  let data;
  try{
   const bytes=Uint8Array.from(atob(code.slice(prefix.length)),c=>c.charCodeAt(0));
   data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  }catch{}
  if(!data||!['offer','answer'].includes(data.type)||typeof data.session!=='string'||
   !/^[0-9a-f]{24}$/.test(data.session)||!validSDP(data.sdp))
   return '信件不完整或格式有誤。請對方再複製一次'+kind+'全文。';
  if(expected){
   if(data.type!=='answer')return '這是邀請。請貼上好友產生的回信。';
   if(expected!==data.session)return '這封回信屬於另一份邀請。請好友使用本次邀請重新回信。'
  }else if(data.type!=='offer')return '這是回信。請向房主要一份新邀請。';
  return {session:data.session,description:{type:data.type,sdp:data.sdp}}
 }
 function open({name='',hosting=false,connect,cancel}){
  close();
  const dialog=document.createElement('dialog');
  dialog.id='manualParty';
  dialog.lang='zh-Hant';
  dialog.setAttribute('aria-labelledby','mpTitle');
  dialog.setAttribute('aria-describedby','mpHint');
  dialog.innerHTML=`
   <div class="mpHead">
    <svg class="mpSeal" viewBox="0 0 72 72" fill="none" stroke="currentColor" aria-hidden="true">
     <circle cx="36" cy="36" r="30" stroke-dasharray="1 3.2"/><path d="M36 1 71 36 36 71 1 36Z" opacity=".75"/>
     <circle cx="36" cy="36" r="25" fill="#162a42" stroke-width="1.4"/>
     <path d="m19 30 17-11 17 11v17H19Z" fill="#38465c"/><path d="m19 30 17 11 17-11M19 47l13-9m8 0 13 9"/>
     <path fill="currentColor" d="m36 27 2.5 7.5L46 37l-7.5 2.5L36 47l-2.5-7.5L26 37l7.5-2.5Z"/>
    </svg>
    <div><small>暮星學院　✦　同行信箋</small><h2 id="mpTitle">手動配對</h2></div>
    <button id="mpClose" aria-label="關閉並返回房間選單" title="返回房間選單（Esc）">×</button>
   </div>
   <p id="mpHint"></p>
   <div id="mpSetup">
    <label class="mpRow" for="mpName">你的暱稱
     <input id="mpName" type="text" required maxlength="20" autocomplete="off" placeholder="輸入 1 至 10 字" spellcheck="false" dir="auto">
    </label>
    <label class="mpOption"><input id="mpStun" type="checkbox"><span>使用 Google STUN 協助跨網路配對</span></label>
    <p class="mpNote">同一個 Wi-Fi 不必勾選。勾選後需上網，好友可能看見你的公網 IP。</p>
   </div>
   <div id="mpMail">
    <div id="mpSend" hidden>
     <label for="mpOutput" id="mpOutLabel"></label>
     <textarea id="mpOutput" readonly rows="3" spellcheck="false" dir="ltr"></textarea>
     <button id="mpCopy">複製全文</button>
     <p id="mpCopied" role="status"></p>
    </div>
    <div id="mpReceive" hidden>
     <label for="mpInput" id="mpInLabel"></label>
     <textarea id="mpInput" rows="3" maxlength="65536" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" placeholder="貼上 MSA1. 開頭的全文"></textarea>
     <button class="mpGold" id="mpSubmit"></button>
    </div>
   </div>
   <p id="mpStatus" role="status" tabindex="-1"></p>
   <p id="mpError" role="alert"></p>
   <div id="mpChoice">
    <button class="mpGold" id="mpHost"></button>
    <button id="mpJoin">我有邀請</button>
   </div>
   <div class="mpBottom"><button id="mpBack" hidden>重新配對</button>
    <span>信件含網路位址，請只和信任的好友交換。</span>
   </div>`;
  const get=id=>dialog.querySelector('#mp'+id);
  const nickname=get('Name'),stun=get('Stun'),input=get('Input'),output=get('Output');
  const status=get('Status'),error=get('Error'),copy=get('Copy'),submit=get('Submit');
  nickname.value=cleanName(String(name??''));
  nickname.readOnly=!!(hosting&&nickname.value);
  get('Host').textContent=hosting?'再邀請一位好友':'建立邀請';
  get('Join').hidden=hosting;
  const lifetime=new AbortController();
  const listen=(target,event,handler)=>target.addEventListener(event,handler,{signal:lifetime.signal});
  let attempt=null,disposed=false;
  function release(transfer=false){
   const a=attempt;
   attempt=null;
   if(!a)return;
   clearTimeout(a.timer);
   a.listeners.abort();
   if(!transfer){
    a.channel?.close();
    a.pc.close()
   }
  }
  function finish(notify=false,transfer=false){
   if(disposed)return;
   disposed=true;
   dismiss=null;
   lifetime.abort();
   release(transfer);
   input.value=output.value='';
   if(dialog.open)dialog.close();
   dialog.remove();
   if(notify)cancel()
  }
  dismiss=()=>finish();
  function view(stage,hint,message=''){
   const start=stage==='start',join=stage==='join',offer=stage==='offer',answer=stage==='answer';
   get('Hint').textContent=hint;
   get('Setup').hidden=!start&&!join;
   get('Choice').hidden=!start;
   get('Send').hidden=!offer&&!answer;
   get('Receive').hidden=!join&&!offer;
   get('OutLabel').textContent=offer?'①　將這份邀請傳給好友':'②　將這封回信傳給房主';
   get('InLabel').textContent=offer?'②　貼上好友的回信':'①　貼上房主的邀請';
   submit.textContent=offer?'確認連線':'產生回信';
   get('Back').hidden=start;
   get('Back').textContent=join?'返回':'重新配對';
   status.textContent=message;
   error.textContent=get('Copied').textContent='';
   nickname.removeAttribute('aria-invalid');
   input.removeAttribute('aria-invalid');
   if(dialog.open)(start?nickname:join?input:offer||answer?copy:status).focus()
  }
  function reset(reason=''){
   release();
   input.value=output.value='';
   view('start',hosting?'每份邀請只給一位好友。傳出邀請後，貼上對方的回信，讓好友加入房間。':
    '同一個 Wi-Fi 下可離線配對。由一人建立邀請，私下傳給好友。收信的人選「我有邀請」並回信。');
   error.textContent=reason
  }
  function invalid(el,reason){
   error.textContent=reason;
   el.setAttribute('aria-invalid','true');
   el.focus();
   el.select()
  }
  function readName(){
   const value=nickname.value.trim();
   if(!value||value!==cleanName(value)){
    invalid(nickname,'請填寫 1 至 10 字的暱稱。');
    return ''
   }
   return value
  }
  function timer(a,seconds,message){
   clearTimeout(a.timer);
   a.timer=setTimeout(()=>{if(a===attempt)reset(message)},seconds*1000)
  }
  const failed='無法建立連線。請確認雙方能在同一個 Wi-Fi 互通，再交換一份新邀請。';
  function listenForChannel(a,channel){
   if(a!==attempt||a.channel||channel.label!==label||!channel.ordered||
    channel.maxRetransmits!=null||channel.maxPacketLifeTime!=null){
    channel.close();
    if(a===attempt&&!a.channel)reset('收到不相容的連線。請使用相同版本的遊戲重試。');
    return
   }
   a.channel=channel;
   const onOpen=()=>{
    if(a!==attempt||channel.readyState!=='open')return;
    if(!dialog.open)return finish(true);
    finish(false,true);
    connect({host:a.host,name:a.name,channel,pc:a.pc})
   };
   const onLost=()=>{if(a===attempt)reset(failed)};
   const options={signal:a.listeners.signal};
   channel.addEventListener('open',onOpen,options);
   channel.addEventListener('close',onLost,options);
   channel.addEventListener('error',onLost,options);
   if(channel.readyState==='open')onOpen()
  }
  async function begin(localName,letter){
   if(disposed||attempt)return;
   const host=!letter;
   let a;
   try{
    const session=letter?.session||newSession();
    const pc=new RTCPeerConnection({iceServers:stun.checked?[{urls:'stun:stun.l.google.com:19302'}]:[]});
    a=attempt={host,name:localName,pc,listeners:new AbortController(),session};
    const on=(type,fn)=>pc.addEventListener(type,fn,{signal:a.listeners.signal});
    const check=()=>{
     if(a===attempt&&(['closed','failed'].includes(pc.connectionState)||pc.iceConnectionState==='failed'))reset(failed)
    };
    on('connectionstatechange',check);
    on('iceconnectionstatechange',check);
    on('datachannel',event=>listenForChannel(a,event.channel));
    // Wait for both the SDP and all candidates, in either event order.
    function publish(){
     if(a!==attempt||!a.localReady||a.published||(!a.gathered&&pc.iceGatheringState!=='complete'))return;
     const local=pc.localDescription;
     if(!validSDP(local?.sdp))return reset('找不到可用的連線位址。請檢查本機網路，或在可上網時勾選 Google STUN。');
     const code=pack(local,a.session);
     if(code.length>limit)return reset('網路位址清單太長，請關閉未使用的網路介面後再試。');
     a.published=true;
     input.value='';
     output.value=code;
     view(host?'offer':'answer',host?'複製邀請全文，私下傳給一位好友。等對方產生回信後，請在此貼上。':
      '複製完整回信交給房主。房主確認連線後，你就會自動加入。','配對完成前，請保持此視窗開啟。');
     timer(a,300,host?'等待回信逾時，請重新產生邀請。':'等待房主確認逾時，請向房主要一份新邀請。')
    }
    on('icegatheringstatechange',publish);
    on('icecandidate',e=>{if(!e.candidate){a.gathered=true;publish()}});
    view('prepare',host?'正在準備你的邀請。':'正在準備給房主的回信。','正在收集連線位址，請稍候…');
    timer(a,24,'收集連線位址逾時。若在同一個 Wi-Fi，請取消勾選 Google STUN 後再試。');
    if(host)listenForChannel(a,pc.createDataChannel(label,{ordered:true}));
    else await pc.setRemoteDescription(letter.description);
    if(a!==attempt)return;
    const local=host?await pc.createOffer():await pc.createAnswer();
    if(a!==attempt)return;
    await pc.setLocalDescription(local);
    if(a!==attempt)return;
    a.localReady=true;
    publish()
   }catch{
    if(!disposed&&(!a||a===attempt))reset(a?failed:'無法啟動 WebRTC，請使用支援此功能的瀏覽器。')
   }
  }
  async function accept(){
   const a=attempt;
   if(a&&(!a.host||!a.published||a.accepting))return;
   const ownName=a?a.name:readName();
   if(!ownName)return;
   const letter=unpack(input.value,a?.session);
   if(typeof letter==='string')return invalid(input,letter);
   if(!a)return begin(ownName,letter);
   a.accepting=true;
   view('connecting','回信已收到。','正在和好友建立連線…');
   timer(a,40,failed);
   try{await a.pc.setRemoteDescription(letter.description)}
   catch{if(a===attempt)reset('無法讀取回信，請和好友重新交換邀請。')}
  }
  async function copyAll(){
   const a=attempt;
   if(!a||!output.value)return;
   const text=output.value;
   output.focus();
   output.select();
   let ok=false;
   try{
    if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);ok=true}
    else ok=document.execCommand('copy')
   }catch{}
   if(a!==attempt||a.accepting)return;
   get('Copied').textContent=ok?'已複製全文。':'已全選，請按 Ctrl+C、⌘C 或長按複製。'
  }
  for(const type of ['keydown','keyup','keypress']){
   listen(dialog,type,e=>e.stopPropagation());
   // Chrome temporarily targets the page when tabbing past the last control.
   listen(document,type,e=>{
    if(dialog.open&&(e.target===document.body||e.target===document.documentElement))e.stopPropagation()
   })
  }
  listen(dialog,'cancel',e=>{e.preventDefault();finish(true)});
  listen(dialog,'close',()=>finish(true));
  listen(get('Close'),'click',()=>finish(true));
  listen(get('Back'),'click',()=>reset());
  listen(get('Host'),'click',()=>{const value=readName();if(value)begin(value)});
  listen(get('Join'),'click',()=>{if(!hosting)view('join','貼上好友傳來的邀請，再產生一封回信給對方。')});
  listen(submit,'click',accept);
  listen(copy,'click',copyAll);
  listen(input,'paste',e=>{
   if((e.clipboardData?.getData('text/plain')||'').length>limit){
    e.preventDefault();
    invalid(input,'這段文字太長了。請只貼上一封完整的信。')
   }
  });
  // maxlength counts UTF-16 units. Also enforce the game's ten-codepoint
  // nickname limit without splitting a supplementary character or ongoing IME.
  function clipName(e){
   if(!e.isComposing&&Array.from(nickname.value).length>10)
    nickname.value=Array.from(nickname.value).slice(0,10).join('')
  }
  listen(nickname,'input',clipName);
  listen(nickname,'compositionend',clipName);
  for(const field of [nickname,input])listen(field,'input',()=>{
   error.textContent='';
   field.removeAttribute('aria-invalid')
  });
  reset();
  document.body.append(dialog);
  dialog.showModal();
  (nickname.value?get('Host'):nickname).focus()
 }
 return {open,close}
}
