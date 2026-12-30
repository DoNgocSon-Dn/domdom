// Các bảo vật chỉ tồn tại trong lượt chơi. Không dùng chung equipment.weapon của Thợ Rèn.
"use strict";
const relicRanks=["Thường","Hiếm","Tinh anh","Sử thi","Huyền thoại"];
const relicColors=["#e4edf9","#74ed95","#63ceff","#d89aff","#ffcb60"];
const relicGroups=["Lồng đèn","Pháp khí","Quyền trượng","Sách phép","Cơ khí","Báu vật trùm"];
const relics=[
  // Mã, tên, bậc, hồi chiêu (giây), mana mỗi lần kích hoạt, màu sáng, màu bóng, mô tả.
  ["fire","Lồng đèn Lửa",0,1.3,5,"#ff8d38","#c43a25","Đốt mục tiêu 3 nhịp, mỗi nhịp 1 sát thương. Lửa bám theo quái."],
  ["ice","Lồng đèn Băng",0,1.6,6,"#81edff","#266ac9","Gây 2 sát thương và đóng băng mục tiêu 0,9 giây."],
  ["bolt","Lồng đèn Sét",1,1.9,8,"#ffeb59","#bc6829","Tia sét nhảy qua tối đa 4 kẻ địch, mỗi mục tiêu chịu 2 sát thương."],
  ["toxin","Lồng đèn Độc",1,2.6,10,"#acff4d","#489644","Tạo vũng độc tại chỗ trong 2 giây, gây 5 nhịp sát thương."],
  ["prism","Thủy Tinh",1,1.6,7,"#89fbff","#8352d4","Khúc xạ thành 3 tia xuyên thẳng, mỗi tia gây 1,5 sát thương."],
  ["void","Hư Không",3,3.5,23,"#bd83ff","#5132ae","Hút quái vào tâm trong 1 giây rồi nổ, gây 4 sát thương diện rộng."],
  ["blood","Huyết Nguyệt",3,2.2,13,"#ff5377","#92194b","Gây 3 sát thương lên một mục tiêu. Cứ 4 lần hút trúng hồi 1 tim."],
  ["clock","Thời Gian",2,3.6,21,"#ffd779","#258c98","Giảm 70% tốc độ của quái gần bạn trong 2 giây. Tiếng chuông thứ hai gây 3 sát thương."],
  ["snow","Trượng Bão Tuyết",2,3.1,16,"#c0f4ff","#4282d6","Ba đợt tuyết rơi trong vùng rộng, mỗi đợt gây 1 sát thương và làm chậm."],
  ["meteor","Trượng Thiên Thạch",2,2.8,18,"#ff9652","#b12d30","Đánh dấu mặt đất. Sau 0,65 giây thiên thạch rơi, gây 7 sát thương."],
  ["vine","Trượng Dây Leo",1,2.3,11,"#96fa69","#27885d","Dây leo lần lượt trói 3 mục tiêu gần nhất và gây 1,5 sát thương."],
  ["soul","Trượng Triệu Hồn",3,3.8,25,"#8fffd4","#5c54ca","Gọi hồn ma truy đuổi trong 3 giây, cắn tối đa 5 lần."],
  ["twin","Sách Phân Thân",2,3,15,"#c79aff","#5642b6","Hai ảnh ảo xuất hiện hai bên bạn, mỗi ảnh bắn 3 tia vào kẻ gần nhất."],
  ["heal","Sách Hồi Phục",1,4.5,22,"#75fca1","#208763","Tạo vòng hồi 1 giáp, đẩy lùi quái xung quanh và gây 3 sát thương."],
  ["wind","Sách Lốc Xoáy",2,2.8,14,"#79f1e8","#2174a3","Lốc di chuyển về phía trước, cuốn lệch và gây sát thương 6 lần."],
  ["curse","Sách Nguyền Rủa",3,3.2,20,"#f089ff","#892785","Khắc ấn lên quái. Sau 1,6 giây hoặc khi nó chết, ấn nổ gây 5 sát thương."],
  ["bot","Robot Mini",0,2.5,9,"#ffd76e","#ae6543","Robot nhảy tới địch, đáp xuống gây 4 sát thương và làm choáng trong vùng nhỏ."],
  ["drone","Drone Đom Đóm",1,2.7,12,"#96edff","#3476bb","Drone bay quanh bạn và bắn 5 lần, mỗi lần gây 1 sát thương."],
  ["tower","Tháp Năng Lượng",2,4,24,"#71baff","#3f48ac","Dựng tháp tại vị trí của bạn. Tháp tự bắn tối đa 6 tia trong 3 giây."],
  ["copy","Máy Nhân Bản",3,2.9,19,"#ffacdc","#924893","Sao chép đàn đóm thành tối đa 6 bản ánh sáng, chia đều đòn cho các mục tiêu."],
  ["straw","Tim Rơm",4,3.3,27,"#ffae4c","#a53930","Gọi bù nhìn hút quái bằng 3 nhịp tim rồi bùng lửa, gây 6 sát thương."],
  ["crown","Vương Miện Băng",4,3.6,28,"#b0f7ff","#3767df","Ba vòng băng tỏa từ bạn. Mỗi vòng gây 2 sát thương và đóng băng."],
  ["wing","Cánh Bướm Đêm",4,2.4,17,"#efa2ff","#804bd9","Hai cánh bướm quét sang hai bên rồi quay lại, mỗi cánh gây 1,5 sát thương mỗi lượt."],
  ["jade","Ngọc Cóc Thần",4,3.2,26,"#d4ff76","#258f70","Ngọc nảy qua 3 vị trí, mỗi lần chạm đất gây 3 sát thương và làm chậm."]
].map(([id,name,rank,cd,manaCost,color,shade,desc],i)=>({id,name,rank,cd,manaCost,color,shade,desc,group:relicGroups[Math.floor(i/4)]}));

