"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const assert=require("node:assert/strict");
const code=["config","floor","swarm","elites","enemies","tactics"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
vm.runInNewContext(code+`
let room=2,wave=0,runNight=false,warning=0,time=0,shots=[],hazards=[],flies=[],mode="play",groundPaths,golemPaths;
let p={x:480,y:320,vx:0,vy:0,safe:1};
floor=makeFloor(73,1,19);
buildPaths();
let enemies=spawn([[240,320,"slug"],[239,321,"slug"],[238,322,"slug"],[237,323,"shooter"]]);
planEnemyTactics();
assert.equal(enemies.filter(e=>tacticalGoal(e)===p).length,1);
assert.notEqual(enemies[1].slot,enemies[2].slot);
assert(dist(enemies[3].flank,p)>200);
assert(allowEnemyAttack(enemies[0]));
assert(!allowEnemyAttack(enemies[1]));
time=1;
const boss=createFoe([740,320,"boss"],0,0);
boss.phase="dash";enemies.push(boss);
assert(!allowEnemyAttack(enemies[3]));
boss.phase="orbit";
assert(allowEnemyAttack(enemies[3]));
// Đóm bay ra đi thẳng tới mục tiêu. Quái né ngang mà không tắt va chạm.
const e=createFoe([394,320,"wolf"],0,0);
enemies=[e];time=2;
const f={x:310,y:320,dx:1,dy:0,hits:new Set(),left:181,state:"back"};
flies=[f];planEnemyTactics();
assert(!stepEnemyTactics(e,.01));
f.state="out";time+=.1;planEnemyTactics();
for(let n=0;n<20;n++){stepEnemyTactics(e,1/120);time+=1/120}
assert(Math.abs(e.y-320)>20);
assert.equal(e.x,394);
assert(e.evadeReady>time);
const y=e.y;
time+=.6;f.y=y;planEnemyTactics();
assert(!stepEnemyTactics(e,.01));
e.state="warn";time+=6;planEnemyTactics();
assert(!stepEnemyTactics(e,.01));
assert.equal(e.y,y);
// Đánh thử ở tất cả mùa, cả khi nhân vật nép sát tường.
let turns=0,starts=0;
for(let i=1;i<=20;i++){
  const season=Math.ceil(i/5);
  floor=makeFloor(412+i,season,i);
  room=i%5===0?floor.exit+1:2;
  const cell=cellOf(room);
  buildPaths();warning=0;flies=[];shots=[];hazards=[];
  p.x=480;p.y=320;
  enemies=spawn(wavePositions(cell,cell.waves[0],0,p));
  let attacks=0;
  for(let tick=0;tick<450;tick++){
    const dt=1/60;time+=dt;
    if(tick===340){p.x=31;p.y=320}
    tickEliteTraits(dt);planEnemyTactics();
    for(const foe of enemies){
      if(foe.type==="boss")bossStep(foe,dt);
      else if(!stepEnemyTactics(foe,dt))enemyStep(foe,dt);
      assert(Number.isFinite(foe.x+foe.y+foe.timer));
      assert(foe.x>=C.wall+foe.r-1e-6&&foe.x<=C.width-C.wall-foe.r+1e-6);
      assert(foe.y>=C.wall+foe.r-1e-6&&foe.y<=C.height-C.wall-foe.r+1e-6);
      for(const [l,t,r,b] of pathsFor(foe).boxes){
        assert(!(foe.x>l+.001&&foe.x<r-.001&&foe.y>t+.001&&foe.y<b-.001),"pillar "+foe.type);
      }
      turns++;
    }
    if(enemySquad.attackAt>time&&enemySquad.attackAt!==starts){attacks++;starts=enemySquad.attackAt}
  }
  assert(attacks>1);
  assert(shots.every(s=>s.damage>=1&&s.damage<=3));
}
console.log({turns});
`,{assert,console});
