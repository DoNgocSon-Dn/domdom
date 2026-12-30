"use strict";
// Mô hình độc lập với quái đang chiến đấu. Mọi tư thế tính từ thời gian của màn giới thiệu.
function createBossStage(T,buildModel){
  const {PI,sin,cos}=Math,full=2*PI,sat=x=>Math.max(0,Math.min(x,1));
  function ease(x){x=sat(x);return x*x*(3-2*x)}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,12);
  camera.position.z=5;
  const key=new T.DirectionalLight(0xffecd0,2.26),rim=new T.DirectionalLight(0xffad74,3);
  key.position.set(-2,4,3);rim.position.set(1,2,-4);
  scene.add(new T.HemisphereLight(0xfff4ea,0xe5dcff,1.98),key,rim);
  const offset={x:0,y:0};
  let renderer,model,actor,frame=-1,disabled=false;
  const pivot=new T.Group(),center=new T.Group();
  scene.add(pivot);pivot.add(center);
  function clear(){
    if(!model)return;
    center.remove(model);
    const materials=new Set();
    model.traverse(obj=>{
      if(obj.isMesh){
        if(obj.isInstancedMesh)obj.dispose();
        obj.geometry.dispose();materials.add(obj.material);
      }
    });
    for(const mat of materials)mat.dispose();
    model=actor=null;frame=-1;
  }
  function load(id){
    const street=id.replace(/Mini$/,""),role=id.endsWith("Mini")?5:6;
    if(streetRoster[street]){
      actor={street,role,hp:1,maxHp:1,stun:0};
      model=streetModels.build(T,actor);
      streetModels.pose(model,actor,0);
    }else model=buildModel(id,1);
    if(!model)return;
    const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3());
    center.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-1);
    center.add(model);
    pivot.userData.fit=(id==="hoian"?1.22:id==="fireFox"?1.29:1.35)/Math.max(size.x,size.y,size.z*.7);
  }
  function pose(id,t){
    const wave=sin(t*5),hit=(start,d)=>sin(PI*sat((t-start)/d));
    const rise=ease((t-.22)/.6),swing=hit(.72,.68),follow=hit(1.53,.66);
    let yaw=.39,pitch=.24,roll=0,x=0,y=0,zoom=1,spread=0,flap=0;
    if(actor){
      model.frame=t*(actor.role===6?11:9);
      streetModels.pose(model,actor,0);
    }
    switch(id){
      case "scarecrow":
        yaw=-.9+1.34*rise-.68*follow;
        roll=.13*sin(t*4);pitch=.28-.29*swing;
        y=-.5*(1-rise)+.03*wave;break;
      case "fireFox":
        yaw=.68-.8*swing+.13*wave;x=-.34*(1-rise)+.11*swing;
        y=.21*hit(.26,.59)-.08*hit(.83,.28);pitch=.16+.35*hit(.66,.38);
        zoom=.8+.19*rise+.12*hit(.55,.36);break;
      case "harvestKing":
        roll=(1-rise)*2.4+.08*wave;y=.28*(1-rise)-.1*hit(.7,.26);
        yaw=.36+.42*wave;spread=.25+.7*swing+.55*follow;break;
      case "walrus":
        y=-.09*hit(.46,.45)+.12*swing;pitch=.32-.49*swing-.24*follow;
        yaw=.44-.28*rise+.16*wave;zoom=.91+.12*rise+.09*swing;break;
      case "snowOwl":
        flap=sin(t*9)*.52;spread=.33+.32*cos(t*9);
        y=.42*(1-rise)+.08*sin(t*9-.7);pitch=.1+.45*hit(.55,.63);yaw=.32*cos(t*3);break;
      case "crystalCrab":
        x=-.18*sin(t*6)*(1-.65*rise);roll=.09*sin(t*8);
        spread=.22+.7*hit(.47,.55)+.78*hit(1.16,.45)+.44*follow;
        yaw=.32-.46*hit(.8,.44);break;
      case "mothqueen":
        yaw=-.52+rise*.93+.16*wave;spread=.18+1.02*(.5+.5*cos(t*9));
        flap=.16*sin(t*9);y=.085*sin(t*4);zoom=.72+.33*rise;break;
      case "nebulaEye":
        yaw=.66*cos(t*4)*(1-.82*swing);pitch=.29*sin(t*4);
        zoom=.68+.32*rise+.12*swing;y=.05*wave;break;
      case "eclipseBat":
        roll=PI*(1-ease((t-.31)/.51))+.16*wave;
        spread=1.25*(1-rise)+.5+.48*cos(t*12);flap=.3*sin(t*12);
        y=.22*(1-rise)+.08*wave;zoom=.78+.21*rise+.09*follow;break;
      case "toad":
        y=.27*hit(.35,.64)-.09*hit(.97,.32);pitch=.26-.42*hit(.25,.54)+.41*hit(.75,.44);
        zoom=.68+.32*ease((t-.37)/.6);yaw=.4-.29*swing;break;
      case "sporeLord":
        y=-.6*(1-rise)+.08*sin(t*6);roll=.18*sin(t*5);
        spread=.35+.51*sin(t*7);zoom=.6+.4*rise+.08*swing;break;
      case "thornOrchid":
        yaw=.52*sin(4*t);roll=-.64*(1-rise)+.18*wave;pitch=.14-.36*swing;
        spread=.5*wave;zoom=.78+.22*rise+.13*hit(.9,.39)+.1*hit(1.64,.35);break;
      case "tetRider":
        x=-.49*(1-rise)+.06*wave;y=.09*swing;roll=.07+.51*swing+.13*follow;
        yaw=-.1-.64*rise+.35*follow;pitch=.14+.05*sin(t*13);zoom=.88+.07*rise;break;
      case "hanoiMini":
        x=.56*(1-rise);yaw=-.64+1.16*rise;roll=.1*sin(12*t)*(1-.6*rise);
        y=.11*hit(.71,.32)+.06*hit(1.04,.23);break;
      case "hoianMini":
        yaw=full*ease((t-.18)/1.22)+.43;roll=.23*sin(8*t);
        y=.1*sin(t*8);pitch=.42+.16*wave;break;
      case "saigonMini":
        yaw=.45+.26*wave;pitch=.28;
        for(const at of [.46,.85,1.24]){const k=hit(at,.23);y+=k*.11;roll+=k*(at===.85?-.14:.14)}
        break;
      case "hanoi":
        y=.4*(1-rise)-.1*hit(.72,.27);yaw=-1.17+1.57*rise-.48*follow;
        pitch=.28+.09*cos(6*t);zoom=.88+.1*rise;break;
      case "hoian":
        y=-.83*(1-rise)+.09*wave;pitch=.26-.37*swing;
        yaw=-.52+.92*rise+.22*wave;zoom=.7+.3*rise+.09*follow;break;
      case "saigon":
        yaw=1.52-1.86*rise+.78*ease((t-.8)/.56);roll=-.22*hit(.36,.72)+.08*hit(1,.43);
        x=-.42*(1-rise)+.16*hit(.56,.65);zoom=.61+.38*rise+.09*hit(.67,.37);break;
    }
    pivot.rotation.set(pitch,yaw,roll,"ZXY");offset.x=x;offset.y=y;
    pivot.scale.setScalar(pivot.userData.fit*zoom);
    for(const part of model.parts||[]){
      const k=part.userData.anim,side=k.endsWith("L")?-1:1,r=part.rotation;
      r.set(0,0,0);
      if(k==="wingL"||k==="wingR"){
        r.y=-side*spread;r.z=side*flap;
        if(id==="crystalCrab"){r.z=side*(spread-.42);r.y=-side*.25;r.x=.42*spread}
        if(id==="harvestKing"||id==="sporeLord"||id==="thornOrchid"){r.z=side*spread;r.y=0}
      }
      if(k==="tail"){
        if(id==="nebulaEye")r.z=-t*1.3-2.1*rise;
        else{r.y=.61*sin(t*5);r.x=-.23+.19*cos(t*6)}
      }
      if(k==="head"){r.y=.22*sin(t*4);r.x=.13*wave-.17*swing}
      if(k==="jaw")r.x=.73*swing+.55*follow;
      if(k==="armL"||k==="armR"){
        r.z=side*(id==="scarecrow"?-1.2*(1-rise)+.36*wave:.29*wave);
        r.x=-.54*swing;
      }
      if(id==="toad"&&k.startsWith("leg"))r.x=.72*hit(.41,.56);
      if(k==="front"||k==="rear")r.z=-t*15;
      if(k==="rider"){r.y=.77;r.z=-.23*swing;r.x=-.23+.05*wave}
      if(k==="mask")r.set(-.21,1.28,0,"YXZ");
      if(k==="exhaust")part.scale.set(1.35+.8*swing+.28*sin(t*28),1,1);
    }
  }
  function paint(id,t){
    if(disabled)return;
    if(!renderer){
      try{
        renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
        renderer.setSize(448,448,false);
      }catch{disabled=true;return}
    }
    if(renderer.getContext().isContextLost())return;
    if(!model)load(id);
    if(!model)return;
    const f=Math.floor(t*30);
    if(frame!==f){
      pose(id,f/30);renderer.render(scene,camera);frame=f;
    }
    return {image:renderer.domElement,...offset};
  }
  return {paint,clear};
}
