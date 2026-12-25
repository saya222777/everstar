'use strict';
// Only the hosted version offers room links. Don't put guest or host details in
// the URL. A fragment pre-fills the join form and never initiates a connection.
(()=>{
 if(!['https:','http:'].includes(location.protocol))return;
 const get=id=>document.getElementById(id);
 const dialog=get('partyDialog'),code=get('partyCode'),copy=get('partyCopy');
 const status=get('partyCopyStatus'),room=get('partyRoomCode');
 const valid=/^[A-HJ-NP-Z2-9]{4}(?:-[A-HJ-NP-Z2-9]{4}){2}$/;
 const button=document.createElement('button');
 button.id='partyLink';button.type='button';button.className='pt-main';
 button.textContent='複製邀請連結';
 copy.after(button);
 const fallback=document.createElement('input');
 fallback.type='text';fallback.readOnly=true;fallback.hidden=true;
 fallback.setAttribute('aria-label','手動複製房間邀請連結');
 fallback.id='partyUrl';fallback.addEventListener('click',()=>fallback.select());
 status.after(fallback);
 function clear(){fallback.hidden=true;fallback.value=''}
 dialog.addEventListener('close',clear);
 new MutationObserver(()=>{if(get('partyRoom').hidden)clear()}).observe(get('partyRoom'),{attributeFilter:['hidden']});
 button.addEventListener('click',async()=>{
  const id=room.textContent;
  if(copy.hidden||!valid.test(id))return;
  const link=new URL('./',location.href);
  link.hash='room='+id;
  const stillOpen=()=>dialog.open&&!get('partyRoom').hidden&&room.textContent===id;
  try{
   await navigator.clipboard.writeText(link.href);
   if(stillOpen())status.textContent='已複製邀請連結。請私訊給好友，房間關閉後連結就會失效。'
  }catch{
   if(!stillOpen())return;
   fallback.value=link.href;fallback.hidden=false;fallback.focus();fallback.select();
   status.textContent=touchTravel.enabled?'請長按下方連結並複製，再私訊給好友。':'請按 Ctrl+C 或 ⌘C 複製下方連結，再私訊給好友。'
  }
 });
 function invite(){
  if(!location.hash.startsWith('#room='))return;
  const id=location.hash.slice(6).toUpperCase();
  history.replaceState(null,'',location.pathname+location.search);
  if(dialog.dataset.state!=='idle'||document.querySelector('dialog[open]:not(#partyDialog)')){
   tell('請先離開目前房間或關閉對話框，再打開邀請連結。');return
  }
  if(!dialog.open)get('partyButton').click();
  code.value=valid.test(id)?id:'';
  code.dispatchEvent(new Event('input'));
  get('partyMessage').textContent=code.value?'已填入好友的房號。取個暱稱，按「加入房間」就能會合。':'邀請連結中的房號不完整，請向朋友索取新連結。';
  if(!touchTravel.enabled)get('partyName').focus({preventScroll:true})
 }
 window.addEventListener('hashchange',invite);
 invite()
})();
