"use strict";
// Sân hội dùng chung lưới va chạm của tầng. Các khối tĩnh
// dùng chung ma trận màu, cộng đèn lụa đung đưa và cánh hoa rơi.
const tetCourt=(()=>{
  const light={...C.view3d.biomes[1],bg:"#211425",sky:"#ffe1d8",ground:"#ba7786",
    sun:"#ffdda5",hemi:1.55,sunI:1.63,dots:{kind:"dust",n:75,color:"#ffdd75",size:3}};
  const red="#c92137",dark="#481d2b",wood="#843230",gold="#ffba4a",cream="#fff0ad";
  function tiles(w,h,n){
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext("2d");
    c.fillStyle="#342032";c.fillRect(0,0,w,h);
    const glazed=["lotus","gong","pottery","apricot"].includes(cellOf(n).motif);
    const bricks=glazed?["#394051","#434951","#414958","#394451"]:["#764349","#80484a","#834b4c","#80444a"];
    for(let y=0;y<h;y+=8)for(let x=y%16?-8:0;x<w;x+=16){
      c.fillStyle=bricks[Math.floor(caveHash(n,x,y)*4)];
      c.fillRect(x,y,16,7.5);c.fillStyle="#ffb46c33";c.fillRect(x,y,15,.7);
      c.fillStyle="#381e2f85";c.fillRect(x+15,y,1,8);
    }
    // Gạch hoa sát chân tường, chừa khoảng giữa để đọc cảnh báo chiến đấu.
    for(let x=8;x<w-5;x+=16)for(let y=10;y<h-4;y+=16){
      if(x>22&&x<w-22&&y>22&&y<h-22)continue;
      c.save();c.translate(x,y);c.rotate(Math.PI/4);
      c.fillStyle="#49223390";c.fillRect(-5,-5,10,10);
      c.strokeStyle="#ebac6259";c.lineWidth=.65;c.strokeRect(-5,-5,10,10);
      for(let i=0;i<4;i++){
        c.fillStyle="#f0a25669";c.fillRect(-1,1,2,3);c.rotate(Math.PI/2);
      }
      c.restore();
    }
    // Dải gấm nối đúng các cửa mở. Mặt trống chỉ là hoa văn trên nền gạch.
    c.save();c.translate(w/2,h/2);
    for(const [dir,[dx,dz]] of Object.entries(directions)){
      if(doorTarget(n,dir)===null)continue;
      c.save();c.rotate(Math.atan2(dz,dx));
      c.fillStyle="#852332";c.fillRect(0,-15,w,30);
      for(const side of [-1,1]){
        c.fillStyle="#dc9255";c.fillRect(0,side*14,w,1);c.fillRect(0,side*10,w,1);
        for(let j=0;j<w/2;j+=6)c.fillRect(j,side*12,3,1);
      }
      c.restore();
    }
    c.globalAlpha=.52;dongSonDisc(c,0,0,32);
    c.restore();return canvas;
  }
  function build(n,{T,g,heightAt,glowSprite,floorAura}){
    const cell=cellOf(n),seed=floor.seed+n*91,hash=(i,j)=>caveHash(seed,i,j);
    const batches=new Map(),lamps=[];
    function add(kind,x,y,z,w,h,d,color,rz=0,rx=0,ry=0){
      if(!batches.has(kind))batches.set(kind,[]);
      batches.get(kind).push([x,y,z,w,h,d,color,rz,rx,ry]);
    }
    const box=(...args)=>add("cube",...args);
    const disc=(x,y,z,r,h,c,rx=0)=>add("disc",x,y,z,r,h,r,c,0,rx);
    const cone=(x,y,z,r,h,c)=>add("cone",x,y,z,r,h,r,c);
    function lamp(x,y,z,size){
      const l=silkLantern(T,g,x,y,z,size,"#fb342b",glowSprite);
      lamps.push(l);floorAura(g,x,z,9,"#ff932a",109*size,.19);
    }
    function flower(x,y,z,s,yellow){
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        box(x+Math.sin(a)*s,y+Math.cos(a)*s*.65,z-Math.cos(a)*s*.8,
          s*1.32,s*.98,s*1.45,yellow?(j%2?"#ffc31e":"#ffdc47"):(j%2?"#ff6592":"#ffb5be"),0,-.67,a);
      }
      box(x,y+s*.4,z+s*.44,s,s,s,yellow?"#fe8526":"#ffe280");
    }
    function branch(x,y,z,a,b,d,w,col){
      const dx=a-x,dy=b-y,dz=d-z,len=Math.hypot(dx,dy,dz);
      box((x+a)/2,(y+b)/2,(z+d)/2,w,len+1,w,col,-Math.asin(dx/len),Math.atan2(dz,dy));
    }
    function blossom(x,y,z,s,yellow){
      disc(x,y+5*s,z,17*s,12*s,"#255254");disc(x,y+12*s,z,19*s,4*s,gold);
      const top=y+39*s;
      branch(x,y+10*s,z,x-6*s,top,z,10*s,dark);
      for(let j=0;j<7;j++){
        const a=j*2.4,spread=j?24+hash(j,x)*14:6;
        const tx=x+Math.sin(a)*s*spread,ty=top+(20+hash(j,z)*28)*s,tz=z+Math.cos(a)*s*spread*.61;
        const elbow=x+(tx-x)*.76;
        branch(x-6*s,top,z,elbow,top+8*s,tz,5*s,"#652934");
        branch(elbow,top+8*s,tz,tx,ty,tz,3.4*s,wood);
        for(let k=0;k<6;k++){
          const u=tx+Math.cos(k*2.4)*11*s,v=ty+(hash(j*6+k,x)-.5)*15*s,w=tz+Math.sin(k*2.4)*10*s;
          box(u,v-4*s,w,11*s,5*s,6*s,k%2?"#347456":"#719046",k*.77);
          flower(u,v,w,(k%2?3.4:4.8)*s,yellow);
        }
        if(j%2){
          box(tx,ty-11*s,tz,1,22*s,1,gold);
          box(tx,ty-22*s,tz,8*s,14*s,3*s,red,.14);
          box(tx,ty-21*s,tz+2*s,4*s,4*s,1,gold,.78);
        }
      }
    }
    function cake(x,y,z,s){
      box(x,y+8*s,z,34*s,16*s,34*s,"#317449");
      box(x,y+16*s,z,31*s,2*s,31*s,"#64a43d");
      for(const k of [-1,1]){
        box(x+k*7*s,y+8*s,z,2*s,18*s,35*s,cream);
        box(x,y+8*s,z+k*7*s,35*s,18.5*s,2*s,cream);
      }
    }
    function pottery(x,y,z,s){
      for(const [h,r,c] of [[0,12,wood],[5,16,"#bb5939"],[10,19,"#d56e45"],[15,20,"#dc7745"],[20,19,"#a54b33"],[25,16,"#df844a"],[30,11,"#ce6544"],[35,9,wood],[40,12,"#ef9958"]]){
        disc(x,y+(h+2.5)*s,z,r*s,5*s,c);
      }
      disc(x,y+45*s,z,8*s,s,dark);
      for(let j=0;j<16;j++)box(x+19*s*Math.sin(j*tau/16),y+22*s,z+19*s*Math.cos(j*tau/16),4*s,4*s,3*s,"#ffb064",.78,0,j*tau/16);
    }
    function hat(x,y,z,s){
      disc(x,y+2*s,z,23*s,3*s,"#b77738");cone(x,y+13*s,z,23*s,20*s,"#ffda88");
      for(let i=1;i<=3;i++)disc(x,y+(3+i*4)*s,z,(23-i*4.45)*s,1.2*s,"#e3a350");
      for(const k of [-1,1])box(x+13*k*s,y,z+18*s,4*s,5*s,17*s,"#da3564",0,0,k*.4);
    }
    function lotus(x,y,z,s){
      disc(x,y+1*s,z,22*s,4*s,"#178466");
      for(let j=0;j<16;j++){
        const a=j*tau/8+(j<8?.4:0),r=(j<8?13:7)*s;
        box(x+Math.sin(a)*r,y+(j<8?9:15)*s,z+Math.cos(a)*r,8*s,16*s,6*s,j<8?"#e9447d":"#ff99af",-Math.sin(a)*.65,Math.cos(a)*.65,a);
      }
      disc(x,y+19*s,z,6*s,5*s,"#ffce38");
    }
    function gong(x,y,z,s){
      for(const [r,h,col] of [[23,0,"#69422c"],[21,3,"#edb55d"],[18,5,"#936036"],[15,6,"#b17a40"],[7,8,"#efb54f"],[5,11,"#ffdb75"]]){
        disc(x,y+h*s*.6,z+h*s*.8,r*s,4*s,col,.9273);
      }
    }
    function drum(x,y,z,s){
      for(const [height,r,h,col] of [[4,29,8,"#906232"],[14,24,16,"#587364"],[25,21,13,"#a86a33"],[34,26,10,"#577266"],[41,30,8,"#9a632b"],[46,31,3,"#edb357"]]){
        disc(x,y+height*s,z,r*s,h*s,col);
      }
      for(let j=0;j<18;j++){
        const a=j*tau/18;
        box(x+Math.sin(a)*25*s,y+15*s,z+Math.cos(a)*25*s,4*s,9*s,2*s,"#d7a75f",0,0,a);
      }
      // Mặt trời nổi và vành chim cách điệu. Hai đôi quai nối tang với thân.
      for(const a of [-1,1])for(const b of [-1,1]){
        const dx=x+a*28*s,dz=z+b*9*s;
        box(dx,y+30*s,dz,8*s,3*s,3*s,"#d49749",a*.5);
        box(dx+a*3*s,y+24*s,dz,3*s,12*s,3*s,"#d49749");
        box(dx-a*1*s,y+19*s,dz,10*s,3*s,3*s,"#e3b05a",-a*.45);
      }
      const top=y+48*s;
      disc(x,top,z,29.5*s,1.5*s,"#36665f");
      disc(x,top+.95*s,z,26*s,.6*s,"#ebaa4a");
      disc(x,top+1.4*s,z,25*s,.6*s,"#75452f");
      disc(x,top+1.9*s,z,17*s,.6*s,"#e5ac61");
      disc(x,top+2.4*s,z,16*s,.6*s,"#365457");
      add("sun",x,top+2.7*s,z,15*s,15*s,s,cream,0,-Math.PI/2);
      for(let j=0;j<40;j++){
        const a=j*tau/40,px=Math.sin(a),pz=Math.cos(a);
        box(x+27.7*px*s,top+1.05*s,z+27.7*pz*s,1.5*s,.65*s,1.8*s,"#f5bf68",0,0,a);
        if(j%5)continue;
        const bird=(d,r,w,h,turn)=>box(x+(r*px+d*pz)*s,top+1.99*s,z+(r*pz-d*px)*s,w*s,.7*s,h*s,cream,0,0,a+turn);
        bird(0,20,7,1.5,0);bird(-1,22,5,1.4,-.7);bird(3.5,21,3,1.4,-.8);
        bird(6.4,22,4,1,0);bird(-4,21,3,1.2,.6);
      }
    }
    function sunFace(){
      const outline=new T.Shape();
      for(let i=0;i<28;i++){
        const a=i*tau/28,r=i%2?.42:1;
        if(i===0)outline.moveTo(r,0);else outline.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      outline.closePath();
      return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false});
    }
    // Bục triển lãm ở vách Bắc, né cửa chính. Hai dải đèn cố định bên hông.
    const motif=cell.motif,x0=n%2?292:668,z0=56;
    box(x0,6,z0,235,16,82,dark);box(x0,15,z0,232,3,78,gold);
    box(x0,18,z0,228,5,76,wood);
    if(motif==="bridge"||motif==="khue"){
      tetLandmark(motif,(x,y,z,...rest)=>box(x0+x,20+y,z0+z,...rest));
    }else if(motif==="gong"){
      box(x0,101,z0,212,8,12,wood);
      for(const side of [-1,1]){
        box(x0+side*94,64,z0,11,95,13,dark);
        for(const y of [30,95,111])box(x0+side*94,y,z0,15,6,17,gold);
      }
      for(let j=-1;j<=1;j++){
        box(x0+60*j,85,z0-5,2,30,2,gold);
        gong(x0+60*j,56,z0,j?.94:1.45);
      }
    }else if(motif==="peach"||motif==="apricot"){
      for(let j=-1;j<=1;j++)blossom(x0+j*75,20,z0,j?.82:1.28,motif==="apricot");
    }else{
      const model={hat,cake,drum,pottery,lotus}[motif];
      if(motif==="lotus")box(x0,21,z0,218,5,69,"#296675");
      for(let j=-1;j<=1;j++){
        const x=x0+j*72;
        if(motif==="cake")cake(x,20,z0,1.85);
        model(x,motif==="cake"?50:22,z0,j?.93:motif==="drum"?1.32:1.65);
      }
    }
    for(const s of [-1,1]){
      const a=x0+s*126;
      box(a,50,z0,9,95,9,red);box(a,97,z0+9,10,6,35,gold);
      lamp(a,96,z0+21,1.1);
      const x=s<0?44:916;
      for(const z of [142,491]){
        box(x,47,z,9,94,10,red);
        for(const h of [6,17,80])disc(x,h,z,8,5,gold);
        box(x,93,z,12,6,107,wood);
        for(const offset of [-39,0,39])lamp(x-s*4,92,z+offset,offset?.83:1.12);
        disc(x,98,z,8,6,gold);
      }
      for(const z of [48,584])blossom(s<0?89:871,5,z,z<100?1.13:.72,s===1);
    }
    const x1=960-x0;
    blossom(x1,6,52,1.13,n%2===0);
    for(const side of [-1,1])blossom(x1+side*80,6,49,.7,n%2!==0);
    // Cây nêu đốt tre và dải vải đỏ ở hai góc, ngoài hành lang đến cửa.
    for(const side of [-1,1]){
      const x=side===1?817:143,z=38;
      for(let k=0;k<8;k++){
        disc(x,9+k*15,z,3.1,15,"#829238");
        disc(x,16+k*15,z,3.5,2,"#dfc363");
        box(x,9+k*15,z+3,7,4,1.6,red,.52);
      }
      for(let j=-2;j<=2;j++)box(x+6*j,127-Math.abs(j)*2,z,7,23,5,j%2?"#85b544":"#427435",-j*.65);
      box(x,111,z,43,3,4,"#ffd26d");
      for(const k of [-1,1]){
        box(x+18*k,93,z,5,35,2,red);
        box(x+18*k,77,z,6,3,3,gold);
      }
    }
    // Mỗi bệ dùng chính kích thước cản đường của mô phỏng.
    const items=[cake,lotus,hat,pottery,drum];
    for(const [i,[x,z,w,d]] of cell.pillars.entries()){
      const cx=x+w/2,cz=z+d/2,y=heightAt(cx,cz);
      box(cx,y+3,cz,w,12,d,dark);box(cx,y+10,cz,w-4,4,d-4,"#bf6531");
      box(cx,y+15,cz,w-7,7,d-7,red);box(cx,y+19,cz,w-3,3,d-3,gold);
      box(cx,y+21,cz,w-6,3,d-6,"#60333b");
      for(const s of [-1,1])box(cx+s*(w/2-8),y+14,cz,4,8,d-5,gold);
      for(let j=-1;j<=1;j++){
        box(cx+j*12,y+14,cz+d/2-2,5,5,2,gold,.785);
        box(cx+j*12,y+14,cz+d/2-.6,2,2,1,dark,.785);
      }
      const item=i===0?({hat,cake,drum,pottery,lotus}[motif]||cake):items[(n+i-1)%items.length];
      const scale=Math.min(w,d)/(item===drum?76:56);
      item(cx,y+22,cz,scale);
    }
    const m=new T.Matrix4(),col=new T.Color(),q=new T.Quaternion(),e=new T.Euler(),pos=new T.Vector3(),size=new T.Vector3();
    for(const [kind,list] of batches){
      const geo=kind==="sun"?sunFace():kind==="cube"?new T.BoxGeometry():new T.CylinderGeometry(kind==="cone"?0:1,1,1,20);
      const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({emissive:"#281421"}),list.length);
      list.forEach(([x,y,z,w,h,d,c,rz,rx,ry],i)=>{
        m.compose(pos.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),size.set(w,h,d));
        mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(c));
      });
      mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
    }
    const petals=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),68);
    petals.frustumCulled=false;g.add(petals);
    const drift=Array.from({length:petals.count},(_,i)=>{
      petals.setColorAt(i,col.set(i%2?"#ffa6b9":"#ffcf4e"));
      return [hash(i,82)*920+20,hash(i,87)*585+20,hash(i,80)*155,hash(i,17)*14+14];
    });
    return {g,update(t){
      if(arena.reduced)t=0;
      lamps.forEach((l,i)=>l.rotation.z=.12*Math.sin(t*1.9+i*1.9));
      drift.forEach(([x,z,h,s],i)=>{
        const y=156-(h+t*s)%155,a=t*1.6+i;
        pos.set(x+19*Math.sin(a*.6),y,z+11*Math.cos(a));
        m.compose(pos,q.setFromEuler(e.set(a,0,a*.6)),size.set(4.5,1,3));
        petals.setMatrixAt(i,m);
      });
      petals.instanceMatrix.needsUpdate=true;
    }};
  }
  return {light,leaf:"#ff92a6",tiles,build};
})();
