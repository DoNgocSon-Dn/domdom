"use strict";
// P2 chỉ gửi bit phím. Máy chủ quyết định va chạm, mục tiêu, sát thương và thời điểm hồi chiêu.
const companion=(()=>{
  const radius=8,range=246,pulseRadius=98;
  const motion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  let owner=null,cell=null,bug=null,shot=null,pulse=null,nextShot=0,nextPulse=0,qHeld=false;
  const trail=[];
  function reset(){
    cell=bug=shot=pulse=null;qHeld=false;trail.length=0;
    // Kết nối lại trong cùng lượt vẫn phải đợi hết hồi chiêu.
  }
  function arrive(){
    cell=cellOf(room);shot=pulse=null;trail.length=0;
    const sx=p.x>C.width/2?-1:1,sy=p.y>C.height/2?-1:1;
    const walls=solidBoxes();
    for(const [x,y] of [[47,22],[47,-25],[-47,22],[-47,-25],[0,49],[0,-49],[0,0]]){
      const a=clamp(p.x+sx*x,C.wall+radius,C.width-C.wall-radius);
      const b=clamp(p.y+sy*y,C.wall+radius,C.height-C.wall-radius);
      if(walls.some(([l,t,w,h])=>a>l-radius&&a<l+w+radius&&b>t-radius&&b<t+h+radius))continue;
      bug={x:a,y:b};return;
    }
    bug={x:p.x,y:p.y};
  }
  function tick(dt,bits){
    if(!room||mode!=="play")return;
    if(owner!==p){reset();owner=p;nextShot=nextPulse=0}
    if(cell!==cellOf(room))arrive();
    const dx=Number(!!(bits&2))-Number(!!(bits&1)),dy=Number(!!(bits&8))-Number(!!(bits&4));
    if(dx||dy){
      const step=dt*192/Math.hypot(dx,dy);
      move(bug,dx*step,dy*step,radius);
      if(!motion?.matches&&(!trail.length||time-trail[trail.length-1].at>.045)){
        trail.push({...bug,at:time});
      }
    }
    while(trail.length&&time-trail[0].at>.24)trail.shift();
    if((bits&16)&&!warning&&time>=nextShot){
      const enemy=nearestTarget(bug.x,bug.y,range);
      if(enemy){
        nextShot=time+.32;shot={...bug,at:time,tx:enemy.x,ty:enemy.y};
        damageEnemy(enemy,1);
      }
    }
    const q=!!(bits&32);
    if(q&&!qHeld&&time>=nextPulse){
      nextPulse=time+12;
      const gain=p.armor<p.maxArmor;
      if(gain){p.armor++;syncSkBars()}
      pulse={...bug,at:time,gain};
      if(!warning)areaHit(bug.x,bug.y,pulseRadius,2);
    }
    qHeld=q;
  }

  // Các khung cánh và thân đom đóm được vẽ nguyên điểm ảnh một lần.
  const frames=[];
  function sprite(frame){
    if(frames[frame])return frames[frame];
    const cv=document.createElement("canvas");cv.width=24;cv.height=20;
    const ctx=cv.getContext("2d");
    const inks={n:"#0c1740",b:"#224892",u:"#137cdc",c:"#2becff",l:"#a4ffff",w:"#fffdeb",g:"#ffcc59"};
    function stamp(rows,x,y,mirror=false){
      rows.forEach((row,j)=>[...row].forEach((a,i)=>{
        if(!inks[a])return;
        ctx.fillStyle=inks[a];ctx.fillRect(x+i,y+j,1,1);
        if(mirror)ctx.fillRect(23-x-i,y+j,1,1);
      }));
    }
    const wings=[
      ["nnnn","nlwlnn","nwlwlln","nlccllln",".nccuccln","..nbuuucn","...nnbuun",".....nnnn"],
      ["...nnn","..nlwln","..nwlln","..nlclln","..ncccln","...ncuun","...nbuun","....nbun",".....nnn"],
      ["..nnnnn",".nlwllln","nwwlcccln","nlccuuunn",".nubbbnn","..nnnn"]
    ];
    stamp(wings[frame],0,[3,0,6][frame],true);
    stamp(["..nnnnn",".nclccn","nlccun","ncbnn",".nn"],2,10,true);
    stamp([
      "..g...","..nn..","...nb.","....nn","..nnnn",".nbucc","nbuccu","nbwlnn",
      "nbwwnn",".nuccu","..nnbb",".ngnnn","..nucc","..nlww","..nllw","...ncc","....nn"
    ],6,1,true);
    return frames[frame]=cv;
  }
  const flat=(x,y,h)=>[x,y-h];
  function draw(g,project=flat){
    if(!room||!bug||owner!==p||cell!==cellOf(room)||mode==="slide")return;
    const still=motion?.matches;
    const hover=still?35:35+3*Math.sin(time*5);
    const [x,y]=project(bug.x,bug.y,hover);
    const [bx,by]=project(bug.x,bug.y,8);
    const scale=clamp(Math.abs(project(bug.x+24,bug.y,hover)[0]-x)/24,.78,1.35);
    function glow(cx,cy,r,color){
      const light=g.createRadialGradient(cx,cy,0,cx,cy,r);
      light.addColorStop(0,color);light.addColorStop(1,"#168bff00");
      g.fillStyle=light;g.fillRect(cx-r,cy-r,2*r,2*r);
    }
    function beam(a,b,c,d,width,color){
      g.beginPath();g.moveTo(a,b);g.lineTo(c,d);
      g.lineWidth=width;g.strokeStyle=color;g.stroke();
    }
    g.save();g.lineCap="round";
    if(pulse&&time-pulse.at<.63){
      const u=(time-pulse.at)/.63;
      const r=pulseRadius*(still?1:1-(1-u)**4);
      const [cx,cy]=project(pulse.x,pulse.y,10),[tx,ty]=project(p.x,p.y,25);
      g.globalAlpha=1-u*u;
      if(pulse.gain){
        beam(cx,cy,tx,ty,7,"#2baafa48");beam(cx,cy,tx,ty,2,"#cefaff");
        g.textAlign="center";g.font='bold 13px "Segoe UI",sans-serif';
        const lift=ty-41-(still?0:u*24);
        g.lineWidth=3;g.strokeStyle="#092648";g.strokeText("+1 giáp",tx,lift);
        g.fillStyle="#a1faff";g.fillText("+1 giáp",tx,lift);
      }
      // Chiếu vành nổ theo đúng bán kính thế giới ở mọi mức thu phóng.
      g.beginPath();
      for(let i=0;i<=40;i++){
        const a=i*tau/40,[sx,sy]=project(pulse.x+Math.cos(a)*r,pulse.y+Math.sin(a)*r,10);
        if(i===0)g.moveTo(sx,sy);else g.lineTo(sx,sy);
      }
      g.fillStyle="#30e4ff1a";g.fill();
      g.lineWidth=6;g.strokeStyle="#006bea95";g.stroke();
      g.lineWidth=2;g.strokeStyle="#baffff";g.stroke();
    }
    if(shot&&time-shot.at<.19){
      const u=(time-shot.at)/.19;
      const [ax,ay]=project(shot.x,shot.y,35),[tx,ty]=project(shot.tx,shot.ty,21);
      g.globalAlpha=1-u;
      beam(ax,ay,tx,ty,7,"#1879ffa8");beam(ax,ay,tx,ty,2,"#cdffff");
      const s=still?5:3+u*9;
      glow(tx,ty,18,"#78eaff");
      beam(tx-s,ty,tx+s,ty,2,"#e7ffff");beam(tx,ty-s,tx,ty+s,2,"#e7ffff");
    }
    for(const t of trail){
      const [a,b]=project(t.x,t.y,33);
      g.globalAlpha=Math.max(0,.86-(time-t.at)*3.5);
      g.fillStyle="#83f6ff";g.fillRect(Math.round(a)-2,Math.round(b)-2,4,4);
    }
    g.globalAlpha=1;
    g.beginPath();g.ellipse(bx,by,11*scale,5*scale,0,0,tau);
    g.fillStyle="#09183580";g.fill();g.lineWidth=1;g.strokeStyle="#6af6ff";g.stroke();
    glow(x,y+4,28*scale,"#31dfffad");
    const frame=still?0:[0,1,0,2][Math.floor(time*16)%4];
    const size=1.55*scale;
    g.imageSmoothingEnabled=false;
    g.drawImage(sprite(frame),Math.round(x-size*12),Math.round(y-size*10),Math.round(24*size),Math.round(20*size));
    const cd=Math.ceil(Math.max(0,nextPulse-time));
    const center=Math.round(x),top=Math.round(y-size*10)-17;
    const w=cd?50:36;
    g.fillStyle="#081835ee";g.fillRect(center-w/2,top,w,15);
    g.fillStyle=cd?"#3982cb":"#65ffff";g.fillRect(center-w/2,top+14,w*(1-cd/12),2);
    g.font='bold 11px "Segoe UI",sans-serif';g.textAlign="center";g.textBaseline="middle";
    g.fillStyle="#adfaff";g.fillText("P2",center-w/2+10,top+7);
    g.fillStyle=cd?"#d6e4fb":"#ffe277";g.fillText(cd?"Q "+cd:"Q",center+9,top+7);
    g.restore();
  }
  return {reset,tick,draw};
})();
