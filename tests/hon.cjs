"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
global.window={};
require("../js/hon-mesh.js");
const mesh=window.honMesh;
const id=name=>mesh.bones.findIndex(([n])=>n===name);
for(let i=0;i<8;i++){
  const name="coil"+i;
  assert.equal(mesh.bones[id(name)][1],id(i?"coil"+(i-1):"pelvis"));
  assert(mesh.triangles.body.some((v,j)=>j%4&&mesh.weights[v]===id(name)));
  const offset=mesh.walk.names.indexOf(name)*3+2;
  assert(mesh.walk.frames.some(row=>Math.abs(row[offset])>.05));
}
for(const key of ["idle","walk","pulse","sweep","summon","dream","observe","dash"]){
  const {frames,names}=mesh[key];
  assert(names.every(n=>id(n)>=0));
  assert(frames.every(f=>f.length===names.length*3+1&&f.every(Number.isFinite)));
}
for(const key of ["dream","chant","guard","aura","observe","happy","blink","sleep"])
  assert(mesh.triangles[key].length>0);
for(const name of ["head","body","wing","tail","crown","scale","wisp","flame","spark"]){
  for(const [,rings] of mesh.drake[name])
    assert(rings.length>=2&&rings.every(r=>r.length===8&&r.flat().every(Number.isFinite)));
}
// Reproduce three different approach angles, including d = 26.00000000000006.
const dummy={x:385,y:1950};
const ctx=vm.createContext({
  castleJobs:{note(id){assert.equal(id,"dummy")}},mode:"play",room:0,hubState:{dummies:[dummy]},p:{x:385,y:1855},time:0,tau:2*Math.PI,
  skill:{kind:"summon",count:3,duration:8,speed:130,damage:1,hitEvery:.6},
  moveHub(m,dx,dy){m.x+=dx;m.y+=dy}
});
vm.runInContext(fs.readFileSync(require.resolve("../js/hero-skills.js"),"utf8"),ctx);
const pets=()=>vm.runInContext("minions",ctx);
const fx={};
ctx.castHeroSkill(fx);
assert.equal(fx.visualLife,1.65);
assert.notDeepEqual(mesh.sweep.frames,mesh.pulse.frames);
assert.equal(pets().length,3);
for(let f=1;f<=240;f++){
  ctx.time=f/120;ctx.tickHeroSkills(1/120);
}
assert(pets().every(m=>m.swingAt>0&&Number.isFinite(m.yaw)));
assert.equal(dummy.lastDmg,1);
ctx.time=8;
ctx.tickHeroSkills(1/120);
assert.equal(pets().length,0);
console.log("OK long nhan: 8 tail links, clips, 3 spirits attack and expire");
