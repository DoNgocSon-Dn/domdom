"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8");
const sandbox={assert,document:{createElement:()=>({getContext:()=>({fillRect(){}})})}};
vm.runInNewContext(["config","relics","relic-combat"].map(read).join("\n")+`
let room=1,warning=0,mode="play",time=0;
let mana=0,charges=0;
function setMana(value){charges++;mana=value}
const p={x:400,y:300,armor:1,maxArmor:5,hp:1},flies=Array(6).fill(p);
let enemies=[];
const targets=()=>enemies.filter(e=>e.hp>0);
const nearestTarget=(x,y,r)=>targets().find(e=>dist(e,{x,y})<r);
function damageEnemy(e,d){e.hp-=d}
function move(e,x,y){e.x+=x;e.y+=y}
assert.equal(relics.length,24);
assert.equal(new Set(relics.map(i=>i.id)).size,24);
assert.equal(new Set(relics.map(i=>i.manaCost)).size,24);
assert.equal(new Set(Object.values(relicMarks)).size,24);
for(const item of relics){
  const cost=item.manaCost;
  assert(Number.isInteger(cost)&&cost>0&&cost<=C.mana.max,item.id);
  relicCombat.reset();time=0;charges=0;
  const blocked=()=>{
    const state=()=>[mana,charges,item.ready,relicCombat.effects.length];
    const before=state();
    relicCombat.cast(item);
    assert.deepEqual(state(),before,item.id);
  };
  mana=C.mana.max;
  enemies=[];blocked();
  enemies=[[470,300],[520,310],[430,355],[480,250]].map(([x,y])=>({x,y,hp:100,r:12,slow:0,stun:0}));
  warning=.5;blocked();warning=0;
  mana=0;blocked();
  mana=cost-1;blocked();
  mana=C.mana.max;
  relicCombat.cast(item);assert.equal(item.ready,item.cd);
  assert.equal(mana,C.mana.max-cost,item.id);
  assert.equal(charges,1,item.id);
  time=.01;blocked();
  const kinds=new Set();
  for(let n=0;n<300;n++){
    time+=1/60;relicCombat.tick(1/60);
    for(const fx of relicCombat.effects)kinds.add(fx.kind);
  }
  assert(kinds.size>=2,item.id);
  assert(enemies.some(e=>e.hp<100),item.id);
  assert(enemies.every(e=>Number.isFinite(e.hp+e.x+e.y)),item.id);
  assert.equal(relicCombat.effects.length,0);
  assert.equal(mana,C.mana.max-cost,item.id);
  assert.equal(charges,1,item.id);
  if(item.id==="heal")assert.equal(p.armor,2);
  if(item.id==="bolt")assert(enemies.every(e=>e.hp===98));
  mana=cost;
  relicCombat.cast(item);
  assert.equal(mana,0,item.id);
  assert.equal(charges,2,item.id);
  relicCombat.clear();
  const hp=enemies.map(e=>e.hp);
  for(let n=0;n<300;n++){time+=1/60;relicCombat.tick(1/60)}
  assert.deepEqual(enemies.map(e=>e.hp),hp,item.id);
  blocked();
}
`,sandbox);
console.log("24 relics OK");
