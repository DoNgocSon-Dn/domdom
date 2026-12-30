// Di chuyển, tìm đường, xử lý va chạm và đòn đánh của quái, trùm.
"use strict";

function solidBoxes(){return typeof arena==="undefined"?roomData(room).pillars:arena.solids()}
function move(a,dx,dy,r){
  for(const [axis,delta] of [["x",dx],["y",dy]]){
    const horizontal=axis==="x", max=horizontal?C.width:C.height;
    let lo=C.wall+r,hi=max-C.wall-r;
    if(!horizontal&&a.type==="boss")lo=C.realism.bossTop;
    if(a===p&&doorOpen){
      const gap=C.door.width/2-r;
      const across=horizontal?a.y:a.x,span=horizontal?C.height:C.width;
      if(Math.abs(across-span/2)<=gap){
        if(doorTarget(room,horizontal?"w":"n")!==null)lo=0;
        if(doorTarget(room,horizontal?"e":"s")!==null)hi=max;
      }
      if(across<C.wall+r||across>span-C.wall-r){lo=max/2-gap;hi=max/2+gap}
    }
    let v=clamp(a[axis]+delta,lo,hi);
    for(const [x,y,w,h] of solidBoxes()){
      const lo=(horizontal?x:y)-r,hi=(horizontal?x+w:y+h)+r;
      const across=horizontal?a.y:a.x;
      if(across<=(horizontal?y:x)-r||across>=(horizontal?y+h:x+w)+r)continue;
      if(delta>0&&a[axis]<hi&&v>lo)v=lo;
      if(delta<0&&a[axis]>lo&&v<hi)v=hi;
    }
    a[axis]=v;
  }
}

const foePaths=new Map();
function pathsFor(e){
  if(!foePaths.has(e.r))foePaths.set(e.r,pathGraph(e.r));
  return foePaths.get(e.r);
}
function buildPaths(){
  foePaths.clear();
  groundPaths=pathGraph(C.enemyRadius);
  golemPaths=pathGraph(C.golem.radius);
  foePaths.set(C.enemyRadius,groundPaths);
  foePaths.set(C.golem.radius,golemPaths);
}

function pathGraph(radius){
  const boxes=solidBoxes().map(([x,y,w,h])=>[x-radius,y-radius,x+w+radius,y+h+radius]);
  const corners=boxes.flatMap(([l,t,r,b])=>[[l-1,t-1],[r+1,t-1],[r+1,b+1],[l-1,b+1]].map(([x,y])=>({x,y})));
  const paths=corners.map(a=>corners.map(b=>clearPath(a,b,boxes)?dist(a,b):Infinity));
  for(let k=0;k<corners.length;k++)for(let i=0;i<corners.length;i++)for(let j=0;j<corners.length;j++)
    paths[i][j]=Math.min(paths[i][j],paths[i][k]+paths[k][j]);
  return {boxes,corners,paths};
}

function clearPath(a,b,obstacles){
  return !obstacles.some(([l,t,r,bt])=>{
    let enter=0,leave=1;
    for(const [v,d,lo,hi] of [[a.x,b.x-a.x,l,r],[a.y,b.y-a.y,t,bt]]){
      if(!d){
        if(v<=lo||v>=hi)return false;
        continue
      }
      const v1=(lo-v)/d,v2=(hi-v)/d;
      enter=Math.max(enter,Math.min(v1,v2));
      leave=Math.min(leave,Math.max(v1,v2));
    }
    return enter<leave;
  });
}

