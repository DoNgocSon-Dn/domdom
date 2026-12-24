"use strict";
// Models belong to the room group. Only the simulation sets phase, HP and radius.
function buildArenaProp(T,o,glowSprite){
  const {root,joint,block:b,finish}=voxelFigure(T);
  const iron="#39334c",steel="#727895",gold="#ffbe51",brass="#b76029",black="#1f162c",ivory="#fff3bd";
  const lit=joint(root),motion=joint(root);
  // Batch faceted metal, timber and flame sections by moving part. No geometry
  // or material is allocated when a trap changes phase.
  const sections=new Map(),bright=new Set();
  function band(parent,x,z,y,h,r0,r1,tints,n=16,lean=0){
    if(!sections.has(parent))sections.set(parent,{pos:[],rgb:[]});
    const {pos,rgb}=sections.get(parent),color=new T.Color();
    const base=[],top=[];
    for(let i=0;i<n;i++){
      const a=i*tau/n,s=Math.sin(a),c=Math.cos(a);
      base.push([x+s*r0,y,z+c*r0]);
      top.push([x+s*r1+lean,y+h,z+c*r1]);
    }
    function tri(a,b,c){
      pos.push(...a,...b,...c);
      for(let k=0;k<3;k++)rgb.push(color.r,color.g,color.b);
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      color.set(Array.isArray(tints)?tints[i%tints.length]:tints);
      tri(base[i],base[j],top[i]);
      if(r1)tri(top[i],base[j],top[j]);
      if(i&&i<n-1){
        tri(base[0],base[j],base[i]);
        if(r1)tri(top[0],top[i],top[j]);
      }
    }
  }
  function glow(parent,y,r){
    const s=glowSprite("#ff6219",r);s.position.y=y;parent.add(s);return s;
  }
  let animate;
  if(o.kind==="wall"){
    if(o.h>o.w)root.rotation.y=Math.PI/2;
    // The coping collapses first, then one pier. Keep the whole footing visible
    // until the collision rectangle actually disappears.
    b(root,0,1,0,60,7,14,iron);
    b(root,0,5,0,60,2,15,brass);
    b(root,0,10,0,59,10,13,black);
    for(let row=0;row<2;row++){
      const count=3+row,w=59/count;
      for(let i=0;i<count;i++){
        const x=(i+.5-count/2)*w,y=8+row*5;
        b(root,x,y,0,w-.7,4.6,14,(row+i)%2?"#be5a38":"#973e32");
        b(root,x,y+2,0,w-.7,.9,14.3,"#e89155");
      }
    }
    const caps=[];
    for(let i=-1;i<=1;i++){
      const cap=joint(root,i*19,15.5,0);
      const h=i?12:7;
      b(cap,0,h/2,0,18.3,h,14,"#a34834");
      b(cap,0,h-1,0,18.6,2,15,brass);
      b(cap,0,h+1,0,18.9,2,16,gold);
      b(cap,0,h+3,0,17,2,12,"#e78048");
      // Glazed tiles step up to a dark ridge, with bronze finials.
      for(let j=-1;j<=1;j++)b(cap,j*6,h+4,0,4.4,2.3,13,"#81374a");
      b(cap,0,h+5,0,18,2,4,iron);
      if(i){
        b(root,i*21,9,0,5,15,16,iron);
        b(cap,i*2,6,0,5,13,16,iron);
        for(const s of [-1,1]){
          b(root,i*21,10,s*8,3,3,1.4,gold,.785);
          b(cap,i*2,7,s*8,3,3,1.4,gold,.785);
        }
        band(cap,0,0,h+6,4,3.8,1.5,gold,8);
      }
      const rubble=joint(root,i*19,15.5,0);
      for(let k=-1;k<=1;k++)b(rubble,k*5.7,k*k*1.5,-k,5,4.8,10,k?"#d6764a":"#713342",k*.34);
      for(let k=0;k<3;k++)for(const s of [-1,1])
        b(rubble,k%2,-2-k*3.6,s*7.3,2.3,5,1,black,k%2?.55:-.55);
      caps.push({cap,rubble});
    }
    animate=()=>caps.forEach(({cap,rubble},i)=>{
      cap.visible=o.hp>=(i===1?3:i===0?2:1);
      rubble.visible=!cap.visible;
    });
  }else if(o.kind==="barrel"){
    const oak=["#9c2033","#ec402d","#c42c32","#ff6734"];
    band(root,0,0,-2,12,8.5,10.7,oak,12);
    band(root,0,0,10,13,10.7,8.5,oak,12);
    for(const y of [1,18]){
      band(root,0,0,y,4,10.7,10.7,iron,12);
      band(root,0,0,y+2.6,1.4,11,11,gold,12);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        b(root,Math.sin(a)*10.25,y+1.2,Math.cos(a)*10.25,1.8,1.8,1.8,ivory);
      }
    }
    band(root,0,0,22,1.5,9,8,brass,12);
    for(let i=-2;i<=2;i++)b(root,3*i,23.7,0,2.8,1,2*Math.sqrt(56-9*i*i),i%2?"#a64329":"#d37037");
    for(const s of [-1,1]){
      b(root,0,11.4,s*10.4,9.8,9.8,1.1,gold,.785);
      b(root,0,11.4,s*11,8.3,8.3,1.1,black,.785);
      b(root,0,12.8,s*11.6,2.6,5,1,ivory);b(root,0,8.5,s*11.6,2.3,2.3,1,ivory);
    }
    band(root,0,0,24,2.4,4.6,3.4,iron,8);
    band(root,0,0,26,2,2.9,2.6,gold,8);
    b(root,1,29,0,2.5,5,2.5,"#ffdf90",-.48);
    b(root,4,31,0,5,2.5,2.5,"#dab169",-.08);
    b(root,6,31.2,0,2.5,2.5,2.5,black);
    lit.position.set(6,31.5,0);bright.add(lit);
    for(const a of [0,Math.PI/2])b(lit,0,0,0,2.6,12,2.6,"#fff695",a);
    const fuse=glow(lit,0,58);
    animate=(t,still)=>{
      lit.visible=o.phase==="warn";
      lit.rotation.z=t*7;
      lit.position.x=still?6:1+5*Math.min(1,o.left/.8);
      fuse.material.opacity=still?.68:.72+.23*Math.sin(t*26);
    };
  }else{
    const lava=o.kind==="lava",r=o.r;
    // Recessed bed and chamfered cast-iron foot. The outer lip stays within
    // the simulation radius even when the warning lights are lit.
    band(root,0,0,-3,6,r,r,black);
    band(root,0,0,3,2,r,r-.6,brass);
    band(root,0,0,5,2,r-.6,r-2.2,[iron,steel]);
    band(root,0,0,7,.55,r-4,r-4,black);
    for(let i=0;i<8;i++){
      const a=i*tau/8,x=Math.cos(a)*(r-3.5),z=Math.sin(a)*(r-3.5);
      band(root,x,z,7,1.6,1.9,1.35,gold,6);
    }
    const halo=glow(lit,12,r*3.35);
    const border=new T.Mesh(new T.TorusGeometry(r-1,1,6,32),new T.MeshBasicMaterial({color:"#ff9534"}));
    border.rotation.x=-Math.PI/2;border.position.y=8;lit.add(border);
    motion.position.y=8;
    if(lava){
      const pool=new T.Mesh(new T.CylinderGeometry(r-6,r-6,.8,16),new T.MeshBasicMaterial());
      pool.position.y=7.7;root.add(pool);
      const plumes=[],embers=joint(lit);bright.add(embers);
      for(let i=-2;i<=2;i++){
        const x=i*9.6,d=Math.sqrt((r-5)**2-x*x)*2;
        b(root,x,9,0,3.5,3.2,d,iron);
        b(root,x-.7,10.65,0,1.6,.7,d,"#ca6437");
      }
      // Four independently breathing channels. Lean each flame away from the
      // rising core, with a hot front face and deep red back facets.
      for(const x of [-14.4,-4.8,4.8,14.4]){
        const jet=joint(motion,x,0,0);
        plumes.push(jet);bright.add(jet);
        for(let j=-1;j<=1;j++){
          const z=j*11,h=1.25-.33*Math.abs(j)-Math.abs(x)*.023+.14*Math.sin(x+j),s=Math.sign(x);
          band(jet,0,z,0,13*h,5,3.9,["#ffb320","#eb3518","#ff5516","#ff7917"],5,s*1.8);
          band(jet,s*1.8,z,13*h,10*h,3.9,2.4,["#ffed64","#ff811b","#eb3518"],5,-s*2.8);
          band(jet,-s,z,23*h,11*h,2.4,0,["#ffce32","#ff691d"],5,s*4);
          band(jet,0,z+2.6,0,16*h,3.4,0,"#fff58f",4,s*.9);
          b(embers,x,15+7*Math.sin(x+2*j),z,2.7,3.6,2.7,"#ffdf66",.6);
        }
      }
      animate=(t,still,active,warn)=>{
        pool.material.color.set(active?"#ffca39":warn?"#ff6518":"#bf3020");
        motion.visible=active;
        plumes.forEach((p,i)=>{
          p.scale.y=still?1:.98+.24*Math.sin(t*15+i*1.75);
          p.rotation.z=still?0:.11*Math.sin(t*10+i);
        });
        embers.position.y=active?17:0;
        embers.rotation.y=t*2;
        embers.scale.y=still?1:.94+.24*Math.sin(t*13);
      };
    }else{
      // Nine telescoping spearheads, four facets per blade with cold bevels.
      const blade=["#f3fbff","#afc1dd","#6483a2","#9bbad6"];
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const x=i*11.8,z=j*11.8;
        band(root,x,z,7.5,1.2,5.9,5.4,steel,8);
        band(root,x,z,8.7,.7,4.8,4.8,black,8);
        const h=i||j?1:1.2;
        band(motion,x,z,0,8*h,3,3,iron,8);
        band(motion,x,z,7*h,3*h,3.7,4.5,gold,8);
        band(motion,x,z,10*h,4*h,4.5,5.6,steel,4);
        band(motion,x,z,14*h,16*h,5.6,0,blade,4);
      }
      motion.position.y=9.4;
      animate=(t,still,active,warn)=>{
        const progress=Math.max(0,Math.min(1,1-o.left));
        const rise=Math.min(1,Math.max(0,(.45-o.left)*16));
        motion.scale.y=active?(still?1:.3+.7*(1-(1-rise)**3)):warn?(still?.27:.19+progress*.11):.15;
      };
    }
    const move=animate;
    animate=(t,still)=>{
      const active=o.phase==="hot",warn=o.phase==="warn";
      lit.visible=active||warn;
      border.material.color.set(active?"#fff6a1":"#ff6d21");
      halo.material.opacity=active?.59:still?.4:.33+.16*Math.sin(t*17);
      move(t,still,active,warn);
    };
  }
  finish();
  const metal=new T.MeshLambertMaterial({vertexColors:true,emissive:"#201627"});
  const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  for(const [parent,{pos,rgb}] of sections){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    const m=new T.Mesh(geometry,bright.has(parent)?light:metal);
    m.castShadow=m.receiveShadow=!bright.has(parent);parent.add(m);
  }
  sections.clear();
  for(const parent of bright)for(const mesh of parent.children)if(mesh.isMesh){
    mesh.material=light;mesh.castShadow=false;
  }
  root.tick=(t,still)=>{root.visible=!!o.hp;if(root.visible)animate(still?0:t,still)};
  return root;
}

