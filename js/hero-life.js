// Anh hùng sống trong lâu đài: lịch sinh hoạt, tìm đường, phản ứng với người chơi, trò chuyện với nhau.
"use strict";

// Mỗi hoạt động: [trạng thái, tên, x, y, câu nói, biểu cảm].
const HERO_LIFE={
  den:{zone:"Hành lang đèn",area:"castle",acts:[
    ["Work","Thắp đèn hành lang",790,600,"Mỗi tối mình thắp lại từng ngọn đèn, để không ai lạc trong lâu đài.","happy"],
    ["Work","Lau chao đèn",1110,600,"Chao đèn sạch thì đom đóm mới chịu đậu lâu.","calm"],
    ["Practice","Tập xoay đèn",1100,930,"Xoay đèn thật nhanh là quái chói mắt ngay!","excited"],
    ["Rest","Ngồi nghỉ bên cột",700,1030,"Ngồi đây nghe tiếng gió lùa qua hành lang dễ chịu lắm.","happy"]]},
  lua:{zone:"Đại điện",area:"castle",acts:[
    ["Work","Canh ngai vàng",1050,210,"Ngai vàng này chưa bao giờ bị bỏ trống, ta lo việc đó.","focused"],
    ["Practice","Tập kiếm khiên",860,390,"Khiên vững thì đàn đóm mới yên tâm bay ra.","focused"],
    ["Work","Đánh bóng khiên",1060,400,"Một vết xước trên khiên là một bài học.","calm"],
    ["Rest","Ngồi bậc thềm",700,130,"Nghỉ một chút rồi ta lại canh tiếp.","happy"]]},
  suong:{zone:"Thư viện",area:"castle",acts:[
    ["Work","Đọc sách cổ",150,700,"Cuốn này viết về băng ngàn năm dưới hang sâu.","focused"],
    ["Practice","Luyện phép băng",480,960,"Chậm thôi… băng mà vội là nứt ngay.","calm"],
    ["Work","Chép bùa chú",220,880,"Mỗi nét bùa phải lạnh và thẳng như mũi tên.","focused"],
    ["Rest","Ngủ gật bên kệ",100,1020,"Ưm… mình chỉ chợp mắt một chút thôi.","shy"]]},
  kysu:{zone:"Xưởng cơ khí",area:"castle",acts:[
    ["Work","Sửa robot",330,320,"Bánh răng số bảy lại kẹt rồi! Đưa mình cái cờ lê nào.","excited"],
    ["Work","Hàn ống hơi",200,240,"Đừng nhìn thẳng vào mối hàn nha, chói lắm đó.","focused"],
    ["Practice","Chạy thử robot",480,420,"Lần này robot sẽ không đâm vào tường nữa… chắc vậy.","shy"],
    ["Rest","Uống nước nghỉ tay",100,440,"Kỹ sư cũng cần nạp năng lượng chứ!","happy"]]},
  hon:{zone:"Phòng nghi lễ",area:"castle",acts:[
    ["Work","Làm lễ bên pha lê",1570,380,"Các linh hồn đang lắng nghe. Đừng làm ồn.","focused"],
    ["Work","Cầu nguyện",1420,140,"Ta cầu cho những ai đã ngã xuống trong hầm.","sad"],
    ["Practice","Gọi hồn luyện tập",1760,200,"Ba chiến binh này theo ta từ lâu lắm rồi.","smirk"],
    ["Rest","Thiền định",1800,440,"Tĩnh lặng… là sức mạnh của người gọi hồn.","calm"]]},
  nguyet:{zone:"Ban công",area:"castle",acts:[
    ["Work","Ngắm trăng",1840,620,"Trăng đỏ sắp lên. Ta thích những đêm như thế.","smirk"],
    ["Rest","Uống trà",1400,1000,"Trà hoa hồng, nhưng ta thích màu của nó hơn vị.","calm"],
    ["Practice","Múa lưỡi hái",1760,960,"Lưỡi hái này nhẹ như một cánh dơi.","smirk"],
    ["Work","Dạo ban công",1840,860,"Từ đây nhìn được cả khu vườn hoàng gia.","happy"]]},
  gio:{zone:"Sân luyện kiếm",area:"garden",acts:[
    ["Practice","Chém hình nộm",250,2000,"Một, hai, ba! Hình nộm này sắp hết rơm rồi.","excited"],
    ["Practice","Tập bộ pháp",450,2100,"Chân nhanh hơn kiếm, đó là bí quyết của gió.","smirk"],
    ["Work","Lau kiếm",100,1880,"Kiếm sạch thì gió mới lướt êm.","focused"],
    ["Rest","Nằm nghỉ trên cỏ",580,2180,"Mây hôm nay bay nhanh ghê.","happy"]]},
  ninja:{zone:"Vườn anh đào",area:"garden",acts:[
    ["Rest","Thiền dưới hoa",1400,1180,"Hoa rơi không tiếng động. Ninja cũng vậy.","calm"],
    ["Practice","Phóng phi tiêu",1740,1300,"Trúng hồng tâm. Lần thứ một trăm.","smirk"],
    ["Work","Mài ám khí",1700,1420,"…","focused"],
    ["Work","Ngắm hoa anh đào",1820,1230,"Đừng nói với ai là mình thích hoa nhé.","shy"]]},
  cung:{zone:"Bãi bắn cung",area:"garden",acts:[
    ["Practice","Bắn bia",1100,1880,"Gió thổi từ trái, phải nhắm lệch một chút.","focused"],
    ["Work","Chuốt tên",1120,2060,"Tên thẳng thì mới bay xa được.","calm"],
    ["Work","Kiểm tra bia",1260,1960,"Ba mũi chụm vào giữa. Không tệ.","smirk"],
    ["Rest","Nghỉ trên ghế đá",1150,1720,"Ngồi đây nghe chim hót cũng là một kiểu luyện tai.","happy"]]},
  kim:{zone:"Nhà kính",area:"garden",acts:[
    ["Work","Chăm thảo dược",350,1400,"Lá bạc hà này sẽ thành thuốc hồi tim đó!","excited"],
    ["Practice","Pha thuốc thử",520,1200,"Màu xanh lá là thành công… hay là sắp nổ nhỉ?","shy"],
    ["Work","Hái lá thuốc",160,1300,"Hái nhẹ tay thôi, cây cũng biết đau.","calm"],
    ["Rest","Nghỉ bên chậu cây",580,1440,"Mùi đất ẩm làm mình thấy bình yên.","happy"]]}
};
const MEET={castle:[[[890,480],[1030,480]],[[890,860],[1030,860]]],garden:[[[830,1760],[930,1760]],[[700,1600],[790,1600]]]};
const SOCIAL_LINES=["Hầm có gì lạ?","Đóm bạn sáng ghê!","Tối đi tuần nhé?","Trùm đổi chiêu đó!","Ha ha!","Thật hả?"];
const GREET={den:"Chào bạn!",suong:"Ơ… chào.",gio:"Đấu thử không?",lua:"Kính chào!",kysu:"Hế lô!",ninja:"…!",cung:"Chào nhé!",hon:"Hm.",kim:"Thử thuốc không?",nguyet:"Ngươi đến rồi."};
const WORK_EMOTE={Work:["♪","…","Hừm"],Practice:["Hây!","Ha!","Hự!"],Rest:["z","zz","~"]};
const HERO_EMOTE={
  den:{Work:["🏮","✨","♪"],Practice:["✨","Bừng!","🏮"],Rest:["♪","~","✨"]},
  lua:{Work:["🛡️","🔥","Hừm"],Practice:["Hây!","🔥","Choang!"],Rest:["🔥","…","~"]},
  suong:{Work:["📖","❄️","…"],Practice:["❄️","Lạnh…","✦"],Rest:["z","❄️","zz"]},
  kysu:{Work:["🔧","⚙️","Keng!"],Practice:["⚡","Vù!","⚙️"],Rest:["☕","⚙️","Phù~"]},
  hon:{Work:["🔮","…","👻"],Practice:["👻","Hồn…","🔮"],Rest:["…","🔮","~"]},
  nguyet:{Work:["🌙","Hừm","✦"],Practice:["🌙","Xoẹt!","🩸"],Rest:["🍷","🌙","~"]},
  gio:{Work:["🍃","Vút!","♪"],Practice:["Vút!","⚔️","Ha!"],Rest:["☁️","🍃","~"]},
  ninja:{Work:["…","🌸","✦"],Practice:["Phập!","✦","…"],Rest:["🌸","…","~"]},
  cung:{Work:["🏹","Hừm","🌿"],Practice:["Vút!","🎯","🏹"],Rest:["🐦","🌿","♪"]},
  kim:{Work:["🌿","🧪","♪"],Practice:["Sủi!","🧪","Ồ!"],Rest:["🌿","~","🧪"]}
};

