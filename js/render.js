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

// Chung biên đá cho các hầm, chỉ chừa khe tại các lối thông thực tế.
function drawCavernWalls(n){
  const {stone,glow}=chamberLooks[roomBiome(n)],half=C.door.width/2;
  for(const [dir,[dx,dy]] of Object.entries(directions)){
    const span=(dx?C.height:C.width)/2,seed=floor.seed+n*37+dx+3*dy;
    g.save();
    g.translate(C.width/2*(1+dx),C.height/2*(1+dy));g.rotate(Math.atan2(dx,-dy));
    const runs=doorTarget(n,dir)===null?[[-span,span]]:[[-span,-half],[half,span]];
    for(const [start,end] of runs){
      const shade=g.createLinearGradient(0,0,0,47);
      shade.addColorStop(0,"#050511");shade.addColorStop(1,"#05051100");
      rect(start,0,end-start,47,shade);
      rect(start,0,end-start,C.wall,"#111022");
      for(let x=start;x<end;){
        const w=Math.min(end-x,16+4*Math.floor(caveHash(seed,x,1)*8));
        const rise=C.wall-4+2*Math.floor(caveHash(seed,x,2)*5);
        rect(x,4,w,rise-2,stone[0]);
        rect(x,6,w-1,rise-8,stone[1]);
        rect(x,6,w-1,2,stone[2]);
        if(w>10){
          rect(x+3,rise-4,w-7,4,stone[0]);
          if(caveHash(seed,x,3)>.72){
            rect(x+3,10,4,7,glow+"a8");floorGlow(x+5,14,26,glow+"49");
          }
        }
        x+=w;
      }
    }
    g.restore();
  }
}

function drawDoor(x,lift,look){
  const d=C.door,top=midY-d.width/2;
  rect(x,top,C.wall,d.width,look.stone[0]);
  g.save();
  g.beginPath();
  g.rect(x,top,C.wall,d.width);
  g.clip();
  for(let y=top+d.spacing/2;y<top+d.width;y+=d.spacing){
    const by=y-lift*d.width;
    rect(x,by,C.wall,d.bar,look.stone[2]);
    rect(x,by,C.wall,1,look.stone[3]);
  }
  g.restore();
  for(const y of [top-d.frame,top+d.width]){
    rect(x,y,C.wall,d.frame,look.stone[1]);
    rect(x+2,y+2,C.wall-4,d.frame-4,look.stone[3]);
    const col=lift?look.glow:"#c96643";
    floorGlow(x+C.wall-4,y+4,34,col+"61");
    rect(x+C.wall-7,y+1,6,6,col);
    rect(x+C.wall-6,y+2,3,3,look.core);
  }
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

// Tạo địa hình một lần mỗi phòng, cùng tỉ lệ cảnh vật với bản 3D.
function drawChamber(n){
  const k=roomBiome(n),{land,stone,trail,glow,core}=chamberLooks[k];
  const {width:W,height:H}=C,lights=[];
  const seed=floor.seed+n*37,rand=(x,y)=>caveHash(seed,x,y);
  const open={};
  for(const dir in directions)open[dir]=doorTarget(n,dir)!==null;
  // Lối mòn dẫn từ giữa phòng đến những cửa có thật.
  const size=4;
  for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){
    const grain=rand(x,y),dx=x-W/2,dy=y-H/2;
    const edge=Math.min(x,W-size-x,y,H-size-y);
    const d=Math.min((dx>0?open.e:open.w)?Math.abs(dy):999,(dy>0?open.s:open.n)?Math.abs(dx):999);
    const patch=Math.sin(x/39+Math.cos(y/34))+Math.sin(y/49+x/24)+.7*Math.cos(x/87-y/41);
    let color=land[clamp(Math.floor(1.1+patch*.69+grain),0,3)];
    if(d<27+patch*6+grain*10)color=grain>.9?land[2]:trail;
    rect(x,y,size,size,color);
    if(grain<.014&&edge>36){
      rect(x,y,k===2?10:3,2,k===3?core+"ae":stone[3]+"7b");
      if(k===4)rect(x+3,y-5,2,6,"#a3c56477");
    }
  }
  if(floor.street){
    g.drawImage(streetView.tiles(n),0,0,W,H);
    for(const [x,y,w,h] of roomData(n).pillars){
      rect(x,y,w,h,"#493537");
      rect(x,y-6,w,h,floor.street==="saigon"?"#488b88":"#ad6643");
      rect(x,y-6,w,5,"#ffce82");
    }
    return lights;
  }
  if(floor.tet){
    g.drawImage(tetCourt.tiles(W/3,Math.ceil(H/3),n),0,0,W,H);
    g.drawImage(gateLandscape(9),180,14,176,90);
  }
  // Tảng đá xếp lớp, khuyết góc và đổ bóng sát chân.
  function crag(x,y,w,h){
    for(let i=0;i<4;i++){
      const cut=4+i*2,top=y-i*3,bottom=y+h-i*7;
      rect(x+cut,top,w-2*cut,bottom-top,stone[i]);
      rect(x+i*2,top+5,w-i*4,bottom-top-10,stone[i]);
    }
    for(let j=0;j<7;j++){
      const a=x+6+Math.floor(rand(x+j,y)*(w-16)),b=y+Math.floor(rand(x,y+j)*(h-24));
      rect(a,b,6,3,stone[2]);
    }
  }
  function cluster(x,y){
    lights.push([x,y]);
    floorGlow(x,y,78,glow+"68");
    if(floor.tet){
      rect(x-8,y-10,17,19,"#b92232");rect(x-11,y-7,23,12,"#f94c2e");
      for(const i of [-1,1]){
        rect(x-7,y+9*i,15,2,"#ffca58");rect(x+i*4,y-7,2,14,"#ffb735");
      }
      rect(x,y+9,2,8,"#ffb737");
    }else if(k===1){
      let dx=x+Math.round(rand(x,y)*10)-5;
      for(let j=0;j<10;j++){
        const dy=y+j*4-15,drift=Math.round(10*(rand(x,y+j)-.5));
        rect(dx-2,dy,8,5,glow);rect(dx,dy,4,4,core);
        if(j===4)rect(dx-2,dy,13,3,glow);
        dx=clamp(dx+drift,x-11,x+9);
      }
    }else if(k===4){
      for(let i=-2;i<=2;i++){
        const h=9+Math.floor(rand(x+i,y)*24);
        rect(x+i*7,y,3,h,"#397234");rect(x+i*7-3,y+h-6,6,6,"#92ba50");
        if(i%2)rect(x+i*7,y+2,5,4,core);
      }
    }else for(const i of [-1,1,0]){
      const dx=x+i*9,top=y-(i?7:16)-Math.round(rand(dx,y)*10);
      rect(dx-5,top,10,y+7-top,glow);rect(dx-3,top-4,6,5,core);
      rect(dx-4,top+1,3,y-top,core);rect(dx+2,top+4,3,y+5-top,stone[2]);
    }
  }
  for(const [x,y,w,h] of roomData(n).pillars){
    rect(x+4,y+5,w,h,"#080c2080");
    const cols=Math.round(w/46),rows=Math.round(h/46);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=Math.round(x+j*w/cols),b=Math.round(y+i*h/rows);
      crag(a,b,Math.ceil(w/cols),Math.ceil(h/rows));
      if((i===rows-1&&j===0)||rand(a,b)>.6)cluster(a+Math.floor(w/cols/2),b+Math.floor(h/rows/2)-6);
    }
  }
  // Mỏm đá quanh vách hầm, chừa khoảng trống ở cửa.
  for(let i=0;i<20;i++){
    const x=42+Math.floor(i%10*94+rand(i,0)*40),y=(i<10?29:592)+Math.floor(rand(i,9)*19);
    if(Math.abs(x-W/2)<72||rand(i,1)<.24)continue;
    crag(x-19,y-16,38,36);
    if(rand(i,7)>.5)cluster(x,y-6);
    else crag(x-31,y-5,32,32);
  }
  return lights;
}

