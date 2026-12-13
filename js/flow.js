// Quản lý phòng, đợt quái, phần thưởng và kết quả lượt chơi.
"use strict";

function addFlies(count){
  for(let i=0;i<count;i++)flies.push({i:flies.length,state:"orbit",x:p.x,y:p.y,hits:new Set()});
}

function updateHeroPrompt(){
  let nearest=null,bestDistance=Infinity;
  if(!room&&mode==="play")for(const target of HUB.interact){
    const d=dist(p,target);
    if(d<=target.r&&d<bestDistance){nearest=target;bestDistance=d}
  }
  interactTarget=nearest;heroPrompt=nearest?.kind==="hero"?nearest.id:null;
  const prompt=el("hero-prompt");
  if(p.sitting&&!room&&mode==="play"){
    const th=benchTheme(),gTxt=hubState.bench?.gifts?" (đã nhận "+hubState.bench.gifts+" quà)":"";
    prompt.hidden=false;prompt.textContent=th.prompt+gTxt+" · E hoặc di chuyển để đứng dậy";return;
  }
  prompt.hidden=!nearest;
  let label=nearest?"E: "+nearest.label:"";
  if(nearest?.id==="pond"){
    if(hubState.fishing.state==="bite")label="E: Phao rung! Giật cần";
    else if(hubState.fishing.state==="wait")label="Đang chờ cá cắn câu…";
    else if(Date.now()-save.fishAt<20000)label="Cá sẽ trở lại sau "+Math.ceil((save.fishAt+20000-Date.now())/1000)+" giây";
  }
  if(prompt.textContent!==label)prompt.textContent=label;
}

function skillCost(){return skill.kind==="shield"?skill.cost:skill.cost*(C.seasons[roomBiome(room)]?.buff.cost??1)}

let runBuffs=[];
const dmgPopups=[];
function syncSkBars(){
  const hpFill=el("sk-hp-fill"),hpTxt=el("sk-hp-txt");
  const arFill=el("sk-armor-fill"),arTxt=el("sk-armor-txt");
  const mnFill=el("sk-mana-fill"),mnTxt=el("sk-mana-txt");
  const maxHp=Math.max(1,C.hearts),curHp=clamp(p.hp??maxHp,0,maxHp);
  const maxAr=Math.max(1,p.maxArmor??5),curAr=clamp(p.armor??maxAr,0,maxAr);
  const maxMn=Math.max(1,C.mana.max),curMn=clamp(Math.round(mana??maxMn),0,maxMn);
  if(hpFill)hpFill.style.width=(curHp/maxHp*100)+"%";
  if(hpTxt)hpTxt.textContent=curHp+"/"+maxHp;
  if(arFill)arFill.style.width=(curAr/maxAr*100)+"%";
  if(arTxt)arTxt.textContent=curAr+"/"+maxAr;
  if(mnFill)mnFill.style.width=(curMn/maxMn*100)+"%";
  if(mnTxt)mnTxt.textContent=curMn+"/"+maxMn;
}
function setMana(value){
  mana=Math.min(C.mana.max,value);
  el("mana").max=C.mana.max;
  el("mana").value=mana;
  syncSkBars();
  updateSkillHud();
}

function attractMana(dt){
  for(let i=manaOrbs.length-1;i>=0;i--){
    const orb=manaOrbs[i],d=dist(p,orb);
    if(hubState.pet?.kind==="cat"&&dist(hubState.pet,orb)<=120){setMana(mana+orb.value);manaOrbs.splice(i,1);continue}
    if(d>60)continue;
    const travel=360*dt;
    if(d<=C.playerRadius+travel){
      setMana(mana+orb.value);
      manaOrbs.splice(i,1);
    }else{
      orb.x+=(p.x-orb.x)*travel/d;
      orb.y+=(p.y-orb.y)*travel/d;
    }
  }
}

function updateSkillHud(){
  el("hero-skill").textContent=skill.name+" · "+(skillCd?Math.ceil(skillCd)+"s":mana<skillCost()?"Thiếu mana":"Sẵn sàng");
}

