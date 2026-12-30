"use strict";
// Rối hội xuân. Mỗi nhóm hình chỉ dùng một khớp và một vật liệu trong buildModel.
const tetFoes=(()=>{
  const tau=2*Math.PI,cache=new Map(),sides=[-1,1];
  const ink="#221329",cherry="#be1131",red="#ed2c29",gold="#ffb62b",cream="#fff3cb",
    jade="#00ab97",mint="#79ffe4",orange="#ff6423",brown="#622433";
  const units={slug:1.85,beetle:1.98,bat:1.59,golem:2.1,shooter:2.02,boss:2.32};
  function model(type){
    if(cache.has(type))return cache.get(type);
    const parts=[];
    // Kích thước tính theo tâm. Dùng trụ ít cạnh để khớp các khối voxel của sân.
    function joint(anim,pivot,glow=false){
      const shapes=[];
      parts.push({anim,pivot,glow,shapes});
      return (x,y,z,w,h,d,c,rz=0,n=0,rx=0,k=1)=>{
        shapes.push({p:[x,y,z],s:[w,h,d],r:[rx,0,rz],t:n?"cyl":"box",c,n,k});
      };
    }
    const body=joint("body");
    function eyes(b,x,y,z,size=1){
      for(const s of sides){
        b(s*x,y,z,2.6*size,3*size,.85,ink);
        b(s*x-.4*size,y+.5*size,z+.48,1.05*size,1.25*size,.25,cream);
      }
    }
    function feet(x,y,z,c){
      for(const s of sides){
        const leg=joint(s<0?"legL":"legR",[s*x,y,z]);
        leg(s*x,y*.58,z,3.6,y*.88,3.8,c);
        leg(s*x,.8,z+.45,4,1.6,4.6,ink);
      }
    }
    if(type==="beetle"){
      // Bánh chưng lá dong, hai cặp lạt quấn kín cả mặt sau.
      const b=joint("cake",[0,7,0]);
      b(0,7,0,13,11,13,"#10634c");b(0,7,0,14,9,12,"#239455");
      b(0,7,0,12,9,14,"#36ac54");b(0,12.42,0,11.95,1.1,11.95,"#6bc64e");
      for(const s of sides){
        b(s*4.3,7,0,.94,12.29,14.32,cream);
        b(0,7,s*4.3,14.39,12.46,.95,"#ffdb71");
        b(s*7.25,6,1,2,3,4,"#88d64e",s*22);
      }
      b(0,13.57,0,4,.81,4,cherry,0,4);b(0,14,0,2,.4,2,gold,0,4);
      eyes(b,2.03,7.35,7.07,.87);
      b(0,5.43,7.2,1.54,.6,.55,ink);feet(3.7,3,1,"#1a6646");
    }else if(type==="slug"){
      // Trâu đất nung, sừng vuốt cao, chuông đồng trên yếm đỏ.
      const b=joint("buffalo",[0,8,3]),clay="#ba5131";
      body(0,6,-2,11,8,12,"#853835");
      body(0,10,-3,10.6,1.3,7.2,cherry);
      body(0,10.7,-3,5,.67,5,gold,0,4);
      b(0,9,3,12,8,8,clay);b(0,13,3,8,1.7,6,"#e58147");
      b(0,6.76,7.2,9,4,3,"#ffad6c");eyes(b,3.1,10.67,7.05);
      for(const s of sides){
        b(s*2.47,7,8.82,1.5,1,.4,brown);
        b(s*6.85,9.4,2,4,2.5,3,clay,18*s);
        b(s*7,12.47,2.1,5,2.56,3,ink,21*s);
        b(s*9.2,14.62,2.1,2.21,4.37,2.45,ink,-23*s);
        b(s*9.45,16.95,2.1,1.4,2.2,1.52,gold,13*s);
      }
      b(0,4.55,5,9,2,2,cherry);b(0,3.46,6.5,2.84,2.67,2.88,gold,0,8);
      feet(3.36,4,1,clay);
    }else if(type==="bat"){
      // Én xuân, ngực trắng và đuôi chẻ đôi.
      body(0,4.5,0,7,6,12,"#212359");body(0,5,4.6,8,7,6,"#275aa6");
      body(0,3.05,5,6.85,3.9,6.5,cream);
      body(0,5.52,8.32,3,1.5,3,gold);eyes(body,2.3,6.86,7.51,.72);
      for(const s of sides){
        body(s*2.63,4,-8,2,2,7,"#163460");body(s*4,4,-12,1.47,1.57,4,mint);
        const w=joint(s<0?"featherL":"featherR",[s*3,5,0]);
        for(let j=0;j<4;j++){
          w(s*(5+j*3),5+.7*j,1-j*1.58,3.45,2,10-j*1.77,["#275db2","#1575a6","#155090","#212359"][j],s*12);
          w(s*(5+j*3),5.96+.7*j,2-j*1.58,3.2,.42,1.65,j===3?cream:mint,s*12);
        }
      }
    }else if(type==="shooter"){
      // Đèn lụa, nan dọc và tua rủ theo nhịp bắn.
      const b=joint("lantern",[0,10,0]),lit=joint("lantern",[0,10,0],true);
      b(0,9,0,13,6,13,cherry,0,10);
      b(0,13.5,0,13,3,13,red,0,10,0,.58);
      b(0,4.5,0,7.54,3,7.54,red,0,10,0,1.72);
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        b(6.42*Math.cos(a),9,6.42*Math.sin(a),.51,6.35,.51,gold);
      }
      for(const y of [2.97,15.1])b(0,y,0,8,1.52,8,gold,0,8);
      b(0,16.13,0,5,1.18,5,brown,0,8);
      b(0,17.25,0,1.68,1.52,1.68,gold);
      b(0,9,6.26,9,4,.94,ink);
      for(const s of sides)lit(s*2.3,9,6.85,2.6,1.67,.46,"#ffda55",s*19);
      const tassel=joint("tassel",[0,3,0]);
      tassel(0,1.6,0,1.45,3,1.45,jade);
      tassel(0,-1,0,3.2,3.6,3.2,gold,0,8,0,.55);
    }else if(type==="golem"){
      // Trống hội sơn son, hai dùi nhấc lên trước khi dậm.
      body(0,10,0,16,12,16,cherry,0,12);
      for(const y of [4.7,15.7])body(0,y,0,17,1.94,17,gold,0,12);
      body(0,16.89,0,15,.72,15,cream,0,12);
      body(0,17.4,0,10,.58,10,"#df7533",0,12);
      body(0,17.79,0,6,.46,6,gold,0,8);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        body(Math.cos(a)*7.88,13.88,Math.sin(a)*7.88,1,1,1,cream);
      }
      eyes(body,3.5,10,7.55,1.21);
      for(const s of sides){
        const arm=joint(s<0?"stickL":"stickR",[s*7,9,2]);
        arm(s*9,8.8,3,4.52,4,5,jade,0,8);
        arm(s*10,12,5.31,1.55,11.7,1.55,"#a24824",s*13);
        arm(s*8.87,17.16,5.34,3.66,3.6,3.68,gold,0,8);
      }
      feet(4.3,5,0,brown);
    }else if(type==="boss")rider(joint,body);
    else return null;
    const result={parts:parts.filter(p=>p.shapes.length),center:type==="boss"?[0,0,0]:null};
    cache.set(type,result);
    return result;
  }

  function rider(joint,b){
    const tire="#17142a",steel="#91aed0",rim="#ffe490",black="#24223a",
      skin="#f4aa76",light="#ffca8e",hair="#ffe081",shadow="#b46532",cobalt="#2d4bc6";
    const lamp=joint("neon",null,true);
    // Xe số nhìn ngang. Trục bánh dọc theo Z, mâm xoay độc lập với phuộc.
    for(const x of [-12,12]){
      const w=joint(x<0?"rear":"front",[x,5.9,0]);
      w(x,5.9,0,11.8,3.38,11.8,tire,0,16,90);
      w(x,5.9,0,9.35,3.46,9.35,gold,0,16,90);
      w(x,5.9,0,8.27,3.55,8.27,black,0,16,90);
      for(const s of sides){
        for(let i=0;i<3;i++)w(x,5.9,s*1.84,.68,8.48,.31,rim,i*60);
        w(x,5.9,s*2,3.33,.69,3.33,steel,0,10,90);
        w(x,5.9,s*2.47,1.76,.62,1.76,red,0,8,90);
      }
    }
    b(-6.6,6.1,0,11.4,1.54,3.48,steel,5);
    b(-2,7.96,0,9.5,6,5,black);b(-.11,7.08,0,5.21,5.8,5.21,steel,0,8,90);
    b(-.19,7.14,0,3,6.1,3,black,0,8,90);
    b(-7.13,11.22,0,15.33,4,6.5,cherry,-9);
    b(-8.65,13.35,0,16.16,2.45,6.96,tire,-7);
    b(-15.25,13.25,0,6.97,2.7,6.26,red,-16);
    lamp(-18.12,13.89,0,1.47,1.09,5,"#ff2244",-17);
    b(5,8.32,0,10,3.72,6,red,12);
    b(8.51,12.38,0,4.94,10.18,5.6,cherry,15);
    b(9.64,15.8,0,5.46,3.1,8,red,11);
    b(12.4,11.65,0,10,1.52,4.57,red,-5);
    for(const s of sides){
      const z=s*2.63;
      b(11,9.67,z,1.43,9,.84,gold,14);
      b(-10.24,6.52,s*3.51,13.28,1.7,1.8,black,-12);
      b(-13.37,7.24,s*3.58,8.6,2.22,2.21,steel,-12);
      b(-16.64,7.93,s*3.58,1.26,2.49,2.27,cobalt,-12);
      b(-17.96,8.22,s*3.58,1.46,1.86,1.7,tire,-12);
      b(-10.42,11.72,s*3.34,8.9,.77,.24,rim,-9);
      b(6.21,9.32,s*3.1,5.77,1.04,.5,cream,25);
      lamp(4.61,7.18,s*3.04,6.98,.57,.4,mint,12);
      const flame=joint("exhaust",[-18.3,8.25,s*3.6],true);
      flame(-20.3,8.62,s*3.6,4.3,1.85,1.8,"#17d5ff",-12);
      flame(-23,9.2,s*3.6,3,1.04,1.19,"#777bff",-12);
      flame(-19.87,8.5,s*3.6,2.56,.85,1.98,cream,-12);
    }
    // Áo khoác đua sọc trắng, quần tối, dép vàng và dây chuyền.
    const jacket=joint("jacket",[-3,14,0]);
    jacket(-3.1,18.47,0,8.47,9.57,10.49,black,-13);
    jacket(-2.41,21.71,0,9,3.8,11.3,red,-10);
    jacket(-1.86,22.74,0,6,4.7,6,skin);
    b(9,18.68,0,1.52,1.24,16,steel);
    for(const s of sides){
      const boot=joint(s<0?"bootL":"bootR",[-4,14,s*4.55]);
      const sleeve=joint(s<0?"sleeveL":"sleeveR",[-1.68,19.78,s*5.91]);
      boot(-2,13.49,s*4.55,9.42,3.7,3.6,tire,-12);
      boot(.3,10.22,s*4.74,3.51,7.1,3.26,black,-16);
      boot(.44,10.14,s*6.4,.6,6.5,.19,cream,-16);
      boot(.61,6.58,s*4.95,5.32,1.03,3.27,gold);
      boot(1.36,7.36,s*4.94,3.4,1.22,3.46,rim);
      sleeve(-1.68,19.78,s*5.91,4.6,5.1,3.67,cherry,12);
      sleeve(2.71,18.73,s*6.27,7.73,3.55,3.51,black,-3);
      for(const y of [18.4,19.55])sleeve(2.79,y,s*8.09,7.4,.54,.23,cream,-3);
      sleeve(6.54,18.59,s*6.25,1.69,3.4,3.4,red);
      sleeve(8.34,18.6,s*6.19,2.78,2.92,3.09,skin);
      b(9.1,18.65,s*8.04,1.58,1.61,1.77,tire);
      for(let i=0;i<5;i++)jacket(1.34+.16*i,21.87-i*.81,s*(3.71-i*.8),1.21,1.17,1.22,gold,32);
    }
    jacket(2.47,17.67,0,1,2.33,2.34,rim,0,0,45);
    // Mái tẩy dựng rối, chân tóc đen, kính trễ, khuyên tai và nụ cười lệch.
    const h=joint("rider",[0,24,0]);
    h(0,29.83,0,15.6,11.95,13,skin);
    h(0,28.34,1.24,13.79,9.92,11.64,light);
    h(0,33.42,-1.5,16.5,8.62,12.8,tire);
    h(0,36.32,-.58,17.31,4.79,14.88,shadow);
    h(0,38.22,.44,15.55,3.44,13.65,hair);
    for(let j=-3;j<=3;j++){
      const v=j*2.41;
      h(v,36.67+.56*Math.abs(j),6.07+.09*(j%3),3.08,5.38+(j%3)*.78,3.92,j%2?hair:"#ffbc48",-21+j*5);
      h(v-.62,39.76+.47*Math.cos(j*2),1.95+.12*(j%3),3.7,3.46,7.93,j%2?"#ffd262":cream,-28+j*2);
    }
    for(const s of sides){
      h(8.11*s,28.5,0,2.3,3.55,3.29,skin);
      h(8.6*s,26.51,1,1.38,1.62,1.42,gold,36);
      h(7.92*s,31.03,2.52,.54,.86,9.34,tire);
      h(5.24*s,33.16,7.25,4,.75,.68,tire,s*19);
      h(3.24*s,28.04,7.15,3.85,.72,.46,"#ce635d",-s*9);
      h(3.95*s,30.77,7.27,7.27,4.21,1.22,gold,s*7);
      h(3.97*s,30.77,7.74,6.58,3.66,.92,"#141330",s*7);
      h(3.43*s-.72,31.11,8.23,1.13,2.97,.2,"#4a5987",-37);
      h(3.43*s-1.81,31.53,8.27,.41,1.86,.21,mint,-37);
    }
    h(0,31.45,7.58,2,1.14,1,tire);
    h(.77,26.68,7.25,5.46,1.49,.55,brown,10);
    h(.68,26.97,7.61,4.37,.64,.35,cream,10);
    h(2.52,27.21,7.84,.86,.77,.25,gold,9);
    // Thu nhỏ đầu lân và gắn lên ốp đèn trước. Tất cả khớp quay theo cổ xe.
    const mask=(glow=false)=>{
      const add=joint("mask",[11.25,15.46,0],glow);
      return (x,y,z,w,h,d,c,...rest)=>add(11.25+x*.31,15.46+(y-16)*.31,z*.31,w*.31,h*.31,d*.31,c,...rest);
    };
    const head=mask(),lit=mask(true),fur="#ffd997";
    const disc=(f,x,y,z,d,h,c,n=12)=>f(x,y,z,d,h,d,c,0,n,90);
    head(0,19,1,23,15,18,cherry);head(0,22,1,21.8,14,16,red);
    head(0,26,1,17,8,13,orange);head(0,29,1,15,4,10,gold);
    head(0,31.4,0,6,5,6,jade,0,8,0,.52);
    head(0,34.2,0,3.4,3,3.4,gold,0,8,0,.16);
    for(const s of sides){
      head(s*12.53,24,-1,7.9,10,5,gold,-s*33);
      head(s*12.67,24,-.06,6,8,5,red,-s*33);
      head(s*12.7,24,1.9,3.9,5,2,jade,-s*33);
      for(let i=0;i<4;i++){
        const x=s*(12.4+Math.sin(i*1.12)*1.8);
        head(x,21.6-i*3.05,2,5,5,10,i%2?gold:fur,-s*25);
        head(x,21.6-i*3.05,6,3.86,3.7,3,red,-s*25);
      }
      // Mắt lân nhiều vành màu, chấm sáng lệch tâm.
      const x=s*7.04;
      disc(head,x,21,9.92,13.95,4.3,red);
      disc(head,x,21,11.53,12.43,2.51,gold);
      disc(head,x,21,12.8,11.29,1.53,ink);
      disc(head,x,21,13.65,9.6,1.17,cream);
      disc(head,x-s*.61,21,14.46,7.41,1,jade);
      disc(head,x-s*.79,21.19,15.02,5.75,.94,ink);
      disc(lit,x-s*.76-1,22.65,15.67,2.11,.62,cream,8);
      disc(lit,x-s*.37+.54,19.88,15.66,1.05,.54,gold,8);
      // Mày trắng xếch lên hai bên.
      for(let j=0;j<3;j++){
        head(s*(4.56+3.54*j),26.65+j*1.01,11.78,4.65,3.73,4.34,cream,s*(14+j*8));
      }
      head(s*10,14.76,10,7.62,4.06,5.26,cream,s*28);
      head(s*11.9,13.15,8.92,5.5,2.2,4,jade,s*35);
      head(s*4.48,15.31,14.73,6.27,3.38,4.14,fur,s*10);
      head(s*4.77,13.84,14,2.35,2.68,2.56,cream);
    }
    disc(head,0,28.2,10.7,7.52,2,gold);
    disc(head,0,28.2,11.81,5.64,1.22,brown);
    disc(lit,0,28.2,12.62,3.93,.74,mint,8);
    head(0,16.36,15.88,6.94,3.51,3.89,cherry,0,10,90);
    head(0,15.41,17.28,4.25,1.6,1.75,ink);
    for(const s of sides){
      disc(head,s*3.13,16.47,16.76,4.16,2.36,red,10);
      disc(head,s*3.07,16.61,18.04,2.3,.66,brown,8);
      head(s*7.11,14.22,15.61,6.43,2.82,2.8,cream,s*18);
      head(s*10.7,15.23,15.31,3.41,2.27,2.31,cream,s*32);
      head(s*11.3,23.4,12.36,2.98,1.39,1.38,cherry,s*37);
    }
    const jaw=head;
    jaw(0,12,10,16,3.51,11,ink);jaw(0,10,11,17.5,3.5,11,red);
    jaw(0,12.65,14.8,11,1.4,2.98,cherry);
    for(let i=-2;i<=2;i++)jaw(i*2.36,11.52,16.43,2.2,1.82,1.71,cream);
    for(const s of sides)jaw(s*7.18,11.54,15.24,2.14,2.08,2.96,gold);
    jaw(0,8.71,11.77,16.8,1.88,10.26,gold);
    for(let i=-3;i<=3;i++){
      const len=6.9-Math.abs(i)*1.3;
      jaw(i*2.03,8.3-len/2,14.51,1.81,len,2,Math.abs(i)%2?fur:cream,i*5);
    }
  }

  // Tọa độ cục bộ theo trục xe. Tách khớp người lái khỏi khung để chống tay và co gối.
  function tumble(m,e,unit){
    const t=1-e.timer/e.fall.duration;
    const ease=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
    const fly=ease(0,.22),up=ease(.38,.62),stand=ease(.6,.77),mount=ease(.77,.97);
    const down=fly-mount,side=e.dx<0?-1:1;
    const push=up-stand,hop=Math.sin(Math.PI*mount);
    const hipX=-3+9*down+3*push,hipY=14-8.6*down+2.9*push+1.9*(stand-mount)+6*hop+5*Math.sin(Math.PI*fly);
    const bend=-1.2*down+.47*push+1.03*(stand-mount);
    const roll=-side*1.27*(ease(.03,.24)-ease(.68,.89));
    const heading=-Math.atan2(e.dy,e.dx);
    m.rotation.set(0,heading,0,"YXZ");m.userData.heading=heading;
    const axle=m.position.clone().set(1,0,0),tilt=m.quaternion.clone().setFromAxisAngle(axle,roll);
    for(const o of m.parts){
      const id=o.userData.anim,r=o.rotation,rest=o.userData.home;
      if(id==="exhaust"){o.visible=false;continue}
      const arm=id.startsWith("sleeve"),leg=id.startsWith("boot"),head=id==="rider";
      if(!(arm||leg||head||id==="jacket")){
        o.position.copy(rest).applyQuaternion(tilt);
        o.position.y+=Math.abs(Math.sin(roll))*unit*4.9;
        o.quaternion.premultiply(tilt);
        continue;
      }
      const s=id.endsWith("L")?-1:1;
      const x=rest.x/unit+3,y=rest.y/unit-14;
      const crawl=Math.sin(32*t+s*1.5)*Math.sin(Math.PI*up);
      o.position.set(hipX+x*Math.cos(bend)-y*Math.sin(bend),hipY+x*Math.sin(bend)+y*Math.cos(bend),
        side*14*down+rest.z/unit).multiplyScalar(unit);
      if(head){
        r.y+=(side*1.04-r.y)*down;
        r.x=.36*down-.55*push-.29*(stand-mount);
        r.z=-.53*down+.15*Math.sin(45*t)*down+.51*(up-mount);
      }else if(arm){
        // Chống tay sát sàn khi nhấc thân lên.
        const reach=Math.max(-1,Math.min(1,(o.position.y/unit-1.53)/10.02));
        r.z=down*(.12-Math.asin(reach))+.25*crawl+.5*hop;
      }else if(leg)r.z=-1.97*down+.66*push+1.49*(stand-mount)+.28*crawl+.42*s*hop;
      else r.z=bend;
    }
  }

  function animate(m,e,dt,unit=units.boss){
    const u=m.userData,t=u.ph,s=Math.sin(t),stride=Math.min(1,u.spd/44);
    const warn=e.phase==="warn"||e.state==="warn",boss=e.type==="boss";
    const d=e.drift,flare=d?Math.max(0,1-Math.abs((d.elapsed-d.delay)/d.gap-Math.round((d.elapsed-d.delay)/d.gap))*2):0,dash=e.phase==="dash",dazed=e.phase==="stun";
    const roll=e.state==="roll",jump=e.state==="lunge";
    m.rotation.order="YXZ";
    const pull=!boss&&warn?1-Math.max(0,e.timer||0)/C[e.type].warning:0;
    m.rotation.x=boss?0:roll?0:-.27;
    if(boss){
      // Căn bánh theo đúng hướng dải báo lao. Khi lượn, cho thấy cả sườn xe và mặt.
      const target=d?Math.PI-exhaustAngle(d):warn||dash?-Math.atan2(e.dy,e.dx):p.x<e.x-50?-2.49:-.63;
      u.heading??=target;
      const delta=target-u.heading;
      if(d&&d.elapsed>=d.delay)u.heading=target;
      else u.heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*(dash?30:warn?12:5));
      u.heading=Math.atan2(Math.sin(u.heading),Math.cos(u.heading));
      u.spin=((u.spin||0)-dt*(u.spd/13+(warn||d?24:0)))%tau;
      const lift=warn?.36*Math.max(0,1-e.timer/C.boss.warning):dash?.19:dazed?-.07:flare*.12;
      m.rotation.y=u.heading;
      m.rotation.z=lift;
      m.rotation.x=dazed?.46:d?-.28+.045*s:.045*s;
      m.position.y+=Math.abs(Math.sin(lift))*12*units.boss;
    }else{
      m.rotation.y=Math.sin(u.yaw)*.62;
      const settle=Math.sin(Math.PI*(e.recover||0)/.32);
      m.rotation.x+=.32*pull-.2*settle;
      m.rotation.z+=e.phase==="dive"?.48:e.phase==="burst"?.16*Math.sin(24*e.timer):.09*settle;
      if(e.type==="bat"&&warn)m.position.y+=14*pull;
      if(e.type==="golem"&&e.phase==="slam")m.position.y+=5*Math.sin(Math.PI*e.slamR/C.golem.slamRadius);
      if(e.type==="shooter")m.position.y+=7+Math.sin(t*.6)*3;
      if(jump)m.position.y+=Math.sin(Math.PI*e.left/C.tetCharge)*6;
    }
    for(const part of m.parts){
      const a=part.userData.anim,r=part.rotation,side=a.endsWith("L")?-1:1;
      if(boss&&part.position){
        part.userData.home??=part.position.clone();
        part.position.copy(part.userData.home);r.set(0,0,0);
      }
      switch(a){
        case "cake":r.x=roll?(260-e.left)*tau/65:warn?-.31:.08*s;r.z=roll?0:.09*s;break;
        case "buffalo":r.x=warn?.36:jump?-.24:.1*s;break;
        case "featherL":case "featherR":r.z=side*(e.phase==="dive"?.12:warn?.88:.25+.62*s);break;
        case "lantern":r.z=.13*s;part.scale.setScalar(warn?1.1+.04*s:1);break;
        case "tassel":r.z=.37*Math.sin(t-1);break;
        case "stickL":case "stickR":r.x=warn?-1.24*pull:e.phase==="slam"?1.38*(1-e.slamR/C.golem.slamRadius):.45*side*s;break;
        case "legL":case "legR":r.x=side*s*stride*.61;part.visible=!roll;break;
        case "mask":r.order="YXZ";r.y=1.28;r.x=-.24+.06*s;break;
        case "rider":
          r.order="YXZ";r.y=1.56-Math.max(-1.12,Math.min(1.12,Math.atan2(Math.sin(u.heading+1.56),Math.cos(u.heading+1.56))));
          r.x=dazed?.4:warn?-.38:dash?.04:-.27+.07*s;
          r.z=dazed?.24:.09*s+flare*.14;break;
        case "rear":r.z=u.spin;break;
        case "front":r.z=warn?0:u.spin;break;
        case "exhaust":
          part.visible=dash||warn||!!d||e.hp<=e.maxHp*.5;
          part.scale.x=(d?2.1+flare:dash?2.6:warn?1.5:.85)+.41*s+flare;
          part.scale.y=1+.28*s;break;
      }
    }
    if(e.fall){
      m.position.y-=Math.abs(Math.sin(-.07))*12*units.boss;
      tumble(m,e,unit);
    }
  }

  // Vết bánh và tia lửa nằm ngoài phần đầu xe, không mở rộng vùng gây sát thương.
  function skid(ctx,e){
    if(e.tracks){
      ctx.save();ctx.lineCap="round";
      for(const v of e.tracks){
        const age=time-v.at;
        if(age>3.4)continue;
        ctx.globalAlpha=Math.min(1,(3.4-age)*.8);
        ctx.beginPath();ctx.moveTo(v.a,v.b);ctx.lineTo(v.x,v.y);
        ctx.lineWidth=7;ctx.strokeStyle="#160f20a8";ctx.stroke();
        ctx.lineWidth=2;ctx.strokeStyle=age<.22?"#fa923f":"#41303a";ctx.stroke();
      }
      ctx.restore();
    }
    if(e.drift){
      const a=exhaustAngle(e.drift);
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
      ctx.strokeStyle="#170d27bb";ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,29,-2.2,0);ctx.stroke();
      for(let i=0;i<16;i++){
        const k=(time*3+i*.41)%1;
        ctx.fillStyle=i%2?"#ffb537":"#fff6ac";ctx.fillRect(29+21*k,-58*k+i,3,9*(1-k));
      }
      ctx.restore();return;
    }
    if(e.phase!=="dash"&&e.phase!=="warn")return;
    const dash=e.phase==="dash",reach=dash?92:36;
    ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.dy,e.dx));
    ctx.fillStyle="#180f24aa";ctx.fillRect(-reach,-3,reach-12,6);
    for(let i=0;i<10;i++){
      const t=(time*3.4+i*.27)%1;
      ctx.fillStyle=i%3?"#ff892e":"#ffe98e";
      ctx.fillRect(-24-t*reach,(i%2?1:-1)*(6+t*(5+i)),(1-t)*(dash?21:9),2.7-t*1.7);
    }
    ctx.restore();
  }

  function sight(ctx,e){
    ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.lock.a);
    ctx.setLineDash([7,6]);ctx.lineWidth=2;ctx.strokeStyle="#ffbd58";
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.hypot(e.lock.x-e.x,e.lock.y-e.y),0);
    ctx.stroke();ctx.restore();
  }

  // Xoay đuôi xe qua hướng đã khóa. Góc pô và thời điểm sát thương dùng chung một đồng hồ.
  function drift(angle,angry){
    return {angle,count:angry?5:3,gap:angry?.29:.41,delay:angry?.68:.8,elapsed:0};
  }
  function exhaustAngle(d){
    const step=Math.min(d.count-1,Math.max(0,(d.elapsed-d.delay)/d.gap));
    return d.angle+(step-(d.count-1)/2)*.67;
  }
  function mark(ctx,h){
    const k=1-Math.min(1,h.warn/.72),r=h.r;
    ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.a);
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,-h.w/2,h.w/2);ctx.closePath();
    ctx.fillStyle=h.active?"#ff742dda":"rgba(208,33,41,"+(.15+k*.34)+")";ctx.fill();
    ctx.strokeStyle=h.active?"#fff9b2":"#ff9e49";ctx.lineWidth=2;ctx.stroke();
    ctx.clip();
    for(let j=0;j<2;j++){
      ctx.beginPath();ctx.arc(0,0,r*k-j*8+9,-h.w/2,h.w/2);
      ctx.lineWidth=j?3:5;ctx.strokeStyle=j?"#ff8224":"#fff4ac";ctx.stroke();
    }
    if(h.active)for(let i=-3;i<=3;i++){
      ctx.save();ctx.rotate(i*.095);
      const l=r*(.65+.32*Math.cos(i*7));
      ctx.fillStyle=i%2?"#fff6a8":"#ffcc42";ctx.fillRect(24,-3,l-24,6);
      ctx.restore();
    }
    ctx.restore();
  }

  // Ảnh Canvas dự phòng dùng chung màu và hình khối với mô hình 3D.
  function canvas(ctx,e){
    const obj=model(e.type);
    if(!obj.image){
      const image=document.createElement("canvas");image.width=image.height=174;
      const g=image.getContext("2d"),depth=v=>v.p[2]+v.p[1]*.29;
      g.translate(87,137);g.scale(3,3);
      for(const {part,sh} of obj.parts.flatMap(part=>part.shapes.map(sh=>({part,sh}))).sort((a,b)=>depth(a.sh)-depth(b.sh))){
        let [x,y,z]=sh.p;
        const [w,h,d]=sh.s;
        if(part.anim==="mask"){const a=x-11.25;x=11.25+.72*a+.69*z;z=.72*z-.69*a}
        if(part.anim==="exhaust")continue;
        g.save();g.translate(x,z*.34-y*.94);g.rotate(-sh.r[2]*tau/360);g.fillStyle=sh.c;
        if(sh.n){
          g.beginPath();g.ellipse(0,0,w/2,(sh.r[0]?d:h+d*.32)/2,0,0,tau);g.fill();
        }else g.fillRect(-w/2,-h/2-d*.17,w,h+d*.34);
        g.restore();
      }
      obj.image=image;
    }
    ctx.save();ctx.translate(e.x,e.y+Math.sin(time*6+e.x)*1.8);
    const scale=units[e.type]*foeScale(e)/3;
    ctx.scale(scale,scale);
    if(e.variant==="tetRider"){
      if((e.phase==="warn"||e.phase==="dash")?e.dx<0:p.x<e.x-50)ctx.scale(-1,1);
      if(e.phase==="warn")ctx.rotate(-.28*Math.max(0,1-e.timer/C.boss.warning));
    }
    if(e.state==="roll")ctx.rotate((260-e.left)*tau/65);
    if(e.hitFrame)ctx.filter="brightness(2)";
    ctx.drawImage(obj.image,-87,-119);ctx.restore();
  }
  return {drift,exhaustAngle,units,model,animate,mark,sight,skid,canvas};
})();

