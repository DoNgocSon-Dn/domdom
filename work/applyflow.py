exec(open('../campaign.py',encoding='utf8').read().split("s=read('floor')")[0])
s=read('flow')
s=s.replace('let runBuffs=[];', 'let runBuffs=[],spentCoins=0;\n'+Path('../stations.txt').read_text('utf8'))
s=s.replace('  prompt.hidden=!nearest;', '''  if(room&&mode==="play"&&dungeonStation()){
    prompt.hidden=false;
    const text=(nearStation()?"E · ":"Đến giữa phòng · ")+dungeonStation();
    if(prompt.textContent!==text)prompt.textContent=text;
    return;
  }
  prompt.hidden=!nearest;''')
s=s.replace('  coins=0;','  coins=spentCoins=0;runBuffs=[];').replace('baseCoins=coins=0;','baseCoins=coins=spentCoins=0;')
s=s.replace('season?season.name+": "+season.text','season?"Màn "+stageName()+" · "+season.name+" · "+season.text')
s=s.replace('pickups=names.map((name,index)=>({name,index,x:(C.width-C.pickup.spacing)/2+index*C.pickup.spacing,y:midY+C.pickup.offsetY}));','''const choices=runPerks.filter(v=>!runBuffs.includes(v)).slice(0,2);
    pickups=choices.map((perk,index)=>({name:perk.name,perk,index,x:C.width/2+(index-(choices.length-1)/2)*C.pickup.spacing,y:midY+C.pickup.offsetY}));''')
s=s.replace('  const formation=roomData(room).waves[++wave];','  const cell=cellOf(room),formation=cell.waves[++wave];')
s=s.replace('    if(!cellOf(room).cleared)earnCoins(5);','''    if(!cell.cleared){
      earnCoins(5);
      if(cell.bossDown)recordBossWin();
    }''')
s=s.replace('    shots=[];\n    p.hp=', '    shots=[];hazards=[];\n    updateHeroPrompt();drawMinimap();\n    p.hp=')
s=s.replace('enemies=spawn(formation);','enemies=spawn(wavePositions(cell,formation,wave,p));')
s=s.replace('level=cell?.type==="fight"?cell.level:0','level=cell?.level??0')
s=s.replace('1+.08*level,periodScale=Math.max(.55,1-.07*level)','1+.045*level,periodScale=1-.04*level')
s=s[:s.index('  if(item.index===0)')]+'''  grantPerk(item.perk);
'''+s[s.index('  reward={name:item.name'):]
s=s.replace('  enterRoom(0,true);','  runBuffs=[];returnScale=1;selectHero(selectedHero);\n  enterRoom(0,true);')
s=s.replace('showCover(win?"Bạn đã thắng!":"Bạn đã thua ở phòng "+finishedRoom);','showCover(win?"Đã chinh phục 20 màn!":"Dừng ở màn "+stageName()+" · Phòng "+finishedRoom);')
s=s.replace('el("map-name").textContent=C.seasons[floor.biome].name;', 'el("map-name").textContent=stageName()+" · "+C.seasons[floor.biome].name;')
s=s.replace('    if(!c.visited){ctx.font=', '''    if(["shop","event","exit","boss"].includes(c.type)){
      ctx.fillStyle=c.id===floor.exit?"#ffe383":"#9ef7e1";ctx.fillRect(x-10,y-10,20,20);
      ctx.fillStyle="#101523";ctx.font="bold 15px sans-serif";ctx.textAlign="center";
      ctx.fillText(({shop:"$",event:"✦",exit:"➜",boss:"♛"})[c.type],x,y+5);
    }
    else if(!c.visited){ctx.font=''').replace('ctx.beginPath();ctx.arc(x,y,2,0,tau);ctx.fill()','')
s=s.replace('    else if(c.type==="boss"){ctx.beginPath();ctx.moveTo(x-7,y-6);ctx.lineTo(x-4,y+4);ctx.lineTo(x+4,y+4);ctx.lineTo(x+7,y-6);ctx.stroke()}','')
write('flow',s)
patch('systems',('coins=Math.floor(baseCoins*(runNight?1.5:1));','coins=Math.floor(baseCoins*(runNight?1.5:1))-spentCoins;'),('coins=baseCoins=0;','coins=baseCoins=spentCoins=0;'))
