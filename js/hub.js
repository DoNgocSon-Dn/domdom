"use strict";

const HUB = {
  w:1920, h:2240, spawn:[960,820], portalSpawn:[1560,865],
  solids:[], props:[], interact:[],
  zones:[
    ["armory","Xưởng cơ khí",24,24,596,495],["upgrade","Phòng nghi lễ",1300,24,596,495],
    ["library","Thư viện",24,550,596,530],["gate","Ban công · Cổng Hầm Ngục",1300,550,596,530],
    ["hall","Đại điện Ngai Vàng",620,24,680,426],["carpet","Sảnh Anh Hùng",820,450,280,630],["lamps","Hành lang Đèn Lồng",620,450,680,630],
    ["herbs","Vườn thảo dược",0,1100,640,490],["pets","Vườn anh đào",1280,1100,640,490],["practice","Sân luyện kiếm",0,1720,640,520],
    ["archery","Bãi bắn cung",1060,1720,220,520],["fish","Hồ cá",1280,1720,640,520],["garden","Vườn Hoàng Gia",0,1100,1920,1140]
  ].map(([id,name,x,y,w,h])=>({id,name,x,y,w,h,area:y<1100?"castle":"garden"}))
};
const hubState={time01:.5,npcs:[],pet:null,herbs:[],fish:[],dummies:[]};
let interactTarget=null,dialog=null;
const walkRoute=[[760,1650],[760,1950],[1160,1950],[1160,1650]];
const smithRoute=[
  {x:388,y:262,face:-Math.PI/2,act:"hammer",dur:6},
  {x:200,y:226,face:Math.PI,act:"tend",dur:5},
  {x:446,y:206,face:Math.PI/2,act:"tend",dur:4.5},
  {x:388,y:345,face:0,act:"idle",dur:4}
];
const librarianRoute=[
  {x:310,y:774,face:0,act:"tend",dur:14},
  {x:240,y:682,face:Math.PI,act:"tend",dur:5},
  {x:420,y:682,face:Math.PI,act:"tend",dur:4.5},
  {x:452,y:910,face:Math.PI,act:"idle",dur:5}
];
function hubZone(){return HUB.zones.find(z=>p.x>=z.x&&p.x<z.x+z.w&&p.y>=z.y&&p.y<z.y+z.h)?.name??(p.y<1100?"Lâu đài":"Vườn Hoàng Gia")}
{
  const solid=(x,y,w,h,kind="wall")=>HUB.solids.push([x,y,w,h,kind]);
  const prop=(kind,x,y,id=kind+x+"-"+y)=>HUB.props.push({id,kind,x,y,rot:0});
  const target=(kind,x,y,label,r=76,id=kind)=>HUB.interact.push({id,kind,x,y,r,label});
  solid(0,0,1920,28);solid(0,28,24,1072);solid(1896,28,24,1072);
  for(const x of [620,1276]){
    for(const [y,h] of [[24,208],[365,360],[875,205]])solid(x,y,24,h);
    solid(x<960?24:1300,520,596,24);
  }
  solid(0,1080,805,28);solid(1115,1080,805,28);
  for(const x of [738,1148])for(const y of [260,510,770,995])solid(x,y,32,32,"pillar");
  solid(912,86,96,74,"throne");target("throne",960,158,"Nâng cấp Lâu Đài");
  for(const x of [100,280,460])solid(x,615,100,32,"shelf");
  for(const x of [45,1340])for(const y of [1480,1780])solid(x,y,510,30,"hedge");
  solid(828,1488,264,264,"fountain");
  function station(kind,x,y,w,h,label){solid(x-w/2,y-h/2,w,h,kind);target(kind,x,y+h/2,label);prop(kind,x,y)}
  station("anvil",330,260,86,40,"Dùng đe rèn");
  station("upgrade",1570,295,72,72,"Xem quả cầu nâng cấp");
  station("book",320,800,70,50,"Đọc sách hướng dẫn");
  station("chest",1110,130,58,42,"Mở rương báu");
  // 6 expandable herb farm plots (2 rows x 3 columns) in Vườn thảo dược
  const herbCoords=[[195,1230],[325,1230],[455,1230],[195,1365],[325,1365],[455,1365]];
  herbCoords.forEach(([hx,hy],idx)=>{
    const id="herb"+idx;
    solid(hx-54,hy-43,108,86,"herb");
    target("herb",hx,hy,"Mảnh ruộng "+(idx+1),74,id);
    HUB.props.push({id,kind:"herb",x:hx,y:hy,rot:0,plotIndex:idx});
  });
  station("pet",1560,1300,136,92,"Thăm chuồng thú");
  station("pond",1550,1980,250,128,"Câu cá");
  station("bench",1210,1665,72,24,"Nghỉ trên ghế đá");
  station("roster",960,620,68,68,"Chọn Anh Hùng");
  solid(666,700,56,36,"table");prop("guild_table",694,718);
  solid(1198,700,56,36,"table");prop("guild_table",1226,718);
  solid(848,118,24,24,"brazier");prop("brazier",860,130);
  solid(1048,118,24,24,"brazier");prop("brazier",1060,130);
  for(const lx of [865,1055])for(const ly of [540,700])prop("lantern_pillar",lx,ly);
  solid(161,143,78,55,"forge");solid(380,146,120,14,"rack");
  for(const x of [90,680,1235,1820])for(const y of [1190,1440,1840,2140]){
    prop("tree",x,y);solid(x-8,y-7,16,14,"trunk");
  }
  prop("portal",1560,750);target("portal",1560,765,"Vào hầm ngẫu nhiên",110);
  for(const x of [250,385,520]){
    const id="dummy"+x;prop("dummy",x,1950,id);target("dummy",x,1950,"Xem hình nộm",55,id);
    hubState.dummies.push({id,x,y:1950,hitAt:-Infinity,lastDmg:0});
  }
  for(const [kind,x,y,label,line] of [
    ["smith",435,285,"Thợ rèn","Thép trong lò đã đỏ. Ta đang chuẩn bị những khuôn kiếm mới."],
    ["librarian",310,774,"Thủ thư","Nhìn vòng sáng dưới bục nhé. Mỗi khi ta đọc tên một cuốn, nó sẽ bay qua đây để ta đối chiếu mục lục."],
    ["quest",828,155,"Người giao nhiệm vụ","Một con trùm đang canh giữ tầng sâu."],
    ["gardener",552,1318,"Người làm vườn","Hãy ngửi mùi bạc hà khi đi qua luống cây nhé."],
    ["walker",760,1650,"Khách dạo vườn","Tôi thích nghe tiếng nước khi đi dạo quanh đài phun."]]){
    const npc={id:kind,kind,x,y,dir:0,talking:false,line,waypoint:1};
    hubState.npcs.push(npc);target(kind==="quest"?"quest":"npc",x,y,"Trò chuyện với "+label,68,kind);
  }
}
const BENCH_THEMES={
  den:{prompt:"✨ Đom đóm đang tụ lại",aura:"#ffe48c",cols:["#fff08c","#ffbe55","#8cf7e8"],mode:"orbit",
    gifts:[[.5,"coins",2,4,"✨ Đom đóm tặng +{n} xu"],[.8,"herb",1,1,"🌿 Đom đóm mang về +1 Thảo dược"],[1,"ore",1,1,"⛏️ Đom đóm nhặt được +1 Quặng"]]},
  suong:{prompt:"❄️ Tinh thể băng đang kết tụ",aura:"#9ae2ff",cols:["#e8f8ff","#8ad8ff","#58b8ff"],mode:"snow",
    gifts:[[.45,"coins",2,4,"❄️ Pha lê băng hóa thành +{n} xu"],[.8,"ore",1,1,"💎 Tinh thể băng kết thành +1 Quặng"],[1,"herb",1,1,"❄️ Băng sương nuôi lớn +1 Thảo dược"]]},
  gio:{prompt:"🍃 Cơn gió hoa đang cuốn quanh",aura:"#98ffd6",cols:["#b8ffdc","#ffd2e6","#7ef2c2"],mode:"swirl",
    gifts:[[.5,"coins",2,4,"🍃 Gió cuốn tới +{n} xu"],[.85,"herb",1,1,"🌸 Lá thuốc bay theo gió +1 Thảo dược"],[1,"ore",1,1,"🍃 Gió thổi lộ ra +1 Quặng"]]},
  lua:{prompt:"🔥 Tàn lửa ấm đang bùng nhẹ",aura:"#ff8442",cols:["#ff7b3a","#ffcf54","#ff4726"],mode:"rise",
    gifts:[[.4,"coins",2,4,"🔥 Ánh lửa soi thấy +{n} xu"],[.85,"ore",1,1,"🔥 Lửa rèn tinh luyện +1 Quặng"],[1,"herb",1,1,"🔥 Tro ấm ươm mầm +1 Thảo dược"]]},
  kysu:{prompt:"⚙️ Đang tinh chỉnh cơ giáp",aura:"#78dcff",cols:["#74e8ff","#ffc95c","#b8f4ff"],mode:"sparks",
    gifts:[[.4,"coins",3,5,"⚙️ Bán linh kiện thừa +{n} xu"],[.9,"ore",1,1,"🔩 Tái chế cơ khí +1 Quặng"],[1,"herb",1,1,"⚙️ Máy quét tìm thấy +1 Thảo dược"]]},
  ninja:{prompt:"🌸 Bóng đêm đang thu thập tin tức",aura:"#b074ff",cols:["#b57aff","#ff9ad0","#6e44cc"],mode:"swoop",
    gifts:[[.65,"coins",3,5,"🌸 Bóng đêm mang về +{n} xu"],[.85,"herb",1,1,"🌸 Mật báo kèm +1 Thảo dược"],[1,"ore",1,1,"🌸 Nhặt được mảnh +1 Quặng"]]},
  cung:{prompt:"🌿 Chim rừng đang mang quà tới",aura:"#78f092",cols:["#74f08c","#d8ff7a","#44c970"],mode:"sway",
    gifts:[[.35,"coins",2,4,"🌿 Chim rừng nhặt giúp +{n} xu"],[.9,"herb",1,1,"🌿 Rừng xanh tặng +1 Thảo dược"],[1,"ore",1,1,"🌿 Tìm thấy đá rừng +1 Quặng"]]},
  hon:{prompt:"👻 Linh hồn đang thì thầm quanh ghế",aura:"#7ae8ff",cols:["#6cf5ff","#b28cff","#d8ffff"],mode:"wisp",
    gifts:[[.45,"coins",2,4,"👻 Linh hồn chỉ chỗ +{n} xu"],[.75,"ore",1,1,"🔮 Linh thạch ngưng tụ +1 Quặng"],[1,"herb",1,1,"👻 Linh khí hóa thành +1 Thảo dược"]]},
  kim:{prompt:"🧪 Đang chưng cất dược phẩm",aura:"#84ff7a",cols:["#6eff7a","#d47aff","#c2ff52"],mode:"bubble",
    gifts:[[.3,"coins",2,4,"🧪 Bán lọ thuốc nhỏ +{n} xu"],[.85,"herb",1,1,"🧪 Chiết xuất thêm +1 Thảo dược"],[1,"ore",1,1,"🧪 Kết tủa tinh chất +1 Quặng"]]},
  nguyet:{prompt:"🌙 Ánh Huyết Nguyệt đang chiếu rọi",aura:"#ff4872",cols:["#ff4268","#ff9cb0","#c81d48"],mode:"moon",
    gifts:[[.6,"coins",3,5,"🌙 Huyết Nguyệt ban thưởng +{n} xu"],[.85,"ore",1,1,"🩸 Huyết thạch kết tinh +1 Quặng"],[1,"herb",1,1,"🌙 Hoa trăng nở rộ +1 Thảo dược"]]}
};
function benchTheme(){return BENCH_THEMES[selectedHero]||BENCH_THEMES.den}
let hubManaCarry=0;
function tickHub(dt){
  // Chỉ cộng phần nguyên để HUD và chi phí trang bị luôn dùng cùng số mana.
  if(mana<C.mana.max){
    hubManaCarry+=dt*C.mana.hubRegen;
    const gain=Math.floor(hubManaCarry+1e-9);
    if(gain>0){
      hubManaCarry=Math.max(0,hubManaCarry-gain);
      setMana(mana+gain);
    }
  }
  if(mana>=C.mana.max)hubManaCarry=0;
  if(!hubState.bench)hubState.bench={sitting:false,hero:selectedHero,time:0,nextGift:8,gifts:0,lastGiftAt:-99,lastText:""};
  if(p.sitting){
    const b=hubState.bench,th=benchTheme();
    b.sitting=true;b.hero=selectedHero;b.time+=dt;b.nextGift-=dt;
    if(b.nextGift<=0){
      const r=Math.random();
      const pick=th.gifts.find(g=>r<=g[0])||th.gifts[0];
      const amt=pick[2]+Math.floor(Math.random()*(pick[3]-pick[2]+1));
      if(pick[1]==="coins")save.coins+=amt;
      else if(pick[1]==="herb")save.inventory.herb+=amt;
      else save.inventory.ore+=amt;
      const text=pick[4].replace("{n}",amt);
      persist();updateWorld();
      reward={name:text,at:time};
      beep(0,false,C.pickup.chime);
      b.gifts++;b.lastGiftAt=time;b.lastText=text;b.nextGift=12+Math.random()*4;
    }
  }else if(hubState.bench.sitting){
    hubState.bench.sitting=false;hubState.bench.time=0;
  }
  const n=hubState.npcs.find(n=>n.kind==="walker");
  if(!n.talking){
    const [x,y]=walkRoute[n.waypoint],dx=x-n.x,dy=y-n.y,d=Math.hypot(dx,dy),step=Math.min(d,38*dt);
    if(d){n.x+=dx/d*step;n.y+=dy/d*step;n.dir=Math.atan2(dx,dy)}
    if(step===d)n.waypoint=(n.waypoint+1)%walkRoute.length;
    const t=HUB.interact.find(t=>t.id===n.id);t.x=n.x;t.y=n.y;
  }
  for(const [kind,route] of [["smith",smithRoute],["librarian",librarianRoute]]){
    const npc=hubState.npcs.find(n=>n.kind===kind);
    if(!npc)continue;
    if(npc.talking){npc.act="idle";npc.dir=Math.atan2(p.x-npc.x,p.y-npc.y)}
    else{
      npc.stepIdx??=0;npc.wait??=0;
      const goal=route[npc.stepIdx],dx=goal.x-npc.x,dy=goal.y-npc.y,d=Math.hypot(dx,dy);
      if(d>4){
        const step=Math.min(d,44*dt);
        npc.x+=dx/d*step;npc.y+=dy/d*step;npc.dir=Math.atan2(dx,dy);npc.act="walk";
      }else{
        npc.dir=goal.face;npc.act=goal.act;npc.wait+=dt;
        if(npc.wait>=goal.dur){npc.wait=0;npc.stepIdx=(npc.stepIdx+1)%route.length}
      }
      const t=HUB.interact.find(t=>t.id===npc.id);if(t){t.x=npc.x;t.y=npc.y}
    }
  }
  tickHeroLife(dt);
  updateHeroPrompt();
}
function hubBlocked(x,y,r){
  return x<r||y<r||x>HUB.w-r||y>HUB.h-r||HUB.solids.some(([a,b,w,h])=>
    Math.hypot(x-clamp(x,a,a+w),y-clamp(y,b,b+h))<r);
}
function moveHub(a,dx,dy,r){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/r));
  for(let i=0;i<n;i++)for(const [axis,d] of [["x",dx/n],["y",dy/n]]){
    if(!d)continue;
    const blocked=k=>hubBlocked(a.x+(axis==="x"?d*k:0),a.y+(axis==="y"?d*k:0),r);
    if(!blocked(1)){a[axis]+=d;continue}
    let lo=0,hi=1;
    for(let k=0;k<14;k++){const mid=(lo+hi)/2;if(blocked(mid))hi=mid;else lo=mid}
    a[axis]+=d*lo;
  }
}
function hitDummies(x,y,x2,y2,r,damage,hits){
  const dx=x2-x,dy=y2-y,d2=dx*dx+dy*dy;
  for(const dummy of hubState.dummies){
    const t=d2?clamp(((dummy.x-x)*dx+(dummy.y-y)*dy)/d2,0,1):0;
    if(hits?.has(dummy)||Math.hypot(dummy.x-x-t*dx,dummy.y-y-t*dy)>r+14)continue;
    hits?.add(dummy);dummy.hitAt=time;dummy.lastDmg=damage;
  }
}
function launchFly(){
  if(p.shieldT>0)return;
  const f=flies.find(f=>f.state==="orbit");
  if(!f)return;
  if(selectedHero==="ninja"){
    // Ba đóm quét xuống, hai đóm hất lên. Giữ thời gian thu tay riêng
    // để nhả chuột giữa loạt cũng không làm cánh tay bật về tư thế nghỉ.
    const last=p.swordCut,age=time-last?.at;
    if(!last||age<0||age>=C.interval*2.8){
      const link=last?.key==="throw"&&age>=0&&age<last.duration&&last.at>=p.dashAt;
      const sweep=C.interval*(link?3.65:3);
      const join=link?clamp((last.duration-age)/(last.duration-last.sweep),0,1):0;
      p.swordCut={at:time,key:link?"backhand":"throw",sweep,join,duration:sweep+(link?.075:.17)};
    }
    f.launchedAt=time;
  }else if(selectedHero==="kim"){
    p.reloadAt=-Infinity;
    // Cả loạt dùng cùng đường ngắm qua tâm người chơi, không lấy góc của từng đóm đang bay vòng.
    f.x=p.x;f.y=p.y;
    f.launchedAt=time;
  }else if(selectedHero==="nguyet"){
    const last=p.swordCut,age=time-last?.at;
    if(!last||age<0||age>=C.interval*2.8){
      const link=last?.key==="reap"&&last.at>=p.dashAt&&age>=0&&age<last.duration;
      const sweep=C.interval*(link?3.55:3);
      const join=link?clamp((last.duration-age)/(last.duration-last.sweep),0,1):0;
      p.swordCut={at:time,key:link?"return":"reap",sweep,join,duration:sweep+(link?.08:.18)};
    }
    f.launchedAt=time;
  }else if(selectedHero==="gio"){
    const last=p.swordCut,age=time-last?.at;
    if(!last||age<0||age>=C.interval*2.8){
      const key=last?.key==="cut"&&age>=0&&age<1.5?"rise":"cut";
      p.swordCut={at:time,key,duration:C.interval*3.35};
    }
    f.launchedAt=time;
  }
  if(room)shoot(f);
  else{
    const target=hubState.dummies.reduce((near,d)=>dist(p,d)<=C.range&&(!near||dist(p,d)<dist(p,near))?d:near,null);
    const d=target&&dist(f,target);
    Object.assign(f,{state:"out",dx:d?(target.x-f.x)/d:p.dx,dy:d?(target.y-f.y)/d:p.dy,left:C.range});
    f.hits.clear();
  }
  if(selectedHero==="kim"){
    if(!f.dx&&!f.dy){f.dx=p.dx||0;f.dy=p.dy||(f.dx?0:1)}
    const key=p.swordCut?.key==="pump"?"flick":"pump";
    p.swordCut={at:time,key,dx:f.dx,dy:f.dy,duration:C.interval+.15};
  }
}
function hubFlyStep(f,dt){
  if(f.state!=="out"&&f.state!=="back")return;
  const x=f.x,y=f.y,back=f.state==="back",d=back?dist(f,p):f.left;
  if(back&&d){f.dx=(p.x-x)/d;f.dy=(p.y-y)/d}
  const step=Math.min(d,(back?C.returnSpeed:C.launchSpeed)*dt);
  if(back){f.x+=f.dx*step;f.y+=f.dy*step}
  else{
    const count=Math.ceil(step/C.flyRadius);
    for(let i=0;i<count;i++){
      const nx=f.x+f.dx*step/count,ny=f.y+f.dy*step/count;
      if(hubBlocked(nx,ny,C.flyRadius)){f.state="wait";break}
      f.x=nx;f.y=ny;
    }
    f.left-=step;
  }
  hitDummies(x,y,f.x,f.y,C.flyRadius,back?C.returnDamage:C.damage,f.hits);
  if(step>=d)f.state=back?"orbit":"wait";
}
function dialogPage(close=false){
  if(!close&&typeof finishDialogTyping==="function"&&finishDialogTyping())return;
  if(close||++dialog.index===dialog.pages.length){
    if(typeof stopPortraitAnim==="function")stopPortraitAnim();
    if(!close)dialog.accept?.();
    if(dialog.npc)dialog.npc.talking=false;
    dialog=null;mode="play";el("hub-dialog").hidden=true;updateHeroPrompt();return;
  }
  const line=dialog.pages[dialog.index];
  el("hub-text").textContent=line;
  if(dialog.pid&&typeof startPortraitAnim==="function"){
    const mood=typeof inferMood==="function"?inferMood(line):"calm";
    const moodEl=el("hub-mood"),mInfo=typeof PORTRAIT_MOODS!=="undefined"?PORTRAIT_MOODS[mood]:null;
    if(moodEl&&mInfo){moodEl.textContent=(mInfo.badge?mInfo.badge+" ":"")+mInfo.label;moodEl.hidden=false}
    startPortraitAnim(dialog.pid,mood,line,true);
  }
}
function standUpBench(){
  if(!p.sitting)return;
  p.sitting=false;
  if(hubState.bench){hubState.bench.sitting=false;hubState.bench.time=0}
  p.x=p.sitExit?.x??1210;p.y=p.sitExit?.y??1692;
  p.vx=p.vy=0;updateHeroPrompt();
}
function interactHub(){
  if(p.sitting){standUpBench();return}
  updateHeroPrompt();
  const t=interactTarget;if(!t)return;
  if(t.kind==="bench"){
    p.sitExit={x:clamp(p.x,1165,1255),y:Math.max(1694,p.y)};
    p.sitting=true;p.x=1210;p.y=1665;p.dx=0;p.dy=1;p.vx=p.vy=0;
    p.hp=C.hearts;mana=C.mana.max;
    hubState.bench={sitting:true,hero:selectedHero,time:0,nextGift:8,gifts:0,lastGiftAt:-99,lastText:""};
    updateHeroPrompt();return;
  }
  if(t.kind==="hero"){heroMenu(t.id);return}
  if(t.kind==="portal"){enterRandomDungeon();return}
  if(t.kind==="npc"||t.kind==="quest"){conversations.npc(t.id);return}
  if(stationMenu(t.id))return;
  let pages=[t.label+". Sắp mở ở bản sau."];
  if(t.kind==="dummy")pages=["Phóng đàn đóm hoặc dùng Q để thử sức trên hình nộm rơm."];
  clearInput();mode="dialog";dialog={pages,index:-1};
  const sub=t.kind==="dummy"?"Bãi luyện tập":"Lâu Đài Anh Hùng";
  const chr=setDialogChrome(t.label,sub,{text:pages[0]});
  dialog.pid=chr.pid;
  const box=el("hub-actions");box.replaceChildren();
  const nextBtn=document.createElement("button");nextBtn.textContent="Tiếp tục";nextBtn.onclick=()=>dialogPage();
  box.appendChild(nextBtn);
  const foot=el("hub-foot");
  if(foot)foot.innerHTML='<span><kbd>E</kbd>/<kbd>Enter</kbd>/<kbd>Space</kbd> Tiếp tục</span><span><kbd>Esc</kbd> Đóng</span>';
  el("hub-dialog").hidden=false;updateHeroPrompt();dialogPage();nextBtn.focus();
}
