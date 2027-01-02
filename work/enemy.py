from pathlib import Path
import re
def read(f): return Path(f).read_text('utf8')
def write(f,s): Path(f).write_bytes(s.encode())
def replace(f,*pairs):
 s=read(f)
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 write(f,s)
replace("js/config.js",('boss:{hp:130,radius:30','boss:{healthByZone:[150,250,400,600],radius:30'))
replace("js/floor.js",
 ('const count=boss?5+stage/5:Math.min(18,10+Math.floor((stage-1)/3)+wave+Number(c.distance>=3));','''const count=boss?4+2*stage/5:Math.min(22,10+Math.floor((stage-1)*.6)+wave+Number(c.distance>=3));'''),
 ('function wavePositions(cell,pack,index,player){','function wavePositions(cell,pack,index,player,occupied=[]){'),
 ('Math.hypot(x-player.x,y-player.y)>=C.door.clearance);','''Math.hypot(x-player.x,y-player.y)>=C.door.clearance&&
        !occupied.some(e=>e.hp>0&&Math.hypot(x-e.x,y-e.y)<e.r+25));'''),
 ('function place(types){return types.map','''function place(types){
    // Khi các hộ vệ còn sống đã chiếm chỗ, chỉ triệu hồi số viện binh vừa khoảng trống.
    const capacity=pools.reduce((sum,points)=>sum+points.length,0);
    return types.slice(0,capacity).map'''))
s=read("js/flow.js")
s=s[:s.index("function spawn(")]+s[s.index("function showCover("):]
write("js/flow.js",s)
replace('tests/campaign.cjs',('pack.length<=18','pack.length<=22'))
replace('js/main.js',
 ('  warning=Math.max(0,warning-dt);','''  warning=Math.max(0,warning-dt);
  if(room&&!warning&&enemies.length){
    tickEliteTraits(dt);
    planEnemyTactics();
  }'''),
 ('if(e.type==="boss")bossStep(e,enemyDt);else enemyStep(e,enemyDt);','''if(e.type==="boss")bossStep(e,enemyDt);
    else if(!stepEnemyTactics(e,enemyDt))enemyStep(e,enemyDt);
    if(mode!=="play")return;'''),
 ('if(contact&&dist(e,p)<e.r+C.playerRadius)hurt();','if(contact&&dist(e,p)<e.r+C.playerRadius)hurt(enemyPower(e));'),
 ('    hurt();','    hurt(s.damage);'))
