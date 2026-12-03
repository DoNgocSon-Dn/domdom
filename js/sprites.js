// Ảnh và bố cục hang cố định theo phòng.
"use strict";

const sprites={};
for(const name of ["player","chaser","shooter","boss_moth","floor_a","floor_b","floor_c","wall","rock","puddle","root","mushroom","pebbles"]){
  const image=new Image();
  image.onload=()=>{sprites[name]=image};
  image.src="assets/pixel/"+name+".png";
}

function caveHash(room,col,row){
  let h=Math.imul(room,73856093)^Math.imul(col,19349663)^Math.imul(row,83492791);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/0x100000000;
}

let caveDecor;
function decorateCell(layout,index){
  const n=index+1,px=C.pixel,items=[],blocked=layout.pillars.slice();
  function reserve(x,y,r){blocked.push([x-r,y-r,r*2,r*2])}
  reserve(...C.start,C.playerRadius);
  reserve(C.door.arrival,midY,C.playerRadius);
  for(const x of [C.wall,C.width-C.wall])reserve(x,midY,C.door.width/2+C.door.frame);
  for(const side of [-1,1])reserve((C.width+side*C.pickup.spacing)/2,midY+C.pickup.offsetY,C.pickup.radius);
  let seed=0;
  const random=()=>caveHash(n,++seed,n);
  for(const [name,[min,max]] of Object.entries(px.counts)){
    const size=name==="pebbles"||name==="mushroom"?px.small:px.tile;
    const count=min+Math.floor(random()*(max-min+1));
    for(let i=0;i<count;i++){
      let x,y;
      do{
        x=C.wall+Math.floor(random()*(C.width-2*C.wall-size));
        y=C.wall+Math.floor(random()*(C.height-2*C.wall-size));
        if(name==="root")y=random()<.5?C.wall:C.height-C.wall-size;
      }while(blocked.some(([l,t,w,h])=>x<l+w&&x+size>l&&y<t+h&&y+size>t));
      items.push({name,x,y,size,phase:random()});
      blocked.push([x,y,size,size]);
    }
  }
  return items;
}