// Họa tiết 9×9. Ký tự sáng, màu chính, bóng và vàng dùng chung bảng màu với chiêu.
const relicMarks={
  fire:"....a..../...aa..../...awa.a./.a.awaaa./.aaawwaa./.aawwwaa./.saawwas./..saaas../...sss...",
  ice:"....a..../.a.awa.a./..a.w.a../.a.awa.a./awwwwwwwa/.a.awa.a./..a.w.a../.a.awa.a./....a....",
  bolt:".....aaa./....awa../...awa.../..awaaaa./.aaaaaa../....aa.../...aa..../..aa...../.a.......",
  toxin:"..aaaaa../.awwaaaa./aaaaaaaaa/assaaassa/assaaassa/.aaasaa../..aaaaa../..a.a.a../.........",
  prism:"....w..../...waw.../..waasw../.waaassw./awwwwwwwa/.aawassa./..asasa../...asa.../....s....",
  void:"..aaaaa../.awwwaaa./aw....aaa/aa.aaa.sa/aa.a.s.sa/as.ass.aa/ass....wa/.asssswa./..aaaaa..",
  blood:".....a.../....aa.../...awa.../..awaaa../.awwaaaa./.awaaaas./.aaaaaas./..aaass../...sss...",
  clock:".ggggggg./..w...w../..waaw.../...waw.../....a..../...w.w.../..w.a.w../..waaaw../.ggggggg.",
  snow:"....w..../a..awa..a/.a.awa.a./..aswsa../wwwwwwwww/..aswsa../.a.awa.a./a..awa..a/....w....",
  meteor:"......aaw/....aaaw./...aawwa./.aaaawaa./.awwaaas./awwaaaas./aaaaass../.aaass.../..ss.....",
  vine:"..aw..aa./.awa.awa./.aa.awa../..a.aa.../...aa.aaa/aa.a.awa./.aa.aaa../..aa...../...a.....",
  soul:"...aaa.../..awwaa../.awwaaaa./.awasaas./.aasasas./.aaawaas./.saaaass./..sasa.s./..a..a...",
  twin:"..aa.aa../.awa.awa./.asa.asa./.aaa.aaa./..a...a../.aaa.aaa./awaa.aawa/aaaa.aaaa/.ss...ss.",
  heal:"...aaa.../...awa.../...awa.../aaaawaaaa/awwwwwwwa/aaaawaaaa/...awa.../...awa.../...aaa...",
  wind:"...waaa../..a...wa./......aa./.aaaaaaa./...aaaa../..a...aa./.a.waa.a./...aa..../.........",
  curse:"....a..../.a.....a./..aaaaa../.awwsaaa./awasssawa/.aaaswaa./..aaaaa../.a.....a./....a....",
  bot:"....g..../....a..../.aaaaaaa./aasssssaa/aswwswwsa/aasssssaa/.aaaggaa./..saaas../..g...g..",
  drone:"aaa...aaa/..a...a../.aaaaaaa./aaasssaaa/.aswwwsa./..aassaa./...aaa.../..g...g../.........",
  tower:"a...w...a/aa.awa.aa/saawwwaas/.saaaas../..ssass../...aaa.../..asssa../.aawwwaa./asssssssa",
  copy:"aaaaaa.../awwwwa.../awsswa.../awasaaaaa/awaawwwwa/aaaawsswa/...awsswa/...awwwwa/...aaaaaa",
  straw:".aaa.aaa./awaaaaaaa/awagagaaa/aaagagaaa/.aggggga./..aaaga../...aaa.../....a..../....s....",
  crown:"....w..../a..awa..a/aa.aga.aa/awaagaawa/aaawwwaaa/.asaaasa./.ggggggg./.aaawaaa./.sssssss.",
  wing:"aa.....aa/awa...awa/awwa.awwa/aaaagaaaa/.assgssa./..aagaa../.awagawa./.aa...aa./.s.....s.",
  jade:"..aaaaa../.awwaaaa./awaawaaaa/awaawaaaa/aaswwwsaa/aaaawaaas/.aaaaaas./..asssa../....g...."
};
function relicArt(item){
  const cv=document.createElement("canvas");cv.width=cv.height=24;
  const ctx=cv.getContext("2d"),ink="#131429",gold="#ffcf65",bronze="#a66136";
  const pixel=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const frame=(x,y,w,h,c)=>{pixel(x-1,y-1,w+2,h+2,ink);pixel(x,y,w,h,c)};
  let mx=7,my=7;
  switch(item.group){
    case "Lồng đèn":
      frame(9,2,6,5,gold);pixel(10,3,4,4,ink);
      frame(5,7,14,10,bronze);pixel(6,7,12,10,ink);
      for(const y of [5,17]){frame(4,y,16,2,bronze);pixel(5,y,13,1,gold)}
      pixel(11,19,2,3,item.color);pixel(4,8,1,7,gold);break;
    case "Pháp khí":
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        frame(10+Math.round(8*Math.cos(a)),10+Math.round(8*Math.sin(a)),3,3,i%2?item.shade:gold);
      }
      frame(6,6,11,11,ink);break;
    case "Quyền trượng":
      for(let j=0;j<13;j++)frame(3+j,19-j,2,2,ink);
      for(let j=0;j<13;j++)pixel(3+j,19-j,2,2,j%4===0?item.color:gold);
      frame(10,4,3,8,gold);frame(13,11,8,2,gold);
      mx=12;my=2;break;
    case "Sách phép":
      frame(4,4,15,17,bronze);pixel(6,18,13,2,"#ffe4aa");
      frame(4,3,15,14,item.shade);pixel(5,4,1,12,gold);
      pixel(7,4,11,12,ink);pixel(14,18,2,5,item.color);mx=8;my=6;break;
    case "Cơ khí":
      for(const x of [3,16]){frame(x,10,5,6,item.shade);pixel(x,11,5,2,item.color)}
      frame(6,7,12,11,"#8191af");pixel(7,8,10,9,ink);
      frame(8,18,7,2,bronze);my=8;break;
    case "Báu vật trùm":
      for(let i=0;i<6;i++){
        pixel(3+i,10+i,2,2,gold);pixel(18-i,10+i,2,2,gold);
      }
      frame(10,17,3,4,item.color);my=5;break;
  }
  const rows=relicMarks[item.id].split("/");
  for(const edge of [true,false])rows.forEach((row,y)=>[...row].forEach((v,x)=>{
    if(v===".")return;
    if(edge)pixel(mx+x-1,my+y-1,3,3,ink);
    else pixel(mx+x,my+y,1,1,({a:item.color,s:item.shade,w:"#ffffea",g:gold})[v]);
  }));
  return cv;
}
// Ảnh tĩnh kết xuất từ lootSculpt bằng tools/item-icons.cjs.
const itemSprites=new Map();
function itemSprite(id){
  if(!itemSprites.has(id)){
    const image=new Image();
    image.src="assets/pixel/items/"+id+".png?v=1";
    image.alt="";image.className="item-sprite";
    itemSprites.set(id,image);
  }
  return itemSprites.get(id);
}
function perkSprite(perk){
  return itemSprite("perk"+runPerks.indexOf(perk));
}
for(const item of relics){
  item.art=relicArt(item);
  if(typeof Image!=="undefined"){
    const image=itemSprite(item.id);
    item.url=image.src;
    image.onload=()=>item.art=image;
  }
}
