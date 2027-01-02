from pathlib import Path
p=Path('js/three-view.js')
s=p.read_text('utf8').replace('let x=23,y=28,z=18,rot=0,size=23','let x=23,y=28,z=32,rot=0,size=28')
s=s.replace('x=27*Math.cos(Math.PI*t);y+=65*4*t*(1-t);','x=33*Math.cos(Math.PI*t);y+=85*4*t*(1-t);z-=60*rise;')
s=s.replace('x=28*Math.cos(a);y=51+28*Math.sin(a);','x=35*Math.cos(a);y=51+28*Math.sin(a);z-=46*Math.sin(a);')
s=s.replace('x=32*Math.cos(a);y=23+48*rise;rot=-2*a;', '''m.position.y+=18*rise*rise;
      m.rotation.y+=tau*t*t*(3-2*t);
      x=38*Math.cos(a);y=23+48*rise;rot=-2*a;''')
s=s.replace('x=24+5*shake','x=31+5*shake')
s=s.replace('sp.position.lerp(prop.position,.85*Math.min(1,prop.scale.x/18));\n      sp.position.x+=14*Math.cos(orbit);\n      sp.position.y+=12*Math.sin(orbit);','''const mix=Math.min(1,prop.scale.x/20);
      sp.position.lerp(prop.position,mix);
      sp.position.x+=mix*23*Math.cos(orbit);
      sp.position.z+=mix*23*Math.sin(orbit);''')
s=s.replace('const fs=useLivingFf?9.4:13;', 'const fs=prop?8:useLivingFf?9.4:13;')
p.write_bytes(s.encode())
p=Path('index.html')
p.write_bytes(p.read_text('utf8').replace('three-view.js?v=20261213m','three-view.js?v=20261213n').encode())