replace("js/enemies.js",('function buildPaths(){','''const foePaths=new Map();
function pathsFor(e){
  if(!foePaths.has(e.r))foePaths.set(e.r,pathGraph(e.r));
  return foePaths.get(e.r);
}
function buildPaths(){
  foePaths.clear();'''),
 ('  golemPaths=pathGraph(C.golem.radius);','''  golemPaths=pathGraph(C.golem.radius);
  foePaths.set(C.enemyRadius,groundPaths);
  foePaths.set(C.golem.radius,golemPaths);'''),
 ('function waypoint(e){','function waypoint(e,target=tacticalGoal(e)){'),
 ('=e.type==="golem"?golemPaths:groundPaths;\n  let target=p;','=pathsFor(e);'),
 ('  for(const [l,t,r,b] of obstacles){','  if(target===p)for(const [l,t,r,b] of obstacles){'),
 ('  if(e.hp<=0)return;','  if(e.hp<=0||e.spawnWarning)return;'),
 ('  e.hp-=raw;','''  const absorbed=Math.min(raw,e.armor);
  e.armor-=absorbed;
  e.hp-=raw-absorbed;'''),
 ('if(e.hp<=0&&e.type!=="boss")coinDrops.push({x:e.x,y:e.y,value:1});','''if(e.hp<=0&&e.traits.includes("split"))splitElite(e);
  if(e.hp<=0&&e.type!=="boss"&&!e.isClone)coinDrops.push({x:e.x,y:e.y,value:e.elite==="mutant"?8:e.elite?5:1});'''),
 ('if(e.hp<=0)manaOrbs.push','if(e.hp<=0&&!e.isClone)manaOrbs.push'),
 ('value:e.type==="golem"||e.type==="boss"?','value:e.elite||e.type==="golem"||e.type==="boss"?'),
 ('if(e.hp<=0&&C.seasons','if(e.hp<=0&&!e.isClone&&C.seasons'),
 ('    earnCoins(45);','''    earnCoins(45);
    hazards=hazards.filter(h=>h.frog);'''),
 ('e.hp<=C.boss.hp*(runNight?1.1:1)*C.boss.reinforceAt','e.hp<=e.maxHp*C.boss.reinforceAt'),
 ('    for(let j=0;j<10;j++){\n      const a=j*tau/10;', '''    const ringCount=8+floor.stage/5*2;
    for(let j=0;j<ringCount;j++){
      const a=j*tau/ringCount;'''),
 ('    const pack=C.boss.reinforcements.map((_,i)=>C.biomeFoes[floor.biome][i%C.biomeFoes[floor.biome].length]);','''    const types=C.biomeFoes[floor.biome];
    const pack=Array.from({length:4+floor.stage/5},(_,i)=>types[i%types.length]);'''),
 ('wavePositions(cellOf(room),pack,1,p)','wavePositions(cellOf(room),pack,1,p,enemies)'),
 ('shots.push({x:', 'shots.push({damage:enemyPower(e),x:'),
 ('function hurt(){','function hurt(damage=1){'),
 ('if(inHazard(h,p))hurt();','if(inHazard(h,p))hurt(enemyPower(e));\n      if(mode!=="play")return;'),
 ('if(inHazard(e.hazard,p))hurt();','if(inHazard(e.hazard,p))hurt(enemyPower(e));'),
 ('<=e.slamR)hurt();','<=e.slamR)hurt(enemyPower(e));'),
 ('  if(e.timer<=0){\n    e.phase="warn";e.timer=b.warning;e.left','  if(e.timer<=0&&allowEnemyAttack(e)){\n    e.phase="warn";e.timer=b.warning;e.left'),
 ('!e.timer&&dist(e,p)<=g.range','!e.timer&&dist(e,p)<=g.range&&allowEnemyAttack(e)'),
 ('clearPath(e,p,groundPaths.boxes)','clearPath(e,p,pathsFor(e).boxes)'),
 ('d<=c.range+(spider?20:0))','d<=c.range+(spider?20:0)&&allowEnemyAttack(e))'),
 ('const step=spider&&visible?', 'const step=spider&&visible&&tacticalGoal(e)===p?'),
 ('s.lunge+e.r+C.playerRadius&&clearPath(e,p,pathsFor(e).boxes))','s.lunge+e.r+C.playerRadius&&clearPath(e,p,pathsFor(e).boxes)&&allowEnemyAttack(e))'),
 ('speed=s.speed*(!groundPaths.corners.includes(goal)?','speed=s.speed*(goal===p?'),
 ('if(!e.lock&&e.timer<=s.warning){','if(!e.lock&&e.timer<=s.warning&&clearPath(e,p,pathsFor(e).boxes)&&allowEnemyAttack(e)){'),
 ('e.timer=(enr?C.boss.period*.66:C.boss.period)*.75','e.timer=C.boss.period*(enr?.66:1)*.75*e.periodScale'),
 ('e.timer=enr?b.period*.72:b.period;', 'e.timer=b.period*(enr?.72:1)*e.periodScale;'),
 ('const spd=b.speed*(enr?1.32:1);','const spd=b.speed*e.speedScale*(enr?1.32:1);'),
 ('e.dashChain=enr?1:0;','e.dashChain=enr?(floor.stage>=15?2:1):0;'))
s=read('js/enemies.js')
s=s[:s.index('  if((p.armor??0)>0){')]+'''  const blocked=Math.min(p.armor||0,damage);
  p.armor-=blocked;
  p.hp=Math.max(0,p.hp-(damage-blocked));
  if(blocked)dmgPopups.push({x:p.x,y:p.y-16,val:"-"+blocked+" 🛡️",crit:false,shield:true,at:time});
  syncSkBars();
  if(!p.hp)finish(false);
}

'''+s[s.index('function batStep'):]
write('js/enemies.js',s)
s=read('index.html')
i=s.index('<script src="js/flow.js')
s=s[:i]+'''<script src="js/elites.js?v=20261214a"></script>
<script src="js/tactics.js?v=20261214a"></script>
<script src="js/elite-view.js?v=20261214a"></script>
'''+s[i:]
write('index.html',s)
