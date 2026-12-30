"use strict";
// Mỗi vùng có một trùm gốc và hai trùm mới. Đổi mô hình và tuyệt chiêu,
// dùng chung máu, đòn lao, choáng và nhịp triệu hồi viện binh.
const bossVariants=(()=>{
  const families=[null,
    ["scarecrow","fireFox","harvestKing"],
    ["walrus","snowOwl","crystalCrab"],
    ["mothqueen","nebulaEye","eclipseBat"],
    ["toad","sporeLord","thornOrchid"]
  ];
  const titles={
    tetRider:"Tổ Lái Jét Jét",
    scarecrow:"Bù Nhìn Rơm",fireFox:"Hồ Ly Lửa",harvestKing:"Vua Bí Ngô",
    walrus:"Hải Mã Băng",snowOwl:"Cú Chúa Tuyết",crystalCrab:"Cua Pha Lê",
    mothqueen:"Nữ Hoàng Bướm",nebulaEye:"Mắt Tinh Vân",eclipseBat:"Dơi Nhật Thực",
    toad:"Cóc Khổng Lồ",sporeLord:"Nấm Chúa",thornOrchid:"Lan Gai"
  };
  const accents={
    tetRider:"#ffce58",
    fireFox:"#ff9349",harvestKing:"#ffcb4c",snowOwl:"#a9edff",crystalCrab:"#59e5ff",
    nebulaEye:"#f6a1ff",eclipseBat:"#a18aff",sporeLord:"#9aff85",thornOrchid:"#ff7398"
  };
  const names=biome=>families[biome].map(k=>titles[k]);
  function pick(f){
    if(f.tet)return "tetRider";
    const roll=(f.seed+Math.imul(f.stage,17)+f.biome*5)>>>0;
    const selected=families[f.biome][f.bossIndex??roll%3];
    return selected===C.bossKinds[f.biome]?null:selected;
  }
  function begin(e){
    const angry=bossEnraged(e),angle=Math.atan2(e.dy,e.dx);
    const base=angry?.59:.76;
    function warn(kind,x,y,a,r,w,len,delay=0,burst=0){
      hazards.push({variant:e.variant,kind,x,y,a,r,w,len,active:false,warn:base+delay,burst});
    }
    const circle=(x,y,r,delay=0,burst=0)=>warn("circle",x,y,angle,r,0,0,delay,burst);
    const line=(x,y,a,len,w,delay=0)=>warn("line",x,y,a,0,w,len,delay);
    const cone=(a,r,w,delay=0)=>warn("cone",e.x,e.y,a,r,w,0,delay);
    const dx=Math.cos(angle),dy=Math.sin(angle);
    switch(e.variant){
      case "tetRider":{
        const d=e.drift=tetFoes.drift(angle,angry);
        for(let i=0;i<d.count;i++){
          const a=angle+(i-(d.count-1)/2)*.67;
          hazards.push({variant:e.variant,kind:"cone",exhaust:true,x:e.x,y:e.y,a,
            r:angry?222:192,w:.76,warn:d.delay+i*d.gap,active:false,burst:3});
        }
        if(typeof riderRev==="function")riderRev(d.delay);
        break;
      }
      case "fireFox":
        // Vệt lửa chạy dọc hướng nhìn, nổ thành chùm ở cuối đường.
        for(let i=1;i<=(angry?6:4);i++){
          const d=Math.min(dist(e,p),360)-116+i*58;
          circle(e.x+dx*d,e.y+dy*d,44,i*.12,i===2?(angry?8:5):0);
        }
        break;
      case "harvestKing":{
        // Bầu bí vây quanh người chơi, tâm nổ sau cùng.
        const n=angry?6:4;
        for(let i=0;i<n;i++){
          const a=angle+tau*i/n;
          circle(p.x+Math.cos(a)*102,p.y+Math.sin(a)*102,36,i*.07);
        }
        circle(p.x,p.y,57,.54,angry?8:4);break;
      }
      case "snowOwl":{
        // Lông băng thành vách, vẫn chừa lối đi giữa các dải.
        const count=angry?2:1;
        for(let i=-count;i<=count;i++){
          const side=i*84;
          line(e.x-side*dy,e.y+side*dx,angle,520,32,Math.abs(i)*.2);
        }
        break;
      }
      case "crystalCrab":
        // Hai càng khép chéo tại vị trí đã khóa, rồi khép ngang dọc ở pha hai.
        for(let i=0;i<(angry?4:2);i++){
          const a=angle+i*Math.PI/2+(i<2?Math.PI/4:0);
          line(p.x-206*Math.cos(a),p.y-206*Math.sin(a),a,412,41,i<2?0:.55);
        }
        break;
      case "nebulaEye":{
        // Ngôi sao năm cánh xoay lệch nửa nhịp ở pha hai.
        const n=5;
        for(let i=0;i<(angry?2:1)*n;i++){
          const a=angle+(i+(i>=n?.5:0))*tau/n;
          line(e.x,e.y,a,330,29,i>=n?.62:0);
        }
        circle(e.x,e.y,44,.14,angry?12:8);break;
      }
      case "eclipseBat":
        // Hai sải cánh khép lại trên trục chính.
        for(const side of [-1,1])cone(angle+side*.96,262,1.28);
        cone(angle,angry?355:295,.58,.48);
        if(angry)cone(angle+Math.PI,230,1.44,.48);
        break;
      case "sporeLord":
        // Bào tử mọc luân phiên hai bên, mỗi mũ nấm phát tán thêm tia.
        for(let i=0;i<(angry?4:3);i++){
          const side=i===0?0:(i%2?94:-94);
          circle(p.x-side*dy+i*29*dx,p.y+side*dx+i*29*dy,52,i*.32,i===0?6:4);
        }
        break;
      case "thornOrchid":
        // Cánh hoa quét từ trái qua phải rồi gai đâm thẳng.
        for(let i=-2;i<=2;i++)cone(angle+i*.56,angry?292:236,.55,(i+2)*.2);
        line(e.x,e.y,angle,510,38,.98);
        if(angry)circle(p.x,p.y,61,1.21,7);
        break;
    }
  }
  function step(e,dt){
    if(e.drift)e.drift.elapsed+=dt;
    for(let i=hazards.length-1;i>=0;i--){
      const h=hazards[i];
      if(h.variant!==e.variant)continue;
      if(h.active){
        h.life-=dt;if(h.life<=0)hazards.splice(i,1);
        continue;
      }
      h.warn=Math.max(0,h.warn-dt);
      if(h.warn>0)continue;
      h.active=true;h.life=.18;
      if(h.exhaust&&typeof exhaustPop==="function")exhaustPop();
      if(inHazard(h,p))hurt(enemyPower(e),h);
      if(mode!=="play")return;
      for(let k=0;k<h.burst;k++){
        const a=h.a+(h.exhaust?(k-1)*.23:tau*k/h.burst);
        shots.push({x:h.x,y:h.y,dx:Math.cos(a),dy:Math.sin(a),damage:enemyPower(e),speed:bossEnraged(e)?212:185});
      }
    }
    if(!hazards.some(h=>h.variant===e.variant)){
      if(e.drift){
        delete e.drift;
        aim(e);e.phase="warn";e.timer=C.boss.warning;
        e.dashChain=bossEnraged(e)?(floor.stage>=15?2:1):0;
        e.nextSpecial=true;
        if(typeof riderRev==="function")riderRev(e.timer);
        return;
      }
      e.phase="orbit";e.timer=C.boss.period*(bossEnraged(e)?.49:.75)*e.periodScale;
    }
  }
  function telegraph(ctx){
    for(const h of hazards){
      if(!h.variant)continue;
      if(h.exhaust){tetFoes.mark(ctx,h);continue}
      ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.a);ctx.beginPath();
      if(h.kind==="line")ctx.rect(0,-h.w/2,h.len,h.w);
      else if(h.kind==="cone"){ctx.moveTo(0,0);ctx.arc(0,0,h.r,-h.w/2,h.w/2);ctx.closePath()}
      else ctx.arc(0,0,h.r,0,tau);
      ctx.fillStyle=h.active?"#ff5643bc":"#ab324959";ctx.fill();
      ctx.strokeStyle=h.active?"#fff4db":"#ff886a";
      ctx.lineWidth=h.warn<.24?4:2;ctx.stroke();ctx.restore();
    }
  }
  // Khối tâm (x,y,z), khớp xoay tương thích với buildModel và animModel.
  const cache=new Map();
  function model(id){
    if(id==="tetRider")return tetFoes.model("boss");
    if(!Object.hasOwn(accents,id))return null;
    if(cache.has(id))return cache.get(id);
    const parts=[];
    const part=(anim,pivot,glow=false)=>{
      const boxes=[];
      parts.push({boxes,anim,pivot,glow});
      return (x,y,z,w,h,d,color)=>boxes.push([x-w/2,y-h/2,z-d/2,w,h,d,color]);
    };
    const b=part("none"),glow=part("none",null,true);
    const lit=accents[id],white="#fff5d8",ink="#201836",gold="#ffc451";
    const signs=[-1,1];
    function eyes(x,y,z,c=gold){
      for(const s of signs){
        b(s*x,y,z,5,5,2,ink);glow(s*x,y,z+1.1,3,3,1,c);
        glow(s*x-.6,y+1,z+1.6,1,1,1,white);
      }
    }
    function wing(s,x,y,z){return part(s<0?"wingL":"wingR",[x*s,y,z])}
    switch(id){
      case "fireFox":{
        const red="#d63d23",fox="#f5752b";
        b(0,8,-2,13,13,15,red);b(0,14,4,18,12,12,fox);b(0,11,10,13,5,5,white);
        b(0,12,13,4,3,2,ink);eyes(5,15,10);
        for(const s of signs){
          b(7*s,22,2,5,6,6,red);b(8*s,26,2,3,3,4,ink);
          b(7*s,21,5,3,5,2,"#ffb169");
          b(5*s,3,4,4,6,6,ink);b(s*8,12,10,5,3,3,white);
        }
        glow(0,18,10,3,4,2,lit);
        const tail=part("tail",[0,5,-7]);
        for(let k=-2;k<=2;k++)for(let j=0;j<6;j++){
          const w=j===5?3:6;
          tail(k*(2+j*1.46),5+j*(4.1-Math.abs(k)*.62),-8-j,w,5,w,j>3?white:j===3?gold:j===2?fox:red);
        }
        break;
      }
      case "harvestKing":{
        const skin="#ea6522",burn="#943523";
        b(0,11,0,24,16,17,burn);b(0,11,0,18,20,21,skin);
        for(let i=-2;i<=2;i++){
          const d=Math.abs(i);
          b(i*5,11,0,4.7,22-d*3,24-d*4,d===1?"#ff8821":skin);
          b(i*5,22-d*1.5,-1,4,1,7,"#ffaa44");
        }
        b(0,24,-1,5,6,5,"#538249");b(-2,27,-1,6,3,3,"#8db340");
        b(0,8,12,16,5,2,ink);
        for(let i=-2;i<=2;i++)glow(i*3,7+Math.abs(i),13,2,2+i%2,1,gold);
        eyes(5,15,11,lit);
        for(const s of signs){
          b(s*8,18,10,5,2,3,ink);
          const arm=wing(s,11,10,0);
          arm(s*14,9,1,6,4,5,"#80a444");arm(s*17,13,2,4,8,4,"#4e6e3f");
          arm(s*19,17,1,6,3,4,"#acbc45");
        }
        break;
      }
      case "snowOwl":{
        const blue="#547eb0",ice="#e0f7ff";
        b(0,10,0,16,18,14,blue);b(0,10,7,13,14,5,ice);b(0,20,1,21,11,16,ice);
        for(const s of signs){
          b(5*s,19,9,8,8,3,blue);b(8*s,26,3,5,5,7,blue);
          b(5*s,4,8,4,3,5,gold);
          const span=wing(s,7,14,-1);
          for(let i=0;i<5;i++){
            const x=s*(10+i*3);
            span(x,9+i*2,-1,4,15-i,7,i%2?blue:"#85b5dc");
            span(x,15+i*1.5,0,4,5,8,ice);
            span(x,6+i*2.3,3,3,4,2,lit);
          }
        }
        eyes(5,19,11,lit);
        b(0,17,12,4,4,4,gold);b(0,14,12,2,3,3,"#e08e40");
        for(let j=0;j<3;j++)glow(0,6+j*4,10,3,2,2,lit);
        break;
      }
      case "crystalCrab":{
        const blue="#195a9f",shell="#248ac8";
        b(0,9,0,24,9,15,blue);b(0,14,0,19,6,14,shell);
        for(let i=-2;i<=2;i++){
          const t=9-Math.abs(i)*2;
          b(i*4,16+t*.5,-1,4,t,5,i%2?"#4ac8e9":"#9bf5ff");
          glow(i*4,17+t,-1,2,3,3,white);
        }
        for(const s of signs){
          for(let j=0;j<3;j++){
            b(s*(11+j),5,-4+j*7,8,3,3,shell);
            b(s*(14+j),2,-4+j*7,3,5,3,blue);
          }
          const claw=wing(s,10,9,7);
          claw(s*16,14,10,11,10,7,shell);
          claw(s*19,21,10,4,10,6,"#92e4ff");claw(s*13,20,10,3,7,5,lit);
          claw(s*16,14,14,5,3,1,white);
        }
        eyes(5,12,8,lit);glow(0,8,8,5,2,2,white);break;
      }
      case "nebulaEye":{
        const dark="#53317e",pink="#be56ed";
        b(0,12,0,21,17,18,dark);b(0,12,0,17,22,15,pink);
        b(0,12,9,19,10,4,ink);b(0,12,9,13,15,4,ink);
        glow(0,12,11,15,6,2,white);glow(0,12,11,10,11,2,white);
        b(0,12,12,8,11,2,pink);b(0,12,13,4,9,2,ink);glow(-1,15,14,2,3,1,lit);
        const ring=part("tail",[0,12,0]);
        for(let i=0;i<28;i++){
          const a=tau*i/28;
          ring(Math.cos(a)*18,12+Math.sin(a)*16,-1,4,4,4,gold);
          if(i%7===0)ring(Math.cos(a)*20,12+Math.sin(a)*18,-1,6,6,6,pink);
        }
        break;
      }
      case "eclipseBat":{
        const velvet="#612957",violet="#9135aa";
        b(0,10,1,13,16,14,ink);b(0,18,4,17,9,13,velvet);
        b(0,12,10,10,3,4,ink);glow(0,7,8,4,5,2,lit);
        for(const s of signs){
          b(s*6,24,3,5,7,7,ink);b(s*7,28,3,3,4,5,violet);
          b(s*6,24,7,3,5,2,velvet);b(s*3,10,12,2,5,2,white);
          const span=wing(s,6,15,-2);
          for(let i=0;i<7;i++){
            const x=s*(8+i*3),top=17+Math.min(i,4)*2-Math.max(0,i-4)*3,h=i%3===0?18:13;
            span(x,top-h/2,-3,4,h,4,i%3===0?ink:violet);
            span(x,top,-3,4,4,6,velvet);
          }
          span(s*20,28,-3,3,5,3,white);
        }
        eyes(4,18,10,lit);break;
      }
      case "sporeLord":{
        const green="#218764",lime="#72cf54";
        b(0,10,1,15,16,13,"#fedfa7");
        b(0,17,0,30,5,25,green);b(0,21,0,24,5,21,lime);b(0,25,0,16,4,13,lime);
        b(0,28,0,11,3,9,green);
        eyes(4,10,8,lit);
        for(const s of signs){
          glow(s*5,27,4,5,2,4,white);glow(s*10,22,10,4,4,3,white);
          glow(s*13,18,5,4,4,4,lit);
          b(s*5,3,4,6,5,10,green);
          const baby=wing(s,8,9,3);
          baby(s*13,8,7,4,6,4,white);baby(s*13,12,7,9,3,8,green);baby(s*13,14,7,6,3,5,lime);
        }
        glow(0,18,13,5,3,2,white);break;
      }
      case "thornOrchid":{
        const petal="#ec397c",bud="#8b284e",green="#287152";
        b(0,11,-1,7,17,7,green);
        for(const s of signs){
          const leaf=wing(s,2,4,-2);
          for(let i=0;i<4;i++){
            leaf(s*(4+i*4),3+i*2,2,6,4,9-i,"#70a942");
            leaf(s*(5+i*4),7+i*2,2,2,5,3,white);
          }
        }
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          for(let k=0;k<3;k++){
            const d=10+k*3;
            b(Math.cos(a)*d,18+Math.sin(a)*d,2-k,9-2*k,9-2*k,7,k===2?lit:k===1?petal:bud);
          }
        }
        b(0,18,7,17,13,9,ink);b(0,17,10,14,6,5,bud);
        for(let i=-2;i<=2;i++){
          b(i*3,21,12,2,i%2?4:6,3,white);b(i*3,15,12,2,i%2?5:3,3,white);
        }
        glow(0,25,11,5,3,3,gold);break;
      }
    }
    const result={parts:parts.filter(v=>v.boxes.length)};
    cache.set(id,result);return result;
  }
  // Canvas tái sử dụng đúng các khối của WebGL, chiếu từ trên xuống.
  function canvas(ctx,e){
    if(e.variant==="tetRider")return tetFoes.canvas(ctx,e);
    const object=model(e.variant);
    if(!object.image){
      const cv=document.createElement("canvas");cv.width=128;cv.height=106;
      const g=cv.getContext("2d"),boxes=object.parts.flatMap(t=>t.boxes);
      const depth=([,y,z])=>y+z;
      for(const [x,y,z,w,h,d,c] of boxes.sort((a,b)=>depth(a)-depth(b))){
        const l=Math.round(64+x*2),top=Math.round(78+z*1.34-(y+h)*1.46);
        const width=Math.ceil(2*w),front=Math.ceil(h*1.46),cap=Math.ceil(d*1.34);
        g.fillStyle=c;g.fillRect(l,top,width,front+cap);
        g.fillStyle="#09062540";g.fillRect(l,top+cap,width,front);
      }
      object.image=cv;
    }
    ctx.save();ctx.translate(e.x,e.y+Math.round(3*Math.sin(time*3)));
    if(e.hitFrame)ctx.filter="brightness(2)";
    ctx.drawImage(object.image,-64,-71);ctx.restore();
  }
  return {names,pick,model,canvas,begin,step,telegraph,titles,accents};
})();