// Lưới tìm đường thô trên bản đồ hub, ô 40px.
const NAV=40,navW=Math.ceil(HUB.w/NAV),navH=Math.ceil(HUB.h/NAV);
let navOpen=null;
function navCell(x,y){return clamp(Math.floor(x/NAV),0,navW-1)+clamp(Math.floor(y/NAV),0,navH-1)*navW}
function navPoint(c){return {x:(c%navW+.5)*NAV,y:(Math.floor(c/navW)+.5)*NAV}}
function clearLine(a,b,r){
  const n=Math.ceil(dist(a,b)/8);
  for(let i=1;i<=n;i++)if(hubBlocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r))return false;
  return true;
}
function findPath(from,to){
  navOpen??=Array.from({length:navW*navH},(_,c)=>{const q=navPoint(c);return !hubBlocked(q.x,q.y,12)});
  const start=navCell(from.x,from.y),goal=navCell(to.x,to.y),prev=new Int32Array(navW*navH).fill(-1);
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
  if(prev[goal]>=0)for(let c=prev[goal];c!==start;c=prev[c])pts.unshift(navPoint(c));
  pts.push({x:to.x,y:to.y});
  const out=[];let a=from;
  for(let i=0;i<pts.length;i++){
    if(i+1<pts.length&&clearLine(a,pts[i+1],10))continue;
    out.push(pts[i]);a=pts[i];
  }
  return out;
}

