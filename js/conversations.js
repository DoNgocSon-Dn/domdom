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
      ["Suỵt… tớ sắp biết ai đánh cắp mùa đông rồi. Cậu đọc đến trang mấy?","focused",
        ["Kính cậu lệch kìa.","Ơ… trên má tớ còn in số trang không? Tớ chỉ nhắm mắt một lát thôi.","shy"],
        ["Cho tớ đọc cùng nhé.","Ừm. Ngồi sát lại chút nhé. Tớ… để dành nửa chiếc chăn cho cậu rồi.","happy"]],
      ["Cậu có thấy tuyết rơi trên kệ sách không? Mỗi khi tớ hồi hộp là…","shy",
        ["Tớ ra ngoài nhé?","Khoan… cậu ở lại được không? Tớ sẽ cố để tuyết chỉ rơi trong lòng bàn tay.","sad"],
        ["Kết tinh thành hoa được không?","Được chứ! Nhìn này, sáu cánh, mỗi cánh lại tách làm… Ơ, tớ nói to quá à?","excited"]]
    ],
    gio:[
      ["Đua tới đài phun nước lần nữa nhé? Lần này tớ chấp cậu ba bước!","smirk",
        ["Chấp tớ năm bước đi!","Chốt luôn! Tớ còn dư thời gian quay lại vẫy tay chào cậu đấy.","happy"],
        ["Nãy cậu thua mà?","Hứ! Tớ chỉ chậm có nửa bước… Thôi được, cậu thắng. Đua lại đi!","shy"]],
      ["Thấy đường kiếm vừa rồi chứ? Một nhát chẻ đôi chiếc lá. Mấy điểm nào?","smirk",
        ["Mười điểm!","Biết ngay mà! Nhìn kỹ nhé, lần này tớ sẽ khắc tên cậu lên lá.","excited"],
        ["Lá còn nguyên trên tóc cậu kìa.","Hừm… Cái lá này giỏi né đấy. Đưa đây, tớ đấu lại với nó!","shy"]]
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
      ["Ơ, con chuồn chuồn kia bay lùi được kìa! Để mình thử đảo chiều cánh đóm nha?","excited",
        ["Gạt cần thử đi!","Bíp! Nó bay lùi thật! Ủa… sao cả bảy đứa lại đậu lên tóc bạn thế?","happy"],
        ["Bảy đèn này để làm gì?","Mỗi đèn là một bé đóm. Nhìn nè, đèn cuối vừa sáng! Bé Út về rồi!","excited"]],
      ["Bạn thấy bánh răng trên tóc mình không? Người Lùn Lõi Đồng tụi mình tự rèn chiếc đầu tiên khi còn bé xíu!","happy",
        ["Cái của bạn chạy được à?","Xoay thử đi! Nghe tiếng tách chưa? Mình giấu cả hộp nhạc trong đó đấy!","smirk"],
        ["Bạn còn giữ món đồ đầu tiên không?","Đây, bé Út! Hồi mới ráp nó chỉ biết bay vòng tròn. Giờ nó dạy cả đàn nhảy rồi!","excited"]]
    ],
    ninja:[
      ["Rõ ràng ta đã giấu cả hai tai. Sao ngươi vẫn tìm ra?","shy",
        ["Cái đuôi đang vẫy kìa.","Ta đã dặn nó nằm im rồi mà… Đừng có cười!","happy"],
        ["Tôi đoán bừa thôi!","Lần sau ta để phân thân đứng đây. Để xem ngươi còn may thế không.","smirk"]],
      ["Ta có thể lẻn qua cả lâu đài, trừ một chỗ. Đoán xem?","smirk",
        ["Chỗ chú mèo nằm?","Ừ. Ta cứ phải dừng lại gãi cằm cho nó. Nó còn đòi gãi bên kia nữa.","shy"],
        ["Thư viện yên tĩnh?","Ta qua đó nhẹ như cánh hoa. Nhưng qua chuồng mèo thì… meo! Bị bắt ngay.","excited"]]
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
      ["Dưới hầm có tiếng chân. Ba nhịp, rồi im. Ngươi làm gì?","focused",
        ["Dừng lại nghe.","Đúng. Nhịp thứ tư ở sau lưng.","calm"],
        ["Quay lại ngay.","Chậm một nhịp thôi. Để ta giữ phía sau.","focused"]],
      ["Ta từng để lạc một người ở cửa hầm này.","sad",
        ["Vì thế anh vẫn đứng đây?","Ừ. Ta đợi người cuối cùng trở về.","calm"],
        ["Lần này tôi sẽ canh cùng anh.","Được. Giao cửa đông cho ngươi.","happy"]]
    ],
    kim:[
      ["Cậu thấy con đóm bằng đồng này không? Tớ lắp nó theo sách, đến trang cuối mới biết tớ cầm ngược.", "shy",
        ["Thế nó bay được chứ?", "Được! Bay lùi. Tớ ghi thêm một chương về cách bay lùi luôn rồi!", "excited"],
        ["Để tớ giữ cánh cho.", "Cảm ơn cậu. Tay máy giữ được súng, còn vặn con ốc bé tí này thì… á, nó rơi nữa rồi!", "happy"]],
      ["Tớ làm ba máy phun sương để tưới cây. Cậu đoán lần thử đầu tiên thế nào?", "excited",
        ["Cây lớn nhanh lắm?", "Chưa kịp tưới cây. Cả ba đứa quay lại tưới đuôi tớ!", "shy"],
        ["Cậu chỉnh lại được chưa?", "Rồi! Tớ đổi chiều bánh răng. Giờ ba đứa biết bảo vệ tớ nữa đó!", "smirk"]]
    ],
    nguyet:[
      ["Ta có một ấm trà và hai tách. Ngươi thích tách nào?","smirk",
        ["Tách có tai thỏ.","Mắt nhìn khá đấy. Đó là tách ta tự nặn… Lẽ ra nó là con dơi.","shy"],
        ["Tách có viền trăng.","Ta cũng thích tách này. Uống cạn sẽ thấy một vầng trăng thứ hai dưới đáy.","happy"]],
      ["Có người bảo ta cưỡi trăng chỉ để khỏi lấm giày.","calm",
        ["Họ nói đúng chứ?","Đương nhiên. Ngươi có biết đôi hài này thêu mất mấy tháng không?","excited"],
        ["Thế sao hôm trước ngài đi bộ?","Hôm ấy ngươi bị trẹo chân. Chẳng lẽ ta bỏ ngươi lại?","shy"]]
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
      ["Cô cứ hát là lá cụp hết cả xuống. Con nghe thử xem có phải cô hát dở lắm không?","shy",
        ["Chắc tại cô hát ru.","À, phải rồi! Hèn chi thằng bé nhà cô cũng ngủ ngon lành.","happy"],
        ["Để con hát phụ cô.","Được, con hát đi. Cô gõ nhịp bằng cái gáo dừa này.","excited"]],
      ["Con coi kìa, cô vừa vun đất xong đã có đứa giẫm lên. Bốn chân bé tí.","focused",
        ["Con thấy cái đuôi sau chậu húng.","Mướp! Ra đây cô xem chân nào. Lại mang đất lên giường cho coi.","smirk"],
        ["Hay là nấm mọc chân?","Thì con cứ vén lá lên. Có cái nấm nào biết kêu meo meo không?","happy"]]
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
    den:["Bấc ơi, xuống nào. Đấy, nó cứ nhận ra cậu là đòi đậu lên vai.","happy"],
    suong:["Cậu có khăn tay không? Kính tớ lại mờ rồi.","shy"],
    gio:["Cậu tới muộn một hiệp rồi. Cầm kiếm lên, tớ cho gỡ!","smirk"],
    lua:["Lại đây, đứng sau khiên ta. Gió bên ấy lùa buốt lắm.","calm"],
    kysu:["Ê, nghe thử này! Tiếng cánh con Út y hệt tiếng dế dưới chân đe!","excited"],
    ninja:["Bắt được cái đuôi thôi mà. Chưa tính là bắt được ta đâu.","smirk"],
    cung:["Khoan bước. Dưới chân cậu có tổ chim.","calm"],
    hon:["Cửa đã khép. Nói đi.","focused"],
    kim:["Cậu giữ hộ tớ cái lò xo… Ơ, nó bay qua đầu cậu rồi. Thấy nó rơi đâu không?","shy"],
    nguyet:["Được rồi, ta cho phép ngươi ngắm thêm một lát. Ta nói vầng trăng kia.","smirk"]
  };
  const residents={
    smith:["Thợ rèn","Xưởng cơ khí","Đứng xa cái đe ra, cháu. Tia lửa bắn thủng áo đấy.","Xem trang bị","smith",
      "Dọn sạch phòng rồi nhấn B, cháu nhé. Chọn món cần rèn, phần còn lại cứ để lò lo."],
    librarian:["Thủ thư","Thư viện","Khẽ thôi… Quyển bìa xanh vừa chịu nằm yên trên kệ.","Mở sách hướng dẫn","book",
      "Qua màn, bạn chọn một trong ba ấn. Ba ấn cùng hệ sẽ mở cộng hưởng. Nhấn V trong hầm để xem lại."],
    quest:["Hiệp sĩ nhiệm vụ","Đại điện","À, tìm được rồi! Con cáo nhà ai nằm đè lên cả xấp giấy của tôi.","Xem nhiệm vụ","quest",
      "Khi nhận thưởng mở khóa cáo hoặc cú, hãy sang Vườn anh đào và chọn bạn đồng hành ở chuồng thú."],
    gardener:["Người làm vườn","Vườn thảo dược","Đi vòng qua đây con, luống bạc hà mới nhú đấy.","Bán cá","gardener",
      "Con gieo ở luống ngay bên cạnh cô nhé. Muốn cây mau lớn thì tới ngai vàng nâng cấp nhà kính nhé."],
    walker:["Họa sĩ ven hồ","Hồ cá","Khoan, cứ đứng thế một chút. Bóng bạn trên mặt hồ vừa khít chỗ trống trong tranh.",null,null,
      "Thử ngồi trên ghế đá bên phải đài phun nước nhé. Chờ một chút, đám đóm sẽ mang quà đến cho bạn!"]
  };
  // Cùng phiên trực nhưng mỗi người có chuyên môn và chuyện riêng.
  const watches={
    west:["Đi sát bên này. Bậc ngoài trơn.","Khoan bước. Để tôi gạt cánh cửa ra đã.","Giữa đêm mà đèn tắt, bạn sẽ làm gì?","Che gió trước.","Đúng rồi. Tay tôi cũng đầy vết sáp vì quên điều đó.","Gọi Vân.","Cô ấy sẽ lấy khiên chắn gió hộ tôi."],
    east:["Này, qua bên trái tôi một chút. Giáo dài, xoay trở khó lắm.","Trực cứ bảo tôi nghe nhầm. Tiếng giày của anh ấy thì lẫn đi đâu được.","Bạn nghe bao nhiêu tiếng chân?","Có hai người.","Một người thôi. Người kia là tiếng vọng.","Chỉ một.","Tai thính đấy. Bước sau luôn nhẹ hơn bước trước."],
    royal:["Nép sau khiên đi. Đừng thò đầu ra, ta vẫn thấy tóc kìa.","Đưa vai vào đỡ. Cứ ghì bằng cổ tay thì chưa hết ca đã mỏi.","Khiên nặng nhất ở đâu?","Ở tay cầm.","Đúng. Lỏng một đinh là tay run cả buổi.","Ở mặt khiên.","Nặng thật, nhưng tựa được vào vai."],
    scribe:["Bảy, tám… Khoan, đừng nói số nào hết. Tôi sắp đếm xong rồi.","Mỗi xu một dòng. Lệch một xu là tôi thức tới sáng.","Dấu sáp có vết xước. Bạn nhìn ra gì?","Vết móng.","Chú cáo lại trèo lên đây rồi.","Một chữ ký.","Chữ ký của ai mà có cả đệm thịt thế?"],
    armorer:["Coi chừng cạnh giáp. Cứ đưa đây tôi cầm cho.","Miếng thép này trông xấu thật. Nhưng người mặc nó hôm ấy còn về ăn cơm được.","Có nên xóa hết vết xước này?","Giữ một vết.","Tôi cũng định giữ vết đầu tiên.","Đánh bóng đi.","Được. Tôi sẽ khắc ngày ấy vào mặt trong."],
    scout:["Đứng yên… Trên vai bạn có con đóm cánh xanh. Nhìn từ đây rõ từng đốm luôn!","Thấy chớp sáng trên mái nhà kính không? Tôi đoán cô cáo lại thử máy.","Có gì trên ngọn cây kia?","Một con chim.","Nó mang thư. Thấy dải đỏ ở chân chứ?","Một chiếc lá.","Lá mà biết rỉa lông à? Nhìn lần nữa xem."],
    supply:["Mười, mười một… Này, nhìn dưới chân xem có mũi tên nào không?","Mưa thì bọc kỹ phần lông tên. Đầu sắt ướt còn lau được.","Chọn lông tên màu gì?","Xanh lá.","Hợp ý chàng cung thủ. Nhưng khó nhặt trong cỏ lắm.","Đỏ son.","Tuyệt. Bắn trượt vẫn tìm được ngay."]
  };
  const guardStories={
    "west": [
      "Từ lúc treo đèn thấp xuống, tôi cứ phải cúi chào mỗi lần qua cửa.",
      "smirk",
      [
        "Treo cao lên là xong mà.",
        "Cao hơn thì đám nhóc đi lấy nước lại chẳng thấy đường. Thôi, tôi chịu khó cúi vậy.",
        "happy"
      ],
      [
        "Trán anh đỏ kìa.",
        "Ừ. Nãy tôi quên chào.",
        "shy"
      ]
    ],
    "east": [
      "Trực vừa nhờ tôi dạy cách nghe bước chân. Khó ở chỗ anh ấy cứ đi theo hỏi liên mồm.",
      "smirk",
      [
        "Cứ bảo anh ấy đứng yên.",
        "Tôi thử rồi. Anh ấy đứng yên thật, còn miệng thì vẫn hỏi.",
        "happy"
      ],
      [
        "Nghe được cả tiếng tôi à?",
        "Từ bậc thứ ba. Gót giày bên phải của bạn kêu cọt kẹt.",
        "focused"
      ]
    ],
    "royal": [
      "Đám lính mới vừa mượn khiên của ta đi một lát. Giờ nó có mùi hành.",
      "focused",
      [
        "Họ lấy làm bàn ăn à?",
        "Ừ. Còn để phần ta hai cái bánh. Lần này ta tha.",
        "happy"
      ],
      [
        "Có khi họ đem nướng bánh.",
        "Đứa nào dám bén lửa gần dây da là tự khâu lại cả đội đấy.",
        "smirk"
      ]
    ],
    "scribe": [
      "Tôi vừa phát hiện một khoản chi rất lạ. Ba xu mua… ba xu.",
      "focused",
      [
        "Ai ghi thế?",
        "Chữ tôi. Thế mới khổ.",
        "shy"
      ],
      [
        "Mua ba đồng xu cổ chăng?",
        "Phải rồi, tiền cổ cho thư viện! Cứu tôi một đêm lục sổ đấy.",
        "excited"
      ]
    ],
    "armorer": [
      "Hôm nay có cậu lính nhờ tôi nới giáp. Cậu ta nhất quyết bảo mình cao lên.",
      "smirk",
      [
        "Thế anh nới chỗ nào?",
        "Ngang bụng. Tôi cũng chẳng hỏi thêm.",
        "happy"
      ],
      [
        "Tôi đoán là do bánh ở bếp.",
        "Suỵt, tôi cũng vừa phải nới một nấc đây.",
        "shy"
      ]
    ],
    "scout": [
      "Tôi vừa thấy hai cái tai ló lên sau bờ tường. Một cái có nơ.",
      "focused",
      [
        "Cô mèo đấy.",
        "Biết ngay! Lần trước cô ấy nấp kỹ đến mức tôi chào nhầm cái đuôi.",
        "happy"
      ],
      [
        "Ống nhòm để đâu?",
        "Đây, vặn vòng đồng này. Nhẹ thôi, lần trước tôi vặn rơi cả kính.",
        "shy"
      ]
    ],
    "supply": [
      "Ai đem bó tên của tôi buộc nơ thế này? Gỡ mãi chẳng ra.",
      "focused",
      [
        "Để tôi gỡ thử.",
        "Kéo cái đầu ngắn ấy. Ấy, được rồi! Tôi cứ kéo đầu dài.",
        "excited"
      ],
      [
        "Cắt luôn đi.",
        "Tiếc lắm. Dây đẹp thế này mang về buộc tóc cho con bé nhà tôi vừa xinh.",
        "happy"
      ]
    ]
  };
  for(const [id,[a,b,q,x,rx,y,ry]] of Object.entries(watches)){
    const [,name]=posts.find(row=>row[0]===id);
    const zone=["west","east"].includes(id)?"Cửa ra vườn":["royal","scribe"].includes(id)?"Đại điện":"Xưởng cơ khí";
    residents[id]=[name,"Lính gác · "+zone,a,"Sổ việc",null,b];
    stories[id]=[[q,"focused",[x,rx,"happy"],[y,ry,"smirk"]],guardStories[id]];
  }
  const memory=new Map();
  function talk(id,name,sub,lines,service,details,extra=[]){
    let m=memory.get(id);
    if(!m){m={visit:0,story:0};memory.set(id,m)}
    let greeting=lines[m.visit++%lines.length];
    if(greeting[0]===m.lastLine)greeting=lines.find(([line])=>line!==m.lastLine)||greeting;
    m.lastLine=greeting[0];
    const reply=castleJobs.takeReply(id);
    if(reply)greeting=[reply,"focused"];
    const show=(text,mood,rows,typewrite=true)=>panel(name,text,rows,{portrait:id,sub,mood,typewrite});
    const back=["Quay lại",home];
    const more=["Chuyện khác",ask];
    function home(){
      show(...greeting,[["Trò chuyện",ask],...(service?[service]:[]),[details[0],()=>show(details[1],details[2],[back,service].filter(Boolean),details[3])],...extra]);
    }
    function ask(){
      const pool=stories[id], [question,mood,...answers]=pool[m.story];
      m.story=(m.story+1)%pool.length;
      const choices=answers.map(([choice,line,reaction])=>[choice,()=>show(line,reaction,[more,back,service].filter(Boolean))]);
      show(question,mood,[...choices,back]);
    }
    home();
  }
  function hero(h){
    const id=h.id,def=C.heroes.find(d=>d.id===id),life=HERO_LIFE[id],s=legacy.skillFor(def);
    const active=["Work","Practice","Rest"].includes(h.saved?.state);
    const sub=life.zone+(active?" · "+h.act[1]:"");
    const lines=[greetings[id]];
    // Lời mở đầu phản ánh việc đang làm. Lần gặp sau còn có lời riêng của từng người.
    if(active&&h.act[4]!=="…")lines.unshift([h.act[4],h.act[5]]);
    else{
      const next=h.then?.act||h.act||life.acts[0];
      lines.push([next[4],next[5]]);
    }
    const select=typeof accountRank!=="undefined"?accountRank.choice(id):["Chọn anh hùng này",()=>{closePanel();selectHero(id);save.hero=id;persist()}];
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
    n.dir=Math.atan2(p.x-n.x,p.y-n.y);
    const [name,sub,welcome,label,station,tip]=residents[id];
    const ready=id==="quest"&&save.quest.ready;
    const state=castleJobs.status(id);
    const job=state==="paid"?null:[({offer:"Nhận việc",active:"Tiến độ",ready:"Trả nhiệm vụ"})[state]+" · "+castleJobs.entries[id][0],()=>castleJobs.open(id)];
    const service=station?[ready?"Xem phần thưởng":label,()=>stationMenu(station)]:id==="walker"?["Đố vui",riddle]:job;
    const second={"smith":"Áo cháu dính muội kìa. Phủi đi, đừng lấy tay chà!","librarian":"Để sách ở mép bàn nhé. Tôi vừa xếp xong theo vần, đừng để nó tự chọn chỗ.","quest":"Lại quên mang bút. Cho tôi mượn cái lông trên mũ một lát được không?","gardener":"Đưa tay đây cô vò cho cái lá. Thơm mát cả buổi luôn.","walker":"Tôi pha đến bát màu thứ năm rồi mà vẫn chưa ra màu cái đuôi cá ấy."};
    const lines=[[welcome,watches[id]?"focused":"happy"],[second[id]||tip,"calm"]];
    if(state==="paid")lines.unshift([castleJobs.entries[id][6],"happy"]);
    if(state==="ready")lines.unshift([castleJobs.entries[id][6],"excited"]);
    if(ready)lines.unshift(["À, người hạ trùm đây rồi! Tôi vừa đóng dấu xong, nhận thưởng luôn nhé?","excited"]);
    const detail=watches[id]?["Bảng nhiệm vụ",castleJobs.journal]:job;
    talk(id,name,sub+" · "+n.task,lines,service,["Xin một mẹo",watches[id]?"Dấu ! vàng là việc mới. Dấu ✓ xanh là việc có thể trả. Mở Bảng nhiệm vụ để xem tiến độ.":tip,"focused"],detail?[detail]:[]);
  }
  return {hero,npc,station:id=>residents[id][1]};
})();

