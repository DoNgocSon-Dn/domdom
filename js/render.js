// Vẽ phòng, nhân vật, đạn, vòng khóa, ánh sáng và viền cột.
"use strict";

function rect(x,y,w,h,color){
  g.fillStyle=color;
  g.fillRect(x,y,w,h)
}

function circle(x,y,r,color){
  g.fillStyle=color;
  g.beginPath();
  g.arc(x,y,r,0,tau);
  g.fill()
}

function ring(x,y,r,color,width=1){
  g.strokeStyle=color;
  g.lineWidth=width;
  g.beginPath();
  g.arc(x,y,r,0,tau);
  g.stroke()
}

function poly(points,color){
  g.fillStyle=color;
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();
  g.fill();
}

function stone(x,y,w,h){
  rect(x+4,y+6,w,h,"#132626");
  rect(x,y,w,h,"#526865");
  rect(x+2,y+2,w-4,h-7,"#394f50");
  rect(x+3,y+3,w-6,2,"#71847b");
}

function drawDoor(x,lift){
  const d=C.door,top=midY-d.width/2;
  rect(x,top,C.wall,d.width,"#303c44");
  g.save();
  g.beginPath();
  g.rect(x,top,C.wall,d.width);
  g.clip();
  for(let y=top+d.spacing/2;y<top+d.width;y+=d.spacing){
    const by=y-lift*d.width;
    rect(x,by,C.wall,d.bar,"#576670");
    rect(x,by,C.wall,1,"#98aba0");
  }
  g.restore();
  stone(x,top-d.frame,C.wall,d.frame);
  stone(x,top+d.width,C.wall,d.frame);
}

function doorGlow(x,lift,exit){
  const d=C.door,top=midY-d.width/2;
  if(lift){
    g.save();
    g.globalAlpha=lift*(1+Math.sin(time*d.pulse))/2;
    rect(x,top,C.wall,d.width,"#b9e7a3");
    g.restore();
  }
  if(exit&&lift){
    const ax=x-d.spacing,ay=midY;
    poly([[ax-d.arrow,ay-d.arrow],[ax+d.arrow,ay],[ax-d.arrow,ay+d.arrow]],"#efffb9");
  }
}

function tiles(x,y,w,h,choose){
  const size=C.pixel.tile;
  g.save();
  g.beginPath();
  g.rect(x,y,w,h);
  g.clip();
  for(let dy=0;dy<h;dy+=size)for(let dx=0;dx<w;dx+=size){
    const image=typeof choose==="function"?choose(dx/size,dy/size):choose;
    if(image)g.drawImage(image,x+dx,y+dy,size,size);
  }
  g.restore();
}

function drawDrop(x,y,size,phase){
  const px=C.pixel,t=((time/px.dropPeriod+phase)%1)*px.dropPeriod/px.dropDuration;
  if(t<1){
    g.save();
    g.globalAlpha=Math.sin(t*Math.PI);
    rect(x+size/2,y+size/2-(1-t)*px.dropFall,px.dropSize,px.dropSize,"#bbdfed");
    g.restore();
  }
}

function drawRoom(n,lift){
  if(rainRoom(n))rainyFloor(n);else baseFloor(n,0,0,false);
  const tint=[null,"#a2502230","#abddff42","#25180e38","#43846740"][roomBiome(n)];
  if(tint)rect(0,0,C.width,C.height,tint);
  drawRoomDoors(n,lift,false);
}
function drawRoomDoors(n,lift,glow){
  for(const [dir,[dx,dy]] of Object.entries(directions)){
    if(doorTarget(n,dir)===null)continue;
    g.save();
    g.translate(C.width/2+dx*C.width/2,midY+dy*midY);
    g.rotate(Math.atan2(dy,dx));g.translate(-C.wall,-midY);
    if(glow)doorGlow(0,lift,true);else drawDoor(0,lift);
    g.restore();
  }
}

