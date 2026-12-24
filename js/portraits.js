// Chân dung pixel 64x64 phong cách RPG chi tiết, có hoạt họa miệng nói, chớp mắt và 7 biểu cảm khớp ngữ cảnh.
"use strict";

const PORTRAIT_MOODS={
  happy:{label:"Vui vẻ",badge:"♪"},
  calm:{label:"Điềm tĩnh",badge:""},
  focused:{label:"Tập trung",badge:"✦"},
  shy:{label:"Ngại ngùng",badge:"💧"},
  excited:{label:"Hào hứng",badge:"✨"},
  smirk:{label:"Tự tin",badge:"✧"},
  sad:{label:"Trang nghiêm",badge:"❖"}
};

const PORTRAIT_CAST={
  den:{skin:"#efc1a0",shade:"#d19c7a",hair:"#c2a7d4",hairM:"#9c7eb5",hairD:"#6e5388",eye:"#7a42c4",eyeL:"#e3cced",outfit:"#454878",outfitL:"#5c6099",trim:"#f2c882",bg1:"#2e244c",bg2:"#12172e",style:"ponytail",acc:"#826295"},
  suong:{skin:"#efc1a0",shade:"#d19c7a",hair:"#293c75",hairM:"#1e2d59",hairD:"#141e3d",eye:"#2ea8e6",eyeL:"#9dedff",outfit:"#375eaa",outfitL:"#4c78cc",trim:"#e1f2ff",bg1:"#173156",bg2:"#0c172b",style:"witch",acc:"#375eaa",gem:"#9dedff"},
  gio:{skin:"#efc1a0",shade:"#d19c7a",hair:"#254652",hairM:"#3a6672",hairD:"#162b33",eye:"#28b585",eyeL:"#94e1bb",outfit:"#35877a",outfitL:"#48a697",trim:"#e0eadb",bg1:"#153b3a",bg2:"#0b1e21",style:"wind",acc:"#94e1bb"},
  lua:{skin:"#efc1a0",shade:"#d19c7a",hair:"#773d34",hairM:"#572922",hairD:"#381814",eye:"#ffb153",eyeL:"#ffe3a8",outfit:"#934333",outfitL:"#b55643",trim:"#68778c",bg1:"#47201c",bg2:"#1d1014",style:"helm",acc:"#934333"},
  kysu:{skin:"#efc1a0",shade:"#d19c7a",hair:"#b85f38",hairM:"#8c4426",hairD:"#5e2b16",eye:"#30a8a8",eyeL:"#6ad1cc",outfit:"#a87949",outfitL:"#c4925e",trim:"#d29954",bg1:"#243542",bg2:"#101a24",style:"goggles",acc:"#6ad1cc"},
  ninja:{skin:"#efc1a0",shade:"#d19c7a",hair:"#4f325c",hairM:"#382142",hairD:"#221229",eye:"#c47eff",eyeL:"#e6c4ff",outfit:"#473253",outfitL:"#5f456e",trim:"#b88bd3",bg1:"#2e1b45",bg2:"#130c22",style:"ninja",acc:"#b88bd3"},
  cung:{skin:"#efc1a0",shade:"#d19c7a",hair:"#714a34",hairM:"#523424",hairD:"#362015",eye:"#3ca856",eyeL:"#9ef0aa",outfit:"#557448",outfitL:"#6c915d",trim:"#c7a767",bg1:"#193b27",bg2:"#0c1e15",style:"cap",acc:"#557448"},
  hon:{skin:"#efc1a0",shade:"#d19c7a",hair:"#969bc9",hairM:"#757aa8",hairD:"#4e527a",eye:"#52ded8",eyeL:"#c4fffc",outfit:"#545080",outfitL:"#6c67a1",trim:"#b4adc9",bg1:"#23214c",bg2:"#0e1026",style:"hon",acc:"#9ae2de"},
  kim:{skin:"#efc1a0",shade:"#d19c7a",hair:"#a87d46",hairM:"#805d30",hairD:"#573d1d",eye:"#62b83e",eyeL:"#c8ff8c",outfit:"#64804b",outfitL:"#7d9e5f",trim:"#e8bd63",bg1:"#233b2a",bg2:"#111e18",style:"cap",acc:"#64804b"},
  nguyet:{skin:"#efc1a0",shade:"#d19c7a",hair:"#533444",hairM:"#805365",hairD:"#361e2b",eye:"#ef6376",eyeL:"#ffc0ca",outfit:"#873a53",outfitL:"#a64b69",trim:"#d3a166",bg1:"#45182c",bg2:"#1a0a16",style:"crown",acc:"#ef6376"},
  smith:{skin:"#efc1a0",shade:"#c99268",hair:"#4a3222",hairM:"#362216",hairD:"#24150d",eye:"#5c3d28",eyeL:"#a88060",outfit:"#8f3328",outfitL:"#b04235",trim:"#ffb85c",bg1:"#402519",bg2:"#1b120e",style:"beard",acc:"#ffb85c"},
  librarian:{skin:"#efc1a0",shade:"#d19c7a",hair:"#b9c1d6",hairM:"#8e98b0",hairD:"#636c82",eye:"#386894",eyeL:"#8fe6ff",outfit:"#244963",outfitL:"#346485",trim:"#d4a652",bg1:"#1d3145",bg2:"#0e1724",style:"glasses",acc:"#8fe6ff"},
  quest:{skin:"#efc1a0",shade:"#d19c7a",hair:"#d4a652",hairM:"#a67e36",hairD:"#735420",eye:"#3878c8",eyeL:"#98c8ff",outfit:"#8c1f36",outfitL:"#b02b47",trim:"#9ca8b5",bg1:"#381c2c",bg2:"#141224",style:"plume",acc:"#8c1f36"},
  gardener:{skin:"#efc1a0",shade:"#d19c7a",hair:"#754829",hairM:"#54321b",hairD:"#382010",eye:"#397845",eyeL:"#9cff8a",outfit:"#397845",outfitL:"#4d995b",trim:"#d9b35f",bg1:"#1d3d25",bg2:"#0e1f14",style:"straw",acc:"#d9b35f"},
  walker:{skin:"#efc1a0",shade:"#d19c7a",hair:"#3f2b4d",hairM:"#2c1c38",hairD:"#1b1024",eye:"#6e4b8a",eyeL:"#ffd275",outfit:"#583470",outfitL:"#72468f",trim:"#ffd275",bg1:"#2c1c3d",bg2:"#120e20",style:"cap",acc:"#583470"}
};

