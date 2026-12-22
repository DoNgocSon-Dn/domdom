"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../js/nguyet-mesh.js");
const model=window.nguyetMesh;
const bone=name=>model.bones.findIndex(([id])=>id===name);
for(const name of ["throne","pony","hem.R","hem.L","lantern"]){
  assert(bone(name)>=0&&model.weights.includes(bone(name)),name);
}
assert.equal(model.bones[bone("throne")][1],bone("pelvis"));
assert.equal(model.bones[bone("lantern")][1],bone("hand.R"));
for(const mood of ["calm","proud","smirk","eclipse","blink","laugh","bow","talk","dash","hurt"]){
  assert(model.triangles[mood]?.length,mood);
}
for(const name of ["idle","summon","walk","reap","return","flash","dash","laugh","bow"]){
  const {frames,names}=model[name];
  assert(names.every(n=>bone(n)>=0),name);
  assert(frames.every(row=>row.length===1+names.length*3&&row.every(Number.isFinite)),name);
  assert.deepEqual(names,model.idle.names);
}
assert(model.summon.frames[0][0]===0&&model.summon.frames.at(-1)[0]>3);
assert(model.walk.frames.every(row=>row[0]>1.5));
assert(Math.max(...model.flash.frames.map(row=>row[0]))>5);
// Handoff between the two halves of the sweep, allowing equivalent Euler wraps.
function matches(a,b){
  return a.every((v,i)=>Math.abs(Math.sin((v-b[i])/2))<.0001);
}
assert(matches(model.reap.frames.at(-1),model.return.frames[0]));
assert(matches(model.reap.frames[0],model.return.frames.at(-1)));
console.log("Nguyet mount, grip, expressions and attack handoff OK");
