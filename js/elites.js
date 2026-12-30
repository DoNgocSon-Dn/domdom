"use strict";

// Màu và tên cũng được dùng trong hai bộ hiển thị. Đột biến ghép hai loại khác nhau.
const eliteTypes={
  rage:{name:"Cuồng nộ",color:"#ff6457"},
  armor:{name:"Thiết giáp",color:"#69ceff"},
  regen:{name:"Hồi sinh lực",color:"#6aee92"},
  split:{name:"Phân thân",color:"#d191ff"},
  leader:{name:"Thủ lĩnh",color:"#ffce4b"},
  mutant:{name:"Đột biến",color:"#b0a6ff"}
};
const eliteOrder=Object.keys(eliteTypes);

// Chọn không lặp trong một đợt. Giữ cùng vị trí và đặc tính khi dùng lại seed.
function elitePlan(formation,reinforcing){
  const {stage,seed}=floor;
  const cell=cellOf(room),result=new Map();
  const indices=[];
  formation.forEach((v,i)=>{if(v[2]&&v[2]!=="boss"&&v[2]!=="mini")indices.push(i)});
  if(!indices.length||cell?.cleared)return result;
  const count=reinforcing?Math.floor(stage/8):cell?.challenge?.elites[wave]??(1+Math.floor((stage-1)/5));
  const unlocked=stage>=8?6:stage>=5?5:stage>=3?4:3;
  let state=(seed+Math.imul(room,31337)+stage*97+(wave+1)*173+(reinforcing?601:0))>>>0;
  function draw(n){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return Math.floor(state/4294967296*n);
  }
  const regional={hanoi:["armor","leader","rage"],hoian:["regen","armor"],saigon:["split","rage","armor"]}[floor.street];
  const offset=(seed+room+wave+stage+(reinforcing?3:0))%unlocked;
  for(let i=0;i<count&&indices.length;i++){
    const index=indices.splice(draw(indices.length),1)[0];
    const elite=regional?(stage>=6&&!reinforcing&&i===0&&offset%2===0?"mutant":regional[(offset+i)%regional.length]):eliteOrder[(offset+i)%unlocked];
    let traits=[elite];
    if(elite==="mutant"){
      const a=draw(5),b=(a+1+draw(4))%5;
      traits=regional?regional.slice(0,2):[eliteOrder[a],eliteOrder[b]];
    }
    result.set(index,{elite,traits});
  }
  return result;
}

function createFoe([x,y,type="chaser"],index,spawnWarning,profile={},isClone=false){
  const {elite=null,traits=[]}=profile;
  const {stage,biome}=floor,zone=Math.floor((stage-1)/5),boss=type==="boss";
  const level=cellOf(room)?.level??0;
  // Trận sân hội giữa vùng ngắn hơn trận trùm kết vùng. Boss Rush luôn đủ máu.
  const bossHp=C.boss.healthByZone[zone]*(floor.tet?(stage%5?.76:1.08):1);
  const hp=type==="mini"?bossHp*.34:boss?bossHp:(C[type]?.hp??C.enemyHp)*[1,1.4,1.8,2.3][zone];
  const maxHp=Math.round(hp*(runNight?1.1:1)*(isClone?.42:elite==="mutant"?1.85:elite?1.5:1)*100)/100;
  const maxArmor=traits.includes("armor")?Math.ceil(maxHp*.55):0;
  const rage=traits.includes("rage");
  const baseSpeed=(1+.022*level+.0065*(stage-1))*(rage?1.22:1);
  const periodScale=1-.018*level-.006*(stage-1);
  const heavy=boss||type==="golem"||type==="beetle"||type==="frog";
  const hardHit=zone===3||(zone>=1&&heavy)||(zone>=2&&elite);
  const baseDamage=hardHit?2:1;
  const damage=Math.min(3,baseDamage+Number(rage||zone===3&&heavy));
  // Giãn nhịp từng nhóm để tránh cả phòng cùng báo đòn ở khung hình đầu.
  const timer=type==="golem"?0:(C[type]?.period??0)*periodScale*(boss?1:.64+.08*(index%6));
  const foe={
    x,y,type,level,elite,traits,isClone,leader:null,spawnWarning,
    maxHp,hp:maxHp,maxArmor,armor:maxArmor,damage,baseSpeed,speedScale:baseSpeed,periodScale,
    r:(C[type]?.radius??C.enemyRadius)*(isClone?.8:elite?1.22:1),
    ...(["slug","beetle","wolf","spider","frog"].includes(type)?{state:"walk",a:0}:{}),
    ...(boss?{bossKind:floor.tet?"tetRider":C.bossKinds[biome],variant:typeof bossVariants==="undefined"?null:bossVariants.pick(floor)}:{}),
    phase:type==="bat"?"fly":type==="golem"?"walk":"orbit",
    timer,lit:0,stun:0,slow:0,slamR:0
  };
  if(floor.street){
    const role=Math.max(0,streetRoles.indexOf(type));
    Object.assign(foe,{street:floor.street,role,title:streetRoster[floor.street][role],variant:null,
      timer:.55+index*.16,turn:0,phase:"walk",state:"walk"});
    if(boss)foe.bossKind=floor.street;
    if(type==="mini")foe.r=24;
  }
  if(floor.tet){
    // Áp lực đến từ nhịp ra đòn và bao vây, giữ nguyên sát thương mỗi đòn.
    foe.speedScale=foe.baseSpeed*=boss?1.06:1.08;
    foe.timer*=.92;foe.periodScale*=.92;
    if(boss)foe.nextSpecial=true;
  }
  return typeof expedition==="undefined"?foe:expedition.adjust(foe,floor);
}

function spawn(formation,spawnWarning=0){
  const plan=elitePlan(formation,spawnWarning>0);
  return formation.map((v,i)=>createFoe(v,i,spawnWarning,plan.get(i)));
}

function tickEliteTraits(dt){
  // Không cộng dồn nếu nhiều thủ lĩnh đứng cạnh nhau.
  const leaders=enemies.filter(e=>e.hp>0&&!e.spawnWarning&&e.stun<=0&&e.traits.includes("leader"));
  for(const e of enemies){
    if(e.hp<=0||e.spawnWarning||e.type==="boss")continue;
    e.leader=leaders.find(a=>a!==e&&dist(a,e)<175)??null;
    e.speedScale=e.baseSpeed*(e.leader?1.12:1);
    if(e.traits.includes("regen")&&e.hp<e.maxHp&&time-e.hitAt>=2.5){
      e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.045*dt);
    }
  }
}

function enemyPower(e){
  // Đồng đội được tăng tốc và sát thương, nhưng đòn thường không vượt quá 2 ở ba vùng đầu.
  const aura=e.leader?.hp>0&&e.leader.stun<=0;
  return Math.min(floor.stage>15?3:2,e.damage+Number(!!aura));
}

function splitElite(e){
  const cell=cellOf(room);
  // Chọn hai vị trí trống gần xác nhất, tránh tâm người chơi, cột và quái đang sống.
  const spots=cell.sectors.flat().map(([x,y])=>({x,y}))
    .filter(o=>dist(o,p)>=C.door.clearance&&!enemies.some(v=>v.hp>0&&dist(o,v)<v.r+18))
    .sort((a,b)=>dist(a,e)-dist(b,e));
  for(const [i,o] of spots.slice(0,2).entries()){
    enemies.push(createFoe([o.x,o.y,e.type],i,C.warning,{},true));
  }
}
