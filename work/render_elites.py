from pathlib import Path
def read(f):return Path(f).read_text('utf8')
def write(f,s):Path(f).write_bytes(s.encode())
s=read('js/three-view.js')
s=s.replace('if(e.type!=="boss")for(let i=0;i<e.hp;i++)rect(x-7+i*5,y+16,4,3,"#ffe1c8");','drawFoeHealth(e,x,y+16,"#ffe1c8");')
s=s.replace('m.scale.set((1+bump)*(1+crawl),(1-bump)*(1-crawl*.6),(1+bump)/(1+crawl*.5));','''m.scale.set((1+bump)*(1+crawl),(1-bump)*(1-crawl*.6),(1+bump)/(1+crawl*.5)).multiplyScalar(foeScale(e));''')
s=s.replace('  if(room)drawRelics(g,','  if(room)drawEliteMarkers(g,(x,y)=>screen(ox,oz,x,y,8));\n  if(room)drawRelics(g,')
a=s.index('    const x=hudW/2-140;')
s=s[:a]+'''    drawBossGauge(g,boss,hudW);
'''+s[s.index('    if(boss.phase==="stun")',a):]
write('js/three-view.js',s)
s=read('js/render.js')
a=s.index('  if(boss){\n    const x=C.width/2-120;')
s=s[:a]+'''  if(boss)drawBossGauge(g,boss,C.width);
'''+s[s.index('\n}',a):]
s=s.replace('  if(age<C.pickup.labelTime){\n    g.save();','  drawEliteMarkers(g);\n  if(age<C.pickup.labelTime){\n    g.save();')
s=s.replace('C.pixel.boss:C.pixel.actor,e.facing','C.pixel.boss:C.pixel.actor*foeScale(e),e.facing')
s=s.replace('if(!boss)for(let i=0;i<e.hp;i++)rect(x-7+i*5,y+(e.type==="shooter"?23:19),4,2,"#e2c7bd");','drawFoeHealth(e,x,y+(e.type==="shooter"?23:19),"#e2c7bd");')
s=s.replace('for(let i=0;i<e.hp;i++)rect(x-7+i*5,y+23,4,2,"#ded1ed");','drawFoeHealth(e,x,y+23,"#ded1ed");')
s=s.replace('for(let i=0;i<e.hp;i++)rect(-7+i*5,19,4,2,"#e2a593");','drawFoeHealth(e,0,19,"#e2a593");')
s=s.replace('    poly([[x,y-19]', '    g.save();g.translate(x,y);g.scale(foeScale(e),foeScale(e));g.translate(-x,-y);\n    poly([[x,y-19]')
s=s.replace('    drawFoeHealth(e,x,y+23','    g.restore();drawFoeHealth(e,x,y+23')
s=s.replace('g.translate(x,y+bob);\n  poly([[-16','g.translate(x,y+bob);g.scale(foeScale(e),foeScale(e));\n  poly([[-16')
write('js/render.js',s)
s=read('js/tactics.js').replace('(e.type==="golem"?golemPaths:groundPaths).boxes','pathsFor(e).boxes')
write('js/tactics.js',s)
