"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=["config","floor","boss-variants","elites","swarm","enemies"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const g=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
const game=vm.createContext({
  document:{createElement:()=>({getContext:()=>g})},
  room:1,wave:0,mode:"play",runNight:false,bossHit:false,time:0,syncSkBars(){},dmgPopups:[],
  p:{x:480,y:320,safe:0,hp:99,armor:0}
});
const {C,bossVariants:v}=vm.runInContext(src+"\n;({C,bossVariants})",game);
const variants=new Set(),attacks=new Set(),models=new Set();
assert.equal(v.model("slug"),null);
let fights=0;
for(let biome=1;biome<=4;biome++){
  const names=v.names(biome);
  assert.equal(new Set(names).size,3);
  const choices=new Set();
  for(let seed=0;seed<9;seed++){
    const f=game.makeFloor(seed,biome,biome*5);
    choices.add(v.pick(f));assert.equal(v.pick(f),v.pick({...f}));
  }
  assert.equal(choices.size,3);
  for(let i=0;i<3;i++){
    const f=game.floor=game.makeFloor(17,biome,biome*5);
    f.bossIndex=i;
    game.room=f.exit+1;
    const e=game.createFoe([360,320,"boss"],0,0);
    assert.equal(e.bossKind,C.bossKinds[biome]);
    assert.equal(names[i],v.titles[e.variant||e.bossKind]);
    if(!i){assert.equal(e.variant,null);continue}
    variants.add(e.variant);
    const model=v.model(e.variant);
    assert(model.parts.length>=2);
    for(const part of model.parts)for(const [x,y,z,w,h,d,col] of part.boxes){
      assert(Number.isFinite(x+y+z+w+h+d)&&Math.min(w,h,d)>0);
      assert(/^#[0-9a-f]{6}$/i.test(col));
    }
    models.add(JSON.stringify(model.parts));
    v.canvas(g,e);
    for(const phase of [1,2]){
      game.shots=[];game.hazards=[{frog:true}];
      Object.assign(game.p,{hp:99,safe:0});
      Object.assign(e,{timer:0,nextSpecial:true,phase:"orbit",hp:e.maxHp/phase});
      game.bossStep(e,1/120);assert.equal(e.phase,"special");
      const telegraphs=game.hazards.filter(h=>!h.frog);
      assert(telegraphs.length>=2);
      for(const h of telegraphs){
        assert(!h.active&&h.warn>.5);
        assert(Number.isFinite(h.x+h.y+h.a+h.r+h.w+h.len+h.warn));
      }
      attacks.add(JSON.stringify(telegraphs.map(({kind,r,w,len,warn})=>[kind,r,w,len,warn])));
      v.telegraph(g);
      for(let k=0;k<360&&e.phase==="special";k++){
        game.time+=1/120;game.bossStep(e,1/120);
        if(k<59)assert.equal(game.p.hp,99);
      }
      assert.equal(e.phase,"orbit");assert(game.p.hp<99,e.variant);
      assert.equal(game.hazards.length,1);assert(game.hazards[0].frog);
      assert(game.shots.every(s=>Number.isFinite(s.x+s.y+s.dx+s.dy+s.speed)&&s.damage===game.enemyPower(e)));
      fights++;
    }
  }
}
assert.equal(variants.size,8);assert.equal(models.size,8);assert.equal(attacks.size,16);
console.log({variants:variants.size,models:models.size,phases:fights});
