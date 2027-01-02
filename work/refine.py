from pathlib import Path
def patch(f,*pairs):
 p=Path("js/"+f+".js")
 s=p.read_text('utf8')
 for a,b in pairs:
  assert a in s, a
  s=s.replace(a,b)
 p.write_bytes(s.encode())
patch('elite-view',
 ('if(e.elite||e.type==="boss")return;', 'if(e.elite||e.type==="boss"||e.hp>=e.maxHp)return;'),
 ('  const labels=[];','''  const labels=[];
  const boss=enemies.find(e=>e.type==="boss"&&e.hp>0);
  if(boss){
    const [x,y]=project(boss.x,boss.y);
    const r=Math.abs(project(boss.x+boss.r+9,boss.y)[0]-x);
    const color=bossEnraged(boss)?"#ff713d":"#ffd470";
    ctx.save();
    ctx.lineWidth=3;ctx.strokeStyle=color;ctx.fillStyle=color;
    ctx.shadowColor="#38121a";ctx.shadowBlur=5;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,0,tau);ctx.stroke();
    // Vương miện đánh dấu trùm cả khi đứng giữa các hộ vệ.
    const cy=y-r*1.38-15;
    ctx.translate(x,cy);
    ctx.beginPath();ctx.moveTo(-10,-6);ctx.lineTo(-5,-1);ctx.lineTo(0,-9);
    ctx.lineTo(5,-1);ctx.lineTo(10,-6);ctx.lineTo(8,5);ctx.lineTo(-8,5);
    ctx.closePath();ctx.fill();ctx.fillRect(-8,7,16,2);
    ctx.restore();
    labels.push({left:x-13,right:x+13,top:cy-12,bottom:cy+11});
  }'''),
 ('    for(const other of labels){\n      if(left<other.right&&left+w>other.left&&top<other.bottom+2&&top+h>other.top-2)top=other.top-h-2;\n    }','''    for(let i=0;i<labels.length;){
      const other=labels[i++];
      if(left<other.right&&left+w>other.left&&top<other.bottom+2&&top+h>other.top-2){
        top=other.top-h-2;i=0;
      }
    }'''),
 ('  ctx.save();\n  ctx.font=', '  ctx.save();\n  if(width<720)ctx.translate(0,110);\n  ctx.font='))
patch('three-view',
 ('overlay.position.set(ox+W/2,.8,oz+H/2);','overlay.position.set(ox+W/2,isIsle(room)?11:.8,oz+H/2);'),
 ('e.type==="shooter"&&e.timer<=C.shooter.warning','e.type==="shooter"&&e.phase==="warn"'),
 ('scene.remove(m);billboards.delete(m);foes.delete(e)','disposeGroup(m);foes.delete(e)'),
 ('    m=buildModel(kind,unit)||buildModel(fallback,unit);scene.add(m);foes.set(e,m);','''    m=buildModel(kind,unit)||buildModel(fallback,unit);
    if(boss||e.elite)selfLit(m.mat,boss?.56:.32);
    scene.add(m);foes.set(e,m);'''),
 ('boss?"#101010":near?', 'boss?(bossEnraged(e)?"#702909":"#3b2220"):near?'))
patch('render',('e.timer<=C.shooter.warning','e.phase==="warn"'))
patch('enemies',('    e.timer-=dt;\n    if(!e.lock','    e.timer=Math.max(0,e.timer-dt);\n    if(!e.lock'))
patch('floor',('''    const first=(i+index)%4;
    let sector=first;
    for(let j=0;j<3&&!pools[sector].length;j++)sector=(sector+1)%4;
    if(!pools[sector].length)throw new Error("Không đủ vị trí xuất hiện an toàn");
    return [...pools[sector].pop(),type];
  })}''','''      let sector=(i+index)%4;
      while(!pools[sector].length)sector=(sector+1)%4;
      return [...pools[sector].pop(),type];
    });
  }'''))
patch('config',('    reinforcements:[[155,98],[480,96],[862,98],[155,542],[480,544],[862,542]],\n',''))
patch('elites',
 ('  const baseDamage=zone===3||zone===2&&(heavy||elite)||zone===1&&heavy?2:1;', '''  const hardHit=zone===3||(zone>=1&&heavy)||(zone>=2&&elite);
  const baseDamage=hardHit?2:1;'''),
 ('  const offset=(seed+room+wave+stage+(reinforcing?3:0))%unlocked;', '  const offset=(seed+room+wave+stage+(reinforcing?3:0))%unlocked;'))
