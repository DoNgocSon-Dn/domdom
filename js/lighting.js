// Phòng mẫu hầm sau mưa.
"use strict";
const rain=C.realism;
const rainRoom=n=>rain.enabled&&roomBiome(n)>0;
function rainCanvas(w=C.width,h=C.height){
  const canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d");
  ctx.imageSmoothingEnabled=false;
  return {canvas,ctx};
}
const terrains=new Map();
let wetMap,residue,lastPaint=-1,paintPlayer,paintRoom;
function pools(n){
  const pools=caveDecor[n-1].filter(d=>d.name==="puddle").map(d=>[d.x+d.size/2,d.y+d.size/2,d.size*rain.poolScale,d.size/2]);
  if(roomBiome(n)===1)pools.push(rain.water);
  return pools;
}
const lightStamps=new Map(),silhouettes=new Map();
let lightWork,wetWork,dryWork,shadowDots;
function rainDemo(){
  keys.clear();start(1,false,1,1);
  [p.x,p.y]=rain.demo.player;
  enemies=spawn(rain.demo.chasers);
  for(const e of enemies)e.holdUntil=rain.demo.hold;
  warning=0;orbit();
}
function beginRainReturn(f){
  const d=dist(f,p)||1;
  const a=(rain.arcMin+(rain.arcMax-rain.arcMin)*caveHash(1,f.i,0))*(f.i%2?-1:1);
  f.arc={t:0,x:(f.y-p.y)*a/d,y:(p.x-f.x)*a/d};
}
function rainReturnStep(f,step,d){
  const a=f.arc,dx=p.x-f.x,dy=p.y-f.y,old=Math.sin(Math.PI*a.t);
  // Nội suy từ vị trí thật để đóm bám theo người chơi đang di chuyển.
  let u=1,x=dx,y=dy;
  if(step<d){
    u=step/d;
    for(let i=0;i<rain.arcIterations;i++){
      const bend=Math.sin(Math.PI*(a.t+(1-a.t)*u))-old*(1-u);
      x=dx*u+a.x*bend;y=dy*u+a.y*bend;
      const length=Math.hypot(x,y)||1;
      u=clamp(u*step/length,0,1);
    }
  }
  const length=Math.hypot(x,y);
  if(length){f.dx=x/length;f.dy=y/length}
  f.x+=f.dx*step;f.y+=f.dy*step;
  a.t+=(1-a.t)*u;
}
function rainSurface(n){
  wetMap=rainCanvas();
  const w=wetMap.ctx,tile=C.pixel.tile,s=rain.seam;
  w.fillStyle="#000";
  w.save();
  w.beginPath();w.rect(C.wall,C.wall,C.width-2*C.wall,C.height-2*C.wall);w.clip();
  for(let y=0;y<C.height;y+=tile)for(let x=0;x<C.width;x+=tile){
    // Hai hàng đá trong mỗi ô có rãnh so le.
    w.fillRect(x,y,tile,s);
    w.fillRect(x,y+tile/2,tile,s);
    for(const [row,joints] of rain.joints.entries())for(const col of joints)
      w.fillRect(x+col*s,y+row*tile/2,s,tile/2);
  }
  function pool(x,y,rx,ry){
    w.beginPath();
    for(let i=0;i<rain.poolSteps;i++){
      const angle=tau*i/rain.poolSteps,k=1-rain.poolRoughness*caveHash(n,x,i);
      const px=x+rx*k*Math.cos(angle),py=y+ry*k*Math.sin(angle);
      if(i)w.lineTo(px,py);else w.moveTo(px,py);
    }
    w.closePath();w.fill();
  }
  for(const bounds of pools(n))pool(...bounds);
  w.restore();
  for(const [x,y,b,h] of roomData(n).pillars)w.clearRect(x,y,b,h);
}
function rainFloorDetails(n){
  rect(0,0,C.width,C.height,"rgba(0,0,0,"+(roomBiome(n)===1?1-(1-rain.stoneDim)*(1+rain.ambientBoost):rain.stoneDim)+")");
  for(let i=0;i<rain.grainCount;i++){
    const x=C.wall+caveHash(1,i,1)*(C.width-2*C.wall),y=C.wall+caveHash(1,i,2)*(C.height-2*C.wall);
    rect(Math.floor(x),Math.floor(y),rain.grainSize,rain.grainSize,i%2?"#354342":"#15232a");
  }
  const tint=rainCanvas();
  tint.ctx.drawImage(wetMap.canvas,0,0);
  tint.ctx.globalCompositeOperation="source-in";tint.ctx.fillStyle="#202f38";
  tint.ctx.fillRect(0,0,C.width,C.height);
  for(const bounds of pools(n))waterRipples(tint.ctx,...bounds);
  tint.ctx.globalCompositeOperation="source-atop";tint.ctx.fillStyle="#384b53";
  for(let i=0;i<rain.waterGlints;i++){
    const x=caveHash(1,i,3)*C.width,y=caveHash(1,i,4)*C.height;
    tint.ctx.fillRect(Math.floor(x),Math.floor(y),rain.seam*(1+i%rain.seam),rain.grainSize);
  }
  g.drawImage(tint.canvas,0,0);
}
function waterRipples(c,x,y,rx,ry){
  c.globalCompositeOperation="source-atop";
  c.fillStyle="#34444a";
  for(let i=0;i<rain.ripples;i++){
    const u=caveHash(1,x,i)*2-1,v=caveHash(1,y,i)*2-1;
    if(u*u+v*v>=1)continue;
    c.fillRect(Math.floor(x+u*rx),Math.floor(y+v*ry),rain.seam*(1+i%rain.seam),rain.grainSize);
  }
}
function rainMoss(x,y,length,vertical=false){
  for(let i=0;i<length;i+=rain.mossStep){
    const k=caveHash(1,i,x+y),depth=Math.round(k*rain.mossStep);
    rect(x+(vertical?0:i),y+(vertical?i:0),vertical?depth:rain.mossStep,vertical?rain.mossStep:depth,k>.5?"#36483b":"#293a32");
  }
}
// Từ tối đến sáng. Các màu địa hình được dùng chung cho vách hầm và khối đá.
const chamberLooks=[null,
  {land:["#392d39","#51404a","#63464a","#7d5144"],stone:["#27202d","#463340","#775255","#a46c57"],trail:"#936352",glow:"#ff692a",core:"#ffe49a"},
  {land:["#6585a6","#93b0c8","#b0cadd","#c1d6ea"],stone:["#293e60","#516a8c","#9ebed9","#e5f5ff"],trail:"#577e9f",glow:"#62d6ff",core:"#eaffff"},
  {land:["#27203d","#38365d","#4a4677","#625a89"],stone:["#201b35","#392d5a","#514488","#8f76bb"],trail:"#756697",glow:"#c181ff",core:"#ffebff"},
  {land:["#173c38","#29533f","#356849","#4f7b4a"],stone:["#182d30","#30524e","#59805c","#92ab5c"],trail:"#6c7653",glow:"#64f4aa",core:"#fff9b0"}
];

