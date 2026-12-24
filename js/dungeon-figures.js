"use strict";
// Each articulated part is a single vertex-coloured mesh, including face details.
function voxelFigure(T){
  const root=new T.Group(),cube=new T.BoxGeometry(1,1,1).toNonIndexed();
  const material=new T.MeshLambertMaterial({vertexColors:true,emissive:"#231a27"});
  const parts=new Map();
  function joint(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function block(parent,x,y,z,w,h,d,col,angle=0){
    if(!parts.has(parent))parts.set(parent,{verts:[],colors:[]});
    const {verts,colors}=parts.get(parent),c=new T.Color(col);
    const pos=cube.attributes.position,co=Math.cos(angle),si=Math.sin(angle);
    for(let i=0;i<pos.count;i++){
      const a=w*pos.getX(i),b=h*pos.getY(i);
      verts.push(x+a*co-b*si,y+a*si+b*co,z+d*pos.getZ(i));
      colors.push(c.r,c.g,c.b);
    }
  }
  function finish(){
    for(const [parent,{verts,colors}] of parts){
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));
      geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const m=new T.Mesh(geo,material);m.userData._dyn=true;m.castShadow=true;
      parent.add(m);
    }
    cube.dispose();parts.clear();return root;
  }
  return {root,joint,block,finish};
}
function buildCompanion(T,kind){
  const {root,joint,block,finish}=voxelFigure(T);
  const fox=kind==="fox",owl=kind==="owl";
  const coat=fox?"#ff8c35":owl?"#a284d7":"#75bcde",dark=fox?"#b94824":owl?"#56457e":"#355c89";
  const cream="#fff2cf",black="#241834",gold="#ffcf48",pink="#fc999f";
  const body=joint(root),head=joint(body,0,17,3),eyes=joint(head,0,0,9.5);
  const ears=[],feet=[],wings=[],tail=joint(body,0,8,-7);
  block(body,0,9,-2,15,11,18,coat);block(body,0,7,6.8,11,9,2,cream);
  block(body,0,12,0,17,3,16,owl?"#247979":fox?"#c33147":"#e95563");
  block(body,0,10,8.6,4,4,2,gold,Math.PI/4);
  block(head,0,2,0,22,15,16,coat);block(head,0,2,0,18,17,17,coat);
  block(head,0,-2,8,17,7,2,cream);
  for(const s of [-1,1]){
    const ear=joint(head,s*7.6,8,0);ears.push(ear);
    for(let i=0;i<3;i++)block(ear,0,i*2.7,0,8-i*2.25,3,7-i*1.1,i===2&&fox?black:dark);
    block(ear,0,1,3.6,4,4,1,owl?gold:pink);
    if(owl){
      block(head,s*5.5,1,8,10.9,12,2,cream);
      block(head,s*5.5,1,9,8,9,1,gold);
      const wing=joint(body,s*7,10,0);wings.push(wing);
      for(let j=0;j<3;j++)block(wing,s*(j*3+2),-j*.75,0,3.4,9-j,9-j*2,j===1?coat:dark,-s*.24);
    }else{
      block(head,s*9,-1,7,5,5,3,cream);
      block(head,s*8,-1.1,9,3,1.4,1,pink);
      if(!fox){
        block(head,s*4,8,6.8,2,4,4,dark);
        for(const h of [-1,1])block(head,s*10,-2+h*1.4,9.4,5,.7,.6,black,h*s*.18);
      }
    }
    block(eyes,s*5,1,0,owl?5.5:3.5,owl?7:5,1.9,black);
    block(eyes,s*5-.6,2.3,1.2,1.6,1.7,.8,"#ffffff");
    block(eyes,s*5,-.45,1.1,1.8,1,.6,fox?gold:"#8bdfff");
    for(const front of owl?[1]:[1,-1]){
      const paw=joint(body,s*4.75,6,front>0?4:-8);
      feet.push({paw,s,front});
      block(paw,0,-1,0,5,5,5,owl?gold:front>0?coat:dark);
      block(paw,0,-4.4,.6,5.5,3.2,6,owl?gold:cream);
    }
  }
  block(head,0,-1,9.9,owl?3.3:2.8,owl?3.3:1.9,2,owl?gold:black,owl?Math.PI/4:0);
  if(!owl){
    block(head,0,-3,9.55,2.2,1.1,1,"#8f4c5a");
    if(!fox)block(head,0,7.7,7,2.2,5,4,dark);
    if(fox){
      block(tail,0,1,-3,7,7,9,dark);
      block(tail,0,4,-9,11,10,11,coat);block(tail,0,7,-14,10,10,8,coat);
      block(tail,0,10,-17,8,8,7,cream);block(tail,0,13,-20,5,5,5,cream);
    }else{
      for(let i=0;i<7;i++)block(tail,Math.max(0,i-4)*1.5,i*2.8,Math.abs(i-4)*1.55-9,4,4,5,i===6?cream:i%2?dark:coat);
    }
  }
  finish();
  root.animate=(t,run=0,stride=t*13,lean=0)=>{
    const beat=Math.sin(stride),bounce=beat*beat*run,breath=Math.sin(t*3);
    const lift=fox?2.8:1.65;
    body.position.y=owl?16+3*Math.sin(t*4)+run*4:.15+lift*bounce;
    body.rotation.set(owl?.18*run:.045*run*Math.sin(2*stride),0,-lean*(owl?.4:.12)+beat*.045*run);
    head.rotation.set(-.56+.045*breath+.07*run,lean*.23+.11*Math.sin(t*1.8)*(1-run),.055*Math.sin(t*2)-beat*run*.03);
    head.position.y=18+.52*breath-bounce*.65;
    eyes.scale.y=t%3.64<.12?.1:1;
    // Opposite paws land together. The planted paw travels back as the body advances.
    for(const {paw,s,front} of feet){
      const side=s*front;
      paw.position.z=(front>0?4:-8)+side*beat*run*(fox?5:4);
      paw.position.y=owl?6:6-bounce*lift+Math.max(0,side*Math.cos(stride))*run*4;
      paw.rotation.x=owl?run*.52:-.15*side*beat*run;
    }
    ears.forEach((e,j)=>e.rotation.z=(j?1:-1)*(-.24+.17*Math.sin(t*3+j)**7-.11*bounce));
    tail.rotation.y=-.88*(1-run)+.35*Math.sin(t*3.8)+lean*.5+.16*run*Math.sin(stride-.5);
    tail.rotation.x=.14*Math.cos(t*3)+run*(.06+.18*Math.sin(stride-1));
    wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*((.72+run*.32)*Math.sin(t*10)-.22));
  };
  return root;
}

