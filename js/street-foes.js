"use strict";
const streetFoes=(()=>{
  function fan(e,a,count,spacing,speed,slow=false){
    for(let i=0;i<count;i++){
      const dir=a+(i-(count-1)/2)*spacing;
      shots.push({x:e.x,y:e.y,dx:Math.cos(dir),dy:Math.sin(dir),speed,damage:enemyPower(e),slowOnHit:slow});
    }
  }
  function cast(e){
    const north=e.street==="hanoi",central=e.street==="hoian";
    const a=Math.atan2(p.y-e.y,p.x-e.x),turn=e.turn++,rage=e.role===6&&bossEnraged(e);
    e.castUntil=time+.7;
    const mark=(o,r,warn,more={})=>hazards.push({owner:e,x:o.x,y:o.y,a,kind:"circle",r,warn,delay:warn,life:.24,...more});
    const line=(a,len,w,warn,opts={})=>mark(e,0,warn,{a,kind:"line",len,w,...opts});
    const dash=(len,warn)=>{
      line(a,len,e.r*2,warn,{dash:true});
      e.run={a,len,wait:warn};
    };
    const scatter=(n,r,opts={})=>{
      for(let i=0;i<n;i++)mark({x:p.x+Math.cos(i*2.4)*i*28,y:p.y+Math.sin(i*2.4)*i*28},r,.75+i*.15,opts);
    };
    const wall=(n)=>{
      for(let i=0;i<n;i++)mark({x:p.x+Math.cos(a+1.57)*(i-(n-1)/2)*42,y:p.y+Math.sin(a+1.57)*(i-(n-1)/2)*42},20,.86,{wall:true,life:2.4});
    };
    switch(e.role){
      case 0:
        if(!north&&!central&&turn%2===0)mark(e,97,.52,{bark:true});
        else dash(central?194:168,central?.41:.56);
        break;
      case 1:
        if(north)fan(e,a,2,.15,286);
        else if(central)fan(e,a,5,.2,205,true);
        else{
          const side=turn%2?1:-1;
          move(e,-Math.sin(a)*side*32,Math.cos(a)*side*32,e.r);
          mark(p,51,.72,{basket:true});
        }
        break;
      case 2:
        if(north){
          if(turn%2)mark(e,118,.55,{kind:"cone",w:Math.PI,push:42});
          else wall(2);
        }else mark(p,central?75:54,central?1.45:.67,central?{push:-36,slow:true}:{slow:true,life:2.3});
        break;
      case 3:
        for(const ally of enemies)if(ally.role<5&&dist(e,ally)<180)ally.haste=time+3;
        e.pulse=time+.75;
        if(north)mark(e,126,.76,{slow:true,harmless:true});
        break;
      case 4:
        if(north||central)mark(e,112,.74,{push:24,slow:central,life:central?1.2:.24});
        else mark(e,145,.62,{kind:"cone",w:1.8,slow:true,push:18});
        break;
      case 5:
        if(north){
          if(turn%3===0)scatter(4,45,{slow:true,life:1.5});
          if(turn%3===1)wall(3);
          if(turn%3===2)mark(e,145,.72,{push:54});
        }else if(central){
          if(turn%3===0)mark(e,214,.54,{pull:true,life:1.65,harmless:true});
          if(turn%3===1)fan(e,a,5,.3,195,true);
          if(turn%3===2)mark(e,156,.65,{push:68});
        }else{
          if(turn%3===0)mark(e,176,.8,{push:50});
          if(turn%3===1)line(a,300,66,.78,{life:1.65});
          if(turn%3===2)scatter(5,48);
        }
        break;
      case 6:
        if(!e.summoned&&(turn>=2||rage)){
          e.summoned=true;
          const types=north?["slug","golem"]:["beetle","slug"];
          enemies.push(...spawn(wavePositions(cellOf(room),types,turn,p,enemies),C.warning));
        }
        if(north){
          if(!rage&&turn%2){e.guardUntil=time+1.55;e.guardAngle=a}
          else if(!rage)e.spin={left:6,wait:0,a};
          else if(turn%2)mark(e,195,.74,{push:72});
          else for(let i=0;i<4;i++)line(i*tau/4,510,48,.75);
        }else if(central){
          if(rage&&turn%2===0)scatter(7,56);
          else if(rage)mark(e,242,.45,{life:1.12,pull:true,burst:true,harmless:true});
          else if(turn%2)wall(3);
          else{
            const vertical=turn%4===0;
            for(let i=-2;i<=2;i++)if(i!==1)mark({x:p.x+(vertical?i*81:-260),y:p.y+(vertical?-260:i*81)},0,.94,
              {kind:"line",a:vertical?Math.PI/2:0,w:76,len:520,push:22});
          }
        }else{
          if(rage&&turn%2)mark(e,220,.85,{push:66,cover:true});
          else{
            if(!(turn%2))dash(rage?218:330,.76);
            if(rage||turn%2)scatter(3,68,{gas:true});
          }
        }
    }
    e.timer=[2.3,2.55,3.4,4.6,3.1,2.55,rage?1.63:2.42][e.role]*e.periodScale;
  }
  function step(e,dt){
    if(e.run){
      const run=e.run;
      if((run.wait-=dt)>0)return;
      const d=Math.min(run.len,dt*(e.role===6?530:410));
      move(e,Math.cos(run.a)*d,Math.sin(run.a)*d,e.r);
      if((run.len-=d)<=0)e.run=null;
      return;
    }
    if(e.spin&&(e.spin.wait-=dt)<=0){
      fan(e,e.spin.a,6,tau/6,178);
      e.spin.wait=.18;e.spin.a+=.15;
      if(!--e.spin.left)e.spin=null;
    }
    if(e.role<5&&stepEnemyTactics(e,dt))return;
    e.timer-=dt*(e.haste>time?1.23:1);
    const d=dist(e,p);
    if(e.timer<=0&&d<[170,440,290,370,130,450,900][e.role]&&(e.role>=5||allowEnemyAttack(e))){
      cast(e);return;
    }
    if(e.castUntil>time||e.guardUntil>time||e.spin)return;
    const target=waypoint(e,e.role>=4?p:tacticalGoal(e));
    const a=Math.atan2(target.y-e.y,target.x-e.x);
    const range=[0,210,110,160,0,96,90][e.role];
    const speed=[88,64,60,82,42,55,62][e.role]*dt*e.speedScale;
    const forward=d<range*.68?-.7:d<range?0:1;
    const side=e.role===3?Math.sin(time*(e.street==="saigon"?7:2)):.0;
    move(e,speed*(forward*Math.cos(a)-side*Math.sin(a)),speed*(forward*Math.sin(a)+side*Math.cos(a)),e.r);
  }
  function tick(dt){
    for(let i=hazards.length-1;i>=0;i--){
      const h=hazards[i],e=h.owner;
      if(!e)continue;
      if(e.hp<=0){hazards.splice(i,1);continue}
      if(!h.active){
        if(h.gas&&flies.some(f=>f.state==="out"&&dist(f,h)<22)){
          for(const v of enemies.slice())if(dist(v,h)<h.r)damageEnemy(v,6,false,true);
          h.warn=0;h.harmless=true;
        }
        if((h.warn-=dt)>0)continue;
        h.active=true;
      }
      if((h.life-=dt)<=0){
        if(h.burst)fan(e,h.a,8,tau/8,225);
        hazards.splice(i,1);continue;
      }
      if(h.dash||p.dashT>0)continue;
      const a=Math.atan2(p.y-h.y,p.x-h.x);
      if(h.wall){
        const overlap=h.r+C.playerRadius-dist(p,h);
        if(overlap>0)move(p,Math.cos(a)*overlap,Math.sin(a)*overlap,C.playerRadius);
        continue;
      }
      if(!inHazard(h,p)||h.cover&&!clearPath(e,p,pathsFor(e).boxes))continue;
      if(h.pull)move(p,-Math.cos(a)*dt*82,-Math.sin(a)*dt*82,C.playerRadius);
      if(h.hit||p.safe)continue;
      h.hit=true;
      if(h.push){
        const dx=Math.cos(a)*h.push,dy=Math.sin(a)*h.push;
        if(h.push>0)beginLean(dx,dy);
        move(p,dx,dy,C.playerRadius);
      }
      if(h.slow)p.webUntil=Math.max(p.webUntil,time+1.2);
      if(h.bark)p.barkUntil=time+.5;
      if(!h.harmless)hurt(enemyPower(e),h.push||h.bark||h.slow||h.pull?null:h);
      if(mode!=="play")return;
    }
  }
  // Vẽ cùng tọa độ với va chạm, kể cả khi trình duyệt dùng Canvas dự phòng.
  function draw(g){
    g.save();
    for(const e of enemies){
      if(e.guardUntil>time){
        g.beginPath();g.arc(e.x,e.y,e.r+17,e.guardAngle-1.16,e.guardAngle+1.16);
        g.strokeStyle="#94efff";g.lineWidth=7;g.stroke();
      }
      if(e.pulse>time||e.haste>time){
        const radius=e.pulse>time?180*(1-(e.pulse-time)/.75):e.r+4;
        g.beginPath();g.arc(e.x,e.y,Math.max(1,radius),0,tau);
        g.strokeStyle="#ffdf75";g.lineWidth=2;g.stroke();
      }
    }
    for(const h of hazards){
      if(!h.owner)continue;
      const k=h.active?1:1-h.warn/h.delay;
      const tint=h.wall?"#ffd589":h.pull?"#75e7ff":h.slow?"#c99cff":"#ff764f";
      g.save();g.translate(h.x,h.y);g.rotate(h.a);
      g.beginPath();
      if(h.kind==="line")g.rect(0,-h.w/2,h.len,h.w);
      else if(h.kind==="cone"){g.moveTo(0,0);g.arc(0,0,h.r,-h.w/2,h.w/2);g.closePath()}
      else g.arc(0,0,h.r,0,tau);
      g.fillStyle=tint+(h.active?"88":"42");g.fill();
      g.strokeStyle="#311b29";g.lineWidth=5;g.stroke();
      g.strokeStyle=h.active?"#fff4cb":tint;g.lineWidth=3;g.stroke();
      g.lineWidth=2;g.strokeStyle="#fff8cb";g.beginPath();
      if(h.kind==="line"){
        const x=k*h.len;
        g.moveTo(x,-h.w/2);g.lineTo(x,h.w/2);
        for(let i=16;i<h.len;i+=36){g.moveTo(i-6,-6);g.lineTo(i,0);g.lineTo(i-6,6)}
      }else if(h.kind==="circle"){
        g.arc(0,0,h.pull?h.r*(1-(time*1.4)%1):h.r*k,0,tau);
      }
      g.stroke();g.rotate(-h.a);
      if(h.gas&&!h.active){
        g.fillStyle="#531735";g.fillRect(-10,-14,20,29);
        g.fillStyle="#fa4148";g.fillRect(-8,-12,16,24);
        g.fillStyle="#ffdf90";g.fillRect(-4,-17,8,5);g.fillRect(-8,-4,16,6);
      }else if(h.wall&&h.active){
        g.fillStyle="#562c26";g.fillRect(-16,-14,32,30);
        g.fillStyle=h.owner.street==="hoian"?"#539495":"#dc7241";g.fillRect(-16,-17,32,21);
        g.fillStyle="#ffcf92";g.fillRect(-16,-17,32,4);
      }else if(h.basket&&!h.active){
        g.translate(0,-62*Math.sin(Math.PI*k));g.fillStyle="#ffcf75";g.fillRect(-10,-8,20,13);
        g.strokeStyle="#793823";g.strokeRect(-10,-8,20,13);
        g.beginPath();g.arc(0,-8,6,Math.PI,tau);g.stroke();
      }
      g.restore();
    }
    g.restore();
  }
  return {step,tick,draw};
})();
