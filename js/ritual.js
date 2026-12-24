"use strict";

// Inlay is part of the castle floor atlas. Nothing floats above feet or shadows.
function drawRitualFloor(b,station){
  b.save();
  b.beginPath();b.rect(1300,24,596,496);b.clip();
  const brass="#c29a61",ice="#8beaff",navy="#182943",edge="#10182d";
  function box(x,y,w,h,c){b.fillStyle=c;b.fillRect(x,y,w,h)}
  function ring(r,c,w,fill){
    b.beginPath();b.arc(0,0,r,0,2*Math.PI);
    if(fill){b.fillStyle=fill;b.fill()}
    b.strokeStyle=c;b.lineWidth=w;b.stroke();
  }
  function star(x,y,r,c){
    b.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,d=i%2?r*.34:r;
      b.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    b.closePath();b.fillStyle=c;b.fill();
  }
  box(1300,24,596,496,edge);
  for(let i=0;i<10;i++)for(let j=0;j<9;j++){
    const x=1300+i*60,y=26+j*60;
    box(x+2,y+2,56,56,["#283653","#303e5c","#2c395a"][(i+j*2+i*j)%3]);
    box(x+6,y+2,48,2,"#405071");box(x+54,y+6,2,46,"#202f4e");
    if((3*i+2*j)%7===1)star(x+30,y+30,7,"#5e7497");
    box(x-2,y-2,4,4,brass);
  }
  for(const n of [12,20]){
    b.lineWidth=2;b.strokeStyle=brass;b.strokeRect(1300+n,28+n,596-2*n,492-2*n);
  }
  b.translate(station.x,station.y);
  // Lapis processional carpet, aligned with the western door.
  for(const [w,c] of [[106,edge],[98,brass],[92,"#164570"],[80,"#638eae"],[76,"#183959"]])box(-272,-w/2,270,w,c);
  for(let x=-260;x<-160;x+=26)star(x,0,7,brass);
  // Paired constellations in the quiet corners.
  for(const s of [-1,1]){
    b.save();b.scale(s,1);
    for(const arc of [[[34,-224],[70,-195],[110,-207],[157,-171],[203,-189],[221,-127],[196,-98]],[[42,186],[95,166],[117,178],[173,122],[211,143],[230,85]]]){
      b.beginPath();for(const [x,y] of arc)b.lineTo(x,y);
      b.strokeStyle="#7994b9";b.lineWidth=2;b.stroke();
      arc.forEach(([x,y],i)=>star(x,y,i%2?5:9,i%2?ice:"#ffde8b"));
    }
    b.restore();
  }
  ring(166,edge,6,navy);ring(162,brass,3);ring(154,"#6888a8",2);
  ring(139,brass,3,"#21375b");ring(126,"#6b9baa",2,navy);
  ring(99,"#43668c",3);ring(68,brass,2,"#202947");
  for(let i=0;i<64;i++){
    b.save();b.rotate(Math.PI*i/32);
    if(i%8===0){
      const length=i%16===0?133:105;
      for(const s of [-1,1]){
        b.beginPath();b.moveTo(0,-length);b.lineTo(s*20,-54);b.lineTo(0,-18);
        b.closePath();b.fillStyle=s===1?"#2a6286":"#4e9cad";b.fill();
        b.strokeStyle=brass;b.lineWidth=2;b.stroke();
      }
      star(0,-148,10,"#fff2ac");
    }else if(i%4===0){
      star(0,-112,9,ice);star(0,-147,5,brass);
    }else box(-1,-150,2,6,"#9d835d");
    b.restore();
  }
  ring(55,ice,3,"#122141");ring(48,brass,3);
  b.restore();
}

