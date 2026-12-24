"use strict";

// Paths, deck boards and flower meadows are painted once in world coordinates.
function paintRoyalGround(b,HUB){
  const tau=Math.PI*2,cream="#ffecb6",gold="#eab560",ink="#3d343d",jade="#296564";
  function box(x,z,w,d,c){b.fillStyle=c;b.fillRect(x,z,w,d)}
  function disc(x,z,r,c){b.fillStyle=c;b.beginPath();b.arc(x,z,r,0,tau);b.fill()}
  function line(points,c,w=2,fill=false){
    b.beginPath();for(const [x,y] of points)b.lineTo(x,y);
    if(fill){b.closePath();b.fillStyle=c;b.fill()}
    else{b.strokeStyle=c;b.lineWidth=w;b.stroke()}
  }
  function arc(x,z,r,col,w,lo=0,hi=tau){
    b.strokeStyle=col;b.lineWidth=w;b.beginPath();b.arc(x,z,r,lo,hi);b.stroke();
  }
  function turn(x,y,a,fn){b.save();b.translate(x,y);b.rotate(a);fn();b.restore()}
  function diamond(x,z,r,c){line([[x-r,z],[x,z-r],[x+r,z],[x,z+r]],c,0,true)}
  function flower(x,z,r,c){
    for(let i=0;i<5;i++)disc(x+Math.sin(i*tau/5)*r,z+Math.cos(i*tau/5)*r,r*.76,c);
    disc(x,z,r*.67,gold);
  }
  function border(x,z,w,d,r,fill,stroke,n){
    b.beginPath();b.roundRect(x,z,w,d,r);
    b.fillStyle=fill;b.fill();b.lineWidth=n;b.strokeStyle=stroke;b.stroke();
  }
  let seed=812;
  const next=()=>((seed=seed*16807%2147483647)/2147483647);
  b.save();b.beginPath();b.rect(0,1100,1920,1140);b.clip();
  box(0,1100,1920,1140,"#063f4b27");
  for(let i=0;i<96;i++){
    const x=40+next()*1840,z=1120+next()*1080;
    const hue=["#ffaaba","#fceea8","#fee3ce","#c1aaff"][i%4];
    for(let j=0;j<16;j++){
      const a=next()*tau,r=next()*65,u=x+r*Math.cos(a),v=z+r*.54*Math.sin(a);
      box(u-3,v-2,11,7,"#24553e90");box(u,v,5,3,"#8fbe58");
      if(j%3===0)flower(u,v,1.6+next()*1.8,hue);
    }
  }
  // Sandstone paving with moss between the stones.
  const shapes=[
    [850,1090,220,1170,18],[15,1562,1890,116,18],
    [482,1290,1020,62,28],[540,1922,915,66,26],[770,1092,380,92,18]
  ];
  function avenues(){
    b.beginPath();
    for(const shape of shapes)b.roundRect(...shape);
    b.moveTo(1218,1620);b.arc(960,1620,258,0,tau);
  }
  for(const [w,c] of [[20,"#193d38"],[14,"#aa865a"],[8,"#ffe4a4"]]){
    b.lineWidth=w;b.strokeStyle=c;avenues();b.stroke();
  }
  b.save();avenues();b.clip();
  box(0,1090,1920,1160,"#807869");
  for(let j=0;j<43;j++)for(let i=-1;i<41;i++){
    const x=i*48+24*(j%2),z=1090+28*j;
    const col=["#d7c79f","#cdbf9c","#ddd1b3","#c1b99e","#d4c39e"][Math.floor(next()*5)];
    box(x+1,z+1,46,26,col);box(x+3,z+1,40,2,"#fff0c2");box(x+3,z+24,41,3,"#a3977f");
    box(x+6+next()*16,z+6+next()*12,6+next()*8,3,"#7e6d5a25");
  }
  b.restore();
  for(const x of [866,1054])for(const [z,d] of [[1104,275],[1860,382]]){
    box(x-6,z,12,d,jade);
    for(let i=z+12;i<z+d;i+=28)diamond(x,i,5,gold);
  }
  for(const z of [1573,1667])for(const x of [18,1205]){
    box(x,z,696,6,jade);
    for(let i=x+12;i<x+696;i+=36)diamond(i,z+3,5,gold);
  }
  // Compass of glazed lotus petals. Keep the walkway continuous at each exit.
  turn(960,1620,0,()=>{
    disc(0,0,256,jade);arc(0,0,251,gold,4);arc(0,0,239,cream,3);
    disc(0,0,232,"#dbcbab");arc(0,0,224,"#987855",3);
    disc(0,0,183,"#378886");arc(0,0,184,gold,5);arc(0,0,152,"#a7d7ba",4);
    for(let i=0;i<32;i++)turn(0,0,i*tau/32,()=>{
      diamond(0,245,5,i%2?gold:cream);
      line([[0,219],[-16,202],[0,189],[16,202]],i%2?"#549993":jade,0,true);
      diamond(0,202,6,cream);
      if(i%2===0){
        line([[0,184],[-21,149],[0,121],[21,149]],"#bfe7c4",0,true);
        line([[0,176],[-12,151],[0,128],[12,151]],"#448c7e",0,true);
      }
    });
  });
  // A herbarium court and flagstone walk between the two rows of planters.
  border(112,1150,424,294,28,"#695645","#334737",9);
  border(122,1158,404,278,16,"#967655","#edbd74",3);
  for(let i=0;i<16;i++){
    box(133+i*26,1286,23,22,i%2?"#d9bf93":"#b7ac83");
    if(i%3===0)diamond(144+i*26,1297,6,jade);
  }
  for(const h of HUB.props)if(h.kind==="herb")border(h.x-59,h.y-49,118,98,9,"#442e30","#654331",4);
  // Pet courtyard under the flowering cherries.
  turn(1560,1300,0,()=>{
    disc(0,0,151,"#365b46");arc(0,0,144,"#edc791",5);
    disc(0,0,133,"#895663");disc(0,0,122,"#c77d77");
    arc(0,0,115,"#f5cc94",3);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      flower(Math.sin(a)*131,Math.cos(a)*131,5,"#ffe9b3");
    }
    for(const s of [-1,1]){
      disc(s*66,66,11,cream);
      for(const k of [-1,0,1])disc(s*66+k*10,48+Math.abs(k)*4,4,cream);
    }
  });
  // A banded wood sparring floor with three separate stance circles.
  border(128,1826,495,275,23,"#533837",ink,7);
  b.save();b.clip();
  for(let j=0;j<17;j++){
    const z=1828+j*16;
    box(132,z,490,14,["#a96d48","#ac764e","#b88054"][j%3]);
    for(let k=0;k<4;k++){
      const x=140+(j*47)%105+k*136;
      box(x,z,2,14,"#6c4138");box(x+6,z+6,3,3,"#53363a");
      box(x+12,z+4,56,2,"#eed59944");
    }
  }
  b.restore();
  for(const y of [1842,2080]){box(133,y,487,9,"#773239");box(133,y,487,2,gold)}
  for(const x of [250,385,520]){
    disc(x,1950,56,"#863935");arc(x,1950,52,cream,3);arc(x,1950,41,gold,2);
    for(let i=0;i<8;i++)turn(x,1950,i*tau/8,()=>diamond(0,46,4,cream));
    for(const s of [-1,1])turn(x,1950,s*.7,()=>{
      box(-3,-32,6,52,cream);box(-9,15,18,4,gold);box(-2,19,4,12,gold);
    });
    for(let i=0;i<3;i++)line([[x-10,2034+9*i],[x,2028+9*i],[x+10,2034+9*i]],cream,3);
  }
  for(const [x,z] of [[1265,1905],[1265,2020],[1296,1786]]){
    arc(x,z,28,"#f9d496",3);
    for(let j=0;j<5;j++)line([[x-42-j*25,z-4],[x-35-j*25,z],[x-42-j*25,z+4]],"#f5d998",3);
  }
  // The eastern path leads to an oval stone bank around the koi pond.
  turn(1550,1980,0,()=>{
    b.scale(1,.65);disc(0,0,169,"#375949");disc(0,0,162,"#adae92");
    arc(0,0,158,"#e8d298",5);arc(0,0,138,jade,5);
    for(let i=0;i<36;i++)turn(0,0,i*tau/36,()=>box(-1,139,3,21,"#776e63"));
  });
  b.restore();
}

