'use strict';
function makePartyPanel(actions){
 const byId=id=>document.getElementById(id);
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 const book=byId('book'),tools=document.createElement('div'),dialog=document.createElement('dialog');
 tools.id='partyTools';
 book.before(tools);
 tools.innerHTML='<button id="partyButton" title="好友同行（1）" aria-keyshortcuts="1" aria-haspopup="dialog" aria-controls="partyDialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l1.6 3.5L17 6l-3.4 1.5L12 11l-1.6-3.5L7 6l3.4-1.5Z" fill="currentColor" stroke="none"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="12" r="2.7"/><path d="M1 21a5.2 5.2 0 0 1 10.4 0M12.6 21A5.2 5.2 0 0 1 23 21"/></svg>好友同行<span id="partyHeadcount" hidden></span><kbd>1</kbd></button><button id="partyWave" aria-keyshortcuts="2" title="向房友揮手（2）" hidden>揮手 <kbd>2</kbd></button>';
 tools.prepend(book);
 const shot=document.createElement('button');shot.id='partyShot';shot.hidden=true;
 shot.title='把附近的房友拍進明信片（3）';shot.setAttribute('aria-keyshortcuts','3');
 shot.innerHTML='合照 <kbd>3</kbd>';shot.onclick=()=>{shot.blur();actions.photo()};tools.append(shot);
 dialog.id='partyDialog';
 dialog.setAttribute('aria-labelledby','partyTitle');
 dialog.innerHTML=
 '<div class="pt-banner">'+
 '<svg aria-hidden="true" viewBox="0 0 480 126" class="pt-night">'+
 '<defs><radialGradient id="ptMoonGlow"><stop stop-color="#ffe6a8" stop-opacity=".78"/><stop offset=".37" stop-color="#ffc7ae" stop-opacity=".42"/><stop offset="1" stop-color="#e7afe7" stop-opacity="0"/></radialGradient>'+
 '<path id="ptStar" fill="#ffe3a0" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z"/>'+
 '<g id="ptSpire"><path d="M-13 0v-49h-3l10-16 5-23 5 20 12 19h-3V0Z"/><path d="M-1-85v-16" stroke="#ecd19d"/><path fill="#eac792" d="M0-99l12 3-12 3zM-8-43l2-3 2 3v8h-4zm12 0 2-3 2 3v8H4zM-2-28l2-3 2 3v8h-4z"/></g></defs>'+
 '<circle cx="312" cy="77" r="113" fill="url(#ptMoonGlow)"/><circle cx="312" cy="77" r="41" fill="#ffedbd"/><g fill="none" stroke="#f9d59b" stroke-width=".8"><circle cx="312" cy="77" r="48"/><circle cx="312" cy="77" r="61" stroke-dasharray="1 6"/><path d="M78 75l48-38 53 20 37-32 47 13M349 43l41-17 30 39 46 11" opacity=".7"/></g>'+
 '<g class="pt-spark"><use href="#ptStar" x="78" y="75"/><use href="#ptStar" x="126" y="37"/><use href="#ptStar" x="179" y="57"/><use href="#ptStar" x="216" y="25"/><use href="#ptStar" x="263" y="38"/><use href="#ptStar" x="390" y="26"/><use href="#ptStar" x="420" y="65"/></g>'+
 '<path fill="#867098" d="M0 114Q96 85 185 96Q260 100 293 84Q357 58 420 85L480 66V126H0Z"/>'+
 '<g fill="#514975"><use href="#ptSpire" transform="translate(205 121) scale(.54)"/><use href="#ptSpire" transform="translate(254 124) scale(.7)"/><use href="#ptSpire" transform="translate(384 116) scale(.75)"/><use href="#ptSpire" transform="translate(423 118) scale(.41)"/></g>'+
 '<path fill="#353a60" d="M0 126Q150 97 220 102L318 81L437 99L480 92V126Z"/>'+
 '<g fill="#1a2946"><path d="M244 123v-19h26V86l12-16 9 13h29l8-12 12 13v14h42v12l74-11 24-4v32H0l153-13z"/><use href="#ptSpire" transform="translate(304 122)"/><use href="#ptSpire" transform="translate(275 126) scale(.75)"/><use href="#ptSpire" transform="translate(341 123) scale(.83)"/><use href="#ptSpire" transform="translate(364 125) scale(.54)"/></g>'+
 '<path d="M282 101h49m-101 10h83m-5 0h79" stroke="#dbbc99" stroke-dasharray="2 8" stroke-width="5"/></svg>'+
 '<div class="pt-emblem" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="25" stroke-dasharray="1 3"/><path d="M32 12Q34 21 41 22Q34 23 32 32Q30 23 23 22Q30 21 32 12Z" fill="currentColor"/><path d="M14 33l8-3 6 6-6 8-8-11 11 4 6 11M50 33l-8-3-6 6 6 8 8-11-11 4-6 11"/></svg></div>'+
 '<div><h2 id="partyTitle">好友同行</h2><div id="partyStatus" role="status"></div></div>'+
 '<button type="button" id="partyClose" title="關閉（Esc）" aria-label="關閉好友同行">×</button></div>'+
 '<div class="pt-content">'+
 '<div id="partyMessage" role="status"></div>'+
 '<form id="partyForm" novalidate autocomplete="off">'+
 '<div class="pt-name"><label for="partyName">同行暱稱</label><input id="partyName" placeholder="取個暱稱" dir="auto" aria-describedby="partyNameHint" spellcheck="false"><span id="partyNameHint">1 至 10 字</span></div>'+
 '<div class="pt-options"><div><h3>邀請好友</h3><p>建立房間，分享房號。<br>每房最多 <span id="partyMax">6</span> 人，含房主。</p><button type="button" id="partyHost" class="pt-main">建立房間</button></div>'+
 '<div><h3><label for="partyCode">輸入房號</label></h3><input id="partyCode" placeholder="XXXX-XXXX-XXXX" spellcheck="false" autocapitalize="characters" dir="ltr"><button id="partyJoin" type="submit">加入房間</button></div></div>'+
 '<p id="partyProblem" role="alert"></p>'+
 '<aside class="pt-privacy"><strong>持有房號的人都能加入，請只分享給信任的朋友。</strong><p>PeerJS 與 Google STUN 協助建立連線，對方可能看見你的網路位址。</p><p>房友間同步暱稱、動作、位置與服裝，戶外光線與天候跟隨房主。<br>私人紀念照與存檔不會同步。</p></aside></form>'+
 '<div id="partyRoom" hidden>'+
 '<div class="pt-ticket"><div><small id="partyRoomHint">房號</small><strong id="partyRoomCode" dir="ltr"></strong></div><button type="button" id="partyCopy">複製房號</button></div>'+
 '<div id="partyCopyStatus" role="status"></div>'+
 '<h3 class="pt-list-title">同行名冊 <span id="partyCount"></span></h3>'+
 '<ul id="partyPlayers"></ul><div id="partyEmpty"></div>'+
 '<p class="pt-light">戶外光線與天候跟隨房主。回到遊戲後，按 2 向房友揮手。</p></div>'+
 '<div id="partyBusy" aria-hidden="true" hidden><span></span></div>'+
 '<div class="pt-foot"><button type="button" id="partyManual" hidden>手動配對</button><button type="button" id="partyLeave" hidden>離開房間</button><button type="button" id="partyRetry" class="pt-main" hidden>重試連線</button><button type="button" id="partyResume">繼續單人探索</button></div></div>';
 document.body.append(dialog);

 const nameField=byId('partyName'),codeField=byId('partyCode'),problem=byId('partyProblem'),copyStatus=byId('partyCopyStatus');
 const labels={idle:'離線單人',opening:'正在建立房間',joining:'正在加入房間',waiting:'等待好友加入',online:'已連線',retrying:'正在重新連線',error:'連線中斷'};
 const fallbacks={opening:'正在準備房間，請稍候。',joining:'正在向房主發出連線邀請。',retrying:'正在嘗試重新建立連線。',error:'目前無法連線，可以重試或繼續單人探索。'};
 let current={},dirtyName=false;
 function open(){
  if(dialog.open)return;
  stop();
  render(current);
  dialog.showModal();
  dialog.scrollTop=0;
  if(current.status==='idle'&&matchMedia('(pointer:fine)').matches)nameField.focus({preventScroll:true});
 }
 function close(){if(dialog.open)dialog.close()}
 for(const key of ['keydown','keyup'])dialog.addEventListener(key,e=>e.stopPropagation());
 dialog.addEventListener('close',()=>{
  if(!document.querySelector('dialog[open]'))document.activeElement?.blur();
 });
 byId('partyButton').onclick=open;
 byId('partyClose').onclick=byId('partyResume').onclick=close;
 byId('partyWave').onclick=e=>{e.currentTarget.blur();actions.wave()};
 byId('partyRetry').onclick=()=>actions.retry();
 byId('partyLeave').onclick=()=>actions.leave();
 byId('partyManual').onclick=()=>actions.manual?.(nameField.value.trim()||'');

 const codeDigits=s=>s.normalize('NFKC').toUpperCase().replace(/[\s-]/g,'');
 const formatted=s=>codeDigits(s).match(/.{1,4}/g)?.join('-')||'';
 function clearProblem(){
  text(problem,'');
  nameField.removeAttribute('aria-invalid');
  codeField.removeAttribute('aria-invalid');
 }
 function invalid(node,message){
  text(problem,message);
  node.setAttribute('aria-invalid','true');
  node.focus();
 }
 nameField.oninput=()=>{dirtyName=true;clearProblem()};
 codeField.oninput=e=>{
  clearProblem();
  const raw=codeField.value;
  if(e.isComposing||!/^[A-Z0-9]{0,12}$/.test(codeDigits(raw)))return;
  const pos=codeDigits(raw.slice(0,codeField.selectionStart)).length;
  codeField.value=formatted(raw);
  const caret=pos+Math.floor(Math.max(pos-1,0)/4);
  codeField.setSelectionRange(caret,caret);
 };
 function connect(host){
  clearProblem();
  const name=nameField.value.trim();
  if(!name||Array.from(name).length>10)return invalid(nameField,'請輸入 1 至 10 字的同行暱稱。');
  if(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/.test(name))return invalid(nameField,'暱稱不可使用角括號或隱藏字元。');
  if(host)return actions.host(name);
  const key=codeDigits(codeField.value);
  if(!/^[A-Z0-9]{12}$/.test(key))return invalid(codeField,'請輸入 12 碼房號，由英文字母或數字組成。');
  if(/[01IO]/.test(key))return invalid(codeField,'房號不含數字 0、1 或英文字母 I、O，請核對後再試。');
  actions.join(name,formatted(codeField.value));
 }
 byId('partyHost').onclick=()=>connect(true);
 byId('partyForm').onsubmit=e=>{e.preventDefault();connect(false)};
 byId('partyCopy').onclick=async()=>{
  const code=byId('partyRoomCode').textContent;
  const confirm=ok=>{if(code===byId('partyRoomCode').textContent)text(copyStatus,ok?'已複製房號，只分享給信任的朋友。':'請選取房號後按 Ctrl+C 或 ⌘C 複製。')};
  try{await navigator.clipboard.writeText(code);confirm(true)}catch{
   if(!dialog.open||code!==byId('partyRoomCode').textContent)return;
   const selection=getSelection(),range=document.createRange();
   range.selectNodeContents(byId('partyRoomCode'));
   selection.removeAllRanges();selection.addRange(range);
   let ok=false;
   try{ok=document.execCommand('copy')}catch{}
   if(ok)selection.removeAllRanges();
   confirm(ok);
  }
 };

 // Preserve focus and button targets while distances change.
 const rows=new Map(),self=Symbol('self'),list=byId('partyPlayers');
 function makeRow(id){
  const row=document.createElement('li');
  row.innerHTML='<span class="pt-badge" aria-hidden="true"></span><div class="pt-person"><div><bdi></bdi><small></small></div><div class="pt-place"></div></div>';
  const entry={row,badge:row.children[0],name:row.querySelector('bdi'),role:row.querySelector('small'),place:row.querySelector('.pt-place')};
  if(id!==self){
   const meet=document.createElement('button'),kick=document.createElement('button');
   meet.dataset.meet=id;meet.textContent='前往會合';
   kick.dataset.kick=id;kick.textContent='移出';kick.className='pt-remove';
   meet.onclick=()=>{close();actions.meet(id)};
   kick.onclick=()=>actions.kick(id);
   row.append(meet,kick);
   entry.meet=meet;entry.kick=kick;
  }
  rows.set(id,entry);
  list.append(row);
  return entry;
 }
 function showMember(p,id){
  const u=rows.get(id)||makeRow(id),me=id===self;
  text(u.badge,p.host?'♛':me?'✧':'✦');
  text(u.name,p.name);
  text(u.role,p.host?(me?'你・房主':'房主'):(me?'你':''));
  const distance=me?'':Number.isFinite(p.distance)?' ‧ '+Math.round(p.distance)+' 公尺':' ‧ 不同區域';
  text(u.place,(p.place||'探索中')+distance+(p.riding?' ‧ 巡遊中':''));
  if(!me){
   u.kick.hidden=!current.host;
   u.kick.setAttribute('aria-label','移出 '+p.name);
   u.meet.setAttribute('aria-label','前往會合 '+p.name);
  }
 }
 function render(model){
  const {status='idle',name='',host=false,players=[],max=6,code=''}=current=model;
  const idle=status==='idle',error=status==='error',room=status==='waiting'||status==='online',busy=!idle&&!error&&!room;
  const active=document.activeElement,wasInside=dialog.contains(active);
  dialog.dataset.state=status;
  text(byId('partyStatus'),labels[status]);
  text(byId('partyMessage'),model.message||fallbacks[status]||'');
  byId('partyButton').dataset.state=status;
  byId('partyWave').hidden=byId('partyHeadcount').hidden=!room;
  shot.hidden=!room||!players.length;
  text(byId('partyHeadcount'),String(players.length+1));
  byId('partyForm').hidden=!idle;
  byId('partyRoom').hidden=!room;
  byId('partyBusy').hidden=!busy;
  byId('partyManual').hidden=!actions.manual||!(idle||error||(host&&room));
  byId('partyLeave').hidden=idle;
  text(byId('partyLeave'),error?'返回單人':busy?'取消連線':host?'關閉房間':'離開房間');
  byId('partyRetry').hidden=!error;
  byId('partyResume').hidden=error;
  text(byId('partyResume'),idle?'繼續單人探索':'回到遊戲');
  text(byId('partyMax'),String(max));
  if(room)dirtyName=false;
  if(!dirtyName&&name&&nameField.value!==name)nameField.value=name;
  if(room){
   const displayCode=code?formatted(code):'手動配對房';
   if(byId('partyRoomCode').textContent!==displayCode)text(copyStatus,'');
   text(byId('partyRoomCode'),displayCode);
   text(byId('partyRoomHint'),code?'房號 ‧ 請只分享給信任的朋友':host?'使用手動配對即可繼續邀請好友':'由房主邀請好友加入');
   byId('partyCopy').hidden=!code;
   text(byId('partyCount'),(players.length+1)+' / '+max);
   const present=new Set(players.map(p=>p.id));
   for(const [id,u] of rows)if(id!==self&&!present.has(id)){u.row.remove();rows.delete(id)}
   showMember({name,host,place:byId('zone')?.textContent},self);
   for(const p of players)showMember(p,p.id);
   text(byId('partyEmpty'),players.length?'':'還沒有其他房友。你可以先回到學院探索，等朋友來會合。');
  }else{
   if(rows.size){rows.clear();list.replaceChildren()}
   text(copyStatus,'');
  }
  if(!idle)clearProblem();
  if(dialog.open&&wasInside&&(!dialog.contains(active)||active.closest('[hidden]')))byId('partyClose').focus({preventScroll:true});
 }
 render({status:'idle'});
 return {render,open,close,isOpen:()=>dialog.open};
}
