// Dấu hiệu chiến đấu dùng chung giữa Canvas và lớp HUD của Three.js.
"use strict";

function foeScale(e){
  return e.elite||e.isClone?e.r/(C[e.type]?.radius??C.enemyRadius):1;
}

// Chặn dãy chấm máu của quái thường tràn sang quái bên cạnh ở màn sâu.
function drawFoeHealth(e,x,y,color){
  if(e.elite||e.type==="boss"||e.hp>=e.maxHp)return;
  const max=e.maxHp||C[e.type]?.hp||C.enemyHp;
  const n=Math.min(6,Math.ceil(max)),left=Math.ceil(n*clamp(e.hp/max,0,1));
  for(let i=0;i<left;i++)rect(x+4*i-n*2,y,3,2,e.isClone?eliteTypes.split.color:color);
}

function drawEliteMarkers(ctx,project=(x,y)=>[x,y]){
  if(mode==="slide"||warning)return;
  skillFeedback.marks(ctx,project);
  const labels=[];
  const boss=enemies.find(e=>e.type==="boss"&&e.hp>0);
  if(boss){
    if(boss.variant&&!window.view3dDungeon)bossVariants.telegraph(ctx);
    const [x,y]=project(boss.x,boss.y);
    const r=Math.abs(project(boss.x+boss.r+9,boss.y)[0]-x);
    const color=bossEnraged(boss)?"#ff713d":boss.variant?bossVariants.accents[boss.variant]:"#ffd470";
    ctx.save();
    ctx.lineWidth=3;ctx.strokeStyle=color;ctx.fillStyle=color;
    ctx.shadowColor="#38121a";ctx.shadowBlur=5;
    // Chừa mặt trùm phía trên vòng khi vẽ HUD đè lên mô hình 3D.
    ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,-.24,Math.PI+.24);ctx.stroke();
    // Vương miện đánh dấu trùm cả khi đứng giữa các hộ vệ.
    const cy=y-r*(boss.variant?2.38:1.46)-15;
    ctx.translate(x,cy);
    ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(-5,-1);ctx.lineTo(0,-9);
    ctx.lineTo(5,-1);ctx.lineTo(10,-6);ctx.lineTo(8,5);ctx.lineTo(-8,5);
    ctx.closePath();ctx.fill();ctx.fillRect(-8,7,16,2);
    ctx.restore();
    labels.push({left:x-13,right:x+13,top:cy-12,bottom:cy+11});
  }
  ctx.save();
  ctx.lineCap="round";
  ctx.font='bold 12px "Segoe UI",sans-serif';
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  for(const e of enemies){
    const dodge=e.dodgeUntil>time;
    if(e.spawnWarning||e.hp<=0||!(e.elite||e.isClone||e.leader||dodge))continue;
    const [x,y]=project(e.x,e.y);
    const tint=eliteTypes[e.elite]?.color||(e.isClone?eliteTypes.split.color:"#dafaff");
    if(dodge){
      const [ax,ay]=project(e.dodgeX,e.dodgeY);
      ctx.save();
      ctx.globalAlpha=Math.min(1,(e.dodgeUntil-time)*12);
      ctx.strokeStyle=tint;ctx.lineWidth=2;
      ctx.translate(ax,ay);ctx.rotate(Math.atan2(y-ay,x-ax));
      const len=Math.hypot(y-ay,x-ax);
      for(const side of [-1,0,1]){
        ctx.beginPath();ctx.moveTo(side?len*.28:0,side*5);ctx.lineTo(len,side*5);ctx.stroke();
      }
      ctx.restore();
    }
    if(e.leader?.hp>0){
      const [lx,ly]=project(e.leader.x,e.leader.y);
      ctx.save();ctx.strokeStyle=eliteTypes.leader.color;
      ctx.globalAlpha=.5;ctx.lineWidth=1.5;
      ctx.setLineDash([3,8]);ctx.lineDashOffset=time*23;
      ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke();
      ctx.restore();
    }
    if(!e.elite&&!e.isClone)continue;
    const r=Math.max(9,Math.abs(project(e.x+e.r+7,e.y)[0]-x));
    ctx.save();ctx.lineWidth=e.isClone?1.5:2;
    ctx.strokeStyle=tint;ctx.shadowColor=tint;ctx.shadowBlur=5;
    if(e.isClone)ctx.setLineDash([3,4]);
    const angle=time*1.45;
    for(let k=0;k<4;k++){
      const a=angle+k*tau/4;
      ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,a,a+1.18);ctx.stroke();
    }
    ctx.restore();
    if(!e.elite)continue;
    const prefix=floor.tet&&C.tetNames[e.type]?C.tetNames[e.type]+" · ":"";
    const name=prefix+eliteTypes[e.elite].name;
    const w=Math.max(61,Math.ceil(ctx.measureText(name).width)+14);
    const left=Math.round(x-w/2);
    const h=e.maxArmor?27:23;
    let top=Math.round(y-r*1.3-h-(e.type==="bat"?14:1));
    // Tránh để HUD ở góc trái che nhãn dài của rối tinh anh.
    if(floor.tet&&left<335&&top<110&&top+h>0)top=Math.round(y+r+6);
    // Khi hai quái áp sát, xếp nhãn theo tầng để cả hai thanh máu vẫn đọc được.
    for(let i=0;i<labels.length;){
      const other=labels[i++];
      if(left<other.right&&left+w>other.left&&top<other.bottom+2&&top+h>other.top-2){
        top=other.top-h-2;i=0;
      }
    }
    labels.push({left,right:left+w,top,bottom:top+h});
    ctx.fillStyle="rgba(9,12,28,.92)";ctx.fillRect(left,top,w,h);
    ctx.fillStyle=tint;ctx.fillRect(left,top,2,h);
    ctx.fillStyle="#fff8e7";ctx.fillText(name,Math.round(x)+1,top+8);
    if(e.elite==="mutant")e.traits.forEach((id,k)=>{
      ctx.fillStyle=eliteTypes[id].color;ctx.fillRect(left+w-3,top+k*8,3,8);
    });
    const bar=(row,value,max,color)=>{
      ctx.fillStyle="#424254";ctx.fillRect(left+5,row,w-9,3);
      ctx.fillStyle=color;ctx.fillRect(left+5,row,Math.ceil((w-9)*clamp(value/max,0,1)),3);
    };
    bar(top+17,e.hp,e.maxHp,tint);
    if(e.maxArmor)bar(top+21,e.armor,e.maxArmor,"#b9ecff");
  }
  ctx.restore();
}

