"use strict";
// Vẽ theo tọa độ thế giới đã chiếu lên HUD, dùng chung với Canvas 2D.
function drawRelics(ctx,project=(x,y,h)=>[x,y-h]){
  if(!room||mode==="slide")return;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.lineCap="round";ctx.lineJoin="round";
  const xy=(o,h=18)=>project(o.x,o.y,h);
  function art(i,x,y,size){
    ctx.drawImage(i.art,Math.round(x-size/2),Math.round(y-size/2),size,size);
  }
  function arc(x,y,r,sy=1,a=0,b=tau,fill=false){
    ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,a,b);
    if(fill)ctx.fill();ctx.stroke();
  }
  function line(x,y,b,c){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b,c);ctx.stroke();
  }
  function dot(x,y,w=4){ctx.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w)}
  // Lõi sáng và viền đậm giữ tia phép rõ trên cả tuyết lẫn nền tối.
  function star(x,y,size,color){
    ctx.fillStyle=color;
    ctx.fillRect(x-size,y-1,size*2,2);ctx.fillRect(x-1,y-size,2,size*2);
    dot(x,y,Math.max(2,Math.round(size*.66)));
  }
  function flare(x,y,r,c){
    const gr=ctx.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,c+"b5");gr.addColorStop(.36,c+"57");gr.addColorStop(1,c+"00");
    ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function filament(i,w){
    for(const [c,t] of [[i.shade,w+3],[i.color,w],["#fffde4",Math.max(1.2,w*.34)]]){
      ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke();
    }
  }
  for(const d of relicCombat.effects){
    const {item:i,source,end,kind}=d;
    const u=clamp((time-d.start)/d.life,0,1),a=u*tau;
    const onFloor=["pool","snow","heal","clock","meteor","vortex","nova","burst","wind"].includes(kind);
    const height=onFloor?8:18;
    const [x,y]=xy(source,height),[tx,ty]=end?xy(end):[x,y];
    const scale=Math.abs(project(source.x+40,source.y,height)[0]-x)/40;
    const r=d.r*scale;
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,(1-u)*5);
    ctx.strokeStyle=ctx.fillStyle=i.color;ctx.lineWidth=2;
    ctx.shadowColor=i.shade;
    const shine=Math.sin(Math.PI*u),easeOut=1-(1-u)**3;
    if(onFloor&&r){
      // Chiếu đường biên xuống mặt đất theo đúng mức thu phóng.
      ctx.beginPath();
      for(let j=0;j<=48;j++){
        const b=tau*j/48,[xx,yy]=project(source.x+d.r*Math.cos(b),source.y+d.r*Math.sin(b),height);
        ctx.lineTo(xx-x,yy-y);
      }
      ctx.fillStyle=i.shade+"25";ctx.fill();
      ctx.strokeStyle=i.color+"c2";ctx.lineWidth=1.4;ctx.stroke();
      ctx.fillStyle=ctx.strokeStyle=i.color;
    }
    if(kind==="cast"){
      for(let k=0;k<6;k++){
        const b=tau*k/6+a*.17,z=12+easeOut*29;
        star(Math.cos(b)*z,Math.sin(b)*z*.46-4-u*14,5*(1-u),k%2?i.color:"#fffadd");
      }
      ctx.translate(28,-44-u*22);
      ctx.shadowColor=i.color;ctx.shadowBlur=10;
      art(i,0,0,28+6*Math.sin(Math.PI*u));
    }else if(end){
      const dx=tx-x,dy=ty-y;
      if(kind==="jump"){
        for(let k=5;k>=0;k--){
          const t=Math.max(0,u-k*.043);
          dot(dx*t,dy*t-65*Math.sin(Math.PI*t),10-k);
        }
        art(i,dx*u,dy*u-65*shine,38);
        arc(dx,dy,20,.64);
      }else if(kind==="drain"||kind==="copy"){
        ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(dx/2,dy/2-60,dx,dy);filament(i,3);
        for(let j=0;j<6;j++){
          const f=Math.max(0,u-j*.045);
          star(dx*f,dy*f-120*f*(1-f),10-j*1.55,j===0?"#fffdf9":i.color);
        }
      }else{
        const n=kind==="bolt"?10:1;
        const len=Math.hypot(dx,dy)||1;
        const beat=Math.floor(u*5);
        flare(dx,dy,32*(1-u)+12,i.color);
        ctx.beginPath();ctx.moveTo(0,0);
        for(let j=1;j<n;j++){
          const d=Math.sin(j*27.3+beat*3.7)*Math.min(13,len*.14),px=dx*j/n-dy*d/len,py=dy*j/n+dx*d/len;
          ctx.lineTo(px,py);
          if(j%4===2){ctx.lineTo(px-dy*.11,py+dx*.11);ctx.moveTo(px,py)}
        }
        ctx.lineTo(dx,dy);filament(i,5.6*(1-u)+1);
        for(let j=0;j<7;j++){
          const b=j*tau/7+dx,r=7+easeOut*(13+j*2);
          star(dx+r*Math.cos(b),dy+r*Math.sin(b),4*(1-u),i.color);
        }
        star(dx,dy,13*(1-u)+3,"#fffde5");
        if(kind==="bite")arc(dx,dy,15+u*14,.7);
      }
    }else if(["tower","familiar","mirror","heart","wing"].includes(kind)){
      flare(0,-15,30+shine*12,i.color);
      ctx.fillStyle=i.color;
      for(let j=0;j<3;j++)arc(0,0,21+3*Math.sin(a*3),.42,a+j*2.094,a+j*2.094+1.61);
      if(kind==="tower"){
        ctx.fillStyle=i.shade;ctx.fillRect(-8,-20,16,20);ctx.fillStyle=i.color;ctx.fillRect(-2,-20,4,20);
        for(let k=0;k<3;k++)arc(0,-k*6,15-k*2,.35);
      }
      if(kind==="mirror"){ctx.globalAlpha*=.8;arc(0,-20,18,1.4)}
      if(kind==="wing")ctx.rotate(.7*Math.sin(a*4));
      art(i,0,-18+4*Math.sin(a*2),d.r+(kind==="heart"?9*Math.sin(a*3):0));
    }else if(kind==="meteor"){
      arc(0,0,r,.68);arc(0,0,r*(1-u),.68);
      const t=1-u*u,mx=120*t,my=-244*t;
      for(let j=0;j<5;j++){
        const b=j*tau/5+a;
        star(Math.cos(b)*r,Math.sin(b)*r*.68,6,"#ffec96");
      }
      flare(mx,my,61,i.color);
      for(let j=10;j>=0;j--){
        ctx.fillStyle=j>5?i.shade:j>2?i.color:"#fff6a2";
        dot(mx+j*4+9*Math.sin(j+a*3),my-j*9,30-j*2);
        dot(mx+j*7-18,my-j*7,12-j);
      }
      ctx.fillStyle="#632934";dot(mx,my,30);ctx.fillStyle="#a04b31";dot(mx-5,my-2,18);
      star(mx+9,my+5,10,"#ffb346");
    }else if(kind==="vine"){
      for(let k=-1;k<=1;k++){
        ctx.beginPath();ctx.moveTo(k*10,12);
        ctx.bezierCurveTo(k*35,-15,-k*32,-20,k*12,-42*Math.sin(u*Math.PI));
        ctx.lineWidth=4;ctx.stroke();dot(k*12,-42*Math.sin(u*Math.PI),7);
      }
    }else if(kind==="curse"){
      ctx.translate(0,-28);ctx.rotate(a);
      ctx.strokeRect(-15,-15,30,30);arc(0,0,20);art(i,0,0,26);
    }else if(kind==="wind"){
      for(let k=0;k<6;k++)arc(0,-k*8,r*(.3+k*.11),.35,a+k,a+k+4.8);
    }else{
      const burst=["burst","nova","heal"].includes(kind);
      const radius=burst?r*(.12+.88*easeOut):r;
      if(burst||kind==="frost"){
        flare(0,0,r*.77+4,i.color);
        ctx.strokeStyle="#fff8ce";ctx.lineWidth=3*(1-u)+.5;
        for(let k=0;k<5;k++)arc(0,0,radius*.86,.72,k*tau/5+a*.14,k*tau/5+a*.14+.87);
        ctx.strokeStyle=i.color;
      }
      ctx.fillStyle=i.color+"20";
      arc(0,0,radius,.72,0,tau,true);
      ctx.fillStyle=i.color;
      if(kind==="clock"){line(0,0,Math.cos(a)*r*.78,Math.sin(a)*r*.55);line(0,0,0,-r*.45)}
      if(kind==="vortex")for(let k=0;k<3;k++)arc(0,0,r*(1-(u+k/3)%1),.72,a,a+5);
      for(let k=0;k<12;k++){
        const b=k*tau/12,px=radius*Math.cos(b),py=.72*radius*Math.sin(b);
        const phase=(u*2+k*.37)%1;
        switch(kind){
          case "frost":{
            const h=(12+18*(k%2))*shine;
            ctx.fillStyle=i.shade;ctx.beginPath();ctx.moveTo(px-6,py);ctx.lineTo(px+px*.14,py-h);ctx.lineTo(px+6,py);ctx.fill();
            ctx.fillStyle="#ccfcff";ctx.lineTo(px,py+3);ctx.lineTo(px+px*.14,py-h);ctx.fill();
            star(px,py-h,4,i.color);break;
          }
          case "snow":dot(px*.8,py*.8-85*(1-phase),5);break;
          case "ember":{
            const xx=px*.74+Math.sin(a*4+k)*3,yy=py*.66-phase*39;
            ctx.fillStyle=i.shade;dot(xx,yy,11-phase*7);ctx.fillStyle=k%2?"#fff086":i.color;dot(xx,yy+2,8-phase*6);break;
          }
          case "heal":line(px-5,py,px+5,py);line(px,py-5,px,py+5);break;
          case "pool":arc(px*(.42+phase*.5),py*.7-phase*12,phase*5);break;
          case "clock":line(px*.9,py*.9,px,py);break;
          case "vortex":dot(Math.cos(a+b)*radius*(1-phase),Math.sin(a+b)*radius*.72*(1-phase),5);break;
          default:line(px*.75,py*.75,px,py);star(px,py-26*shine*(k%3),5*(1-u),k%3?i.color:"#fffbe9");
        }
      }
    }
    ctx.restore();
  }
  for(const loot of cellOf(room).loot||[]){
    const i=loot.item,[x,y]=xy(loot,8),color=relicColors[i.rank];
    ctx.save();ctx.translate(x,y);ctx.strokeStyle=color;ctx.lineWidth=2;
    ctx.shadowColor=color;ctx.shadowBlur=9;arc(0,0,22,.46);
    art(i,0,-27+3*Math.sin(time*3),48);ctx.shadowBlur=0;
    ctx.font='bold 14px "Segoe UI",sans-serif';ctx.textAlign="center";
    ctx.lineWidth=4;ctx.strokeStyle="#101122";ctx.fillStyle=color;
    ctx.strokeText(i.name,0,-57);ctx.fillText(i.name,0,-57);ctx.restore();
  }
  ctx.restore();
}