// hdd_save.jobs lưu số lần đã làm. Không có khóa = chưa nhận, -1 = đã lĩnh thưởng.
const castleJobs=(()=>{
  const entries={
    smith:["Thử thép","dummy",6,14,"Ta bọc thử thép mới lên hình nộm rồi. Cháu cứ đánh hết sức, hỏng ta chịu.","Đánh trúng hình nộm ở sân luyện kiếm phía tây nam 6 lần.","Sáu nhát mà chỉ lõm ngần này. Được, mai ta rèn khiên!"],
    librarian:["Nét mực băng","suong",1,10,"Tên tác giả biến mất rồi. Lần trước Sương hắt hơi, tôi thấy mấy chữ hiện ra. Nhờ cô ấy thử lại xem.","Gặp Phù Thủy Sương trong thư viện, hoặc nhận việc khi đang chơi cô ấy.","Đọc được rồi. Để tôi chép lại ngay, kẻo ấm lên lại mất."],
    quest:["Hai chốt gác","west",1,10,"Trực vừa đưa người bị thương đi. Tôi còn thiếu tên anh ấy trong sổ đổi ca, bạn ghé xem anh ấy về chưa nhé.","Nói chuyện với Trực ở bên trái cửa ra vườn.","Trực về rồi à? Tốt quá. Tôi còn để dành cho anh ấy bát cháo."],
    gardener:["Lứa bạc hà","harvest",1,12,"Con hái giúp cô một lứa nhé. Nhớ chừa gốc, mấy hôm nữa lại có mà hái.","Thu hoạch một lần ở vườn thảo dược. Bạn giữ phần lá.","Khéo tay quá. Chỗ lá này con cứ giữ, cô cần mỗi cái gốc thôi."],
    walker:["Màu vảy cá","catch",1,12,"Cứ ngoi lên là nó quẫy đục cả nước. Bạn câu một con cho tôi nhìn gần chút được không?","Câu thành công một con ở hồ cá phía đông nam.","Viền đuôi màu mật ong! Thế mà tôi cứ pha thêm đỏ mãi."],
    west:["Lửa dẫn đường","east",1,8,"Đèn phía tôi sáng rồi. Nhắn Vân hạ giáo cho mọi người qua nhé.","Nói chuyện với Vân bên phải cửa ra vườn.","Vân hạ giáo rồi. Cảm ơn nhé, tôi mà bỏ chốt là bị phạt đấy."],
    east:["Hiệu lệnh","skill",1,10,"Cho tôi xem chiêu của bạn một lần đi. Trong hầm, chỉ chậm một nhịp là tôi có thể chặn nhầm người nhà.","Dùng Q một lần trong lâu đài hoặc vườn.","À, ra là ánh này! Lần sau tôi nhận ra ngay."],
    royal:["Khiên tiền tuyến","smith",1,10,"Đai khiên sờn sát nút rồi. Qua xưởng bảo bác thợ rèn để phần Hổ mấy cái đinh tán.","Gặp thợ rèn ở xưởng phía tây bắc.","Nghe búa gõ rồi. Tối nay lính mới có khiên mà tập."],
    scribe:["Đối chiếu sổ","book",1,9,"Mực đổ đúng vào số trang. Phiền bạn qua thư viện xem hộ bản gốc.","Mở sách trên bục giữa thư viện phía tây.","Khớp rồi! Thế là tối nay được ngủ sớm."],
    armorer:["Quặng lõi","boss",1,28,"Tôi muốn biết cái khớp vai này có vướng khi né đòn không. Lần tới đi đánh trùm, thử hộ tôi nhé.","Hạ một trùm trong hầm rồi quay lại xưởng.","Nhấc tay lên chút… Ừ, khớp vẫn trơn. Cứ thế này mà làm cả bộ."],
    scout:["Điểm mù","bench",1,9,"Từ đây nhìn ra đài phun nước cứ vướng cành cây. Bạn ra ghế đá ngồi làm mốc giúp tôi chút nhé?","Ngồi ghế đá phía đông đài phun nước.","Rõ rồi! Lúc nãy bạn ngồi lệch hẳn sang một bên, đúng không?"],
    supply:["Bó tên dự phòng","dummy",3,10,"Tôi vừa mài ba đầu tên. Nhờ bạn ra sân thử cả ba, nghe xem tiếng trúng bia có đều không.","Đánh trúng hình nộm ở sân luyện kiếm 3 lần.","Phập, phập, phập. Nghe sướng tai thật! Để tôi bó lại cho."]
  };
  function status(id){
    const done=save.jobs?.[id];
    return done==null?"offer":done===-1?"paid":done>=entries[id][2]?"ready":"active";
  }
  let reply=null;
  function note(event){
    reply=null;
    if(event==="dummy"&&typeof questLog!=="undefined")questLog.note("dummy");
    let changed=false;
    for(const id of Object.keys(save.jobs||{})){
      const job=entries[id];
      if(!job||job[1]!==event||status(id)!=="active")continue;
      save.jobs[id]++;changed=true;
      const replies={quest:"Tôi về chốt rồi. Nhắn hiệp sĩ cứ yên tâm đóng sổ.",west:"Trực đã châm đèn rồi à? Tôi hạ giáo ngay. Báo lại giúp tôi nhé.",royal:"Đinh tán cho khiên của Hổ hả? Ta sẽ rèn một bộ mới.",librarian:"Đưa trang sách đây… Tên tác giả hiện ra rồi! Báo lại thủ thư nhé."};
      if(replies[id])reply={event,text:replies[id]};
      if(status(id)==="ready")reward={name:job[0]+" · Mở Nhiệm vụ để lĩnh thưởng",at:time};
    }
    if(changed)persist();
  }
  const bonuses={
    smith:["ore",1],armorer:["ore",2],gardener:["herb",3],walker:["fish",2],
    librarian:["herb",1],quest:["ore",1],west:["herb",1],east:["herb",1],
    royal:["ore",1],scribe:["herb",1],scout:["herb",1],supply:["ore",1]
  };
  const itemName={herb:"thảo dược",ore:"quặng",fish:"cá"};
  function prize(id){
    const [item,n]=bonuses[id];
    return entries[id][3]+" xu + "+n+" "+itemName[item]+" · 10 XP";
  }
  function open(id,fromBoard=false){
    const n=hubState.npcs.find(v=>v.id===id);
    const [title,event,count,coins,intro,goal,finish]=entries[id],state=status(id);
    const text=state==="paid"?finish:state==="ready"?finish:(state==="offer"?intro+"\n":"")+goal;
    const rows=[fromBoard?["Bảng nhiệm vụ",journal]:["Quay lại",()=>conversations.npc(id)]];
    if(state==="active"&&typeof questLog!=="undefined")rows.unshift(questLog.pinRow(id,()=>open(id,fromBoard)));
    if(state==="offer")rows.unshift(["Nhận việc",()=>{
      if(status(id)!=="offer")return;
      save.jobs??={};
      save.jobs[id]=event===selectedHero?1:0;persist();open(id,fromBoard);
    }]);
    if(state==="ready")rows.unshift(["Nhận "+prize(id),()=>{
      if(status(id)!=="ready")return;
      const [item,amount]=bonuses[id];
      if(typeof questLog!=="undefined")questLog.unpin(id);
      if(typeof accountRank!=="undefined")accountRank.gain(10);
      save.jobs[id]=-1;save.coins+=coins;save.inventory[item]+=amount;
      persist();
      if(fromBoard)journal();else conversations.npc(id);
    }]);
    const progress=state==="paid"?"Đã nhận":state==="offer"?"Chưa nhận":save.jobs[id]+"/"+count;
    const where=fromBoard?"\n"+conversations.station(id):"";
    panel(n.name,text+where+"\n"+(state==="paid"?"Đã lĩnh thưởng":"Phần thưởng")+" · "+prize(id),rows,
      {portrait:id,sub:title+" · "+progress,mood:state==="paid"?"happy":"focused",typewrite:!fromBoard});
  }
  const campaign=[
    ["Chinh phục đầu tiên","Hạ một trùm trong hầm.","Mở khóa Cáo tinh linh · 40 XP"],
    ["Không trúng đòn","Hạ trùm mà không trúng đòn trong phòng trùm.","Mở khóa Cú · 40 XP"],
    ["Hiệp sĩ Bốn Mùa","Hạ trùm thuộc đủ bốn hệ.","Danh hiệu Hiệp sĩ Bốn Mùa + 200 xu · 40 XP"]
  ];
  function hasCampaign(){
    const q=save.quest;
    return q.accepted===true||q.stage>0||q.ready||q.biomes.length>0;
  }
  function campaignPage(){
    const q=save.quest,stage=q.stage;
    const [name,goal,loot]=campaign[Math.min(stage,2)];
    const rows=[["Bảng nhiệm vụ",journal]];
    if(stage<3&&!q.ready&&typeof questLog!=="undefined")rows.unshift(questLog.pinRow("campaign",campaignPage));
    if(q.ready&&stage<3)rows.unshift(["Nhận thưởng",()=>{
      if(claimCampaign(stage))journal();
    }]);
    panel(name,(stage===3?"Đã hoàn thành cả ba chặng.":goal)+"\n"+loot,rows,
      {portrait:"quest",sub:"Hành trình · "+Math.min(stage+1,3)+"/3",typewrite:false});
  }
  function claimCampaign(stage){
    const q=save.quest;
    if(!q.ready||stage!==q.stage||stage>=3)return false;
    if(typeof questLog!=="undefined")questLog.unpin("campaign");
    if(typeof accountRank!=="undefined")accountRank.gain(40);
    q.stage++;q.ready=q.stage===2&&q.biomes.length===4;
    if(q.stage===3){save.title="Hiệp sĩ Bốn Mùa";save.coins+=200}
    persist();return true;
  }
  function journal(){
    const q=save.quest,main=campaign[Math.min(q.stage,2)];
    const order={ready:0,active:1};
    const sorted=hubState.npcs.filter(n=>Object.hasOwn(order,status(n.id)));
    sorted.sort((a,b)=>order[status(a.id)]-order[status(b.id)]);
    const cards=sorted.map(({id,name})=>{
      const [title,,count]=entries[id],state=status(id);
      const tag={ready:"Nhận thưởng",active:(save.jobs?.[id]||0)+"/"+count}[state];
      const [item,n]=bonuses[id];
      return {id,title,sub:name+" · +"+n+" "+itemName[item],state,tag,
        xp:10,coins:entries[id][3],ratio:Math.min(1,save.jobs[id]/count),action:()=>open(id,true)};
    });
    if(hasCampaign()&&q.stage<3)cards.unshift({id:"campaign",title:main[0],sub:main[2].split(" · ")[0],action:campaignPage,state:q.ready?"ready":"active",
      xp:40,coins:0,ratio:q.ready?1:q.stage===2?q.biomes.length/4:q.stage/3,
      tag:q.ready?"Nhận thưởng":q.stage===2?q.biomes.length+"/4 hệ":"Chặng "+(q.stage+1)+"/3"});
    const totals=["active","ready"].map(state=>cards.filter(c=>c.state===state).length);
    const sub=totals[0]+" đang làm · "+totals[1]+" chờ nhận thưởng";
    panel("Bảng nhiệm vụ","",cards.map(c=>[c.title,c.action]),{station:"jobs",sub,cards,finished:q.stage===3&&hubState.npcs.every(n=>status(n.id)==="paid")});
  }
  function takeReply(id){
    if(reply?.event!==id)return;
    const text=reply.text;reply=null;return text;
  }
  return {status,note,open,journal,entries,campaign,takeReply,claimCampaign,hasCampaign};
})();
