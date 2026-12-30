"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=id=>fs.readFileSync(require.resolve("../js/"+id+".js"),"utf8");
const flow=read("flow");
const env={room:1,p:{x:40,y:80,dx:1,dy:0},time:0,arena:{reduced:false},names:["a","b"],relicCombat:{effects:[]},Path2D:class{constructor(d){assert.ok(d);this.d=d}}};
const list=vm.runInNewContext(read("item-vfx")+"\n"+read("relics").split("function relicArt")[0]+"\n"+flow.slice(flow.indexOf("const runPerks="),flow.indexOf("function rollPerk"))+"\n[...runPerks,...relics]",env);
const api=env.itemVfx,project=(x,y,h)=>[x,y-h];
const records=[],seen=new Set();
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{
  get(obj,key){return obj[key]??((...args)=>{for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));records.push([key,...args])})}
});
for(const v of [...list,"coin","mana","potion","ore","plate","bun","purse"]){
  if(v.apply)api.perk(v);else api.emit(v.id||v,env.p,true,v.color);
  env.time+=.25;api.draw(ctx,project);
  assert.ok(records.some(([k])=>k==="stroke"));
  seen.add(JSON.stringify(records));records.length=0;
  env.time+=1;api.draw(ctx,project);
  assert.deepEqual(records.map(r=>r[0]),["save","restore"]);records.length=0;
}
assert.equal(seen.size,75);
api.emit("ward");api.clear();api.draw(ctx,project);
assert.deepEqual(records.map(r=>r[0]),["save","restore"]);
