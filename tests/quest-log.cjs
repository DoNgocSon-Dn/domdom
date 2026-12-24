"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=id=>fs.readFileSync(require.resolve("../js/"+id+".js"),"utf8");
let now=new Date(2026,11,26,23,59,59,900).getTime(),slot;
const env={Date:class extends Date{static now(){return now}},
  C:{heroes:["den","suong","gio","lua","ninja","cung"].map(id=>({id,name:id}))},
  selectedHero:"den",save:{coins:0,accountXP:65},time:0,reward:null,room:0,mode:"play",
  persist(){slot=JSON.stringify(env.save)},heroPortraitSource:id=>id,
  setTimeout(){},clearTimeout(){},el:()=>({style:{},querySelector:()=>({style:{}})})};
const {log,rank}=vm.runInNewContext(source("quest-log")+"\n"+source("account-rank")+"\n;({log:questLog,rank:accountRank})",env);
const daily=log.tasks.find(t=>t.id==="practice");
env.save.tracked=daily.id;
for(let i=0;i<7;i++)log.note("dummy");
const key=env.save.calendar.day;
assert.equal(log.ready("day"),1);
assert.equal(JSON.parse(slot).tracked,daily.id);
assert(log.claim(daily,key));assert(!log.claim(daily,key));
assert.equal(env.save.coins,8);assert.equal(env.save.accountXP,80);
assert.equal(env.save.tracked,undefined);assert(rank.owns("suong"));
env.save=JSON.parse(slot);
env.save.calendar=log.normalize(env.save.calendar);
assert(!log.claim(daily,key));
let board;
env.panel=(_title,_message,_rows,meta)=>{board=meta.cards};
log.show("day");assert(!board.some(card=>card.id===daily.id));
log.show("week");assert(board.length>0);
env.room=1;
rank.award({isClone:true});assert(!env.save.calendar.values.hunt);
const enemy={elite:true};rank.award(enemy);rank.award(enemy);
rank.award({type:"boss"});
assert.equal(env.save.calendar.values.elite,1);
assert.equal(env.save.calendar.values.bosses,1);
assert.equal(env.save.calendar.values.hunter,2);
now+=200;log.note("kill");
assert.equal(env.save.calendar.values.hunt,1);
assert.equal(env.save.calendar.values.hunter,3);
assert.equal(env.save.calendar.values.practice,undefined);
for(let i=0;i<6;i++)log.note("dummy");
assert(!log.claim(daily,key));
now+=86400000;log.note("clear");
assert.equal(env.save.calendar.values.hunter,undefined);
assert.equal(env.save.calendar.values.rooms,1);
assert.equal(env.save.calendar.values.explore,1);
assert.equal(log.normalize({day:log.periods().day,values:{hunt:999}}).values.hunt,undefined);
console.log("Quest XP, hero unlock, Sunday/Monday resets, stale and duplicate claims OK");