for(const [id,accent] of Object.entries(guardColors)){
  PORTRAIT_CAST[id]={...PORTRAIT_CAST.quest,style:"helm",acc:accent,outfit:accent,trim:"#ffcd72"};
}
const PORTRAIT_MATCH=[
  [/Người Gác Đèn/i,"den"],[/Phù Thủy Sương/i,"suong"],[/Kiếm Khách Gió/i,"gio"],
  [/Hiệp Sĩ Ánh Lửa/i,"lua"],[/Kỹ Sư Cơ Giáp/i,"kysu"],[/Ninja Bóng Đêm/i,"ninja"],
  [/Cung Thủ Rừng Xanh/i,"cung"],[/Pháp Sư Linh Hồn/i,"hon"],[/Nhà Giả Kim/i,"kim"],
  [/Nữ Hoàng Huyết Nguyệt/i,"nguyet"],[/Thợ rèn|đe rèn/i,"smith"],[/Thủ thư|Thư viện/i,"librarian"],
  [/Hiệp sĩ nhiệm vụ/i,"quest"],[/làm vườn|thảo dược/i,"gardener"],[/Khách dạo vườn/i,"walker"]
];

function portraitIdFor(title,explicit){
  if(explicit&&PORTRAIT_CAST[explicit])return explicit;
  const m=PORTRAIT_MATCH.find(([re])=>re.test(title||""));
  return m&&PORTRAIT_CAST[m[1]]?m[1]:null;
}

