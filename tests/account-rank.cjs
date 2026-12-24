"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const code=fs.readFileSync(require.resolve("../js/account-rank.js"),"utf8");
const ids=["den","suong","gio","lua","kysu","ninja","cung","hon","kim","nguyet"];
let menu,saves=0;
const env={
  C:{heroes:ids.map(id=>({id,name:id}))},save:{coins:100,hero:"den"},room:1,mode:"play",
  selectedHero:"den",time:1,reward:null,storageError:false,heroPortraitSource:id=>id,
  el:()=>({style:{},querySelector:()=>({})}),persist(){saves++},setTimeout(){},clearTimeout(){},
  panel(_,__,rows){menu=rows;env.mode="dialog"}
};
const rank=vm.runInNewContext(code+"\naccountRank",env);
assert.deepEqual(ids.filter(rank.owns),["den"]);
rank.award({isClone:true});assert.equal(saves,0);
const foe={};rank.award(foe);rank.award(foe);assert.equal(env.save.accountXP,5);
rank.award({elite:"rage"});assert.equal(env.save.accountXP,20);
rank.award({type:"boss"});assert(rank.owns("suong"));assert.equal(rank.progress().xp,20);
assert(!rank.owns("kysu"));
env.room=0;rank.choice("kysu")[1]();assert.equal(env.save.coins,100);
const buy=menu[0][1];buy();buy();
assert.equal(env.save.coins,0);assert(rank.owns("kysu"));
rank.choice("kim")[1]();assert.equal(menu[0][1],null);
env.save.accountXP=99999;
assert.deepEqual(ids.filter(rank.owns),["den","suong","gio","lua","kysu","ninja","cung"]);
env.save={accountXP:0,veterans:["nguyet","suong"]};
assert(rank.owns("nguyet")&&rank.owns("suong"));assert.equal(rank.progress().next.id,"gio");
console.log("Account XP, free heroes, veteran migration, purchases and double click OK");
