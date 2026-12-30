// Cập nhật mô phỏng và khởi chạy vòng lặp khung hình.
"use strict";

function windStep(dt){
  const x=p.x,y=p.y;
  const length=skill.distance*dt/skill.duration;
  if(!room){
    moveHub(p,p.dx*length,p.dy*length,C.playerRadius);
    hitDummies(x,y,p.x,p.y,C.playerRadius,skill.damage,p.windHits);
    return;
  }
  advance(p,length,C.playerRadius);
  const travel=Math.hypot(p.x-x,p.y-y);
  for(const e of enemies.slice()){
    const along=clamp((e.x-x)*p.dx+(e.y-y)*p.dy,0,travel);
    if(e.hp<=0||p.windHits.has(e)||Math.hypot(e.x-x-p.dx*along,e.y-y-p.dy*along)>e.r+C.playerRadius)continue;
    p.windHits.add(e);p.qReadout?.hit(e);
    damageEnemy(e,skill.damage);
  }
}

function advanceSkillClock(dt){
  time+=dt;
  if(time>=seasonUntil&&!el("season-banner").hidden)el("season-banner").hidden=true;
  for(let i=skillFx.length-1;i>=0;i--){
    if(time-skillFx[i].at>=(skillFx[i].visualLife??1))skillFx.splice(i,1);
  }
  const seconds=Math.ceil(skillCd);
  skillCd=Math.max(0,skillCd-dt);
  if(Math.ceil(skillCd)!==seconds)updateSkillHud();
}

