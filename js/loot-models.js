"use strict";
// Tọa độ cục bộ Y lên, mặt chính +Z. Cùng bộ khối dùng cho cảnh xem mẫu Blender.
function lootSculpt(id){
  const parts=[],gold="#ffbd46",bronze="#a75624",ivory="#fffbd2",ink="#242039",aqua="#89fff5";
  const box=(c,x,y,z,w,h,d,roll=0,kind="box")=>parts.push([c,x,y,z,w,h,d,roll,kind]);
  const drum=(c,y,w,h)=>box(c,0,y,0,w,h,w,0,"drum");
  const gem=(c,x,y,z,r)=>box(c,x,y,z,r,r*1.25,r,0,"gem");
  const sides=[-1,1],item=relics.find(i=>i.id===id);
  const color=item?.color||["#ffe259","#87ffeb","#60c8ff","#ff4363","#ffba31","#de89ff"][+id.slice(-1)]||gold;
  const shade=item?.shade||ink;
  function seal(y,z,size){
    relicMarks[id].split("/").forEach((row,i)=>[...row].forEach((k,j)=>{
      if(k!==".")box(({a:color,s:shade,w:ivory,g:gold})[k],(j-4)*size,y+(4-i)*size,z,size,size,.55);
    }));
  }
  function bug(x,y,s){
    box(ink,x,y+1.4*s,0,3*s,2.6*s,2.6*s);
    for(const k of sides){
      box(aqua,x+k*2.7*s,y+1.4*s,-.4*s,4*s,1.8*s,1.3*s,k*.53);
      box(ivory,x+k*.72*s,y+1.6*s,1.33*s,.48*s,.7*s,.33*s);
      box(gold,x+k*s,y+3*s,0,.45*s,1.6*s,.45*s,-k*.45);
    }
    gem(gold,x,y-1.3*s,0,4.4*s);gem(ivory,x,y-1.3*s,1.4*s,2*s);
  }
  function heart(c){
    [2,4,6,8,10,10,10].forEach((w,i)=>box(c,0,i-3,0,w,1,4));
    for(const k of sides)box(c,k*2.5,4,0,3,1,4);
    box(ivory,-2.5,2,2,1.7,1,.4);box(ivory,-3,1,2,.7,1,.4);
  }
  switch(id){
    case "base":
      drum(ink,.55,17,1.1);drum(gold,1.3,16,.45);drum("#514568",2,15,1.15);
      drum("#273452",2.7,13,.4);drum(aqua,2.95,11,.21);drum(ink,3.1,10,.22);
      for(const k of sides)for(const l of sides)gem(gold,k*5,2.7,l*5,1.5);
      break;
    case "coin":
      box(bronze,0,0,0,11,11,2.6,0,"coin");
      for(const k of sides){
        box(gold,0,0,k*1.35,10.7,10.7,.65,0,"coin");
        box("#e08917",0,0,k*1.72,7.8,7.8,.4,0,"coin");
        box(ivory,0,0,k*2,2,5,.55);box(gold,0,0,k*2,5,1.6,.5);
      }break;
    case "mana":
      drum("#2752ba",-4,6,1);drum("#288df6",-1.8,9,3.5);drum("#48e3ff",.5,9,1.2);
      drum("#bdfaff",1.6,7,1);drum(aqua,2.8,4,2);drum(gold,3.9,5,.8);drum(bronze,5,3,1.5);
      box(ivory,-1.6,0,4.05,1,2.6,.7);gem(ivory,1,-1.5,4.3,1.5);break;
    case "perk0":bug(-3.3,1,.77);bug(3.3,-1,.77);break;
    case "perk1":bug(0,.6,1.2);for(const k of sides)box(aqua,4*k,-2,0,3,.65,.8,k*.75);break;
    case "perk2":
      for(let i=0;i<5;i++){
        const w=Math.min(10,2+i*2);
        box(gold,0,-4+i*2,0,w,2,3);
        box("#285cb1",0,-3.6+i*2,1.6,w-1,.2+1.5,1);
      }
      gem(aqua,0,.6,2.3,4);break;
    case "perk3":heart(color);break;
    case "perk4":
      box(gold,-1,2,0,3,7,3,-.6);box(ivory,0,0,.1,6,1.8,3.2);box(gold,1,-2,0,3,7,3,-.6);
      for(let i=0;i<3;i++)box(ivory,-5-i*.6,2-i*1.6,0,2,.7,1);break;
    case "perk5":
      for(const k of sides){box(color,1,k*2,0,7,2,2,-k*.77);box(gold,-4,k*1.3,0,4,1.3,2,-k*.7)}
      box(ivory,-.6,0,0,10,1.4,1.6);gem(color,4,0,0,3);break;
    case "perk6":
      for(const k of sides)for(let i=0;i<4;i++)box(i%2?aqua:ivory,k*(2+i*.7),i*1.6-2,0,4,1.6,2,k*.48);
      gem(gold,0,0,0,4);break;
    case "perk7":
      for(let i=0;i<16;i++){const a=.48*i,r=5-i*.24;box(i<9?"#559bff":aqua,r*Math.cos(a),r*Math.sin(a),0,1.7,r*.5+1,2,a)}
      gem(gold,0,0,0,2);break;
    case "perk8":
      for(let i=0;i<5;i++)drum(i%2?ink:gold,i*1.4-2,6-i*.35,1.4);
      gem(ivory,0,-4,0,3);for(const k of sides)box(aqua,3*k,2,0,4,2,2,k*.72);break;
    case "perk9":
      for(let i=0;i<10;i++){const a=i*.39+1.32;box(i<5?ivory:gold,4*Math.cos(a),4*Math.sin(a),0,1+Math.sin(i*.35)*2,2,2,a)}
      gem("#b99aff",2,1,0,4);break;
    case "perk10":
      for(let i=0;i<6;i++){const a=i*1.047;box(aqua,2.5*Math.cos(a),2.5*Math.sin(a),0,5,1,1,a);gem(ivory,4*Math.cos(a),4*Math.sin(a),0,2)}
      gem("#529eff",0,0,1,3);break;
    case "perk11":
      for(const k of sides){box(gold,1,2*k,0,6,1,2,-k*.7);box(aqua,-2,k*1.7,0,7,1.1,2,k*.38)}
      gem(ivory,4,0,0,3);break;
    case "perk12":
      for(const k of sides){box(gold,2*k,2,0,6,1.4,2,k*.9);gem(ivory,k*4,4,0,2.4)}
      box("#948cff",0,-1,0,2,7,2,-.3);gem(ivory,-1,-4,0,2);break;
    case "perk13":
      gem("#4494ff",0,0,0,9);gem(aqua,0,-1,1,7);gem(ivory,-1,-1,3,3);break;
    case "perk14":
      for(let i=-2;i<=2;i++)box(i%2?"#fa94c6":"#ffd0ca",i*1.7,0,0,2.3,9-Math.abs(i),3,-i*.32);
      gem(ivory,0,-2,2,4);break;
    case "perk15":
      for(let i=-1;i<=1;i++)gem("#ff5029",i*2,1-Math.abs(i)*1.5,0,6);
      gem(gold,0,-1,2,5);gem(ivory,0,-2,3.7,3);break;
    case "perk16":
      for(let i=0;i<4;i++)box([ink,"#ff5154",ivory,"#f42854"][i],0,0,i*.7,11-i*2.6,11-i*2.6,1,0,"coin");
      break;
    case "perk17":
      box(ivory,0,1,0,2.6,7,1.8);gem(aqua,0,4,0,2.6);box(gold,0,-2,0,7,1.4,2);
      box(bronze,0,-4,0,1.6,3,1.6);gem("#ff516e",0,-2,1,2);break;
    case "perk18":
      for(let i=-1;i<=1;i++)box(i===0?ivory:"#889aff",-2,i*2,0,8-Math.abs(i)*2,1,1);
      gem("#56d8ff",3,0,0,6);gem(ivory,3,0,2,3);break;
    case "perk19":
      box("#ff7744",0,0,0,7,7,3,0,"coin");
      for(let i=0;i<8;i++)box(gold,5*Math.cos(i*.785),5*Math.sin(i*.785),0,2,1.1,1,i*.785);
      gem(ivory,0,0,2,3);break;
    case "perk20":
      box(gold,0,0,0,1,13,1,-.54);
      for(let i=-2;i<=2;i++)box(i%2?aqua:ivory,i,1.7*i,0,5-Math.abs(i),1.6,2,.25);
      break;
    case "perk21":
      for(let i=0;i<6;i++){const a=i*1.047;box(i%2?"#ff6396":"#ffa3c9",3*Math.cos(a),3*Math.sin(a),0,4,3,2,a)}
      gem(gold,0,0,1,4);break;
    case "potion":
      drum("#bb234b",-1.5,9,5);drum("#ff6470",1.4,8,1.3);drum(ivory,2.6,5,1.2);
      drum(bronze,4,3,1.7);box(ivory,0,-1,4.5,5,1.45,.65);box(ivory,0,-1,4.5,1.45,5,.65);break;
    case "plate":
      box("#385198",0,1,0,9,6,3);box("#72cfff",0,-1,0,6,6,3.3,Math.PI/4);
      box(ivory,0,3,2,10,1.2,1);gem(gold,0,0,2,3);break;
    case "bun":
      drum(bronze,-2,9,2);drum("#fcb95c",0,10,3);drum(ivory,2,7,1.5);
      for(const k of sides)box(gold,k*2,2.9,0,1,.6,4,k*.23);break;
    case "purse":
      drum(bronze,-1,9,6);drum(gold,2,5,1);drum("#e87335",3,7,2);
      box(gold,0,-1,4.3,4,4,.6,0,"coin");box(ivory,0,-1,4.7,1,3,.5);break;
    case "ore":
      gem("#786abb",0,-1,0,8);gem("#c9c7ff",-2,2,0,5);gem("#9977ff",3,0,1,5);
      box(ivory,-2,2,2,.9,1.9,.5);break;
    case "perk22":
      for(let i=-1;i<=1;i++)gem(i?"#ea471d":gold,i*3,i?0:2,0,i?4:6);
      drum(ink,-3,10,2);break;
    case "perk23":
      for(let i=-1;i<=1;i++){box(aqua,-1,i*3,0,8-i*2,1,1);gem(ivory,3-i,i*3+.6,0,2)}break;
    case "perk24":
      drum(ivory,-2,3.8,6);drum("#8227b3",1,11,2);drum("#d779ff",3,8,2);
      for(const k of sides)box(ivory,2*k,2,4,1.5,1.5,1);break;
    case "perk25":gem("#b31d50",0,0,0,9);gem("#ff446d",0,-1,1.4,6);
      for(const k of sides)box(ivory,k*2,1,2.8,1,4,1,-k*.3);break;
    case "perk26":
      for(const k of sides){box("#ed2743",k*3,2,0,4,4,3);gem(ivory,k*2.6,-1,0,4.8)}break;
    case "perk27":
      for(const k of sides){box(k>0?"#8877f6":aqua,k*2,1,k,5,8,2,.2);box(ivory,k*2,1,k+1,1,5,1,-.4)}
      break;
    case "perk28":
      for(let j=0;j<4;j++)drum(j%2?bronze:gold,j-4,6+j,1);
      bug(0,2,.9);break;
    case "perk29":
      for(let i=-1;i<=1;i++){gem(gold,i*3,-2-i,0,3);box(ivory,i*3+.6,1.6-i,0,1,5,1,-.3)}break;
    case "perk30":
      gem(ink,0,0,0,7);
      for(let j=0;j<3;j++)box("#a08aff",0,0,0,12,.85,1,j*.4-.4);
      gem("#c677ff",0,0,3,2);break;
    case "perk31":
      box(gold,0,-4,0,11,1.4,3);for(const k of sides)box(aqua,2*k,0,0,1,8,2,-k*.55);gem(ivory,4,4,0,3);break;
    case "perk32":
      box(bronze,0,0,0,10,10,2,0,"coin");box(ink,0,0,1,8,8,1,0,"coin");
      box("#ff7556",0,0,2,2,8,1,-.6);gem(ivory,0,0,2,2);break;
    case "perk33":
      box(bronze,0,-1,0,2,10,2,-.4);box("#9da3c8",1,3,0,9,4,4,-.4);box(gold,1,3,0,2,5,5,-.4);break;
    case "perk34":
      for(let i=-2;i<=2;i++)box(i%2?aqua:"#3396eb",i*2,Math.sin(i)*2,0,2,6,3);
      break;
    case "perk35":
      drum(ivory,-1,5,7);drum(gold,-4,8,1);gem("#ff7c24",0,4,0,3);break;
    case "perk36":
      box(ink,0,0,0,10,10,3,0,"coin");box(gold,0,0,1.6,8,8,1,0,"coin");
      box(ink,0,2,2.4,1,4,1);box(ink,1,0,2.4,3,1,1);break;
    case "perk37":
      gem(bronze,0,0,0,9);gem(gold,0,0,1.4,7);bug(0,0,.55);break;
    case "perk38":
      for(let i=0;i<10;i++){const a=i*Math.PI/5;box(aqua,5*Math.cos(a),5*Math.sin(a),0,1,3.2,2,a)}
      bug(0,0,.7);break;
    case "perk39":
      for(let i=0;i<3;i++)box(["#686aca","#a899ff",ivory][i],i*2-2,0,i,3,8,1,-.45);break;
    case "perk40":
      box(bronze,0,-2,0,9,3,4,.3);box("#633048",0,-2,.45,9,3,4,-.3);gem("#ff5423",0,2,0,6);gem(gold,0,1,2.2,3.7);break;
    case "perk41":
      for(let i=0;i<5;i++){const a=i*1.257;gem(gold,3.5*Math.cos(a),3.5*Math.sin(a),0,4)}
      gem(ivory,0,0,2,4);break;
    case "perk42":
      box(aqua,0,0,0,1.5,10,2);box(gold,0,2,0,6,1,2);
      for(const k of sides)box(aqua,2*k,-3,0,5,1.4,2,k*.53);break;
    case "perk43":
      for(let j=0;j<4;j++)box(gold,0,0,0,12,1,1,j*Math.PI/4);
      box(ink,0,0,1,8,8,2,0,"coin");gem(ivory,2,1,2,3);break;
    case "fire":case "ice":case "bolt":case "toxin":{
      const w={fire:8,ice:7,bolt:9,toxin:8}[id];
      box(shade,0,0,0,w,7,w*.8);
      for(const k of sides){
        box(bronze,0,k*3.6,0,w+2,1,w);box(gold,0,k*3.15,0,w+2,.4,w+.2);
        for(const j of sides)box(gold,k*w*.48,0,j*w*.39,.68,6.8,.8);
        box(gold,2*k,5,0,.65,2.4,.8);
      }
      box(gold,0,6,0,4.5,.65,.8);seal(0,w*.4+.1,.69);
      if(id==="toxin")gem(color,0,-4.8,0,2);
      if(id==="ice")for(const k of sides)gem(aqua,k*3,-4.5,0,1.5);
      break;
    }
    case "prism":gem(shade,0,0,0,9);gem(color,0,.5,1,7);gem(ivory,-1,1,2.6,3);
      for(const k of sides)gem(gold,5*k,0,0,2);break;
    case "void":
      for(let i=0;i<12;i++){const a=i*Math.PI/6;box(i%3?color:gold,4.6*Math.cos(a),4.6*Math.sin(a),0,1.3,2.5,2,a)}
      gem(ink,0,0,0,6);gem(color,0,0,2,2.5);break;
    case "blood":heart(color);for(const k of sides)gem(ivory,2*k,1,2.6,1.6);gem(gold,0,-4.4,0,2);break;
    case "clock":
      for(const k of sides){drum(gold,4.6*k,9,1);box(bronze,k*3.4,0,0,.8,9,.8);gem(color,0,k*2.1,0,4)}
      drum(ivory,0,.7,3);break;
    case "snow":case "meteor":case "vine":case "soul":
      box(bronze,0,-1,0,1.5,12,1.5);box(gold,0,-1,.8,.55,12,.2);
      for(const y of [-6,1,2])drum(gold,y,2.5,.65);
      for(const k of sides)box(gold,k*2.3,3,0,1.25,4,1.3,-k*.6);
      if(id==="snow")for(let i=0;i<3;i++)box(aqua,0,4,0,7,1,1,i*Math.PI/3);
      if(id==="vine")for(let i=0;i<4;i++)box(color,1.4*(-1)**i,i*1.6-3,0,3,1,1.4,(-1)**i*.5);
      if(id==="soul")for(const k of sides)gem(color,k*3.2,1.3,0,1.7);
      gem(color,0,4.2,.4,id==="meteor"?5.4:3.9);gem(ivory,-.4,4,2,1.8);break;
    case "twin":case "heal":case "wind":case "curse":
      box(ivory,0,0,0,8.6,10,2.8);
      for(const k of sides){box(shade,0,0,1.65*k,9.5,11,.7);for(const l of sides)box(gold,k*4,l*4.9,0,1.7,1.4,4.3)}
      box(color,-4.4,0,0,1.3,11,4.2);seal(0,2.2,.81);box(color,2,-5.6,0,1.25,2,.6);break;
    case "bot":case "drone":case "tower":case "copy":
      box(shade,0,0,0,8,6,5);box(color,0,2.6,0,7,1.6,5.4);box(ink,0,.3,2.6,6,3,.6);
      for(const k of sides){
        box(aqua,k*1.5,.4,3,.95,1.6,.5);
        if(id==="bot"){box(gold,k*4.6,0,0,1.6,4,3);box(color,2*k,-3.8,0,2.5,2,4)}
        if(id==="drone"){box(gold,k*5,1.7,0,2,3,2);box(aqua,k*5,3.5,0,5,.6,1.6)}
        if(id==="tower")box(gold,k*3,4,0,1.3,4,2);
        if(id==="copy")box(color,k*5,0,-1.5,1.3,9,4);
      }
      if(id==="tower"){drum(ink,-4,9,2);gem(color,0,5,0,3)}
      if(id==="copy")box(gold,0,-4,0,10,.9,7);
      break;
    case "straw":heart(color);for(const k of sides)box(gold,k*2,0,2.4,1.1,8,.8,k*.44);break;
    case "crown":
      drum(gold,-3,11,2);drum(shade,-1.6,10,1.4);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;gem(i%2?color:ivory,4.4*Math.cos(a),.4,4.4*Math.sin(a),i%2?3:4.5)}
      gem(color,0,-2,5,2.8);break;
    case "wing":
      for(const k of sides){box(color,k*3,2,0,4.5,6,2,-k*.55);box(shade,k*2.8,-2,0,3.7,4.5,2,k*.5);gem(ivory,3.6*k,2,1,2)}
      gem(gold,0,0,0,4);break;
    case "jade":
      drum(color,-1,10,5);drum(shade,-3,8,1);
      for(const k of sides){box(color,k*2.5,2,0,4,3.5,4);gem(gold,k*2.5,2,2,2);box(ink,k*2.5,2,2.8,.7,1,.45)}
      box(ink,0,0,4.7,4,.6,.5);gem(gold,0,-2,4.8,2.2);break;
  }
  return parts;
}

