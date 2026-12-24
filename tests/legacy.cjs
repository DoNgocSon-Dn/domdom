"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8");
const old={coins:4000,inventory:{ore:15,herb:4,fish:6},upgrades:{mana:2,hp:1,flies:1},equipment:{weapon:"spear"},weapons:["standard","spear"],hero:"cung",
  quest:{stage:2,ready:true,biomes:[1,3]},pet:"owl",best:23,plants:[1234,0,0,0,0,0],herbPlots:4,fishAt:1200};
let value=JSON.stringify(old);
const localStorage={
  getItem(k){assert.equal(k,"hdd_save");return value},
  setItem(k,v){assert.equal(k,"hdd_save");value=v}
};
vm.runInNewContext([`
const hubState={},room=0,p={x:0,y:0,armor:6,maxArmor:6};
let selectedHero,skill,actions,coins=0,spentCoins=0;
function syncSkBars(){}
function updateSkillHud(){}
const document={getElementById:()=>({children:Array.from({length:8},()=>({style:{}}))})};
`,...["config","legacy","systems"].map(src),`
panel=(_title,_desc,rows)=>{actions=rows};
const select=i=>actions[i][1]();
assert.equal(legacy.armorBonus(),0);
assert.equal(legacy.herbTime(),90000);
assert.equal(legacy.coinRange(),0);
assert.equal(legacy.tint(),null);
assert.equal(selectedHero,"cung");
const before=JSON.stringify(C.heroes);
const sanitized=legacy.normalize({castle:{garden:999,keep:-5,vault:0.4},skills:["den","den","ghost"],dyes:["sun","sun","x"],worn:{den:"iris",lua:"sun"}});
assert.deepEqual(sanitized.castle,{garden:3,vault:0,keep:0});
assert.deepEqual(sanitized.skills,["den"]);
assert.deepEqual(sanitized.dyes,["base","sun"]);
assert.deepEqual(sanitized.worn,{lua:"sun"});
persist();
const round=loadSave();delete round.legacy;delete round.title;
assert.deepEqual(round,{...JSON.parse(JSON.stringify(old)),accountXP:0,purchased:[],veterans:["cung"]});
stationMenu("throne");select(0);
for(const [i,levels] of [3,2,1].entries()){
  for(let j=0;j<levels;j++){
    select(i);
    const buy=actions[0][1];
    buy();
    const money=save.coins;buy();assert.equal(save.coins,money);
  }
}
assert.equal(legacy.armorBonus(),1);assert.equal(p.maxArmor,7);
assert.equal(legacy.herbTime(),60000);assert.equal(legacy.coinRange(),24);
coinDrops=[{x:38,y:0,value:6}];collectCoins();assert.equal(coinDrops.length,0);
for(const h of C.heroes){
  selectedHero=h.id;
  assert.equal(legacy.skillFor(h),h.skill);
  stationMenu("upgrade");select(3);select(1);select(0);
  const upgraded=legacy.skillFor(h);
  assert.equal(skill.name,upgraded.name);
  assert.equal(upgraded.cost,h.skill.cost);
  assert.equal(upgraded.cooldown,h.skill.cooldown);
  assert(Object.keys(upgraded).some(k=>k!=="name"&&upgraded[k]!==h.skill[k]));
}
assert.equal(JSON.stringify(C.heroes),before);
selectedHero="den";stationMenu("throne");select(2);select(1);select(0);
assert.equal(legacy.tint(),"#ffbc69");assert.equal(legacy.tint("cung"),null);
selectedHero="cung";stationMenu("throne");select(2);const funds=save.coins;select(1);
assert.equal(save.coins,funds);assert.equal(legacy.tint(),"#ffbc69");
select(0);assert.equal(legacy.tint(),null);assert.equal(legacy.tint("den"),"#ffbc69");
assert.deepEqual(save.legacy,loadSave().legacy);
save=freshSave();stationMenu("throne");select(1);assert.equal(actions[0][1],null);
assert.equal(legacy.tint(),null);assert.equal(legacy.armorBonus(),0);
`].join("\n"),{assert,localStorage,old});
console.log("Legacy saves, castle levels, 10 Q upgrades, outfits OK");
