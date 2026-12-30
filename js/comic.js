"use strict";
const comic=(()=>{
  const notes={
    den:"Chị cứ trêu mình thắt nơ lệch. Mai gặp chị, nhất định phải bắt chị buộc lại.",
    suong:"Băng tan ở trang mười bảy. Nét chữ trẻ con này… là của mình. Hóa ra hồi bé mình cũng từng viết sai tên mình.",
    gio:"Thầy gõ lên sống kiếm hai tiếng. Vẫn cái cách nhắc ta hạ vai xuống, dù giờ thầy chỉ còn là một linh hồn trong thép.",
    lua:"Hồi ấy ta đứng gác ngay cổng. Ai ngờ ngọn lửa cuối cùng trong thành lại được một cô bé đựng trong chiếc đèn con.",
    kysu:"Khoan, đừng vứt cái cánh gãy ấy! Nhìn mấy khớp đồng này xem. Tổ tiên tớ từng xuống đây rồi!",
    ninja:"Định lấy mỗi viên ngọc thôi. Ai dè dưới đáy hộp có hình cả nhà mình. Hừm… lấy luôn cái hộp vậy.",
    cung:"Rễ cây trong hầm nối tận rừng nhà ta. Đêm qua, lần đầu sau bao mùa, ta nghe thấy tiếng lá non.",
    hon:"Ta đã đóng phong ấn. Suốt bao năm, ta gọi đó là bổn phận. Hôm nay ta mới dám gọi tên người bị nhốt bên trong.",
    kim:"Thử trái tim máy lần thứ tám. Nó đập rồi! Ơ… đuôi mình bén lửa từ lúc nào thế?!",
    nguyet:"Ta đã thấy tòa thành này sụp một lần. Lần này, dù phải tự tay kéo mặt trăng xuống, ta cũng sẽ giữ nó đứng vững."
  };
  const dialog=document.createElement("dialog");
  dialog.id="comic";dialog.setAttribute("aria-label","Những ánh sáng bị lãng quên");
  document.body.append(dialog);
  const has=k=>save.story?.includes(k);
  function mark(k){if(!has(k))(save.story??=[]).push(k)}
  const count=()=>C.heroes.filter(h=>has(h.id)).length;
  let done,backMode,next,prev,exit;
  function button(label,fn,style=""){
    const b=document.createElement("button");b.textContent=label;b.className=style;b.onclick=fn;
    return b;
  }
  function open(cb){
    backMode=mode;done=cb;clearInput();mode="comic";dialog.showModal();
  }
  function close(){
    const fn=done;done=null;dialog.close();dialog.replaceChildren();mode=backMode;clearInput();fn?.();
  }
  function shell(title,sub,quit,label){
    exit=quit;next=prev=null;
    dialog.innerHTML='<div class="ink-head"><div><small></small><h2></h2></div></div><div class="ink-body"></div><div class="ink-foot"></div>';
    dialog.scrollTop=0;
    dialog.querySelector("small").textContent=sub;
    dialog.querySelector("h2").textContent=title;
    dialog.firstChild.append(button(label,quit));
    dialog.firstChild.lastChild.focus({preventScroll:true});
    return [dialog.children[1],dialog.lastChild];
  }
  const {chapters,pages,branches}=lanternStory;
  const first=chapter=>pages.findIndex(p=>p[0]===chapter);
  function panel([code,speaker,line]){
    const block=document.createElement("section");
    block.className="ink-panel";
    block.innerHTML='<div class="ink-art"></div><div class="ink-speech"><b></b><span></span></div>';
    const scene=block.firstChild,pos=code%10-1;
    scene.style.backgroundImage="url(assets/pixel/comic-"+Math.floor(code/10)+".png)";
    if(code===55)scene.style.backgroundSize="209% 303%";
    scene.style.backgroundPosition=pos%2*100+"% "+Math.floor(pos/2)*50+"%";
    block.querySelector("b").textContent=speaker||"Lời kể";
    block.querySelector("span").textContent=line;
    if(!speaker)block.classList.add("narrated");
    return block;
  }
  function read(from,to,end,label,branch=null){
    let i=from;
    // Giữ yêu cầu tải tranh khi lật nhanh qua nhiều khung.
    const sheets=new Map();
    function show(){
      const [chapter,a,b]=branch?[10,branch[2],branch[3]]:pages[i];
      const heading=branch?branch[1]:chapters[chapter-1];
      const [body,foot]=shell(heading,"Chương "+chapter+" / 10",end,done?"Bỏ qua":"Mục lục");
      body.classList.add("ink-pages");
      for(const [code] of [a,b]){
        const sheet=Math.floor(code/10);
        if(!sheets.has(sheet)){
          const image=new Image();image.src="assets/pixel/comic-"+sheet+".png";sheets.set(sheet,image);
        }
      }
      body.append(panel(a),panel(b));
      next=i===to?end:()=>{i++;show()};
      if(i>(done?from:0)){
        prev=()=>{i--;show()};foot.append(button("‹ Trước",prev));
      }
      const status=document.createElement("span");
      status.textContent=branch?"Hồi kết":(i+1)+" / "+pages.length;
      const go=button(i===to?label:"Trang tiếp ›",next,"ink-gold");
      foot.append(status,go);go.focus({preventScroll:true});
      body.onclick=next;
      if(!done&&!branch){
        if(save.bookmark!==i){save.bookmark=i;persist()}
      }
    }
    show();
  }
  const opening=[
    "Từ thuở xa xưa, con người và đom đóm cùng sống dưới ánh sáng của Đại Đom Đóm.",
    "Một đêm, mặt đất nứt toác. Những cánh cổng dẫn xuống hầm sâu mở ra khắp vương quốc.",
    "Quái vật tràn qua cổng. Từng ngọn đèn trong làng lần lượt tắt.",
    "Giữa đống đổ nát, một đốm sáng nhỏ vẫn lập lòe.",
    "Rồi thêm một đốm nữa. Từ khắp mọi miền, những người được chúng dẫn đường cùng tìm về lâu đài.",
    "Cánh cửa Sảnh Anh Hùng đã mở. Lần này, một chú đom đóm đang chờ bạn."
  ];
  function prologue(end){
    let i=0,elapsed=0,paused=false,raf,then;
    const art=new Image();
    function stop(){
      cancelAnimationFrame(raf);
      dialog.classList.remove("prologue");end();
    }
    function draw(){
      cancelAnimationFrame(raf);
      const [body,foot]=shell("Hầm Đom Đóm","Lời mở đầu · "+(i+1)+" / 6",stop,done?"Bỏ qua":"Mục lục");
      body.innerHTML='<div class="ink-art"></div><p></p><progress max="4400" value="0" aria-label="Thời gian chuyển trang"></progress>';
      const img=body.firstChild,bar=body.lastChild;
      img.style.backgroundImage='url("assets/pixel/comic-7.png")';
      img.style.backgroundPosition=(i%2*100)+"% "+(Math.floor(i/2)*50)+"%";
      body.querySelector("p").textContent=opening[i];
      if(i){prev=()=>{i--;draw()};foot.append(button("‹ Trước",prev))}
      const pause=button(paused?"Tự chạy":"Tạm dừng",()=>{
        paused=!paused;pause.textContent=paused?"Tự chạy":"Tạm dừng";
      });
      next=i===5?stop:()=>{i++;draw()};
      const go=button(i<5?"Tiếp ›":done?"Vào sảnh ›":"Mục lục",next,"ink-gold");
      foot.append(pause,go);go.focus({preventScroll:true});img.onclick=next;
      elapsed=0;then=performance.now();
      function tick(now){
        if(!paused&&!document.hidden&&art.complete)elapsed+=Math.min(250,now-then);
        then=now;bar.value=elapsed;
        if(elapsed>=4400)next();else raf=requestAnimationFrame(tick);
      }
      raf=requestAnimationFrame(tick);
    }
    art.src="assets/pixel/comic-7.png";
    dialog.classList.add("prologue");draw();
  }
  function library(){
    if(!dialog.open)open(null);
    const [body,foot]=shell("Những ánh sáng bị lãng quên","Hầm Đom Đóm · Mục lục",close,"Đóng");
    body.classList.add("ink-list");
    const book=i=>read(i,pages.length-1,library,"Mục lục");
    const resume=save.bookmark>0&&save.bookmark<pages.length-1;
    body.append(button(resume?"Đọc tiếp · Trang "+(save.bookmark+1):"Đọc trọn truyện · 10 chương",()=>book(resume?save.bookmark:0),"ink-gold"));
    body.append(button("Xem lại lời mở đầu",()=>prologue(library)));
    chapters.forEach((title,j)=>body.append(button((j+1)+". "+title,()=>book(first(j+1)))));
    branches.forEach((branch,j)=>{
      const seen=has("p"+(9+j));
      const b=button(seen?branch[1]:"Kết khác "+(j+1)+" · Chưa mở",()=>read(0,0,library,"Mục lục",branch));
      b.disabled=!seen;body.append(b);
    });
    const hint=document.createElement("p");
    hint.textContent="Ký ức anh hùng "+count()+"/10 · Hạ trùm chính bằng từng tướng để mở trang riêng.";
    body.append(hint);
    for(const hero of C.heroes){
      const b=button(hero.name,()=>{
        const [panel,bar]=shell(hero.name,"Ký ức anh hùng",library,"Mục lục");
        panel.classList.add("ink-note");
        const portrait=new Image();portrait.src=heroPortraitSource(hero.id);
        panel.append(portrait,notes[hero.id]);bar.append(button("Quay lại",library,"ink-gold"));
      });
      const icon=new Image();icon.src=heroPortraitSource(hero.id);b.prepend(icon);
      b.disabled=!has(hero.id);body.append(b);
    }
    foot.textContent="Bản đọc có tiết lộ kết truyện. Trong trận, bạn tự chọn kết cục ở màn 20.";
  }
  function finale(){
    const [body,foot]=shell("Khi ngọn đèn tắt","Hồi cuối · Hầm Ký Ức",close,"Kết thúc lượt");
    body.classList.add("ink-choices");
    const ready=count()===10&&C.heroes.every(h=>accountRank.owns(h.id))&&[6,7,8].every(i=>has("p"+i));
    for(const [j,label] of ["Đập vỡ mặt nạ của Vô Minh","Ở lại thay Vô Minh giữ đèn","Cùng nhau gánh lấy ký ức"].entries()){
      const b=button(label,()=>{mark("p"+(9+j));persist();if(j===2)read(first(10),pages.length-1,close,"Hoàn thành");else read(0,0,close,"Hoàn thành",branches[j])});
      b.disabled=j===2&&!ready;body.append(b);
    }
    foot.textContent=ready?"Cả mười ngọn đèn đều đã sáng.":"Lựa chọn cuối cần đủ 10 tướng, 10 ký ức anh hùng và 3 hồi ức.";
  }
  dialog.addEventListener("cancel",e=>{e.preventDefault();exit()});
  dialog.addEventListener("keydown",e=>{
    e.stopPropagation();
    const fn=e.key==="ArrowLeft"?prev:e.key==="ArrowRight"?next:e.key==="Escape"?exit:null;
    if(fn){e.preventDefault();if(!e.repeat)fn()}
    if(e.repeat&&["Enter"," "].includes(e.key))e.preventDefault();
  });
  // Dấu đọc riêng để save của bản truyện cũ vẫn được xem đủ các cảnh nối.
  const beats={
    1:["party",first(5),first(6)-1],
    5:["chapter6a",first(6),first(6)+1],
    10:["chapter6b",first(6)+2,first(7)-1],
    15:["chapter7",first(7),first(8)-1]
  };
  const campaign=()=>["story","nightmare"].includes(floor.kind);
  return {library,
    tell(){
      open(()=>{});
      read(0,first(5)-1,()=>{mark("intro");mark("anMien");persist();close()},"Về sảnh ›");
    },
    start(cb){
      function enter(){
        cb();
        induction.start();
      }
      if(has("opening"))return enter();
      open(enter);
      prologue(()=>{mark("opening");persist();close()});
    },
    record(){
      mark(selectedHero);
      if(campaign()&&[5,10,15].includes(floor.stage)){
        const id=5+floor.stage/5;
        mark("p"+id);
      }
    },
    interlude(cb){
      if(!campaign()||save.induction!==16||!has("anMien"))return false;
      if(floor.stage===20){
        open(cb);read(first(8),first(10)-1,finale,"Chọn kết cục ›");return true;
      }
      const beat=beats[floor.stage];
      if(!beat||has(beat[0]))return false;
      const [key,from,to]=beat;
      open(cb);read(from,to,()=>{mark(key);persist();close()},"Tiếp tục ›");return true;
    }
  };
})();
