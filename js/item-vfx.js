"use strict";
// Vệt sáng bám theo hệ tọa độ của phòng. Chỉ dùng thời gian mô phỏng, không rút số ngẫu nhiên.
globalThis.itemVfx=(()=>{
  const {sin,cos,PI}=Math,T=2*PI,white="#fffde6",gold="#ffcd4a";
  const sparks=[],last=new Map();
  function clear(){sparks.length=0;last.clear()}
  function emit(id,o=p,take=false,color){
    if(!room||!id||globalThis.hddPrefs?.fx===0)return;
    const key=(take?"get":"hit")+id;
    if(time-(last.get(key)??-1)<(take?.16:.29))return;
    // Cùng một điểm chỉ bung tối đa hai chùm đầy đủ, các món còn lại lóe đơn.
    const nearby=sparks.filter(v=>time-v.start<.32&&Math.hypot(v.x-o.x,v.y-o.y)<44).length;
    last.set(key,time);
    if(sparks.length>=10)sparks.shift();
    sparks.push({id,nearby,x:o.x,y:o.y,start:time,take,color,life:take?.76:.48});
  }
  function perk(v){emit(v.gift||["flock","giant","armor","heart","haste","range"][runPerks.indexOf(v)],p,true)}
  // Hình cắt của hạt, màu viền và quỹ đạo cho từng nâng cấp.
  const motifs={
    fire:["ff6225","flame",4,"rise"],ice:["85eaff","snow",3,"rise"],bolt:["ffdf42","bolt",3,"fall"],toxin:["aaff2c","spore",4,"orbit"],
    prism:["86ffff","gem",3,"flower"],void:["b891ff","eclipse",1,"pull"],blood:["fc496a","moon",2,"return"],clock:["ffc959","clock",1,"rise"],
    snow:["c6f7ff","snow",5,"fall"],meteor:["ff6e27","flame",1,"fall"],vine:["74f657","grain",6,"flower"],soul:["8dffef","flame",2,"orbit"],
    twin:["c790ff","mirror",2,"orbit"],heal:["72ff9b","plus",4,"guard"],wind:["8afcff","curl",3,"rise"],curse:["fd7aff","blade",4,"orbit"],
    bot:["ffb750","angle",3,"guard"],drone:["90faff","fly",2,"orbit"],tower:["73aeff","gem",1,"rise"],copy:["ffaeea","fly",4,"return"],
    straw:["ff7521","heart",1,"orbit"],crown:["b4faff","spike",5,"guard"],wing:["df9aff","feather",2,"orbit"],jade:["d6ff77","petal",6,"flower"],
    flock:["ffcb43","fly",2,"rise"],giant:["ffb338","fly",1,"return"],
    armor:["57acff","shield",3,"guard"],heart:["ff4877","heart",1,"rise"],
    haste:["ffbd33","bolt",3,"jet"],range:["bf8aff","arrow",3,"jet"],
    swift:["72fcff","feather",2,"jet"],home:["63acff","curl",2,"return"],
    sting:["ffc03d","spike",5,"hit"],echo:["ffcd67","moon",2,"orbit"],
    frost:["74eaff","snow",3,"guard"],pierce:["ffad4c","arrow",2,"jet"],
    spark:["ffdc47","bolt",3,"hit"],sip:["35baff","drop",3,"return"],
    shell:["ffb0de","fan",1,"guard"],blaze:["ff582b","flame",7,"blast"],
    hunter:["ff456a","target",1,"lock"],finish:["ffec89","blade",1,"fall"],
    dash:["76daff","star",3,"jet"],first:["ff9232","sun",1,"rise"],
    ward:["b5ffff","feather",4,"guard"],bloom:["ff81c7","petal",7,"flower"],
    coal:["ff802d","flame",3,"rise"],gust:["83ffdd","curl",3,"jet"],
    spore:["ca74ff","spore",4,"rise"],leech:["ee2262","drop",4,"return"],
    fang:["ff314a","fang",2,"fall"],mirror:["ff9bec","mirror",2,"guard"],
    nest:["ffe257","fly",3,"orbit"],rain:["ffda52","star",3,"fall"],
    well:["ad71ff","star",6,"pull"],ricochet:["80fffd","angle",2,"hit"],
    guide:["ff8565","needle",1,"lock"],brass:["ffb052","crack",3,"hit"],
    tide:["31caff","wave",3,"rise"],focus:["fff1b0","flame",1,"rise"],
    relay:["ffc66c","clock",1,"orbit"],amber:["ff9a26","gem",3,"return"],
    veil:["66fff9","shield",5,"guard"],after:["9987ff","feather",3,"jet"],
    cinder:["ef5a28","flame",4,"orbit"],pollen:["ffc53b","petal",5,"return"],
    anchor:["56f3ff","anchor",1,"fall"],nova:["ffb943","eclipse",1,"blast"],
    coin:["ffc627","coin",1,"rise"],mana:["46bfff","drop",4,"rise"],
    plate:["69bbff","shield",2,"guard"],potion:["ff4261","plus",4,"rise"],
    bun:["ffbd6c","grain",5,"flower"],purse:["ffad28","coin",5,"rise"],ore:["c18aff","gem",3,"guard"]
  };
  const shapes={
    fly:"M0 1Q-13 -9 -10 -1L-4 3H4L10 -1Q13 -9 0 1M-3 2L0 9L3 2Z",
    shield:"M0 -9L8 -6Q8 4 0 10Q-8 4 -8 -6ZM0 -6V6",
    heart:"M0 8C-19 -5 -5 -12 0 -5C5 -12 19 -5 0 8Z",
    bolt:"M1 -11L-7 2H0L-2 11L8 -3H2L5 -11Z",
    arrow:"M-10 -6L1 -4L9 0L1 4L-10 6L-4 0Z",
    feather:"M-10 5Q-2 -9 10 -7L5 -1H1L3 1Q0 5 -10 5Z",
    curl:"M-12 4Q8 8 8 -2Q6 -11 -1 -5Q-5 1 3 0Q-4 4 -12 4",
    spike:"M0 -13L3 0L0 5L-3 0Z",moon:"M6 -9A10 10 0 1 0 6 9Q-5 0 6 -9Z",
    snow:"M0 -10V10M-9 -5L9 5M-9 5L9 -5M-3 -8L0 -5L3 -8M-3 8L0 5L3 8",
    drop:"M0 -10Q-11 6 0 8Q11 6 0 -10Z",fan:"M0 8Q-17 -6 -7 -5Q0 -16 7 -5Q17 -6 0 8M-4 -5L0 7L4 -5",
    flame:"M0 10Q-10 6 -5 -4L-3 1L1 -13Q11 6 0 10Z",
    target:"M-7 -3V-7H-3M3 -7H7V-3M7 3V7H3M-3 7H-7V3M-3 0H3M0 -3V3",
    blade:"M-2 -7L0 13L2 -7M-5 -6H5M0 -7V-12",star:"M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z",
    petal:"M0 0Q-10 -12 0 -10Q10 -12 0 0Z",spore:"M-7 1Q0 -14 7 1H-7M-2 2V6H2V2",
    fang:"M-4 -8H4Q5 1 -3 11Z",mirror:"M-5 -7L6 -9L4 7L-6 9ZM-3 4L3 -4",
    angle:"M-8 -6L0 5L8 -6L0 0Z",needle:"M-9 5L7 -7L3 3Z",
    crack:"M-6 -9L3 -3L0 0L6 9L-4 1L-1 -2Z",wave:"M-12 4Q-3 2 0 -5Q6 -10 10 -3Q5 -4 6 1Q9 6 12 4Q3 8 -12 4Z",
    clock:"M0 -8A8 8 0 1 0 .1 -8M0 -5V0H4",gem:"M0 -9L6 0L0 9L-6 0ZM0 -9V9",
    anchor:"M0 -8V8L-8 2M0 8L8 2M-5 -4H5",sun:"M0 -6A6 6 0 1 0 .1 -6M0 -12V-8M0 8V12M-12 0H-8M8 0H12",
    eclipse:"M0 -9A9 9 0 1 0 .1 -9Z",coin:"M0 -8A6 8 0 1 0 .1 -8ZM0 -4V4",
    plus:"M-2 -8H2V-2H8V2H2V8H-2V2H-8V-2H-2Z",grain:"M0 0Q-7 -9 1 -12Q6 -5 0 0Z"
  };
  const paths={};
  function draw(g,project){
    const intensity=Math.min(1,(globalThis.hddPrefs?.fx??100)/100);
    if(!intensity)return;
    const reduced=arena.reduced;
    let alpha=1;
    function glow(x,y,r,c,k=.55){
      const f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,c);f.addColorStop(1,c+"00");
      g.globalAlpha=k*alpha;g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function glyph(shape,x,y,s,c,rot=0){
      const path=paths[shape]??=new Path2D(shapes[shape]);
      g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
      g.globalAlpha=alpha;g.strokeStyle="#271833bb";g.lineWidth=2.6;g.stroke(path);
      g.fillStyle=shape==="eclipse"?"#190f35":c;g.fill(path);
      g.strokeStyle=shape==="eclipse"?gold:white;g.lineWidth=1.25;g.stroke(path);g.restore();
    }
    function arc(x,y,r,a,len,w,c,k=1){
      g.globalAlpha=alpha*k;g.beginPath();g.arc(x,y,r,a,a+len);g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    // Nét có đầu sáng và đuôi thuôn, không dùng shadowBlur toàn khung.
    function cut(x,y,a,l,w,c){
      g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=alpha;g.fillStyle=c;
      g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-w*1.8,w,0);g.quadraticCurveTo(0,w*1.8,-l,0);g.fill();
      g.fillStyle=white;g.beginPath();g.moveTo(-l*.72,0);g.lineTo(0,-w*.44);g.lineTo(w*.5,0);g.lineTo(0,w*.44);g.fill();g.restore();
    }
    function at(o,h){
      const [x,y]=project(o.x,o.y,h),s=Math.abs(project(o.x+32,o.y,h)[0]-x)/32;
      g.save();g.translate(x,y);g.scale(s,s);
    }
    g.save();g.lineCap=g.lineJoin="round";
    for(const d of relicCombat.effects){
      if(d.kind==="cast"||d.kind.startsWith("lantern"))continue;
      const {item:{id,color:c,shade:b},kind,source:o,end,r}=d;
      const age=time-d.start,u=clamp(age/d.life,0,1),out=1-(1-u)**3,t=reduced?0:age;
      alpha=intensity*Math.min(1,5*(1-u))*(reduced?.48:1);
      at(o,22);
      function radial(n,dist,len,w,col,angle=0){
        for(let j=0;j<n;j++){
          const a=j*T/n+angle;
          cut(cos(a)*dist,sin(a)*dist*.78,a,len,w,j%2?col:c);
        }
      }
      if(id==="fire"){
        const phase=(age%.4)/.4;
        glow(0,-9,46,"#ff4516",.72);
        for(let j=-2;j<=2;j++){
          const h=(45-8*Math.abs(j))*(1+.28*cos(phase*T+j));
          cut(j*10+4*sin(9*t+j),10-h,-PI/2+j*.2,h,7,j%2?gold:"#ff5423");
        }
      }else if(id==="ice"){
        for(let j=0;j<6;j++){
          const a=j*T/6;
          cut(33*cos(a)*out,32*sin(a)*out-3,a,21,6,"#49b8ff");
        }
        glyph("snow",0,-34,1.35,c,t);
      }else if(id==="bolt"||id==="drone"&&end||id==="tower"&&end||kind==="ray"&&id==="twin"){
        g.restore();at(end,23);glow(0,0,39,c);
        if(id==="bolt")radial(5,29*out,17,3,gold,.3);
        if(id==="drone")for(let j=0;j<3;j++)arc(0,0,24-10*u,j*T/3+u,1.15,2.3,c);
        if(id==="tower")radial(4,34*out,27,5,"#307cff",PI/4);
        if(id==="twin")glyph("star",0,0,1.65,c,u);
      }else if(id==="toxin"){
        for(let j=0;j<7;j++){
          const f=(j*.37+t*1.32)%1,x=cos(2.4*j)*r*.67,y=sin(2.4*j)*r*.45-f*30;
          glow(x,y,16,c,.38);arc(x,y,7*sin(PI*f),0,T,1.6,c);arc(x,y,5*sin(PI*f),3.5,1,1.8,white);
        }
      }else if(id==="prism"||id==="copy"){
        const x=end.x-o.x,y=end.y-o.y,a=Math.atan2(y,x);
        const v=id==="copy"?u:out;
        g.restore();at({x:o.x+x*v,y:o.y+y*v},id==="copy"?28+232*v*(1-v):27);
        if(id==="copy"){glow(0,0,17,c);glyph("fly",0,0,.78,c,a-PI/2)}
        else for(let j=-1;j<=1;j++)cut(-j*sin(a)*7,j*cos(a)*7,a,46,3,["#ff67c1",white,c][j+1]);
      }else if(id==="void"){
        if(kind==="nova")radial(9,r*out,33,4,"#efbaff",u);
        else{
          glow(0,0,46,b);glyph("eclipse",0,0,1+u,c);
          for(let j=0;j<3;j++)arc(0,0,17+9*u,j*T/3-5*t,1.65,3,c);
        }
      }else if(id==="blood"&&kind==="drain"){
        glyph("moon",0,-23,1.6,c,-.6+u);glow(0,-23,34,c);
        for(let j=0;j<3;j++){
          const v=clamp(u*1.6-j*.21,0,1);
          g.restore();at({x:o.x+(end.x-o.x)*v,y:o.y+(end.y-o.y)*v},28+42*sin(v*PI));
          glyph("drop",0,0,.86,c);
        }
      }else if(id==="clock"){
        g.scale(1,.78);g.translate(0,14);
        if(kind==="nova")radial(12,r*out,32,4,gold);
        else for(let j=0;j<60;j++){
          const a=j*T/60;
          if(j%5)arc(0,0,r-6,a,.012,4,c,.72);
          else glyph("gem",cos(a)*(r-17),sin(a)*(r-17),.82,c,a+PI/2);
        }
      }else if(id==="snow"&&kind==="snow"){
        for(let j=0;j<11;j++){
          const f=(j*.63+t/.6)%1;
          cut(cos(j*2.4)*78-24*f,sin(j*2.4)*49-65+82*f,1.86,25,2.5,c);
        }
      }else if(id==="meteor"){
        if(kind==="burst"){
          glow(0,0,100,"#ff4b12",.8);radial(11,91*out,54,6,"#ff3925",.1);
          for(let j=-3;j<=3;j++)cut(12*j*out,-(98-j*j*7)*sin(PI*u),-PI/2+j*.22,42*(1-u),6,gold);
        }else for(let j=0;j<3;j++)arc(0,10,r*(1-.76*u),j*T/3+t*4,1.62,3,"#ff5427");
      }else if(id==="vine"){
        for(let j=0;j<5;j++){
          const a=j*2.4+out;
          glyph("grain",21*cos(a),21*sin(a)-8,1.26,c,a+PI/2);
        }
      }else if(id==="soul"){
        if(kind==="bite"){for(let j=-1;j<=1;j++)cut(15*out+j*10,-21*out,.65-PI/2,41,4,c)}
        else for(let j=0;j<3;j++)glyph("flame",24*cos(t*5+j*T/3),-18+13*sin(t*5+j*T/3),.82,c);
      }else if(id==="twin"){
        for(let j=0;j<3;j++)glyph("mirror",d.side*(18+j*5),-9-j*14+5*sin(t*6+j),.54,c,d.side*.3);
      }else if(id==="heal"){
        for(let j=0;j<6;j++)glyph("plus",r*.7*cos(j*T/6),r*.53*sin(j*T/6)-25*out,.95,c);
      }else if(id==="wind"){
        const v=Math.min(1,(1+age/d.interval)/d.count);
        g.restore();at({x:o.x+(end.x-o.x)*v,y:o.y+(end.y-o.y)*v},28);
        for(let j=0;j<5;j++){const a=t*9+j*2.4;glyph("feather",cos(a)*42,sin(a)*17-j*6,1,c,a+.3)}
      }else if(id==="curse"){
        if(kind==="nova")radial(8,r*out,32,4,"#8229f9",PI/8);
        else for(let j=0;j<4;j++){const a=j*PI/2+t*2;glyph("blade",cos(a)*(45-u*23),sin(a)*(45-u*23),.88,c,a+PI/2)}
      }else if(id==="bot"&&kind==="burst"){
        g.scale(1,.78);
        for(let j=0;j<8;j++){
          g.rotate(PI/4);g.fillStyle=j%2?gold:"#ff7824";g.globalAlpha=alpha;
          g.fillRect(-8,r*out-11,16,14);g.fillStyle=white;g.fillRect(-6,r*out,12,3);
          arc(0,0,r*out,0,.8,3,c);
        }
      }else if(id==="drone"){
        for(const side of [-1,1])cut(side*15,-3,PI/2,19,3,c);
      }else if(id==="tower"){
        const f=(t*2)%1;
        glow(0,-40,32,c);glyph("gem",0,-40,1.5,c,t*2);
        for(let j=0;j<4;j++)arc(0,-40,18+7*f,j*PI/2+t,1,1.8,c);
      }else if(id==="straw"){
        if(kind==="heart"){glow(0,-23,32,"#ff4c21");glyph("heart",0,-23,1.25+.25*cos(t*12), "#ff4422")}
        if(kind==="burst")for(let j=0;j<12;j++)glyph("flame",cos(j*T/12)*r*out,sin(j*T/12)*r*.76*out-14,1.3,c,j*T/12+PI/2);
      }else if(id==="crown"){
        for(let j=0;j<9;j++)glyph("star",r*out*cos(j*T/9),r*out*.78*sin(j*T/9)-24*sin(u*PI),1,gold);
      }else if(id==="wing"){
        for(const side of [-1,1]){
          glow(side*25,-20,29,c,.45);
          glyph("gem",side*26,-19+6*cos(t*18),.84,gold,side*.65);
          for(let j=0;j<3;j++)glyph("star",side*(16+9*j),4+j*6+6*sin(t*6+j),.46,c);
        }
      }else if(id==="jade"&&kind==="pool"){
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          glyph("petal",cos(a)*r*.7*out,sin(a)*r*.55*out,1.7,c,a+PI/2);
        }
      }
      g.restore();
    }
    for(let i=sparks.length-1;i>=0;i--){
      const v=sparks[i],u=(time-v.start)/v.life;
      if(u>=1){sparks.splice(i,1);continue}
      const [hex,shape,n,mode]=motifs[v.id]||["ffdb78","star",4,"orbit"];
      const col=v.color||"#"+hex,beat=sin(u*PI),out=1-(1-u)**3;
      alpha=intensity*Math.min(1,(1-u)*3)*(reduced?.55:1);
      at(v.take?p:v,22);
      const a0=reduced?0:out,span=reduced?.35:1;
      if(v.nearby>=2){
        const a=v.nearby*2.4;glyph(shape,cos(a)*29,sin(a)*23,beat*.86,col);g.restore();continue;
      }
      if(v.take){
        g.scale(1,.72);
        for(let j=0;j<3;j++)arc(0,10,25+20*a0,j*T/3+2*a0,1.56,2.7,col,beat);
        g.scale(1,1/.72);
      }
      const count=reduced?1:n;
      for(let j=0;j<count;j++){
        const a=T*j/count-PI/2,b=j-(count-1)/2;
        let x=0,y=0,rot=0,s=count===1?1.32:.76;
        switch(mode){
          case "guard":x=sin(b*.91)*38;y=cos(b*.91)*22;rot=-b*.48;break;
          case "return":x=cos(a+u)*44*(1-a0);y=sin(a+u)*35*(1-a0);break;
          case "rise":x=b*16;y=-a0*(36-5*Math.abs(b));break;
          case "fall":x=b*14;y=-46*(1-a0);break;
          case "orbit":x=cos(a+4*a0)*28;y=sin(a+4*a0)*20;break;
          case "flower":x=cos(a)*18*a0;y=sin(a)*18*a0;rot=a+PI/2;s=1.25;break;
          case "jet":x=(p.dx||0)*32*a0-b*p.dy*13;y=(p.dy||0)*32*a0+b*p.dx*13;rot=Math.atan2(p.dy,p.dx);break;
          case "lock":s=2.5-1.2*a0;break;
          default:{
            const radius=mode==="pull"?79*(1-a0):mode==="blast"?56*a0:24*a0;
            if(count>1){x=radius*cos(a);y=radius*sin(a);rot=a+PI/2}
            else if(!reduced)for(let l=0;l<8;l++)cut(radius*cos(l*PI/4),radius*sin(l*PI/4),l*PI/4,22,4,col);
          }
        }
        x*=span;y*=span;
        // Lối giữa dành cho mặt nhân vật và thông báo nhặt đồ.
        if(v.take&&mode!=="guard"){
          if(mode==="rise"||mode==="fall"){
            const side=j%2?1:-1;
            x=side*(32+Math.floor(j/2)*13+4*beat);
            y+=10+Math.floor(j/2)*10;
          }else if(mode==="flower"){
            const petal=a+PI/count;
            x=cos(petal)*50*(.82+.18*a0);y=sin(petal)*25*(.68+.32*a0)+15;
            rot=petal+PI/2;
          }else if(Math.abs(x)<28&&y<18)y=22+Math.abs(y)*.44;
          s*=.84;
        }
        glow(x,y,19*s,col,.58);
        glyph(shape,x,y,s*(.72+.38*beat),col,rot);
      }
      g.restore();
    }
    g.restore();
  }
  return {draw,emit,clear,perk};
})();
