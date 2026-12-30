"use strict";

const weaponNames={standard:"Đàn Chuẩn",spear:"Đàn Giáo",shield:"Đàn Khiên"};
const petNames={cat:"Mèo",fox:"Cáo tinh linh",owl:"Cú"};
const upgradeNames={hp:"Tim",mana:"Mana",flies:"Đom đóm"};
const gearBase={range:C.range,speed:C.launchSpeed,mana:C.mana.max};
const herbIds=["p1","p2","p3","p4","p5","p6"];
const herbPlotCoords=[[195,1230],[325,1230],[455,1230],[195,1365],[325,1365],[455,1365]];
const herbPlotPrices=[0,20,40,60,90,120];
function freshSave(){
  return {accountXP:0,veterans:[],purchased:[],coins:0,inventory:{herb:0,fish:0,ore:0},equipment:{weapon:"standard"},weapons:["standard"],
    upgrades:{hp:0,mana:0,flies:0},pet:null,hero:"den",best:0,quest:{stage:0,ready:false,biomes:[]},
    title:"",plants:[0,0,0,0,0,0],herbPlots:1,fishAt:0,legacy:legacy.normalize()};
}
function loadSave(imported){
  const s=freshSave();
  try{
    const raw=imported??JSON.parse(localStorage.getItem("hdd_save"));
    if(!raw)return s;
    if(Number.isInteger(raw.bookmark)&&raw.bookmark>=0&&typeof lanternStory!=="undefined"&&raw.bookmark<lanternStory.pages.length)s.bookmark=raw.bookmark;
    if(Array.isArray(raw.story)){
      const valid=new Set(["opening","hallGuide","intro","anMien","party","chapter6a","chapter6b","chapter7","p6","p7","p8","p9","p10","p11",...C.heroes.map(h=>h.id)]);
      s.story=[...new Set(raw.story.filter(k=>valid.has(k)))];
    }
    s.legacy=legacy.normalize(raw.legacy);
    if(typeof questLog!=="undefined"){
      s.calendar=questLog.normalize(raw.calendar);
      if(typeof raw.tracked==="string"&&(raw.tracked==="campaign"||Object.hasOwn(castleJobs.entries,raw.tracked)||questLog.tasks.some(t=>t.id===raw.tracked)))s.tracked=raw.tracked;
    }
    s.accountXP=Number.isSafeInteger(raw.accountXP)&&raw.accountXP>=0?raw.accountXP:0;
    s.purchased=["kysu","kim","hon","nguyet"].filter(id=>Array.isArray(raw.purchased)&&raw.purchased.includes(id));
    const oldHeroes=Array.isArray(raw.veterans)?raw.veterans:[raw.hero,...(s.legacy.skills||[]),...Object.keys(s.legacy.worn||{})];
    s.veterans=C.heroes.map(h=>h.id).filter(id=>id!=="den"&&oldHeroes.includes(id));
    const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
    for(const k of ["coins","best"])s[k]=count(raw[k]);
    s.fishAt=Number.isFinite(raw.fishAt)&&raw.fishAt>=0?raw.fishAt:0;
    for(const k in s.inventory)s.inventory[k]=count(raw.inventory?.[k]);
    for(const k in s.upgrades)s.upgrades[k]=Math.min(3,count(raw.upgrades?.[k]));
    s.weapons=Object.keys(weaponNames).filter(k=>k==="standard"||raw.weapons?.includes(k));
    if(s.weapons.includes(raw.equipment?.weapon))s.equipment.weapon=raw.equipment.weapon;
    if(C.heroes.some(h=>h.id===raw.hero))s.hero=raw.hero;
    for(const [id,n] of Object.entries(raw.jobs||{})){
      if(Object.hasOwn(castleJobs.entries,id)&&Number.isInteger(n)&&n>=-1&&n<=castleJobs.entries[id][2]){
        s.jobs??={};
        s.jobs[id]=n;
      }
    }
    if(Number.isInteger(raw.induction)&&raw.induction>=0&&raw.induction<=16)s.induction=raw.induction;
    if(raw.inductionPaused===true&&s.induction!==16)s.inductionPaused=true;
    s.quest.stage=Math.min(3,count(raw.quest?.stage));
    s.quest.ready=raw.quest?.ready===true;
    if(raw.quest?.accepted===true||raw.tracked==="campaign")s.quest.accepted=true;
    s.quest.biomes=[...new Set(raw.quest?.biomes||[])].filter(b=>[1,2,3,4].includes(b));
    if(["cat","fox","owl"].slice(0,s.quest.stage+1).includes(raw.pet))s.pet=raw.pet;
    if(s.quest.stage===3)s.title="Hiệp sĩ Bốn Mùa";
    s.plants=s.plants.map((_,i)=>count(raw.plants?.[i]));
    const activeMax=s.plants.reduce((m,v,i)=>v?i+1:m,1);
    s.herbPlots=clamp(count(raw.herbPlots)||activeMax,1,herbIds.length);
  }catch{}
  return s;
}
let save=loadSave(),runNight=false,runHerbs=0,bossHit=false,foxAt=0,coinDrops=[],baseCoins=0;
selectedHero=save.hero;
let storageError=false;
function persist(){
  try{localStorage.setItem("hdd_save",JSON.stringify(save));storageError=false}
  catch{storageError=true}
}
hubState.herbs=herbIds.map((id,i)=>({id,x:herbPlotCoords[i][0],y:herbPlotCoords[i][1],stage:0,readyAt:0,unlocked:i<save.herbPlots}));
hubState.fish=[0,1,2].map(()=>({x:1550,y:1980,a:0}));
hubState.fishing={state:"none",x:1550,y:2000};
let biteAt=0;
function updateWorld(now=Date.now()){
  if(typeof questLog!=="undefined")questLog.tick(now);
  hubState.time01=(now%120000)/120000;
  hubState.herbs.forEach((h,i)=>{
    h.unlocked=i<save.herbPlots;
    h.readyAt=h.unlocked?save.plants[i]:0;
    const growth=legacy.herbTime();
    h.stage=h.readyAt?clamp(Math.floor((now-h.readyAt+growth)*3/growth),0,3):0;
    const t=HUB.interact.find(t=>t.id==="herb"+i);
    if(t){
      if(!h.unlocked){
        const price=herbPlotPrices[i];
        t.label=i===save.herbPlots?"Mở mảnh ruộng "+(i+1)+" ("+price+" xu)":"Mảnh ruộng "+(i+1)+" (Chưa mở)";
      }else if(h.readyAt>now){
        t.label="Mảnh ruộng "+(i+1)+" (Đang lớn)";
      }else if(h.readyAt){
        t.label="Thu hoạch mảnh ruộng "+(i+1);
      }else{
        t.label="Gieo hạt mảnh ruộng "+(i+1);
      }
    }
  });
  hubState.fish.forEach((f,i)=>{
    const a=now/4000+i*tau/3;
    f.x=1550+Math.cos(a)*82;f.y=1980+Math.sin(a)*35;
    f.a=Math.atan2(35*Math.cos(a),-82*Math.sin(a));
  });
  const bob=hubState.fishing;
  if(bob.state!=="none")bob.state=now<biteAt?"wait":now<biteAt+500?"bite":"none";
  const minute=Math.floor(hubState.time01*1440),hour=Math.floor(minute/60);
  const phase=hour>=5&&hour<8?"Bình minh":hour>=8&&hour<17?"Ban ngày":hour>=17&&hour<20?"Hoàng hôn":"Ban đêm";
  if(typeof sanctuary!=="undefined")sanctuary.clock(hour,minute,phase);
}
function garden(i){
  if(i>=save.herbPlots)return;
  const now=Date.now(),ready=save.plants[i];
  if(ready>now)return;
  if(ready){save.inventory.herb++;castleJobs.note("harvest")}
  save.plants[i]=ready?0:now+legacy.herbTime();persist();updateWorld(now);
}
function unlockHerbPlot(i){
  if(i!==save.herbPlots||i>=herbIds.length)return;
  const price=herbPlotPrices[i];
  if(save.coins<price)return;
  save.coins-=price;save.herbPlots++;persist();updateWorld(Date.now());
}
function fishPond(){
  const now=Date.now(),bob=hubState.fishing;
  updateWorld(now);
  if(bob.state==="bite"){
    save.inventory.fish++;save.fishAt=now;castleJobs.note("catch");persist();bob.state="none";
  }else if(bob.state==="wait")bob.state="none";
  else if(now-save.fishAt>=20000){bob.state="wait";biteAt=now+1200+Math.random()*2200}
  updateHeroPrompt();
}
function useHerb(){
  if(!room||mode!=="play"||runHerbs<=0||p.hp>=C.hearts)return;
  runHerbs--;save.inventory.herb--;p.hp++;persist();
}
function earnCoins(amount){
  baseCoins+=amount;
  coins=Math.floor(baseCoins*(runNight?1.5:1))-spentCoins;
}
function settleRun(win){
  save.coins+=win?coins:Math.floor(coins/2);
  coins=baseCoins=spentCoins=0;
  save.best=Math.max(best,save.best);
  persist();
}
function recordBossWin(){
    save.inventory.ore++;
    if(typeof comic!=="undefined")comic.record();
    castleJobs.note("boss");
    const q=save.quest;
    if(!castleJobs.hasCampaign()){persist();return}
    if(!q.biomes.includes(floor.biome))q.biomes.push(floor.biome);
    if(q.stage===0||q.stage===1&&!bossHit||q.stage===2&&q.biomes.length===4)q.ready=true;
  persist();
}
// Retain turns in the player's path until the pet can cut the corner safely.
// Positions are shared by the model, the fox's attacks and the cat's pickup range.
let petHubBoxes;
function petRouteClear(a,b){
  const r=8;
  if(room)return clearPath(a,b,pathsFor({r}).boxes);
  if(b.x<r||b.y<r||b.x>HUB.w-r||b.y>HUB.h-r)return false;
  petHubBoxes??=HUB.solids.map(([x,y,w,h])=>[x-r,y-r,x+w+r,y+h+r]);
  return clearPath(a,b,petHubBoxes);
}
function petSide(pet,spawn){
  const left=pet.x<=p.x?-1:1;
  for(const [dx,dy] of [[left,0],[left*.8,.6],[-left,0],[0,1],[0,-1]]){
    const q={x:p.x+dx*51,y:p.y+dy*51};
    if(room&&(q.x<C.wall+9||q.x>C.width-C.wall-9||q.y<C.wall+9||q.y>C.height-C.wall-9))continue;
    if(petRouteClear(p,q)&&(spawn||petRouteClear(pet,q)))return q;
  }
}
function walkPet(pet,dt){
  const owl=pet.kind==="owl",trail=pet.trail??=[];
  const gap=dist(p,pet);
  if(gap>400){Object.assign(pet,petSide(pet,true)||{x:p.x,y:p.y});trail.length=0;pet.speed=0;return}
  if(!trail.length||dist(trail[trail.length-1],p)>6)trail.push({x:p.x,y:p.y});
  if(trail.length>100)trail.shift();
  let target=p,stop=owl?56:49;
  if(!petRouteClear(pet,p)){
    for(let j=trail.length-1;j>=0;j--){
      if(!petRouteClear(pet,trail[j]))continue;
      target=trail[j];trail.splice(0,j);stop=0;break;
    }
    if(target===p){pet.speed=0;return}
  }else{
    if(trail.length>1)trail.splice(0,trail.length-1);
    // Step aside if the hero backs into the pet, without flipping sides every frame.
    if(gap<32&&!pet.rest)pet.rest=petSide(pet,false);
    if(pet.rest&&(dist(p,pet.rest)>63||dist(p,pet.rest)<36||dist(pet,pet.rest)<1||!petRouteClear(pet,pet.rest)))pet.rest=null;
    if(pet.rest){target=pet.rest;stop=0}
  }
  const dx=target.x-pet.x,dy=target.y-pet.y,d=Math.hypot(dx,dy);
  const travel=Math.max(0,d-stop);
  const wanted=Math.min(320,travel*10);
  const speed=(pet.speed||0)+(wanted-(pet.speed||0))*(1-Math.exp(-16*dt));
  const step=Math.min(travel,speed*dt);
  pet.speed=dt>0?step/dt:0;
  if(step>0){
    pet.x+=dx*step/d;pet.y+=dy*step/d;
    pet.stride=((pet.stride||0)+step*(pet.kind==="fox"?.106:.124))%tau;
  }
  if(pet.speed>4)pet.facing=Math.atan2(dx,dy);
  else if(pet.fx)pet.facing=Math.atan2(pet.fx.x2-pet.x,pet.fx.y2-pet.y);
  const turn=(pet.facing??0)-(pet.dir||0);
  pet.dir=(pet.dir||0)+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-15*dt));
  pet.lean=clamp(Math.sin(turn)*pet.speed/240,-1,1);
}
function followPet(dt){
  const pet=hubState.pet;
  if(!pet)return;
  walkPet(pet,dt);
  if(room&&pet.kind==="fox"&&time>=foxAt&&!warning){
    const target=enemies.reduce((near,e)=>e.hp>0&&!e.spawnWarning&&(!near||dist(pet,e)<dist(pet,near))?e:near,null);
    if(target){
      target.slow=Math.max(target.slow,2);target.slowFactor=Math.min(target.slowFactor||1,.5);
      pet.fx={kind:"petbolt",x:pet.x,y:pet.y,x2:target.x,y2:target.y,at:time};
      skillFx.push(pet.fx);foxAt=time+5;
    }
  }
  if(pet.fx&&time-pet.fx.at>.4)pet.fx=null;
}
function resetPet(){
  const pet=hubState.pet=save.pet?{kind:save.pet,x:p.x,y:p.y,dir:0,fx:null}:null;
  if(pet)Object.assign(pet,petSide(pet,true));
}
function owlAlert(e){
  if(save.pet!=="owl"||warning||e.spawnWarning)return false;
  const state=e.state||e.phase,c=C[e.type];
  if(!c)return false;
  if(["warn","aim"].includes(state))return true;
  if(!["walk","orbit","fly"].includes(state))return false;
  if(e.type==="shooter")return e.timer<=c.warning+.3&&!e.lock;
  if(e.timer>.3)return false;
  if(e.type==="boss"||e.type==="bat")return true;
  const range=e.type==="slug"?c.lunge+e.r+C.playerRadius:c.range+(e.type==="spider"?20:0);
  return dist(e,p)<=range&&(e.type==="golem"||clearPath(e,p,groundPaths.boxes));
}
function collectCoins(){
  for(let i=coinDrops.length-1;i>=0;i--){
    const drop=coinDrops[i];
    if(dist(p,drop)<=C.playerRadius+6+legacy.coinRange()||hubState.pet?.kind==="cat"&&dist(hubState.pet,drop)<=120){
      globalThis.itemVfx?.emit("coin",p,true);earnCoins(drop.value);coinDrops.splice(i,1);
    }
  }
}
const DIALOG_ICONS=[
  [/Người Gác Đèn/i,"🏮","#f5cf72","assets/pixel/menu/lantern_keeper_portrait_v2.jpg"],
  [/Phù Thủy Sương/i,"❄️","#8ad8ff"],[/Kiếm Khách Gió/i,"🍃","#7ef2c2"],
  [/Hiệp Sĩ Ánh Lửa/i,"🔥","#ff8c42"],[/Kỹ Sư Cơ Giáp/i,"⚙️","#74e8ff"],
  [/Ninja Bóng Đêm/i,"🌸","#b57aff"],[/Cung Thủ Rừng Xanh/i,"🏹","#74f08c"],
  [/Pháp Sư Linh Hồn/i,"🔮","#6cf5ff"],[/Nhà Giả Kim/i,"🧪","#84ff7a"],
  [/Nữ Hoàng Huyết Nguyệt/i,"🌙","#ff4872"],[/Thợ rèn|đe rèn/i,"⚒️","#f0a854"],
  [/Vườn thảo dược|làm vườn/i,"🌿","#68d878"],[/Cầu pha lê/i,"💎","#7cc8ff"],
  [/thú cưng|chuồng thú/i,"🐾","#f2b872"],[/Hiệp sĩ nhiệm vụ/i,"⚔️","#f5cf72"],
  [/Thư viện|sách/i,"📖","#c8a6ff"],[/Túi đồ/i,"🎒","#e8c474"],
  [/Chọn Anh Hùng|Sảnh Anh Hùng/i,"👑","#f5cf72"],[/Khách dạo vườn/i,"🌼","#a8e898"]
];
function setDialogChrome(title,sub="",meta=null){
  const av=el("hub-avatar"),subEl=el("hub-sub"),moodEl=el("hub-mood"),dlg=el("hub-dialog");
  el("hub-title").textContent=title||"";
  if(meta?.station)dlg.dataset.station=meta.station;else delete dlg.dataset.station;
  if(subEl){subEl.textContent=sub||"";subEl.hidden=!sub}
  const hit=DIALOG_ICONS.find(([re])=>re.test(title||""));
  const icon=meta?.icon??hit?.[1]??"✦";
  const color=meta?.color??hit?.[2]??"#e8bc60";
  const pid=typeof portraitIdFor==="function"?portraitIdFor(title,meta?.portrait):null;
  const mood=meta?.mood||(typeof inferMood==="function"?inferMood(meta?.text||""):"calm");
  dlg.classList.toggle("is-speaker",!!pid);
  if(pid)dlg.dataset.speaker=pid;else delete dlg.dataset.speaker;
  if(dlg)dlg.style.setProperty("--dlg-accent",color);
  if(moodEl){
    const mInfo=pid==="gio"&&mood==="shy"?{badge:"💢",label:"Hờn dỗi"}:
      typeof PORTRAIT_MOODS!=="undefined"?PORTRAIT_MOODS[mood]:null;
    if(pid&&mInfo){moodEl.textContent=(mInfo.badge?mInfo.badge+" ":"")+mInfo.label;moodEl.hidden=false}
    else moodEl.hidden=true;
  }
  if(av&&!pid){
    if(typeof stopPortraitAnim==="function")stopPortraitAnim();
    av.dataset.mood="calm";av.dataset.talking="0";
    av.classList.add("is-emblem");
    av.replaceChildren();
    const sp=document.createElement("span");sp.className="dlg-emblem-icon";sp.textContent=icon;
    av.appendChild(sp);
  }else if(av){
    av.classList.remove("is-emblem");
  }
  const cls=el("hub-close");
  if(cls)cls.onclick=()=>dialog?.choices?closePanel():dialogPage(true);
  const txtEl=el("hub-text");
  if(txtEl)txtEl.onclick=()=>{if(typeof finishDialogTyping==="function")finishDialogTyping()};
  return {pid,mood};
}
function closePanel(){
  if(typeof stopPortraitAnim==="function")stopPortraitAnim();
  if(dialog?.npc)dialog.npc.talking=false;
  dialog=null;mode="play";el("hub-dialog").hidden=true;
  el("hub-dialog").classList.remove("is-speaker");
  el("hub-actions").replaceChildren();el("hub-text").replaceChildren();updateHeroPrompt();
}
function panel(title,message,rows,meta){
  const previous=dialog?.npc;
  const npc=hubState.npcs.find(n=>n.id===meta?.portrait);
  if(previous&&previous!==npc)previous.talking=false;
  if(npc)npc.talking=true;
  const speaker=npc||hubState.heroes?.find(h=>h.id===meta?.portrait);
  clearInput();mode="dialog";dialog={choices:true,npc,speaker};
  el("hub-dialog").hidden=false;
  el("hub-inner").scrollTop=0;
  const {pid,mood}=setDialogChrome(title,meta?.sub||"",{...(meta||{}),text:message});
  el("hub-text").textContent=message;
  if(pid&&typeof startPortraitAnim==="function")startPortraitAnim(pid,mood,message,meta?.typewrite!==false);
  const box=el("hub-actions");box.replaceChildren();
  for(const [label,action] of [...rows,["Đóng",closePanel]]){
    const b=document.createElement("button");
    b.textContent=pid&&label==="Đóng"?"Tạm biệt":label;b.disabled=!action;b.onclick=action;
    if(label==="Đóng")b.className="dlg-close-opt";
    box.appendChild(b);
  }
  const foot=el("hub-foot");
  if(foot)foot.innerHTML='<span><kbd>↑↓</kbd> Chọn</span><span><kbd>E</kbd>/<kbd>Enter</kbd> Đồng ý</span><span><kbd>Esc</kbd> Đóng</span>';
  if(foot&&pid)foot.innerHTML='<span><kbd>↑ ↓ ← →</kbd> Chọn</span><span><kbd>E</kbd>/<kbd>Enter</kbd><span id="dialog-advance">'+(portraitCtrl.talking?"Hiện cả câu":"Đồng ý")+'</span></span><span><kbd>Esc</kbd> Đóng</span>';
  if(meta?.station&&typeof sanctuary!=="undefined")sanctuary.station(meta.station,meta.cards,meta.period,meta.finished);
  updateHeroPrompt();Array.from(box.children).find(b=>!b.disabled)?.focus({preventScroll:true});
}
function stationMenu(id){
  const wallet=save.coins+" xu · "+save.inventory.ore+" quặng";
  function refresh(){persist();stationMenu(id)}
  function service(title,message,rows){
    const who=id==="book"?"librarian":id==="anvil"?"smith":id;
    const talking=dialog?.npc?.id===who;
    if(talking)rows.push(["Quay lại trò chuyện",()=>conversations.npc(who)]);
    panel(title,message,rows,{station:who,portrait:who,typewrite:false,mood:"focused"});
  }
  if(id==="throne"){legacy.open();return true}
  if(id==="pond"){fishPond();return true}
  if(id==="herb"||/^herb\d+$/.test(id)){
    updateWorld();
    const now=Date.now();
    panel("Vườn thảo dược ("+save.herbPlots+"/"+herbIds.length+" mảnh)",wallet+" · Mỗi cây chín sau "+legacy.herbTime()/1000+" giây.",hubState.herbs.map((h,i)=>{
      if(!h.unlocked){
        const price=herbPlotPrices[i],canBuy=i===save.herbPlots&&save.coins>=price;
        const status=i===save.herbPlots?"Mở khóa · "+price+" xu":"Cần mở mảnh "+i+" trước";
        return ["Mảnh "+(i+1)+" · "+status,canBuy?()=>{unlockHerbPlot(i);stationMenu(id)}:null];
      }
      const growing=h.readyAt>now;
      return ["Mảnh "+(i+1)+" · "+(growing?"Còn "+Math.ceil((h.readyAt-now)/1000)+" giây":h.readyAt?"Thu hoạch":"Gieo hạt"),growing?null:()=>{garden(i);stationMenu(id)}];
    }));
  }else if(id==="gardener"){
    service("Người làm vườn","Cá trong túi · "+save.inventory.fish,[["Bán 1 cá · 8 xu",save.inventory.fish?()=>{save.inventory.fish--;save.coins+=8;refresh()}:null]]);
  }else if(id==="anvil"||id==="smith"){
    service("Thợ rèn",wallet,Object.entries(weaponNames).map(([w,name],i)=>{
      const price=[0,60,80][i],ore=Number(w==="shield"),owned=save.weapons.includes(w);
      const equipped=save.equipment.weapon===w;
      return [name+" · "+(equipped?"Đang dùng":owned?"Trang bị":price+" xu"+(ore?" + 1 quặng":"")),!equipped&&(owned||save.coins>=price&&save.inventory.ore>=ore)?()=>{
        if(!owned){save.coins-=price;save.inventory.ore-=ore;save.weapons.push(w)}
        save.equipment.weapon=w;selectHero(selectedHero);refresh();
      }:null];
    }));
  }else if(id==="upgrade"){
    const levels=Object.entries(upgradeNames).map(([key,name])=>{
      const rank=save.upgrades[key];
      return {key,name,rank,price:[50,100,160][rank]};
    });
    const upgrades=levels.map(({key,name,rank,price},i)=>[
      name+" "+rank+"/3",price&&save.coins>=price?()=>{
        if(save.upgrades[key]!==rank||save.coins<price)return;
        save.coins-=price;save.upgrades[key]++;selectHero(selectedHero);refresh();
        if(typeof sanctuary!=="undefined")sanctuary.upgraded(i);
      }:null
    ]);
    upgrades.push(["Lâu đài · Chiêu Q · Trang phục",legacy.open]);
    panel("Cầu pha lê",wallet,upgrades);
    if(typeof sanctuary!=="undefined")sanctuary.show(levels);
  }else if(id==="pet"){
    panel("Khu thú cưng","Chọn bạn đồng hành.",Object.entries(petNames).map(([k,name],i)=>{
      const locked=i>save.quest.stage;
      return [name+(locked?" · Nhiệm vụ "+i:k===save.pet?" · Đang theo":""),locked||k===save.pet?null:()=>{save.pet=k;resetPet();refresh()}];
    }));
  }else if(id==="quest"){
    const q=save.quest,goals=["Hạ một trùm để mở khóa cáo.","Thắng mà không trúng đòn ở phòng trùm để mở khóa cú.","Thắng cả bốn hệ để nhận danh hiệu và 200 xu."];
    const stage=q.stage;
    service("Hiệp sĩ nhiệm vụ",stage===3?save.title:goals[stage]+" · 40 XP",stage===3?[]:!castleJobs.hasCampaign()?[["Nhận nhiệm vụ · "+castleJobs.campaign[0][0],()=>{
      q.accepted=true;persist();castleJobs.journal();
    }]]:[["Nhận thưởng",q.ready?()=>{
      if(castleJobs.claimCampaign(stage))stationMenu(id);
    }:null]]);
  }else if(id==="inventory"){
    panel("Túi đồ và trang bị",wallet+" · "+save.inventory.fish+" cá · "+save.inventory.herb+" thảo dược · "+weaponNames[save.equipment.weapon]+" · "+(petNames[save.pet]||"Chưa chọn thú")+" · Tim +"+save.upgrades.hp+" · Mana +"+20*save.upgrades.mana+" · Đóm +"+save.upgrades.flies+" · Kỷ lục combo ×"+save.best+(save.title?" · "+save.title:""),[["Bảng nhiệm vụ",()=>castleJobs.journal()]]);
  }else if(id==="roster"){
    panel("Sảnh Anh Hùng",accountRank.label()+" · "+save.coins+" xu · Hạ quái +5 XP, tinh anh +15, trùm +80.",C.heroes.map(h=>[
      h.name+" · "+legacy.skillFor(h).name,
      h.id===selectedHero?null:accountRank.choice(h.id)[1]
    ]),{station:"roster",sub:"Chọn anh hùng"});
  }else if(id==="book"){
    service("Thư viện","WASD di chuyển · Space phóng đàn, thả để gọi về · Shift lướt · Q "+skill.name+" · I túi đồ · H dùng thảo dược.",[
      ...C.seasons.slice(1).map(s=>[s.name,()=>panel(s.name,s.text,[["Quay lại",()=>stationMenu(id)]],{station:"archive",sub:"Thư viện"})]),
      ["Xóa dữ liệu",()=>panel("Xóa dữ liệu?","Toàn bộ tài nguyên, trang bị, cây trồng và nhiệm vụ sẽ được đặt lại.",[["Giữ dữ liệu",()=>stationMenu(id)],["Xác nhận xóa",()=>{
        save=freshSave();persist();selectedHero=save.hero;closePanel();start();
      }]])]]);
  }else return false;
  return true;
}