function royalGardenKit({T,g,HUB,hubState,boxGeo,ico0,cyl8,cyl12,octGeo,getMat,putMesh,blk,animated,markDynamic,addContact,glowSprite,tx}){
  const tau=Math.PI*2,cedar="#683832",gold="#e1a856",slate="#28465c",ivory="#ffdfa1",jade="#388b7d";
  const group=(parent,x,y,z)=>{
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
  };
  function aura(parent,x,y,z,c,r){
    const sp=glowSprite(c,r);sp.position.set(x,y,z);sp.material.opacity=.31;parent.add(sp);return sp;
  }
  function lantern(parent,x,y,z){
    blk(parent,x,z,12,12,y,3,slate);
    blk(parent,x,z,10,10,y+3,13,"#ffe19b",{outdoor:true,emissive:"#ffae43",ei:.76});
    blk(parent,x,z,14,14,y+16,3,cedar);blk(parent,x,z,8,8,y+19,3,gold);
    const glow=aura(parent,x,y+10,z,"#ffc44a",44);
    animated.push((t,night,power)=>{glow.material.opacity=.31*power});
  }
  // Wind-blown blossom crowns are instanced as one mesh per moving tree.
  const leafMat=new T.MeshLambertMaterial();
  function voxels(parent,data){
    const mesh=new T.InstancedMesh(boxGeo,leafMat,data.length),mat=new T.Matrix4(),col=new T.Color();
    data.forEach(([x,y,z,w,h,d,color],i)=>{
      mesh.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,col.set(color));
    });
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }
  function crown(parent,x,y,z,s,seed,pink=false){
    const data=[],tones=pink?["#d5638a","#f48da4","#ffc1cb","#ffe2d3"]:["#267459","#439755","#7abe59","#b1d871"];
    for(let i=0;i<41;i++){
      const a=i*2.4+seed,r=Math.sqrt((i+1)/41);
      const u=x+Math.cos(a)*r*32*s,v=z+Math.sin(a)*r*31*s;
      const h=y+(7-19*r*r+3*Math.cos(i*4.4))*s,w=s*(10+i%6);
      data.push([u,h,v,w,s*12,w,tones[i%3]]);
      if(i%2===0)data.push([u+s*2,h+s*7,v,6*s,s*4,6*s,
        i%6===0?(pink?"#fff0d5":"#ffe48a"):tones[3]]);
    }
    voxels(parent,data);
  }
  // Low clipped borders leave the paths open. Pack the individual flowers
  // together so their count doesn't change the number of draw calls.
  const shrubs=[];
  for(const [x,z,span,axis] of HUB.borders){
    const bed=group(g,x,0,z);bed.rotation.y=axis;
    blk(bed,0,0,span+8,32,0,6,"#857762");
    blk(bed,0,0,span,26,5,5,"#544536");
    for(let i=0;i<span/7;i++){
      const dx=-span*.5+4+i*7,dz=8*Math.sin(i*7.8),h=13+Math.sin(i*4)*4;
      const u=x+dx*Math.cos(axis)+dz*Math.sin(axis),v=z+dz*Math.cos(axis)-dx*Math.sin(axis);
      shrubs.push([u,h,v,13,13,14,i%2?"#419053":"#2b6c49"]);
      shrubs.push([u+1,h+6,v-1,9,6,10,"#79b853"]);
      const petal=["#ff9bae","#ffcf68","#fff1ca","#ed688b","#b8a0ff"][Math.floor(i/5+z)%5];
      shrubs.push([u,h+10,v,9,4,4,petal],[u,h+10,v,4,4,9,petal],[u,h+13,v,3,3,3,ivory]);
    }
  }
  voxels(g,shrubs);
  // Pergola across the north end of the six beds. Copper pipes, glass skylights,
  // and a vine cornice above the plots without covering the growing herbs.
  for(const x of [136,260,390,514]){
    blk(g,x,1154,9,9,0,59,cedar);
    blk(g,x,1154,13,13,46,5,gold);
    lantern(g,x,61,1154);
  }
  for(const z of [1134,1171])blk(g,325,z,394,6,55,7,jade);
  for(let i=0;i<12;i++){
    const x=149+i*32;
    blk(g,x,1152,31,35,55,2,"#87e2dd",{op:.56,noShadow:true});
    blk(g,x-16,1152,4,45,56,7,gold);
    for(let j=0;j<4;j++){
      const h=61+3*Math.cos(i+j*3);
      blk(g,x-10+j*7,1170+j%2*4,10,10,h,9,j%2?"#559844":"#34674a");
      if(!j)blk(g,x-10,1174,7,7,h+8,5,i%2?"#e89aca":"#fff1a8");
    }
  }
  // A low two-tier shrine with a ridge ornament. Guests rest on the veranda.
  function pavilion(pg,roof){
    for(let i=0;i<7;i++){
      const depth=106-i*13;
      blk(roof,0,-10,176-i*10,depth,50+i*5,6,i===0?"#803233":i%2?"#b54930":"#e7743c");
      for(const s of [-1,1])blk(roof,s*(87-i*5),-10,6,depth,55+i*5,4,gold);
    }
    blk(roof,0,-10,128,14,85,7,"#ab4238");
    for(const s of [-1,1]){
      blk(roof,s*66,-10,10,16,88,10,gold);
      putMesh(roof,octGeo,getMat(ivory),s*66,101,-10,6,10,6);
      for(const corner of [-1,1])for(let k=0;k<5;k++){
        const x=s*(87+4*k),y=53+k*k*1.3;
        blk(roof,x,-10+corner*46,6,13-k,y,6,"#b74832");
        blk(roof,x,-10+corner*53,6,3,y+4,3,gold);
      }
      const lamp=silkLantern(T,pg,s*79,55,40,.91,"#ff4634",glowSprite);
      animated.push((t,night,power)=>{
        lamp.rotation.z=.11*Math.sin(2*t+s);
        lamp.children[0].material.color.setScalar(.64+.36*power);
        lamp.children[1].material.opacity=.37*power;
      });
      blk(pg,s*61,43,13,13,6,10,slate);
    }
    const badge=group(roof,0,76,16);badge.rotation.x=-.93;
    putMesh(badge,cyl12,getMat(gold),0,0,0,19,5,19).rotation.x=Math.PI/2;
    putMesh(badge,cyl12,getMat("#9d3040"),0,0,3,16,3,16).rotation.x=Math.PI/2;
    for(const [dx,dy,r] of [[0,-5,6],[-8,3,3],[0,7,3],[8,3,3]])
      putMesh(badge,cyl8,getMat(ivory),dx,dy,6,r,3,r).rotation.x=Math.PI/2;
    blk(pg,0,37,112,34,3,6,"#a4633f");
    blk(pg,0,53,112,4,6,4,gold);
    for(const [i,kind] of ["cat","fox","owl"].entries()){
      const x=(i-1)*35;
      putMesh(pg,cyl12,getMat("#a73546"),x,10,43,16,4,11);
      const pet=buildCompanion(T,kind);
      pg.add(pet);pet.position.set(x,13,48);pet.scale.setScalar(.82);
      animated.push(t=>{
        pet.visible=hubState.pet?.kind!==kind;
        pet.animate(t+i*.76);
      });
    }
  }
  // A running water wheel feeds the north-east cascade.
  const wheel=group(g,1650,49,1914);
  wheel.rotation.x=-.52;wheel.rotation.y=-.38;
  for(const s of [-1,1]){
    blk(g,1650+s*30,1914,12,16,0,51,cedar);
    const rim=putMesh(wheel,new T.TorusGeometry(35,3.2,5,16),getMat(cedar),0,0,s*9);
    markDynamic(rim);
  }
  putMesh(wheel,cyl8,getMat(gold),0,0,0,8,32,8).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){
    const spoke=group(wheel,0,0,0);
    spoke.rotation.z=i*tau/12;
    blk(spoke,0,0,4,6,4,31,cedar);
    blk(spoke,0,0,11,23,34,4,i%2?"#af7648":"#d69352");
  }
  markDynamic(wheel);
  animated.push(t=>{wheel.rotation.z=-t*.52});
  for(const [x,z] of [[1384,2058],[1730,2058],[1426,1886],[1726,1886]]){
    blk(g,x,z,14,14,0,21,slate);lantern(g,x,20,z);
    for(let i=0;i<6;i++){
      const a=i*2.4;
      putMesh(g,ico0,getMat(i%2?"#479453":"#8abb5f"),x+Math.sin(a)*14,11,z+Math.cos(a)*14,8,15,7).rotation.z=-Math.sin(a)*.6;
    }
  }
  // Red pennants, brass spears and banners flank the training ground.
  for(const x of [153,594])for(const z of [1850,2078]){
    blk(g,x,z,21,21,0,7,slate);blk(g,x,z,6,6,7,71,cedar);
    putMesh(g,octGeo,getMat(gold),x,82,z,6,11,6);
    const sign=group(g,x,70,z);
    sign.rotation.x=-.52;
    blk(sign,0,0,43,6,0,4,gold);blk(sign,0,1,31,4,-45,45,"#9b2039");
    for(const h of [-41,-5])blk(sign,0,4,31,2,h,3,gold);
    putMesh(sign,octGeo,getMat(ivory),0,-20,5,8,13,3);
    addContact(g,x,z,18,12);
  }
  function dummy(model,x,z){
    const d=hubState.dummies.find(o=>o.x===x&&o.y===z);
    const face=group(model,0,42,8);face.rotation.x=-.99;
    for(const [r,c,dz] of [[12,slate,0],[10,ivory,2],[6,"#cd3c39",4],[2,gold,6]])
      putMesh(face,cyl12,getMat(c),0,0,dz,r,2.4,r).rotation.x=Math.PI/2;
    blk(model,0,0,49,6,32,6,cedar);
    for(const s of [-1,1])blk(model,20*s,0,6,11,30,11,"#b23833");
    model.scale.setScalar(1.28);
    markDynamic(model);
    animated.push(t=>{
      const elapsed=t-d.hitAt;
      model.rotation.x=elapsed>=0&&elapsed<.64?-.45*Math.sin(elapsed*15)*Math.exp(-elapsed*5):0;
    });
  }
  // Two whorls of lotus petals, cut glass seed and eight ballistic water jets.
  function fountain(root,waterMap){
    const stone="#eee1bd",bronze="#99603a",teal="#126069";
    const round=new T.CylinderGeometry(1,1,1,16);
    function disc(y,r,h,color){
      return putMesh(root,round,getMat(color),0,y,0,r,h,r);
    }
    function band(y,outer,inner,color){
      const ring=new T.Mesh(new T.RingGeometry(inner,outer,16),getMat(color));
      ring.rotation.x=-Math.PI/2;ring.position.y=y;ring.receiveShadow=true;root.add(ring);
    }
    // The outer step stays inside the 264-unit collision footprint.
    disc(2,84,4,slate);disc(5,83,2,bronze);disc(8,81,4,teal);
    disc(11,82,2,gold);disc(13,81,2,stone);
    band(14.1,81,73,stone);band(14.25,80,79,gold);band(14.3,75,73,bronze);
    const water=new T.MeshLambertMaterial({map:waterMap,color:"#afffff",emissive:"#12899e"});
    putMesh(root,round,water,0,14.1,0,73,.42,73,false,true);
    for(let i=0;i<16;i++){
      const arc=group(root,0,0,0);arc.rotation.y=i*tau/16;
      blk(arc,0,76,6,6,14.3,1.2,gold).rotation.y=Math.PI/4;
      blk(arc,0,76,3.6,3.6,15.5,.8,teal).rotation.y=Math.PI/4;
      if(i%4===0){
        blk(arc,0,76,12,12,14.4,3,slate);
        blk(arc,0,76,10,10,17.4,1.5,gold);
        putMesh(arc,octGeo,getMat("#87f4e6",{emissive:"#248b8e",ei:.6}),0,21,76,5,6,5);
      }
    }
    // Folded, pointed lotus petals with a raised centre vein.
    const petalGeo=new T.BufferGeometry();
    petalGeo.setAttribute("position",new T.Float32BufferAttribute([
      0,0,0, -1,.22,.51, -.72,.62,.82, 0,1,1, .72,.62,.82, 1,.22,.51, 0,.65,.58, 0,.16,.64
    ],3));
    const faces=[];
    for(let i=0;i<6;i++)faces.push(6,i,(i+1)%6,7,(i+1)%6,i);
    petalGeo.setIndex(faces);petalGeo.computeVertexNormals();
    function lotus(parent,y,count,width,height,length,offset,color){
      const mat=getMat(color,{emissive:color,ei:.14});
      for(let i=0;i<count;i++){
        const petal=putMesh(parent,petalGeo,mat,0,y,0,width,height,length);
        petal.rotation.y=offset+i*tau/count;
      }
    }
    disc(19,22,9,slate);disc(24,23,2,gold);
    lotus(root,17,12,9,14,32,0,"#319689");
    disc(29,21,8,teal);disc(34,26,3,gold);disc(36,25,2,stone);
    disc(37.2,23,1,"#58deda");
    disc(42,10,9,teal);disc(47,13,2,gold);
    lotus(root,43,12,7.4,13,26,0,"#da4266");
    lotus(root,45,12,6.5,17,21,tau/24,"#ff90a0");
    lotus(root,48,8,6,18,14,0,"#ffe1b4");
    disc(60,8,5,gold);
    for(let i=0;i<8;i++){
      const pad=group(root,0,14.8,0);pad.rotation.y=(i+.5)*tau/8;
      putMesh(pad,cyl12,getMat("#32856a"),0,0,54,9,1,7);
      putMesh(pad,cyl12,getMat("#67b86c"),8,.2,60,5,1,4);
      const flower=group(pad,0,.5,54);
      lotus(flower,0,7,2.8,4,6,i,"#ffa0b4");
      putMesh(flower,octGeo,getMat(ivory),0,3,0,2,2,2);
    }

    const fairy=group(root,0,76,0);
    putMesh(fairy,ico0,getMat(bronze),0,3,0,5,6,5);
    putMesh(fairy,octGeo,getMat("#fff695",{emissive:"#ffbc2c",ei:1.4}),0,-3,1,6,8,6);
    for(const side of [-1,1]){
      putMesh(fairy,ico0,getMat("#fff2bf"),side*10,7,-3,5,12,3).rotation.z=-side*.94;
      putMesh(fairy,ico0,getMat("#8af7ed"),side*10,0,4,3.6,9,2).rotation.z=side*1.25;
    }
    const halo=aura(fairy,0,0,0,"#ffca46",48);
    markDynamic(fairy);

    // One shared ballistic curve for the jets, moving highlights and impact foam.
    const hit=14.45,jet=(f,out=new T.Vector3())=>out.set(0,37+52*f+(hit-89)*f*f,24+38*f);
    const sample=new T.Vector3();
    const path=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>jet(i/16)));
    const tube=new T.TubeGeometry(path,24,1.45,6,false);
    const stream=getMat("#5ad8ff",{emissive:"#32abed",ei:.55,op:.83});
    for(let i=0;i<8;i++){
      const flow=putMesh(root,tube,stream,0,0,0,1,1,1,false,false);
      flow.rotation.y=i*tau/8;
    }
    const foam=new T.InstancedMesh(ico0,getMat("#d4ffff",{basic:true}),8*10);
    const rings=new T.InstancedMesh(new T.RingGeometry(.85,1,16),new T.MeshBasicMaterial({
      color:"#acfaff",transparent:true,opacity:.65,depthWrite:false
    }),16);
    root.add(foam,rings);
    for(const mesh of [foam,rings]){
      mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
    const m=new T.Object3D();
    animated.push((t,night)=>{
      fairy.position.y=78+2.2*Math.sin(t*2);
      fairy.rotation.y=.28*Math.sin(t*1.4);
      fairy.rotation.x=-.68;
      halo.material.opacity=.22+.26*night;
      water.emissiveIntensity=.42+.45*night;
      for(let i=0;i<8;i++){
        const a=i*tau/8,x=Math.sin(a),z=Math.cos(a),phase=i*.37;
        for(let j=0;j<10;j++){
          const f=(t*1.24+j*.237+phase)%1;
          if(j<4){
            const v=jet(f,sample);
            m.position.set(x*v.z,v.y+.7,z*v.z);
            m.rotation.set(Math.atan2((89-hit)*2*f-52,38),a,0,"YXZ");
            m.scale.set(.85,.85,2.3);
          }else{
            const angle=j*2.4+i,r=6*f;
            m.position.set(x*62+r*Math.sin(angle),hit+22*f*(1-f),z*62+r*Math.cos(angle));
            m.scale.setScalar(1.45-f*.85);
          }
          m.updateMatrix();foam.setMatrixAt(i*10+j,m.matrix);
        }
        for(let j=0;j<2;j++){
          const r=1+8*((t*.92+phase+j*.5)%1);
          m.position.set(x*62,hit+j*.04,z*62);m.rotation.set(-Math.PI/2,0,0);
          m.scale.setScalar(r);m.updateMatrix();rings.setMatrixAt(i*2+j,m.matrix);
        }
      }
      foam.instanceMatrix.needsUpdate=rings.instanceMatrix.needsUpdate=true;
    });
  }
  return {crown,pavilion,dummy,fountain};
}

