"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=["config","floor"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const {makeFloor,wavePositions,C,directions,opposite}=vm.runInNewContext(src+"\n;({makeFloor,wavePositions,C,directions,opposite})");
const checked=new Set();
function checkLayout(cell){
  const key=JSON.stringify(cell.pillars);
  if(checked.has(key))return;
  checked.add(key);
  const diameter=C.boss.radius*2;
  assert(cell.pillars.length<=6);
  // Không để cột nối với nhau hoặc với tường thành rào cản kể cả cho trùm.
  for(const [i,[x,y,w,h]] of cell.pillars.entries()){
    assert(Math.min(x,y,C.width-x-w,C.height-y-h)>C.wall+diameter);
    for(const [a,b,u,v] of cell.pillars.slice(0,i)){
      assert(Math.max(x-a-u,a-x-w,y-b-v,b-y-h)>diameter);
    }
    // Điểm giữa phòng, vật phẩm, rương, hai buff và vùng tiếp đất ở mỗi cửa.
    for(const [px,py] of [[480,320],[480,192],[480,272],[400,368],[560,368],[60,320],[900,320],[480,60],[480,580]]){
      assert(Math.max(x-px,px-x-w,y-py,py-y-h)>C.boss.radius);
    }
  }
  // Phủ sàn bằng ô 20×20, cộng nửa đường chéo vào bán kính để bao mọi vị trí đứng.
  const points=cell.sectors.flat(),clearance=C.door.clearance+10*Math.SQRT2;
  for(let x=0;x<=C.width;x+=20)for(let y=0;y<=C.height;y+=20){
    assert(points.filter(([a,b])=>(a-x)**2+(b-y)**2>=clearance**2).length>=22);
  }
}
let levels=0,waves=0,loops=0;
for(const indoorStart of [false,true])for(let seed=0;seed<10;seed++)for(let biome=1;biome<=4;biome++)for(let stage=1;stage<=20;stage++){
  const f=makeFloor(seed,biome,stage,indoorStart);
  levels++;
  assert.equal(f.indoorStart,indoorStart);
  assert.equal(f.indoor,(indoorStart?[1,2,4,0]:[2,4]).includes(stage%5));
  const seen=new Set([f.entry]);
  let doors=0;
  for(const i of seen)for(const [dir,j] of Object.entries(f.cells[i].doors)){
    if(j===null)continue;
    const a=f.cells[i],b=f.cells[j],[dx,dy]=directions[dir];
    assert.equal(b.doors[opposite[dir]],i);
    assert.equal(b.gx,a.gx+dx);
    assert.equal(b.gy,a.gy+dy);
    assert.equal(Math.abs(a.distance-b.distance),1);
    seen.add(j);doors++;
  }
  assert.equal(seen.size,10);
  if(f.indoor){
    if(doors>18)loops++;
    assert.equal(new Set(f.cells.map(c=>JSON.stringify(c.pillars))).size,4);
    for(const cell of f.cells)if(!cell.cleared)checkLayout(cell);
  }
  assert.equal(f.cells[f.exit].type,stage%5?"exit":"boss");
  assert(f.cells.filter(c=>c.type==="shop").length<=1);
  for(const type of ["event","chest"])assert.equal(f.cells.filter(c=>c.type===type).length,1);
  for(const cell of f.cells)cell.waves.forEach((pack,i)=>{
    waves++;
    if(cell.type!=="boss")assert(pack.length>=10&&pack.length<=22);
    for(const [x,y] of [[60,320],[900,320],[480,60],[480,580],[480,320],[200,180]]){
      const spots=wavePositions(cell,pack,i,{x,y});
      assert.equal(new Set(spots.map(([a,b])=>a+","+b)).size,pack.length);
      for(const [a,b,type] of spots){
        assert(Math.hypot(a-x,b-y)>=C.door.clearance);
        const r=C[type]?.radius??C.enemyRadius;
        assert(!cell.pillars.some(([l,t,w,h])=>a>l-r&&a<l+w+r&&b>t-r&&b<t+h+r));
      }
    }
  });
}
assert(loops>0);
assert.equal(checked.size,16);
for(let stage=1;stage<=20;stage++){
  const f=makeFloor(77+stage,1,stage,true,true);
  assert.equal(f.tet,f.indoor);
  if(f.tet)for(const cell of f.cells)if(!cell.cleared)checkLayout(cell);
}
assert.equal(checked.size,20);
let shops=0;
for(let seed=0;seed<1000;seed++){
  const hasShop=()=>makeFloor(seed,1,1).cells.find(c=>c.type==="shop")?.id;
  const id=hasShop();
  assert.equal(id,hasShop());
  if(id!==undefined)shops++;
}
assert(shops>550&&shops<650);
console.log({shops,levels,waves,loops,indoorLayouts:checked.size});
