"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../js/kim-mesh.js");
const model=window.kimMesh;
const id=name=>model.bones.findIndex(([key])=>key===name);
for(const [child,parent] of [["lantern","hand.R"],["cell","lantern"],["foxEar.R","head"],
  ["foxEar.L","head"],["brush0","pelvis"],["brush1","brush0"],["brush2","brush1"],["brush3","brush2"]]){
  assert(id(child)>=0&&model.weights.includes(id(child)),child);
  assert.equal(model.bones[id(child)][1],id(parent));
}
for(const key of ["idle","walk","pump","flick","flash","dash","study","oops","reload"]){
  const {names,frames}=model[key];
  assert(names.every(n=>id(n)>=0),key);
  assert(frames.every(row=>row.length===1+names.length*3&&row.every(Number.isFinite)),key);
}
for(const part of ["foxEar.L","foxEar.R","brush0","brush1","brush2","brush3"]){
  const {names,frames}=model.idle;
  const n=names.indexOf(part)*3+1;
  assert(n>0&&frames.some(row=>Math.hypot(...row.slice(n,n+3))>.1),part);
}
for(const key of ["reload","oops"]){
  const {frames,cellOffsets}=model[key];
  assert.equal(frames.length,cellOffsets.length);
  assert(cellOffsets.every(o=>o.length===3&&o.every(Number.isFinite)));
  assert(cellOffsets.some(o=>Math.hypot(...o)>4));
  assert.equal(Math.hypot(...cellOffsets[0],...cellOffsets.at(-1)),0);
}
assert.notDeepEqual(model.pump.frames,model.flick.frames);
// Recompose the exported barrel transform. Kickback must only move along the bore.
require("../js/vendor/three.min.js");
const T=window.THREE;
// Hat apertures are fixed to the head. Recompose the moving ear in head
// space and check the cone outside the opening for every authored frame.
const ears=["foxEar.L","foxEar.R"];
for(const name of ears){
  const bone=id(name),pivot=new T.Vector3(...model.bones[bone].slice(2));
  const vertices=[];
  model.weights.forEach((joint,i)=>{if(joint===bone)vertices.push(new T.Vector3(...model.xyz.slice(3*i,3*i+3)).sub(pivot))});
  for(const [key,clip] of Object.entries(model)){
    if(!clip?.names?.includes(name))continue;
    let clearance=100;
    const k=clip.names.indexOf(name)*3+1;
    for(const frame of clip.frames){
      const rotation=new T.Euler(...frame.slice(k,k+3),"YZX");
      for(const local of vertices){
        const v=local.clone().applyEuler(rotation).add(pivot);
        const r=Math.hypot(v.x,.423*(v.y-29.48)+.906*(v.z+3.45));
        const a=Math.atan2(Math.abs(v.x),.423*(v.y-29.48)+.906*(v.z+3.45));
        const gap=.906*(v.y-29.48)-.423*(v.z+3.45)-(18.2-r)*.72;
        if(r<=8.4||r>=15.6||a<Math.PI/5||a>5*Math.PI/12)clearance=Math.min(clearance,gap);
      }
    }
    assert(clearance>.45,name+" clips the rim during "+key);
  }
}
// Idle drives the tail continuously under every other action.
for(const key of ["walk","pump","flick","flash","dash","study","oops","reload"])
  assert(!model[key].names.some(name=>name.startsWith("brush")),key);
const sweep=model.idle.frames.map(row=>{
  const tip=new T.Vector3(31.41,18.64,-11.4);
  for(let i=3;i>=0;i--){
    const name="brush"+i,pivot=new T.Vector3(...model.bones[id(name)].slice(2));
    const k=1+3*model.idle.names.indexOf(name);
    tip.sub(pivot).applyEuler(new T.Euler(row[k],row[k+1],row[k+2],"YZX")).add(pivot);
  }
  return tip;
});
assert(sweep.some(p=>p.x>20)&&sweep.some(p=>p.x< -20),"tail crosses both hips");
assert(sweep.every((p,i)=>p.z< -5&&p.distanceTo(sweep.at(i-1))<6),"continuous wag behind body");
for(const {names,frames} of [model.pump,model.flick]){
  const distances=frames.map(row=>{
    const tip=new T.Vector3(...model.tip),axis=new T.Vector3(0,0,1);
    for(let i=id("lantern");i>=0;){
      const [name,parent,x,y,z]=model.bones[i];
      const k=1+3*names.indexOf(name);
      if(k>0){
        const angle=new T.Euler(row[k],row[k+1],row[k+2],"YZX");
        tip.applyEuler(angle);axis.applyEuler(angle);
      }
      if(name==="pelvis")tip.y+=row[0];
      tip.add(new T.Vector3(x,y,z));
      if(parent>=0)tip.sub(new T.Vector3(...model.bones[parent].slice(2)));
      i=parent;
    }
    assert(axis.z>.99999&&Math.abs(tip.x)<.001&&Math.abs(tip.y-15.94)<.001);
    return tip.z;
  });
  assert(distances[0]-Math.min(...distances)>1.4);
  assert(Math.abs(distances.at(-1)-distances[0])<.001);
}
for(const mood of ["excited","study","shy","oops","sneeze","idea","mix","dash","blink"])
  assert(model.triangles[mood]?.length,mood);
console.log("Kim mechanical arm, reload, fumble, ears and tail OK");
