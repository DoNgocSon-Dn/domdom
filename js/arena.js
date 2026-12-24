// Vật thể trong phòng thuộc riêng một lượt, không ghi vào hdd_save.
"use strict";
const arena=(()=>{
  const motion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  const tau=2*Math.PI;
  let objects=[],boxes=[],lastHit=-1;
  const effects=[];
  const reduced=()=>!!motion?.matches;

  // Nằm giữa các hàng sinh quái. Giữ hành lang chữ thập thông thoáng,
  // chừa lối đi cho cả quái tinh anh cỡ lớn ở mỗi phía tường.
  function layout(cell){
    const result=[];
    let seed=(floor.seed+cell.id*3517+floor.stage*149)>>>0;
    const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const slots=[];
    for(let x=178;x<=782;x+=67)for(let y=154;y<=485;y+=66)slots.push([x,y]);
    for(const x of [96,864])for(const y of [134,209,431,506])slots.push([x,y]);
    const spawns=cell.sectors.flat();
    function put(kind,w,h,r){
      const start=roll(slots.length);
      for(let i=0;i<slots.length;i++){
        const [x,y]=slots[(start+i)%slots.length];
        if(Math.abs(x-C.width/2)<w/2+64||Math.abs(y-C.height/2)<h/2+64)continue;
        const gap=r?14:56;
        if(result.some(o=>Math.abs(x-o.x)<(w+o.w)/2+gap&&Math.abs(y-o.y)<(h+o.h)/2+gap))continue;
        if(cell.pillars.some(([a,b,c,d])=>x+w/2>a-gap&&x-w/2<a+c+gap&&y+h/2>b-gap&&y-h/2<b+d+gap))continue;
        if(!r&&spawns.some(([a,b])=>Math.abs(a-x)<w/2+25&&Math.abs(b-y)<h/2+25))continue;
        const box=r?null:[x-w/2,y-h/2,w,h];
        result.push({kind,x,y,w,h,r,box,hp:kind==="wall"?3:1,phase:"idle",left:1.4+roll(20)/10,hits:new Set()});
        return true;
      }
      return false;
    }
    const vertical=roll(2);
    if(!put("wall",vertical?14:60,vertical?60:14,0))put("wall",vertical?60:14,vertical?14:60,0);
    put("barrel",16,16,0);
    const lava=floor.biome===1||floor.indoor&&floor.biome===3;
    const vent=()=>put("lava",62,62,31),spikes=()=>put("spikes",52,52,26);
    if(lava)vent();else spikes();
    if(floor.stage>=6)spikes();
    return result;
  }

  function refresh(){
    boxes=roomData(room).pillars.concat(objects.filter(o=>o.box&&o.hp).map(o=>o.box));
  }
  function enter(n){
    objects=[];boxes=[];effects.length=0;lastHit=-1;
    if(!n)return;
    const c=cellOf(n);
    if(c.type==="fight"||c.type==="exit")objects=c.arena??=layout(c);
    refresh();
  }
  function emit(o,kind,life,r){
    if(effects.length===18)effects.shift();
    effects.push({x:o.x,y:o.y,kind,life,r,at:time});
  }
  function impact(pause,shake){
    if(reduced())return;
    freeze=Math.max(freeze,pause);
    flash=Math.max(flash,shake);
  }
  function hit(e,crit){
    if(!room)return;
    const boss=e.type==="boss",cell=cellOf(room);
    const finish=e.hp<=0&&(boss||e.elite||wave+1>=cell.waves.length&&!enemies.some(t=>t.hp>0));
    if(finish){
      emit(e,"finish",boss?.85:.55,boss?106:55);
      impact(boss?.085:.042,boss?.15:.085);
      lastHit=time;
    }else if(crit&&time-lastHit>.14){
      emit(e,"crit",.21,29);impact(.022,.065);lastHit=time;
    }
  }
  // Đoạn bay thật ở cả chiều đi lẫn khi gọi đóm về, kể cả đường cong lúc mưa.
  function fly(f,x,y){
    if(!room||warning>0)return;
    const dx=f.x-x,dy=f.y-y;
    for(const o of objects){
      if(!o.box||!o.hp||o.phase!=="idle"||f.hits.has(o))continue;
      let start=0,end=1;
      for(const [v,delta,r] of [[x-o.x,dx,o.w/2+C.flyRadius],[y-o.y,dy,o.h/2+C.flyRadius]]){
        if(!delta){if(Math.abs(v)>r)end=-1;continue}
        const a=(-r-v)/delta,b=(r-v)/delta;
        start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
      }
      if(start>end)continue;
      f.hits.add(o);
      if(o.kind==="barrel"){
        o.phase="warn";o.left=.8;o.r=86;
      }else if(--o.hp===0){
        emit(o,"rubble",.37,37);refresh();buildPaths();
      }else emit(o,"chip",.18,15);
    }
  }
  function scorch(o){
    if(typeof rescueParty!=="undefined")rescueParty.scorch(o);
    const barrel=o.kind==="barrel";
    for(const e of enemies.slice()){
      if(e.hp<=0||e.spawnWarning||o.hits.has(e)||dist(e,o)>e.r+o.r)continue;
      o.hits.add(e);damageEnemy(e,barrel?5:1);
    }
    if(!o.hits.has(p)&&dist(o,p)<=o.r+C.playerRadius){
      o.hits.add(p);hurt(1);
    }
  }
  function tick(dt){
    if(!room||mode!=="play")return;
    for(let i=effects.length-1;i>=0;i--)if(time-effects[i].at>=effects[i].life)effects.splice(i,1);
    for(const o of objects){
      if(!o.hp||o.kind==="wall")continue;
      if(o.kind==="barrel"){
        if(o.phase==="warn"&&(o.left-=dt)<=0){
          o.hp=0;refresh();buildPaths();emit(o,"explosion",.43,o.r);
          if(!doorOpen&&!warning)scorch(o);
          if(mode!=="play")return;
        }
        continue;
      }
      if(doorOpen||warning){o.phase="idle";o.left=Math.max(o.left,1);continue}
      o.left-=dt;
      if(o.left<=0){
        if(o.phase==="idle"){o.phase="warn";o.left=1}
        else if(o.phase==="warn"){o.phase="hot";o.left=o.kind==="lava"?.75:.45;o.hits.clear()}
        else{o.phase="idle";o.left=2.6;o.hits.clear()}
      }
      if(o.phase==="hot"){scorch(o);if(mode!=="play")return}
    }
  }

  // Cùng hình học với va chạm, chiếu lên sàn trong cả hai bộ hiển thị.
  function draw(g,webgl=false){
    if(!room)return;
    const still=reduced();
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function ring(x,y,r,c,w=2){
      g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    function line(a,b,c,d,color,w){
      g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineWidth=w;g.strokeStyle=color;g.stroke();
    }
    function shade(x,y,r,color){
      const light=g.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+"00");
      rect(x-r,y-r,r*2,r*2,light);
    }
    function warningRing(o){
      const r=o.r,f=1-Math.max(0,o.left)/(o.kind==="barrel"?.8:1);
      shade(0,0,r,"#ff472c88");
      ring(0,0,r,"#5d2131",5);ring(0,0,r,"#ff8554");
      if(!still)ring(0,0,r*f,"#ffd076",1.5);
      for(let j=0;j<4;j++){
        g.rotate(Math.PI*.5);
        line(-6,-r-2,0,-r+6,"#fff1c2",3);
        line(6,-r-2,0,-r+6,"#fff1c2",3);
      }
    }
    function wall(o){
      if(o.h>o.w)g.rotate(Math.PI/2);
      rect(-31,-8,62,20,"#211c31");
      for(let j=0;j<3;j++){
        const x=-30+j*20;
        rect(x,-7,19,16,"#453742");rect(x,-6,19,10,"#8b6046");
        rect(x,-7,19,3,"#e5b178");rect(x,1,19,3,"#bb8057");
        rect(x+3,-3,3,4,"#d09561");rect(x+15,5,3,3,"#8f6452");
      }
      for(let i=0;i<4-o.hp;i++){
        const x=[0,-20,20][i];
        for(const [c,w] of [["#442839",6],["#ffce75",2]]){
          line(x-4,-7,x+2,-2,c,w);line(x+2,-2,x-2,2,c,w);line(x-2,2,x+3,8,c,w);
        }
      }
    }
    function barrel(o){
      const lit=o.phase==="warn";
      rect(-10,-14,20,23,"#301927");
      rect(-8,-12,16,19,lit?"#ff8a24":"#ac2836");rect(-7,-12,4,18,lit?"#ffeb92":"#f45239");
      for(const y of [-12,-7,4]){
        rect(-10,y,20,3,"#492632");rect(-9,y,18,1,"#ffc065");rect(-7,y,5,1,"#fff1b0");
      }
      rect(-3,-16,6,4,"#392639");rect(-2,-14,3,3,"#ffdb8d");
      rect(-1,-5,3,5,"#fff4b5");rect(-1,1,3,2,"#fff4b5");
      if(lit){shade(0,-13,23,"#ff942674");rect(-2,-22,3,7,"#fff899");rect(-4,-20,7,3,"#ffda68")}
    }
    function floorTrap(o){
      const hot=o.phase==="hot",warn=o.phase==="warn",r=o.r;
      const c=hot?"#ff6332":warn?"#f59141":"#836458";
      g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle="#352133";g.fill();ring(0,0,r,c,3);
      if(o.kind==="spikes"){
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const x=i*13,y=j*13;
          rect(x-5,y-4,10,8,"#140f26");rect(x-4,y+3,8,2,c);
          if(hot){
            for(let k=0;k<4;k++)rect(x-5+k,y-3*k,10-2*k,4,"#ffbf83");
            rect(x-3,y-5,2,8,"#fff7dd");
          }else rect(x-2,y-2,4,4,warn?"#ffe284":"#93858c");
        }
      }else{
        for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
          if(i*i+j*j>6)continue;
          const x=i*10,y=j*10;
          rect(x-5,y-5,10,10,hot?"#ffb028":warn?"#f2611f":"#9b3f37");
          rect(x-5,y-4,8,8,hot?"#fa4924":warn?"#973b30":"#482b36");
          if((i+j)%3===0)rect(x-4,y-4,6,2,hot?"#fff58e":"#f89839");
        }
      }
      if(warn)warningRing(o);
      if(hot){shade(0,0,r*1.4,"#ffaf362e");ring(0,0,r,"#fff2af",2)}
    }
    g.save();
    for(const o of objects){
      if(!o.hp)continue;
      g.save();g.translate(o.x,o.y);
      if(webgl){if(o.phase==="warn")warningRing(o)}
      else if(o.kind==="barrel"){if(o.phase==="warn")warningRing(o);barrel(o)}
      else if(o.kind==="wall")wall(o);
      else floorTrap(o);
      g.restore();
    }
    for(const fx of effects){
      const t=(time-fx.at)/fx.life;
      if(t<0||t>=1)continue;
      const blast=fx.kind==="explosion",fin=fx.kind==="finish",crit=fx.kind==="crit";
      const tint=blast?"#ff7638":fin?"#ffdb65":crit?"#fff5ae":"#cc8e65";
      const {x,y,r}=fx,d=r*(still?.84:1-(1-t)**3);
      g.globalAlpha=1-t*t;
      if(fin||blast){
        shade(x,y,r*1.27,blast?"#ff4f29b9":"#ffce486b");
        ring(x,y,d,tint,1+3*(1-t));ring(x,y,d*.75,"#fff4bd",1.5);
      }
      if(crit||fin){
        const v=still?.8:Math.sin(Math.PI*t);
        line(x-d,y+d*.7,x+d,y-d*.7,"#ff6442",2+5*v);
        line(x-d,y+d*.7,x+d,y-d*.7,"#fff6b3",2);
        line(x-d*.52,y-d*.52,x+d*.52,y+d*.52,tint,1+2*v);
      }
      for(let i=0;i<(fin||blast?14:6);i++){
        const a=i*2.4,q=d*(.55+i%5*.16),s=2+(i%3);
        rect(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q),s,s,i%3?tint:"#fff6db");
      }
    }
    g.restore();
  }
  return {enter,fly,tick,draw,hit,objects:()=>objects,solids:()=>boxes,get reduced(){return reduced()}};
})();