function cachedFloor(n){
  const cell=cellOf(n);
  const count=floor.indoor?0:Object.keys(sprites).length;
  let entry=terrains.get(n);
  if(!entry||entry.cell!==cell||entry.count!==count){
    const surface=rainCanvas(),scene=g;
    g=surface.ctx;
    try{
      if(floor.indoor)entry={cell,surface,count,lights:drawChamber(n)};
      else{
        rainSurface(n);
        baseFloor(n,0,0,true);
        entry={cell,surface,count,wetMap,pools:pools(n)};
      }
      drawCavernWalls(n);
    }finally{g=scene}
    terrains.set(n,entry);
  }
  g.drawImage(entry.surface.canvas,0,0);
}
function lightStamp(r,color){
  const key=r+color;
  if(!lightStamps.has(key)){
    const stamp=rainCanvas(2*r,2*r),c=stamp.ctx;
    if(color==="black"){
      const grid=rain.ditherGrid,bayer=[0,2,3,1],core=r*C.lightCore;
      c.fillStyle=color;
      for(let y=0;y<2*r;y+=grid)for(let x=0;x<2*r;x+=grid){
        const fade=clamp((r-Math.hypot(x+grid/2-r,y+grid/2-r))/(r-core),0,1);
        c.globalAlpha=Math.floor(fade*8+(bayer[(y/grid%2)*2+x/grid%2]+.5)/4)/8;
        if(c.globalAlpha)c.fillRect(x,y,grid,grid);
      }
    }else{
      const grad=c.createRadialGradient(r,r,0,r,r,r);
      grad.addColorStop(0,color);grad.addColorStop(1,"transparent");
      c.fillStyle=grad;c.fillRect(0,0,2*r,2*r);
    }
    lightStamps.set(key,stamp.canvas);
  }
  return lightStamps.get(key);
}
function floorGlow(x,y,r,color){
  g.drawImage(lightStamp(r,color),Math.round(x)-r,Math.round(y)-r);
}
function pillarEdges(x,y,w,h,lx,ly,visit){
  if(lx<x)visit(x,y,x,y+h);else if(lx>x+w)visit(x+w,y,x+w,y+h);
  if(ly<y)visit(x,y,x+w,y);else if(ly>y+h)visit(x,y+h,x+w,y+h);
}
function stampSource(target,lx,ly,r,color,camera,cameraY=0){
  if(!lightWork)lightWork=rainCanvas(C.baseLight*2,C.baseLight*2);
  const c=lightWork.ctx,size=2*r;
  c.clearRect(0,0,size,size);c.drawImage(lightStamp(r,color),0,0);
  c.save();c.translate(r-lx,r-ly);
  c.globalCompositeOperation="destination-out";
  c.fillStyle="rgba(0,0,0,"+rain.shadow+")";c.beginPath();
  let occluded=false;
  for(const [x,y,w,h] of roomData(room).pillars){
    if(Math.hypot(lx-clamp(lx,x,x+w),ly-clamp(ly,y,y+h))>=r)continue;
    pillarEdges(x,y,w,h,lx,ly,(ax,ay,bx,by)=>{
      occluded=true;
      if((bx-ax)*(ly-ay)-(by-ay)*(lx-ax)<0){[ax,bx]=[bx,ax];[ay,by]=[by,ay]}
      const da=Math.hypot(ax-lx,ay-ly),db=Math.hypot(bx-lx,by-ly);
      // Chiếu qua biên đĩa để bóng không hụt giữa hai tia.
      const k=1+size/Math.max(1,Math.min(da,db));
      c.moveTo(ax,ay);c.lineTo(bx,by);
      c.lineTo(lx+(bx-lx)*k,ly+(by-ly)*k);
      c.lineTo(lx+(ax-lx)*k,ly+(ay-ly)*k);c.closePath();
    });
  }
  if(occluded){
  c.fill();
  const grid=rain.ditherGrid;
  if(!shadowDots){
    const dots=rainCanvas(2*grid,2*grid);
    dots.ctx.fillRect(0,0,grid,grid);dots.ctx.fillRect(grid,grid,grid,grid);
    shadowDots=c.createPattern(dots.canvas,"repeat");
  }
  c.lineWidth=2*grid;c.strokeStyle=shadowDots;c.globalAlpha=rain.shadow;c.stroke();
  }
  c.restore();
  target.drawImage(lightWork.canvas,0,0,size,size,lx-r-camera,ly-r-cameraY,size,size);
}
function rainLights(){
  const terrain=terrains.get(room);
  if(!wetWork){wetWork=rainCanvas();dryWork=rainCanvas()}
  if(!residue)residue=rainCanvas();
  const w=wetWork.ctx,t=residue.ctx,dt=time-lastPaint;
  if(p!==paintPlayer||room!==paintRoom||dt<0)t.clearRect(0,0,C.width,C.height);
  else if(dt>0){
    t.globalCompositeOperation="destination-out";
    t.fillStyle="rgba(0,0,0,"+(1-Math.pow(.01,dt/rain.residueLife))+")";
    t.fillRect(0,0,C.width,C.height);
  }
  t.globalCompositeOperation="source-over";
  const dry=dryWork.ctx;dry.clearRect(0,0,C.width,C.height);
  w.clearRect(0,0,C.width,C.height);
  for(const f of flies){
    if(f.state==="back"&&dt>0){
      t.globalAlpha=rain.residueAlpha;t.strokeStyle=rain.glow;t.lineWidth=rain.trailWidth;
      t.beginPath();t.moveTo(f.x-f.dx*C.returnSpeed*dt,f.y-f.dy*C.returnSpeed*dt+rain.reflectionY);
      t.lineTo(f.x,f.y+rain.reflectionY);t.stroke();t.globalAlpha=1;
    }
    if(f.state!=="orbit"){
      dry.globalAlpha=rain.alpha;
      stampSource(dry,f.x,f.y,C.flyLight,rain.glow,0);
    }
  }
  w.globalAlpha=rain.wetGain-1;w.drawImage(dryWork.canvas,0,0);
  w.globalAlpha=1;w.drawImage(residue.canvas,0,0);
  w.globalCompositeOperation="destination-in";w.drawImage(terrain.wetMap.canvas,0,0);
  w.globalCompositeOperation="source-over";
  w.drawImage(dryWork.canvas,0,0);
  for(const f of flies)if(f.state!=="orbit"){
    for(const [x,y,b,h] of roomData(room).pillars)pillarEdges(x,y,b,h,f.x,f.y,(ax,ay,bx,by)=>{
      const d=Math.hypot(f.x-clamp(f.x,ax,bx),f.y-clamp(f.y,ay,by));
      w.globalAlpha=clamp(1-d/(C.flyLight*rain.edgeRange),0,1)*rain.edgeAlpha;
      w.fillStyle=rain.glow;const s=rain.edgeWidth;
      w.fillRect(ax-(ax===x+b?s:0),ay-(ay===y+h?s:0),bx-ax||s,by-ay||s);
    });
  }
  w.globalAlpha=1;g.save();g.globalAlpha=rain.lightCap;g.drawImage(wetWork.canvas,0,0);g.restore();
  lastPaint=time;paintPlayer=p;paintRoom=room;
}
function waterLight(x,y,r){
  let strength=1-Math.hypot(x-p.x,y-p.y)/r;
  for(const f of flies)strength=Math.max(strength,1-Math.hypot(x-f.x,y-f.y)/C.flyLight);
  for(const d of caveDecor[room-1])if(d.name==="mushroom")
    strength=Math.max(strength,1-Math.hypot(x-d.x-d.size/2,y-d.y-d.size/2)/C.pixel.glowRadius);
  return clamp(strength,0,1);
}
function rainWater(r){
  g.save();
  for(const [x,y,rx] of terrains.get(room).pools){
    const wave=Math.sin(time+x);
    g.globalAlpha=rain.gleam+(1-rain.gleam)*waterLight(x,y,r);
    rect(x+wave*rx/2-rx/4,y,rx/2,1,"#8aaba9");
  }
  for(let i=0;i<rain.dropCount;i++){
    const phase=time/C.pixel.dropPeriod+caveHash(room,i,0),cycle=Math.floor(phase);
    const x=C.wall+caveHash(room,i,cycle+1)*(C.width-2*C.wall);
    const floor=C.wall+C.pixel.dropFall+caveHash(room,cycle+2,i)*(C.height-2*C.wall-C.pixel.dropFall);
    const age=(phase-cycle)*C.pixel.dropPeriod,fall=age/C.pixel.dropDuration;
    const y=floor-C.pixel.dropFall*(1-Math.min(1,fall*fall));
    g.globalAlpha=waterLight(x,y,r);
    if(fall<1)rect(Math.round(x),Math.round(y),1,rain.dropHeight,"#bad4db");
    else{
      const ripple=(age-C.pixel.dropDuration)/(C.pixel.dropPeriod-C.pixel.dropDuration);
      g.globalAlpha*=1-ripple;g.beginPath();g.ellipse(x,y,1+ripple*C.pixel.dropFall/2,1+ripple*rain.dropHeight,0,0,tau);
      g.strokeStyle="#99bdc5";g.lineWidth=1;g.stroke();
    }
  }
  g.restore();
}
function spriteOutline(name,x,y,size,facing,color){
  if(!sprites[name])return false;
  const key=name+color;
  if(!silhouettes.has(key)){
    const layer=rainCanvas(size,size),c=layer.ctx;
    c.drawImage(sprites[name],0,0,size,size);
    if(name==="boss_moth")c.clearRect(0,Math.ceil(size*rain.dash.bossBodyFraction),size,size);
    c.globalCompositeOperation="source-in";c.fillStyle=color;c.fillRect(0,0,size,size);
    const border=rainCanvas(size+2*rain.outline,size+2*rain.outline);
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])
      border.ctx.drawImage(layer.canvas,(1+dx)*rain.outline,(1+dy)*rain.outline);
    border.ctx.globalCompositeOperation="destination-out";
    border.ctx.drawImage(layer.canvas,rain.outline,rain.outline);
    silhouettes.set(key,border.canvas);
  }
  g.save();g.translate(Math.round(x),Math.round(y));if(facing<0)g.scale(-1,1);
  g.drawImage(silhouettes.get(key),-rain.outline-size/2,-rain.outline-size/2);
  g.restore();return true;
}
function dashWarning(e){
  const d=flightLength(e,e.r),s=rain.dash,r=e.r;
  g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.dy,e.dx));
  const halo=g.createLinearGradient(0,-2*r,0,2*r);
  halo.addColorStop(0,"transparent");halo.addColorStop(.5,s.rim);halo.addColorStop(1,"transparent");
  g.globalAlpha=rain.dashGlow;rect(0,-2*r,d,4*r,halo);g.globalAlpha=1;
  rect(0,-r,d,2*r,s.core);
  g.strokeStyle=s.rim;g.lineWidth=s.width;g.strokeRect(0,-r,d,2*r);
  rect(0,r-s.bar,d*clamp(1-e.timer/C.boss.warning,0,1),s.bar,s.rim);
  const a=Math.min(s.arrowSize,d/(s.arrows+1));
  for(let i=1;i<=s.arrows;i++){
    const x=i*d/(s.arrows+1);
    g.beginPath();g.moveTo(x-a,-a);g.lineTo(x,0);g.lineTo(x-a,a);g.stroke();
  }
  ring(d,0,C.boss.impactRadius,s.rim,s.width);g.restore();
  const x=e.x+Math.sin(time*90)*2;
  g.save();g.globalAlpha=rain.wingAlpha;
  if(e.variant!=="tetRider"&&!spriteOutline("boss_moth",x,e.y,C.pixel.boss,e.facing,s.rim)){
    g.save();g.translate(x,e.y);g.scale(e.r/30,e.r/30);
    for(const side of [-1,1]){
      g.scale(side,1);g.beginPath();g.moveTo(0,-6);
      for(const [a,b] of [[15,-24],[33,-28],[29,-4],[19,6],[23,21],[13,25],[2,11]])g.lineTo(a,b);
      g.closePath();g.strokeStyle=s.rim;g.lineWidth=2*rain.outline;g.stroke();g.scale(side,1);
    }
    g.restore();
  }
  g.restore();enemyBody(e);
}
