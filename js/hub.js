"use strict";

const HUB = {
  w:1920, h:2240, spawn:[960,820], portalSpawn:[1560,865],
  solids:[], props:[], interact:[],
  zones:[
    ["armory","Xưởng cơ khí",24,24,596,495],["upgrade","Phòng nghi lễ",1300,24,596,495],
    ["library","Thư viện",24,550,596,530],["gate","Ban công · Cổng dungeon",1300,550,596,530],
    ["hall","Đại điện Ngai Vàng",620,24,680,426],["carpet","Sảnh Anh Hùng",820,450,280,630],["lamps","Hành lang Đèn Lồng",620,450,680,630],
    ["herbs","Nhà kính",0,1100,640,490],["pets","Vườn anh đào",1280,1100,640,490],["practice","Sân luyện kiếm",0,1720,640,520],
    ["archery","Bãi bắn cung",1060,1720,220,520],["fish","Hồ cá",1280,1720,640,520],["garden","Vườn Hoàng Gia",0,1100,1920,1140]
  ].map(([id,name,x,y,w,h])=>({id,name,x,y,w,h,area:y<1100?"castle":"garden"}))
};
const hubState={time01:.5,npcs:[],pet:null,herbs:[],fish:[],dummies:[]};
let interactTarget=null,dialog=null;
const walkRoute=[[760,1650],[760,1950],[1160,1950],[1160,1650]];
const smithRoute=[
  {x:388,y:262,face:-Math.PI/2,act:"hammer",dur:6},
  {x:200,y:226,face:Math.PI,act:"tend",dur:5},
  {x:446,y:206,face:Math.PI/2,act:"tend",dur:4.5},
  {x:388,y:345,face:0,act:"idle",dur:4}
];
const librarianRoute=[
  {x:310,y:774,face:0,act:"tend",dur:14},
  {x:240,y:682,face:Math.PI,act:"tend",dur:5},
  {x:420,y:682,face:Math.PI,act:"tend",dur:4.5},
  {x:452,y:910,face:Math.PI,act:"idle",dur:5}
];
function hubZone(){return HUB.zones.find(z=>p.x>=z.x&&p.x<z.x+z.w&&p.y>=z.y&&p.y<z.y+z.h)?.name??(p.y<1100?"Lâu đài":"Vườn Hoàng Gia")}
{
  const solid=(x,y,w,h,kind="wall")=>HUB.solids.push([x,y,w,h,kind]);
  const prop=(kind,x,y,id=kind+x+"-"+y)=>HUB.props.push({id,kind,x,y,rot:0});
  const target=(kind,x,y,label,r=76,id=kind)=>HUB.interact.push({id,kind,x,y,r,label});
  solid(0,0,1920,28);solid(0,28,24,1072);solid(1896,28,24,1072);
  for(const x of [620,1276]){
    for(const [y,h] of [[24,208],[365,360],[875,205]])solid(x,y,24,h);
    solid(x<960?24:1300,520,596,24);
  }
  solid(0,1080,805,28);solid(1115,1080,805,28);
  for(const x of [738,1148])for(const y of [260,510,770,995])solid(x,y,32,32,"pillar");
  solid(912,86,96,74,"throne");target("throne",960,158,"Ngắm ngai vàng");
  for(const x of [100,280,460])solid(x,615,100,32,"shelf");
  for(const x of [45,1340])for(const y of [1480,1780])solid(x,y,510,30,"hedge");
  solid(882,1542,156,156,"fountain");
  function station(kind,x,y,w,h,label){solid(x-w/2,y-h/2,w,h,kind);target(kind,x,y+h/2,label);prop(kind,x,y)}
  station("anvil",330,260,86,40,"Dùng đe rèn");
  station("upgrade",1570,295,72,72,"Xem quả cầu nâng cấp");
  station("book",320,800,70,50,"Đọc sách hướng dẫn");
  station("chest",1110,130,58,42,"Mở rương báu");
  station("herb",350,1330,180,82,"Xem luống thảo dược");
  station("pet",1560,1300,136,92,"Thăm chuồng thú");
  station("pond",1550,1980,250,128,"Câu cá");
  station("bench",1210,1665,72,24,"Nghỉ trên ghế đá");
  station("roster",960,620,68,68,"Chọn Anh Hùng");
  solid(666,700,56,36,"table");prop("guild_table",694,718);
  solid(1198,700,56,36,"table");prop("guild_table",1226,718);
  solid(848,118,24,24,"brazier");prop("brazier",860,130);
  solid(1048,118,24,24,"brazier");prop("brazier",1060,130);
  for(const lx of [865,1055])for(const ly of [540,700])prop("lantern_pillar",lx,ly);
  solid(161,143,78,55,"forge");solid(380,146,120,14,"rack");
  for(const x of [90,680,1235,1820])for(const y of [1190,1440,1840,2140]){
    prop("tree",x,y);solid(x-8,y-7,16,14,"trunk");
  }
  prop("portal",1560,750);target("portal",1560,765,"Vào tầng dungeon",110);
  for(const x of [250,385,520]){
    const id="dummy"+x;prop("dummy",x,1950,id);target("dummy",x,1950,"Xem hình nộm",55,id);
    hubState.dummies.push({id,x,y:1950,hitAt:-Infinity,lastDmg:0});
  }
  for(const [kind,x,y,label,line] of [
    ["smith",435,285,"Thợ rèn","Thép trong lò đã đỏ. Ta đang chuẩn bị những khuôn kiếm mới."],
    ["librarian",310,774,"Thủ thư","Nhìn vòng sáng dưới bục nhé. Mỗi khi ta đọc tên một cuốn, nó sẽ bay qua đây để ta đối chiếu mục lục."],
    ["quest",828,155,"Người giao nhiệm vụ","Một con trùm đang canh giữ tầng sâu."],
    ["gardener",505,1350,"Người làm vườn","Hãy ngửi mùi bạc hà khi đi qua luống cây nhé."],
    ["walker",760,1650,"Khách dạo vườn","Tôi thích nghe tiếng nước khi đi dạo quanh đài phun."]]){
    const npc={id:kind,kind,x,y,dir:0,talking:false,line,waypoint:1};
    hubState.npcs.push(npc);target(kind==="quest"?"quest":"npc",x,y,"Trò chuyện với "+label,68,kind);
  }
}
function tickHub(dt){
  const n=hubState.npcs.find(n=>n.kind==="walker");
  if(!n.talking){
    const [x,y]=walkRoute[n.waypoint],dx=x-n.x,dy=y-n.y,d=Math.hypot(dx,dy),step=Math.min(d,38*dt);
    if(d){n.x+=dx/d*step;n.y+=dy/d*step;n.dir=Math.atan2(dx,dy)}
    if(step===d)n.waypoint=(n.waypoint+1)%walkRoute.length;
    const t=HUB.interact.find(t=>t.id===n.id);t.x=n.x;t.y=n.y;
  }
  for(const [kind,route] of [["smith",smithRoute],["librarian",librarianRoute]]){
    const npc=hubState.npcs.find(n=>n.kind===kind);
    if(!npc)continue;
    if(npc.talking){npc.act="idle";npc.dir=Math.atan2(p.x-npc.x,p.y-npc.y)}
    else{
      npc.stepIdx??=0;npc.wait??=0;
      const goal=route[npc.stepIdx],dx=goal.x-npc.x,dy=goal.y-npc.y,d=Math.hypot(dx,dy);
      if(d>4){
        const step=Math.min(d,44*dt);
        npc.x+=dx/d*step;npc.y+=dy/d*step;npc.dir=Math.atan2(dx,dy);npc.act="walk";
      }else{
        npc.dir=goal.face;npc.act=goal.act;npc.wait+=dt;
        if(npc.wait>=goal.dur){npc.wait=0;npc.stepIdx=(npc.stepIdx+1)%route.length}
      }
      const t=HUB.interact.find(t=>t.id===npc.id);if(t){t.x=npc.x;t.y=npc.y}
    }
  }
  tickHeroLife(dt);
  updateHeroPrompt();
}
function hubBlocked(x,y,r){
  return x<r||y<r||x>HUB.w-r||y>HUB.h-r||HUB.solids.some(([a,b,w,h])=>
    Math.hypot(x-clamp(x,a,a+w),y-clamp(y,b,b+h))<r);
}
function moveHub(a,dx,dy,r){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/r));
  for(let i=0;i<n;i++)for(const [axis,d] of [["x",dx/n],["y",dy/n]]){
    if(!d)continue;
    const blocked=k=>hubBlocked(a.x+(axis==="x"?d*k:0),a.y+(axis==="y"?d*k:0),r);
    if(!blocked(1)){a[axis]+=d;continue}
    let lo=0,hi=1;
    for(let k=0;k<14;k++){const mid=(lo+hi)/2;if(blocked(mid))hi=mid;else lo=mid}
    a[axis]+=d*lo;
  }
}
function hitDummies(x,y,x2,y2,r,damage,hits){
  const dx=x2-x,dy=y2-y,d2=dx*dx+dy*dy;
  for(const dummy of hubState.dummies){
    const t=d2?clamp(((dummy.x-x)*dx+(dummy.y-y)*dy)/d2,0,1):0;
    if(hits?.has(dummy)||Math.hypot(dummy.x-x-t*dx,dummy.y-y-t*dy)>r+14)continue;
    hits?.add(dummy);dummy.hitAt=time;dummy.lastDmg=damage;
  }
}
function launchFly(){
  if(p.shieldT>0)return;
  if(room)return shoot();
  const f=flies.find(f=>f.state==="orbit");
  if(!f)return;
  const target=hubState.dummies.reduce((near,d)=>dist(p,d)<=C.range&&(!near||dist(p,d)<dist(p,near))?d:near,null);
  const d=target&&dist(f,target);
  Object.assign(f,{state:"out",dx:d?(target.x-f.x)/d:p.dx,dy:d?(target.y-f.y)/d:p.dy,left:C.range});
  f.hits.clear();
}
function hubFlyStep(f,dt){
  if(f.state!=="out"&&f.state!=="back")return;
  const x=f.x,y=f.y,back=f.state==="back",d=back?dist(f,p):f.left;
  if(back&&d){f.dx=(p.x-x)/d;f.dy=(p.y-y)/d}
  const step=Math.min(d,(back?C.returnSpeed:C.launchSpeed)*dt);
  if(back){f.x+=f.dx*step;f.y+=f.dy*step}
  else{
    const count=Math.ceil(step/C.flyRadius);
    for(let i=0;i<count;i++){
      const nx=f.x+f.dx*step/count,ny=f.y+f.dy*step/count;
      if(hubBlocked(nx,ny,C.flyRadius)){f.state="wait";break}
      f.x=nx;f.y=ny;
    }
    f.left-=step;
  }
  hitDummies(x,y,f.x,f.y,C.flyRadius,back?C.returnDamage:C.damage,f.hits);
  if(step>=d)f.state=back?"orbit":"wait";
}
function dialogPage(close=false){
  if(close||++dialog.index===dialog.pages.length){
    if(!close)dialog.accept?.();
    if(dialog.npc)dialog.npc.talking=false;
    dialog=null;mode="play";el("hub-dialog").hidden=true;updateHeroPrompt();return;
  }
  el("hub-text").textContent=dialog.pages[dialog.index];
}
function interactHub(){
  updateHeroPrompt();
  const t=interactTarget;if(!t)return;
  if(t.kind==="hero"){heroMenu(t.id);return}
  if(t.kind==="portal"){enterRoom(floor.entry+1);return}
  if(stationMenu(t.id))return;
  const npc=hubState.npcs.find(n=>n.id===t.id);
  let pages=[npc?.line??(t.label+". Sắp mở ở bản sau.")],accept;
  if(t.kind==="dummy")pages=["Phóng đàn đóm hoặc dùng Q để thử sức trên hình nộm rơm."];
  if(t.kind==="throne")pages=["Ngai vàng nhìn xuống thảm đỏ của đại điện."];
  clearInput();mode="dialog";dialog={pages,index:-1,npc,accept};if(npc)npc.talking=true;
  el("hub-title").textContent=t.label;el("hub-dialog").hidden=false;updateHeroPrompt();dialogPage();
}
