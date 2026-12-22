"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../js/ninja-mesh.js");
const mesh=window.ninjaMesh;
const parts=mesh.bones.map(b=>b[0]);
const panels=parts.filter(name=>name.startsWith("hem."));
assert.equal(panels.length,7);
for(const name of [...panels,"ear.R","ear.L","fur0","fur5","cape_6"]){
  assert(mesh.weights.includes(parts.indexOf(name)),name+" has no vertices");
}
for(const key of ["walk","throw","backhand","flash","dash","groom","stretch","decoy"]){
  const {names,frames}=mesh[key];
  assert(frames.every(row=>row.length===1+names.length*3&&row.every(Number.isFinite)),key);
  for(const panel of panels){
    const n=names.indexOf(panel);
    assert(n>=0,key+" missing "+panel);
    const span=[1,2,3].map(j=>{
      const v=frames.map(row=>row[3*n+j]);
      return Math.max(...v)-Math.min(...v);
    });
    assert(Math.max(...span)>.01,key+" froze "+panel);
  }
}
assert.equal(mesh.decoy.frames.length,mesh.decoy.fps*3+1);
for(const [frame,key] of mesh.decoy.expressions){
  assert(mesh.decoy.frames[frame]&&mesh.triangles[key],key);
}
const front=s=>mesh.walk.names.indexOf("hem.front."+s)*3+1;
const bias=f=>mesh.walk.frames[f][front("L")]-mesh.walk.frames[f][front("R")];
assert(bias(0)*bias(12)<0,"pleats must lift on alternating steps");
assert.deepEqual(mesh.throw.names,mesh.backhand.names);
assert(mesh.throw.frames.at(-1).every((v,i)=>v===mesh.backhand.frames[0][i]),"jump between throws");
// Compose the grip-to-root chain in game coordinates. Matching the pose
// alone isn't enough: the hand must carry through the change of direction.
require("../js/vendor/three.min.js");
const T=window.THREE;
function starPosition(row){
  const tip=new T.Vector3(...mesh.tip);
  for(let i=parts.indexOf("lantern");i>=0;){
    const [name,parent,x,y,z]=mesh.bones[i];
    const column=mesh.throw.names.indexOf(name)*3+1;
    if(column>0)tip.applyEuler(new T.Euler(row[column],row[column+1],row[column+2],"YZX"));
    if(name==="pelvis")tip.y+=row[0];
    tip.add(new T.Vector3(x,y,z));
    if(parent>=0)tip.sub(new T.Vector3(...mesh.bones[parent].slice(2)));
    i=parent;
  }
  return tip;
}
const arc=mesh.throw.frames.concat(mesh.backhand.frames.slice(1)).map(starPosition);
const mid=mesh.throw.frames.length-1;
const enter=arc[mid].clone().sub(arc[mid-1]),exit=arc[mid+1].clone().sub(arc[mid]);
assert(enter.length()>1&&exit.length()>1&&enter.angleTo(exit)<.6,"the wrist stalls at the handoff");
assert(arc[0].distanceTo(arc.at(-1))<.01,"guard pose changed");
assert(arc[6].z>13&&arc[mid].x>5&&arc[mid+4].x<-8,"shortened sweep");
assert(arc.every((p,i)=>!i||p.distanceTo(arc[i-1])<8.5),"shuriken teleports");
console.log("Ninja garment rig and throw transition OK");