// The gate stands just behind the interaction point. Its bright face tilts
// toward the overhead camera. No extra point lights or collision volumes.
function buildStageGate(T,glowSprite){
  const {root,joint,block,finish}=voxelFigure(T);
  const stone="#455675",edge="#849ab4",slate="#252943",gold="#efb452",ivory="#fff0ac";
  const face=joint(root,0,10,-9);face.rotation.x=-.49;
  for(const s of [-1,1]){
    block(root,s*42,11,12,13,4,13,slate);
    block(root,s*42,14,12,10,2,10,gold);
    block(root,s*42,18,12,7,7,7,ivory);
    block(root,s*42,23,12,12,3,12,slate);
    block(root,s*42,26,12,6,3,6,gold);
    block(root,s*28,11,9,2,1,19,gold);
    for(let j=0;j<3;j++)block(root,s*(6+7*j),11.5,11,4,1,4,j===1?ivory:gold,.78);
  }
  block(root,0,2,2,124,7,47,slate);
  block(root,0,6,1,118,4,39,edge);
  block(root,0,9,0,108,4,35,stone);
  for(let i=0;i<3;i++)block(root,0,9-i*3,20+i*6,68+i*7,3,7,i%2?stone:edge);
  for(const s of [-1,1]){
    const x=s*45;
    for(let i=0;i<4;i++)block(face,x,6+12*i,0,13,11.8,14,i%2?stone:edge);
    for(const h of [3,38,44])block(face,x,h,0,18,4,18,h===38?gold:slate);
    block(face,x,22,7.6,4,24,2,slate);
    block(face,x,22,9.2,2,17,1.5,gold);
    block(face,x,22,11,7,7,2,ivory,.785);
    for(let j=0;j<5;j++){
      const angle=(j+.45)*Math.PI/10,px=s*44*Math.cos(angle),py=46+44*Math.sin(angle);
      block(face,px,py,0,13,13.6,15,j%2?edge:stone,s*angle);
      block(face,px*.90,46+(py-46)*.9,8,3,13,2,gold,s*angle);
    }
    block(face,s*23,83,8,7,8,5,slate,.785);
    block(face,s*23,83,11,4,4,2,gold,.785);
  }
  block(face,0,90,3,21,21,18,slate,Math.PI/4);
  block(face,0,90,13,15,15,4,gold,Math.PI/4);
  finish();
  const pane=new T.PlaneGeometry(72,84);
  const vortex=new T.ShaderMaterial({
    uniforms:{clock:{value:0},close:{value:0}},
    vertexShader:"varying vec2 pos;void main(){pos=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`
      varying vec2 pos;uniform float clock;uniform float close;
      void main(){
        vec2 p=floor(pos*34.)/34.;
        float r=length(p),a=atan(p.y,p.x+.0001);
        if(r>1.)discard;
        float whirl=.5+.5*sin(4.*a+16.*r-clock*3.+1.4*sin(2.*a+clock));
        vec3 col=mix(vec3(.012,.012,.095),vec3(.035,.44,.63),r*r);
        col+=vec3(.02,.21,.33)*smoothstep(.42,1.,whirl)*r;
        col+=vec3(.26,.78,.83)*smoothstep(.81,.98,r);
        col+=vec3(.04,.24,.17)*close;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const portal=new T.Mesh(pane,vortex);portal.position.set(0,43,1);face.add(portal);
  const shine=new T.MeshBasicMaterial({color:"#aaffee",toneMapped:false});
  const core=new T.MeshBasicMaterial({color:"#ffef98",toneMapped:false});
  const gem=new T.OctahedronGeometry(1);
  const crown=new T.Mesh(gem,shine);crown.scale.set(8,12,6);crown.position.set(0,91,18);face.add(crown);
  const seal=joint(face,0,44,6);
  const runes=joint(face,0,43,5);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    const crystal=new T.Mesh(gem,j%3?shine:core);
    crystal.position.set(28*Math.sin(a),28*Math.cos(a),0);
    crystal.scale.set(1.4,j%3?2.7:4,2);crystal.rotation.z=-a;
    runes.add(crystal);
  }
  const beam=new T.BoxGeometry(1,1,1);
  for(const s of [-1,1])for(const y of [-6,5]){
    const m=new T.Mesh(beam,y>0?shine:core);
    m.scale.set(15,4,3);m.rotation.z=-s*.59;m.position.set(s*5.6,y,0);seal.add(m);
  }
  const halo=glowSprite("#38e9ff",114);halo.material.opacity=.32;halo.position.set(0,42,7);face.add(halo);
  const motes=Array.from({length:16},(_,i)=>{
    const m=new T.Mesh(gem,i%3?shine:core);face.add(m);return m;
  });
  root.animate=(t,near)=>{
    vortex.uniforms.clock.value=t;vortex.uniforms.close.value=Number(near);
    runes.rotation.z=.49*t;
    seal.position.y=43+3*Math.sin(t*3);crown.rotation.y=t*1.7;
    halo.material.opacity=(near?.44:.24)+.055*Math.sin(t*3);
    motes.forEach((m,i)=>{
      const f=(t*.45+i*.34)%1,angle=i*2.4+t*.72;
      m.position.set(31*Math.sin(angle)*(1-.4*f),10+70*f,8+3*Math.cos(angle));
      const r=Math.sin(f*Math.PI)*1.75;m.scale.set(r,r*1.6,r);
    });
  };
  return root;
}

