"use strict";
// Chỉ đọc đồng hồ mô phỏng. Mỗi lần dùng Q có một bộ đếm riêng, không ghi vào save.
const skillFeedback=(()=>{
  const styles={
    flash:["#ffe17c","M0 -7L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z"],
    ice:["#97f4ff","M0 -7V7M-6 -3.5L6 3.5M-6 3.5L6 -3.5M-2 -5L0 -3 2 -5M-2 5L0 3 2 5"],
    wind:["#67ffbc","M-7 4Q0 3 6 -6Q4 5 -7 4ZM-5 7L4 4"],
    shield:["#ffba58","M-5 -5L0 -6 5 -5 5 0Q4 5 0 7Q-4 5 -5 0ZM0 -3V3"],
    mech:["#6aeaff","M-5 -6L0 0 -5 6M1 -6L6 0 1 6"],
    stealth:["#ff8ecb","M-5 4Q0 -5 5 4Q4 7 0 5Q-4 7 -5 4ZM-6 -2V-3M-2 -5V-6M2 -5V-6M6 -2V-3"],
    rain:["#beff75","M0 -7V6M-4 2L0 6 4 2M-3 -6L0 -3 3 -6"],
    summon:["#95caff","M-5 0Q-5 -5 0 -5Q5 -5 5 0V6L2 4 0 6 -2 4 -5 6ZM-2 -1V1M2 -1V1"],
    poison:["#8dff9d","M-3 -6H3M-2 -6V-2L-6 5H6L2 -2V-6M-3 2H3"],
    moon:["#ff82a2","M3 -6A6.5 6.5 0 1 0 6 4Q-5 4 3 -6Z"]
  };
  function start(){
    const kind=skill.kind;
    const q=p.qReadout={kind,token:{},start:time,seen:new Set(),blocks:0,heals:0,
      hit(e,duration=.46){
        if(!room||e.hp<=0||e.spawnWarning)return;
        this.seen.add(e);
        e.qMark={owner:this.token,until:time+duration};
      }};
    return q;
  }
  function state(){
    const q=p.qReadout;
    if(!q||q.kind!==skill.kind)return;
    const age=time-q.start,n=q.seen.size;
    const show=(label,left,total)=>left>0?{label,fraction:Math.min(1,left/total),color:styles[q.kind][0]}:null;
    const elapsed=(label,d)=>show(label,d-age,d);
    const count=()=>room?(n?"Trúng "+n+" địch":"Không trúng"):"Lướt chém";
    switch(q.kind){
      case "flash":{
        const alive=[...q.seen].filter(e=>e.hp>0&&e.stun>0&&e.qMark.until>time);
        return elapsed(!room?"Chớp sáng":alive.length?"Choáng "+alive.length:count(),skill.duration);
      }
      case "ice":{
        const cast=skillFx.find(f=>f.kind==="ice"&&f.at===q.start);
        if(cast&&!cast.burst)return show("Tụ tuyết",Math.max(.01,cast.charge-age),cast.charge);
        const slowed=[...q.seen].filter(e=>e.hp>0&&e.slow>0&&e.qMark.until>time);
        if(!slowed.length)return elapsed(room?count():"Vòng băng",2.1);
        return show("Chậm "+Math.round(100*(1-skill.slowFactor))+"% · "+slowed.length,Math.max(...slowed.map(e=>Math.min(e.slow,e.qMark.until-time))),skill.duration);
      }
      case "wind":return elapsed(count(),1.45);
      case "shield":return show(room?"Chặn "+q.blocks+" đạn":"Khiên",p.shieldT,p.shieldDuration);
      case "mech":return show("Tốc đóm ×"+String(skill.speedScale).replace(".",","),p.mechT,p.mechDuration);
      case "stealth":
        if(clone)return show(p.stealthT>0?"Ẩn thân":"Sắp nổ",clone.until-time,skill.cloneTime);
        return elapsed(room?"Nổ · "+n+" địch":"Phân thân nổ",skill.cloneTime+.85);
      case "rain":{
        const z=zones.find(z=>z.kind==="rain");
        return elapsed("Mưa tên "+(skill.ticks-(z?.left??0))+"/"+skill.ticks,skill.duration);
      }
      case "summon":return minions.length?show(minions.length+" long hồn",minions[0].until-time,skill.duration):null;
      case "poison":{
        const z=zones.find(z=>z.kind==="poison");
        if(age<1&&q.heals)return elapsed("Hồi "+q.heals+" tim",skill.duration);
        return z?show("Mây độc · "+zones.length,z.next-time+(z.left-1)*z.every,skill.duration):null;
      }
      case "moon":return show(time<q.healUntil?"Hồi 1 tim":"Hút máu "+p.moonHits%skill.lifesteal+"/"+skill.lifesteal,p.moonT,skill.duration);
    }
  }
  function refresh(display){
    const active=state();
    if(!active){
      if(display.dataset?.q){display.removeAttribute("data-q");display.style.removeProperty("--q-left")}
      delete p.qReadout;
      return false;
    }
    const key=skill.kind;
    if(display.dataset.q!==key){
      display.dataset.q=key;display.style.setProperty("--q-color",active.color);
      display.style.setProperty("--q-art",'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 -9 18 18"><path fill="none" stroke="'+active.color+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="'+styles[key][1]+'"/></svg>')+'")');
    }
    const amount=Math.ceil(active.fraction*100)+"%";
    if(display.style.getPropertyValue("--q-left")!==amount)display.style.setProperty("--q-left",amount);
    if(display.textContent!==active.label)display.textContent=active.label;
    return true;
  }
  const paths={};
  function marks(ctx,project){
    const q=p.qReadout;
    if(!q||!room||!q.seen.size||window.hddPrefs?.fx===0)return;
    const [color,shape]=styles[q.kind],used=[];
    const path=paths[q.kind]??=new Path2D(shape);
    for(const e of q.seen){
      if(e.hp<=0||e.qMark?.owner!==q.token||e.qMark.until<=time)continue;
      if(q.kind==="ice"&&!(e.slow>0)||q.kind==="flash"&&!(e.stun>0))continue;
      const [x,y]=project(e.x+e.r+4,e.y+3);
      if(used.some(([a,b])=>Math.hypot(x-a,y-b)<28))continue;
      used.push([x,y]);ctx.save();ctx.translate(x,y);
      ctx.globalAlpha=Math.min(1,(e.qMark.until-time)*8)*(window.hddPrefs?.fx??100)/100;
      ctx.lineCap=ctx.lineJoin="round";ctx.strokeStyle="#100e25";ctx.lineWidth=4.6;ctx.stroke(path);
      ctx.strokeStyle=color;ctx.lineWidth=2.1;ctx.stroke(path);ctx.restore();
      if(used.length===4)break;
    }
  }
  return {start,refresh,marks,state};
})();
