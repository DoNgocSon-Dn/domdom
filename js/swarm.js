// Điều khiển đàn đóm, ngắm mục tiêu và tính đường bay.
"use strict";

function orbit(){
  if(p.shieldT>0)p.shieldCount=flies.length;
  for(const f of flies){
    if(f.state==="spent"&&time>=f.restoreAt)f.state="orbit";
    if(f.state!=="orbit")continue;
    const radius=p.shieldT>0?40:C.orbit;
    const a=time*2+tau*f.i/flies.length;
    f.x=p.x+radius*Math.cos(a); 
    f.y=p.y+radius*Math.sin(a);
  }
}

function shoot(f=flies.find(v=>v.state==="orbit")){
  if(!f)return;
  const edge=C.wall+C.flyRadius;
  f.x=clamp(f.x,edge,C.width-edge);
  f.y=clamp(f.y,edge,C.height-edge);
  const target=globalThis.hddPrefs?.aim!==false&&warning<=0?enemies.reduce((a,b)=>!b.spawnWarning&&(!a||dist(p,b)<dist(p,a))?b:a,null):null;
  let dx=target?target.x-f.x:p.dx,dy=target?target.y-f.y:p.dy;
  const d=Math.hypot(dx,dy)||1;
  Object.assign(f,{state:"out",dx:dx/d,dy:dy/d,left:C.range});
  f.hits.clear();
  if(globalThis.itemVfx&&room){
    if(p.flyGifts?.swift)itemVfx.emit("swift",f);
    if(runBuffs.includes(runPerks[5]))itemVfx.emit("range",f);
    if(runBuffs.includes(runPerks[0])&&f.i>=flies.length-C.extraFlies)itemVfx.emit("flock",f);
  }
  if(p.flyGifts)swarmGifts.fired(f);
}

function recall(group=flies){
  if(selectedHero==="kim"&&group===flies&&flies.some(f=>f.state==="out"||f.state==="wait"))p.reloadAt=time;
  const batch={hits:0,targets:new Set()};
  for(const f of group)if(f.state==="out"||f.state==="wait"){
    if(p.flyGifts?.home)globalThis.itemVfx?.emit("home",f);
    if(returnScale>1)globalThis.itemVfx?.emit("giant",f);
    f.state="back"; 
    if(rainRoom(room)&&roomBiome(room)===1)beginRainReturn(f);
    f.batch=batch;f.blockedShot=false;
    f.hits.clear();
  }
  if(p.flyGifts)swarmGifts.recallBatch(batch);
}

function flyStep(f,dt){
  if(f.state==="wait"){
    const delay=C.seasons[roomBiome(room)]?.debuff.recall;
    if(delay&&time-f.waitAt>=delay)recall([f]);
    return;
  }
  if(f.state==="orbit"||f.state==="spent")return;
  const gifts=p.flyGifts;
  if(f.state==="out"&&gifts?.guide)swarmGifts.bend(f,dt);
  const back=f.state==="back",d=back?dist(f,p):Math.min(f.left,wallDistance(f,C.flyRadius));
  if(back&&d){
    f.dx=(p.x-f.x)/d;
    f.dy=(p.y-f.y)/d
  }
  const step=Math.min(d,(back?C.returnSpeed*(gifts?.home?1.35:1):C.launchSpeed*(gifts?.swift?1.3:1))*(C.seasons[roomBiome(room)]?.buff.flight??1)*dt),x=f.x,y=f.y;
  const curved=back&&rainRoom(room)&&f.arc;
  if(curved)rainReturnStep(f,step,d);
  else {
    f.x+=f.dx*step;
    f.y+=f.dy*step;
  }
  if(typeof arena!=="undefined")arena.fly(f,x,y);
  if(back&&gifts?.ward&&!f.blockedShot){
    const i=shots.findIndex(s=>dist(s,f)<=C.flyRadius+C.shooter.shotRadius+5);
    if(i>=0){shots.splice(i,1);f.blockedShot=true;globalThis.itemVfx?.emit("ward",f)}
  }
  if(warning<=0)for(const e of enemies){
    const along=clamp((e.x-x)*f.dx+(e.y-y)*f.dy,0,step);
    if(e.spawnWarning||e.hp<=0||f.hits.has(e)||Math.hypot(e.x-x-f.dx*along,e.y-y-f.dy*along)>e.r+C.flyRadius*(back?returnScale:1))continue;
    f.hits.add(e);
    if(e.type==="boss"&&e.phase!=="stun"){
      const bonus=back?Math.min(C.sweepBonus,f.batch.targets.size):0;
      swarmHit(f,e,back,(back?(C.returnDamage+bonus)*.75:C.damage*.75),false);
      sparks.push({x:x+f.dx*along,y:y+f.dy*along,until:time+C.boss.sparkTime});
      beep(0);
      continue;
    }
    // Gọi về: mỗi con đã bị quét trước đó trong cùng cú thả cộng thêm 1 sát thương (con thứ 2 trở đi sáng vàng).
    const bonus=back?Math.min(C.sweepBonus,f.batch.targets.size):0;
    swarmHit(f,e,back,back?(C.returnDamage+bonus)*(C.seasons[roomBiome(room)]?.buff.damage??1):C.damage,!!bonus||e.type==="boss");
    if(bonus)e.critAt=time;
    if(back){
      const batch=f.batch;
      beep(++batch.hits);
      const before=batch.targets.size;
      batch.targets.add(e);
      if(before===2&&batch.targets.size===3)setMana(mana+C.mana.sweep);
      best=Math.max(best,batch.targets.size);
      if(batch.targets.size>1&&batch.targets.size!==before){
        combo=batch.targets.size;
        comboTime=.8;
        // Quét trúng càng nhiều quái thì khựng và rung càng mạnh.
        if(typeof arena==="undefined"||!arena.reduced)freeze=Math.min(.13,C.hitStop*combo);
        flash=Math.min(.36,.1+.06*combo);
      }
    }else beep(0);
  }
  if(!back)f.left-=step;
  if(step>=d&&!back&&gifts?.ricochet&&swarmGifts.reflect(f))return;
  if(step>=d){f.state=back?"orbit":"wait";f.arc=null;f.waitAt=time}
}