function inferMood(text,fallback="calm"){
  if(!text)return fallback;
  if(/ngã xuống|cầu cho|tiếc|buồn|mất mát/i.test(text))return "sad";
  if(/chợp mắt|ngủ|ưm…|đừng nói với ai|ngại|ơ…/i.test(text))return "shy";
  if(/lặng|không bao giờ|vững|mũi tên|luyện|đừng làm ồn|canh|nghiêm|mỗi nét|một vết xước/i.test(text))return "focused";
  if(/trăng đỏ|ngươi đến|lưỡi hái|cánh dơi|…$|nhẹ như|không tiếng động/i.test(text))return "smirk";
  if(/!|\bha\b|hào hứng|thành công|chói mắt|tuyệt|thích lắm|nạp năng lượng|hế lô|bùng/i.test(text))return "excited";
  if(/dễ chịu|bình yên|vui|mùi|bạc hà|chim hót|hoa|chào|ngọt|ấm/i.test(text))return "happy";
  return fallback;
}

function drawHeroPortrait(ctx,id,mood,talking,t){
  const C=PORTRAIT_CAST[id];if(!C)return;
  const g=ctx;
  g.imageSmoothingEnabled=false;
  const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const circ=(cx,cy,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.fill()};

  // Nền chuyển sắc + hào quang nhẹ phía sau vai
  const grd=g.createLinearGradient(0,0,0,64);
  grd.addColorStop(0,C.bg1);grd.addColorStop(1,C.bg2);
  g.fillStyle=grd;g.fillRect(0,0,64,64);
  const glow=g.createRadialGradient(32,30,4,32,32,30);
  glow.addColorStop(0,C.trim+"33");glow.addColorStop(1,"transparent");
  g.fillStyle=glow;g.fillRect(0,0,64,64);

  const by=talking?(Math.sin(t*18)>0?-1:0):mood==="excited"?(Math.sin(t*7)>0?-1:0):0;

  // Tóc sau / áo choàng sau
  if(C.style==="ponytail"){
    circ(47,30+by,9,13,C.hairD);circ(46,28+by,7,11,C.hair);
    px(42,20+by,8,5,C.acc);px(44,18+by,4,3,"#ff7a8a"); // nơ đỏ
  }else if(C.style==="wind"){
    circ(16,34+by,8,14,C.hairM);circ(48,34+by,8,14,C.hairM);
    circ(17,32+by,6,11,C.hair);circ(47,32+by,6,11,C.hair);
  }else if(C.style==="crown"||C.style==="witch"||C.style==="beret"){
    circ(32,36+by,20,20,C.hairD);circ(32,34+by,18,18,C.hairM);
  }else{
    circ(32,32+by,17,17,C.hairD);
  }

  // Vai, áo choàng & cổ áo chi tiết
  circ(32,62+by,24,18,C.outfit);
  circ(32,60+by,19,13,C.outfitL);
  px(25,44+by,14,9,C.shade); // cổ
  px(26,44+by,12,6,C.skin);
  // Viền cổ áo vàng/đặc trưng
  px(18,50+by,28,3,C.trim);
  px(22,53+by,20,3,C.outfit);
  px(29,52+by,6,6,C.trim);
  px(30,53+by,4,4,C.acc);

  // Khuôn mặt (oval mềm chuẩn RPG)
  circ(32,33+by,14,15,C.shade);
  circ(32,32+by,13,14,C.skin);
  px(20,26+by,24,14,C.skin);
  // Tai nhỏ hai bên
  px(17,31+by,2,5,C.shade);px(45,31+by,2,5,C.shade);

  // Tóc mái hai bên ôm mặt & highlight
  circ(32,21+by,15,9,C.hairM);
  circ(32,19+by,14,7,C.hair);
  px(17,22+by,4,16,C.hairM);px(43,22+by,4,16,C.hairM);
  px(18,22+by,3,13,C.hair);px(43,22+by,3,13,C.hair);
  // Lọn mái rủ xuống trán
  px(21,21+by,5,6,C.hair);px(26,20+by,5,7,C.hairM);px(32,20+by,6,6,C.hair);px(38,21+by,5,6,C.hairM);
  px(23,18+by,18,2,"#ffffff55"); // vệt sáng trên tóc

  // Mũ / phụ kiện đặc trưng khớp 100% với mô hình 3D sculptHero
  if(C.style==="witch"){
    circ(32,20+by,25,5,C.acc);
    px(14,15+by,36,6,C.acc);px(19,10+by,26,6,C.acc);px(24,5+by,16,6,C.acc);px(28,1+by,9,5,C.acc);
    px(16,18+by,32,2,C.trim);px(23,14+by,4,4,C.gem||C.trim);
  }else if(C.style==="hon"){
    // Tóc dài tím bạc + ngọc cài tóc bên trái (không mũ)
    circ(18,22+by,5,5,C.trim);circ(18,22+by,2,2,C.acc);
    px(22,17+by,14,2,"#c3c6df");
  }else if(C.style==="helm"||C.style==="plume"){
    circ(32,19+by,17,10,C.trim);circ(32,18+by,15,8,"#b8c4d6");
    px(17,22+by,30,4,"#2b2230");px(30,22+by,4,6,"#d29954");
    px(28,3+by,8,12,C.acc);px(30,5+by,4,8,"#ff7c54");
  }else if(C.style==="goggles"){
    circ(16,17+by,6,6,C.hair);circ(48,17+by,6,6,C.hair); // 2 búi tóc
    px(17,17+by,30,5,"#69483c");
    circ(24,20+by,6,5,C.trim);circ(40,20+by,6,5,C.trim);
    circ(24,20+by,4,3,C.acc);circ(40,20+by,4,3,C.acc);
    px(22,18+by,2,2,"#ffffff");px(38,18+by,2,2,"#ffffff");
  }else if(C.style==="ninja"){
    circ(47,30+by,7,11,C.hairD);circ(46,28+by,5,9,C.hair);
  }else if(C.style==="cap"){
    circ(32,17+by,18,8,C.acc);px(15,19+by,34,3,C.acc);
    px(42,10+by,4,9,C.trim);px(45,7+by,4,6,C.trim); // lông vũ
  }else if(C.style==="crown"){
    circ(47,30+by,8,12,C.hairD);circ(46,28+by,6,10,C.hair);
    px(20,13+by,24,4,C.trim);
    px(20,8+by,4,6,C.trim);px(30,6+by,4,8,C.trim);px(40,8+by,4,6,C.trim);
    px(31,11+by,2,3,C.acc);
  }else if(C.style==="beard"){
    circ(32,45+by,11,6,C.hairM);px(22,41+by,20,7,C.hair);
  }else if(C.style==="straw"){
    circ(32,18+by,26,5,C.acc);px(18,10+by,28,8,C.acc);px(18,16+by,28,2,C.outfit);
  }else if(C.style==="glasses"){
    circ(32,17+by,17,7,C.outfit);
  }

  // Má hồng
  if(mood==="happy"||mood==="shy"||mood==="excited"){
    px(20,36+by,5,2,"#ff94a899");px(39,36+by,5,2,"#ff94a899");
  }

  // Mắt & lông mày theo 7 biểu cảm
  const blink=(t%3.2)>3.06;
  const ey=30+by;
  const drawEye=(x,big)=>{
    px(x,ey-(big?1:0),6,big?7:6,"#ffffff");
    px(x+1,ey-(big?1:0),4,big?7:6,C.eye);
    px(x+2,ey+1,2,3,"#1b1024");
    px(x+1,ey+4,4,1,C.eyeL);
    px(x+1,ey-(big?1:0),2,2,"#ffffff");
    px(x,ey-(big?2:1),6,1,"#241628");
  };

  if(blink){
    px(21,ey+3,6,2,"#241628");px(37,ey+3,6,2,"#241628");
  }else if(mood==="happy"){
    // Mắt cười cong tươi ^ ^
    px(21,ey+3,2,2,"#241628");px(23,ey+1,3,2,"#241628");px(26,ey+3,2,2,"#241628");
    px(36,ey+3,2,2,"#241628");px(38,ey+1,3,2,"#241628");px(41,ey+3,2,2,"#241628");
    px(21,ey-2,6,1,C.hairD);px(37,ey-2,6,1,C.hairD);
  }else if(mood==="sad"){
    // Lông mày cụp trang nghiêm, mắt trầm lắng
    px(20,ey-1,4,1,C.hairD);px(24,ey-2,3,1,C.hairD);
    px(37,ey-2,3,1,C.hairD);px(40,ey-1,4,1,C.hairD);
    drawEye(21,false);drawEye(37,false);
    px(21,ey-1,6,2,C.skin);px(37,ey-1,6,2,C.skin); // mí trên hơi hạ
    px(21,ey+1,6,1,"#241628");px(37,ey+1,6,1,"#241628");
  }else if(mood==="shy"){
    px(21,ey-2,5,1,C.hairD);px(38,ey-2,5,1,C.hairD);
    drawEye(21,false);drawEye(37,false);
    px(21,ey-1,6,2,C.skin);px(37,ey-1,6,2,C.skin);
    px(21,ey+1,6,1,"#241628");px(37,ey+1,6,1,"#241628");
  }else if(mood==="focused"){
    px(20,ey-3,4,1,C.hairD);px(24,ey-2,3,2,C.hairD);
    px(37,ey-2,3,2,C.hairD);px(40,ey-3,4,1,C.hairD);
    drawEye(21,false);drawEye(37,false);
  }else if(mood==="excited"){
    px(21,ey-4,6,1,C.hairD);px(37,ey-4,6,1,C.hairD);
    drawEye(21,true);drawEye(37,true);
    px(25,ey+3,2,2,"#fff4a8");px(41,ey+3,2,2,"#fff4a8");
  }else if(mood==="smirk"){
    px(21,ey-2,6,1,C.hairD);px(37,ey-3,6,1,C.hairD);
    drawEye(21,false);drawEye(37,false);
    px(21,ey-1,6,1,C.skin);px(37,ey-1,6,1,C.skin);
  }else{
    px(21,ey-2,6,1,C.hairD);px(37,ey-2,6,1,C.hairD);
    drawEye(21,false);drawEye(37,false);
  }

  // Kính thủ thư
  if(C.style==="glasses"){
    px(19,ey-2,10,1,C.acc);px(35,ey-2,10,1,C.acc);px(29,ey+1,6,1,C.acc);
    px(19,ey+6,10,1,C.acc);px(35,ey+6,10,1,C.acc);
    px(19,ey-2,1,9,C.acc);px(28,ey-2,1,9,C.acc);px(35,ey-2,1,9,C.acc);px(44,ey-2,1,9,C.acc);
  }

  // Mũi nhỏ tinh tế
  px(31,36+by,2,1,C.shade);

  // Khăn che mặt ninja hoặc miệng nói hoạt họa
  const my=40+by;
  if(C.style==="ninja"){
    px(19,38+by,26,9,C.outfit);
    px(21,39+by+(talking&&Math.sin(t*22)>0?1:0),22,2,C.trim);
  }else if(talking){
    const phase=Math.floor(t*12)%4;
    if(phase===0){px(28,my+1,8,2,"#8a3442")}
    else if(phase===1){px(28,my,8,4,"#6e1f2e");px(29,my+2,6,2,"#ff8a9c")}
    else if(phase===2){px(27,my-1,10,5,"#6e1f2e");px(28,my-1,8,1,"#ffffff");px(29,my+2,6,2,"#ff8a9c")}
    else{px(29,my,6,3,"#6e1f2e");px(30,my+1,4,2,"#ff98a8")}
  }else if(mood==="happy"){
    px(28,my+1,8,2,"#993b4b");px(27,my,2,1,"#993b4b");px(35,my,2,1,"#993b4b");
  }else if(mood==="excited"){
    px(28,my,8,4,"#7a2232");px(29,my,6,1,"#ffffff");px(29,my+2,6,2,"#ff8ea0");
  }else if(mood==="sad"){
    px(29,my+1,6,1,"#8c4652");px(28,my+2,2,1,"#8c4652");px(34,my+2,2,1,"#8c4652");
  }else if(mood==="smirk"){
    px(28,my+1,7,1,"#8c3846");px(35,my,2,1,"#8c3846");
  }else if(mood==="shy"){
    px(30,my+1,4,1,"#a45464");
  }else{
    px(29,my+1,6,1,"#964c58");
  }

  // Biểu tượng cảm xúc nhỏ góc trên phải
  const spY=Math.round(Math.sin(t*4)*2);
  if(mood==="shy"){
    px(52,8+spY,4,6,"#6ed4ff");px(53,6+spY,2,2,"#ffffff");
  }else if(mood==="excited"){
    px(51,9+spY,7,2,"#ffe878");px(54,6+spY,2,8,"#ffe878");
  }else if(mood==="happy"){
    px(51,11+spY,4,3,"#ffd875");px(54,7+spY,2,6,"#ffd875");px(55,7+spY,3,2,"#ffd875");
  }else if(mood==="sad"){
    px(53,9+spY,3,3,"#8eb4e6");px(54,8+spY,1,1,"#dceeff");
  }else if(mood==="focused"){
    px(53,9+spY,4,4,C.trim);px(54,10+spY,2,2,"#ffffff");
  }
}

