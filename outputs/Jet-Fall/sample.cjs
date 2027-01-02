"use strict";
const fs=require("fs");
global.window=global;
require(process.cwd()+"/js/vendor/three.min.js");
const T=THREE;
const p={x:300,y:0};
const api=eval(fs.readFileSync("js/config.js","utf8")+"\n"+fs.readFileSync("js/tet-foes.js","utf8")+"\n;({tetFoes,C})");
const {tetFoes,C}=api,frames=192;
function sample(type){
  const src=tetFoes.model(type),m=new T.Group(),unit=tetFoes.units[type]/tetFoes.units.boss;
  const shapes=src.parts.flatMap(g=>g.shapes);
  const min=i=>Math.min(...shapes.map(s=>s.p[i]-s.s[i]/2));
  const max=i=>Math.max(...shapes.map(s=>s.p[i]+s.s[i]/2));
  const center=src.center||[(min(0)+max(0))/2,min(1),(min(2)+max(2))/2];
  const parts=src.parts.map(g=>{
    const pivot=g.pivot||center;
    const vertices=[],triangles=[],colors=[];
    for(const s of g.shapes){
      const geo=s.n?new T.CylinderGeometry(s.k*.5,.5,1,s.n):new T.BoxGeometry();
      const quat=new T.Quaternion().setFromEuler(new T.Euler(...s.r.map(a=>a*Math.PI/180)));
      geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...s.p.map((v,i)=>v-center[i])),quat,new T.Vector3(...s.s)));
      const offset=vertices.length;
      for(let i=0;i<geo.attributes.position.count;i++)vertices.push(new T.Vector3().fromBufferAttribute(geo.attributes.position,i).multiplyScalar(unit).toArray());
      const idx=geo.index.array;
      for(let i=0;i<idx.length;i+=3){
        triangles.push([idx[i]+offset,idx[i+1]+offset,idx[i+2]+offset]);
        colors.push(s.c);
      }
    }
    return {id:g.anim,glow:g.glow,pivot:pivot.map((v,i)=>(v-center[i])*unit),vertices,triangles,colors};
  });
  m.parts=parts.map(pt=>{const g=new T.Group();g.userData.anim=pt.id;g.position.fromArray(pt.pivot);return g});
  const samples=[];
  const ramp=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
  const ease=t=>t*t*(3-2*t);
  const pulse=(i,a,b)=>Math.sin(Math.PI*ramp(i,a,b));
  const v=m.userData;
  for(let i=1;i<=frames;i++){
    const u=(i-1)/frames,t=u*Math.PI*2,j=(i+14)%96;
    const e={type,x:0,y:0,hp:i<105?100:42,maxHp:100,dx:Math.cos(.17),dy:Math.sin(.17),state:"walk",phase:"orbit"};
    v.yaw=type==="golem"?-.63:.4;
    v.spd=22;v.ph=t*(type==="bat"?25:7);
    m.position.set(0,0,0);
    if(type==="boss"){
      e.phase=i<18?"orbit":i<67?"special":i<84?"warn":i<102?"dash":i<156?"stun":"orbit";
      e.hp=i<121?42:100;
      if(e.phase==="special"){
        e.drift=tetFoes.drift(3.52,i<121);e.drift.elapsed=(i-(i<121?18:121))/24;
        e.nozzle=tetFoes.exhaustAngle(e.drift);
      }
      e.timer=C.boss.warning*(1-ramp(i,67,83));
      if(i>=102&&i<156){e.fall={duration:2.25};e.timer=(156-i)/24;}
      v.spd=i>=84&&i<102?170:0;
      v.ph=t*5;
    }
    if(type==="beetle"&&j>=46&&j<=82){e.state="roll";e.left=260*(1-ramp(j,46,82))}
    if(type==="slug"&&j>=31&&j<=68){e.state=j<48?"warn":"lunge";e.left=C.tetCharge*(1-ramp(j,48,68))}
    if(type==="shooter"&&j>=32&&j<=57)e.phase="warn";
    if(type==="golem"&&j>=46&&j<=77)e.phase=j<66?"warn":"slam";
    tetFoes.animate(m,e,1/24,1);
    const travel=-14*ease(ramp(i,66,82))+30*ramp(i,83,102)-23*(1-(1-ramp(i,102,110))**3)+7*ease(ramp(i,156,191));
    const lift=type==="bat"?3*Math.sin(2*t)+1.1*Math.sin(7*t):type==="boss"?0:m.position.y/tetFoes.units.boss;
    const pose=m.parts.map(g=>[g.quaternion.toArray(),g.position.clone().sub(g.userData.home).toArray(),g.visible?g.scale.toArray():[.0001,.0001,.0001]]);
    // Keep the preview on its plinth. The lower tyre sets the pavement height.
    let ground=Infinity;
    parts.forEach((pt,k)=>{
      const g=m.parts[k];if(!g.visible)return;
      const pivot=new T.Vector3(...pt.pivot);
      for(const point of pt.vertices){
        const v=new T.Vector3(...point).sub(pivot).multiply(g.scale).applyQuaternion(g.quaternion).add(g.position).applyQuaternion(m.quaternion);
        ground=Math.min(ground,v.y);
      }
    });
    samples.push({nozzle:e.nozzle,drift:e.drift,pose,q:m.quaternion.toArray(),pos:[travel,-ground+lift,travel*.17]});
  }
  return {type,parts,samples};
}
process.stdout.write(JSON.stringify(["boss"].map(sample)));