function swarmHit(f,e,back,damage,crit){
  if(p.mechT>0||p.moonT>0)p.qReadout?.hit(e);
  const g=p.flyGifts;
  if(!g)return damageEnemy(e,damage,crit);
  const first=f.hits.size===1;
  // Bonus cộng dồn có trần để tránh nhân liên tiếp với chí mạng, rune và phước lành.
  const cue=id=>globalThis.itemVfx?.emit(id,e);
  let bonus=(back?g.echo:g.sting)?.25:0;
  if(bonus)cue(back?"echo":"sting");
  if(g.hunter&&(e.elite||e.type==="mini"||e.type==="boss")){bonus+=.3;cue("hunter")}
  if(g.finish&&e.hp<e.maxHp*.25){bonus+=.5;cue("finish")}
  if(g.tide&&dist(e,p)>170){bonus+=.15;cue("tide")}
  if(g.focus&&time-p.stoodAt>=1){bonus+=.15;cue("focus")}
  if(g.after&&time-p.dashAt<1){bonus+=.2;cue("after")}
  if(g.cinder&&back&&p.hp===1){bonus+=.2;cue("cinder")}
  if(g.first&&e.hp===e.maxHp)cue("first");
  if(g.pierce&&!first)cue("pierce");
  if(g.brass&&e.armor>0)cue("brass");
  const flat=Number(!!g.first&&e.hp===e.maxHp)+Number(!!g.pierce&&!first)+Number(!!g.brass&&e.armor>0);
  damage=damage*(1+Math.min(.95,bonus))+Math.min(2,flat);
  if(back){
    if(g.frost&&!(e.slow>0&&e.slowFactor<.75)){
      e.slow=Math.max(e.slow,1);e.slowFactor=.75;e.frostUntil=time+1;cue("frost");
    }
    if(g.sip&&first){if(mana<C.mana.max)cue("sip");setMana(mana+2)}
    if(g.dash&&first&&p.dashCd>0){cue("dash");p.dashCd=Math.max(0,p.dashCd-.1)}
    if(g.shell){
      const seen=f.batch.guarded??=new Set();
      if(!seen.has(e)&&seen.add(e).size===3){if(p.armor<p.maxArmor)globalThis.itemVfx?.emit("shell");p.armor=Math.min(p.maxArmor,p.armor+1)}
    }
  }
  if(!crit)crit=Math.random()<(g.fang&&!back?.32:.22);
  if(crit&&g.fang&&!back)cue("fang");
  damageEnemy(e,damage,crit,false,true);
  swarmGifts.hit(f,e,back,crit);
  if(e.hp>0)return;
  if(g.pollen&&!e.isClone){
    p.pollenKills=(p.pollenKills||0)+1;
    if(p.pollenKills%5===0){cue("pollen");earnCoins(1)}
  }
  if(g.bloom&&!e.isClone){
    p.flyKills=(p.flyKills||0)+1;
    if(p.flyKills%12===0){if(p.hp<C.hearts)globalThis.itemVfx?.emit("bloom");p.hp=Math.min(C.hearts,p.hp+1)}
  }
  if(g.blaze)cue("blaze");
  if(g.blaze)for(const v of enemies.slice())if(v.hp>0&&dist(v,e)<65)damageEnemy(v,2,false,true);
}

function aim(a){
  const d=dist(a,p);
  a.dx=d?(p.x-a.x)/d:1;
  a.dy=d?(p.y-a.y)/d:0;
}
// Tìm điểm dừng theo cùng một tia cho cả dải báo trước và cú lao.

function wallDistance(a,r){
  const edges=[C.wall+r,C.wall+r,C.width-C.wall-r,C.height-C.wall-r];
  if(a.type==="boss")edges[1]=C.realism.bossTop;
  let end=Infinity;
  for(const [v,d,lo,hi] of [[a.x,a.dx,edges[0],edges[2]],[a.y,a.dy,edges[1],edges[3]]])
    if(d)end=Math.min(end,((d>0?hi:lo)-v)/d);
  return Math.max(0,end);
}

function flightLength(a,r){
  let end=wallDistance(a,r);
  for(const [x,y,w,h] of solidBoxes()){
    let near=-Infinity,far=Infinity;
    for(const [v,d,lo,hi] of [[a.x,a.dx,x-r,x+w+r],[a.y,a.dy,y-r,y+h+r]]){
      if(!d){
        if(v<=lo||v>=hi){
          far=-Infinity;
          break
        }
        continue
      }
      const t=(lo-v)/d,u=(hi-v)/d;
      near=Math.max(near,Math.min(t,u));
      far=Math.min(far,Math.max(t,u));
    }
    if(far>Math.max(0,near))end=Math.min(end,Math.max(0,near));
  }
  return Math.max(0,end);
}

function advance(a,step,r){
  const limit=flightLength(a,r),d=Math.min(step,limit);
  a.x+=a.dx*d;
  a.y+=a.dy*d;
  return step<limit;
}
