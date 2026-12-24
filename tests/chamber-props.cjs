"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=id=>fs.readFileSync(require.resolve("../js/"+id+".js"),"utf8");
const T=vm.runInNewContext(source("vendor/three.min")+"\nwindow.THREE",{window:{}});
const {buildArenaProp,buildChamberStation}=vm.runInNewContext(
  ["dungeon-figures","viet-motifs","chamber-props"].map(source).join("\n")+
  "\n;({buildArenaProp,buildChamberStation})",{tau:Math.PI*2});
function glow(){return new T.Sprite(new T.SpriteMaterial())}
function check(model){
  model.updateMatrixWorld(true);
  model.traverseVisible(m=>{
    assert(m.matrixWorld.elements.every(Number.isFinite));
    if(m.isMesh)assert(m.geometry.attributes.position.array.every(Number.isFinite));
  });
  const box=new T.Box3().setFromObject(model);
  assert(box.max.y-box.min.y>8&&box.max.z-box.min.z>=10);
}
// Box3.setFromObject includes hidden joints and glow sprites. Only measure
// actual visible solids when checking silhouettes and the damage footprint.
function measure(model){
  model.updateMatrixWorld(true);
  const point=new T.Vector3();
  let top=0,radius=0,draws=0;
  model.traverseVisible(m=>{
    if(!m.isMesh)return;
    draws++;
    const vertices=m.geometry.attributes.position;
    for(let i=0;i<vertices.count;i++){
      point.fromBufferAttribute(vertices,i).applyMatrix4(m.matrixWorld);
      top=Math.max(top,point.y);
      radius=Math.max(radius,Math.hypot(point.x,point.z));
    }
  });
  return {top,radius,draws};
}
for(const kind of ["barrel","wall","spikes","lava"]){
  const prop={kind,hp:1,w:60,h:14,r:kind==="lava"?31:26,left:.2};
  const model=buildArenaProp(T,prop,glow);
  const children=model.children.length;
  for(const phase of ["idle","warn","hot","idle"]){
    prop.phase=phase;
    const state={...prop};
    model.tick(1,false);check(model);model.tick(4,true);check(model);
    assert.deepEqual(prop,state);
    assert.equal(model.children.length,children);
  }
  prop.hp=0;model.tick(5,false);assert(!model.visible);
}
for(const kind of ["spikes","lava"]){
  const prop={kind,hp:1,r:kind==="lava"?31:26,left:.2};
  const model=buildArenaProp(T,prop,glow);
  const poses={};
  for(const phase of ["idle","warn","hot"]){
    prop.phase=phase;
    model.tick(1,false);
    const pose=poses[phase]=measure(model);
    assert(Math.abs(pose.radius-prop.r)<.001,kind+" radius");
    assert(pose.draws<=10,kind+" mesh budget");
    model.tick(1,true);
    const reduced=measure(model);
    model.tick(3,true);
    assert.deepEqual(measure(model),reduced);
  }
  assert(poses.warn.top>poses.idle.top);
  assert(poses.hot.top>poses.warn.top+15);
  prop.phase="idle";model.tick(3,false);
  assert.deepEqual(measure(model),poses.idle);
}
for(const kind of ["shop","event","crack","secret","vendor","trial","altar","toss","spring","forge","gate","nest","clock"]){
  const model=buildChamberStation(T,kind,glow);
  for(const t of [0,.5,2,4]){model.tick(t);check(model)}
}
console.log("4 arena objects, traps and warnings, 13 station states OK");

