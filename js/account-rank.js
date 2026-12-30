"use strict";
// Một mốc cho mỗi tướng chưa có. Tướng từ bản lưu cũ giữ nguyên quyền sử dụng.
const accountRank=(()=>{
  const order=["den","suong","gio","lua","ninja","cung"];
  const prices={kysu:100,kim:150,hon:200,nguyet:250};
  function roster(){return order.filter(id=>id!=="den"&&!save.veterans?.includes(id))}
  function progress(){
    const queue=roster();
    let xp=save.accountXP||0,level=1;
    while(level<=queue.length&&xp>=60+20*level){
      xp-=60+20*level;
      level++;
    }
    const next=C.heroes.find(h=>h.id===queue[level-1]);
    return {level,next,xp:next?xp:0,need:next?60+20*level:0};
  }
  function required(id){
    const i=roster().indexOf(id);
    return i===-1?1:i+2;
  }
  function owns(id){
    if(save.veterans?.includes(id)||save.purchased?.includes(id))return true;
    return order.includes(id)&&required(id)<=progress().level;
  }
  function label(){
    const {level,xp,need}=progress();
    return "Cấp "+level+" · "+(need?xp+"/"+need+" XP":"Tối đa");
  }
  function draw(){
    const {next,level,xp,need}=progress();
    el("hero-progress").textContent=el("pause-level").textContent=label();
    el("pause-xp").style.width=(need?100*xp/need:100)+"%";
    el("pause-bonus").textContent=next?"Cấp "+(level+1)+" mở "+next.name:"Đã nhận đủ tướng theo cấp";
  }
  function award(e){
    if(!room||e.isClone||e.xpGiven)return;
    e.xpGiven=true;
    const changed=typeof questLog!=="undefined"&&questLog.advance(["kill",e.type==="boss"?"boss":e.elite?"elite":"normal"]);
    if(!progress().next){if(changed)persist();return}
    gain(e.type==="boss"?80:e.type==="mini"?35:e.elite?15:5);
    persist();
  }
  function gain(amount){
    const {level,next}=progress();
    save.accountXP=(save.accountXP||0)+amount;
    if(progress().level>level){
      reward={name:"✦ Cấp "+(level+1)+" · Đã nhận "+next.name,at:time};
      const toast=el("rank-up");
      toast.querySelector("img").src=heroPortraitSource(next.id);
      toast.querySelector("span").textContent=reward.name;
      toast.hidden=false;
      clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3500);
    }
    draw();
  }
  let timer;
  function offer(id){
    const h=C.heroes.find(hero=>hero.id===id),cost=prices[id];
    if(!h||!cost||room||owns(id))return;
    const buy=()=>{
      if(room||mode!=="dialog"||owns(id)||save.coins<cost)return;
      save.coins-=cost;(save.purchased??=[]).push(id);
      persist();
      if(storageError){
        save.purchased.pop();save.coins+=cost;
        panel("Chưa thể lưu","Không trừ xu. Hãy kiểm tra bộ nhớ trình duyệt.",[]);return;
      }
      draw();
      panel("Đã chiêu mộ",h.name+" đã gia nhập đội. Còn "+save.coins+" xu.",[
        ["Dùng ngay",()=>{closePanel();selectHero(id);save.hero=id;persist()}],
        ["Danh sách tướng",()=>stationMenu("roster")]
      ],{portrait:id,typewrite:false});
    };
    panel(h.name,h.description+"\nGiá "+cost+" xu · Bạn có "+save.coins+" xu.",[
      save.coins>=cost?["Xác nhận mua · "+cost+" xu",buy]:["Còn thiếu "+(cost-save.coins)+" xu",null],
      ["Quay lại",()=>stationMenu("roster")]
    ],{portrait:id,typewrite:false,sub:"Chiêu mộ anh hùng"});
  }
  function choice(id){
    if(owns(id))return ["Chọn anh hùng này",()=>{closePanel();selectHero(id);save.hero=id;persist()}];
    return prices[id]?["Mua · "+prices[id]+" xu",()=>offer(id)]:["Mở ở cấp "+required(id),null];
  }
  return {award,gain,draw,progress,required,owns,label,choice};
})();