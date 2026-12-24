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
}

function recall(group=flies){
  if(selectedHero==="kim"&&group===flies&&flies.some(f=>f.state==="out"||f.state==="wait"))p.reloadAt=time;
  const batch={hits:0,targets:new Set()};
  for(const f of group)if(f.state==="out"||f.state==="wait"){
    f.state="back"; 
    if(rainRoom(room)&&roomBiome(room)===1)beginRainReturn(f);
    f.batch=batch; 
    f.hits.clear();
  }
}

function flyStep(f,dt){
  if(f.state==="wait"){
    const delay=C.seasons[roomBiome(room)]?.debuff.recall;
    if(delay&&time-f.waitAt>=delay)recall([f]);
    return;
  }
  if(f.state==="orbit"||f.state==="spent")return;
  const back=f.state==="back",d=back?dist(f,p):Math.min(f.left,wallDistance(f,C.flyRadius));
  if(back&&d){
    f.dx=(p.x-f.x)/d;
    f.dy=(p.y-f.y)/d
  }
  const step=Math.min(d,(back?C.returnSpeed:C.launchSpeed)*(C.seasons[roomBiome(room)]?.buff.flight??1)*dt),x=f.x,y=f.y;
  const curved=back&&rainRoom(room)&&f.arc;
  if(curved)rainReturnStep(f,step,d);
  else {
    f.x+=f.dx*step;
    f.y+=f.dy*step;
  }
  if(typeof arena!=="undefined")arena.fly(f,x,y);
  if(warning<=0)for(const e of enemies){
    const along=clamp((e.x-x)*f.dx+(e.y-y)*f.dy,0,step);
    if(e.spawnWarning||e.hp<=0||f.hits.has(e)||Math.hypot(e.x-x-f.dx*along,e.y-y-f.dy*along)>e.r+C.flyRadius*(back?returnScale:1))continue;
    f.hits.add(e);
    if(e.type==="boss"&&e.phase!=="stun"){
      const bonus=back?Math.min(C.sweepBonus,f.batch.targets.size):0;
      damageEnemy(e,(back?(C.returnDamage+bonus)*.75:C.damage*.75),false);
      sparks.push({x:x+f.dx*along,y:y+f.dy*along,until:time+C.boss.sparkTime});
      beep(0);
      continue;
    }
    // Gọi về: mỗi con đã bị quét trước đó trong cùng cú thả cộng thêm 1 sát thương (con thứ 2 trở đi sáng vàng).
    const bonus=back?Math.min(C.sweepBonus,f.batch.targets.size):0;
    damageEnemy(e,back?(C.returnDamage+bonus)*(C.seasons[roomBiome(room)]?.buff.damage??1):C.damage,!!bonus||e.type==="boss");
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
  if(step>=d){f.state=back?"orbit":"wait";f.arc=null;f.waitAt=time}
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
