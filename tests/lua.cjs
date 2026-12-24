"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
global.window={};
require("../js/lua-mesh.js");
const {luaMesh:m}=window;
const id=name=>m.bones.findIndex(([n])=>n===name);
assert.equal(m.xyz.length,m.weights.length*3);
for(const [name,parent] of [["plume","head"],["plume_tip","plume"],["lantern","hand.R"]]){
  assert.equal(m.bones[id(name)][1],id(parent));
  assert(m.triangles.body.some((v,i)=>i%4&&m.weights[v]===id(name)),name);
}
assert(m.tip[2]>0&&m.tip.every(Number.isFinite));
for(const face of ["calm","brave","vow","guard","blush","blink","wink","focused","talk"]){
  const tris=m.triangles[face];
  assert(tris.length&&tris.length%4===0&&tris.every((n,i)=>n>=0&&n<(i%4?m.weights:m.colors).length),face);
}
const poses=new Set();
for(const key of ["idle","walk","salute","blush","bash","sweep","guard","dash"]){
  const {names,frames,fps}=m[key];
  assert(fps>0&&names.every(n=>id(n)!==-1)&&frames.length>1,key);
  assert(frames.every(f=>f.length===names.length*3+1&&f.every(Number.isFinite)),key);
  poses.add(JSON.stringify(frames[Math.floor(frames.length/2)]));
}
assert.equal(poses.size,8);
const p={x:10,y:20,shieldT:3},flies=[];
const ctx=vm.createContext({p,flies,time:1,C:{orbit:28},tau:2*Math.PI});
vm.runInContext(fs.readFileSync(require.resolve("../js/swarm.js"),"utf8"),ctx);
for(const n of [6,8]){
  while(flies.length<n)flies.push({i:flies.length,state:"orbit"});
  ctx.orbit();
  assert.equal(p.shieldCount,n);
  for(const f of flies)assert(Math.abs(Math.hypot(f.x-p.x,f.y-p.y)-40)<1e-6);
}
p.shieldT=0;
ctx.orbit();
assert(Math.abs(Math.hypot(flies[0].x-p.x,flies[0].y-p.y)-28)<1e-6);
console.log("OK lua: rig, actions, shield formations");
