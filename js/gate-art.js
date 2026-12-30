"use strict";
// Tranh riêng của cổng. Giữ một bản mỗi cảnh, không dùng bộ sinh số của tầng.
const gateLandscape=(()=>{
  const W=240,H=144,mid=W/2,cache=[];
  // Đá gần, vách, đá xa, sương, lửa và vùng sáng nhất.
  const palettes=[
    ["#200f28","#521833","#93304a","#ee7140","#ffa132","#fff094"],
    ["#101638","#182965","#3050a5","#68c1f8","#54e7ff","#ecffff"],
    ["#190d31","#3c1952","#75356e","#de6779","#ff923b","#fff591"],
    ["#061832","#07334c","#125170","#14a095","#0df2bf","#b7fff3"],
    ["#190d20","#39132c","#751932","#dd401b","#ff7820","#fff365"],
    ["#091336","#182560","#364798","#678def","#92deff","#efffff"],
    ["#120c32","#301856","#572b8e","#9e63d6","#ed80fb","#ffdfa2"],
    ["#071c29","#0d363a","#1a6355","#74b95c","#c6ed48","#ffffa6"],
    ["#130d35","#2a155c","#422f87","#7847e4","#c7a0ff","#fff8bb"],
    ["#240f28","#571a2b","#a3293a","#ff9058","#ffc747","#ffefab"]
  ];
  const both=[-1,1],round=Math.round,abs=Math.abs,PI=Math.PI;

  function streetBanner(i,c){
    const [sky,wall,roof,road]=[
      ["#9db3ac","#d49d53","#a04c34","#837865"],
      ["#774266","#edaa46","#733535","#a45d3c"],
      ["#242844","#556384","#41455a","#353149"]
    ][i-10];
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    c.fillStyle=road;c.fillRect(0,82,W,62);
    for(const x of [0,49,142,191]){
      const y=x===0||x===191?20:36;
      c.fillStyle=wall;c.fillRect(x,y,48,96-y);
      c.fillStyle=roof;c.fillRect(x,y,49,9);
      c.fillStyle="#302735";c.fillRect(x+8,67,32,29);
      for(const a of [x+6,x+28]){
        c.fillStyle=i===10?"#205b45":"#ffde86";c.fillRect(a,y+13,14,12);
      }
      for(let j=0;j<8;j++){
        c.fillStyle=j%2?"#fcd790":i===12?"#299283":"#ae3728";
        c.fillRect(x+j*6,60,6,8);
      }
    }
    for(let x=8;x<W;x+=16){
      const y=22+Math.round(Math.sin(x/W*Math.PI)*24);
      c.fillStyle="#342436";c.fillRect(x,y,16,2);
      c.fillStyle=i===11?"#ff5b25":"#ffdf75";
      const size=i===11?10:4;c.fillRect(x,y+2,size,size+2);
    }
    for(let j=0;j<5;j++){
      c.fillStyle=i===11?"#c47b45":"#e1ceb1";c.fillRect(90+j*13,108,9,11);
    }
  }
  function paint(i,c){
    if(i>=10)return streetBanner(i,c);
    const [ink,wall,rock,mist,fire,light]=palettes[i];
    let seed=11458+i*366;
    const dice=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n);
    function box(x,y,w,h,col){
      c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
    }
    function ramp(a,b,...colors){
      const g=c.createLinearGradient(0,a,0,b);
      colors.forEach((v,n)=>g.addColorStop(n/(colors.length-1),v));return g;
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");
      box(x-r,y-r,2*r,2*r,g);
    }
    function line(x,y,a,b,col,w=1){
      const n=Math.max(1,abs(a-x),abs(b-y));
      for(let k=0;k<=n;k++)box(x+(a-x)*k/n,y+(b-y)*k/n,w,w,col);
    }
    function oval(x,y,rx,ry,col,hollow=false){
      for(let k=0;k<=ry;k++){
        const d=round(rx*Math.sqrt(1-k*k/(ry*ry)));
        const n=hollow?Math.max(1,1+round(rx*Math.sqrt(1-((k-1)/ry)**2))-d):2*d+1;
        for(const sign of both){
          if(!k&&sign<0)continue;
          box(x-d,y+sign*k,n,1,col);
          if(hollow)box(x+d-n+1,y+sign*k,n,1,col);
        }
      }
    }
    function star(x,y,s=3,col=light){
      glow(x,y,s*3,col+"77");
      box(x-s,y,2*s+1,1,col);box(x,y-s-1,1,2*s+3,col);
      if(s>3)box(x-1,y-1,3,3,col);
      box(x,y,1,1,"#ffffff");
    }
    function jewel(x,y,w,h,a,b){
      for(let k=-h;k<=h;k++){
        const r=round(w*(1-abs(k)/h));
        box(x-r,y+k,r+1,1,a);box(x+1,y+k,r,1,b);
      }
    }
    function ridge(y,amp,col){
      for(let x=0;x<W;x+=3){
        const r=y+amp*(Math.sin(x*.045+y)+.45*Math.sin(x*.14+y*.2))+dice(4);
        box(x,r,3,H,col);
      }
    }
    function stairs(y,w,top,spread=1){
      for(let k=0;y<H;k++){
        const h=3+Math.floor(k*.7);
        box(mid-w,y,w*2,h,ink);box(mid-w,y,w*2,h-1,wall);
        box(mid-w,y,w*2,1,top);
        box(mid-w*.6,y+1,w*1.2,1,rock);
        box(mid+w-dice(w*2),y,2,2,wall);
        y+=h;w+=round((5+k*1.6)*spread);
      }
    }
    function flame(x,y,col=fire){
      glow(x,y,18,col+"ab");
      for(let j=-4;j<=4;j+=2){
        const h=4+dice(6)+4-abs(j);
        box(x+j,y-h,2,h,col);
        box(x+j,y-h/2,2,h/2,light);
      }
      box(x-1,y-7,3,7,"#fffddd");
    }
    function pillar(x,y,w,h,trim=mist){
      box(x-w,y,w*2+1,h,wall);box(x-w+1,y+2,w*2-2,h-3,ink);
      const s=x<mid?1:-1;
      box(x+s*w-1,y,2,h,rock);box(x+s*w,y,1,h,trim);
      for(const k of [y,y+h-5]){
        box(x-w-3,k,2*w+7,6,wall);box(x-w-3,k,2*w+7,2,trim);
        box(x-w-1,k+3,2*w+3,1,rock);
      }
      for(let k=8;k<h-6;k+=9)box(x-w,y+k,2*w,1,wall);
      if(h>19)jewel(x,y+13,2,4,trim,rock);
    }
    function pool(y,tint,sheen){
      box(0,y,W,H-y,ramp(y,H,tint,wall));
      for(let j=0;j<170;j++){
        const x=dice(W),z=y+dice(H-y);
        box(x,z,2+dice(16),1,dice(2)?sheen+"6a":ink+"58");
      }
      for(let j=0;j<22;j++)box(mid-16+dice(24),y+dice(H-y),3+dice(20),1,sheen);
    }
    function leaves(x,y,r,colors){
      for(let level=0;level<colors.length;level++){
        for(let k=0;k<r*2;k++){
          const u=dice(r*2)-r,b=round(Math.sqrt(r*r-u*u)*.48);
          const v=y-b+dice(b+2)-level*3;
          box(x+u,v,3+dice(5),3+dice(3),colors[level]);
          if(level===colors.length-1)box(x+u,v-1,2,1,fire);
        }
      }
    }
    function crystal(x,y,h,w,dx){
      const a=x+dx;
      for(let k=0;k<h;k++){
        const u=a-dx*k/h,r=Math.min(w,k*.65);
        const shade=k<h*.28?"#c9ffff":k<h*.67?"#62ddff":"#49aff7";
        box(u-r,y+k,r+1,1,shade);box(u+1,y+k,r,1,k<w*2?"#95edff":"#497edc");
        box(u-r,y+k,1,1,"#faffff");box(u+r,y+k,1,1,"#89edff");
        if(k<h*.72)box(u,y+k,1,1,"#f7ffff");
        if(k>w&&k<w*3)box(u-r+(k-w)/2,y+k,1,1,"#c3ffff");
        if(k>h*.6)box(u+r-(k-h*.6)*w/(h*.4),y+k,(k-h*.6)*w/(h*.4),1,"#56c8ff");
      }
      glow(a,y+8,w*2,"#c4fffe60");star(a,y+1,w>9?4:2,"#edffff");
    }
    function ring(x,y,r,col){
      oval(x,y,r,r,col,true);
      for(let k=0;k<8;k++){
        const a=k*PI/4;
        jewel(x+round(r*Math.cos(a)),y+round(r*Math.sin(a)),2,3,col,light);
      }
    }

    // Vách xa qua sương, khe sáng và lớp nhũ đá khuất dưới mái vòm.
    box(0,0,W,H,ramp(0,123,wall,rock,mist,wall));
    for(let x=0;x<W;x+=5+dice(10)){
      const h=8+dice(50),w=4+dice(9);
      box(x,0,w,h,wall+"73");box(x+w,0,2,h-6,wall+"42");
    }
    for(let k=0;k<9;k++){
      const x=dice(W),w=2+dice(11);
      for(let y=0;y<95;y+=3)box(x-y*.35,y,w+y*.08,3,light+"0d");
    }
    glow(mid,76,86,mist+"ef");
    ridge(80,7,rock+"bf");ridge(97,5,wall);
    for(let k=0;k<90;k++)box(dice(W),dice(H),1+dice(2),1,light+"88");

    if(i===9){
      // Gác hai tầng mái, cửa tròn, ánh đèn lụa và hoa đầu năm.
      glow(mid,65,74,"#ffce6999");stairs(103,40,fire);
      for(const s of both){
        pillar(mid+s*26,71,6,33,light);
        for(let k=0;k<21;k++){
          const x=mid+s*(65+dice(50)),y=28+dice(56);
          line(mid+s*88,112,x,y,wall,3);leaves(x,y,8,s<0?["#cc3457","#ff7392","#ffcbbe"]:["#fa7631","#ffb432",light]);
        }
      }
      box(90,37,60,33,wall);box(83,68,74,4,fire);
      for(const y of [26,36])for(let x=-42;x<=42;x++){
        const dy=y-abs(x)**3/10300;
        box(mid+x,dy,1,7,ink);box(mid+x,dy+5,1,2,fire);
      }
      oval(mid,54,12,12,light);oval(mid,54,9,9,rock);star(mid,54,6);
      for(const s of both)for(let j=0;j<3;j++){
        const x=mid+s*(43+23*j),y=50-j*9;
        line(x,7,x,y+14,light);glow(x,y,20,"#ff8414ca");oval(x,y,7,8,"#ff2325");
        oval(x,y,4,8,fire,true);box(x-3,y-9,7,2,light);box(x-3,y+8,7,2,fire);
      }
    }else if(i===0){
      // Hang Lá Thu, lá phong lơ lửng giữa hai hàng cây.
      glow(120,68,56,"#ffbd45");
      for(const sign of both)for(const [d,y,r] of [[43,61,14],[71,46,23],[100,32,28]]){
        const x=mid+sign*d;
        box(x-4,y,8,118-y,wall);box(x-2,y,5,118-y,ink);
        box(x-sign*4,y+2,1,90-y,mist);
        for(const dir of both){
          line(x,y+24,x+dir*12,y+4,wall,3);
          leaves(x+dir*r*.56,y+2,r*.72,["#68142c","#b32032","#e64024","#ff7424"]);
        }
        leaves(x,y-10,r*.8,["#ad2231","#e9371d","#ff8627","#ffba39"]);
      }
      stairs(97,27,"#ffb646");
      for(const x of [81,159]){
        pillar(x,91,5,19);flame(x,91);
      }
      ring(mid,61,33,"#ffc148");glow(mid,65,35,"#cc351b");
      const leaf=[
        "         *         ","         *         ","        ***        ",
        "      * *** *      ","      *******      ","   *   *****   *   ",
        "   **  *****  **   "," ****** *** ****** ","  ****** * ******  ",
        "*******************","  ***************  ","    ***********    ",
        "     *********     ","    **   *   **    ","         *         ","         *         "
      ];
      leaf.forEach((row,k)=>[...row].forEach((v,j)=>{
        if(v==="*")box(92+j*3,37+k*3,3,3,k<5?"#fffac2":k<9?"#ffef5a":"#ffb432");
      }));
      line(120,51,120,75,"#ff942b",2);
      for(const sign of both)line(120,73,120+sign*17,62,"#ff8d2a");
      for(let j=0;j<37;j++){
        const x=18+dice(202),y=24+dice(105);
        if(abs(x-mid)>32||y>88)line(x,y,x+2,y-1,dice(2)?"#ffbd29":"#ff6523",2);
      }
    }else if(i===1){
      // Hang Tuyết, cột băng mọc thành chùm trong lòng núi.
      glow(mid,70,63,"#a7f6ff");
      for(const s of both){
        for(const [d,h] of [[85,61],[66,38],[29,68],[16,48]])crystal(mid+d*s,103-h,h,round(h*.16),s*h*.35);
      }
      crystal(120,20,88,17,0);
      for(const s of both)crystal(mid+10*s,62,44,8,s*14);
      star(115,38,6,"#fffedc");
      ridge(100,5,"#eaffff");ridge(106,5,"#68abef");
      pool(111,"#4082d4","#97ffff");
      for(let k=0;k<145;k++)box(dice(W),dice(H),1+dice(2),1+dice(2),light);
    }else if(i===2){
      // Hang Bướm Đêm, đèn thả dọc vách và đôi cánh vàng đối xứng.
      pool(103,"#963b6d","#f89d83");
      for(const x of [24,42,65,176,197,217]){
        const y=35+dice(37);
        box(x,0,1,y,ink);glow(x,y,20,"#ff824a");
        box(x-4,y-8,9,17,"#bb3340");box(x-3,y-6,7,12,fire);
        box(x-1,y-6,3,11,light);
        for(const k of [-8,7])box(x-3,y+k,7,2,wall);
        box(x,y+9,1,8,"#ff7d55");
      }
      glow(mid,64,55,"#f75f6988");
      oval(mid,65,41,41,"#ff9475",true);
      const wing=[
        "****                    ","******                  ","**++++***               ",
        " **++po+++***           "," ***+opp+++++***        ","  **++++++*+++++**      ",
        "  ***++****+++++++**    ","   **+**+++*++***+++**  ","    ***++oo+***++++++** ",
        "     **+++o++***++++++**","      ***++++++*****+***","        ******+++++**** ",
        "           ***********  ","          **+++****+**  ","        **++*++++++**   ",
        "        *+po++*****     ","       **+oo+**+**      ","       *++++**+**       ",
        "      **+++*****        ","      **+***            ","     ****               ","     **                 "
      ];
      for(const s of both){
        wing.forEach((row,k)=>[...row].forEach((v,j)=>{
          if(v!==" ")box(mid+s*(48-j*2),39+k*2,2,2,{"*":"#ffb741","+":"#ffe783",o:"#fffcea",p:"#c65b35"}[v]);
        }));
        line(mid,59,mid+s*8,46,light);star(mid+s*8,46,2);
      }
      jewel(mid,64,3,13,"#fffde2",light);star(mid,58,5);
    }else if(i===3){
      // Đầm Nấm Mưa. Nhiều lớp tán trong suốt hắt sáng lên mặt đầm.
      pool(94,"#098482","#58ecd1");
      for(const [x,y,r,h] of [[85,77,10,20],[172,63,15,35],[45,47,22,55],[201,38,30,69],[116,48,32,60],[150,81,13,33],[69,92,15,25]]){
        const b=round(r*.57),w=round(r*.25);
        oval(x,y+h,r,3,"#085260");oval(x,y+h,r-2,2,"#49cbad");
        box(x-w,y,w*2,h,wall);box(x-w,y,w,h,"#228d94");
        box(x-w,y,2,h,"#4bfcd4");
        glow(x,y,r*1.9,"#33ffd5a8");
        oval(x,y,r,b,"#075570");oval(x,y-2,r-1,b-1,"#0bbda7");oval(x,y-4,r-3,b-3,"#3be8bb");
        oval(x,y+3,r,round(b/2),light);oval(x,y+3,r-2,round(b/3),"#12d8c0");
        for(let k=0;k<r/3;k++)oval(x+dice(r*1.25)-r*.6,y-dice(b*.5)-4,1+dice(2),1,"#c1ffd9");
        if(r>15)oval(x-r*.25,y-b*.7,4,2,"#dbfff3");
        for(let k=0;k<r*.4;k++)box(x-r+3+dice(2*r-6),y+5,1,1+dice(b),light+"99");
      }
      for(let k=0;k<77;k++){
        const x=dice(W),y=dice(H);
        line(x,y,x-1,y+6,light+"4d");
      }
      for(const x of [57,89,167,184])star(x,108+dice(14),2);
    }else if(i===4){
      // Lò Rèn Dung Nham, ba miệng lò sau chiếc đe.
      for(const x of [56,120,184]){
        const r=x===mid?36:16,y=x===mid?68:60;
        for(const [w,col] of [[r+8,wall],[r+5,rock],[r+2,ink],[r,fire]]){
          oval(x,y,w,w,col);box(x-w,y,w*2+1,108-y,col);
        }
        for(let k=0;k<7;k++)box(x-r+2+dice(2*r-5),y,3,54,light+"72");
        glow(x,y+9,r*1.6,light+"e6");
      }
      for(const x of [33,78,162,207]){
        pillar(x,35,6,68,fire);
        for(let y=2;y<34;y+=6)oval(x,y,2,4,ink,true);
      }
      pool(102,"#ff4a10","#ffc840");
      ridge(121,8,ink);
      for(let k=0;k<18;k++){
        const w=k<6?39:round(38-(k-5)*2.25);
        box(mid-w,67+k,2*w,1,ink);
      }
      box(82,65,76,2,light);box(108,83,24,9,ink);box(100,90,40,6,ink);
      stairs(96,30,fire,.48);
      flame(120,63,"#ff6d13");
      for(let j=0;j<44;j++)box(40+dice(160),30+dice(86),1,1+dice(3),light);
    }else if(i===5){
      // Pháo Đài Băng, cầu tuyết và ngọn tháp xanh.
      glow(mid,58,75,"#c5ffff");
      for(const s of both)for(const [d,h] of [[85,59],[59,48]])crystal(mid+s*d,105-h,h,8,s*14);
      function tower(x,y,r){
        const w=r*2+1;
        box(x-r,y,w,112-y,wall);box(x-r,y,r*.65,110-y,"#407cc6");
        box(x-r,y,2,108-y,"#89daff");box(x+r-1,y,2,108-y,rock);
        for(let k=0;k<=r*2;k++){
          const d=Math.ceil(k*.6);
          box(x-d,y-2*r+k,d+1,1,"#2b5ebb");box(x,y-2*r+k,d+1,1,wall);
          box(x-d,y-2*r+k,2,1,"#d7ffff");
        }
        box(x-r-2,y,w+4,3,light);box(x-r-2,y+3,w+4,2,"#59bdea");
        for(let k=y+11;k<93;k+=13){
          box(x-1,k,3,7,"#8dfaff");glow(x,k,6,"#44d5ff");
        }
      }
      tower(mid,42,13);star(mid,16,3);
      for(const s of both)for(const [d,y,r] of [[21,56,10],[41,70,9],[56,79,7]])tower(mid+s*d,y,r);
      box(86,78,68,29,wall);
      for(let x=86;x<154;x+=8)box(x,73,5,6,light);
      box(86,78,68,2,"#8bbfeb");
      oval(mid,93,9,10,"#76fbff");box(111,94,19,11,light);glow(mid,99,22,"#97ffff");
      ridge(111,5,"#b6e9ff");ridge(117,6,"#69a5f7");stairs(105,14,light);
      for(let k=0;k<100;k++)box(dice(W),dice(137),1+dice(2),1,light);
    }else if(i===6||i===8){
      // Điện Tinh Tú và cổng ngẫu nhiên.
      glow(mid,63,80,fire+"b8");
      for(const s of both){
        pillar(mid+s*67,49,6,64,light);pillar(mid+s*91,32,9,94,light);
        for(const d of [45,55,76,85]){
          const y=14+dice(34);
          box(mid+s*d,0,1,y,light+"88");star(mid+s*d,y,3);
        }
      }
      stairs(105,38,fire);
      oval(mid,62,40,40,wall);oval(mid,62,37,37,ink);
      glow(mid,60,39,i===8?"#6740c0":"#b83ebc");
      ring(mid,62,40,light);oval(mid,62,36,36,fire,true);
      for(let j=0;j<52;j++)box(100+dice(41),36+dice(50),1,1,fire);
      if(i===6){
        oval(mid,62,28,9,"#f3b4ff",true);
        glow(mid,62,27,"#f890ff");
        jewel(mid,62,13,25,"#ffdda8","#e073fb");
        jewel(mid,60,8,19,"#fffcee","#ffbcfd");star(mid,61,5,"#fffce4");
      }else{
        const dots=[[107,51],[111,44],[121,41],[131,45],[133,55],[129,61],[120,66],[120,72]];
        for(let k=1;k<dots.length;k++)line(...dots[k-1],...dots[k],"#fffaff",2);
        for(const [x,y] of dots)star(x,y,2);
        star(120,83,4);
        for(const [x,y] of [[65,68],[184,29],[164,85]]){
          for(let k=0;k<25;k++)box(x+k,y-k*.62,1,1,k<8?light:fire);
          star(x,y,3);
        }
      }
      star(92,34,5);star(148,90,4);
    }else{
      glow(mid,67,74,light);
      for(const s of both)for(const [x,y] of [[68,58],[94,39]]){
        pillar(mid+s*x,y,8,80,mist);leaves(mid+s*x,y,12,[wall,rock,"#6eae32"]);
      }
      box(75,55,90,55,ink);
      for(let k=0;k<5;k++){
        const w=20+k*8,y=27+k*8;
        box(mid-w,y,w*2,9,wall);box(mid-w-3,y-2,w*2+6,4,rock);
        box(mid-w-3,y-2,w*2+6,1,mist);box(mid-w,y+4,w*2,3,ink);
        for(let n=0;n<4;n++)leaves(mid-w+dice(w*2),y+4,4,[rock,"#71ab34"]);
      }
      jewel(mid,48,5,8,fire,light);star(mid,47,3);
      for(const x of [84,98,142,156])pillar(x,64,5,43,mist);
      box(107,69,27,39,light);oval(mid,72,13,9,"#fffeca");glow(mid,82,32,"#f9ff77");
      stairs(104,25,mist);
      for(const x of [73,167]){pillar(x,103,5,14);flame(x,103)}
    }

    // Tiền cảnh tối, giữ phần giữa đủ sáng cả khi thu nhỏ.
    for(let x=0;x<W;x+=4){
      const d=abs(x-mid)/mid,lip=1+round(23*d*d)+dice(4);
      const h=lip+dice(4+24*d);
      box(x,0,4,h,wall);box(x,0,4,lip,ink);
        const drop=lip+round((h-lip+(d>.36?dice(11):0))*((i===0||i===3) ? .55 : 1));
        box(x+1,lip,1,drop-lip,i===1||i===5?"#9aeeff":ink);
      if(i===7&&d>.4)box(x,lip,1,10+dice(30),rock);
    }
    for(const s of both){
      for(let y=0;y<H;y+=5){
        const n=4+round(27*((y-76)/76)**2)+dice(6);
        box(s===1?W-n:0,y,n,5,ink);box(s===1?W-n: n-2,y,2,5,wall);
      }
      for(let k=0;k<20;k++){
        const x=dice(73),y=108+round(x*.42)+dice(12);
        box(s===1?W-x-12:x,y,13,40,ink);
        box(s===1?W-x-12:x,y,13,2,rock);
      }
      if(i===0||i===3||i===7)leaves(mid+s*103,129,22,[ink,wall,rock]);
    }
    for(let j=0;j<24;j++){
      const x=14+dice(211),y=12+dice(122);
      if(abs(x-mid)<31&&y>32&&y<92)continue;
      glow(x,y,5,fire+"83");box(x,y,1+dice(2),1+dice(2),light);
    }
  }
  return function gateLandscape(i){
    const canvas=document.createElement("canvas");
    canvas.width=W;canvas.height=H;canvas.setAttribute("aria-hidden","true");
    const c=canvas.getContext("2d");
    if(!cache[i]){
      const sheet=document.createElement("canvas");sheet.width=W;sheet.height=H;
      paint(i,sheet.getContext("2d"));cache[i]=sheet;
    }
    c.drawImage(cache[i],0,0);
    return canvas;
  };
})();