function waypoint(e,target=tacticalGoal(e)){
  const {boxes:obstacles,corners:nodes,paths:costs}=pathsFor(e);
  // Khi người chơi áp cột, nhắm tới điểm gần nhất mà tâm quái có thể tới.
  if(target===p)for(const [l,t,r,b] of obstacles){
    if(p.x<=l||p.x>=r||p.y<=t||p.y>=b)continue;
    const gap=Math.min(p.x-l,r-p.x,p.y-t,b-p.y);
    target={x:p.x,y:p.y};
    if(gap===p.x-l)target.x=l;else if(gap===r-p.x)target.x=r;
    else if(gap===p.y-t)target.y=t;else target.y=b;
    break;
  }
  if(clearPath(e,target,obstacles))return target;
  let best=Infinity,goal=target;
  nodes.forEach((a,i)=>{if(dist(e,a)>1e-6&&clearPath(e,a,obstacles))nodes.forEach((b,j)=>{
    const cost=dist(e,a)+costs[i][j]+dist(b,target);
    if(cost<best&&clearPath(b,target,obstacles)){
        best=cost;
        goal=a
      }
  })});
  return goal;
}

function damageEnemy(e,damage,isCrit=false,support=false,rolled=false){
  if(e.hp<=0||e.spawnWarning)return;
  if(e.guardUntil>time&&Math.cos(Math.atan2(p.y-e.y,p.x-e.x)-e.guardAngle)>.4)damage*=.25;
  const crit=!support&&(isCrit||(!rolled&&Math.random()<.22));
  const raw=support?damage:moonDamage(damage)*(crit?1.75:1)*(typeof blessings==="undefined"?1:blessings.power(e,crit));
  const shown=Math.max(1,Math.round(raw*2));
  const absorbed=Math.min(raw,e.armor);
  e.armor-=absorbed;
  e.hp-=raw-absorbed;
  if(typeof arena!=="undefined")arena.hit(e,crit);
  if(!support&&typeof blessings!=="undefined")blessings.hit(e,crit);
  if(typeof dmgPopups!=="undefined")dmgPopups.push({x:e.x+(Math.random()-.5)*14,y:e.y-10,val:shown,crit,at:time});
  if(e.hp<=0&&typeof accountRank!=="undefined")accountRank.award(e);
  if(e.hp<=0&&typeof battleDrops!=="undefined")battleDrops.roll(e);
  if(e.hp<=0&&e.hazard)hazards=hazards.filter(h=>h!==e.hazard);
  if(e.hp<=0&&e.traits.includes("split"))splitElite(e);
  if(e.hp<=0&&e.type!=="boss"&&!e.isClone)coinDrops.push({x:e.x,y:e.y,value:e.type==="mini"?15:e.elite==="mutant"?8:e.elite?5:1});
  if(e.hp<=0&&!e.isClone)manaOrbs.push({type:"mana",x:e.x,y:e.y,value:e.elite||e.type==="mini"||e.type==="golem"||e.type==="boss"?C.mana.big:C.mana.orb});
  if(e.hp<=0&&!e.isClone&&C.seasons[roomBiome(room)]?.buff.extraOrb)manaOrbs.push({type:"mana",x:e.x+3,y:e.y,value:C.mana.orb});
  if(e.hp<=0&&e.type==="boss"&&cellOf(room)?.type==="boss"){
    earnCoins(45);
    hazards=hazards.filter(h=>h.frog);
    // Cổng chỉ mở sau khi dọn cả quân hộ vệ và viện binh.
    cellOf(room).bossDown=true;
    return;
  }
  e.lit=.12;
  e.hitFrame=true;
  e.hitAt=time;
  if(!e.street&&e.type==="boss"&&!e.summoned&&e.hp<=e.maxHp*C.boss.reinforceAt){
    e.summoned=true;
    const tier=Math.floor(floor.stage/5),ringCount=8+tier*2;
    for(let j=0;j<ringCount;j++){
      const a=j*tau/ringCount;
      shots.push({damage:enemyPower(e),x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a),speed:215});
    }
    const types=floor.tet?C.tetFoes:C.biomeFoes[floor.biome];
    const pack=Array.from({length:4+tier},(_,i)=>types[i%types.length]);
    enemies.push(...spawn(wavePositions(cellOf(room),pack,1,p,enemies),C.warning));
  }
}