// Chiêu Hội Xuân thuộc về từng quái, tự biến mất khi quái chết hoặc đổi phòng.
const tetArts=(()=>{
  function plant(e,kind,x,y,r,delay,life){
    (e.fuses??=[]).push({kind,x,y,r,delay,life,t:0});
  }
  function tick(e,dt){
    e.beat=Math.max(0,(e.beat||0)-dt);
    e.recover=Math.max(0,(e.recover||0)-dt);
    if(!e.fuses?.length)return;
    for(const f of e.fuses){
      f.t+=dt;
      if(f.t<f.delay||f.t>=f.delay+f.life||f.used||dist(p,f)>f.r+C.playerRadius)continue;
      if(f.kind==="cord"){
        if(!p.safe&&!p.dashT)p.webUntil=Math.max(p.webUntil||0,time+1.05);
        f.used=true;
      }else if(f.kind!=="crack"){
        hurt(enemyPower(e),f);f.used=true;
      }
    }
    e.fuses=e.fuses.filter(f=>f.t<f.delay+f.life);
  }
  function after(e,before,x,y){
    const now=e.state||e.phase;
    if(before==="roll"||before==="lunge"||before==="dive"){
      const step=Math.hypot(e.x-x,e.y-y);
      e.pathLength=(e.pathLength||0)+step;
      const bird=before==="dive";
      if(before!=="roll"&&e.pathLength>=(bird?54:19)){
        e.pathLength=0;
        plant(e,bird?"feather":"crack",e.x,e.y,bird?13:0,bird?.32:0,bird?.88:.66);
      }
      if(before==="lunge"&&!p.safe&&dist(e,p)<e.r+C.playerRadius){
        hurt(enemyPower(e));
        beginLean(e.dx*50,e.dy*50);
        for(let i=0;i<10;i++)move(p,e.dx*5,e.dy*5,C.playerRadius);
      }
      if(before!==now){
        e.pathLength=0;e.recover=.32;
        if(before==="roll")plant(e,"cord",e.x,e.y,63,.32,.19);
      }
    }
    if(before==="warn"&&now==="burst"){
      // Đặt pháo dọc đường ngắm, dừng ở vật cản đầu tiên.
      const a=e.lock.a,dx=Math.cos(a),dy=Math.sin(a);
      const end=Math.min(flightLength({...e,dx,dy},8),dist(e,e.lock)+42);
      for(let i=0;i<3;i++){
        const d=end*(.55+.225*i);
        if(d>=28)plant(e,"fire",e.x+d*dx,e.y+d*dy,30,.62+i*.23,.14);
      }
    }
    if(before==="warn"&&now==="slam"){
      for(const ally of enemies)if(ally.type!=="boss"&&ally!==e&&dist(e,ally)<=C.golem.slamRadius)ally.beat=1.65;
    }
    if((before==="slam"||before==="burst")&&now!==before)e.recover=.3;
  }
  // Các đoạn 3D dùng chung cho Three.js, canvas và cảnh mẫu Blender.
  function draw(e,line){
    const gold="#ffcd48",cream="#fff8b4",red="#ff382a",jade="#63ffd0";
    function ring(x,y,z,r,w,c,n=24){
      let a=0;
      for(let i=1;i<=n;i++){
        const b=i*Math.PI*2/n;
        line(x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,w,c);a=b;
      }
    }
    if(e.beat>0)for(const side of [-1,1]){
      const z=28+6*Math.sin(e.beat*10);
      line(e.x+side*8,e.y,z,e.x,e.y,z+7,3,gold);
    }
    if(e.phase==="slam"&&e.type==="golem"){
      ring(e.x,e.y,5,e.slamR,4,gold,36);
      ring(e.x,e.y,10,e.slamR*.88,2,cream,32);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,x=e.x+e.slamR*Math.cos(a),y=e.y+e.slamR*Math.sin(a);
        line(x,y,4,x,y,12+8*Math.sin(Math.PI*e.slamR/C.golem.slamRadius),3,red);
      }
    }
    for(const f of e.fuses||[]){
      const {x,y,r,kind}=f,u=f.t-f.delay,k=Math.max(0,u/f.life),a=f.t*5;
      if(kind==="crack"){
        const dx=e.dx*11,dy=e.dy*11,w=4*(1-k);
        line(x-dx,y-dy,3,x+dx,y+dy,3,w,"#56202b");
        for(const s of [-1,1])line(x,y,3,x+s*dy-dx*.4,y-s*dx-dy*.4,6,w,gold);
      }else if(kind==="feather"){
        const h=19+Math.max(0,-u)*75-k*12;
        if(u<0)ring(x,y,3,r,1.6,jade,10);
        line(x,y,2,x+9,y,h,2,cream);
        for(let i=1;i<=4;i++)for(const s of [-1,1]){
          const t=i/6;
          line(x+9*t,y,2+h*t,x+9*t+6*s,y+3*s,h*(t+.31),3,i%2?jade:"#57bafa");
        }
      }else if(kind==="cord"){
        const radius=u<0?r*(1+u/f.delay):r;
        for(let j=0;j<2;j++)ring(x,y,5+j*9,radius,3,j?cream:gold);
        for(let i=0;i<8;i++){
          const b=i*Math.PI/4+a*.4,dx=Math.cos(b),dy=Math.sin(b);
          line(x+dx*radius*.75,y+dy*radius*.75,4,x+dx*radius,y+dy*radius,18,3,jade);
        }
      }else if(u<0){
        ring(x,y,3,r,2,red,16);
        line(x,y,4,x,y,18,9,red);line(x,y,14,x,y,17,10,gold);
        line(x,y,18,x+5,y,23,2,cream);
        for(let i=0;i<4;i++)line(x+5,y,23,x+5+6*Math.cos(a+i*1.57),y,23+6*Math.sin(a+i*1.57),2,gold);
      }else{
        ring(x,y,4,r,3,gold,16);
        for(let i=0;i<14;i++){
          const b=i*2.4,d=r*(.6+.4*k);
          line(x,y,7,x+d*Math.cos(b),y+d*Math.sin(b),15+(i%4)*9,4*(1-k)+1,[red,gold,cream][i%3]);
        }
      }
    }
  }
  return {tick,after,draw};
})();