const PORTRAIT_IMAGES={
  den:"assets/pixel/chibi/den.jpg?v=20261213f",
  suong:"assets/pixel/chibi/suong.jpg?v=20261213f",
  gio:"assets/pixel/chibi/gio.jpg?v=20261213f",
  lua:"assets/pixel/chibi/lua.jpg?v=20261213f",
  kysu:"assets/pixel/chibi/kysu-faces.webp?v=20261223c",
  hon:"assets/pixel/chibi/hon-faces.webp?v=20261223zr",
  ninja:"assets/pixel/chibi/ninja.jpg?v=20261213f",
  cung:"assets/pixel/chibi/cung-faces.webp?v=20261223f",
  kim:"assets/pixel/chibi/kim-faces.webp?v=20261223zt",
  nguyet:"assets/pixel/chibi/nguyet.jpg?v=20261213f"
};
const portraitImgOk={};
// Atlas 4 × 4 từ cùng bộ biểu cảm của mô hình trong tools/engineer_portraits.py.
const engineerFaces=["wonder","grin","happy","curious","excited","focused","wink","smirk",
  "shy","sad","oops","glee","talk","blink","left","right"];
const elfFaces=["wink","calm","happy","excited","talk","blink","focused","smirk",
  "shy","sad","listen","aim","whistle","sleep","volley","hurt"];
