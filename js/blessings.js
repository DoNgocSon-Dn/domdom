"use strict";
// Ấn chỉ thuộc lượt hiện tại. Không sửa chỉ số gốc của anh hùng hay dữ liệu lưu.
const blessings=(()=>{
  // Mỗi hệ có 5 ấn. Cộng hưởng được tính từ bộ ấn hiện tại, không chiếm lượt chọn.
  const families=[
    ["fire","Lửa","#ff9961","Hỏa Ngục","Hết cháy, mục tiêu phát nổ gây 2 sát thương trong vùng 80.","....a..../...aa..../...awa.a./.a.awaaa./.aaawwaa./.aawwwaa./.sawwasa./..saaas../...sss...",[
      ["burn","Hỏa Đóm","Đòn trúng đốt quái trong 1,4 giây, gây 2 nhịp sát thương. Không cộng dồn."],
      ["torch","Mồi Lửa","Gây thêm 20% sát thương lên quái còn trên 80% máu."],
      ["embers","Tàn Tro","Hạ quái sẽ đốt tối đa 2 kẻ địch ở gần xác nó."],
      ["kiln","Lò Than","Gây thêm 25% sát thương lên kẻ địch đang cháy."],
      ["flare","Vầng Dương","Dùng Q đốt mọi kẻ địch trong phạm vi 220."]
    ]],
    ["ice","Băng","#8de6ff","Mùa Đông Dài","Mỗi 6 giây, đóng băng 3 kẻ gần nhất trong 1 giây.","....a..../.a.awa.a./..a.w.a../.a.awa.a./awwwwwwwa/.a.awa.a./..a.w.a../.a.awa.a./....a....",[
      ["rime","Sương Giá","Đòn chí mạng làm chậm 40% trong 1,5 giây."],
      ["shard","Băng Vỡ","Thêm 20% sát thương lên quái đang bị làm chậm hoặc choáng."],
      ["winter","Gió Đông","Cứ 7 đòn trúng sẽ đóng băng mục tiêu 1,2 giây."],
      ["frost","Áo Tuyết","Khi trúng đòn, đóng băng kẻ địch trong vùng 115 quanh bạn 0,9 giây."],
      ["blizzard","Mưa Đá","Dùng Q làm chậm 40% tất cả kẻ địch trong 2 giây."]
    ]],
    ["storm","Sét","#ffe575","Sấm Rền","Cứ 5 đòn trúng, giáng thêm 3 sát thương lên mục tiêu mạnh máu nhất.",".....aaa./....awa../...awaa../..awaaaa./.aaaaaa../....aa.../...aa..../..aa...../.a.......",[
      ["arc","Dẫn Điện","Cứ 5 đòn trúng, sét lan sang tối đa 3 quái gần mục tiêu, gây 1 sát thương mỗi con."],
      ["bolt","Thiên Lôi","Mỗi 4 giây, giáng 3 sát thương lên kẻ ở gần nhất."],
      ["charge","Tích Điện","Chí mạng hồi 4 mana. Hồi chiêu 2 giây."],
      ["spark","Vệt Sét","Lướt phóng sét gây 1 sát thương lên kẻ gần nhất trong tầm 180."],
      ["flash","Chớp Giật","Dùng Q phóng 3 tia sét, mỗi tia đánh một quái khác nhau, gây 2 sát thương."]
    ]],
    ["mana","Mana","#71acff","Thủy Triều","Khi còn dưới 25% mana, hồi ngay 20 mana. Hồi chiêu 8 giây.","....a..../...awa.../..awaaa../..awaaa../.awaaaasa/.awaaaas./.aaaaaas./..aaaass./...ssss..",[
      ["spring","Suối Mana","Hồi 2 mana mỗi giây trong hầm."],
      ["sip","Hút Linh","Hạ quái hồi ngay 2 mana."],
      ["refund","Tuần Hoàn","Mỗi lần dùng Q nhận lại 5 mana."],
      ["magnet","Lực Hút","Hút hạt mana ở khoảng cách lên đến 180."],
      ["focus","Tràn Đầy","Gây thêm 15% sát thương khi còn ít nhất 60% mana."]
    ]],
    ["armor","Giáp","#bed3f3","Thành Đồng","Trong giao chiến, hồi thêm 1 giáp mỗi 6 giây.","....w..../.wwwwwww./aaaswsaaa/.aaswsaa./.aaawaaa./.saaaaas./..saaas../...sas.../....s....",[
      ["repair","Vá Giáp","Cứ hạ 8 quái hồi 1 giáp."],
      ["forge","Tôi Thép","Giảm thời gian chờ hồi giáp sau khi trúng đòn còn 2,1 giây."],
      ["burst","Giáp Phản Chấn","Khi vỡ giáp, gây 4 sát thương trong vùng 135 quanh bạn."],
      ["thorn","Gai Sắt","Khi giáp đỡ đòn, phản lại 2 sát thương lên kẻ gần nhất."],
      ["plate","Trọng Giáp","Gây thêm 12% sát thương khi vẫn còn giáp."]
    ]],
    ["heart","Sinh mệnh","#ff788b","Đập Cánh","Khi còn tối đa 2 tim, hồi 1 tim mỗi 15 giây giao chiến.",".aaa.aaa./awwawaaaa/awaaaaaaa/aaaaaaaaa/.aaaaaas./..aaaas../...aas.../....s..../.........",[
      ["drain","Hút Máu","Cứ hạ 10 quái hồi 1 tim."],
      ["risk","Cuồng Huyết","Khi còn tối đa 2 tim, gây thêm 30% sát thương."],
      ["pulse","Mạch Đập","Cứ dùng Q 3 lần hồi 1 tim."],
      ["phoenix","Phượng Hoàng","Sống lại với 2 tim và 2 giây bất tử, một lần trong lượt chơi."],
      ["feast","Săn Tinh Anh","Hạ 2 quái tinh anh hồi 1 tim."]
    ]],
    ["wind","Gió","#76ead2","Mắt Bão","Mỗi lần lướt xóa đạn địch trong phạm vi 120 quanh bạn.","......aa./.....a.wa/.wwwww.aa/......aa./.aaaaaa../........./..aaaaaa./....a..a./.....aa..",[
      ["haste","Bước Nhẹ","Giảm 15% thời gian hồi của cú lướt."],
      ["veil","Màn Gió","Khi lướt, tăng 0,16 giây miễn sát thương."],
      ["gust","Thuận Gió","Trong 1 giây sau khi lướt, gây thêm 18% sát thương."],
      ["guard","Lá Chắn Gió","Né hoàn hảo hồi 1 giáp."],
      ["tornado","Lốc Phản Công","Né hoàn hảo gây 3 sát thương trong vùng 145 quanh bạn."]
    ]],
    ["swarm","Đàn đóm","#ccf575","Đại Hội Đom Đóm","Cứ 8 đòn trúng, cả đàn bắn thêm một loạt 4 tia, mỗi tia gây 1 sát thương.",".aa...aa./awwa.awwa/awaa.aawa/.aaawaaa./...awa.../..aawaa../.a.as.a../...aaa.../....s....",[
      ["split","Phân Đàn","Đòn trúng có 25% cơ hội tạo thêm một đóm ánh sáng gây 1 sát thương."],
      ["flight","Bay Xa","Khi có ít nhất 3 đóm ở ngoài quỹ đạo, gây thêm 15% sát thương."],
      ["orbit","Vòng Sáng","Mỗi 2 giây, đóm quét các kẻ địch trong vùng 85, gây 1 sát thương."],
      ["shelter","Tổ Ấm","Gây thêm 12% sát thương khi toàn bộ đóm ở quỹ đạo."],
      ["back","Gọi Đàn","Khi có đóm đang bay về, gây thêm 18% sát thương."]
    ]],
    ["hunt","Thợ săn","#ffbb74","Tử Huyệt","Cứ 4 đòn trúng liên tiếp cùng một mục tiêu, đánh thêm một đòn bằng 3% máu tối đa của nó, tối đa 8.","....a..../..aaaaa../.aa...aa./.a..w..a./aa.wwwaaa/.a..w..a./.aa...aa./..aaaaa../....a....",[
      ["finish","Kết Liễu","Gây thêm 30% sát thương lên quái còn dưới 25% máu."],
      ["giant","Diệt Khổng Lồ","Gây thêm 20% sát thương lên trùm."],
      ["elite","Phá Đội Hình","Gây thêm 18% sát thương lên quái tinh anh."],
      ["far","Mắt Ưng","Gây thêm 20% sát thương từ khoảng cách trên 200."],
      ["close","Áp Sát","Gây thêm 17% sát thương ở khoảng cách dưới 90."]
    ]],
    ["moon","Nguyệt","#c9a3ff","Trăng Tròn","Cứ 6 lần chí mạng giảm 1,5 giây hồi chiêu Q còn lại.","...aaa.../..awa..a./.awa...w./.awa...../.awa...../.awaa..a./..aawwaa./...aaaa../.........",[
      ["edge","Lưỡi Trăng","Đòn chí mạng gây thêm 20% sát thương."],
      ["hour","Cát Thời Gian","Giảm 10% hồi chiêu Q."],
      ["echo","Dư Âm","Gây thêm 20% sát thương trong 2 giây sau khi dùng Q."],
      ["mark","Ấn Nguyệt","Đánh liên tiếp cùng một mục tiêu tăng 4% mỗi lần, tối đa 20%."],
      ["shade","Bóng Trăng","Dùng Q cho ít nhất 0,75 giây miễn sát thương."]
    ]],
    ["gold","Kho báu","#ffd573","Kim Quang","Mỗi 6 giây, gây 1 sát thương cho mỗi 50 xu đang giữ lên 3 quái gần nhất. Tối thiểu 1, tối đa 5.","..aaaaa../.awwwaaa./.awaaasa./awaaaasaa/aaawwwaaa/aaaawaaaa/.aaaaaas./.saaaas../..sssss..",[
      ["purse","Túi Xu","Cứ hạ 6 quái nhận 2 xu."],
      ["prize","Tiền Thưởng","Hạ quái tinh anh nhận thêm 3 xu."],
      ["lure","Nam Châm Vàng","Hút xu trong phạm vi 180."],
      ["rich","Gia Tài","Mỗi 20 xu đang giữ tăng 2% sát thương, tối đa 20%."],
      ["bounty","Kho Báu Trùm","Hạ trùm nhận thêm 25 xu."]
    ]],
    ["soul","Linh hồn","#7ed9ef","Lễ Chiêu Hồn","Cứ hạ 5 quái, linh hồn gây 4 sát thương lên 3 kẻ địch gần nhất.","...aaa.../..awaaa../.awaaaaa./.aa.s.sa./.aa.s.sa./.aaaaaaa./.aaaaaaa./.aa.a.aa./.s.....s.",[
      ["wisp","Ma Trơi","Mỗi 3 giây, một đốm ma trơi đánh kẻ yếu nhất, gây 2 sát thương."],
      ["blast","Bùng Linh","Hạ quái gây 1 sát thương trong vùng 72 quanh nó."],
      ["silence","Tĩnh Lặng","Cứ 4 giây, xóa đạn địch trong phạm vi 95."],
      ["snare","Xiềng Xích","Mỗi 5 giây, giữ chân 2 kẻ gần nhất trong 0,8 giây."],
      ["last","Độc Chiến","Khi còn đúng 1 kẻ địch, gây thêm 25% sát thương."]
    ]]
  ].map(([key,name,color,title,effect,glyph,rows])=>({key,name,color,title,effect,glyph,rows}));
  const items=families.flatMap(f=>f.rows.map(([id,name,desc])=>({id,name,desc,family:f})));
  const acquired=new Set(),resonances=new Set(),counts=new Map();
  const has=id=>acquired.has(id),awakened=id=>resonances.has(id);
  function owned(){return items.filter(i=>has(i.id))}
  function count(f){return counts.get(f.key)||0}
  function grant(id){
    const item=items.find(i=>i.id===id);
    if(!item||has(id))return false;
    acquired.add(id);
    const f=item.family,n=count(f)+1;
    counts.set(f.key,n);
    if(n===3)resonances.add(f.key);
    refreshButton();
    return true;
  }
  const pick=pool=>pool[Math.floor(Math.random()*pool.length)];
  function grantRandom(){
    const item=pick(items.filter(i=>!has(i.id)));
    if(!item)return null;
    grant(item.id);return item.name;
  }
  // Ưu tiên một hệ đang tích ấn. Hai lựa chọn khác luôn mở ra lối chơi mới khi còn có thể.
  function roll(){
    let pool=items.filter(i=>!has(i.id));
    const offers=[],building=pool.filter(i=>count(i.family)>0&&count(i.family)<3);
    if(building.length)offers.push(pick(building));
    while(offers.length<3&&pool.length){
      const fresh=pool.filter(i=>!offers.some(o=>o.family===i.family));
      const available=fresh.length?fresh:pool.filter(i=>!offers.includes(i));
      if(!available.length)break;
      const next=pick(available);
      offers.push(next);pool=pool.filter(i=>i!==next);
    }
    return offers;
  }

  // Các đòn phụ đi qua damageEnemy để giáp, trùm và vật rơi vẫn dùng cùng luật.
  // Chúng không tạo tiếp hiệu ứng "khi đánh trúng". Hiệu ứng hạ quái vẫn được tính.
  const timers=new Map(),scorch=new Map(),fx=[];
  let jobs=[],secondary=false,streak=0,lastEnemy=null,dashAt,dodgeAt,afterQ=0,revived=false;
  function reset(){
    acquired.clear();counts.clear();resonances.clear();timers.clear();revived=false;
    enter();refreshButton();
  }
  function enter(){
    jobs=[];scorch.clear();fx.length=0;lastEnemy=null;streak=0;afterQ=0;
    dashAt=p?.dashAt;dodgeAt=p?.perfectDashAt;
  }
  function every(id,n,amount=1){
    const v=(timers.get(id)||0)+amount;
    timers.set(id,v>=n?v-n:v);
    return v>=n;
  }
  function ready(id,cd){
    if(time<(timers.get(id)||0))return false;
    timers.set(id,time+cd);return true;
  }
  const near=(o,r=Infinity)=>targets().filter(e=>dist(e,o)<=r).sort((a,b)=>dist(a,o)-dist(b,o));
  function power(e,crit){
    if(!acquired.size||secondary||!room)return 1;
    let v=1;
    if(has("torch")&&e.hp>e.maxHp*.8)v+=.20;
    if(has("kiln")&&scorch.has(e))v+=.25;
    if(has("shard")&&(e.slow>0||e.stun>0))v+=.20;
    if(has("focus")&&mana>=C.mana.max*.6)v+=.15;
    if(has("plate")&&p.armor>0)v+=.12;
    if(has("risk")&&p.hp<=2)v+=.30;
    if(has("gust")&&time-p.dashAt<1)v+=.18;
    if(has("flight")&&flies.filter(f=>f.state==="out"||f.state==="wait"||f.state==="back").length>=3)v+=.15;
    if(has("shelter")&&flies.every(f=>f.state==="orbit"))v+=.12;
    if(has("back")&&flies.some(f=>f.state==="back"))v+=.18;
    if(has("finish")&&e.hp<e.maxHp*.25)v+=.30;
    if(has("giant")&&e.type==="boss")v+=.20;
    if(has("elite")&&e.elite)v+=.18;
    if(has("far")&&dist(p,e)>200)v+=.20;
    if(has("close")&&dist(p,e)<90)v+=.17;
    if(has("edge")&&crit)v+=.20;
    if(has("echo")&&time<afterQ)v+=.20;
    if(has("mark")&&e===lastEnemy)v+=.04*Math.min(5,streak);
    if(has("rich"))v+=.02*Math.min(10,Math.floor(coins/20));
    if(has("last")&&targets().length===1)v+=.25;
    return v;
  }
  const pos=o=>({x:o.x,y:o.y});
  function glow(o,color,r=31,to=null){
    if(fx.length>=24)fx.shift();
    fx.push({o:pos(o),color,r,to:to&&pos(to),at:time});
  }
  function heal(){
    if(p.hp>=C.hearts)return;
    p.hp++;glow(p,"#ff718d");syncSkBars();
  }
  function armor(){
    if(p.armor>=p.maxArmor)return;
    p.armor++;glow(p,"#c4e7ff");syncSkBars();
  }
  function recharge(n){
    if(mana<C.mana.max)setMana(mana+n);
  }
  function harm(e,d,from=null,color="#ffe787"){
    if(!e||e.hp<=0||e.spawnWarning||warning)return;
    if(from)glow(from,color,10,e);
    secondary=true;
    try{damageEnemy(e,d)}finally{secondary=false}
  }
  function wave(o,r,d,color){
    glow(o,color,r);
    for(const e of near(o,r))harm(e,d);
  }
  function zap(o,list,d,color){
    for(const e of list)harm(e,d,o,color);
  }
  function fan(n){
    const list=near(p);
    if(!list.length)return;
    for(let k=0;k<n;k++)harm(list[k%list.length],1,flies[k%flies.length]||p,"#d9ff70");
  }
  function ward(r){
    glow(p,"#8effe1",r);
    shots=shots.filter(s=>dist(p,s)>r);
  }
  function ignite(e){
    if(e.hp<=0||scorch.has(e))return;
    scorch.set(e,{at:time+.7,left:2});glow(e,"#ff873d",21);
  }
  function slow(e,t){
    e.slowFactor=e.slow>0?Math.min(e.slowFactor??1,.6):.6;
    e.slow=Math.max(e.slow||0,t);
  }
  function freeze(e,t){
    e.stun=Math.max(e.stun||0,t*(e.type==="boss"?.25:1));
    glow(e,"#8beeff",23);
  }
  function kill(e){
    if(e.isClone)return;
    if(has("embers"))jobs.push(()=>near(e,150).slice(0,2).forEach(ignite));
    if(has("sip"))recharge(2);
    if(has("repair")&&every("repair",8))armor();
    if(has("drain")&&every("drain",10))heal();
    if(has("feast")&&e.elite&&every("feast",2))heal();
    if(has("purse")&&every("purse",6))earnCoins(2);
    if(has("prize")&&e.elite)earnCoins(3);
    if(has("bounty")&&e.type==="boss")earnCoins(25);
    if(has("blast"))jobs.push(()=>wave(e,72,1,"#63fff3"));
    if(awakened("soul")&&every("soul",5))jobs.push(()=>zap(e,near(e).slice(0,3),4,"#98ffe9"));
  }
  function hit(e,crit){
    if(!acquired.size||!room)return;
    if(e.hp<=0)kill(e);
    if(secondary)return;
    streak=e===lastEnemy?streak+1:1;lastEnemy=e;
    if(has("burn"))ignite(e);
    if(crit&&has("rime"))slow(e,1.5);
    if(has("winter")&&every("winter",7))freeze(e,1.2);
    if(has("arc")&&every("arc",5)){
      jobs.push(()=>zap(e,near(e,230).filter(other=>other!==e).slice(0,3),1,"#ffe575"));
    }
    if(crit&&has("charge")&&ready("charge",2))recharge(4);
    if(has("split")&&e.hp>0&&Math.random()<.25)jobs.push(()=>harm(e,1,p,"#cbff57"));
    if(awakened("storm")&&every("storm",5)){
      jobs.push(()=>harm(targets().sort((a,b)=>b.hp-a.hp)[0],3,p,"#ffe575"));
    }
    if(awakened("swarm")&&every("swarm",8))jobs.push(()=>fan(4));
    if(awakened("hunt")&&streak%4===0)jobs.push(()=>harm(e,Math.min(8,e.maxHp*.03),p,"#ffbb74"));
    if(awakened("moon")&&crit&&every("moon",6)){
      skillCd=Math.max(0,skillCd-1.5);updateSkillHud();
    }
  }
  function hurt(blocked){
    if(!acquired.size||!room)return;
    if(has("phoenix")&&p.hp<=0&&!revived){
      revived=true;p.hp=Math.min(C.hearts,2);p.safe=Math.max(p.safe,2);glow(p,"#ff9174",98);
    }
    if(has("forge"))p.armorWait=Math.min(p.armorWait,2.1);
    if(has("frost"))near(p,115).forEach(e=>freeze(e,.9));
    if(blocked&&has("thorn"))jobs.push(()=>harm(near(p)[0],2,p,"#c4e7ff"));
    if(blocked&&!p.armor&&has("burst")){
      const o=pos(p);
      jobs.push(()=>wave(o,135,4,"#c4e7ff"));
    }
  }
  function cast(){
    if(!acquired.size||!room)return;
    if(has("hour")){skillCd*=.9;updateSkillHud()}
    if(has("echo"))afterQ=time+2;
    if(has("shade"))p.safe=Math.max(p.safe,.75);
    if(has("refund"))recharge(5);
    if(has("pulse")&&every("pulse",3))heal();
    if(!warning){
      if(has("flare"))near(p,220).forEach(ignite);
      if(has("blizzard"))targets().forEach(e=>slow(e,2));
      if(has("flash"))jobs.push(()=>zap(p,near(p).slice(0,3),2,"#ffe575"));
    }
  }
  function pull(list,dt){
    for(const orb of list){
      const d=dist(p,orb);
      if(!d||d>180)continue;
      const f=Math.min(1,410*dt/d);
      orb.x+=(p.x-orb.x)*f;orb.y+=(p.y-orb.y)*f;
    }
  }
  function tick(dt){
    if(!acquired.size||!room)return;
    while(fx.length&&time-fx[0].at>.42)fx.shift();
    if(has("spring")&&every("spring",1,dt))recharge(2);
    if(has("magnet"))pull(manaOrbs,dt);
    if(has("lure"))pull(coinDrops,dt);
    if(awakened("mana")&&mana<C.mana.max*.25&&ready("mana",8))recharge(20);
    if(p.dashAt!==dashAt){
      dashAt=p.dashAt;
      if(!p.windHits){
        if(has("haste"))p.dashCd*=.85;
        if(has("veil"))p.safe+=.16;
        if(has("spark"))harm(near(p,180)[0],1,p,"#ffe575");
        if(awakened("wind"))ward(120);
      }
    }
    if(p.perfectDashAt!==dodgeAt){
      dodgeAt=p.perfectDashAt;
      if(has("guard"))armor();
      if(has("tornado"))wave(p,145,3,"#75ebc9");
    }
    if(warning||!enemies.length){jobs.length=0;scorch.clear();return}
    // Hoãn hiệu ứng dây chuyền sang bước kế, tránh đệ quy khi quái chết cùng lúc.
    const batch=jobs;jobs=[];
    for(const action of batch)action();
    for(const [e,burn] of scorch){
      if(e.hp<=0){scorch.delete(e);continue}
      if(time<burn.at)continue;
      harm(e,1);burn.at+=.7;burn.left--;
      if(!burn.left){
        scorch.delete(e);
        if(awakened("fire"))wave(e,80,2,"#ff9852");
      }
    }
    if(has("bolt")&&every("bolt",4,dt))harm(near(p)[0],3,p,"#ffe575");
    if(has("orbit")&&every("orbit",2,dt))wave(p,85,1,"#d9ff70");
    if(has("wisp")&&every("wisp",3,dt))harm(targets().sort((a,b)=>a.hp-b.hp)[0],2,p,"#95ffed");
    if(has("silence")&&every("silence",4,dt))ward(95);
    if(has("snare")&&every("snare",5,dt))near(p).slice(0,2).forEach(e=>freeze(e,.8));
    if(awakened("ice")&&every("ice",6,dt))near(p).slice(0,3).forEach(e=>freeze(e,1));
    if(awakened("armor")&&every("armor",6,dt))armor();
    if(awakened("heart")&&p.hp<=2&&every("heart",15,dt))heal();
    if(awakened("gold")&&every("gold",6,dt))zap(p,near(p).slice(0,3),clamp(Math.floor(coins/50),1,5),"#ffd573");
  }
  function draw(ctx,project=(x,y,z)=>[x,y-z]){
    if(!room||mode==="slide"||(!fx.length&&!scorch.size))return;
    ctx.save();
    for(const e of scorch.keys()){
      if(e.hp<=0)continue;
      const [x,y]=project(e.x,e.y,19);
      for(let k=0;k<4;k++){
        const t=(time*1.8+k*.26)%1;
        ctx.globalAlpha=1-t*t;ctx.fillStyle=k%2?"#ff8638":"#fff38b";
        ctx.fillRect(Math.round(x-10+k*5),Math.round(y-t*17),4,6);
      }
    }
    for(const a of fx){
      const u=clamp((time-a.at)/.42,0,1);
      const [x,y]=project(a.o.x,a.o.y,15);
      ctx.globalAlpha=1-u;ctx.strokeStyle=a.color;ctx.lineWidth=2;ctx.beginPath();
      if(a.to){
        const [tx,ty]=project(a.to.x,a.to.y,20);
        ctx.moveTo(x,y);
        for(let i=1;i<6;i++)ctx.lineTo(x+(tx-x)*i/6,y+(ty-y)*i/6+(i%2?6:-6));
        ctx.lineTo(tx,ty);ctx.stroke();
        ctx.fillStyle="#fffcda";ctx.fillRect(tx-3,ty-3,6,6);
      }else{
        const r=Math.abs(project(a.o.x+a.r,a.o.y,15)[0]-x)*(.25+.75*Math.sqrt(u));
        for(let k=0;k<6;k++){
          const angle=k*tau/6+u;
          ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,angle,angle+.79);ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Lớp giao diện dùng dialog để tự quản lý tiêu điểm và chặn nhấn xuyên xuống game.
  const node=(tag,cls,text)=>{
    const e=document.createElement(tag);e.className=cls;
    if(text)e.textContent=text;
    return e;
  };
  let book,button,selecting=false;
  const gems=(f,preview)=>{
    const row=node("span","bl-gems");
    row.setAttribute("aria-label",count(f)+" trên 3 ấn");
    for(let i=0;i<3;i++)row.append(node("i",i<count(f)?"filled":i===count(f)&&preview?"next":""));
    return row;
  };
  function symbol(f){
    const icon=node("canvas","bl-icon");
    icon.width=icon.height=11;
    icon.setAttribute("aria-hidden","true");
    const g=icon.getContext("2d"),rows=f.glyph.split("/");
    for(const edge of [true,false])rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v===".")return;
      g.fillStyle=edge?"#110f23":v==="w"?"#fffbea":v==="s"?f.color+"aa":f.color;
      if(edge)g.fillRect(x,y,3,3);
      else g.fillRect(x+1,y+1,1,1);
    }));
    return icon;
  }
  function refreshButton(){
    if(!button)return;
    button.hidden=!acquired.size;
    button.textContent="V · Ấn "+acquired.size+(resonances.size?"  ✦ "+resonances.size:"");
    button.title="Xem "+acquired.size+" ấn và "+resonances.size+" cộng hưởng";
  }
  function openDialog(title,sub){
    clearInput();mode="blessings";updateHeroPrompt();
    const head=node("div","bl-head"),heading=node("h2","",title);
    heading.id="bl-title";
    head.append(node("small","","✦   HẦM ĐOM ĐÓM   ✦"),heading,node("p","",sub));
    book.replaceChildren(head);
    if(!book.open)book.showModal();
  }
  function close(){
    if(!book.open)return;
    book.close();selecting=false;mode="play";updateHeroPrompt();
  }
  function choose(next){
    if(mode!=="play"||!room)return;
    const offers=roll();
    if(!offers.length){next();return}
    selecting=true;
    openDialog("Chọn một ấn",(floor.kind==="rush"?"Đã hạ ":"Hoàn thành màn ")+stageName()+" · Giữ ấn đến hết lượt. Đủ 3 ấn cùng hệ sẽ mở cộng hưởng.");
    const grid=node("div","bl-options");
    offers.forEach((item,i)=>{
      const f=item.family,c=bonuses(f,true);
      const b=node("button","blessing-card");
      b.type="button";b.dataset.id=item.id;b.style.setProperty("--ink",f.color);
      const cap=node("span","bl-caption");
      cap.append(node("kbd","",String(i+1)),node("strong","",f.name),gems(f,true));
      const badge=node("span","bl-medal");badge.append(symbol(f));
      b.append(cap,badge,node("strong","bl-name",item.name),node("span","bl-desc",item.desc),c);
      b.onclick=()=>{
        if(!selecting||mode!=="blessings"||!grant(item.id))return;
        close();next();
      };
      grid.append(b);
    });
    book.append(grid,node("footer","","← → chọn  ·  Enter xác nhận  ·  Hoặc nhấn 1, 2, 3"));
    grid.firstChild.focus({preventScroll:true});
    book.scrollTop=0;
  }
  function bonuses(f,preview){
    const active=awakened(f.key),unlock=!active&&preview&&count(f)===2;
    const box=node("span","bl-bonus"+(active||unlock?" lit":""));
    const title=active?"Đã mở":unlock?"Mở ngay":"Cộng hưởng";
    box.append(node("strong","","✦ "+title+" · "+f.title),node("span","",f.effect));
    return box;
  }
  function open(){
    if(!room||mode!=="play")return;
    selecting=false;
    openDialog("Ấn đang mang",acquired.size+" ấn · "+resonances.size+" cộng hưởng · Tích đủ 3 ấn cùng hệ để mở cộng hưởng.");
    const leave=node("button","bl-exit","Đóng · Esc");leave.onclick=close;
    const grid=node("div","bl-owned");
    for(const f of families){
      if(!count(f))continue;
      const row=node("article","bl-family");
      row.style.setProperty("--ink",f.color);
      const cap=node("div","bl-caption");
      cap.append(symbol(f),node("strong","",f.name),gems(f,false));row.append(cap);
      for(const [id,name,desc] of f.rows)if(has(id)){
        const line=node("p","");
        line.append(node("strong","",name+"  "),node("span","",desc));row.append(line);
      }
      row.append(bonuses(f,false));grid.append(row);
    }
    if(!acquired.size)grid.append(node("p","bl-empty","Qua màn đầu tiên để chọn ấn."));
    book.append(grid,leave);book.scrollTop=0;leave.focus({preventScroll:true});
  }
  function mount(){
    button=node("button","","V · Ấn");button.id="blessing-open";button.type="button";
    button.onclick=open;
    book=node("dialog","");book.id="blessing-book";book.setAttribute("aria-labelledby","bl-title");
    document.querySelector("main").append(button,book);refreshButton();
    book.oncancel=e=>{e.preventDefault();if(!selecting)close()};
    book.addEventListener("keydown",e=>{
      const code=e.code;
      if(!selecting){
        if(code==="KeyV"||code==="Escape"){e.preventDefault();e.stopPropagation();if(!e.repeat)close()}
        return;
      }
      const cards=[...book.querySelectorAll(".blessing-card")];
      const n=cards.indexOf(document.activeElement);
      const delta=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[code];
      const digit=/^(Digit|Numpad)[1-3]$/.test(code);
      if(!delta&&!digit&&!["KeyE","Enter","Space"].includes(code))return;
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      if(delta)cards[(n+delta+cards.length)%cards.length].focus();
      else cards[digit?Number(code.slice(-1))-1:Math.max(0,n)]?.click();
    });
    window.addEventListener("keydown",e=>{
      if(e.code==="KeyV"&&!e.repeat&&room&&mode==="play"&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
        e.preventDefault();open();
      }
    });
  }
  if(typeof document!=="undefined")mount();
  return {reset,enter,tick,cast,hit,hurt,power,draw,choose,open,grant,grantRandom,items,families,owned,awakened,roll};
})();