function baseFloor(n,leftLift,rightLift,rainy){
  g.save();
  g.beginPath();
  g.rect(0,0,C.width,C.height);
  g.clip();
  rect(0,0,C.width,C.height,"#263c3c");
  if(sprites.floor_a){
    tiles(0,0,C.width,C.height,(col,row)=>{
      const roll=caveHash(n,col,row);
      if(roll<C.pixel.floorC)return sprites.floor_c||sprites.floor_a;
      if(roll<C.pixel.floorC+C.pixel.floorB)return sprites.floor_b||sprites.floor_a;
      return sprites.floor_a;
    });
  }else for(let row=0;row<16;row++)for(let col=-1;col<16;col++){
    const x=col*72+(row%2)*36,y=row*42,seed=Math.abs(row*37+col*19);
    rect(x+1,y+1,71,41,["#2b4241","#2d4442","#2c4141","#2a403f"][seed%4]);
    if(seed%4===0){
      rect(x+17,y+15,3,1,"#47615a");
      rect(x+22,y+18,2,1,"#47615a")
    }
  }
  if(rainy)rainFloorDetails(n);
  if(sprites.wall){
    tiles(0,0,C.width,C.wall,sprites.wall);
    tiles(0,C.height-C.wall,C.width,C.wall,sprites.wall);
    tiles(0,C.wall,C.wall,C.height-2*C.wall,sprites.wall);
    tiles(C.width-C.wall,C.wall,C.wall,C.height-2*C.wall,sprites.wall);
  }else{
    for(let x=0;x<C.width;x+=60){
      stone(x,0,58,C.wall);
      stone(x,C.height-C.wall,58,C.wall)
    }
    for(let y=C.wall;y<C.height-C.wall;y+=50){
      stone(0,y,C.wall,48);
      stone(C.width-C.wall,y,C.wall,48)
    }
  }
  for(const {name,x,y,size,phase} of caveDecor[n-1]??[]){
    if(!sprites[name])continue;
    if(name==="mushroom"){
      const cx=x+size/2,cy=y+size/2,r=C.pixel.glowRadius;
      const tint=g.createRadialGradient(cx,cy,0,cx,cy,r);
      tint.addColorStop(0,C.pixel.glowTint);
      tint.addColorStop(1,"transparent");
      rect(cx-r,cy-r,r*2,r*2,tint);
    }
    g.drawImage(sprites[name],x,y,size,size);
    if(name==="puddle"&&!rainy)drawDrop(x,y,size,phase);
  }
  if(rainy){
    rainMoss(C.wall,C.wall,C.width-2*C.wall);
    rainMoss(C.wall,C.height-C.wall-rain.mossStep,C.width-2*C.wall);
    rainMoss(C.wall,C.wall,C.height-2*C.wall,true);
    rainMoss(C.width-C.wall-rain.mossStep,C.wall,C.height-2*C.wall,true);
  }
  for(const [x,y,w,h] of roomData(n).pillars){
    if(rainy){
      if(sprites.rock)tiles(x,y,w,h,sprites.rock);else stone(x,y,w,h);
      rect(x,y+h-rain.face,w,rain.face,"rgba(0,0,0,"+rain.faceShade+")");
      rainMoss(x,y+h,w);
      continue;
    }
    if(sprites.rock){
      const edge=C.pixel.pillarEdge,shade=C.pixel.pillarShade;
      rect(x,y,w,h,"#141b22");
      tiles(x+edge,y+edge,w-2*edge,h-2*edge,sprites.rock);
      rect(x+edge,y+h-shade-edge,w-2*edge,shade,"rgba(6,12,18,.62)");
      continue;
    }
    stone(x,y,w,h);
    stone(x+5,y+4,w-10,h-15);
    const cx=x+w/2,cy=y+h/2-5;
    poly([[cx,cy-15],[cx+9,cy],[cx,cy+15],[cx-9,cy]],"#73877a");
    poly([[cx,cy-10],[cx+6,cy],[cx,cy+10],[cx-6,cy]],"#364d49");
  }
  g.restore();
}

function actorSprite(name,x,y,size,facing,filter){
  if(!sprites[name])return false;
  g.save();
  g.translate(Math.round(x),Math.round(y));
  if(facing<0)g.scale(-1,1);
  if(filter)g.filter=filter;
  g.drawImage(sprites[name],-size/2,-size/2,size,size);
  g.restore();
  return true;
}

