"use strict";

const directions={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
const opposite={n:"s",s:"n",e:"w",w:"e"};
var floor;
function cellOf(n){return floor?.cells[n-1]??null}
function roomBiome(n){return n?floor.biome:0}
function roomData(n){return cellOf(n)??{pillars:HUB.solids,waves:[]}}
function doorTarget(n,dir){
  if(!n)return null;
  if(n===floor.entry+1&&dir==="w")return 0;
  const id=cellOf(n).doors[dir];
  return id===null?null:id+1;
}

function makeFloor(seed=Math.floor(Math.random()*0x100000000),biome){
  if(!Number.isInteger(seed)||biome!==undefined&&(!Number.isInteger(biome)||biome<1||biome>4))
    throw new RangeError("Seed phải là số nguyên và hệ phải từ 1 đến 4");
  let state=seed>>>0;
  function pick(items){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return items[Math.floor(state/0x100000000*items.length)];
  }
  const rolled=pick([1,2,3,4]);
  biome??=rolled;
  const cells=[];
  function add(gx,gy,distance){
    const id=cells.length;
    cells.push({id,gx,gy,distance,level:distance,type:"fight",doors:{n:null,s:null,e:null,w:null},visited:false,cleared:false});
    return id;
  }
  // Cây mọc từ biên tây. Ba nhánh đầu giữ cho mọi seed đều có ngã rẽ.
  add(0,pick([1,2]),0);
  function extend(parent,dir){
    const [dx,dy]=directions[dir],id=add(parent.gx+dx,parent.gy+dy,parent.distance+1);
    parent.doors[dir]=id;
    cells[id].doors[opposite[dir]]=parent.id;
  }
  extend(cells[0],"e");
  const arms=["e","n","s"],first=pick(arms);
  extend(cells[1],first);
  extend(cells[1],pick(arms.filter(d=>d!==first)));
  while(cells.length<8){
    const frontier=[];
    for(const c of cells)for(const [dir,[dx,dy]] of Object.entries(directions)){
      const x=c.gx+dx,y=c.gy+dy;
      if(x>=0&&x<4&&y>=0&&y<4&&!cells.some(o=>o.gx===x&&o.gy===y))frontier.push([c,dir]);
    }
    extend(...pick(frontier));
  }
  cells[0].type="entry";
  const boss=pick(cells.filter(c=>c.distance===Math.max(...cells.map(v=>v.distance))));
  boss.type="boss";
  const others=cells.filter(c=>c.type==="fight"),ends=others.filter(c=>Object.values(c.doors).filter(id=>id!==null).length===1);
  pick(ends.length?ends:others).type="chest";
  const layouts=[null,C.rooms[0].pillars,[[272,112,64,164],...C.rooms[1].pillars.slice(1)],C.rooms[2].pillars,[[260,180,60,68],[645,404,70,72],[608,180,42,38]]];
  for(const c of cells){
    c.pillars=layouts[biome];
    c.cleared=c.type==="entry"||c.type==="chest";
    c.waves=[];
    if(c.type==="boss")c.waves=[[[840,120,"boss"]]];
    if(c.type!=="fight")continue;
    const points=[[155,98],[820,542],[820,98],[155,542],[220,150],[740,490],[740,150],[220,490],[300,95],[660,545]];
    for(let wave=0;wave<(c.distance>=3?2:1);wave++){
      const spots=points.slice();
      c.waves.push(Array.from({length:3+Math.floor(c.level/2)},(_,i)=>{
        const spot=pick(spots);
        spots.splice(spots.indexOf(spot),1);
        return [...spot,wave===0&&i===0?C.biomeFoes[biome][0]:pick(C.biomeFoes[biome])];
      }));
    }
  }
  return {biome,seed:seed>>>0,cells,entry:0,boss:boss.id,traversed:new Set()};
}
