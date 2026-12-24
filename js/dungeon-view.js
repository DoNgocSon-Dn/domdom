// Bốn phế tích dùng chung địa hình gồ ghề và cây voxel với các hang tự nhiên.
"use strict";
const dungeonView=(()=>{
  const ramps={
    basalt:["#312835","#423544","#51424b","#604d51","#765d55","#856553"],
    cinder:["#4c3032","#6f3c2c","#914b2c","#ab6033","#c68044"],
    magma:["#9c3318","#da4914","#f5771f","#ffb539","#ffe380"],
    glacier:["#3c667b","#507e98","#669fb2","#88bbc8","#a7d5dd","#c9ebf2"],
    indigo:["#282348","#373461","#454176","#554d88","#665b9b","#8372ac"],
    lilac:["#3b335c","#50436d","#675583","#816b9e","#987ab8"],
    fern:["#233d30","#325039","#3b653f","#537d44","#658d4b","#91a653"],
    loam:["#454335","#544d36","#6b6244","#80744e","#9e8f62","#b6a471"]
  };
  const themes=[null,{
    // Lò rèn cháy âm ỉ giữa đá đen và cỏ cuối mùa.
    light:{...C.view3d.biomes[1],sky:"#ecd6d1",sun:"#ffc381",ground:"#d48863",
      dots:{kind:"drift",color:"#ffb555",size:4,n:120}},
    rock:"#544754",leaf:"#ef9b37",
    rim:"basalt",ground:"basalt",alt:"cinder",path:"dirt",
    short:{tip:"#ffb953",base:"#783425",hue:[.055,.58,.44],h:[4,8],count:4800},
    trees:["deadtree3","oak3a","deadtree3","birch3a"],bush:"bush3a",
    gem:"#ff681a",core:"#ffdd67"
  },{
    light:{...C.view3d.biomes[2],sky:"#b6dbff",sun:"#effaff"},
    rock:"#425d79",leaf:"#dcf6ff",
    rim:"glacier",ground:"snow",alt:"glacier",path:"ice",
    trees:["pine3s","pine3s","pine3s","birch3s"],bush:"bush3s",
    gem:"#44caff",core:"#d3feff"
  },{
    light:{...C.view3d.biomes[3],sky:"#d8cfff",sun:"#dccdff",ground:"#957cae",
      dots:{kind:"dust",color:"#efbaff",size:4,n:180}},
    rock:"#665483",leaf:"#cb91fc",
    rim:"indigo",ground:"indigo",alt:"lilac",path:"lilac",
    short:{tip:"#ddaaff",base:"#533a83",hue:[.7,.4,.53],h:[4,8],count:6200},
    trees:["birchStar","deadtree3","birchStar"],bush:"bushStar",
    gem:"#c36aff",core:"#ffe2ff"
  },{
    light:{...C.view3d.biomes[4],sky:"#d2f5f1",sun:"#fff0ba",
      dots:{kind:"drift",color:"#e0ff94",size:4,n:150}},
    rock:"#526457",leaf:"#b1db58",
    rim:"moss",ground:"fern",alt:"moss",path:"loam",
    meadow:{tip:"#c1e679",base:"#527339",hue:[.19,.46,.46],count:11400,h:[4,9]},
    short:{tip:"#8ccc52",base:"#3c6730",hue:[.28,.35,.48],h:[3,7],count:2800},
    trees:["oak3","birch3","pine3","oak3"],bush:"bush3",
    gem:"#62ffb9",core:"#e4ff9c"
  }];

  // Phối màu theo khoảng cách tới vách, khoảng cách tới đường mòn và hai lớp nhiễu của chamberGround.
  function surface(id,r,d,u,v,fine){
    const look=themes[id],grain=.6*u+.4*v;
    const trail=d<14+u*33;
    if(trail)return [look.path,clamp(.22+v*.55+(fine-.5)*.15,0,1)];
    if(id===1&&r>.68&&r<.91&&Math.abs(u+.17*v-.62)<.016+(r-.7)*.08)
      return ["magma",clamp(.25+.4*v+.32*fine,0,1)];
    if(r>.81+(v-.5)*.16)return [look.rim,v*.76+.16];
    const patch=u+.17*v;
    if(id===2)return patch<.48?["glacier",.32+v*.48]:["snow",clamp(grain*1.3-.26,0,1)];
    return [patch>(id===4?.7:.66)?look.alt:look.ground,clamp(.12+grain*.73+(fine-.5)*.13,0,1)];
  }

  function decorate(n,{T,g,tree,rockCluster,boulder,heightAt,pathDist,glowSprite,floorAura}){
    const id=roomBiome(n),look=themes[id],cell=cellOf(n),{gem,core}=look;
    const seed=(floor.seed+17*n+id*77)>>>0;
    const hash=(i,k)=>caveHash(seed,i,k);
    const solid=[],bright=[],glows=[];
    // Mỗi khối lấy tâm x,z và đặt đáy ở độ cao y.
    function block(x,z,y,w,d,h,color,lit=false){
      (lit?bright:solid).push([x,z,y,w,d,h,color]);
    }
    function halo(x,z,y,size,alpha){
      const m=glowSprite(gem,size);
      m.position.set(x,y,z);m.material.opacity=alpha;g.add(m);
      glows.push({m,alpha});
    }
    function crystals(x,z,y,scale){
      for(const [dx,dz,w,h] of [[-8,2,7,15],[0,0,10,27],[8,4,6,10]]){
        const a=x+dx*scale,b=z+dz*scale,width=w*scale,t=h*scale;
        block(a,b,y,width,width,t,gem,true);
        block(a-width*.36,b+width*.5,y+t*.22,width*.23,1,t*.78,core,true);
        for(let j=0;j<3;j++)block(a,b,y+t+j*scale*3,width*(.77-.27*j),width*(.77-.27*j),scale*3,j===0?gem:core,true);
      }
      halo(x,z,y+17*scale,69*scale,.23);
    }
    function vines(x,z,y,span){
      for(let i=0;i<6;i++){
        const a=x+span*(i/5-.5),len=2+Math.floor(hash(x,i)*5);
        for(let k=0;k<len;k++){
          block(a+(k%2?2:-2),z+1,y-5*k,6,6,6,k%2?"#4f7535":"#7f9c3d");
        }
        if(len>4)block(a,z+4,y-5*len,3,3,4,"#ffca54",true);
      }
    }

    // Đặt từng cụm đá vào đúng vùng va chạm của phòng.
    for(const [i,[x,z,w,d]] of cell.pillars.entries()){
      const rocks=rockCluster(g,x,z,w,d,look.rock,n*1000+i*40,.94,id===2);
      const anchor=rocks[Math.floor(hash(i,2)*rocks.length)];
      anchor.userData.crowned=id===1||id===4||i%3!==1;
      if(!anchor.geometry.boundingBox)anchor.geometry.computeBoundingBox();
      const {x:qx,z:qz}=anchor.position;
      const y=anchor.position.y+anchor.scale.y*anchor.geometry.boundingBox.max.y;
      if(id===1){
        for(let j=0;j<5;j++){
          const a=qx+Math.floor(hash(i,j+7)*22)-11,b=qz+hash(i,j+12)*13;
          const top=Math.floor(hash(i,j+23)*10);
          block(a,b,y-15,9,9,top+15,"#48373b");
          block(a,b,y+top,7,7,2,j%2?gem:core,true);
        }
        halo(qx,qz,y+6,59,.28);
      }else if(id===4){
        for(let j=0;j<6;j++){
          const a=qx+hash(i,j+23)*22-11,b=qz+hash(i,j+40)*16-8;
          block(a,b,y-10,13,13,11+hash(i,j+68)*6,j%2?"#8eae49":"#508036");
        }
        if(i%2===0)vines(qx,qz+16,y,24);
      }else if(i%3!==1){
        crystals(qx,qz,y-9,.66+hash(i,57)*.34);
      }
    }

    // Một di tích ở vách bắc, đổi vị trí theo phòng. Phần cao nằm ngoài vùng đi lại.
    const sx=(hash(11,7)>.5?300:660)+Math.round(hash(5,7)*46-23),sz=31;
    const put=(x,z,y,w,d,h,col,lit)=>block(sx+x,sz+z,y,w,d,h,col,lit);
    const footing=["", "#4e3f45","#466884","#575076","#5a6949"][id];
    for(let i=-3;i<=3;i++){
      const a=sx+i*20;
      boulder(g,a,sz,19+hash(i,62)*8,look.rock,i+70,id===2);
    }
    put(0,0,-14,126,44,31,footing);
    if(id===1){
      // Lò gạch xếp, cửa than, hai ống khói và đe rèn.
      for(const [x,h] of [[-39,78],[34,60]]){
        put(x,-6,16,24,25,h,"#47363d");
        for(const y of [h*.45,h-4,h+12])put(x,-6,y,28,28,5,"#93604d");
        put(x,-6,h+17,17,18,2,gem,true);
        halo(sx+x,sz-6,h+21,59,.32);
      }
      for(let j=0;j<4;j++)for(let k=-2;k<=2;k++){
        if(!k&&j<3)continue;
        put(k*20,7,17+j*11,19,28,10.5,hash(j,k)<.5?"#834b37":"#9f5942");
      }
      put(0,7,15,32,30,30,"#2e2227");
      for(let i=-2;i<=2;i++){
        const h=20-5*Math.abs(i);
        put(i*5,23,16,5,3,h,gem,true);put(i*5,25,16,4,2,h*.57,core,true);
      }
      put(0,5,61,106,36,6,"#41333b");
      put(0,5,67,76,30,3,"#cc7240");
      put(0,25,12,33,12,4,gem,true);
      put(0,6,71,19,12,4,"#272531");put(0,6,75,10,10,8,"#444453");
      put(-4,6,83,35,12,7,"#262536");put(-3,6,90,32,12,2,"#afa2a0");
      halo(sx,sz+26,30,88,.5);floorAura(g,sx,sz+42,9,gem,140,.24);
    }else if(id===2){
      // Thành băng, tháp canh và tuyết đọng trên lỗ châu mai.
      for(const [x,w,h] of [[0,70,36],[-48,33,61],[47,33,72]]){
        put(x,0,14,w,31,h,footing);
        for(let k=0;k<h-10;k+=10)put(x,16,15+k,w,2,2,"#60849b");
        put(x,0,h+8,w+6,36,7,"#84abbd");
        put(x,0,h+15,w+7,38,4,"#d6efff");
        for(let i=0;i<3;i++){
          const a=x+(i-1)*w*.39;
          put(a,8,h+19,10,12,10,footing);put(a,8,h+29,11,14,4,"#e5f7ff");
        }
        if(x){
          put(x,18,39,12,3,22,"#203856");put(x,20,42,5,2,15,gem,true);
          put(x,-8,h+21,3,3,35,"#554644");put(x+10,-8,h+44,18,3,12,"#285bc3");
        }
      }
      put(0,18,16,26,4,21,"#183349");put(0,18,35,18,5,7,"#183349");
      for(let i=-1;i<=1;i++)put(i*6,21,16,3,3,20,"#76b5ce");
      crystals(sx-69,sz+13,9,1.1);
    }else if(id===3){
      // Cổng thiên văn và viên thạch anh bọc trong quỹ đạo vàng.
      const gold="#e4aa55";
      for(const [x,y] of [[-53,48],[-38,69],[40,62],[54,37]]){
        put(x,0,16,12,16,y,footing);
        put(x,0,y+14,16,18,4,gold);put(x,0,y+18,14,16,6,"#977dc0");
        put(x,9,25,3,2,y-10,"#d7a1f7",true);
      }
      for(let i=0;i<36;i++){
        const a=i*tau/36;
        put(Math.cos(a)*31,2,55+Math.sin(a)*33,5,5,5,i%9?gold:core,true);
      }
      for(let j=-4;j<=4;j++){
        const w=25-5*Math.abs(j);
        put(0,5,54+j*5,w,w*.65,5,j<0?"#ac52ec":"#e490ff",true);
      }
      put(-3,14,50,4,2,12,core,true);
      put(0,2,93,6,6,12,core,true);put(0,2,97,16,6,4,core,true);
      halo(sx,sz+8,57,127,.42);floorAura(g,sx,sz+37,9,gem,152,.2);
    }else{
      // Đền bậc thang phủ rêu, mặt đá cổ và hai mắt ngọc.
      for(let k=0;k<4;k++)put(0,0,16+k*9,134-k*20,48-k*4,8.6,k%2?"#6b8159":"#455d48");
      put(0,1,45,65,34,44,"#657552");
      for(const a of [-1,1]){
        put(38*a,1,48,12,32,26,"#9d884b");
        put(15*a,19,61,20,4,12,"#243c34");
        put(15*a,22,64,12,3,5,gem,true);
        put(15*a,21,72,25,6,6,"#95a767");
        vines(sx+37*a,sz+20,86,21);
      }
      put(0,23,56,10,7,16,"#a5a46e");put(0,20,50,21,4,4,"#2a4531");
      put(0,0,87,89,40,7,"#959563");put(0,0,94,72,35,8,"#75a236");
      for(let j=0;j<5;j++)put(j*12-23,4,102,17,15,hash(j,44)*9+4,"#8bbb4b");
      put(0,22,83,9,4,9,core,true);
      halo(sx,sz+22,68,87,.17);
    }
    // Phân bố cây sát chân vách. Giữ lối ra, khu chiến đấu và chân công trình thông thoáng.
    const wet=id===4,grove=[];
    function plant(x,z,small,i){
      if(pathDist(x,z)<86||z<21||z>619||z<65&&Math.abs(x-sx)<99)return;
      if(grove.some(([a,b])=>Math.hypot(x-a,z-b)<(small?39:66)))return;
      const type=small?look.bush:look.trees[Math.floor(hash(i,77)*look.trees.length)];
      tree(x,z,type,(small?.66:.76)+hash(i,42)*.25);
      grove.push([x,z]);
    }
    for(let i=0;i<13;i++)plant(38+i*73+hash(i,19)*24,26+hash(i,20)*15,hash(i,34)<.63,i);
    for(const side of [0,1])for(let i=0;i<7;i++){
      const j=i+side*16;
      if(hash(j,87)<.32)continue;
      const x=27+hash(j,22)*15;
      plant(side?C.width-x:x,48+i*78+hash(j,14)*64,i>2||hash(j,23)>.54,j);
    }
    for(let i=0;i<9;i++)if(hash(i,57)>.54)plant(60+97*i+hash(i,72)*48,598+hash(i,36)*19,true,i);
    // Đá nhỏ, tinh thể và hoa dại rải dọc vách.
    for(let i=0;i<43;i++){
      const a=hash(i,100)*tau,r=.76+hash(i,101)*.14;
      const x=480+Math.cos(a)*518*r,z=320+Math.sin(a)*380*r;
      if(pathDist(x,z)<84||z<21||z>619||z<64&&Math.abs(sx-x)<95)continue;
      const y=heightAt(x,z);
      if(i%3===0)boulder(g,x,z,7+hash(i,105)*10,look.rock,500+i,id===2);
      else if(id===2||id===3){
        if(i%4===1)crystals(x,z,y,.49+hash(i,106)*.32);
        else block(x,z,y,5,5,6,gem,true);
      }else if(wet){
        for(let j=0;j<5;j++){
          const px=x+hash(i,j)*27-14,pz=z+hash(i,j+6)*24-12;
          const py=heightAt(px,pz);
          block(px,pz,py,3,3,7,"#77a247");
          block(px,pz,py+7,5,5,3,i%2?"#ffc177":"#fff9cf");
        }
      }else{
        block(x,z,y,6,7,4,gem,true);
        if(i%4===1)halo(x,z,y+3,49,.2);
      }
    }

    // Gộp các khối trang trí thành hai lưới dùng chung vật liệu.
    function batch(list,material,shadow){
      const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,list.length);
      const mat=new T.Matrix4(),color=new T.Color();
      list.forEach(([x,z,y,a,b,t,rgb],i)=>{
        mat.makeScale(a,t,b);mat.setPosition(x,y+t/2,z);
        mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color.set(rgb));
      });
      mesh.castShadow=mesh.receiveShadow=shadow;g.add(mesh);
    }
    batch(solid,new T.MeshLambertMaterial(),true);
    batch(bright,new T.MeshBasicMaterial({toneMapped:false}),false);
    return {g,update(t){
      const flicker=id===1?.17:.09;
      glows.forEach(({m,alpha},i)=>m.material.opacity=alpha*(1+flicker*Math.sin(5*t+i*3.4)));
    }};
  }
  return {themes,ramps,surface,decorate};
})();