hubState.heroes=C.heroes.map(def=>{
  const life=HERO_LIFE[def.id],[,,x,y]=life.acts[0];
  return {id:def.id,x,y,state:"Idle",timer:1+Math.random()*2,act:life.acts[0],path:[],then:null,face:{x:0,y:1},
    emote:"",emoteUntil:0,partner:null,stuck:0,acts:new Set(),states:new Set(),saved:null,hidden:false};
});
for(const h of hubState.heroes)HUB.interact.push({id:h.id,kind:"hero",x:h.x,y:h.y,r:56,label:"Gặp "+C.heroes.find(d=>d.id===h.id).name});

function say(h,text,time=2.5){h.emote=text;h.emoteUntil=hubClock+time}
function walkTo(h,x,y,then,state="Walk"){h.path=findPath(h,{x,y});h.then=then;h.state=state;h.stuck=0}
function beginActivity(h,act){
  h.act=act;h.state=act[0];h.timer=7+Math.random()*7;h.acts.add(act[1]);
  const pool=HERO_EMOTE[h.id]?.[act[0]]||WORK_EMOTE[act[0]];
  say(h,pool[0],2);
}
function freeHero(h){return !h.hidden&&["Idle","Work","Practice","Rest"].includes(h.state)}
function pickNext(h){
  const life=HERO_LIFE[h.id],night=hubState.time01<.25||hubState.time01>=.75;
  const options=life.acts.map(a=>[a,(a[0]==="Rest"&&night?3:1)*(a===h.act?.3:1)]);
  const mates=hubState.heroes.filter(o=>o!==h&&freeHero(o)&&HERO_LIFE[o.id].area===life.area);
  if(mates.length)options.push(["social",.7]);
  let roll=Math.random()*options.reduce((s,[,w])=>s+w,0),pick=options[0][0];
  for(const [a,w] of options)if((roll-=w)<=0){pick=a;break}
  if(pick!=="social"){walkTo(h,pick[2],pick[3],{act:pick});return}
  const mate=mates[Math.floor(Math.random()*mates.length)],[a,b]=MEET[life.area][Math.floor(Math.random()*2)];
  h.partner=mate;mate.partner=h;
  walkTo(h,a[0],a[1],{social:true});walkTo(mate,b[0],b[1],{social:true});
  h.socialUntil=mate.socialUntil=hubClock+22;
}
function arrive(h){
  const then=h.then;h.then=null;
  if(then?.resume){Object.assign(h,then.resume);return}
  if(then?.social){h.state="Socialize";h.timer=7;return}
  if(then?.act){beginActivity(h,then.act);return}
  h.state="Idle";h.timer=1.5+Math.random()*1.5;
}
function stepPath(h,dt){
  const target=h.path[0];
  if(!target){arrive(h);return}
  const d=dist(h,target),speed=h.state==="ReturnToActivity"?70:55,stepLen=Math.min(d,speed*dt);
  if(d){
    const x=h.x,y=h.y,dx=(target.x-h.x)/d*stepLen,dy=(target.y-h.y)/d*stepLen;
    h.face={x:dx/stepLen,y:dy/stepLen};
    moveHub(h,dx,dy,10);
    // Không bao giờ kẹt: nếu đứng yên quá 0,8 giây thì đi thẳng tới điểm kế tiếp.
    if(Math.hypot(h.x-x,h.y-y)<stepLen*.3)h.stuck+=dt;else h.stuck=0;
    if(h.stuck>.8){h.x=x+dx;h.y=y+dy}
  }
  if(dist(h,target)<2){h.x=target.x;h.y=target.y;h.path.shift();if(!h.path.length)arrive(h)}
}
function interrupt(h,state){
  if(h.state!=="React"&&h.state!=="Interact"){
    const back=h.path.at(-1)??(h.act?{x:h.act[2],y:h.act[3]}:{x:h.x,y:h.y});
    h.saved={state:h.state,timer:h.timer,path:h.path,then:h.then,back};
  }
  h.state=state;h.path=[];
}
function resumeHero(h){
  const s=h.saved;h.saved=null;
  if(!s){h.state="Idle";h.timer=1;return}
  if(["Walk","ReturnToActivity"].includes(s.state)){walkTo(h,s.back.x,s.back.y,s.then,"ReturnToActivity");return}
  walkTo(h,s.back.x,s.back.y,{resume:{state:s.state,timer:s.timer}},"ReturnToActivity");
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
      if(!hide){const a=HERO_LIFE[h.id].acts[0];h.x=a[2];h.y=a[3];h.state="Idle";h.timer=1;h.path=[];h.saved=null}
      if(h.partner){h.partner.partner=null;if(h.partner.state==="Socialize")h.partner.timer=0;h.partner=null}
    }
    target.x=h.x;target.y=h.y;target.r=hide?0:56;
    if(hide)continue;
    h.states.add(h.state);
    if(h.emoteUntil<hubClock)h.emote="";
    const near=dist(h,p)<70&&mode==="play",far=dist(h,p)>110;
    if(h.state==="Interact"){faceToward(h,p);if(mode!=="dialog")h.state="React";continue}
    if(h.state==="React"){faceToward(h,p);if(far)resumeHero(h);continue}
    if(near){
      if(h.partner){h.partner.partner=null;h.partner.timer=Math.min(h.partner.timer,1);h.partner=null}
      interrupt(h,"React");faceToward(h,p);say(h,GREET[h.id]??"!",2.2);continue;
    }
    if(h.state==="Walk"||h.state==="ReturnToActivity"){
      if(h.then?.social&&(!h.partner||hubClock>h.socialUntil)){h.then=null;h.partner=null}
      stepPath(h,dt);continue;
    }
    if(h.state==="Socialize"){
      const m=h.partner;
      if(!m||hubClock>h.socialUntil){h.partner=null;h.state="Idle";h.timer=1;continue}
      faceToward(h,m);
      if(m.state!=="Socialize")continue;
      h.timer-=dt;
      if(h.emoteUntil<hubClock&&Math.random()<dt*.5)say(h,SOCIAL_LINES[Math.floor(Math.random()*SOCIAL_LINES.length)],2.2);
      if(h.timer<=0){h.partner=null;m.partner=null;h.state=m.state="Idle";h.timer=m.timer=1+Math.random()}
      continue;
    }
    h.timer-=dt;
    if(h.act&&h.state!=="Idle"){h.face={x:0,y:1};const e=HERO_EMOTE[h.id]?.[h.state]||WORK_EMOTE[h.state];if(e&&h.emoteUntil<hubClock&&Math.random()<dt*.15)say(h,e[Math.floor(Math.random()*e.length)],1.8)}
    if(h.timer<=0){if(h.state==="Idle")pickNext(h);else{h.state="Idle";h.timer=1.5+Math.random()*1.5}}
  }
}
function heroMenu(id){
  const h=hubState.heroes.find(h=>h.id===id),def=C.heroes.find(d=>d.id===id),life=HERO_LIFE[id];
  interrupt(h,"Interact");
  const doing=["Work","Practice","Rest"].includes(h.saved?.state)&&h.act?h.act[1].toLowerCase():"đi dạo";
  const sub=life.zone+" · đang "+doing;
  const s=def.skill,stats="♥ "+def.hearts+" tim  ·  Tốc độ "+def.playerSpeed+"  ·  "+def.count+" đom đóm  ·  Lướt "+def.distance+
    "\n✦ Chiêu Q — "+s.name+": "+s.cost+" mana, hồi "+s.cooldown+" giây.\n"+def.description;
  const curAct=h.act??life.acts[0],quote=curAct[4],curMood=curAct[5]||inferMood(quote);
  const actIdx=Math.max(0,life.acts.indexOf(curAct));
  const openChat=()=>{
    h.chatIdx=((h.chatIdx??actIdx)+1)%life.acts.length;
    const pick=life.acts[h.chatIdx];
    const m=pick[5]||inferMood(pick[4]);
    panel(def.name,"“"+pick[4]+"”",[
      ["Nói tiếp với "+def.name,openChat],
      ["← Quay lại",()=>heroMenu(id)]
    ],{portrait:id,sub:life.zone+" · "+pick[1],mood:m});
  };
  panel(def.name,"“"+quote+"”",[
    ["Chọn "+def.name+" làm nhân vật chính",()=>{closePanel();selectHero(id);save.hero=id;persist()}],
    ["Trò chuyện thêm",openChat],
    ["Xem chỉ số & kỹ năng",()=>panel(def.name,stats,[["← Quay lại",()=>heroMenu(id)]],{portrait:id,sub:life.zone+" · Hồ sơ Anh Hùng",mood:"focused",typewrite:false})]
  ],{portrait:id,sub,mood:curMood});
}
