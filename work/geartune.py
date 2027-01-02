exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
patch('relics',('for(let j=0;j<13;j++)frame(3+j,19-j,2,2,j%4===0?gold:bronze);','''for(let j=0;j<13;j++)frame(3+j,19-j,2,2,ink);
      for(let j=0;j<13;j++)pixel(3+j,19-j,2,2,j%4===0?item.color:gold);'''),('frame(3+i,10+i,2,2,gold);frame(18-i,10+i,2,2,gold);','pixel(3+i,10+i,2,2,gold);pixel(18-i,10+i,2,2,gold);'),('Mỗi vòng gây 2 sát thương','Mỗi vòng gây 2 sát thương'),('Làm chậm 70% quái gần bạn','Giảm 70% tốc độ của quái gần bạn'),('Hút 3 sát thương từ một mục tiêu.','Gây 3 sát thương lên một mục tiêu.'),('mỗi lượt gây 3 sát thương.','mỗi cánh gây 1,5 sát thương mỗi lượt.'))
patch('relic-combat',('    item.ready=time+item.cd;','    item.ready=time+item.cd;\n    fx(item,"cast",p,28,.44);'),('const list=near(p,C.range+60);','const list=near(p,C.range+60);\n      if(!list.length)return;'))
patch('relic-view',('    if(end){','''    if(kind==="cast"){
      ctx.translate(28,-44-u*22);
      ctx.shadowColor=i.color;ctx.shadowBlur=10;
      art(i,0,0,28+6*Math.sin(Math.PI*u));
    }else if(end){'''))
patch('relic-bag',('    if(!slots.length)return;','    if(!slots.length)return;\n    el("relic-ready").textContent="Sẵn sàng";'),('const origin=item.rank===4?', 'const origin=item.rank===4?'))
p=Path('index.html')
p.write_bytes(p.read_text('utf8').replace('js?v=20261213s','js?v=20261213t').encode())
