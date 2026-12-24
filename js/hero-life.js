// Anh hùng sống trong lâu đài: lịch sinh hoạt, tìm đường, phản ứng với người chơi, trò chuyện với nhau.
"use strict";

// Mỗi hoạt động: [trạng thái, tên, x, y, câu nói, biểu cảm].
const HERO_LIFE={
  den:{zone:"Hành lang đèn",area:"castle",acts:[
    ["Work","Thắp đèn hành lang",817,574,"Còn một ngọn ở cuối hành lang. Mình để dành cho ai về muộn.","happy"],
    ["Work","Lau chao đèn",1102,694,"Ơ kìa, mình vừa lau chỗ ấy mà. Bấc, nhấc chân lên!","calm"],
    ["Practice","Dẫn đóm về chốt",960,888,"Nào, từng bé một… Ủa, sao thừa một đứa?","excited"],
    ["Rest","Hong bấc đèn",812,879,"Cho mình xin một góc tay áo hong nhờ cái bấc với.","happy"]]},
  lua:{zone:"Đại điện",area:"castle",acts:[
    ["Work","Canh ngai vàng",1050,210,"Cứ vào đi. Để ta trông cửa cho.","focused"],
    ["Practice","Tập đẩy khiên",860,390,"Thử đẩy đi. Cả hai tay. Ta đỡ được.","focused"],
    ["Work","Đánh bóng khiên",1210,325,"Vết này à? Hôm ấy ta đỡ kịp. Vậy là được rồi.","calm"],
    ["Rest","Kiểm tra khóa khiên",791,256,"Hồi mới vào đội, ta cài ngược cái khóa này suốt một mùa đông.","happy"]]},
  suong:{zone:"Thư viện",area:"castle",acts:[
    ["Work","Đọc sách cổ",150,700,"Chờ tớ đọc nốt dòng này. Ừm… Hay cậu ngồi xuống đọc cùng đi?","focused"],
    ["Practice","Luyện phép băng",464,920,"Coi chừng tay áo. Bông tuyết này… tớ vẫn chưa biết cách làm nó tan.","calm"],
    ["Work","Chép bùa chú",220,880,"Sai một nét thôi mà nghiên mực đóng băng luôn rồi…","focused"],
    ["Rest","Ngủ gật bên kệ",100,1020,"Tớ thức mà… Mình đang đọc đến trang nào ấy nhỉ?","shy"]]},
  kysu:{zone:"Xưởng cơ khí",area:"castle",acts:[
    ["Work","Cân cánh đóm",428,350,"Ô, bẻ cong tí xíu thôi mà nó lượn được cả vòng! Cho thử hai vòng nha?","excited"],
    ["Work","Thử cần điều khiển",200,240,"Ủa, gạt trái ra hình trái tim. Thế gạt phải ra hình gì ta?","happy"],
    ["Practice","Tập bay theo nhịp",480,420,"Gõ lên đe đi, nhanh chậm tùy cậu. Xem cả đàn bắt nhịp nè!","excited"],
    ["Rest","Nghe tiếng máy",100,440,"Tách tách… Giống mưa gõ mái đồng ở quê ghê.","happy"]]},
  hon:{zone:"Phòng nghi lễ",area:"castle",acts:[
    ["Work","Làm lễ bên pha lê",1660,342,"Khẽ thôi. Vẫn còn người bên kia.","focused"],
    ["Work","Cầu nguyện",1340,347,"Ta nhớ tên họ. Từng người một.","sad"],
    ["Practice","Luyện thủ ấn",1790,200,"Chưa. Đợi ta hạ tay.","focused"],
    ["Rest","Thiền định",1824,386,"Ngồi đi. Không cần nói gì cả.","calm"]]},
  nguyet:{zone:"Ban công",area:"castle",acts:[
    ["Work","Ngắm trăng",1840,620,"Trăng của ta đẹp hơn hẳn, phải không?","smirk"],
    ["Rest","Uống trà",1444,1003,"Tách kia là của ngươi. Ta đâu có thói quen rót thừa.","calm"],
    ["Practice","Múa lưỡi hái",1760,960,"Lùi nửa bước đi. Ta quý lưỡi hái này lắm.","smirk"],
    ["Work","Đo bóng trăng",1720,828,"Trăng lệch ư? Hẳn là ban công xây chưa thẳng.","happy"]]},
  gio:{zone:"Sân luyện kiếm",area:"garden",acts:[
    ["Practice","Chém hình nộm",250,1892,"Mười trên mười! Cậu đếm hộ tớ loạt sau, chứ múa kiếm mà cứ phải đếm thì mất hứng quá.","excited"],
    ["Practice","Tập bộ pháp",486,1870,"Chạm được tà áo tớ thì bữa nay tớ bao trà. Dám không?","smirk"],
    ["Work","Lau kiếm",380,1880,"Khoan đấu đã. Tớ đang soi thử xem búi tóc có lệch không.","happy"],
    ["Work","Đọc hướng gió",990,1908,"Gió ngang đấy. Cược một chén trà tớ vẫn chém trúng lá nhé?","focused"]]},
  ninja:{zone:"Vườn anh đào",area:"garden",acts:[
    ["Rest","Thiền dưới hoa",1066,1166,"Suỵt. Con đóm trên tai ta vừa ngủ. Đừng… hắt xì!","calm"],
    ["Practice","Phóng phi tiêu",1740,1300,"Trúng giữa bia. Giờ đến chiếc lá sau lưng ngươi.","smirk"],
    ["Work","Mài ám khí",1700,1420,"Đừng vẫy sợi dây ấy nữa. Ta đang… đưa đây!","focused"],
    ["Work","Nhặt cánh hoa làm dấu",1738,1203,"Hoa dính trên khăn đấy. Ai bảo ta hái?","shy"]]},
  cung:{zone:"Bãi bắn cung",area:"garden",acts:[
    ["Practice","Bắn bia",1100,1880,"Nghe lá bên trái xào xạc chứ? Đợi nó im rồi buông dây.","focused"],
    ["Work","Chuốt tên",1120,2060,"Lông này chim giẻ cùi thay mùa trước. Màu xanh vẫn đẹp nhỉ.","calm"],
    ["Work","Kiểm tra bia",1260,1960,"Ba mũi chụm một chỗ. May quá, khỏi phải vá cả tấm bia.","smirk"],
    ["Rest","Nghỉ trên ghế đá",1150,1720,"Cậu ngồi đầu kia nhé. Chỗ giữa để chú sóc xuống ăn.","happy"]]},
  kim:{zone:"Nhà kính",area:"garden",acts:[
    ["Work","Nghiên cứu lõi đóm",419,1438,"Sách bảo nghiêng cánh ba độ. Tớ thử bốn độ… Ừ thì, giờ nó bay vòng vòng.","excited"],
    ["Practice","Thử máy phun",520,1200,"Cúi xuống! Tớ lắp ngược vòi phun rồi!","shy"],
    ["Work","Lắp đóm máy",160,1300,"Con ốc thứ sáu đâu rồi nhỉ? Á, đừng kéo đuôi! Để tớ tự gỡ.","calm"],
    ["Rest","Nghỉ bên chậu cây",580,1440,"Tớ ghi hết vào sổ rồi. Kể cả cái lần máy tưới tự tưới chính nó.","happy"]]}
};
// Người cùng ca đối đáp ngay tại chỗ làm. Không kéo ai ra khỏi vị trí để trò chuyện.
const workTalk=[
  ["west","east","Vân, sáng rồi!","Thấy rồi. Cho qua!","Gió đổi chiều rồi, Vân.","Để tớ khép bớt cánh cửa."],
  ["smith","kysu","Đưa ta con ốc nhỏ nhất.","Ốc này à? Nó vừa mọc cánh!","Cánh trái còn rung đấy.","Để cháu nắn lại trục!"],
  ["librarian","suong","Trang bảy bị dính rồi.","Để mình rã băng từ mép.","Sách lại trốn rồi à?","Nó núp sau quyển bùa chú."],
  ["gardener","kim","Đuôi con ướt hết rồi kìa!","Cháu quên xoay vòi, cô ạ.","Có gì kêu dưới luống kìa.","Con đóm tìm ốc vít ấy mà."],
  ["royal","quest","Đội canh còn thiếu ai?","Còn Trực ở cửa tây.","Đổi ca được chưa?","Chờ tôi đóng dấu đã."],
  ["quest","lua","Đội tuần về đủ chưa?","Còn một người. Ta chờ.","Khiên đã sửa xong rồi.","Tốt. Đổi ca được rồi đấy."],
  ["supply","smith","Còn ba mũi chưa mài.","Để cạnh đe cho ta.","Bó tên gửi ai thế?","Chuyển qua sân bắn nhé."],
  ["armorer","scout","Soi hộ chỗ nứt này.","Nghiêng sang trái một chút.","Áo giáp đã đủ sáng chưa?","Lóa cả ống nhòm rồi!"],
  ["scribe","lua","Khóa rương ở đâu rồi?","Ngay dưới cuốn sổ.","Thiếu một khiên. Lại đếm lại…","Tính cả cái ta cầm chưa?"],
  ["den","west","Bấc đèn còn ướt à?","Ừ. Nhờ cậu hong giúp!","Cho đóm đậu một lát nhé.","Tớ giữ đèn thật vững."],
  ["den","lua","Giữ khiên cao một chút!","Thế này đủ chắn gió chưa?","Đèn hành lang sáng rồi!","Ta nhìn rõ cả cổng đông."],
  ["walker","cung","Anh đừng động, chim tới!","Tôi nghe tiếng cánh rồi.","Cho tôi mượn một lông tên.","Để vẽ sóng nước à?"],
  ["hon","lua","Ấn đã khép.","Ta gác phía ngoài.","Có động tĩnh ở hành lang.","Ta sẽ kiểm tra." ],
  ["ninja","nguyet","Có kẻ dưới gốc đào.","Là cái đuôi của ngươi đấy.","Cánh hoa rơi ngược rồi.","Gió từ trong hầm thổi ra."],
  ["kysu","scout","Thấy con đóm trên mái chứ?","Nó đang tháo ngói đấy!","Bên trái hay bên phải?","Trái! Ngay trên đầu tôi!"],
  ["gio","cung","Gió đổi rồi!","Ừ, tớ nghe lá rồi.","Tớ bảo mà, trúng ngay!","Ừ. Cả rừng nghe thấy."]
];
const workFocus={
  den:[[865,540],[1055,700],[1068,940],[852,940]],lua:[[960,315],[960,421],[1120,447],[808,183]],
  suong:[[312,751],[423,1020],[320,800],[135,1050]],kysu:[[389,240],[201,174],[389,240],[115,416]],
  hon:[[1570,295],[1260,301],[1690,247],[1760,480]],nguyet:[[1770,703],[1400,995],[1660,998],[1560,750]],
  gio:[[250,1950],[520,1950],[385,1950],[1100,1880]],ninja:[[1180,1200],[1820,1440],[1560,1300],[1820,1190]],
  cung:[[1265,1905],[1220,2100],[1265,2020],[1210,1665]],kim:[[538,1321],[455,1230],[195,1365],[538,1321]]
};
let exchange=null,nextTalk=1,round=0;
function tickWorkTalk(){
  if(exchange){
    const {a,b,line,at}=exchange;
    if(a.hidden||b.hidden||hubClock-at>=6.3||dist(a,b)>375){
      a.emote=b.emote="";exchange=null;nextTalk=hubClock+2.4;
    }else if(hubClock-at>=3.1&&a.emote){
      a.emote="";say(b,line,3.2);
    }
    return;
  }
  if(hubClock<nextTalk)return;
  const active=[...hubState.npcs,...hubState.heroes.filter(h=>!h.hidden&&["Practice","Work","Rest"].includes(h.state)&&h.timer>6.5)];
  for(let i=0;i<workTalk.length;i++){
    const row=workTalk[(round+i)%workTalk.length];
    const a=active.find(h=>h.id===row[0]),b=active.find(h=>h.id===row[1]);
    if(!a||!b||row.after>hubClock||dist(a,b)>375||Math.min(dist(a,p),dist(b,p))>340)continue;
    if(!clearLine(a,b,1))continue;
    const k=row.alt?4:2;row.alt=!row.alt;row.after=hubClock+32;round=(round+i+1)%workTalk.length;
    say(a,row[k],3.15);exchange={a,b,line:row[k+1],at:hubClock};return;
  }
  nextTalk=hubClock+1;
}

