"use strict";

// Mô hình thu nhỏ ở vách bắc. Tăng chiều cao nhịp cầu và cửa sổ để đọc rõ từ trên.
// https://vanmieu.gov.vn/vi/khue-van-pavilion
// https://hoianheritage.net/uploads/download/files/chua-cau-hoi-an3.pdf#page=71
function tetLandmark(kind,box){
  const signs=[-1,1],wood="#612335",lacquer="#b72d2c",red="#ec5531",honey="#f1b25a";
  const shade="#3e2435",stone="#86818a",lime="#d8c8ad",cream="#ffe8b3";
  const tile=["#993535","#b33e28","#c95433","#da693d"],jade="#216363",glaze="#74b5a7";

  if(kind==="khue"){
    // Nền gạch, bậc cấp, bốn trụ và hai mảng tường thấp hai bên.
    box(0,3,0,76,6,72,stone);
    box(0,7,0,78,2,72,tile[2]);
    for(let i=0;i<3;i++)box(0,1+i*2,41-i*2,38-i*2,2,2,i===1?stone:lime);
    for(const s of signs){
      box(s*74,9,0,74,18,10,"#aca496");
      box(s*74,18,0,74,3,14,wood);
      for(let i=0;i<3;i++)box(s*74,20+i*2,0,75,2.1,15-i*5,tile[1+i]);
      for(let i=0;i<6;i++){
        const x=s*(45+11*i);
        box(x,11,5,8,8,2,"#884535");
        box(x,11,6,4,4,1,lime,Math.PI/4);
      }
      box(s*109,15,0,12,30,16,lime);
      box(s*109,29,0,14,4,19,stone);
      box(s*109,33,0,9,5,11,tile[2]);
      for(const t of signs){
        const x=s*25,z=t*25;
        box(x,28,z,12,40,12,"#c5bba6");
        box(x,28,z+t*6,7,28,1,"#8c817a");
        box(x,28,z+t*6.5,5,24,1,lime);
        for(const h of [10,44]){
          box(x,h,z,16,5,16,stone);
          box(x,h+2,z,15,2,15,cream);
        }
      }
    }
    box(0,47,0,74,4,74,wood);
    box(0,50,0,78,2.5,78,red);
    box(0,52,0,74,2,74,"#38172a");
    // Con tiện tỏa từ vành cửa tròn ra khung gỗ vuông ở cả bốn mặt.
    for(let k=0;k<4;k++){
      const face=(u,y,v,w,h,d,color,a=0)=>{
        if(k===0)box(u,y,v,w,h,d,color,a);
        if(k===1)box(-u,y,-v,w,h,d,color,-a);
        if(k===2)box(v,y,-u,w,h,d,color,a,0,Math.PI/2);
        if(k===3)box(-v,y,u,w,h,d,color,a,0,-Math.PI/2);
      };
      face(0,60,36,72,2.5,3,red);
      for(let i=-5;i<=5;i++)face(i*6,56,36,2.4,8,2.4,wood);
      face(31,75,31,6,46,6,red);
      for(const s of signs)face(s*23,75,31,10,44,4,lacquer);
      for(const y of [55,95])face(0,y,31,40,4,5,lacquer);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a),r=19/Math.max(Math.abs(c),Math.abs(s));
        face(12*c,75+12*s,33,2.8,5,4,red,a);
        face(12*c,75+12*s,35,1.2,5,1.2,honey,a);
        face((12+r)*c/2,75+(12+r)*s/2,31,r-12,2.1,2.4,lacquer,a);
      }
    }
    // Hai tầng mái ngói ống, chóp và đầu đao đất nung.
    box(0,106,0,52,6,52,lacquer);
    box(0,106.5,0,54,1.5,54,honey);
    for(const [y,span,steps] of [[97,80,3],[110,65,5]]){
      box(0,y-1,0,span,3,span,wood);
      for(let i=0;i<steps;i++){
        const w=span-i*10;
        box(0,y+1+i*2.7,0,w,3,w,tile[i%3]);
        for(const s of signs)box(0,y+2+i*2.7,s*(w/2-1),w,1.5,2,tile[3]);
      }
      for(let i=-4;i<=4;i++){
        const length=Math.min(steps*5,span/2-6*Math.abs(i)-2);
        for(const s of signs)box(i*6,y+1.9+length*.27,s*(span-length)/2,1.8,2,length*1.13,
          i%2?tile[2]:tile[3],0,s*.495);
      }
      for(const s of signs)for(const t of signs){
        for(let i=0;i<steps;i++){
          const a=span/2-3-i*5;
          box(s*a,y+3.6+2.7*i,t*a,5.5,3,5.5,honey);
        }
        box(s*(span/2-1),y+6,t*(span/2-1),4,8,4,red,-.43*s);
      }
    }
    box(0,125,0,27,4,6,tile[3]);
    return;
  }
  if(kind!=="bridge")return;

  // Chùa Cầu nhìn từ phía sông. Vệt phản quang nằm dưới chân các mố đá.
  box(0,2,0,230,4,84,"#216577");
  for(let i=0;i<25;i++){
    const x=(i*71)%209-104,z=27+(i*5)%14;
    box(x,4.25,z,5+i%6,.5,1.6,i%3?"#4aa3a5":"#b3e4c9");
  }
  for(const s of signs){
    for(const [a,h,w] of [[31,30,14],[78,26,18],[101,24,22]]){
      const x=s*a;
      box(x,h/2+2,5,w,h,40,"#787585");
      box(x,7,5,w+4,6,44,"#435263");
      box(x,h-2,5,w+4,6,42,lime);
      box(x,h-10,25,w-2,3,2,stone);
    }
    for(let i=0;i<4;i++){
      box(s*(23-i*6),21+3*i,22,7,11-i*2,8,lime);
      box(s*(42+i*5),20+2*i,22,6,10-i,8,lime);
      box(s*(68-i*4),17+3*i,22,5,10-i,8,lime);
    }
  }
  // Miếu sau cầu và mái liền ở ba gian chính giữa.
  box(0,35,-23,78,67,29,wood);
  for(let i=0;i<5;i++){
    box(0,70+i*3,-24,90-i*6,3.5,36-i*7,tile[i%3]);
    box(0,71+i*3,-7-i*3.5,90-i*6,2,2,tile[3]);
  }
  box(0,85,-24,63,4,5,jade);
  for(const s of signs){
    box(s*31,86,-24,6,6,6,glaze);
    box(s*35,88,-24,6,4,4,cream,s*.42);
  }
  // Ba nhịp giữa. Gỗ đỏ, lan can hở, ngói âm dương với bờ nóc men xanh.
  for(const s of [-1,0,1]){
    const x=s*51,w=s?46:56,y=s?27:32;
    box(x,y,5,w,6,40,wood);
    box(x,y+3,5,w,2,41,shade);
    box(x,y+3,25,w,2.5,2,honey);
    for(const t of signs){
      box(x,y+13,5+t*18,w,3,3,red);
      box(x,y+33,5+t*17,w,6,6,wood);
      box(x,y+35,5+t*17,w,2,7,honey);
      for(let k=-2;k<=2;k++)box(x+k*w/5,y+8,5+t*18,2,9,3,lacquer);
      for(const u of signs){
        box(x+u*(w/2-3),y+18,5+t*17,5,31,5,lacquer);
        box(x+u*(w/2-3),y+29,5+t*17,10,4,7,red);
      }
    }
    box(x,y+36,5,w,3,48,wood);
    for(let j=0;j<6;j++){
      box(x,y+38+j*2.5,5,w,3,48-8*j,tile[j%3]);
      box(x,y+39+j*2.5,28-4*j,w,2,2,tile[3]);
    }
    for(let j=-3;j<=3;j++)box(x+j*(w-10)/7,y+45.8,17,1.6,2.2,28,tile[j%2?2:3],0,.56);
    for(const t of signs)for(let j=0;j<6;j++){
      box(x+t*(w/2-2),y+40+j*2.5,27-4*j,3.6,3,5,j%2?glaze:lime);
    }
    box(x,y+53,5,w,5,6,jade);
    box(x,y+56,5,w,2,5,cream);
    for(const t of signs){
      box(x+t*(w/2-4),y+57,5,9,4,6,glaze,t*.5);
      box(x+t*(w/2-1),y+61,5,4,6,5,cream,t*-.34);
    }
  }
  // Bờ nóc hai đầu vuông góc bờ nóc chính.
  for(const s of signs){
    const x=s*94;
    box(x,40,5,36,36,40,"#963b32");
    box(x,40,25,24,25,3,lime);
    box(x,40,27,19,20,2,"#7d3835");
    for(let i=-1;i<=1;i++)box(x+i*6,40,28,3,19,2,red);
    box(x,56,5,42,5,53,wood);
    for(let i=0;i<5;i++){
      box(x,59+i*3,5,42-i*8,3.5,54-i*6,tile[(i+1)%3]);
      for(const t of signs)box(x+t*(19-i*4),61+i*3,30-i*3,4,4,5,i%2?glaze:cream);
    }
    box(x,74,5,6,5,32,jade);
    for(const t of signs)box(x,77,5+t*15,6,7,6,glaze);
  }
}
