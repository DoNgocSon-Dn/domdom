"use strict";
// Shop dùng bảng tỉ lệ riêng. Bảo vật trùm chỉ rơi từ trùm.
function shopRoll(pool,gear=false){
  const zone=Math.floor((floor.stage-1)/5);
  return rollPerk(pool,gear?[20-zone*3,32-zone*2,30+zone*2,18+zone*3]:
    [15-zone*3,30-zone*2,32+zone,18+zone*3,5+zone]);
}
// Giá không thay đổi khi quay lại phòng, không phụ thuộc số xu người chơi đang có.
function shopPrice(rank,kind="perk"){
  const base=kind==="gear"?[110,145,190,255][rank]:
    kind==="heal"?60:kind==="mana"?35:[90,120,160,210,290][rank];
  const zone=Math.floor((floor.stage-1)/5);
  return Math.ceil(base*[1,1.45,2.1,2.75][zone]/5)*5;
}
