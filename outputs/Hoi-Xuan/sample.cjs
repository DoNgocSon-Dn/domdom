"use strict";
const fs=require("fs");
global.window=global;
require(require("path").resolve(__dirname,"../../work/domdom")+"/js/vendor/three.min.js");
const T=THREE;
const p={x:900,y:900},enemies=[],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),flightLength=()=>150;
const api=eval(fs.readFileSync(__dirname+"/../../work/domdom/js/config.js","utf8")+"\n"+fs.readFileSync(__dirname+"/../../work/domdom/js/tet-foes.js","utf8")+"\n;({tetFoes,C,tetArts})");
const {tetFoes,C,tetArts}=api,frames=108;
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
  const samples=[];let last={x:0,y:0};for(const g of m.parts)g.userData.home=g.position.clone();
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

    const dt=1/24,hit={beetle:37,slug:46,bat:40,shooter:39,golem:47}[type],n=i-hit;
    const action={beetle:"roll",slug:"lunge",bat:"dive",shooter:"burst",golem:"slam"}[type];
    const key=type==="beetle"||type==="slug"?"state":"phase";
    const duration={beetle:14,slug:9,bat:12,shooter:8,golem:11}[type];
    if(key==='phase')delete e.state;
    e[key]=n<0&&n>=-C[type].warning*24?"warn":n>=0&&n<duration?action:"walk";
    e.timer=Math.abs(n)/24;
    const progress=ramp(n,0,duration);
    e.left=(type==="beetle"?260:138)*(1-progress);
    e.slamR=128*progress;
    e.lock={x:102,y:48,a:.44};
    const distance=["golem","shooter"].includes(type)?0:124*(progress-ease(ramp(n,duration+14,57)));
    e.x=distance;e.y=distance*.39;
    e.fuses=last.fuses||[];e.recover=last.recover;e.pathLength=last.pathLength;
    tetArts.tick(e,dt);tetArts.after(e,last[key],last.x,last.y);
    last=e;
    const lines=[];
    tetArts.draw(e,(x,y,z,X,Y,Z,w,c)=>lines.push([x,y,z,X,Y,Z,w,c]));
    v.spd=progress>0&&progress<1?80:0;
    v.yaw=.72;
    tetFoes.animate(m,e,dt,1);
    const travel=0,lift=(type==="bat"?12-7*Math.sin(progress*Math.PI):0)+m.position.y/tetFoes.units.boss;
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
    samples.push({nozzle:e.nozzle,drift:e.drift,pose,q:m.quaternion.toArray(),lines,pos:[e.x*.19,-ground+lift,e.y*.19]});
  }
  return {type,parts,samples};
}
process.stdout.write(JSON.stringify(C.tetFoes.map(sample)));