function drawRoom(n,lift){
  if(floor.indoor||rainRoom(n))cachedFloor(n);
  else{baseFloor(n,0,0,false);drawCavernWalls(n)}
  if(floor.indoor){
    const {glow}=chamberLooks[roomBiome(n)];
    g.save();
    for(const [x,y] of terrains.get(n).lights){
      g.globalAlpha=.16+.05*Math.sin(time*3+x+y);
      floorGlow(x,y,46,glow);
    }
    g.restore();
  }else{
    const tint=[null,"#e8804033","#a1ddff53","#8865943a","#4caa8540"][roomBiome(n)];
    if(tint)rect(0,0,C.width,C.height,tint);
  }
  drawRoomDoors(n,lift,false);
}
function drawRoomDoors(n,lift,glow){
  for(const [dir,[dx,dy]] of Object.entries(directions)){
    if(doorTarget(n,dir)===null)continue;
    g.save();
    g.translate(C.width/2+dx*C.width/2,midY+dy*midY);
    g.rotate(Math.atan2(dy,dx));g.translate(-C.wall,-midY);
    if(glow)doorGlow(0,lift,true);else drawDoor(0,lift,chamberLooks[roomBiome(n)]);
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
  drawEnemyBody(e);
  if(e.slow>0&&e.frostUntil>time&&!e.hitFrame&&e.stun<=0){
    const r=e.r*1.38,k=Math.min(1,(e.frostUntil-time)/.4,e.slow/.4);
    const tint=g.createRadialGradient(e.x,e.y,0,e.x,e.y,r);
    tint.addColorStop(0,"#70dfff66");tint.addColorStop(1,"#79eaff00");
    g.save();g.globalAlpha*=k;circle(e.x,e.y,r,tint);g.restore();
  }
}
function drawEnemyBody(e){
  if(e.street){
    circle(e.x,e.y,e.r,e.hitFrame?"#ffffff":({hanoi:"#a8593a",hoian:"#118890",saigon:"#90355e"})[e.street]);
    g.save();g.textAlign="center";g.font="bold 11px sans-serif";g.fillStyle="#fff6d4";
    g.fillText(e.title,e.x,e.y+3);g.restore();return;
  }
  if(floor.tet&&tetFoes.units[e.type]){
    tetArts.draw(e,(x,y,z,X,Y,Z,w,c)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y-z*.55);g.lineTo(X,Y-Z*.55);g.stroke();
    });
    if(e.variant==="tetRider")tetFoes.skid(g,e);
    return tetFoes.canvas(g,e);
  }
  if(e.variant)return bossVariants.canvas(g,e);
  const {x,y}=e;
  if(e.type==="bat"||e.type==="golem"){
    circle(x,y,e.r,e.phase==="warn"||e.hitFrame?"#fff3bf":e.type==="bat"?"#ac81d6":"#8cd6ed");
    return;
  }
  const boss=e.type==="boss",charging=e.type==="shooter"&&e.phase==="warn";
  const shake=boss&&e.phase==="warn"?Math.sin(time*90)*2:0;
  const filter=e.hitFrame?"brightness(0) invert(1)":charging||e.lit?"brightness("+C.pixel.litBrightness+")":"";
  if(actorSprite(boss?"boss_moth":e.type==="slug"?"chaser":e.type,x+shake,y,boss?C.pixel.boss:C.pixel.actor*foeScale(e),e.facing,filter)){
    drawFoeHealth(e,x,y+(e.type==="shooter"?23:19),"#e2c7bd");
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
    const charging=e.phase==="warn";
    g.save();g.translate(x,y);g.scale(foeScale(e),foeScale(e));g.translate(-x,-y);
    poly([[x,y-19],[x+15,y],[x,y+19],[x-15,y]],charging||e.lit?"#fff3c4":"#b6b1dc");
    ring(x,y,7,"#302b42",4);
    g.restore();drawFoeHealth(e,x,y+23,"#ded1ed");
    return;
  }
  const bob=Math.sin(time*8+x*.03)*2;
  g.save();
  g.translate(x,y+bob);g.scale(foeScale(e),foeScale(e));
  poly([[-16,-9],[-8,-5],[0,-11],[8,-5],[16,-9],[13,6],[6,11],[0,15],[-6,11],[-13,6]],e.lit?"#ffecd7":"#bd736b");
  poly([[-12,-4],[-6,-1],[0,-5],[6,-1],[12,-4],[8,6],[0,10],[-8,6]],"#472e38");
  drawFoeHealth(e,0,19,"#e2a593");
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
  // Vẫn giảm bán kính khi đóm rời đàn nhưng giữ lối đi và kẻ địch dễ thấy ở xa.
  const ambient=floor.indoor?.33:roomBiome(room)===3?.42:.29;
  shadow.fillStyle="rgba(9,11,34,"+Math.min(C.darkness,ambient+(runNight?.09:0))+")";
  shadow.fillRect(0,0,C.width,C.height);
  shadow.globalCompositeOperation="destination-out";
  function source(x,y,radius){
    if(rainRoom(room))stampSource(shadow,x,y,radius,"black",camera,cameraY);
    else hole(x-camera,y-cameraY,radius);
  }
  source(p.x,p.y,r);
  for(const f of flies)if(f.state!=="orbit"&&f.state!=="spent")source(f.x,f.y,C.flyLight);
  shadow.globalCompositeOperation="source-over";
  actorBrush.save();
  actorBrush.globalCompositeOperation="source-atop";
  actorBrush.globalAlpha=.45;
  actorBrush.drawImage(mask,camera,cameraY);
  actorBrush.restore();
  shadow.globalCompositeOperation="destination-out";
  shadow.globalAlpha=C.pixel.glowStrength;
  function sceneryLight(n,offset,offsetY){
    if(floor.indoor){
      for(const [x,y] of terrains.get(n).lights)hole(x+offset-camera,y+offsetY-cameraY,86);
      return;
    }
    for(const item of caveDecor[n-1]??[])if(item.name==="mushroom"&&sprites.mushroom){
      const x=item.x+item.size/2+offset-camera,y=item.y+item.size/2+offsetY-cameraY,r=C.pixel.glowRadius;
      if(rainRoom(n))shadow.drawImage(lightStamp(r,"black"),0,0,2*r,2*r,x-r,y-r,2*r,2*r);
      else hole(x,y,r);
    }
  }
  sceneryLight(room,0,0);
  if(mode==="slide")sceneryLight(slideTo,ox,oy);
  shadow.globalAlpha=1;
  shadow.globalCompositeOperation="source-over";
  g.drawImage(mask,camera,cameraY);
  floorGlow(p.x,p.y,r,"#ffe0962b");
  if(floor.indoor){
    for(const f of flies)if(f.state!=="orbit"&&f.state!=="spent")floorGlow(f.x,f.y,C.flyLight,"#e8ff833d");
  }else if(rainRoom(room)){rainLights();rainWater(r)}
  g.drawImage(actorLayer,0,0);
}