function enemyBody(e){
  const {x,y}=e;
  if(e.type==="bat"||e.type==="golem"){
    circle(x,y,e.r,e.phase==="warn"||e.hitFrame?"#fff3bf":e.type==="bat"?"#ac81d6":"#8cd6ed");
    return;
  }
  const boss=e.type==="boss",charging=e.type==="shooter"&&e.timer<=C.shooter.warning;
  const shake=boss&&e.phase==="warn"?Math.sin(time*90)*2:0;
  const filter=e.hitFrame?"brightness(0) invert(1)":charging||e.lit?"brightness("+C.pixel.litBrightness+")":"";
  if(actorSprite(boss?"boss_moth":e.type==="slug"?"chaser":e.type,x+shake,y,boss?C.pixel.boss:C.pixel.actor,e.facing,filter)){
    if(!boss)for(let i=0;i<e.hp;i++)rect(x-7+i*5,y+(e.type==="shooter"?23:19),4,2,"#e2c7bd");
    return;
  }
  if(e.type==="boss"){
    g.save();
    g.translate(x+(e.phase==="warn"?Math.sin(time*90)*2:0),y);
    g.scale(e.r/30,e.r/30);
    for(const side of [-1,1]){
      g.save();
      g.scale(side,1);
      if(e.phase==="stun")g.rotate(C.boss.wingFold);
      poly([[0,-6],[15,-24],[33,-28],[29,-4],[19,6],[23,21],[13,25],[2,11]],e.lit?"#fff5cb":"#ceaccb");
      poly([[5,-3],[26,-20],[20,-3],[11,5]],"#674963");
      circle(18,-7,3,"#ffdfad");
      g.restore();
    }
    poly([[0,-16],[5,-7],[4,12],[0,19],[-4,12],[-5,-7]],"#ffdfad");
    g.restore();
    return;
  }
  if(e.type==="shooter"){
    const charging=e.timer<=C.shooter.warning;
    poly([[x,y-19],[x+15,y],[x,y+19],[x-15,y]],charging||e.lit?"#fff3c4":"#b6b1dc");
    ring(x,y,7,"#302b42",4);
    for(let i=0;i<e.hp;i++)rect(x-7+i*5,y+23,4,2,"#ded1ed");
    return;
  }
  const bob=Math.sin(time*8+x*.03)*2;
  g.save();
  g.translate(x,y+bob);
  poly([[-16,-9],[-8,-5],[0,-11],[8,-5],[16,-9],[13,6],[6,11],[0,15],[-6,11],[-13,6]],e.lit?"#ffecd7":"#bd736b");
  poly([[-12,-4],[-6,-1],[0,-5],[6,-1],[12,-4],[8,6],[0,10],[-8,6]],"#472e38");
  for(let i=0;i<e.hp;i++)rect(-7+i*5,19,4,2,"#e2a593");
  g.restore();
}

function hole(x,y,r){
  const fade=shadow.createRadialGradient(x,y,r*C.lightCore,x,y,r);
  fade.addColorStop(0,"black");
  fade.addColorStop(1,"transparent");
  shadow.fillStyle=fade;
  shadow.fillRect(x-r,y-r,r*2,r*2);
}

function darkness(camera,cameraY,ox,oy,r){
  shadow.clearRect(0,0,C.width,C.height);
  shadow.fillStyle="rgba(0,9,14,"+C.darkness+")";
  shadow.fillRect(0,0,C.width,C.height);
  shadow.globalCompositeOperation="destination-out";
  function source(x,y,radius){
    if(rainRoom(room))stampSource(shadow,x,y,radius,"black",camera,cameraY);
    else hole(x-camera,y-cameraY,radius);
  }
  source(p.x,p.y,r);
  for(const f of flies)if(f.state!=="orbit")source(f.x,f.y,C.flyLight);
  shadow.globalCompositeOperation="source-over";
  // Ánh nấm chỉ soi nền hang, quái dùng mặt nạ ánh sáng ban đầu.
  actorBrush.globalCompositeOperation="source-atop";
  actorBrush.drawImage(mask,camera,cameraY);
  actorBrush.globalCompositeOperation="source-over";
  shadow.globalCompositeOperation="destination-out";
  shadow.globalAlpha=C.pixel.glowStrength;
  function mushrooms(n,offset,offsetY){
    for(const item of caveDecor[n-1]??[])if(item.name==="mushroom"&&sprites.mushroom){
      const x=item.x+item.size/2+offset-camera,y=item.y+item.size/2+offsetY-cameraY,r=C.pixel.glowRadius;
      if(rainRoom(n))shadow.drawImage(lightStamp(r,"black"),0,0,2*r,2*r,x-r,y-r,2*r,2*r);
      else hole(x,y,r);
    }
  }
  mushrooms(room,0,0);
  if(mode==="slide")mushrooms(slideTo,ox,oy);
  shadow.globalAlpha=1;
  shadow.globalCompositeOperation="source-over";
  g.drawImage(mask,camera,cameraY);
  g.drawImage(actorLayer,0,0);
}

