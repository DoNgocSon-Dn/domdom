// Chiêu Q của 6 anh hùng mới: quá tải, ẩn thân + phân thân, mưa tên, linh hồn, mây độc, huyết nguyệt.
"use strict";

let zones=[],minions=[],clone=null,mechBase=null;
function targets(){return room?enemies.filter(e=>e.hp>0&&!e.spawnWarning):hubState.dummies}
function nearestTarget(x,y,range=Infinity){
  let best=null;
  for(const t of targets()){const d=Math.hypot(t.x-x,t.y-y);if(d<range){range=d;best=t}}
  return best;
}
function areaHit(x,y,r,damage,kind){
  if(!room){hitDummies(x,y,x,y,r,damage);return}
  for(const e of targets())if(Math.hypot(e.x-x,e.y-y)<=r+e.r){if(kind)p.qReadout?.hit(e);damageEnemy(e,damage);if(mode!=="play")return}
}
function endMech(){
  if(mechBase)[C.launchSpeed,C.returnSpeed]=mechBase;
  mechBase=null;p.mechT=0;
}
function clearHeroSkills(){delete p.qReadout;zones=[];minions=[];clone=null;endMech();p.moonT=p.stealthT=0}
function castHeroSkill(fx){
  const s=skill;
  if(s.kind==="mech"){
    if(!mechBase)mechBase=[C.launchSpeed,C.returnSpeed];
    C.launchSpeed=mechBase[0]*s.speedScale;C.returnSpeed=mechBase[1]*s.speedScale;
    p.mechDuration=p.mechT=s.duration;
  }else if(s.kind==="stealth"){
    p.safe=Math.max(p.safe,s.duration);p.stealthT=s.duration;
    clone={x:p.x,y:p.y,until:time+s.cloneTime,r:s.radius,damage:s.damage};
  }else if(s.kind==="rain"){
    const t=nearestTarget(p.x,p.y,C.range*1.5),x=t?t.x:p.x+p.dx*120,y=t?t.y:p.y+p.dy*120;
    fx.x2=x;fx.y2=y;
    zones.push({kind:"rain",x,y,r:s.radius,born:time,next:time,every:s.duration/s.ticks,left:s.ticks,damage:s.damage});
  }else if(s.kind==="poison"){
    for(let i=0;i<s.count;i++){
      const a=tau*i/s.count+time;
      zones.push({kind:"poison",x:p.x+Math.cos(a)*s.radius,y:p.y+Math.sin(a)*s.radius,r:s.radius,born:time,angle:a,originX:p.x,originY:p.y,next:time,every:s.tick,left:s.duration/s.tick,damage:s.damage});
    }
    if(p.qReadout)p.qReadout.heals=Math.min(C.hearts-p.hp,s.heal);
    p.hp=Math.min(C.hearts,p.hp+s.heal);
  }else if(s.kind==="summon"){
    fx.visualLife=1.65;
    for(let i=0;i<s.count;i++){
      const a=tau*i/s.count;
      minions.push({born:time,x:p.x+Math.cos(a)*30,y:p.y+Math.sin(a)*30,until:time+s.duration,hitAt:0,speed:s.speed,damage:s.damage,every:s.hitEvery});
    }
  }else if(s.kind==="moon"){
    p.moonT=s.duration;p.moonHits=0;
    p.moonRadius=s.radius;p.moonDuration=s.duration;
  }
  else return false;
  return true;
}
// Huyết nguyệt: mọi đòn +1 sát thương, cứ đủ số lần trúng thì hồi 1 tim.
function moonDamage(damage){
  if(!(p.moonT>0))return damage;
  if(++p.moonHits%C.heroes.find(h=>h.id==="nguyet").skill.lifesteal===0){
    if(p.qReadout&&p.hp<C.hearts)p.qReadout.healUntil=time+.6;
    p.hp=Math.min(C.hearts,p.hp+1);
  }
  return damage+1;
}
function tickHeroSkills(dt){
  if(p.mechT>0){p.webUntil=0;p.mechT-=dt;if(p.mechT<=0)endMech()}
  p.stealthT=Math.max(0,(p.stealthT||0)-dt);
  for(const z of zones)while(z.left>0&&time>=z.next){
    z.left--;z.next+=z.every;areaHit(z.x,z.y,z.r,z.damage,z.kind);if(mode!=="play")return;
  }
  zones=zones.filter(z=>z.left>0);
  for(const m of minions){
    const t=nearestTarget(m.x,m.y);
    if(!t){m.yaw=null;continue}
    const d=Math.hypot(t.x-m.x,t.y-m.y),reach=(t.r||14)+12;
    if(d>0)m.yaw=Math.atan2(t.x-m.x,t.y-m.y);
    // Làm tròn sau khi di chuyển có thể để d lớn hơn reach vài phần nghìn tỉ.
    if(d>reach+1e-7){const k=Math.min(d-reach,m.speed*dt)/d;(room?move:moveHub)(m,(t.x-m.x)*k,(t.y-m.y)*k,10);continue}
    if(time<m.hitAt)continue;
    m.hitAt=time+m.every;m.swingAt=time;
    if(room){p.qReadout?.hit(t);damageEnemy(t,m.damage);if(mode!=="play")return}else{t.hitAt=time;t.lastDmg=m.damage;castleJobs.note("dummy")}
  }
  minions=minions.filter(m=>time<m.until);
  if(clone&&time>=clone.until){
    skillFx.push({kind:"cloneboom",visualLife:1.6,x:clone.x,y:clone.y,x2:clone.x,y2:clone.y,r:clone.r,at:time});
    const c=clone;clone=null;areaHit(c.x,c.y,c.r,c.damage,"stealth");if(mode!=="play")return;
  }
  if(p.moonT>0){
    p.moonT=Math.max(0,p.moonT-dt);
    const r=skill.radius??60;
    if(!room&&time>=(p.moonAuraAt??0)){p.moonAuraAt=time+.5;hitDummies(p.x,p.y,p.x,p.y,r,1)}
    for(const e of targets()){
      if(!room||dist(e,p)>r+e.r||time<(e.moonHitAt??0))continue;
      e.moonHitAt=time+.5;p.qReadout?.hit(e);damageEnemy(e,1);if(mode!=="play")return;
    }
  }
}
