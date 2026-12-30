"use strict";
// Coordinates are [map x, map y, height]. Blender samples these same surfaces.
// Every event has a stable vertex order throughout its lifetime.
function relicSurfaces(d,age,emit,glow,still=false){
  const {item,kind,source,end,r}=d,{color:c,shade:b,id}=item;
  const {sin,cos,PI}=Math,full=PI*2,white="#fffbea",gold="#ffd87c",ink="#22213e";
  const u=clamp(age/d.life,0,1),k=1-u,a=(still?0:age)*full,fade=Math.min(1,k*5);
  const out=1-k*k*k,beat=sin(u*PI);
  const mix=(v,w,t)=>v+(w-v)*t;
  const lerp=(v,w,t)=>[mix(v[0],w[0],t),mix(v[1],w[1],t),mix(v[2],w[2],t)];
  const add=(v,x,y,h)=>[v[0]+x,v[1]+y,v[2]+h];
  const around=(v,angle,rad,h=0)=>add(v,rad*cos(angle),rad*sin(angle),h);
  const center=[source.x,source.y,10],top=add(center,0,0,18);
  if(kind==="ray"&&id==="tower")top[2]=62;
  if(kind==="bolt"&&id==="drone")top[2]=56;
  const dest=end?[end.x,end.y,26]:top;
  const face=(color,alpha,...pts)=>emit(pts,color,fade*alpha);
  function shard(o,w,h,color,tilt=0,spin=0){
    w*=1.25;h*=1.16;
    const tip=around(o,spin,h*sin(tilt),h*cos(tilt));
    const base=around(o,spin,-h*sin(tilt),-h*cos(tilt));
    const pts=[around(o,spin,w*cos(tilt),-w*sin(tilt)),around(o,spin+PI/2,w),
      around(o,spin,-w*cos(tilt),w*sin(tilt)),around(o,spin-PI/2,w)];
    for(let j=0;j<4;j++){
      const p=pts[j],q=pts[(j+1)%4];
      face(j===0?b:color,.93,p,q,base);face(j===2?white:color,1,q,p,tip);
    }
  }
  function box(o,w,l,h,color,angle=0){
    const v=(x,y,z)=>add(o,x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),z);
    const row=z=>[v(-w,-l,z),v(w,-l,z),v(w,l,z),v(-w,l,z)];
    const lo=row(-h),hi=row(h);
    face(ink,1,...lo);
    for(let j=0;j<4;j++){const n=(j+1)%4;face(j===3?b:color,1,lo[j],lo[n],hi[n],hi[j])}
    face(color,1,...hi);
  }
  // A ruled strip along a curve, with width in the ground plane or vertically.
  function band(path,width,color,alpha=1,n=18,vertical=false,taper=true){
    let l,r,p=path(0);
    for(let j=0;j<=n;j++){
      const t=j/n,next=path((j+1)/n);
      const w=width*(kind==="cast"?1:width<2.5?1.85:1.36)*(taper?Math.max(.012,sin(t*PI))**.65:1);
      const dx=next[0]-p[0],dy=next[1]-p[1],f=w/(Math.hypot(dx,dy)||1);
      const x=vertical?0:-dy*f,y=vertical?0:dx*f,z=vertical?w:0;
      const m=add(p,x,y,z),q=add(p,-x,-y,-z);
      if(j)emit([l,r,q,m],color,fade*alpha,true);
      l=m;r=q;p=next;
    }
  }
  function rim(o,rad,width,color,alpha=1,start=0,span=full){
    band(t=>around(o,start+t*span,rad),width,color,alpha,span===full?44:18,false,span!==full);
  }
  function beam(path,w,col=c){
    band(path,w*1.65,b,.63);band(path,w,col,.96);band(path,w*.36,white,1);
  }
  function sparks(o,n,rad,lift,col=c){
    for(let j=0;j<n;j++){
      const s=j*2.4,t=rad*(.56+.21*(j%3)),sz=1.15+j%3*.62;
      shard(around(o,s,t,lift*(.46+.28*(j%4))),sz,sz*2.1,j%3?col:white,.9,s);
    }
  }
  function flare(o,rad,color=c,strength=.52){glow(o,rad,color,strength*fade)}
  function pulse(o,size,col=c){
    rim(o,size,3.7*k+.2,b,.62);rim(o,size,1.6*k+.25,col,.97);
    for(let j=0;j<3;j++)rim(o,size*.85,1.7,white,.84,j*full/3+a*.23,1.48);
  }
  function flake(o,size){
    for(let j=0;j<6;j++){
      const ang=j*PI/3,axis=[cos(ang)*size,0,sin(ang)*size];
      const p=add(o,...axis);
      band(t=>lerp(o,p,t),size*.085,white,1,3,false,false);
      const joint=lerp(o,p,.58);
      for(const s of [-1,1]){
        const tip=add(joint,size*.36*cos(ang+s*.9),0,size*.36*sin(ang+s*.9));
        band(t=>lerp(joint,tip,t),size*.065,c,1,3,false,false);
      }
    }
  }
  function rotor(o,sz,angle){
    for(let side of [0,PI])rim(o,sz,1.9,c,.82,angle+side,2.5);
    box(o,2,2,2,gold);
  }
  if(kind==="lanternShot"){
    const origin=[source.x,source.y,source.h],tip=Math.min(1,u*5);
    const trail=t=>{
      const v=tip*(u*t+(1-u)*t*t);
      return add(lerp(origin,dest,v),0,0,Math.sin(v*PI)*24);
    };
    band(trail,3.6*k+.6,c,.82);band(trail,1.1*k+.35,white);
    flare(origin,72*k,c,.7);sparks(dest,5,17*out,12*beat);
    return;
  }
  if(kind==="lanternSkill"){
    if(r===18){
      const lamp=add(center,source.x>C.width-72?-44:44,-10,35);
      for(let j=0;j<4;j++){
        const angle=a+j*PI/2,pt=around(lamp,angle,r*beat,14*u);
        shard(pt,2.2,5*beat,c,.44,angle);
        flare(pt,14,c,.38);
      }
      return;
    }
    const rad=30+out*(r-30),spin=a*.17;
    for(let j=0;j<6;j++){
      const angle=spin+j*full/6;
      const o=around(center,angle,rad,8+12*beat);
      rim(center,rad,1.25,c,.78,angle-.39,.78);
      if(id==="fire"){
        const plume=t=>around(center,angle+t*.37,rad-6*t,8+beat*49*t);
        band(plume,4.2,"#ff532b");band(plume,1.7,"#ffeb7c");
      }else if(id==="ice"){
        shard(o,3.8*beat,14*beat,c,.65,angle);
        if(j%2===0)flake(add(o,0,0,19),12*beat);
      }else if(id==="bolt"){
        const pts=[o,add(o,9,0,16),add(o,-4,0,18),add(o,6,0,38)];
        for(let n=0;n<3;n++){
          const segment=t=>lerp(pts[n],pts[n+1],t);
          band(segment,2.6,"#ffa437",1,1,false,false);
          band(segment,.9,white,1,1,false,false);
        }
      }else{
        const bubble=add(o,0,0,32*u);
        rim(bubble,(6+j%3*2)*beat,1.15,c);
        shard(add(bubble,3,0,2),1.6,2,white);
      }
      flare(o,34,c,.55*beat);
    }
    return;
  }
  if(kind==="cast"){
    // Vòng sáng nhỏ tại vị trí thi triển.
    for(let j=0;j<4;j++)rim(center,18+22*out,1.7,c,.8,a*.35+j*PI/2,1.17);
    return;
  }
  if(id==="fire"){
    const flame=.75+.25*cos(a*2.5);
    rim(center,14+5*flame,1.8,"#ffcf58");
    for(let j=0;j<7;j++){
      const angle=j*2.4+a*.55,high=(32+10*(j%4))*flame;
      const curl=t=>around(center,angle+t*2.1,(1-t*.75)*(14+3*sin(PI*t)),high*t);
      band(curl,5.3,j%2?c:"#fc4927",.92,12,false);
      band(curl,2.8,"#fff493",1,12,true);
      const t=(age*1.65+j*.31)%1;
      shard(around(center,angle,20+7*t,24+t*58),1.8,4,gold,.34,angle);
    }
    flare(top,83,"#ff711f");
  }else if(id==="ice"){
    const up=(1-(1-Math.min(1,age*6))**3)*Math.min(1,k*4);
    rim(center,24,1.2,c);
    for(let j=0;j<7;j++){
      const ang=j*full/7;
      shard(around(center,ang,18,8*up),5,up*(18+j%3*7),j%2?c:"#4ea5fb",.42,ang);
    }
    flake(add(center,0,0,55*up+4),15*up);flare(top,78);
  }else if(id==="bolt"){
    const angle=Math.atan2(dest[1]-top[1],dest[0]-top[0]);
    const points=[top];
    for(let j=1;j<10;j++)points.push(around(lerp(top,dest,j/10),angle+PI/2,10*sin(j*29+Math.floor(a*3)),4*cos(j*5)));
    points.push(dest);
    for(let i=0;i<10;i++){
      const path=t=>lerp(points[i],points[i+1],t);
      band(path,6.4*k+1.4,"#ffb21c",.94,1,false,false);band(path,2.6*k+.93,white,1,1,false,false);
      if(i%3===1)band(t=>around(points[i],angle+(i%2?1:-1),24*t,12*t),1.3,c,1,5);
    }
    sparks(dest,6,24*out,16*beat);flare(dest,68);
  }else if(id==="toxin"){
    const rad=r*(.65+.35*Math.min(1,age*5));
    for(let j=0;j<4;j++){
      const o=around(center,j*PI/2+a*.21,rad*.29);
      rim(o,rad*.33,rad*.25,b,.17);
      rim(o,rad*.66,1.5,"#b0ef38",.88,j*PI/2+a*.21-1.04,2.12);
    }
    for(let j=0;j<12;j++){
      const t=(age*.98+j*.413)%1,size=(4+j%4)*sin(t*PI);
      const o=around(center,j*2.4,rad*(.25+.19*(j%4)),6+t*36);
      rim(o,size,1.1,c);shard(add(o,size*.7,0,2),1.4,2,white);
    }
    const skull=add(center,0,0,42+4*sin(a));
    box(skull,10,5,7,c);box(add(skull,0,0,-8),6,4,3,c);
    for(const side of [-1,1])box(add(skull,side*4,5,1),2,1,3,ink);
    flare(top,60,c,.28);
  }else if(id==="prism"){
    const axis=Math.atan2(dest[1]-top[1],dest[0]-top[0]);
    const start=around(top,axis,30,6);
    shard(start,7,16,c,.3,axis);flare(start,50);
    for(const h of [-1,0,1]){
      const path=t=>around(lerp(start,dest,t),axis+PI/2,h*6*sin(t*PI),h*3);
      band(path,(h?1.7:3.8)*k+.5,["#ff89ee","#edffff","#74fafe"][h+1],.94,10);
    }
    for(let j=0;j<4;j++)shard(lerp(start,dest,(u+j/4)%1),2,8,c,PI/2,axis);
  }else if(kind==="nova"||kind==="burst"){
    const o=center;
    pulse(o,r*out);
    for(let j=0;j<9;j++){
      const angle=j*full/9;
      const path=t=>around(o,angle+(id==="void"?t*.94:.04),r*out*(.23+.79*t),6+sin(PI*t)*beat*39);
      band(path,4*k+.4,c,.85,10,true);band(path,1.6*k+.3,white,.92,10);
    }
    sparks(o,11,r*out,beat*52);flare(top,112*k+12);
  }else if(id==="void"){
    const size=14+12*u;
    for(let j=0;j<4;j++){
      const path=t=>around(center,j*PI/2-a*.85+t*5.4,r*(1-t*.94)*(1-.14*sin(t*PI)),t*t*38);
      band(path,10,b,.56,28);band(path,2.8,"#d698ff",.98,28);
      band(t=>path(.1+.76*t),1.2,white,.9,20,true);
    }
    rim(top,size*.5,size*.4,"#130d28",1);rim(top,size,2.4,"#ffe1ff");
    for(let j=0;j<12;j++){
      const t=(j/12+(still?0:age))%1;
      shard(around(center,a*.9+j*2.4,r*(1-t),10+t*27),2,5,c,1,j);
    }
    flare(top,90,c,.36);
  }else if(id==="blood"){
    if(kind==="drain"){
      for(const side of [-1,1]){
        const path=t=>add(lerp(top,dest,t),side*23*sin(PI*t),0,48*sin(PI*t)+side*10*sin(PI*2*t));
        beam(path,2.2,"#ff447c");
        for(let j=0;j<3;j++)shard(path(clamp(u*1.5-j*.18,0,1)),3,5,"#ff3062");
      }
      flare(dest,61);
    }else{
      pulse(center,r*out);sparks(center,8,r,68*out);
    }
  }else if(id==="clock"){
    rim(center,r,.95,c,.68);
    for(let j=0;j<12;j++){
      const angle=j*PI/6;
      const path=t=>around(center,angle,r*(1-t*(j%3?.065:.14)));
      band(path,j%3?1.5:3.5,gold,.97,2,false,false);
    }
    for(let j=0;j<2;j++){
      const angle=(j?1-u*2:1-u)*full-PI/2;
      band(t=>around(center,angle,r*t*(j?.54:.76)),j?3.6:2,j?c:white,.86,4,false,false);
    }
    for(let j=0;j<4;j++)rim(center,44,2.3,c,1,j*PI/2+a*.35,1.08);
    shard(top,6,14,gold);flare(top,43);
  }else if(id==="snow"){
    if(kind==="snow"){
      for(let j=0;j<3;j++)rim(center,r,2.5,c,.85,j*full/3+a*.18,1.85);
      for(let j=0;j<16;j++){
        const t=(age/1.1+j*.42)%1;
        const o=around(center,j*2.4+.25*a,r*(.26+.15*(j%5)),100*(1-t)+6);
        if(j%3===0)flake(o,15);else shard(o,3,6,white,.48);
      }
    }else{
      pulse(center,r*out);
      for(let j=0;j<7;j++)shard(around(center,j*full/7,r*.63,6),4*beat,29*beat,c,.23,j);
    }
  }else if(id==="meteor"){
    const o=add(center,-82*(1-u*u),-42*k,144*(1-u*u));
    rim(center,r,1,c);rim(center,r*k,1.7,gold);
    for(let j=0;j<4;j++){
      const path=t=>around(add(o,-55*t,-28*t,95*t),j*PI/2+3*t+a*.3,16*(1-t));
      band(path,9-j,c,.9,12,true);band(path,4,"#fff674",1,12);
      shard(around(o,j*PI/2+a*.43,15),9,15,j%2?b:gold,.9,j);
    }
    shard(o,23,25,"#983b2b",.72,a);
    for(let j=0;j<6;j++)shard(around(o,j*PI/3+a*.32,23),5,11,"#ffce49",.48,j);flare(o,100,"#ff7d2b");
  }else if(id==="vine"){
    for(const side of [-1,1]){
      const vine=t=>around(center,PI*side/2+8*t,20-7*t,64*t*out);
      band(vine,4.4,"#226542",1,24,true);band(vine,2.2,c,1,24);
      for(let j=0;j<5;j++){
        const ang=j*1.6+side*PI/2;
        shard(around(vine(j/5),ang,6),3.6,10*beat,j%2?c:"#d8ff70",1.15,ang);
      }
      shard(vine(1),5,8,gold);
    }
    flare(top,56,c,.38);
  }else if(id==="soul"){
    if(kind==="bite"){
      for(const sign of [-1,1])beam(t=>around(dest,sign*(t*2.5+.2),15+15*k,7*t),3);
      sparks(dest,5,25*out,14);flare(dest,52);
    }else{
      const o=add(top,0,0,42+8*sin(a));
      for(let j=0;j<3;j++){
        const path=t=>add(o,14*sin(a*.8+4*t+j)-19*t,j*4-6,-38*t);
        band(path,6,c,.74,14,true);
      }
      shard(o,17,21,c);
      box(add(o,0,12,0),10,3,7,"#174e60");
      for(const sign of [-1,1])box(add(o,sign*5,16,1),1.8,2,3,white);
      flare(o,66,c,.4);
    }
  }else if(id==="bot"){
    const path=t=>add(lerp(top,dest,t),0,0,88*4*t*(1-t));
    const o=path(u);
    band(t=>path(t*u),3,gold,.74);
    box(o,13,9,11,"#d37629");box(add(o,0,7,1),11,4,7,ink);
    box(add(o,0,0,15),1,1,6,ink);shard(add(o,0,0,22),3,4,c);
    for(const side of [-1,1]){
      box(add(o,side*5,11,1),2,2,3,c);
      box(add(o,side*16,0,4+6*beat),4,5,7,gold);
      shard(add(o,side*7,0,-14),4,9,c);
    }
    rim(dest,16+12*k,1.5,c);flare(o,46,c,.3);
  }else if(kind==="ray"||kind==="copy"||kind==="bolt"){
    const copy=id==="copy",path=t=>add(lerp(top,dest,t),id==="drone"?sin(PI*6*t)*5:0,0,(copy?58:5)*4*t*(1-t));
    const head=copy?u:1;
    beam(t=>path(copy?head*(.32+.68*t):t),copy?2:3*k+.85);
    const o=path(head);
    if(copy){
      for(const side of [-1,1])shard(add(o,side*8,0,4),3,8,"#ffdbff",.85,side*PI/2+PI/2);
      shard(o,4,7,c,.65);
    }else sparks(dest,5,17*out,18);
    flare(o,56);
  }else if(id==="drone"){
    const o=add(center,0,0,46+3*sin(a*2));
    for(let j=0;j<3;j++)rim(center,26,1.6,c,.86,j*full/3-a*.75,1.56);
    for(const side of [-1,1]){
      box(add(o,side*11,0,0),9,2,2,ink);
      rotor(add(o,side*18,0,4),10,a*4);
      shard(add(o,side*8,0,-9),2,5,c);
    }
    box(o,10,8,8,b);box(add(o,0,7,1),9,2,5,ink);
    box(add(o,0,9,2),6,1,1.6,c);flare(o,52,c,.34);
  }else if(id==="tower"){
    const rise=Math.min(1,age*6)*Math.min(1,k*5);
    box(center,15,15,4,ink,PI/4);
    box(add(center,0,0,20*rise),7,7,19*rise,b,PI/4);
    for(let j=0;j<4;j++){
      const angle=j*PI/2;
      box(around(center,angle,12,16*rise),3,3,15*rise,c);
      rim(add(center,0,0,42*rise),22,1.5,white,1,angle+a,.94);
    }
    const o=add(center,0,0,54*rise+3*sin(a*2));
    for(let j=0;j<3;j++)band(t=>around(center,a+j*full/3+t*2,26-15*t,t*52*rise),2.3,c,.88,15,true);
    shard(o,11,18,c,0,a*.48);flare(o,60);
  }else if(id==="straw"){
    if(kind==="heart"){
      const o=add(center,0,0,63+4*sin(a*2));
      box(add(center,0,0,24),3,3,28,"#763328");box(add(o,0,0,-10),26,3,3,"#995431");
      box(o,14,11,13,"#e89237");box(add(o,0,0,13),21,17,2,"#ae4822");
      box(add(o,0,0,19),12,10,5,"#ffc461");
      for(const sign of [-1,1]){
        box(add(o,sign*6,11,1),3,1,3,ink);
        shard(add(o,sign*5,8,-19),5,9,"#ff3753",.63,sign<0?PI:0);
      }
      flare(add(o,0,9,-18),42+8*sin(a*2),"#ff6633");
    }else{
      for(let j=0;j<3;j++)rim(center,r*(1-.85*u),3,c,.94,j*full/3+a*.15,1.6);
      for(let j=0;j<8;j++)shard(around(center,j*PI/4,r*k,16*beat),2,9,gold,PI/2,j*PI/4);
    }
  }else if(id==="crown"){
    pulse(center,r*out);
    for(let j=0;j<18;j++){
      const angle=j*full/18,h=beat*(j%2?38:63);
      const o=around(center,angle,r*out,h*.45);
      shard(o,10*beat,h*.76,c,.36,angle);
      if(j%2===0)shard(around(o,angle,h*.28,h*.72),3,6*beat,gold);
    }
    flare(top,60,c,.28);
  }else if(id==="wing"){
    const o=add(top,0,0,16+sin(a)*4);
    for(let j=0;j<5;j++)shard(around(center,j*2.4,20+6*j,6+3*j),1.9,3,c);
    for(const side of [-1,1]){
      const flap=sin(a*3);
      band(t=>add(o,side*30*t,7+22*t,9*sin(PI*t)-12*t),2.7,c,.75,14,true);
      for(let j=0;j<2;j++){
        const tip=t=>add(o,side*(j?27:42)*sin(PI*t),sin(full*t)*(j?10:14)+(j?12:-13)*sin(PI*t),
          sin(PI*t)*((j?7:19)+12*flap));
        const v=tip(.5);
        for(let m=0;m<14;m++)face(m%3?b:c,.76,o,tip(m/14),tip((m+1)/14));
        band(tip,2.1,"#ffddfa",1,22);shard(v,3,5,gold);
      }
    }
    shard(o,4,13,white,1.17,PI/2);flare(o,67,c,.37);
  }else if(id==="jade"){
    if(kind==="jump"){
      const path=t=>add(lerp(top,dest,t),0,0,84*4*t*(1-t)),o=path(u);
      beam(t=>path(t*u),2.4);
      shard(o,13,16,c,1.2,a);rim(o,15,2,gold);
      for(let j=0;j<4;j++)shard(around(o,j*PI/2+a,16,4),3,6,white);
      flare(o,70);
    }else{
      pulse(center,r*out);
      for(let j=0;j<8;j++){
        const s=j*PI/4;
        shard(around(center,s,r*.64*out,32*beat),3,10,c,1.1,s);
      }
    }
  }
}


