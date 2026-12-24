"use strict";

const carpetDrums=[310,411,857,1002];
const castleSeals=["den","lua","suong","hon","gio","ninja","kysu","kim","cung","nguyet"];

// Room-sized mosaics baked into the shared castle atlas (one texel = two units).
function drawCastleWings(b,img){
  const gold="#ecc57a",brass="#ae7950",ink="#191729",tau=Math.PI*2;
  function box(x,y,w,h,c){b.fillStyle=c;b.fillRect(x,y,w,h)}
  function line(points,c,w=2,fill=false){
    b.beginPath();
    for(const [x,y] of points)b.lineTo(x,y);
    if(fill){b.closePath();b.fillStyle=c;b.fill()}
    else{b.lineWidth=w;b.strokeStyle=c;b.stroke()}
  }
  function ring(x,y,r,c,w=2,fill){
    b.beginPath();b.arc(x,y,r,0,tau);
    if(fill){b.fillStyle=fill;b.fill()}
    b.lineWidth=w;b.strokeStyle=c;b.stroke();
  }
  function frame(x,y,w,h,c,n=2){
    b.strokeStyle=c;b.lineWidth=n;b.strokeRect(x,y,w,h);
  }
  function turn(x,y,a,draw){
    b.save();b.translate(x,y);b.rotate(a);draw();b.restore();
  }
  function star(x,y,r,c){
    const v=r*.26;
    line([[x-r,y],[x-v,y-v],[x,y-r],[x+v,y-v],[x+r,y],[x+v,y+v],[x,y+r],[x-v,y+v]],c,0,true);
  }
  function tiles(x,y,w,h,size,palette,rivet){
    b.save();b.beginPath();b.rect(x,y,w,h);b.clip();
    box(x,y,w,h,ink);
    for(let i=0;i<w/size;i++)for(let j=0;j<h/size;j++){
      const u=x+i*size,v=y+j*size;
      box(u+2,v+2,size-4,size-4,palette[(i*3+j*7+i*j)%palette.length]);
      box(u+5,v+2,size-10,2,"#fff2d81e");box(u+4,v+size-5,size-8,3,"#08081446");
      if(rivet)for(const dx of [7,size-7])for(const dy of [7,size-7])box(u+dx-2,v+dy-2,4,4,rivet);
      else if((i+j)%2===0)star(u+size/2,v+size/2,5,"#fffbe42d");
    }
    b.restore();
  }
  function rug(x,y,w,h,c,edge){
    box(x-5,y-5,w+10,h+10,"#0d071976");
    box(x,y,w,h,c);frame(x+2,y+2,w-4,h-4,edge,4);frame(x+10,y+10,w-20,h-20,edge);
    for(const u of [x+10,x+w-10])for(const v of [y+10,y+h-10])star(u,v,11,gold);
  }
  function leaf(x,y,a,size,color){
    turn(x,y,a,()=>{
      line([[0,0],[-size*.38,-size*.45],[0,-size],[size*.38,-size*.45]],color,0,true);
      line([[0,0],[0,-size*.8]],"#ffefad88");
    });
  }
  // Copper-clad foundry. Recessed furnace channels have individual iron grates.
  tiles(24,24,596,496,62,["#473949","#403944","#393440","#423946"],"#836455");
  for(const y of [174,346]){
    box(80,y-15,496,30,ink);
    for(const s of [-1,1])box(80,y+s*13-2,496,4,brass);
    box(82,y-8,490,16,"#bc4528");box(82,y-4,490,8,"#ffad45");
    for(let x=82;x<575;x+=20){
      box(x,y-11,6,22,"#281e2c");box(x,y-11,2,22,"#81513f");
    }
  }
  for(const y of [250,337]){
    box(392,y,235,7,ink);box(392,y+2,235,3,"#cd985b");
  }
  for(let x=478;x<610;x+=25)line([[x,278],[x-12,295],[x,311]],"#a47045",5);
  turn(330,260,0,()=>{
    for(let i=0;i<20;i++)turn(0,0,tau*i/20,()=>{
      box(-12,93,24,28,ink);box(-9,95,18,23,brass);box(-8,111,16,4,gold);
    });
    ring(0,0,103,"#633d33",7,"#342932");ring(0,0,98,gold,3);
    ring(0,0,81,"#a34d2d",7,"#241e2b");ring(0,0,81,"#ffc663",3);
    for(let i=0;i<12;i++)turn(0,0,tau*i/12,()=>{
      box(-7,45,14,32,"#7b5345");box(-2,48,4,28,"#ff813d");ring(0,90,4,brass,2,ink);
    });
    ring(0,0,55,brass,5,"#4c3a3e");ring(0,0,47,gold,2);
  });
  // Library: ferns, hand-bound volume and emerald rugs on the existing oak planks.
  const jade="#165358",mint="#6fd6a1";
  rug(176,706,288,186,"#12343f",brass);
  rug(193,722,254,154,jade,"#67b69d");
  for(const s of [-1,1]){
    const tx=s===1?470:164;
    rug(tx-83,910,166,122,"#133747","#b79358");
    for(const dx of [-57,57])star(tx+dx,970,11,mint);
    for(let i=0;i<10;i++){
      const a=(i-4.5)*.29;
      const x=320+s*99*Math.cos(a),y=798+61*Math.sin(a);
      leaf(x,y,s*(a+1.2),20,i%2?mint:"#459783");
      ring(x,y,2,gold);
    }
    for(const dx of [45,65,85,105])star(320+dx*s,736,5,gold);
    turn(320,802,0,()=>{
      b.scale(s,1);
      line([[0,37],[17,29],[56,29],[56,-32],[14,-32],[0,-24],[0,37]],"#ecc677",3);
      for(let i=0;i<3;i++)line([[10,19-i*8],[39,19-i*8]],mint);
    });
  }
  for(const y of [754,846])line([[464,y],[622,y]],"#bd9560",3);
  for(let x=488;x<618;x+=34)star(x,800,8,gold);
  // Moon balcony: astronomical chart with eight phase markers.
  tiles(1300,544,596,536,60,["#292342","#2b264c","#22203f","#222243"]);
  frame(1318,568,556,488,"#7b6997",3);
  for(let i=0;i<120;i++){
    const x=1329+i*151%530,y=580+i*i*17%458;
    star(x,y,i%5===0?6:3,i%2?"#baa8eb":"#907096");
  }
  rug(1506,768,108,292,"#412768","#b59670");
  rug(1344,943,112,104,"#622243","#c88c6b");
  for(const y of [922,966,1010])line([[1534,y],[1560,y-16],[1586,y]],"#b990c3",4);
  for(const s of [-1,1]){
    for(let n=0;n<3;n++)line([[1560+s*99,750-30*n],[1560+s*(202+22*n),750-30*n],[1560+s*248,802+20*n]],"#a690b5",2);
    for(const dy of [0,20,40])star(1560+s*248,802+dy,7,gold);
  }
  turn(1560,750,0,()=>{
    ring(0,0,155,brass,4,"#241843");ring(0,0,149,"#c5a6e9");ring(0,0,117,"#8470a3",3);
    for(let i=0;i<64;i++)turn(0,0,i*tau/64,()=>{
      if(i%8){box(-1,139,2,i%4?6:12,"#b79fc7");return}
      ring(0,133,13,"#a5899a",2,"#1a1233");
      ring(0,133,9,"#ffe1a6",1,"#ffe1a6");
      if(i!==4)ring(i<4?i*2:(i-8)*2,133,8,"#1a1233",1,"#1a1233");
      star(0,104,10,"#e5c3ff");
    });
  });
  // Hall: warm limestone and garnet brocade. The ten seals keep their hero sprites.
  tiles(644,28,632,1052,54,["#53495a","#5a505c","#514759","#594f60"]);
  for(const x of [687,1233]){
    box(x-37,32,74,1046,"#25233f87");
    for(const s of [-1,1])box(x+s*31,32,2,1046,"#b39771");
    for(let y=86;y<1068;y+=108)star(x,y,11,"#b59979");
  }
  rug(851,86,218,995,"#781735","#e4af58");
  box(872,102,176,975,"#9e223c");
  for(let y=116;y<1073;y+=24){
    for(const s of [-1,1])star(960+s*93,y,6,gold);
    box(874,y,172,3,"#60183450");
  }
  for(const y of carpetDrums){
    for(const s of [-1,1])turn(960,y,0,()=>{
      b.scale(s,1);line([[41,-24],[76,0],[41,24]],"#e7a657",3);
      line([[53,-24],[84,0],[53,24]],brass,2);
    });
  }
  turn(960,620,0,()=>{
    ring(0,0,159,ink,6,"#642239");ring(0,0,154,gold,3);
    ring(0,0,143,brass,2,"#202641");ring(0,0,97,brass,3,"#313756");
    for(let i=0;i<10;i++)turn(0,0,(i+.5)*tau/10,()=>star(0,121,8,gold));
    castleSeals.forEach((id,i)=>{
      const a=tau*i/10,x=Math.round(Math.sin(a)*120),y=-Math.round(Math.cos(a)*120);
      ring(x,y,20,gold,2,"#0d182c");
      b.drawImage(img["ff_"+id+"_a"],x-15,y-15,30,30);
    });
  });
  for(let x=852;x<1068;x+=8)box(x,1080,4,10,brass);
}

