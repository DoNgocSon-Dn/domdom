exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
patch('flow',('  if(room&&mode==="play"&&dungeonStation()){','''  const loot=room&&mode==="play"&&relicBag.nearby();
  if(loot){
    prompt.hidden=false;
    const text="E · Xem "+loot.item.name;
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  if(room&&mode==="play"&&dungeonStation()){'''),
('  if(!dungeonStation()||!nearStation())return;', '''  const loot=relicBag.nearby();
  if(loot){relicBag.inspectLoot(loot);return}
  if(!dungeonStation()||!nearStation())return;'''),
('    panel("Cửa hàng",rows.length?', '    relicBag.offerShop(c,rows);\n    panel("Cửa hàng",rows.length?'),
('  if(n&&!room){','  relicCombat.clear();\n  if(!n||!room)relicBag.reset(!!n);\n  if(n&&!room){'),
('      if(cell.bossDown)recordBossWin();','''      if(cell.bossDown){
        recordBossWin();
        relicBag.drop(cell,relics[19+floor.biome]);
      }'''))
patch('main',('    chest.opened=true;', '    chest.opened=true;\n    relicBag.drop(cellOf(room),relicBag.randomItem());'),('  tickHeroSkills(dt);','  if(room)relicBag.tick(dt);\n  tickHeroSkills(dt);'))
patch('input',('    launchFly();','    launchFly();\n    if(room)relicBag.attack();'),
('  if(e.code==="KeyF")','  if(mode==="relics")return;\n  if(e.code==="KeyF")'),
('  if(mode==="play"&&!room&&e.code==="Tab"){','''  if(mode==="play"&&(e.code==="KeyB"||room&&e.code==="KeyI")){
    e.preventDefault();if(!e.repeat)relicBag.openBook();return;
  }
  if(mode==="play"&&room&&e.code==="Tab"){
    e.preventDefault();if(!e.repeat)relicBag.swap();return;
  }
  if(mode==="play"&&!room&&e.code==="Tab"){'''))
patch('relic-bag',('  function tick(dt){','  function attack(){if(!p.shieldT)relicCombat.cast(slots[active])}\n  function tick(dt){'),('    if(triggers.size&&!p.shieldT)relicCombat.cast(item);','    if(triggers.size)attack();'),('  return {reset,tick,swap','  return {reset,attack,tick,swap'))
patch('render',('  drawDungeonStation(C.width/2,midY);','  drawDungeonStation(C.width/2,midY);\n  drawRelics(g);'))
patch('three-view',('  if(dungeonStation()){const [x,y,z]=screen','  if(room)drawRelics(g,(x,y,h)=>screen(ox,oz,x,y,h));\n  if(dungeonStation()){const [x,y,z]=screen'))
p=Path('index.html')
s=p.read_text('utf8').replace('<main><canvas','<link rel="stylesheet" href="relics.css?v=20261213s"><main><canvas')
s=s.replace('<div id="cover"','''<aside id="relic-hud" hidden aria-label="Trang bị trong hầm">
  <button class="relic-slot"></button><button class="relic-slot"></button>
  <button id="relic-open"><strong id="relic-name"></strong><span id="relic-ready"></span> · Tab đổi · B xem</button>
</aside>
<dialog id="relic-book" aria-labelledby="book-title">
  <div class="book-head"><h2 id="book-title">Sổ trang bị</h2><button id="relic-close" aria-label="Đóng sổ">Đóng · Esc</button></div>
  <div class="book-body">
    <div id="relic-grid"></div>
    <section id="relic-info" aria-live="polite"><figure></figure><small></small><h3></h3><p></p><strong></strong></section>
  </div>
  <footer>Giữ chuột trái hoặc Space để đánh · E xem và nhặt · Tab đổi món trong hầm · Trang bị chỉ dùng trong một lượt</footer>
</dialog>
<div id="cover"''')
s=s.replace('I: túi đồ · H:', 'I: túi đồ · B: sổ trang bị · H:')
s=s.replace('<script src="js/flow.js','''<script src="js/relics.js?v=20261213s"></script>
<script src="js/relic-combat.js?v=20261213s"></script>
<script src="js/relic-bag.js?v=20261213s"></script>
<script src="js/relic-view.js?v=20261213s"></script>
<script src="js/flow.js''')
for f in ['flow','input','main','render','three-view']:
 s=s.replace(f+'.js?v=20261213r',f+'.js?v=20261213s')
p.write_bytes(s.encode())
