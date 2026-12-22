"use strict";
// Exercise the actual clip reader with the shipped rig and Three.js.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
global.window = {};
require("../js/vendor/three.min.js");
require("../js/gio-mesh.js");
const { THREE: T, gioMesh: data } = window;
const view = fs.readFileSync(path.join(__dirname,"../js/three-view.js"),"utf8");
const clipSource = view.slice(view.indexOf("function keeperClip("),view.indexOf("function poseKeeper("));
const apply = Function("keeperScale","clamp",clipSource+"\nreturn keeperClip")(1,T.MathUtils.clamp);
const joints = {}, clips = {};
const positions = data.bones.map(([,,x,y,z])=>new T.Vector3(x,y,z));
data.bones.forEach(([name,parent],i)=>{
  const bone = joints[name] = new T.Bone();
  bone.name = name;
  bone.position.copy(positions[i]);
  if(parent>=0){
    joints[data.bones[parent][0]].add(bone);
    bone.position.sub(positions[parent]);
  }
});
const rig = {joints,clips,hipHeight:joints.pelvis.position.y,blade:{
  rotation:new T.Euler(),from:new T.Quaternion(),to:new T.Quaternion()
}};
let samples = 0;
for(const key of ["walk","cut","rise","flash","dash"]){
  const {names,frames,fps} = data[key];
  clips[key] = {frames,fps,bones:names.map(name=>joints[name])};
  for(let step=0;step<=(frames.length-1)*4;step++){
    for(const joint of Object.values(joints))joint.quaternion.identity();
    const t = step/4/(key==="walk"?fps:frames.length-1);
    apply(rig,key,t,1);
    const tip = joints.lantern.localToWorld(new T.Vector3(...data.tip));
    const grip = joints.lantern.getWorldPosition(new T.Vector3());
    const facing = new T.Vector3(0,0,1).applyQuaternion(joints.pelvis.quaternion);
    assert.ok(tip.y>0,key+" blade below floor at "+step/4);
    assert.ok(tip.clone().sub(grip).dot(facing)>0,key+" blade reversed at "+step/4);
    // Reference pose from frame 62 of the Blender showcase, converted to Y-up.
    if(key==="flash"&&step===44)assert.ok(tip.distanceTo(new T.Vector3(22.6,13.8,13.8))<.16);
    samples++;
  }
}
console.log("Gio blade poses checked",samples);
