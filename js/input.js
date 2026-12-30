// Xử lý bàn phím, chuột và cung cấp công cụ kiểm tra trạng thái.
"use strict";

function heroPortraitSource(id=selectedHero){
  return "assets/pixel/avatars/"+id+".webp?v=20261224m";
}

function press(id){
  if(mode!=="play"||triggers.has(id))return;
  if(!triggers.size&&!(time<p.stunnedUntil)){
    launchFly();
    if(room)relicBag.attack();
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
  if(mode!=="play"||time<p.stunnedUntil||p.dashCd>0||p.windHits)return;
  faceMovement();
  p.dashT=C.dash.duration;
  p.dashCd=C.dash.cooldown;
  if(room&&runBuffs.includes(runPerks[4]))globalThis.itemVfx?.emit("haste");
  p.dashAt=time;
  p.safe=Math.max(p.safe,p.dashT+C.dash.grace);
  p.vx=p.vy=0;
}

function useSkill(){
  if(mode!=="play"||time<p.stunnedUntil||skillCd>0||mana<skillCost())return;
  skillCd=skillMax;
  if(room&&p.flyGifts?.nova)p.novaArmed=true;
  questLog.note("cast");
  setMana(mana-skillCost());
  if(room){blessings.cast();relicBag.lightSkill()}else castleJobs.note("skill");
  const fx={kind:skill.kind,x:p.x,y:p.y,x2:p.x,y2:p.y,r:skill.radius??C.playerRadius,at:time};
  fx.visualLife=({flash:2.05,wind:2.25,stealth:2.16,rain:2.56})[skill.kind]??1;
  skillFx.push(fx);
  skillFeedback.start();
  if(skill.kind==="ice"){
    fx.charge=1.06;
    fx.visualLife=fx.charge+2.36;
    return;
  }
  if(skill.kind==="shield"){
    p.shieldDuration=p.shieldT=skill.duration;
    orbit();return;
  }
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
  applyRadialSkill();
}

function applyRadialSkill(){
  if(!room)hitDummies(p.x,p.y,p.x,p.y,skill.radius,skill.damage??1);
  for(const e of enemies.slice()){
    if(e.hp<=0||dist(p,e)>skill.radius)continue;
    if(skill.kind==="flash"){
      e.stun=e.type==="boss"?skill.bossDuration:skill.duration;
      if(e.type!=="boss"){const d=dist(p,e)||1;move(e,(e.x-p.x)/d*28,(e.y-p.y)/d*28,e.r)}
      p.qReadout?.hit(e,e.stun);
      damageEnemy(e,1);
    }else{
      e.slow=skill.duration;
      e.slowFactor=skill.slowFactor;
      if(skill.kind==="ice")e.frostUntil=time+skill.duration;
      p.qReadout?.hit(e,e.slow);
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
  const unlocked=C.heroes.filter(h=>accountRank.owns(h.id));
  if(unlocked.length===1){stationMenu("roster");return}
  const i=unlocked.findIndex(h=>h.id===selectedHero);
  const next=unlocked[(i+dir+unlocked.length)%unlocked.length];
  selectHero(next.id);save.hero=next.id;persist();
  skillCd=0;setMana(C.mana.max);
}
if(el("swap-hero")){
  el("swap-hero").onclick=()=>{if(mode==="play"&&!room)stationMenu("roster")};
  el("swap-hero").addEventListener("pointerdown",e=>e.stopPropagation());
}
document.addEventListener("fullscreenchange",()=>{
  el("full").setAttribute("aria-label",document.fullscreenElement?"Thoát toàn màn hình":"Bật toàn màn hình");
});
function showMenu(modes){
  el("intro-title").hidden=modes;
  if(modes)el("menu-hero").src=heroPortraitSource();
  el("intro").setAttribute("aria-labelledby",modes?"mode-title":"intro-title");
  el("play").hidden=modes;
  el("modes").hidden=!modes;
  if(el("online-note"))el("online-note").textContent="";
  el(modes?"offline":"play").focus();
}
let skMuted=false;
el("menu-guide").onclick=()=>el("guide").showModal();
el("guide-close").onclick=()=>el("guide").close();
for(let i=0;i<24;i++){
  const dot=document.createElement("i");
  dot.style.left=(3+(i*37)%95)+"%";dot.style.top=(13+(i*19)%92)+"%";
  dot.style.animationDelay=-i*.78+"s";dot.style.animationDuration=6+i%8+"s";
  document.querySelector(".menu-sparks").append(dot);
}
function toggleSound(){preferences.mute()}
el("menu-sound").onclick=toggleSound;
function togglePause(force){
  const box=el("sk-pause");if(!box)return;
  const open=force!==undefined?force:box.hidden;
  if(open){
    if(mode!=="play")return;
    clearInput();mode="pause";
    const home=el("sk-home");
    home.title=room?"Về Lâu Đài":"Menu chính";
    home.setAttribute("aria-label",home.title);
    home.querySelector("span").textContent=home.title;
    const img=el("sk-pava-img");
    if(img)img.src=heroPortraitSource();
    const slots=el("sk-buffs");
    if(slots){
      const list=typeof runBuffs!=="undefined"?runBuffs:[];
      const count=typeof perkLimit==="undefined"?6:perkLimit;
      const pairs=typeof swarmGifts==="undefined"?[]:swarmGifts.active();
      let info=el("gift-pairs");
      if(!info){info=document.createElement("div");info.id="gift-pairs";slots.after(info)}
      info.hidden=!room;info.style.color="#ffe49e";
      info.textContent="Nâng cấp "+list.length+"/"+count+"  "+pairs.map(pair=>"✦ "+pair[2]).join("   ");
      info.title=pairs.map(pair=>pair[2]+" · "+pair[4]).join("\n");
      while(slots.children.length<count)slots.append(slots.firstElementChild.cloneNode(false));
      while(slots.children.length>count)slots.lastElementChild.remove();
      Array.from(slots.children).forEach((s,i)=>{
        const b=list[i];
        s.className="sk-slot"+(b?" filled":"");
        s.replaceChildren(b?perkSprite(b).cloneNode():"+");
        s.style.setProperty("--glow",b?relicColors[b.rank]:"transparent");
        s.style.borderColor=b?relicColors[b.rank]:"";
        s.title=b?[relicRanks[b.rank],b.name,b.desc].filter(Boolean).join(" · "):"Ô nâng cấp trống";
        s.setAttribute("aria-label",s.title);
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
if(el("sk-home"))el("sk-home").onclick=()=>{togglePause(false);if(room){settleRun(false);start(0,true)}else{coop.stop();mode="intro";el("intro").hidden=false;showMenu(false)}};
el("sk-mute").onclick=toggleSound;
el("play").onclick=()=>showMenu(true);
el("back").onclick=()=>showMenu(false);
el("offline").onclick=()=>comic.start(begin);
el("menu-story").onclick=comic.library;
if(el("online"))el("online").onclick=()=>coop.open();
window.addEventListener("keydown",e=>{
  if(el("prefs").open||coop.busy()||el("guide").open)return;
  if(mode==="relics"||mode==="blessings")return;
  if(e.code==="KeyF"){e.preventDefault();if(!e.repeat)toggleFull();return}
  if(mode==="pause"){
    if(e.code==="Escape"||e.code==="KeyP"){e.preventDefault();if(!e.repeat)togglePause(false)}
    return;
  }
  if(mode==="play"&&(e.code==="Escape"||e.code==="KeyP")){
    e.preventDefault();if(!e.repeat)togglePause(true);return;
  }
  if(mode==="play"&&bossIntro.active){
    e.preventDefault();
    if(!e.repeat&&(e.code==="Space"||e.code==="Enter"))bossIntro.clear();
    return;
  }
  if(!room&&e.code==="KeyJ"&&preferences.code(e.code)==="KeyJ"&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    if(!e.repeat){
      if(mode==="play")castleJobs.journal();
      else if(mode==="dialog"&&el("hub-dialog").dataset.station==="jobs")closePanel();
    }
    return;
  }
  if(mode==="dialog"){
    const code=preferences.code(e.code);
    if(dialog?.choices){
      e.preventDefault();if(e.repeat)return;
      if(dialog.jobTab&&/^(Digit|Numpad)[123]$/.test(code)){
        questLog.show(["castle","day","week"][Number(code.at(-1))-1]);return;
      }
      if(["KeyE","Space","Enter"].includes(code)&&finishDialogTyping())return;
      const buttons=Array.from(el("hub-actions").children).filter(b=>!b.disabled);
      const i=buttons.indexOf(document.activeElement);
      if(e.code==="Escape")closePanel();
      else if(e.code.startsWith("Arrow")||e.code==="Tab"){
        const back=["ArrowUp","ArrowLeft"].includes(e.code)||e.shiftKey;
        const grid=getComputedStyle(el("hub-actions")).gridTemplateColumns.split(" ").length;
        const delta=e.code==="ArrowUp"||e.code==="ArrowDown"?grid:1;
        const next=i+(back?-delta:delta);
        buttons[next>=0&&next<buttons.length?next:(i+(back?-1:1)+buttons.length)%buttons.length]?.focus();
      }else if(["KeyE","Space","Enter"].includes(code))(buttons[i]||buttons[0]).click();
      return;
    }
    if(["KeyE","Enter","Space","Escape"].includes(code)){e.preventDefault();if(!e.repeat)dialogPage(e.code==="Escape")}
    return;
  }
  if(e.target.matches?.("#full,#hud-more,#hud-tools button")&&["Space","Enter"].includes(e.code))return;
  if(mode==="intro"){
    const buttons=(el("modes").hidden?[el("play")]:["offline","online","back"].map(el)).concat(el("menu-story"),el("menu-guide"),el("menu-settings"),el("menu-sound"),el("full")).filter(b=>b.offsetWidth);
    const index=buttons.indexOf(document.activeElement);
    if(e.code==="Escape"){e.preventDefault();showMenu(false)}
    else if(e.code==="Tab"||e.code.startsWith("Arrow")){
      e.preventDefault();
      const reverse=e.code==="ArrowUp"||e.code==="ArrowLeft"||(e.code==="Tab"&&e.shiftKey);
      buttons[(index+(reverse?-1:1)+buttons.length)%buttons.length].focus();
    }else if(e.code==="Enter"||e.code==="Space"){
      e.preventDefault();
      if(!e.repeat)(buttons[index]??buttons[0]).click();
    }
    return
  }
  if(mode==="slide"&&e.code==="Space"){
    e.preventDefault();
    return
  }
  const code=preferences.code(e.code);
  if(mode==="play"&&(code==="ShiftLeft"||code==="ShiftRight")){
    e.preventDefault();if(!e.repeat)dash();return
  }
  if(mode==="play"&&(code==="KeyB"||room&&code==="KeyI")){
    e.preventDefault();if(!e.repeat)relicBag.openBook();return;
  }
  if(mode==="play"&&room&&code==="Tab"){
    e.preventDefault();if(!e.repeat)relicBag.swap();return;
  }
  if(mode==="play"&&!room&&code==="Tab"){
    e.preventDefault();if(!e.repeat)cycleHero(e.shiftKey?-1:1);return
  }
  if(mode==="play"&&code==="KeyI"&&!e.repeat){stationMenu("inventory");return}
  if(code==="KeyH"&&!e.repeat)useHerb();
  if(code==="KeyQ"&&!e.repeat)useSkill();
  if(mode==="play"&&!room&&!e.repeat&&!e.ctrlKey&&!e.altKey&&/^(Digit|Numpad)[1-4]$/.test(code)){
    setGateMode(Number(code.at(-1))-1);
  }
  if(mode==="play"&&code==="KeyE"&&!e.repeat)(room?useDungeonStation:interactHub)();
  if(code==="KeyR"&&!e.repeat){
    if(room)settleRun(false);
    start(0,true);
    return
  }
  if(mode!=="play"&&e.target.tagName==="BUTTON"&&!movement.includes(code))return;
  if(code==="Space"||movement.includes(code)){
    e.preventDefault();
    if(movement.includes(code))keys.add(code);
    else if(mode==="play"&&!e.repeat)press("space");
  }
});
window.addEventListener("keyup",e=>{
  const code=preferences.code(e.code);
  keys.delete(code);
  if(code==="Space")release("space")
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointerdown",e=>{
  if(mode==="play"&&bossIntro.active){e.preventDefault();bossIntro.clear();return}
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
