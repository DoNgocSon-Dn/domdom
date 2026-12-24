"use strict";
// Faceted silk, ribs and tassel share one geometry. Local origin is the hanging hook.
function silkLantern(T,parent,x,y,z,size,hue,glowSprite){
  const pivot=new T.Group();parent.add(pivot);pivot.position.set(x,y,z);pivot.scale.setScalar(size);
  const pos=[],col=[],c=new T.Color(),dark="#432138",gold="#ffc766";
  function quad(a,b,d,e,tint){
    c.set(tint);
    for(const p of [a,b,d,a,d,e]){pos.push(...p);col.push(c.r,c.g,c.b)}
  }
  const curve=[[.8,0],[.8,-5],[6,-5],[6,-8],[10,-10],[14,-17],[14,-23],[10,-30],[5,-32],[5,-35],[1.1,-35],[1.1,-39],[3,-40],[2,-48]];
  const point=([r,h],a,k=1)=>[r*k*Math.sin(a),h,r*k*Math.cos(a)];
  for(let j=1;j<curve.length;j++){
    const u=curve[j-1],v=curve[j],silk=j>=4&&j<=8;
    for(let i=0;i<12;i++){
      const a=i*tau/12,b=(i+1)*tau/12;
      let tint=silk?hue:[2,3,9,10,12].includes(j)?gold:j===13?"#d92442":dark;
      if(silk&&j===6)tint=i%3===0?"#ffcb64":hue;
      quad(point(u,a),point(v,a),point(v,b),point(u,b),tint);
      if(silk)quad(point(u,a-.036,1.022),point(v,a-.036,1.022),point(v,a+.036,1.022),point(u,a+.036,1.022),gold);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  const silk=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  silk.userData._dyn=true;pivot.add(silk);
  const glow=glowSprite(hue,78);
  glow.position.y=-20;glow.material.opacity=.37;pivot.add(glow);
  return pivot;
}

// A dedicated texture keeps the bird silhouettes readable on the carpet and in the garden.
function paintHubDrumFace(b){
  const turn=Math.PI*2,brass="#e3ad5b",light="#ffda85",dark="#483124",jade="#154c4c";
  b.save();b.translate(256,256);
  function circle(r,color){
    b.beginPath();b.arc(0,0,r,0,turn);b.fillStyle=color;b.fill();
  }
  function motif(points,color){
    b.beginPath();for(const [x,y] of points)b.lineTo(x,y);
    b.closePath();b.fillStyle=color;b.fill();
  }
  for(const [r,c] of [[256,dark],[249,brass],[244,"#89502d"],[238,dark],[218,light],
    [212,jade],[137,brass],[131,dark],[111,brass],[105,"#78442b"],[99,dark]])circle(r,c);
  for(let i=0;i<48;i++){
    motif([[-11,-222],[0,-235],[11,-222]],brass);b.rotate(turn/48);
  }
  for(let i=0;i<8;i++){
    // Long beak, swept wing, forked tail and trailing legs.
    motif([[-65,-183],[-29,-183],[-17,-190],[0,-171],[18,-174],[47,-192],
      [40,-174],[57,-179],[28,-159],[6,-154],[-11,-162],[-24,-177]],light);
    motif([[-8,-168],[5,-204],[37,-205],[16,-193],[10,-187],[28,-190],[6,-167]],brass);
    motif([[2,-158],[11,-148],[42,-146],[37,-151],[17,-153],[14,-161]],brass);
    b.fillStyle=dark;b.fillRect(-23,-185,4,4);b.rotate(turn/8);
  }
  for(let i=0;i<28;i++){
    b.save();b.translate(0,-121);circle(6,light);circle(2.5,dark);b.restore();b.rotate(turn/28);
  }
  const star=[];
  for(let i=0;i<28;i++){
    const a=turn*i/28,r=i%2?47:96;
    star.push([Math.sin(a)*r,-Math.cos(a)*r]);
  }
  motif(star,light);circle(39,brass);circle(32,"#934f2b");circle(27,light);
  b.restore();
}

// A fourteen-ray sun, toothed borders and a procession of long-beaked birds.
function dongSonDisc(b,x,y,r){
  b.save();b.translate(x,y);b.scale(r/100,r/100);
  const gold="#ffce73",bronze="#b36a31",patina="#224447";
  function shape(points,c){
    b.fillStyle=c;b.beginPath();for(const [a,d] of points)b.lineTo(a,d);b.closePath();b.fill();
  }
  function circle(r,c){b.fillStyle=c;b.beginPath();b.arc(0,0,r,0,tau);b.fill()}
  for(const [size,c] of [[100,"#542638"],[96,gold],[92,patina],[81,bronze],[77,gold],[74,"#6b3129"],[49,gold],[46,patina]])circle(size,c);
  for(let i=0;i<40;i++){shape([[0,91],[-5,82],[5,82]],gold);b.rotate(tau/40)}
  for(let i=0;i<8;i++){
    shape([[-21,59],[-5,62],[9,52],[5,61],[22,66],[7,67],[2,72],[2,67],[-7,67],[-11,71],[-9,66]],gold);
    b.rotate(tau/8);
  }
  const sun=[];
  for(let j=0;j<28;j++){const a=j*tau/28,d=j%2?20:44;sun.push([Math.cos(a)*d,Math.sin(a)*d])}
  shape(sun,gold);circle(15,bronze);circle(10,gold);b.restore();
}

function vietCourt({T,g,blk,putMesh,cyl12,getMat,glowSprite,animated,markDynamic,registerOccluder}){
  const gold="#ffc369",wood="#762337",ink="#25334e";
  function hang(x,y,z,s,c){
    const l=silkLantern(T,g,x,y,z,s,c,glowSprite);
    animated.push(t=>{l.rotation.z=.085*Math.sin(1.95*t+x);l.rotation.y=.19*Math.sin(t+z)});
    return l;
  }
  // Hang lights from the existing garden lamp posts and workshop, library,
  // moon chamber and balcony walls. No new obstacles in the walking lanes.
  for(const z of [1240,2060]){
    const string=[],bulbs=[];
    for(const x of [875,1045]){
      blk(g,x,z,5,5,60,61,wood);blk(g,x,z,8,8,116,5,gold);
      putMesh(g,cyl12,getMat(gold),x,125,z,4,6,4);
    }
    const h=i=>119-11*Math.sin(i*Math.PI/10);
    for(let j=0;j<10;j++){
      const m=blk(g,883.5+17*j,z,17.6,1.6,(h(j)+h(j+1))*.5,1.5,wood);
      m.rotation.z=Math.atan2(h(j+1)-h(j),17);
      markDynamic(m);string.push(m);
      if(j%2)bulbs.push(hang(875+j*17,h(j),z,.79,["#ff4336","#ffaf35","#ec3058","#ffaf35","#ff4336"][(j-1)/2]));
    }
    const occ=registerOccluder(string.concat(bulbs),.15,22);
    animated.push((t,night,power)=>{
      for(const lamp of bulbs){
        const [silk,halo]=lamp.children;
        silk.material.color.setScalar(.64+.36*power);
        halo.material.opacity=.37*power*occ.opacity;
      }
    });
  }
  for(const [x,z,c] of [[330,48,"#ff6338"],[330,572,"#ffae42"],[1570,48,"#c973ff"],[1560,572,"#55dece"]]){
    for(const s of [-1,1]){
      const px=x+s*160;
      blk(g,px,z-13,8,46,92,6,wood);
      blk(g,px,z+6,12,10,96,4,gold);
      hang(px,93,z+6,1.18,c);
    }
  }
  // Lacquered red uprights, gold brackets and curved eaves of the royal seat.
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=960+s*(95+j*7),y=119+j*j*1.35;
      blk(g,x,64,8,32-j*4,y,6,"#ba4932");
      blk(g,x,81-j*2,8,3,y,3,gold);
    }
    blk(g,960+s*88,65,10,12,6,112,wood);
    for(const h of [14,96,106])blk(g,960+s*88,65,15,15,h,5,gold);
    hang(960+s*108,121,74,1.12,"#ff3e32");
  }
  for(let i=0;i<4;i++){
    blk(g,960,62,194-i*13,40-i*9,118+6*i,7,i%2?"#a53229":"#d85930");
    blk(g,960,83-i*4.5,196-i*13,2,118+6*i,2,gold);
  }
  for(let j=-9;j<=9;j++)blk(g,960+j*10,63,3,39,121,4,"#f89349");
  // Cobalt floral porcelain on the two library bookcases.
  for(const x of [150,330]){
    const pot=new T.Group();pot.position.set(x,0,631);g.add(pot);
    for(const [h,w,d,c] of [[0,10,3,ink],[3,14,8,"#f4e6c5"],[11,16,12,"#fffaed"],[23,12,5,"#3070ab"],[28,7,7,"#f4e6c5"],[35,10,3,"#2462a1"]]){
      putMesh(pot,cyl12,getMat(c),0,h+d/2,0,w,d,w);
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const tile=blk(pot,15*Math.sin(a),15*Math.cos(a),6,3,12,7,"#265499");
      tile.rotation.y=a;tile.rotation.z=.78;
    }
    pot.position.y=69.1;
  }
  // A woven basket boat with a paddle and a conical hat at the koi pond.
  const boat=new T.Group();boat.position.set(1488,3,2010);g.add(boat);
  for(const [h,r,c] of [[0,16,"#915231"],[3,20,"#c17d41"],[6,22,wood],[8,23,"#f0bc63"],[10,21,"#804028"],[11,18,"#b07036"]])
    putMesh(boat,cyl12,getMat(c),0,h,0,r,3,r);
  for(let i=-2;i<=2;i++)blk(boat,i*6,0,4,31-3*Math.abs(i),12,1,"#e3a650");
  const oar=blk(boat,2,-3,62,3,14,3,"#663532");oar.rotation.y=-.53;
  const blade=blk(boat,29,13,16,8,14,3,"#aa6635");blade.rotation.y=-.53;
  for(let i=0;i<6;i++)putMesh(boat,cyl12,getMat(!i?"#a84e25":i%2?"#ffdd91":"#f5bb60"),-6,16+2*i,2,14-i*2.4,2.3,14-i*2.4);
  markDynamic(boat);
  animated.push(t=>{boat.rotation.z=Math.sin(t*2)*.052;boat.position.y=3+Math.sin(t*2.1)*.65});
}

