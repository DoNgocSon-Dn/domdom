"use strict";

// Năm đóm lá của Gió. Dùng lại cùng bộ cánh và vệt sáng trên cả hai trình vẽ.
const windFireflies=(()=>{
  function texture(paint){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=96;
    paint(canvas.getContext("2d"));
    return canvas;
  }
  const frames=Array.from({length:8},(_,i)=>texture(c=>{
    const lift=.5+.5*Math.sin(i*Math.PI/4);
    c.translate(48,48);
    for(const side of [-1,1]){
      c.save();
      c.scale(side,1);
      c.translate(4,-4);
      c.rotate(-.1-.73*lift);
      c.scale(1-.18*lift,1);
      // Lá nhọn, một mặt ngọc đậm, một mặt bắt nắng.
      const leaf=c.createLinearGradient(0,1,40,-17);
      leaf.addColorStop(0,"#008b77");leaf.addColorStop(.56,"#27e5ae");leaf.addColorStop(1,"#deffac");
      c.fillStyle=leaf;c.strokeStyle="#99ffdb";c.lineWidth=1.6;
      c.beginPath();c.moveTo(0,2);
      c.bezierCurveTo(4,-26,26,-10,40,-20);
      c.bezierCurveTo(32,-1,24,11,0,2);
      c.closePath();c.fill();c.stroke();
      c.fillStyle="#b6ffe5ac";c.strokeStyle="#f5ffde";
      c.beginPath();c.moveTo(0,2);
      c.bezierCurveTo(12,-7,26,-3,40,-20);
      c.bezierCurveTo(26,-10,4,-26,0,2);
      c.fill();
      c.beginPath();c.moveTo(0,2);c.bezierCurveTo(12,-7,26,-3,40,-20);c.stroke();
      c.restore();
    }
    // Cặp đuôi ngắn uốn theo nhịp cánh.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(-.28*lift);
      c.fillStyle="#75ffd9";c.beginPath();c.moveTo(5,2);
      c.bezierCurveTo(20,3,16,15,25,22);
      c.quadraticCurveTo(4,19,5,2);c.fill();c.restore();
    }
    const gold=c.createRadialGradient(-2,1,1,0,5,14);
    gold.addColorStop(0,"#ffffff");gold.addColorStop(.42,"#fffac7");
    gold.addColorStop(.73,"#ffda51");gold.addColorStop(1,"#ff9826");
    c.fillStyle=gold;c.shadowColor="#ffce51";c.shadowBlur=10;
    c.beginPath();c.ellipse(0,5,11,14,0,0,Math.PI*2);c.fill();
  }));
  const trail=texture(c=>{
    const mint=c.createLinearGradient(0,0,96,0);
    mint.addColorStop(0,"#6accff00");mint.addColorStop(.47,"#23ffb5ae");
    mint.addColorStop(.88,"#bdffe6");mint.addColorStop(1,"#fffaad");
    c.shadowColor="#14edaf";c.shadowBlur=10;c.fillStyle=mint;
    c.beginPath();c.moveTo(0,62);
    c.bezierCurveTo(31,31,52,57,96,32);
    c.lineTo(96,64);c.bezierCurveTo(58,59,26,38,0,62);c.fill();
    c.shadowBlur=0;c.fillStyle="#ffed94";
    for(const [x,y,r] of [[19,38,2.4],[40,66,3],[59,34,2]]){
      c.beginPath();c.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);c.fill();
    }
  });
  return {frames,trail};
})();
