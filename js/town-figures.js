"use strict";
// One vertex-colour mesh per moving joint, shared by the game and the Blender preview.
function townFigure(T,n,mat){
  const root=new T.Group(),parts=[];
  root.name=n.name;
  function joint(parent,name,x=0,y=0,z=0){
    const obj=new T.Mesh(new T.BufferGeometry(),mat);
    obj.name=name;obj.position.set(x,y,z);parent.add(obj);
    obj.castShadow=true;parts.push(obj);obj.userData.bands=[];
    return obj;
  }
  const ink="#21192c",dark="#31344f",iron="#7483a3",silver="#c6d5df",white="#fff6df",gold="#ffcb68",bronze="#b57639",wood="#73412c";
  const skin="#ffdbb1",blush="#f39784",guard=guardColors[n.id],knight=guard||n.id==="quest";
  const locks={west:"#693739",east:"#38426b",royal:"#edaa66",scribe:"#eee2ff",armorer:"#623433",scout:"#273a42",supply:"#a66732"};
  const [hair,shade,coat,trim,eye]=({
    smith:["#81432b","#462031","#a03a30","#e9ae6a","#79452a"],
    librarian:["#e7dfef","#a898be","#244b63","#ffd381","#329ba2"],
    quest:["#ffc560","#c17531","#be3243",gold,"#3487c9"],
    gardener:["#aa6337","#643327","#48834a","#fff2c7","#69a331"],
    walker:["#c97bc6","#6c407d","#784a91",gold,"#9251be"]
  })[n.id]||[locks[n.id],dark,guard,gold,guard];
  // Octagonal rings. Optional taper, tilt and offset let each lock, cape and tool have a silhouette.
  function block(o,c,x,y,z,w,h,d,rz=0,top=1,shift=0){
    const positions=[],a=Math.cos(rz),b=Math.sin(rz);
    for(let layer=0;layer<2;layer++){
      for(const [i,k] of [[-.64,-1],[.64,-1],[1,-.64],[1,.64],[.64,1],[-.64,1],[-1,.64],[-1,-.64]]){
        const u=i*w*.5*(layer?top:1)+shift*layer,v=(layer-.5)*h;
        positions.push([x+u*a-v*b,y+v*a+u*b,z+k*d*.5*(layer?top:1)]);
      }
    }
    o.userData.bands.push({c,positions});
  }
  const id=n.id,uniform=!!guard,officer=id==="quest",smith=id==="smith";
  const field=id==="gardener",artist=id==="walker",scholar=id==="librarian";
  const brocade=artist||field,heavy=id==="royal"||id==="armorer";
  const indigo="#1c2945",lacquer="#ae2033",silk="#f13843",jade="#1bb5a2",straw="#f3c86f";
  const lining=({smith:"#43283a",librarian:"#2b355e",quest:"#571d39",gardener:"#4c3937",walker:"#42315e"})[id]||indigo;
  const sash=({smith:"#e54b31",librarian:jade,quest:"#ffbd49",gardener:"#d73b51",walker:"#59d6bf",
    west:"#ffae30",east:"#ff5250",royal:"#fe9d30",scribe:"#f0788d",armorer:"#d55525",scout:"#ec943a",supply:"#ffbe3b"})[id];
  // Two rings per section. Hat brims, silk wraps and cloth hems use the same
  // vertex-colour batching as the octagonal blocks, including in Blender.
  function band(o,c,y,r,d,y2,r2,d2,z=0,count=20,tilt=0){
    const positions=[];
    for(const [h,w,depth] of [[y,r,d],[y2,r2,d2]]){
      for(let j=0;j<count;j++){
        const a=(j+.5)*2*Math.PI/count,x=Math.sin(a)*w,b=-Math.cos(a)*depth;
        positions.push([x,h+b*tilt,z+b]);
      }
    }
    o.userData.bands.push({c,positions});
  }
  function flower(obj,x,y,z,color,size=1){
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      block(obj,color,x+Math.sin(a)*size*2.5,y+Math.cos(a)*size*2.5,z,3*size,4*size,2,-a,.72);
    }
    block(obj,gold,x,y,z+1.2,2.8*size,2.8*size,1.8,.785);
  }
  const body=joint(root,"Áo"),head=joint(body,"Đầu",0,47,0),eyes=joint(head,"Mắt",0,1,14.5);
  const mouth=joint(head,"Miệng",0,-4,14.7);
  const knot=joint(body,"Dải lụa",8,20,10.6);
  for(const s of [-1,1]){
    block(body,lining,6*s,7,0,9,13,11);
    block(body,ink,6*s,2.4,1,10,4.4,14);
    block(body,uniform?"#664338":wood,6*s,4,1,9.6,2.4,13.7);
    if(uniform)for(let j=0;j<2;j++)block(body,j?bronze:straw,6*s,6+j*2,0,9.6,1.4,11.6,s*.17);
  }
  // Distinct silhouettes below the sash. Coats split over dark trousers.
  const hem=uniform?10:smith?12:6.5;
  block(body,lining,0,(hem+21)/2,0,29,21-hem,20.6,0,.81);
  block(body,coat,0,27,0,23,15,18.2,0,1.06);
  block(body,lining,0,34,0,21,5,16);
  block(body,trim,0,35,0,21.6,1.3,16.6);
  if(brocade){
    block(body,artist?"#f396a8":"#ffe1ad",0,27,9.4,12,13,2,0,.67);
    for(const s of [-1,1]){
      block(body,coat,8.7*s,26,8.6,7.5,15.6,4,s*.22);
      block(body,trim,5.2*s,27,10.8,1.2,14,1.4,s*.22);
      block(body,coat,8*s,14,9.8,10,13,3,s*.14,.79);
      block(body,trim,8*s,8.3,10.7,10.2,1.6,2,s*.14);
    }
  }else{
    const fieldCoat=uniform&&id!=="scribe";
    block(body,coat,0,(hem+20)/2,1,28,20-hem,20,0,.85);
    block(body,trim,0,hem+.6,1,28,1.4,20.5);
    block(body,lining,0,hem+3,11,1.1,6,1);
    if(fieldCoat){
      block(body,indigo,0,27,9,14,12,2);
      block(body,gold,0,27,10.6,10,10,1.3,Math.PI/8);
      block(body,coat,0,27,11.4,8,8,1,.39);
      block(body,white,0,27,12,3.8,3.8,1,.78);
      for(const s of [-1,1]){
        block(body,gold,8*s,27,10,1.3,12.4,1.4);
        block(body,lining,7*s,15,11,8.7,7.6,1.4,s*.12,.84);
        for(let k=0;k<3;k++)block(body,heavy?gold:coat,7*s,12.7+2.2*k,12,7,1.1,1,s*.12);
      }
    }else{
      // Standing collar with an offset row of small brass fasteners.
      block(body,trim,-3.8,31,9.6,1.4,10,1.5,-.87);
      block(body,trim,-7.8,24.5,9.6,1.3,7.5,1.5);
      for(const [x,y] of [[0,34],[-3,31.5],[-6.3,29],[-7.8,26],[-7.8,23]])
        block(body,gold,x,y,10.6,2,2,1.7,.785);
      if(!smith)flower(body,6.5,13,11.8,officer?gold:white,.76);
    }
  }
  block(body,lining,0,20,0,26,5.6,22.6);
  block(body,sash,0,20.4,0,26.6,3.5,23);
  block(body,uniform?gold:trim,0,18.6,0,26.7,1.1,23.1);
  block(knot,sash,0,0,1.8,5,5,3,.785);
  for(const s of [-1,1]){
    const len=(uniform?8:12)+2*s;
    block(knot,s===1?sash:trim,s*2.6,-len*.48,2,3.2,len,1.25,s*.26,.78);
  }
  block(head,skin,0,1,0,35,21,29,0,1.04);
  block(head,shade,0,1,-4,38,20,25,0,.94);
  if(smith)block(head,hair,0,12,-1,38,8,31,0,.74);
  else band(head,hair,8,19.9,17.3,13,19,16.6,-1);
  for(const s of [-1,1]){
    block(eyes,ink,s*6.7,0,0,5.1,7.1,1);
    block(eyes,eye,s*6.7,-.7,.51,4,4.8,1);
    block(eyes,white,s*6.7-.85,1.57,1,1.97,2,1);
    block(head,blush,s*10,-3.3,14.41,4.4,1.8,1);
    block(head,shade,s*6.7,5.74,15,6.2,1,1,s*(knight?.23:.08));
    block(head,hair,s*15.9,2.8,9,6.1,15,9,-s*.1,1.13);
    if(!knight&&n.id!=="smith"){
      for(let j=0;j<3;j++)block(head,j%2?shade:hair,s*(15+j),-4-6*j,1,9-j,9,10,s*.25);
      block(head,coat,s*17,-12,1,9,3,11);
    }
  }
  block(mouth,ink,0,0,0,3.3,1.15,.96);
  if(!knight&&!smith)for(const s of [-1,1])block(mouth,ink,1.8*s,.45,0,1.7,.88,.94,s*.55);
  for(let j=-2;j<=2;j++){
    block(head,hair,j*5.6,(knight?8.4:8.9)-Math.abs(j)*.61,knight?13:13.55,4.2,(knight?5:6)+Math.abs(j),3.2,-.24+j*.18,1.9);
  }
  // Keep the front edge high enough for the eyes to read from the game camera.
  function conicalHat(color,edge,strawHat=false){
    const r=strawHat?30:26,d=r*.89,peak=strawHat?31:26;
    const shell=(c,h,a,h2,a2)=>band(head,c,h,r*a,d*a,h2,r*a2,d*a2,-1,24,.105);
    shell(strawHat?"#a96936":ink,9,1,10.6,1);
    shell(edge,10.6,1.01,11.9,.996);
    shell(color,11.9,1,peak,.105);
    const slope=peak-11.9;
    for(const a of (strawHat?[.89,.69,.5,.31]:[.91,.79,.39])){
      const y=11.9+(1-a)*slope/.895;
      shell(strawHat?"#ffe59a":edge,y,a+.012,y+.75,a+.012-.75*.895/slope);
    }
    shell(strawHat?"#976033":bronze,peak-1,.19,peak+1,.14);
    shell(edge,peak+1,.15,peak+(strawHat?2:6),.028);
    for(const s of [-1,1]){
      block(head,strawHat?"#cc3656":gold,s*18,0,12,1.7,21,2,-s*.13);
      block(head,strawHat?"#cc3656":bronze,s*13,-9,12,9,1.8,2,s*.28);
    }
  }
  function headwrap(main,fold){
    band(head,fold,9,21.7,18.9,13,22.7,19.8);
    band(head,main,12.8,22.8,19.9,17.2,22.7,19.6);
    band(head,fold,17,22.8,19.65,19.3,22,19);
    band(head,main,19.3,22,19,22,19.8,17);
    band(head,fold,22,19.8,17,22.8,17.8,15);
    band(head,main,22.8,17.8,15,23.4,14.6,12);
    band(head,shade,23.4,14,11.6,24,10,8);
    for(const s of [-1,1]){
      block(head,main,s*8,13.9,17.6,18,4,3,s*.19);
      block(head,fold,s*8,12.2,19.2,18,1,1,s*.19);
    }
  }
  if(uniform){
    if(id==="scribe"){
      headwrap("#734292","#361f58");
      flower(head,14,14,17,"#f6a3cf",1.24);
      block(head,gold,19,9,13,1.5,15,1.5);block(head,white,19,1,13,3.1,4,3);
    }else if(id==="armorer"){
      headwrap(indigo,"#52638a");
      block(head,bronze,0,14,19,9,9,2,.785);
      block(head,gold,0,14,20.2,5,5,1.4,.785);
    }else{
      const paint=id==="royal"?"#392749":id==="scout"?"#267569":id==="supply"?"#42643d":"#c4262c";
      conicalHat(paint,gold);
      band(head,coat,8,22,18.6,11.3,23,19.7,-1,20,.105);
      block(head,gold,0,12,22,6.4,6.4,2,.785);
      block(head,coat,0,12,23.2,3.5,3.5,1,.785);
      // Both sentries share the lacquered shape. Silk streamers match each post.
      for(const s of [-1,1]){
        block(head,coat,6*s,8,-21,5,15,2.8,s*.32);
        block(head,gold,8*s,1,-21,5,1.7,3,s*.32);
      }
      if(id==="royal"){
        for(const s of [-1,1])for(let i=0;i<3;i++)
          block(head,gold,s*(4+3.5*i),15.6-i*.12,19.8-i*.93,3,7-i,2.2,-s*.54);
        block(head,silk,0,31,-2,7,7,7,0,.65);
        block(head,gold,0,35,-2,3,2.4,3);
      }
      if(id==="east")flower(head,15,13,17,white,.94);
      if(id==="scout")block(head,iron,-7,1.4,15.8,10,2,2,.42);
    }
    if(id==="armorer"){
      for(const s of [-1,1])block(head,hair,5*s,-6.7,15.3,10,4.5,3,-s*.26);
      block(head,shade,0,-9,11,23,6,10,0,1.26);
    }
    if(id==="east"||id==="scribe")for(const s of [-1,1]){
      block(head,hair,17*s,-6,8,5,15,7,s*.09);
      block(head,gold,18*s,-10,12,3,3,2,.78);
    }
    if(id==="supply"){
      block(head,"#326253",0,-9,9,32,5,10);
      for(let i=0;i<4;i++)block(body,straw,10.6,14+i*5,8,4.5,2.6,5,-.53);
    }
    if(id==="west")block(head,white,10,-3,15,5.2,2,1,.36);
  }else if(officer){
    headwrap("#273254","#141832");
    band(head,indigo,22,15,13,29,12,10,-2);
    band(head,bronze,28.8,12.2,10.2,29.9,12,10,-2);
    block(head,gold,0,15,19.7,8,8,1.7,.785);block(head,silk,0,15,20.7,4.8,4.8,1,.785);
    for(const s of [-1,1]){
      block(head,bronze,s*21,16,4,5,6,4);
      block(head,indigo,s*26,17,3,10,5,4,s*.28);
      block(head,gold,s*30,18.3,3,2,5,4,s*.28);
    }
  }else if(smith){
    block(head,shade,0,-8,6,31,6,20,0,1.09);
    block(head,hair,0,-9,14,16,6,6,0,1.25);
    for(const s of [-1,1])block(head,hair,9*s,-5,14,9,6,4,s*.46);
    for(let i=-2;i<=2;i++)block(head,i%2?hair:shade,i*6,18,2,10,12,24,-.4+i*.16,.53);
    band(head,lacquer,8,21.5,19,13,22,19);
    band(head,silk,12.6,22,19,15,21.5,18.7);
    block(head,silk,-20,12,6,8,7,7,.78);
    for(const s of [-1,1])block(head,silk,-23,10+4*s,2,11,4,4,-s*.66);
    for(const s of [-1,1])block(body,wood,7*s,28,10,3,13,3,-s*.12);
    block(body,"#633130",0,18,12,18,17,2,0,.77);
    block(body,bronze,0,18,13.2,12,2,1);
    for(const s of [-1,1])block(body,gold,5*s,24,13.4,1.8,2,1);
  }else if(field){
    conicalHat(straw,"#ffe9ac",true);
    flower(head,17,14,20,"#ff7893",1.15);
  }else if(scholar){
    headwrap("#214362","#3f8094");
    block(head,hair,11,24,-9,15,12,13,0,.78);
    block(head,gold,14,24,-7,18,1.7,2,.27);
    block(head,jade,23,26,-7,4,4,4,.78);
    for(const s of [-1,1])for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      block(head,bronze,s*6.7+5.43*Math.cos(a),1+5.43*Math.sin(a),16.1,1,4.9,1,a);
    }
    block(head,bronze,0,1.7,16,3,1,1);
  }else{
    headwrap("#993c73","#5e2c60");
    block(head,shade,0,10,17.5,5,5,2,.785);
    flower(head,15,13,17,"#ffc1df",1.28);
    flower(head,20,18,12,white,.76);
    block(head,jade,18,4,13,2,12,2);
    block(head,gold,18,-2,13,3,4,3,.78);
  }
  const arms=[-1,1].map(s=>{
    const arm=joint(body,s<0?"Tay phải":"Tay trái",s*13.7,30,0);
    const cuff=uniform?8.6:smith?9.6:12;
    block(arm,smith?skin:coat,0,-6,1,cuff,14,10,0,uniform?1.14:.84);
    if(heavy){
      for(let j=0;j<3;j++){
        block(arm,indigo,0,-j*2,0,12-j*.8,3,12,0,.86);
        block(arm,gold,0,-1.4-j*2,0,12-j*.8,.9,12);
      }
    }else block(arm,smith?coat:lining,0,-1,0,10,6,11,0,.88);
    block(arm,smith?white:trim,0,smith?-4:-10,1,cuff+.4,2,10.6);
    block(arm,smith?skin:lining,0,-12,1,cuff,2,10.4);
    block(arm,skin,0,-14,3,7,6,8);
    return arm;
  });
  const tool=joint(arms[0],"Dụng cụ",0,-14,6),other=joint(arms[1],"Tay phụ",0,-14,6);
  const role=n.tool,fx=joint(root,"Hiệu ứng");
  if(role==="hammer"){
    block(tool,wood,0,5,0,3,23,3);block(tool,dark,0,15,0,10,9,17);
    block(tool,iron,0,15,7,10,9,4);block(tool,bronze,0,15,0,11,10,3);
    block(other,dark,0,1,7,2,3,22);
  }else if(role==="spear"||role==="torch"){
    const torch=role==="torch";
    block(tool,wood,0,torch?4:17,0,3.2,torch?26:61,3.2);
    if(!torch){
      block(tool,silver,0,55,0,8,18,5,0,.04);
      block(tool,gold,0,46,0,7,4,6);block(tool,coat,-4,43,0,12,4,3,.24);
    }else{
      block(tool,bronze,0,15,0,8,5,8,0,1.48);
      block(tool,"#ff8427",0,21,0,11,10,10,0,.53);
      block(tool,"#fff097",0,21,4,6,10,6,-.15,.13);
    }
  }else if(role==="shield"||role==="polish"){
    block(tool,wood,0,0,0,27,27,5,.39);
    block(tool,gold,0,0,2.6,26,26,2,.39);
    block(tool,coat,0,0,3.9,23,23,2,.39);
    block(tool,bronze,0,0,5,10,10,3,.39);
    block(tool,gold,0,0,7,7,7,3,.39);
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4;
      block(tool,gold,8*Math.sin(a),8*Math.cos(a),5.2,2.6,5,1.6,-a,.12);
    }
    block(other,role==="polish"?white:iron,0,0,0,9,6,6);
  }else if(role==="water"){
    block(tool,"#308996",0,1,1,13,11,10);
    block(tool,gold,0,5,1,13.5,2,11);
    block(tool,"#5bbabd",0,1,10,4,4,15);
    block(tool,gold,0,1,17,6.5,6.5,4);
  }else if(role==="scope"){
    block(tool,wood,0,0,7,7,7,24);
    for(const z of [0,13,19])block(tool,gold,0,0,z,9,9,3);
    block(tool,"#80e8ff",0,0,21,7,7,2);
  }else if(role==="supply"){
    for(let i=-2;i<=2;i++){
      block(tool,wood,i*2,4,0,1.8,28,2);
      block(tool,coat,i*2,15,0,2,7,4,-.1);
      block(tool,silver,i*2,-10,0,1,6,2,0,2);
    }
    block(tool,bronze,0,0,0,12,5,6);
  }else{
    const book=role==="tend"||role==="record";
    block(tool,book?wood:bronze,2,-1,0,16,14,2);
    block(tool,white,2,-1,1,14,12,1);
    if(book)block(tool,gold,2,-1,1.6,1.1,12,1);
    for(let i=-1;i<=1;i++)block(tool,role==="paint"?[eye,coat,iron][i+1]:bronze,2,-1+i*3,2,9-i*1.6,1.1,1);
    if(role==="seal"){
      block(other,wood,0,1,0,4,8,4);block(other,"#ad2b38",0,-3,0,8,3,8);
    }else{
      block(other,bronze,0,2,0,2,16,2,-.3);
      block(other,role==="paint"?coat:white,3,10,0,4,8,3,-.3,.2);
    }
  }
  if(role==="hammer"||role==="torch"||role==="water"){
    for(let i=-2;i<=2;i++)block(fx,role==="water"?"#85edff":i%2?gold:"#ff8841",i*3,4-(i*i),0,1.82,3,2,-i*.29);
  }
  for(const obj of parts){
    const xyz=[],rgb=[];
    for(const {c,positions:v} of obj.userData.bands){
      const col=new T.Color(c);
      function tri(a,b,d){
        xyz.push(...v[a],...v[b],...v[d]);
        for(let j=0;j<3;j++)rgb.push(col.r,col.g,col.b);
      }
      const count=v.length/2;
      for(let j=0;j<count;j++){
        const k=(j+1)%count;
        tri(j,j+count,k);tri(k,j+count,k+count);
        if(j>0&&j<count-1){tri(0,j,j+1);tri(count,j+count+1,j+count)}
      }
    }
    delete obj.userData.bands;
    obj.geometry.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    obj.geometry.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    obj.geometry.computeVertexNormals();
  }
  const [r,l]=arms;
  root.animate=(t,phase,talk)=>{
    const u=t%4,wave=Math.sin(Math.PI*u/4)**2,breathe=Math.sin(t*3.2);
    const tap=(1-Math.cos(t*Math.PI*2))*.5;
    const use=talk?0:wave,look=talk?0:phase===2?use:0;
    head.rotation.set(-.49+(talk?.06*Math.sin(t*9):.12*use),.49*look+.065*breathe,.04*breathe);
    eyes.scale.y=(t+.14)%3.63<.14?.12:1;
    mouth.scale.y=talk?1+2*Math.abs(Math.sin(t*10)):1;
    body.rotation.set(.018*breathe+.05*use,.06*use,0);
    body.position.y=.34*breathe;
    knot.rotation.z=.13+.14*Math.sin(t*3.2)+.16*use;
    knot.rotation.x=-.11-.06*Math.sin(4*t);
    r.rotation.set(-.38,0,-.1);l.rotation.set(-.32,0,.1);
    tool.rotation.set(.38,0,0);other.rotation.set(.32,0,0);
    fx.visible=false;
    switch(role){
      case "hammer":{
        const strike=phase===0&&!talk?tap:0;
        r.rotation.x=phase===0?-.88-.65*strike:-.39-.31*use;
        tool.rotation.x=phase===0?2.02-1.08*strike:1.09+.24*use;
        l.rotation.x=-.61;
        if(phase===0&&!talk&&tap<.31){
          fx.visible=true;tool.localToWorld(fx.position.set(0,14,6));root.worldToLocal(fx.position);fx.position.y+=tap*17;fx.scale.setScalar(.72+tap);
        }
        break;
      }
      case "torch":
        r.rotation.z=-.46-.12*use;r.rotation.x=-.63-.35*use;
        tool.rotation.x=-r.rotation.x;tool.rotation.z=.78;
        fx.visible=true;
        fx.position.set(0,29+tap*4,0);tool.localToWorld(fx.position);root.worldToLocal(fx.position);
        fx.scale.setScalar(.35+.22*breathe);
        break;
      case "spear":
        r.rotation.z=-.51;tool.rotation.z=.74;
        tool.rotation.x=.38+(phase===0?.87*use:0);
        l.rotation.x-=phase===1?1.44*use:0;break;
      case "shield":case "polish":
        r.rotation.x=-.74-.43*use;tool.rotation.x=-r.rotation.x;
        r.rotation.z=.26;
        l.rotation.set(-.66-use*.49,.31,-.2-.88*use);
        other.rotation.x=use*Math.sin(t*9);break;
      case "water":
        r.rotation.z=-.39;tool.rotation.y=-.82;r.rotation.x=-.76;tool.rotation.x=.54+.72*(phase===0?use:0);
        if(phase===0&&use>.24){
          fx.visible=true;tool.localToWorld(fx.position.set(0,0,18));root.worldToLocal(fx.position);
          fx.position.y-=4+16*(t*2%1);fx.position.z+=5*(t*2%1);
        }
        break;
      case "scope":
        r.rotation.x=-.78-1.57*use;r.rotation.z=.41*use;
        tool.rotation.x=-r.rotation.x;body.rotation.y=.43*use*Math.sin(t*2);break;
      case "supply":
        r.rotation.x=-.61;tool.rotation.x=.54;tool.rotation.z=-.37*use;
        l.rotation.z=-.97*use;break;
      default:
        r.rotation.set(-.89,0,.06);tool.rotation.x=.63;tool.rotation.y=-.19;
        l.rotation.set(-.76-use*.49,.21,-.24-use*.77);
        other.rotation.x=.95+.28*tap;
        other.rotation.z=role==="seal"?-.21:.48*Math.sin(8*t)*use;
    }
    if(talk){head.rotation.x=-.48;l.rotation.x=-.6-.38*breathe}
  };
  return root;
}
