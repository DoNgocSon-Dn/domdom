"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../js/kysu-mesh.js");
const {kysuMesh:m}=window;
const id=name=>m.bones.findIndex(([n])=>n===name);
const sections=["body","pilot","armor","calm","beat","wink","overdrive","grin","sleep","focused","talk","blink"];
assert.equal(m.xyz.length,3*m.weights.length);
for(const key of sections){
  const triangles=m.triangles[key];
  assert(triangles?.length&&triangles.length%4===0,key);
  assert(triangles.every((n,i)=>n>=0&&n<(i%4?m.weights:m.colors).length),key);
}
function uses(section,bone){
  return m.triangles[section].some((vertex,i)=>i%4&&m.weights[vertex]===id(bone));
}
assert(uses("body","lantern"));
for(const name of ["curious","wonder","glee","left","right","oops"])assert(m.triangles[name]?.length);
for(const name of ["stick.R","stick.L",...Array.from({length:7},(_,i)=>"link"+i)]){
  assert.equal(m.bones[id(name)][1],id("lantern"));
  assert(uses("body",name));
}
for(const side of [".L",".R"]){
  const drive="drive"+side,rotor="rotor"+side;
  assert.equal(m.bones[id(rotor)][1],id(drive));
  for(const joint of [drive,rotor,"vent"+side]){
    assert(uses("armor",joint)&&!uses("pilot",joint),joint);
    assert(m.flash.names.includes(joint));
  }
}
for(const key of ["idle","walk","lead","echo","flash","dash","tune","dance"]){
  const {names,frames}=m[key];
  assert(names.every(n=>id(n)>=0),key);
  assert(frames.every(row=>row.length===1+3*names.length&&row.every(Number.isFinite)),key);
  // Both hinges must track the pad along its width in all poses.
  for(const joint of ["upper_arm","forearm","hand"]){
    const angle=(row,side)=>row.slice(1+3*names.indexOf(joint+side),4+3*names.indexOf(joint+side));
    for(const row of frames){
      assert.deepEqual(angle(row,".L"),angle(row,".R"));
      assert(angle(row,".L").slice(1).every(x=>x===0));
    }
  }
}
for(const [key,side] of [["lead",".R"],["echo",".L"]]){
  const {names,frames}=m[key];
  const at=1+3*names.indexOf("rotor"+side);
  const lever=1+3*names.indexOf("stick"+side);
  assert(lever>0&&frames.some(row=>row[lever]>.4),key);
  assert(frames.some(row=>Math.abs(row[at+2])>.95),key);
}
assert.notDeepEqual(m.tune.frames,m.dance.frames);
console.log("Kỹ Sư • pilot, armor, drive joints, clips and expressions OK");

