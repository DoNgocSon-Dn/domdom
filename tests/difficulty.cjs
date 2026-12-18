"use strict";
// Chạy bằng node tests/difficulty.cjs. Tắt chí mạng để kiểm tra đúng ngưỡng chuyển pha.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=["config","floor","elites","enemies"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const game=vm.createContext({
  p:{x:480,y:320},wave:0,time:0,coinDrops:[],manaOrbs:[],dmgPopups:[],hazards:[],
  bossHit:false,shots:[],enemies:[],moonDamage:x=>x,syncSkBars(){},
  earnCoins:n=>game.paid+=n,finish:win=>{game.finished=win}
});
const {C,dist}=vm.runInContext(src+"\nMath.random=()=>.99;({C,dist})",game);
function setup(stage,biome=1,night=false){
  game.floor=game.makeFloor(132,biome,stage);
  game.runNight=night;
  game.room=2;
  game.paid=game.time=0;
  game.coinDrops=[];game.manaOrbs=[];game.shots=[];game.enemies=[];
}
function foe(elite,traits=elite?[elite]:[]){
  return game.createFoe([250,320,"slug"],0,0,{elite,traits});
}
const seen=new Set();
let battles=0;
for(const night of [false,true])for(let biome=1;biome<=4;biome++){
  let lastCount=0;
  for(let stage=1;stage<=20;stage++){
    setup(stage,biome,night);
    const zone=Math.floor((stage-1)/5),normal=foe(null);
    const expected=[5,7,9,11.5][zone]*(night?1.1:1);
    assert(Math.abs(normal.maxHp-expected)<1e-6);
    const cell=game.cellOf(game.room);
    const pack=cell.waves[0];
    assert(pack.length>=lastCount);
    lastCount=pack.length;
    const formation=game.wavePositions(cell,pack,0,game.p);
    const wave=game.spawn(formation),elites=wave.filter(e=>e.elite);
    assert.equal(wave.length,pack.length);
    assert.equal(elites.length,1+zone);
    assert.equal(new Set(elites.map(e=>e.elite)).size,elites.length);
    assert.deepEqual(game.spawn(formation),wave);
    for(const e of elites){
      seen.add(e.elite);
      assert.equal(new Set(e.traits).size,e.elite==="mutant"?2:1);
      assert(!e.traits.includes("mutant"));
      assert(e.r>(C[e.type]?.radius??C.enemyRadius));
    }
    if(stage%5)continue;
    battles++;
    game.room=game.floor.exit+1;
    const arena=game.cellOf(game.room);
    const army=game.enemies=game.spawn(game.wavePositions(arena,arena.waves[0],0,game.p));
    const boss=army.find(e=>e.type==="boss"),guards=army.length;
    assert.equal(guards-1,6+2*zone);
    assert.equal(boss.bossKind,C.bossKinds[biome]);
    assert.equal(boss.elite,null);
    assert.equal(boss.maxHp,Math.round([150,250,400,600][zone]*(night?1.1:1)));
    game.damageEnemy(boss,boss.maxHp/2-1);
    assert(!game.bossEnraged(boss)&&army.length===guards);
    game.damageEnemy(boss,1);
    assert(game.bossEnraged(boss)&&boss.summoned);
    assert.equal(army.length,guards+5+zone);
    for(const e of army.slice(guards)){
      assert(e.spawnWarning>0&&dist(e,game.p)>=C.door.clearance);
      assert(army.every(o=>o===e||dist(o,e)>=o.r+e.r));
    }
    assert(game.shots.length>0&&game.shots.every(s=>s.damage===game.enemyPower(boss)));
    const n=game.shots.length;
    game.damageEnemy(boss,1);
    assert.equal(game.shots.length,n);
    assert.equal(army.length,guards+5+zone);
    game.damageEnemy(boss,999);game.damageEnemy(boss,999);
    assert.equal(game.paid,45);
    assert(arena.bossDown&&!arena.cleared);
  }
}
assert.deepEqual(seen,new Set(["armor","split","rage","regen","mutant","leader"]));
setup(5);
const normal=foe(null),rage=foe("rage"),armor=foe("armor"),regen=foe("regen");
assert(rage.speedScale>normal.speedScale&&game.enemyPower(rage)>game.enemyPower(normal));
game.damageEnemy(armor,armor.maxArmor-1);
assert.equal(armor.hp,armor.maxHp);
assert.equal(armor.armor,1);
game.damageEnemy(armor,2);
assert.equal(armor.hp,armor.maxHp-1);
assert.equal(armor.armor,0);
game.enemies=[regen];
game.damageEnemy(regen,2);game.time=2;game.tickEliteTraits(.1);
assert.equal(regen.hp,regen.maxHp-2);
game.time=3;game.tickEliteTraits(.1);
assert(regen.hp>regen.maxHp-2);
game.tickEliteTraits(100);assert.equal(regen.hp,regen.maxHp);
const leader=foe("leader");
game.enemies=[leader,normal];
game.tickEliteTraits(.1);
assert.equal(normal.leader,leader);
assert(normal.speedScale>normal.baseSpeed&&game.enemyPower(normal)>normal.damage);
leader.hp=0;game.tickEliteTraits(.1);
assert.equal(normal.leader,null);
assert.equal(normal.speedScale,normal.baseSpeed);
for(const mutant of [false,true]){
  setup(20);
  const parent=mutant?foe("mutant",["split","rage"]):foe("split");
  game.enemies=[parent];
  game.damageEnemy(parent,999);game.damageEnemy(parent,999);
  assert.equal(game.enemies.length,3);
  for(const child of game.enemies.slice(1)){
    assert(child.isClone&&!child.elite&&child.spawnWarning>0);
    assert(dist(child,game.p)>=C.door.clearance);
    game.damageEnemy(child,999);
    assert.equal(child.hp,child.maxHp);
    child.spawnWarning=0;game.damageEnemy(child,999);
  }
  assert.equal(game.enemies.length,3);
  assert.equal(game.coinDrops.length,1);
  assert.equal(game.coinDrops[0].value,mutant?8:5);
  assert.equal(game.manaOrbs.length,1);
  assert.equal(game.manaOrbs[0].value,C.mana.big);
}
Object.assign(game.p,{safe:0,armor:1,hp:3});
game.hurt(3);assert.equal(game.p.armor,0);assert.equal(game.p.hp,1);
game.hurt(3);assert.equal(game.p.hp,1);
game.p.safe=0;game.hurt(3);assert.equal(game.p.hp,0);assert.equal(game.finished,false);
console.log({eliteTypes:seen.size,bossBattles:battles});