function outlinePillars(n,offset){
  g.strokeStyle=C.pillarOutline;
  g.lineWidth=C.pillarLineWidth;
  for(const [x,y,w,h] of roomData(n).pillars)g.strokeRect(x+offset,y,w,h);
}

function drawPickup(item,alpha,label){
  const {x,y,name}=item,r=C.pickup.radius;
  g.save();
  g.globalAlpha=alpha;
  if(label){
    g.textAlign="center";
    g.font="bold "+C.pickup.font+"px Segoe UI";
    g.fillStyle="#eaf6b4";
    g.fillText(name,x,y-C.pickup.labelY);
    ring(x,y,r,"#dbf798");
  }else{
    g.shadowColor="#dcf998";
    g.shadowBlur=r;
    stone(x-r,y-r/2,r*2,r);
  }
  g.restore();
}

function heroAtlasPose(walk,moving,clock,activity){
  const fx=skillFx.find(item=>item.kind===skill.kind && time-item.at<0.48);
  let row=walk, col=0;
  if(mode==="lose"){row=9;col=2}
  else if(p.safe && time-p.hurtAt<.20){row=8;col=Math.floor((time-p.hurtAt)*10)}
  else if(fx){row=7;col=Math.floor((time-fx.at)/.12)}
  else if(p.dashT>0){row=6;col=Math.min(2,Math.floor(Math.max(0,time-p.dashAt)*18))}
  else if(triggers.size){row=5;col=Math.floor(time*10)%4}
  else if(moving){col=Math.floor(clock*9)%4}
  else if(activity){row=10;col=Math.floor(time*4)%4}
  else if(walk===1){row=0;col=Math.floor(time*4.5)%4}
  return [row,Math.max(0,col)];
}
const fallbackAtlases = new Map();
function drawHeroAtlas2D(){
  const id=room && selectedHero==="kysu"?"mech":selectedHero;
  const compact=id==="den"&&initialKeeperMode==="compact";
  const src=window.PIX?.[compact?"den24_keeper":"roster_"+id];
  if(!src)return false;
  if(!fallbackAtlases.has(id)){
    const image=new Image();
    image.src=src;
    fallbackAtlases.set(id,image);
  }
  const image=fallbackAtlases.get(id);
  if(!image.naturalWidth)return false;
  if(compact){
    const direction=(Math.round(Math.atan2(p.dx,p.dy)*4/Math.PI)+8)%8;
    const frame=Math.hypot(p.vx,p.vy)>1?Math.floor(time*10)%4:0;
    g.imageSmoothingEnabled=false;
    g.drawImage(image,24*frame,32*direction,24,32,-12,-24,24,32);
    return true;
  }
  const walk=Math.abs(p.dx)>Math.abs(p.dy)?(p.dx<0?3:4):(p.dy<0?2:1);
  const [row,col]=heroAtlasPose(walk,Math.hypot(p.vx,p.vy)>1,time,false);
  g.imageSmoothingEnabled=false;
  g.drawImage(image,48*col,64*row,48,64,-15,-28,30,40);
  return true;
}
const skillArt2D = new Image();
skillArt2D.src = "assets/pixel/skill-signatures.png";
const skillCells2D = ["flash","ice","wind","shield","mech","stealth","rain","summon","poison","moon"];
const skillColors2D = ["#ffd44b","#66deff","#63f2bf","#ff9138","#63dafa","#ba7df7","#95e95e","#63ebda","#a4dc43","#f55777"];