// Lưới tìm đường thô trên bản đồ hub, ô 40px.
const NAV=40,navW=Math.ceil(HUB.w/NAV),navH=Math.ceil(HUB.h/NAV);
let navOpen=null;
function navCell(x,y){return clamp(Math.floor(x/NAV),0,navW-1)+clamp(Math.floor(y/NAV),0,navH-1)*navW}
function navPoint(c){return {x:(c%navW+.5)*NAV,y:(Math.floor(c/navW)+.5)*NAV}}
function clearLine(a,b,r){
  const n=Math.ceil(dist(a,b)/5);
  for(let i=1;i<=n;i++)if(hubBlocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r))return false;
  return true;
}
function findPath(from,to){
  navOpen??=Array.from({length:navW*navH},(_,c)=>{const q=navPoint(c);return !hubBlocked(q.x,q.y,12)});
  function endpoint(pt){
    let best=-1,d=Infinity;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const c=navCell(pt.x+i*NAV,pt.y+j*NAV),q=navPoint(c),r=dist(pt,q);
      if(navOpen[c]&&r<d&&clearLine(pt,q,11)){best=c;d=r}
    }
    return best;
  }
  if(clearLine(from,to,11))return [{x:to.x,y:to.y}];
  const start=endpoint(from),goal=endpoint(to),prev=new Int32Array(navW*navH).fill(-1);
  if(start<0||goal<0)return [];
  prev[start]=start;
  const queue=[start];
  for(let i=0;i<queue.length&&prev[goal]<0;i++){
    const c=queue[i],cx=c%navW,cy=(c-cx)/navW;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const nx=cx+dx,ny=cy+dy,n=nx+ny*navW;
      if(nx<0||ny<0||nx>=navW||ny>=navH||prev[n]>=0||!navOpen[n]&&n!==goal)continue;
      if(dx&&dy&&(!navOpen[nx+cy*navW]||!navOpen[cx+ny*navW]))continue;
      prev[n]=c;queue.push(n);
    }
  }
  const pts=[];
  if(prev[goal]<0)return [];
  for(let c=goal;c!==start;c=prev[c])pts.unshift(navPoint(c));
  pts.unshift(navPoint(start));
  pts.push({x:to.x,y:to.y});
  const out=[];let a=from;
  for(let i=0;i<pts.length;i++){
    if(i+1<pts.length&&clearLine(a,pts[i+1],11))continue;
    out.push(pts[i]);a=pts[i];
  }
  return out;
}

