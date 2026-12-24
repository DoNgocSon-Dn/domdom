"use strict";
// Reachability from the actual starting tile, using the same collision radius
// as the player. A shelf or a planter must not seal off a service or doorway.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const code=["config","hub"].map(id=>fs.readFileSync(require.resolve("../js/"+id+".js"),"utf8")).join("\n");
const {HUB,hubBlocked,r}=vm.runInNewContext(code+"\n({HUB,hubBlocked,r:C.playerRadius})");
const needed=new Set(["anvil","book","upgrade","roster","throne","portal","chest",
  "pond","bench","pet","herb0","herb1","herb2","herb3","herb4","herb5","dummy250","dummy385","dummy520"]);
const queue=[HUB.spawn],seen=new Set(),step=10;
assert(!hubBlocked(...HUB.spawn,r));
assert(!hubBlocked(...HUB.portalSpawn,r));
let returnPath=false;
for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i];
  if(Math.hypot(x-HUB.portalSpawn[0],y-HUB.portalSpawn[1])<=step)returnPath=true;
  let best=Infinity,id;
  for(const target of HUB.interact){
    const d=Math.hypot(x-target.x,y-target.y);
    if(d<=target.r&&d<best){best=d;id=target.id}
  }
  needed.delete(id);
  for(const [a,b] of [[x+step,y],[x-step,y],[x,y+step],[x,y-step]]){
    const key=b*HUB.w+a;
    if(seen.has(key)||b>HUB.h)continue;
    seen.add(key);
    if(!hubBlocked(a,b,r)&&!hubBlocked((x+a)/2,(y+b)/2,r))queue.push([a,b]);
  }
}
assert(returnPath);
assert.deepEqual([...needed],[]);
console.log("Castle spawn, return and all 19 castle and garden stations connected");

