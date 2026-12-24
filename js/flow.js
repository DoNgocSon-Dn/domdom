// Quản lý phòng, đợt quái, phần thưởng và kết quả lượt chơi.
"use strict";

function addFlies(count){
  for(let i=0;i<count;i++)flies.push({i:flies.length,state:"orbit",x:p.x,y:p.y,hits:new Set()});
}

function updateHeroPrompt(){
  let nearest=null,bestDistance=Infinity;
  if(!room&&mode==="play")for(const target of HUB.interact){
    const d=dist(p,target);
    if(target.kind==="portal"&&d<=72){nearest=target;break}
    if(d<=target.r&&d<bestDistance){nearest=target;bestDistance=d}
  }
  interactTarget=nearest;heroPrompt=nearest?.kind==="hero"?nearest.id:null;
  const prompt=el("hero-prompt");
  prompt.toggleAttribute("data-portal",nearest?.kind==="portal");
  if(p.sitting&&!room&&mode==="play"){
    const th=benchTheme(),gTxt=hubState.bench?.gifts?" (đã nhận "+hubState.bench.gifts+" quà)":"";
    prompt.hidden=false;prompt.textContent=th.prompt+gTxt+" · E hoặc di chuyển để đứng dậy";return;
  }
  const loot=room&&mode==="play"&&relicBag.nearby();
  if(loot){
    prompt.hidden=false;
    const text="E · Xem "+loot.item.name;
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  const help=room&&mode==="play"&&typeof rescueParty!=="undefined"&&rescueParty.prompt();
  if(help){prompt.hidden=false;prompt.textContent="E · "+help;return}
  if(room&&mode==="play"&&dungeonStation()){
    prompt.hidden=false;
    const text=(nearStation()?"E · ":"Đến giữa phòng · ")+dungeonStation();
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  prompt.hidden=!nearest;
  let label=nearest?"E: "+nearest.label:"";
  if(nearest?.id==="roster")label=(globalThis.hddPrefs?.keys.KeyE||"KeyE").replace(/^Key/,"")+" · Mở menu tướng";
  if(nearest?.kind==="portal")label="E · "+nearest.label+"  —  "+expedition.modes[gateMode][0]+"\n1–4 · Đổi chế độ";
  if(nearest?.id==="pond"){
    if(hubState.fishing.state==="bite")label="E: Phao rung! Giật cần";
    else if(hubState.fishing.state==="wait")label="Đang chờ cá cắn câu…";
    else if(Date.now()-save.fishAt<20000)label="Cá sẽ trở lại sau "+Math.ceil((save.fishAt+20000-Date.now())/1000)+" giây";
  }
  if(prompt.textContent!==label)prompt.textContent=label;
}

function skillCost(){return skill.kind==="shield"?skill.cost:skill.cost*(C.seasons[roomBiome(room)]?.buff.cost??1)}

let runBuffs=[],spentCoins=0;
function stageName(){return expedition.label(floor)}
function areaName(){return floor.tet?"Động Hội Xuân":floor.indoor?dungeonNames[floor.biome]:C.view3d.biomes[floor.biome].name}
const tetRoomNames={bridge:"Chùa Cầu Hội An",khue:"Khuê Văn Các",gong:"Cồng chiêng Tây Nguyên",pottery:"Gốm Chăm",drum:"Trống đồng Ngọc Lũ",hat:"Nón lá",cake:"Bánh chưng",lotus:"Đầm sen",peach:"Đào ngày Tết",apricot:"Mai vàng"};
const roomTitles={entry:"Lối vào",fight:"Giao chiến",chest:"Kho báu",shop:"Cửa hàng",event:"Kỳ ngộ",exit:"Cổng chuyển màn",boss:"Phòng trùm"};
function dungeonHud(){
  const c=cellOf(room);
  if(!c)return hubZone();
  const info=doorOpen?(c.id===floor.exit?"Cổng đã mở":c.type==="fight"?"Đã dọn phòng":roomTitles[c.type]):
    (c.bossDown?"Viện binh":c.type==="boss"?"Trùm":"Đợt "+(wave+1)+"/"+c.waves.length)+" · "+enemies.length+" địch";
  if(floor.kind==="rush")return "Boss Rush · "+stageName()+(c.type==="entry"?" · Lối vào":doorOpen?" · Đã hạ":c.bossDown?" · Viện binh":"");
  return "Màn "+stageName()+" · "+info;
}

const runPerks=[
  {icon:"✨",name:names[0],apply(){addFlies(C.extraFlies)}},
  {icon:"💥",name:names[1],apply(){returnScale=C.returnScale}},
  {icon:"🛡️",name:"+2 giáp tối đa",apply(){p.maxArmor+=2;p.armor+=2}},
  {icon:"❤️",name:"+1 tim tối đa",apply(){C.hearts++;p.hp++}},
  {icon:"⚡",name:"Hồi lướt nhanh 20%",apply(){C.dash.cooldown*=.8}},
  {icon:"🌠",name:"+20% tầm phóng",apply(){C.range*=1.2}}
];
function grantPerk(perk){
  perk.apply();runBuffs.push(perk);syncSkBars();
}
function dungeonStation(){
  const c=cellOf(room);
  if(!c?.cleared)return null;
  if(c.special)return specialRooms.label(c);
  if(c.id===floor.exit)return expedition.last(floor)?"Hoàn thành hành trình":"Tiếp tục · "+expedition.label(floor,1);
  if(c.type==="shop"||(c.type==="event"&&!c.claimed))return roomTitles[c.type];
  return null;
}
function nearStation(){return Math.hypot(p.x-C.width/2,p.y-midY)<86}

function advanceDungeon(){
  if(expedition.last(floor)){finish(true);return}
  floor=expedition.next(floor);
  caveDecor=floor.cells.map(decorateCell);
  terrains.clear();roomChests=[];
  bossHit=false;clearInput();
  // Giữ room khác 0 để không khởi tạo lại nhân vật và túi đồ giữa các màn.
  enterRoom(floor.entry+1);
  beep(0,false,C.pickup.chime);
}
function useDungeonStation(){
  const loot=relicBag.nearby();
  if(loot){relicBag.inspectLoot(loot);return}
  if(typeof rescueParty!=="undefined"&&rescueParty.recruit())return;
  if(!dungeonStation()||!nearStation())return;
  const c=cellOf(room);
  if(c.special){specialRooms.open(c);return}
  if(c.id===floor.exit){
    if(expedition.last(floor))advanceDungeon();
    else blessings.choose(advanceDungeon);
    return;
  }
  function take(name,apply){
    const received=apply();c.claimed=true;closePanel();syncSkBars();
    reward={name:typeof received==="string"?received:name,at:time};beep(0,false,C.pickup.chime);
  }
  if(c.type==="shop"){
    const rows=[];
    function offer(label,price,apply){
      rows.push([label+" · "+price+" xu",coins>=price?()=>{
        spentCoins+=price;coins-=price;take(label,apply);
      }:null]);
    }
    if(p.hp<C.hearts)offer("Hồi đầy máu",8,()=>p.hp=C.hearts);
    for(const perk of runPerks.filter(v=>!runBuffs.includes(v)).slice(-2)){
      offer(perk.name,25,()=>grantPerk(perk));
    }
    relicBag.offerShop(c,rows);
    panel("Cửa hàng",rows.length?"Bạn có "+coins+" xu trong lượt này.":"Bạn đã đầy máu và có đủ 6 buff.",rows,{icon:"🪙"});
    return;
  }
  const events={
    spring:["Suối ánh trăng","Hồi đầy máu",()=>p.hp=C.hearts],
    cache:["Kho xu thất lạc","Nhận 35 xu",()=>earnCoins(35)],
    shrine:["Đền đom đóm","Nhận một buff ngẫu nhiên",()=>{
      const pool=runPerks.filter(v=>!runBuffs.includes(v));
      grantPerk(pool[Math.floor(Math.random()*pool.length)]);
      return runBuffs.at(-1).name;
    }]
  };
  const [title,label,act]=events[c.event==="shrine"&&runBuffs.length===6?"cache":c.event];
  panel(title,"Chọn một món quà cho hành trình tiếp theo.",[
    [label,()=>take(label,act)],["Nhận 15 xu và hồi 1 tim",()=>take("+15 xu · +1 tim",()=>{earnCoins(15);p.hp=Math.min(C.hearts,p.hp+1)})]
  ],{icon:"✦"});
}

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
  mana=clamp(value,0,C.mana.max);
  syncSkBars();
  updateSkillHud();
  relicBag.updateStatus();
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
  const status=skillCd?Math.ceil(skillCd)+"s":mana<skillCost()?"Thiếu mana":"Sẵn sàng";
  const display=el("hero-skill");
  display.title=skill.name;
  display.textContent=room?skill.name+" · "+status:status;
}

function selectHero(id){
  if(typeof accountRank!=="undefined"&&!accountRank.owns(id))return;
  const hero=C.heroes.find(h=>h.id===id);
  if(selectedHero!==id)skillFx=skillFx.filter(f=>f.kind!=="ice");
  selectedHero=id;
  skill=legacy.skillFor(hero);
  skillMax=skill.cooldown;
  skillCd=0;
  p.reloadAt=-Infinity;
  p.windHits=p.swordCut=null;clearHeroSkills();
  updateSkillHud();
  C.hearts=hero.hearts+save.upgrades.hp;
  C.mana.max=gearBase.mana+20*save.upgrades.mana;
  const spear=save.equipment.weapon==="spear";
  C.range=gearBase.range*(spear?1.25:1)*(hero.rangeScale??1);C.launchSpeed=gearBase.speed*(spear?1.25:1);
  C.playerSpeed=hero.playerSpeed;
  C.count=hero.count+save.upgrades.flies-Number(spear);
  C.dash.distance=hero.distance;
  C.dash.cooldown=hero.cooldown;
  p.hp=C.hearts;p.maxArmor=5+(save.upgrades.hp||0)+legacy.armorBonus();p.armor=p.maxArmor;p.armorWait=0;p.shieldT=0;
  p.dashT=p.dashCd=0;
  syncSkBars();
  el("hero-name").textContent=hero.name;
  if(typeof accountRank!=="undefined")accountRank.draw();
  if(typeof sanctuary!=="undefined")sanctuary.face();
  flies=[];
  addFlies(C.count);
  orbit();
}

function start(n=0,atEntry=false,seed,biome,indoorStart=false,kind="story",tet=false){
  floor=expedition.create(seed,biome,indoorStart,kind,1,tet);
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
  coins=spentCoins=0;runBuffs=[];
  roomChests=[];
  returnScale=1;
  enterRoom(n,atEntry);
}

function enterRoom(n,atEntry=true,x=entryX,y=midY){
  doorOpen=false;
  doorLift=slide=0;
  relicCombat.clear();
  // Giữ túi và lượng mana hiện tại khi đi giữa các phòng hoặc sang màn mới.
  const resetRun=!n||!room;
  if(resetRun){blessings.reset();relicBag.reset(!!n)}
  if(n&&!room){
    updateWorld();runNight=hubState.time01<.25||hubState.time01>=.75;
    runHerbs=Math.min(3,save.inventory.herb);bossHit=false;foxAt=time+5;
    baseCoins=coins=spentCoins=0;runBuffs=[];selectHero(selectedHero);
  }
  document.querySelector("main").classList.toggle("dungeon",!!n);
  room=n;coinDrops=[];hubState.fishing.state="none";
  arena.enter(n);
  if(p.maxArmor){p.armor=p.maxArmor;p.armorWait=0}
  dmgPopups.length=0;
  manaOrbs=[];
  setMana(resetRun?C.mana.max:mana);
  const cell=cellOf(n);
  if(cell)cell.visited=true;
  const season=C.seasons[roomBiome(n)],label=season?(floor.kind==="rush"?"Boss Rush · ":"Màn ")+stageName()+" · "+areaName()+" · "+season.text:"";
  el("season").textContent=label;
  if(season&&cell.type==="entry")showAreaBanner(season);
  el("season-banner").hidden=!season||cell.type!=="entry";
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
  p.shieldT=0;
  cooldown=freeze=flash=combo=comboTime=0;
  el("cover").hidden=true;
  if(typeof rescueParty!=="undefined")rescueParty.enter(resetRun);
  drawMinimap();updateHeroPrompt();
  if(n)buildPaths();
  resetPet();
  enemies=[];warning=0;reward=null;
  doorOpen=!cell||cell.cleared;
  if(!doorOpen)nextWave();
  if(cell?.type==="chest"&&!cell.claimed){
    const choices=runPerks.filter(v=>!runBuffs.includes(v)).slice(0,2);
    pickups=choices.map((perk,index)=>({name:perk.name,perk,index,x:C.width/2+(index-(choices.length-1)/2)*C.pickup.spacing,y:midY+C.pickup.offsetY}));
    for(const item of pickups)item.blocked=onPickup(item);
  }
  for(const f of flies)if(f.state!=="spent")f.state="orbit";
  orbit();
  if(n)blessings.enter();
}

function nextWave(){
  if(room===0){doorOpen=true;enemies=[];warning=0;return}
  const cell=cellOf(room),formation=cell.waves[++wave];
  if(!formation){
    if(!cell.cleared){
      earnCoins(5);
      if(typeof questLog!=="undefined"&&(cell.type==="fight"||cell.type==="boss"))questLog.note("clear");
      if(cell.bossDown){
        recordBossWin();
        relicBag.drop(cell,relics[19+floor.biome]);
      }
    }
    cellOf(room).cleared=true;
    doorOpen=true;
    shots=[];hazards=[];
    updateHeroPrompt();drawMinimap();
    p.hp=Math.min(C.hearts,p.hp+1);
    if(cell.special)specialRooms.cleared(cell);
    return;
  }
  warning=C.warning;
  enemies=spawn(wavePositions(cell,formation,wave,p));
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
  grantPerk(item.perk);
  reward={name:item.name,other:pickups.find(v=>v!==item),at:time};
  pickups=[];
  beep(0,false,C.pickup.chime);
}

function finish(win){
  if(!room)return;
  settleRun(win);
  const finishedRoom=room;
  runBuffs=[];returnScale=1;selectHero(selectedHero);
  enterRoom(0,true);
  mode=win?"win":"lose";
  updateHeroPrompt();
  triggers.clear();
  const seconds=Math.floor(time);
  el("summary").textContent="Thời gian "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" · Combo cao nhất ×"+best;
  showCover(win?(floor.kind==="rush"?"Đã hạ cả 12 trùm!":"Đã chinh phục 20 màn!"):"Dừng ở "+stageName()+" · Phòng "+finishedRoom);
}

function bridgeKey(a,b){return Math.min(a,b)+"-"+Math.max(a,b)}
function drawMinimap(){
  const current=cellOf(room);
  el("map-panel").hidden=!current;
  if(!current)return;
  const map=el("minimap"),ctx=map.getContext("2d");
  el("map-name").textContent=areaName()+(floor.tet?"\n"+tetRoomNames[current.motif]:"");
  map.setAttribute("aria-label","Bản đồ "+areaName()+", phòng "+room);
  const visible=floor.cells.filter(c=>c.visited||Object.values(c.doors).some(id=>floor.cells[id]?.visited));
  // Keep one tile of space per visible room, including the unexplored frontier.
  const xs=visible.map(c=>c.gx),ys=visible.map(c=>c.gy);
  const left=Math.min(...xs),top=Math.min(...ys);
  map.width=32*(Math.max(...xs)-left+1);
  map.height=32*(Math.max(...ys)-top+1);
  ctx.translate(-32*left,-32*top);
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
    if(typeof rescueParty!=="undefined"&&rescueParty.encounter?.cell===c){
      ctx.fillStyle="#78ecd2";ctx.fillRect(x-10,y-10,20,20);ctx.fillStyle="#14203c";ctx.textAlign="center";ctx.font="bold 16px sans-serif";ctx.fillText("!",x,y+6);
    }else if(c.special&&specialRooms.mark(ctx,c,x,y)){
      // Ký hiệu riêng của phòng đặc biệt.
    }else if(["shop","event","exit","boss"].includes(c.type)){
      ctx.fillStyle=c.id===floor.exit?"#ffe383":"#9ef7e1";ctx.fillRect(x-10,y-10,20,20);
      ctx.fillStyle="#101523";ctx.font="bold 15px sans-serif";ctx.textAlign="center";
      ctx.fillText(({shop:"$",event:"✦",exit:"➜",boss:"♛"})[c.type],x,y+5);
    }
    else if(!c.visited){ctx.font="bold 14px sans-serif";ctx.textAlign="center";ctx.fillText("?",x,y+5)}
    else if(c.type==="chest"){ctx.strokeRect(x-6,y-4,12,8);ctx.fillRect(x-6,y-1,12,2)}

    if(c===current){ctx.strokeStyle="white";ctx.lineWidth=3;ctx.strokeRect(x-11,y-11,22,22);}
  }
}
