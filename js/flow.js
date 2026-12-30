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
  if(room&&mode==="play"&&time<p.pairUntil){
    prompt.hidden=false;prompt.textContent="✦ Kết hợp · "+p.pairName;return;
  }
  const loot=room&&mode==="play"&&relicBag.nearby();
  if(loot){
    prompt.hidden=false;
    const text="E · Xem "+loot.item.name;
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  const shelf=room&&mode==="play"&&nearShelf();
  if(shelf){
    prompt.hidden=false;
    const label=shelf.perk?.desc||shelf.perk?.name||shelf.item.desc;
    const text=(coins<shelf.price?"Thiếu "+(shelf.price-coins)+" xu":shelf.perk?(runBuffs.length>=perkLimit?"E · Đổi nâng cấp":"E · Mua"):"E · Xem trang bị")+" · "+label;
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  const help=room&&mode==="play"&&typeof rescueParty!=="undefined"&&rescueParty.prompt();
  if(help){prompt.hidden=false;prompt.textContent="E · "+help;return}
  if(room&&mode==="play"&&dungeonStation()){
    prompt.hidden=false;
    const text=cellOf(room).type==="shop"?(nearStation()?"E · Rèn đồ và hồi máu":"Đến gần món hàng · E để mua"):(nearStation()?"E · ":"Đến giữa phòng · ")+dungeonStation();
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  const training=!room&&mode==="play"&&typeof induction!=="undefined"&&induction.prompt();
  if(training){prompt.hidden=false;if(prompt.textContent!==training)prompt.textContent=training;return}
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
function areaName(){return floor.street?streetMaps[floor.street].name:floor.tet?"Động Hội Xuân":floor.indoor?dungeonNames[floor.biome]:C.view3d.biomes[floor.biome].name}
const tetRoomNames={bridge:"Chùa Cầu Hội An",khue:"Khuê Văn Các",gong:"Cồng chiêng Tây Nguyên",pottery:"Gốm Chăm",drum:"Trống đồng Ngọc Lũ",hat:"Nón lá",cake:"Bánh chưng",lotus:"Đầm sen",peach:"Đào ngày Tết",apricot:"Mai vàng"};
const roomTitles={entry:"Lối vào",fight:"Giao chiến",chest:"Kho báu",shop:"Cửa hàng",event:"Kỳ ngộ",exit:"Cổng chuyển màn",boss:"Phòng trùm"};
function dungeonHud(){
  const c=cellOf(room);
  if(!c)return hubZone();
  const info=doorOpen?(c.id===floor.exit?"Cổng đã mở":c.type==="fight"?"Đã dọn phòng":roomTitles[c.type]):
    (c.bossDown?"Viện binh":c.type==="boss"?(floor.street&&c.waves[wave]?.[0]==="mini"?"Trùm phụ":"Trùm"):"Đợt "+(wave+1)+"/"+c.waves.length)+" · "+enemies.length+" địch";
  if(floor.kind==="rush")return "Boss Rush · "+stageName()+(c.type==="entry"?" · Lối vào":doorOpen?" · Đã hạ":c.bossDown?" · Viện binh":"");
  return "Màn "+stageName()+" · "+info;
}

const runPerks=[
  {rank:3,icon:"✨",name:names[0],desc:"Thêm 2 đom đóm vào đàn.",apply(){addFlies(C.extraFlies)},remove(){flies.splice(-C.extraFlies);orbit()}},
  {rank:1,icon:"💥",name:names[1],desc:"Tăng 80% bán kính đóm lúc gọi về.",apply(){returnScale=C.returnScale},remove(){returnScale=1}},
  {rank:1,icon:"🛡️",name:"+2 giáp tối đa",apply(){p.maxArmor+=2;p.armor+=2},remove(){p.maxArmor-=2;p.armor=Math.min(p.maxArmor,p.armor)}},
  {rank:2,icon:"❤️",name:"+1 tim tối đa",extraHeart:true,apply(){C.hearts++;p.hp++},remove(){C.hearts--;p.hp=Math.min(C.hearts,p.hp)}},
  {rank:2,icon:"⚡",name:"Hồi lướt nhanh 20%",apply(){C.dash.cooldown*=.8},remove(){C.dash.cooldown/=.8}},
  {rank:0,icon:"🌠",name:"+20% tầm phóng",apply(){C.range*=1.2},remove(){C.range/=1.2}},
  ...[
    ["swift",0,"🪽","Cánh gió","Đóm phóng đi nhanh hơn 30%."],
    ["home",0,"🌀","Gió ngược","Đóm bay về nhanh hơn 35%."],
    ["sting",1,"🐝","Ngòi vàng","Đóm phóng đi gây thêm 25% sát thương."],
    ["echo",1,"🌙","Trăng khuyết","Đóm bay về gây thêm 25% sát thương."],
    ["frost",2,"❄️","Sương lạnh","Đóm bay về làm chậm 25% trong 1 giây."],
    ["pierce",2,"🏹","Xuyên tuyến","Từ mục tiêu thứ hai, đóm gây thêm 1 sát thương."],
    ["spark",3,"⚡","Sét nhánh","Mỗi đóm phóng trúng lan 1 sát thương sang một địch gần."],
    ["sip",1,"💧","Hút sương","Mỗi đóm bay về trúng địch hồi 2 mana một lần."],
    ["shell",3,"🐚","Vỏ ngọc","Quét trúng 3 địch hồi 1 giáp mỗi lần gọi."],
    ["blaze",4,"🔥","Tàn lửa","Đóm hạ quái gây 2 sát thương trong bán kính 65."],
    ["hunter",2,"🎯","Săn đầu đàn","Đóm gây thêm 30% sát thương lên tinh anh và trùm."],
    ["finish",3,"🗡️","Kết liễu","Đóm gây thêm 50% sát thương lên địch dưới 25% máu."],
    ["dash",1,"💨","Đuôi sao","Mỗi đóm về trúng địch giảm 0,1 giây hồi lướt."],
    ["first",0,"🌅","Bình minh","Đóm gây thêm 1 sát thương lên địch đầy máu."],
    ["ward",4,"🪶","Cánh hộ vệ","Đóm bay về chặn được một viên đạn mỗi con."],
    ["bloom",4,"🌸","Nở hoa","Hạ 12 địch bằng đóm hồi 1 tim."],
    ["coal",1,"🔥","Đốm than","Đòn đi đầu tiên đốt mục tiêu 2 nhịp, mỗi nhịp 0,5 sát thương."],
    ["gust",0,"🍃","Gió mùa","Đóm đầu tiên chạm địch đẩy lùi 12 bước, trừ trùm."],
    ["spore",2,"🍄","Bào tử","Đóm bay về gieo độc trong 2 giây, tối đa 3 cộng dồn."],
    ["leech",3,"🩸","Huyết đóm","Sau 18 lần đóm về trúng địch, hồi 1 tim. Hồi chiêu 12 giây."],
    ["fang",2,"🦷","Nanh đỏ","Đóm bay đi có thêm 10% cơ hội chí mạng."],
    ["mirror",3,"🪞","Ảnh đôi","Mỗi 5 lần phóng gọi một đóm phụ tấn công địch gần."],
    ["nest",3,"🪺","Đóm mẹ","Mỗi 4 giây, một đóm con lao vào địch trong 210 bước."],
    ["rain",4,"🌠","Mưa đóm","Gọi về ít nhất 4 đóm sẽ thả sao lên 3 địch. Hồi 6 giây."],
    ["well",4,"🌑","Tâm hút","Mỗi lần thứ 6 phóng trúng tạo xoáy hút địch thường trong 1 giây."],
    ["ricochet",2,"↪","Bật tường","Đóm bật khỏi tường một lần và bay thêm tối đa 85 bước."],
    ["guide",1,"🧭","Dẫn lối","Đóm đang bay uốn nhẹ về địch phía trước trong 155 bước."],
    ["brass",1,"🔨","Phá giáp","Đóm gây thêm 1 sát thương khi địch còn giáp."],
    ["tide",0,"🌊","Thủy triều","Đóm trúng địch ở xa hơn 170 bước gây thêm 15% sát thương."],
    ["focus",1,"🕯️","Tĩnh tâm","Đứng yên 1 giây giúp đóm gây thêm 15% sát thương."],
    ["relay",2,"⏳","Tiếp sức","Quét trúng 2 địch giảm 0,5 giây hồi Q, tối đa một lần mỗi lượt gọi."],
    ["amber",0,"🟠","Hổ phách","Mỗi bình mana nhặt được hồi thêm 2 mana."],
    ["veil",2,"🫧","Màng sáng","Có ít nhất 3 đóm bên mình sẽ chặn 1 đòn mỗi phòng."],
    ["after",1,"☄️","Dư ảnh","Trong 1 giây sau khi lướt, đóm gây thêm 20% sát thương."],
    ["cinder",0,"🪵","Giữ lửa","Khi còn 1 tim, đóm bay về gây thêm 20% sát thương."],
    ["pollen",1,"🌼","Phấn vàng","Đóm hạ mỗi 5 quái thật mang về 1 xu."],
    ["anchor",2,"⚓","Neo sáng","Đóm chờ ở xa phát xung mỗi giây, tối đa 2 xung mỗi lần phóng."],
    ["nova",4,"☀️","Nhật thực","Dùng Q khiến đóm trúng đích tiếp theo phát nổ trong bán kính 100."]
  ].map(([gift,rank,icon,name,desc])=>({gift,rank,icon,name,desc,apply(){(p.flyGifts??={})[gift]=true}}))
];
// Bốc bậc trước rồi bốc món. Bỏ bậc đã hết hàng, không bốc lại món đã nhận.
function rollPerk(pool,weights=[40,28,18,10,4]){
  if(!pool.length)return;
  const ranks=weights.map((weight,rank)=>({weight,items:pool.filter(v=>v.rank===rank)})).filter(r=>r.items.length);
  let roll=Math.random()*ranks.reduce((sum,r)=>sum+r.weight,0);
  const {items}=ranks.find(r=>(roll-=r.weight)<0)||ranks.at(-1);
  return items[Math.floor(Math.random()*items.length)];
}
const perkLimit=6;
function grantPerk(perk,old){
  if(!perk||runBuffs.includes(perk))return false;
  const full=runBuffs.length>=perkLimit;
  const slot=full?runBuffs.indexOf(old):runBuffs.length;
  if(slot<0)return false;
  if(full){
    if(old.gift)delete p.flyGifts[old.gift];
    else old.remove();
  }
  perk.apply();runBuffs[slot]=perk;
  globalThis.itemVfx?.perk(perk);
  if(typeof swarmGifts!=="undefined")swarmGifts.acquired(perk);
  syncSkBars();
  return true;
}
function offerPerk(perk,receive,price=0){
  const current=cellOf(room);
  function accept(old){
    if(current!==cellOf(room)||coins<price||!grantPerk(perk,old))return;
    spentCoins+=price;coins-=price;
    if(mode==="dialog")closePanel();
    receive();
  }
  if(runBuffs.length<perkLimit){accept();return}
  function showItem(){
    el("hub-avatar").replaceChildren(perkSprite(perk).cloneNode());
  }
  function choose(){
    const pairs=typeof swarmGifts==="undefined"?[]:swarmGifts.active();
    const rows=runBuffs.map(old=>{
      const pair=pairs.find(([a,b])=>old.gift===a||old.gift===b);
      return [old.name+(pair?" ✦":""),()=>{
        panel("Đổi nâng cấp",old.name+" → "+perk.name+(pair?" · Mất "+pair[2]:"")+(price?" · "+price+" xu":""),
          [["Xác nhận đổi",()=>accept(old)],["Chọn lại",choose]],{icon:"✦"});
        showItem();
      }];
    });
    panel("Đã đủ 6 nâng cấp",perk.name+(price?" · "+price+" xu":"")+(perk.desc?" — "+perk.desc:""),rows,
      {icon:"✦",sub:"Chọn món muốn thay · Esc để giữ nguyên"});
    showItem();
    const buttons=el("hub-actions").children;
    runBuffs.forEach((old,i)=>buttons[i].prepend(perkSprite(old).cloneNode()));
  }
  choose();
}
// Mỗi phòng chỉ bốc hàng một lần. Các bệ nằm trong lối trống giữa hai dãy cột.
function stockShop(c){
  if(c.shelves)return;
  const pool=runPerks.filter(v=>!runBuffs.includes(v));
  c.shelves=[];
  for(const side of [-1,1]){
    if(!pool.length)break;
    const perk=shopRoll(pool);
    pool.splice(pool.indexOf(perk),1);
    const spots=[[150,143],[125,143],[155,85],[120,85],[145,15],[123,-85],[120,-145]];
    const [dx,dy]=spots.find(([a,b])=>!c.pillars.some(([x,y,w,h])=>
      Math.abs(C.width/2+side*a-x-w/2)<w/2+31&&Math.abs(midY+b-y-h/2)<h/2+31))||spots[0];
    c.shelves.push({perk,x:C.width/2+side*dx,y:midY+dy,price:shopPrice(perk.rank)});
  }
  c.shelves.push({...relicBag.shopItem(c),x:C.width/2,y:midY+143});
}
function shopDisplay(){
  const c=cellOf(room);
  return c?.shelves?.filter(o=>o.perk?!o.sold&&!runBuffs.includes(o.perk):!c.bought)||[];
}
function nearShelf(){return shopDisplay().find(o=>dist(p,o)<58)}
function dungeonStation(){
  const c=cellOf(room);
  if(!c?.cleared)return null;
  if(c.special)return specialRooms.label(c);
  if(c.id===floor.exit)return expedition.last(floor)?"Hoàn thành hành trình":"Tiếp tục · "+expedition.label(floor,1);
  if(c.pendingGift)return "Nhận "+c.pendingGift.name;
  if(c.type==="shop"||(c.type==="event"&&!c.claimed))return roomTitles[c.type];
  return null;
}
function nearStation(){return Math.hypot(p.x-C.width/2,p.y-midY)<86}

function advanceDungeon(){
  if(typeof comic!=="undefined"&&comic.interlude(continueDungeon))return;
  continueDungeon();
}
function continueDungeon(){
  if(typeof battleDrops!=="undefined")battleDrops.collectRemainder();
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
  const shelf=nearShelf();
  if(shelf){
    if(shelf.item){relicBag.inspectShop(cellOf(room));return}
    if(coins<shelf.price)return;
    offerPerk(shelf.perk,()=>{
      shelf.sold=true;
      reward={name:shelf.perk.name,at:time};beep(0,false,C.pickup.chime);
      updateHeroPrompt();
    },shelf.price);
    return;
  }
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
    if(p.hp<C.hearts)offer("Hồi đầy máu",shopPrice(0,"heal"),()=>p.hp=C.hearts);
    rows.push(["⚒ Rèn và hợp nhất",relicBag.openForge]);
    panel("Cửa hàng",rows.length?"Bạn có "+coins+" xu trong lượt này.":"Bạn đã đầy máu và có đủ nâng cấp.",rows,{icon:"🪙"});
    return;
  }
  if(c.type==="event")encounters.open(c);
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
  function collect(orb){
    globalThis.itemVfx?.emit("mana",p,true);
    if(p.flyGifts?.amber&&mana+orb.value<C.mana.max)globalThis.itemVfx?.emit("amber");
    setMana(mana+orb.value+(p.flyGifts?.amber?2:0));
  }
  for(let i=manaOrbs.length-1;i>=0;i--){
    const orb=manaOrbs[i],d=dist(p,orb);
    if(mana>=C.mana.max)break;
    if(hubState.pet?.kind==="cat"&&dist(hubState.pet,orb)<=120){collect(orb);manaOrbs.splice(i,1);continue}
    if(d>60)continue;
    const travel=360*dt;
    if(d<=C.playerRadius+travel){
      collect(orb);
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
  if(display.title!==skill.name)display.title=skill.name;
  if(typeof skillFeedback!=="undefined"&&skillFeedback.refresh(display))return;
  const text=room?skill.name+" · "+status:status;
  if(display.textContent!==text)display.textContent=text;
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

function start(n=0,atEntry=false,seed,biome,indoorStart=false,kind="story",tet=false,street=null){
  floor=expedition.create(seed,biome,indoorStart,kind,1,tet,street);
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
  if(typeof bossIntro!=="undefined")bossIntro.clear();
  relicCombat.clear();
  // Giữ túi và lượng mana hiện tại khi đi giữa các phòng hoặc sang màn mới.
  const resetRun=!n||!room;
  if(resetRun){blessings.reset();relicBag.reset(!!n)}
  if(n&&!room){
    updateWorld();runNight=hubState.time01<.25||hubState.time01>=.75;
    runHerbs=Math.min(3,save.inventory.herb);bossHit=false;foxAt=time+5;
    baseCoins=coins=spentCoins=0;runBuffs=[];delete p.flyGifts;delete p.flyKills;returnScale=1;selectHero(selectedHero);
  }
  document.querySelector("main").classList.toggle("dungeon",!!n);
  if(typeof battleDrops!=="undefined")battleDrops.enter();
  room=n;coinDrops=[];hubState.fishing.state="none";
  arena.enter(n);
  if(p.maxArmor){p.armor=p.maxArmor;p.armorWait=0}
  dmgPopups.length=0;p.hurtAt=-Infinity;p.stunnedUntil=p.controlReady=0;p.recoil=p.lean=null;
  manaOrbs=[];
  setMana(resetRun?C.mana.max:mana);
  const cell=cellOf(n);
  if(cell)cell.visited=true;
  if(cell?.type==="shop")stockShop(cell);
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
  skillFx=[];clearHeroSkills();globalThis.itemVfx?.clear();
  p.windHits=null;
  sparks=[];
  Object.assign(p,{x:atEntry?x:C.start[0],y:atEntry?y:C.start[1],vx:0,vy:0,dx:1,dy:0,webUntil:0,barkUntil:0,safe:0,dashT:0,dashCd:0});
  if(!n){[p.x,p.y]=atEntry?HUB.portalSpawn:HUB.spawn;for(const d of hubState.dummies)d.hitAt=-Infinity}
  p.shieldT=0;
  updateSkillHud();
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
    // Giữ cùng lựa chọn khi quay lại phòng. Thay món đã mua ở cửa hàng.
    const pool=runPerks.filter(v=>!runBuffs.includes(v));
    const pick=rollPerk;
    const gifts=pool.filter(v=>v.desc);
    const first=pool.includes(cell.options?.[0])?cell.options[0]:pick(gifts.length?gifts:pool);
    const rest=pool.filter(v=>v!==first);
    const second=rest.includes(cell.options?.[1])?cell.options[1]:pick(rest);
    const choices=cell.options=[first,second].filter(Boolean);
    pickups=choices.map((perk,index)=>({name:perk.name,perk,index,x:C.width/2+(index-(choices.length-1)/2)*C.pickup.spacing,y:midY+C.pickup.offsetY}));
    for(const item of pickups)item.blocked=onPickup(item);
  }
  for(const f of flies)if(f.state!=="spent")f.state="orbit";
  orbit();
  if(typeof swarmGifts!=="undefined")swarmGifts.enter();
  if(n)blessings.enter();
}

function nextWave(){
  if(room===0){doorOpen=true;enemies=[];warning=0;return}
  const cell=cellOf(room),formation=cell.waves[++wave];
  if(!formation){
    if(!cell.cleared){
      if(!cell.challenge)earnCoins(5);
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
    if(cell.challenge)encounters.cleared(cell);
    else p.hp=Math.min(C.hearts,p.hp+1);
    if(cell.special)specialRooms.cleared(cell);
    return;
  }
  if(floor.street){hazards=[];shots=[]}
  warning=C.warning;
  enemies=spawn(wavePositions(cell,formation,wave,p));
  if(typeof bossIntro!=="undefined")bossIntro.begin(enemies);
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
  item.blocked=true;
  offerPerk(item.perk,()=>{
    cellOf(room).claimed=true;
    reward={name:item.name,other:pickups.find(v=>v!==item),at:time};
    pickups=[];
    beep(0,false,C.pickup.chime);
  });
}

function finish(win){
  if(!room)return;
  settleRun(win);
  const finishedRoom=room;
  runBuffs=[];delete p.flyGifts;delete p.flyKills;returnScale=1;selectHero(selectedHero);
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
  el("map-name").textContent=areaName()+(floor.street?"\n"+streetMaps[floor.street].rooms[current.block]:floor.tet?"\n"+tetRoomNames[current.motif]:"");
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
