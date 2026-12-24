"use strict";
// Chỉ ghi tiến trình đã mua, không lưu bản sao kỹ năng hay chỉ số của nhân vật.
const legacy=(()=>{
  const projects=[
    {id:"garden",name:"Nhà kính",cost:[[40,0],[65,0],[90,0]],desc:n=>"Thảo dược mới trồng chín sau "+(90-n*10)+" giây."},
    {id:"vault",name:"Kho bạc",cost:[[60,0],[100,0]],desc:n=>"Tăng tầm nhặt xu thêm "+n*12+"."},
    {id:"keep",name:"Thành lũy",cost:[[135,1]],desc:()=>"Mọi anh hùng được thêm 1 giáp tối đa."}
  ];
  const dyes=[
    {id:"base",name:"Nguyên bản",color:null,cost:0},
    {id:"sun",name:"Nắng Hổ Phách",color:"#ffbc69",cost:60},
    {id:"mist",name:"Sương Lam",color:"#71def7",cost:90},
    {id:"iris",name:"Diên Vĩ",color:"#cc9aff",cost:120}
  ];
  const mastery={
    den:["Tăng tầm chớp sáng từ 140 lên 165.",{radius:165}],
    suong:["Kéo dài hiệu ứng làm chậm từ 3 lên 3,6 giây.",{duration:3.6}],
    gio:["Tăng quãng lướt chém từ 180 lên 210.",{distance:210}],
    lua:["Khiên bảo vệ trong 3,5 giây thay vì 3 giây.",{duration:3.5}],
    kysu:["Kéo dài quá tải từ 4 lên 4,6 giây.",{duration:4.6}],
    ninja:["Tăng bán kính nổ của phân thân từ 90 lên 108.",{radius:108}],
    cung:["Mưa tên bắn thêm 1 đợt, tổng cộng 7 đợt.",{ticks:7}],
    hon:["Tăng tốc độ di chuyển của lính từ 130 lên 155.",{speed:155}],
    kim:["Mở rộng bán kính từng đám mây độc từ 70 lên 82.",{radius:82}],
    nguyet:["Mở rộng tầm quét lưỡi hái từ 60 lên 72.",{radius:72}]
  };
  function normalize(raw){
    const includes=(list,id)=>Array.isArray(list)&&list.includes(id);
    const data={castle:{},skills:[],dyes:["base"],worn:{}};
    for(const pr of projects){
      const level=raw?.castle?.[pr.id];
      data.castle[pr.id]=Number.isInteger(level)?clamp(level,0,pr.cost.length):0;
    }
    for(const d of dyes)if(d.cost&&includes(raw?.dyes,d.id))data.dyes.push(d.id);
    for(const h of C.heroes){
      if(includes(raw?.skills,h.id))data.skills.push(h.id);
      const suit=raw?.worn?.[h.id];
      if(data.dyes.includes(suit))data.worn[h.id]=suit;
    }
    return data;
  }
  const hero=id=>C.heroes.find(h=>h.id===id);
  const herbTime=()=>(90-10*save.legacy.castle.garden)*1000;
  const coinRange=()=>save.legacy.castle.vault*12;
  const armorBonus=()=>save.legacy.castle.keep;
  const tint=(id=selectedHero)=>dyes.find(d=>d.id===save.legacy.worn[id])?.color||null;
  const wallet=()=>save.coins+" xu · "+save.inventory.ore+" quặng";
  const price=([coins,ore])=>coins+" xu"+(ore?" + "+ore+" quặng":"");
  const enough=([coins,ore])=>save.coins>=coins&&save.inventory.ore>=ore;
  function skillFor(h){
    if(!save.legacy.skills.includes(h.id))return h.skill;
    return {...h.skill,...mastery[h.id][1],name:h.skill.name+" ★"};
  }
  function purchase(cost,valid,apply,refresh){
    const buy=()=>{
      if(room||!valid()||!enough(cost))return;
      save.coins-=cost[0];save.inventory.ore-=cost[1];
      apply();persist();refresh();
    };
    return ["Mở khóa · "+price(cost),enough(cost)?buy:null];
  }
  function open(){
    const done=Object.values(save.legacy.castle).reduce((a,b)=>a+b,0);
    const total=projects.reduce((n,v)=>n+v.cost.length,0);
    const h=hero(selectedHero);
    panel("Đại điện Lâu Đài","Cải tạo lâu đài cho cả đội hoặc luyện chiêu Q của "+h.name+". Các nâng cấp và màu áo được giữ lại sau mỗi lượt.",[
      ["Công trình · "+done+"/"+total,castle],
      ["Luyện chiêu Q · "+save.legacy.skills.length+"/"+C.heroes.length,training],
      ["Trang phục · "+save.legacy.dyes.length+"/"+dyes.length,wardrobe]
    ],{station:"palace",sub:wallet(),icon:"🏰"});
  }
  function castle(){
    const rows=projects.map(pr=>{
      const lv=save.legacy.castle[pr.id],cost=pr.cost[lv];
      const label=pr.name+" "+lv+"/"+pr.cost.length;
      return [label+" · "+(cost?price(cost):"Tối đa"),()=>{
        const actions=[["Trở lại",castle]];
        if(cost)actions.unshift(purchase(cost,()=>save.legacy.castle[pr.id]===lv,()=>{
          save.legacy.castle[pr.id]++;
          if(pr.id==="keep"){p.maxArmor++;p.armor++;syncSkBars()}
        },castle));
        panel(pr.name,(cost?"Cấp "+(lv+1)+" · ":"Đã đạt cấp tối đa. ")+pr.desc(lv+Number(!!cost)),actions,{station:"palace",sub:wallet(),icon:"🏰"});
      }];
    });
    rows.push(["Đại điện",open]);
    panel("Công trình","Mỗi công trình có lợi ích riêng cho cả 10 anh hùng. Chọn để xem chi tiết.",rows,{station:"palace",sub:wallet(),icon:"🏰"});
  }
  function training(){
    const id=selectedHero,h=hero(id),learned=save.legacy.skills.includes(id),rows=[];
    if(!learned)rows.push(purchase([95,1],()=>selectedHero===id&&!save.legacy.skills.includes(id),()=>{
      save.legacy.skills.push(id);skill=skillFor(h);updateSkillHud();
    },training));
    rows.push(["Đại điện",open]);
    panel("Luyện chiêu Q",h.name+" · "+h.skill.name+(learned?" ★":"")+"\n"+mastery[id][0]+"\n"+
      (learned?"Đã thành thạo. ":"")+"Đổi anh hùng bằng Tab ở sảnh để luyện chiêu khác.",rows,
      {station:"palace",sub:wallet(),icon:"✦",color:"#90cdff"});
  }
  function wardrobe(){
    const id=selectedHero,wear=save.legacy.worn[id]||"base";
    const rows=dyes.map(d=>{
      const owned=save.legacy.dyes.includes(d.id);
      const status=wear===d.id?"Đang mặc":owned?"Mặc áo":d.cost+" xu";
      return [d.name+" · "+status,wear===d.id?null:()=>{
        if(owned){save.legacy.worn[id]=d.id;persist();wardrobe();return}
        const unlock=purchase([d.cost,0],()=>selectedHero===id&&!save.legacy.dyes.includes(d.id),()=>{
          save.legacy.dyes.push(d.id);save.legacy.worn[id]=d.id;
        },wardrobe);
        panel(d.name,"Mở màu áo cho cả 10 anh hùng và mặc ngay cho "+hero(id).name+".",[unlock,["Trở lại",wardrobe]],{station:"palace",sub:wallet(),icon:"✦",color:d.color});
      }];
    });
    rows.push(["Đại điện",open]);
    panel("Trang phục","Mua một lần cho cả đội. Mỗi anh hùng giữ màu áo riêng, không thay đổi sức mạnh.",rows,
      {station:"palace",sub:hero(id).name+" · "+wallet(),icon:"✦",color:tint()||"#efda9a"});
    dyes.forEach((d,i)=>{if(d.color)el("hub-actions").children[i].style.color=d.color});
  }
  return {normalize,open,skillFor,herbTime,coinRange,armorBonus,tint};
})();