// Chỉ áp dụng cho đòn từ quái chưa có khống chế riêng.
function reactToFoe(source,projectile,heavy){
  if(!source||!p.hp||p.dashT>0||time<p.controlReady||time<p.barkUntil)return;
  const roll=Math.random(),stun=heavy?.10:.05,push=heavy?.22:.12;
  if(roll>=stun+push)return;
  p.controlReady=time+3.5;
  if(roll<stun){
    p.stunnedUntil=time+.25;
    p.vx=p.vy=0;
    return;
  }
  let x=projectile?source.dx:p.x-source.x,y=projectile?source.dy:p.y-source.y;
  if(!Math.hypot(x,y)){x=-p.dx;y=-p.dy}
  const scale=(heavy?36:22)/(Math.hypot(x,y)||1);
  p.recoil={x:x*scale,y:y*scale,left:.16};
  beginLean(p.recoil.x,p.recoil.y);
}
// Hướng phản lực trong mặt phẳng bản đồ. Thân người hồi về sau khi chân dừng trượt.
function beginLean(dx,dy){
  const distance=Math.hypot(dx,dy);
  if(!distance)return;
  p.lean={at:time,x:dx/distance,y:dy/distance,peak:Math.min(.5,.28+distance*.005)};
}
function leanAngle(){
  if(!p.lean||!room||mode==="slide"||mode==="lose")return 0;
  const t=time-p.lean.at;
  if(t<0||t>=.38||p.dashT>0){p.lean=null;return 0}
  const weight=t<.09?Math.sin(t/.09*Math.PI/2):.5+.5*Math.cos((t-.09)/.29*Math.PI);
  return p.lean.peak*weight*(arena.reduced?.35:1);
}
function stepRecoil(dt){
  const r=p.recoil;
  if(!r)return;
  if(p.dashT>0){p.recoil=null;return}
  const left=Math.max(0,r.left-dt),f=(r.left*r.left-left*left)/(.16*.16);
  move(p,r.x*f,r.y*f,C.playerRadius);
  r.left=left;
  if(!left)p.recoil=null;
}
function hurt(damage=1,source=null,projectile=false){
  if(p.safe)return;
  if(typeof swarmGifts!=="undefined"&&swarmGifts.block())return;
  if(cellOf(room)?.type==="boss")bossHit=true;
  p.safe=C.immunity;
  p.hurtAt=time;
  p.hitFrame=true;
  p.armorWait=3.4;
  const blocked=Math.min(p.armor||0,damage);
  p.armor-=blocked;
  p.hp=Math.max(0,p.hp-(damage-blocked));
  reactToFoe(source,projectile,damage>=2||(blocked>0&&p.armor===0));
  if(typeof blessings!=="undefined")blessings.hurt(blocked);
  syncSkBars();
  if(!p.hp)finish(false);
}

function batStep(e,dt){
  const b=C.bat;
  if(e.phase==="dive"){
    const step=Math.min(e.left,b.diveSpeed*e.speedScale*dt);
    e.left-=step;
    if(!advance(e,step,e.r)||e.left<=0){e.phase="fly";e.timer=b.period*e.periodScale}
    return;
  }
  e.timer-=dt;
  if(e.phase==="warn"){
    if(e.timer<=0)e.phase="dive";
    return;
  }
  aim(e);
  const distance=dist(e,p);
  if(e.timer<=0&&allowEnemyAttack(e)){
    e.phase="warn";e.timer=b.warning;e.left=distance+b.overshoot;
    return;
  }
  const inward=clamp((distance-b.orbit)/b.orbit,-1,1);
  const side=Math.sin(e.timer*b.wobble+e.y*.005);
  const speed=b.speed*e.speedScale*dt/Math.max(1,Math.hypot(inward,side));
  move(e,(inward*e.dx-side*e.dy)*speed,(inward*e.dy+side*e.dx)*speed,e.r);
}