function buildRitualChamber({T,g,decor,station,animated,getMat,putMesh,blk,markDynamic,addContact,addLight,addFlame,glowSprite,cyl8,cyl16,octGeo,buildCastleWindow}){
  const {x,y:z}=station;
  const ink="#1c2543",lapis="#344b71",gold="#e6aa51",pale="#ffe9a0",cyan="#68f6ff";
  const lit=color=>getMat(color,{basic:true});
  const metal=getMat(gold,{emissive:"#e48c32",ei:.22});
  const disc=(x,z,y,r,h,m)=>putMesh(g,cyl16,m,x,y,z,r,h,r);
  const halo=(parent,x,y,z,col,r,op)=>{
    const h=glowSprite(col,r);h.position.set(x,y,z);h.material.opacity=op;parent.add(h);
  };
  buildCastleWindow(x,28,0,"ritual",96,76,10,true);
  // Star standards, candle steps and banks of raw moonstone along the walls.
  for(const s of [-1,1]){
    const bx=x+s*139;
    blk(g,bx,36,66,8,80,6,gold);
    for(let i=-3;i<=3;i++){
      const h=73-6*Math.abs(i);
      blk(g,bx+i*8,38,8,4,80-h,h,Math.abs(i)===3?"#b58543":i%2?"#1a4276":"#25528a");
      blk(g,bx+i*8,40,8,4,80-h,4,gold);
    }
    putMesh(g,octGeo,lit(pale),bx,54,44,12,17,3);
    putMesh(g,octGeo,lit("#48c8ef"),bx,54,46,7,12,3);
    addLight(x+s*84,69,z-64,"#68ceff",166,390,0,.035,"castle");
  }
  for(const [tx,tz] of decor.stones){
    addContact(g,tx,tz,46,31);
    disc(tx,tz,4,34,8,getMat(ink));disc(tx,tz,9,32,3,metal);disc(tx,tz,12,28,4,getMat(lapis));
    for(let i=-2;i<=2;i++){
      const h=[40,26,63,37,29][i+2];
      const m=putMesh(g,octGeo,getMat(i%2?"#4c8cc9":"#78e7f2",{emissive:"#177bc4",ei:.55}),
        tx+i*10,11+h/2,tz+(i%2)*10,h*.23,h*.59,h*.25,false);
      m.rotation.z=-i*.26;
    }
    halo(g,tx,46,tz,cyan,88,.26);
  }
  // Tapers in brass sconces along the processional aisle.
  for(const [tx,tz] of decor.candles){
    addContact(g,tx,tz,22,16);
    disc(tx,tz,3,16,6,getMat(ink));disc(tx,tz,7,14,3,metal);
    disc(tx,tz,16,9,16,getMat(lapis));disc(tx,tz,24,16,4,metal);
    for(const i of [-1,0,1]){
      const h=i===0?21:i===1?10:13;
      putMesh(g,cyl8,getMat("#ffeeae"),tx+i*8,26+h/2,tz+Math.abs(i)*4,3.4,h,3.4);
      if(i)putMesh(g,octGeo,lit("#ffd36c"),tx+i*8,29+h,tz+4,2,4,2,false,false);
      else addFlame(g,tx,52,tz,1.1,"#ffae42","#fff4b0",55);
    }
  }
  addContact(g,x,z,57,49,.8);
  for(const [y,r,h,m] of [[3,42,6,getMat(ink)],[7,39,3,metal],[12,35,7,getMat(lapis)],[17,32,3,metal],[25,26,14,getMat(ink)],[32,32,4,metal],[36,29,5,getMat(lapis)],[39,23,2,lit("#65daef")],[41,20,2,getMat(ink)]]){
    disc(x,z,y,r,h,m);
  }
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4,dx=Math.cos(a),dz=Math.sin(a);
    putMesh(g,cyl8,metal,x+dx*27,24,z+dz*27,4,18,4);
    putMesh(g,octGeo,metal,x+dx*28,41,z+dz*28,5,12,5);
    putMesh(g,octGeo,lit(cyan),x+dx*28,52,z+dz*28,2,4,2,false,false);
  }
  // Hexagonal double-ended sapphire with separately cut, flat coloured faces.
  const rig=new T.Group();g.add(rig);rig.position.set(x,82,z);
  const pos=[],colors=[];
  const palette=["#56dcff","#a9ffff","#50baff","#4a8be9","#4aedff","#85fff9"];
  function facet(a,b,c,col){
    pos.push(...a,...b,...c);
    const rgb=new T.Color(col).toArray();colors.push(...rgb,...rgb,...rgb);
  }
  for(let i=0;i<6;i++){
    const point=(j,r,y)=>[r*Math.cos(j*Math.PI/3),y,r*Math.sin(j*Math.PI/3)];
    const a=point(i,18,11),b=point(i+1,18,11),c=point(i,16,-10),d=point(i+1,16,-10);
    facet(a,b,[0,33,0],palette[i]);facet(a,b,c,palette[(i+1)%6]);
    facet(b,c,d,palette[(i+1)%6]);facet(c,d,[0,-33,0],["#307acc","#2859a9","#72d7ff"][i%3]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const crystal=putMesh(rig,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,1,1,1,false,false);
  halo(rig,0,0,0,cyan,133,.45);
  const orbit=new T.Group();rig.add(orbit);
  const circle=new T.TorusGeometry(43,1.1,5,48);
  putMesh(orbit,circle,lit("#efb45e"),0,0,0,1,1,1,false,false);
  putMesh(orbit,circle,lit("#fff0b1"),0,0,0,.89,.89,1,false,false);
  ["#ff7783","#7beaff","#ffe67a"].forEach((col,i)=>{
    const a=2*Math.PI*i/3,u=41*Math.cos(a),v=41*Math.sin(a);
    putMesh(orbit,octGeo,metal,u,v,0,7,7,6,false,false);
    putMesh(orbit,octGeo,lit(col),u,v,0,5,5,8,false,false);
    halo(orbit,u,v,2,col,25,.32);
  });
  markDynamic(rig);
  const dust=new T.InstancedMesh(octGeo,lit("#fff3b3"),28),m=new T.Object3D();
  dust.frustumCulled=false;g.add(dust);markDynamic(dust);
  animated.push(t=>{
    rig.position.y=84+Math.sin(1.7*t)*4;
    crystal.rotation.y=t*.68;
    orbit.rotation.set(-.85+.16*Math.sin(.6*t),.26*Math.cos(t*.45),t*.38);
    for(let i=0;i<dust.count;i++){
      const f=(t*.2+i*.137)%1,a=i*2.4+t*.19,r=61+(i*37)%93;
      m.position.set(x+Math.cos(a)*r,5+f*69,z+Math.sin(a)*r);
      const k=Math.sin(Math.PI*f)*1.7;m.scale.set(k,k*1.7,k);
      m.updateMatrix();dust.setMatrixAt(i,m.matrix);
    }
    dust.instanceMatrix.needsUpdate=true;
  });
}
