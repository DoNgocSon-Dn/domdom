"use strict";
const relicBag=(()=>{
  let slots=[],active=0;
  const hud=el("relic-hud"),book=el("relic-book"),grid=el("relic-grid");
  const ready=el("relic-ready");
  const costLabel=item=>item.manaCost+" mana";
  const stats=item=>costLabel(item)+" · Hồi "+String(+relicCombat.cooldown(item,slots.includes(item)?forge.link(slots):null).toFixed(2)).replace(".",",")+" giây";
  function updateStatus(){
    const item=slots[active];
    if(!item)return;
    const low=mana<item.manaCost;
    const tenths=Math.ceil(Math.max(0,item.ready-time)*10);
    const text=low?"Thiếu mana":tenths?(tenths/10).toFixed(1).replace(".",",")+" s":item.group==="Lồng đèn"?"Đánh thường":"Sẵn sàng";
    if(ready.textContent===text)return;
    ready.textContent=text;
    ready.classList.toggle("low-mana",low);
  }
  function icon(item){
    const img=new Image();img.src=item.url;img.alt="";return img;
  }
  function openForge(){
    if(!room||!doorOpen||!slots.length)return;
    forge.open(slots,active,k=>{if(k!==undefined)active=k;update()});
  }
  function update(){
    hud.hidden=!slots.length;
    if(!slots.length)return;
    updateStatus();
    for(const [k,b] of [...hud.querySelectorAll(".relic-slot")].entries()){
      const item=slots[k];
      b.classList.toggle("active",active===k);
      b.disabled=!item;b.style.setProperty("--rarity",item?relicColors[item.rank]:"#8e9db1");
      b.title=item?forge.title(item)+" · "+stats(item)+" · "+forge.preview(item):"Ô trống";
      b.setAttribute("aria-label",b.title);
      b.replaceChildren(item?icon(item):"+");
    }
    el("relic-name").textContent=forge.title(slots[active]);
    el("relic-name").style.color=relicColors[slots[active].rank];
    el("relic-cost").textContent=costLabel(slots[active]);
  }
  function reset(inRun){
    relicCombat.reset();active=0;
    forge.reset(inRun);
    slots=inRun?[relics[floor.biome-1]]:[];
    update();
  }
  function select(k){
    if(mode!=="play"||!room||!slots[k])return;
    active=k;update();announce(slots[k]);
  }
  function swap(){
    if(slots.length===2)select(1-active);
    else reward={name:"Nhặt thêm một món để đổi",at:time};
  }
  function lantern(){
    const item=slots[active];
    if(!room||item?.group!=="Lồng đèn")return null;
    const age=time-(item.litAt??-10),pulse=Math.max(0,1-age/.58);
    const t=arena.reduced?0:time;
    return {item,x:p.x+(p.x>C.width-72?-1:1)*(44+3*Math.sin(t*2)),y:p.y-10,
      h:42+3*Math.sin(t*3.6)+(arena.reduced?0:pulse*10),pulse};
  }
  function lightSkill(){
    const lamp=lantern();
    if(lamp)relicCombat.lightSkill(lamp);
  }
  function announce(item){
    if(item.group==="Lồng đèn"){
      item.litAt=time;
      reward={name:item.name+" · Đánh thường để kích hoạt",at:time};
    }else reward={name:item.name,at:time};
  }
  function attack(){
    const item=slots[active];
    if(!p.shieldT&&item&&time>=item.ready&&mana>=item.manaCost)relicCombat.cast(item,forge.link(slots));
  }
  function tick(dt){
    if(!room||!slots.length)return;
    if(triggers.size&&!(time<p.stunnedUntil))attack();
    relicCombat.tick(dt);
    updateStatus();
  }
  function randomItem(minRank=0,exclude=[]){
    const pool=relics.filter(v=>v.rank>=minRank&&v.rank<4&&!slots.includes(v)&&!exclude.includes(v));
    const weight=i=>[6,5,3+floor.stage*.15,1+floor.stage*.17][i.rank];
    let roll=Math.random()*pool.reduce((n,v)=>n+weight(v),0);
    return pool.find(v=>(roll-=weight(v))<=0)||pool[0];
  }
  function drop(c,item,origin){
    c.loot??=[];
    // A swap may drop another relic in the same room. Leave space for the
    // labels and avoid the portal, the chest and the collision boxes.
    const spots=[];
    for(const y of [192,464,124,390])for(const x of [328,632,184,776,480]){
      if(x===480&&y<460)continue;
      if(c.pillars?.some(([a,b,w,h])=>x>a-26&&x<a+w+26&&y>b-26&&y<b+h+26))continue;
      spots.push({x,y});
    }
    if(origin)spots.sort((a,b)=>dist(a,origin)-dist(b,origin));
    const free=spots.find(q=>c.loot.every(o=>dist(q,o)>76));
    c.loot.push({...(free||{x:480,y:192}),item});
  }
  function nearby(){
    let best,range=59;
    for(const o of cellOf(room)?.loot||[]){
      const d=dist(o,p);
      if(d<range){best=o;range=d}
    }
    return best;
  }
  function shopItem(c){
    const item=c.stock??=shopRoll(relics.filter(v=>v.rank<4&&!slots.includes(v)),true);
    return {item,price:shopPrice(item.rank,"gear")};
  }
  function inspectShop(c){
    const {item,price}=shopItem(c);
    if(!c.bought)inspect(item,c,null,price);
  }
  function inspect(item,c,loot,price=0){
    const rows=[],owned=slots.includes(item);
    const equip=k=>{
      if(c!==cellOf(room)||coins<price||slots.includes(item)||(!loot&&c.bought))return;
      if(loot)c.loot.splice(c.loot.indexOf(loot),1);
      else{c.bought=true;spentCoins+=price;coins-=price}
      if(slots[k])drop(c,slots[k]);
      slots[k]=item;active=k;update();closePanel();
      globalThis.itemVfx?.emit(item.id,p,true,item.color);
      announce(item);beep(0,false,C.pickup.chime);
    };
    if(owned)rows.push(["Đang mang món này",null]);
    else if(price>coins)rows.push(["Thiếu "+(price-coins)+" xu",null]);
    else if(slots.length<2)rows.push([price?"Mua và trang bị":"Nhặt và trang bị",()=>equip(slots.length)]);
    else slots.forEach((old,k)=>rows.push(["Thay "+old.name,()=>equip(k)]));
    const color=relicColors[item.rank];
    panel(forge.title(item),(item.group==="Lồng đèn"?"Tự kích hoạt khi đánh thường. Q vẫn là chiêu của tướng. ":"")+item.desc+" "+forge.preview(item)+(slots.length===2&&!owned?" Món thay ra sẽ nằm lại ở phòng này.":""),rows,
      {sub:relicRanks[item.rank]+" · "+stats(item)+(price?" · "+price+" xu":""),color});
    el("hub-avatar").replaceChildren(icon(item));
    el("hub-avatar").firstChild.className="relic-icon";
  }
  function inspectLoot(o){inspect(o.item,cellOf(room),o)}
  function preview(item){
    const info=el("relic-info");
    info.style.setProperty("--rarity",relicColors[item.rank]);
    info.querySelector("figure").replaceChildren(icon(item));
    info.querySelector("small").textContent=item.group+" · "+relicRanks[item.rank];
    info.querySelector("h3").textContent=forge.title(item);
    const owned=slots.includes(item),link=owned&&forge.link(slots);
    info.querySelector("p").textContent=item.desc+(owned?" "+forge.preview(item):"")+
      (link?" "+link.name+" · "+link.desc+".":"");
    const button=el("relic-forge");
    button.hidden=!owned;
    button.disabled=!doorOpen;
    button.textContent=doorOpen?"⚒ Rèn và hợp nhất":"Rèn sau khi dọn phòng";
    button.onclick=()=>{if(!doorOpen)return;book.close();mode="play";select(slots.indexOf(item));openForge()};
    const origin=item.rank===4?"Trùm vùng "+["Lá Thu","Tuyết","Bướm Đêm","Nấm Mưa"][relics.indexOf(item)-20]:"Rương hoặc cửa hàng";
    info.querySelector("strong").textContent=stats(item);
    info.querySelector(".relic-origin").textContent=origin;
    for(const [j,button] of [...grid.children].entries())button.setAttribute("aria-pressed",String(relics[j]===item));
  }
  function openBook(){
    if(mode!=="play")return;
    clearInput();mode="relics";book.showModal();
    const item=slots[active]||relics[0];
    grid.children[relics.indexOf(item)].focus();preview(item);
  }
  for(const item of relics){
    item.url??=item.art.toDataURL();
    const b=document.createElement("button");
    b.type="button";b.title=item.name+" · "+stats(item);b.setAttribute("aria-label",b.title);
    b.style.setProperty("--rarity",relicColors[item.rank]);
    const name=document.createElement("span");name.textContent=item.name;
    const cost=document.createElement("small");cost.className="mana-cost";cost.textContent=item.manaCost;
    b.append(icon(item),name,cost);b.onclick=b.onfocus=()=>preview(item);grid.appendChild(b);
  }
  book.addEventListener("close",()=>{if(mode==="relics"){mode="play";updateHeroPrompt()}});
  book.addEventListener("keydown",e=>{
    if(e.code==="KeyB"||e.code==="KeyI"){
      e.preventDefault();e.stopPropagation();if(!e.repeat)book.close();
    }
    const offset=({ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4})[e.code];
    if(offset){e.preventDefault();const index=[...grid.children].indexOf(document.activeElement);
      grid.children[(index+offset+relics.length)%relics.length].focus()}
  });
  el("relic-close").onclick=()=>book.close();
  el("relic-open").onclick=openBook;
  hud.querySelectorAll(".relic-slot").forEach((b,k)=>b.onclick=()=>select(k));
  return {lantern,lightSkill,reset,attack,tick,swap,drop,nearby,shopItem,inspectShop,openForge,inspectLoot,openBook,randomItem,updateStatus};
})();
