// Xử lý bàn phím, chuột và cung cấp công cụ kiểm tra trạng thái.
"use strict";

function press(id){
  if(mode!=="play"||triggers.has(id))return;
  if(!triggers.size){
    launchFly();
    cooldown=C.interval
  }
  triggers.add(id);
}

function release(id){if(triggers.delete(id)&&!triggers.size)recall()}

function movementAxis(positive,arrowPositive,negative,arrowNegative){
  return Number(keys.has(positive)||keys.has(arrowPositive))-Number(keys.has(negative)||keys.has(arrowNegative));
}

function faceMovement(){
  const dx=movementAxis("KeyD","ArrowRight","KeyA","ArrowLeft"),dy=movementAxis("KeyS","ArrowDown","KeyW","ArrowUp");
  const length=Math.hypot(dx,dy);
  if(length){p.dx=dx/length;p.dy=dy/length}
}

function dash(){
  if(mode!=="play"||p.dashCd>0||p.windHits)return;
  faceMovement();
  p.dashT=C.dash.duration;
  p.dashCd=C.dash.cooldown;
  p.dashAt=time;
  p.safe=Math.max(p.safe,p.dashT+C.dash.grace);
  p.vx=p.vy=0;
}

function useSkill(){
  if(mode!=="play"||skillCd>0||mana<skillCost())return;
  skillCd=skillMax;
  setMana(mana-skillCost());
  const fx={kind:skill.kind,x:p.x,y:p.y,x2:p.x,y2:p.y,r:skill.radius??C.playerRadius,at:time};
  skillFx.push(fx);
  if(skill.kind==="shield"){p.shieldT=skill.duration;orbit();return}
  if(castHeroSkill(fx))return;
  if(skill.kind==="wind"){
    faceMovement();
    const reach=room?Math.min(skill.distance,flightLength(p,C.playerRadius)):skill.distance;
    fx.x2+=p.dx*reach;
    fx.y2+=p.dy*reach;
    p.windHits=new Set();
    p.dashT=skill.duration;
    p.dashAt=time;
    p.vx=p.vy=0;
    return;
  }
  if(!room)hitDummies(p.x,p.y,p.x,p.y,skill.radius,skill.damage??1);
  for(const e of enemies.slice()){
    if(e.hp<=0||dist(p,e)>skill.radius)continue;
    if(skill.kind==="flash"){
      e.stun=e.type==="boss"?skill.bossDuration:skill.duration;
      if(e.type!=="boss"){const d=dist(p,e)||1;move(e,(e.x-p.x)/d*28,(e.y-p.y)/d*28,e.r)}
      damageEnemy(e,1);
    }else{
      e.slow=skill.duration;
      e.slowFactor=skill.slowFactor;
      damageEnemy(e,skill.damage);
    }
  }
}

