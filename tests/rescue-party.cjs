"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const assert=require("node:assert/strict");
const scripts=["config","floor","arena","swarm","enemies","hero-skills","rescue-party"]
  .map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
vm.runInNewContext(scripts+`
let room=1,mode="play",time=0,p={x:480,y:320},warning=0,doorOpen=false,selectedHero="den";
let shots=[],hazards=[],enemies=[],reward,groundPaths,golemPaths,freeze=0,flash=0,dmgPopups=[];
C.hearts=3;floor={number:1,stage:1,biome:1,entry:0,cells:[{id:0,type:"fight",arena:[],pillars:[]}]};
function enemyPower(){return 1}
function drawMinimap(){}
function updateHeroPrompt(){}
function moonDamage(){throw Error("Player skill triggered by support")}
arena.enter(1);buildPaths();
const R=rescueParty,seen=new Set();
let rolls=0;
for(let seed=0;seed<10000;seed++){
  floor.seed=seed;R.enter(true);
  const a=R.guest();if(!a)continue;
  rolls++;assert.notEqual(a.id,selectedHero);
  assert.equal(R.recruit(),false);
}
assert(rolls>2200&&rolls<2800);
for(const hero of ["den","suong"]){
  selectedHero=hero;
  for(let seed=0;seed<2000;seed++){
    floor.seed=seed;floor.cells[0].cleared=false;R.enter(true);
    const a=R.guest();if(!a||seen.has(a.id))continue;
    seen.add(a.id);p.x=a.x;p.y=a.y;
    if(R.encounter.locked)assert.equal(R.recruit(),false);
    floor.cells[0].cleared=true;assert(R.recruit());assert(!R.recruit());
    assert(a.max<C.hearts);assert.equal(R.team.length,1);
    R.enter(false);assert.equal(R.guest(),null);
    a.x=p.x=445;a.y=p.y=320;
    const e={x:520,y:320,hp:100,r:12,armor:0,traits:[]};enemies=[e];
    time+=2;R.tick(.016);assert.equal(R.effects[0].kind,a.skill.kind);
    for(let i=0;i<110;i++){time+=.02;R.tick(.02)}
    assert(e.hp<100&&e.hp>90);
  }
}
assert.equal(seen.size,12);
floor.seed=41;floor.cells[0].cleared=true;R.enter(true);Object.assign(p,{x:R.guest().x,y:R.guest().y});assert(R.recruit());
const a=R.team[0];a.x=440;a.y=320;time+=10;enemies=[];
shots=[{x:390,y:320,dx:1,dy:0,speed:220}];R.tick(.016);
assert(a.dash>time);assert(!R.shot({...a,damage:1}));
shots=[];time+=2;R.shot({...a,damage:1});const hp=a.hp;
assert.equal(hp,a.max-1);

floor={...floor,number:2};R.enter(false);assert.equal(a.hp,hp);
time+=2;R.shot({...a,damage:10});R.tick(.016);assert.equal(R.team.length,0);
room=0;R.enter(true);assert.equal(R.encounter,null);
`,{assert});
console.log("Rescue: encounter rate, 12 kits, cage, dodge, damage, HP and cleanup OK");