function drawSkills2D(){
  g.save();
  g.imageSmoothingEnabled=false;
  function stamp(kind,x,y,size){
    const i=skillCells2D.indexOf(kind);
    if(i>=0 && skillArt2D.naturalWidth)g.drawImage(skillArt2D,24*i,0,24,24,Math.round(x-size/2),Math.round(y-size/2),size,size);
  }
  function boundary(kind,x,y,r){
    const color=skillColors2D[skillCells2D.indexOf(kind)];
    circle(x,y,r,color+"20");
    ring(x,y,r,"#282234",5);
    ring(x,y,r,color,2);
  }
  for(const fx of skillFx){
    const age=time-fx.at;
    if(age<0||age>.8)continue;
    g.globalAlpha=Math.min(1,(.8-age)*4);
    if(fx.kind==="wind"){
      for(const [color,width] of [["#282234",9],["#63f2bf",4]]){
        g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(fx.x,fx.y);g.lineTo(fx.x2,fx.y2);g.stroke();
      }
      const progress=Math.min(1,age*4);
      stamp("wind",fx.x+(fx.x2-fx.x)*progress,fx.y+(fx.y2-fx.y)*progress,36);
    }else if(["flash","ice","cloneboom"].includes(fx.kind)){
      const kind=fx.kind==="cloneboom"?"stealth":fx.kind;
      boundary(kind,fx.x,fx.y,fx.r);
      const r=fx.r*Math.min(.86,.28+age*2.7);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        stamp(kind,fx.x+r*Math.cos(a),fx.y+r*Math.sin(a),27);
      }
    }
  }
  g.globalAlpha=1;
  for(const z of zones){
    boundary(z.kind,z.x,z.y,z.r);
    for(let i=0;i<3;i++){
      const a=i*tau/3, phase=(time*2+i/3)%1;
      stamp(z.kind,z.x+Math.cos(a)*z.r*.54,z.y+Math.sin(a)*z.r*.54+(z.kind==="rain"?phase:1-phase)*18-10,26);
    }
  }
  for(const m of minions)stamp("summon",m.x,m.y-9,28);
  if(clone)stamp("stealth",clone.x,clone.y-12,30);
  for(const [kind,t,r] of [["shield",p.shieldT,40],["mech",p.mechT,32],["moon",p.moonT,skill.radius??60]]){
    if(!(t>0))continue;
    boundary(kind,p.x,p.y,r);
    const a=time*3;
    stamp(kind,p.x+r*Math.cos(a),p.y+r*Math.sin(a),26);
  }
  g.restore();
}

function drawPlayerAndFlies(){
  drawSkills2D();
  g.save();
  g.translate(p.x,p.y);
  g.globalAlpha=p.safe&&Math.floor(time*15)%2?.48:1;
  if(rainRoom(room)){
    g.save();g.globalAlpha=rain.playerOutline;
    if(!spriteOutline("player",0,0,C.pixel.actor,p.dx,rain.glow))ring(0,0,C.playerRadius,rain.glow,rain.outline);
    g.restore();
  }
  if(!drawHeroAtlas2D()&&!actorSprite("player",0,0,C.pixel.actor,p.dx,p.hitFrame?"brightness(0) invert(1)":"")){
    circle(2,9,13,"#162b2a");
    poly([[-12,12],[-9,-2],[-6,-12],[1,-17],[9,-10],[12,3],[15,13],[3,10],[-2,14]],"#89b5ac");
    poly([[-7,-6],[0,-12],[7,-7],[6,-1],[0,3],[-6,-1]],"#193637");
    rect(-3,-5,6,2,"#fff8c3");
  }
  p.hitFrame=false;
  g.restore();
  if(hubState.pet)circle(hubState.pet.x,hubState.pet.y,7,{cat:"#d8a568",fox:"#f27d54",owl:"#b0aeea"}[hubState.pet.kind]);
  for(const f of flies){
    if(f.state==="spent")continue;
    const back=f.state==="back",col=back?"#bfffe8":"#e3f68c";
    g.save();
    if(!p.shieldT&&!back&&f.state==="orbit"&&rainRoom(room)){
      const beat=time*(1+f.i*rain.orbitBeat)+f.i;
      const a=time*2+tau*f.i/flies.length+rain.orbitAngle*Math.sin(beat);
      const r=C.orbit+rain.orbitSwing*Math.cos(beat);
      g.translate(p.x+r*Math.cos(a),p.y+r*Math.sin(a));
    }else g.translate(f.x,f.y);
    if(back)g.scale(returnScale,returnScale);
    if(back||f.state==="out"){
      g.rotate(Math.atan2(f.dy,f.dx));
      poly([[-(back?23:12),0],[-1,-2],[-1,2]],back?"#8ed9c1":"#aebd64")
    }
    if(f.state==="wait")ring(0,0,7+Math.sin(time*4)*1.2,"#a4b675");
    g.shadowColor=col;
    g.shadowBlur=10;
    poly([[0,-5],[3,0],[0,5],[-3,0]],col);
    g.restore();
  }
}

