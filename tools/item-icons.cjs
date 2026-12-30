// node tools/item-icons.cjs — kết xuất sprite trong suốt từ khối voxel của game.
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),z=require("node:zlib");
const path=require("node:path");
const root=path.resolve(__dirname,".."),out=path.join(root,"assets/pixel/items");
const read=name=>fs.readFileSync(path.join(root,"js",name+".js"),"utf8");
global.window={};
require("../js/vendor/three.min.js");
const T=window.THREE;
const {lootSculpt,relics}=vm.runInNewContext(read("relics").split("function relicArt")[0]+read("loot-models")+"\n;({lootSculpt,relics})");
const ids=[...Array.from({length:44},(_,i)=>"perk"+i),...relics.map(i=>i.id),"potion","plate","bun","purse","ore","coin","mana"];
const N=40;
function pixels(id){
  const parts=lootSculpt(id),faces=[],light=new T.Vector3(-.52,.82,.69).normalize();
  const wand=["meteor","snow","vine","soul"].includes(id);
  const rot=new T.Euler(.22,-.27,wand?-.55:0);
  for(const [c,x,y,z,w,h,d,r,k] of parts){
    const m=k==="box"?new T.BoxGeometry():k==="gem"?new T.OctahedronGeometry(.5):new T.CylinderGeometry(.5,.5,1,k==="coin"?12:8);
    if(k==="coin")m.rotateX(Math.PI/2);
    m.scale(w,h,d).rotateZ(r).translate(x,y,z);
    const pos=m.attributes.position;
    for(let i=0;i<(m.index?.count??pos.count);i+=3){
      const pts=[i,i+1,i+2].map(j=>new T.Vector3().fromBufferAttribute(pos,m.index?m.index.getX(j):j).applyEuler(rot));
      const normal=new T.Triangle(...pts).getNormal(new T.Vector3());
      if(normal.z<=0)continue;
      const f=.56+.77*Math.max(0,normal.dot(light));
      const rgb=c.match(/\w\w/g).map((s,j)=>Math.min(255,Math.round(parseInt(s,16)*f+(j===2?8:0))));
      faces.push({pts,rgb});
    }
  }
  const bounds=new T.Box3().setFromPoints(faces.flatMap(f=>f.pts));
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const scale=(N-6)/Math.max(size.x,size.y);
  const depth=new Float64Array(N*N).fill(-Infinity),rgba=new Uint8ClampedArray(N*N*4);
  for(const {pts,rgb} of faces){
    const [a,b,c]=pts.map(v=>v.sub(center).multiplyScalar(scale).addScalar((N-1)/2));
    const u=b.sub(a),v=c.sub(a),den=u.x*v.y-u.y*v.x;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const s=((x-a.x)*v.y-(y-a.y)*v.x)/den,t=((y-a.y)*u.x-(x-a.x)*u.y)/den;
      if(s<-.0001||t<-.0001||s+t>1.0001)continue;
      const i=(N-1-y)*N+x,d=a.z+s*u.z+t*v.z;
      if(d<depth[i])continue;
      depth[i]=d;rgba.set([...rgb,255],4*i);
    }
  }
  for(let i=0;i<N*N;i++){
    if(!isFinite(depth[i])){
      if([-N-1,-N,-N+1,-1,1,N-1,N,N+1,-2*N].some(d=>isFinite(depth[i+d])))rgba.set([17,12,36,255],i*4);
      continue;
    }
    const rim=depth[i-N]<depth[i]-1.7||depth[i-1]<depth[i]-1.7;
    const shade=depth[i+N]<depth[i]-1.7||depth[i+1]<depth[i]-1.7;
    for(let j=0;j<3;j++)rgba[i*4+j]=rgba[i*4+j]*(shade?.75:1)+(rim?47:0);
  }
  return Buffer.from(rgba);
}
function word(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(tag,data){
  const b=Buffer.concat([Buffer.from(tag),data]);
  return Buffer.concat([word(data.length),b,word(z.crc32(b))]);
}
function encode(data){
  const header=Buffer.concat([word(N),word(N),Buffer.from([8,6,0,0,0])]);
  const rows=Array.from({length:N},(_,i)=>Buffer.concat([Buffer.alloc(1),data.subarray(i*N*4,(i+1)*N*4)]));
  return Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",header),chunk("IDAT",z.deflateSync(Buffer.concat(rows))),chunk("IEND",Buffer.alloc(0))]);
}
fs.mkdirSync(out,{recursive:true});
const seen=new Set();
for(const id of ids){
  const data=pixels(id),key=data.toString("base64");
  if(!data.some(Boolean)||seen.has(key))throw Error(id);
  seen.add(key);fs.writeFileSync(path.join(out,id+".png"),encode(data));
}
console.log(seen.size+" icons");