function drawBossGauge(ctx,boss,width){
  if(bossIntro.active)return;
  const max=boss.maxHp;
  const enraged=boss.type==="boss"&&bossEnraged(boss);
  const color=enraged?"#ff855a":boss.variant?bossVariants.accents[boss.variant]:"#ffb0ca";
  const name=boss.title||bossVariants.titles[boss.variant||boss.bossKind];
  const text=name+(enraged?" · Cuồng nộ":"")+"   "+Math.ceil(boss.hp)+"/"+Math.ceil(max);
  const w=Math.min(280,Math.max(140,width-352)),x=Math.round((width-w)/2);
  ctx.save();
  if(width<720)ctx.translate(0,110);
  if(width>1260){
    const scale=Math.min(2,width/1260);
    ctx.translate(width/2,0);
    ctx.scale(scale,scale);
    ctx.translate(-width/2,0);
  }
  ctx.font='bold 15px "Segoe UI",sans-serif';ctx.textAlign="center";
  ctx.strokeStyle="#121624";ctx.lineWidth=4;ctx.lineJoin="round";
  ctx.strokeText(text,width/2,29,w+10);ctx.fillStyle=enraged?"#ffd6a8":"#fff3db";
  ctx.fillText(text,width/2,29,w+10);
  ctx.fillStyle="#101d25";ctx.fillRect(x-2,36,w+4,12);
  ctx.fillStyle=color;ctx.fillRect(x,38,w*clamp(boss.hp/max,0,1),8);
  ctx.fillStyle="#381d38";ctx.fillRect(x+w*C.boss.reinforceAt-1,38,2,8);
  ctx.restore();
}