function outlinePillars(n,offset){
  g.strokeStyle=C.pillarOutline;
  g.lineWidth=C.pillarLineWidth;
  for(const [x,y,w,h] of roomData(n).pillars)g.strokeRect(x+offset,y,w,h);
}

function heroAtlasPose(walk,moving,clock,activity){
  const frameTime=skill.kind==="ice"?.355:.12;
  const fx=skillFx.find(item=>item.kind===skill.kind && time-item.at<frameTime*4);
  let row=walk, col=0;
  if(mode==="lose"){row=9;col=2}
  else if(p.safe && time-p.hurtAt<.20){row=8;col=Math.floor((time-p.hurtAt)*10)}
  else if(fx){row=7;col=Math.min(3,Math.floor((time-fx.at)/frameTime))}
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
// Hạt sáng của Người Gác Đèn. Dùng chung hình cánh và đuôi sáng cho Canvas và Three.js.
const keeperFireflies=(()=>{
  function canvas(size,paint){
    const c=document.createElement("canvas");
    c.width=c.height=size;
    paint(c.getContext("2d"));
    return c;
  }
  const frames=Array.from({length:8},(_,i)=>canvas(96,c=>{
    const beat=.5+.5*Math.sin(i*Math.PI/4);
    c.translate(48,48);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.translate(3,-6);c.rotate(-.35-beat*.61);c.scale(1-.19*beat,1);
      const wing=c.createLinearGradient(0,0,37,0);
      wing.addColorStop(0,"#ffcf6699");wing.addColorStop(.48,"#ffedbacc");wing.addColorStop(1,"#ffffffe8");
      c.fillStyle=wing;c.strokeStyle="#fff8d7ef";c.lineWidth=1.45;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(11,-10,34,-10,36,-4);
      c.bezierCurveTo(39,3,18,5,0,0);c.fill();c.stroke();c.restore();
    }
    const core=c.createRadialGradient(0,-2,1,0,0,16);
    core.addColorStop(0,"#ffffff");core.addColorStop(.48,"#fffed3");
    core.addColorStop(.74,"#ffdf57");core.addColorStop(.94,"#ffad17");core.addColorStop(1,"#ce6709");
    c.shadowColor="#ffbb17";c.shadowBlur=11;c.fillStyle=core;
    c.beginPath();c.ellipse(0,0,14,16,0,0,2*Math.PI);c.fill();
  }));
  // Sương: hai tầng cánh và bụng pha lê, vẽ một lần cho cả Canvas và WebGL.
  const frostFrames=Array.from({length:8},(_,i)=>canvas(96,c=>{
    const beat=.5+.5*Math.sin(i*Math.PI/4);
    c.translate(48,48);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.translate(4,-4);
      c.save();c.rotate(.26-.3*beat);
      const lower=c.createLinearGradient(0,0,28,0);
      lower.addColorStop(0,"#745bee");lower.addColorStop(1,"#e4d4ff");
      c.fillStyle=lower;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(26,-8,36,9,26,14);
      c.bezierCurveTo(16,19,6,10,0,0);c.fill();c.restore();
      c.rotate(-.28-.63*beat);c.scale(1-.18*beat,1);
      const top=c.createLinearGradient(0,0,39,0);
      top.addColorStop(0,"#40c9ff");top.addColorStop(.58,"#a9f5ff");top.addColorStop(1,"#f6ffff");
      c.fillStyle=top;c.strokeStyle="#edffff";c.lineWidth=1.8;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(7,-15,38,-25,39,-9);
      c.bezierCurveTo(40,2,17,6,0,0);c.fill();c.stroke();c.restore();
    }
    const tips=[[0,-12],[14,6],[0,27],[-14,6]];
    for(let j=0;j<4;j++){
      c.fillStyle=["#94ecff","#7986ff","#3686ed","#d4fbff"][j];
      c.beginPath();c.moveTo(0,10);c.lineTo(...tips[j]);c.lineTo(...tips[(j+1)%4]);c.fill();
    }
    c.fillStyle="#fff";c.shadowColor="#68faff";c.shadowBlur=9;
    c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();
  }));
  const trail=canvas(96,c=>{
    const bloom=c.createLinearGradient(0,0,96,0);
    bloom.addColorStop(0,"#ffc95700");bloom.addColorStop(.53,"#ffbf34a0");bloom.addColorStop(1,"#fffcc8fc");
    c.fillStyle=bloom;c.shadowColor="#ffbd3b";c.shadowBlur=12;
    c.beginPath();c.moveTo(0,48);c.quadraticCurveTo(70,44,96,35);
    c.lineTo(96,61);c.quadraticCurveTo(70,52,0,48);c.fill();
    c.shadowBlur=0;c.fillStyle="#fff9cfc0";
    for(const [x,y,r] of [[17,57,2],[40,39,2.6],[62,61,2.1]]){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
  });
  const frostTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const blue=c.createLinearGradient(0,0,96,0);
    blue.addColorStop(0,"#b18aff");blue.addColorStop(.68,"#64dfff");blue.addColorStop(1,"#efffff");
    c.fillStyle=blue;c.fillRect(0,0,96,96);
  });
  function frame(t,i,state){
    const rate=state==="wait"?20:state==="orbit"?31:44;
    return Math.floor(t*rate+i*2.4)%frames.length;
  }
  function size(state){return state==="back"?17*returnScale:state==="out"?15:14}
  function tilt(t,i,vx,state){
    return state==="back"||state==="out"?-.52*Math.sign(vx):Math.sin(4*t+2.1*i)*.21;
  }
  function direction(f){
    return f.state==="orbit"?Math.atan2(f.x-p.x,p.y-f.y):Math.atan2(f.dy,f.dx);
  }
  function reach(f){return f.state==="wait"?0:f.state==="orbit"?10:f.state==="back"?38:26}
  const sakuraFrames=Array.from({length:8},(_,i)=>canvas(96,c=>{
    const beat=Math.sin(i*Math.PI/4);
    c.translate(48,49);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(-.33*beat);
      const wing=c.createLinearGradient(0,0,33,-19);
      wing.addColorStop(0,"#af45c8");wing.addColorStop(.59,"#ff8bbd");wing.addColorStop(1,"#fff5fa");
      c.fillStyle=wing;c.lineWidth=2;c.strokeStyle="#fff2f7";
      c.beginPath();c.moveTo(2,0);c.bezierCurveTo(8,-27,29,-37,32,-28);
      c.lineTo(30,-22);c.lineTo(37,-24);c.bezierCurveTo(43,-13,21,0,2,0);c.fill();c.stroke();
      c.fillStyle="#e6acff";c.beginPath();c.ellipse(16,5,13,5,.32,0,2*Math.PI);c.fill();c.restore();
    }
    c.shadowColor="#ff9b44";c.shadowBlur=12;c.fillStyle="#ffb856";
    c.beginPath();c.ellipse(0,6,12,15,0,0,Math.PI*2);c.fill();
    c.fillStyle="#ffffdc";c.beginPath();c.arc(0,4,9,0,Math.PI*2);c.fill();
  }));
  const sakuraTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#a459ff");tint.addColorStop(.66,"#ff78bf");tint.addColorStop(1,"#fff4d8");
    c.fillStyle=tint;c.fillRect(0,0,96,96);
  });
  const rubyFrames=Array.from({length:8},(_,i)=>canvas(96,c=>{
    c.translate(48,48);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(.47*Math.sin(i*Math.PI/4));
      const tint=c.createLinearGradient(0,5,33,-18);
      tint.addColorStop(0,"#970546");tint.addColorStop(.67,"#ff5477");tint.addColorStop(1,"#fff4ac");
      c.fillStyle=tint;c.strokeStyle="#ffdab4";c.lineWidth=2;
      c.beginPath();c.moveTo(3,3);c.quadraticCurveTo(14,-30,41,-27);
      c.quadraticCurveTo(31,-19,35,-5);c.quadraticCurveTo(22,-11,19,7);
      c.quadraticCurveTo(11,3,5,15);c.closePath();c.fill();c.stroke();c.restore();
    }
    c.shadowBlur=14;c.shadowColor="#ff6944";c.fillStyle="#ffb02e";
    c.beginPath();c.ellipse(0,4,10,15,0,0,Math.PI*2);c.fill();
    c.fillStyle="#ffffdf";c.beginPath();c.arc(0,2,8,0,Math.PI*2);c.fill();
  }));
  const rubyTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#ad0749");tint.addColorStop(.7,"#ff3f61");tint.addColorStop(1,"#fff0ad");
    c.fillStyle=tint;c.fillRect(0,0,96,96);
  });
  const clockwork=Array.from({length:8},(_,i)=>canvas(96,c=>{
    const beat=Math.sin(i*Math.PI/4);
    c.translate(48,46);
    function disk(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();
    }
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      for(const angle of [-.54-.47*beat,.38+.24*beat]){
        c.save();c.rotate(angle);
        c.beginPath();c.moveTo(7,-3);c.lineTo(31,-11);c.lineTo(42,-5);
        c.lineTo(39,5);c.lineTo(29,9);c.lineTo(7,4);c.closePath();
        c.fillStyle="#a6fff1";c.fill();c.lineWidth=4;c.strokeStyle="#a35728";c.stroke();
        c.fillStyle="#ffe9a1";c.fillRect(9,-2,27,4);c.restore();
      }
      disk(12,-1,8,"#7b361e");disk(12,-1,5,"#ffbb45");c.restore();
    }
    disk(0,-9,15,"#382729");disk(0,-11,12,"#f89632");disk(0,-11,7,"#163945");
    disk(0,-10,4,"#ccfffb");disk(0,12,17,"#954322");disk(0,13,14,"#ffce57");
    c.shadowBlur=12;c.shadowColor="#2aff93";
    disk(0,14,11,"#24eeae");disk(-2,13,7,"#efffd3");
  }));
  const brassTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#22b498");tint.addColorStop(.76,"#78ffba");tint.addColorStop(1,"#ffe388");
    c.fillStyle=tint;c.fillRect(0,0,96,96);
  });
  // Hai cánh quạt đồng quay ngược chiều quanh lõi điện xanh.
  const turbines=Array.from({length:8},(_,i)=>canvas(96,c=>{
    c.translate(48,48);
    const disk=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()};
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(24,-7);c.rotate(i*Math.PI/16);
      disk(20,"#194764");disk(17,"#46c4e6");
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);c.fillStyle="#c6ffff";
        c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-13,-17,3,-16);c.lineTo(0,1);c.fill();
      }
      disk(7,"#ffac31");disk(4,"#fffbc2");c.restore();
    }
    disk(18,"#193050");disk(14,"#ffa832");
    c.translate(0,8);c.shadowBlur=10;c.shadowColor="#4bf7ff";
    disk(12,"#16bada");disk(8,"#f1ffff");
  }));
  const turbineTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#2354ed");tint.addColorStop(.75,"#26eaff");tint.addColorStop(1,"#fff9bc");
    c.fillStyle=tint;c.fillRect(0,0,96,96);
  });
  // Cánh phượng đập lệch pha. Phần giáp đỏ bao lấy túi sáng của đóm.
  const emberFrames=Array.from({length:8},(_,i)=>canvas(96,c=>{
    c.translate(48,48);
    for(const side of [-1,1]){
      for(let j=0;j<2;j++){
        const beat=Math.sin(i*Math.PI/4-j*.6);
        c.save();c.scale(side,1);c.translate(6,j*7-3);
        c.rotate(-.44+.72*j-.51*beat);c.scale(1-.3*j,1-.34*j);
        const wing=c.createLinearGradient(0,0,36,0);
        wing.addColorStop(0,"#ff5228");wing.addColorStop(.45,"#ffb72d");wing.addColorStop(1,"#fffbd4");
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-12,37,-10);
        c.quadraticCurveTo(20,9,0,0);c.fillStyle=wing;c.fill();
        c.strokeStyle="#fff1a7";c.lineWidth=2;c.stroke();
        c.restore();
      }
    }
    c.beginPath();c.moveTo(-13,-6);c.lineTo(0,-17);c.lineTo(13,-6);
    c.quadraticCurveTo(13,12,0,22);c.quadraticCurveTo(-13,12,-13,-6);
    c.fillStyle="#a92026";c.fill();c.strokeStyle="#ffcf64";c.lineWidth=2.8;c.stroke();
    c.fillStyle="#451730";c.fillRect(-8,-8,16,6);
    c.fillStyle="#fffad5";c.fillRect(-6,-7,4,4);c.fillRect(2,-7,4,4);
    c.shadowColor="#ffaf24";c.shadowBlur=9;
    c.beginPath();c.moveTo(0,19);c.bezierCurveTo(-15,8,-4,5,-3,-1);
    c.lineTo(3,6);c.lineTo(7,2);c.quadraticCurveTo(10,11,0,19);c.fill();
  }));
  const emberTrail=canvas(96,c=>{
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#ff391000");tint.addColorStop(.53,"#ff6916bd");tint.addColorStop(1,"#ffef91");
    c.fillStyle=tint;
    c.beginPath();c.moveTo(0,49);c.quadraticCurveTo(60,47,96,24);
    c.lineTo(96,72);c.quadraticCurveTo(59,49,0,49);c.fill();
    for(const [x,y,r] of [[32,37,3],[58,63,4],[73,26,2]])c.fillRect(x,y,r,r);
  });
  const guardHeight=(t,a)=>15+1.5*Math.sin(4*t+2*a);
  // Đóm mầm xanh có lá non xòe trên lưng, hai cánh dưới bắt sáng.
  const leaves=Array.from({length:8},(_,i)=>canvas(96,c=>{
    c.translate(48,48);
    for(const s of [-1,1])for(let j=0;j<2;j++){
      c.save();c.scale(s,1);c.translate(6,j*8-4);
      c.rotate(-.78+.93*j+.44*Math.sin(i*Math.PI/4+.5*j));
      const g=c.createLinearGradient(0,0,34,0);
      g.addColorStop(0,j?"#52e2a8":"#208c48");g.addColorStop(1,j?"#fffed9":"#ecff68");
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,-14,34,-6);
      c.quadraticCurveTo(23,11,0,0);c.fillStyle=g;c.fill();
      c.strokeStyle=j?"#a4fff3":"#e7ff8d";c.lineWidth=2;c.stroke();
      c.beginPath();c.moveTo(0,0);c.lineTo(26,-4);c.stroke();c.restore();
    }
    c.fillStyle="#124039";c.beginPath();c.ellipse(0,0,12,16,0,0,tau);c.fill();
    c.fillStyle="#fff9a9";c.fillRect(-7,-9,4,6);c.fillRect(3,-9,4,6);
    c.shadowColor="#5bffd0";c.shadowBlur=10;
    c.fillStyle="#b0ffdd";c.beginPath();c.moveTo(-10,4);c.lineTo(10,4);
    c.lineTo(0,22);c.fill();
    c.fillStyle="#fffed3";c.fillRect(-4,4,8,8);
  }));
  const leafTrail=canvas(96,c=>{
    c.drawImage(trail,0,0);c.globalCompositeOperation="source-in";
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#22a960");tint.addColorStop(.7,"#84ff87");tint.addColorStop(1,"#ffffbc");
    c.fillStyle=tint;c.fillRect(0,0,96,96);
  });
  const wisps=Array.from({length:8},(_,i)=>canvas(96,c=>{
    const t=i*Math.PI/4,wind=9*Math.sin(t);
    c.translate(48,54);
    const tint=c.createLinearGradient(0,-44,0,18);
    tint.addColorStop(0,"#65ffec");tint.addColorStop(.52,"#0ed6b7");tint.addColorStop(1,"#1260aa");
    c.fillStyle=tint;c.beginPath();c.moveTo(-18,-3);
    c.bezierCurveTo(-20,-22,wind+12,-27,wind+3,-47);
    c.bezierCurveTo(wind+24,-29,3,-23,13,-12);
    c.quadraticCurveTo(22,-17,22,-26);c.bezierCurveTo(32,-5,19,20,0,20);
    c.quadraticCurveTo(-25,18,-25,-17);c.closePath();
    c.strokeStyle="#114158";c.lineWidth=3;c.stroke();c.fill();
    c.shadowBlur=8;c.shadowColor="#6affe3";c.fillStyle="#a7fff6";
    c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-16,-13,wind*.65+4,-27);
    c.bezierCurveTo(-5,-13,18,-11,13,5);c.quadraticCurveTo(0,26,-13,4);c.fill();
    c.fillStyle="#ffffdf";c.beginPath();c.arc(0,3,10,0,tau);c.fill();
    c.shadowColor="#ffb148";c.fillStyle="#ffe69b";
    for(const s of [-1,1]){
      c.save();c.translate(s*(32+3*Math.cos(t)),-11+s*12*Math.sin(t));
      c.beginPath();c.moveTo(0,-7);c.lineTo(3,0);c.lineTo(0,7);c.lineTo(-3,0);c.fill();c.restore();
    }
  }));
  const spiritTrail=canvas(96,c=>{
    const tint=c.createLinearGradient(0,0,96,0);
    tint.addColorStop(0,"#1658c500");tint.addColorStop(.68,"#21dccc");tint.addColorStop(1,"#dfffff");
    c.fillStyle=tint;c.beginPath();c.moveTo(0,30);
    c.bezierCurveTo(41,75,62,9,96,37);c.lineTo(96,62);c.bezierCurveTo(61,31,39,83,0,30);c.fill();
    c.fillStyle="#ffde8d";c.fillRect(32,32,4,7);c.fillRect(64,63,6,9);
  });
  const wingSets={
    hon:{frames:wisps,trail:spiritTrail,scale:1.22},
    cung:{frames:leaves,trail:leafTrail,scale:1.37},
    lua:{frames:emberFrames,trail:emberTrail,scale:1.42},
    kysu:{frames:turbines,trail:turbineTrail,scale:1.32},
    kim:{frames:clockwork,trail:brassTrail,scale:1.26},
    nguyet:{frames:rubyFrames,trail:rubyTrail,scale:1.16},
    ninja:{frames:sakuraFrames,trail:sakuraTrail,scale:1.18},
    den:{frames,trail,scale:1},
    suong:{frames:frostFrames,trail:frostTrail,scale:1.12},
    gio:{...windFireflies,scale:1.17}
  };
  return {wingSets,frame,size,tilt,direction,reach,guardHeight};
})();
function drawPlayerAndFlies(){
  window.drawSkillVfx2D?.(g,time,p,zones,skillFx,minions,clone);
  g.save();
  g.translate(p.x,p.y);
  const lean=leanAngle();
  if(lean){
    g.translate(0,12);g.rotate(lean*p.lean.x);
    g.scale(1,1-lean*p.lean.y*.46);g.translate(0,-12);
  }
  g.globalAlpha=p.safe&&!lean&&time>=p.barkUntil&&!(time-p.hurtAt<.26)&&Math.floor(time*15)%2?.48:1;
  if(rainRoom(room)){
    g.save();g.globalAlpha=rain.playerOutline;
    if(!spriteOutline("player",0,0,C.pixel.actor,p.dx,rain.glow))ring(0,0,C.playerRadius,rain.glow,rain.outline);
    g.restore();
  }
  const dye=legacy.tint();
  if(dye)g.filter="drop-shadow(0 0 4px "+dye+") hue-rotate("+({"#ffbc69":32,"#71def7":186,"#cc9aff":272})[dye]+"deg)";
  if(!drawHeroAtlas2D()&&!actorSprite("player",0,0,C.pixel.actor,p.dx,p.hitFrame?"brightness(0) invert(1)":"")){
    circle(2,9,13,"#162b2a");
    poly([[-12,12],[-9,-2],[-6,-12],[1,-17],[9,-10],[12,3],[15,13],[3,10],[-2,14]],"#89b5ac");
    poly([[-7,-6],[0,-12],[7,-7],[6,-1],[0,3],[-6,-1]],"#193637");
    rect(-3,-5,6,2,"#fff8c3");
  }
  p.hitFrame=false;
  g.restore();
  if(hubState.pet){
    const pet=hubState.pet,key="pet_"+pet.kind+(Math.sin(pet.kind==="owl"?time*10:pet.stride||0)>0?"_a":"_b");
    if(!fallbackAtlases.has(key)&&window.PIX?.[key]){
      const img=new Image();img.src=window.PIX[key];fallbackAtlases.set(key,img);
    }
    const image=fallbackAtlases.get(key);
    if(image?.naturalWidth){
      g.save();g.translate(pet.x,pet.y);
      if(Math.sin(pet.dir)<0)g.scale(-1,1);
      g.drawImage(image,-16,-24-(pet.kind==="owl"?12+3*Math.sin(time*4):0),32,32);g.restore();
    }
  }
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
    const wings=selectedHero==="den"&&keeperVariant?null:keeperFireflies.wingSets[selectedHero];
    if(wings){
      if(selectedHero==="lua"&&p.shieldT>0&&f.state==="orbit")
        g.translate(0,-.74*keeperFireflies.guardHeight(time,time*2+tau*f.i/p.shieldCount));
      const frame=keeperFireflies.frame(time,f.i,f.state);
      if(frame<0){g.restore();continue}
      const size=keeperFireflies.size(f.state)*wings.scale;
      const reach=keeperFireflies.reach(f);
      if(reach){
        g.save();g.rotate(keeperFireflies.direction(f));g.globalAlpha=.54;
        g.drawImage(wings.trail,-reach,-4,reach,8);g.restore();
      }
      g.rotate(-keeperFireflies.tilt(time,f.i,f.dx,f.state));
      g.shadowColor=selectedHero==="hon"?"#95ffff":selectedHero==="cung"?"#71ffa9":selectedHero==="gio"?"#62ffb7":selectedHero==="suong"?"#51dfff":back?"#fff3a5":"#ffbd43";g.shadowBlur=back?10:6;
      g.imageSmoothingEnabled=true;
      g.drawImage(wings.frames[frame],-size/2,-size/2,size,size);
      g.restore();continue;
    }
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
  el("stock").textContent=stock+" / "+flies.length;
  el("coins").textContent=room?coins:save.coins;
  el("wave").textContent=dungeonHud();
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
    if(typeof induction!=="undefined")induction.draw(g,(x,y,h)=>[x,y-h]);
    drawPlayerAndFlies();g.restore();return;
  }
  if(window.hddPrefs?.shake!==false&&!arena.reduced&&flash>0)g.translate(Math.sin(time*135)*3,Math.cos(time*111)*2);
  const [dx,dy]=mode==="slide"?directions[slideDir]:[0,0];
  const ox=dx*C.width,oy=dy*C.height,camera=ease(slide)*ox,cameraY=ease(slide)*oy;
  g.translate(-camera,-cameraY);
  drawRoom(room,doorLift);
  arena.draw(g);
  swarmGifts.draw(g);
  if(room&&floor.street)streetFoes.draw(g);
  if(mode==="slide"){
    g.save();g.translate(ox,oy);
    drawRoom(slideTo,roomData(slideTo).cleared||!slideTo?1:0);
    g.restore();
  }
  const r=Math.max(C.minLight,C.light-(flies.length-stock)*C.lightCost);
  const age=reward?time-reward.at:Infinity;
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
  darkness(camera,cameraY,ox,oy,r);
  if(!floor.indoor)outlinePillars(room,0);
  drawDungeonStation(C.width/2,midY);
  drawResourceDrops(g);
  drawRelics(g);
  blessings.draw(g);
  coop.draw(g);

  for(const fx of skillFx)if(fx.kind==="petbolt"&&time-fx.at<.4){g.strokeStyle="#ffd999";g.beginPath();g.moveTo(fx.x,fx.y);g.lineTo(fx.x2,fx.y2);g.stroke()}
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
    const charging=e.type==="shooter"&&e.phase==="warn";
    if(e.type==="boss"&&!e.variant){
      g.save();g.globalAlpha=rain.wingAlpha;
      spriteOutline("boss_moth",x,y,C.pixel.boss,e.facing,rain.dash.rim);
      g.restore();
    }
    if(e.lit||charging||dist(p,e)<=C.dangerRadius)enemyBody(e);
    e.hitFrame=false;
    const eyeY=e.type==="slug"||e.type==="chaser"?y+Math.sin(time*8+x*.03)*2:y;
    if(!floor.tet)for(const side of [-1,1])circle(x+side*C.eyes.offset,eyeY,C.eyes.radius,"#ffe3af");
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
    if(charging&&floor.tet)tetFoes.sight(g,e);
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
  drawEliteMarkers(g);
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
  const boss=enemies.find(e=>e.type==="boss"||e.type==="mini");
  if(boss)drawBossGauge(g,boss,C.width);
  drawPlayerHit(g,C.width,C.height);
  drawStunStars(g,p.x,p.y-43,.8);
  bossIntro.draw(g,C.width,C.height);

}

