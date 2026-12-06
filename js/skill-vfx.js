"use strict";

// Positions and lifetimes come from the simulation. All dimensions below are world units.
window.createSkillVfx = function createSkillVfx({T, scene, heightAt = () => 0}) {
  const kinds = ["flash", "ice", "wind", "shield", "mech", "stealth", "rain", "summon", "poison", "moon"];
  const colors = ["#ffbf41","#75e3ff","#69edba","#ff873f","#64cafa","#bd8aef","#b1e76a","#77ebd9","#b6e44f","#ff647e"];
  const textures = {};
  const atlas = new Image();
  const plane = new T.PlaneGeometry(1,1);
  const seen = new WeakSet(), active = [], live = new Map();
  const tau = Math.PI * 2;
  let originX = 0, originZ = 0, previous = 0;

  function texture(canvas) {
    const map = new T.CanvasTexture(canvas);
    map.magFilter = map.minFilter = T.NearestFilter;
    map.generateMipmaps = false;
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }

  // A dark outside edge and bright inner edge remain readable on both snow and castle stone.
  kinds.forEach((kind,i) => {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=96;
    const g=canvas.getContext("2d");
    for (const [ink,width] of [["#241d32",6],[colors[i],3],["#fff1dc",1]]) {
      g.strokeStyle=ink;g.lineWidth=width;
      for(let k=0;k<8;k++){
        g.beginPath();g.arc(48,48,44,k*tau/8+.045,(k+1)*tau/8-.045);g.stroke();
      }
    }
    const ring=texture(canvas);
    const cell=document.createElement("canvas");cell.width=cell.height=24;
    const c=cell.getContext("2d");
    c.fillStyle=colors[i];c.fillRect(9,3,6,18);c.fillRect(5,9,14,6);
    textures[kind]={ring,cell,mark:texture(cell)};
  });
  atlas.onload=()=>{
    if(atlas.naturalWidth!==240 || atlas.naturalHeight!==24) return;
    kinds.forEach((kind,i)=>{
      const {cell,mark}=textures[kind], g=cell.getContext("2d");
      g.clearRect(0,0,24,24);g.drawImage(atlas,i*24,0,24,24,0,0,24,24);mark.needsUpdate=true;
    });
  };
  atlas.src="assets/pixel/skill-signatures.png";


  function strokeTexture(draw) {
    const canvas=document.createElement("canvas");canvas.width=canvas.height=48;
    draw(canvas.getContext("2d"));return texture(canvas);
  }
  function shape(g,points,fill) {
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.fillStyle=fill;g.fill();
  }
  // These strokes show direction and impact at distances where small emblem detail disappears.
  const sweep=strokeTexture(g=>{
    shape(g,[[1,37],[12,34],[25,26],[34,16],[36,6],[34,1],[43,8],[46,15],[41,23],[29,32],[12,38]],"#163833");
    shape(g,[[3,36],[14,33],[27,25],[36,14],[36,4],[43,10],[43,16],[37,24],[26,31],[12,36]],"#66e6c2");
    shape(g,[[14,33],[29,24],[38,14],[38,7],[41,12],[40,17],[33,24]],"#e7fff3");
  });
  const shard=strokeTexture(g=>{
    shape(g,[[12,40],[16,20],[31,1],[33,24],[27,39],[18,46]],"#214469");
    shape(g,[[15,39],[19,20],[30,5],[27,28],[19,43]],"#a9f4ff");
    shape(g,[[19,43],[27,28],[31,10],[30,25],[25,38]],"#428dcc");
    shape(g,[[18,32],[20,20],[29,8],[23,23]],"#fffafa");
  });
  const ray=strokeTexture(g=>{
    shape(g,[[22,47],[19,22],[20,10],[24,0],[28,12],[28,23]],"#8b5424");
    shape(g,[[23,43],[21,20],[24,3],[26,12],[25,24]],"#ffd34c");
    shape(g,[[23,25],[23,12],[24,6],[25,12]],"#fff7d2");
  });
  const arrow=strokeTexture(g=>{
    shape(g,[[12,1],[19,4],[24,11],[23,15],[31,32],[35,29],[33,47],[20,37],[26,35],[17,17],[13,15]],"#184333");
    shape(g,[[14,4],[19,8],[22,12],[21,17],[30,35],[33,33],[32,43],[23,37],[28,36],[18,16],[15,13]],"#a1e95f");
    shape(g,[[19,10],[21,13],[21,16],[30,36],[31,38],[29,37]],"#ffffc9");
  });
  const cloud=strokeTexture(g=>{
    for(const [x,y,r] of [[12,27,9],[20,22,12],[32,20,10],[37,29,8],[25,32,11]]){
      g.fillStyle="#365444";g.beginPath();g.arc(x,y+2,r,0,tau);g.fill();
      g.fillStyle="#8fbc70";g.beginPath();g.arc(x,y,r-1,0,tau);g.fill();
    }
    for(const [x,y] of [[13,24],[29,16],[34,28]]){g.fillStyle="#c9e399";g.fillRect(x,y,4,2)}
  });
  const bloodSweep=strokeTexture(g=>{
    g.save();g.translate(1,-1);g.drawImage(sweep.image,0,0);g.restore();
    g.globalCompositeOperation="source-atop";g.fillStyle="#f05174";g.fillRect(0,0,48,48);
    shape(g,[[6,35],[22,28],[34,18],[39,9],[39,16],[30,25],[17,32]],"#ffd5b3");
  });

  function node(kind,ground=false) {
    const opts={map:ground?textures[kind].ring:textures[kind].mark,transparent:true,depthWrite:false,toneMapped:false,fog:false};
    let mesh;
    if(ground){
      mesh=new T.Mesh(plane,new T.MeshBasicMaterial({...opts,side:T.DoubleSide}));
      mesh.rotation.x=-Math.PI/2;
    }else mesh=new T.Sprite(new T.SpriteMaterial(opts));
    mesh.name="skill-"+kind+(ground?"-range":"-mark");
    mesh.renderOrder=ground?1:3;
    scene.add(mesh);
    return mesh;
  }
  function retire(mesh) { scene.remove(mesh);mesh.material.dispose(); }
  function place(mesh,x,y,z,size,opacity=1) {
    mesh.position.set(originX+x,heightAt(x,z)+y,originZ+z);
    mesh.scale.set(size,size,1);
    mesh.material.opacity=opacity;
  }
  function burst(kind,count,life,now,sample,ground=false){
    for(let i=0;i<count;i++){
      const mesh=node(kind,ground);
      active.push({mesh,at:now,life,sample,index:i});
    }
  }
  const fadeEnd = a => Math.min(1,(1-a)*4);
  function impact(kind,x,z,r,life,now) {
    burst(kind,1,life,now,(mesh,a)=>{
      const grow=Math.min(1,a*3.5);
      place(mesh,x,6,z,2*r*(.52+.48*grow)*96/88,fadeEnd(a)*.95);
    },true);
  }

  function cast(fx,now){
    const {kind,x,y:z,r}=fx;
    if(kind==="flash" || kind==="ice" || kind==="cloneboom"){
      const art=kind==="cloneboom"?"stealth":kind, ice=kind==="ice";
      const count=kind==="cloneboom"?6:3, life=ice?1.15:.82;
      impact(art,x,z,r,life,now);
      if(kind!=="cloneboom")burst(art,ice?9:8,life,now,(m,a,i)=>{
        const angle=i*tau/(ice?9:8), travel=Math.min(1,a*3);
        const d=r*(ice?(.44+.35*(i%2)):.78*travel);
        const size=ice?(50+20*(i%2))*Math.min(1,.15+a*6):65+28*travel;
        m.material.map=ice?shard:ray;
        place(m,x+d*Math.cos(angle),ice?size*.38:12,z+d*Math.sin(angle),size,fadeEnd(a));
        m.material.rotation=ice?.25*Math.sin(angle):-(angle+Math.PI/2);
      });
      burst(art,count,life,now,(m,a,i)=>{
        const angle=i*tau/count+.22, k=Math.min(1,a*(ice?3.4:2.45));
        const d=r*(ice?.72:.93)*(1-Math.pow(1-k,2));
        const rise=ice?14+24*Math.sin(Math.PI*k/2):18+21*Math.sin(Math.PI*k);
        place(m,x+Math.cos(angle)*d,rise,z+Math.sin(angle)*d,ice?38:34,fadeEnd(a));
        if(!ice)m.material.rotation=-angle;
      });
    }else if(kind==="wind"){
      const dx=fx.x2-x,dz=fx.y2-z,angle=Math.atan2(dz,dx);
      burst(kind,3,.62,now,(m,a,i)=>{
        const k=Math.min(1,a*2.9+i*.13), spread=Math.sin(a*Math.PI)*10*(i-1);
        m.material.map=sweep;
        place(m,x+dx*k-Math.sin(angle)*spread,22+i*3,z+dz*k+Math.cos(angle)*spread,84+i*12,fadeEnd(a));
        m.material.rotation=-angle-a*.5;
      });
      burst(kind,3,.64,now,(m,a,i)=>{
        const k=Math.min(1,a*2.2)*(i+.8)/4;
        place(m,x+dx*k,18+i*2,z+dz*k,36+i*3,fadeEnd(a));
        m.material.rotation=-angle;
      });
    }else if(kind==="stealth"){
      burst(kind,4,.65,now,(m,a,i)=>{
        const angle=i*tau/4+a*1.35,d=22+a*43;
        place(m,x+Math.cos(angle)*d,30+a*13,z+Math.sin(angle)*d,35-a*7,fadeEnd(a));
        m.material.rotation=-a*3;
      });
    }else if(kind==="rain"){
      impact(kind,fx.x2,fx.y2,r,.48,now);
    }else if(kind==="summon"){
      for(let i=0;i<3;i++){
        const angle=i*tau/3;
        impact(kind,x+30*Math.cos(angle),z+30*Math.sin(angle),19,.68,now);
      }
    }else if(kind==="poison"){
      burst(kind,3,.74,now,(m,a,i)=>{
        const angle=tau*i/3+.25, d=16+Math.sin(a*Math.PI/2)*r;
        place(m,x+Math.cos(angle)*d,18+40*Math.sin(Math.PI*a),z+Math.sin(angle)*d,38,fadeEnd(a));
      });
    }
  }

  // Keep duration effects attached to their real owner even as they move through the room.
  function follow(owner,kind,count,update,ground=false){
    let nodes=live.get(owner);
    if(!nodes){nodes=Array.from({length:count},()=>node(kind,ground));live.set(owner,nodes)}
    retained.add(owner);
    nodes.forEach(update);
  }
  const retained=new Set();
  return {update(ox,oz,hx,hz,now,p,zones,events,minions=[],clone=null){
    if(ox!==originX || oz!==originZ || now<previous){
      for(const it of active)retire(it.mesh);
      active.length=0;
    }
    originX=ox;originZ=oz;previous=now;
    for(const fx of events)if(!seen.has(fx)){
      seen.add(fx);cast(fx,now);
    }
    for(let i=active.length-1;i>=0;i--){
      const it=active[i],a=(now-it.at)/it.life;
      if(a>=1||a<0){retire(it.mesh);active.splice(i,1)}
      else it.sample(it.mesh,a,it.index);
    }
    retained.clear();
    for(const zone of zones){
      const {x,y:z,r,kind}=zone;
      if(kind!=="rain" && kind!=="poison")continue;
      follow(zone,kind,1,m=>place(m,x,5,z,2*r*96/88,.85),true);
      const n=kind==="rain"?4:2;
      // A separate key keeps the outlines and airborne marks on distinct materials.
      follow(live.get(zone),kind,n,(m,i)=>{
        const period=kind==="rain"?2.7:.9,cycle=now*period+i/n;
        const a=cycle%1,angle=i*2.4+Math.floor(cycle)*1.85+x;
        const dx=Math.cos(angle)*r*.58,dz=Math.sin(angle)*r*.58;
        if(kind==="rain"){
          place(m,x+dx-25*(1-a),12+104*(1-a),z+dz,38,1);
          if(i!==0)m.material.map=arrow;
          m.material.rotation=i===0?.3:0;
        }else{
          if(i===0){
            m.material.map=cloud;
            place(m,x+dx*.22,12+9*a,z+dz*.22,r*1.35,.44+.14*Math.sin(a*Math.PI));
          }else place(m,x+dx*.7,10+24*a,z+dz*.7,28+12*a,.9-.35*a);
          m.material.rotation=Math.sin(cycle)*.13;
        }
      });
    }
    const x=hx-ox,z=hz-oz;
    if(p.shieldT>0)follow("shield","shield",3,(m,i)=>{
      const a=now*1.55+i*tau/3;
      place(m,x+42*Math.cos(a),27,z+42*Math.sin(a),40);
    });
    if(p.mechT>0)follow("mech","mech",2,(m,i)=>{
      const side=i?1:-1;
      place(m,x+side*34,33+5*Math.sin(now*5),z,42,.95);
      m.material.rotation=side*now*1.4;
    });
    if(p.moonT>0)follow("moon","moon",2,(m,i)=>{
      const a=now*3.9+i*Math.PI;
      if(i===1)m.material.map=bloodSweep;
      place(m,x+60*Math.cos(a),20,z+60*Math.sin(a),i===1?83:46);
      m.material.rotation=-a;
    });
    if(clone)follow(clone,"stealth",1,m=>{
      place(m,clone.x,70+3*Math.sin(now*5),clone.y,32,.95);
    });
    for(const spirit of minions)follow(spirit,"summon",1,m=>{
      const striking=now-(spirit.swingAt??-2)<.18;
      place(m,spirit.x,26+4*Math.sin(now*4+spirit.x*.03),spirit.y,striking?45:36);
    });
    for(const [key,nodes] of live)if(!retained.has(key)){
      nodes.forEach(retire);live.delete(key);
    }
  }};
};