function buildChamberStation(T,kind,glowSprite){
  const {root,joint,block:b,finish}=voxelFigure(T);
  const gold="#f8b956",jade="#38b6ad",red="#be3033",blue="#384266",dark="#201d37",white="#fff3c3";
  const token=joint(root,0,36,0),lights=[];
  const shop=kind==="shop"||kind==="vendor";
  const color=({spring:"#62ecff",forge:"#ff7a34",nest:"#ceff43",altar:"#ff5189",clock:"#66ffdb",trial:"#ff7258",gate:"#a47dff",secret:"#d4a1ff",event:"#cd66ff"})[kind]||gold;
  const tint=glowSprite(color,85);tint.position.y=37;tint.material.opacity=.38;root.add(tint);
  b(root,0,1,0,74,9,40,dark);
  b(root,0,6,0,69,3,35,gold);b(root,0,10,0,61,6,31,blue);
  if(shop){
    for(const s of [-1,1]){
      b(root,s*28,32,-9,6,57,6,red);
      b(root,s*28,49,-9,8,6,8,gold);
      for(let k=0;k<5;k++)b(root,s*(36+3*k),55+k*k*.8,-6,4,5,27-4*k,gold);
      lights.push(silkLantern(T,root,s*40,55,6,.72,"#ff5032",glowSprite));
    }
    for(let i=0;i<4;i++){
      b(root,0,55+i*5,-6,79-i*9,6,37-i*9,i%2?"#923337":"#da532c");
      b(root,0,54+i*5,13-4.5*i,80-i*9,2,2,gold);
    }
    b(root,0,16,9,63,13,20,"#90412b");b(root,0,23,9,67,3,22,gold);
    for(let i=-2;i<=2;i++){
      b(root,i*11,29,9,8,9,8,[jade,red,white,red,jade][i+2]);
      b(root,i*11,35,9,5,3,5,gold);
    }
    token.visible=false;
  }else if(kind==="crack"){
    token.visible=false;
    for(let i=-4;i<=4;i++)b(root,i*6,13.7,Math.sin(i*3.7)*4,8,1.7,4,dark,.13);
  }else{
    for(const s of [-1,1]){
      b(root,33*s,17,-6,10,28,12,blue);b(root,33*s,31,-6,13,4,14,gold);
      b(root,33*s,39,-6,7,11,7,color,.35);b(root,33*s,46,-6,4,6,4,white);
    }
    b(root,0,14,0,44,3,27,color);
    if(kind==="forge"){
      b(token,0,-10,0,29,5,17,gold);b(token,0,-2,0,13,14,14,blue);
      b(token,0,7,0,35,9,21,"#677a92");b(token,0,12,0,37,3,21,white);
      for(let i=1;i<=4;i++)b(token,-17-i*3,10,0,4,9-i*2,18-3*i,gold);
    }else if(kind==="toss"){
      b(token,0,0,0,27,27,27,white);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(Math.abs(i)===Math.abs(j))b(token,i*8,j*8,13.6,4,4,1,red);
      b(token,0,13.6,0,7,1,7,red);
      for(const s of [-1,1])b(token,13.6,s*7,s*7,1,5,5,red);
    }else if(kind==="clock"){
      for(const s of [-1,1]){
        b(token,0,16*s,0,29,4,18,gold);
        for(let i=0;i<5;i++)b(token,0,s*i*3,0,4+4*i,3,6+2*i,i===4?white:jade);
        b(token,s*12,0,0,2,32,3,blue);
      }
    }else if(kind==="altar"){
      for(let i=0;i<6;i++)b(token,0,-12+i*4,0,5+i*5,4.1,6+2*i,"#ff3060");
      for(const s of [-1,1])b(token,s*9,11,0,12,7,13,color);
      b(token,-9,9,7,4,4,2,white);
    }else if(kind==="trial"){
      for(const s of [-1,1]){
        const blade=joint(token,s*3,0,0);blade.rotation.z=s*.72;
        b(blade,0,4,s*3,6,34,5,white);b(blade,0,-10,s*3,16,4,6,gold);
        b(blade,0,-17,s*3,5,10,5,red);
      }
    }else if(kind==="secret"){
      b(token,0,0,0,32,27,19,"#9b5838");
      for(const s of [-1,1])b(token,11*s,0,0,4,30,21,gold);
      b(token,0,0,10,10,11,3,color);b(token,0,0,12,3,6,1,dark);
    }else if(kind==="nest"){
      b(token,0,0,0,10,20,11,dark);b(token,0,-6,0,12,11,13,color);
      for(const s of [-1,1])b(token,s*11,5,0,9,22,5,white,s*-.81);
    }else{
      for(let i=-4;i<=4;i++){
        const w=24-5*Math.abs(i);
        b(token,0,i*4,0,w,4.1,w,i<0?"#7858b8":color);
      }
      b(token,0,0,13,3,18,2,white);b(token,0,0,13,12,3,2,white);
      if(kind==="gate")for(let i=0;i<24;i++)b(token,20*Math.cos(i*tau/24),23*Math.sin(i*tau/24),0,5,6,4,gold,i*tau/24);
    }
  }
  finish();
  root.tick=t=>{
    token.rotation.set(-.55,.46*Math.sin(t*1.35),kind==="toss"?.26:0);
    token.position.y=39+3*Math.sin(t*2.3);
    lights.forEach((l,i)=>l.rotation.z=.12*Math.sin(2*t+i));
  };
  return root;
}

// The arena may not exist until the room transition finishes.
function syncChamberProps(T,r,c,heightAt,glowSprite){
  if(!r.obstacles&&c.arena){
    r.obstacles=c.arena.map(o=>{
      const m=buildArenaProp(T,o,glowSprite);m.position.set(o.x,heightAt(o.x,o.y),o.y);
      r.g.add(m);return m;
    });
  }
  for(const m of r.obstacles||[])m.tick(time,arena.reduced);
  const kind=dungeonStation()&&(c.special||c.id!==floor.exit)&&
    (c.special==="secret"&&!c.revealed?"crack":c.special||c.type);
  if(r.station)r.station.visible=false;
  if(!kind)return;
  if(!r.stations)r.stations=new Map();
  if(!r.stations.has(kind)){
    const m=buildChamberStation(T,kind,glowSprite),x=C.width/2;
    m.position.set(x,heightAt(x,midY),midY);r.stations.set(kind,m);r.g.add(m);
  }
  r.station=r.stations.get(kind);r.station.visible=true;r.station.tick(arena.reduced?0:time);
}