function render(){
  const hint=el("hint");hint.hidden=mode!=="play"||time>=rain.hintSeconds+rain.hintFade;
  hint.style.opacity=clamp((rain.hintSeconds+rain.hintFade-time)/rain.hintFade,0,1);
  const stock=flies.filter(f=>f.state==="orbit").length;
  el("hp").textContent="♥".repeat(p.hp)+"♡".repeat(C.hearts-p.hp);
  el("stock").textContent=stock+" / "+flies.length;
  el("coins").textContent=coins+save.coins;
  el("wave").textContent=room===0?hubZone():"Phòng "+room+"/"+floor.cells.length+(wave>=0?" · Đợt "+Math.min(wave+1,roomData(room).waves.length):"");
  g.save();
  if(!room){
    g.translate(-clamp(p.x-C.width/2,0,HUB.w-C.width),-clamp(p.y-C.height/2,0,HUB.h-C.height));
    rect(0,0,HUB.w,1100,"#52616d");rect(0,1100,HUB.w,HUB.h-1100,"#3b6246");
    rect(815,110,290,970,"#782842");rect(810,1108,300,1132,"#8d917c");
    for(const [x,y,w,h,k] of HUB.solids)rect(x,y,w,h,k==="hedge"?"#294e31":k==="fountain"?"#6597ae":"#79858b");
    for(const t of HUB.interact){
      circle(t.x,t.y,10,t.kind==="portal"?"#bc8af2":t.kind==="hero"?"#efcf87":"#aa9269");
      if(dist(p,t)<220)g.fillText(t.label,t.x+14,t.y);
    }
    const night=Math.max(0,Math.cos(tau*hubState.time01));
    rect(0,0,HUB.w,HUB.h,"rgba(9,19,53,"+(.36*night)+")");
    ring(1560,765,20+8*night,"#dbb4ff",2+5*night);
    for(const h of hubState.herbs)if(h.readyAt)circle(h.x,h.y,3+h.stage*2,h.stage===3?"#e3ec85":"#7ec17a");
    for(const f of hubState.fish)circle(f.x,f.y,4,"#86c9d7");
    const bob=hubState.fishing;if(bob.state!=="none")circle(bob.x,bob.y,bob.state==="bite"?8:4,"#ffac83");
    for(const d of hubState.dummies)if(time-d.hitAt<.9)g.fillText(String(d.lastDmg),d.x,d.y-22-(time-d.hitAt)*35);
    drawPlayerAndFlies();g.restore();return;
  }
  if(flash>0)g.translate(Math.sin(time*135)*3,Math.cos(time*111)*2);
  const [dx,dy]=mode==="slide"?directions[slideDir]:[0,0];
  const ox=dx*C.width,oy=dy*C.height,camera=ease(slide)*ox,cameraY=ease(slide)*oy;
  g.translate(-camera,-cameraY);
  drawRoom(room,doorLift);
  if(mode==="slide"){
    g.save();g.translate(ox,oy);
    drawRoom(slideTo,roomData(slideTo).cleared||!slideTo?1:0);
    g.restore();
  }
  const r=Math.max(C.minLight,C.light-(flies.length-stock)*C.lightCost);
  const age=reward?time-reward.at:Infinity;
  function pedestals(label){
    for(const item of pickups)drawPickup(item,1,label);
    if(reward?.other&&age<C.pickup.fade)drawPickup(reward.other,1-age/C.pickup.fade,label);
  }
  const scene=g;
  g=actorBrush;
  g.clearRect(0,0,C.width,C.height);
  for(const e of enemies)if(!warning&&!e.spawnWarning)enemyBody(e);
  g=scene;
  for(const {x,y,opened} of chests){
    rect(x-12,y-3,24,13,"#85502d");
    rect(x-12,y-3,24,4,opened?"#332219":"#d99c50");
    rect(x-13,y-(opened?14:9),26,6,"#b77840");
    if(!opened)rect(x-2,y-4,4,6,"#ffe08a");
  }
  pedestals(false);
  darkness(camera,cameraY,ox,oy,r);
  if(rainRoom(room)){rainLights();rainWater(r)}
  outlinePillars(room,0);

  pedestals(true);
  for(const drop of coinDrops)circle(drop.x,drop.y,4,"#f5cb62");
  for(const fx of skillFx)if(fx.kind==="petbolt"&&time-fx.at<.4){g.strokeStyle="#ffd999";g.beginPath();g.moveTo(fx.x,fx.y);g.lineTo(fx.x2,fx.y2);g.stroke()}
  for(const orb of manaOrbs){circle(orb.x,orb.y,5,"#438bdf");circle(orb.x-1,orb.y-1,2,"#d7edff")}
  drawRoomDoors(room,doorLift,true);
  if(rainRoom(room))drawPlayerAndFlies();
  if(mode!=="intro")for(const e of enemies){
    const {x,y}=e;
    if(e.owlWarn){g.fillStyle="#fff381";g.fillText("!",x,y-e.r-6)}
    const remaining=warning||e.spawnWarning;
    if(remaining>0){
      ring(x,y,18+5*remaining,"#d28572",2);
      ring(x,y,6+12*(1-remaining),"#ffb694");
      rect(x-2,y-4,4,6,"#ffd4ac");
      rect(x-1,y+4,2,2,"#ffd4ac");
      continue;
    }
    const charging=e.type==="shooter"&&e.timer<=C.shooter.warning;
    if(e.type==="boss"){
      g.save();g.globalAlpha=rain.wingAlpha;
      spriteOutline("boss_moth",x,y,C.pixel.boss,e.facing,rain.dash.rim);
      g.restore();
    }
    if(e.lit||charging||dist(p,e)<=C.dangerRadius)enemyBody(e);
    e.hitFrame=false;
    const eyeY=e.type==="slug"||e.type==="chaser"?y+Math.sin(time*8+x*.03)*2:y;
    for(const side of [-1,1])circle(x+side*C.eyes.offset,eyeY,C.eyes.radius,"#ffe3af");
    if(e.type==="beetle"&&e.state==="warn")ring(x,y,e.r+6*e.timer/C.beetle.warning,"#ffd083",2);
    if(e.hazard)ring(x,y,e.hazard.r,e.hazard.active?"#dfff87":"#94cf6c",e.hazard.active?4:2);
    if(e.state==="aim"||e.type==="wolf"&&e.state==="warn"){
      const wolf=e.type==="wolf",length=Math.min(wolf?C.wolf.lunge:Infinity,flightLength(e,wolf?e.r:C.shooter.shotRadius));
      g.save();g.translate(x,y);g.rotate(e.a);
      g.strokeStyle=wolf?"#b3e6ff":"#ffcf84";
      g.beginPath();g.moveTo(0,0);g.lineTo(length,0);
      if(wolf){g.lineTo(length-8,-4);g.moveTo(length,0);g.lineTo(length-8,4)}
      g.stroke();g.restore();
    }
    if(e.type==="golem"&&e.phase==="warn")ring(x,y,C.golem.slamRadius,"#9fdbea");
    if(e.type==="golem"&&e.phase==="slam")ring(x,y,e.slamR,"#dcfaff",3);
    if(e.type==="bat"&&e.phase==="warn"){
      g.strokeStyle="#ffcf84";
      g.beginPath();g.moveTo(x,y);
      const d=Math.min(e.left,flightLength(e,e.r));
      g.lineTo(x+e.dx*d,y+e.dy*d);g.stroke();
    }
    if(charging)ring(x,y,18+5*(1-e.timer/C.shooter.warning),"#ffeba7",2);
    if(e.type==="boss"){
      g.save();
      g.translate(x,y);
      if(e.phase==="stun"){
        g.font='bold 15px "Segoe UI"';
        g.textAlign="center";
        g.fillStyle="#fff6ca";
        g.fillText("Choáng",0,rain.stunY);
        for(let i=0;i<C.boss.starCount;i++){
          const angle=time*C.boss.starSpeed+tau*i/C.boss.starCount;
          g.fillText("✦",Math.cos(angle)*C.boss.starWidth,C.boss.starY+Math.sin(angle)*C.boss.starHeight);
        }
      }
      g.restore();
    }
  }
  for(const spark of sparks)ring(spark.x,spark.y,C.boss.sparkRadius,"#fff",2);
  for(const s of shots){
    const style=C.shotStyle,r=C.shooter.shotRadius;
    g.save();
    g.translate(s.x,s.y);
    g.rotate(Math.atan2(s.dy,s.dx));
    g.globalAlpha=style.tailAlpha;
    poly([[-r-style.tailLength,0],[0,-r],[0,r]],style.rim);
    g.restore();
    circle(s.x,s.y,r,style.rim);
    circle(s.x,s.y,r-style.rimWidth,style.core);
  }
  if(triggers.size){
    g.save();
    const locked=new Set();
    g.lineWidth=1;
    g.setLineDash([4,5]);
    for(const f of flies)if(f.state==="out"||f.state==="wait"){
      const dx=f.x-p.x,dy=f.y-p.y,lengthSq=dx*dx+dy*dy;
      if(!lengthSq)continue;
      let color="rgba(227,246,140,0.25)";
      for(const e of enemies){
        if(warning||e.spawnWarning)continue;
        const t=clamp(((e.x-p.x)*dx+(e.y-p.y)*dy)/lengthSq,0,1);
        if(Math.hypot(p.x+t*dx-e.x,p.y+t*dy-e.y)<=e.r){
          locked.add(e);
          color=C.aimGuide.bright;
        }
      }
      g.strokeStyle=color;
      const line=new Path2D();
      line.moveTo(f.x,f.y);line.lineTo(p.x,p.y);
      const pillars=new Path2D();
      for(const box of roomData(room).pillars)pillars.rect(...box);
      g.save();g.clip(pillars);g.globalAlpha=rain.guideOnStone;g.stroke(line);g.restore();
      pillars.rect(0,0,C.width,C.height);
      g.save();g.clip(pillars,"evenodd");g.stroke(line);g.restore();
    }
    g.setLineDash([]);
    for(const e of locked)ring(e.x,e.y,e.r+C.aimGuide.lockGap,C.aimGuide.bright,C.aimGuide.lockWidth);
    g.restore();
  }
  if(!rainRoom(room))drawPlayerAndFlies();
  for(const e of enemies)if(!warning&&!e.spawnWarning&&e.type==="boss"&&e.phase==="warn")dashWarning(e);
  if(age<C.pickup.labelTime){
    g.save();
    g.globalAlpha=1-age/C.pickup.labelTime;
    g.textAlign="center";
    g.font="bold "+C.pickup.font+"px Segoe UI";
    g.fillStyle="#f1ffc0";
    g.fillText(reward.name,p.x,p.y-C.pickup.labelY-C.pickup.labelRise*age/C.pickup.labelTime);
    g.restore();
  }
  if(comboTime>0){
    g.font='bold 27px "Segoe UI", sans-serif';
    g.textAlign="center";
    g.lineWidth=4;
    g.strokeStyle="#152c29";
    g.fillStyle="#f1ffc0";
    const y=clamp(p.y-40,36,C.height-36);
    g.strokeText("x"+combo+"!",p.x,y);
    g.fillText("x"+combo+"!",p.x,y);
  }
  g.restore();
  const boss=enemies.find(e=>e.type==="boss");
  if(boss){
    const x=C.width/2-120;
    rect(x-2,32,244,10,"#101d25");
    rect(x,34,240*boss.hp/(C.boss.hp*(runNight?1.1:1)),6,"#e5bbd1");
    g.font='bold 14px "Segoe UI"';
    g.textAlign="center";
    g.fillStyle="#fff3db";
    g.fillText(["","Bù Nhìn","Hải Mã","Nữ Hoàng Bướm","Cóc Đầm"][roomBiome(room)],C.width/2,27);
  }
}

const renderDungeon2D=render;