function createLootView(T,scene,glow,height){
  const cache=new Map(),live=new Map();
  const material=new T.MeshLambertMaterial({vertexColors:true});
  function geometry(id){
    if(cache.has(id))return cache.get(id);
    const pos=[],colors=[];
    const base=id.startsWith("base");
    for(const [c,x,y,z,w,h,d,roll,kind] of lootSculpt(base?"base":id)){
      const mesh=kind==="box"?new T.BoxGeometry():kind==="gem"?new T.OctahedronGeometry(.5):
        new T.CylinderGeometry(.5,.5,1,kind==="coin"?12:8);
      if(kind==="coin")mesh.rotateX(Math.PI/2);
      mesh.scale(w,h,d).rotateZ(roll).translate(x,y,z);
      const rgb=new T.Color(base&&c==="#89fff5"?id.slice(4):c),v=mesh.attributes.position;
      for(let j=0;j<(mesh.index?.count??v.count);j++){
        const i=mesh.index?mesh.index.getX(j):j;
        pos.push(v.getX(i),v.getY(i),v.getZ(i));colors.push(rgb.r,rgb.g,rgb.b);
      }
      mesh.dispose();
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    cache.set(id,geo);return geo;
  }
  function add(o,id,small,perk){
    const group=new T.Group(),body=new T.Mesh(geometry(id),material);
    body.castShadow=true;group.add(body);
    const rank=o.item?.rank??o.perk?.rank;
    const hue=o.kind?({plate:"#62baff",potion:"#ff5278",bun:"#fff0a9",ore:"#bb8cff",purse:"#ffb838"})[o.kind]:small?(id==="coin"?"#ffbd26":"#55caff"):relicColors[rank];
    if(perk>=0||o.price){
      const base=new T.Mesh(geometry("base"+hue),material);
      base.scale.setScalar(2.65);base.receiveShadow=true;group.add(base);
    }
    const halo=glow(hue,small?26:76);group.add(halo);
    const sparks=[];
    if(!small)for(let i=0;i<2+rank;i++){
      const star=glow(hue,10);group.add(star);sparks.push(star);
    }
    scene.add(group);
    const m={group,body,halo,sparks,born:time};live.set(o,m);return m;
  }
  // Dùng chung hình khối với đèn trên bệ. Một thân và một quầng sáng cho cả bốn loại.
  const lampBody=new T.Mesh(geometry("fire"),new T.MeshBasicMaterial({vertexColors:true}));
  const lampGlow=glow("#ffffff",65);
  scene.add(lampBody,lampGlow);
  function syncLantern(ox,oz,sliding){
    const lamp=!sliding&&relicBag.lantern();
    lampBody.visible=lampGlow.visible=!!lamp;
    if(!lamp)return;
    const {x,y,h,item,pulse}=lamp,t=arena.reduced?0:time;
    lampBody.geometry=geometry(item.id);
    lampBody.position.set(ox+x,height(p.x,p.y)+h,oz+y);
    lampBody.rotation.set(-.74,.19*Math.sin(t*2),.09*Math.sin(t*3),"YXZ");
    lampBody.scale.setScalar(2.65+(arena.reduced?0:.52*pulse));
    lampGlow.position.copy(lampBody.position);
    lampGlow.material.color.set(item.color);
    lampGlow.material.opacity=.44+.08*Math.sin(t*5)+.42*pulse;
    lampGlow.scale.setScalar(74+38*pulse);
  }
  return function syncLoot(ox,oz,sliding){
    syncLantern(ox,oz,sliding);
    const active=new Set();
    function place(o,id,small=false,perk=-1){
      active.add(o);
      const {group,body,halo,sparks,born}=live.get(o)||add(o,id,small,perk);
      const coin=id==="coin",large=small&&o.value>=(coin?5:C.mana.big);
      const x=o.x+(small&&!o.kind?(coin?-8:8):0),z=o.y;
      group.position.set(ox+x,Math.max(0,height(x,z))+1,oz+z);
      const t=arena.reduced?0:time,phase=t*(perk===4?5:3)+born*2+id.length+perk;
      const s=arena.reduced?0:Math.sin(phase);
      const age=arena.reduced?1:Math.min(1,Math.max(0,(time-born)*1.6));
      const bounce=Math.abs(Math.sin(age*Math.PI*2))*(1-age)*19;
      const size=o.kind?1.95:small?(large?1.58:1.18):perk>=0?3.25:2.9;
      body.scale.setScalar(size*(perk===3?1+.09*Math.max(0,s)**4:1));
      body.position.set(perk===4?3*s:0,(small?10:perk>=0?36:29)+(small?1:3)*s+bounce,0);
      body.rotation.set(-.7,coin?t*3.2:.49*s,perk===2?.13*s:perk===5?.33:0,"YXZ");
      halo.position.copy(body.position);halo.material.opacity=(small?.28:.52)+.09*s;
      sparks.forEach((v,i)=>{
        const a=phase*.65+i*tau/sparks.length;
        v.position.set(Math.cos(a)*22,body.position.y+Math.sin(a*2)*12,Math.sin(a)*17);
      });
    }
    if(room&&!sliding){
      for(const o of battleDrops.supply)place(o,o.kind,true);
      for(const o of coinDrops)place(o,"coin",true);
      for(const o of manaOrbs)place(o,"mana",true);
      for(const o of cellOf(room).loot||[])place(o,o.item.id);
      for(const o of shopDisplay())place(o,o.item?.id||"perk"+runPerks.indexOf(o.perk),false,runPerks.indexOf(o.perk));
      for(const o of pickups){const k=runPerks.indexOf(o.perk);place(o,"perk"+k,false,k)}
    }
    for(const [o,m] of live)if(!active.has(o)){
      scene.remove(m.group);m.halo.material.dispose();
      for(const star of m.sparks)star.material.dispose();
      live.delete(o);
    }
  };
}
