"use strict";
const induction=(()=>{
  const key=k=>(window.hddPrefs?.keys?.[k]||k).replace(/^Key/,"").replace("ShiftLeft","Shift");
  // Mỗi hàng là một mốc lưu. Chỉ các mốc thực hành mới kiểm tra hành động.
  const steps=[
    [1,"west","Gặp Trực","Đi theo đóm vàng đến chỗ tôi. Qua cánh cửa sau lưng là vườn và sân tập. Vân bên kia sẽ chỉ bạn cách phóng đóm."],
    [2,"east","Gặp Vân","Theo lối giữa vườn rồi rẽ trái. Phóng đóm trúng hình nộm, sau đó thả tay. Đám nhóc ấy biết tự tìm đường về đấy!"],
    [2,"dummy385","Sân tập","Giữ chuột trái hoặc {Space} để đánh trúng hình nộm. Thả tay để thu đóm."],
    [3,"royal","Gặp Hổ","Đừng nhìn chân mình. Nhìn vòng đỏ. Khi nó vừa chạm vòng vàng, lướt ngay! Đòn tập không làm bạn mất máu."],
    [3,null,"Né hoàn hảo","Nhấn {ShiftLeft} khi hai vòng chạm nhau. Lướt đúng nhịp hồi 18 năng lượng và giảm hồi lướt."],
    [4,"librarian","Gặp Thủ thư","Giáp đỡ đòn trước máu và tự hồi khi bạn tránh được đòn một lúc. Dùng chiêu tốn năng lượng. Thử đi, trong sảnh năng lượng tự hồi."],
    [4,null,"Thử kỹ năng","Nhấn {KeyQ} để dùng chiêu của tướng. Xem thanh năng lượng màu xanh."],
    [5,"smith","Gặp Thợ rèn","Ta để chiếc đèn tập cạnh đe. Nhặt nó rồi phóng đóm để châm lửa. Mỗi phát tốn 5 năng lượng. Tập xong trả ta nhé!"],
    [5,"lamp","Nhặt Lồng đèn Lửa","Đến cạnh đèn tập và nhấn {KeyE} để nhặt."],
    [5,null,"Châm lửa","Nhấn chuột trái hoặc {Space} để bắn thử một phát lửa."],
    [6,"scribe","Gặp Yến · Người giữ sổ","Tôi cho bạn mượn hai đóm. Trong hầm, chọn nâng cấp ở phòng thưởng. Về bệ giữa sảnh để chọn tướng. Nếu mới có một tướng thì cứ giữ người hiện tại."],
    [6,"roster","Thử đàn đóm +2","Đến bệ đom đóm giữa sảnh. Nhấn {KeyE} để chọn tướng hoặc xác nhận tướng hiện tại."],
    [7,"quest","Gặp Hiệp sĩ nhiệm vụ","Nhận việc rồi ghim vào màn hình nhé. Muốn xem lại thì mở bảng nhiệm vụ bằng J."],
    [7,"quest","Ghim nhiệm vụ","Nhấn {KeyE} tại Hiệp sĩ nhiệm vụ để theo dõi."],
    [8,"west","Trở lại gặp Trực","Đã sẵn sàng rồi à? Qua bên phải sảnh là ban công. Theo đóm đến đó, kiểm tra cổng rồi tôi kể bạn nghe chuyện chiếc đèn."],
    [8,"portal","Cổng hầm ngục","Nhấn {KeyE} tại cổng để hoàn thành. Bạn vẫn ở trong sảnh."]
  ];

  let box,i,started,route=[],anchor,hit,cd,burst,bonus=[],guideTarget;
  function dropBonus(){
    if(bonus.length)flies=flies.filter(f=>!bonus.includes(f));
    bonus=[];
  }
  function stop(){
    dropBonus();box?.remove();box=null;guideTarget=null;route=[];burst=null;
  }
  function set(n){
    dropBonus();i=n;started=time;hit=false;cd=skillCd;anchor=null;route=[];
    save.induction=i;persist();
    const [num,id,title,line]=steps[i];
    guideTarget=id==="lamp"?{x:415,y:309}:HUB.interact.find(t=>t.id===id);
    if(i===11){
      const len=flies.length;runPerks[0].apply();bonus=flies.slice(len);
      globalThis.itemVfx?.perk(runPerks[0]);
    }
    box.querySelector("b").textContent=num+"/8 · "+title;
    const msg=guideTarget&&![2,8,11,13,15].includes(i)?
      (i===0?"Đi bằng phím mũi tên hoặc WASD. ":"")+"Theo đóm vàng, đến gần và nhấn {KeyE}.":line;
    box.querySelector("p").textContent=msg.replace(/\{(\w+)\}/g,(_,k)=>key(k));
  }
  function start(){
    if(box||save.induction===16||save.inductionPaused||room||mode!=="play")return;
    box=document.createElement("aside");box.id="hall-lesson";box.setAttribute("aria-live","polite");
    box.innerHTML="<div><b></b><p></p></div><button>Bỏ qua</button>";
    box.querySelector("button").onclick=()=>{
      panel("Tập huấn tân thủ","Tiến độ sẽ được giữ lại. Bạn có thể tiếp tục ở chỗ Trực tại cửa ra vườn.",[
        ["Tiếp tục tập",closePanel],["Tạm bỏ qua",()=>{save.inductionPaused=true;persist();stop();closePanel()}]]);
    };
    document.querySelector("main").append(box);set(save.induction??0);
  }
  function finish(){
    if(save.induction===16)return;
    stop();save.induction=16;save.coins+=30;accountRank.gain(50);persist();
    panel("Trực","Giỏi lắm! Còn chuyện chiếc đèn đồng, muốn nghe ngay hay lát nữa ghé chỗ tôi ở cửa vườn?",
      [["Nghe Trực kể",()=>{closePanel();comic.tell()}],["Để sau",closePanel]],
      {portrait:"west",sub:"Hoàn thành tập huấn · +30 xu · +50 XP",mood:"happy"});
  }
  function near(){
    return !!box&&guideTarget&&i!==2&&dist(p,guideTarget)<=(guideTarget.r||60);
  }
  function prompt(){
    return near()?key("KeyE")+" · "+steps[i][2]:null;
  }
  function interact(){
    if(room||mode!=="play")return false;
    if(!box&&save.induction===16&&!save.story?.includes("anMien")&&interactTarget?.id==="west"){
      panel("Trực","Bạn muốn nghe chuyện chiếc đèn đồng chứ?",[
        ["Nghe Trực kể",()=>{closePanel();comic.tell()}],
        ["Trò chuyện khác",()=>conversations.npc("west")]
      ],{portrait:"west",mood:"happy"});
      return true;
    }
    if(!box&&save.inductionPaused&&interactTarget?.id==="west"){
      panel("Trực","Tiếp tục buổi tập chứ?",[["Tiếp tục tập",()=>{closePanel();delete save.inductionPaused;start()}],["Trò chuyện",()=>conversations.npc("west")]],{portrait:"west",mood:"happy"});
      return true;
    }
    if(!near())return false;

    if(i===15){finish();return true}
    if(i===8){globalThis.itemVfx?.emit("fire",p,true,"#ff932b");set(9);return true}
    if(i===11){
      panel("Bệ đom đóm","Đàn đóm tập sẽ trở về bệ sau khi chọn tướng.",C.heroes.filter(h=>accountRank.owns(h.id)).map(h=>[
        h.id===selectedHero?"Giữ "+h.name:"Đổi sang "+h.name,()=>{closePanel();set(12);selectHero(h.id);save.hero=h.id;persist()}
      ]));return true;
    }
    const [num,id,title,line]=steps[i],npc=hubState.npcs.find(n=>n.id===id);
    if(!npc)return false;
    const advance=()=>{closePanel();set(i+1)};
    let action=["Bắt đầu",advance];
    if(i===10)action=["Thử thêm 2 đóm",advance];
    if(i===12)action=[castleJobs.hasCampaign()?"Xem việc đã nhận":"Nhận nhiệm vụ · Chinh phục đầu tiên",()=>{
      save.quest.accepted=true;advance();interact();
    }];
    if(i===13)action=[save.quest.stage>=3?"Đã hoàn tất nhiệm vụ":"Theo dõi trên màn hình",()=>{
      if(save.quest.stage<3)save.tracked="campaign";
      advance();
    }];
    panel(npc.name,i===13?(castleJobs.campaign[save.quest.stage]?.[1]||"Bạn đã hoàn thành cả ba chặng.") :line,
      [action,["Trò chuyện khác",()=>conversations.npc(id)]],
      {portrait:id,sub:"Tân thủ · "+num+"/8",mood:i===3?"focused":"happy"});
    return true;
  }
  function tick(){
    if(!box){
      if(!room&&mode==="play"&&Number.isInteger(save.induction)&&save.induction<16&&!save.inductionPaused)start();
      return;
    }
    if(mode==="intro"||room){stop();return}
    if(box.hidden!==(mode!=="play"))box.hidden=mode!=="play";
    if(box.hidden)return;
    if(i===2){
      if(hubState.dummies.some(d=>d.hitAt>started)&&flies.some(f=>f.state!=="orbit"))hit=true;
      if(hit&&!triggers.size&&flies.every(f=>f.state==="orbit"))set(3);
    }else if(i===4&&p.dashT>0&&p.dashAt>started&&Math.abs(phase()-1.45)<.23){
      p.perfectDashAt=time;p.dashCd*=.45;setMana(mana+18);
      reward={name:"Né hoàn hảo!",at:time};set(5);
    }else if(i===6){
      if(skillCd>cd)set(7);else cd=skillCd;
    }else if(i===9&&triggers.size&&mana>=5){
      setMana(mana-5);burst={x:p.x,y:p.y,dx:p.dx,dy:p.dy,at:time};
      globalThis.itemVfx?.emit("fire",p,false,"#ff7828");set(10);
    }
    if(guideTarget&&(!anchor||dist(p,anchor)>18)){
      anchor={x:p.x,y:p.y};
      route=pathTo(guideTarget);
    }
  }
  // Đích tương tác có thể nằm trong bệ đá hoặc sát đồ đạc.
  function pathTo(goal){
    const radius=i===11?78:i===15?54:i===2?75:41;
    const angle=Math.atan2(p.y-goal.y,p.x-goal.x);
    for(const k of [0,1,-1,2,-2,3,-3,4]){
      const a=angle+k*Math.PI/4;
      const end={x:goal.x+Math.cos(a)*radius,y:goal.y+Math.sin(a)*radius};
      if(hubBlocked(end.x,end.y,C.playerRadius))continue;
      const path=findPath(p,end);
      if(path.length)return path;
    }
    return findPath(p,goal);
  }
  const phase=()=>(time-started)%2.8;

  function draw(g,project){
    if(!box||room||mode!=="play")return;
    const gold="#ffcc39",tau=Math.PI*2;
    g.save();g.lineWidth=3;g.shadowBlur=9;
    function ring(o,r,color){
      const [x,y]=project(o.x,o.y,2),w=Math.abs(project(o.x+r,o.y,2)[0]-x);
      g.strokeStyle=g.shadowColor=color;g.beginPath();g.ellipse(x,y,w,w*.72,0,0,tau);g.stroke();
    }
    function dot(x,y,r,color){
      g.beginPath();g.fillStyle=color;g.arc(x,y,r,0,tau);g.fill();
    }
    function fly(o,j){
      const [x,y]=project(o.x,o.y,22+5*Math.sin(time*6+j));
      g.shadowColor=gold;
      for(const side of [-1,1]){
        g.fillStyle="#c6ffff";g.beginPath();g.ellipse(x+side*5,y-4,5,2.4,side*(-.7+.35*Math.sin(time*28)),0,tau);g.fill();
      }
      dot(x,y,5,gold);dot(x,y,3,"#ffffdc");
    }
    if(guideTarget){
      ring(guideTarget,33+3*Math.sin(time*5),gold);
      if(i===8){
        const [x,y]=project(415,309,26);
        g.shadowColor="#ff7522";g.fillStyle="#9a360b";g.fillRect(x-12,y-15,24,30);
        g.fillStyle=gold;for(const k of [-16,12])g.fillRect(x-15,y+k,30,4);
        dot(x,y,8,"#fff2a2");
      }
      const points=near()?[p,guideTarget]:[p,...route];
      let d=25+time*70%42,j=0;
      for(let n=1;n<points.length&&j<7;n++){
        const a=points[n-1],b=points[n],len=dist(a,b);
        while(d<len&&j<7){
          fly({x:a.x+(b.x-a.x)*d/len,y:a.y+(b.y-a.y)*d/len},j++);d+=42;
        }
        d-=len;
      }
      fly({x:guideTarget.x+35*Math.cos(time*3),y:guideTarget.y+26*Math.sin(time*3)},8);
    }
    if(i===4){
      ring(p,39,gold);
      if(phase()<1.85)ring(p,Math.max(5,155-phase()*80),Math.abs(phase()-1.45)<.23?"#62ffc2":"#ff4343");
    }
    if(burst&&time-burst.at<.65){
      g.shadowColor="#ff4512";
      for(let k=0;k<8;k++){
        const d=(time-burst.at)*300-k*6;
        const [x,y]=project(burst.x+burst.dx*d,burst.y+burst.dy*d,28);
        dot(x,y,10-k,k?"#ff792d":"#fff696");
      }
    }
    g.restore();
  }
  return {start,tick,interact,draw,prompt};
})();
