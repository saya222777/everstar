// Add the phone controls to the web edition in the temporary source tree.
// Check each insertion point so a changed game script can't silently drop input.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function addTouch(temp){
 function edit(file,changes){
  const dest=path.join(temp,file);
  let code=fs.readFileSync(dest,'utf8');
  for(const [from,to] of changes){
   assert.equal(code.split(from).length,2,'Unexpected hook in '+file+': '+from);
   code=code.replace(from,()=>to)
  }
  if(file.endsWith('.js'))new vm.Script(code,{filename:file});
  fs.writeFileSync(dest,code)
 }
 edit('index.html',[
  ['width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover'],
  ['場景載入失敗。請完整解壓縮資料夾，再用 Chrome 或 Edge 開啟。','場景載入失敗。請改用支援 WebGL 2 的瀏覽器開啟，或關閉其他分頁後再試一次。'],
  ['<script src="src/core.js">','<script src="src/touch.js"></script>\n<script src="src/core.js">']
 ]);
 edit('src/core.js',[
  ['canvas,antialias:true','canvas,antialias:!touchTravel.enabled'],
  ['sun.shadow.mapSize.set(3072,3072)','sun.shadow.mapSize.setScalar(touchTravel.enabled?1024:3072)'],
  // Paving, panorama and greenhouse canvases keep their logical coordinates.
  ['c.width=w;c.height=h;', 'const scale=touchTravel.enabled&&w*h>3000000?.5:1;c.width=w*scale;c.height=h*scale;c.getContext("2d").scale(scale,scale);']
 ]);
 edit('src/play.js',[
  ['function stop(){keys.clear();','function stop(){touchTravel.reset();keys.clear();'],
  ["const f=riding?0:input('KeyW','KeyS'),s=riding?0:input('KeyD','KeyA')",
   "const f=riding?0:input('KeyW','KeyS')+touchTravel.forward,s=riding?0:input('KeyD','KeyA')+touchTravel.side"],
  // The joystick adds 50% on foot (5.2 -> 7.8). Keep the old 90% ice boost.
  ['const amount=(skating?', 'const amount=(skating?1+(touchTravel.stride-1)*1.8:touchTravel.stride)*(skating?'],
  ['function home(){thirdDistance=5.4;', 'function home(){thirdDistance=touchTravel.distance();'],
  ['let drawBudget=2160000','const minDraw=touchTravel.enabled?425000:854000,maxDraw=touchTravel.enabled?1250000:2160000;\nlet drawBudget=touchTravel.enabled?820000:maxDraw'],
  ['dt>=.076','(!touchTravel.enabled&&dt>=.076)'],
  ['devicePixelRatio**2>850000)drawBudget=Math.max(854000,','devicePixelRatio**2>minDraw)drawBudget=Math.max(minDraw,'],
  ['drawBudget<2160000)drawBudget=Math.min(2160000,','drawBudget<maxDraw)drawBudget=Math.min(maxDraw,'],
  ['camera.aspect=innerWidth/innerHeight;','camera.aspect=innerWidth/innerHeight;if(!riding)camera.fov=touchTravel.fov();']
 ]);
 edit('src/world.js',[
  ['active.root.visible=false;zone.root.visible=true;', 'if(active!==zone)touchTravel.leaveZone(active.root);active.root.visible=false;zone.root.visible=true;'],
  ['toast.textContent=message;', 'toast.textContent=touchTravel.hint(message);']
 ]);
 edit('src/party.js',[
  ['(delta<0?-1:1)*1.24','(delta<0?-1:1)*(touchTravel.portrait()?1.04:1.24)'],
  ["label.style.left=(waypoint.x+1)*50+'%';",
   "const left=(waypoint.x+1)*50+'%';label.style.left=touchTravel.enabled?'clamp(17vw,'+left+',83vw)':left;"]
 ]);
 edit('src/elixir.js',[
  ["'Z 變身　X 招手':'4 引路'","(touchTravel.enabled?'選單變身與揮爪':'Z 變身　X 招手'):(touchTravel.enabled?'點「引路」找材料':'4 引路')"]
 ]);
 edit('src/voyage.js',[
  ['camera.fov=62;', 'camera.fov=touchTravel.fov();'],
  ["document.body.classList.add('riding');","document.body.classList.add('riding');document.body.classList.toggle('gliding',!!route.glider);"],
  ["document.body.classList.remove('riding')","document.body.classList.remove('riding','gliding')"]
 ]);
 edit('src/glide.js',[
  ['const turn=Number(rightHeld)-Number(leftHeld);','const turn=clamp(Number(rightHeld)-Number(leftHeld)+touchTravel.side,-1,1);'],
  ["keys.has('KeyW')?1.54:keys.has('KeyS')?.51:1","keys.has('KeyW')?1.54:keys.has('KeyS')?.51:1+.5*touchTravel.forward"]
 ]);
 // Bound the secondary renderers as well as the main drawing buffer.
 edit('src/wardrobe.js',[
  ['alpha:true,antialias:true','alpha:true,antialias:!touchTravel.enabled'],
  ['gl.setSize(680,848,false)','gl.setSize(touchTravel.enabled?340:680,touchTravel.enabled?424:848,false)'],
  ['now-last<28','now-last<(touchTravel.enabled?48:28)']
 ]);
 edit('src/frost.js',[
  ['new T.WebGLRenderTarget(832,512,','new T.WebGLRenderTarget(touchTravel.enabled?416:832,touchTravel.enabled?256:512,'],
  ['zone.beforeDraw=()=>{','let lastMirror=-1;\n zone.beforeDraw=()=>{\n  if(touchTravel.enabled&&time-lastMirror<.048)return;\n  lastMirror=time;']
 ]);
 edit('src/confection.js',[
  ['const keysInKitchen=e=>{', "if(touchTravel.enabled){const shot=document.createElement('button');shot.type='button';shot.id='touchCakeShot';shot.textContent='拍照';shot.onclick=photographCake;stage.append(shot)}\n  const keysInKitchen=e=>{"],
  ['const fov=43,r=5.414*clamp(1.316/camera.aspect,1,2.56);',
   'const zoom=clamp(1.316/camera.aspect,1,3.18);const fov=touchTravel.enabled?2*Math.atan(Math.tan(43*PI/360)*zoom)*180/PI:43,r=touchTravel.enabled?5.414:5.414*Math.min(zoom,2.56);']
 ]);
 edit('src/atlas.js',[
  ['w=1920,h=Math.round(w/camera.aspect)','w=touchTravel.enabled?Math.round(1800*Math.min(1,camera.aspect)):1920,h=touchTravel.portrait()?1800:Math.round(w/camera.aspect)'],
  ["c.fillText(caption.split('').join(' '),186,h-64);","c.fillText(caption.split('').join(' '),186,h-64,Math.max(60,w-248));"],
  ["c.fillText('Evenstar    ·    '","if(w>1120)c.fillText('Evenstar    ·    '"]
 ]);
 edit('tools/build-party.cjs',[
  ['const schoolParty=makeSchoolParty();','const schoolParty=makeSchoolParty();touchTravel.mount();']
 ])
};
