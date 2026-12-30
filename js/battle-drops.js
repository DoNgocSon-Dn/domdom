"use strict";
// Đồ tiếp tế thuộc phòng hiện tại. Trang bị đã rơi vẫn ở trong cell.loot khi quay lại.
const battleDrops=(()=>{
  const supply=[],icons={potion:"♥",plate:"⛨",bun:"✦",purse:"$",ore:"◆"};
  function enter(){supply.length=0}
  function odds(e){
    if(e.isClone||e.type==="boss")return 0;
    if(e.type==="mini")return .6;
    return e.elite==="mutant"?.25:e.elite?.12:.01;
  }
  function roll(e){
    const c=cellOf(room);
    if(!c||e.isClone||e.type==="boss"||c.cleared)return;
    const mini=e.type==="mini";
    // Tối đa một món ngẫu nhiên mỗi phòng, hai món mỗi tầng. Trùm phụ có lượt riêng.
    if((mini||(!c.randomRelic&&(floor.randomRelics||0)<2))&&Math.random()<odds(e)){
      const item=relicBag.randomItem(mini?2:0,c.loot?.map(o=>o.item));
      if(item){
        relicBag.drop(c,item,e);
        if(!mini){c.randomRelic=true;floor.randomRelics=(floor.randomRelics||0)+1}
      }
    }
    if(!mini&&(supply.length>=4||Math.random()>=(e.elite?.24:.045)))return;
    const n=Math.random();
    let kind=n<.36?"plate":n<.55?"potion":n<.68?"bun":n<.74?"ore":"purse";
    if(mini)kind=p.hp<C.hearts?"bun":"plate";
    if(kind==="ore"&&floor.oreFound)kind="purse";
    if(kind==="ore")floor.oreFound=true;
    supply.push({kind,x:e.x,y:e.y});
  }
  function take(o){
    switch(o.kind){
      case "plate":
        if(p.armor>=p.maxArmor)return false;
        p.armor=Math.min(p.maxArmor,p.armor+2);break;
      case "potion":
        if(p.hp>=C.hearts)return false;
        p.hp++;break;
      case "bun":
        if(p.hp>=C.hearts&&mana>=C.mana.max)return false;
        p.hp=Math.min(C.hearts,p.hp+1);setMana(mana+12);break;
      case "purse":earnCoins(4);break;
      case "ore":save.inventory.ore++;persist();break;
    }
    globalThis.itemVfx?.emit(o.kind,p,true);
    syncSkBars();
    if(!reward||time-reward.at>.5)reward={name:({plate:"Mảnh giáp",potion:"Bình hồi máu",bun:"Bánh hồi phục",purse:"Túi xu",ore:"+1 quặng"})[o.kind],at:time};
    return true;
  }
  function tick(dt){
    if(!room)return;
    for(let i=supply.length-1;i>=0;i--){
      const o=supply[i];
      if(dist(p,o)<28&&take(o))supply.splice(i,1);
    }
    if(!doorOpen)return;
    for(const o of coinDrops){
      const k=Math.min(1,dt*850/Math.max(1,dist(p,o)));
      o.x+=(p.x-o.x)*k;o.y+=(p.y-o.y)*k;
    }
  }
  function collectRemainder(){
    for(const o of coinDrops)earnCoins(o.value);
    coinDrops.length=0;
    for(const o of supply)if(o.kind==="purse"||o.kind==="ore")take(o);
    supply.length=0;
  }
  function draw(ctx){
    ctx.save();ctx.font="bold 17px sans-serif";ctx.textAlign="center";
    for(const o of supply){
      const art=itemSprite(o.kind);
      if(art.naturalWidth){ctx.drawImage(art,o.x-16,o.y-24,32,32);continue}
      ctx.fillStyle="#221f32";ctx.fillRect(o.x-11,o.y-20,22,23);
      ctx.fillStyle="#ffe49d";ctx.fillText(icons[o.kind],o.x,o.y-3);
    }
    ctx.restore();
  }
  return {roll,odds,tick,supply,enter,collectRemainder,draw};
})();