function clearInput(){
  keys.clear();
  triggers.clear();
  if(mode==="play")recall()
}
const movement=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"];
async function toggleFull(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{el("full").title="Trình duyệt chưa cho phép toàn màn hình"}
}
el("full").onclick=toggleFull;
el("full").addEventListener("pointerdown",e=>e.stopPropagation());
function cycleHero(dir=1){
  if(mode!=="play"||room)return;
  const i=C.heroes.findIndex(h=>h.id===selectedHero);
  const next=C.heroes[(i+dir+C.heroes.length)%C.heroes.length];
  selectHero(next.id);save.hero=next.id;persist();
  skillCd=0;setMana(C.mana.max);
}
if(el("swap-hero")){
  el("swap-hero").onclick=()=>{cycleHero(1);el("swap-hero").blur()};
  el("swap-hero").addEventListener("pointerdown",e=>e.stopPropagation());
}
document.addEventListener("fullscreenchange",()=>{
  el("full").setAttribute("aria-label",document.fullscreenElement?"Thoát toàn màn hình":"Bật toàn màn hình");
});
function showMenu(modes){
  el("intro-title").innerHTML=modes?'CHỌN <span class="sk-red">C</span>HẾ Đ<span class="sk-red">Ộ</span>':'HẦM <span class="sk-red">Đ</span>OM Đ<span class="sk-red">Ó</span>M';
  el("play").hidden=modes;
  el("modes").hidden=!modes;
  if(el("online-note"))el("online-note").textContent="";
  el(modes?"offline":"play").focus();
}
let skMuted=false;
function togglePause(force){
  const box=el("sk-pause");if(!box)return;
  const open=force!==undefined?force:box.hidden;
  if(open){
    if(mode!=="play")return;
    clearInput();mode="pause";
    const img=el("sk-pava-img");
    if(img)img.src="assets/pixel/chibi/"+selectedHero+".jpg?v=20261213f";
    const slots=el("sk-buffs");
    if(slots){
      const list=typeof runBuffs!=="undefined"?runBuffs:[];
      Array.from(slots.children).forEach((s,i)=>{
        const b=list[i];
        s.className="sk-slot"+(b?" filled":"");
        s.textContent=b?b.icon:"+";
        s.title=b?b.name:"Ô buff trống";
      });
    }
    box.hidden=false;el("sk-resume")?.focus();
  }else{
    box.hidden=true;
    if(mode==="pause")mode="play";
  }
}
if(el("pause-btn"))el("pause-btn").onclick=()=>togglePause();
if(el("sk-resume"))el("sk-resume").onclick=()=>togglePause(false);
if(el("sk-home"))el("sk-home").onclick=()=>{togglePause(false);if(room){settleRun(false);start(0,true)}else{mode="intro";el("intro").hidden=false;showMenu(false)}};
if(el("sk-mute"))el("sk-mute").onclick=()=>{skMuted=!skMuted;el("sk-mute").textContent=skMuted?"🔇":"🔊";if(typeof audio!=="undefined"&&audio)audio.suspend&&audio.resume&&(skMuted?audio.suspend():audio.resume())};
function launchStage(biome){
  if(mode!=="intro")return;
  start(0,false,undefined,biome);
  enterRoom(floor.entry+1);
  mode="intro";
  begin();
}
el("play").onclick=()=>showMenu(true);
el("back").onclick=()=>showMenu(false);
el("offline").onclick=begin;
if(el("online"))el("online").onclick=()=>{el("online-note").textContent="Chế độ Online (Co-op) sắp ra mắt — đang phát triển!"};
window.addEventListener("keydown",e=>{
  if(e.code==="KeyF"){e.preventDefault();if(!e.repeat)toggleFull();return}
  if(mode==="pause"){
    if(e.code==="Escape"||e.code==="KeyP"){e.preventDefault();if(!e.repeat)togglePause(false)}
    return;
  }
  if(mode==="play"&&(e.code==="Escape"||e.code==="KeyP")){
    e.preventDefault();if(!e.repeat)togglePause(true);return;
  }
  if(mode==="dialog"){
    if(dialog?.choices){
      e.preventDefault();if(e.repeat)return;
      const buttons=Array.from(el("hub-actions").children).filter(b=>!b.disabled);
      const i=buttons.indexOf(document.activeElement);
      if(e.code==="Escape")closePanel();
      else if(e.code.startsWith("Arrow")||e.code==="Tab"){
        const back=["ArrowUp","ArrowLeft"].includes(e.code)||e.shiftKey;buttons[(i+(back?-1:1)+buttons.length)%buttons.length].focus();
      }else if(["KeyE","Space","Enter"].includes(e.code))(buttons[i]||buttons[0]).click();
      return;
    }
    if(["KeyE","Enter","Space","Escape"].includes(e.code)){e.preventDefault();if(!e.repeat)dialogPage(e.code==="Escape")}
    return;
  }
  if(e.target===el("full")&&["Space","Enter"].includes(e.code))return;
  if(mode==="intro"){
    const buttons=el("modes").hidden?[el("play")]:["offline","online","back"].map(el).filter(Boolean);
    const index=buttons.indexOf(document.activeElement);
    if(e.code==="Escape"){e.preventDefault();showMenu(false)}
    else if(e.code==="Tab"||e.code.startsWith("Arrow")){
      e.preventDefault();
      const reverse=e.code==="ArrowUp"||e.code==="ArrowLeft"||(e.code==="Tab"&&e.shiftKey);
      buttons[(index+(reverse?-1:1)+buttons.length)%buttons.length].focus();
    }else if(e.code==="Enter"){
      e.preventDefault();
      if(!e.repeat)(buttons[index]??buttons[0]).click();
    }
    return
  }
  if(mode==="slide"&&e.code==="Space"){
    e.preventDefault();
    return
  }
  if(mode==="play"&&(e.code==="ShiftLeft"||e.code==="ShiftRight")){
    e.preventDefault();if(!e.repeat)dash();return
  }
  if(mode==="play"&&!room&&e.code==="Tab"){
    e.preventDefault();if(!e.repeat)cycleHero(e.shiftKey?-1:1);return
  }
  if(mode==="play"&&e.code==="KeyI"&&!e.repeat){stationMenu("inventory");return}
  if(e.code==="KeyH"&&!e.repeat)useHerb();
  if(e.code==="KeyQ"&&!e.repeat)useSkill();
  if(mode==="play"&&!room&&e.code==="KeyE"&&!e.repeat)interactHub();
  if(e.code==="KeyR"&&!e.repeat){
    if(room)settleRun(false);
    start(0,true);
    return
  }
  if(mode!=="play"&&e.target.tagName==="BUTTON"&&!movement.includes(e.code))return;
  if(e.code==="Space"||movement.includes(e.code)){
    e.preventDefault();
    if(movement.includes(e.code))keys.add(e.code);
    else if(mode==="play"&&!e.repeat)press("space");
  }
});
window.addEventListener("keyup",e=>{
  keys.delete(e.code);
  if(e.code==="Space")release("space")
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointerdown",e=>{
  if(e.button===2)dash();
  if(e.button===0&&mode==="play"){
    canvas.setPointerCapture(e.pointerId);
    press("mouse")
  }
});
function checkMouseRelease(e){
  if(triggers.has("mouse")&&(e.buttons&1)===0)release("mouse");
}
window.addEventListener("pointerup",checkMouseRelease);
window.addEventListener("pointermove",checkMouseRelease);
canvas.addEventListener("lostpointercapture",()=>release("mouse"));
window.addEventListener("pointercancel",()=>release("mouse"));
window.addEventListener("blur",clearInput);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearInput()});
el("retry").onclick=()=>start(0,true);
window.debug={demo(){rainDemo()},state(){
  const boss=enemies.find(e=>e.type==="boss");
  return {room,doorOpen,pickups:pickups.length,wave:Math.min(wave+1,roomData(room).waves.length),bossHp:boss?.hp??null,bossState:boss?.phase??null};
},goRoom(n){if(Number.isInteger(n)&&n>=0&&n<=floor.cells.length)enterRoom(n,true)},newFloor(seed,biome){start(0,false,seed,biome);return floor}};
