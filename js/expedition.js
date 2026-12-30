"use strict";
// stage giữ trong 1..20 vì đường cong HP, đội hình và tốc độ dùng bốn dải 5 màn.
const expedition=(()=>{
  const modes={
    story:["Hành trình","4 vùng, mỗi vùng 5 màn. Vùng xuất phát ngẫu nhiên."],
    nightmare:["Ác mộng","Quái thêm 35% máu, di chuyển nhanh hơn 18% và tấn công thường xuyên hơn."],
    endless:["Vô tận","Vượt 20 màn để vào vòng lặp. Mỗi 5 màn tiếp theo quái mạnh hơn."],
    rush:["Boss Rush","12 trận trùm liên tiếp. Mỗi vùng 3 trùm, chọn ấn giữa các trận."]
  };
  function create(seed,biome,indoor,kind="story",number=1,tet=false,street=null){
    const rush=kind==="rush";
    const stage=rush?Math.ceil(number/3)*5:number>20?16+(number-21)%5:number;
    const f=makeFloor(seed,biome,stage,indoor,tet,street);
    f.kind=kind;f.number=number;
    if(rush){
      // Dùng đấu trường của vùng, nối thẳng từ cửa vào, giữ lối trở về phía tây.
      const entry=f.cells[0],boss=f.cells[f.exit];
      entry.doors={n:null,s:null,e:1,w:null};
      Object.assign(boss,{id:1,gx:1,gy:entry.gy,distance:1,doors:{n:null,s:null,w:0,e:null}});
      boss.waves=[["boss"]];
      f.cells=[entry,boss];f.boss=f.exit=1;f.bossIndex=(number-1)%3;
    }
    return f;
  }
  function next(f){
    const number=f.number??f.stage,period=f.kind==="rush"?3:5;
    const biome=number%period?f.biome:f.biome%4+1;
    // Đưa sân hội vào vùng hệ Thu một lần nếu cổng chưa chọn trúng.
    const local=number%period+1;
    const tet=biome===1&&local===(f.kind==="rush"?3:4)&&!f.seenTet;
    const street=local===2&&!f.street ? Object.keys(streetMaps).find(id=>streetMaps[id].biome===biome) : null;
    const next=create(undefined,biome,f.indoorStart,f.kind,number+1,tet,street);
    next.seenTet=local!==1&&(f.seenTet||f.tet);
    return next;
  }
  function last(f){return f.kind==="rush"?f.number===12:f.kind!=="endless"&&f.stage===20}
  function label(f,ahead=0){
    const n=(f.number??f.stage)+ahead;
    if(f.kind==="rush")return "Trùm "+n+"/12";
    if(f.kind==="endless")return "∞ "+n;
    return (f.kind==="nightmare"?"Ác mộng ":"")+Math.ceil(n/5)+"-"+(1+(n-1)%5);
  }
  function adjust(e,f){
    const loop=f.kind==="endless"?Math.floor((f.number-1)/5)-3:0;
    if(f.kind!=="nightmare"&&loop<=0)return e;
    const speed=loop>0?1+Math.min(.35,.035*loop):1.18;
    e.hp=e.maxHp=Math.ceil(e.hp*(loop>0?1+.2*loop:1.35));
    e.speedScale=e.baseSpeed*=speed;
    e.periodScale/=speed;e.timer/=speed;
    return e;
  }
  return {modes,create,next,last,label,adjust};
})();