function golemStep(e,dt){
  const g=C.golem;
  e.timer=Math.max(0,e.timer-dt);
  if(e.phase==="warn"){
    if(!e.timer){e.phase="slam";e.timer=g.slamTime;e.slamR=0}
  }else if(e.phase==="slam"){
    const previous=e.slamR,d=dist(e,p);
    e.slamR=g.slamRadius*(1-e.timer/g.slamTime);
    if(d+C.playerRadius>=previous&&d-C.playerRadius<=e.slamR)hurt(enemyPower(e),e);
    if(!e.timer){
      e.phase=e.repeatSlam?"warn":"walk";
      e.timer=e.repeatSlam?g.warning:g.period*e.periodScale;
      e.repeatSlam=false;
    }
  }else if(!e.timer&&dist(e,p)<=g.range&&allowEnemyAttack(e)){
    e.repeatSlam=e.level>=3;
    e.phase="warn";e.timer=g.warning;e.slamR=0;
  }else{
    const goal=waypoint(e),d=dist(e,goal)||1;
    const k=Math.min(g.speed*e.speedScale*dt,d)/d;
    move(e,(goal.x-e.x)*k,(goal.y-e.y)*k,e.r);
  }
}

function biomeEnemyStep(e,dt){
  const c=C[e.type],cooldown=c.period*e.periodScale;
  const beetle=e.type==="beetle",frog=e.type==="frog",spider=e.type==="spider";
  e.timer=Math.max(0,e.timer-dt);
  if(e.state==="warn"||e.state==="aim"){
    if(frog)e.hazard.warn=e.timer;
    if(e.timer)return;
    if(frog){
      e.hazard.active=true;
      if(inHazard(e.hazard,p))hurt(enemyPower(e),e.hazard);
      e.state="blast";e.timer=.18;
    }else if(spider){
      shots.push({damage:enemyPower(e),x:e.x,y:e.y,dx:e.dx,dy:e.dy,speed:c.shotSpeed,slowOnHit:true});
      e.state="walk";e.timer=cooldown;
    }else{
      e.state=beetle?"roll":"lunge";e.left=beetle&&floor.tet?260:c.lunge;
    }
    return;
  }
  if(e.state==="blast"||e.state==="stun"){
    if(e.timer)return;
    if(frog){hazards=hazards.filter(h=>h!==e.hazard);e.hazard=null}
    e.state="walk";e.timer=cooldown;
    return;
  }
  if(e.state==="roll"||e.state==="lunge"||e.state==="hop"){
    const speed=beetle?c.rollSpeed:frog?c.speed:c.lungeSpeed;
    const travel=Math.min(e.left??Infinity,speed*e.speedScale*dt);
    if(e.left!==undefined)e.left-=travel;
    if(!advance(e,travel,e.r)||e.left===0){
      e.state=beetle?"stun":"walk";e.timer=beetle?c.stun:frog?c.rest:cooldown;
    }
    return;
  }
  const d=dist(e,p),visible=clearPath(e,p,pathsFor(e).boxes);
  if(!e.timer&&visible&&d<=c.range+(spider?20:0)&&allowEnemyAttack(e)){
    aim(e);e.a=Math.atan2(e.dy,e.dx);
    e.state=spider?"aim":"warn";e.timer=c.warning;
    if(frog){
      e.hazard={kind:"circle",frog:true,x:e.x,y:e.y,r:c.blastRadius,warn:c.warning,active:false};
      hazards.push(e.hazard);
    }
    return;
  }
  if(frog&&e.timer)return;
  const goal=waypoint(e),distance=dist(e,goal);
  if(!distance)return;
  e.a=Math.atan2(goal.y-e.y,goal.x-e.x);
  e.dx=Math.cos(e.a);e.dy=Math.sin(e.a);
  if(frog){
    e.state="hop";e.left=Math.min(distance,c.speed*e.speedScale*c.hopTime);
  }else{
    const travel=Math.min(c.speed*e.speedScale*dt,distance);
    const step=spider&&visible&&tacticalGoal(e)===p?clamp(d-c.range,-travel,travel):travel;
    move(e,e.dx*step,e.dy*step,e.r);
  }
}