// One reusable dynamic draw buffer for all active relics. A bounded sprite pool
// adds soft glints without increasing the number of lights or shadow passes.
function createRelicStage(T,scene,glowSprite){
  const colors=new Map(),halos=[],capacity=32768;
  const mesh=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      attribute vec4 pigment;attribute float lateral;
      varying vec4 tint;varying float edge;
      void main(){tint=pigment;edge=lateral;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec4 tint;varying float edge;
      void main(){
        float v=abs(edge);
        float core=1.-smoothstep(.04,.55,v);if(v>1.5)v=0.;
        vec3 col=tint.rgb*(.84+.68*core)+vec3(.055*core);
        gl_FragColor=vec4(col,tint.a*(1.-smoothstep(.29,1.,v)));
        #include <colorspace_fragment>
      }`
  }));
  mesh.material.forceSinglePass=true;
  mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
  const pos=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  const rgb=new T.BufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
  const lateral=new T.BufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage);
  const idx=new T.BufferAttribute(new Uint16Array(capacity*2),1).setUsage(T.DynamicDrawUsage);
  mesh.geometry.setAttribute("position",pos);mesh.geometry.setAttribute("pigment",rgb);mesh.geometry.setAttribute("lateral",lateral);mesh.geometry.setIndex(idx);
  let count,used,h;
  function face(pts,color,alpha,strip=false){
    if(count+pts.length>capacity)return;
    if(!colors.has(color))colors.set(color,new T.Color(color));
    const col=colors.get(color),first=count;
    for(let j=0;j<pts.length;j++){
      const p=pts[j],q=strip?pts[j^1]:p;
      const bleed=strip?.33:0;
      lateral.setX(count,strip?(j===0||j===3?-1:1):2);
      pos.setXYZ(count,p[0]+(p[0]-q[0])*bleed,p[2]+(p[2]-q[2])*bleed,p[1]+(p[1]-q[1])*bleed);rgb.setXYZW(count++,col.r,col.g,col.b,alpha);
    }
    const a=idx.array;
    a[used++]=first;a[used++]=first+1;a[used++]=first+2;
    if(pts.length===4){a[used++]=first;a[used++]=first+2;a[used++]=first+3}
  }
  function light(p,r,color,opacity){
    if(h>=16)return;
    let s=halos[h++];
    if(!s){s=glowSprite(color,r);halos.push(s);scene.add(s)}
    s.visible=true;s.scale.set(r,r,1);s.material.color.set(color);s.material.opacity=opacity;
    s.position.set(p[0],p[2],p[1]).add(mesh.position);
  }
  return (ox,oz,sliding)=>{
    count=used=h=0;
    mesh.position.set(ox,1,oz);
    if(room&&!sliding)for(const d of relicCombat.effects){
      if(d.item.group!=="Sách phép")relicSurfaces(d,time-d.start,face,light,arena.reduced);
    }
    for(let j=h;j<halos.length;j++)halos[j].visible=false;
    mesh.visible=count>0;
    if(!count)return;
    mesh.geometry.setDrawRange(0,used);
    for(const attr of [pos,rgb,lateral,idx]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,attr===idx?used:count*attr.itemSize);
      attr.needsUpdate=true;
    }
  };
}
