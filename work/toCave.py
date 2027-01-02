from pathlib import Path
import re
p=Path('js/three-view.js')
s=p.read_text(encoding="utf-8")
def cut(start,end,repl='',after=''):
    global s
    i=s.index(start,s.index(after))
    j=s.index(end,i)
    s=s[:i]+repl+s[j:]
def sub(a,b):
    global s
    assert a in s, a
    s=s.replace(a,b)
cut('// Đá tự sinh lát liền','// Đá 3D pixel:')
cut('// ---------- Đảo:', 'const GAP=',"""// ---------- Nền hang gồ ghề, san phẳng ở ngưỡng cửa ----------
const RADII={hx:W/2+38,hy:H/2+60};
""")
cut('  const r=Math.pow(nx**8','const ISLE_LOOK=',"""  return Math.pow(nx**8+ny**8,1/8)+.04*Math.sin(ang*5+2+seed*1.7)+.03*Math.sin(ang*11+seed)+.06*(fbm(x/120,z/120,31+seed*7)-.5);
}
function heightAt(x,z){
  if(!isIsle(isleN))return 0;
  const edge=Math.min(x,W-x,z,H-z);
  const bump=5+(fbm(x/170,z/170,21+isleN*5)-.5)*8;
  return 1.2+(bump-1.2)*ease(clamp((edge-10)/40,0,1));
}
""")
s=re.sub(',shore:"[a-z]+"','',s)
sub('const M=ISLE.M,w=W+2*M,h=H+2*M,GW=w/S,GH=h/S,L=islandLook(n);','const GW=W/S,GH=Math.ceil(H/S),L=islandLook(n);')
sub('const x=q*S-M,z=y*S-M,r=islandR(x,z);','const x=q*S,z=y*S,r=islandR(x,z);')
cut('    if(r>1.02)return','    const path=pathDist',"""    if(r>.82+.09*n2&&pathDist(x,z)>56)return [biome===2?"ice":biome===4?"wet":"dirt",.27+.3*n2];
""")
cut('  const geo=new T.PlaneGeometry(w,h,120,96);','  m.position.set(W/2,0,H/2);',"""  const geo=new T.PlaneGeometry(W,H,120,96);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,shades=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+W/2,z=pos.getZ(i)+H/2;
    pos.setY(i,heightAt(x,z));
    const edge=Math.min(x,W-x,z,H-z);
    const light=.34+.66*ease(clamp((edge-9)/70,0,1));
    shades.push(light,light,light);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(shades,3));
  geo.computeVertexNormals();
  const tex=texOf(c),m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,vertexColors:true}));
""")
sub('floorPaint[n]={c,tex,off:M};','floorPaint[n]={c,tex};')
sub('const rooms=[],water={},trees=[];','const rooms=[],trees=[];')
sub('const g=new T.Group(),t=V.thick,gap=C.door.width/2;','const g=new T.Group();')
cut('  for(const dir of Object.keys(directions)){','  roomData(n).pillars.forEach(',after='function buildCave')
cut('  const lamps=[];', 'function buildIsland','  return {g};\n}\n',after='function buildCave')
cut('  // Viền bọt sóng quanh đảo.', '  // Cây 3D pixel-voxel thật')
sub('i<(n?20:16)','i<15')
sub('    tree(x,z);','    tree(x,z,z>H/2||i%3===0?["","bush3a","bush3s","","bush3"][biome]:null,.78);')
sub('  const [x,z]=roomPos(n);r.g.position','  if(n)cavern.enclose(n,r,{T,glowSprite,floorAura});\n  const [x,z]=roomPos(n);r.g.position')
cut('  const positions=[roomPos(0),','}\nfunction ensurePassages')
cut('    const stone=!isIsle(n);','    function beam(','''    const iron=new T.MeshLambertMaterial({color:"#60505c"});
''')
cut('    if(stone){','    const gates=[];',"""    cavern.tunnel(T,g,length,width,roomBiome(n),glowSprite);
""",after='function ensurePassages')
sub('7,wood);','7,iron);')
sub('5,wood);beam(g,lampX','5,iron);beam(g,lampX')
cut('  const wt=[texOf(img.dwater_a)', '  // Nhân vật là mô hình')
s=re.sub('^  (?:if\\(water.sea\\)|water\\.).*\\n','',s,flags=re.M)
sub('  // Carry light',"""  if(!hubWeight){
    lightTarget.bg.set("#090812");
    fill*=.94;keyLight*=.8;punctual*=1.22;
    directionTarget.set(-410,820,-210).normalize();
  }
  // Carry light""")
for a,b in [('ISLE_LOOK','TERRAIN_LOOK'),('ISLE.h','RADII.h'),('isIsle','hasRelief'),('isleN','terrainRoom'),('islandGround','chamberGround'),('buildIsland','buildGrotto'),('islandR','groundRadius'),('islandPaths','roomTrails'),('islandLook','terrainLook'),('đảo bên cạnh','phòng bên cạnh'),('phủ đảo','phủ phòng'),('gần hết đảo, chừa lối mòn và mép bờ','gần hết phòng, chừa lối mòn và chân vách'),('khắp đảo','khắp hang'),('mọi đảo','mọi phòng'),('Snowy Island','Snow Cavern')]:sub(a,b)
p.write_text(s,encoding='utf-8',newline='\n')
p=Path('js/dungeon-view.js')
s=p.read_text(encoding="utf-8")
cut('// Bốn đảo', '"use strict";','// Bốn phế tích dùng chung địa hình gồ ghề và cây voxel với các hang tự nhiên.\n')
s=re.sub('sea:"[^"]+",foam:"[^"]+",','',s)
sub('shore','rim')
sub('bán kính bờ','khoảng cách tới vách')
sub('islandGround','chamberGround')
cut('    if(r>1.02)','    const trail=')
sub('ở bờ bắc','ở vách bắc')
sub('sz=7;', 'sz=31;')
sub('theo dải bờ','sát chân vách')
sub('dọc bờ','dọc vách')
sub('heightAt(x,z)<-3','z<21||z>619')
sub('6+hash(i,20)*24,hash(i,34)<.21','26+hash(i,20)*15,hash(i,34)<.63')
sub('const x=12+hash(j,22)*24;', 'const x=27+hash(j,22)*15;')
sub('610+hash(i,36)*24','598+hash(i,36)*19')
p.write_text(s,encoding='utf-8',newline='\n')

