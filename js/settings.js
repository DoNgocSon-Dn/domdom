"use strict";
// Tách cấu hình thiết bị khỏi tiến độ nhân vật.
const preferences=(()=>{
  const storeKey="hdd_settings",box=el("prefs"),body=el("prefs-body"),status=el("prefs-note");
  const defaults={master:100,music:0,sfx:100,mute:false,quality:"Cao",shadow:true,light:100,fps:0,
    sensitivity:100,aim:true,shake:true,numbers:true,fx:100,hud:100,hall:72,cave:110};
  const groups={
    "Âm thanh":[["master","Âm lượng tổng",0,100],["music","Nhạc nền",0,100],["sfx","Hiệu ứng âm thanh",0,100],["mute","Tắt mọi âm thanh"]],
    "Đồ họa":[["quality","Chất lượng",["Thấp","Trung bình","Cao","Ultra"]],["shadow","Bóng đổ"],["light","Độ sáng",60,135],["fps","Giới hạn FPS",[0,30,60,90,120]]],
    "Điều khiển":[["aim","Tự ngắm đom đóm"],["sensitivity","Độ nhạy cuộn chuột",25,200]],
    "Chiến đấu":[["shake","Rung màn hình"],["numbers","Số sát thương"],["fx","Ánh sáng chiêu",20,125]],
    "Hiển thị":[["hall","Khoảng cách camera sảnh",58,125],["cave","Khoảng cách camera hầm",58,125],["hud","Kích thước HUD",80,140]],
    "Dữ liệu":[]
  };
  const actions={KeyW:"Lên",KeyS:"Xuống",KeyA:"Trái",KeyD:"Phải",KeyQ:"Chiêu",KeyE:"Tương tác",Space:"Đánh",ShiftLeft:"Lướt",KeyH:"Thảo dược",KeyB:"Trang bị"};
  const original=()=>Object.fromEntries(Object.keys(actions).map(k=>[k,k]));
  const config={...defaults,keys:original()};
  const validKey=k=>/^(Key[A-Z]|Space|ShiftLeft)$/.test(k)&&!["KeyF","KeyP","KeyR","KeyI"].includes(k);
  try{
    const data=JSON.parse(localStorage.getItem(storeKey)||"{}");
    for(const [id,,a,b] of Object.values(groups).flat()){
      const v=data[id];
      if(Array.isArray(a)?a.includes(v):a===undefined?typeof v==="boolean":Number.isInteger(v)&&v>=a&&v<=b)config[id]=v;
    }
    const codes=Object.keys(actions).map(id=>data.keys?.[id]);
    if(codes.every(validKey)&&new Set(codes).size===codes.length)config.keys=Object.fromEntries(Object.keys(actions).map((k,i)=>[k,codes[i]]));
  }catch{}
  window.hddPrefs=config;
  let current="Âm thanh",binding=null;
  function resizeHud(){
    // Scale from the usable viewport, then apply the player's preference.
    const base=Math.min(2,Math.max(1,Math.min(innerWidth/1260,innerHeight/680)));
    const size=Math.min(base*config.hud/100,innerWidth/880);
    document.querySelector("main").style.setProperty("--hud-size",size);
  }
  window.addEventListener("resize",resizeHud);
  function apply(key,write=true){
    skMuted=config.mute;
    el("menu-sound").classList.toggle("muted",skMuted);
    el("menu-sound").title=skMuted?"Bật âm thanh":"Tắt âm thanh";
    el("menu-sound").setAttribute("aria-label",el("menu-sound").title);
    el("sk-mute").classList.toggle("muted",skMuted);
    el("sk-mute").setAttribute("aria-label",el("menu-sound").title);
    el("sk-mute").title=el("menu-sound").title;
    el("sk-mute").querySelector("span").textContent=skMuted?"Bật âm":"Tắt âm";
    resizeHud();
    window.applyViewPrefs?.(key);
    mixSound(config,write);
    if(write){
      try{localStorage.setItem(storeKey,JSON.stringify(config));status.textContent="Đã lưu trên máy"}
      catch{status.textContent="Không lưu được trên máy"}
    }
  }
  function button(label,fn,parent=body){
    const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;parent.append(b);return b;
  }
  function note(s){const p=document.createElement("p");p.textContent=s;body.append(p)}
  const keyName=k=>k==="ShiftLeft"?"Shift":k.replace(/^Key/,"");
  function redraw(){
    binding=null;body.replaceChildren();
    box.querySelector('.prefs-grid').scrollTop=0;
    for(const b of el("prefs-nav").children)b.setAttribute("aria-pressed",b.textContent===current);
    const descriptions={
      "Thấp":"Ưu tiên FPS · Ít hạt sáng, tắt ánh sáng động của đóm bay.",
      "Trung bình":"Bóng 1K · Hạt vừa phải, tối đa 2 đóm chiếu sáng.",
      "Cao":"Bóng 2K · Vệt sáng rõ, tối đa 4 đóm chiếu sáng.",
      "Ultra":"Bóng tới 4K · Quầng sáng mềm, nhiều hạt, tối đa 6 đóm chiếu sáng."
    };
    for(const [id,title,a,b] of groups[current]){
      const row=document.createElement("label"),name=document.createElement("span");
      name.textContent=title;row.append(name);body.append(row);
      const input=document.createElement(Array.isArray(a)?"select":"input");
      input.id="pref-"+id;row.append(input);
      if(Array.isArray(a)){
        for(const v of a)input.add(new Option(v||"Không giới hạn",v));
        input.value=config[id];
      }else if(a===undefined){input.type="checkbox";input.checked=config[id]}
      else{
        input.type="range";input.min=a;input.max=b;input.value=config[id];
        const output=document.createElement("output");output.htmlFor.add(input.id);output.value=config[id]+"%";row.append(output);
      }
      const syncRange=()=>{
        input.style.setProperty("--fill",100*(input.value-a)/(b-a)+"%");
        row.lastChild.value=input.value+"%";
      };
      if(input.type==="range")syncRange();
      input.oninput=()=>{
        config[id]=input.type==="checkbox"?input.checked:id==="quality"?input.value:Number(input.value);
        if(input.type==="range")syncRange();
        apply(id);
        if(id==="quality")body.querySelector("p").textContent=descriptions[config.quality];
      };
    }
    if(current==="Đồ họa")note(descriptions[config.quality]);
    if(current==="Điều khiển"){
      const grid=document.createElement("div");grid.className="keypad";body.append(grid);
      for(const [id,title] of Object.entries(actions)){
        const b=button(title,()=>{redraw();binding=id;const target=el("bind-"+id);target.focus();target.lastChild.textContent="…";status.textContent="Nhấn phím mới · Esc để hủy"},grid);
        b.id="bind-"+id;
        const k=document.createElement("kbd");k.textContent=keyName(config.keys[id]);b.append(k);
      }
      note("Chọn một hành động để đổi phím. Hai hành động trùng phím sẽ đổi chỗ.");
    }
    if(current==="Hiển thị")button("Bật / tắt toàn màn hình",toggleFull);
    if(current==="Âm thanh")button("Nghe thử hiệu ứng",async()=>{if(audio&&!skMuted){await audio.resume();beep(2)}});
    if(current==="Dữ liệu"){
      note("Sao lưu tiến độ lâu đài, anh hùng và vật phẩm. Không lưu trận đang chơi.");
      button("Xuất bản lưu",()=>{
        const a=document.createElement("a");a.download="ham-dom-dom.json";
        a.href=URL.createObjectURL(new Blob([JSON.stringify(save,null,2)],{type:"application/json"}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
      });
      const file=document.createElement("input");file.type="file";file.accept=".json,application/json";file.hidden=true;
      const imp=button("Nhập bản lưu",()=>file.click());body.append(file);
      imp.disabled=mode!=="intro";
      if(imp.disabled)note("Về menu chính để nhập bản lưu.");
      file.onchange=async()=>{
        const f=file.files[0];if(!f)return;
        file.value="";
        try{
          if(f.size>1000000)throw Error();
          const raw=JSON.parse(await f.text());
          if(!Number.isSafeInteger(raw?.coins)||raw.coins<0||!raw.inventory||typeof raw.inventory!=="object"||
            !Array.isArray(raw.weapons)||!Array.isArray(raw.quest?.biomes)||!C.heroes.some(h=>h.id===raw.hero))throw Error();
          const next=loadSave(raw);
          if(mode!=="intro"||!box.open||!confirm("Thay tiến độ hiện tại bằng bản lưu có "+next.coins+" xu? Game sẽ tải lại."))return;
          localStorage.setItem("hdd_save_backup",JSON.stringify(save));
          localStorage.setItem("hdd_save",JSON.stringify(next));location.reload();
        }catch{status.textContent="Không thể nhập bản lưu này."}
      };
    }
  }
  // Two-tone pixel glyphs share the palette of the firefly on the title bar.
  const marks={
    "Âm thanh":["M2 9h5V7h2V5h2V3h2v18h-2v-2H9v-2H7v-2H2z","M15 8h2v2h1v4h-1v2h-2v-2h1v-4h-1zM18 5h2v2h1v2h1v6h-1v2h-1v2h-2v-2h1v-2h1V9h-1V7h-1z"],
    "Đồ họa":["M2 18h2v-3h2v-3h2V9h2v3h2v3h2v3h2v2H2zM15 4h5v5h-5z","M13 14h2v-2h3v2h2v2h2v4h-5v-3h-2v-1h-2zM2 4h6v2H2z"],
    "Điều khiển":["M3 5h18v2h2v11h-2v2H3v-2H1V7h2z","M4 8h16v9H4z"],
    "Chiến đấu":["M3 3h5v2h2v2h2v2h2v3h2v2h2v-2h2v2h-2v3h2v2h2v3h-3v-2h-2v-2h-3v2h-2v-2h2v-2h-2v-2h-2v-2H8v-2H6V8H4z","M21 3h-5v2h-2v2h-2v2h2v2h2V9h2V7h3zM3 19h2v-2h2v-2H5v-2h2v2h2v-2h2v2H9v2h2v2H9v-2H7v3H5v2H3z"],
    "Hiển thị":["M2 3h20v15H14v2h4v2H6v-2h4v-2H2z","M4 5h16v10H4z"],
    "Dữ liệu":["M3 3h16v2h2v16H3z","M7 3h10v6H7zM6 12h12v8H6z"]
  };
  const details={
    "Điều khiển":"M6 10h2v2H6zM10 10h2v2h-2zM14 10h3v2h-3zM8 14h8v1H8z",
    "Hiển thị":"M6 7h12v6H6z",
    "Dữ liệu":"M13 4h2v4h-2zM8 14h8v2H8zM8 17h6v1H8z"
  };
  for(const name of Object.keys(groups)){
    const tab=button(name,()=>{current=name;redraw();status.textContent="Tự động lưu"},el("prefs-nav"));
    const [gold,mint]=marks[name];
    tab.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="#ffcf78" d="'+gold+'"/><path fill="#82eddd" d="'+mint+'"/><path fill="#19283e" d="'+(details[name]||"")+'"/></svg>');
  }
  function open(){
    clearInput();status.textContent="Tự động lưu";redraw();box.showModal();
    el("prefs-nav").querySelector('[aria-pressed="true"]').focus();
  }
  el("menu-settings").onclick=el("sk-settings").onclick=open;
  el("prefs-close").onclick=()=>box.close();
  el("prefs-reset").onclick=()=>{
    for(const [id] of groups[current])config[id]=defaults[id];
    if(current==="Điều khiển")config.keys=original();
    apply();redraw();
  };
  box.addEventListener("keydown",e=>{
    e.stopPropagation();
    if(!binding)return;
    e.preventDefault();
    if(e.code==="Escape"){binding=null;redraw();status.textContent="Đã hủy";return}
    if(!validKey(e.code)||e.ctrlKey||e.metaKey||e.altKey){status.textContent="Dùng A–Z (trừ F, I, P, R), Space hoặc Shift trái";return}
    const other=Object.keys(actions).find(k=>config.keys[k]===e.code);
    if(other)config.keys[other]=config.keys[binding];
    config.keys[binding]=e.code;const id=binding;
    apply("keys");redraw();el("bind-"+id).focus();
  });
  apply(null,false);
  return {mute(){config.mute=!config.mute;apply("mute")},code(code){
    return Object.keys(actions).find(k=>config.keys[k]===code)??(Object.hasOwn(actions,code)?"":code);
  }};
})();