function step(dt){
  if(mode==="play"&&typeof bossIntro!=="undefined"&&bossIntro.tick(dt))return;
  updateWorld();
  if(mode==="slide"){
    slide=Math.min(1,slide+dt/C.door.slideTime);
    advanceSkillClock(dt);
    const t=ease(slide);
    const [dx,dy]=directions[slideDir],along=C.door.arrival*t,cross=slideCross*(1-t);
    p.x=C.width/2+dx*(C.width/2+along)+(dy?cross:0);
    p.y=midY+dy*(midY+along)+(dx?cross:0);
    orbit();
    if(slide>=1){
      if(reward)reward.other=null;
      if(slideFrom&&slideTo)floor.traversed.add(bridgeKey(slideFrom-1,slideTo-1));
      enterRoom(slideTo,true,p.x-dx*C.width,p.y-dy*C.height);
    }
    return;
  }
  const chatting=!room&&mode==="dialog";
  if(!chatting&&mode!=="play")return;
  if(freeze>0){
    freeze-=dt;
    return
  }
  advanceSkillClock(dt);
  // Chốt tâm Vòng Băng đúng một lần, khi hoa tuyết trên mũ vỡ.
  for(const fx of skillFx){
    if(fx.kind!=="ice"||fx.burst||time-fx.at<fx.charge)continue;
    fx.burst=true;
    fx.x=p.x;fx.y=p.y;
    applyRadialSkill();
    if(!chatting&&mode!=="play")return;
  }
  sparks=sparks.filter(s=>s.until>time);
  flash=Math.max(0,flash-dt);
  comboTime-=dt;
  p.safe=Math.max(0,p.safe-dt);
  p.dashCd=Math.max(0,p.dashCd-dt);
  // Hồi Giáp kiểu Soul Knight: sau 3,4 giây không trúng đòn sẽ tự hồi +1 Giáp mỗi 1,15 giây.
  if(p.maxArmor&&p.armor<p.maxArmor){
    p.armorWait=Math.max(0,(p.armorWait||0)-dt);
    if(p.armorWait<=0){p.armor=Math.min(p.maxArmor,p.armor+1);p.armorWait=1.15;if(typeof syncSkBars==="function")syncSkBars()}
  }
  if(chatting){
    // Chỉ khóa thao tác của người chơi. Người đối thoại đã được giữ tại chỗ trong tickPosts/tickHeroLife.
    p.vx=p.vy=p.dashT=0;p.windHits=null;
    p.shieldT=Math.max(0,(p.shieldT||0)-dt);
    followPet(dt);tickHeroSkills(dt);tickHub(dt);orbit();
    for(const f of flies)hubFlyStep(f,dt);
    return;
  }
  if(room&&p.recoil)stepRecoil(dt);
  const dashTime=Math.min(dt,p.dashT);
  if(dashTime){
    if(p.windHits){
      windStep(dashTime);
      if(mode!=="play")return;
      p.safe=Math.max(p.safe,dashTime);
    }else{
      const travel=C.dash.distance*dashTime/C.dash.duration;
      (room?move:moveHub)(p,p.dx*travel,p.dy*travel,C.playerRadius);
    }
    p.dashT-=dashTime;
    if(!p.dashT)p.windHits=null;
  }
  const walkTime=dt-dashTime;
  if(walkTime){
    const dx=movementAxis("KeyD","ArrowRight","KeyA","ArrowLeft"),dy=movementAxis("KeyS","ArrowDown","KeyW","ArrowUp");
    const len=Math.hypot(dx,dy);
    if(p.sitting){
      if(len||p.dashT>0)standUpBench();
      else{p.vx=p.vy=0}
    }
    if(!p.sitting){
      if(len){p.dx=dx/len;p.dy=dy/len}
      const terrain=C.seasons[roomBiome(room)]?.debuff;
      const speed=time<p.stunnedUntil||time<p.barkUntil?0:C.playerSpeed*(time<p.webUntil?C.spider.slowFactor:1)*(terrain?.walk&&flies.some(f=>f.state!=="orbit")?terrain.walk:1);
      const tx=len?p.dx*speed:0,ty=len?p.dy*speed:0,k=terrain?.ice?1-Math.exp(-C.iceGrip*walkTime):1;
      p.vx=(p.vx||0)+(tx-(p.vx||0))*k;p.vy=(p.vy||0)+(ty-(p.vy||0))*k;
      if(Math.abs(p.vx)+Math.abs(p.vy)>1)(room?move:moveHub)(p,p.vx*walkTime,p.vy*walkTime,C.playerRadius);
    }
  }
  followPet(dt);
  if(room&&typeof battleDrops!=="undefined")battleDrops.tick(dt);
  collectCoins();
  if(room){relicBag.tick(dt);blessings.tick(dt);coop.tick(dt)}
  tickHeroSkills(dt);if(mode!=="play")return;
  if(p.shieldT>0){
    p.shieldT=Math.max(0,p.shieldT-dt);
    if(!room)hitDummies(p.x,p.y,p.x,p.y,40,1);
    for(const e of enemies.slice()){
      if(warning||e.spawnWarning||dist(e,p)>40+e.r||time<(e.shieldHitAt??0))continue;
      e.shieldHitAt=time+.5;p.qReadout?.hit(e);damageEnemy(e,1);if(mode!=="play")return;
    }
  }
  if(!room)tickHub(dt);
  for(const chest of chests){
    if(chest.opened||dist(p,chest)>C.playerRadius+C.chest.radius)continue;
    chest.opened=true;
    relicBag.drop(cellOf(room),relicBag.randomItem());
    chest.at=time;
    const heal=Math.min(C.chest.heal,C.hearts-p.hp);
    p.hp+=heal;
    earnCoins(C.chest.coins);
    reward={name:(heal?"+"+heal+" tim, ":"")+"+"+(C.chest.coins*(runNight?1.5:1))+" xu",at:time};
    beep(0,false,C.pickup.chime);
  }
  if(room&&!doorOpen&&rescueParty.guest())updateHeroPrompt();
  if(room&&doorOpen){
    updateHeroPrompt();
    if(pickups.length)collectPickup();
    doorLift=Math.min(1,doorLift+dt/C.door.liftTime);
    const dir=p.x>=C.width?"e":p.x<=0?"w":p.y<=0?"n":p.y>=C.height?"s":null;
    if(dir&&doorTarget(room,dir)!==null){
      if(typeof battleDrops!=="undefined")battleDrops.collectRemainder();
      if(doorTarget(room,dir)===0){settleRun(false);start(0,true);return}
      slideDir=dir;slideFrom=room;slideTo=doorTarget(room,dir);
      p.dashT=p.dashCd=0;
      mode="slide";
      updateHeroPrompt();
      slideCross=directions[dir][0]?p.y-midY:p.x-C.width/2;
      for(const f of flies)if(f.state!=="spent")f.state="orbit";
      orbit();
      return;
    }
  }
  orbit();
  if(triggers.size&&!(time<p.stunnedUntil)){
    cooldown-=dt;
    if(cooldown<=0){
      launchFly();
      cooldown+=C.interval
    }
  }
  warning=Math.max(0,warning-dt);
  if(room&&floor.street)streetFoes.tick(dt);
  if(mode!=="play")return;
  if(room&&!warning&&enemies.length){
    tickEliteTraits(dt);
    planEnemyTactics();
  }
  for(const e of enemies){
    e.owlWarn=owlAlert(e);
    const stunned=e.stun>0,slowed=e.slow>0;
    e.stun=Math.max(0,(e.stun||0)-dt);
    e.slow=Math.max(0,(e.slow||0)-dt);
    if(warning||e.hp<=0)continue;
    if(e.spawnWarning){
      e.spawnWarning=Math.max(0,e.spawnWarning-dt);
      if(e.spawnWarning)continue
    }
    e.lit=Math.max(0,e.lit-dt);
    const oldX=e.x,oldY=e.y,prior=e.state||e.phase;
    const festive=floor.tet&&e.type!=="boss";
    if(festive)tetArts.tick(e,dt);
    if(mode!=="play")return;
    if(stunned||time<e.holdUntil)continue;
    const enemyDt=(slowed?dt*e.slowFactor:dt)*(festive&&e.beat>0&&!["warn","roll","dive","lunge","burst","slam"].includes(prior)?1.28:1);
    if(e.street)streetFoes.step(e,enemyDt);
    else if(e.type==="boss")bossStep(e,enemyDt);
    else if(!stepEnemyTactics(e,enemyDt)){
      enemyStep(e,enemyDt);
      if(festive)tetArts.after(e,prior,oldX,oldY);
    }
    if(mode!=="play")return;
    if(e.x!==oldX)e.facing=Math.sign(e.x-oldX);
    const contact=!e.fall&&(e.street||!e.state||e.type==="slug"||e.state==="roll"||e.state==="lunge");
    if(contact&&p.dashT>0&&time-(p.perfectDashAt??-9)>.45&&dist(e,p)<e.r+C.playerRadius+24){
      p.perfectDashAt=time;
      setMana(mana+18);
      p.dashCd*=.45;
      reward={name:"⚡ Né Hoàn Hảo! +18 Mana",at:time};
      beep(0,false,C.pickup.chime);
      launchFly();
    }
    if(contact&&dist(e,p)<e.r+C.playerRadius){
      if(!p.safe&&e.street==="saigon"&&e.role===0&&e.run)p.webUntil=time+1;
      hurt(enemyPower(e),e.street==="saigon"&&e.role===0&&e.run?null:e);
    }
    if(mode!=="play")return;
  }
  if(room&&typeof swarmGifts!=="undefined")swarmGifts.tick(dt);
  if(room)rescueParty.tick(dt);
  shots=shots.filter(s=>{
    if(mode!=="play"||!advance(s,(s.speed??C.shooter.shotSpeed)*dt,C.shooter.shotRadius))return false;
    if(p.shieldT>0&&dist(s,p)<=40+C.shooter.shotRadius){
      if(p.qReadout)p.qReadout.blocks++;
      skillFx.push({kind:"block",x:s.x,y:s.y,at:time,visualLife:.3});
      return false;
    }
    if(p.dashT>0&&time-(p.perfectDashAt??-9)>.45&&dist(s,p)<=34+C.shooter.shotRadius){
      p.perfectDashAt=time;
      setMana(mana+18);
      p.dashCd*=.45;
      reward={name:"⚡ Né Hoàn Hảo! +18 Mana",at:time};
      beep(0,false,C.pickup.chime);
      launchFly();
      return true;
    }
    if(save.equipment.weapon==="shield"&&dist(s,p)<=C.orbit+C.shooter.shotRadius){
      const guard=flies.find(f=>f.state==="orbit");
      if(guard){guard.state="spent";guard.restoreAt=time+6;guard.x=p.x;guard.y=p.y;return false}
    }
    if(dist(s,p)>C.playerRadius+C.shooter.shotRadius)return !rescueParty.shot(s);
    if(s.slowOnHit&&!p.safe)p.webUntil=time+C.spider.slowTime;
    hurt(s.damage,s.slowOnHit?null:s,true);
    return false;
  });
  if(mode!=="play")return;
  for(const f of flies)(room?flyStep:hubFlyStep)(f,dt);
  if(mode!=="play")return;
  arena.tick(dt);if(mode!=="play")return;
  attractMana(dt);
  enemies=enemies.filter(e=>e.hp>0);
  if(!doorOpen&&!enemies.length)nextWave();
}
let previous,nextFrame=0;

function frame(now){
  const fps=window.hddPrefs?.fps;
  if(fps&&now+.5<nextFrame){requestAnimationFrame(frame);return}
  nextFrame=fps?Math.max(now,nextFrame+1000/fps):now;
  if(fps&&nextFrame===now)nextFrame+=1000/fps;
  if(coop.guest()){previous=now;requestAnimationFrame(frame);return}
  let elapsed=previous===undefined?0:Math.min(.06,(now-previous)/1000);
  previous=now;
  while(elapsed>0){
    const dt=Math.min(1/120,elapsed);
    step(dt);
    elapsed-=dt
  }
  if(typeof induction!=="undefined")induction.tick();
  if(p.qReadout)updateSkillHud();
  if(window.view3d&&!window.view3dDungeon&&(room||mode==="slide"))renderDungeon2D();
  else render();
  if(!window.view3d||(!window.view3dDungeon&&(room||mode==="slide")))coop.capture(null);
  requestAnimationFrame(frame);
}
const _qb=Number(new URLSearchParams(location.search).get("biome"));
start(0,false,undefined,_qb>=1&&_qb<=4?_qb:undefined);
mode="intro";
updateHeroPrompt();
el("intro").hidden=false;
showMenu(false);
requestAnimationFrame(frame);
