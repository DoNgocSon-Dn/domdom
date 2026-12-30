"use strict";
// Crisp over the 3D world and in the Canvas renderer. Quantize the small loot
// to whole screen pixels; the gemstone and coin silhouettes stay distinct.
function dropBadge(ctx,x,y,name,color,size=13){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  ctx.textBaseline="middle";ctx.textAlign="center";
  ctx.font='bold '+size+'px "Segoe UI", sans-serif';
  const w=Math.ceil(ctx.measureText(name).width/2)+10;
  ctx.fillStyle="#12132aee";ctx.strokeStyle=color;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.roundRect(-w,-12,w*2,24,5);ctx.fill();ctx.stroke();
  ctx.fillStyle=size===12?color:"#fff7de";ctx.fillText(name,0,0);ctx.restore();
}
function drawResourceDrops(ctx,project=(x,y,h)=>[x,y-h]){
  if(!room||mode==="slide")return;
  ctx.save();ctx.imageSmoothingEnabled=false;
  function sprite(o,mana){
    const [x,y]=project(o.x,o.y,7);
    const large=mana?o.value>=C.mana.big:o.value>1;
    const bob=arena.reduced?0:Math.sin(time*3.8+o.x*.11+o.y*.2);
    ctx.save();ctx.translate(Math.round(x+(mana?10:-10)),Math.round(y));
    ctx.fillStyle="#120f24a6";ctx.beginPath();ctx.ellipse(0,1,8,3,0,0,tau);ctx.fill();
    ctx.translate(0,Math.round(-8+1.8*bob));
    const zoom=large?1.56:1.2;ctx.scale(zoom,zoom);
    const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const spriteArt=itemSprite(mana?"mana":"coin");
    const dark="#24152d";
    if(spriteArt.naturalWidth)ctx.drawImage(spriteArt,-11,-11,22,22);
    else if(mana){
      box(-4,-10,8,7,dark);box(-6,-5,12,13,dark);box(-8,-3,16,9,dark);
      box(-2,-9,4,3,"#e29450");box(-3,-7,6,2,"#fff2ba");
      box(-4,-4,8,10,"#9afaff");box(-6,-2,12,6,"#67dffe");
      box(-4,0,9,5,"#257dea");box(-2,4,5,2,"#2245b6");
      box(-4,-2,3,3,"#ffffff");box(2,2,2,2,"#62eaff");
    }else{
      box(-6,-7,12,15,dark);box(-8,-5,16,11,dark);
      box(-5,-6,10,12,"#ffdc4c");box(-6,-4,12,9,"#ffc537");
      box(-4,-3,8,7,"#be5e15");box(-1,-3,3,7,"#ffec61");box(-4,-5,5,2,"#ffffbc");
      box(-4,5,8,1,"#e28a2c");
    }
    if(bob>.78||large){box(4,-10,1,6,"#fffde5");box(2,-8,5,1,"#fffde5")}
    ctx.restore();
  }
  battleDrops.draw(ctx);
  for(const o of coinDrops)sprite(o,false);
  for(const o of manaOrbs)sprite(o,true);
  ctx.restore();
}
function drawRelics(ctx,project=(x,y,h)=>[x,y-h],webgl=false){
  if(!room||mode==="slide")return;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.lineCap="round";ctx.lineJoin="round";
  function face(pts,color,alpha){
    ctx.beginPath();
    for(const v of pts)ctx.lineTo(...project(...v));
    ctx.closePath();ctx.fillStyle=color;ctx.globalAlpha=alpha;ctx.fill();
  }
  const lamp=relicBag.lantern();
  if(!webgl&&lamp){
    const [lx,ly]=project(lamp.x,lamp.y,lamp.h),sz=36+lamp.pulse*8;
    ctx.save();ctx.shadowColor=lamp.item.color;ctx.shadowBlur=12;
    ctx.drawImage(lamp.item.art,lx-sz/2,ly-sz/2,sz,sz);ctx.restore();
  }
  for(const d of relicCombat.effects){
    if(d.item.group==="Sách phép"){drawBookSpell(ctx,d,project,webgl);continue}
    const age=time-d.start;
    if(!webgl){relicSurfaces(d,age,face,()=>{},arena.reduced);ctx.globalAlpha=1}
  }
  itemVfx.draw(ctx,project);
  const items=cellOf(room).loot||[],closest=relicBag.nearby(),names=[];
  const focus=pickups.reduce((best,o)=>dist(p,o)<(best?dist(p,best):105)?o:best,null);
  for(const loot of [...items,...pickups,...shopDisplay()]){
    const i=loot.item,perk=loot.perk,rank=i?.rank??perk.rank;
    const [x,y]=project(loot.x,loot.y,7),active=loot===closest;
    if(loot.price){
      dropBadge(ctx,x,y+27,loot.price+" xu",coins>=loot.price?"#ffce59":"#ff8270",14);
    }
    const color=relicColors[rank];
    const z=(arena.reduced?0:Math.sin(time*3+loot.x)*3);
    if(webgl){
      if(!doorOpen&&!active)continue;
      const close=loot===focus;
      const [cx,cy]=project(loot.x,loot.y,perk?80:65);
      names.push({x:cx,y:cy-17,color,active,text:i?forge.title(i):perk.name});
      names.push({x:cx,y:cy-43,color,active,text:relicRanks[rank],rank:true});
      if(close&&perk.desc&&perk!==runPerks[0])names.push({x:cx,y:cy-69,color,active:true,text:perk.desc});
      continue;
    }
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    ctx.beginPath();ctx.ellipse(0,0,25,8,0,0,tau);ctx.fillStyle="#14132dde";ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke();
    const light=ctx.createLinearGradient(0,1,0,-62);
    light.addColorStop(0,color+"9a");light.addColorStop(1,color+"00");
    ctx.fillStyle=light;ctx.fillRect(-14,-62,28,62);
    ctx.translate(0,z-30);
    ctx.lineWidth=active?3:1.5;
    ctx.shadowColor=color;ctx.shadowBlur=active?16:6;
    ctx.beginPath();ctx.roundRect(-23,-23,46,46,9);
    ctx.fillStyle="#12142b";ctx.fill();ctx.stroke();ctx.shadowBlur=0;
    if(i)ctx.drawImage(i.art,-21,-21,42,42);
    else{const art=perkSprite(perk);if(art.naturalWidth)ctx.drawImage(art,-21,-21,42,42)}
    ctx.restore();
    names.push({x,y:y-68+z,color,active,text:i?forge.title(i):perk.name});
  }
  // Labels stack only where they intersect, including at the far zoom limit.
  const placed=[];
  for(const n of names.sort((a,b)=>a.y-b.y)){
    ctx.font='bold 13px "Segoe UI",sans-serif';
    const w=ctx.measureText(n.text).width/2+12;
    while(placed.some(t=>Math.abs(t.x-n.x)<t.w+w&&Math.abs(t.y-n.y)<26))n.y-=26;
    placed.push({...n,w});dropBadge(ctx,n.x,n.y,n.text,n.color,n.rank?12:13);
  }
  ctx.restore();
}
