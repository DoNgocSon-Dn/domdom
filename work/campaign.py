from pathlib import Path
import re
def read(f):return Path('js/'+f+'.js').read_text('utf8')
def write(f,s):Path('js/'+f+'.js').write_bytes(s.encode())
def patch(f,*pairs):
 s=read(f)
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 write(f,s)
s=read('floor').replace('0x100000000),biome){','0x100000000),biome,stage=1){').replace('cells.length<8','cells.length<10')
s=s[:s.index('  const boss=')]+'''  const exit=pick(cells.filter(c=>c.distance===Math.max(...cells.map(v=>v.distance))));
  const isBoss=stage%5===0;
  exit.type=isBoss?"boss":"exit";
  // Ưu tiên phòng phụ ở nhánh cụt, giữ phòng đầu tiên sau lối vào để chiến đấu.
  for(const type of ["chest","shop","event"]){
    const options=cells.filter(c=>c.type==="fight"&&c.distance>1);
    const ends=options.filter(c=>Object.values(c.doors).filter(id=>id!==null).length===1);
    const c=pick(ends.length?ends:options);
    c.type=type;
    if(type==="event")c.event=pick(["spring","cache","shrine"]);
  }
'''+s[s.index('  const layouts='):]
s=s[:s.index('    c.cleared=')]+'''    c.cleared=["entry","chest","shop","event"].includes(c.type);
    c.waves=[];
    c.level=Math.min(6,c.distance+Math.floor((stage-1)/5));
    if(c.cleared)continue;
    const boss=c.type==="boss";
    const waves=boss?1:2+Number(c.type==="exit"||stage>=11&&c.distance>=3);
    for(let wave=0;wave<waves;wave++){
      const count=boss?5+stage/5:Math.min(18,10+Math.floor((stage-1)/3)+wave+Number(c.distance>=3));
      const types=C.biomeFoes[biome];
      const pack=Array.from({length:count},(_,i)=>i%4===0?types[0]:pick(types));
      if(boss)pack.unshift("boss");
      c.waves.push(pack);
    }
    // Xáo lưới một lần theo seed. Chọn điểm thật khi biết người chơi đang ở đâu.
    const sectors=[[],[],[],[]];
    for(let x=95;x<920;x+=77)for(let y=82;y<590;y+=79){
      if(c.pillars.some(([a,b,w,h])=>x>a-34&&x<a+w+34&&y>b-34&&y<b+h+34))continue;
      sectors[Number(x>=480)+2*Number(y>=320)].push([x,y]);
    }
    c.sectors=sectors.map(pool=>{
      const order=[];
      while(pool.length)order.push(pool.splice(pool.indexOf(pick(pool)),1)[0]);
      return order;
    });
  }
  return {biome,stage,seed:seed>>>0,cells,entry:0,exit:exit.id,boss:isBoss?exit.id:null,traversed:new Set()};
}

function wavePositions(cell,pack,index,player){
  const pools=cell.sectors.map(points=>{
    const offset=index*5%points.length;
    return points.slice(offset).concat(points.slice(0,offset))
      .filter(([x,y])=>Math.hypot(x-player.x,y-player.y)>=C.door.clearance);
  });
  return pack.map((type,i)=>{
    const first=(i+index)%4;
    let sector=first;
    while(!pools[sector].length)sector=(sector+1)%4;
    return [...pools[sector].pop(),type];
  });
}
'''
write('floor',s)
patch('hub',('Chọn mùa hầm ngục để bắt đầu cuộc chinh phục:', 'Chọn mùa khởi đầu · 4 mùa, mỗi mùa 5 màn. Hạ trùm ở màn thứ 5 để mở cổng.'),*[('Màn '+str(i)+' · ','') for i in range(1,5)])
patch('enemies',('    earnCoins(45); // Phòng trùm cũng nhận 5 xu dọn phòng.\n    cellOf(room).cleared=doorOpen=true;\n    finish(true);','''    earnCoins(45);
    // Cổng chỉ mở sau khi dọn cả quân hộ vệ và viện binh.
    cellOf(room).bossDown=true;'''))
patch('systems',('  if(win){\n    save.inventory.ore++;','''  persist();
}
function recordBossWin(){
    save.inventory.ore++;'''),('q.ready=true;\n  }\n  persist();','q.ready=true;\n  persist();'))
patch('input',('if(mode==="play"&&!room&&e.code==="KeyE"&&!e.repeat)interactHub();','if(mode==="play"&&e.code==="KeyE"&&!e.repeat)(room?useDungeonStation:interactHub)();'))
patch('main',('  if(room&&doorOpen){','  if(room&&doorOpen){\n    updateHeroPrompt();'))
