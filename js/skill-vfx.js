// Một bộ hình học dùng chung cho Three.js và Canvas. Chỉ đọc đồng hồ và vị trí mô phỏng.
"use strict";
(()=>{
  const TAU=2*Math.PI,{sin,cos,PI}=Math;
  const sat=x=>Math.max(0,Math.min(1,x)), out=x=>1-(1-sat(x))**3;
  const fade=(age,life,tail=.25)=>sat((life-age)/tail);
  const white="#ffffea",ink="#25193d";
  // Viền tối, sắc chính, lõi sáng. Các tông được giữ nguyên cả trên nền tuyết.
  const colors={
    flash:["#a34518","#ffad22","#fff38a"],ice:["#2557a4","#45cdfd","#d1ffff"],
    wind:["#126369","#24efb0","#c6ffe2"],shield:["#ae4027","#ff7931","#ffe579"],
    mech:["#204baa","#419fff","#91faff"],stealth:["#441c84","#b359ff","#ffaffb"],
    rain:["#1d624c","#7ddd4b","#eaff98"],summon:["#2d4391","#14e1d1","#b1ffff"],
    poison:["#407233","#b3f232","#f5ff95"],moon:["#711539","#f52c62","#ffc4ae"]
  };

  // Tọa độ nội bộ [x, z, cao]. Mỗi lớp có một bộ đệm dùng lại, cả chiêu chỉ cần hai lượt vẽ.
  function layer(T,scene,glow){
    const geometry=new T.BufferGeometry(),capacity=24576;
    function field(name,size){
      const attr=new T.BufferAttribute(new Float32Array(size*capacity),size);
      attr.setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,attr);return attr;
    }
    const position=field("position",3),color=field("color",4),cache=new Map();
    const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
      side:T.DoubleSide,toneMapped:false,fog:false,blending:glow?T.AdditiveBlending:T.NormalBlending});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(geometry,mat);
    mesh.name=glow?"skill-light":"skill-shapes";
    mesh.renderOrder=glow?8:4;mesh.frustumCulled=false;mesh.visible=false;
    scene.add(mesh);
    let count=0;
    function vertex(p,c,a){
      position.setXYZ(count,p[0],p[2],p[1]);color.setXYZW(count++,c.r,c.g,c.b,a);
    }
    function triangle(a,b,c,hex,alpha){
      if(alpha<=.002||count+3>capacity)return;
      let rgb=cache.get(hex);
      if(!rgb){rgb=new T.Color(hex);cache.set(hex,rgb)}
      vertex(a,rgb,alpha);vertex(b,rgb,glow?0:alpha);vertex(c,rgb,glow?0:alpha);
    }
    function finish(ox,oz,h){
      mesh.visible=count>0;
      if(!count)return;
      mesh.position.set(ox,h,oz);geometry.setDrawRange(0,count);
      for(const attr of [position,color]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);
        attr.needsUpdate=true;
      }
      count=0;
    }
    return {triangle,finish};
  }
  window.createSkillVfx=({T,scene,heightAt})=>{
    const body=layer(T,scene,false),light=layer(T,scene,true);
    function glow(o,r,color,alpha){
      let prev=face(o,r,0);
      for(let i=1;i<=14;i++){
        const a=TAU*i/14,next=face(o,r*cos(a),r*sin(a));
        light.triangle(o,prev,next,color,alpha);prev=next;
      }
    }
    const paint=brush(body.triangle,glow);
    return {update(ox,oz,hx,hz,now,p,zones,events,minions=[],clone=null){
      paint(now,[hx-ox,hz-oz,0],p,zones,events,minions,clone);
      // Đất gồ ghề cao tối đa 9, lớp báo đòn của quái ở độ cao 11.
      const h=heightAt(p.x,p.y)>0?10:1;
      body.finish(ox,oz,h);light.finish(ox,oz,h);
    }};
  };

  const sy=v=>v[1]-v[2]*.74;
  window.drawSkillVfx2D=(g,now,p,zones,events,minions,clone)=>{
    function triangle(a,b,c,color,alpha){
      if(alpha<=.002)return;
      g.globalAlpha=alpha;g.fillStyle=color;
      g.beginPath();g.moveTo(a[0],sy(a));g.lineTo(b[0],sy(b));g.lineTo(c[0],sy(c));g.fill();
    }
    function glow(o,r,color,alpha){
      if(r<1||alpha<=.002)return;
      const x=o[0],y=sy(o),f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,color);f.addColorStop(1,color+"00");
      g.globalAlpha=alpha;g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
    }
    g.save();brush(triangle,glow)(now,[p.x,p.y,0],p,zones,events,minions,clone);g.restore();
  };

  const add=(o,x,z,h=0)=>[o[0]+x,o[1]+z,o[2]+h];
  const polar=(o,a,r,h=0)=>add(o,r*cos(a),r*sin(a),h);
  const face=(o,x,y)=>add(o,x,-y*.6,y*.8);
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  function brush(tri,glow){
    function quad(a,b,c,d,color,opacity){
      tri(a,b,c,color,opacity);tri(a,c,d,color,opacity);
    }
    // Viền hướng theo camera để tia thẳng đứng cũng có bề dày.
    function beam(a,b,w,color,k,end=w){
      const angle=Math.atan2(.8*(b[1]-a[1])-.6*(b[2]-a[2]),b[0]-a[0]);
      const x=sin(angle)*.5,y=cos(angle)*.5;
      quad(face(a,x*w,y*w),face(b,x*end,y*end),face(b,-x*end,-y*end),face(a,-x*w,-y*w),color,k);
    }
    function arc(o,r,w,start,sweep,col,k,tip=false,lift=0){
      if(r<1||k<.005)return;
      const n=Math.ceil(Math.abs(sweep)*Math.min(11,r*.14))+1;
      let a=polar(o,start,r-w/2),b=polar(o,start,r+w/2);
      for(let i=1;i<=n;i++){
        const t=i/n,angle=start+sweep*t,half=w*.5*(tip?(1-t*t):1);
        const c=polar(o,angle,r-half,lift*t),d=polar(o,angle,r+half,lift*t);
        quad(a,b,d,c,col,k);a=c;b=d;
      }
    }
    function circle(o,r,w,col,k){arc(o,r,w,0,TAU,col,k)}
    function facet(o,r,h,pal,k,lean=0){
      const [shadow,mid,hi]=pal,tip=add(o,lean,0,h),base=add(o,0,0,-h*.15);
      const l=add(o,-r,0,h*.42),m=add(o,0,r*.8,h*.31),b=add(o,r,0,h*.42);
      tri(tip,l,m,hi,k);tri(tip,m,b,mid,k);tri(base,m,l,mid,k);tri(base,m,b,shadow,k);
      beam(l,tip,1.5,white,k,0);
    }
    function star(o,r,c,k){
      const l=face(o,-r,0),b=face(o,r,0),u=face(o,0,r*1.35),d=face(o,0,-r*1.35);
      quad(l,face(o,0,r*.23),b,face(o,0,-r*.23),c,k);
      quad(u,face(o,r*.24,0),d,face(o,-r*.24,0),white,k);
    }
    function sparks(o,r,n,a,pal,k){
      for(let i=0;i<n;i++){
        const b=i*2.4,d=r*(.5+.5*(i*17%11)/11)*out(a*1.7);
        const point=polar(o,b,d,5+sin(a*PI)*(23+i%5*9));
        const size=(2+i%4)*k;
        if(i%4===0)star(point,size*2,pal[2],k);
        else quad(face(point,-size,0),face(point,0,size),face(point,size,0),face(point,0,-size),pal[i%2+1],k);
      }
    }
    function seal(o,r,n,angle,pal,k){
      const [edge,mid,hi]=pal;
      circle(o,r,5,edge,k*.75);circle(o,r,2.8,hi,k);
      for(let i=0;i<n;i++){
        const a=angle+i*TAU/n;
        arc(o,r*.91,2,a+.07,TAU/n-.14,mid,k*.84);
        const p=polar(o,a,r);
        quad(polar(o,a,r-7),polar(p,a+PI/2,4),polar(o,a,r+7),polar(p,a-PI/2,4),mid,k);
        beam(polar(o,a,r-5),polar(o,a,r+4),2,white,k);
      }
    }
    function blade(o,r,a,pal,k,dir=1){
      arc(o,r,15,a,dir*2.0,pal[0],k*.82,true,15);
      arc(o,r+2,10,a,dir*2.0,pal[1],k,true,15);
      arc(o,r+5,4,a,dir*2.0,pal[2],k,true,15);
      arc(o,r-12,2,a+dir*.2,dir*1.4,pal[2],k*.8,true,17);
      glow(polar(o,a,r),22,pal[1],.43*k);
    }
    // Cánh đập quanh điểm gắn trên vai. Mặt đóm luôn hướng về camera.
    function lanternBug(point,t,size,k){
      const at=(x,y)=>face(point,x*size,y*size);
      function oval(x,y,rx,ry,col,alpha,tilt=0){
        const center=at(x,y),c=cos(tilt),s=sin(tilt);
        let prev=at(x+rx*c,y+rx*s);
        for(let i=1;i<=10;i++){
          const a=i*TAU/10,u=rx*cos(a),v=ry*sin(a);
          const next=at(x+u*c-v*s,y+u*s+v*c);
          tri(center,prev,next,col,alpha*k);prev=next;
        }
      }
      const flap=.54+.42*sin(t);
      for(const sign of [-1,1]){
        const x=sign*(4+5*cos(flap)),y=1+5*sin(flap);
        oval(x,y,6.1,2.8,"#6aefd2",.9,sign*flap);
        oval(x,y+.5,5.5,1.7,"#e4fff3",.96,sign*flap);
        oval(sign*7,-2,4.4,2.1,"#91f8e3",.85,-sign*.52);
        beam(at(2*sign,4),at(4*sign,8),1.1*size,ink,k,.7*size);
        oval(4*sign,8,1.25,1.25,"#ffe585",1);
      }
      oval(0,-4.9,4.2,4.9,"#ffad23",1);
      oval(0,-6,3.1,3.2,"#ffffa4",1);
      oval(0,.8,6,5.5,"#8c4524",1);
      oval(0,1,5.3,4.8,"#ffc854",1);
      for(const sign of [-1,1]){
        oval(sign*2.2,1,1.15,1.8,ink,1);
        oval(sign*3.7,-.9,1.1,.65,"#ff8552",1);
      }
      glow(at(0,-7),24*size,"#ffb62d",.34*k);
      glow(at(0,-7),9*size,"#ffffaa",.74*k);
    }
    // Chừa khoảng trống ở giữa cho nhân vật. Viền ngoài luôn khớp bán kính gây choáng.
    function lanternFlash(o,r,age){
      const [edge,honey,cream]=colors.flash,mint="#75ffdc";
      const k=fade(age,.94,.34),pulse=out(age*4.2);
      if(!k)return;
      circle(o,r,3.4,edge,.54*k);
      circle(o,r,1.85,cream,.96*k);
      glow(o,r*1.09,honey,k*(.08+.25*(1-pulse)));
      if(pulse<1)circle(o,r*(.22+.78*pulse),3.6,mint,.85*k);
      for(let i=0;i<4;i++){
        const angle=i*PI/2+.18,phase=age*.95+i*2.38;
        const launch=out((age-(i%2)*.04)*2.65);
        const reach=r*(.29+(.55+.035*sin(phase))*launch);
        const head=angle+age*1.24+launch*.76;
        const rise=launch*(18+7*sin(phase+age*6));
        const trail=(u,offset)=>polar(o,head-1.24*(1-u),reach*(.44+.56*u)+offset,rise*u*u);
        const opacity=launch*k;
        arc(o,r*.958,1.75,angle-age*.86,1.14,mint,.73*k,true);
        // Dùng chung mép dải sáng để đường cong liền mạch giữa các đoạn.
        let a=trail(0,0),b=a,c=a;
        for(let j=1;j<=18;j++){
          const u=j/18,w=3.25*sin(PI*u)*opacity;
          const l=trail(u,-w),m=trail(u,w*.33),h=trail(u,w);
          quad(a,b,m,l,honey,.51*opacity);
          quad(b,c,h,m,cream,.97*opacity);
          a=l;b=m;c=h;
          if(j%4===0){
            const pt=trail(u,0);
            glow(pt,17,honey,.22*opacity);
            const dust=face(pt,8*sin(j+phase),7*cos(j+phase)+age*14);
            star(dust,(2.8+1.7*sin(j+age*14))*k,j===8?mint:cream,opacity);
          }
        }
        const point=trail(1,0);
        if(opacity>.01)lanternBug(point,age*38+i*2,opacity,opacity);
        const rim=polar(o,head+.46,r,2);
        glow(rim,19,mint,.28*k);
        star(rim,6*k,cream,k);
      }
    }
    // The crest follows the caster. The damage circle stays at the cast point.
    function frostCrest(hero,age,charge){
      const rise=sat(age/charge),k=fade(age,charge+.08,.08);
      const center=face(hero,0,94+rise*42);
      if(age>=charge){
        const t=sat((age-charge)/1.04);
        if(t>=1)return;
        glow(center,74,colors.ice[2],.48*(1-sat(t*5)));
        for(let i=0;i<24;i++){
          const a=TAU*i/24+.068*sin(i*71),r=i%2?46+7*cos(i*5):77+9*sin(i*2.4);
          const ray=u=>face(center,r*cos(a)*out(u),r*.78*sin(a)*out(u)-23*u*u);
          const opacity=(1-t*t)*sat(t*12),tip=ray(t);
          const col=[white,"#71eaff","#b59bff"][i%3];
          beam(tip,ray(Math.max(0,t-.21)),3*opacity,col,opacity,0);
          star(tip,(i%2?3:5)*opacity,col,opacity);
          star(ray(Math.max(0,t-.16)),2*opacity,colors.ice[2],opacity*.7);
        }
      }
      if(k<=0||rise<=0)return;
      for(let i=0;i<12;i++){
        const t=sat((age-(i%4)*.12)/.65),a=TAU*i/12+t*1.38;
        const r=(48+i%3*6)*(1-t);
        star(face(center,r*cos(a),.78*r*sin(a)-28*(1-t)),3.7*sin(PI*t),white,k);
      }
      const size=(4+30*rise)*k;
      const point=(a,r)=>face(center,size*r*cos(a),size*r*sin(a));
      const [edge,mid,hi]=colors.ice;
      glow(center,size*1.45,mid,.24*k);
      for(let j=0;j<6;j++){
        const a=j*PI/3+age*1.58;
        const end=point(a,.98);
        beam(center,end,4,edge,k*.89,1.6);
        beam(center,end,2.3,hi,k,1.1);
        for(const side of [-1,1]){
          const start=point(a,.48),tip=point(a+.31*side,.79);
          beam(start,tip,3,edge,k,1);
          beam(start,tip,1.8,hi,k,.7);
          tri(point(a,.72),point(a+.14*side,.92),point(a,1.11),side>0?mid:hi,k);
        }
        if(j%2===0)star(point(a+.52,1.12+age*.34),2.6*rise,hi,k);
      }
      star(center,size*.31,white,k);
    }
    function iceNova(o,r,age){
      const pal=colors.ice,[shadow,mid,hi]=pal;
      const k=fade(age,1,.34),f=out(age*4),n=6;
      // Leave a gap between ground crystals directly behind the floating crest.
      const angle=0;
      if(!k)return;
      const radius=r*f;
      seal(o,radius,n,angle,pal,k);
      glow(o,r*1.2,mid,k*(.12+.33*(1-f)));
      circle(o,radius*.45,2,hi,k*.75);
      for(let i=0;i<n;i++){
        const a=i*TAU/n+angle;
        const start=polar(o,a,radius*.23),end=polar(o,a,radius*.86);
        beam(start,end,7,shadow,k*.55);beam(start,end,3,hi,k);
        for(const sign of [-1,1]){
          for(const v of [.44,.68]){
            const root=polar(o,a,radius*v),tail=polar(root,a+sign*.78,radius*.16);
            beam(root,tail,6,shadow,.45*k,2);beam(root,tail,3,hi,k,1);
          }
        }
        for(let j=0;j<3;j++){
          const pt=polar(o,a+(j-1)*.115,radius*(j===1?.84:.75));
          const h=out((age-.045*j)*4.8)*k*(j===1?59:31);
          if(h<2)continue;
          facet(pt,h*.21,h,pal,k,cos(a)*h*.32+(j-1)*5);
        }
        glow(add(end,0,0,25),50,mid,k*.44);
        star(add(end,0,0,51*k),8,white,k);
      }
      sparks(o,r*1.15,22,age,pal,k);
    }
    function wind(o,dest,age){
      const pal=colors.wind,k=fade(age,.66,.43),t=sat(age/.15);
      if(!k)return;
      const a=Math.atan2(dest[1]-o[1],dest[0]-o[0]),head=mix(o,dest,t);
      for(let i=-2;i<=2;i++){
        const v=i*10,base=polar(o,a+PI/2,v,11+8*(i+2));
        const end=polar(head,a+PI/2,v*.5,12+6*(i+2));
        beam(mix(base,end,sat(age-.15)),end,1,pal[1],k*.75,9);
        beam(base,end,.1,pal[2],k,3);
      }
      for(let i=0;i<3;i++){
        const center=add(mix(o,head,1-i*.23),0,0,5+i*6);
        blade(center,43-i*6,a+1.05-age*3,pal,k,-1);
      }
      glow(add(head,0,0,20),55,pal[1],k*.44);
      sparks(head,62,12,age*1.45,pal,k);
    }
    function stealth(o,age,boom,r){
      const pal=colors.stealth,k=fade(age,.76,.38);
      if(!k)return;
      const radius=(boom?r:59)*out(age*4);
      if(boom)seal(o,radius,4,-age*2,pal,k);
      const center=add(o,0,0,20);
      glow(center,radius,pal[1],.52*k);
      for(let i=0;i<4;i++){
        const a=-age*5+i*PI/2;
        blade(center,radius*.63,a,pal,k);
        const pos=polar(center,a,radius*.86,12*sin(age*5));
        for(let j=0;j<4;j++){
          const b=j*PI/2+age*11,tip=polar(pos,b,17);
          tri(polar(pos,b-1,7),tip,polar(pos,b+.87,5),ink,k);
          beam(polar(pos,b-1,7),tip,3,pal[2],k,0);
        }
        star(pos,4,pal[1],k);
      }
      sparks(o,radius,16,age,pal,k);
    }
    function shield(o,now,remaining){
      const pal=colors.shield,k=sat(remaining*4);
      seal(o,40,8,now,pal,k*.93);
      for(let i=0;i<8;i++){
        const a=i*PI/4+now*1.45,pt=polar(o,a,40,24+sin(now*6+i)*2);
        const left=polar(pt,a-PI/2,14),right=polar(pt,a+PI/2,14);
        const outline=[add(pt,0,0,19),add(right,0,0,11),add(right,0,0,-8),
          add(pt,0,0,-19),add(left,0,0,-8),add(left,0,0,11)];
        for(let j=0;j<6;j++){
          const from=outline[j],to=outline[(j+1)%6];
          tri(pt,from,to,pal[j%2],k*.23);
          beam(from,to,2,pal[j===0||j===5?2:1],k*.95);
        }
        beam(add(pt,0,0,8),add(pt,0,0,-7),3,pal[2],k);
        if(i%2===0)glow(pt,24,pal[1],k*.33);
      }
    }
    function mech(o,now,remaining){
      const pal=colors.mech,k=sat(remaining*4);
      circle(o,44,3,pal[1],k);
      for(let i=0;i<12;i++)arc(o,49,9,now*2+i*TAU/12,.29,i%3?pal[2]:"#ffcf5c",k);
      for(const side of [-1,1]){
        const pt=add(o,side*41,2,38+4*sin(now*8));
        const foot=add(pt,-side*5,0,-32);
        glow(pt,42,pal[1],k*.45);
        beam(pt,foot,14,pal[1],k*.64,1);beam(pt,foot,6,white,k,0);
        let from=pt;
        for(let i=1;i<=6;i++){
          const to=add(pt,-side*4*i,0,5*i+sin(i*7+Math.floor(now*20))*7);
          beam(from,to,5,pal[1],k);beam(from,to,2,white,k);from=to;
        }
        for(let i=0;i<8;i++){
          const a=i*PI/4+now*side*3,pt2=face(pt,cos(a)*16,sin(a)*16);
          beam(pt,pt2,3,pal[0],k,7);beam(mix(pt,pt2,.6),pt2,5,"#fbd265",k);
        }
        facet(add(pt,0,0,-7),7,15,pal,k);
        star(pt,5,pal[2],k);
      }
    }
    function moon(o,now,remaining){
      const pal=colors.moon,k=sat(remaining*4);
      seal(o,60,6,-now*.67,pal,k*.9);
      const center=add(o,0,0,14);
      for(const side of [0,PI]){
        const a=side+now*4.3;
        blade(center,60,a,pal,k,-1);
        const pt=polar(center,a,60);
        beam(pt,polar(center,a-.2,42),5,pal[2],k,1);
        star(pt,6,pal[2],k);
        for(let i=1;i<=6;i++)facet(polar(center,a-i*.3,53-3*sin(i),8+i),3,7,pal,k*(1-i/7));
      }
      const orb=add(o,0,0,90+sin(now*3)*4);
      glow(orb,37,pal[1],.48*k);
      let left=face(orb,0,-15),right=left;
      for(let i=1;i<=16;i++){
        const a=i*PI/16;
        const b=face(orb,-14*sin(a),-15*cos(a)),c=face(orb,-4*sin(a),-15*cos(a));
        quad(left,right,c,b,pal[1],k);beam(left,b,2,pal[2],k);
        left=b;right=c;
      }
      star(face(orb,5,4),7,pal[2],k);
    }
    function rain(o,r,phase,now,wave){
      const pal=colors.rain;
      seal(o,r,8,-now*.27,pal,.89);
      circle(o,r*phase,2,pal[2],.6*(1-phase));
      for(let i=0;i<12;i++){
        const cycle=(wave+phase)*.5+i/12,t=cycle%1;
        const a=i*2.4+Math.floor(cycle)*1.7,d=r*(.18+.66*(i*13%19)/19);
        const spot=polar(o,a,d),travel=sat(t*1.32);
        const tip=add(spot,-49*(1-travel),0,147*(1-travel)),tail=add(tip,-14,0,42);
        if(travel<1){
          beam(tip,add(tail,-10,0,31),9,pal[1],.55,.1);
          beam(tip,tail,4,pal[0],1);beam(tip,tail,2,white,1);
          for(const side of [-1,1]){
            const edge=add(tip,side*7-5,0,15);
            tri(tip,edge,add(tip,-4,0,10),pal[side>0?1:2],1);
            beam(add(tail,side*4,0,2),mix(tail,tip,.27),5,pal[1],1,0);
          }
        }else{
          const k=fade(t,1,.24);
          star(spot,10*k,pal[2],k);circle(spot,2+16*(1-k),2,pal[1],k);
          glow(spot,27,pal[1],k*.42);
        }
      }
    }
    function poison(o,r,phase,now){
      const pal=colors.poison;
      circle(o,r,4,pal[0],.83);circle(o,r,2,pal[1],.96);
      glow(o,r,pal[1],.19);
      for(let i=0;i<3;i++){
        const a=now*.72+i*TAU/3;
        arc(o,r*.87,3,a,1.55,pal[2],.76,true);
        const pt=polar(o,a,r*.4,6+7*phase);
        for(let j=0;j<12;j++){
          const b=j*TAU/12,rad=r*(.35+.05*sin(now*3+i*2));
          tri(pt,polar(pt,b,rad),polar(pt,b+TAU/12,rad),pal[1],.15);
        }
      }
      for(let i=0;i<8;i++){
        const f=(phase+i/8)%1,a=i*2.4+now*.5;
        const orb=polar(o,a,r*(.2+.52*(i*11%13)/13),6+f*38);
        const size=(i%4+3)*sin(PI*f);
        for(let j=0;j<8;j++){
          const b=j*PI/4,u=face(orb,size*cos(b),size*sin(b)),v=face(orb,size*cos(b+PI/4),size*sin(b+PI/4));
          tri(orb,u,v,pal[0],.45);beam(u,v,1.8,j===2?white:pal[1],.9);
        }
      }
    }
    function spirit(owner,now){
      const o=[owner.x,owner.y,0],pal=colors.summon;
      const k=sat((owner.until-now)*3),s=sat((now-(owner.swingAt??-1))/.24);
      const pt=add(o,0,0,29+sin(now*5+o[0]*.05)*3);
      circle(o,13,2,pal[1],k*.74);glow(pt,38,pal[1],k*.43);
      for(let i=-1;i<=1;i++){
        const tail=add(o,7*i+5*sin(now*7+i),0,3+3*cos(now*9+i));
        beam(add(pt,5*i,0,-6),tail,9,pal[i?1:2],k*.9,0);
      }
      const hood=face(pt,0,13),chin=face(pt,0,-9);
      quad(hood,face(pt,12,1),chin,face(pt,-12,1),pal[2],k);
      quad(face(pt,0,8),face(pt,9,0),chin,face(pt,-9,0),pal[0],k);
      for(const side of [-1,1]){
        beam(face(pt,2*side,-1),face(pt,5*side,1),3,white,k);
        beam(face(pt,side*8,4),face(pt,side*14,15),5,pal[1],k,0);
      }
      if(s<1)blade(add(o,0,0,11),24,s*4,pal,k*(1-s));
    }

    return function paint(now,hero,p,zones,events,minions,clone){
      for(const fx of events){
        const age=now-fx.at;
        if(age<0||age>=(fx.visualLife??1))continue;
        const o=[fx.x,fx.y,0],r=fx.r;
        const k=fade(age,.64,.39);
        switch(fx.kind){
          case "flash":lanternFlash(o,r,age);break;
          case "ice":{
            frostCrest(fx.burst?o:hero,age,fx.charge);
            const sinceBurst=age-fx.charge;
            if(fx.burst&&sinceBurst>.08)iceNova(o,r,(sinceBurst-.08)/1.4);
            break;
          }
          case "wind":wind(o,[fx.x2,fx.y2,0],age);break;
          case "stealth":stealth(o,age,false,r);break;
          case "cloneboom":stealth(o,age,true,r);break;
          case "poison":{
            const cross=add(o,0,0,61+age*64);
            beam(face(cross,-9,0),face(cross,9,0),6,"#aeff65",k);
            beam(face(cross,0,-9),face(cross,0,9),6,"#aeff65",k);
            sparks(o,r,12,age,colors.poison,k);break;
          }
          case "summon":{
            for(let i=0;i<3;i++){
              const a=TAU*i/3;
              seal(polar(o,a,30),24*out(age*5),3,a-age*2,colors.summon,k);
            }
            break;
          }
          case "shield":case "mech":case "moon":
            sparks(o,70,14,age,colors[fx.kind],k);
            circle(o,72*out(age*3),3,colors[fx.kind][2],k*.8);
        }
      }
      for(const z of zones){
        const o=[z.x,z.y,0],phase=sat(1-(z.next-now)/z.every);
        if(z.kind==="rain")rain(o,z.r,phase,now,-z.left);
        if(z.kind==="poison")poison(o,z.r,phase,now);
      }
      if(p.shieldT>0)shield(hero,now,p.shieldT);
      if(p.mechT>0)mech(hero,now,p.mechT);
      if(p.moonT>0)moon(hero,now,p.moonT);
      if(clone){
        const o=[clone.x,clone.y,0],left=Math.max(0,clone.until-now);
        seal(o,clone.r,4,now*.8,colors.stealth,left<.55?.94:.6);
        arc(o,clone.r-12,4,-PI/2,TAU*sat(left/3),colors.stealth[2],.88);
        for(let i=0;i<4;i++){
          const pt=polar(o,i*PI/2+now*2,26,16+sin(now*5+i)*6);
          facet(pt,4,15,colors.stealth,.89);
        }
      }
      for(const m of minions)spirit(m,now);
    };
  }
})();
