exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
patch('flow',('    apply();c.claimed=true;closePanel();syncSkBars();','    const received=apply();c.claimed=true;closePanel();syncSkBars();'),('reward={name,at:time};beep','reward={name:typeof received==="string"?received:name,at:time};beep'),('      reward={name:runBuffs.at(-1).name,at:time};','      return runBuffs.at(-1).name;'),('  room=n;coinDrops=[];', '  document.querySelector("main").classList.toggle("dungeon",!!n);\n  room=n;coinDrops=[];'),('  el("season-banner").hidden=!season;', '  el("season-banner").hidden=!season||cell.type!=="entry";'),('  const info=doorOpen?', '  const info=doorOpen?'),('c.type==="boss"?"Trùm":"Đợt "', 'c.bossDown?"Viện binh":c.type==="boss"?"Trùm":"Đợt "'),('  if(c.type==="shop"||c.type==="event"&&!c.claimed)','  if(c.type==="shop"||(c.type==="event"&&!c.claimed))'))
for f in ['three-view','render']:
 patch(f,('el("coins").textContent=coins+save.coins','el("coins").textContent=room?coins:save.coins'))
patch('three-view',('280*boss.hp/C.boss.hp','280*boss.hp/(C.boss.hp*(runNight?1.1:1))'))
patch('floor',('for(let y=82;y<590;y+=79)','for(let y=88;y<590;y+=79)'),('    while(!pools[sector].length)sector=(sector+1)%4;','    for(let j=0;j<3&&!pools[sector].length;j++)sector=(sector+1)%4;\n    if(!pools[sector].length)throw new Error("Không đủ vị trí xuất hiện an toàn");'))
s=read('enemies')
a=s.index('    const formation=C.boss.reinforcements')
b=s.index('\n  }',a)
s=s[:a]+'''    const pack=C.boss.reinforcements.map((_,i)=>C.biomeFoes[floor.biome][i%C.biomeFoes[floor.biome].length]);
    enemies.push(...spawn(wavePositions(cellOf(room),pack,1,p),C.warning));'''+s[b:]
write('enemies',s)
p=Path('index.html')
s=p.read_text('utf8').replace('js?v=20261213p','js?v=20261213q')
s=s.replace('</style>','''
/* Chừa khoảng giữa màn hình cho thanh máu trùm. */
.dungeon header{display:grid;grid-template-columns:136px auto;gap:3px 12px;align-items:center;width:max-content;padding:7px 10px;background:#091225dd}
.dungeon #sk-vitals{grid-row:1/4}
.dungeon header :is(#resources,#hero-name,#swap-hero,#season,#vitals),.dungeon #hint{display:none}
.dungeon #wave{grid-column:1/3;color:#ffde8b;font-weight:700}
.dungeon #hero-skill{max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dungeon #hero-prompt{bottom:24px}
@media(max-width:960px){
  .dungeon header{grid-template-columns:136px;gap:4px;font-size:11px;padding:4px}
  .dungeon #wave{grid-column:1}
  .dungeon #hero-skill{display:none}
}
</style>''',1)
p.write_bytes(s.encode())
