"use strict";
// Chỉ tạo đội hình sau khi chọn để không làm lệch seed của các phòng khác.
const encounters=(()=>{
  const titles={spring:"Suối ánh trăng",cache:"Kho xu thất lạc",shrine:"Đền đom đóm"};
  function offers(c){
    const zone=Math.min(3,Math.floor((floor.stage-1)/5));
    const extra=zone*2;
    const available=runPerks.filter(v=>!runBuffs.includes(v));
    const gifts=c.eventGifts??={};
    function gift(rank){
      if(!available.includes(gifts[rank]))gifts[rank]=rollPerk(available.filter(v=>v.rank===rank));
      return gifts[rank];
    }
    const normal=c.event==="spring"?{coins:20,full:true}:c.event==="shrine"?{coins:8,perk:gift(2)}:{coins:34};
    const high=gift(3)||gift(4);
    return [
      {name:"Dễ",counts:[6+extra],elites:[0],coins:12,heal:1,icon:"potion"},
      {name:"Vừa",counts:[10+extra],elites:[1+Math.floor(zone/2)],icon:c.event==="spring"?"bun":"purse",...normal},
      {name:"Khó",counts:[10+extra,12+extra],elites:[1+Math.floor(zone/2),2+Math.floor(zone/2)],coins:36,perk:high}
    ];
  }
  function describe(o){
    const gain=o.coins*(runNight?1.5:1);
    const bonus=o.full?"Đầy máu":o.heal?"1 tim":o.perk?relicRanks[o.perk.rank]+" · "+o.perk.name:"";
    return gain+" xu"+(bonus?" + "+bonus:"");
  }
  function begin(c,o){
    if(cellOf(room)!==c||!c.cleared||c.claimed||c.challenge||mode!=="dialog")return;
    let state=(floor.seed^Math.imul(c.id+1,7919))>>>0;
    function pick(pool){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return pool[Math.floor(state/4294967296*pool.length)];
    }
    prepareSectors(c,pick);
    const types=floor.street?streetRoles.slice(0,5):floor.tet?C.tetFoes:C.biomeFoes[floor.biome];
    const extras=types.filter(t=>t!=="golem"&&t!=="shooter"&&t!=="frog");
    c.waves=o.counts.map(n=>Array.from({length:n},(_,i)=>types[i]||pick(i%4?extras:types)));
    c.challenge=o;c.cleared=false;doorOpen=false;doorLift=0;wave=-1;
    closePanel();nextWave();drawMinimap();
  }
  function notify(name){
    reward={name,at:time};syncSkBars();updateHeroPrompt();drawMinimap();beep(0,false,C.pickup.chime);
  }
  function claim(c){
    const perk=c.pendingGift;
    if(!perk||!c.cleared||c.claimed)return;
    if(runBuffs.includes(perk)){
      c.pendingGift=null;c.claimed=true;earnCoins(12);notify("Trùng nâng cấp · +"+(runNight?18:12)+" xu");return;
    }
    offerPerk(perk,()=>{c.pendingGift=null;c.claimed=true;notify(perk.name)});
  }
  function cleared(c){
    const o=c.challenge;
    if(!o||!c.cleared||c.claimed)return;
    c.challenge=null;
    earnCoins(o.coins);
    p.hp=o.full?C.hearts:Math.min(C.hearts,p.hp+(o.heal||0));
    if(o.perk&&runBuffs.length>=perkLimit){
      c.pendingGift=o.perk;
      notify("+"+o.coins*(runNight?1.5:1)+" xu · E ở giữa phòng để đổi nâng cấp");return;
    }
    if(o.perk)grantPerk(o.perk);
    c.claimed=true;notify("Thắng · "+describe(o));
  }
  function open(c){
    if(c.claimed||!c.cleared||c.challenge)return;
    if(c.pendingGift){claim(c);return}
    const list=offers(c);
    const rows=list.map(o=>{
      const sum=arr=>arr.reduce((a,b)=>a+b,0);
      const info=o.counts.length+" đợt · "+sum(o.counts)+" quái · "+sum(o.elites)+" tinh anh";
      return [o.name+" · "+info+"\n"+describe(o),()=>begin(c,o)];
    });
    panel("Kỳ ngộ · "+titles[c.event],"Cửa sẽ khóa khi bạn chọn. Hạ hết quái để nhận thưởng.",rows,
      {sub:"Chỉ chọn một lần · Esc để rời đi",icon:"✦",station:"encounter"});
    el("hub-avatar").replaceChildren(itemSprite(({spring:"potion",cache:"purse",shrine:"perk1"})[c.event]).cloneNode());
    const buttons=el("hub-actions").children;
    list.forEach((o,i)=>{
      const b=buttons[i];
      const icon=o.perk?perkSprite(o.perk):itemSprite(o.icon);
      const [name,gain]=b.textContent.split("\n");
      const text=document.createElement("span"),value=document.createElement("strong");
      text.textContent=name;value.textContent=gain;text.append(value);
      b.replaceChildren(icon.cloneNode(),text);
      if(o.perk)b.title=o.perk.desc||o.perk.name;
    });
  }
  return {offers,open,cleared};
})();
