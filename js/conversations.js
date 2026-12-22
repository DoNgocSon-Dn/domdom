"use strict";

// Mỗi chuyện có hai câu đáp của người chơi. Mỗi đáp dẫn tới một lời và nét mặt riêng.
// Chỉ nhớ lượt trò chuyện trong phiên, không ghi các câu đã nghe vào hdd_save.
const conversations=(()=>{
  const stories={
    den:[
      ["Đố bạn, sao chiếc đèn cuối hành lang cứ chớp ba lần mỗi tối?","smirk",
        ["Có đóm trốn trong đó?","Bạn thấy bé Bấc rồi à? Nó chớp ba lần để chúc bạn ngủ ngon đấy.","happy"],
        ["Đèn sắp tắt rồi!","Suỵt, đừng thay bấc! Có một bạn nhỏ đang tập viết tên mình bằng ánh sáng.","shy"]],
      ["Mình đang đặt tên cho bé đóm ngủ gật trong túi áo. Bạn chọn giúp mình đi!","excited",
        ["Gọi là Mí Dí.","Mí Dí ơi… Ơ, nghe tên mình xong nó nhắm mắt luôn rồi!","happy"],
        ["Gọi là Sao Mai.","Tên đẹp quá. Mai mình thử nhờ Sao Mai đánh thức cả đội nhé.","calm"]]
    ],
    suong:[
      ["Suỵt… mình sắp biết ai đánh cắp mùa đông rồi. Bạn đọc đến trang mấy?","focused",
        ["Kính bạn lệch kìa.","Ơ… trên má mình còn in số trang không? Mình chỉ nhắm mắt một lát thôi.","shy"],
        ["Cho mình đọc cùng nhé.","Ừm. Ngồi sát lại chút nhé. Mình… để dành nửa chiếc chăn cho bạn rồi.","happy"]],
      ["Bạn có thấy tuyết rơi trên kệ sách không? Mỗi khi mình hồi hộp là…","shy",
        ["Mình ra ngoài nhé?","Khoan… bạn ở lại được không? Mình sẽ cố để tuyết chỉ rơi trong lòng bàn tay.","sad"],
        ["Kết tinh thành hoa được không?","Được chứ! Nhìn này, sáu cánh, mỗi cánh lại tách làm… Ơ, mình nói to quá à?","excited"]]
    ],
    gio:[
      ["Đua tới đài phun nước lần nữa nhé? Lần này mình chấp bạn ba bước!","smirk",
        ["Chấp mình năm bước đi!","Chốt luôn! Mình còn dư thời gian quay lại vẫy tay chào bạn đấy.","happy"],
        ["Nãy bạn thua mà?","Hứ! Mình chỉ chậm có nửa bước… Thôi được, bạn thắng. Đua lại đi!","shy"]],
      ["Thấy đường kiếm vừa rồi chứ? Một nhát chẻ đôi chiếc lá. Mấy điểm nào?","smirk",
        ["Mười điểm!","Biết ngay mà! Nhìn kỹ nhé, lần này mình sẽ khắc tên bạn lên lá.","excited"],
        ["Lá còn nguyên trên tóc bạn kìa.","Hừm… Cái lá này giỏi né đấy. Đưa đây, mình đấu lại với nó!","shy"]]
    ],
    lua:[
      ["Ta đang tập chào kiểu hiệp sĩ. Ngươi chọn một động tác kết thúc xem!","focused",
        ["Đặt tay lên tim.","Đúng điệu lắm. Ta xin hứa sẽ giữ ấm cả chỗ ngồi bên lò cho ngươi.","happy"],
        ["Nháy mắt một cái.","Ta vừa nháy đấy. À… quên mất, ta vẫn còn đội mũ giáp.","shy"]],
      ["Trong khiên của ta có tiếng cộc cộc. Ngươi nghe thấy chứ?","calm",
        ["Gõ đáp lại nào.","Cộc, cộc, cộc! Một bé đóm đang tập đánh trống. Ta có nhạc diễu hành rồi!","excited"],
        ["Thử nhìn mặt sau đi.","Ồ, hạt dẻ rơi vào quai khiên. Thảo nào chú sóc cứ đi theo ta.","shy"]]
    ],
    kysu:[
      ["Cơ giáp mới học được một điệu nhảy. Bạn muốn xem đoạn nào?","excited",
        ["Xoay một vòng!","Vù… khoan, cái ghế cũng xoay theo! Mình quên tháo nam châm ở chân rồi.","shy"],
        ["Lắc lư hai tay.","Cạch cạch! Cả xưởng đang vỗ nhịp theo đấy. Bạn làm biên đạo đi!","happy"]],
      ["Mình vừa lắp một cái nút màu hồng. Viết gì lên nút bây giờ?","focused",
        ["Ôm một cái.","Bíp! Hai tay khép lại vừa đủ ôm một chú gấu bông. Chuẩn luôn.","happy"],
        ["Nghỉ giải lao.","Ý hay! Ơ, nó vừa tự rót trà cho nó. Phần của mình đâu?","shy"]]
    ],
    ninja:[
      ["Mình ẩn thân kỹ thế mà bạn vẫn tìm ra. Lộ ở đâu vậy?","shy",
        ["Cái đuôi đang vẫy kìa.","…Mình dặn nó đứng im rồi. Tại đám đóm cứ bay qua bay lại đấy.","happy"],
        ["Mình đoán bừa thôi!","Thế thì lần sau mình để phân thân đứng đây. Để xem bạn còn may không.","smirk"]],
      ["Mình có thể lẻn qua cả lâu đài, trừ một chỗ. Đoán xem?","smirk",
        ["Chỗ chú mèo nằm?","Ừ. Mình cứ phải dừng lại gãi cằm cho nó. Nó còn đòi gãi bên kia nữa.","shy"],
        ["Thư viện yên tĩnh?","Mình qua đó nhẹ như cánh hoa. Nhưng qua chuồng mèo thì… meo! Bị bắt ngay.","excited"]]
    ],
    cung:[
      ["Có tiếng chim gọi từ hàng cây. Bạn nghe giống tiếng gì?","focused",
        ["Tuýt tuýt!","Bạn bắt chước giỏi thật! Nó vừa đáp lại rồi. Đến lượt bạn đấy.","excited"],
        ["Tiếng bụng đói…","Suỵt, cái tiếng ấy là bụng mình. Chia đôi bánh hạt dẻ nhé?","shy"]],
      ["Một chú sóc vừa giấu hạt trong mũ mình. Giờ tính sao đây?","calm",
        ["Cho nó mượn mũ.","Vậy hôm nay mình đội lá. Trông cũng ra dáng người rừng lắm chứ!","smirk"],
        ["Đổi hạt lấy quả mọng.","Nó nhận quả mọng rồi. Và… giấu luôn vào mũ mình!","happy"]]
    ],
    hon:[
      ["Ba linh hồn muốn lập một dàn đồng ca. Còn thiếu ai nhỉ?","calm",
        ["Một nhạc trưởng.","Ta thử vung tay rồi. Chúng cứ tưởng đến giờ xuất trận, chạy cả ba hướng.","shy"],
        ["Cho tôi hát cùng!","Tốt quá. Đến đoạn điệp khúc, cả ba đều quên lời. Nhờ bạn đấy.","happy"]],
      ["Có một linh hồn nhỏ sợ bóng tối. Ta nên nói gì với em ấy?","sad",
        ["Bạn cứ nắm tay mình.","Em ấy vừa đưa tay ra rồi. Hơi lạnh một chút, nhưng nắm chặt lắm.","happy"],
        ["Mỗi chúng ta là một ngọn đèn.","Em ấy thử phát sáng rồi. Nhìn kìa, cả ba đang đua nhau làm đèn lồng!","excited"]]
    ],
    kim:[
      ["Cậu thấy con đóm bằng đồng này không? Mình lắp nó theo sách, đến trang cuối mới biết mình cầm ngược.", "shy",
        ["Thế nó bay được chứ?", "Được! Bay lùi. Mình ghi thêm một chương về cách bay lùi luôn rồi!", "excited"],
        ["Để mình giữ cánh cho.", "Cảm ơn cậu. Tay máy giữ được súng, còn vặn con ốc bé tí này thì… á, nó rơi nữa rồi!", "happy"]],
      ["Mình làm ba máy phun sương để tưới cây. Cậu đoán lần thử đầu tiên thế nào?", "excited",
        ["Cây lớn nhanh lắm?", "Chưa kịp tưới cây. Cả ba đứa quay lại tưới đuôi mình!", "shy"],
        ["Cậu chỉnh lại được chưa?", "Rồi! Mình đổi chiều bánh răng. Giờ ba đứa biết bảo vệ mình nữa đó!", "smirk"]]
    ],
    nguyet:[
      ["Ta có một ấm trà và hai tách. Ngươi thích tách nào?","smirk",
        ["Tách có tai thỏ.","Mắt nhìn khá đấy. Đó là tách ta tự nặn… Lẽ ra nó là con dơi.","shy"],
        ["Tách có viền trăng.","Ta cũng thích tách này. Uống cạn sẽ thấy một vầng trăng thứ hai dưới đáy.","happy"]],
      ["Cả vườn đã yên giấc. Ngươi nghĩ mặt trăng có buồn ngủ không?","calm",
        ["Chắc trăng đang ngáp.","Phải rồi. Hóa ra trăng khuyết là vì nó đang ngáp! Ta thích cách ngươi nghĩ.","excited"],
        ["Có người ngắm thì không.","Vậy ngồi đây thêm một lát nhé. Để trăng còn có người bầu bạn.","shy"]]
    ],
    smith:[
      ["Nghe tiếng leng keng kia không? Cháu đoán ai vừa gõ nhịp cùng ta?","happy",
        ["Cô kỹ sư cơ giáp?","Chính xác! Cô bé nhờ ta đệm nhạc cho một cỗ máy đang tập nhảy.","excited"],
        ["Chiếc đe biết hát?","Ta mong thế lắm. Tiếc là chiếc đe chỉ biết một nốt duy nhất thôi.","smirk"]],
      ["Ta có hai chiếc chuông nhỏ xíu. Cháu muốn khắc hình gì lên đó?","focused",
        ["Một cặp đom đóm.","Được! Khi hai đứa bay ngang nhau, chuông sẽ ngân thành một đôi.","happy"],
        ["Một con mèo đang ngủ.","Khắc được rồi, nhưng đừng rung chuông nhé. Kẻo nó thức!","smirk"]]
    ],
    librarian:[
      ["Có một cuốn sách cứ bay khỏi kệ. Bạn nghĩ nó muốn đi đâu?","focused",
        ["Ra vườn tìm hoa.","Quả nhiên là cuốn Bách khoa các loài bướm. Nó đang rủ bướm đậu vào tranh.","happy"],
        ["Đi tìm người đọc.","Nó đang đậu trên vai bạn đấy. Lại còn tự mở đến chương hay nhất nữa!","excited"]],
      ["Bạn chọn giúp tôi một vật để đánh dấu trang nhé?","calm",
        ["Một chiếc lá thu.","Ôi, gân lá giống hệt lối đi trong hầm. Tôi sẽ kẹp nó vào tập bản đồ.","happy"],
        ["Một bông tuyết.","Bạn cũng có ý giống cô phù thủy rồi. Tập thơ lần trước vẫn còn ướt đấy.","shy"]]
    ],
    quest:[
      ["Tôi đang tập đọc lời tuyên dương. Bạn thử làm khán giả nhé!","focused",
        ["Vỗ tay thật to.","Cảm ơn, cảm ơn! Khoan đã… tôi còn chưa kịp đọc tên người nhận mà!","shy"],
        ["Xin mời ngài bắt đầu.","Xin trao danh hiệu Người kiên nhẫn nhất cho… bạn! Chẳng ai chịu nghe tôi tập cả.","happy"]],
      ["Chú cáo nhỏ muốn nhận nhiệm vụ đầu tiên. Giao gì cho nó đây?","calm",
        ["Mang thư đi khắp thành.","Thư đến nơi rồi. Trên mỗi phong bì có thêm một dấu chân bé xíu.","happy"],
        ["Tìm đồ thất lạc.","Tuyệt! Nó vừa tìm được đôi tất mà chính nó giấu dưới ngai vàng.","excited"]]
    ],
    gardener:[
      ["Tôi nghe nói cây lớn nhanh khi nghe hát. Bạn chọn bài nào?","happy",
        ["Một khúc ru ngủ.","Ôi, cả luống cụp lá lại rồi. Ta nói nhỏ thôi cho tụi nhỏ ngủ nhé.","calm"],
        ["Bài ca mùa mưa.","Đám lá đang đung đưa kìa. Tới điệp khúc, tôi sẽ phụ họa bằng bình tưới!","excited"]],
      ["Ai đó để lại một hàng dấu chân trên luống đất. Thám tử đoán xem?","focused",
        ["Chắc là mèo.","Đúng rồi! Nhìn cái đuôi ló ra sau chậu húng kìa. Bắt quả tang nhé!","smirk"],
        ["Một đám nấm biết đi.","Nếu gặp chúng thì gọi tôi nhé. Tôi muốn hỏi đường đến Đầm Nấm Mưa.","happy"]]
    ],
    walker:[
      ["Một chú cá cứ bơi theo bóng tôi bên bờ hồ. Bạn nghĩ sao?","calm",
        ["Nó muốn kết bạn.","Thế mai tôi sẽ tới đây sớm hơn. Biết đâu nó cũng đang chờ tôi!","happy"],
        ["Nó đang đua với bạn.","Thảo nào! Hễ tôi dừng, nó lại quay về vạch xuất phát.","excited"]],
      ["Hôm nay tôi muốn tặng đài phun nước một điều ước. Bạn ước gì?","happy",
        ["Mong mọi người bình an.","Tôi cũng ước thế. Hai điều ước giống nhau chắc sẽ được nghe rõ hơn.","calm"],
        ["Ước được ngủ nướng.","Ôi, xin ước thêm một lần hộ tôi. Đàn chim cứ gọi tôi dậy từ lúc trời mờ sương!","shy"]]
    ]
  };

  const greetings={
    den:"Bé đóm trên vai bạn sáng ghê. Cho mình mượn nó soi đường một lát nhé?",
    suong:"Mình vừa làm tuyết rơi trong thư viện. Nhờ bạn giữ bí mật với thủ thư nha.",
    gio:"Đến đúng lúc lắm! Mình vừa nghĩ ra một chiêu. Hứa là đừng chớp mắt nhé!",
    lua:"Thật mừng khi thấy ngươi về. Lại đây sưởi ấm một chút nào.",
    kysu:"Suỵt, cơ giáp đang ngủ. Bạn nghe tiếng nó ngáy bằng ống hơi không?",
    ninja:"Bạn tìm ra mình rồi à? Được thôi, hôm nay bạn thắng.",
    cung:"Chào bạn! Chú chim trên cành nhờ mình chào thêm một tiếng nữa đấy.",
    hon:"Ba người bạn nhỏ của ta vừa đồng loạt cúi chào. Bạn thấy chứ?",
    kim:"Cậu đến đúng lúc lắm! Giữ giúp mình con đóm này với, mình quên lắp phanh rồi!",
    nguyet:"Ngươi đến vừa lúc lắm. Tách trà bên cửa sổ vẫn còn ấm."
  };
  const residents={
    smith:["Thợ rèn","Xưởng cơ khí","Ngắm nghía một chút đi. Ta vừa đánh bóng cả đàn đóm cho sáng lấp lánh!","Xem trang bị","smith",
      "Muốn rèn món nhặt trong hầm thì dọn sạch phòng rồi nhấn B. Chọn món đồ và vào lò rèn nhé."],
    librarian:["Thủ thư","Thư viện","Bạn có thấy một cuốn sách nhỏ màu xanh không? Nó lại trốn giờ xếp kệ rồi.","Mở sách hướng dẫn","book",
      "Qua màn, bạn chọn một trong ba ấn. Ba ấn cùng hệ sẽ mở cộng hưởng. Nhấn V trong hầm để xem lại."],
    quest:["Hiệp sĩ nhiệm vụ","Đại điện","Để tôi tìm cuộn giấy của bạn… À, nó nằm dưới cằm chú cáo đang ngủ!","Xem nhiệm vụ","quest",
      "Khi nhận thưởng mở khóa cáo hoặc cú, hãy sang Vườn anh đào và chọn bạn đồng hành ở chuồng thú."],
    gardener:["Người làm vườn","Vườn thảo dược","Bạn ngửi thấy mùi lá mới không? Sáng nay tôi vừa tưới cả vườn đấy.","Bán cá","gardener",
      "Gieo hạt ở những luống đất bên cạnh tôi. Nâng cấp nhà kính tại ngai vàng thì lứa mới sẽ chín nhanh hơn đấy."],
    walker:["Khách dạo vườn","Vườn Hoàng Gia","Mỗi lần đi hết một vòng, tôi lại phát hiện thêm một chiếc lá hình trái tim.",null,null,
      "Thử ngồi trên ghế đá bên phải đài phun nước nhé. Chờ một chút, đám đóm sẽ mang quà đến cho bạn!"]
  };
  const memory=new Map();
  function talk(id,name,sub,lines,service,details){
    let m=memory.get(id);
    if(!m){m={visit:0,story:0};memory.set(id,m)}
    let greeting=lines[m.visit++%lines.length];
    if(greeting[0]===m.lastLine)greeting=lines.find(([line])=>line!==m.lastLine)||greeting;
    m.lastLine=greeting[0];
    const show=(text,mood,rows,typewrite=true)=>panel(name,text,rows,{portrait:id,sub,mood,typewrite});
    const back=["Quay lại",home];
    const more=["Chuyện khác",ask];
    function home(){
      show(...greeting,[["Trò chuyện",ask],service,[details[0],()=>show(details[1],details[2],[back,service],details[3])]]);
    }
    function ask(){
      const pool=stories[id], [question,mood,...answers]=pool[m.story];
      m.story=(m.story+1)%pool.length;
      const choices=answers.map(([choice,line,reaction])=>[choice,()=>show(line,reaction,[more,back,service])]);
      show(question,mood,[...choices,back]);
    }
    home();
  }
  function hero(h){
    const id=h.id,def=C.heroes.find(d=>d.id===id),life=HERO_LIFE[id],s=legacy.skillFor(def);
    const active=["Work","Practice","Rest"].includes(h.saved?.state);
    const sub=life.zone+(active?" · "+h.act[1]:"");
    const lines=[[greetings[id],"happy"]];
    // Lời mở đầu phản ánh việc đang làm. Lần gặp sau còn có lời riêng của từng người.
    if(active&&h.act[4]!=="…")lines.unshift([h.act[4],h.act[5]]);
    else{
      const rest=life.acts.find(a=>a[0]==="Rest");
      lines.push([rest[4],rest[5]]);
    }
    const select=["Chọn anh hùng này",()=>{closePanel();selectHero(id);save.hero=id;persist()}];
    const count=def.count+save.upgrades.flies-Number(save.equipment.weapon==="spear");
    const stats=(def.hearts+save.upgrades.hp)+" tim · "+count+" đom đóm · Tốc độ "+def.playerSpeed+" · Lướt "+def.distance+
      "\nQ · "+s.name+" · "+s.cost+" mana · Hồi "+s.cooldown+" giây\n"+def.description;
    talk(id,def.name,sub,lines,select,["Chỉ số và kỹ năng",stats,"focused",false]);
  }
  function riddle(){
    const id="walker", [name,sub]=residents[id];
    const result=correct=>panel(name,correct?"Đúng rồi! Bốn trùm mỗi lượt Hành trình, còn Boss Rush có đủ mười hai.":"Mỗi vùng có ba trùm và ta có bốn vùng. Tất cả là mười hai đấy!",
      [["Quay lại",()=>npc(id)]],{portrait:id,sub,mood:correct?"excited":"smirk"});
    panel(name,"Đố bạn, phải vượt qua bao nhiêu trùm mới thắng được Boss Rush?",[
      ["Bốn trùm",()=>result(false)],["Mười hai trùm",()=>result(true)],["Quay lại",()=>npc(id)]
    ],{portrait:id,sub,mood:"smirk"});
  }
  function npc(id){
    const n=hubState.npcs.find(v=>v.id===id);
    if(!n)return;
    n.dir=Math.atan2(p.x-n.x,p.y-n.y);n.act="idle";
    const [name,sub,welcome,label,station,tip]=residents[id];
    const ready=id==="quest"&&save.quest.ready;
    const service=station?[ready?"Xem phần thưởng":label,()=>stationMenu(station)]:["Đố vui",riddle];
    const lines=[[welcome,"happy"],[n.line,"calm"]];
    if(ready)lines.unshift(["Tôi trông bạn mãi! Phần thưởng của bạn đã sẵn sàng rồi đấy.","excited"]);
    talk(id,name,sub,lines,service,["Xin một mẹo",tip,"focused"]);
  }
  return {hero,npc};
})();