const dragonFaces=["calm","happy","shy","excited","focused","smirk","sad","hurt",
  "talk","blink","dream","aura","sleep","guard","chant","observe"];
const foxFaces=["calm","happy","shy","excited","focused","smirk","sad","hurt",
  "talk","blink","idea","study","oops","sneeze","sleep","mix"];
const rigFaces={kysu:engineerFaces,cung:elfFaces,hon:dragonFaces,kim:foxFaces};
function drawRigPortrait(ctx,img,mood,talking,t,id){
  const beat=t%3.2;
  let face=id==="kysu"&&mood==="calm"?"curious":mood;
  if(beat>3.06)face="blink";
  else if(talking&&Math.sin(t*25)>.48)face="talk";
  else if(id==="kim"&&beat>.52&&beat<1.22)face=({calm:"study",excited:"idea",shy:"oops",focused:"mix"})[mood]||face;
  else if(id==="hon"&&beat>.64&&beat<1.37)face=({calm:"observe",shy:"dream",excited:"focused",focused:"guard"})[mood]||face;
  else if(id==="cung"&&beat>.47&&beat<1.22)face=({happy:"wink",calm:"listen",smirk:"wink",excited:"whistle",focused:"aim"})[mood]||face;
  else if(id==="kysu"&&beat>.64&&beat<1.28)face=({happy:"glee",calm:"right",smirk:"wink",excited:"wonder",shy:"oops"})[mood]||face;
  const i=Math.max(0,rigFaces[id].indexOf(face)),w=img.naturalWidth/4;
  ctx.drawImage(img,i%4*w,Math.floor(i/4)*w,w,w,0,0,512,512);
}
for(const [k,src] of Object.entries(PORTRAIT_IMAGES)){
  const im=new Image();
  im.onload=()=>{portraitImgOk[k]=im};
  im.onerror=()=>{portraitImgOk[k]=false};
  im.src=src;
}

