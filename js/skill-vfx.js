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
    function triangle(a,b,c,hex,alpha,bAlpha=alpha,cAlpha=alpha){
      if(Math.max(alpha,bAlpha,cAlpha)<=.002||count+3>capacity)return;
      let rgb=cache.get(hex);
      if(!rgb){rgb=new T.Color(hex);cache.set(hex,rgb)}
      vertex(a,rgb,alpha);vertex(b,rgb,glow?0:bAlpha);vertex(c,rgb,glow?0:cAlpha);
    }
    function finish(ox,oz,h){
      mat.opacity=(window.hddPrefs?.fx??100)/100;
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
    const paint=brush(body.triangle,glow,!!window.honMesh?.drake);
    return {update(ox,oz,hx,hz,now,p,zones,events,minions=[],clone=null,blade){
      paint(now,[hx-ox,hz-oz,0],p,zones,events,minions,clone,blade);
      // Đất gồ ghề cao tối đa 9, lớp báo đòn của quái ở độ cao 11.
      const h=heightAt(p.x,p.y)>0?10:1;
      body.finish(ox,oz,h);light.finish(ox,oz,h);
    }};
  };

  const sy=v=>v[1]-v[2]*.74;
  window.drawSkillVfx2D=(g,now,p,zones,events,minions,clone)=>{
    function triangle(a,b,c,color,alpha,bAlpha=alpha,cAlpha=alpha){
      alpha=(alpha+bAlpha+cAlpha)/3;
      if(alpha<=.002)return;
      g.globalAlpha=Math.min(1,alpha*(window.hddPrefs?.fx??100)/100);g.fillStyle=color;
      g.beginPath();g.moveTo(a[0],sy(a));g.lineTo(b[0],sy(b));g.lineTo(c[0],sy(c));g.fill();
    }
    function glow(o,r,color,alpha){
      if(r<1||alpha<=.002)return;
      const x=o[0],y=sy(o),f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,color);f.addColorStop(1,color+"00");
      g.globalAlpha=Math.min(1,alpha*(window.hddPrefs?.fx??100)/100);g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
    }
    g.save();brush(triangle,glow)(now,[p.x,p.y,0],p,zones,events,minions,clone);g.restore();
  };

  const add=(o,x,z,h=0)=>[o[0]+x,o[1]+z,o[2]+h];
  const polar=(o,a,r,h=0)=>add(o,r*cos(a),r*sin(a),h);
  const face=(o,x,y)=>add(o,x,-y*.6,y*.8);
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  function brush(tri,glow,hasDrakes=false){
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
      const k=fade(age,2.05,.78),pulse=out(age*2.4);
      const ring=fade(age,1.2,.29);
      if(!k)return;
      circle(o,r,3.4,edge,.54*ring);
      circle(o,r,1.85,cream,.96*ring);
      glow(o,r*1.09,honey,k*(.08+.25*(1-pulse)));
      if(pulse<1)circle(o,r*(.22+.78*pulse),3.6,mint,.85*k);
      for(let i=0;i<4;i++){
        const angle=i*PI/2+.18,phase=age*.95+i*2.38;
        const launch=out((age-(i%2)*.05)*1.8);
        const reach=r*(.29+(.55+.035*sin(phase))*launch-.32*out((age-1.25)*1.3));
        const head=angle+age*1.58+launch*.76;
        const rise=launch*(24+9*sin(phase+age*6))+52*out((age-1.2)*1.1);
        const trail=(u,offset)=>polar(o,head-1.24*(1-u),reach*(.44+.56*u)+offset,rise*u*u);
        const opacity=launch*k;
        arc(o,r*.958,1.75,angle-age*.86,1.14,mint,.73*ring,true);
        // Dùng chung mép dải sáng để đường cong liền mạch giữa các đoạn.
        let a=trail(0,0),b=a,c=a;
        for(let j=1;j<=18;j++){
          const u=j/18,w=5.25*sin(PI*u)*opacity;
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
        if(opacity>.01)lanternBug(point,age*38+i*2,1.25*opacity,opacity);
        // Đốm sáng tách khỏi quỹ đạo sau khi hết choáng.
        for(let j=0;j<6;j++){
          const t=sat((age-.67-j*.065)/1.04),f=sin(PI*t)*k;
          if(f<.01)continue;
          const mote=polar(o,angle+j*.26+t*.45,r*(.63+.36*t),16+t*(34+9*(j%4)));
          glow(mote,16*f,honey,.55*f);star(mote,4.3*f,j%2?cream:mint,f);
        }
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
      const [edge,jade,mint]=colors.wind,gold="#ffdf76";
      const k=fade(age,.96,.56),t=sat(age/.15);
      if(!k)return;
      const a=Math.atan2(dest[1]-o[1],dest[0]-o[0]),head=mix(o,dest,t);
      const sweep=out(age/.56),side=a+PI/2;
      // Năm linh quang mô phỏng đóm cuốn quanh người rồi xòe theo hướng chém.
      // Chúng chỉ phát sáng, không phụ thuộc lượng đóm còn trong quỹ đạo.
      const turn=sat(age/.33),fan=out((age-.23)/.53),fire=fade(age,.8,.38);
      for(let i=0;i<5&&fire>0;i++){
        const angle=i*TAU/5+TAU*turn*turn*(3-2*turn);
        const spread=a+(i-2)*.54;
        const arcPos=lag=>mix(
          polar(head,angle-lag,32+18*sin(PI*turn),36+18*sin(angle-lag)),
          polar(head,spread-lag*.22,82-lag*22,34+19*sin(i*1.2)),fan);
        const pos=arcPos(0);
        let prev=pos;
        for(let j=1;j<=9;j++){
          const next=arcPos(j*.125);
          beam(prev,next,2.3*(10-j)/9,mint,fire*.77,2.3*(9-j)/9);
          prev=next;
        }
        glow(pos,18,jade,.84*fire);
        star(pos,5*fire,white,fire);
        for(const dir of [-1,1]){
          const y=3+2*sin(age*48+i);
          tri(pos,face(pos,dir*6,y),face(pos,dir*2,y+1),mint,.9*fire);
        }
      }
      // Hai luồng gió quấn quanh đường lướt, tan dần từ điểm xuất phát.
      for(const sign of [-1,1]){
        const tail=sat((age-.15)/.53);
        let prev,prevWidth;
        for(let j=0;j<=24;j++){
          const u=j/24,v=tail+u*(1-tail),spin=v*5.4-age*7;
          const width=sin(u*PI)*t*(1-tail);
          const pt=polar(mix(o,head,v),side,sign*(8+15*cos(spin)),25+sign*16*sin(spin));
          if(j){
            beam(prev,pt,8*prevWidth,jade,.43*k,8*width);
            beam(prev,pt,2.4*prevWidth,mint,k,2.4*width);
          }
          prev=pt;prevWidth=width;
        }
      }
      // Lưỡi liềm nghiêng theo hướng kiếm, thu nhỏ dần về hai đầu.
      const radius=39+33*sweep,span=1.7+1.74*sweep;
      const point=(u,dr=0)=>polar(head,a+1.02-sweep*1.25+(u-.5)*span,radius+dr-13*(1-u),
        26+(1-2*u)*cos(a)*17+9*sweep+10*sin(u*PI));
      let lo=point(0),ridge=lo,lip=lo,trace=point(0,6);
      for(let j=1;j<=56;j++){
        const u=j/56,w=sin(PI*u)*(.44+.56*t);
        const p=point(u,-23*w),q=point(u,-7*w),r=point(u),s=point(u,6+4*w);
        const power=k*sat((age-.055*u)*16)*sat(w*4);
        tri(lo,ridge,q,jade,0,.78*power,.78*power);
        tri(lo,q,p,jade,0,.78*power,0);
        tri(ridge,lip,r,mint,.08*power,power,power);
        tri(ridge,r,q,mint,.08*power,power,.08*power);
        beam(lip,r,2.5*w,white,power);
        beam(trace,s,1.15*w,gold,.9*power);
        if(j%3===0)glow(r,26,jade,.46*w*power);
        lo=p;ridge=q;lip=r;trace=s;
      }
      const tip=point(.14+.72*sweep);
      star(tip,9*k,gold,k);glow(tip,28,gold,.5*k);
      // Lá lật mặt quanh trục gân. Các tia vàng nhỏ trôi ra ngoài quỹ đạo lá.
      for(let i=0;i<14;i++){
        const angle=i*2.4+age*4,spread=22+41*sweep+7*sin(i*7);
        const pos=polar(mix(o,head,(i%5+1)/5),angle,spread,16+34*sin(PI*age/.96)+10*cos(i));
        const size=(5+i%4)*k,tilt=angle+PI/2+sin(age*7+i)*.7;
        const x=cos(tilt)*size,y=sin(tilt)*size,fold=.42*cos(age*14+i);
        const base=face(pos,-x,-y),end=face(pos,x,y);
        tri(base,face(pos,-y*fold,x*fold),end,jade,k);
        tri(base,face(pos,y*fold,-x*fold),end,edge,k);
        beam(base,end,1.4,mint,k,.1);
        const spark=polar(pos,angle,13+10*sin(i));
        star(spark,(2.8+1.8*cos(age*14+i))*k,gold,k);
        glow(spark,10,gold,.32*k);
      }
    }
    function petal(o,a,size,k){
      const pt=(x,y)=>face(o,size*(x*cos(a)-y*sin(a)),size*(x*sin(a)+y*cos(a)));
      for(const side of [-1,1]){
        const mid=pt(.61,side*.43),tip=pt(1,side*.21);
        tri(o,mid,pt(.78,0),side>0?"#ff73b8":"#ffbadd",k);
        tri(mid,tip,pt(.78,0),"#ffe0ed",k);
      }
    }
    function shadowFly(pos,a,k){
      glow(pos,15,"#ff75be",k*.9);
      for(const side of [-1,1])petal(pos,PI/2+side*(.89+.4*sin(a)),7,k);
      star(pos,3.6,"#fff3af",k);
    }
    function stealth(o,age,boom,r){
      const k=fade(age,.92,.37),charge=boom?1:sat(age/.26);
      if(!k)return;
      const burst=out((age-(boom?0:.26))/.43),radius=boom?r:66;
      const center=add(o,0,0,23);
      glow(center,36+burst*24,"#f988ff",k*(.19+.7*charge)*(1-.78*burst));
      for(let i=0;i<5;i++){
        const a=TAU*i/5+charge*2.66+burst*.8;
        const d=radius*(.83*(1-charge)+burst);
        const pos=polar(center,a,d,12*(1-charge)+burst*(11+9*sin(i*4)));
        shadowFly(pos,age*32+i,k);
        if(burst>0){
          arc(o,radius*burst,2.8,a-.97,.96,"#ff9acb",k,true,8);
          arc(o,radius*burst*.9,1.3,a-1.14,1.05,"#fff4cd",k*.82,true,4);
          for(let j=0;j<4;j++){
            const u=burst*(.53+.16*j);
            const p=polar(o,a-.41*j,u*radius,7+u*(18+13*sin(3*i+j))+11*sin(burst*PI));
            petal(p,i*4+j+age*6,burst*(6+j),k);
          }
        }
      }
    }
    const rim=[[0,1],[.46,.81],[1,.73],[.93,.05],[.76,-.38],[.46,-.73],
      [0,-1],[-.46,-.73],[-.76,-.38],[-.93,.05],[-1,.73],[-.46,.81]];
    function shield(o,now,p,origin){
      const pal=colors.shield,k=sat(p.shieldT/.28),age=p.shieldDuration-p.shieldT;
      phoenix(o,age,p.shieldT);
      const count=p.shieldCount,span=TAU/count,r=40;
      const launch=sat(age/.44);
      circle(o,r,1.1,pal[2],k*.64);
      if(launch<1)circle(o,r*out(launch),3-2*launch,white,1-launch);
      for(let i=0;i<count;i++){
        const a=now*2+span*i,beat=sat((age-.064*(i%3))/.4);
        const u=out(beat)*out(k),h=keeperFireflies.guardHeight(now,a);
        const pt=polar(o,a,r,h);
        const w=Math.min(14,17*span)*u,height=(16+3*sin(beat*PI))*u;
        // Uốn mỗi mặt khiên theo cung tròn chắn đạn.
        const edge=(x,y)=>polar(o,a+x*w/r,r,h+y*height);
        const outline=rim.map(([x,y])=>edge(x,y));
        // Tia lửa từ huy hiệu trên khiên thật truyền đến từng cặp đóm.
        if(origin&&beat>0&&beat<.8){
          const t=beat/.8;
          const spark=v=>add(mix(origin,pt,v),0,0,12*sin(v*PI));
          const head=spark(t),tail=spark(sat(t-.25));
          beam(head,tail,2.7,pal[2],1-t,0);
          star(head,3.5*sin(t*PI),white,1-t);
        }
        for(let j=0;j<outline.length;j++){
          const from=outline[j],to=outline[(j+1)%outline.length];
          tri(pt,from,to,j<6?"#ff8825":"#d83824",.09*k,.28*k,.28*k);
          beam(from,to,j===0||j===11?2:1.25,pal[2],k);
        }
        for(const s of [-1,1]){
          beam(edge(s*.56,.43),edge(s*1.28,1.14),2.8*u,white,k,0);
          beam(edge(0,-.8),edge(s*.78,.03),2.2*u,pal[1],k,0);
        }
        star(outline[0],2.45*u,white,k);
        star(pt,3.5*u,pal[2],.85*k);
        glow(pt,16+9*sin(beat*PI),pal[1],k*(.27+.46*sin(beat*PI)));
        arc(o,r-2,2.8,a,span*-.92,pal[1],.87*k,true,4);
        arc(o,r+2,1.25,a,span*-.8,pal[2],.88*k,true,2);
        for(let j=0;j<3;j++){
          const t=(now*1.42+.13*i+j/3)%1;
          const ember=polar(o,a-t*span*.85,r+3*sin(i+t*5),2+26*t);
          const size=1.7*sin(t*PI)*k;
          beam(ember,add(ember,1,0,3),size,pal[2],k,0);
        }
      }
    }
    function ignite(pt,t,impact){
      const k=1-t,reach=impact?21:11;
      glow(pt,reach*(1+k),"#ff6615",k*.78);
      star(pt,reach*.72*k,"#ffc441",k);
      for(let i=0;i<(impact?9:5);i++){
        const a=i*2.4,r=reach*(.68+.16*(i%3));
        const ember=u=>face(pt,r*cos(a)*u,r*sin(a)*u+6*t);
        beam(ember(out(t)),ember(out(t)*t),2.6*k,i%2?white:"#ffb12b",k,0);
      }
    }
    function mech(o,age,remaining){
      const pal=colors.mech,gold="#ffda77",rise=out(age/.46),k=rise*sat(remaining*4);
      const r=36+30*rise,burst=sat((age-.38)/.58);
      if(burst>0&&burst<1){
        circle(o,r+26*out(burst),2.8*(1-burst),pal[2],1-burst);
        sparks(o,94,14,burst*.58,pal,1-burst);
      }
      // Bảy nhánh mạch theo nhịp cánh, chừa trống phần giữa cho người lái.
      for(let i=0;i<7;i++){
        const a=TAU*i/7+age*1.2;
        arc(o,r,1.5,a,.77,pal[2],.77*k,true);
        arc(o,r-4,2.3,a,.23,gold,k,true);
        const pt=polar(o,a,r,1);
        glow(pt,10,pal[1],.5*k);
        star(pt,2.7,gold,k);
      }
      for(const side of [-1,1]){
        const pt=add(o,side*(32+35*rise),-13,31+4*sin(age*7));
        cog(pt,side*age*2.3,21*rise,k);
        glow(pt,25,pal[1],k*.48);
        for(let i=0;i<3;i++){
          const a=i*TAU/3+age*side*5;
          let from=pt;
          for(let j=1;j<=7;j++){
            const t=j/7,b=a+side*t*1.63;
            const to=face(pt,cos(b)*18*t,sin(b)*18*t);
            beam(from,to,2.8*(1-t)+.5,i===0?gold:pal[2],k,2.8*(1-t));from=to;
          }
        }
        star(pt,4.4,pal[2],k);
        let from=pt;
        for(let i=1;i<=6;i++){
          const to=add(pt,-side*(i*3+3*sin(i*7+age*28)),0,-i*4);
          beam(from,to,2,pal[1],.83*k);beam(from,to,.86,white,k);from=to;
        }
      }
    }
    function moon(o,now,remaining,radius=60,duration=4){
      const pal=colors.moon,gold="#ffdf90",age=duration-remaining,k=sat(remaining*4);
      eclipseFlock(o,age,remaining);
      const rise=out(age/.66),burst=sat((age-.4)/.42),release=out(burst);
      const pulse=.5+.5*cos(age*4*PI);
      // The boundary stays at the damage radius while the eclipse forms.
      circle(o,radius,1.6,gold,.72*k);
      for(let j=0;j<8;j++){
        const a=j*PI/4-now*.48;
        arc(o,radius-4,1.8,a+.07,.64,pal[1],.76*k);
        star(polar(o,a,radius),2.6+pulse,gold,k);
      }
      const orb=add(o,0,0,98+22*rise+sin(now*3)*3);
      const r=(18-6*sat((age-.9)*2))*rise*k;
      const at=(a,d)=>face(orb,cos(a)*d,sin(a)*d);
      glow(orb,r*2.36,pal[1],.57*k);
      for(let j=0;j<40;j++){
        const a=j*TAU/40,b=a+TAU/40;
        const edge=x=>r*(.74+.17*release-.13*cos(x-age));
        tri(orb,at(a,edge(a)),at(b,edge(b)),"#260e2c",k);
        quad(at(a,edge(a)),at(b,edge(b)),at(b,r),at(a,r),pal[1],k);
        beam(at(a,r),at(b,r),1.35,gold,k);
        if(j%5===0)star(at(a+age*.92,1.3*r),r*(j%10?.12:.24),gold,k);
      }
      if(burst<1&&burst>0){
        sparks(orb,36,18,burst,pal,1-burst);
        circle(o,radius*release,3*(1-burst),gold,k*(1-burst));
      }
      for(const side of [0,PI]){
        const angle=side+age*4.3,sign=side?-1:1;
        if(release<1){
          const drop=polar(o,angle,radius-2,18);
          for(let i=0;i<7;i++){
            const u=sat(release-i*.038);
            star(add(mix(orb,drop,u),sign*sin(PI*u)*19,0),4-i*.43,pal[2],k*rise);
          }
        }
        if(release<=0)continue;
        // Taper both ends of each crescent and bank its edge above the floor.
        const path=(u,w)=>polar(o,angle-u*1.92,radius-2+w*sin(PI*u),17+9*sin(2*angle-u*3));
        for(let j=0;j<24;j++){
          const a=j/24,b=(j+1)/24;
          quad(path(a,0),path(b,0),path(b,-14),path(a,-14),pal[1],k*.83*release);
          quad(path(a,0),path(b,0),path(b,3),path(a,3),gold,k*release);
          beam(path(a,-14),path(b,-14),1,pal[2],k*release);
          if(j%6===0)star(path(a,-7),3.4*(1-a),gold,k*release);
        }
        const tip=path(0,0);
        star(tip,5,gold,k*release);glow(tip,21,pal[1],.65*k*release);
      }
    }
    function leafArrow(tail,tip,k,size=1){
      const base=mix(tip,tail,.32),mid=mix(tip,tail,.23);
      const a=Math.atan2(.8*(tip[1]-tail[1])-.6*(tip[2]-tail[2]),tip[0]-tail[0]);
      const wing=(p,x)=>face(p,sin(a)*x*size,cos(a)*x*size);
      beam(tail,mid,3.4*size,"#296a46",k);
      beam(tail,mid,1.8*size,"#ffe892",k);
      for(const s of [-1,1]){
        tri(tip,wing(base,s*5),mid,s<0?"#57ed98":"#c1ffb1",k);
        beam(wing(base,s*5),tip,1.1*size,white,k,0);
        tri(wing(tail,s*3),tail,mix(tail,tip,.22),"#aaf065",k);
      }
      beam(mid,tip,1.3*size,white,k,0);
    }
    function drawBow({bow:{from,at},u,volley}){
      if(u<.22||u>.82)return;
      const k=sat((u-.22)*8)*sat((.82-u)*6);
      const length=Math.hypot(...at.map((v,i)=>v-from[i]))||1;
      const [x,z,h]=at.map((v,i)=>(v-from[i])/length);
      const t=sat((u-.445)/.375);
      const dist=(volley?156:80)*t;
      for(let j=volley&&t>0?-1:0;j<=(volley&&t>0?1:0);j++){
        const a=.46*j*out(t*3),dx=x*cos(a)-z*sin(a),dz=x*sin(a)+z*cos(a);
        // Vút lên sau khi rời giá đỡ để cả ba mũi tên hiện rõ ở góc máy từ trên xuống.
        const point=d=>add(from,dx*d,dz*d,h*d+(volley?t*d*1.12:0));
        const tip=point(dist+61);
        if(volley&&t>0)beam(point(dist),at,3.2,"#77ffbd",k*.72,0);
        leafArrow(point(dist),tip,k,volley?1.2:1);
        glow(tip,11,"#85ff73",.44*k);
      }
      glow(at,volley?33:18,"#77ff97",k*.55);
      star(at,7*k,"#ffdb64",k);
    }
    function rain(o,r,phase,now,wave,age){
      const pal=colors.rain;
      const grow=out(age/.32),a=now*.68;
      circle(o,r,1.8,pal[2],.72);
      circle(o,r*grow,2.4,"#64ffb4",.72*(1-grow));
      for(let i=0;i<10;i++){
        const b=a+TAU*i/10,stem=polar(o,b,r);
        arc(o,r-4,2.3,b+.03,.51,pal[1],.91,true,3);
        for(const s of [-1,1]){
          const mid=polar(o,b+s*.066,r-6*grow,3);
          const end=polar(o,b+s*.14,r-13*grow,4);
          tri(stem,mid,end,"#9cff71",.93);
          tri(stem,polar(o,b+s*.072,r-11*grow),end,"#2ab875",.82);
        }
        star(stem,3.6,"#ffdf76",.94);
      }
      if(age<.53)return;
      for(let i=0;i<14;i++){
        const cycle=(wave+phase)*.5+i/14,t=cycle-Math.floor(cycle);
        const b=i*2.4+Math.floor(cycle)*1.7,d=r*(.16+.69*(i*13%19)/19);
        const spot=polar(o,b,d),travel=sat(t*1.43);
        const tip=add(spot,-36*(1-travel),0,147*(1-travel)),tail=add(tip,-10,0,41);
        if(travel<1){
          const k=sat((age-.53)*10)*sat(t*10);
          beam(tip,add(tail,-9,0,36),6,"#60ffae",.42*k,0);
          leafArrow(tail,tip,k,.94);
        }else{
          const k=fade(t,1,.3);
          circle(spot,2+13*(1-k),1.5,pal[2],k);
          glow(spot,22,pal[1],k*.56);
          for(const s of [-1,1]){
            const top=face(spot,s*11*(1-k),14*(1-k));
            tri(spot,face(top,-s*5,0),top,"#82ff98",k);
          }
          star(spot,7*k,white,k);
        }
      }
    }
    // Each atomizer hovers above its own fixed damage zone, with an independent rotor.
    function atomizer(o,z,now,phase){
      const age=now-z.born,a=z.angle,spin=age*8+a;
      const open=out((age-.15)/.48),k=open*sat((z.next-now+(z.left-1)*z.every)*4);
      if(k<.001)return;
      const start=[z.originX,z.originY,52],end=add(o,0,0,37+4*sin(age*5+a));
      const hub=add(mix(start,end,open),0,0,21*sin(PI*open));
      const rim="#ffdb73",metal="#703820",core="#52ffb4",steel="#214557";
      const base=add(hub,0,0,-11);
      for(let i=0;i<3;i++){
        const b=spin+TAU*i/3;
        const pt=polar(hub,b,18,1);
        quad(polar(hub,b-.19,5),polar(hub,b-.15,18),polar(hub,b+.09,21,2),polar(hub,b+.31,7,2),"#8deadc",.88*k);
        beam(polar(hub,b,6),pt,2,rim,k,1);
        arc(hub,19,1,b,-1.12,"#88fff2",.51*k,true);
        const spray=polar(o,spin*.25+TAU*i/3,21,2);
        tri(base,polar(spray,b,6),polar(spray,b+PI,6),core,.52*k,0,0);
        star(mix(base,spray,(age*2+i/3)%1),2.7,core,k);
      }
      beam(base,hub,5,metal,k,13);beam(base,hub,3,core,k,8);
      for(let j=0;j<8;j++){
        const b=spin+j*PI/4;
        beam(polar(hub,b,6),polar(hub,b,10),3.7,rim,k);
      }
      circle(hub,6.4,4.7,metal,k);circle(hub,6.7,2.6,rim,k);
      facet(hub,5,7,[steel,"#18b49b",core],k);
      glow(base,16+6*phase,core,.51*k);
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
    const soulColors=["#48ffd7","#88aaff","#df9bff"];
    function spirit(owner,now,i){
      const o=[owner.x,owner.y,0],pal=colors.summon;
      const k=sat((owner.until-now)*3),s=sat((now-(owner.swingAt??-1))/.24);
      dragonWake(o,owner,now,i);
      if(hasDrakes){
        if(s<1){
          const pt=add(o,0,0,14),a=PI/2-(owner.yaw??0);
          arc(pt,15+13*s,5*(1-s),a-1.2+s,1.9,soulColors[i%3],k,true,7);
          const hit=polar(pt,a,19,3);
          star(hit,8*(1-s),white,k);
          glow(hit,21,soulColors[i%3],k*(1-s)*.66);
        }
        return;
      }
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

    // Những lớp dư sáng này không mở rộng vùng trúng đòn hay tạo thêm sát thương.
    function snowDrift(o,r,t){
      const k=out(t*2)*fade(t,2.36,.84);
      if(t<0||!k)return;
      for(let i=0;i<16;i++){
        const u=(t*.59+i*.381)%1,a=i*2.4+u*.44;
        const pt=polar(o,a,r*(.42+.5*(i%5)/4),12+84*(1-u));
        const alpha=k*sin(u*PI),s=alpha*(5+i%3);
        if(i%3)star(pt,s,colors.ice[2],alpha);
        else for(let j=0;j<6;j++){
          const b=j*PI/3+t+i,arm=face(pt,s*cos(b),s*sin(b));
          beam(pt,arm,1.8,white,alpha,.7);
          for(const sign of [-1,1])beam(mix(pt,arm,.55),face(pt,s*.8*cos(b+.34*sign),s*.8*sin(b+.34*sign)),1,"#7feaff",alpha);
        }
        glow(pt,13,"#71dbff",.5*alpha);
      }
    }
    function silkWind(o,dest,t){
      const k=out((t-.26)*2.4)*fade(t,2.25,.92);
      if(!k)return;
      const dir=Math.atan2(dest[1]-o[1],dest[0]-o[0]);
      for(const sign of [-1,1]){
        let last;
        for(let j=0;j<=36;j++){
          const u=j/36,a=dir+sign*(u*5.6+t*3.3)+(sign<0?PI:0),lift=13+u*61+sin(PI*u)*17;
          const pt=polar(dest,a,(24+u*53)*k,lift);
          const w=sin(PI*u)*k;
          if(last){
            beam(last,pt,9*w,sign>0?"#37e6aa":"#fc89bf",.58*k);
            beam(last,pt,2.2*w,white,k);
          }
          if(j%4===2)petal(pt,a,11*w,k);
          last=pt;
        }
      }
      for(let j=0;j<12;j++){
        const u=(j*.137+t*.38)%1;
        const pt=polar(mix(o,dest,u),dir+PI/2,22*sin(8*u+j),18+35*u);
        petal(pt,t*3+j,10*k*sin(PI*u),k);
      }
    }
    function phoenix(o,t,left){
      const k=out(t*2.7)*sat(left*2.1);
      if(!k)return;
      const root=add(o,0,-14,44);
      for(const sign of [-1,1])for(let i=0;i<6;i++){
        const h=sin(t*4-.31*i)*8;
        const base=face(root,sign*(18+3*i),2-i*4);
        const tip=face(root,sign*(24+(64-i*4)*k),k*(64-i*13+h));
        const joint=face(mix(base,tip,.57),sign*5,-9);
        const edge=face(joint,-sign*8,6);
        tri(base,joint,tip,"#ff5424",k*.84);
        tri(base,edge,tip,"#ffba31",k*.88);
        beam(base,tip,2.6,"#fff1a2",k,.3);
        glow(tip,19,"#ff8720",.42*k);
        star(face(tip,sign*3,4+10*((t+i*.26)%1)),3*k,white,k);
      }
    }
    function cog(o,angle,r,k){
      const pt=(a,d)=>face(o,d*cos(a),d*sin(a));
      for(let i=0;i<12;i++){
        const a=angle+i*PI/6,b=a+PI/6;
        quad(pt(a,r*.69),pt(a,r),pt(b,r),pt(b,r*.69),i%2?"#d87824":"#ffc34e",k);
        quad(pt(a,r*.96),pt(a,r*1.22),pt(a+.25,r*1.22),pt(a+.25,r*.96),"#ffda77",k);
        beam(pt(a,r*.65),pt(b,r*.65),1.4,"#8affff",k);
      }
    }
    function paw(o,s,k){
      const pad=(x,y,r)=>{
        const center=face(o,x*s,y*s);
        for(let j=0;j<10;j++){
          const a=j*TAU/10,b=a+TAU/10;
          const pt=t=>face(center,r*s*cos(t),r*s*1.15*sin(t));
          tri(center,pt(a),pt(b),j<5?"#ffe3fa":"#ff66bc",k);
        }
      };
      pad(0,-2,4.3);
      for(const sign of [-1,1]){pad(sign*6,2,1.9);pad(sign*2.3,5.7,2)}
      glow(o,17*s,"#ff3a9b",.55*k);
    }
    function catSteps(o,t,boom,r){
      for(let i=0;i<5;i++){
        const u=sat((t-i*.13)/(boom?1.08:1.64)),k=sin(u*PI);
        if(k<.01)continue;
        const a=i*TAU/5+t*(boom?-.52:.82);
        const pt=polar(o,a,boom?r*out(u):r*.75,20+u*(boom?58:30));
        paw(pt,1.48*k,k);
        for(let j=0;j<3;j++)petal(polar(pt,j*2.1+t*3,18*k,8*u),a+j,8*k,k);
      }
    }
    function wildGrowth(o,r,t){
      for(let i=0;i<9;i++){
        const u=sat((t-.28-i*.075)/1.68),k=sin(PI*u);
        if(k<.01)continue;
        const a=i*TAU/9,base=polar(o,a,r*.86,4),h=out(2*u)*(30+9*(i%3));
        let prev=base;
        for(let j=1;j<=6;j++){
          const v=j/6,pt=polar(base,a+1.5,11*sin(v*4+t*3)*v,h*v);
          beam(prev,pt,2.5,"#9bff78",k);
          const side=j%2?1:-1;
          const tip=face(pt,side*18*k,12*k),mid=mix(pt,tip,.5);
          tri(pt,face(mid,0,6*k),tip,"#b2ff77",k);
          tri(pt,face(mid,0,-6*k),tip,"#22c592",k);
          prev=pt;
        }
        star(prev,6*k,"#fff37e",k);glow(prev,22,"#97ff60",k*.65);
      }
    }
    function dragonWake(o,owner,now,i){
      const age=now-(owner.born??now),k=out(age*2)*sat((owner.until-now)*2);
      if(!k)return;
      const col=soulColors[i%3],a=owner.yaw==null?now+i*2:PI/2-owner.yaw+PI;
      let prev=add(o,0,0,26);
      for(let j=1;j<=16;j++){
        const t=j/16,spin=now*5+i*2-t*6;
        const pt=polar(o,a+.46*sin(spin),t*(39+29*out(age)),26+t*13*cos(spin));
        beam(prev,pt,7*(1-t),col,.54*k);
        beam(prev,pt,2*(1-t),white,k);
        if(j%4===0)star(pt,4*(1-t)*k,col,k);
        prev=pt;
      }
      if(age<2.8){
        const f=k*fade(age,2.8,.75),pearl=polar(o,now*2+i,24,40+9*sin(now*4+i));
        facet(pearl,6,16,["#503c94",col,white],f);
        glow(pearl,22,col,f*.6);
      }
    }
    function effervescence(o,z,now){
      const age=now-z.born;
      for(let j=0;j<6;j++){
        const t=(age*.72+j*.39)%1,k=sin(PI*t)*out(age*2)*sat((z.next-now+(z.left-1)*z.every)*3);
        if(k<.01)continue;
        const pt=polar(o,z.angle+j*2.4+sin(age*3+j)*.22,z.r*(.33+.1*j),12+67*t);
        const r=(j%2?8:5)*k,col=j%2?"#dcff61":"#68ffbc";
        let prev=face(pt,r,0);
        for(let i=1;i<=12;i++){
          const a=TAU*i/12,q=face(pt,r*cos(a),r*sin(a));
          tri(pt,prev,q,col,k*.18);beam(prev,q,1.3,col,k);prev=q;
        }
        star(face(pt,-r*.37,r*.5),2.6*k,white,k);glow(pt,15,col,k*.35);
      }
    }
    function eclipseFlock(o,t,left){
      const k=out(t*1.8)*sat(left*1.8);
      if(!k)return;
      for(let i=0;i<5;i++){
        const a=TAU*i/5-t*1.9,pt=polar(o,a,74*k,42+31*sin(a*2+t*3));
        const flap=sin(13*t+i),s=k*(.87+.2*sin(a));
        const at=(x,y)=>face(pt,x*s,y*s);
        for(const sign of [-1,1]){
          const tip=at(15*sign,7+9*flap),joint=at(7*sign,5+6*flap);
          tri(pt,joint,tip,"#ff497f",k);
          tri(pt,at(6*sign,-4+5*flap),tip,"#94103e",k);
          beam(joint,tip,1.7,"#ffb080",k,.2);
        }
        star(pt,3.6*s,"#ffe698",k);
        glow(pt,17,"#ff225a",.56*k);
      }
    }
    return function paint(now,hero,p,zones,events,minions,clone,blade){
      if(blade?.pearl){
        const {pearl,shot,cast}=blade;
        const pulse=cast<0?0:sin(PI*sat(cast/1.16));
        glow(pearl,13+21*pulse+12*shot,"#3affea",.23+.4*pulse+.37*shot);
        if(shot>0)star(pearl,8*shot,white,shot);
        if(pulse>0)for(let i=0;i<3;i++){
          const a=now*6+TAU*i/3;
          const orb=face(pearl,14*pulse*cos(a),11*pulse*sin(a));
          star(orb,4*pulse,soulColors[i],pulse);
        }
      }else if(blade?.bow)drawBow(blade);
      else if(blade?.ember)ignite(blade.ember,blade.age/.155,false);
      else if(blade?.radio){
        const k=1-blade.age/.22;
        glow(blade.radio,16,colors.mech[1],k*.47);
        for(const side of [-1,1]){
          const angle=side<0?PI:0;
          arc(blade.radio,8+27*(1-k),1.7,angle-.65,1.3,"#93ffff",k,true);
          arc(blade.radio,4+18*(1-k),1,angle-.5,1,"#ffda77",k);
        }
      }else if(blade?.length&&blade[0].kim){
        const {pos,shot}=blade.at(-1),k=sat(1-(now-shot.at)/.073);
        if(k>0){
          const at=(forward,side=0,up=0)=>add(pos,forward*shot.dx-side*shot.dy,forward*shot.dy+side*shot.dx,up);
          beam(pos,at(25*k),8*k,"#7dffdd",.93*k,0);
          beam(pos,at(19*k),4*k,"#fffada",k,0);
          for(let i=0;i<5;i++){
            const a=i*TAU/5,r=9-4*k;
            beam(at(3),at(11*k,r*cos(a),r*sin(a)),2*k,"#ffda74",k,0);
          }
          glow(pos,26,"#55ffc5",.78*k);
          star(pos,6*k,"#ffe486",k);
        }
      }else if(blade?.length){
        const rose=blade[0].ninja,ruby=blade[0].queen,tint=ruby?"#ff2356":rose?"#fb77bd":"#37e6b8";
        for(let i=1;i<blade.length;i++){
          const a=blade[i-1],b=blade[i];
          const k=sat(1-(now-b.at)/(rose?.095:.15));
          const end=mix(hero,b.pos,.66),start=mix(hero,a.pos,.66);
          tri(a.pos,b.pos,end,tint,.51*k,.51*k,0);
          tri(a.pos,end,start,tint,.51*k,0,0);
          beam(a.pos,b.pos,2.3*k,ruby?"#ffda8d":rose?"#fff2d4":"#e4ffdf",.95*k);
          if(ruby&&i%3===1)star(b.pos,3*k,"#ff9492",k);
        }
        const head=blade.at(-1),k=sat(1-(now-head.at)/.15);
        glow(head.pos,24,ruby?"#ff325f":rose?"#ff87cd":"#46ffc4",.7*k);
        star(head.pos,5.4*k,"#ffe588",k);
      }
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
            if(fx.burst&&sinceBurst>.08){
              iceNova(o,r,(sinceBurst-.08)/1.4);
              snowDrift(o,r,sinceBurst);
            }
            break;
          }
          case "wind":{
            const dest=[fx.x2,fx.y2,0];
            wind(o,dest,age);silkWind(o,dest,age);break;
          }
          case "rain":wildGrowth([fx.x2,fx.y2,0],r,age);break;
          case "stealth":stealth(o,age,false,r);catSteps(o,age,false,r);break;
          case "cloneboom":stealth(o,age,true,r);catSteps(o,age,true,r);break;
          case "poison":{
            const cross=add(o,0,0,61+age*64);
            beam(face(cross,-9,0),face(cross,9,0),6,"#aeff65",k);
            beam(face(cross,0,-9),face(cross,0,9),6,"#aeff65",k);
            sparks(o,r,12,age,colors.poison,k);break;
          }
          case "summon":{
            // Ba luồng sáng tỏa ra khi long hồn phân tách.
            const u=sat((age-.1)/1.32),split=sat((age-1.03)/.59);
            const alpha=fade(age,1.62,.43)*out(age*4);
            for(let i=0;i<3;i++){
              const c=soulColors[i],a=TAU*i/3;
              arc(o,52+12*u,1.6,a+u*2.8,1.58,c,alpha*.66,true,4);
              for(let j=0;j<6;j++){
                const b=a+u*6.71+j*.24;
                const spark=polar(o,b,(41+4*j)*out(age*4),16+27*(1-sin(b))+8*sin(j+age*6));
                const k=alpha*(.55+.45*cos(age*12+j*3));
                glow(spark,8,c,k*.46);
                star(spark,(j%3===0?3.8:1.8)*k,white,k);
              }
              if(!split)continue;
              const end=polar(o,a,62,22),k=sin(PI*split);
              const start=add(o,-51,19,21);
              let prev=start;
              for(let j=1;j<=18;j++){
                const t=out(split)*j/18;
                const q=polar(mix(start,end,t),a+1.44,24*sin(PI*t),(25+8*i)*sin(PI*t));
                beam(prev,q,3*j/18,c,k*j/18);prev=q;
              }
              star(prev,6*k,white,k);glow(prev,19,c,k*.69);
            }
            break;
          }
          case "block":ignite(add(o,0,0,15),age/fx.visualLife,true);break;
        }
      }
      for(const z of zones){
        const o=[z.x,z.y,0],phase=sat(1-(z.next-now)/z.every);
        if(z.kind==="rain")rain(o,z.r,phase,now,-z.left,now-z.born);
        if(z.kind==="poison"){
          poison(o,z.r,phase,now);
          if(z.born!=null){atomizer(o,z,now,phase);effervescence(o,z,now)}
        }
      }
      if(p.shieldT>0)shield(hero,now,p,blade?.guard);
      if(p.mechT>0)mech(hero,(p.mechDuration??4)-p.mechT,p.mechT);
      if(p.moonT>0)moon(hero,now,p.moonT,p.moonRadius,p.moonDuration);
      if(clone){
        const o=[clone.x,clone.y,0],left=Math.max(0,clone.until-now);
        const k=sat((3-left-.25)*5),pull=sat(1-left/.58);
        arc(o,clone.r,2,0,TAU,"#e69fff",k*(.53+.38*pull));
        arc(o,clone.r-5,2.6,-PI/2,TAU*sat(left/3),"#ffe1ef",k*.88);
        for(let i=0;i<5;i++){
          const a=i*TAU/5+now*1.91+pull*2;
          const pt=polar(o,a,clone.r*(.76-.68*pull),16+sin(now*5+i)*6+pull*12);
          shadowFly(pt,now*28+i,k);
          arc(o,clone.r-9,2.4,a-.65,.62,"#ff6bad",.8*k,true,4);
        }
      }
      for(let i=0;i<minions.length;i++)spirit(minions[i],now,i);
    };
  }
})();
