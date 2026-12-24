"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../js/cung-mesh.js");
const mesh=window.cungMesh;
const index=name=>mesh.bones.findIndex(([n])=>n===name);
for(const [name,parent] of [["elfEar.L","head"],["elfEar.R","head"],["lantern","hand.R"],["cell","lantern"]]){
  const i=index(name);
  assert.equal(mesh.bones[i][1],index(parent));
  assert(mesh.triangles.body.some((v,j)=>j%4&&mesh.weights[v]===i),name);
}
for(const mood of ["listen","wink","whistle","aim","volley","blink","happy","talk","sleep"]){
  const tris=mesh.triangles[mood];
  assert(tris.length&&tris.length%4===0,mood);
}
for(const key of ["idle","walk","dash","shoot","volley","listen","whistle"]){
  const {frames,names,cellOffsets}=mesh[key];
  assert.equal(frames.length,cellOffsets.length);
  assert(names.every(n=>index(n)>=0));
  assert(frames.every(f=>f.length===names.length*3+1&&f.every(Number.isFinite)));
  assert(cellOffsets.every(([x,y,z])=>x>=0&&y===0&&z===0));
  assert.equal(cellOffsets[0][0],0);
  assert.equal(cellOffsets.at(-1)[0],0);
  const draw=Math.max(...cellOffsets.map(v=>v[0]));
  if(key==="shoot"||key==="volley"){
    assert(draw>12);
    assert.equal(cellOffsets[Math.ceil(frames.length*.56)][0],0);
  }else assert.equal(draw,0);
}
for(const name of ["elfEar.L","elfEar.R"]){
  const n=mesh.listen.names.indexOf(name);
  assert(n>=0&&mesh.listen.frames.some(row=>Math.abs(row[3*n+3])>.32));
}
console.log("OK elf ears, bowstring draw, release and seven actions");
