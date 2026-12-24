"use strict";
// Ngày và tuần theo lịch địa phương. Chỉ giữ tiến độ của kỳ hiện tại.
const questLog=(()=>{
  const tabs={castle:"Lâu đài",day:"Hằng ngày",week:"Hằng tuần"};
  const tasks=[
    ["practice","day","dummy",6,"Khởi động","Đánh trúng hình nộm ở sân tập 6 lần.",15,8],
    ["magic","day","cast",3,"Thắp sáng","Dùng kỹ năng anh hùng 3 lần.",15,8],
    ["hunt","day","kill",20,"Dẹp đường","Hạ 20 quái trong hầm.",25,12],
    ["rooms","day","clear",3,"Mở lối","Dọn sạch 3 phòng chiến đấu.",25,15],
    ["hunter","week","kill",150,"Tuần tra hầm ngục","Hạ 150 quái trong hầm.",55,35],
    ["elite","week","elite",10,"Săn tinh anh","Hạ 10 quái tinh anh.",60,40],
    ["explore","week","clear",15,"Đi sâu vào hầm","Dọn sạch 15 phòng chiến đấu.",65,45],
    ["bosses","week","boss",3,"Thử thách thủ lĩnh","Hạ 3 trùm trong hầm.",80,60]
  ].map(([id,period,event,max,title,goal,xp,coins])=>({id,period,event,max,title,goal,xp,coins}));
  const find=id=>tasks.find(t=>t.id===id);
  function dateKey(d){return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-")}
  function periods(now=Date.now()){
    const d=new Date(now),day=dateKey(d);
    d.setDate(d.getDate()-(d.getDay()+6)%7);
    return {day,week:dateKey(d)};
  }
  function normalize(raw,now){
    const s={...periods(now),values:{}};
    for(const t of tasks){
      const v=raw?.values?.[t.id];
      if(raw?.[t.period]===s[t.period]&&Number.isInteger(v)&&v>=-1&&v<=t.max)s.values[t.id]=v;
    }
    return s;
  }
  let nextCheck=0,previousSave;
  function sync(now=Date.now()){
    if(previousSave===save&&now<nextCheck&&now>=nextCheck-1000)return false;
    previousSave=save;nextCheck=now+1000-now%1000;
    const keys=periods(now),old=save.calendar;
    if(old&&old.day===keys.day&&old.week===keys.week)return false;
    save.calendar=normalize(old,now);
    return !!old;
  }
  function value(t){return save.calendar.values[t.id]??0}
  function state(t){return value(t)===-1?"paid":value(t)>=t.max?"ready":"active"}
  function advance(events){
    sync();
    let changed=false;
    for(const t of tasks){
      if(events.includes(t.event)&&state(t)==="active"){
        save.calendar.values[t.id]=value(t)+1;
        changed=true;
      }
    }
    return changed;
  }
  function note(...events){if(advance(events))persist()}
  function ready(period){
    sync();
    return tasks.filter(t=>(!period||period===t.period)&&state(t)==="ready").length;
  }
  function unpin(id){if(save.tracked===id)delete save.tracked}
  function pinRow(id,refresh){
    return [save.tracked===id?"Bỏ theo dõi":"Theo dõi trên màn hình",()=>{
      if(save.tracked===id)unpin(id);else save.tracked=id;
      persist();
      if(save.tracked===id)closePanel();else refresh();
    }];
  }
  function claim(t,key){
    sync();
    if(key!==save.calendar[t.period]||state(t)!=="ready")return false;
    save.calendar.values[t.id]=-1;unpin(t.id);
    save.coins+=t.coins;accountRank.gain(t.xp);
    persist();return true;
  }
  const loot=t=>"+"+t.xp+" XP · +"+t.coins+" xu";
  function detail(t){
    sync();
    const key=save.calendar[t.period],s=state(t);
    const rows=[["Trở về bảng",()=>show(t.period)]];
    if(s!=="paid")rows.unshift(pinRow(t.id,()=>detail(t)));
    if(s==="ready")rows.unshift(["Nhận "+loot(t),()=>{
      claim(t,key);show(t.period);
    }]);
    const count=s==="paid"?"Đã nhận thưởng":value(t)+"/"+t.max;
    panel(t.title,t.goal+"\n"+loot(t),rows,{station:"jobs-detail",sub:tabs[t.period]+" · "+count,icon:"✦"});
    dialog.period=t.period;
  }
  function show(period){
    if(period==="castle")return castleJobs.journal();
    sync();
    const cards=tasks.filter(t=>t.period===period&&state(t)!=="paid").map(t=>{
      const s=state(t);
      return {id:t.id,title:t.title,sub:t.goal,xp:t.xp,coins:t.coins,ratio:value(t)/t.max,state:s,
        tag:s==="ready"?"Nhận thưởng":value(t)+"/"+t.max,
        action:()=>detail(t)};
    });
    const sub=(period==="day"?"Làm mới lúc 0 giờ mỗi ngày":"Làm mới lúc 0 giờ thứ Hai")+" · "+accountRank.label();
    panel("Bảng nhiệm vụ","",cards.map(c=>[c.title,c.action]),{station:"jobs",cards,sub,period});
  }
  function nav(period="castle"){
    const box=el("hub-text");
    box.replaceChildren();
    Object.entries(tabs).forEach(([key,name],i)=>{
      const b=document.createElement("button");
      const count=key==="castle"?Object.keys(save.jobs||{}).filter(k=>castleJobs.status(k)==="ready").length+Number(save.quest.ready):ready(key);
      const keycap=document.createElement("kbd");
      keycap.textContent=i+1;
      b.type="button";b.append(keycap,name+(count?" ("+count+")":""));
      b.setAttribute("aria-pressed",String(key===period));
      b.onclick=()=>show(key);box.append(b);
    });
    dialog.jobTab=period;
  }
  function target(id){
    const t=find(id);
    if(t&&state(t)!=="paid")return [t.title,t.goal,value(t),t.max];
    if(id==="campaign"){
      const q=save.quest;
      if(q.stage<3)return ["Hành trình",castleJobs.campaign[q.stage][1],q.stage===2?q.biomes.length:Number(q.ready),q.stage===2?4:1];
    }
    if(Object.hasOwn(castleJobs.entries,id)&&["active","ready"].includes(castleJobs.status(id))){
      const [title,,max,,,goal]=castleJobs.entries[id];
      return [title,goal,save.jobs[id],max];
    }
  }
  let lastUpdate=-1,lastText="";
  function tick(now){
    if(Math.abs(now-lastUpdate)<150)return;
    lastUpdate=now;
    if(sync(now)&&mode==="dialog"&&(dialog?.jobTab||dialog?.period))show(dialog.jobTab||dialog.period);
    const box=el("quest-track"),item=mode==="play"&&save.tracked&&target(save.tracked);
    box.hidden=!item;
    if(!item)return;
    const [name,goal,n,max]=item,text=item.join("|")+room;
    if(text===lastText)return;
    lastText=text;
    box.querySelector("b").textContent=name;
    box.querySelector("span").textContent=n+"/"+max;
    box.querySelector("small").textContent=n>=max?(room?"Về sảnh để nhận thưởng":"Hoàn thành · Nhận thưởng"):goal;
    box.querySelector("i").style.width=100*n/max+"%";
    box.classList.toggle("complete",n>=max);
  }
  return {tasks,normalize,periods,advance,note,ready,pinRow,unpin,claim,show,nav,tick};
})();