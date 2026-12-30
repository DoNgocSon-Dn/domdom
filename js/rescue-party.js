"use strict";
// Run-local recruits. Roll once per floor without advancing the combat RNG.
const rescueParty=(()=>{
  const tau=2*Math.PI;
  const guards=[
    {id:"west",name:"Trực",tool:"torch",skill:{kind:"torch",name:"Lửa canh thành",cooldown:10}},
    {id:"east",name:"Vân",tool:"spear",skill:{kind:"spear",name:"Giáo phá trận",cooldown:8}}
  ];
  const lines={
    west:["Đèn còn cháy. Để tôi soi đường.","Bấc tắt rồi… tôi lui trước."],
    east:["Né sang bên nhé, giáo tôi dài lắm!","Tôi phải về băng tay đã."],
    den:["Đi sát vào, đèn mình đủ sáng cho cả hai.","Giữ giúp mình ngọn lửa nhé."],
    suong:["Kính còn nguyên. Tốt, đi thôi.","Mờ hết cả kính rồi…"],
    gio:["Cứ tiến lên. Ta giữ phía sau.","Kiếm nặng quá rồi…"],
    lua:["Núp sau khiên tôi!","Khiên vỡ rồi, cẩn thận!"],
    ninja:["Suỵt. Cứ coi như ta chưa từng ở đây.","Mèo rút móng đây."],
    cung:["Cậu cứ đi, tôi canh từ xa.","Tôi hết tên rồi."],
    hon:["Ta đi cùng.","Đến đây thôi."],
    kim:["Ơ, ốc vít đâu rồi? À, đi thôi!","Úi! Kẹt nòng rồi!"],
    kysu:["Cho tớ thử bộ tăng tốc mới nhé!","Máy nóng quá, nghỉ tí đã!"],
    nguyet:["Ta cho phép ngươi đi cùng.","Ta chán cuộc săn này rồi."]
  };
  const team=[],effects=[];
  let current=null,encounter=null;
  function plan(f){
    let state=(f.seed^Math.imul(f.number||1,0x9e3779b9))>>>0;
    function roll(){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      return state/4294967296;
    }
    if(roll()>=.25||team.length>=2)return null;
    const pick=list=>list[Math.floor(roll()*list.length)];
    const rooms=f.cells.filter(c=>c.type==="fight"&&!c.special);
    const cell=rooms.length?pick(rooms):f.cells[f.entry];
    const eligible=v=>v.id!==selectedHero&&!team.some(a=>a.id===v.id);
    const npcs=guards.filter(eligible);
    const who=pick(npcs.length&&roll()<.35?npcs:C.heroes.filter(eligible));
    return {cell,locked:rooms.length>0&&roll()<.6,actor:{...who,r:11,dir:0}};
  }
  function place(a,x,y,r){
    const ok=(u,v)=>u>r+C.wall&&v>r+C.wall&&u<C.width-r-C.wall&&v<C.height-r-C.wall&&
      !solidBoxes().some(([l,t,w,h])=>u>l-r&&u<l+w+r&&v>t-r&&v<t+h+r);
    for(let d=0;d<720;d+=24)for(let i=0;i<16;i++){
      const u=x+d*Math.cos(i*Math.PI/8),v=y+d*Math.sin(i*Math.PI/8);
      if(ok(u,v)&&!arena.objects().some(o=>o.r&&Math.hypot(o.x-u,o.y-v)<o.r+r)){a.x=u;a.y=v;return}
    }
    a.x=p.x;a.y=p.y;
  }
  function guest(){
    return room&&encounter?.cell===cellOf(room)?encounter.actor:null;
  }
  function enter(reset){
    effects.length=0;
    if(reset){team.length=0;current=encounter=null}
    if(!room)return;
    if(current!==floor){current=floor;encounter=plan(floor)}
    team.forEach((a,i)=>{
      place(a,p.x+(i?44:-44),p.y+36,14);
      Object.assign(a,{safe:time+.65,dash:0,shield:0,boost:0,walking:false,cast:-9,attack:-9});
    });
    const visitor=guest();
    if(visitor)place(visitor,C.width/2+105,midY-72,35);
  }
  function ready(){return !!guest()&&(!encounter.locked||encounter.cell.cleared)}
  function prompt(){
    const a=guest();
    return ready()&&dist(p,a)<84?(encounter.locked?"Giải cứu ":"Mời đi cùng · ")+a.name:null;
  }
  function say(a,n){reward={at:time,name:a.name+" · "+lines[a.id][n]}}
  function recruit(){
    if(!prompt()||team.length>=2)return false;
    const a=guest(),hp=Math.max(1,Math.min(3,C.hearts-1));
    Object.assign(a,{hp,max:hp,next:time+.4,q:time+1.5,dodge:0,dash:0,safe:time+1,
      shield:0,boost:0,cast:-9,attack:-9,hit:-9});
    team.push(a);encounter=null;say(a,0);drawMinimap();updateHeroPrompt();
    return true;
  }
  function hurt(a,amount=1){
    if(a.hp<=0||time<a.safe||time<a.shield)return;
    a.hp=Math.max(0,a.hp-amount);a.hit=time;a.safe=time+1.15;
    if(a.hp<=0)say(a,1);
  }
  function shot(s){
    for(const a of team)if(a.hp>0&&time>=a.dash&&dist(a,s)<C.shooter.shotRadius+(time<a.shield?32:a.r)){
      hurt(a,s.damage);return true;
    }
    return false;
  }
  function scorch(o){
    for(const a of team)if(!o.hits.has(a)&&dist(o,a)<o.r+a.r){o.hits.add(a);hurt(a)}
  }
  function danger(a){
    let score=0;
    for(const s of shots){
      const dx=a.x-s.x,dy=a.y-s.y,along=dx*s.dx+dy*s.dy;
      if(along>=-4&&along<.36*(s.speed??C.shooter.shotSpeed)&&Math.abs(dx*s.dy-dy*s.dx)<21)score+=5;
    }
    for(const h of hazards)if((h.active||h.warn<.42)&&inHazard(h,a))score+=6;
    for(const o of arena.objects())if((o.phase==="hot"||o.phase==="warn"&&o.left<.45)&&dist(o,a)<o.r+14)score+=6;
    for(const e of enemies)if(e.hp>0&&!e.spawnWarning){
      if(dist(e,a)<e.r+34)score+=3;
      if(e.state==="warn"||e.state==="roll"||e.state==="lunge"||e.phase==="warn"||e.phase==="dash"){
        const x=a.x-e.x,y=a.y-e.y;
        if(x*e.dx+y*e.dy>0&&Math.abs(x*e.dy-y*e.dx)<e.r+17&&dist(e,a)<155)score+=4;
      }
    }
    return score;
  }
  function evade(a){
    if(time<a.dodge||time<a.shield||!danger(a))return;
    let best=Infinity;
    for(let i=0;i<12;i++){
      const dx=Math.cos(i*Math.PI/6),dy=Math.sin(i*Math.PI/6);
      const dest={x:a.x+dx*66,y:a.y+dy*66};
      if(flightLength({...a,dx,dy},a.r)<66)continue;
      const cost=danger(dest)*1000+danger({x:a.x+dx*33,y:a.y+dy*33})*160+dist(p,dest);
      if(cost<best){best=cost;a.dx=dx;a.dy=dy}
    }
    if(best<Infinity){a.dash=time+.2;a.safe=Math.max(a.safe,time+.24);a.dodge=time+2.9}
  }
  const live=e=>e.hp>0&&!e.spawnWarning;
  const strike=(e,n)=>damageEnemy(e,n,false,true);
  function effect(a,kind,at,r,life){
    const fx={a,kind,x:at.x,y:at.y,x0:a.x,y0:a.y,r,start:time,end:time+life,next:time};
    effects.push(fx);return fx;
  }
  function cast(a,target){
    const s=a.skill,k=s.kind;
    a.q=time+s.cooldown*1.45;a.cast=time;
    const close=(at,r)=>enemies.filter(e=>live(e)&&dist(e,at)<r+e.r);
    if(k==="shield"){a.shield=time+1.7;effect(a,k,a,32,1.7)}
    if(k==="mech"){a.boost=time+3;effect(a,k,a,25,3)}
    if(k==="stealth"){a.safe=time+1.55;effect(a,k,a,72,1.35);a.dodge=0;evade(a)}
    if(k==="rain")effect(a,k,target,77,1.22);
    if(k==="poison"){
      a.hp=Math.min(a.max,a.hp+.5);
      for(let i=0;i<3;i++)effect(a,k,{x:target.x+32*Math.cos(i*tau/3),y:target.y+32*Math.sin(i*tau/3)},39,2.35);
    }
    if(k==="moon")effect(a,k,a,56,3);
    if(k==="summon")for(const side of [-1,1])effect(a,k,{x:a.x+side*24,y:a.y},13,4);
    if(k==="torch")effect(a,k,target,55,2.1);
    if(k==="ice"||k==="flash"){
      const at=k==="ice"?target:a,r=k==="ice"?96:112;
      effect(a,k,at,r,.68);
      for(const e of close(at,r)){
        if(k==="flash")e.stun=Math.max(e.stun||0,e.type==="boss"?.22:.65);
        else{e.slow=Math.max(e.slow||0,1.55);e.slowFactor=Math.min(e.slowFactor||1,.62);strike(e,.45)}
      }
    }
    if(k==="wind"||k==="spear"){
      const dx=Math.sin(a.dir),dy=Math.cos(a.dir),len=Math.min(k==="wind"?112:148,flightLength({...a,dx,dy},a.r));
      effect(a,k,{x:a.x+dx*len,y:a.y+dy*len},18,.38);
      for(const e of close(a,len+12)){
        const x=e.x-a.x,y=e.y-a.y;
        if(x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)<e.r+15){
          if(k==="spear"&&e.type!=="boss")e.stun=.46;
          strike(e,.85);
        }
      }
      if(k==="wind"){a.dx=dx;a.dy=dy;a.dash=time+len/450;a.safe=time+.28}
    }
  }
  function tickEffects(dt){
    for(let i=effects.length-1;i>=0;i--){
      const f=effects[i],a=f.a,k=f.kind;
      if(a.hp<=0){effects.splice(i,1);continue}
      if(["moon","shield","mech"].includes(k)){f.x=a.x;f.y=a.y}
      if(k==="summon"){
        const e=nearestTarget(f.x,f.y);
        if(e){const t=Math.min(1,dt*155/Math.max(1,dist(f,e)));f.x+=(e.x-f.x)*t;f.y+=(e.y-f.y)*t}
      }
      if(time>=f.end){
        if(k==="stealth")for(const e of enemies.slice())if(live(e)&&dist(e,f)<e.r+f.r)strike(e,.9);
        effects.splice(i,1);continue;
      }
      if(time<f.next||!["rain","poison","moon","torch","summon"].includes(k))continue;
      f.next=time+(k==="rain"?.37:.78);
      for(const e of enemies.slice())if(live(e)&&dist(e,f)<e.r+f.r){
        strike(e,k==="poison"?.13:.32);
        if(k==="moon"&&!f.healed){a.hp=Math.min(a.max,a.hp+.5);f.healed=true}
      }
    }
  }
  function tick(dt){
    if(!team.length){effects.length=0;return}
    if(!warning)tickEffects(dt);
    for(const [i,a] of team.entries()){
      if(a.hp<=0)continue;
      const target=warning?null:nearestTarget(a.x,a.y,280);
      if(!warning&&time>=a.dash)evade(a);
      const before={x:a.x,y:a.y};
      if(time<a.dash){
        const step=Math.min(dt,a.dash-time)*(a.skill.kind==="wind"&&time-a.cast<.28?450:330);
        move(a,step*a.dx,step*a.dy,a.r);
      }else{
        const melee=["wind","spear","moon","shield","flash","stealth"].includes(a.skill.kind);
        const chase=target&&dist(a,p)<145&&dist(target,p)<210;
        let goal=chase?target:{x:p.x+(i?46:-46),y:p.y+42};
        if(!chase&&!clearPath(p,goal,pathsFor(a).boxes))goal=p;
        const stop=chase?target.r+(melee?38:119):10;
        if(dist(a,goal)>stop||!clearPath(a,goal,pathsFor(a).boxes)){
          const dest=waypoint(a,goal),d=dist(dest,a)||1,t=Math.min(1,dt*(dist(p,a)>185?220:133)/d);
          move(a,(dest.x-a.x)*t,(dest.y-a.y)*t,a.r);
        }
        const face=target||goal;
        a.dir=Math.atan2(face.x-a.x,face.y-a.y);
        if(target&&dist(a,target)<target.r+(melee?101:198)&&clearPath(a,target,pathsFor(a).boxes)){
          if(time>=a.q)cast(a,target);
          else if(time>=a.next&&time-a.cast>.35){
            a.attack=time;a.next=time+(time<a.boost?.37:.97);
            effect(a,"attack",target,5,.22);strike(target,.42);
          }
        }
      }
      a.walking=dist(a,before)>.01;
      if(!warning){
        for(const e of enemies)if(live(e)&&!e.fall&&!e.stun&&dist(e,a)<e.r+a.r)hurt(a,enemyPower(e));
        for(const h of hazards)if(h.active&&!h.harmless&&!h.wall&&!h.dash&&inHazard(h,a))hurt(a);
      }
    }
    for(let i=team.length-1;i>=0;i--)if(team[i].hp<=0)team.splice(i,1);
  }
  return {team,effects,enter,guest,ready,prompt,recruit,tick,shot,scorch,
    get encounter(){return encounter}};
})();