// The large silhouettes lean into the castle camera, so the crowns and portal
// opening remain readable from the high angle. Share primitives with the hub.
function buildCastleWings({T,g,HUB,drumMaterial,animated,putMesh,blk,getMat,cyl8,cyl16,octGeo,ico0,markDynamic,addContact,glowSprite,addLight,sheet,texOf}){
  const dark="#292439",stone="#44516d",gold="#e8ac4d",brass="#9e5736",ivory="#fff3b8",red="#a7173d",teal="#64f2d8";
  const lit=color=>getMat(color,{basic:true});
  function group(parent,x,y,z){
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
  }
  function halo(parent,x,y,z,c,size,op){
    const h=glowSprite(c,size);h.position.set(x,y,z);h.material.opacity=op;parent.add(h);return h;
  }
  function gem(parent,x,y,z,w,h,d,c){
    return putMesh(parent,octGeo,lit(c),x,y,z,w,h,d,false,false);
  }
  function tier(parent,y,r,h,color){
    return putMesh(parent,cyl16,getMat(color),0,y,0,r,h,r);
  }
  function rim(parent,r,t,z,mat){
    return putMesh(parent,new T.TorusGeometry(r,t,6,48),mat,0,0,z,1,1,1,false,false);
  }
  // Use a separate surface above the low-resolution carpet, below the hero seals.
  const drumTop=new T.CircleGeometry(1,96);
  function drum(parent,y,z,radius){
    const face=putMesh(parent,drumTop,drumMaterial,0,y,z,radius,radius,1,false,true);
    face.rotation.x=-Math.PI/2;
  }
  const carpet=group(g,960,0,0);
  for(const z of carpetDrums)drum(carpet,.18,z,45);
  drum(carpet,.18,620,94);
  function bronzeDrum(pot){
    const bronze="#ab693e",green="#406354";
    for(const [y,r,h,c] of [[3,20,6,dark],[7,19,3,gold],[12,16,7,bronze],[18,14,6,green],
      [22,16,3,gold],[27,19,8,bronze],[33,22,5,green],[37,23,3,gold]])tier(pot,y,r,h,c);
    for(const s of [-1,1]){
      const handle=putMesh(pot,new T.TorusGeometry(5,1.6,5,12),getMat(gold),s*18,22,0);
      handle.scale.y=1.26;
    }
    for(let j=0;j<16;j++){
      const a=j*tau/16;
      blk(pot,19*Math.sin(a),19*Math.cos(a),3,3,26,3,gold).rotation.z=.785;
    }
    drum(pot,38.65,0,22);
  }
  // Bright leaves and blossom pots bookend the reading desks and the long nave.
  for(const [x,z,kind] of HUB.wingPots){
    const pot=group(g,x,0,z);
    addContact(g,x,z,24,21,.56);
    if(kind==="hall"&&z===572){bronzeDrum(pot);continue}
    tier(pot,5,14,9,dark);tier(pot,14,17,13,kind==="hall"?red:"#125354");tier(pot,22,19,4,gold);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=6+i*1.5;
      const frond=putMesh(pot,ico0,getMat(["#459476","#237064","#86b257"][i%3]),r*Math.sin(a),46-i*2,r*Math.cos(a),7,20,6);
      frond.rotation.set(Math.cos(a)*i*.16,a*.12,-Math.sin(a)*i*.16);
      if(i%2===0)putMesh(pot,ico0,getMat(kind==="hall"?"#ff7060":"#ffda87"),r*Math.sin(a),57-2*i,r*Math.cos(a),6,5,6);
    }
  }
  // Royal seat, quilted back and fan of gold feathers.
  const throne=group(g,960,10,124);
  addContact(g,960,124,60,48,.65);
  blk(throne,0,0,90,66,0,12,dark);
  blk(throne,0,0,94,64,12,5,gold);
  blk(throne,0,2,81,57,17,9,red);
  blk(throne,0,29,62,18,24,4,"#d73048");
  const back=group(throne,0,19,-16);
  back.rotation.x=-.49;
  blk(back,0,0,79,16,0,83,brass);
  blk(back,0,5,74,11,3,79,gold);
  blk(back,0,10,58,8,4,72,"#811038");
  for(let j=0;j<3;j++)for(const i of [-1,0,1])gem(back,17*i,14+19*j,15,2,3,2,ivory);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const feather=group(back,s*(36+i*8),55-i*8,0);
      feather.rotation.z=-s*(.32+i*.24);
      blk(feather,0,0,9,10,-27,54,gold);gem(feather,0,29,0,6,12,5,ivory);
    }
    blk(throne,40*s,7,11,55,12,25,brass);
    blk(throne,40*s,7,14,58,37,6,gold);
    gem(throne,40*s,46,27,8,12,8,"#ff7737");
    blk(back,s*20,6,10,12,77,16,gold);
    gem(back,s*20,96,7,6,10,6,ivory);
  }
  gem(back,0,83,12,14,20,9,"#ffc350");gem(back,0,84,17,7,12,6,"#ff385b");
  // Gilded mechanical firefly, its wings open and close above the ten seals.
  const dais=group(g,960,0,620);
  {
    // Một lớp phủ trên mặt khảm, chỉ vẽ lại khi đổi tướng hoặc quyền sở hữu.
    const plate=document.createElement("canvas");plate.width=plate.height=640;
    const brush=plate.getContext("2d"),map=texOf(plate);
    const seals=new T.Mesh(new T.PlaneGeometry(320,320),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1
    }));
    seals.rotation.x=-Math.PI/2;seals.position.y=1.2;seals.renderOrder=2;
    dais.add(seals);markDynamic(seals);
    const tints=["#ffc440","#ff743a","#77bbff","#65fff9","#64edaf","#f58cf8","#6bc8ff","#ffe259","#adff46","#ff4776"];
    let lastSave,lastXP,lastCount,lastHero;
    animated.push(()=>{
      if(lastSave===save&&lastHero===selectedHero&&lastXP===save.accountXP&&lastCount===save.purchased?.length)return;
      lastSave=save;lastHero=selectedHero;lastXP=save.accountXP;lastCount=save.purchased?.length;
      brush.setTransform(2,0,0,2,320,320);brush.clearRect(-160,-160,320,320);
      castleSeals.forEach((id,i)=>{
        const a=i*Math.PI/5,x=Math.round(120*Math.sin(a)),y=-Math.round(120*Math.cos(a));
        const own=accountRank.owns(id),color=tints[i];
        brush.beginPath();brush.arc(x,y,21,0,Math.PI*2);
        brush.fillStyle=own?color+"32":"#0b1025df";brush.fill();
        brush.strokeStyle=own?color:"#56475a";brush.lineWidth=own?2:1;brush.stroke();
        if(!own)return;
        const halo=brush.createRadialGradient(x,y,14,x,y,33);
        halo.addColorStop(0,color+"14");halo.addColorStop(.4,color+"65");halo.addColorStop(1,color+"00");
        brush.fillStyle=halo;brush.fillRect(x-33,y-33,66,66);
        if(id===selectedHero){
          brush.beginPath();brush.arc(x,y,25,0,Math.PI*2);
          brush.strokeStyle="#ffe484";brush.lineWidth=2.5;brush.stroke();
          for(let j=0;j<4;j++)starAt(x+25*Math.cos(j*Math.PI/2),y+25*Math.sin(j*Math.PI/2));
        }
      });
      map.needsUpdate=true;
    });
    function starAt(x,y){
      brush.save();brush.translate(x,y);brush.rotate(Math.PI/4);
      brush.fillStyle="#fff4b8";brush.fillRect(-3,-3,6,6);brush.restore();
    }
  }
  addContact(g,960,620,46,46,.64);
  for(const [y,r,h,c] of [[4,40,8,dark],[9,38,4,gold],[15,32,10,stone],[22,34,4,gold],[25,29,3,dark]])tier(dais,y,r,h,c);
  const beetle=group(dais,0,60,0),wings=[];
  beetle.rotation.x=-.38;
  putMesh(beetle,ico0,getMat(brass),0,0,1,14,11,24);
  putMesh(beetle,ico0,lit("#ffce4c"),0,2,12,13,12,18,false,false);
  gem(beetle,0,11,13,6,5,11,ivory);
  putMesh(beetle,ico0,getMat(dark),0,1,-14,13,12,12);
  for(const s of [-1,1]){
    gem(beetle,s*6,10,-17,2,3,3,teal);
    blk(beetle,10*s,-26,2,16,3,3,gold).rotation.y=-s*.54;
    gem(beetle,s*14,5,-33,3,3,3,ivory);
    const wing=group(beetle,s*8,8,-4);wings.push(wing);
    for(const [dz,w,a,col] of [[-14,27,.55,"#fff0af"],[11,21,-.42,"#82ece8"]]){
      const lobe=group(wing,w*s,0,dz);lobe.rotation.y=s*a;
      putMesh(lobe,ico0,getMat(gold),0,0,0,w+3,5,13);
      putMesh(lobe,ico0,lit(col),0,3,0,w,4,10,false,false);
    }
  }
  halo(beetle,0,3,15,"#ffb824",95,.48);
  markDynamic(beetle);
  animated.push(t=>{
    beetle.position.y=60+Math.sin(t*2)*4;
    beetle.rotation.y=Math.sin(t*.9)*.15;
    wings[0].rotation.z=-(wings[1].rotation.z=.28+Math.sin(6*t)*.28);
  });
  addLight(960,52,620,"#ffcf72",125,300,0,.05,"castle");

  // Forge. A pair of interlocked gears drives the piston over a hot billet.
  const mill=group(g,330,0,260);
  addContact(g,330,260,48,28);
  for(const [w,d,y,h,c] of [[78,40,0,8,dark],[66,34,8,6,brass],[48,26,14,12,stone],[78,33,26,8,"#7586a1"]])
    blk(mill,0,0,w,d,y,h,c);
  blk(mill,4,4,53,11,34,4,"#ff6a21",{basic:true});
  blk(mill,9,4,38,5,38,1,ivory,{basic:true});
  blk(mill,-31,4,22,7,34,5,brass);
  for(const s of [-1,1]){
    blk(mill,s*32,-12,10,11,12,59,dark);
    for(const h of [44,64])blk(mill,s*32,-12,13,14,h,5,gold);
  }
  blk(mill,0,-13,82,14,69,10,brass);
  function gear(x,r,n,speed,offset){
    const hub=group(mill,x,78,-13);
    hub.rotation.x=-.8;
    const wheel=group(hub,0,0,0);
    const outline=new T.Shape();
    for(let i=0;i<n*4;i++){
      const a=Math.PI*2*i/(n*4),d=r+(i%4<2?2:-2);
      outline[i?"lineTo":"moveTo"](Math.cos(a)*d,Math.sin(a)*d);
    }
    outline.closePath();
    const hole=new T.Path();hole.absarc(0,0,r*.46,0,Math.PI*2,true);outline.holes.push(hole);
    putMesh(wheel,new T.ExtrudeGeometry(outline,{depth:5,bevelEnabled:false}),getMat(gold),0,0,0);
    blk(wheel,0,2,r,4, -2,4,brass);
    putMesh(hub,cyl8,getMat(stone),0,0,4,r*.29,9,r*.29).rotation.x=Math.PI/2;
    markDynamic(wheel);
    animated.push(t=>{wheel.rotation.z=t*speed+offset});
  }
  gear(-12,21,14,1.1,0);gear(21,12,8,-1.1*14/8,.2);
  const piston=group(mill,0,38,4);
  blk(piston,0,0,9,10,8,28,stone);
  blk(piston,0,0,26,21,0,13,dark);blk(piston,0,0,28,23,6,3,gold);
  markDynamic(piston);
  const heat=halo(mill,0,41,6,"#ff7928",74,.52);
  const sparks=new T.InstancedMesh(octGeo,lit("#ffdc66"),14),m=new T.Object3D();
  mill.add(sparks);sparks.frustumCulled=false;
  animated.push(t=>{
    const k=t*1.1/Math.PI%1,f=Math.min(1,k*3.8);
    piston.position.y=39+19*Math.sin(Math.PI*Math.pow(k,2));
    heat.material.opacity=.24+.7*(1-f);
    for(let i=0;i<sparks.count;i++){
      const a=i*2.4,r=f*(31+i*1.7);
      m.position.set(Math.cos(a)*r,40+f*(45+i*4)-109*f*f,4+Math.sin(a)*r*.8);
      m.scale.setScalar(2.5*(1-f));m.updateMatrix();sparks.setMatrixAt(i,m.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
  });
  // Open vent in the chimney cap is visible from above.
  blk(g,200,164,30,22,102,2,brass);
  blk(g,200,164,24,16,104,1,"#ff7631",{basic:true});
  for(const dx of [-8,0,8])blk(g,200+dx,164,3,19,105,2,dark);
  halo(g,200,106,164,"#ff742b",83,.52);
  for(const sx of [-1,1]){
    blk(g,200+sx*32,172,6,49,46,6,brass);
    putMesh(g,cyl8,getMat(gold),200+sx*32,47,195,6,9,6);
  }

  // A writing quill, brass book corners and winged leaves at the reading desk.
  const desk=group(g,320,39,800);desk.rotation.x=.2;
  for(const s of [-1,1]){
    blk(desk,s*31,0,5,45,-7,6,gold);
    for(const dz of [-20,20])gem(desk,s*31,1,dz,4,5,4,teal);
  }
  const quill=group(desk,15,2,4);
  blk(quill,0,0,2,2,0,34,brass);
  for(let i=0;i<6;i++){
    const w=4+Math.min(i,5-i)*2;
    blk(quill,0,0,w,3,12+i*4,4,i%2?teal:"#c6ffe3",{basic:true});
  }
  markDynamic(quill);
  animated.push(t=>{
    quill.position.set(5+13*(t*.4%1),3,Math.sin(t*8)*5);
    quill.rotation.set(-.65,0,-.56+.12*Math.sin(t*8));
  });
  for(const x of [164,470]){
    // Cascades of ivy over the corner of each south reading table.
    for(let i=0;i<8;i++){
      const leaf=putMesh(g,ico0,getMat(i%2?"#39805b":"#79b756"),x+35+(i%2)*7,30-i*3,982+i*2,7,4,6);
      leaf.rotation.z=i*.54;
    }
  }

  // Sky chart on the balcony, with a tilted eclipse framed by a broken arch.
  const portal=HUB.props.find(o=>o.kind==="portal");
  const root=group(g,portal.x,0,portal.y);
  addContact(g,portal.x,portal.y,110,73,.62);
  for(const [y,r,h,c] of [[3,91,6,dark],[8,86,4,brass],[12,82,5,stone],[16,73,3,gold],[19,70,4,dark]])tier(root,y,r,h,c);
  const gate=group(root,0,69,-16);gate.rotation.x=-.92;
  rim(gate,68,10,0,getMat("#474267"));
  rim(gate,73,2,9,getMat(gold));rim(gate,61,2,9,lit(ivory));
  const [sky,c]=sheet(144,144);
  c.translate(72,72);
  const depth=c.createRadialGradient(0,0,3,0,0,72);
  for(const [p,col] of [[0,"#040213"],[.38,"#262147"],[.85,"#a09beb"],[1,"#fffaff"]])depth.addColorStop(p,col);
  c.fillStyle=depth;c.fillRect(-72,-72,144,144);
  for(let j=0;j<12;j++){
    c.rotate(Math.PI/6);
    for(let i=0;i<90;i++){
      const r=22+i*.55,a=i*.028+j*.06;
      c.fillStyle=j%3?"#ffffff32":"#ffffff84";
      c.fillRect(Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a)),2,2);
    }
  }
  for(let i=0;i<126;i++){
    const a=i*2.38,r=17+i%54;
    c.fillStyle="#ffffff";c.fillRect(Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a)),1+i%2,1+i%2);
  }
  const space=new T.MeshBasicMaterial({map:texOf(sky)});
  const vortex=putMesh(gate,new T.CircleGeometry(62,48),space,0,0,6,1,1,1,false,false);
  // Keep the camera-facing glow behind the tilted portal at every zoom.
  const flare=halo(gate,0,0,-38,"#a879ff",250,.36);
  const runes=new T.MeshBasicMaterial();
  for(let i=0;i<12;i++){
    const p=group(gate,0,0,0);p.rotation.z=i*Math.PI/6;
    blk(p,0,8,15,9,62,15,brass);
    putMesh(p,octGeo,runes,0,70,14,6,10,5,false,false);
    if(i%3===0){
      gem(p,0,87,7,10,20,5,"#f5bd68");
      gem(p,0,87,10,5,12,5,ivory);
    }
  }
  const moonlets=[];
  for(const s of [-1,1]){
    for(const i of [0,1,2]){
      const shard=putMesh(root,octGeo,runes,s*(98+i*16),43,-30+i*27,7,19-i*3,7,false,false);
      shard.rotation.z=-s*(.2+i*.24);moonlets.push(shard);markDynamic(shard);
    }
    for(const offset of [-1,1]){
      const plinth=group(root,s*156,0,offset*112);
      tier(plinth,6,20,12,dark);tier(plinth,14,17,4,gold);
      tier(plinth,32,12,32,stone);tier(plinth,49,17,5,gold);
      putMesh(plinth,octGeo,runes,0,66,0,9,15,9,false,false);
      halo(plinth,0,66,0,"#d593ff",42,.36);
    }
  }
  const lamp=addLight(portal.x,65,portal.y+20,"#b866ff",185,420,0,.08,"castle");
  markDynamic(vortex);
  const colors={story:"#bc89ff",nightmare:"#ff546c",endless:"#50f6ea",rush:"#ffb340"};
  let current;
  animated.push(t=>{
    if(current!==gateMode){
      current=gateMode;
      const tint=colors[current];
      space.color.set(tint);flare.material.color.set(tint);lamp.light.color.set(tint);
      runes.color.set(tint).lerp(lit(ivory).color,.18);
    }
    vortex.rotation.z=-.57*t;
    moonlets.forEach((shard,i)=>{shard.position.y=54+8*Math.sin(t*1.9+i*2);shard.rotation.y=t+.7*i});
  });
  // Porcelain tea set on the Queen's balcony.
  for(const dx of [-10,10]){
    putMesh(g,cyl8,getMat(ivory),1400+dx,30,999,4,6,4);
    putMesh(g,cyl8,getMat(red),1400+dx,33.2,999,3,.6,3);
  }
  putMesh(g,ico0,getMat(ivory),1400,33,988,8,7,7);
  putMesh(g,cyl8,getMat(gold),1400,40,988,4,3,4);
}

