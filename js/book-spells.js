"use strict";
// Phép sách dùng đồng hồ mô phỏng. Toạ độ mặt đất và độ cao được chiếu
// qua camera hiện hành để vệt phép bám sàn khi zoom hoặc đi qua cửa.
function drawBookSpell(ctx,d,project,webgl){
  const {item,source,end,kind}=d;
  const age=time-d.start,u=clamp(age/d.life,0,1),fade=clamp((1-u)*5,0,1);
  const {sin,cos,PI}=Math,white="#fffbdc",gold="#ffe394",ink=item.shade,light=item.color;
  const spin=arena.reduced?0:age;
  let cx=source.x,cy=source.y;
  if(kind==="wind"){
    const f=Math.min(1,(1+age/d.interval)/d.count);
    cx+=(end.x-cx)*f;cy+=(end.y-cy)*f;
  }
  const [x,y]=project(cx,cy,3),s=Math.abs(project(cx+40,cy,3)[0]-x)/40;
  if(!s||!fade)return;
  const depth=Math.abs(project(cx,cy+30,3)[1]-y)/(30*s);
  const height=Math.abs(project(cx,cy,33)[1]-y)/(30*s);
  const out=t=>1-(1-clamp(t,0,1))**3;
  const polar=(a,r,h=0)=>[r*cos(a),depth*r*sin(a)-height*h];
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha*=fade;
  const alpha=ctx.globalAlpha;
  function glow(x,y,r,c,power){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);g.addColorStop(1,c+"00");
    ctx.globalAlpha=alpha*power;ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=alpha;
  }
  function fill(c,k=1){
    ctx.fillStyle=c;ctx.globalAlpha=alpha*k;ctx.fill();ctx.globalAlpha=alpha;
  }
  function stroke(c,w,k=1){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.globalAlpha=alpha*k;ctx.stroke();ctx.globalAlpha=alpha;
  }
  function ring(r,c,w,k,a=0,b=tau,sy=depth){
    ctx.beginPath();ctx.ellipse(0,0,r,r*sy,0,a,b);stroke(c,w,k);
  }
  function gem(x,y,w,h,a,c){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(w,0);ctx.lineTo(0,h);ctx.lineTo(-w,0);ctx.closePath();
    fill(c);ctx.restore();
  }
  function glint(x,y,r,c=white){
    if(r<.2)return;
    gem(x,y,r*.23,r,0,c);gem(x,y,r*.75,r*.19,0,c);
  }
  function leaf(x,y,r,a,c){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.89,r,0);
    ctx.quadraticCurveTo(0,r*.89,-r,0);fill(c);
    ctx.beginPath();ctx.moveTo(-r*.7,0);ctx.lineTo(r*.76,0);stroke(white,.85,.85);
    ctx.restore();
  }
  // A pair of sampled edges gives each stroke a taper and a bright leading edge.
  function ribbon(curve,width,c,k,steps=30){
    const back=[];
    ctx.beginPath();
    for(let i=0;i<=steps;i++){
      const t=i/steps,[px,py]=curve(t),[nx,ny]=curve(t+.001);
      const w=width*Math.pow(Math.max(0,sin(PI*t)),.72)/(Math.hypot(nx-px,ny-py)||1);
      const dx=(ny-py)*w,dy=(px-nx)*w;
      ctx.lineTo(px+dx,py+dy);back.push([px-dx,py-dy]);
    }
    for(let j=steps;j>=0;j--)ctx.lineTo(...back[j]);
    ctx.closePath();fill(c,k);
  }
  function pages(){
    const open=out(u*4),lift=out(u*1.6);
    ctx.translate(50,-48-lift*24);
    ctx.rotate(-.18+.12*sin(spin*5));ctx.scale(.55+.45*open,.55+.45*open);
    glow(0,-2,35,light,.44);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(16,5);ctx.lineTo(15,-9);ctx.lineTo(0,-5);ctx.closePath();
      fill(ink);stroke(gold,1.6);
      ctx.beginPath();ctx.moveTo(0,5);ctx.quadraticCurveTo(5,1,14,2);ctx.lineTo(13,-11);
      ctx.quadraticCurveTo(6,-12,0,-7);ctx.closePath();fill(white);
      for(let j=0;j<3;j++){
        ctx.beginPath();ctx.moveTo(3,j*3-6);ctx.lineTo(10-(j%2)*2,j*3-7);stroke(ink,1,.76);
      }
      ctx.restore();
    }
    const flip=spin*PI*5;
    ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(12*cos(flip),1-6*sin(flip)**2);
    ctx.lineTo(12*cos(flip),-10-6*sin(flip)**2);ctx.lineTo(0,-7);ctx.closePath();fill("#fff5bf");
    gem(0,6,3,4,0,light);
    for(let i=0;i<5;i++){
      const t=(u+i*.37)%1;
      glint(sin(i*17+t)*16,-8-t*20,4*sin(t*PI),i%2?light:white);
    }
  }
  function mirror(){
    const born=out(age/.22),last=clamp((d.life-age)/.33,0,1),pulse=out((time-(d.shot??-9))/.33);
    const r=24*born*(.72+.28*last);
    glow(0,0,40,ink,.4);
    ring(r,light,1.3,.82);ring(.84*r,"#f1dfff",.8,.69);
    for(let j=0;j<6;j++){
      const a=j*tau/6+spin*1.8;
      gem(...polar(a,r),2.5,4,a+PI/2,j%2?light:white);
      const t=(u*1.7+j*.38)%1;
      glint(...polar(a,r*.95,80*t),5*sin(t*PI),j%2?light:white);
    }
    if(!webgl){
      ctx.save();ctx.globalAlpha*=.72;ctx.translate(0,-7);
      ctx.filter="sepia(1) hue-rotate(220deg)";drawHeroAtlas2D();ctx.restore();
    }
    glow(0,-23,26,light,.42*(1-pulse));
    for(const sign of [-1,1])ribbon(t=>[sign*(r*.74+8*sin(PI*t)),5-t*(34+14*born)],1.7,light,.6*last);
  }
  function ray(){
    const [ex,ey]=project(end.x,end.y,19);
    const dx=(ex-x)/s,dy=(ey-y)/s,sy=-height*34;
    const len=Math.hypot(dx,dy-sy)||1,nx=(dy-sy)/len,ny=-dx/len;
    const mid=t=>[t*dx,sy+(dy-sy)*t-16*t*(1-t)];
    const k=1-u;
    ribbon(mid,5*k+1,ink,.62);
    for(const side of [-1,1])ribbon(t=>{
      const [px,py]=mid(t),w=side*sin(PI*t)*sin(tau*t+spin*18)*8;
      return [px+nx*w,py+ny*w];
    },1.6*k+.4,light,.95);
    ribbon(mid,2*k+.5,"#fff5ff",1);
    glow(dx,dy,31*k+5,light,.68);glint(dx,dy,15*k+2);
    glint(...mid(out(u)),7*k+2);
    for(let j=0;j<6;j++){
      const a=j*tau/6+.52,r=6+out(u)*(j%2?15:25);
      gem(dx+cos(a)*r,dy+sin(a)*r,2*k,7*k,a+PI/2,j%2?light:white);
    }
  }
  function heal(){
    const bloom=out(age/.48),r=d.r*(.14+.86*bloom),k=1-u;
    ctx.save();ctx.scale(1,depth);
    const halo=ctx.createRadialGradient(0,0,0,0,0,r);
    halo.addColorStop(0,"#59ffbf12");halo.addColorStop(.72,"#41dfa823");halo.addColorStop(1,"#85ffb477");
    ctx.beginPath();ctx.arc(0,0,r,0,tau);fill(halo,k);
    // Eight interleaved petals bloom out of the impact centre.
    for(let j=0;j<8;j++){
      ctx.save();ctx.rotate(j*PI/4+.24*spin);
      ctx.beginPath();ctx.moveTo(18,0);
      ctx.bezierCurveTo(r*.45,-r*.26,r*.72,-r*.24,r*.91,0);
      ctx.bezierCurveTo(r*.72,r*.24,r*.45,r*.26,18,0);
      fill("#5affb6",.13*k);stroke("#a9ffe1",1.6,.63*k);
      ctx.beginPath();ctx.moveTo(.72*r,0);ctx.lineTo(.86*r,0);stroke(white,1.5,.7*k);
      gem(r,0,3.2,6,PI/2,gold);
      ctx.restore();
    }
    ctx.restore();
    ring(r,"#138e79",5,.48*k);ring(r,"#dcfff3",2,.9);
    ring(r*.95,light,1.2,.78);
    for(let j=0;j<4;j++){
      const a=j*PI/2-spin*.7;
      ring(r*.78,gold,1.6,.91,a,a+1.07);
      glint(...polar(a,r*.78),5);
    }
    for(let j=0;j<16;j++){
      const t=clamp((u-.012*(j%6))*1.25,0,1),a=j*2.4+spin*.64;
      const [px,py]=polar(a,r*(.44+.13*(j%5)),t*(45+j%3*20));
      const size=sin(t*PI)*(5+j%3);
      if(j%3===1){
        glow(px,py,15,light,.42);ctx.beginPath();
        ctx.moveTo(px-size,py);ctx.lineTo(px+size,py);ctx.moveTo(px,py-size);ctx.lineTo(px,py+size);
        stroke("#157b62",5,.8);stroke("#ebffb0",2.6);
      }else leaf(px,py,size,a+spin*2,j%3?"#61f7a3":"#eaff9e");
    }
    // Shield rises with the caster, while the pulse stays where armour was restored.
    const [hx,hy]=project(p.x,p.y,3);
    ctx.translate((hx-x)/s,(hy-y)/s-64-out(u)*24);
    const z=.6+.4*out(u*5)+.09*sin(PI*u);
    ctx.scale(z,z);glow(0,0,32,light,.55);
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      for(let j=0;j<3;j++)leaf(16+5*(2-j),j*5-6,9-1.6*j,-.58,j===0?white:light);
      ctx.restore();
    }
    ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(13,-9);ctx.quadraticCurveTo(13,8,0,16);
    ctx.quadraticCurveTo(-13,8,-13,-9);ctx.closePath();fill("#13775f");stroke(gold,2);
    ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(10,-7);ctx.quadraticCurveTo(9,5,0,12);fill("#49cf93");
    ctx.beginPath();ctx.moveTo(-6,-1);ctx.lineTo(6,-1);ctx.moveTo(0,-7);ctx.lineTo(0,5);stroke(white,3.5);
  }
  function wind(){
    const rise=out(age/.19),linger=out((d.life-age)/.31),power=(.65+.35*rise)*linger;
    const lean=(end.x-source.x)*.052,h=96*power;
    const beat=.5+.5*cos(tau*age/d.interval);
    const turn=spin*9;
    const cone=(a,t)=>{
      const radius=(9+46*t**1.4)*power;
      return [cos(a)*radius-lean*t*t,(sin(a)*radius*.34-h*t)*height];
    };
    glow(0,-h*.46*height,60,"#2be6cf",.32);
    for(let j=0;j<3;j++){
      const a=turn+j*tau/3;
      ribbon(t=>polar(a+t*1.56,(d.r-t*15)*power),1.7+.65*beat,"#b5fff1",.88);
    }
    // Helical bands widen with altitude. Far strands are dimmer than the near lip.
    for(let j=0;j<5;j++){
      const a=turn+j*tau/5;
      const arc=t=>cone(a+t*6.7,t);
      ribbon(arc,6*power,j%2?"#0c8f9f":"#58ebd1",.36);
      ribbon(arc,(1.2+j*.21)*power,"#b6fff4",.83);
    }
    for(let j=0;j<5;j++){
      const a=turn+j*2.22;
      const arc=t=>cone(a+t*4.3,.1+j*.178+.17*t);
      ribbon(arc,(4+j*.6)*power,"#219da7",.64);
      ribbon(arc,(2+j*.48)*power,light,.93);
      ribbon(arc,(.8+j*.15)*power,"#f3ffff",1);
    }
    for(let j=0;j<18;j++){
      const t=(spin*1.4+j*.381)%1,a=turn+j*2.4,r=(18+48*t)*power;
      const px=r*cos(a)-lean*t,py=(r*.36*sin(a)-h*t)*height;
      const size=(4+j%4)*sin(t*PI)*power;
      if(j%3)leaf(px,py,size,a+1.57,j%2?"#aaf5a2":"#70e8cd");
      else glint(px,py,size);
    }
    glint(0,-6,6+beat*4);
  }
  function curse(){
    const r=d.r*(.78+.22*out(u*6)),a=spin*1.25,power=u**3;
    // The floor seal follows the marked enemy. Its gold segment counts down to detonation.
    ring(r,"#31114f",4,.92);ring(r,light,1.6,.9);
    ring(r+4,gold,2.5,.98,-PI/2,-PI/2+tau*(1-u));
    for(let j=0;j<6;j++){
      const b=a+j*PI/3;
      gem(...polar(b,r),3,5,b+PI/2,j%2?"#ffdaff":light);
      const t=(spin*.7+.41*j)%1;
      glint(...polar(b,r,62*t),4*sin(t*PI),light);
    }
    const py=-(source.type==="boss"?75:49)-3*sin(5*spin);
    for(const sign of [-1,1]){
      const tendril=t=>[sign*(r*(1-t)+10*sin(PI*t)),py*t];
      ribbon(tendril,2.8,"#482063",.74);
      ribbon(tendril,1,light,.85);
    }
    ctx.translate(0,py);
    const size=(.7+.3*out(u*9))*(1+.16*power*sin(30*spin));
    ctx.scale(size,size);
    glow(0,0,42,"#de59ff",.62);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      for(let j=0;j<2;j++){
        ctx.beginPath();ctx.moveTo(9,6+j*3);ctx.quadraticCurveTo(27,4+j*5,29-j*5,-17+j*10);
        ctx.quadraticCurveTo(20,-3+j*6,10,-5+j*5);ctx.closePath();fill("#471366");stroke(light,1.5);
      }
      ctx.restore();
    }
    gem(0,0,13,21,0,"#521770");gem(0,-18,3,5,0,gold);
    ctx.beginPath();ctx.moveTo(-18,0);ctx.quadraticCurveTo(0,-19,18,0);
    ctx.quadraticCurveTo(0,19,-18,0);ctx.closePath();fill("#230d40");stroke("#ffb2ff",2);
    gem(0,0,7,10,0,power>.65?"#ff7995":"#fa73ea");gem(0,0,2,7,0,white);
    glint(-4,-4,3.6);
  }
  function breakSeal(){
    const r=d.r*out(age/.37),k=1-u;
    glow(0,-10,96*k+6,"#ae44ff",.72);
    ring(r,"#5c2084",8*k,.82);ring(r,"#ffbdfa",2.4,.98);
    for(let j=0;j<8;j++){
      const a=j*PI/4+spin*.6;
      ring(r*.88,light,2*k+.4,.9,a,a+.55);
      const cut=t=>polar(a-.24*t,r*(.32+.79*t),sin(PI*t)*19);
      ribbon(cut,6*k,"#662294",.94);ribbon(cut,2.5*k,"#ffc2ff",.97);
    }
    for(let j=0;j<20;j++){
      const a=j*2.4+.36*spin,f=.55+.14*(j%5);
      const [px,py]=polar(a,r*f,(18+14*(j%4))*sin(PI*u)+12*k);
      gem(px,py,4*k,12*k,a+spin*4,j%2?"#62328f":light);
      glint(px,py,5*k);
    }
    const core=23*k*k;
    glow(0,-17,core*2+1,light,.83);glint(0,-17,core*2);
  }
  if(kind==="cast")pages();
  else if(kind==="mirror")mirror();
  else if(kind==="ray")ray();
  else if(kind==="heal")heal();
  else if(kind==="wind")wind();
  else if(kind==="curse")curse();
  else if(kind==="nova")breakSeal();
  ctx.restore();
}
