"use strict";
// Thời gian của mọi hiệu ứng dùng đồng hồ mô phỏng. Không hẹn giờ ngoài vòng lặp game.
const relicCombat=(()=>{
  const effects=[],jobs=[];
  function clear(){effects.length=jobs.length=0}
  function reset(){clear();for(const item of relics){item.ready=0;item.hits=0;delete item.litAt}}
  const point=o=>({x:o.x,y:o.y});
  const near=(o,r)=>targets().filter(e=>dist(o,e)<=r+e.r).sort((a,b)=>dist(o,a)-dist(o,b));
  function repeat(n,gap,action,delay=0){
    jobs.push({n,gap,action,left:delay,i:0});
  }
  function fx(item,kind,source,r,life=.4,end=null){
    if(effects.length>=56)effects.shift();
    const effect={item,kind,source,r,life,end,start:time};
    effects.push(effect);
    return effect;
  }
  function hit(item,e,d){
    if(e.hp<=0||e.spawnWarning||warning)return;
    const rune=item.rune;
    let factor=1+(item.level||0)*.15+(rune?.power||0)+(item.link?.power||0);
    if(e.armor>0)factor+=rune?.breaker||0;
    if(e.elite||e.type==="boss")factor+=rune?.hunter||0;
    damageEnemy(e,d*factor);
  }
  function immobilize(e,duration){
    e.stun=Math.max(e.stun,duration*(e.type==="boss"?.25:1));
  }
  function chill(e,duration,factor=.48){
    e.slow=Math.max(e.slow,duration);e.slowFactor=factor;
  }
  function displace(e,o,amount){
    if(e.type==="boss")return;
    const k=amount/(dist(e,o)||1);
    move(e,(e.x-o.x)*k,(e.y-o.y)*k,e.r);
  }
  function pulse(item,kind,o,r,d,extra,life=.5){
    if(kind)fx(item,kind,point(o),r,life);
    for(const e of near(o,r)){if(extra)extra(e);hit(item,e,d)}
  }
  function zap(item,from,e,d,kind="ray"){
    if(!e||e.hp<=0)return;
    fx(item,kind,point(from),0,.24,point(e));hit(item,e,d);
  }
  function aimed(from,to,angle,length){
    const a=Math.atan2(to.y-from.y,to.x-from.x)+angle;
    return {x:clamp(from.x+length*Math.cos(a),32,C.width-32),y:clamp(from.y+length*Math.sin(a),32,C.height-32)};
  }
  function sweep(item,a,b,damage,width){
    fx(item,"ray",a,0,.32,b);
    const x=b.x-a.x,y=b.y-a.y;
    for(const e of targets()){
      const t=clamp(((e.x-a.x)*x+(e.y-a.y)*y)/(x*x+y*y||1),0,1);
      if(Math.hypot(a.x+t*x-e.x,a.y+t*y-e.y)<width+e.r)hit(item,e,damage);
    }
  }
  const casts={
    fire(i,t){
      fx(i,"ember",t,22,1.15);
      repeat(3,.4,()=>hit(i,t,1));
    },
    ice(i,t){fx(i,"frost",t,34,.9);immobilize(t,.9);hit(i,t,2)},
    bolt(i,t){
      const used=new Set();let from=p;
      for(let k=0;k<4&&t;k++){
        used.add(t);zap(i,from,t,2,"bolt");from=t;
        t=near(from,160).find(v=>!used.has(v));
      }
    },
    toxin(i,t){
      const o=point(t);fx(i,"pool",o,76,2);
      repeat(5,.4,()=>near(o,76).forEach(e=>hit(i,e,1)));
    },
    prism(i,t){
      for(const a of [-.24,0,.24])sweep(i,point(p),aimed(p,t,a,C.range+95),1.5,7);
    },
    void(i,t){
      const o=point(t);fx(i,"vortex",o,118,1);
      repeat(12,1/12,()=>near(o,118).forEach(e=>displace(e,o,-Math.min(9,dist(e,o)))));
      repeat(1,0,()=>pulse(i,"nova",o,70,4),1);
    },
    blood(i,t){
      fx(i,"drain",point(t),0,.52,p);hit(i,t,3);
      if(++i.hits%4===0){p.hp=Math.min(C.hearts,p.hp+1);fx(i,"heal",p,36,.65)}
    },
    clock(i){
      const o=point(p);fx(i,"clock",o,180,2);
      near(o,180).forEach(e=>chill(e,2,.3));
      repeat(1,0,()=>pulse(i,"nova",o,180,3),2);
    },
    snow(i,t){
      const o=point(t);fx(i,"snow",o,110,1.9);
      repeat(3,.6,()=>pulse(i,"frost",o,110,1,e=>chill(e,1)));
    },
    meteor(i,t){
      const o=point(t);fx(i,"meteor",o,78,.65);
      repeat(1,0,()=>pulse(i,"burst",o,78,7),.65);
    },
    vine(i){
      near(p,C.range+55).slice(0,3).forEach((e,k)=>repeat(1,0,()=>{
        if(e.hp<=0)return;
        fx(i,"vine",e,26,.72);immobilize(e,.7);hit(i,e,1.5);
      },k*.16));
    },
    soul(i){
      const o=point(p);fx(i,"familiar",o,30,3);
      repeat(30,.1,k=>{
        const e=near(o,520)[0];if(!e)return;
        const f=Math.min(1,52/(dist(o,e)||1));
        o.x+=(e.x-o.x)*f;o.y+=(e.y-o.y)*f;
        if(k%6===5&&dist(o,e)<72)zap(i,o,e,2,"bite");
      });
    },
    twin(i){
      for(const side of [-1,1]){
        const o={x:clamp(p.x+side*60,30,C.width-30),y:p.y};
        const mirror=fx(i,"mirror",o,32,1.35);
        mirror.side=side;
        repeat(3,.44,()=>{
          const e=near(o,C.range+60)[0];
          if(!e)return;
          mirror.yaw=Math.atan2(e.x-o.x,e.y-o.y);
          mirror.shot=time;
          zap(i,o,e,1);
        });
      }
    },
    heal(i){
      p.armor=Math.min(p.maxArmor,p.armor+1);
      pulse(i,"heal",p,128,3,e=>displace(e,p,48),.95);
    },
    wind(i,t){
      const a=point(p),b=aimed(a,t,0,C.range+30);
      // One continuous funnel passes all six impact points at the damage ticks.
      const wind=fx(i,"wind",a,64,1.12,b);
      wind.interval=.16;wind.count=6;
      repeat(wind.count,wind.interval,k=>{
        const o={x:a.x+(b.x-a.x)*(k+1)/wind.count,y:a.y+(b.y-a.y)*(k+1)/wind.count};
        pulse(i,null,o,wind.r,1,e=>{
          if(e.type!=="boss")move(e,(o.y-e.y)*.38,(e.x-o.x)*.38,e.r);
        });
      });
    },
    curse(i,t){
      const mark=fx(i,"curse",t,34,1.6);
      repeat(17,.1,k=>{
        if(t.hp<=0||k===16){
          const index=effects.indexOf(mark);
          if(index>=0)effects.splice(index,1);
          pulse(i,"nova",t,92,5,null,.72);
          return false;
        }
      });
    },
    bot(i,t){
      const o=point(t);fx(i,"jump",point(p),30,.46,o);
      repeat(1,0,()=>pulse(i,"burst",o,66,4,e=>immobilize(e,.45)),.46);
    },
    drone(i){
      const o=point(p);fx(i,"familiar",o,30,2.5);
      repeat(50,.05,k=>{
        o.x=p.x+42*Math.cos(k*.19);o.y=p.y+42*Math.sin(k*.19);
        if(k%10===0)zap(i,o,near(o,C.range+60)[0],1,"bolt");
      });
    },
    tower(i){
      const o=point(p);fx(i,"tower",o,42,3);
      repeat(6,.5,()=>zap(i,o,near(o,310)[0],1.5));
    },
    copy(i){
      const list=near(p,C.range+60);
      if(!list.length)return;
      for(let k=0;k<Math.min(6,flies.length);k++){
        const e=list[k%list.length];
        fx(i,"copy",point(flies[k]),14,.34,e);
        repeat(1,0,()=>hit(i,e,1.2),.34);
      }
    },
    straw(i,t){
      const o=point(t);fx(i,"heart",o,42,1.6);
      repeat(3,.52,()=>pulse(i,"ember",o,130,.5,e=>displace(e,o,-Math.min(26,dist(e,o)))));
      repeat(1,0,()=>pulse(i,"burst",o,88,6),1.6);
    },
    crown(i){
      const o=point(p);
      repeat(3,.43,k=>pulse(i,"frost",o,82+k*65,2,e=>immobilize(e,.52)));
    },
    wing(i,t){
      const a=point(p),b=point(t),angle=Math.atan2(b.y-a.y,b.x-a.x);
      for(const side of [-1,1]){
        const touched=new Set(),o=point(a);fx(i,"wing",o,32,1.26);
        repeat(25,.05,k=>{
          if(k===13)touched.clear();
          const f=k/24,s=side*55*Math.sin(f*tau),w=Math.sin(f*Math.PI);
          o.x=a.x+(b.x-a.x)*w-Math.sin(angle)*s;
          o.y=a.y+(b.y-a.y)*w+Math.cos(angle)*s;
          for(const e of near(o,23))if(!touched.has(e)){hit(i,e,1.5);touched.add(e)}
        });
      }
    },
    jade(i,t){
      let from=point(p),last=null;
      repeat(3,.48,k=>{
        const goal=k===0?t:near(from,280).find(e=>e!==last)||near(from,280)[0];
        const end=point(goal||from);last=goal;
        fx(i,"jump",from,30,.42,end);from=end;
        repeat(1,0,()=>pulse(i,"pool",end,72,3,e=>chill(e,1.2)),.42);
      });
    }
  };
  function cooldown(item,link){
    return item.cd*(1-(item.rune?.speed||0)-(link?.speed||0));
  }
  // Q chỉ gọi hiệu ứng trang trí, không kích hoạt thêm sát thương hay hồi chiêu.
  function lightSkill(lamp){
    lamp.item.litAt=time;
    const flash=skill.kind==="flash";
    fx(lamp.item,"lanternSkill",flash?point(p):p,flash?skill.radius*.8:18,flash?1.8:.82);
  }
  function cast(item,link){
    if(!room||!item||warning||time<item.ready||mode!=="play"||mana<item.manaCost)return;
    const range=({heal:128,clock:180,crown:212})[item.id]??C.range+55;
    const target=nearestTarget(p.x,p.y,range);if(!target)return;
    // Chỉ trả một lần khi đã có mục tiêu, kể cả chiêu nhiều nhịp hay triệu hồi.
    item.link=link;
    item.ready=time+cooldown(item,link);
    setMana(mana-item.manaCost);
    if(item.group==="Lồng đèn"&&typeof relicBag!=="undefined"){
      const lamp=relicBag.lantern();
      if(lamp?.item===item){
        item.litAt=time;
        fx(item,"lanternShot",lamp,0,.36,point(target));
      }
    }
    fx(item,"cast",p,28,item.group==="Sách phép"?.72:.44);
    casts[item.id](item,target);
    item.casts=(item.casts||0)+1;
    if(item.casts%3===0){
      if(item.rune?.refund)setMana(mana+item.rune.refund);
      const echo=item.echo;
      if(echo){
        const next=nearestTarget(p.x,p.y,C.range+55)||target;
        fx(echo,"cast",p,26,.7);casts[echo.id](echo,next);
      }
    }
  }
  function tick(dt){
    for(let k=effects.length-1;k>=0;k--)if(time-effects[k].start>=effects[k].life)effects.splice(k,1);
    for(let k=jobs.length-1;k>=0;k--){
      const j=jobs[k];j.left-=dt;
      if(j.left>0)continue;
      j.left+=j.gap;
      if(j.action(j.i++)===false||j.i===j.n)jobs.splice(k,1);
    }
  }
  return {lightSkill,reset,clear,cast,tick,effects,cooldown};
})();
