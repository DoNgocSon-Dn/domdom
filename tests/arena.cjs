"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const assert=require("node:assert/strict");
const scripts=["config","floor","arena","swarm","elites","enemies"].map(f=>
  fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const motion={matches:false};
vm.runInNewContext(scripts+`
let room=0,wave=0,warning=0,mode="play",doorOpen=false,freeze=0,flash=0,time=0;
let groundPaths,golemPaths,rooms=0,enemies=[],bossHit=false,hazards=[],coinDrops=[],manaOrbs=[],dmgPopups=[];
let p={x:480,y:320,safe:0,armor:5,hp:3};
function syncSkBars(){}
function moonDamage(d){return d}
for(let seed=0;seed<200;seed++){
  floor=seed>=160?makeFloor(seed,1,1+seed%20,true,true):makeFloor(seed,1+seed%4,1+Math.floor(seed/4)%20,seed>=80);
  for(const c of floor.cells){
    room=c.id+1;arena.enter(room);
    if(c.type!=="fight"&&c.type!=="exit"){
      assert.equal(arena.solids().length,c.pillars.length);
      continue;
    }
    rooms++;
    assert(c.arena.some(o=>o.kind==="barrel"));
    assert(c.arena.some(o=>o.kind==="wall"));
    assert(c.arena.some(o=>o.kind==="spikes"||o.kind==="lava"));
    assert.equal(arena.solids().length,c.pillars.length+2);
    for(const o of c.arena){
      assert(Math.abs(o.x-C.width/2)>=o.w/2+64&&Math.abs(o.y-C.height/2)>=o.h/2+64);
      if(!o.box)continue;
      for(const [x,y] of c.sectors.flat()){
        assert(Math.abs(x-o.x)>=o.w/2+25||Math.abs(y-o.y)>=o.h/2+25);
      }
    }
  }
}
// Tường cản bước đi và đường đạn. Mỗi lượt đóm bay qua chỉ trúng một lần.
floor=makeFloor(82,1,7,true);room=2;arena.enter(room);buildPaths();
const c=cellOf(room),wall=c.arena.find(o=>o.kind==="wall"),barrel=c.arena.find(o=>o.kind==="barrel");
const solidCount=c.pillars.length+2;
function probe(){
  const a={x:wall.x-wall.w/2-30,y:wall.y,dx:1,dy:0};
  const flight=flightLength(a,4);move(a,40,0,4);
  return [flight,a.x];
}
function strike(o){
  const f={x:o.x+12,y:o.y,hits:new Set()};
  for(let i=0;i<2;i++)arena.fly(f,o.x-12,o.y);
}
const [flight,x]=probe();
assert.equal(flight,26);assert.equal(x,wall.x-wall.w/2-4);
strike(wall);assert.equal(wall.hp,2);
strike(wall);strike(wall);
assert.equal(groundPaths.boxes.length,solidCount-1);
assert(probe()[0]>26&&probe()[1]>x);
// Thùng nổ chậm, ảnh hưởng cả người chơi và quái.
function tick(dt){time+=dt;arena.tick(dt)}
p.x=barrel.x+35;p.y=barrel.y;
const enemy={x:barrel.x-26,y:barrel.y,r:13,hp:30,armor:0,traits:[]};
enemies=[enemy];
strike(barrel);tick(.4);assert.equal(p.armor,5);assert.equal(enemy.hp,30);
tick(.41);assert.equal(p.armor,4);assert(enemy.hp<30);assert.equal(arena.solids().length,c.pillars.length);
arena.enter(room);assert.equal(arena.solids().length,c.pillars.length);
for(const trap of c.arena.filter(o=>!o.box)){
  p.x=trap.x;p.y=trap.y;p.safe=0;
  trap.phase="idle";trap.left=.01;
  const armor=p.armor;
  tick(.02);assert.equal(trap.phase,"warn");tick(.88);assert.equal(p.armor,armor);
  tick(.13);assert.equal(p.armor,armor-1);
  p.safe=0;tick(.1);assert.equal(p.armor,armor-1);
  doorOpen=true;tick(.1);assert.equal(trap.phase,"idle");doorOpen=false;
}
motion.matches=true;freeze=flash=0;time+=1;arena.hit(enemy,true);
assert.equal(flash+freeze,0);
motion.matches=false;time+=1;arena.hit(enemy,true);assert(freeze>0&&flash>0);
const pause=freeze;arena.hit({...enemy,hp:0,type:"boss"},true);assert(freeze>pause);
room=0;arena.enter(room);assert.equal(arena.solids().length,0);
console.log({arenaRooms:rooms,destruction:true,hazards:true,reducedMotion:true});
`,{assert,console,motion,matchMedia:()=>motion});
