"use strict";
// Tọa độ khối là x, z trên đường và độ cao đáy khối trên trục y.
const streetView=(()=>{
  const lights={
    hanoi:{...C.view3d.biomes[1],bg:"#463c33",sky:"#fff2d9",ground:"#b5a088",sun:"#ffe9c3",hemi:1.62,sunI:1.74},
    hoian:{...C.view3d.biomes[3],bg:"#282035",sky:"#ffdec4",ground:"#ab7773",sun:"#ffcf91",hemi:1.56,sunI:1.45},
    saigon:{...C.view3d.biomes[4],bg:"#141927",sky:"#a7c8ff",ground:"#92768f",sun:"#ffdab1",hemi:1.16,sunI:1.25}
  };
  const ink="#292436",wood="#884833",cream="#ffe1a3",red="#bd3930",jade="#297865";
  const flowers=["#ffad35","#ffeeab","#e14482","#faf5e4"];
  const signs={
    hanoi:["PHỞ BÒ","HOA TƯƠI","TẠP HÓA","TRÀ ĐÁ","BÚN CHẢ","CÀ PHÊ","SỬA XE","GỐM","CHÈ","BÁNH MÌ"],
    hoian:["ĐÈN LỒNG","TRÁI CÂY","LỒNG ĐÈN","CAO LẦU","BẾN ĐÒ","HOA GIẤY","XÍCH LÔ","GỐM","TRÀ","MÌ QUẢNG"],
    saigon:["HỦ TIẾU","TRÁI CÂY","TẠP HÓA","CƠM TẤM","HỦ TIẾU","CÀ PHÊ","GIỮ XE","ĐẠI LÝ","NƯỚC MÍA","PHÁ LẤU"]
  };
  function tiles(n){
    const cell=cellOf(n),block=cell.block,seed=floor.seed+n*43;
    const old=floor.street==="hoian",night=floor.street==="saigon";
    const canvas=document.createElement("canvas");
    canvas.width=960;canvas.height=640;
    const ctx=canvas.getContext("2d");
    function rect(x,z,w,d,color){
      ctx.fillStyle=color;ctx.fillRect(x,z,w,d);
    }
    const paving=old?["#aa7757","#946043","#9b6c4f"]:night?["#937e79","#95857b","#9e8e81"]:["#b0a38c","#b7a890","#b0a08a"];
    const plaza=[2,5,8].includes(block);
    const half=plaza?56:block%2?65:76;
    const rand=(a,b)=>caveHash(seed,a,b);
    function path(points,color,width){
      ctx.beginPath();
      for(const [x,y] of points)ctx.lineTo(x,y);
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    function stone(x,y,w,h,tone){
      rect(x,y,w-1,h-1,tone);
      rect(x,y,w-1,1,"#fff1cd44");
      rect(x,y,1,h-1,"#fff1cd29");
      rect(x,y+h-2,w-1,1,"#251b3327");
    }
    // Mỗi góc có lát nền riêng, lề bo tròn ở ngã tư.
    rect(0,0,960,640,old?"#674230":"#786d62");
    for(let sx of [-1,1])for(let sz of [-1,1]){
      ctx.save();ctx.translate(480,320);ctx.scale(sx,sz);
      const brick=old||(!night&&sx*sz<0),w=brick?22:32,h=brick?11:32;
      for(let y=0;y<320;y+=h)for(let x=y/h%2&&brick?-11:0;x<480;x+=w){
        const angle=rand(x+sx,y+sz);
        stone(x,y,w,h,brick&&!old?["#a6715a","#aa7963","#ac745b"][Math.floor(angle*3)]:paving[Math.floor(angle*3)]);
        if(!brick&&angle<.4){
          for(const j of [5,25])for(const k of [5,25])rect(x+j,y+k,2,2,"#5d493f44");
        }
        if(angle<.12)rect(x+3,y+3,w/3,2,"#42363325");
      }
      ctx.restore();
    }
    const road=old?"#775443":night?"#414452":"#686463";
    for(const [dir,[dx,dz]] of Object.entries(directions)){
      const open=doorTarget(n,dir)!==null;
      const len=open?(dx?480:320):(dx?385:220);
      ctx.save();ctx.translate(480,320);ctx.rotate(Math.atan2(dz,dx));
      const through=block===0||block===9||dx&&block===6||dz&&block===3;
      const end=open||through?len:half+31;
      rect(0,-half,end,half*2,road);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(1,side);
        for(let a=half+30;a<end;a+=24)stone(a,half,Math.min(end-a,24),7,old?"#c39868":"#c9bdab");
        rect(half+30,half-4,end-half-30,4,"#2a233466");
        if(!open)rect(end,0,6,half,old?"#b08861":"#b1a594");
        ctx.restore();
      }
      if(old||plaza){
        for(let a=0;a<end;a+=18)for(let y=-half;y<half;y+=10){
          stone(a,y,Math.min(18,end-a),Math.min(10,half-y),old?(rand(a,y)>.5?"#b58964":"#a4775a"):(rand(a,y)>.5?"#92867b":"#8a7c6b"));
        }
      }else{
        for(let a=half+82;a<end-20;a+=51)rect(a,-2,24,4,"#e6b863");
        if(end>half+70){
          for(let y=-half+10;y<half-6;y+=17){
            rect(half+14,y,32,9,"#ede3cfce");
            rect(half+15+rand(y,12)*24,y+2,6,2,"#77675960");
          }
          rect(half+54,-half+4,3,half-8,"#ede3cfbb");
          rect(half+63,half-15,29,13,"#323033");
          for(let j=0;j<6;j++)rect(half+65+5*j,half-14,2,10,"#837c75");
        }
        for(let i=0;i<4&&end>half+70;i++){
          const a=half+rand(i,dx+dz*7)*(end-half-30),y=rand(i,16)*90-45;
          rect(a,y,26,13,"#18182517");
          path([[a,y],[a+8,y+4],[a+15,y+1],[a+17,y+4],[a+23,y+6]],"#231f293f",1);
        }
      }
      // Bo mép vỉa hè, lắp nắp ga và trồng cỏ ở khe gạch.
      ctx.beginPath();ctx.moveTo(half,half+30);ctx.arcTo(half,half,half+30,half,30);
      ctx.lineTo(half,half);ctx.fillStyle=road;ctx.fill();
      ctx.beginPath();ctx.arc(half+30,half+30,26.5,Math.PI,Math.PI*1.5);
      ctx.strokeStyle=old?"#c39868":"#c9bdab";ctx.lineWidth=7;ctx.stroke();
      if(!old){
        const a=half+32,y=half+48;
        for(const r of [15,12,8]){
          ctx.beginPath();ctx.arc(a,y,r,0,Math.PI*2);ctx.fillStyle=r===12?"#827668":"#554f4c";ctx.fill();
        }
        for(let i=-1;i<=1;i++)rect(a-6,y+4*i,12,2,"#96846b");
      }
      ctx.restore();
    }
    if(old||plaza){
      ctx.save();ctx.translate(480,320);ctx.rotate(Math.PI/4);
      for(let x=-48;x<48;x+=12)for(let y=-48;y<48;y+=12)
        stone(x,y,12,12,(x+y)%24?"#a67d59":"#bf9468");
      ctx.restore();
    }
    // Sắc độ vá đường, mòn bánh và cạnh lát vỉa hè.
    for(let j=0;j<640;j++){
      const x=rand(j,73)*960,y=rand(j,76)*640;
      const radius=rand(j,80)*46+6;
      const shadow=ctx.createRadialGradient(x,y,0,x,y,radius);
      shadow.addColorStop(0,j%3?"#3020251c":"#ffecbe21");
      shadow.addColorStop(1,"#261a1800");
      rect(x-radius,y-radius,radius*2,radius*2,shadow);
    }
    if(!old&&!plaza){
      for(let j=0;j<34;j++){
        const x=480+rand(j,11)*98-49,y=82+rand(j,80)*460;
        const p=[[x,y]];
        for(let k=1;k<8;k++)p.push([x+5*k,y+rand(k,j)*9-4]);
        path(p,"#251c204f",1.25);
      }
      for(const dx of [-1,1]){
        for(let k=0;k<3;k++){
          ctx.strokeStyle="#2e25242e";ctx.lineWidth=3;
          ctx.beginPath();ctx.arc(480+dx*98,222,71+k*6,dx<0?0:Math.PI/2,dx<0?Math.PI/2:Math.PI);
          ctx.stroke();
        }
      }
    }
    if(block===2||block===8){
      ctx.strokeStyle="#fff2c973";ctx.lineWidth=2;
      for(let i=0;i<7;i++){
        const x=95+i*24;
        if(i%3===1)ctx.strokeRect(x,400,24,48);
        else ctx.strokeRect(x,412,24,24);
      }
      ctx.beginPath();ctx.arc(185,455,46,0,Math.PI);ctx.stroke();
    }
    if(block===6||night){
      for(const x of [96,746])for(let k=0;k<5;k++){
        const a=x+24*k;
        path([[a,560],[a+12,520],[a+35,520]],"#ffebba88",2);
      }
    }
    // Dải đá lát bậc cửa, bụi sát tường và bóng mái hiên.
    for(const x of [12,550]){
      for(let j=0;j<21;j++)for(const z of [76,559]){
        stone(x+j*19,z,19,7,old?"#be8d62":"#b5a68d");
      }
    }
    for(let i=0;i<680;i++){
      const x=rand(i,1)*940,z=i%2?74+rand(i,2)*23:543+rand(i,3)*28;
      if(Math.abs(x-480)>80)rect(x,z,6,3,i%3?"#35293329":"#ffcc764f");
    }
    if(night){
      for(const [x,y] of [[150,107],[776,102],[340,512],[810,423]]){
        const color=x<480?"#ff8639":"#5cdcd6";
        for(let i=0;i<75;i++){
          const w=rand(x,i)*44;
          rect(x-w/2+rand(i,y)*24,y+rand(y,i)*82,w,2,color+"28");
        }
      }
    }
    for(let i=0;i<19000;i++){
      const x=Math.floor(rand(i,34)*960),z=Math.floor(rand(i,12)*640);
      rect(x,z,1+i%4,1+i%2,i%2?"#fff1cf16":"#130e2218");
      if(i%65===0&&Math.abs(x-480)>half+8&&Math.abs(z-320)>half+8)
        rect(x,z,4,3,old?"#f9699b9c":night?"#c9bba979":"#d9a044be");
    }
    for(const bounds of cell.pillars){
      if(cell.frontage.includes(bounds))continue;
      const [x,z,w,h]=bounds;
      rect(x-4,z,w+9,h+6,"#27192e52");
      rect(x,z,w,h,"#3d293365");
    }
    return canvas;
  }

  function build(n,{T,g,glowSprite,floorAura,selfLit}){
    const cell=cellOf(n),id=floor.street,b=cell.block,seed=floor.seed+n*53;
    const old=id==="hoian",night=id==="saigon";
    const {add:box,flush}=cavern.blocks(T,g,selfLit);
    const metal="#88929a",gold="#faba48",white="#fff3d5";
    const random=(i,k)=>caveHash(seed,i,k);
    const halos=[];
    function lamp(x,z,y,color,size=64){
      const m=glowSprite(color,size);
      m.position.set(x,y,z);g.add(m);halos.push(m);
      floorAura(g,x,z,5,color,size*1.6,night?.32:.2);
    }
    function lantern(x,z,y,color){
      box(x,z,y-12,9,9,24,wood);
      box(x,z,y-9,15,15,18,color,true);
      box(x,z,y-6,18,18,12,color,true);
      for(const side of [-1,1])box(x+side*5,z+9,y-7,1,1,14,cream,true);
      box(x,z,y-20,3,3,9,red);
      box(x,z,y-10,10,10,2,gold,true);
    }
    function line(x,z,y,X,Z,Y,color,r=1.5){
      const len=Math.hypot(X-x,Z-z,Y-y),steps=Math.ceil(len/3);
      for(let i=0;i<steps;i++){
        const t=(i+.5)/steps;
        box(x+(X-x)*t,z+(Z-z)*t,y+(Y-y)*t,Math.max(r,Math.abs(X-x)/steps+.4),Math.max(r,Math.abs(Z-z)/steps+.4),Math.max(r,Math.abs(Y-y)/steps+.4),color);
      }
    }
    function streetSign(x,z,label){
      box(x,z,4,4,4,53,cream);
      for(let j=0;j<4;j++)box(x,z,8+j*12,5,5,6,red);
      board(x,z+3,56,label,"#14436f",48,12);
    }
    function board(x,z,y,label,color,width=90,height=20){
      const c=document.createElement("canvas");c.width=256;c.height=56;
      const q=c.getContext("2d");
      q.fillStyle=color;q.fillRect(0,0,256,56);
      q.strokeStyle=cream;q.lineWidth=3;q.strokeRect(3,3,250,50);
      q.fillStyle=white;q.font="bold 36px Arial";q.textAlign="center";q.fillText(label,128,41,236);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
      const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex}));
      panel.position.set(x,y,z);panel.rotation.x=-.36;g.add(panel);
    }
    function house(x,w,i){
      const variation=(i+b)%5;
      const tint=old?["#f5af3e","#edb04f","#df8c29","#ce7f32","#f2b856"]:
        night?["#659891","#bd795a","#77929d","#d7b682","#996e63"]:
        ["#dbac62","#dc9950","#eac481","#b9ae8a","#e1b265"];
      const wall=tint[variation],roof=old?"#694035":"#a04c35";
      const top=87+variation*10;
      const sill=night?"#b7abb0":old?"#683422":"#f1d09a";
      const trim=night?"#495165":old?"#512e24":"#7d5132";
      box(x,-18,0,w-1,76,top,wall);
      box(x,21,4,w,6,8,trim);
      box(x,25,5,w*.74,6,46,"#261d23");
      // Cửa xếp, cánh chớp và bậc tam cấp.
      for(let k=0;k<3;k++)box(x,30+k*5,4,w*.76-4*k,8,7-k*2,sill);
      const closed=variation===3||night&&variation===1;
      for(const s of [-1,1]){
        box(x+s*w*.43,22,4,6,8,top-6,sill);
        box(x+s*w*.43,25,6,10,9,13,trim);
        box(x+s*w*.32,29,9,w*.105,5,43,old?wood:jade);
        for(let j=0;j<7;j++)box(x+s*w*.32,32,14+j*5,w*.1,2,2,trim);
        const a=x+s*w*.205;
        box(a,22,64,w*.28,6,top-70,trim);
        box(a,26,66,w*.24,4,top-74,night?"#ffbd59":"#293b3a",night);
        for(const side of [-1,1]){
          box(a+side*w*.105,29,66,5,4,top-74,old?wood:jade);
          box(a+side*w*.15,30,66,5,4,top-74,trim);
        }
        for(let j=-1;j<=1;j++)box(a+j*6,30,66,2,3,top-74,trim);
        box(a,30,top-12,w*.28,4,3,sill);
      }
      if(closed){
        for(let j=0;j<12;j++)box(x,29,10+j*3.5,w*.56,3,3,night?(j%2?metal:"#6a7077"):wood);
      }else{
        box(x,31,11,w*.5,8,18,wood);
        for(let j=0;j<8;j++){
          box(x+(j-3.5)*7,31,29,5,5,6+j%3*3,[jade,cream,gold,red][j%4]);
        }
        box(x,29,44,w*.46,3,4,"#ffdc89",true);
      }
      // Mỗi tầng có ban công, lan can và đồ sinh hoạt.
      box(x,30,62,w*.88,26,4,sill);
      for(const z of [67,78])box(x,42,z,w*.84,3,2,trim);
      for(let j=-6;j<=6;j++)box(x+j*w*.067,42,65,2,3,14,trim);
      if(variation===1||variation===4){
        for(let j=-2;j<=2;j++){
          box(x+j*13,44,68-j%2,11,3,11+j%2,[jade,white,"#637ab0",red,cream][j+2]);
        }
      }else{
        for(const s of [-1,1])plant(x+s*w*.28,36,66,.57);
      }
      if(old&&i%2===1)balconyGarden(x,45);
      if(night&&i%2){
        box(x+w*.28,30,top-17,22,13,15,"#ccc2a5");
        for(let k=0;k<5;k++)box(x+w*.28,37,top-15+k*2,17,2,1,ink);
        line(x+w*.35,33,top-9,x+w*.4,33,50,metal,2);
      }
      for(let j=0;j<38;j++){
        const sign=j%2?1:-1;
        const a=x+sign*w*(.39+random(j,i)*.1);
        box(a,23,10+random(i,j)*75,2+random(j,x)*5,2,3+j%6,j%3?"#a57853":"#e6c485");
      }
      if(night){
        box(x,-12,top,w,91,6,"#666678");
        box(x,32,top+5,w,5,6,cream);
        if(i%2===0)box(x,35,top,w*.88,3,3,variation%2?"#e86761":"#7be4de",true);
        for(let k=0;k<14;k++)box(x+(k-6.5)*w/14,-11,top+6,3,74,2,metal);
        if(variation%2){
          box(x+15,-6,top+6,32,26,15,"#515664");
          for(let k=0;k<5;k++)box(x+15,-6,top+20+k*4,32,24,4,k%2?metal:"#b2bfca");
        }
      }else{
        // Ngói đất nung có sống mái, ngói âm dương và đầu hồi.
        for(let k=0;k<8;k++){
          const z=33-k*10,h=top+Math.min(k,8-k)*5;
          box(x,z,h,w-1,11,5,roof);
          for(let j=0;j<14;j++){
            const shade=random(i*111+j,k);
            const tile=old?(shade>.5?"#865139":"#724835"):(shade>.5?"#c46a42":"#af5731");
            box(x+(j-6.5)*w/14,z,h+4,5,11,3,tile);
          }
          for(const s of [-1,1])box(x+s*(w/2-2),z,h+4,5,11,6,sill);
        }
        box(x,-7,top+26,w,7,6,trim);
      }
      const awning=[red,jade,"#345d82","#c47c28","#287886"][variation];
      if(old||variation===2){
        for(let j=0;j<4;j++){
          box(x,28+j*6,51-j*3,w*.8,6,4,roof);
          for(let k=-5;k<=5;k++)box(x+k*w*.07,28+j*6,55-j*3,4,6,2,"#ad6241");
        }
      }else{
        for(let j=0;j<12;j++){
          const tone=j%2?white:awning;
          const a=x+w*.067*(j-5.5);
          for(let l=0;l<4;l++)box(a,30+l*6,48-l*2,w*.068,7,4,tone);
          box(a,51,37,w*.068,4,7,tone);
        }
      }
      if(!old&&i%2===1){
        board(x+w*.28,53,45,night?"24/7":"TRÀ",night?"#b4323a":"#315b66",34,19);
      }
      if(i%2===0)board(x,49,59,signs[id][(b+i)%10],old?"#723822":night?"#126763":"#943526");
      if(old||night){
        lantern(x-w*.35,52,36,old?"#ff6228":"#ffc065");
        lamp(x-w*.35,58,34,"#ffa13c",96);
      }
    }
    function quay(){
      // Mép đường phía đông là bờ kè. Cầu gỗ đặt đúng vị trí thông phòng.
      const open=doorTarget(n,"e")!==null;
      box(1045,320,-8,212,640,10,"#175469");
      for(let j=0;j<135;j++)box(951+random(j,3)*116,random(j,4)*630,2,3,6+random(j,5)*16,1,j%6?"#387a82":"#efb562");
      for(let j=0;j<32;j++){
        const z=10+j*20;
        if(open&&Math.abs(z-320)<55)continue;
        box(953,z,0,22,20,12,"#765345");
        box(953,z,12,24,19,4,"#c2936e");
        if(j%2===0)box(950,z,16,7,7,18,wood);
        box(950,z,33,5,20,3,wood);
      }
      if(open){
        for(let j=0;j<14;j++){
          const h=5+Math.sin(j/13*Math.PI)*9;
          box(948+j*9,320,h-4,8.8,96,4,j%2?wood:"#a45f3b");
          for(const side of [-1,1]){
            box(948+j*9,320+side*47,h+18,9,4,4,wood);
            if(j%2===0)box(948+j*9,320+side*47,h,4,4,20,wood);
          }
        }
      }
      for(const z of [160,472]){
        for(let j=-5;j<=5;j++){
          const w=24-Math.abs(j)*3;
          box(978,z+j*9,3,w,9,4,wood);
          for(const side of [-1,1])box(978+side*w*.5,z+j*9,5,3,9,7,ink);
          if(j%3===0)box(978,z+j*9,9,w,6,3,"#bd7646");
        }
        lantern(978,z,21,"#ff963d");
        lamp(978,z,25,"#ff8b32");
      }
    }
    // Nhà lớp ngoài lùi khỏi lối nối. Mái và sân sau vẫn thấy khi camera bám sát tường.
    function sideHouse(dx,z,w,j,exposed){
      const x=480+dx*572;
      const height=58+Math.floor(random(z,j)*4)*13;
      const wall=night?"#77767b":old?"#e0a347":"#d7b773";
      const roof=night?"#434864":old?"#663934":"#944533";
      box(x,z,0,118,w-1,height,wall);
      if(exposed){
        const face=z+w/2, sill=height*.3;
        box(x,face,0,118,3,9,old?"#815138":"#645853");
        box(x,face,9,118,4,3,cream);
        box(x-dx*51,face,0,4,5,height,metal);
        for(const offset of [-28,20]){
          const a=x+dx*offset;
          box(a,face,sill,33,4,32,cream);
          box(a,face+2,sill+2,29,4,28,wood);
          for(const side of [-1,1]){
            const b=a+side*7;
            box(b,face+4,sill+4,12,3,24,night?gold:old?wood:jade,night);
            for(let k=0;k<5;k++)box(b,face+6,sill+6+k*4,10,2,2,night?wood:old?"#975539":"#398474");
          }
          box(a,face+4,sill-2,37,10,4,cream);
          if(offset<0)plant(a,face+8,sill+2,.75,true);
        }
      }
      for(const side of [-1,1]){
        const front=z+side*w*.24;
        box(x-dx*60,front,36,5,32,34,wood);
        for(let k=-2;k<=2;k++)box(x-dx*63,front+6*k,39,4,4,27,night?gold:jade,night&&j%2===0);
        box(x-dx*66,front,32,16,36,5,cream);
      }
      if(night){
        box(x,z,height,125,w-1,5,"#62616b");
        for(const side of [-1,1])box(x+side*59,z,height,4,w,13,metal);
        if(j%2){
          box(x-dx*29,z,height+5,36,28,18,metal);
          for(let k=-2;k<=2;k++)box(x-dx*29,z+k*5,height+23,31,3,2,ink);
        }else{
          for(let k=0;k<3;k++)box(x-dx*33,z-30+30*k,height+5,28,20,5,jade);
        }
      }else{
        for(let k=0;k<8;k++){
          const a=x+dx*(k*16-56),h=height+Math.min(k,7-k)*8;
          box(a,z,h,16,w-1,9,roof);
          for(let t=0;t<14;t++){
            box(a,z+(t-6.5)*w/14,h+9,16,4,3,old?"#855347":"#b66541");
          }
        }
        box(x,z,height+36,9,w,6,"#664237");
      }
      if(j%2===0)plant(x-dx*67,z+18,49,1.18,true);
    }
    function border(){
      for(const [dir,[dx,dz]] of Object.entries(directions)){
        if(old&&dx>0){quay();continue}
        const length=dx?640:960,mid=length/2;
        const gap=doorTarget(n,dir)!==null?C.door.width/2+15:0;
        const spans=gap?[[0,mid-gap],[mid+gap,length]]:[[0,length]];
        for(const [start,end] of spans){
          const count=Math.round((end-start)/(dx?106:night?112:142));
          const widths=Array.from({length:count},(_,j)=>.82+random(j+start,23)*.36);
          const total=widths.reduce((sum,v)=>sum+v,0);
          let edge=start;
          for(let j=0;j<count;j++){
            const w=widths[j]*(end-start)/total;
            const a=edge+w/2;
            edge+=w;
            if(dz<0){house(a,w,j+(start?3:0));continue}
            const x=dx?480+dx*490:a,z=dx?a:658;
            const wall=old?"#c28239":night?"#646478":"#b88f59";
            const h=dx?60:20;
            if(!dx&&!old&&!night){
              box(a,636,0,w-1,23,25,j%2?"#c89255":"#a45437");
              for(let l=0;l<4;l++)for(let k=0;k<7;k++)
                box(a+(k-3)*w/7,623,l*6,w/7-1,3,5,l%2?"#b46747":"#b87b48");
              box(a,635,25,w,26,4,"#77604f");
              for(let k=0;k<10;k++)box(a+(k-4.5)*w/10,635,29,w/10-1,25,2,"#b28860");
              box(a-w*.45,635,4,12,26,34,"#bb844e");
              box(a-w*.45,635,38,15,28,3,cream);
              continue;
            }
            box(x,z,0,dx?54:w-1,dx?w-1:72,h,wall);
            box(x,z,h,dx?62:w,dx?w:78,6,night?"#42485c":"#874634");
            if(!night){
              const rows=dx?5:6;
              for(let k=0;k<rows;k++){
                const rise=k*3,shift=k*9;
                const u=dx?x-dx*(23-shift):x;
                const v=dx?z:z-31+shift;
                box(u,v,h+7+rise,dx?10:w,dx?w:10,4,old?"#623737":"#8b4834");
                for(let tile=0;tile<12;tile++){
                  const a=w*((tile+.5)/12-.5);
                  box(u+(dx?0:a),v+(dx?a:0),h+11+rise,dx?10:5,dx?5:10,3,old?"#8f5543":"#bd6a41");
                }
              }
            }else if(!dx&&j%2===0){
              box(x,z,32,36,24,13,"#bab7a6");
              for(let k=0;k<7;k++)box(x+k*4-12,z,45,2,18,1,"#495463");
            }
            for(let k=0;k<12;k++){
              const offset=w*((k+.5)/12-.5);
              box(dx?x:x+offset,dx?z+offset:z,h+6,dx?62:4,dx?4:78,3,night?"#777a88":"#b86a4e");
            }
            if(dx){
              sideHouse(dx,z,w,j,j===count-1);
              box(x-dx*28,z,7,4,w*.64,43,old?wood:jade);
              for(let k=-2;k<=2;k++)box(x-dx*31,z+k*11,7,3,3,43,ink);
              for(let k=0;k<10;k++){
                const tone=old?wood:k%2?cream:j%2?jade:red;
                box(x-dx*34,z+(k-4.5)*w*.085,52,29,w*.085,5,tone);
                box(x-dx*46,z+(k-4.5)*w*.085,46,4,w*.085,8,tone);
              }
              if(night||old){
                box(x-dx*40,z,40,4,44,4,night?"#ffae58":gold,true);
                lamp(x-dx*48,z,32,night?"#fa9252":"#ffa339",92);
              }
            }
          }
        }
        if(dz<0&&gap){
          if(!old&&!night){
            for(const sign of [-1,1]){
              box(480+sign*58,0,0,27,56,87,"#975a43");
              for(let k=0;k<5;k++)box(480+sign*(46-k*3),0,55+6*k,13,57,7,"#be8660");
            }
            box(480,0,91,166,56,7,"#dba972");
            box(480,0,98,76,45,27,"#a66144");
            box(480,24,98,25,5,23,ink);
            for(const s of [-1,1]){
              box(480+s*22,25,97,5,5,28,cream);
              box(480+s*44,25,98,32,6,4,cream);
              for(let k=0;k<4;k++)box(480+s*(30+k*9),25,101,4,5,7,cream);
              box(480+s*44,25,108,36,6,3,cream);
            }
            for(let k=0;k<4;k++)box(480,0,125+k*4,98-k*16,54-k*8,5,"#924628");
          }
          box(480,0,78,144,44,16,wood);
          if(old||night)for(let j=0;j<4;j++)box(480,0,96+j*5,160-j*18,54-j*10,6,night?jade:"#a45132");
          board(480,36,83,night?"KHU PHỐ":old?"HỘI AN":"HÀ NỘI",night?jade:wood);
        }
      }
    }
    function plant(x,z,y,scale,tree=false){
      const s=scale;
      box(x,z,y,18*s,18*s,15*s,"#a85334");
      box(x,z,y+12*s,22*s,22*s,5*s,"#c67e51");
      if(tree)box(x,z,y+14*s,9*s,10*s,41*s,wood);
      for(let i=0;i<14;i++){
        const angle=i*2.4,r=s*(tree?21:9)*Math.sqrt(i/14);
        const a=x+Math.cos(angle)*r,d=z+Math.sin(angle)*r;
        const h=y+s*((tree?63:24)-i*.6+random(i,x)*10);
        const w=s*(tree?26:9);
        box(a,d,h,w,w,w*.77,["#32633b","#618040","#8f9f44"][i%3]);
        if(tree){
          box(a+6,d-4,h+w*.6,w*.6,w*.6,w*.4,i%2?"#769441":"#527a36");
          for(let leaf=0;leaf<9;leaf++){
            const u=a+(random(i+leaf,14)-.5)*w*1.5;
            const v=d+(random(leaf,i*3)-.5)*w*1.5;
            box(u,v,h+w*(.65+random(i,leaf)*.45),9,9,8,["#779d48","#5c892e","#93a947"][leaf%3]);
          }
        }
        if(!tree||old)box(a,d,h+w*.7,s*6,s*6,s*5,flowers[old?2:i%4]);
      }
    }
    function stool(x,z,tone){
      for(const side of [-1,1])box(x+side*6,z,4,3,14,13,tone);
      box(x,z,16,17,17,4,tone);
      box(x,z,20,5,2,1,ink);
    }
    function cafe(x,z){
      box(x,z,4,9,9,22,wood);box(x,z,25,33,28,4,night?red:wood);
      for(let i=-1;i<=1;i++)box(x+i*9,z+i*3,29,6,6,7,i?cream:jade);
      stool(x-26,z,red);stool(x+26,z,"#326890");
    }
    function bike(x,z,basket){
      for(const k of [-1,1]){
        const a=x+k*19;
        for(let j=0;j<4;j++){
          const a1=j*Math.PI/4;
          line(a-10*Math.cos(a1),z,16-10*Math.sin(a1),a+10*Math.cos(a1),z,16+10*Math.sin(a1),metal,1);
        }
        for(let i=0;i<16;i++){
          const t=i*Math.PI/8;
          box(a+11*Math.cos(t),z,16+11*Math.sin(t),5,5,5,ink);
        }
        box(a,z,15,6,6,5,metal);
        line(a,z,16,a-4*k,z,37,metal,3);
      }
      box(x,z,20,36,9,5,metal);
      if(!basket){
        box(x+17,z,23,8,13,18,"#a82d25");
        box(x+18,z,37,6,16,6,cream);
        box(x-19,z+6,17,21,4,6,metal);
        box(x-23,z,29,6,14,5,"#fc5137",true);
        for(const side of [-1,1])box(x+15,z+side*11,40,4,4,5,metal);
      }
      if(basket)line(x-17,z,33,x+13,z,18,jade,3);
      else box(x-8,z,26,25,13,10,red);
      box(x-8,z,36,basket?11:22,13,4,ink);
      box(x+15,z,35,9,20,3,ink);
      box(x+18,z,36,7,10,6,cream,true);
      if(basket){
        plant(x-22,z,31,.8);
        for(let k=0;k<14;k++)box(x-22+random(k,1)*20-10,z+random(k,5)*14-7,53+random(k,7)*6,5,5,5,flowers[k%4]);
      }
    }
    function crate(x,z,tone){
      box(x,z,4,26,24,15,wood);
      for(let i=0;i<3;i++)box(x,z+12,6+5*i,26,2,2,"#d79652");
      for(let i=0;i<9;i++)box(x+7*(i%3-1),z+7*(Math.floor(i/3)-1),19+i%2*2,7,7,7,tone);
    }
    function cart(x,z,tone){
      for(const s of [-1,1]){
        box(x+s*19,z,4,7,22,13,ink);
        box(x+s*23,z,13,3,28,47,metal);
      }
      box(x,z,14,52,29,22,tone);
      box(x,z,35,56,32,4,cream);
      for(let i=0;i<4;i++)box(x-15+i*10,z,39,9,14,7,[gold,red,jade,white][i]);
      for(let i=0;i<8;i++)box(x-24.5+i*7,z-8,58,7,25,6,i%2?cream:tone);
      for(const s of [-1,1]){
        box(x+s*18,z+16,16,8,4,16,ink);
        box(x+s*18,z+19,20,4,2,7,metal);
      }
      box(x,z+16,25,26,2,7,white);
      box(x,z+16,38,50,7,3,metal);
      if(night)for(let i=0;i<5;i++)box(x+21+i*3,z,20,3,5,32+i%3*6,"#c5b944");
    }
    function umbrella(x,z,tone){
      box(x,z,4,3,3,55,metal);
      for(let j=0;j<5;j++){
        const w=46-j*8;
        box(x,z,51+j*3,w,w,3,tone);
        box(x,z,52+j*3,w+6,w*.57,3,cream);
        box(x,z,52+j*3,w*.57,w+6,3,cream);
      }
      box(x,z,66,5,5,5,gold);
    }
    function pottery(x,z){
      for(const side of [-1,1]){
        const a=x+side*13;
        for(const [y,w] of [[7,12],[11,18],[15,22],[19,22],[23,18],[27,12],[31,16]]){
          box(a,z,y,w,w,4,y===19?cream:side<0?"#ab5a35":"#557e7e");
        }
        box(a,z,35,10,10,1,ink);
      }
    }
    function carryingPole(x,z){
      for(let j=-1;j<=1;j+=2){
        const a=x+j*21;
        for(let k=0;k<4;k++)box(a,z,7+k*3,17+k*3,15+k*3,3,k%2?"#b27839":"#dca052");
        for(let k=0;k<10;k++){
          box(a+random(k,1)*16-8,z+random(k,4)*15-7,18+random(k,5)*5,6,6,6,j<0?"#7aaf46":gold);
        }
        for(const side of [-1,1])line(a+side*12,z,17,a,z,42,cream,1);
      }
      box(x,z,42,54,3,3,"#d8ab63");
    }
    function foodStall(x,z){
      box(x,z,7,48,24,19,night?jade:wood);
      box(x,z,26,52,26,3,metal);
      for(const side of [-1,1]){
        box(x+side*20,z+10,4,7,6,13,ink);
        box(x+side*22,z-9,28,3,3,27,metal);
        box(x+side*22,z+8,28,3,3,27,metal);
      }
      box(x,z,54,52,24,4,night?"#e48345":cream);
      box(x,z,50,41,4,3,"#ffd477",true);
      for(let k=0;k<3;k++){
        box(x-15+k*9,z,29,7,11,8,[jade,gold,red][k]);
        box(x-15+k*9,z,37,6,10,2,cream);
      }
      box(x+12,z,29,13,14,12,metal);
      box(x+12,z,41,14,15,2,white);
      box(x+12,z,43,4,4,3,ink);
      board(x,z+14,17,night?"HỦ TIẾU":old?"CAO LẦU":"PHỞ BÒ",red,42,11);
      lamp(x,z+5,40,"#ffbd57",55);
    }
    function balconyGarden(x,z){
      for(let j=0;j<30;j++){
        const a=x+random(j,x)*58-29;
        const y=87+Math.cos(j)*10;
        box(a,z,y,9,7,8,j%3?"#4f792f":"#7f9836");
        if(j%2)box(a,z+4,y+2,6,5,6,j%3?"#fe6284":"#e143ac");
        if(j%6===0)line(a,z,y,a+4,z,y-28,j%4?jade:"#676f2c",3);
      }
    }
    function pole(x,z){
      box(x,z,4,12,12,95,"#838080");
      for(let i=0;i<4;i++)box(x,z+7,21+i*16,4,2,6,ink);
      box(x,z,82,38,7,5,ink);
      for(const side of [-1,1]){
        box(x+side*14,z,78,12,12,11,metal);
        box(x+side*14,z+7,76,16,4,15,cream);
        box(x+side*14,z+10,78,12,2,11,ink);
      }
    }
    border();
    // Dây điện và đèn nằm sát dãy nhà để chừa tầm nhìn.
    for(const x of [72,888]){
      const direction=x<480?1:-1;
      if(!old)pole(x,54);
      box(x,54,87,4,4,30,wood);
      box(x+direction*336,54,5,4,4,111,wood);
      for(let i=0;i<8;i++){
        const a=x+direction*i*42,y=115-16*Math.sin(i*Math.PI/8);
        line(a,54,y,a+direction*42,54,115-16*Math.sin((i+1)*Math.PI/8),ink,2);
        if(old||night){
          if(old)lantern(a,54,y-11,["#ff5232","#ffc042","#ff7944","#5cc9ba"][i%4]);
          else box(a,54,y-5,5,5,7,cream,true);
        }
      }
    }
    if(!old){
      for(const x of [56,904]){
        pole(x,580);
        const anchor=x<480?384:576;
        box(anchor,580,4,7,7,94,metal);
        box(anchor,580,83,15,9,8,ink);
        for(let j=0;j<3;j++){
          const direction=x<480?1:-1;
          for(let k=0;k<8;k++){
            const height=t=>96-j*5-20*Math.sin(t*Math.PI/8);
            line(x+direction*k*41,580,height(k),x+direction*(k+1)*41,580,height(k+1),ink,1.5);
          }
        }
      }
    }
    for(const x of [40,920])for(const z of [92,535]){
      plant(x,z,4,z<100?1.55:1.08,z<100);
    }
    for(const x of [148,306,658,812]){
      if(night)bike(x,64,false);
      else if(old)plant(x,50,4,1.05);
      else if(x===306||x===812)bike(x,64,true);
      else cafe(x,63);
    }
    for(const x of [99,367,591,867]){
      if(old)pottery(x,58);
      else if(night)cafe(x,60);
      else plant(x,58,4,.86);
    }
    if(old){
      for(const x of [46,912]){
        box(x,575,4,5,5,95,wood);
        const towardCenter=x<480?1:-1;
        for(let i=0;i<7;i++){
          const a=x+towardCenter*46*i;
          const high=t=>97-14*Math.sin(t*Math.PI/7);
          line(a,575,high(i),a+towardCenter*46,575,high(i+1),ink,2);
          lantern(a,575,high(i)-11,[gold,red,"#ee7830","#59ccd3"][i%4]);
          if(i%2===1)lamp(a,575,high(i)-10,"#ffa251",74);
        }
        box(x+towardCenter*322,575,4,5,5,95,wood);
      }
    }else{
      streetSign(58,222,night?"HẺM 27":"HÀNG MÃ");
      streetSign(901,405,night?"HẺM 18":"HÀNG ĐÀO");
    }
    for(const x of [65,895]){
      for(const z of [152,463]){
        const color=night?"#ffbc60":"#ffd176";
        box(x,z,4,8,9,6,ink);
        box(x,z,10,4,4,52,ink);
        box(x,z,62,11,11,15,color,true);
        box(x,z,77,16,16,4,wood);
        box(x,z,81,10,10,4,wood);
        for(const s of [-1,1])box(x+s*5,z+5,62,2,2,15,wood);
        lamp(x,z,66,color,night?110:60);
      }
    }
    // Các quầy sát tường có cùng giới hạn va chạm với dãy nhà.
    for(const start of [26,560]){
      for(let j=0;j<5;j++){
        const x=start+39+j*75+random(j,start)*9-4;
        const choice=(j+b+(start===26?0:3))%7;
        if(choice===4){carryingPole(x,592);continue}
        if(choice===0){
          if(old)plant(x,596,4,1.35);
          else bike(x,593,!night);
        }else if(choice===1||choice===6){
          crate(x-14,590,gold);crate(x+14,590,jade);
          crate(x,612,red);
        }else if(choice===2){cafe(x,590);umbrella(x,584,night?jade:old?red:"#a78955")}
        else if(choice===3){
          foodStall(x,598);
        }else plant(x,597,4,1.25);
      }
    }
    for(const x of [213,719]){
      if(old){
        plant(x,64,4,1);plant(x+25,63,4,.7);
      }else{
        crate(x,61,night?red:gold);crate(x+26,61,jade);
      }
    }
    cell.pillars.forEach((bounds,i)=>{
      if(cell.frontage.includes(bounds))return;
      const [left,top,w,d]=bounds;
      const x=left+w/2,z=top+d/2;
      box(x,z,4,w,d,3,old?"#956b4b":"#857c70");
      for(let j=0;j<Math.floor(w/14);j++){
        box(left+7+j*14,top+d-3,7,13,6,1.5,old?"#b88e63":"#958e81");
      }
      const style=(b+i*3)%10;
      if(w>=105&&b===4&&old){
        // Gánh hàng và chum gốm ở bến thuyền.
        carryingPole(x-28,z);
        pottery(x+27,z);
        return;
      }
      if(style===7)pottery(x,z);
      else if(style===3)foodStall(x,z);
      else if(style===0&&id==="hanoi")carryingPole(x,z);
      else if(style===2&&night){cafe(x,z);umbrella(x,z-8,"#db493a")}
      else if(old&&style===2){
        for(const side of [-1,1])box(x+side*20,z,6,4,4,48,wood);
        box(x,z,53,46,4,4,wood);
        for(let k=-1;k<=1;k++)lantern(x+k*16,z,39,k?"#ff6222":"#ffbb38");
      }else if(style===0||style===9)cart(x,z,night?jade:old?red:"#376488");
      else if(style===1){
        for(let k=0;k<Math.max(1,Math.floor(w/28));k++)crate(left+15+28*k,z,[gold,"#8ab440",red][k%3]);
      }else if(style===4||style===6)bike(x,z,!night);
      else if(style===5)plant(x,z,7,1.1,true);
      else cafe(x,z);
      if(w>98&&style!==1)for(const side of [-1,1])plant(x+side*(w/2-12),z,8,.74);
      if(d>92)for(const side of [-1,1])crate(x,z+side*(d/2-15),gold);
    });
    flush();
    // Hạt màu nhỏ trên gạch, gỗ và ngói. Ánh sáng vẫn do vật liệu Lambert xử lý.
    const grain=document.createElement("canvas");
    grain.width=grain.height=32;
    const pixels=grain.getContext("2d");
    for(let j=0;j<1024;j++){
      const tone=225+Math.floor(random(j,44)*31);
      pixels.fillStyle="rgb("+tone+","+tone+","+tone+")";
      pixels.fillRect(j%32,Math.floor(j/32),1,1);
    }
    const grainMap=new T.CanvasTexture(grain);
    grainMap.magFilter=T.NearestFilter;
    for(const m of g.children){
      if(m.isInstancedMesh&&m.material.isMeshLambertMaterial)m.material.map=grainMap;
    }
    return {g,update(t){
      halos.forEach((m,i)=>m.material.opacity=.36+.04*Math.sin(t*3+i));
    }};
  }
  return {build,tiles,lights};
})();
