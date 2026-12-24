"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=name=>fs.readFileSync(require.resolve("../js/"+name+".js"),"utf8");
const g=new Proxy({},{get:(o,k)=>o[k]??(()=>{})}),beats=[];
const revs=[];
const game=vm.createContext({
  riderRev:duration=>revs.push(duration),
  document:{createElement:()=>({getContext:()=>g})},room:1,wave:0,mode:"play",runNight:false,
  bossHit:false,time:0,syncSkBars(){},dmgPopups:[],exhaustPop:()=>beats.push(1),
  p:{x:480,y:400,safe:0,hp:99,armor:0},tacticalGoal:()=>game.p,allowEnemyAttack:()=>true,
  groundPaths:null,golemPaths:null,doorOpen:false,moonDamage:n=>n,coinDrops:[],manaOrbs:[],earnCoins(){}
});
const {C,v,t}=vm.runInContext(["config","floor","expedition","tet-foes","boss-variants","elite-view","elites","swarm","enemies"]
  .map(source).join("\n")+"\n;({C,v:bossVariants,t:tetFoes})",game);
for(const type of [...C.tetFoes,"boss"]){
  const model=t.model(type);
  assert(model.parts.length>=2);
  for(const part of model.parts)for(const sh of part.shapes){
    assert([...sh.p,...sh.s,...sh.r].every(Number.isFinite));
    assert(sh.s.every(d=>d>0));
  }
  t.canvas(g,{x:0,y:0,type});
}
for(const stage of [1,4,5,9,14,19,20]){
  const f=game.floor=game.makeFloor(873,1,stage,true,true);
  assert.equal(f.boss,f.exit);assert.equal(f.cells[f.boss].motif,"drum");
  for(const cell of f.cells)if(cell.type==="fight")for(const wave of cell.waves){
    assert.deepEqual(new Set(wave),new Set(C.tetFoes));
    assert.equal(wave.filter(x=>x==="golem").length,1);
  }
  game.room=f.exit+1;
  game.buildPaths();
  const create=type=>game.createFoe([480,280,type],0,0);
  for(const angry of [false,true]){
    const e=create("boss");
    assert.equal(e.variant,"tetRider");
    assert.equal(e.maxHp,C.boss.healthByZone[Math.floor((stage-1)/5)]*(stage%5?.76:1.08));
    game.shots=[];game.hazards=[];beats.length=0;revs.length=0;
    Object.assign(game.p,{hp:99,safe:0});
    e.timer=0;if(angry)e.hp=e.maxHp*.45;
    game.bossStep(e,1/120);
    assert.equal(e.phase,"special");
    assert(game.hazards.every(h=>h.warn>.5&&h.exhaust&&h.kind==="cone"));
    const locked=e.drift.angle;
    v.telegraph(g);
    for(let k=0;k<360&&e.phase==="special";k++){
      game.bossStep(e,1/120);
      if(k<59)assert.equal(game.p.hp,99);
    }
    assert(game.p.hp<99);assert.equal(game.hazards.length,0);
    assert.equal(beats.length,angry?5:3);
    assert.equal(game.shots.length,angry?15:9);
    for(let j=0;j<beats.length;j++){
      const a=game.shots[3*j+1],d=t.drift(locked,angry);
      d.elapsed=d.delay+d.gap*j;
      assert(Math.abs(a.dx-Math.cos(t.exhaustAngle(d)))<1e-6);
    }
    assert.equal(revs.shift(),angry?.68:.8);
    assert.equal(e.phase,"warn");assert.equal(e.nextSpecial,true);
    const bike={parts:t.model("boss").parts.map(({anim})=>({userData:{anim},scale:{},rotation:{}})),
      userData:{ph:1,spd:28},rotation:{},position:{y:0}};
    let wheelie=false;
    for(let i=0;i<960&&e.phase!=="stun";i++){
      game.bossStep(e,1/120);bike.position.y=0;t.animate(bike,e,1/120);
      assert(Object.values(bike.rotation).every(v=>typeof v==="string"||Number.isFinite(v)));
      if(e.phase==="warn"&&bike.rotation.z>.2)wheelie=true;
      if(e.phase==="dash"){
        assert(Math.abs(Math.cos(bike.rotation.y)-e.dx)<.025);
        assert(Math.abs(-Math.sin(bike.rotation.y)-e.dy)<.025);
      }
    }
    assert(wheelie);assert.equal(e.phase,"stun");
    assert.equal(revs.length,angry?(stage>=15?3:2):1);
  }
  const bull=create("slug"),light=create("shooter");
  game.p.vx=150;bull.timer=light.timer=0;
  game.enemyStep(bull,.01);game.enemyStep(light,.01);
  assert.equal(bull.left,138);assert(light.lock.x>game.p.x);
  game.p.vx=0;game.shots=[];
  for(let i=0;i<130;i++)game.enemyStep(light,1/120);
  assert([3,5].includes(game.shots.length));assert(game.shots.every(s=>Number.isFinite(s.dx+s.dy)));
  const boss=create("boss");
  game.enemies=[boss];game.shots=[];
  game.damageEnemy(boss,boss.hp*.52);
  assert(boss.summoned&&boss.hp>0);
  assert(game.enemies.slice(1).every(e=>C.tetFoes.includes(e.type)&&e.spawnWarning));
  assert(game.enemies.length>1);
}
function ram(y){
  const rider=game.createFoe([340,y,"boss"],0,0);
  Object.assign(rider,{phase:"dash",dx:1,dy:0,dashChain:2});
  for(let i=0;i<240&&rider.phase==="dash";i++){
    game.time+=1/120;
    game.bossStep(rider,1/120);
  }
  return rider;
}
const fallen=ram(170);
assert(fallen.fall);
assert.equal(fallen.dashChain,0);
assert(fallen.tracks.length>5);
for(let i=0;i<300&&fallen.fall;i++)game.bossStep(fallen,1/120);
assert.equal(fallen.phase,"orbit");
const bounced=ram(320);
assert(!bounced.fall);
assert.equal(bounced.phase,"warn");
const arts=vm.runInContext("tetArts",game);
const unit=type=>game.createFoe([340,320,type],0,0);
const lantern=unit("shooter"),cake=unit("beetle"),drum=unit("golem"),bird=unit("bat"),bull=unit("slug");
Object.assign(lantern,{phase:"burst",lock:{x:495,y:320,a:0}});
arts.after(lantern,"warn");
assert.equal(lantern.fuses.length,3);
assert(lantern.fuses.every((f,i,all)=>!i||f.delay>all[i-1].delay&&f.x>all[i-1].x));
game.enemies=[drum,bull,lantern,bounced];
lantern.x=600;drum.phase="slam";
arts.after(drum,"warn");
assert(bull.beat>1);assert(!lantern.beat&&!bounced.beat);
Object.assign(game.p,{x:350,y:320,safe:0,webUntil:0});
cake.state="stun";
arts.after(cake,"roll",339,320);
arts.tick(cake,.31);assert.equal(game.p.webUntil,0);
arts.tick(cake,.02);assert(game.p.webUntil>game.time);
Object.assign(bull,{state:"lunge",dx:1,dy:0});
arts.after(bull,"lunge",315,320);
assert.equal(bull.fuses[0].kind,"crack");
assert(game.p.x>350);
bird.phase="dive";
arts.after(bird,"dive",280,320);
assert.equal(bird.fuses[0].kind,"feather");
for(const e of [bird,bull,cake,lantern,drum]){
  let lines=0;
  arts.draw(e,(...args)=>{lines++;assert(args.slice(0,7).every(Number.isFinite))});
  assert(lines>0);arts.tick(e,3);assert(!e.fuses?.length);
}
console.log("Hoi Xuan: six models, fourteen boss phases, flares, aiming and reinforcements OK");
