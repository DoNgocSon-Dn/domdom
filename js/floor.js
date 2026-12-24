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

// Tọa độ theo mặt sàn 960 × 640. Mỗi hệ có ba trận địa và một đấu trường
// rộng dùng cho trùm hoặc phòng nghỉ. Mỗi khối [x,y,w,h] có một khối đối diện.
function pairedPillars(...blocks){
  return blocks.concat(blocks.map(([x,y,w,h])=>[C.width-x-w,C.height-y-h,w,h]));
}
const indoorLayouts=[null,
  // Lò Rèn Dung Nham — các bệ lò ngang và cột đe.
  [
    pairedPillars([192,160,144,48],[592,224,48,48],[720,112,48,48]),
    pairedPillars([248,112,56,136],[600,144,152,56]),
    pairedPillars([144,224,112,48],[320,112,56,56],[624,160,136,48]),
    pairedPillars([176,144,112,48],[688,184,72,56])
  ],
  // Pháo Đài Băng — tường chắn dọc, đường vòng qua hai sườn.
  [
    pairedPillars([184,248,48,144],[320,136,48,112],[656,112,48,48]),
    pairedPillars([192,112,48,136],[320,352,48,152]),
    pairedPillars([128,144,56,56],[248,256,56,128],[344,112,48,64]),
    pairedPillars([192,128,48,104],[696,128,48,104])
  ],
  // Điện Tinh Tú — hai cung cột bao quanh vòng sao ở tâm.
  [
    pairedPillars([192,296,48,48],[264,160,48,48],[568,120,48,48]),
    pairedPillars([168,168,56,56],[320,240,48,48],[608,128,56,56]),
    pairedPillars([224,208,48,48],[344,112,48,48],[712,208,48,48]),
    pairedPillars([232,168,56,56],[672,168,56,56])
  ],
  // Đền Rêu Cổ — nền đền đứt đoạn, lối đi chéo giữa các bậc đá.
  [
    pairedPillars([152,168,96,56],[320,296,48,56],[624,112,64,64]),
    pairedPillars([184,280,64,80],[336,128,56,112],[608,160,96,48]),
    pairedPillars([144,144,56,56],[264,240,96,56],[600,112,64,64]),
    pairedPillars([168,128,80,72],[632,176,56,56])
  ]
];

// Các sân hội giữ lối giữa rộng, trống và mâm bánh nằm trên bệ.
const tetLayouts=[
  pairedPillars([124,130,64,56],[254,230,48,48],[620,124,96,56]),
  pairedPillars([192,264,80,80],[296,124,96,56],[678,134,64,64]),
  pairedPillars([164,204,56,64],[304,112,64,64],[604,212,64,48]),
  pairedPillars([212,132,88,64],[664,144,72,64])
];

