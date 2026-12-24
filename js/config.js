// Cấu hình trò chơi và các hàm tiện ích dùng chung.
"use strict";

const keeperVariant = /(?:^\?|&)(den24|den_v1|den_v2_prev|den_v2)=1(?:&|$)/.exec(globalThis.location?.search || "")?.[1];
const initialKeeperMode = ({den24:"compact", den_v1:"v1", den_v2_prev:"v2_prev", den_v2:"v2"})[keeperVariant] || "v1";

const CONFIG = {
  width:960, height:640, wall:20, count:6, orbit:28, launchSpeed:590, interval:0.095,
  range:260, returnSpeed:940, damage:1, returnDamage:2, enemyHp:5, enemySpeed:86, enemyRadius:13,
  playerSpeed:182, iceGrip:4, // Hang Tuyết, số nhỏ = trơn hơn
  dash:{distance:132,duration:.14,grace:.15,cooldown:.62},
  beetle:{name:"Bọ Rùa Gai",hp:6,speed:58,range:220,period:1.75,warning:.6,rollSpeed:390,stun:.5},
  wolf:{name:"Sói Băng",hp:5,speed:132,range:135,period:1.45,warning:.58,lunge:155,lungeSpeed:480},
  spider:{name:"Nhện Đèn Lồng",hp:4,speed:84,range:215,period:1.85,warning:.6,shotSpeed:225,slowFactor:.6,slowTime:1.5},
  frog:{name:"Cóc Nấm",hp:5,speed:195,range:80,period:1.25,warning:.68,blastRadius:74,hopTime:.24,rest:.28},
  slug:{period:1.65,warning:.52,lunge:105,lungeSpeed:420},
  bat:{hp:2,speed:175,orbit:95,wobble:4.5,period:2.1,warning:.54,diveSpeed:450,overshoot:75},
  golem:{hp:13,radius:20,speed:52,range:165,warning:.72,slamRadius:128,slamTime:.42,period:1.95},
  hearts:3, immunity:1, playerRadius:11, warning:.65,
  mana:{max:100,orb:10,big:25,sweep:5,hubRegen:20},
  baseLight:220, get light(){return this.baseLight*(this.seasons[roomBiome(room)]?.debuff.light??1)}, lightCost:15, minLight:130, darkness:0.85, flyLight:75, lightCore:.5, hitStop:0.04, sweepBonus:2, flyRadius:4,
  start:[478,320], extraFlies:2, returnScale:1.8,
  door:{width:96,slideTime:1.3,arrival:60,liftTime:.25,clearance:200,frame:8,bar:3,spacing:16,pulse:5,arrow:9},
  chests:[],
  chest:{radius:16,coins:10,heal:1},
  pickup:{spacing:160,offsetY:48,radius:17,fade:.45,labelTime:1,labelRise:32,labelY:27,font:14,chime:880},
  dangerRadius:180, pillarOutline:"rgba(166,198,187,.36)", pillarLineWidth:1,
  aimGuide:{bright:"#efffb4",lockGap:5,lockWidth:1},
  shotStyle:{rim:"#ff7a59",core:"#fff",rimWidth:2,tailLength:16,tailAlpha:.42},
  audioWarmup:{gain:.0001,duration:.05},
  pixel:{tile:48,small:24,actor:32,boss:80,litBrightness:1.65,floorB:.15,floorC:.10,pillarEdge:2,pillarShade:5,
    counts:{puddle:[2,3],mushroom:[4,6],root:[2,3],pebbles:[8,12]},
    glowTint:"rgba(143,238,202,.20)",glowRadius:34,glowStrength:.32,dropSize:2,dropFall:24,dropPeriod:3,dropDuration:1.2},
  realism:{enabled:true,stoneDim:.18,seam:3,joints:[[5,13],[1,9]],grainSize:1,waterGlints:180,grainCount:1500,mossStep:4,face:10,faceShade:.3,
    water:[470,169,54,23],poolScale:.7,poolSteps:24,poolRoughness:.18,ripples:16,
    glow:"#d8f27a",alpha:.12,wetGain:1.8,edgeRange:1.6,edgeWidth:4,edgeAlpha:.3,shadow:.7,
    trailWidth:2,reflectionY:3,
    arcMin:6,arcMax:14,arcIterations:5,outline:1,playerOutline:.5,wingAlpha:.2,bossTop:84,stunY:40,dashGlow:.12,guideOnStone:.4,
    lightCap:.7,ambientBoost:.12,orbitSwing:2,orbitAngle:.085,orbitBeat:.19,hintSeconds:8,hintFade:1,
    residueLife:1.5,residueAlpha:.32,dropCount:8,dropHeight:3,ditherGrid:3,gleam:.35,
    demo:{player:[318,200],chasers:[[607,202],[615,194],[621,186]],hold:2},
    dash:{core:"rgba(255,107,26,.22)",rim:"#ffb347",width:2,arrows:3,arrowSize:8,bar:4,bossBodyFraction:26/32}},
  eyes:{offset:6,radius:2},
  shooter:{burst:3,burstGap:.14,hp:5,speed:62,distance:220,period:1.9,warning:0.5,shotSpeed:210,shotRadius:6},
  boss:{healthByZone:[150,250,400,600],radius:30,speed:72,period:1.75,warning:0.68,dash:760,stun:0.95,rebound:90,reinforceAt:.5,
    impactRadius:12,wingFold:1,starCount:3,starSpeed:4,starWidth:18,starHeight:5,starY:-29,
    clangHz:145,clangTime:.075,sparkTime:.15,sparkRadius:7},
  rooms:[
    {pillars:[[355,157,74,88],[530,400,74,88]],waves:[
      [[690,200],[690,260],[690,320],[690,380],[690,440],[820,160,"shooter"],[820,480,"shooter"],[520,110,"bat"]],
      [[230,160],[250,250],[250,390],[230,480],[862,160],[842,250],[842,390],[862,480],[480,92,"bat"],[740,536,"bat"],[220,536,"bat"],[840,110,"shooter"],[180,320,"shooter"]],
      [[155,98],[215,98],[862,98],[802,98],[155,542],[215,542],[862,542],[802,542],[330,92,"bat"],[660,520,"bat"],[745,320,"bat"],[200,320,"bat"],[480,96,"shooter"],[480,540,"shooter"],[860,320,"golem"]]]},
    {pillars:[[272,225,64,164],[618,118,70,88],[620,435,70,95]],waves:[
      [[180,120],[860,440],[180,520],[860,120],[500,120],[500,520],[820,160,"shooter"],[820,480,"shooter"]],
      [[200,140],[200,500],[830,130],[830,475],[160,320],[860,320],[250,320,"shooter"],[870,320,"shooter"],[500,98,"shooter"],[500,520,"golem"],[380,150,"bat"],[720,480,"bat"]],
      [[155,98],[862,98],[155,542],[862,542],[180,320],[860,320],[250,150,"shooter"],[870,320,"shooter"],[480,98,"shooter"],[250,490,"shooter"],[480,535,"golem"],[760,160,"golem"],[540,150,"bat"],[760,440,"bat"],[340,460,"bat"]]]},
    {pillars:[[320,138,86,78],[560,424,86,78]],waves:[[[840,120,"boss"],[760,520,"shooter"],[200,520,"bat"]]]}
  ]
};
const C=CONFIG;
const baseHero={hearts:C.hearts,playerSpeed:C.playerSpeed,count:C.count,distance:C.dash.distance,cooldown:C.dash.cooldown};
C.seasons=[null,
  {name:"Lá Thu",buff:{flight:1.2},debuff:{walk:.85},text:"▲ Đóm phóng và về nhanh hơn 20%  ▼ Chạy chậm 15% khi có đóm ở xa"},
  {name:"Tuyết",buff:{damage:1.25},debuff:{ice:true},text:"▲ Đóm bay về gây thêm 25% sát thương  ▼ Sàn băng trơn"},
  {name:"Hang",buff:{cost:.8},debuff:{light:.75},text:"▲ Q tốn ít hơn 20% mana  ▼ Ánh sáng tối đa giảm 25%"},
  {name:"Đầm Nấm Mưa",buff:{extraOrb:1},debuff:{recall:3.5},text:"▲ Quái rơi thêm một hạt mana  ▼ Đóm chờ ở xa tự về sau 3,5 giây"}
];
C.biomeFoes=[null,["beetle","slug","bat"],["wolf","shooter","golem","slug"],["spider","bat","shooter","slug"],["frog","slug","shooter","golem"]];
// Vai trò chiến đấu dùng chung để giữ AI phối hợp, tinh anh và các tương tác với kỹ năng.
C.tetNames={beetle:"Bánh Chưng",slug:"Trâu Đất",bat:"Én Xuân",shooter:"Đèn Lụa",golem:"Trống Hội"};
C.tetFoes=Object.keys(C.tetNames);
C.tetCharge=138;
C.bossKinds=[null,"scarecrow","walrus","mothqueen","toad"];
C.heroes=[
  {...baseHero,id:"den",skill:{cost:25,kind:"flash",name:"Đèn Bừng Sáng",radius:140,duration:1.2,bossDuration:.6,cooldown:8},name:"Người Gác Đèn",description:"Nàng giữ đèn cân bằng tốc độ và sức bền."},
  {...baseHero,id:"suong",skill:{cost:40,kind:"ice",name:"Vòng Băng",radius:160,duration:3,slowFactor:.4,damage:1,cooldown:9},name:"Phù Thủy Sương",description:"Nàng phù thủy bước chậm giữa đàn tám đốm sáng.",hearts:4,playerSpeed:150,count:8,cooldown:1.2},
  {...baseHero,id:"gio",skill:{cost:30,kind:"wind",name:"Lốc Gió",distance:180,duration:.15,damage:2,cooldown:6},name:"Kiếm Khách Gió",description:"Nữ kiếm khách ít tim nhưng bước nhanh và lướt xa.",hearts:2,playerSpeed:200,count:5,cooldown:.6,distance:150},
  {id:"lua",name:"Hiệp Sĩ Ánh Lửa",description:"Chàng hiệp sĩ gọi đóm kết thành khiên.",hearts:5,playerSpeed:140,count:6,distance:100,cooldown:1.1,skill:{kind:"shield",name:"Khiên Đom Đóm",radius:40,duration:3,cost:35,damage:1,cooldown:10}},
  {id:"kysu",name:"Kỹ Sư Cơ Giáp",description:"Cô thợ tộc Lùn Lõi Đồng tự ráp đàn đóm máy và điều khiển chúng bằng tay cầm. Quá Tải giúp đóm bay nhanh gấp rưỡi.",hearts:6,playerSpeed:130,count:7,distance:90,cooldown:1.3,skill:{kind:"mech",name:"Quá Tải Cơ Giáp",duration:4,speedScale:1.5,cost:40,cooldown:12}},
  {id:"ninja",name:"Ninja Bóng Đêm",description:"Nữ ninja mỏng manh nhưng nhanh nhất, ẩn thân để lại phân thân phát nổ.",hearts:3,playerSpeed:210,count:5,distance:160,cooldown:.5,skill:{kind:"stealth",name:"Ẩn Thân Phân Thân",duration:2.5,cloneTime:3,radius:90,damage:2,cost:30,cooldown:9}},
  {id:"cung",name:"Cung Thủ Rừng Xanh",description:"Chàng elf tinh nghịch phóng đóm cánh lá đi xa và gọi mưa tên xuống bầy quái.",hearts:3,playerSpeed:175,count:6,distance:120,cooldown:.9,rangeScale:1.15,skill:{kind:"rain",name:"Mưa Tên",radius:110,duration:1.5,ticks:6,damage:1,cost:35,cooldown:8}},
  {id:"hon",name:"Pháp Sư Linh Hồn",description:"Pháp sư long nhân dùng long châu gọi ba linh hồn rồng con chiến đấu bên mình.",hearts:3,playerSpeed:165,count:6,distance:120,cooldown:.9,skill:{kind:"summon",name:"Đạo Quân Linh Hồn",count:3,duration:8,speed:130,damage:1,hitEvery:.6,cost:45,cooldown:14}},
  {id:"kim",name:"Nhà Giả Kim",description:"Cô giả kim rải mây độc quanh mình và uống thuốc hồi một tim.",hearts:3,playerSpeed:165,count:6,distance:120,cooldown:.9,skill:{kind:"poison",name:"Bão Giả Kim",count:3,radius:70,duration:4,tick:1,damage:1,heal:1,cost:40,cooldown:11}},
  {id:"nguyet",name:"Nữ Hoàng Huyết Nguyệt",description:"Nữ hoàng hút máu: mạnh hơn, hồi tim khi đánh trúng, lưỡi hái xoay quanh.",hearts:4,playerSpeed:175,count:6,distance:120,cooldown:.9,skill:{kind:"moon",name:"Huyết Nguyệt",duration:4,radius:60,damage:1,lifesteal:5,cost:45,cooldown:13}}
];


