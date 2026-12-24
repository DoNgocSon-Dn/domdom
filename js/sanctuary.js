"use strict";

// Shared 16px sprites for the crystal shop and the castle HUD.
const sanctuary=(()=>{
  const sprites={
    hp:["#a33257","#f34b60","#ff9480","M2 3h4v1h1v1h2V4h1V3h4v1h1v1h1v4h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V5h1V4h1z","M2 4h4v1h1v1h2V5h2V4h3v4h-1v2h-2v2H9v1H7v-1H5v-2H3V8H2z","M2 5h4v2H4v2H2z"],
    mana:["#485ad6","#40bfff","#a4faff","M7 0h2v2h2v2h2v2h1v4h-1v2h-2v2H9v2H7v-2H5v-2H3v-2H2V6h1V4h2V2h2z","M7 1h2v2h2v2h1v2h1v2h-3v3H9v2H7v-2H6v-2H4V6h1V4h2z","M7 2h2v3h1v2H9v5H7V8H4V6h2V4h1z"],
    flies:["#ca792a","#ffd453","#fff8c2","M4 3h2v1h1v2h2V4h1V3h2v2h-2v2h1v3h1v3h-2v2H6v-2H4v-3h1V7h1V5H4z","M5 10h6v3H9v1H7v-1H5z","M0 4h3v1h1v1h1v3H1V8H0zM16 4h-3v1h-1v1h-1v3h4V8h1zM6 10h3v2H6z"],
    armor:["#626e9e","#99bcdf","#deefff","M6 1h4v1h3v1h2v6h-2v3h-2v2H9v1H7v-1H5v-2H3V9H1V3h2V2h3z","M6 2h4v1h3v6h-2v2H9v2H7v-2H5V9H3V3h3z","M7 2h1v10H7v-2H5V8H4V4h3z"],
    coin:["#b66a21","#ffbd38","#fff4a1","M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2z","M5 2h6v1h2v8h-2v2H5v-2H3V4h2z","M5 2h6v2H5v3H3V4h2zM7 5h2v6H7z"],
    ore:["#6b638e","#98a4c8","#e4f2fe","M1 9h1V6h2V4h3V2h5v2h2v4h1v4h-3v2H4v-2H1z","M2 9h1V6h2V4h3V3h4v3h1v2H9v3H6v1H3z","M4 7h1V5h2V4h4v1H8v2H6v1H4z"],
    leaf:["#218469","#73d786","#e2ff9c","M1 4h3v1h2v2h2V4h2V2h5v6h-2v2h-2v1H8v4H6v-3H3v-2H1z","M2 5h2v1h2v3h1v2H4V9H2zM8 6h1V4h2V3h4v3h-2v2h-2v2H8z","M9 6h2V4h3v1h-2v2h-2v2H9z"],
    castle:["#996040","#ecaf60","#ffecb0","M0 4h5v3h1V2h4v5h1V4h5v4h-1v7H1V8H0z","M1 5h3v4h3V3h2v6h3V5h3v3h-1v6h-4v-3H6v3H2V8H1z","M0 4h2v2H0zM3 4h2v2H3zM11 4h2v2h-2zM14 4h2v2h-2zM7 1h5v2H7zM7 5h2v3H7z"]
  };
  function icon(id){
    const [a,b,c,...paths]=sprites[id];
    return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+paths.map((d,i)=>'<path fill="'+[a,b,c][i]+'" d="'+d+'"/>').join("")+'</svg>';
  }
  function face(){el("hud-face").src=heroPortraitSource()}
  document.querySelectorAll(".sk-ico").forEach((node,i)=>{
    node.innerHTML=icon(["hp","armor","mana"][i]);
    node.title=["Máu","Giáp","Mana"][i];
  });
  for(const [selector,type] of [[".hud-flock","flies"],[".hud-wallet","coin"],["#hud-ore","ore"],["#hud-leaf","leaf"]]){
    const item=document.querySelector(selector);
    item.insertAdjacentHTML("afterbegin",icon(type));
    if(!item.lastElementChild.matches("b"))item.appendChild(document.createElement("span"));
  }
  // Share the pause artwork while keeping each button's state independent.
  for(const [target,source] of [["play","sk-resume"],["menu-settings","sk-settings"],["menu-sound","sk-mute"]]){
    const sprite=el(source).querySelector("svg").cloneNode(true);
    sprite.classList.add("glow-icon");
    el(target).prepend(sprite);
  }
  face();
  el("hud-jobs").onclick=()=>{if(!room&&mode==="play")castleJobs.journal()};
  const more=el("hud-more"),tools=el("hud-tools");
  function showTools(open){
    tools.hidden=!open;
    more.setAttribute("aria-expanded",String(open));
    if(open)el("hud-full").querySelector("span").textContent=document.fullscreenElement?"Thoát toàn màn hình":"Toàn màn hình";
  }
  more.onclick=()=>showTools(tools.hidden);
  el("hud-full").onclick=()=>{showTools(false);el("full").click()};
  document.addEventListener("pointerdown",e=>{
    if(!tools.hidden&&!tools.contains(e.target)&&e.target!==more)showTools(false);
  });
  window.addEventListener("keydown",e=>{
    if(tools.hidden)return;
    if(e.code==="Escape"){
      e.stopImmediatePropagation();showTools(false);more.focus();
    }else if(!["Tab","Enter","Space","ShiftLeft","ShiftRight"].includes(e.code))showTools(false);
  },true);
  let jobsAt=-1;
  el("hud-help").onclick=()=>{
    showTools(false);
    if(!room&&mode==="play")panel("Phím điều khiển",el("hint").textContent.replaceAll(" · ","\n"),[]);
  };
  function clock(hour,minute,phase){
    if(room)return;
    const set=(node,value)=>{if(node.textContent!==String(value))node.textContent=value};
    if(time<jobsAt||time-jobsAt>.2){
      jobsAt=time;
      const claimed=Object.keys(save.jobs||{}).filter(id=>castleJobs.status(id)==="ready").length;
      const n=claimed+questLog.ready()+Number(save.quest.ready&&save.quest.stage<3);
      set(el("job-count"),n||"");
      el("job-key").hidden=preferences.code("KeyJ")!=="KeyJ";
    }
    set(el("hud-ore").lastElementChild,save.inventory.ore);
    set(el("hud-leaf").lastElementChild,save.inventory.herb);
    set(el("hud-time"),String(hour).padStart(2,"0")+":"+String(minute%60).padStart(2,"0")+" · "+phase+(storageError?" · Chưa lưu được":""));
  }

  // Draw a small night panorama once, then let the browser scale whole pixels.
  function panorama(){
    const canvas=document.createElement("canvas");
    canvas.width=304;canvas.height=62;
    const c=canvas.getContext("2d");
    const sky=c.createRadialGradient(152,28,3,152,28,118);
    sky.addColorStop(0,"#398997");sky.addColorStop(.27,"#224865");sky.addColorStop(.65,"#262f57");sky.addColorStop(1,"#151c35");
    c.fillStyle=sky;c.fillRect(0,0,304,62);
    function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
    for(let i=0;i<120;i++){
      const x=(i*83)%304,y=(i*i*7+i*3)%47;
      rect(i%4?"#6392ac":"#ffedac",x,y,1,1);
    }
    for(const side of [-1,1]){
      c.save();c.translate(152,0);c.scale(side,1);
      for(let x=0;x<152;x++){
        const y=48-x*.13+Math.sin(x*.1)*4+Math.cos(x*.33)*2;
        rect("#355271",x,y,1,36);
        rect("#1c324f",x,53-x*.12+Math.cos(x*.15)*5,1,34);
      }
      for(let i=0;i<19;i++){
        const x=35+i*7,h=6+Math.floor(i*1.2)+i%5;
        for(let y=0;y<h;y++){
          const w=Math.floor(y/5);
          rect("#101f38",x-w,59-h+y,w*2+1,5);
        }
      }
      for(let x=20;x<134;x++){
        const y=31-Math.round(Math.pow((x-20)/22,2));
        rect("#ad8452",x,y,1,1);
        if(x%22===0)rect("#ffe592",x-1,y-1,3,3);
      }
      for(const [x,y] of [[32,17],[62,26],[97,14],[115,34],[18,28]]){
        rect("#ffe0a2",x-2,y,5,1);rect("#fff2bb",x,y-3,1,7);
      }
      for(let i=0;i<90;i++){
        const a=i*Math.PI/90;
        rect("#e4b56a",19*Math.sin(a),23+19*Math.cos(a),1,1);
      }
      for(let x=0;x<12;x++){
        const h=Math.floor(14-x*.74);
        rect("#376abd",x,23-h,1,2*h);
        rect(side<0?"#50cdf4":"#23a5ca",x,23-h,1,h);
        if(x<5)rect(side<0?"#b7fffe":"#65edf4",x,23-h,1,h+Math.floor(h*.55));
        rect("#dbffff",x,23-h,1,1);
        rect("#71e8ff",x,23+h,1,1);
      }
      rect("#ffc567",18,21,3,5);rect("#ffefad",19,19,1,9);
      c.restore();
    }
    rect("#fffacc",151,1,2,7);rect("#fffacc",148,4,8,1);
    rect("#ffffff",148,16,1,7);rect("#ffffff",146,19,5,1);
    return "url("+canvas.toDataURL()+")";
  }
  let sky;
  function show(levels){
    const dlg=el("hub-dialog"),buttons=el("hub-actions").children;
    sky??=panorama();
    dlg.style.setProperty("--sky",sky);
    el("hub-text").innerHTML=icon("coin")+"<b>"+save.coins+" xu</b>"+icon("ore")+"<b>"+save.inventory.ore+"</b>";
    const stats={hp:["Sinh lực",C.hearts,1],mana:["Mana",C.mana.max,20],flies:["Đom đóm",C.count,1]};
    levels.forEach(({key,price,rank},i)=>{
      const [title,value,step]=stats[key],btn=buttons[i];
      btn.className="ritual-option "+key;
      const cost=price?icon("coin")+price+" xu":"Tối đa";
      const need=price>save.coins?"Thiếu "+(price-save.coins)+" xu":price?"Nâng cấp":"Đã hoàn tất";
      const stat=price?value+" → <strong>"+(value+step)+"</strong>":value;
      const armor=key==="hp"?" · Giáp "+(price?p.maxArmor+" → "+(p.maxArmor+1):p.maxArmor):"";
      btn.innerHTML=icon(key)+'<span class="ritual-stat">'+title+'<small>'+stat+armor+'</small></span>'+
        '<span class="ritual-level">'+[1,2,3].map(n=>n<=rank?"<i class=lit></i>":"<i></i>").join("")+'<small>Cấp '+rank+'/3</small></span>'+
        '<span class="ritual-cost"><b>'+cost+'</b><small>'+need+'</small></span>';
    });
    buttons[3].innerHTML=icon("castle")+buttons[3].textContent;
    buttons[4].remove(); // The framed close button and Esc remain available.
    el("hub-foot").innerHTML="<span><kbd>↑ ↓</kbd> Chọn</span><span><kbd>E</kbd> Xác nhận</span><span><kbd>Esc</kbd> Đóng</span>";
  }
  function upgraded(i){
    const btn=el("hub-actions").children[i];
    if(!btn.disabled)btn.focus({preventScroll:true});
    btn.classList.add("raised");
  }
  function station(type,cards,period,finished){
    const buttons=el("hub-actions").children;
    if(type==="jobs"){
      el("hub-avatar").innerHTML=icon("castle");
      questLog.nav(period);
      const list=el("hub-actions");
      list.scrollTop=0;
      if(!cards.length){
        const button=list.querySelector(".dlg-close-opt");
        button.className="job-empty";
        const empty=period||(finished?"done":"castle");
        button.dataset.empty=empty;
        button.textContent=period?"Về nhiệm vụ Lâu đài":"Xem nhiệm vụ hằng ngày";
        button.onclick=()=>questLog.show(period?"castle":"day");
        return;
      }
      list.querySelector(".dlg-close-opt")?.remove();
      const medals={practice:"armor",magic:"mana",hunt:"flies",rooms:"castle",hunter:"flies",elite:"armor",explore:"castle",bosses:"hp",
        campaign:"castle",smith:"ore",librarian:"mana",quest:"castle",gardener:"leaf",walker:"flies",
        west:"flies",east:"mana",royal:"armor",scribe:"coin",armorer:"ore",scout:"leaf",supply:"armor"};
      cards.forEach(({id,title,sub,tag,state,xp,coins,ratio},i)=>{
        const row=buttons[i],name=document.createElement("b"),detail=document.createElement("small"),badge=document.createElement("span");
        row.dataset.job=state;
        name.textContent=(id===save.tracked?"◆ ":"")+title;
        detail.textContent=sub;badge.className="job-progress";badge.textContent=tag;
        row.replaceChildren(name,badge,detail);
        row.insertAdjacentHTML("afterbegin",icon(medals[id]));
        const meter=document.createElement("span"),fill=document.createElement("i");
        meter.className="job-meter";fill.style.width=ratio*100+"%";
        meter.append(fill);badge.append(meter);
        const prize=document.createElement("span"),experience=document.createElement("strong");
        prize.className="job-prize";experience.textContent="+"+xp+" XP";
        prize.append(experience);
        if(coins)prize.append("+"+coins+" xu");
        row.append(prize);
      });
    }else if(type==="roster"){
      el("hub-avatar").innerHTML=icon("flies");
      C.heroes.forEach((hero,i)=>{
        const button=buttons[i],portrait=document.createElement("img");
        portrait.src=heroPortraitSource(hero.id);portrait.alt="";
        const name=document.createElement("span"),move=document.createElement("small");
        name.textContent=hero.name;move.textContent=accountRank.owns(hero.id)?legacy.skillFor(hero).name:accountRank.choice(hero.id)[0];
        name.appendChild(move);button.replaceChildren(portrait,name);
        button.title=hero.description;
        if(hero.id===selectedHero)button.setAttribute("aria-current","true");
      });
    }else if(type==="palace"||type==="archive"){
      el("hub-avatar").innerHTML=icon(type==="palace"?"castle":"leaf");
    }else if(type==="smith"){
      const hints=["Đàn đóm cơ bản","Tầm xa hơn 25% · Bớt 1 đóm","Chặn đạn · Đóm hồi sau 6 giây"];
      hints.forEach((detail,i)=>{
        const button=buttons[i],label=document.createElement("span"),note=document.createElement("small");
        label.textContent=button.textContent;note.textContent=detail;
        label.appendChild(note);button.replaceChildren(label);
        button.insertAdjacentHTML("afterbegin",icon(["flies","mana","armor"][i]));
      });
    }
  }
  return {show,upgraded,clock,face,station};
})();