function makeFloor(seed=Math.floor(Math.random()*0x100000000),biome,stage=1,indoorStart=false,tet=false){
  if(!Number.isInteger(seed)||biome!==undefined&&(!Number.isInteger(biome)||biome<1||biome>4))
    throw new RangeError("Seed phải là số nguyên và hệ phải từ 1 đến 4");
  let state=seed>>>0;
  function pick(items){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return items[Math.floor(state/0x100000000*items.length)];
  }
  const rolled=pick([1,2,3,4]);
  biome??=rolled;
  // Cả hai nhóm đều ở trong hầm. Cờ indoor chọn bộ phòng phế tích thay cho hang tự nhiên.
  tet=!!tet&&biome===1;
  const indoor=tet||(indoorStart?stage%5!==3:stage%5===2||stage%5===4);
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
  while(cells.length<10){
    const frontier=[];
    for(const c of cells)for(const [dir,[dx,dy]] of Object.entries(directions)){
      const x=c.gx+dx,y=c.gy+dy;
      if(x>=0&&x<4&&y>=0&&y<4&&!cells.some(o=>o.gx===x&&o.gy===y))frontier.push([c,dir]);
    }
    extend(...pick(frontier));
  }
  cells[0].type="entry";
  const exit=pick(cells.filter(c=>c.distance===Math.max(...cells.map(v=>v.distance))));
  const isBoss=tet||stage%5===0;
  exit.type=isBoss?"boss":"exit";
  // Ưu tiên phòng phụ ở nhánh cụt, giữ phòng đầu tiên sau lối vào để chiến đấu.
  for(const type of ["chest","shop","event"]){
    const options=cells.filter(c=>c.type==="fight"&&c.distance>1);
    const ends=options.filter(c=>Object.values(c.doors).filter(id=>id!==null).length===1);
    const c=pick(ends.length?ends:options);
    c.type=type;
    if(type==="event")c.event=pick(["spring","cache","shrine"]);
  }
  // Nối hai nhánh kề nhau để có đường vòng. Chênh đúng một tầng sâu
  // giữ nguyên khoảng cách từ lối vào và không tạo lối tắt vào phòng trùm.
  if(indoor){
    const links=[];
    for(const c of cells)for(const [dir,[dx,dy]] of Object.entries(directions)){
      if(c.id===0||c===exit||c.doors[dir]!==null)continue;
      const next=cells.find(v=>v.gx===c.gx+dx&&v.gy===c.gy+dy);
      if(next&&next!==exit&&next.distance===c.distance+1)links.push([c,dir,next]);
    }
    if(links.length){
      const [from,dir,to]=pick(links);
      from.doors[dir]=to.id;
      to.doors[opposite[dir]]=from.id;
    }
  }
  const layouts=[null,C.rooms[0].pillars,[[272,112,64,164],...C.rooms[1].pillars.slice(1)],C.rooms[2].pillars,[[260,180,60,68],[645,404,70,72],[608,180,42,38]]];
  let pattern=indoor?pick([0,1,2]):0;
  for(const c of cells){
    c.cleared=["entry","chest","shop","event"].includes(c.type);
    if(indoor){
      const openArena=c.cleared||c.type==="boss";
      c.pillars=(tet?tetLayouts:indoorLayouts[biome])[openArena?3:pattern++%3];
    }else c.pillars=layouts[biome];
    c.waves=[];
    c.level=Math.min(6,c.distance+Math.floor((stage-1)/5));
    if(c.cleared)continue;
    const boss=c.type==="boss";
    const waves=boss?1:2+Number(c.type==="exit"||stage>=11&&c.distance>=3);
    for(let wave=0;wave<waves;wave++){
      const count=boss?4+2*Math.floor(stage/5):Math.min(22,10+Math.floor((stage-1)*.6)+wave+Number(c.distance>=3));
      // Một trống giữ tuyến sau mỗi đợt. Hạn chế số đèn bắn xa giữa đám đông.
      const types=tet?C.tetFoes:C.biomeFoes[biome];
      const pack=Array.from({length:count},(_,i)=>{
        if(!tet)return i%4===0?types[0]:pick(types);
        if(i<types.length)return types[i];
        return i%7===0?"shooter":pick(["beetle","slug","bat"]);
      });
      if(boss)pack.unshift("boss");
      c.waves.push(pack);
    }
    // Xáo lưới một lần theo seed. Chọn điểm thật khi biết người chơi đang ở đâu.
    const sectors=[[],[],[],[]];
    for(let x=145;x<=815;x+=67)for(let y=121;y<=520;y+=66){
      if(c.pillars.some(([a,b,w,h])=>x>a-34&&x<a+w+34&&y>b-34&&y<b+h+34))continue;
      sectors[Number(x>=480)+2*Number(y>=320)].push([x,y]);
    }
    c.sectors=sectors.map(pool=>{
      const order=[];
      while(pool.length)order.push(pool.splice(pool.indexOf(pick(pool)),1)[0]);
      return order;
    });
  }
  // Mỗi màn có một phòng chiến đấu mở thêm một sự kiện khi đã dọn quái.
  // Ưu tiên nhánh cụt. Chọn sau khi tạo quái để không làm lệch seed của đợt.
  const side=cells.filter(c=>c.type==="fight"&&c.distance>1);
  const ends=side.filter(c=>Object.values(c.doors).filter(v=>v!==null).length===1);
  const chamber=pick(ends.length?ends:side);
  const kinds=["secret","vendor","trial","altar","toss","spring","forge","gate","nest","clock"];
  // Một vòng mười màn sẽ có đủ mười loại, thứ tự tùy điểm khởi hành.
  const origin=(biome-1-Math.floor((stage-1)/5)+4)%4;
  chamber.special=kinds[(stage-1+origin*3+(indoorStart?5:0))%kinds.length];
  if(tet){
    // Cửa đầu mở vào phố hội, những phòng sau không lặp lại chủ đề.
    const motifs=["khue","gong","pottery","peach","hat","cake","lotus","apricot"];
    for(const c of cells){
      c.motif=c.id===0?"bridge":c===exit?"drum":pick(motifs);
      if(c.id!==0&&c!==exit)motifs.splice(motifs.indexOf(c.motif),1);
    }
  }
  return {biome,stage,indoorStart,indoor,tet,seed:seed>>>0,cells,entry:0,exit:exit.id,boss:isBoss?exit.id:null,traversed:new Set()};
}

function wavePositions(cell,pack,index,player,occupied=[]){
  const pools=cell.sectors.map(points=>{
    const offset=index*5%points.length;
    return points.slice(offset).concat(points.slice(0,offset))
      .filter(([x,y])=>Math.hypot(x-player.x,y-player.y)>=C.door.clearance&&
        !occupied.some(e=>e.hp>0&&Math.hypot(x-e.x,y-e.y)<e.r+25));
  });
  // Ưu tiên trùm ở khoảng trống gần tâm, tránh tán cây sát vách hang.
  if(pack[0]==="boss"){
    const center=pools.flat().reduce((best,v)=>distToCenter(v)<distToCenter(best)?v:best);
    function distToCenter([x,y]){return Math.hypot(x-C.width/2,y-C.height/2)}
    const pool=pools.find(points=>points.includes(center));
    pool.splice(pool.indexOf(center),1);
    return [[...center,"boss"],...place(pack.slice(1))];
  }
  return place(pack);
  function place(types){
    // Khi các hộ vệ còn sống đã chiếm chỗ, chỉ triệu hồi số viện binh vừa khoảng trống.
    const capacity=pools.reduce((sum,points)=>sum+points.length,0);
    return types.slice(0,capacity).map((type,i)=>{
      let sector=(i+index)%4;
      while(!pools[sector].length)sector=(sector+1)%4;
      return [...pools[sector].pop(),type];
    });
  }
}