function enemyStep(e,dt){
  if(e.state&&e.type!=="slug")return biomeEnemyStep(e,dt);
  if(e.type==="bat")return batStep(e,dt);
  if(e.type==="golem")return golemStep(e,dt);
  if(e.type==="slug"){
    const s=C.slug;
    if(e.state==="lunge"){
      const travel=Math.min(e.left,s.lungeSpeed*e.speedScale*dt);
      e.left-=travel;
      if(!advance(e,travel,e.r)||!e.left){e.state="walk";e.timer=s.period*e.periodScale}
      return;
    }
    e.timer-=dt;
    if(e.state==="warn"){
      if(e.timer<=0)e.state="lunge";
      return;
    }
    const reach=floor.tet?C.tetCharge:s.lunge;
    if(e.timer<=0&&dist(e,p)<=reach+e.r+C.playerRadius&&clearPath(e,p,pathsFor(e).boxes)&&allowEnemyAttack(e)){
      aim(e);e.left=Math.min(reach,flightLength(e,e.r));
      e.tx=e.x+e.dx*e.left;e.ty=e.y+e.dy*e.left;
      e.state="warn";e.timer=s.warning;
      return;
    }
  }
  const goal=waypoint(e),d=dist(e,goal)||1;
  let speed=C.enemySpeed;
  if(e.type==="shooter"){
    const s=C.shooter;
    speed=s.speed*(goal===p?Math.sign(dist(e,p)-s.distance):1);
    e.timer=Math.max(0,e.timer-dt);
    if(!e.lock&&e.timer<=s.warning&&clearPath(e,p,pathsFor(e).boxes)&&allowEnemyAttack(e)){
      aim(e);
      // Đèn lụa đón trước một bước. Đích không đổi sau khi đã hiện đường ngắm.
      const lead=floor.tet?Math.min(.38,dist(e,p)/520):0;
      const x=p.x+(p.vx||0)*lead,y=p.y+(p.vy||0)*lead;
      e.lock={x,y,a:Math.atan2(y-e.y,x-e.x)};
      e.phase="warn";e.timer=s.warning;
    }
    if(e.phase==="warn"){
      if(e.timer>0)return;
      e.phase="burst";e.left=s.burst;e.gap=0;
      e.timer=s.period*e.periodScale;
    }
    if(e.left>0&&(e.gap-=dt)<=0){
      for(const offset of e.level>=3&&(!floor.tet||e.left===2)?[-.24,0,.24]:[0]){
        const a=e.lock.a+offset+(floor.tet?(C.shooter.burst-1-2*e.left)*.075:0);
        shots.push({damage:enemyPower(e),x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a)});
      }
      e.left--;e.gap=s.burstGap;
      if(!e.left){e.phase="orbit";e.lock=null}
      return;
    }
  }
  const k=Math.min(speed*e.speedScale*dt,d)/d;
  move(e,(goal.x-e.x)*k,(goal.y-e.y)*k,e.r);
}

function bossEnraged(e){return e.hp<=e.maxHp*C.boss.reinforceAt}
function bossHazard(e,angOffset=0){
  const enr=bossEnraged(e);
  const base={x:e.x,y:e.y,a:Math.atan2(e.dy,e.dx)+angOffset,r:0,w:0,len:0,warn:enr?.56:.66,active:false};
  switch(e.bossKind){
    case "scarecrow": return {...base,kind:"cone",r:enr?225:200,w:Math.PI*.64};
    case "walrus": return {...base,kind:"line",w:44,len:420};
    case "mothqueen": return {...base,kind:"circle",r:e.r+12,warn:enr?.58:.7};
    case "toad": return {...base,kind:"circle",x:p.x,y:p.y,r:enr?72:66,warn:enr?.62:.72};
  }
}

