"use strict";
// Hiệu ứng phụ không tự kích hoạt lẫn nhau. Mốc thời gian theo đồng hồ của lượt chơi.
const swarmGifts=(()=>{
  const recipes=[
    ["coal","gust","Bão lửa","#ff9945","Tàn than lan sang hai địch gần."],
    ["frost","spark","Sấm băng","#6ceaff","Sét đánh dấu địch lạnh và giật thêm một mục tiêu."],
    ["nest","mirror","Đại quân","#ffe770","Đóm mẹ phóng hai đóm con."],
    ["fang","leech","Huyết nguyệt","#ff4a84","Chí mạng cộng thêm hai nhịp hút máu."]
  ];
  let fx=[],children=[],vortex,nextChild,waitUntil,nextRain,shield,streak=0;
  const cue=(id,o)=>globalThis.itemVfx?.emit(id,o);
  const live=e=>e.hp>0&&!e.spawnWarning;
  const near=(o,r)=>enemies.filter(e=>e!==o&&live(e)&&dist(o,e)<r).sort((a,b)=>dist(o,a)-dist(o,b));
  function enter(){
    fx=[];children=[];vortex=null;nextChild=time+2;nextRain=time;waitUntil=time+1;shield=true;streak=0;
    p.stoodAt=time;p.novaArmed=false;p.shade=null;
    const pairs=active();if(pairs.length)p.shade=pairs[0][3];
  }
  function active(){
    const g=p.flyGifts;
    return g?recipes.filter(([a,b])=>g[a]&&g[b]):[];
  }
  function acquired(perk){
    p.shade=active()[0]?.[3]||null;p.pairUntil=0;
    const pair=active().find(([a,b])=>a===perk.gift||b===perk.gift);
    if(!pair)return;
    p.shade=pair[3];p.pairName=pair[2];p.pairUntil=time+2.6;
  }
  function ring(o,r,color,duration=.36){
    if(fx.length<36)fx.push({x:o.x,y:o.y,r,color,start:time,duration});
  }
  function strike(o,e,d,color){
    if(!e||!live(e))return;
    if(fx.length<36)fx.push({x:o.x,y:o.y,x2:e.x,y2:e.y,color,start:time,duration:.23});
    damageEnemy(e,d,false,true);
  }
  function hatch(o,count,id){
    for(const target of near(o,210).slice(0,count)){
      if(children.length<5){cue(id,o);children.push({x:o.x,y:o.y,target,born:time})}
    }
  }
  function fired(f){
    f.bounced=false;f.guided=false;f.pulses=0;
    if(p.flyGifts?.mirror&&++streak%5===0)hatch(f,1,"mirror");
  }
  function recallBatch(batch){
    if(!p.flyGifts?.rain||time<nextRain||warning||flies.filter(f=>f.batch===batch).length<4)return;
    const targets=near(p,450).slice(0,3);
    if(!targets.length)return;
    nextRain=time+6;cue("rain",targets[0]);
    for(const e of targets)strike({x:e.x+42,y:e.y-115},e,3,"#ffeb73");
  }
  function bend(f,dt){
    let target,best=155;
    for(const e of enemies){
      if(!live(e)||f.hits.has(e))continue;
      const d=dist(e,f);
      if(d<best&&((e.x-f.x)*f.dx+(e.y-f.y)*f.dy)>d*.5){target=e;best=d}
    }
    if(!target)return;
    if(!f.guided){cue("guide",f);f.guided=true}
    const k=Math.min(1,dt*7);
    f.dx+=( (target.x-f.x)/best-f.dx)*k;f.dy+=((target.y-f.y)/best-f.dy)*k;
    const mag=Math.hypot(f.dx,f.dy);f.dx/=mag;f.dy/=mag;
  }
  function reflect(f){
    if(f.bounced||f.left<=0)return false;
    const edge=C.wall+C.flyRadius+.01;
    const x=f.x<=edge||f.x>=C.width-edge,y=f.y<=edge||f.y>=C.height-edge;
    if(!x&&!y)return false;
    if(x)f.dx*=-1;if(y)f.dy*=-1;
    f.bounced=true;f.left=Math.min(f.left+85,C.range);
    cue("ricochet",f);ring(f,17,"#aaffef");return true;
  }
  function block(){
    if(!shield||!p.flyGifts?.veil||flies.filter(f=>f.state==="orbit").length<3)return false;
    cue("veil",p);shield=false;p.safe=.45;ring(p,57,"#84fcff");return true;
  }
  function heal(){
    if(p.hp<C.hearts){cue("leech",p);p.hp++;syncSkBars();ring(p,46,"#fa718e")}
  }
  function burn(e){
    e.emberTicks=2;e.emberAt??=time+.48;
  }
  function hit(f,e,back,crit){
    const g=p.flyGifts,first=f.hits.size===1;
    if(g.leech&&time>=(p.drainAt||0)){
      const hits=(back?1:0)+(crit&&g.fang?2:0);
      p.drainHits=(p.drainHits||0)+hits;
      if(p.drainHits>=18&&p.hp<C.hearts){heal();p.drainAt=time+12;p.drainHits=0}
    }
    if(back&&g.relay&&!f.batch.relay){
      const seen=f.batch.relaySeen??=new Set();
      seen.add(e);
      if(seen.size>=2){f.batch.relay=true;if(skillCd>0)cue("relay",p);skillCd=Math.max(0,skillCd-.5);updateSkillHud()}
    }
    if(g.nova&&p.novaArmed){
      cue("nova",e);p.novaArmed=false;ring(e,100,"#ffdb63",.5);
      for(const v of near(e,100))damageEnemy(v,3,false,true);
      if(live(e))damageEnemy(e,3,false,true);
    }
    if(back&&g.spore){
      cue("spore",e);
      if(!(e.sporeUntil>time)){e.stacks=0;e.sporeAt=time+1}
      e.sporeUntil=time+2.05;e.sporeAt??=time+1;e.stacks=Math.min(3,(e.stacks||0)+1);
    }
    if(!first||back)return;
    if(g.gust&&e.type!=="boss"&&e.type!=="mini"&&live(e)){cue("gust",e);move(e,f.dx*12,f.dy*12,e.r)}
    if(g.coal){
      cue("coal",e);burn(e);
      if(g.gust&&time>=(p.fireAt||0)){
        p.fireAt=time+1.5;ring(e,94,"#ff9945");
        for(const v of near(e,94).slice(0,2))burn(v);
      }
    }
    if(g.well){
      p.gravity=(p.gravity||0)+1;
      if(p.gravity%6===0){cue("well",e);vortex={x:e.x,y:e.y,until:time+1}}
    }
    if(g.spark){
      const cold=g.frost&&e.frostUntil>time;
      for(const v of near(e,95).slice(0,cold?2:1)){cue("spark",v);strike(e,v,1,cold?"#6ceaff":"#ffe568")}
    }
  }
  function tick(dt){
    const g=p.flyGifts;
    if(!g||!room)return;
    fx=fx.filter(v=>time-v.start<v.duration);
    if(Math.hypot(p.vx,p.vy)>1||p.dashT>0)p.stoodAt=time;
    if(warning||doorOpen)return;
    if(g.nest&&time>=nextChild){nextChild=time+4;hatch(p,g.mirror?2:1,"nest")}
    if(g.anchor&&time>=waitUntil){
      waitUntil=time+1;
      for(const f of flies)if(f.state==="wait"&&f.pulses<2){
        cue("anchor",f);f.pulses++;ring(f,48,"#71ebfa");
        for(const v of near(f,48))damageEnemy(v,.55,false,true);
      }
    }
    children=children.filter(c=>{
      const e=c.target;
      if(!live(e)||time-c.born>1.3)return false;
      const d=dist(c,e);
      if(d<e.r+dt*300){strike(c,e,1.7,"#ffee65");return false}
      c.x+=(e.x-c.x)*dt*300/d;c.y+=(e.y-c.y)*dt*300/d;return true;
    });
    for(const e of enemies.slice()){
      if(!live(e))continue;
      if(vortex?.until>time&&e.type!=="boss"&&e.type!=="mini"&&dist(e,vortex)<110){
        move(e,(vortex.x-e.x)*dt*1.2,(vortex.y-e.y)*dt*1.2,e.r);
      }
      if(e.emberTicks&&time>=e.emberAt){
        e.emberAt=--e.emberTicks?time+.48:null;
        ring(e,20,"#ff9446");damageEnemy(e,.5,false,true);
      }
      if(e.stacks&&time>=e.sporeAt){
        if(time>e.sporeUntil){e.stacks=0;e.sporeAt=null}
        else{e.sporeAt+=1;ring(e,21,"#d580ff");damageEnemy(e,e.stacks*.38,false,true)}
      }
    }
  }
  function draw(ctx){
    if(!room||!p.flyGifts||mode==="slide")return;
    ctx.save();ctx.lineWidth=2;
    function circle(x,y,r,c){
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=c;ctx.stroke();
    }
    if(shield&&p.flyGifts.veil&&flies.filter(f=>f.state==="orbit").length>=3)circle(p.x,p.y,34,"#87faff88");
    if(vortex?.until>time)for(let i=0;i<3;i++)circle(vortex.x,vortex.y,108*((vortex.until-time+i/3)%1),"#bd87ff");
    for(const c of children){circle(c.x,c.y,5,"#ffe46b");ctx.fillStyle="#fff7ae";ctx.fill()}
    for(const v of fx){
      const k=clamp((time-v.start)/v.duration,0,1);ctx.globalAlpha=1-k;
      if(v.r)circle(v.x,v.y,v.r*(arena.reduced?1:k),v.color);
      else{
        ctx.strokeStyle=v.color;ctx.beginPath();ctx.moveTo(v.x,v.y);
        ctx.lineTo((v.x+v.x2)/2+7,(v.y+v.y2)/2-9);ctx.lineTo(v.x2,v.y2);ctx.stroke();
      }
    }
    ctx.restore();
  }
  return {active,acquired,enter,fired,recallBatch,bend,reflect,hit,tick,block,draw,ring};
})();