function selectHero(id){
  const hero=C.heroes.find(h=>h.id===id);
  selectedHero=id;
  skill=hero.skill;
  skillMax=skill.cooldown;
  skillCd=0;
  p.windHits=null;clearHeroSkills();
  updateSkillHud();
  C.hearts=hero.hearts+save.upgrades.hp;
  C.mana.max=gearBase.mana+20*save.upgrades.mana;
  const spear=save.equipment.weapon==="spear";
  C.range=gearBase.range*(spear?1.25:1)*(hero.rangeScale??1);C.launchSpeed=gearBase.speed*(spear?1.25:1);
  C.playerSpeed=hero.playerSpeed;
  C.count=hero.count+save.upgrades.flies-Number(spear);
  C.dash.distance=hero.distance;
  C.dash.cooldown=hero.cooldown;
  p.hp=C.hearts;p.maxArmor=5+(save.upgrades.hp||0);p.armor=p.maxArmor;p.armorWait=0;p.shieldT=0;
  p.dashT=p.dashCd=0;
  syncSkBars();
  el("hero-name").textContent=hero.name;
  flies=[];
  addFlies(C.count);
  orbit();
}

function start(n=0,atEntry=false,seed,biome){
  floor=makeFloor(seed,biome);
  caveDecor=floor.cells.map(decorateCell);
  terrains.clear();
  room=0;
  slideDir=slideFrom=slideTo=null;
  p={x:C.start[0],y:C.start[1],dashAt:-Infinity};
  time=best=0;
  selectHero(selectedHero);
  triggers.clear();
  el("intro").hidden=true;
  reward=null;
  coins=0;
  roomChests=[];
  returnScale=1;
  enterRoom(n,atEntry);
}

function enterRoom(n,atEntry=true,x=entryX,y=midY){
  doorOpen=false;
  doorLift=slide=0;
  if(n&&!room){
    updateWorld();runNight=hubState.time01<.25||hubState.time01>=.75;
    runHerbs=Math.min(3,save.inventory.herb);bossHit=false;foxAt=time+5;
    baseCoins=coins=0;runBuffs=[];selectHero(selectedHero);
  }
  room=n;coinDrops=[];hubState.fishing.state="none";
  if(p.maxArmor){p.armor=p.maxArmor;p.armorWait=0}
  dmgPopups.length=0;
  manaOrbs=[];
  setMana(C.mana.max);
  const cell=cellOf(n);
  if(cell)cell.visited=true;
  drawMinimap();
  const season=C.seasons[roomBiome(n)],label=season?season.name+": "+season.text:"";
  el("season").textContent=el("season-banner").textContent=label;
  el("season-banner").hidden=!season;
  seasonUntil=time+2;
  chests=roomChests[n]??=(cell?.type==="chest"?[{x:C.width/2,y:midY-48,opened:false,at:0}]:[]);
  wave=-1;
  mode="play";
  pickups=[];
  shots=[];
  hazards=[];
  skillFx=[];clearHeroSkills();
  p.windHits=null;
  sparks=[];
  Object.assign(p,{x:atEntry?x:C.start[0],y:atEntry?y:C.start[1],vx:0,vy:0,dx:1,dy:0,webUntil:0,safe:0,dashT:0,dashCd:0});
  if(!n){[p.x,p.y]=atEntry?HUB.portalSpawn:HUB.spawn;for(const d of hubState.dummies)d.hitAt=-Infinity}
  resetPet();p.shieldT=0;
  cooldown=freeze=flash=combo=comboTime=0;
  el("cover").hidden=true;
  updateHeroPrompt();
  if(n)buildPaths();
  enemies=[];warning=0;reward=null;
  doorOpen=!cell||cell.cleared;
  if(!doorOpen)nextWave();
  if(cell?.type==="chest"&&!cell.claimed){
    pickups=names.map((name,index)=>({name,index,x:(C.width-C.pickup.spacing)/2+index*C.pickup.spacing,y:midY+C.pickup.offsetY}));
    for(const item of pickups)item.blocked=onPickup(item);
  }
  for(const f of flies)if(f.state!=="spent")f.state="orbit";
  orbit();
}

function nextWave(){
  if(room===0){doorOpen=true;enemies=[];warning=0;return}
  const formation=roomData(room).waves[++wave];
  if(!formation){
    if(!cellOf(room).cleared)earnCoins(5);
    cellOf(room).cleared=true;
    doorOpen=true;
    shots=[];
    p.hp=Math.min(C.hearts,p.hp+1);
    return;
  }
  warning=C.warning;
  enemies=spawn(formation);
}