function inHazard(h,target){
  const x=target.x-h.x,y=target.y-h.y;
  if(h.kind==="circle")return Math.hypot(x,y)<=h.r;
  const along=x*Math.cos(h.a)+y*Math.sin(h.a),side=y*Math.cos(h.a)-x*Math.sin(h.a);
  if(h.kind==="line")return along>=0&&along<=h.len&&Math.abs(side)<=h.w/2;
  return Math.hypot(x,y)<=h.r&&Math.abs(Math.atan2(side,along))<=h.w/2;
}

function specialStep(e,dt){
  if(e.variant)return bossVariants.step(e,dt);
  const enr=bossEnraged(e);
  for(let i=hazards.length-1;i>=0;i--){
    const h=hazards[i];
    if(h.frog)continue;
    if(h.active){
      h.life-=dt;
      if(h.life<=0)hazards.splice(i,1);
      continue;
    }
    h.warn=Math.max(0,h.warn-dt);
    if(h.warn>0)continue;
    h.active=true;h.life=.18;
    if(e.bossKind==="mothqueen"){
      const n=enr?16:12,spd=enr?220:195;
      for(let j=0;j<n;j++){
        const a=h.a+j*tau/n+(e.waveIdx?.18:0);
        shots.push({damage:enemyPower(e),x:h.x,y:h.y,dx:Math.cos(a),dy:Math.sin(a),speed:spd});
      }
      e.waveIdx=(e.waveIdx||0)+1;
    }else{
      if(inHazard(h,p))hurt(enemyPower(e),h);
      if(mode!=="play")return;
      if(e.bossKind==="scarecrow"){
        const fan=enr?[-.54,-.36,-.18,0,.18,.36,.54]:[-.4,-.2,0,.2,.4];
        for(const off of fan){
          const a=h.a+off;
          shots.push({damage:enemyPower(e),x:h.x,y:h.y,dx:Math.cos(a),dy:Math.sin(a),speed:enr?255:230});
        }
      }else if(e.bossKind==="toad"){
        for(let j=0;j<4;j++){
          const a=j*tau/4+Math.PI/4;
          shots.push({damage:enemyPower(e),x:h.x,y:h.y,dx:Math.cos(a),dy:Math.sin(a),speed:enr?205:180});
        }
      }
    }
  }
  if(e.bubbles>0&&(e.timer-=dt)<=0){
    aim(e);
    hazards.push(bossHazard(e));e.bubbles--;e.timer+=enr?.22:.26;
  }
  if(!hazards.some(h=>!h.frog)){e.phase="orbit";e.timer=C.boss.period*(enr?.66:1)*.75*e.periodScale}
}

