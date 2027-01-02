exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
for f in ['render','three-view']:
 s=read(f)
 s=re.sub(r'  el\("wave"\).textContent=.*','  el("wave").textContent=dungeonHud();',s)
 if f=='render':
  s=s.replace('  pedestals(false);','  drawDungeonStation(C.width/2,midY);\n  pedestals(false);')+'\n'+Path('../draw.txt').read_text('utf8')
 else:
  s=s.replace('  for(const item of pickups){const [x,y,z]=screen','  if(dungeonStation()){const [x,y,z]=screen(ox,oz,W/2,midY,6);if(z<1)drawDungeonStation(x,y)}\n  for(const item of pickups){const [x,y,z]=screen')
 write(f,s)
p=Path('index.html')
s=p.read_text('utf8')
for f in ['hub','floor','flow','enemies','systems','input','render','main','three-view']:
 s=re.sub(r'js/'+f+r'\.js[^"]*"', 'js/'+f+'.js?v=20261213p"',s)
p.write_bytes(s.encode())
