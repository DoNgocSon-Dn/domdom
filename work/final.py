exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
patch('floor',('for(let x=95;x<920;x+=77)for(let y=88;y<590;y+=79)','for(let x=145;x<=815;x+=67)for(let y=121;y<=520;y+=66)'),('  return pack.map((type,i)=>{','''  // Ưu tiên trùm ở khoảng trống gần tâm, tránh tán cây sát mép đảo.
  if(pack[0]==="boss"){
    const center=pools.flat().reduce((best,v)=>distToCenter(v)<distToCenter(best)?v:best);
    function distToCenter([x,y]){return Math.hypot(x-C.width/2,y-C.height/2)}
    const pool=pools.find(points=>points.includes(center));
    pool.splice(pool.indexOf(center),1);
    return [[...center,"boss"],...place(pack.slice(1))];
  }
  return place(pack);
  function place(types){return types.map((type,i)=>{'''),('    return [...pools[sector].pop(),type];\n  });','    return [...pools[sector].pop(),type];\n  })}'))
patch('three-view',('m.position.set(ox+u.rx+shake,boss?V.bossHeight','m.position.set(ox+u.rx+shake,Math.max(0,heightAt(u.rx,u.rz))+(boss?V.bossHeight'),('Math.sin(u.ph*.5)*4:0,oz+u.rz+V.feet);','Math.sin(u.ph*.5)*4:0),oz+u.rz+V.feet);'))
p=Path('index.html')
p.write_bytes(p.read_text('utf8').replace('js?v=20261213q','js?v=20261213r').encode())