// Dấu lốp bám mặt sân kể cả khi xe đã quay đầu. Chỉ lưu vài giây gần nhất.
function tyreTrace(e,a,b,x,y){
  const tracks=e.tracks??=[];
  while(tracks.length&&(tracks.length>=72||time-tracks[0].at>3.4))tracks.shift();
  if(Math.hypot(x-a,y-b)>0.01)tracks.push({a,b,x,y,at:time});
}
function bossStep(e,dt){
  const rider=e.variant==="tetRider";
  if(e.fall){
    const f=e.fall;
    e.timer=Math.max(0,e.timer-dt);
    const t=Math.min(1,(f.duration-e.timer)/.31);
    e.x=f.x-e.dx*f.slide*(1-(1-t)**3);
    e.y=f.y-e.dy*f.slide*(1-(1-t)**3);
    if(!e.timer){delete e.fall;e.phase="orbit";e.timer=C.boss.period*e.periodScale}
    return;
  }
  if(rider&&e.drift){
    const d=e.drift,a=tetFoes.exhaustAngle(d);
    if(d.prev===undefined)d.prev=a;
    if(Math.abs(a-d.prev)>=.1){
      tyreTrace(e,e.x+29*Math.cos(d.prev),e.y+29*Math.sin(d.prev),e.x+29*Math.cos(a),e.y+29*Math.sin(a));
      d.prev=a;
    }
  }
  const b=C.boss,enr=bossEnraged(e);
  if(e.phase==="special")return specialStep(e,dt);
  if(e.phase==="dash"){
    const dashSpd=b.dash*(enr?1.15:1),remaining=flightLength(e,e.r);
    if(rider){
      const travel=Math.min(remaining,dashSpd*dt);
      if(!e.tyre)e.tyre={x:e.x,y:e.y};
      const x=e.x+e.dx*travel,y=e.y+e.dy*travel;
      if(travel===remaining||Math.hypot(x-e.tyre.x,y-e.tyre.y)>=14){
        tyreTrace(e,e.tyre.x,e.tyre.y,x,y);
        e.tyre=travel===remaining?null:{x,y};
      }
    }
    if(dashSpd*dt<remaining){
      e.x+=e.dx*dashSpd*dt;
      e.y+=e.dy*dashSpd*dt;
    }else{
      // Tính khoảng lùi từ vị trí trước va chạm để tránh sai số ngay sát mặt cột.
      const behind=flightLength({...e,dx:-e.dx,dy:-e.dy},e.r);
      // Cột cắt chuỗi lao. Tường ngoài vẫn cho phép quay đầu như trước.
      if(rider&&remaining+1e-5<wallDistance(e,e.r)){
        e.x+=e.dx*remaining;e.y+=e.dy*remaining;
        e.dashChain=0;e.phase="stun";e.timer=2.25;
        e.fall={x:e.x,y:e.y,duration:e.timer,slide:Math.min(62,remaining+behind)};
        if(typeof beep==="function")beep(0,true);
        return;
      }
      const travel=remaining-Math.min(b.rebound,remaining+behind);
      e.x+=e.dx*travel;
      e.y+=e.dy*travel;
      if(e.dashChain>0){
        e.dashChain--;aim(e);e.phase="warn";e.timer=b.warning*.72;
        if(e.variant==="tetRider")riderRev(e.timer);
      }else{
        e.phase="stun";
        e.timer=enr?b.stun*.78:b.stun;
      }
    }
    return;
  }
  e.timer-=dt*(e.phase==="orbit"&&enr?1.45:1);
  if(e.phase==="orbit"){
    aim(e);
    const spd=b.speed*e.speedScale*(enr?1.32:1);
    move(e,-e.dy*spd*dt,e.dx*spd*dt,e.r);
    if(e.timer<=0){
      aim(e);
      if(e.nextSpecial){
        e.phase="special";e.waveIdx=0;
        if(e.variant)bossVariants.begin(e);
        else if(e.bossKind==="walrus"&&enr){
          for(const off of [-.26,0,.26])hazards.push(bossHazard(e,off));
          e.bubbles=0;
        }else{
          hazards.push(bossHazard(e));
          e.bubbles=e.bossKind==="toad"?(enr?5:3):e.bossKind==="mothqueen"&&enr?1:0;
        }
        e.timer=e.bossKind==="mothqueen"?.38:.24;
      }else{
        e.phase="warn";e.timer=enr?b.warning*.82:b.warning;
        if(e.variant==="tetRider")riderRev(e.timer);
        e.dashChain=enr?(floor.stage>=15?2:1):0;
      }
      e.nextSpecial=!e.nextSpecial;
    }
  }else if(e.timer<=0){
    if(e.phase==="warn")e.phase="dash";
    else {
      e.phase="orbit";
      e.timer=b.period*(enr?.72:1)*e.periodScale;
    }
  }
}
