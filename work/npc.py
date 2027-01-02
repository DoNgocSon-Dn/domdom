from pathlib import Path
p=Path('js/three-view.js')
s=p.read_text('utf8').replace('function lifeFigure(m){',Path('../gestures.txt').read_text('utf8').replace('xooxxo oox','xoooxooox').replace('.replace(" ","")','').replace('Lộn qua làn cánh hoa','Đảo người trong làn cánh hoa')+'\nfunction lifeFigure(m){')
s=s.replace('const h=m.userData.life;m.visible=!h.hidden;for(const sp of m.userData.ffs??[])sp.visible=!h.hidden;if(h.hidden)return;', '''const h=m.userData.life;
  m.visible=!h.hidden;
  if(h.hidden){
    if(m.userData.prop)m.userData.prop.visible=false;
    for(const sp of m.userData.ffs??[])sp.visible=sp.userData.hl.visible=false;
    return;
  }''')
s=s.replace('  // Đom đóm riêng sinh hoạt','  const prop=lifeGesture(m,h);\n  // Đom đóm riêng sinh hoạt')
s=s.replace('    const fs=useLivingFf?', '''    if(prop){
      const orbit=time*3+i*tau/3;
      sp.position.lerp(prop.position,.85*Math.min(1,prop.scale.x/18));
      sp.position.x+=14*Math.cos(orbit);
      sp.position.y+=12*Math.sin(orbit);
    }
    const fs=useLivingFf?''')
p.write_bytes(s.encode())
p=Path('js/hero-life.js')
p.write_bytes(p.read_text('utf8').replace('h.timer=7+Math.random()*7','h.duration=h.timer=7+Math.random()*7').encode())
p=Path('index.html')
p.write_bytes(p.read_text('utf8').replace('hero-life.js?v=20261207m','hero-life.js?v=20261213a').replace('three-view.js?v=20261213l','three-view.js?v=20261213m').encode())
