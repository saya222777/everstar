'use strict';
// This optional picture frame never makes a network request. The player chooses
// whether to save a new standalone copy with the picture inside it.
const portrait=paint(1536,864,(ctx,w,h)=>{
 const g=ctx.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#192342');g.addColorStop(.58,'#61557e');g.addColorStop(1,'#fa9668');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<160;i++)compassStar(ctx,rand(0,w),rand(0,h),rand(2,11),4,'#f9d39c');
 crest(ctx,w/2,h*.45,305);
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.moveTo(0,h);
  for(let i=0;i<35;i++)ctx.lineTo(i*w/34,h*(.7+.097*j)+rand(-116,87));
  ctx.lineTo(w,h);ctx.fillStyle=['#493755','#2f2848','#1c1d35'][j];ctx.fill();
 }
});
const portraitMat=new T.MeshBasicMaterial({map:portrait,vertexColors:true});
batch('紀念相框',()=>{
 const cy=3.91,z=-38.08;
 box(0,cy,z,5.21,3.1,.35,redwood);
 for(const s of [-1,1]){
  box(0,cy+1.42*s,z+.208,5.21,.112,.093,golden);
  box(2.48*s,cy,z+.208,.112,3.03,.094,golden);
  for(const v of [-1,1])box(s*2.48,cy+v*1.42,z+.289,.21,.21,.072,lightGold,base,0,0,PI/4)
 }
 plane(0,cy,z+.2,4.86,2.734,0xffffff,portraitMat)
});
const memories=(()=>{
 const get=id=>document.getElementById(id);
 const input=get('photo'),save=get('save'),note=get('message'),choose=get('choose');
 const saved=JSON.parse(get('keepsake').textContent);
 const standalone=document.documentElement.hasAttribute('data-standalone');
 let template=null;
 let jpeg='',revision=0;
 async function show(data,personal=false){
  const ticket=++revision;
  const img=new Image();img.src=data;await img.decode();
  if(ticket!==revision)return;
  const cv=portrait.image,ctx=cv.getContext('2d');
  const scale=Math.min(cv.width/img.width,cv.height/img.height);
  ctx.fillStyle='#181832';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.drawImage(img,(cv.width-img.width*scale)/2,(cv.height-img.height*scale)/2,img.width*scale,img.height*scale);
  portrait.needsUpdate=true;
  jpeg=personal?cv.toDataURL('image/jpeg',.94):data;
  choose.innerHTML='<kbd>E</kbd> 更換紀念照';
  save.hidden=!standalone;
  note.textContent=personal?(standalone?'照片僅在本機顯示。另存後可在新檔中保留。':'照片會在關閉後清除。'):'';
 }
 input.addEventListener('change',async()=>{
  const file=input.files[0];input.value='';
  if(!file)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){note.textContent='請選擇 JPG、PNG 或 WebP 圖片。';return}
  const url=URL.createObjectURL(file);
  try{await show(url,true)}catch{note.textContent='圖片讀取失敗，請試試其他照片。'}
  finally{URL.revokeObjectURL(url)}
 });
 choose.onclick=()=>input.click();
 function download(archive){
  if(!standalone||!template)return;
  const pos=riding?.origin||player;
  const state={
   token:Date.now().toString(36),journal,zone:active.id,
   where:[bridgeRest.seated?bridgeRest.aisle():pos.x,pos.z,riding?.yaw??yaw,riding?.pitch??pitch],first,night,morning,weather:weather.mode()
  };
  const json=JSON.stringify(state).replace(/</g,'\\u003c');
  const out=template
   .replace(/(<script id="keepsake" type="application\/json">)[^<]*/,(_,start)=>start+JSON.stringify(jpeg||saved||''))
   .replace(/(<script id="travelCopy" type="application\/json">)[^<]*/,(_,start)=>start+json);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([out],{type:'text/html;charset=utf-8'}));
  link.download=archive?'暮星學院－旅程副本－'+new Date().toLocaleDateString('sv-SE')+'.html':'暮星學院－我的紀念版.html';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  if(archive)get('copyHint').textContent='已送出下載。副本會從這次的位置開始，若有放入相片也會一起保留。';
  else note.textContent='新檔案包含相片與本次進度，請妥善保存。';
 }
 save.onclick=()=>{if(jpeg)download(false)};
 get('archiveTools').hidden=!standalone;
 get('carry').onclick=()=>download(true);
 if(saved&&saved.startsWith('data:image/jpeg;base64,'))show(saved).catch(()=>{note.textContent='紀念照讀取失敗，請重新選取。'});
 return {
  capture(){if(standalone)template='<!doctype html>\n'+document.documentElement.outerHTML},
  update(p){get('memory').hidden=p.z> -28.5||p.z< -39||Math.abs(p.x)>4.4},
  select(){if(!get('memory').hidden&&!get('hud').classList.contains('off'))input.click()}
 }
})();

