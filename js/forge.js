"use strict";
// Các thuộc tính chỉ tồn tại trong một lượt. Giữ cùng chỉ số khi đặt xuống và nhặt lại.
const forge=(()=>{
  const runes=[
    {name:"Hồng ngọc",desc:"+12% sát thương",power:.12},
    {name:"Lam ngọc",desc:"Giảm 12% thời gian hồi",speed:.12},
    {name:"Hổ phách",desc:"+40% sát thương lên giáp",breaker:.4},
    {name:"Thạch anh",desc:"+18% sát thương lên tinh anh và trùm",hunter:.18},
    {name:"Ngọc bích",desc:"Mỗi 3 lần kích hoạt hồi 5 mana",refund:5}
  ];
  function reset(inRun=true){
    for(const item of relics){
      item.level=0;item.echo=null;item.casts=0;item.link=null;
      item.rune=inRun?runes[Math.floor(Math.random()*runes.length)]:null;
    }
  }
  function link(items){
    if(items.length<2)return null;
    const [a,b]=items;
    if(a.group===b.group)return {name:"Đồng điệu",desc:"Giảm 15% thời gian hồi",speed:.15};
    if(a.rank===b.rank)return {name:"Song tinh",desc:"+18% sát thương",power:.18};
    return {name:"Giao thoa",desc:"+12% sát thương và hồi nhanh hơn 6%",power:.12,speed:.06};
  }
  function preview(item){
    if(!item?.rune)return "";
    const echo=item.echo?" Mỗi đòn thứ 3 gọi thêm "+item.echo.name+".":"";
    return item.rune.name+" · "+item.rune.desc+"."+(item.level?" Rèn +"+item.level+" (+"+item.level*15+"% sát thương).":"")+echo;
  }
  function title(item){return item.name+(item.level?" +"+item.level:"")+(item.echo?" ✦":"")}
  function open(items,k,refresh){
    const item=items[k],fuel=items[1-k],pair=link(items);
    if(!room||!item||!doorOpen)return;
    const price=[15,30,50][item.level];
    let paid=false;
    function pay(amount,act){
      if(paid||coins<amount||!doorOpen||items[k]!==item||mode!=="dialog")return;
      paid=true;
      spentCoins+=amount;coins-=amount;act();refresh();open(items,k,refresh);
    }
    const rows=[];
    if(price)rows.push(["Rèn +"+(item.level+1)+" · Thêm 15% sát thương · "+price+" xu",coins>=price?()=>pay(price,()=>item.level++):null]);
    else rows.push(["Đã rèn tối đa",null]);
    rows.push(["Đổi ngọc ngẫu nhiên · 8 xu",coins>=8?()=>pay(8,()=>{
      const pool=runes.filter(r=>r!==item.rune);item.rune=pool[Math.floor(Math.random()*pool.length)];
    }):null]);
    if(fuel){
      rows.push(["Chọn "+title(fuel),()=>{refresh(1-k);open(items,1-k,refresh)}]);
      if(!item.echo&&!fuel.echo)rows.push(["Hợp nhất với "+title(fuel)+" · 35 xu",coins>=35?()=>{
        panel("Hợp nhất",title(fuel)+" sẽ bị tiêu hao. Mỗi lần thứ ba "+item.name+" kích hoạt, "+fuel.name+" cũng tung chiêu miễn phí. Bạn sẽ mất cộng hưởng cặp cho tới khi nhặt món mới.",[
          ["Xác nhận · 35 xu",()=>pay(35,()=>{
            item.echo={...fuel,link:null};item.casts=0;
            fuel.level=0;fuel.casts=0;
            items.splice(1-k,1);k=0;refresh(0);
          })],["Quay lại",()=>open(items,k,refresh)]
        ],{icon:"✦"});
      }:null]);
    }
    const text=preview(item)+(pair?"\n"+pair.name+" · "+pair.desc+".":item.echo?"\nNhặt thêm một món để mở lại cộng hưởng.":"\nMang hai món để cộng hưởng hoặc hợp nhất.");
    panel(title(item),text,rows,{icon:"⚒",sub:"Lò rèn · "+coins+" xu trong lượt",color:relicColors[item.rank]});
    const img=new Image();img.src=item.url;img.className="relic-icon";img.alt="";
    el("hub-avatar").replaceChildren(img);
  }
  return {reset,open,link,title,preview};
})();