const renderDungeon2D=render;

// Dùng chung dấu tương tác cho Canvas và lớp HUD của Three.js.
function drawDungeonStation(x,y,webgl=false){
  const text=dungeonStation();
  if(!text||mode==="slide")return;
  if(webgl){
    dropBadge(g,x,cellOf(room).type==="shop"?y-97:y+49,text,nearStation()?"#ffe18e":"#71ecfa",14);
    return;
  }
  if(cellOf(room).special){specialRooms.draw(g,x,y);return}
  const type=cellOf(room).type,shop=type==="shop",event=type==="event";
  const color=shop?"#ffcc57":event?"#ec9eff":"#77ffea";
  g.save();g.translate(Math.round(x),Math.round(y));
  g.fillStyle="#070a24aa";g.beginPath();g.ellipse(0,0,39,14,0,0,tau);g.fill();
  g.strokeStyle=color;g.lineWidth=2;g.stroke();
  g.translate(0,-6+Math.sin(time*3)*3);
  if(shop){
    g.fillStyle="#4f2830";g.fillRect(-24,-44,48,44);
    g.fillStyle="#ba703e";g.fillRect(-20,-16,40,14);
    g.fillStyle="#ffd778";g.fillRect(-24,-21,48,5);
    for(let i=0;i<7;i++){
      g.fillStyle=i%2?"#ffefb2":"#dc4252";g.fillRect(i*8-28,-52,8,18);
    }
    g.fillStyle=color;g.fillRect(-6,-31,12,10);
  }else{
    g.shadowColor=color;g.shadowBlur=13;
    g.fillStyle="#111946e6";g.strokeStyle=color;g.lineWidth=4;g.beginPath();
    if(event){g.moveTo(0,-59);g.lineTo(19,-32);g.lineTo(0,-5);g.lineTo(-19,-32);g.closePath()}
    else g.ellipse(0,-32,25,35,0,0,tau);
    g.fill();g.stroke();
    g.fillStyle="#fffacc";
    for(let i=0;i<8;i++){
      const a=time*2+i*tau/8;
      g.fillRect(Math.cos(a)*14-2,Math.sin(a)*21-34,4,4);
    }
    g.textAlign="center";g.font="bold 21px sans-serif";g.fillText(event?"✦":"➜",0,-25);
  }
  g.shadowBlur=0;g.font='bold 15px "Segoe UI",sans-serif';g.textAlign="center";
  g.strokeStyle="#0a1028";g.lineWidth=5;g.lineJoin="round";g.fillStyle="#fff6da";
  g.strokeText(text,0,-82);g.fillText(text,0,-82);g.restore();
}

