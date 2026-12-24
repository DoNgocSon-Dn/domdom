// Sample the actual game casts, including scheduled follow-up effects.
// node tools/relic-preview.cjs path/to/relics.json.gz
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),zlib=require("node:zlib");
const src=["config","relics","relic-combat","relic-surfaces"].map(n=>fs.readFileSync(require.resolve("../js/"+n+".js"),"utf8")).join("\n");
const script=`
let mode="play",room=1,warning=0,time=0,mana=100;
const p={x:360,y:320,armor:1,maxArmor:5,hp:1};
const flies=Array.from({length:6},(_,j)=>({x:p.x+40*Math.cos(j*1.05),y:p.y+40*Math.sin(j*1.05)}));
function setMana(v){mana=v}
let foes;
function targets(){return foes}
function nearestTarget(){return foes[0]}
function damageEnemy(){}
function move(o,x,y){o.x+=x;o.y+=y}
function capture(item){
  const tracks=new Map();
  time=0;mana=100;relicCombat.reset();
  foes=[[441,302],[523,341],[580,272],[516,225],[391,234],[339,404]].map(([x,y])=>({x,y,hp:100,r:12,stun:0,slow:0}));
  relicCombat.cast(item);
  for(let f=0;f<=480;f++){
    time=f/120;relicCombat.tick(1/120);
    if(f%6)continue;
    for(const d of relicCombat.effects){
      if(d.kind==="cast")continue;
      if(!tracks.has(d))tracks.set(d,{kind:d.kind,first:f/6,faces:[],frames:[]});
      const track=tracks.get(d),sample=[];
      let index=0;
      relicSurfaces(d,time-d.start,(pts,color,opacity)=>{
        if(!track.frames.length)track.faces.push([pts.length,color]);
        if(track.faces[index++][0]!==pts.length)throw Error("Changing face count: "+item.id);
        for(const [x,y,h] of pts)sample.push(Math.round((x-p.x)*100),Math.round((p.y-y)*100),Math.round(h*100));
      },()=>{});
      if(sample.some(v=>!Number.isFinite(v))||!sample.length)throw Error(item.id+" "+d.kind);
      track.frames.push(sample);
    }
  }
  if(!tracks.size)throw Error("No effects: "+item.name);
  return {id:item.id,name:item.name,tint:item.color,tracks:[...tracks.values()]};
}
relics.filter(i=>i.group!=="Sách phép").map(capture);
`;
const data=vm.runInNewContext(src+"\n"+script,{document:{createElement:()=>({getContext:()=>({fillRect(){}})})}});
console.log(data.map(d=>d.id+" "+d.tracks.length).join(", "));
// Sample the rigid transforms of the actual web models for the last camera shot.
global.window={};
require("../js/vendor/three.min.js");
const T=window.THREE;
const {buildCompanion,buildStageGate}=vm.runInNewContext(fs.readFileSync(require.resolve("../js/dungeon-figures.js"),"utf8")+"\n({buildCompanion,buildStageGate})");
function sample(root){
  const parts=[];
  root.traverse(o=>{
    if(!o.isMesh||o.material.isShaderMaterial)return;
    const geo=o.geometry,c=geo.attributes.color,v=geo.attributes.position,indices=geo.index;
    const verts=Array.from({length:v.count},(_,j)=>[v.getX(j),v.getY(j),v.getZ(j)]);
    const faces=[];
    for(let i=0;i<(indices?indices.count:v.count);i+=3){
      const row=[i,i+1,i+2].map(j=>indices?indices.getX(j):j);
      const tint=c?new T.Color().fromBufferAttribute(c,row[0]):o.material.color;
      faces.push([...row,"#"+tint.getHexString()]);
    }
    parts.push({obj:o,verts,faces,frames:[]});
  });
  for(let f=0;f<=90;f+=3){
    root.animate(f/30,.55);root.updateMatrixWorld(true);
    for(const part of parts)part.frames.push(part.obj.matrixWorld.toArray());
  }
  for(const part of parts)delete part.obj;
  return parts;
}
const models=["cat","fox","owl"].map(id=>sample(buildCompanion(T,id)));
models.push(sample(buildStageGate(T,()=>new T.Sprite(new T.SpriteMaterial()))));
if(process.argv[2])fs.writeFileSync(process.argv[2],zlib.gzipSync(JSON.stringify({data,models})));
