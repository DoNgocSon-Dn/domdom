"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=name=>fs.readFileSync(require.resolve("../js/"+name+".js"),"utf8");
const T=vm.runInNewContext(source("vendor/three.min")+"\nwindow.THREE",{window:{}});
const {people,build}=vm.runInNewContext(["hub","town-figures"].map(source).join("\n")+
  "\n;({people:hubState.npcs,build:townFigure})");
assert.equal(people.length,12);
const mat=new T.MeshLambertMaterial({vertexColors:true});
for(const person of people){
  const snapshot=JSON.stringify(person);
  const rig=build(T,person,mat);
  for(const part of ["Đầu","Mắt","Miệng","Dải lụa","Tay phải","Tay trái","Dụng cụ"])assert(rig.getObjectByName(part));
  rig.traverse(m=>{
    if(!m.isMesh)return;
    const a=m.geometry.attributes;
    assert.equal(a.position.count,a.color.count);
    assert.equal(a.position.count%3,0);
    for(const attr of [a.position,a.color,a.normal])assert(attr.array.every(Number.isFinite));
  });
  const poses=new Set();
  for(let i=0;i<144;i++){
    rig.animate(i/12,Math.floor(i/48),i%48>41);
    rig.updateMatrixWorld(true);
    rig.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)));
    poses.add(rig.getObjectByName("Dụng cụ").matrixWorld.elements.join(","));
  }
  assert(poses.size>12);
  assert.equal(JSON.stringify(person),snapshot);
}
console.log("12 NPCs, 3 work phases and dialogue poses, geometry and state OK");

