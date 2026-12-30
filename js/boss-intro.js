"use strict";
// Hình kết xuất từ cùng mô hình voxel với syncFoe. Dùng chung cho Canvas và WebGL.
const bossIntro=(()=>{
  const guide={
    scarecrow:["#ff953c","Lách ra sau lưng khi trùm quét ngang."],
    fireFox:["#ff682d","Lách ngang để tránh đường lửa."],
    harvestKing:["#ff922e","Thoát vòng bí trước khi tâm vòng nổ."],
    walrus:["#47caff","Né sang bên khi vạch băng hiện ra."],
    snowOwl:["#57caff","Luồn qua khe giữa các dải lông băng."],
    crystalCrab:["#22cde5","Rời giao điểm của hai càng pha lê."],
    mothqueen:["#c581ff","Lùi xa rồi lách giữa các tia đạn."],
    nebulaEye:["#cd76ff","Đứng giữa hai tia của ngôi sao."],
    eclipseBat:["#bd72ff","Né hai cánh rồi rời trục giữa."],
    toad:["#65e39a","Rời vòng tròn dưới chân trước khi nó nổ."],
    sporeLord:["#76e05a","Tránh bào tử và loạt đạn bung ra."],
    thornOrchid:["#ff5493","Theo sau cánh hoa, né mũi gai cuối."],
    tetRider:["#ff5939","Dụ hắn tông vào cột rồi phản công."],
    hanoiMini:["#5dd9ee","Tránh bãi đá lạnh và hàng ghế chắn."],
    hoianMini:["#52e3d6","Giữ cú lướt để thoát xoáy nước."],
    saigonMini:["#ffa545","Ra khỏi vòng sóng âm quanh xe."],
    hanoi:["#ffa840","Lách qua đạn xoay, vòng sau khiên."],
    hoian:["#52caff","Tìm khe trống giữa các làn sóng."],
    saigon:["#ff573f","Né ngang cú tông rồi tránh bình gas."]
  };
  let current=null,stage;
  function begin(list){
    const e=list.find(v=>v.type==="boss"||v.type==="mini");
    if(!e)return;
    const mini=e.type==="mini",id=e.street?e.street+(mini?"Mini":""):e.variant||e.bossKind;
    if(!guide[id])return;
    document.body.classList.add("boss-intro");
    const image=new Image();
    image.src="assets/pixel/boss-intro/"+id+".webp";
    const [color,hint]=guide[id];
    stage?.clear();
    current={id,image,color,hint,mini,title:e.title||bossVariants.titles[id],elapsed:0,length:mini?2.5:3.1};
    // Không giữ nút tấn công từ đợt trước sang trận trùm.
    if(triggers.size){triggers.clear();recall()}
  }
  function clear(){
    if(current)document.body.classList.remove("boss-intro");
    stage?.clear();
    current=null;
  }
  function tick(dt){
    if(!current)return false;
    const before=current.elapsed;
    current.elapsed+=dt;
    if(typeof bossImpact==="function"){
      if(!before)bossImpact(false,current.mini);
      if(before<.38&&current.elapsed>=.38)bossImpact(true,current.mini);
    }
    if(current.elapsed>=current.length)clear();
    return true;
  }
  // Các mốc khớp với tư thế trong boss-stage, dùng đồng hồ intro để dừng cùng game.
  function accents(g,id,t,color){
    const {PI,sin,cos}=Math;
    g.save();g.translate(-292,0);
    g.shadowColor=color;g.shadowBlur=7;
    function pulse(at,d,paint){
      const u=(t-at)/d;
      if(u<=0||u>=1)return;
      g.save();g.globalAlpha*=sin(PI*u);paint(u);g.restore();
    }
    function arc(x,y,r,h,angle,start,len){
      g.beginPath();g.ellipse(x,y,r,h,angle,start,start+len);
      g.strokeStyle=color;g.lineWidth=6;g.stroke();
      g.strokeStyle="#fff6ce";g.lineWidth=2;g.stroke();
    }
    function spark(x,y,a,w,h){
      g.save();g.translate(x,y);g.rotate(a);
      g.fillStyle=color;g.beginPath();g.moveTo(-w,0);g.lineTo(0,h);g.lineTo(w*.5,0);g.lineTo(0,-h);g.fill();
      g.fillStyle="#fffad4";g.fillRect(-w*.23,-h*.36,w*.45,h*.72);g.restore();
    }
    switch(id){
      case "tetRider":case "saigon":
        pulse(id==="tetRider"?.68:.42,1.16,u=>{
          for(let i=0;i<17;i++){
            const k=(u*2+i*.39)%1;
            spark(-42-k*171,125+(i%6-3)*k*14-9*sin(k*PI),.16*(3-i%6),8+17*k,3);
          }
        });break;
      case "saigonMini":
        for(const at of [.46,.85,1.24])pulse(at,.7,u=>arc(0,0,102+u*95,95+u*92,0,0,2*PI));break;
      case "toad":case "hoian":case "hoianMini":case "hanoiMini":case "walrus":
        pulse(({toad:.98,hoian:.4,hoianMini:.45,hanoiMini:.78,walrus:.77})[id],1.17,u=>{
          arc(0,113,81+119*u,21+27*u,-.08,6*u,4.8);
          for(let i=0;i<16;i++){
            const side=i%2?1:-1,k=i%8;
            spark(side*(62+120*u+14*cos(i)),121-(42+15*k)*sin(u*PI)+13*cos(i*5),
              side*(u*2-1),id==="walrus"?28:9,id==="hanoiMini"?10:5);
          }
        });break;
      case "nebulaEye":case "hanoi":case "mothqueen":case "sporeLord":case "thornOrchid":
        pulse(.55,1.93,u=>{
          const count=id==="nebulaEye"?5:id==="hanoi"?4:12;
          for(let i=0;i<count;i++){
            const a=2*PI*i/count+u*(id==="thornOrchid"?4:2),r=128+44*sin(PI*u)+9*cos(i*7);
            if(id==="hanoi")arc(0,0,r,r,0,a-.53,1.06);
            spark(r*cos(a),r*sin(a),a+u*3,id==="sporeLord"?7:15,7);
          }
        });break;
      default:
        for(const side of [-1,1])pulse(side<0?.74:1.28,.55,u=>{
          g.scale(side,1);
          if(id==="crystalCrab"||id==="eclipseBat")arc(-4,4,193,24,.73,PI+u*1.6,1.57);
          else if(id==="scarecrow"||id==="snowOwl")arc(0,55,197,41,-.2,u*2,1.8);
          else arc(0,0,169,155,0,PI+u*3,1.86);
        });
    }
    g.restore();
  }
  function draw(g,w,h){
    if(!current)return;
    const {elapsed:t,length,image,color,mini,title,hint}=current;
    const reduced=arena.reduced,progress=t/length;
    const sat=x=>Math.min(1,Math.max(0,x));
    const reveal=reduced?1:sat((t-.38)/.15),impact=reduced?0:Math.pow(1-sat((t-.38)/.32),2)*Number(t>=.38);
    const fade=Math.min(1,t/.13,(length-t)/.2),scale=Math.min(w/1130,h/590);
    const edge=w/(2*scale)+50;
    g.save();
    g.globalAlpha=.85*fade;g.fillStyle="#09010b";g.fillRect(0,0,w,h);
    const shade=g.createRadialGradient(w*.36,h*.5,0,w*.36,h*.5,w*.75);
    shade.addColorStop(0,"#b4002238");shade.addColorStop(.77,"#19000a94");shade.addColorStop(1,"#050107");
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    g.translate(w/2,h/2);g.scale(scale,scale);
    if(globalThis.hddPrefs?.shake!==false)g.translate(impact*9*Math.sin(t*119),impact*6*Math.cos(t*96));
    g.globalAlpha=fade;
    function poly(fill,...coords){
      g.fillStyle=fill;g.beginPath();
      for(let j=0;j<coords.length;j+=2)g.lineTo(coords[j],coords[j+1]);
      g.closePath();g.fill();
    }
    function text(str,y,size,fill,max=612){
      g.font='900 '+size+'px "Segoe UI",sans-serif';g.textAlign="center";g.textBaseline="middle";
      g.fillStyle=fill;g.fillText(str,0,y,max);
    }
    const panel=g.createLinearGradient(-500,0,510,0);
    panel.addColorStop(0,"#430412");panel.addColorStop(.32,"#97101e");panel.addColorStop(.56,"#2d0714");panel.addColorStop(1,"#100912");
    g.save();g.transform(1,-.046,0,1,0,0);
    const open=reduced?1:1-(1-sat(t/.32))**3;
    g.scale(1,open);
    g.fillStyle=panel;g.fillRect(-edge,-163,edge*2,326);
    for(const side of [1,-1]){
      g.save();g.scale(side,side);
      for(let j=0;j<64;j++){
        const x=-edge+2*edge*j/64,d=j*71%47;
        poly(j%3?"#a61225":"#ff412c",x-92,163+d*.8,x+33,154,x+184,148,x+15,166);
        poly("#0d0611",x-120,181+d,x+32,158+d*.42,x+130,154,x+18,177);
      }
      poly("#f33732",-edge,162,edge,152,edge,159,-edge,166);
      poly("#ffbe73",-edge,165,edge*.87,156,-edge,167);
      g.restore();
    }
    for(let i=0;i<74;i++){
      const y=(i*71)%294-147,x=-720+(i*37)%650;
      poly(i%3?"#18011147":"#ffb0643d",x-370,y-5,x+470,y-13,x,y+5);
    }
    g.restore();
    // Nhật thực và vệt chém sau bóng trùm.
    g.save();g.translate(-292,0);
    const halo=g.createRadialGradient(0,0,98,0,0,278);
    halo.addColorStop(0,"#ff2717");halo.addColorStop(.49,"#ff391589");halo.addColorStop(1,"#c7061100");
    g.fillStyle=halo;g.fillRect(-285,-285,570,570);
    g.rotate(reduced?0:t*.18);
    for(let i=0;i<26;i++){
      g.rotate(Math.PI/13);
      const r=197+((i*29)%46);
      poly(i%2?"#ff9734":"#ff3923",-20,-161,26,-r,12,-178);
    }
    g.fillStyle="#210512";g.beginPath();g.arc(0,0,178,0,Math.PI*2);g.fill();
    for(const [r,l,c] of [[180,7,"#ff6a20"],[177,3,"#fff0ac"],[166,2,color]]){
      g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
    }
    for(let i=0;i<16;i++){
      g.rotate(Math.PI/8);poly("#8c192a",-17,-93,0,-159,17,-93,0,-63);
    }
    g.restore();
    const live=!reduced&&stage?.paint(current.id,t);
    if(live||image.naturalWidth){
      const size=live?(mini?448:506):(mini?329:388)*(reduced?1:.83+.17*reveal+.15*impact+.06*progress);
      g.save();g.translate(-292-(1-reveal)*39,reduced?0:5*Math.sin(t*3));
      if(live)g.translate(live.x*size/2,-live.y*size/2);
      g.shadowColor="#ffb048";g.shadowBlur=15;g.shadowOffsetX=-5;
      if(reveal<1)g.filter="brightness("+reveal+")";
      g.drawImage(live?.image||image,-size/2,-size/2,size,size);g.restore();
      if(live)accents(g,current.id,t,color);
    }
    for(let i=0;i<58;i++){
      const x=-edge+(i*173+edge*2+(reduced?0:t*(22+i%7*13)))%(edge*2),y=260-(i*97+(reduced?0:t*(42+13*(i%4))))%520;
      if(x>-110&&Math.abs(y)<120)continue;
      const r=i%5?1.2:3;
      poly(i%2?"#ffbe5c":"#ff4c28",x-r,y,x+r*2,y-r*2.7,x+r,y,x-r*2,y+r*2.7);
    }
    g.save();g.translate(205,-10);
    // Biểu trưng đầu lâu pixel.
    const skull=["0111110","1111111","1001001","1001001","1110111","0111110","0101010"];
    g.save();g.translate(-16,-156);g.fillStyle="#ffcb77";
    skull.forEach((row,y)=>{for(let x=0;x<7;x++)if(row[x]==="1")g.fillRect(x*4.5,y*4.5,4.6,4.6)});
    g.restore();
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      poly("#ff6a41",30,-142,144,-141,47,-138);
      poly("#ff5236",157,-102,304,-99,157,-96);
      for(let i=0;i<3;i++){
        const x=126+i*10;poly("#ff6a42",x,-91,x+7,-107,x+13,-107,x+6,-91);
      }
      g.restore();
    }
    text(mini?"TIỂU TRÙM":"TRÙM CHÍNH",-101,25,"#ffb06c");
    g.globalAlpha=fade*reveal;
    g.save();g.translate((1-reveal)*176,0);g.transform(1,-.037,-.09,1,0,0);
    const name=title.toLocaleUpperCase("vi"),ink=g.createLinearGradient(0,-53,0,30);
    ink.addColorStop(0,"#fffceb");ink.addColorStop(.61,"#ffe6ad");ink.addColorStop(1,"#ff7b36");
    text(name,2,74,"#660315");text(name,-2,74,"#d72f1b");text(name,-8,74,ink);
    poly("#8e0d18",-326,56,285,38,190,45,317,43,-265,61,-208,55);
    poly("#ff733b",-309,54,298,39,-130,54);
    g.restore();
    text(hint,92,24,"#fff1dc");
    g.restore();
    if(impact>0){
      g.globalAlpha=fade*impact;
      poly("#ff400f",-edge,215,edge,-173,-edge,247);
      poly("#fff2be",-edge,224,edge,-173,-edge,235);
    }
    g.globalAlpha=fade;
    const y=246;
    g.fillStyle="#6b3538";g.fillRect(-122,y-27,244,2);
    g.fillStyle="#ffb361";g.fillRect(-122,y-27,244*(1-progress),2);
    text("Nhấn Space hoặc chạm để bỏ qua",y,18,"#fce1bc");
    g.restore();
  }
  return {get active(){return !!current},begin,clear,tick,draw,setStage(value){stage=value}};
})();
