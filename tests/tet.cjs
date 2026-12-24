"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
const source=name=>fs.readFileSync(require.resolve("../js/"+name+".js"),"utf8");
const T=vm.runInNewContext(source("vendor/three.min")+"\nwindow.THREE",{window:{}});
const world=vm.runInNewContext(["config","floor","viet-motifs","tet-landmarks","tet-court"].map(source).join("\n")+
  "\nfloor=makeFloor(873,1,1,true,true);({floor,tetCourt})",
  {arena:{reduced:false},caveHash:(s,i,j)=>Math.abs(Math.sin(s*73+i*15+j*11))%1});
const set=new Set(),snapshot=JSON.stringify(world.floor);
for(const c of world.floor.cells){
  set.add(c.motif);
  const g=new T.Group();
  const r=world.tetCourt.build(c.id+1,{T,g,heightAt:()=>5,glowSprite:()=>new T.Sprite(),floorAura(){}});
  r.update(0);r.update(4);g.updateMatrixWorld();
  let instances=0;
  g.traverse(m=>{
    assert(m.matrixWorld.elements.every(Number.isFinite));
    if(!m.isInstancedMesh)return;
    assert(m.instanceMatrix.array.every(Number.isFinite));
    assert(m.instanceColor.array.every(Number.isFinite));
    const transform=new T.Matrix4();
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,transform);
      assert(transform.determinant()>0,c.motif+" flat mesh");
    }
    instances+=m.count;
  });
  assert(instances>100&&instances<7000,c.motif+" "+instances);
}
assert.equal(set.size,10);
assert.equal(snapshot,JSON.stringify(world.floor));
console.log("10 festival rooms, 3D transforms, animation and floor state OK");