function spawn(formation,spawnWarning=0){
  const cell=cellOf(room),level=cell?.type==="fight"?cell.level:0;
  const speedScale=1+.08*level,periodScale=Math.max(.55,1-.07*level);
  return formation.map(([x,y,type="chaser"])=>({
    x,y,type,level,speedScale,periodScale,...(type==="slug"||["beetle","wolf","spider","frog"].includes(type)?{state:"walk",a:0}:{}),
    ...(type==="boss"?{bossKind:C.bossKinds[floor.biome]}:{}),spawnWarning,stun:0,slow:0,hp:(C[type]?.hp??C.enemyHp)*(runNight?1.1:1),r:C[type]?.radius??C.enemyRadius,lit:0,
    phase:type==="bat"?"fly":type==="golem"?"walk":"orbit",
    timer:type==="golem"?0:(C[type]?.period??0)*periodScale,slamR:0
  }));
}

function showCover(title){
  el("result").textContent=title;
  el("summary").hidden=false;
  el("cover").hidden=false;
  el("retry").focus({preventScroll:true});
}

function onPickup(item){return dist(p,item)<=C.playerRadius+C.pickup.radius}

function collectPickup(){
  for(const item of pickups)if(!onPickup(item))item.blocked=false;
  const item=pickups.find(v=>!v.blocked&&onPickup(v));
  if(!item)return;
  cellOf(room).claimed=true;
  if(item.index===0){addFlies(C.extraFlies);runBuffs.push({icon:"✨",name:"Thêm 2 Đom đóm"})}
  else{returnScale*=C.returnScale;runBuffs.push({icon:"💥",name:"Đóm bay về ×1.8"})}
  reward={name:item.name,other:pickups.find(v=>v!==item),at:time};
  pickups=[];
  beep(0,false,C.pickup.chime);
}

function finish(win){
  if(!room)return;
  settleRun(win);
  const finishedRoom=room;
  enterRoom(0,true);
  mode=win?"win":"lose";
  updateHeroPrompt();
  triggers.clear();
  const seconds=Math.floor(time);
  el("summary").textContent="Thời gian "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" · Combo cao nhất ×"+best;
  showCover(win?"Bạn đã thắng!":"Bạn đã thua ở phòng "+finishedRoom);
}

function bridgeKey(a,b){return Math.min(a,b)+"-"+Math.max(a,b)}
function drawMinimap(){
  const current=cellOf(room);
  el("map-panel").hidden=!current;
  if(!current)return;
  const map=el("minimap"),ctx=map.getContext("2d");
  el("map-name").textContent=C.seasons[floor.biome].name;
  map.setAttribute("aria-label","Bản đồ "+C.seasons[floor.biome].name+", phòng "+room);
  ctx.clearRect(0,0,128,128);
  const visible=floor.cells.filter(c=>c.visited||Object.values(c.doors).some(id=>floor.cells[id]?.visited));
  for(const c of visible)for(const id of Object.values(c.doors)){
    const other=floor.cells[id];
    if(!other||id<c.id||!visible.includes(other)||!(c.visited||other.visited))continue;
    const crossed=floor.traversed.has(bridgeKey(c.id,id));
    ctx.strokeStyle=crossed?"#eee":"#9ba3ab";ctx.lineWidth=2;
    ctx.setLineDash(crossed?[]:[3,3]);ctx.beginPath();
    ctx.moveTo(16+32*c.gx,16+32*c.gy);ctx.lineTo(16+32*other.gx,16+32*other.gy);ctx.stroke();
  }
  ctx.setLineDash([]);
  for(const c of visible){
    const x=16+32*c.gx,y=16+32*c.gy;
    ctx.fillStyle=c.visited?"#ccd4dc":"#404852";ctx.fillRect(x-10,y-10,20,20);
    ctx.fillStyle=c.visited?"#121820":"#eee";ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;
    if(!c.visited){ctx.font="bold 14px sans-serif";ctx.textAlign="center";ctx.fillText("?",x,y+5)}
    else if(c.type==="chest"){ctx.strokeRect(x-6,y-4,12,8);ctx.fillRect(x-6,y-1,12,2)}
    else if(c.type==="boss"){ctx.beginPath();ctx.moveTo(x-7,y-6);ctx.lineTo(x-4,y+4);ctx.lineTo(x+4,y+4);ctx.lineTo(x+7,y-6);ctx.stroke()}
    if(c===current){ctx.strokeStyle="white";ctx.lineWidth=3;ctx.strokeRect(x-11,y-11,22,22);ctx.beginPath();ctx.arc(x,y,2,0,tau);ctx.fill()}
  }
}
