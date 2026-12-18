// Quyết định của cả đội dùng cùng đồng hồ mô phỏng, kể cả khi tạm dừng.
"use strict";
const enemySquad={
  cell:null,planAt:0,watchAt:0,attackAt:0,volleyAt:0,dodgeAt:0,lastAngle:null
};

function rangedEnemy(e){return e.type==="shooter"||e.type==="spider"}
function tacticalGoal(e){return e.flank||p}

// Đầu đàn áp sát. Những con khác chọn góc còn trống, quái tầm xa đứng vòng ngoài.
function spreadEnemies(){
  const group=enemies.filter(e=>e.hp>0&&!e.spawnWarning&&e.type!=="boss"&&e.type!=="bat");
  group.sort((a,b)=>dist(a,p)-dist(b,p));
  const inner=[],outer=[];
  let front=false;
  for(const e of group){
    e.flank=null;
    const ranged=rangedEnemy(e);
    if(!ranged&&!front){front=true;continue}
    if(group.length<2)continue;
    const slots=ranged?outer:inner;
    const radius=ranged?216:e.type==="frog"?52:e.type==="wolf"?92:108;
    const edge=C.wall+e.r+3;
    const boxes=pathsFor(e).boxes;
    const angle=Math.atan2(e.y-p.y,e.x-p.x);
    let bestCost=Infinity,bestSlot=-1;
    // Hướng đón đầu ngắn để người chơi vẫn có thể đổi hướng cắt đuôi.
    const lead=ranged?.05:.12;
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const cost=1-Math.cos(a-angle)+(slots[i]||0)*1.5+(i===e.slot?-.12:0);
      if(cost>=bestCost)continue;
      const x=p.x+(p.vx||0)*lead+radius*Math.cos(a);
      const y=p.y+(p.vy||0)*lead+radius*Math.sin(a);
      if(x<edge||y<edge||x>C.width-edge||y>C.height-edge)continue;
      if(boxes.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b))continue;
      if(ranged&&!clearPath({x,y},p,boxes))continue;
      e.flank={x,y};bestCost=cost;bestSlot=i;
    }
    e.slot=bestSlot;
    if(bestSlot>=0)slots[bestSlot]=(slots[bestSlot]||0)+1;
  }
}

function canSidestep(e){
  if(e.type==="boss"||e.type==="golem"||e.isClone||e.stun>0||time<e.holdUntil)return false;
  const phase=e.state||e.phase;
  return phase==="walk"||phase==="orbit"||phase==="fly";
}

// Chỉ né đóm đang lao ra. Tính giao điểm gần nhất trên quãng bay còn lại,
// thử cả hai phía và bỏ qua nếu kẹt giữa vật cản. Không miễn sát thương.
function watchFireflies(){
  if(time<enemySquad.dodgeAt)return;
  const incoming=flies.filter(f=>f.state==="out");
  if(!incoming.length)return;
  const stage=floor.stage;
  const speed=C.launchSpeed*(C.seasons[floor.biome]?.buff.flight??1);
  for(const e of enemies){
    if(e.hp<=0||e.spawnWarning||time<e.evadeReady||!canSidestep(e))continue;
    for(const f of incoming){
      const x=e.x-f.x,y=e.y-f.y,along=x*f.dx+y*f.dy,side=y*f.dx-x*f.dy;
      if(along<speed*.075||along>Math.min(f.left,speed*(.19+.002*stage)))continue;
      if(Math.abs(side)>e.r+C.flyRadius||f.hits.has(e))continue;
      for(const sign of side>=0?[1,-1]:[-1,1]){
        const dx=-sign*f.dy,dy=sign*f.dx;
        const length=flightLength({x:e.x,y:e.y,dx,dy},e.r);
        if(length<28)continue;
        e.dodgeX=e.x;e.dodgeY=e.y;
        e.evadeDx=dx;e.evadeDy=dy;
        e.evadeSpeed=Math.min(length,34+stage*.45)/.16;
        e.dodgeUntil=time+.16;
        e.evadeReady=time+4.7-.095*stage-(e.elite?.65:0);
        enemySquad.dodgeAt=time+.58-.016*stage;
        return;
      }
    }
  }
}

function planEnemyTactics(){
  if(!room||warning||!enemies.length)return;
  const squad=enemySquad,cell=cellOf(room);
  if(squad.cell!==cell){
    squad.cell=cell;
    squad.planAt=squad.watchAt=squad.attackAt=squad.volleyAt=squad.dodgeAt=0;
    squad.lastAngle=null;
  }
  // Không tính lại đội hình 120 lần mỗi giây. Nhận diện ngay một đợt mới.
  if(time>=squad.planAt||!enemies[0].planned){
    spreadEnemies();
    for(const e of enemies)e.planned=true;
    squad.planAt=time+.36;
  }
  if(time>=squad.watchAt){watchFireflies();squad.watchAt=time+.04}
}

function stepEnemyTactics(e,dt){
  if(!(time<e.dodgeUntil)||!canSidestep(e))return false;
  const step=e.evadeSpeed*dt;
  move(e,e.evadeDx*step,e.evadeDy*step,e.r);
  return true;
}

// Xen kẽ góc tấn công. Nhóm bắn xa giãn nhịp riêng, nhường khoảng né khi trùm lao tới.
function allowEnemyAttack(e){
  const s=enemySquad,ranged=rangedEnemy(e);
  if(time<s.attackAt||ranged&&time<s.volleyAt)return false;
  const bossBusy=enemies.some(b=>b.hp>0&&b.type==="boss"&&["warn","dash","special"].includes(b.phase));
  if(bossBusy&&ranged)return false;
  const a=Math.atan2(e.y-p.y,e.x-p.x);
  const sameSide=s.lastAngle!==null&&Math.cos(a-s.lastAngle)>.68;
  if(sameSide&&time<s.attackAt+.12)return false;
  s.lastAngle=a;
  s.attackAt=time+(.25-.006*floor.stage)*(bossBusy?1.65:1);
  if(ranged)s.volleyAt=time+.69-.016*floor.stage;
  return true;
}
