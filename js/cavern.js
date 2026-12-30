// Vách và lối ngầm bám theo cửa thật do floor.js tạo.
"use strict";
const cavern=(()=>{
  const palette=[null,
    {rock:["#201922","#392a35","#513844","#70504e","#976a53"],tint:"#ffaa42",core:"#fff0aa"},
    {rock:["#151c34","#24334a","#354968","#547296","#84adc9"],tint:"#66dbff",core:"#e9fcff"},
    {rock:["#1b142a","#302041","#47315e","#654786","#946db8"],tint:"#d27aff",core:"#fff1ff"},
    {rock:["#121f27","#1a3439","#294749","#45695a","#71915e"],tint:"#72facc",core:"#fff8ad"}
  ];
  const festival={rock:["#171325","#311d31","#593041","#874142","#c58151"],tint:"#ff963d",core:"#ffed9c"};
  // Gộp đá và quặng phát sáng thành hai lưới cho mỗi phòng.
  function blocks(T,g,selfLit){
    const solids=[],gems=[];
    function add(x,z,y,w,d,h,color,lit=false){
      (lit?gems:solids).push([x,z,y,w,d,h,color]);
    }
    function flush(){
      const matrix=new T.Matrix4(),color=new T.Color();
      for(const list of [solids,gems]){
        if(!list.length)continue;
        const lit=list===gems;
        const mat=lit?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshLambertMaterial();
        if(!lit)selfLit(mat,.15);
        const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length);
        list.forEach(([x,z,y,w,d,h,c],i)=>{
          matrix.makeScale(w,h,d);matrix.setPosition(x,y+h*.5,z);
          mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c));
        });
        mesh.castShadow=mesh.receiveShadow=!lit;
        g.add(mesh);
      }
    }
    return {add,flush};
  }

  function enclose(n,r,{T,glowSprite,floorAura,selfLit}){
    const {g}=r,id=roomBiome(n),{width:W,height:H}=C;
    const {rock,tint,core}=floor.tet?festival:palette[id],{add,flush}=blocks(T,g,selfLit);
    const seed=(floor.seed+n*53+id*199)>>>0;
    const glows=[],half=C.door.width/2;
    const level=floor.indoor||id!==3?9.5:.46;
    for(const [dir,[dx,dz]] of Object.entries(directions)){
      const length=dz?W:H,mid=length*.5,door=doorTarget(n,dir),south=dz===1;
      const rand=(i,k)=>caveHash(seed,i+dx*73+dz*137,k);
      const high=dz<0?78:dx?52:20;
      const torches=[Math.round(length*.16),Math.round(length*.84)];
      const light=new T.Color(tint);
      // a chạy dọc vách, b đo từ mép bản đồ vào trong phòng.
      const X=(a,b)=>dx?(dx>0?W-b:b):a;
      const Z=(a,b)=>dz?(dz>0?H-b:b):a;
      const box=(a,b,y,w,d,h,c,lit)=>add(X(a,b),Z(a,b),y,dz?w:d,dz?d:w,h,c,lit);
      const segments=door===null?[[0,length]]:[[0,mid-half],[mid+half,length]];
      for(const [lo,hi] of segments){
        if(floor.street)continue;
        // Chân vách trong khớp với vùng va chạm. Đá mờ dần ở các lớp ngoài.
        const left=lo===0?-22:lo,right=hi===length?length+22:hi;
        box((left+right)/2,-7,-14,right-left,48,high*.72+14,rock[1]);
        for(let x=left;x<right;){
          const w=Math.min(right-x,23+Math.floor(rand(x,1)*31)),a=x+w/2;
          const h=high*(.76+rand(x,2)*.43),b=C.wall-9+rand(x,3)*7;
          const k=1+Math.floor(rand(x,4)*2);
          box(a,b-20,-4,w+.3,40,h+4,rock[k]);
          box(a,b-15,h-5,w+1,36,8,rock[k+1]);
          if(w>14){
            box(a-3,b-14,h+3,w*.76,23,3+rand(x,6)*6,rock[k+1]);
            box(a,b+2,3,w-2,7,Math.max(4,h*.31),rock[1]);
            if(!south){
              // Pha sẵn ánh đuốc vào mặt đá để tránh thêm đèn động.
              const dist=Math.min(...torches.map(t=>Math.abs(a-t)));
              const lit=new T.Color(rock[k+1]).lerp(light,.24*Math.max(0,1-dist/91)**2);
              box(a,b+1,h*.38,w-1,6,h*.36,lit);
              box(a-w*.22,b+4,h*.64,w*.39,3,4,rock[3]);
              box(a+w*.1,b+4,h*.31,w*.49,4,4,rock[2]);
            }
          }
          if(!south&&w>26&&rand(x,7)<.36){
            for(let i=0;i<3;i++){
              box(a+i*5-6,b+2,h*.25+i*5,4,4,5,i===1?tint:rock[4],i===1);
            }
          }
          if(id===2&&w>22){
            box(a,b-16,h+8,w*.62,20,3,"#b4d8eb");
            if(!south)for(let j=0;j<3;j++){
              const len=8+Math.floor(rand(x,10+j)*17);
              box(a+j*6-6,b+3,h-len,4,5,len,"#7fb3d0");
              box(a+j*6-6,b+3,h-len-4,2,3,5,"#bee2ed");
            }
          }
          if(id===4&&w>25&&rand(x,9)>.44){
            box(a,b-11,h+5,w-8,25,5,"#5e813e");
            for(let j=0;j<4;j++){
              const len=Math.min(h,10+rand(x,j+12)*39);
              box(a+j*5-7,b+4,h-len,5,5,len,j%2?"#396344":"#577438");
              box(a+j*5-6,b+7,h-len,6,3,5,"#83a344");
            }
          }
          x+=w;
        }
        // Các lớp đá khuất sau vách tối dần theo khoảng cách.
        for(let band=0;band<3;band++){
          const inset=door===0?0:35;
          const start=lo===0?lo-75-band*42:lo+inset,end=hi===length?hi+75+band*42:hi-inset;
          for(let x=start;x<end;){
            const w=Math.min(end-x,42+Math.floor(rand(x,21+band)*41)),a=x+w*.5;
            const d=band===0?59:77,h=high*(.72+rand(x,29+band)*.36)+band*4;
            const col=band===0?rock[1]:band===1?rock[0]:"#0b0a14";
            box(a,-47-band*59,-20,w+.2,d,h+20,col);
            if(w>18)box(a,-41-band*59,h,w*.78,d*.72,Math.floor(rand(x,34)*19)+3,band===0?rock[2]:col);
            x+=w;
          }
        }
      }
      // Đuốc trên giá kim loại, ánh hắt xuống đất bằng quầng sáng.
      if(!floor.tet&&!floor.street)for(const a of torches){
        const y=south?19:dx?41:51;
        box(a,20,y-22,9,8,23,"#302331");
        box(a,26,y-4,15,18,6,"#a27647");
        box(a,28,y+2,20,17,4,"#332e44");
        for(let i=-1;i<=1;i++){
          const size=i===0?17:i<0?8:11;
          box(a+i*5,29,y+6,5,9,size,tint,true);
          box(a+i*5,34,y+6,4,3,size*.6,core,true);
        }
        const halo=glowSprite(tint,92);
        halo.position.set(X(a,35),y+14,Z(a,35));halo.material.opacity=.42;
        g.add(halo);glows.push(halo);
        floorAura(g,X(a,43),Z(a,43),level,tint,181,.18);
      }
      if(door!==null){
        // Trụ đá hai bên cửa, hạ thấp ở vách nam để không che anh hùng.
        for(const side of [-1,1]){
          const a=mid+(half+15)*side,h=south?25:high+8;
          box(a,0,0,28,45,h,rock[2]);
          for(const y of [3,h-8]){
            box(a,0,y,32,48,7,rock[3]);box(a,0,y+6,31,47,2,"#ba8a5c");
          }
          box(a,0,h,23,36,5,rock[4]);
          box(a,20,h*.43,6,6,10,tint,true);
        }
        if(dz<0&&!floor.street){
          // Vòm cửa lùi ra sau để thấy chấn song đang mở hay đóng.
          for(let i=0;i<3;i++)for(const sign of [-1,1])
            box(mid+sign*(half-i*7),-9,high-20+i*9,17,28,11,rock[3]);
          box(mid,-9,high+7,78,30,12,rock[2]);
          box(mid,-9,high+17,89,30,6,rock[3]);
          box(mid,8,high+3,20,8,19,"#aa794d");
          box(mid,13,high+7,9,3,10,core,true);
          // Tiled ridge and upswept eaves on the north gate.
          for(let j=0;j<4;j++){
            box(mid,-8,high+23+j*5,122-16*j,51-12*j,5.5,j%2?"#75313a":"#af4930");
            box(mid,18-6*j,high+23+j*5,124-16*j,3,2,"#eda650");
          }
          for(const sign of [-1,1]){
            for(let j=0;j<5;j++)box(mid+sign*(60+4*j),9,high+23+j*j,5,18-j*2,6,"#e9883c");
            silkLantern(T,g,mid+sign*62,high+24,13,1.1,"#ff382b",glowSprite);
          }
        }
        if(door===0){
          // Lối rời lượt chơi dẫn về lâu đài.
          for(let i=0;i<8;i++){
            const b=-7-14*i;
            box(mid,b,-13,half*2,14,15+i*3,rock[i%2+1]);
            box(mid,b+6,2+i*3,half*2-3,2,1,"#b28a5b");
          }
          for(const sign of [-1,1]){
            box(mid+sign*39,-93,18,14,24,55,rock[3]);
            box(mid+sign*39,-93,73,18,27,6,rock[4]);
            for(let i=0;i<4;i++)box(mid+sign*i*5,-64+i*6,15-i,6,7,3,"#ffdb7a",true);
          }
          box(mid,-93,76,70,21,10,rock[2]);
          const glow=glowSprite("#ffda70",109);glow.position.set(X(mid,-81),44,Z(mid,-81));glow.material.opacity=.44;g.add(glow);
        }
      }
    }
    // Small side-wall niches stay outside the playable area even in boss rooms.
    // Carved stone, paired oil lamps, bamboo, and faceted lotus blossoms.
    if(!floor.tet&&!floor.street)for(const side of [-1,1]){
      const x=side<0?25:W-25,z=side<0?213:427;
      add(x,z,7,28,71,12,rock[2]);add(x,z,19,30,73,4,rock[4]);
      for(let j=-1;j<=1;j++){
        const h=40+Math.round(14*Math.cos(j*4+id)),a=z+j*22;
        if(id===4||id===1){
          for(let q=0;q<3;q++){
            add(x,a,23+q*h/3,6,6,h/3,"#59753a");
            add(x,a,22+q*h/3,8,8,3,"#b5bb54");
            add(x-side*5,a+4,24+q*h/3,10,4,4,"#8faa44");
          }
        }else{
          add(x,a,23,12,12,10,rock[1]);
          for(let k=0;k<6;k++){
            const angle=k*tau/6;
            add(x+Math.sin(angle)*6,a+Math.cos(angle)*6,32,5,5,k%2?7:12,tint,true);
          }
          add(x,a,33,6,6,14,core,true);
        }
      }
      if(id!==1&&id!==4)floorAura(g,x-side*6,z,level,tint,100,.18);
    }
    flush();
    const animate=r.update;
    r.update=t=>{
      animate?.(t);
      glows.forEach((m,i)=>m.material.opacity=.39+.038*Math.sin(t*6+i*2)+.016*Math.sin(t*11-i));
    };
  }
  function tunnel(g,length,width,id,{T,glowSprite,selfLit}){
    const {rock,tint,core}=floor.tet?festival:palette[id],half=width/2,{add,flush}=blocks(T,g,selfLit);
    const count=Math.ceil(length/26),step=length/count;
    if(floor.street){
      const bridge=floor.street==="hoian";
      const surface=bridge?"#83432b":floor.street==="hanoi"?"#686463":"#414452";
      add(length/2,0,-10,length,width,13,surface);
      for(let i=0;i<count;i++){
        const x=(i+.5)*step;
        if(bridge)add(x,0,3,step-1,width,1,"#aa6547");
        else if(i%2===0)add(x,0,3,step,4,1,"#ddb354");
        for(const side of [-1,1]){
          add(x,side*(half+3),3,step,6,bridge?15:6,bridge?"#a65f38":"#aaa291");
          if(i%4===2){
            add(x,side*(half+3),5,6,6,26,"#433338");
            add(x,side*(half+3),31,10,10,13,"#ffd582",true);
          }
        }
      }
      flush();
      return;
    }
    add(length/2,0,-14,length+12,width,14,rock[0]);
    for(let i=0;i<count;i++){
      const x=(i+.5)*step;
      for(let j=0;j<3;j++){
        const tone=caveHash(41+id,i,j)>.57?3:2;
        add(x,(j-1)*width/3,-4,step-1,width/3-1,6,rock[tone]);
      }
      for(const s of [-1,1]){
        const h=14+Math.floor(8*caveHash(80,i,s));
        add(x,s*(half+18),-6,step-.5,36,h+6,rock[1]);
        add(x,s*(half+17),h,step-1,31,4,rock[2]);
        add(x,s*(half+59),-15,step,48,48,rock[0]);
        if(i%4===1){
          add(x,s*(half+10),14,14,14,18,rock[3]);
          add(x,s*(half+10),32,17,17,3,"#987349");
          add(x,s*(half+10),35,10,10,11,tint,true);
          add(x,s*(half+10),46,6,6,4,core,true);
          const glow=glowSprite(tint,73);
          glow.position.set(x,44,s*(half+10));glow.material.opacity=.36;g.add(glow);
        }
      }
    }
    flush();
  }

  return {enclose,tunnel,blocks};
})();
