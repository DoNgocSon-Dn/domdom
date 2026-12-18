"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8");
vm.runInNewContext(["config","blessings"].map(src).join("\n")+ `
const b=blessings, p={x:200,y:220,hp:3,armor:4,maxArmor:5,safe:0,dashAt:-Infinity,dashCd:1};
let time=0,room=1,warning=0,mode="play",mana=0,coins=0,skillCd=10;
const flies=Array.from({length:6},()=>({...p,state:"orbit"}));
let shots=[],manaOrbs=[],coinDrops=[];
const enemy=x=>({x,y:220,hp:100,maxHp:100,slow:0,stun:0});
const a=enemy(250),c=enemy(280),enemies=[a,c];
const targets=()=>enemies.filter(e=>e.hp>0&&!e.spawnWarning);
function setMana(v){mana=clamp(v,0,C.mana.max)}
function earnCoins(n){coins+=n}
function syncSkBars(){}
function updateSkillHud(){}
function damageEnemy(e,d){e.hp-=d*b.power(e,false);b.hit(e,false)}
function tick(dt=1/60){time+=dt;b.tick(dt)}
assert.equal(b.items.length,60);
assert.equal(new Set(b.items.map(i=>i.id)).size,60);
assert.equal(b.families.length,12);
for(const f of b.families){
  b.reset();
  assert.equal(f.rows.length,5);
  assert.equal(b.awakened(f.key),false);
  for(const [idx,[id]] of f.rows.entries()){
    assert(b.grant(id));
    assert.equal(b.grant(id),false);
    assert.equal(b.awakened(f.key),idx>=2);
    assert(b.roll().every(i=>!b.owned().includes(i)));
  }
}
b.reset();
for(let k=0;k<60;k++){
  const choices=b.roll();
  assert.equal(choices.length,Math.min(60-k,3));
  assert.equal(new Set(choices.map(i=>i.id)).size,choices.length);
  assert(b.grant(choices[0].id));
}
assert.equal(b.grantRandom(),null);
assert(b.families.every(f=>b.awakened(f.key)));
b.reset();
b.grant("burn");
damageEnemy(a,1);tick(.701);assert.equal(a.hp,98);
tick(.701);assert.equal(a.hp,97);
b.grant("kiln");b.grant("torch");damageEnemy(a,1);
tick(.701);tick(.701);assert.equal(c.hp,98);
b.reset();b.grant("drain");p.hp=2;
for(let k=0;k<9;k++)b.hit({hp:0},false);
b.enter();assert.equal(p.hp,2);
b.hit({hp:0},false);assert.equal(p.hp,3);
b.grant("phoenix");p.hp=0;b.hurt(0);
assert.equal(p.hp,2);assert.equal(p.safe,2);
p.hp=0;b.hurt(0);assert.equal(p.hp,0);
b.reset();p.hp=3;b.grant("spring");tick(1);assert.equal(mana,2);
b.grant("refund");b.cast();assert.equal(mana,7);
b.grant("magnet");tick();assert.equal(mana,27);
b.reset();b.grant("burst");p.armor=0;
b.hurt(1);b.enter();const saved=a.hp;tick();assert.equal(a.hp,saved);
b.hurt(1);tick();assert.equal(a.hp,saved-4);
b.reset();b.grant("arc");c.hp=100;
for(let i=0;i<5;i++)damageEnemy(a,1);
tick();assert.equal(c.hp,99);
b.reset();b.grant("split");Math.random=()=>0;damageEnemy(a,1);
const prior=a.hp;for(let i=0;i<60;i++)tick();assert.equal(a.hp,prior-1);
for(const item of b.items)b.grant(item.id);
for(let i=0;i<1800;i++){
  if(i%11===0)damageEnemy(a,1);
  if(i%31===0)b.hit(c,true);
  if(i%93===0)b.cast();
  if(i%137===0)b.hurt(1);
  if(i%41===0)p.dashAt=time;
  if(i%82===0)p.perfectDashAt=time;
  if(i%53===0)shots.push({...p});
  if(a.hp<=0)a.hp=100;
  if(c.hp<=0)c.hp=100;
  tick();assert(Number.isFinite(a.hp+c.hp+mana+p.armor+p.hp+coins));
}
b.reset();assert.equal(b.power(a,true),1);
assert.equal(b.owned().length,0);
`,{assert});
console.log("60 blessings, 12 resonances, 1800 combat ticks OK");
