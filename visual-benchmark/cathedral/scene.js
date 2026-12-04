"use strict";
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const controls = document.querySelector("#controls");
const keys = new Set();
const hero = {x:240, y:172, direction:0, walkTime:0};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const halfWidth = y => 21 + (y - 78) * .25;
const scaleAt = y => .35 + (y - 78) * .0029;
const speedAt = y => 104 * scaleAt(y);
const spritePath = "../../assets/characters/lantern_keeper_v2/sprites/";
const art = {};
let target = null;
let previousTime = 0;
const movement = new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"]);

function positionOnCarpet(x, y) {
  y = clamp(y, 78, 264);
  return {x:clamp(x, 240-halfWidth(y), 240+halfWidth(y)), y};
}

canvas.addEventListener("pointerdown", e => {
  const bounds = canvas.getBoundingClientRect();
  target = positionOnCarpet((e.clientX-bounds.left)*480/bounds.width, (e.clientY-bounds.top)*270/bounds.height);
  canvas.focus({preventScroll:true});
});
addEventListener("keydown", e => {
  if (!movement.has(e.code) || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  keys.add(e.code);
  target = null;
});
addEventListener("keyup", e => keys.delete(e.code));
addEventListener("blur", () => {keys.clear();target=null});

function move(dt) {
  const held = (a,b) => Number(keys.has(a) || keys.has(b));
  let dx = held("KeyD","ArrowRight") - held("KeyA","ArrowLeft");
  let dy = held("KeyS","ArrowDown") - held("KeyW","ArrowUp");
  if (target) {dx=target.x-hero.x; dy=target.y-hero.y}
  const distance = Math.hypot(dx,dy);
  if (!distance) {target=null;return false}
  const step = Math.min(speedAt(hero.y)*dt, target ? distance : Infinity);
  const next = positionOnCarpet(hero.x+dx/distance*step, hero.y+dy/distance*step);
  const moved = Math.hypot(next.x-hero.x,next.y-hero.y)>.001;
  hero.direction = (8+Math.round(Math.atan2(dx,dy)*4/Math.PI))%8;
  Object.assign(hero,next);
  if (target && distance<=step+.01) target=null;
  if (moved) hero.walkTime+=dt;
  return moved;
}

function keeper(time, moving) {
  const scale = scaleAt(hero.y);
  const w=Math.round(48*scale), h=Math.round(64*scale);
  const frame=moving ? Math.floor(hero.walkTime*10)%6 : Math.floor(time*4)%4;
  const sprites=moving ? art.walk : art.idle;
  ctx.fillStyle="rgba(22,15,32,.48)";
  ctx.beginPath();ctx.ellipse(hero.x,hero.y+1,11*scale,4*scale,.12,0,Math.PI*2);ctx.fill();
  const renderFlies = front => {
    for(let i=0;i<6;i++){
      const angle=time*.75+i*Math.PI/3, depth=Math.sin(angle);
      if ((depth>=0)!==front) continue;
      const size=Math.max(3,Math.round(10*scale));
      const x=hero.x+Math.cos(angle)*19*scale;
      const y=hero.y-(17+3*Math.sin(2*angle+time)-8*depth)*scale;
      ctx.drawImage(art.fly,16*(Math.floor(time*8+i)%4),0,16,16,Math.round(x-size/2),Math.round(y-size/2),size,size);
    }
  };
  renderFlies(false);
  ctx.drawImage(sprites,frame*48,hero.direction*64,48,64,Math.round(hero.x-w/2),Math.round(hero.y-h+6*scale),w,h);
  renderFlies(true);
}

function fire(time) {
  for(const x of [155,325]){
    const pulse=(1+Math.sin(time*7+x)*.5+Math.sin(time*13+x)*.3);
    const glow=ctx.createRadialGradient(x,151,1,x,151,17);
    glow.addColorStop(0,"rgba(255,171,51,"+(.22+pulse*.06)+")");
    glow.addColorStop(1,"rgba(255,140,36,0)");
    ctx.fillStyle=glow;ctx.fillRect(x-17,134,34,34);
    ctx.drawImage(art.brazier,x-12,142,24,32);
    for(let i=0;i<3;i++){
      const life=(time*.65+x+i/3)%1;
      ctx.fillStyle="rgba(255,210,99,"+(1-life)+")";
      ctx.fillRect(Math.round(x+Math.sin(time*2+i*2+x)*3),Math.round(151-life*14),1,1);
    }
  }
}

function frame(ms){
  const time=ms/1000, dt=Math.min(.05,time-previousTime);
  previousTime=time;
  const moving=move(dt);
  ctx.drawImage(art.hall,0,0,480,270);
  for(const x of [97,359]) ctx.drawImage(art.banner,x,0,24,64);
  if(hero.y<174){keeper(time,moving);fire(time)}
  else{fire(time);keeper(time,moving)}
  requestAnimationFrame(frame);
}

const sources={hall:"hall.png",banner:"banner.png",brazier:"brazier.png",idle:spritePath+"lantern_keeper_v2_3q_idle.png",walk:spritePath+"lantern_keeper_v2_3q_walk.png",fly:spritePath+"golden_firefly_v2.png"};
Promise.all(Object.entries(sources).map(async ([name,src])=>{
  const image=new Image();
  image.src=src;
  await image.decode();
  art[name]=image;
})).then(()=>{
  ctx.imageSmoothingEnabled=false;
  controls.textContent="Di chuyển bằng WASD, phím mũi tên hoặc chạm vào thảm.";
  requestAnimationFrame(frame);
}).catch(()=>{controls.textContent="Tải hình đại sảnh thất bại. Hãy tải lại trang."});