// Cảnh 3D: camera nghiêng, chiều cao tường/trụ, ánh sáng và hạt bay theo từng môi trường (0 = sảnh và vườn).
C.view3d={pixelW:480,fov:38,camHeight:760,camBack:560,follow:.16,wallHeight:52,southWall:18,pillarHeight:66,ceiling:10,thick:40,
  sprite:2,feet:6,flyHeight:18,flyLight:{color:"#d8f27a",intensity:.36,budget:1.25,distance:147},
  lantern:{color:"#ffcf8f",intensity:1.1,height:55},bossHeight:26,farTint:.92,
  hubLight:{castle:{day:.85,night:1.28},garden:{day:.16,night:1.38},maxIntensity:.75,haloOpacity:.32},
  biomes:[
    {name:"Vườn Hoàng Gia",bg:"#203149",sky:"#dee6ff",ground:"#9bada2",hemi:1.2,sun:"#ffedc3",sunI:1.45,localLight:.5,dots:{n:300,color:"#ffe9a8",size:3,kind:"drift"}},
    {name:"Hang Lá Thu",bg:"#263049",sky:"#e3e7ff",ground:"#c58f6e",hemi:1.5,sun:"#ffdfac",sunI:1.76,localLight:1,dots:{n:85,color:"#ffc152",size:4,kind:"drift"}},
    {name:"Hang Tuyết",bg:"#203754",sky:"#c3dfff",ground:"#9fb1d9",hemi:1.02,sun:"#fff2e9",sunI:1.04,localLight:.54,dots:{n:380,color:"#ffffff",size:4.5,kind:"snow"}},
    {name:"Hang Bướm Đêm",bg:"#17132a",sky:"#c1bfff",ground:"#9c7797",hemi:1.64,sun:"#ffe8c3",sunI:1.4,localLight:1.24,dots:{n:150,color:"#ffe2b0",size:3,kind:"dust"}},
    {name:"Đầm Nấm Mưa",bg:"#123039",sky:"#beedff",ground:"#76abb6",hemi:1.72,sun:"#d6ffdf",sunI:1.52,localLight:1.1,dots:{n:340,color:"#afdce9",size:3,kind:"drip"}}]};
const el=id=>document.getElementById(id), tau=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const entryX=C.wall+C.playerRadius, midY=C.height/2;
const names=["Thêm 2 đom đóm","Đóm to hơn khi bay về"];
const ease=t=>t*t*(3-2*t);
