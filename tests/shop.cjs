"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require("node:path").join(__dirname,"../js",f+".js"),"utf8");
const flow=read("flow");
vm.runInNewContext(read("shop")+"\n"+flow.slice(flow.indexOf("function rollPerk"),flow.indexOf("const perkLimit"))+`
const floor={stage:1},pool=[0,1,2,3,4].map(rank=>({rank}));
let seed=750;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const stage of [1,6,11,16,20]){
  floor.stage=stage;
  const zone=Math.floor((stage-1)/5);
  for(const gear of [false,true]){
    const stock=gear?pool.slice(0,4):pool,counts=stock.map(()=>0);
    for(let i=0;i<20000;i++)counts[shopRoll(stock,gear).rank]++;
    const percent=counts.map(n=>n/200);
    const target=gear?[20-3*zone,32-2*zone,30+2*zone,18+3*zone]:[15-3*zone,30-2*zone,32+zone,18+3*zone,5+zone];
    assert(percent.every((v,i)=>Math.abs(v-target[i])<1.5));
    const prices=stock.map(v=>shopPrice(v.rank,gear?"gear":"perk"));
    assert(prices.every((v,i)=>v>=90&&v%5===0&&(!i||v>prices[i-1])));
    console.log(stage,gear?"gear":"perk",prices,percent);
  }
  assert.equal(shopRoll([pool[3]]).rank,3);
}
`,{assert,console});