hubState.heroes=C.heroes.map(def=>{
  const life=HERO_LIFE[def.id],[,,x,y]=life.acts[0];
  return {id:def.id,x,y,state:"Idle",timer:0,act:life.acts[0],path:[],then:null,face:{x:0,y:1},
    emote:"",emoteUntil:0,partner:null,stuck:0,acts:new Set(),states:new Set(),saved:null,hidden:false};
});
for(const h of hubState.heroes)HUB.interact.push({id:h.id,kind:"hero",x:h.x,y:h.y,r:56,label:"Gặp "+C.heroes.find(d=>d.id===h.id).name});

function say(h,text,time=2.5){h.emote=text;h.emoteUntil=hubClock+time}
function walkTo(h,x,y,then,state="Walk"){h.path=findPath(h,{x,y});h.then=then;h.state=state;h.stuck=0}
function beginActivity(h,act){
  h.act=act;h.state=act[0];h.duration=h.timer=act[0]==="Rest"?14:26+Math.random()*7;
  h.acts.add(act[1]);
  const [x,y]=workFocus[h.id][HERO_LIFE[h.id].acts.indexOf(act)];
  faceToward(h,{x,y});
}
function pickNext(h){
  const acts=HERO_LIFE[h.id].acts;
  const next=acts[(acts.indexOf(h.act)+1)%acts.length];
  walkTo(h,next[2],next[3],{act:next});
}
function arrive(h){
  const then=h.then;h.then=null;
  if(then?.act){beginActivity(h,then.act);return}
  h.state="Idle";h.timer=1.5+Math.random()*1.5;
}
function stepPath(h,dt){
  const target=h.path[0];
  if(!target){beginActivity(h,h.act);h.then=null;return}
  const d=dist(h,target),speed=76,stepLen=Math.min(d,speed*dt);
  if(d){
    const x=h.x,y=h.y,dx=(target.x-h.x)/d*stepLen,dy=(target.y-h.y)/d*stepLen;
    h.face={x:dx/stepLen,y:dy/stepLen};
    moveHub(h,dx,dy,10);
    if(Math.hypot(h.x-x,h.y-y)<stepLen*.3)h.stuck+=dt;else h.stuck=0;
    if(h.stuck>.8){h.path=findPath(h,h.path.at(-1));h.stuck=0}
  }
  if(dist(h,target)<2){h.x=target.x;h.y=target.y;h.path.shift();if(!h.path.length)arrive(h)}
}
function interrupt(h,state){
  if(h.state!=="Interact")h.saved={state:h.state,face:h.face};
  h.state=state;
}
function faceToward(h,t){const d=dist(h,t)||1;h.face={x:(t.x-h.x)/d,y:(t.y-h.y)/d}}
let hubClock=0;
function tickHeroLife(dt){
  hubClock+=dt;
  for(const h of hubState.heroes){
    const target=HUB.interact.find(t=>t.kind==="hero"&&t.id===h.id);
    const hide=h.id===selectedHero;
    if(hide!==h.hidden){
      h.hidden=hide;
      if(!hide){const a=HERO_LIFE[h.id].acts[0];h.x=a[2];h.y=a[3];h.state="Idle";h.act=a;h.timer=0;h.path=[];h.then=null;h.saved=null}
    }
    target.x=h.x;target.y=h.y;target.r=hide?0:56;
    if(hide)continue;
    if(h.state==="Interact"){
      if(mode==="dialog")continue;
      Object.assign(h,h.saved);h.saved=null;
    }
    if(h.state==="Idle")beginActivity(h,h.act);
    h.states.add(h.state);
    if(h.state==="Walk")stepPath(h,dt);
    else if((h.timer-=dt)<=0)pickNext(h);
    const task=h.then?.act||h.act;
    target.label=C.heroes.find(d=>d.id===h.id).name+" · "+(h.state==="Walk"?"Sắp làm · ":"")+task[1];
  }
  tickWorkTalk();
}
function heroMenu(id){
  const h=hubState.heroes.find(h=>h.id===id);
  if(!h||id===selectedHero)return;
  interrupt(h,"Interact");
  faceToward(h,p);
  h.emote="";
  conversations.hero(h);
}
