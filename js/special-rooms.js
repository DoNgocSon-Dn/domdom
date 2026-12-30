// Trạm đặc biệt xuất hiện giữa phòng khi hết quái. Mỗi lần chơi lấy trạng thái từ cell.
"use strict";
const specialRooms=(()=>{
  // Tên, dấu trên bản đồ, màu sáng, bóng, hoa văn 11 × 11.
  const rooms={
    secret:["Mật thất Ba Ấn","?","#bb91ff","#6537ac",
      "...xxxxx.../..xxwwwxx../..xw...wx../..xw...wx../.ggggggggg./.gxwwwwwxg./.gxxx.xxxg./.gxx...xxg./.gxxx.xxxg./.gsssssssg./..ggggggg.."],
    vendor:["Thương nhân du mục","$","#ffad65","#b6473f",
      "....ggg..../..xxxxxxx../.wwxxwxxww./wwxxwwwxxww/ssggsssggss/.g.......g./.g..www..g./.g..xgx..g./ggggggggggg/.sssgggsss./.xxxxxxxxx."],
    trial:["Đấu trường vọng âm","!","#ff7678","#962e54",
      "g.........g/gg..xxx..gg/.ggxxxxxgg./.sgxwwwxgs./.sxxwwwxxs./.sssswssss./.swwswswws./.sssswssss./..xsxwxsx../..xsxwxsx../...g.g.g..."],
    altar:["Tế đàn huyết tâm","♥","#ff729c","#a62757",
      ".........../..xxx.xxx../.xwwxxxxxx./.xwxxxxxxs./.xxxxxxsss./..xxxxsss../...xxsss.../....xss..../.....s...../...ggggg.../..ggwwwgg.."],
    toss:["Bàn xúc xắc","6","#ffce60","#a65725",
      "....xww..../..xxxwwww../.xxgxxwwww./xxxgxxxwwww/ssxxxxwwwgg/sssgxwwgggg/ssssxgggwgg/.sgsxggggg./..ssxggwg../...sxggg.../.....x....."],
    spring:["Giếng sao băng","✦","#74ddff","#3864cb",
      ".....w...../....wxw..../...wxxxw.../..wxxxssw../.wxxxssssw./..wxxsssw../...wxssw.../....wxw..../..ss.w.ss../.xxxxwxxxx./..sssssss.."],
    forge:["Xưởng rèn âm ỉ","◆","#ff9853","#c2472c",
      "......w..../...x.wx..../...xxwx.x../....xxx..../wwwwwwwwwww/.ggggggggg./..sssssss../....sss..../....sss..../...sssss.../..ggggggg.."],
    gate:["Cổng tắt tinh tú","➜","#90a1ff","#5848b7",
      "...ggggg.../..ggxxxgg../.ggxwwwxgg./.gxxxsxxxg./.gxsswsxxg./.gxssswxxg./.gxsswsxxg./.gxssswxxg./.ggxxxxxgg./..ggxxxgg../.ggggggggg."],
    nest:["Tổ đom đóm","✧","#caff66","#539944",
      "....w.w..../.ww..g..ww./wxxwgggwxxw/wxxxgggxxxw/.wwxsssxww./...gwxwg.../..gwwxwwg../..gxxxxxg../...gxxxg.../....ggg..../.....x....."],
    clock:["Tháp đồng hồ","◷","#74f2cc","#298479",
      "..ggggggg../...wxxxw.../...wxssw.../...wsssw.../....wxw..../.....g...../....wgw..../...w.g.w.../...wxgxw.../...wxxxw.../..ggggggg.."]
  };
  function label(c){
    if(!c.special||!c.cleared||c.claimed)return null;
    if(c.special==="secret"&&!c.revealed)return "Điều tra vết nứt";
    return rooms[c.special][0];
  }
  function mark(ctx,c,x,y){
    if(!c.special||c.claimed||c.special==="secret"&&!c.revealed)return false;
    const [,glyph,light]=rooms[c.special];
    ctx.fillStyle=light;ctx.fillRect(x-10,y-10,20,20);
    ctx.fillStyle="#17132b";ctx.font="bold 15px sans-serif";ctx.textAlign="center";
    ctx.fillText(glyph,x,y+5);
    return true;
  }
  function draw(ctx,x,y){
    const c=cellOf(room),text=label(c);
    if(!text)return;
    const [,,light,dark,mark]=rooms[c.special];
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    const block=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
    ctx.fillStyle="#090b21b8";
    ctx.beginPath();ctx.ellipse(0,0,55,17,0,0,tau);ctx.fill();
    ctx.strokeStyle=light;ctx.lineWidth=2;ctx.stroke();
    for(let i=0;i<10;i++){
      const a=i*tau/10+time*.6;
      block(Math.round(Math.cos(a)*55)-2,Math.round(Math.sin(a)*17)-2,4,4,i%2?light:"#ffffcb");
    }
    const shadow="#1a172f";
    for(const sign of [-1,1]){
      const x=sign*42;
      block(x-7,-24,14,24,shadow);block(x-4,-21,8,18,dark);
      block(x-9,-24,18,5,"#ffcb68");block(x-2,-17,4,8,light);
      const y=Math.round(-38+3*Math.sin(time*5+sign));
      block(x-5,y+6,10,7,light);block(x-2,y,5,9,"#fffecc");
    }
    block(-30,-12,60,15,shadow);block(-24,-19,48,16,dark);
    block(-26,-20,52,5,light);block(-20,-9,40,4,"#ddb060");
    ctx.translate(0,Math.round(3*Math.sin(3*time)));
    const tiles=mark.split("/"),colors={x:light,s:dark,g:"#ffca6e",w:"#fffed4"};
    ctx.shadowColor=light;ctx.shadowBlur=14;
    block(-12,-56,24,26,light);ctx.shadowBlur=0;
    for(const outline of [true,false]){
      for(let j=0;j<11;j++)for(let i=0;i<11;i++){
        const color=colors[tiles[j][i]];
        if(!color)continue;
        const a=i*4-22,b=j*4-66;
        if(outline)block(a-2,b-2,8,8,shadow);
        else block(a,b,4,4,color);
      }
    }
    ctx.textAlign="center";ctx.font='bold 15px "Segoe UI",sans-serif';
    ctx.lineWidth=5;ctx.strokeStyle=shadow;ctx.fillStyle="#fff9d7";ctx.lineJoin="round";
    ctx.strokeText(text,0,-82);ctx.fillText(text,0,-82);
    ctx.restore();
  }
  function notify(name){
    reward={name,at:time};syncSkBars();drawMinimap();updateHeroPrompt();
    beep(0,false,C.pickup.chime);
  }
  // Dùng chung bước tạo đợt, tín hiệu báo nguy và quy tắc mở cửa của phòng chiến đấu.
  function trial(c){
    c.trial=true;c.cleared=false;
    c.waves.push([...c.waves.at(-1)].reverse());
    wave=c.waves.length-2;
    doorOpen=false;doorLift=0;nextWave();
    return "Thử thách bắt đầu!";
  }
  function cleared(c){
    if(!c.trial)return;
    c.trial=false;
    const item=relicBag.randomItem();
    relicBag.drop(c,item);earnCoins(20);
    notify("Vượt thử thách · "+item.name+" và xu");
  }

  function open(c){
    if(c!==cellOf(room)||!label(c)||!nearStation()||mode!=="play")return;
    const [name,icon,color]=rooms[c.special];
    const prompt=(message,rows,sub="Chỉ chọn được một lần")=>
      panel(name,message,rows,{icon,color,sub,typewrite:false});
    // Chỉ thanh toán khi người chơi xác nhận. Mở lại bảng hoặc bấm liên tiếp không nhân thưởng.
    const choose=(title,action,price=0,cost=0,allowed=true)=>{
      if(!allowed||price>coins||cost>mana)return [title,null];
      return [title,()=>{
        if(c!==cellOf(room)||!label(c)||mode!=="dialog"||price>coins||cost>mana)return;
        c.claimed=true;
        if(price){spentCoins+=price;coins-=price}
        if(cost)setMana(mana-cost);
        closePanel();
        notify(action()||title);
      }];
    };
    const takeMana=amount=>()=>{setMana(mana+amount);return "Đã nạp mana"};
    const coinsNow=()=>"Đang giữ "+coins+" xu · "+mana+" mana";
    switch(c.special){
      case "secret":{
        c.revealed=true;drawMinimap();
        const keys=["Trăng","Sao","Đóm"];
        const offset=floor.seed%3,step=1+(floor.seed>>>5)%2;
        const sequence=keys.map((_,i)=>keys[(offset+i*step)%3]);
        const unlock=()=>{
          const item=relicBag.randomItem();
          relicBag.drop(c,item);earnCoins(12);
          return "Mật thất mở · "+item.name+" và xu";
        };
        const lock=(index,error=false)=>{
          const progress=error?"Sai dấu ấn. Thử lại nhé!":"Đã khớp "+index+"/3 dấu ấn";
          const rows=keys.map(key=>{
            const correct=key===sequence[index];
            if(correct&&index===2)return choose(key,unlock);
            return [key,()=>lock(correct?index+1:0,!correct)];
          });
          prompt("Chạm ba dấu ấn theo thứ tự khắc trên đá để nhận trang bị và xu.\n"+sequence.join(" → "),rows,progress);
        };
        lock(0);break;
      }
      case "vendor":{
        const {item,price}=relicBag.shopItem(c),refill=shopPrice(0,"mana");
        prompt("Đoàn buôn chỉ dừng lại một lần. Lấy "+item.name+" ("+item.manaCost+" mana mỗi lần dùng) hoặc mua bình mana.",[
          choose(item.name+" · "+price+" xu",()=>{relicBag.drop(c,item);return "Đã giao "+item.name},price),
          choose("Hồi 60 mana · "+refill+" xu",takeMana(60),refill,0,mana<C.mana.max)
        ],coinsNow());break;
      }
      case "trial":
        prompt("Cửa sẽ đóng trong một đợt quái nữa. Dọn sạch đấu trường để nhận thêm 20 xu và một trang bị.",[
          choose("Nhận thử thách",()=>trial(c))
        ],c.waves.at(-1).length+" quái · Có tinh anh");break;
      case "altar":{
        // Luôn giữ một tim gốc, kể cả khi thay nâng cấp cộng tim sau đó.
        const minimum=1+Number(runBuffs.some(v=>v.extraHeart));
        const available=blessings.owned().length<blessings.items.length;
        const allowed=C.hearts>minimum&&available;
        const message=!available?"Bạn đã có đủ phước lành.":C.hearts<=minimum?
          "Phải giữ lại ít nhất 1 tim gốc. Tim từ nâng cấp không thể hiến.":
          "Đổi 1 tim tối đa lấy một phước lành ngẫu nhiên. Hồi máu và qua màn không lấy lại được tim đã hiến.";
        prompt(message,[
          choose("Hiến 1 tim tối đa",()=>{
            const gift=blessings.grantRandom();
            C.hearts--;p.hp=Math.min(p.hp,C.hearts);
            return gift+" · −1 tim tối đa";
          },0,0,allowed),
          choose("Thắp nến · Hồi 25 mana",takeMana(25),0,0,mana<C.mana.max)
        ],allowed?"Tim tối đa · "+C.hearts+" → "+(C.hearts-1)+" đến hết lượt chơi":"Đang có "+p.hp+"/"+C.hearts+" tim");break;
      }
      case "toss":{
        const toss=even=>()=>{
          const face=1+Math.floor(Math.random()*6);
          const won=(face%2===0)===even;
          if(won)earnCoins(12);
          return "Ra "+face+" · "+(won?"Trúng thưởng!":"Mất 5 xu");
        };
        prompt("Đặt 5 xu đoán chẵn hoặc lẻ. Đoán đúng nhận 12 xu, đoán sai mất tiền cược. Bạn cũng có thể nhận 3 xu và rời bàn.",[
          choose("Chẵn · 5 xu",toss(true),5),choose("Lẻ · 5 xu",toss(false),5),
          choose("Nhận 3 xu",()=>{earnCoins(3)})
        ],coinsNow());break;
      }
      case "spring":
        prompt("Dòng nước đổi màu khi bạn đến gần. Chọn một cách trao đổi.",[
          choose("Đổi 20 mana lấy 2 tim",()=>{p.hp=Math.min(C.hearts,p.hp+2)},0,20,p.hp<C.hearts),
          choose("Đổi 2 giáp lấy 80 mana",()=>{p.armor-=2;p.armorWait=3.4;setMana(mana+80)},0,0,p.armor>=2&&mana<C.mana.max),
          choose("Uống một ngụm · Hồi 15 mana",takeMana(15),0,0,mana<C.mana.max)
        ],coinsNow());break;
      case "forge":
        prompt("Lò than còn đủ nóng để rèn một món trong lượt này.",[
          choose("Đai giáp · +1 giáp tối đa",()=>{p.maxArmor++;p.armor++}),
          choose("Giày gió · +8% tốc độ chạy",()=>{C.playerSpeed*=1.08})
        ]);break;
      case "gate":
        prompt("Bước qua cổng để tới thẳng phòng "+(floor.boss===null?"cuối màn":"trùm")+". Quái trong phòng đích vẫn chờ bạn.",[
          choose("Qua cổng ngay",()=>{enterRoom(floor.exit+1,true,C.width/2,midY);return "Đã qua cổng"}),
          choose("Phá cổng · Nhận 10 xu",()=>{earnCoins(10)})
        ]);break;
      case "nest":
        prompt("Một đom đóm non đang tìm đàn. Chia mana để dẫn nó đi cùng đến cuối lượt chơi.",[
          choose("Kết bạn · 30 mana",()=>{addFlies(1);orbit();return "+1 đom đóm"},0,30),
          choose("Thả về tổ · Hồi 40 mana",takeMana(40),0,0,mana<C.mana.max)
        ],coinsNow());break;
      case "clock":
        prompt("Chỉnh một bánh răng để rút ngắn thời gian hồi chiêu đến cuối lượt chơi.",[
          choose("Hồi chiêu Q nhanh hơn · −12% thời gian",()=>{skillMax*=.88;skillCd*=.88;updateSkillHud();return "Thời gian hồi Q −12%"}),
          choose("Hồi lướt nhanh hơn · −15% thời gian",()=>{C.dash.cooldown*=.85;p.dashCd*=.85;return "Thời gian hồi lướt −15%"})
        ]);break;
    }
  }
  return {label,mark,draw,open,cleared};
})();