// Blender exports four poses per resident in the same order as the hub posts.
const townFaces=hubState.npcs.map(n=>n.id);
const townArt=new Image();
townArt.src="assets/pixel/chibi/town-viet.webp?v=1";
const portraitCtrl={id:null,mood:"calm",fullText:"",talking:false,raf:0};
const quietFaces=matchMedia("(prefers-reduced-motion: reduce)");

function setPortraitFlags(av,mood,talking){
  av.dataset.mood=mood;
  av.dataset.talking=talking?"1":"0";
  const guide=el("dialog-advance");
  if(guide)guide.textContent=talking?"Hiện cả câu":"Đồng ý";
}
function stopPortraitAnim(){
  cancelAnimationFrame(portraitCtrl.raf);portraitCtrl.raf=0;
  portraitCtrl.talking=false;
  setPortraitFlags(el("hub-avatar"),portraitCtrl.mood,false);
}
function finishDialogTyping(){
  if(!portraitCtrl.talking)return false;
  portraitCtrl.talking=false;
  el("hub-text").textContent=portraitCtrl.fullText;
  setPortraitFlags(el("hub-avatar"),portraitCtrl.mood,false);
  return true;
}

function startPortraitAnim(id,mood,fullText,typewrite=true){
  stopPortraitAnim();
  const av=el("hub-avatar"),txtEl=el("hub-text"),card=el("hub-dialog");
  const index=townFaces.indexOf(id),reduced=quietFaces.matches;
  const lines=Array.from(fullText);
  const talking=!!(typewrite&&lines.length&&!reduced);
  Object.assign(portraitCtrl,{id,mood,fullText,talking});
  setPortraitFlags(av,mood,talking);
  txtEl.textContent=talking?"":fullText;
  txtEl.dataset.line=fullText;
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=canvas.height=512;canvas.className="face-art";
  av.replaceChildren(canvas);
  const b=document.createElement("span");
  b.className="face-emotion";
  b.textContent=id==="gio"&&mood==="shy"?"💢":({happy:"♪",excited:"✦",shy:"♡",smirk:"✧",calm:"❀",focused:"!",sad:"…"})[mood]||"✦";
  av.append(b);
  const talkDot=document.createElement("span");talkDot.className="dlg-talk-ind";
  talkDot.innerHTML="<i></i><i></i><i></i>";av.appendChild(talkDot);
  const start=performance.now();
  let lastDraw=-Infinity,shown=0;
  function loop(now){
    if(card.hidden||canvas.parentNode!==av){stopPortraitAnim();return}
    const t=(now-start)/1000;
    if(portraitCtrl.talking){
      const n=Math.min(lines.length,Math.floor(t*38));
      if(n===lines.length)finishDialogTyping();
      else if(shown!==n){shown=n;txtEl.textContent=lines.slice(0,n).join("")}
    }
    const img=index>=0?townArt:portraitImgOk[id];
    if(now-lastDraw>=1000/24){
      lastDraw=now;
      ctx.save();
      if(img?.naturalWidth){
        if(index>=0){
          const frame=!reduced&&t%3.4>3.23?2:portraitCtrl.talking&&Math.sin(t*26)>.12?1:["smirk","happy","excited"].includes(mood)?3:0;
          const w=img.naturalWidth/4;
          ctx.drawImage(img,frame*w,index*w,w,w,0,0,512,512);
        }else if(rigFaces[id])drawRigPortrait(ctx,img,mood,portraitCtrl.talking,reduced?0:t,id);
        else ctx.drawImage(img,0,0,512,512);
        if(index<0&&!rigFaces[id]&&typeof drawSpeakingFace==="function")drawSpeakingFace(ctx,id,mood,portraitCtrl.talking,reduced?0:t);
      }else{
        ctx.scale(8,8);drawHeroPortrait(ctx,id,mood,portraitCtrl.talking,reduced?0:t);
      }
      ctx.restore();
    }
    if(!reduced||(index>=0?!img.complete:!!PORTRAIT_IMAGES[id]&&img===undefined))portraitCtrl.raf=requestAnimationFrame(loop);
  }
  loop(start);
}
