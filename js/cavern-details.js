"use strict";

// Dùng đỉnh thật của khối đá, giữ trống lối đi và các vị trí có tinh thể, dây leo.
function decorateOldCavern(n,{T,g,glowSprite}){
  const theme=roomBiome(n)+(floor.indoor?4:0),seed=floor.seed+n*53;
  const rocks=g.children.filter(m=>m.userData.pillar&&!m.userData.crowned);
  const anchors=[];
  for(const [x,z,w,d] of roomData(n).pillars){
    const available=rocks.filter(m=>m.position.x>x&&m.position.x<x+w&&m.position.z>z&&m.position.z<z+d);
    // Đặt về nửa trước của tảng đá để không che nhân vật đi sau lưng nó.
    const score=m=>Math.abs(m.position.x-x-w*.5)+Math.abs(m.position.z-z-d*.7);
    if(available.length)anchors.push(available.sort((a,b)=>score(a)-score(b))[0]);
  }
  if(!anchors.length)return;
  const turn=Math.PI*2,cream="#fff5cc",gold="#ffba41",bronze="#a3542b",night="#24213e";
  const solid=[],light=[],motion=[];
  // Khớp chỉ dùng để tính ma trận. Cả phòng dùng hai lưới kể cả phần chuyển động.
  const joint=(base,x,y,z,rx=0,ry=0,rz=0,animate)=>{
    const obj=new T.Object3D();
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);
    obj.updateMatrix();obj.matrix.premultiply(base);
    if(animate)motion.push(t=>{
      animate(obj,t);
      obj.updateMatrix();obj.matrix.premultiply(base);
    });
    return {matrix:obj.matrix,moving:!!animate};
  };
  function box(parent,x,y,z,w,h,d,rgb,rx=0,ry=0,rz=0,lit=false){
    const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));
    local.scale(new T.Vector3(w,h,d));local.setPosition(x,y,z);
    (lit?light:solid).push({parent,local,rgb});
  }
  const lamp=(parent,x,y,z,w,h,d,c,rx,ry,rz)=>box(parent,x,y,z,w,h,d,c,rx,ry,rz,true);
  function pumpkin(base,phase){
    // Bí ngô có múi, cuống nghiêng, lá và dây leo rủ xuống mặt đá.
    for(let i=0;i<8;i++){
      const a=i*turn/8,x=Math.sin(a),z=Math.cos(a);
      box(base,x*11,9,z*11,10,15,9,i%2?"#eb6414":"#ff8a1f",0,a);
      box(base,x*8,17,z*8,9,5,10,i%2?"#ff9d2c":"#ffc33b",0,a);
      box(base,x*8,1,z*8,9,6,11,"#c54915",0,a);
    }
    box(base,0,16,0,13,6,12,"#e96e15");
    box(base,-1,22,0,6,11,6,"#67532b",0,0,.36);
    const leaf=joint(base.matrix,-2,23,0,0,0,0,(o,t)=>o.rotation.z=.18*Math.sin(t*2+phase));
    box(leaf,7,1,1,14,4,9,"#7aad37",.26,.48,.2);
    box(leaf,13,2,-1,6,4,5,"#b4d945",.28,.4);
    for(let i=0;i<8;i++){
      const x=12+i*1.45,z=6+i*1.8;
      box(base,x,6-3*i,z,4,5,4,"#53833a");
      if(i%3===1)box(base,x+3,6-3*i,z,8,3,7,"#a9c73d",.15,.32,-.4);
    }
    for(const s of [-1,1])lamp(base,6*s,12,14,6,4,4,"#ffe77a",0,.4*s,.36*s);
    lamp(base,0,6,15.7,7,2,2,"#ffde50");
  }
  function snowHare(base,phase){
    box(base,0,3,0,25,11,19,"#90c4e4");
    box(base,0,5,0,21,12,21,"#f7ffff");
    box(base,0,11,0,24,6,22,"#c02d40");
    box(base,9,6,10,6,15,4,"#ff4145",0,0,.22);
    const head=joint(base.matrix,0,19,0,-.48);
    box(head,0,0,0,24,15,19,"#f6ffff");
    box(head,0,0,0,19,19,20,"#f6ffff");
    lamp(head,0,-2,10.3,3,2,2,"#ff827b");
    for(const s of [-1,1]){
      const ear=joint(head.matrix,s*6,7,0,0,0,0,(o,t)=>{
        const u=(t+phase)%4;
        o.rotation.z=-s*(.28+(u<.36?Math.sin(turn*u/.36)*.18:0));
      });
      box(ear,0,8,0,7,17,6,"#ebfcff");
      box(ear,0,8,3,4,12,2,"#ffa6b0");
      box(head,s*6,1,10,3,5,2,night);
      box(head,s*9,-2,10,3,2,2,"#ffb2a5");
      box(base,s*10,1,9,9,6,10,"#ffffff");
    }
  }
  function moth(base,phase){
    const body=joint(base.matrix,0,12,0,-.87);
    box(body,0,0,0,6,25,7,night);
    lamp(body,0,1,3.7,3,13,2,"#fff2a0");
    for(const s of [-1,1]){
      box(body,s*4,14,0,2,11,2,gold,0,0,-s*.54);
      lamp(body,s*7,19,0,3,3,3,cream);
      const wing=joint(body.matrix,2*s,0,0,0,0,0,(o,t)=>o.rotation.y=-s*(.4+.35*Math.sin(t*2.8+phase)));
      box(wing,12*s,6,0,22,16,5,"#512684",0,0,s*.42);
      box(wing,10*s,-8,0,15,14,5,"#6a389c",0,0,s*-.53);
      lamp(wing,12*s,6,2,17,11,3,"#cf76ff",0,0,s*.42);
      lamp(wing,10*s,-8,2,10,9,3,"#ff93df",0,0,s*-.53);
      box(wing,14*s,7,3.7,7,7,2,night,0,0,.78);
      lamp(wing,14*s,7,4.7,4,4,2,"#fff39a",0,0,.78);
    }
  }
  function lotus(base){
    for(let j=0;j<8;j++){
      const a=j*turn/8,petal=joint(base.matrix,0,0,0,0,a);
      box(petal,0,0,9,13,5,23,j%2?"#289164":"#157252",-.11);
      box(petal,0,7,10,9,16,6,"#dc438d",.9);
      box(petal,0,12,15,6,6,5,"#ff87c0",.9);
      box(petal,0,12,7,7,15,5,"#ff90bd",.45);
      lamp(petal,0,19,10,4,4,4,"#ffe0e6",.45);
    }
    lamp(base,0,16,0,10,7,10,"#ffe675");
    lamp(base,0,20,0,6,4,6,cream);
  }
  function sword(base){
    const blade=joint(base.matrix,0,0,0,-.17,0,-.41);
    box(blade,0,9,0,10,31,6,"#594258");
    lamp(blade,0,9,3,6,31,2,"#ff4a1f");
    lamp(blade,0,9,4,2,30,1,"#ffe781");
    box(blade,0,24,0,28,6,9,bronze);
    box(blade,0,26,0,29,3,10,gold);
    box(blade,0,26,4,10,10,5,"#7c2026",0,0,.78);
    lamp(blade,0,26,7,6,6,2,"#ff9e26",0,0,.78);
    box(blade,0,35,0,6,14,6,"#482443");
    for(const y of [32,37,42])box(blade,0,y,0,7,2,7,bronze);
    box(blade,0,44,0,9,5,9,gold);
    for(const s of [-1,1])box(blade,s*14,22,0,5,11,7,gold,0,0,-s*.36);
  }
  function shield(base){
    const crest=joint(base.matrix,0,14,0,-.55);
    for(const s of [-1,1]){
      const spear=joint(crest.matrix,0,0,-4,0,0,s*.72);
      box(spear,0,0,0,4,59,4,bronze);
      box(spear,0,26,0,7,11,6,"#80d5fa");
      box(spear,0,33,0,4,5,4,"#d1fbff");
    }
    for(let i=0;i<4;i++){
      const w=32-i*8;
      box(crest,0,7-7*i,0,w,i?8:18,10,"#c4f6ff");
      box(crest,0,6-7*i,5,w-5,i?7:11,4,"#226296");
    }
    for(let i=0;i<3;i++)lamp(crest,0,3,7+i*.3,2.6,21,2,"#85f3ff",0,0,i*Math.PI/3);
    lamp(crest,0,3,9,5,5,3,cream,0,0,.78);
  }
  function orrery(base,phase){
    box(base,0,1,0,24,6,21,bronze);
    box(base,0,4,0,19,3,18,gold);
    const axis=joint(base.matrix,0,19,0,-.48,0,.42);
    for(let j=0;j<16;j++){
      const a=j*turn/16;
      box(axis,Math.sin(a)*19,Math.cos(a)*19,0,8,3,4,gold,0,0,-a);
    }
    const orbit=joint(axis.matrix,0,0,0,0,0,0,(o,t)=>o.rotation.y=t*.87+phase);
    for(let j=0;j<12;j++){
      const a=j*turn/12;
      lamp(orbit,Math.sin(a)*15,0,Math.cos(a)*15,8,2,2,"#c0b6ff",0,a);
    }
    lamp(orbit,0,0,15,6,6,6,cream,0,0,.76);
    lamp(orbit,0,0,0,12,12,12,"#d974ff",.68,0,.78);
    lamp(orbit,0,0,0,6,17,6,"#ffe1ff");
  }
  function frog(base,phase){
    // Tượng cóc phủ rêu có mắt ngọc chớp chậm.
    const face=joint(base.matrix,0,12,0,-.51);
    box(base,0,3,0,29,12,23,"#446f54");
    box(face,0,0,0,31,16,22,"#76a351");
    box(face,0,-5,9,24,9,8,"#cade7e");
    box(face,0,-2,13,17,2,2,"#314734");
    for(const s of [-1,1]){
      box(face,s*10,9,0,12,12,14,"#87b254");
      box(face,s*10,10,6,10,10,5,"#1b413c");
      const eye=joint(face.matrix,s*10,10,9,0,0,0,(o,t)=>{
        const u=(t+phase)%5;
        o.scale.y=u<.25?1-.93*Math.sin(u*Math.PI/.25):1;
      });
      lamp(eye,0,0,0,7,6,3,"#78ffd0");
      box(base,15*s,3,8,11,12,16,"#639245");
      for(let i=0;i<3;i++)box(base,(9+i*4)*s,1,16,3,6,8,"#abc554");
    }
    box(face,0,9,0,7,3,8,"#37bbaa",0,.78);
    lamp(face,0,11,0,4,4,4,cream,0,.78);
  }
  const build=[null,pumpkin,snowHare,moth,lotus,sword,shield,orrery,frog][theme];
  const hue=[null,"#ffae36",null,"#e05aff","#ff82ac","#ff6021","#6cefff","#bb6dff","#77ffc0"][theme];
  const count=Math.min(3,anchors.length);
  for(let i=0;i<count;i++){
    const rock=anchors[(i+seed)%anchors.length],{x,z}=rock.position;
    if(!rock.geometry.boundingBox)rock.geometry.computeBoundingBox();
    const y=rock.position.y+rock.scale.y*rock.geometry.boundingBox.max.y-3;
    const phase=caveHash(seed,i,53)*turn;
    const base=joint(new T.Matrix4(),x,y,z,0,.35*Math.sin(phase),0);
    const scale=(z>320?.82:.96)+.08*Math.cos(phase);
    base.matrix.scale(new T.Vector3(scale,scale,scale));
    build(base,phase);
    if(hue){
      const glow=glowSprite(hue,70*scale);
      glow.position.set(x,y+15*scale,z+4);glow.material.opacity=.22;g.add(glow);
      motion.push(t=>glow.material.opacity=.22+.045*Math.sin(t*2+phase));
    }
  }
  const matrix=new T.Matrix4(),color=new T.Color();
  for(const list of [solid,light]){
    if(!list.length)continue;
    const lit=list===light;
    const mat=lit?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshLambertMaterial({emissive:"#201626"});
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length);
    mesh.name="cavern-detail-"+theme+(lit?"-light":"");
    mesh.castShadow=mesh.receiveShadow=!lit;
    const animated=[];
    list.forEach(({parent,local,rgb},i)=>{
      mesh.setMatrixAt(i,matrix.multiplyMatrices(parent.matrix,local));
      mesh.setColorAt(i,color.set(rgb));
      if(parent.moving)animated.push(i);
    });
    if(animated.length){
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.computeBoundingSphere();mesh.boundingSphere.radius+=30;
      motion.push(()=>{
        for(const i of animated){
          const {parent,local}=list[i];
          mesh.setMatrixAt(i,matrix.multiplyMatrices(parent.matrix,local));
        }
        mesh.instanceMatrix.needsUpdate=true;
      });
    }
    g.add(mesh);
  }
  return t=>{if(!arena.reduced)for(const update of motion)update(t)};
}
