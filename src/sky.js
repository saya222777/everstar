'use strict';
let night=false,moonlight=0,morning=false,daybreak=0;
function setMorning(value){
 morning=value;
 document.getElementById('dawn').setAttribute('aria-pressed',String(morning))
}
function toggleMorning(){
 if(!active.outdoor){tell('到戶外就能迎接晨曦。');return}
 if(weather.mode()===3)weather.setMode(0);
 setMorning(!morning);night=false;
 document.getElementById('night').setAttribute('aria-pressed','false');
 tell(morning?'早安。第一班熱氣球正在越過山谷。':'晚霞又回到了學院。',3700)
}
function toggleNight(){
 if(!active.outdoor){tell('這裡看不見天空。到戶外就能切換日暮與星夜。');return}
 setMorning(false);night=!night;document.getElementById('night').setAttribute('aria-pressed',String(night));
}
function moveSky(dt){
 const isNight=night&&active.outdoor;
 daybreak=clamp(daybreak+(morning&&active.outdoor?dt:-dt)*.636,0,1);
 const m=daybreak*daybreak*(3-2*daybreak);
 dawnUniform.value=m;
 moonlight=clamp(moonlight+(isNight?dt:-dt)*.84,0,1);
 const n=moonlight*moonlight*(3-2*moonlight);
 nightUniform.value=n;
 if(!active.outdoor)return;
 const [upper,intensity,lower,direct,power]=active.light;
 hemi.color.set(upper).lerp(tint(0xb1c6ff),n);hemi.groundColor.set(lower).lerp(tint(0xc0a8ff),n);
 hemi.intensity=intensity*(1-n*.38);
 sun.color.set(direct).lerp(tint(0x97c7ff),n);sun.intensity=power*(1-n*.43);
 fill.color.set(0xffb784).lerp(tint(0xae94ff),n);
 scene.fog.color.set(active.fog[0]).lerp(tint(0x342b65),n);
 scene.fog.density=active.fog[1]+.0012*n;
 if(m>0){
  scene.fog.color.lerp(tint(0xbaddf1),m);
  hemi.color.lerp(tint(0xd2f3ff),m);hemi.groundColor.lerp(tint(0xc3bbca),m);
  hemi.intensity+=.263*m;sun.intensity+=.454*m;
  sun.color.lerp(tint(0xfff4d8),m);fill.color.lerp(tint(0xa1e7ff),m)
 }
}