// Một nhịp đỏ duy nhất, giữ vùng giữa đủ trong để đọc đường đạn.
function drawPlayerHit(ctx,w,h){
  const age=time-p.hurtAt;
  if(!room||mode==="slide"||!(age>=0&&age<.26))return;
  const strength=clamp((globalThis.hddPrefs?.fx??100)/100,0,1);
  if(!strength)return;
  ctx.save();
  ctx.translate(w/2,h/2);ctx.scale(w/2,h/2);
  const red=ctx.createRadialGradient(0,0,.2,0,0,1.33);
  red.addColorStop(0,"#ff102324");red.addColorStop(.6,"#ff0a2259");red.addColorStop(1,"#e8001ad9");
  ctx.globalAlpha=strength*(arena.reduced?.35:1)*(1-Math.max(0,age-.045)/.215);
  ctx.fillStyle=red;ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}
// Sao đi trên quỹ đạo elip. Tia phía sau nhỏ hơn để tạo cảm giác chiều sâu.
function drawStunStars(ctx,x,y,scale){
  const remaining=Math.max(p.stunnedUntil||0,p.barkUntil||0)-time;
  if(!room||mode==="slide"||remaining<=0)return;
  const phase=arena.reduced?0:time*12;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.globalAlpha=Math.min(1,remaining*30);
  ctx.lineCap=ctx.lineJoin="round";
  for(let i=0;i<3;i++){
    const a=phase+i*tau/3;
    ctx.beginPath();ctx.ellipse(0,0,26,7,0,a-1.25,a-.26);
    ctx.strokeStyle="#ffcb4dcc";ctx.lineWidth=2;ctx.stroke();
    ctx.save();ctx.translate(26*Math.cos(a),7*Math.sin(a));
    const size=8.5+1.6*Math.sin(a);
    ctx.rotate(a*.5);ctx.beginPath();
    for(let j=0;j<10;j++){
      const r=size*(j%2?.48:1),angle=j*Math.PI/5;
      ctx.lineTo(r*Math.sin(angle),-r*Math.cos(angle));
    }
    ctx.closePath();ctx.strokeStyle="#50243c";ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle=i===0?"#ff9f18":"#ffca29";ctx.fill();ctx.strokeStyle="#fff8b4";ctx.lineWidth=1.3;ctx.stroke();
    ctx.fillStyle="#fffde3";ctx.fillRect(-2,-3,3,3);ctx.restore();
  }
  ctx.restore();
}
